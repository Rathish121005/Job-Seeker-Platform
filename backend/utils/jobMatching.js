const mongoose = require('mongoose');
const JobPreference = require('../models/JobPreference');

const EXPERIENCE_ORDER = ['Fresher', 'Entry Level', 'Mid Level', 'Senior Level'];

/**
 * Safely collects user skills and preferences from JobPreference and, if Member 3
 * has registered a Profile model/collection, merges its skills/resume/location fields.
 */
const getUserMatchingProfile = async (userId) => {
  if (!userId) return null;

  const pref = await JobPreference.findOne({ userId }).lean();
  let externalProfile = null;

  // Gracefully read Member 3 Profile model if registered on Mongoose
  if (mongoose.models.Profile) {
    externalProfile = await mongoose.models.Profile.findOne({ userId }).lean();
  }

  const combinedSkills = new Set();
  const addSkills = (arr) => {
    if (Array.isArray(arr)) {
      arr.forEach((s) => {
        const cleaned = String(s || '').trim();
        if (cleaned) combinedSkills.add(cleaned);
      });
    }
  };

  addSkills(pref?.skills);
  addSkills(externalProfile?.skills);
  addSkills(externalProfile?.resumeSkills);

  return {
    skills: Array.from(combinedSkills),
    experienceLevel: pref?.experienceLevel || externalProfile?.experienceLevel || '',
    preferredLocation:
      pref?.preferredLocation || externalProfile?.preferredLocation || externalProfile?.location || '',
    preferredJobType: pref?.preferredJobType || externalProfile?.preferredJobType || '',
    preferredWorkMode: pref?.preferredWorkMode || externalProfile?.preferredWorkMode || '',
    resumeRef: externalProfile?.resumeUrl || externalProfile?.resumePath || externalProfile?.resumeName || '',
  };
};

/**
 * Transparent rule-based skill & job match calculation (0 - 100%).
 * Weights:
 *  - Required skills overlap: 60%
 *  - Experience level alignment: 20%
 *  - Location / Remote alignment: 10%
 *  - Preferred job type alignment: 10%
 *
 * Returns null matchPercentage when user has not provided any skills/preferences.
 */
const calculateJobMatch = (job, userProfile) => {
  const jobSkills = Array.isArray(job?.skills) ? job.skills : [];
  if (!userProfile) {
    return {
      hasProfileData: false,
      matchPercentage: null,
      matchingSkills: [],
      missingSkills: jobSkills,
    };
  }

  const userSkills = Array.isArray(userProfile.skills) ? userProfile.skills : [];
  const hasAnySignal =
    userSkills.length > 0 ||
    Boolean(userProfile.experienceLevel) ||
    Boolean(userProfile.preferredLocation) ||
    Boolean(userProfile.preferredJobType) ||
    Boolean(userProfile.preferredWorkMode);

  if (!hasAnySignal) {
    return {
      hasProfileData: false,
      matchPercentage: null,
      matchingSkills: [],
      missingSkills: jobSkills,
    };
  }

  const normalizedUserSkills = new Set(userSkills.map((s) => s.toLowerCase()));
  const matchingSkills = [];
  const missingSkills = [];

  for (const skill of jobSkills) {
    if (normalizedUserSkills.has(skill.toLowerCase())) {
      matchingSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  let totalWeight = 0;
  let earnedPoints = 0;

  // 1. Skills (weight 60)
  if (userSkills.length > 0 && jobSkills.length > 0) {
    totalWeight += 60;
    earnedPoints += (matchingSkills.length / jobSkills.length) * 60;
  }

  // 2. Experience level (weight 20)
  if (userProfile.experienceLevel && job?.experienceLevel) {
    totalWeight += 20;
    const userIdx = EXPERIENCE_ORDER.indexOf(userProfile.experienceLevel);
    const jobIdx = EXPERIENCE_ORDER.indexOf(job.experienceLevel);
    if (userIdx !== -1 && jobIdx !== -1) {
      if (userIdx === jobIdx) {
        earnedPoints += 20;
      } else if (Math.abs(userIdx - jobIdx) === 1) {
        earnedPoints += 10;
      }
    }
  }

  // 3. Location / Work mode (weight 10)
  if (userProfile.preferredLocation || userProfile.preferredWorkMode) {
    totalWeight += 10;
    const prefLoc = (userProfile.preferredLocation || '').toLowerCase();
    const jobLoc = (job?.location || '').toLowerCase();
    const locMatch = prefLoc && jobLoc.includes(prefLoc);
    const modeMatch =
      (userProfile.preferredWorkMode && job?.workMode === userProfile.preferredWorkMode) ||
      job?.workMode === 'Remote';

    if (locMatch || modeMatch) {
      earnedPoints += 10;
    }
  }

  // 4. Job type (weight 10)
  if (userProfile.preferredJobType && job?.jobType) {
    totalWeight += 10;
    if (job.jobType === userProfile.preferredJobType) {
      earnedPoints += 10;
    }
  }

  const matchPercentage =
    totalWeight > 0 ? Math.round((earnedPoints / totalWeight) * 100) : null;

  return {
    hasProfileData: true,
    matchPercentage,
    matchingSkills,
    missingSkills,
  };
};

module.exports = {
  getUserMatchingProfile,
  calculateJobMatch,
};
