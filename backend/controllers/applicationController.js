const { validationResult } = require('express-validator');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { getUserMatchingProfile } = require('../utils/jobMatching');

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
 * Submits a job application for the authenticated user, preventing expired jobs and duplicates.
 */
const applyToJob = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const { jobId } = req.params;
    const userId = req.user.id;
    const { coverLetter, phone = '', portfolioUrl = '', resumeRef = '' } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    if (!job.isActive || job.isExpired) {
      return res.status(400).json({
        success: false,
        message: 'This job is closed or has passed its application deadline.',
      });
    }

    const existingApplication = await Application.findOne({ userId, jobId });
    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied to this job.',
        application: existingApplication,
      });
    }

    const profile = await getUserMatchingProfile(userId);
    const resolvedResumeRef = (resumeRef && String(resumeRef).trim()) || profile?.resumeRef || '';

    const application = await Application.create({
      userId,
      jobId,
      coverLetter: coverLetter.trim(),
      resumeRef: resolvedResumeRef,
      applicantSnapshot: {
        name: req.user.name,
        email: req.user.email,
        phone: phone ? String(phone).trim() : '',
        portfolioUrl: portfolioUrl ? String(portfolioUrl).trim() : '',
      },
      status: 'Applied',
      appliedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      application,
    });
  } catch (error) {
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
        ...app,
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
        ...application,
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

module.exports = {
  applyToJob,
  getMyApplications,
  getApplicationById,
  getApplicationStatus,
};
