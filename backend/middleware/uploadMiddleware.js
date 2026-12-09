const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const uploadsDir = path.resolve(__dirname, '..', 'uploads', 'resumes');
const applicationResumesDir = path.resolve(__dirname, '..', 'uploads', 'application-resumes');
const profilePicturesDir = path.resolve(__dirname, '..', 'uploads', 'profile-pictures');
fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(applicationResumesDir, { recursive: true });
fs.mkdirSync(profilePicturesDir, { recursive: true });

let multer;
try {
  multer = require('multer');
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND' || !error.message.includes("'multer'")) throw error;
  multer = null;
}

const allowedTypes = {
  resume: [
    ['application/pdf', '.pdf'],
    ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.docx'],
  ],
  profilePicture: [
    ['image/jpeg', '.jpg'],
    ['image/jpeg', '.jpeg'],
    ['image/png', '.png'],
    ['image/webp', '.webp'],
  ],
};

const createStorage = (resolveDestination) =>
  multer
    ? multer.diskStorage({
        destination: resolveDestination,
        filename: (_req, file, cb) => {
          const ext = path.extname(file.originalname).toLowerCase();
          cb(null, `${crypto.randomBytes(24).toString('hex')}${ext}`);
        },
      })
    : null;

const storage = createStorage((_req, file, cb) => {
  cb(null, file.fieldname === 'profilePicture' ? profilePicturesDir : uploadsDir);
});

const applicationResumeStorage = createStorage((_req, _file, cb) => {
  cb(null, applicationResumesDir);
});

const createMulterParser = (multerStorage, maxFiles = 2) =>
  multer
    ? multer({
        storage: multerStorage,
        limits: { fileSize: 5 * 1024 * 1024, files: maxFiles },
        fileFilter: (_req, file, cb) => {
          const ext = path.extname(file.originalname).toLowerCase();
          const isAllowed = (allowedTypes[file.fieldname] || []).some(
            ([mimeType, allowedExt]) => mimeType === file.mimetype && allowedExt === ext
          );
          if (!isAllowed) {
            const error = new Error(
              file.fieldname === 'profilePicture'
                ? 'Profile picture must be JPG, PNG, or WebP.'
                : 'Resume must be a PDF or DOCX file.'
            );
            error.statusCode = 400;
            return cb(error);
          }
          return cb(null, true);
        },
      })
    : null;

const parser = createMulterParser(storage, 2);
const applicationResumeParser = createMulterParser(applicationResumeStorage, 1);

const createUploadMiddleware = (parse, allowNonMultipart = false) => {
  if (!parse) {
    return (req, _res, next) => {
      if (allowNonMultipart && !req.is('multipart/form-data')) return next();
      const error = new Error('File upload is unavailable. Missing backend dependency: multer.');
      error.statusCode = 503;
      next(error);
    };
  }

  return (req, res, next) => {
    parse(req, res, (error) => {
      if (error) {
        if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
          error.statusCode = 413;
          error.message = 'Uploaded file exceeds the maximum allowed size.';
        } else if (error instanceof multer.MulterError) {
          error.statusCode = 400;
        }

        const files = [
          ...(req.files?.resume || []),
          ...(req.files?.profilePicture || []),
          ...(req.file ? [req.file] : []),
        ];
        files.forEach((file) => {
          fs.rm(file.path, { force: true }, (cleanupError) => {
            if (cleanupError) console.error('Failed to remove rejected upload:', cleanupError.message);
          });
        });
        return next(error);
      }
      return next();
    });
  };
};

const uploadResume = createUploadMiddleware(parser ? parser.single('resume') : null);
const uploadApplicationResume = createUploadMiddleware(
  applicationResumeParser ? applicationResumeParser.single('resume') : null,
  true
);
const uploadApplicationResumePreview = createUploadMiddleware(
  applicationResumeParser ? applicationResumeParser.single('resume') : null,
  false
);
const uploadProfileAssets = createUploadMiddleware(
  parser
    ? parser.fields([
        { name: 'resume', maxCount: 1 },
        { name: 'profilePicture', maxCount: 1 },
      ])
    : null,
  true
);

module.exports = {
  uploadResume,
  uploadApplicationResume,
  uploadApplicationResumePreview,
  uploadProfileAssets,
  uploadsDir,
  applicationResumesDir,
  profilePicturesDir,
};
