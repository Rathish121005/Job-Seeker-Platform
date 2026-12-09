const mongoose = require('mongoose');
const JobPreference = require('../models/JobPreference');
const Profile = mongoose.models.Profile || require('../models/Profile');

const EXPERIENCE_ORDER = ['Fresher', 'Entry Level', 'Mid Level', 'Senior Level'];

const SKILL_ALIAS_MAP = {
  js: 'javascript',
  'java script': 'javascript',
  javascript: 'javascript',
  ts: 'typescript',
  typescript: 'typescript',
  java: 'java',
  python: 'python',
  py: 'python',
  react: 'react',
  reactjs: 'react',
  'react.js': 'react',
  node: 'node.js',
  nodejs: 'node.js',
  'node.js': 'node.js',
  express: 'express.js',
  expressjs: 'express.js',
  'express.js': 'express.js',
  next: 'next.js',
  nextjs: 'next.js',
  'next.js': 'next.js',
  vue: 'vue.js',
  vuejs: 'vue.js',
  'vue.js': 'vue.js',
  springboot: 'spring boot',
  'spring-boot': 'spring boot',
  'spring boot': 'spring boot',
  mysql: 'mysql',
  'my sql': 'mysql',
  mongo: 'mongodb',
  mongodb: 'mongodb',
  postgres: 'postgresql',
  postgresql: 'postgresql',
  sql: 'sql',
  html: 'html',
  html5: 'html',
  css: 'css',
  css3: 'css',
  tailwind: 'tailwind css',
  tailwindcss: 'tailwind css',
  'tailwind css': 'tailwind css',
  rest: 'rest api',
  'rest api': 'rest api',
  'rest apis': 'rest api',
  restful: 'rest api',
  'restful api': 'rest api',
  'restful apis': 'rest api',
  'restful web service': 'rest api',
  'restful web services': 'rest api',
  git: 'git',
  github: 'github',
  docker: 'docker',
  kubernetes: 'kubernetes',
  k8s: 'kubernetes',
  aws: 'aws',
  'amazon web services': 'aws',
  gcp: 'gcp',
  'google cloud': 'gcp',
  cicd: 'ci/cd',
  'ci/cd': 'ci/cd',
  'ci cd': 'ci/cd',
};

const normalizeSkillName = (skill) => {
  const cleaned = String(skill || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!cleaned) return '';
  if (SKILL_ALIAS_MAP[cleaned]) return SKILL_ALIAS_MAP[cleaned];
  const compact = cleaned.replace(/[.\-_]/g, '');
  if (SKILL_ALIAS_MAP[compact]) return SKILL_ALIAS_MAP[compact];
  return cleaned;
};

const locationsMatch = (prefLocation, jobLocation) => {
  const pref = String(prefLocation || '').trim().toLowerCase();
  const jobLoc = String(jobLocation || '').trim().toLowerCase();
  if (!pref || !jobLoc) return false;
  if (jobLoc.includes(pref) || pref.includes(jobLoc)) return true;

  const prefCity = pref.split(',')[0].trim();
  const jobCity = jobLoc.split(',')[0].trim();
  return Boolean(
    prefCity &&
      jobCity &&
      prefCity.length >= 2 &&
      jobCity.length >= 2 &&
      (jobCity.includes(prefCity) || prefCity.includes(jobCity))
  );
};

/**
 * Safely collects user skills and preferences from JobPreference and Member 3's
 * Profile model (manualSkills, extractedSkills, location, and resume metadata).
 */
const getUserMatchingProfile = async (userId) => {
  if (!userId) return null;

  const [pref, externalProfile] = await Promise.all([
    JobPreference.findOne({ userId }).lean(),
    Profile.findOne({ userId }).lean(),
  ]);

  const combinedSkillsMap = new Map();
  const addSkills = (arr) => {
    if (Array.isArray(arr)) {
      arr.forEach((s) => {
        const cleaned = String(s || '').trim();
        const key = normalizeSkillName(cleaned);
        if (cleaned && key && !combinedSkillsMap.has(key)) {
          combinedSkillsMap.set(key, cleaned);
        }
      });
    }
  };

  addSkills(pref?.skills);
  addSkills(externalProfile?.manualSkills);
  addSkills(externalProfile?.extractedSkills);
  addSkills(externalProfile?.skills);
  addSkills(externalProfile?.resumeSkills);

  return {
    skills: Array.from(combinedSkillsMap.values()),
    experienceLevel: pref?.experienceLevel || externalProfile?.experienceLevel || '',
    preferredLocation:
      pref?.preferredLocation || externalProfile?.preferredLocation || externalProfile?.location || '',
    hasExplicitPreferenceLocation: Boolean(
      pref?.preferredLocation || externalProfile?.preferredLocation
    ),
    preferredJobType: pref?.preferredJobType || externalProfile?.preferredJobType || '',
    preferredWorkMode: pref?.preferredWorkMode || externalProfile?.preferredWorkMode || '',
    resumeRef:
      externalProfile?.resume?.originalName ||
      externalProfile?.resumeUrl ||
      externalProfile?.resumePath ||
      externalProfile?.resumeName ||
      '',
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
    Boolean(userProfile.hasExplicitPreferenceLocation) ||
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

  const normalizedUserSkills = new Set(
    userSkills.map((s) => normalizeSkillName(s)).filter(Boolean)
  );
  const matchingSkills = [];
  const missingSkills = [];

  for (const skill of jobSkills) {
    if (normalizedUserSkills.has(normalizeSkillName(skill))) {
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
    const locMatch = locationsMatch(userProfile.preferredLocation, job?.location);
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
  normalizeSkillName,
};
