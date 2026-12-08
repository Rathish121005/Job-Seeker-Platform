const { validationResult } = require('express-validator');
const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');
const Application = require('../models/Application');
const { getUserMatchingProfile, calculateJobMatch } = require('../utils/jobMatching');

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
 * GET /api/saved-jobs
 * Lists all jobs saved by the authenticated user.
 */
const getSavedJobs = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const savedDocs = await SavedJob.find({ userId })
      .sort({ savedAt: -1 })
      .populate('jobId')
      .lean();

    const validDocs = savedDocs.filter((doc) => Boolean(doc.jobId));
    const jobIds = validDocs.map((doc) => doc.jobId._id);

    const [applications, userProfile] = await Promise.all([
      Application.find({ userId, jobId: { $in: jobIds } })
        .select('_id jobId status appliedAt')
        .lean(),
      getUserMatchingProfile(userId),
    ]);

    const appMap = new Map();
    applications.forEach((app) => {
      appMap.set(app.jobId.toString(), {
        applicationId: app._id.toString(),
        status: app.status,
        appliedAt: app.appliedAt,
      });
    });

    const jobs = validDocs.map((doc) => {
      const job = doc.jobId;
      const idStr = job._id.toString();
      const isExpired =
        !job.isActive ||
        Boolean(job.applicationDeadline && new Date(job.applicationDeadline) < new Date());
      const applicationInfo = appMap.get(idStr) || null;

      return {
        ...job,
        id: idStr,
        savedAt: doc.savedAt,
        isSaved: true,
        isExpired,
        hasApplied: Boolean(applicationInfo),
        applicationInfo,
        skillMatch: userProfile ? calculateJobMatch(job, userProfile) : null,
      };
    });

    return res.status(200).json({
      success: true,
      jobs,
      total: jobs.length,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/saved-jobs/:jobId
 * Saves a job for the authenticated user.
 */
const saveJob = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const { jobId } = req.params;
    const userId = req.user.id;

    const job = await Job.findById(jobId).select('_id').lean();
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    const existing = await SavedJob.findOne({ userId, jobId });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Job is already in your saved list.',
        savedJob: existing,
      });
    }

    const savedJob = await SavedJob.create({
      userId,
      jobId,
      savedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Job saved successfully.',
      savedJob,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: 'Job is already in your saved list.',
      });
    }
    return next(error);
  }
};

/**
 * DELETE /api/saved-jobs/:jobId
 * Removes a job from the authenticated user's saved list.
 */
const unsaveJob = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const { jobId } = req.params;
    const userId = req.user.id;

    const deleted = await SavedJob.findOneAndDelete({ userId, jobId });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Saved job not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Job removed from saved jobs.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getSavedJobs,
  saveJob,
  unsaveJob,
};
