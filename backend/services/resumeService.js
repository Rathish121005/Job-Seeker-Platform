const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
  uploadsDir,
  applicationResumesDir,
  profilePicturesDir,
} = require('../middleware/uploadMiddleware');

const MAX_RESUME_SIZE = 5 * 1024 * 1024;
const DOCX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const SKILL_DICTIONARY = [
  { canonical: 'Java', aliases: ['\\bjava\\b'] },
  { canonical: 'JavaScript', aliases: ['\\bjavascript\\b', '\\bjava\\s+script\\b', '\\bjs\\b'] },
  { canonical: 'Python', aliases: ['\\bpython\\b'] },
  { canonical: 'React', aliases: ['\\breact(?:\\.js|js)?\\b'] },
  { canonical: 'Node.js', aliases: ['\\bnode(?:\\.js|js)?\\b'] },
  { canonical: 'Express.js', aliases: ['\\bexpress(?:\\.js)?\\b'] },
  { canonical: 'Spring Boot', aliases: ['\\bspring[\\s-]+boot\\b'] },
  { canonical: 'SQL', aliases: ['\\bsql\\b'] },
  { canonical: 'MongoDB', aliases: ['\\bmongo(?:db)?\\b'] },
  { canonical: 'MySQL', aliases: ['\\bmy\\s*sql\\b'] },
  { canonical: 'HTML', aliases: ['\\bhtml5?\\b'] },
  { canonical: 'CSS', aliases: ['\\bcss3?\\b'] },
  { canonical: 'Git', aliases: ['\\bgit\\b'] },
  { canonical: 'REST API', aliases: ['\\brest(?:ful)?\\s*(?:api|web\\s*service)\\b'] },
];

const readSignature = (filePath, size = 12) => {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buffer = Buffer.alloc(size);
    const bytesRead = fs.readSync(fd, buffer, 0, size, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    fs.closeSync(fd);
  }
};

const validateResumeSignature = (filePath, mimeType) => {
  const signature = readSignature(filePath, 8);
  if (mimeType === 'application/pdf') return signature.subarray(0, 5).toString('ascii') === '%PDF-';
  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return signature.subarray(0, 4).toString('hex') === '504b0304';
  }
  return false;
};

const validateProfilePictureSignature = (filePath, mimeType) => {
  const signature = readSignature(filePath, 12);
  if (mimeType === 'image/jpeg') return signature.subarray(0, 3).toString('hex') === 'ffd8ff';
  if (mimeType === 'image/png') {
    return signature.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  }
  if (mimeType === 'image/webp') {
    return signature.subarray(0, 4).toString('ascii') === 'RIFF' &&
      signature.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
};

const extractText = async (filePath, mimeType) => {
  if (mimeType === 'application/pdf') {
    let pdfParser;
    try {
      pdfParser = require('pdf-parse');
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND' || !error.message.includes("'pdf-parse'")) throw error;
      throw new Error('PDF text extraction is unavailable. Install the backend dependency pdf-parse.');
    }
    const fileBuffer = fs.readFileSync(filePath);
    if (typeof pdfParser === 'function') {
      const data = await pdfParser(fileBuffer);
      return data.text || '';
    }
    if (typeof pdfParser.PDFParse === 'function') {
      const parser = new pdfParser.PDFParse({ data: new Uint8Array(fileBuffer) });
      try {
        const data = await parser.getText();
        return data.text || '';
      } finally {
        await parser.destroy();
      }
    }
    throw new Error('The installed pdf-parse package does not expose a supported parser API.');
  }
  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    let mammoth;
    try {
      mammoth = require('mammoth');
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND' || !error.message.includes("'mammoth'")) throw error;
      throw new Error('DOCX text extraction is unavailable. Install the backend dependency mammoth.');
    }
    const data = await mammoth.extractRawText({ path: filePath });
    return data.value || '';
  }
  throw new Error('Only PDF and DOCX resumes are supported for automatic text extraction.');
};

const extractSkills = (text) => {
  if (!text) return [];
  const normalized = ` ${text.toLowerCase().replace(/[^a-z0-9+#./-]+/g, ' ')} `;
  return SKILL_DICTIONARY.filter(({ aliases }) =>
    aliases.some((alias) => new RegExp(alias, 'i').test(normalized))
  ).map(({ canonical }) => canonical);
};

const getSafeStoredPath = (storedName, type = 'resume') => {
  if (!storedName || path.basename(storedName) !== storedName) return null;

  const isPicture = type === 'profilePicture';
  const validName = isPicture
    ? /^[a-f0-9]{48}\.(jpg|jpeg|png|webp)$/i.test(storedName)
    : /^[a-f0-9]{48}\.(pdf|docx)$/i.test(storedName);
  if (!validName) return null;

  const baseDirectory = isPicture
    ? profilePicturesDir
    : type === 'applicationResume'
      ? applicationResumesDir
      : uploadsDir;
  const resolvedDirectory = path.resolve(baseDirectory);
  const resolvedFile = path.resolve(resolvedDirectory, storedName);
  return resolvedFile.startsWith(resolvedDirectory + path.sep) ? resolvedFile : null;
};

const removeStoredFile = async (storedName, type = 'resume') => {
  const filePath = getSafeStoredPath(storedName, type);
  if (!filePath) throw new Error('Invalid stored file reference.');
  await fs.promises.rm(filePath, { force: true });
};

const safeOriginalName = (name) =>
  path.basename(String(name || 'resume')).replace(/[^\w.\- ()]/g, '_').slice(0, 255);

const sanitizeResumeForClient = (resume) => {
  if (!resume || !resume.originalName) return null;
  const plain = typeof resume.toObject === 'function' ? resume.toObject() : resume;
  return {
    originalName: plain.originalName,
    mimeType: plain.mimeType,
    size: plain.size,
    source: plain.source || 'profile',
    uploadedAt: plain.uploadedAt,
  };
};

const copyProfileResumeToApplication = async (profileResume) => {
  if (!profileResume?.storedName) {
    const error = new Error('No profile resume is available.');
    error.statusCode = 400;
    throw error;
  }

  const sourcePath = getSafeStoredPath(profileResume.storedName, 'resume');
  if (!sourcePath || !fs.existsSync(sourcePath)) {
    const error = new Error('Your profile resume file is unavailable. Please upload a new resume to apply.');
    error.statusCode = 400;
    throw error;
  }

  const ext =
    profileResume.mimeType === DOCX_MIME_TYPE
      ? '.docx'
      : profileResume.mimeType === 'application/pdf'
        ? '.pdf'
        : path.extname(profileResume.storedName).toLowerCase();

  const destStoredName = `${crypto.randomBytes(24).toString('hex')}${ext}`;
  const destPath = getSafeStoredPath(destStoredName, 'applicationResume');
  if (!destPath) {
    throw new Error('Unable to allocate secure storage path for application resume.');
  }

  await fs.promises.copyFile(sourcePath, destPath);

  return {
    originalName: safeOriginalName(profileResume.originalName),
    storedName: destStoredName,
    mimeType: profileResume.mimeType,
    size: profileResume.size,
    storageKey: destStoredName,
    source: 'profile',
    uploadedAt: profileResume.uploadedAt || new Date(),
  };
};

const ALLOWED_PREVIEW_TAGS = new Set([
  'p',
  'br',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'blockquote',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'sup',
  'sub',
  'hr',
]);

const sanitizePreviewHtml = (html) => {
  if (!html) return '';
  let cleaned = String(html)
    .replace(/<(script|style|iframe|object|embed|svg|noscript)[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg|noscript)[^>]*\/?>/gi, '');

  cleaned = cleaned.replace(/<(\/?)([a-zA-Z0-9-]+)([^>]*)>/g, (_match, slash, tag) => {
    const lowerTag = tag.toLowerCase();
    if (!ALLOWED_PREVIEW_TAGS.has(lowerTag)) return '';
    if (slash) return `</${lowerTag}>`;
    if (lowerTag === 'br' || lowerTag === 'hr') return `<${lowerTag} />`;
    return `<${lowerTag}>`;
  });

  return cleaned.trim();
};

const extractDocxPreview = async (filePath) => {
  let mammoth;
  try {
    mammoth = require('mammoth');
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND' || !error.message.includes("'mammoth'")) throw error;
    throw new Error('DOCX preview is unavailable. Install the backend dependency mammoth.');
  }

  const [htmlResult, textResult] = await Promise.all([
    mammoth.convertToHtml({ path: filePath }),
    mammoth.extractRawText({ path: filePath }),
  ]);

  return {
    html: sanitizePreviewHtml(htmlResult?.value || ''),
    text: (textResult?.value || '').trim(),
  };
};

module.exports = {
  MAX_RESUME_SIZE,
  DOCX_MIME_TYPE,
  validateResumeSignature,
  validateProfilePictureSignature,
  extractText,
  extractSkills,
  getSafeStoredPath,
  removeStoredFile,
  safeOriginalName,
  sanitizeResumeForClient,
  copyProfileResumeToApplication,
  extractDocxPreview,
};
