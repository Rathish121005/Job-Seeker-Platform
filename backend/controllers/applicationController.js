const fs = require('fs');
const { validationResult } = require('express-validator');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Profile = require('../models/Profile');
const {
  MAX_RESUME_SIZE,
  DOCX_MIME_TYPE,
  validateResumeSignature,
  getSafeStoredPath,
  removeStoredFile,
  safeOriginalName,
  sanitizeResumeForClient,
  copyProfileResumeToApplication,
  extractDocxPreview,
} = require('../services/resumeService');

const cleanupApplicationFile = async (storedName) => {
  if (!storedName) return;
  try {
    await removeStoredFile(storedName, 'applicationResume');
  } catch (cleanupError) {
    console.error('Failed to clean up application resume:', cleanupError.message);
  }
};

const sanitizeApplicationForClient = (app) => {
  if (!app) return null;
  const plain = typeof app.toObject === 'function' ? app.toObject() : { ...app };
  const resume = sanitizeResumeForClient(plain.resume);
  return {
    ...plain,
    resume,
  };
};

const resolveStoredApplicationResumePath = (storedName) => {
  const primaryPath = getSafeStoredPath(storedName, 'applicationResume');
  if (primaryPath && fs.existsSync(primaryPath)) return primaryPath;
  const fallbackPath = getSafeStoredPath(storedName, 'resume');
  if (fallbackPath && fs.existsSync(fallbackPath)) return fallbackPath;
  return null;
};

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    res.status(400).json({
      success: false,
      message: formatted[0].message,
      errors: formatted,
    });
    return true;
  }
  return false;
};

/**
 * POST /api/applications/:jobId
 * Submits a job application for the authenticated user with an immutable resume snapshot.
 */
const applyToJob = async (req, res, next) => {
  const uploadedFile = req.file || null;
  let storedSnapshotName = uploadedFile?.filename || null;
  let saved = false;

  try {
    if (handleValidation(req, res)) {
      await cleanupApplicationFile(storedSnapshotName);
      return;
    }

    const { jobId } = req.params;
    const userId = req.user.id;
    const { coverLetter, phone = '', portfolioUrl = '' } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      await cleanupApplicationFile(storedSnapshotName);
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    if (!job.isActive || job.isExpired) {
      await cleanupApplicationFile(storedSnapshotName);
      return res.status(400).json({
        success: false,
        message: 'This job is closed or has passed its application deadline.',
      });
    }

    const existingApplication = await Application.findOne({ userId, jobId });
    if (existingApplication) {
      await cleanupApplicationFile(storedSnapshotName);
      return res.status(409).json({
        success: false,
        message: 'You have already applied to this job.',
        application: sanitizeApplicationForClient(existingApplication),
      });
    }

    let resumeMetadata;
    if (uploadedFile) {
      if (uploadedFile.size < 1 || uploadedFile.size > MAX_RESUME_SIZE) {
        await cleanupApplicationFile(storedSnapshotName);
        return res.status(400).json({
          success: false,
          message: 'Resume size must be between 1 byte and 5 MB.',
        });
      }

      if (!validateResumeSignature(uploadedFile.path, uploadedFile.mimetype)) {
        await cleanupApplicationFile(storedSnapshotName);
        return res.status(400).json({
          success: false,
          message: 'The uploaded resume does not match a valid PDF or DOCX file signature.',
        });
      }

      resumeMetadata = {
        originalName: safeOriginalName(uploadedFile.originalname),
        storedName: uploadedFile.filename,
        mimeType: uploadedFile.mimetype,
        size: uploadedFile.size,
        storageKey: uploadedFile.filename,
        source: 'custom',
        uploadedAt: new Date(),
      };
    } else {
      const profile = await Profile.findOne({ userId }).select('resume');
      if (!profile?.resume?.storedName) {
        return res.status(400).json({
          success: false,
          message: 'Please upload a resume before submitting your application.',
        });
      }

      resumeMetadata = await copyProfileResumeToApplication(profile.resume);
      storedSnapshotName = resumeMetadata.storedName;
    }

    const application = await Application.create({
      userId,
      jobId,
      coverLetter: coverLetter.trim(),
      resumeRef: resumeMetadata.originalName,
      resume: resumeMetadata,
      applicantSnapshot: {
        name: req.user.name,
        email: req.user.email,
        phone: phone ? String(phone).trim() : '',
        portfolioUrl: portfolioUrl ? String(portfolioUrl).trim() : '',
      },
      status: 'Applied',
      appliedAt: new Date(),
    });
    saved = true;

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      application: sanitizeApplicationForClient(application),
    });
  } catch (error) {
    if (!saved && storedSnapshotName) {
      await cleanupApplicationFile(storedSnapshotName);
    }
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied to this job.',
      });
    }
    return next(error);
  }
};

/**
 * GET /api/applications/my
 * Lists applications belonging strictly to the authenticated user with optional status & search filters.
 */
const getMyApplications = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const userId = req.user.id;
    const { status, q } = req.query;

    const queryFilter = { userId };
    if (status && String(status).trim()) {
      queryFilter.status = String(status).trim();
    }

    const applications = await Application.find(queryFilter)
      .sort({ appliedAt: -1 })
      .populate({
        path: 'jobId',
        select:
          'title company companyLogo location jobType workMode experienceLevel salaryMin salaryMax salaryCurrency isActive applicationDeadline postedAt',
      })
      .lean();

    let filtered = applications.map((app) => {
      const job = app.jobId || null;
      const isJobExpired = job
        ? !job.isActive ||
          Boolean(job.applicationDeadline && new Date(job.applicationDeadline) < new Date())
        : false;

      return {
        ...sanitizeApplicationForClient(app),
        id: app._id.toString(),
        job: job
          ? {
              ...job,
              id: job._id.toString(),
              isExpired: isJobExpired,
            }
          : null,
      };
    });

    if (q && String(q).trim()) {
      const needle = String(q).trim().toLowerCase();
      filtered = filtered.filter((app) => {
        const title = app.job?.title?.toLowerCase() || '';
        const company = app.job?.company?.toLowerCase() || '';
        const location = app.job?.location?.toLowerCase() || '';
        return (
          title.includes(needle) ||
          company.includes(needle) ||
          location.includes(needle)
        );
      });
    }

    return res.status(200).json({
      success: true,
      applications: filtered,
      total: filtered.length,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/:applicationId
 * Fetches single application owned by the authenticated user.
 */
const getApplicationById = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const application = await Application.findById(req.params.applicationId)
      .populate('jobId')
      .lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (application.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this application.',
      });
    }

    return res.status(200).json({
      success: true,
      application: {
        ...sanitizeApplicationForClient(application),
        id: application._id.toString(),
        job: application.jobId || null,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/:applicationId/status
 * Returns status and persisted statusHistory for an application owned by the authenticated user.
 */
const getApplicationStatus = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const application = await Application.findById(req.params.applicationId)
      .select('userId jobId status statusHistory appliedAt updatedAt')
      .lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (application.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this application status.',
      });
    }

    return res.status(200).json({
      success: true,
      status: application.status,
      appliedAt: application.appliedAt,
      statusHistory: Array.isArray(application.statusHistory)
        ? application.statusHistory
        : [],
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/applications/resume/preview
 * Validates and extracts a temporary preview for a newly selected resume before submission.
 */
const previewTemporaryResume = async (req, res, next) => {
  const file = req.file || null;
  try {
    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'A resume file is required for preview.',
      });
    }

    if (file.size < 1 || file.size > MAX_RESUME_SIZE) {
      return res.status(400).json({
        success: false,
        message: 'Resume size must be between 1 byte and 5 MB.',
      });
    }

    if (!validateResumeSignature(file.path, file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'The uploaded resume does not match a valid PDF or DOCX file signature.',
      });
    }

    if (file.mimetype === 'application/pdf') {
      return res.status(200).json({
        success: true,
        data: {
          previewType: 'pdf',
          originalName: safeOriginalName(file.originalname),
          mimeType: file.mimetype,
          size: file.size,
        },
      });
    }

    if (file.mimetype === DOCX_MIME_TYPE) {
      const preview = await extractDocxPreview(file.path);
      return res.status(200).json({
        success: true,
        data: {
          previewType: 'docx',
          originalName: safeOriginalName(file.originalname),
          mimeType: file.mimetype,
          size: file.size,
          ...preview,
        },
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Resume must be a PDF or DOCX file.',
    });
  } catch (error) {
    return next(error);
  } finally {
    if (file?.filename) {
      await cleanupApplicationFile(file.filename);
    }
  }
};

/**
 * GET /api/applications/:applicationId/resume/preview
 * Serves an inline PDF or extracted DOCX preview for an application owned by the user.
 */
const previewApplicationResume = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const application = await Application.findById(req.params.applicationId)
      .select('userId resume')
      .lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (application.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this resume.',
      });
    }

    if (!application.resume?.storedName) {
      return res.status(404).json({
        success: false,
        message: 'No resume attached to this application.',
      });
    }

    const filePath = resolveStoredApplicationResumePath(application.resume.storedName);
    if (!filePath) {
      return res.status(404).json({
        success: false,
        message: 'Resume file is unavailable.',
      });
    }

    if (application.resume.mimeType === 'application/pdf') {
      const safeName = application.resume.originalName.replace(/["\r\n]/g, '_');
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

    if (application.resume.mimeType === DOCX_MIME_TYPE) {
      const preview = await extractDocxPreview(filePath);
      return res.status(200).json({
        success: true,
        data: {
          previewType: 'docx',
          originalName: application.resume.originalName,
          mimeType: application.resume.mimeType,
          size: application.resume.size,
          ...preview,
        },
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Unsupported resume file type.',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/:applicationId/resume/download
 * Securely downloads the resume snapshot attached to an application owned by the user.
 */
const downloadApplicationResume = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const application = await Application.findById(req.params.applicationId)
      .select('userId resume')
      .lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (application.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to download this resume.',
      });
    }

    if (!application.resume?.storedName) {
      return res.status(404).json({
        success: false,
        message: 'No resume attached to this application.',
      });
    }

    const filePath = resolveStoredApplicationResumePath(application.resume.storedName);
    if (!filePath) {
      return res.status(404).json({
        success: false,
        message: 'Resume file is unavailable.',
      });
    }

    const safeName = application.resume.originalName.replace(/["\r\n]/g, '_');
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

module.exports = {
  applyToJob,
  getMyApplications,
  getApplicationById,
  getApplicationStatus,
  previewTemporaryResume,
  previewApplicationResume,
  downloadApplicationResume,
};
