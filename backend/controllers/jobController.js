const { validationResult } = require('express-validator');
const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');
const Application = require('../models/Application');
const RecentlyViewedJob = require('../models/RecentlyViewedJob');
const JobPreference = require('../models/JobPreference');
const { getUserMatchingProfile, calculateJobMatch } = require('../utils/jobMatching');
const { sanitizeResumeForClient } = require('../services/resumeService');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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

const computeIsExpired = (job) => {
  if (!job.isActive) return true;
  if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
    return true;
  }
  return false;
};

/**
 * Enriches an array of lean job objects with isExpired, and for authenticated users:
 * isSaved, hasApplied, and skillMatch.
 */
const enrichJobsForUser = async (jobs, userId) => {
  if (!Array.isArray(jobs) || jobs.length === 0) return [];

  let savedSet = new Set();
  let appliedMap = new Map();
  let userProfile = null;

  if (userId) {
    const jobIds = jobs.map((j) => j._id);
    const [savedDocs, appDocs, profile] = await Promise.all([
      SavedJob.find({ userId, jobId: { $in: jobIds } }).select('jobId').lean(),
      Application.find({ userId, jobId: { $in: jobIds } })
        .select('_id jobId status appliedAt resume')
        .lean(),
      getUserMatchingProfile(userId),
    ]);

    savedSet = new Set(savedDocs.map((s) => s.jobId.toString()));
    appDocs.forEach((a) => {
      appliedMap.set(a.jobId.toString(), {
        applicationId: a._id.toString(),
        status: a.status,
        appliedAt: a.appliedAt,
        resume: sanitizeResumeForClient(a.resume),
      });
    });
    userProfile = profile;
  }

  return jobs.map((job) => {
    const idStr = job._id.toString();
    const applicationInfo = appliedMap.get(idStr) || null;
    return {
      ...job,
      id: idStr,
      isExpired: computeIsExpired(job),
      isSaved: savedSet.has(idStr),
      hasApplied: Boolean(applicationInfo),
      applicationInfo,
      skillMatch: userProfile ? calculateJobMatch(job, userProfile) : null,
    };
  });
};

/**
 * GET /api/jobs
 * Searchable, filterable, paginated job listing.
 */
const listJobs = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const {
      q,
      location,
      jobType,
      workMode,
      experienceLevel,
      skills,
      category,
      salaryMin,
      salaryMax,
      postedWithin,
      includeExpired,
      sort = 'latest',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};
    const andConditions = [];

    // By default show active jobs; allow expired jobs only if explicitly requested
    if (includeExpired !== 'true') {
      filter.isActive = true;
      andConditions.push({
        $or: [
          { applicationDeadline: null },
          { applicationDeadline: { $gte: new Date() } },
        ],
      });
    }

    if (q && String(q).trim()) {
      const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
      andConditions.push({
        $or: [
          { title: regex },
          { company: regex },
          { description: regex },
          { skills: regex },
          { category: regex },
          { location: regex },
        ],
      });
    }

    if (location && String(location).trim()) {
      filter.location = new RegExp(escapeRegex(String(location).trim()), 'i');
    }

    if (category && String(category).trim()) {
      filter.category = new RegExp(`^${escapeRegex(String(category).trim())}$`, 'i');
    }

    if (jobType && String(jobType).trim()) {
      const types = String(jobType).split(',').map((t) => t.trim()).filter(Boolean);
      if (types.length > 0) filter.jobType = { $in: types };
    }

    if (workMode && String(workMode).trim()) {
      const modes = String(workMode).split(',').map((m) => m.trim()).filter(Boolean);
      if (modes.length > 0) filter.workMode = { $in: modes };
    }

    if (experienceLevel && String(experienceLevel).trim()) {
      const levels = String(experienceLevel)
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean);
      if (levels.length > 0) filter.experienceLevel = { $in: levels };
    }

    if (skills && String(skills).trim()) {
      const skillRegexes = String(skills)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => new RegExp(`^${escapeRegex(s)}$`, 'i'));
      if (skillRegexes.length > 0) {
        filter.skills = { $in: skillRegexes };
      }
    }

    if (salaryMin !== undefined && salaryMin !== '') {
      const minNum = Number(salaryMin);
      if (!Number.isNaN(minNum)) {
        andConditions.push({
          $or: [{ salaryMax: { $gte: minNum } }, { salaryMin: { $gte: minNum } }],
        });
      }
    }

    if (salaryMax !== undefined && salaryMax !== '') {
      const maxNum = Number(salaryMax);
      if (!Number.isNaN(maxNum)) {
        andConditions.push({
          $or: [{ salaryMin: { $lte: maxNum } }, { salaryMax: { $lte: maxNum } }],
        });
      }
    }

    if (postedWithin && String(postedWithin).trim()) {
      const daysMap = { '24h': 1, '7d': 7, '14d': 14, '30d': 30 };
      const days = daysMap[String(postedWithin).trim()];
      if (days) {
        const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        filter.postedAt = { $gte: sinceDate };
      }
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    let sortStage = { postedAt: -1, createdAt: -1 };
    if (sort === 'salary_high') sortStage = { salaryMax: -1, postedAt: -1 };
    if (sort === 'salary_low') sortStage = { salaryMin: 1, postedAt: -1 };

    const [jobs, total, totalActive] = await Promise.all([
      Job.find(filter).sort(sortStage).skip(skip).limit(limitNum).lean(),
      Job.countDocuments(filter),
      Job.countDocuments({
        isActive: true,
        $or: [
          { applicationDeadline: null },
          { applicationDeadline: { $gte: new Date() } },
        ],
      }),
    ]);

    const enriched = await enrichJobsForUser(jobs, req.user?.id || null);

    return res.status(200).json({
      success: true,
      jobs: enriched,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
        hasMore: skip + jobs.length < total,
      },
      stats: {
        totalActive,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/featured
 * Returns active, non-expired featured jobs.
 */
const getFeaturedJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({
      isFeatured: true,
      isActive: true,
      $or: [
        { applicationDeadline: null },
        { applicationDeadline: { $gte: new Date() } },
      ],
    })
      .sort({ postedAt: -1 })
      .limit(6)
      .lean();

    const enriched = await enrichJobsForUser(jobs, req.user?.id || null);

    return res.status(200).json({
      success: true,
      jobs: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/recommended
 * Rule-based smart job recommendations based on user skills, experience level,
 * preferred location, and preferred job type.
 */
const getRecommendedJobs = async (req, res, next) => {
  try {
    const activeJobs = await Job.find({
      isActive: true,
      $or: [
        { applicationDeadline: null },
        { applicationDeadline: { $gte: new Date() } },
      ],
    })
      .sort({ postedAt: -1 })
      .limit(40)
      .lean();

    const userId = req.user?.id || null;
    const userProfile = userId ? await getUserMatchingProfile(userId) : null;
    const hasProfileData = Boolean(
      userProfile &&
        (userProfile.skills.length > 0 ||
          userProfile.experienceLevel ||
          userProfile.preferredLocation ||
          userProfile.preferredJobType ||
          userProfile.preferredWorkMode)
    );

    let selectedJobs = activeJobs;

    if (hasProfileData) {
      const scored = activeJobs
        .map((job) => ({
          job,
          match: calculateJobMatch(job, userProfile),
        }))
        .sort((a, b) => {
          const scoreDiff = (b.match.matchPercentage || 0) - (a.match.matchPercentage || 0);
          if (scoreDiff !== 0) return scoreDiff;
          return new Date(b.job.postedAt) - new Date(a.job.postedAt);
        });

      selectedJobs = scored.slice(0, 6).map((item) => item.job);
    } else {
      // Without user skills/preferences, surface latest & featured active roles without faking match %
      selectedJobs = activeJobs.slice(0, 6);
    }

    const enriched = await enrichJobsForUser(selectedJobs, userId);

    return res.status(200).json({
      success: true,
      hasProfileData,
      preferences: userProfile,
      jobs: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/recently-viewed
 * Returns the authenticated user's recently viewed jobs.
 */
const getRecentlyViewedJobs = async (req, res, next) => {
  try {
    const records = await RecentlyViewedJob.find({ userId: req.user.id })
      .sort({ viewedAt: -1 })
      .limit(6)
      .populate('jobId')
      .lean();

    const validJobs = records
      .map((r) => r.jobId)
      .filter(Boolean);

    const enriched = await enrichJobsForUser(validJobs, req.user.id);

    return res.status(200).json({
      success: true,
      jobs: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/preferences
 */
const getPreferences = async (req, res, next) => {
  try {
    const profile = await getUserMatchingProfile(req.user.id);
    return res.status(200).json({
      success: true,
      preferences: profile,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/jobs/preferences
 * Saves user's skills and job preferences for transparent rule-based recommendations.
 */
const updatePreferences = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const {
      skills = [],
      experienceLevel = '',
      preferredLocation = '',
      preferredJobType = '',
      preferredWorkMode = '',
    } = req.body;

    const cleanedSkills = Array.isArray(skills)
      ? [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))]
      : [];

    const updated = await JobPreference.findOneAndUpdate(
      { userId: req.user.id },
      {
        userId: req.user.id,
        skills: cleanedSkills,
        experienceLevel: experienceLevel || '',
        preferredLocation: preferredLocation ? String(preferredLocation).trim() : '',
        preferredJobType: preferredJobType || '',
        preferredWorkMode: preferredWorkMode || '',
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.status(200).json({
      success: true,
      message: 'Job preferences updated successfully.',
      preferences: {
        skills: updated.skills,
        experienceLevel: updated.experienceLevel,
        preferredLocation: updated.preferredLocation,
        preferredJobType: updated.preferredJobType,
        preferredWorkMode: updated.preferredWorkMode,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/:id
 * Returns full details of a job and logs recently viewed for authenticated users.
 */
const getJobById = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const job = await Job.findById(req.params.id).lean();
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    if (req.user?.id) {
      await RecentlyViewedJob.findOneAndUpdate(
        { userId: req.user.id, jobId: job._id },
        { userId: req.user.id, jobId: job._id, viewedAt: new Date() },
        { upsert: true, new: true }
      );
    }

    const [enriched] = await enrichJobsForUser([job], req.user?.id || null);

    return res.status(200).json({
      success: true,
      job: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/:id/related
 * Returns active, non-expired similar jobs matched by overlapping skills, category, or jobType.
 */
const getRelatedJobs = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const currentJob = await Job.findById(req.params.id).lean();
    if (!currentJob) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    const orClauses = [{ jobType: currentJob.jobType }];
    if (currentJob.category) {
      orClauses.push({ category: currentJob.category });
    }
    if (Array.isArray(currentJob.skills) && currentJob.skills.length > 0) {
      orClauses.push({ skills: { $in: currentJob.skills } });
    }

    const related = await Job.find({
      _id: { $ne: currentJob._id },
      isActive: true,
      $and: [
        {
          $or: [
            { applicationDeadline: null },
            { applicationDeadline: { $gte: new Date() } },
          ],
        },
        { $or: orClauses },
      ],
    })
      .sort({ postedAt: -1 })
      .limit(4)
      .lean();

    const enriched = await enrichJobsForUser(related, req.user?.id || null);

    return res.status(200).json({
      success: true,
      jobs: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listJobs,
  getFeaturedJobs,
  getRecommendedJobs,
  getRecentlyViewedJobs,
  getPreferences,
  updatePreferences,
  getJobById,
  getRelatedJobs,
};
