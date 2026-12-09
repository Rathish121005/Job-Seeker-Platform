const fs = require('fs');
const path = require('path');
const Profile = require('../models/Profile');
const {
  MAX_RESUME_SIZE,
  DOCX_MIME_TYPE,
  validateResumeSignature,
  validateProfilePictureSignature,
  extractText,
  extractSkills,
  getSafeStoredPath,
  removeStoredFile,
  extractDocxPreview,
} = require('../services/resumeService');

const MAX_PICTURE_SIZE = 2 * 1024 * 1024;

const badRequest = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const cleanString = (value, max = 500) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const cleanArray = (value, maxItems = 50, itemMaxLength = 300) => {
  const values = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];
  return [...new Set(values.map((item) => cleanString(item, itemMaxLength)).filter(Boolean))].slice(0, maxItems);
};

const parseDate = (value, label) => {
  if (value === '' || value == null) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) throw badRequest(`${label} must be a valid date.`);
  return parsed;
};

const validateUrl = (value, label) => {
  const url = cleanString(value, 500);
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid protocol.');
  } catch (_error) {
    throw badRequest(`${label} must be a valid HTTP or HTTPS URL.`);
  }
  return url;
};

const validateProfilePayload = (body) => {
  const phone = cleanString(body.phone, 30);
  const location = cleanString(body.location, 150);
  const degree = cleanString(body.degree, 150);
  const department = cleanString(body.department, 150);
  const college = cleanString(body.college, 200);
  const graduationYear = Number(body.graduationYear);

  if (!/^[+()?0-9\s-]{7,30}$/.test(phone)) throw badRequest('A valid phone number is required.');
  if (location.length < 2) throw badRequest('Location is required.');
  if (!degree) throw badRequest('Degree is required.');
  if (!department) throw badRequest('Department or specialization is required.');
  if (!college) throw badRequest('College or university is required.');
  if (!Number.isInteger(graduationYear) || graduationYear < 1950 || graduationYear > 2100) {
    throw badRequest('A valid graduation year is required.');
  }

  const academicScoreType = body.academicScoreType === 'CGPA' || body.academicScoreType === 'Percentage'
    ? body.academicScoreType
    : '';
  const academicScore = body.academicScore === '' || body.academicScore == null
    ? undefined
    : Number(body.academicScore);
  if (academicScore !== undefined) {
    const maxScore = academicScoreType === 'CGPA' ? 10 : academicScoreType === 'Percentage' ? 100 : 0;
    if (!Number.isFinite(academicScore) || !maxScore || academicScore < 0 || academicScore > maxScore) {
      throw badRequest('Provide a valid CGPA (0–10) or percentage (0–100).');
    }
  }

  const workExperience = (Array.isArray(body.workExperience) ? body.workExperience : [])
    .slice(0, 30)
    .map((item, index) => {
      const companyName = cleanString(item?.companyName, 150);
      const role = cleanString(item?.role, 150);
      const employmentType = cleanString(item?.employmentType, 50);
      const startDate = parseDate(item?.startDate, `Work experience ${index + 1} start date`);
      const endDate = parseDate(item?.endDate, `Work experience ${index + 1} end date`);
      if (!companyName || !role || !employmentType || !startDate) {
        throw badRequest(`Work experience ${index + 1} requires company, role, employment type, and start date.`);
      }
      if (endDate && endDate < startDate) {
        throw badRequest(`Work experience ${index + 1} end date cannot be before its start date.`);
      }
      return {
        companyName,
        role,
        employmentType,
        startDate,
        endDate,
        description: cleanString(item?.description, 3000),
      };
    });

  const projects = (Array.isArray(body.projects) ? body.projects : [])
    .slice(0, 30)
    .map((item, index) => {
      const title = cleanString(item?.title, 150);
      if (!title) throw badRequest(`Project ${index + 1} requires a title.`);
      return {
        title,
        description: cleanString(item?.description, 3000),
        technologiesUsed: cleanArray(item?.technologiesUsed, 30, 80),
        githubUrl: validateUrl(item?.githubUrl, `Project ${index + 1} GitHub URL`),
        liveUrl: validateUrl(item?.liveUrl, `Project ${index + 1} live URL`),
      };
    });

  const certifications = (Array.isArray(body.certifications) ? body.certifications : [])
    .slice(0, 50)
    .map((item, index) => {
      const name = cleanString(item?.name, 200);
      const issuingOrganization = cleanString(item?.issuingOrganization, 200);
      if (!name || !issuingOrganization) {
        throw badRequest(`Certification ${index + 1} requires a name and issuing organization.`);
      }
      return {
        name,
        issuingOrganization,
        issueDate: parseDate(item?.issueDate, `Certification ${index + 1} issue date`),
        credentialUrl: validateUrl(item?.credentialUrl, `Certification ${index + 1} credential URL`),
      };
    });

  return {
    phone,
    location,
    degree,
    department,
    college,
    graduationYear,
    academicScore,
    academicScoreType,
    manualSkills: cleanArray(body.manualSkills, 100, 80),
    workExperience,
    projects,
    certifications,
  };
};

const readProfilePayload = (req) => {
  if (typeof req.body?.profileData !== 'string') return req.body || {};
  try {
    return JSON.parse(req.body.profileData);
  } catch (_error) {
    throw badRequest('Profile data must be valid JSON.');
  }
};

const getIncomingFile = (req, fieldName) =>
  req.files?.[fieldName]?.[0] || (req.file?.fieldname === fieldName ? req.file : null);

const getIncomingFiles = (req) =>
  [getIncomingFile(req, 'resume'), getIncomingFile(req, 'profilePicture')].filter(Boolean);

const cleanupIncomingFiles = async (files) => {
  const results = await Promise.allSettled(
    files.map((file) => removeStoredFile(file.filename, file.fieldname === 'profilePicture' ? 'profilePicture' : 'resume'))
  );
  results.forEach((result) => {
    if (result.status === 'rejected') {
      console.error('Failed to clean up an uncommitted upload:', result.reason.message);
    }
  });
};

const validateIncomingFiles = (resumeFile, pictureFile) => {
  if (resumeFile) {
    if (resumeFile.size > MAX_RESUME_SIZE) throw badRequest('Resume size must not exceed 5 MB.');
    if (!validateResumeSignature(resumeFile.path, resumeFile.mimetype)) {
      throw badRequest('The uploaded resume does not match a valid PDF or DOCX file signature.');
    }
  }
  if (pictureFile) {
    if (pictureFile.size > MAX_PICTURE_SIZE) throw badRequest('Profile picture size must not exceed 2 MB.');
    if (!validateProfilePictureSignature(pictureFile.path, pictureFile.mimetype)) {
      throw badRequest('The uploaded profile picture does not match a valid image signature.');
    }
  }
};

const safeOriginalName = (name) =>
  path.basename(name).replace(/[^\w.\- ()]/g, '_').slice(0, 255);

const makeResumeMetadata = (file) => ({
  originalName: safeOriginalName(file.originalname),
  storedName: file.filename,
  mimeType: file.mimetype,
  size: file.size,
  storageKey: file.filename,
  uploadedAt: new Date(),
});

const makePictureMetadata = (file) => ({
  storedName: file.filename,
  mimeType: file.mimetype,
  size: file.size,
  uploadedAt: new Date(),
});

const publicProfile = (profile) => {
  const result = profile.toObject();
  delete result.userId;
  if (result.resume) {
    delete result.resume.storedName;
    delete result.resume.storageKey;
  }
  if (result.profilePicture) delete result.profilePicture.storedName;
  return result;
};

const applyExtractedSkills = async (profile, resumeFile) => {
  if (!resumeFile) return { successful: null, extractedSkills: profile.extractedSkills || [] };
  try {
    const text = await extractText(resumeFile.path, resumeFile.mimetype);
    profile.extractedSkills = extractSkills(text);
    await profile.save();
    return { successful: true, extractedSkills: profile.extractedSkills };
  } catch (error) {
    console.error('Resume text extraction failed:', error.message);
    return {
      successful: false,
      message: 'Resume was saved, but text extraction was unsuccessful.',
      extractedSkills: profile.extractedSkills || [],
    };
  }
};

const createProfile = async (req, res, next) => {
  const incomingFiles = getIncomingFiles(req);
  let saved = false;
  try {
    const body = readProfilePayload(req);
    const payload = validateProfilePayload(body);
    const resumeFile = getIncomingFile(req, 'resume');
    const pictureFile = getIncomingFile(req, 'profilePicture');
    validateIncomingFiles(resumeFile, pictureFile);

    const profile = new Profile({
      userId: req.user.id,
      ...payload,
      isProfileComplete: true,
      resume: resumeFile ? makeResumeMetadata(resumeFile) : undefined,
      profilePicture: pictureFile ? makePictureMetadata(pictureFile) : undefined,
    });
    await profile.save();
    saved = true;

    const extraction = await applyExtractedSkills(profile, resumeFile);
    return res.status(201).json({
      success: true,
      message: 'Profile created successfully.',
      data: { profile: publicProfile(profile), extraction },
    });
  } catch (error) {
    if (!saved) await cleanupIncomingFiles(incomingFiles);
    return next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found.' });
    return res.status(200).json({ success: true, data: { profile: publicProfile(profile) } });
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  const incomingFiles = getIncomingFiles(req);
  let saved = false;
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) {
      await cleanupIncomingFiles(incomingFiles);
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    const body = readProfilePayload(req);
    const payload = validateProfilePayload(body);
    const resumeFile = getIncomingFile(req, 'resume');
    const pictureFile = getIncomingFile(req, 'profilePicture');
    validateIncomingFiles(resumeFile, pictureFile);

    const oldResumeName = resumeFile ? profile.resume?.storedName : null;
    const removePicture = body.removeProfilePicture === true || body.removeProfilePicture === 'true';
    const oldPictureName = pictureFile || removePicture ? profile.profilePicture?.storedName : null;

    Object.assign(profile, payload);
    if (resumeFile) {
      profile.resume = makeResumeMetadata(resumeFile);
      profile.extractedSkills = [];
    }
    if (pictureFile) profile.profilePicture = makePictureMetadata(pictureFile);
    else if (removePicture) profile.profilePicture = undefined;

    await profile.save();
    saved = true;

    if (oldResumeName) await removeStoredFile(oldResumeName, 'resume');
    if (oldPictureName) await removeStoredFile(oldPictureName, 'profilePicture');

    const extraction = await applyExtractedSkills(profile, resumeFile);
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { profile: publicProfile(profile), extraction },
    });
  } catch (error) {
    if (!saved) await cleanupIncomingFiles(incomingFiles);
    return next(error);
  }
};

const uploadResumeFile = async (req, res, next) => {
  const file = getIncomingFile(req, 'resume');
  let saved = false;
  try {
    if (!file) return res.status(400).json({ success: false, message: 'A resume file is required.' });
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) {
      await cleanupIncomingFiles([file]);
      return res.status(404).json({ success: false, message: 'Create a profile before uploading a resume.' });
    }
    validateIncomingFiles(file, null);

    const oldResumeName = profile.resume?.storedName;
    profile.resume = makeResumeMetadata(file);
    profile.extractedSkills = [];
    await profile.save();
    saved = true;

    if (oldResumeName) await removeStoredFile(oldResumeName, 'resume');
    const extraction = await applyExtractedSkills(profile, file);
    return res.status(201).json({
      success: true,
      message: oldResumeName ? 'Resume replaced successfully.' : 'Resume uploaded successfully.',
      data: { resume: publicProfile(profile).resume, extraction },
    });
  } catch (error) {
    if (!saved && file) await cleanupIncomingFiles([file]);
    return next(error);
  }
};

const getResume = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile?.resume) return res.status(404).json({ success: false, message: 'Resume not found.' });
    const resume = { ...profile.resume.toObject() };
    delete resume.storedName;
    delete resume.storageKey;
    return res.status(200).json({
      success: true,
      data: { resume, manualSkills: profile.manualSkills, extractedSkills: profile.extractedSkills },
    });
  } catch (error) {
    return next(error);
  }
};

const downloadResume = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile?.resume) return res.status(404).json({ success: false, message: 'Resume not found.' });
    const filePath = getSafeStoredPath(profile.resume.storedName);
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Resume file is unavailable.' });
    }
    const safeName = profile.resume.originalName.replace(/["\r\n]/g, '_');
    res.set({
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.download(filePath, safeName, (error) => {
      if (error) next(error);
    });
  } catch (error) {
    return next(error);
  }
};

const previewResume = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile?.resume) return res.status(404).json({ success: false, message: 'Resume not found.' });
    const filePath = getSafeStoredPath(profile.resume.storedName);
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Resume file is unavailable.' });
    }

    if (profile.resume.mimeType === 'application/pdf') {
      const safeName = profile.resume.originalName.replace(/["\r\n]/g, '_');
      res.set({
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${safeName}"`,
      });
      return res.sendFile(filePath, (error) => {
        if (error) next(error);
      });
    }

    if (profile.resume.mimeType === DOCX_MIME_TYPE) {
      const preview = await extractDocxPreview(filePath);
      return res.status(200).json({
        success: true,
        data: {
          previewType: 'docx',
          originalName: profile.resume.originalName,
          mimeType: profile.resume.mimeType,
          size: profile.resume.size,
          ...preview,
        },
      });
    }

    return res.status(400).json({ success: false, message: 'Unsupported resume file type.' });
  } catch (error) {
    return next(error);
  }
};

const deleteResume = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile?.resume) return res.status(404).json({ success: false, message: 'Resume not found.' });
    const storedName = profile.resume.storedName;
    profile.resume = undefined;
    profile.extractedSkills = [];
    await profile.save();
    await removeStoredFile(storedName, 'resume');
    return res.status(200).json({ success: true, message: 'Resume deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};

const getProfilePicture = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile?.profilePicture) {
      return res.status(404).json({ success: false, message: 'Profile picture not found.' });
    }
    const filePath = getSafeStoredPath(profile.profilePicture.storedName, 'profilePicture');
    if (!filePath) return res.status(404).json({ success: false, message: 'Profile picture is unavailable.' });
    res.set({
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Type': profile.profilePicture.mimeType,
    });
    return res.sendFile(filePath, (error) => {
      if (error) next(error);
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createProfile,
  getProfile,
  updateProfile,
  uploadResumeFile,
  getResume,
  previewResume,
  downloadResume,
  deleteResume,
  getProfilePicture,
};
