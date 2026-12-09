const { body, param, query } = require('express-validator');
const mongoose = require('mongoose');
const { JOB_TYPES, WORK_MODES, EXPERIENCE_LEVELS } = require('../models/Job');
const { APPLICATION_STATUSES } = require('../models/Application');

const validateObjectIdParam = (paramName) => [
  param(paramName)
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Invalid resource identifier.'),
];

const listJobsValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be at least 1.'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50.'),
  query('jobType')
    .optional({ values: 'falsy' })
    .custom((val) => {
      const items = String(val).split(',').map((v) => v.trim()).filter(Boolean);
      return items.every((item) => JOB_TYPES.includes(item));
    })
    .withMessage('Invalid job type filter.'),
  query('workMode')
    .optional({ values: 'falsy' })
    .custom((val) => {
      const items = String(val).split(',').map((v) => v.trim()).filter(Boolean);
      return items.every((item) => WORK_MODES.includes(item));
    })
    .withMessage('Invalid work mode filter.'),
  query('experienceLevel')
    .optional({ values: 'falsy' })
    .custom((val) => {
      const items = String(val).split(',').map((v) => v.trim()).filter(Boolean);
      return items.every((item) => EXPERIENCE_LEVELS.includes(item));
    })
    .withMessage('Invalid experience level filter.'),
  query('salaryMin')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0 })
    .withMessage('Minimum salary must be a positive number.'),
  query('salaryMax')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0 })
    .withMessage('Maximum salary must be a positive number.'),
];

const applyJobValidator = [
  ...validateObjectIdParam('jobId'),
  body('coverLetter')
    .trim()
    .notEmpty()
    .withMessage('Please provide a short cover letter or application message.')
    .isLength({ min: 20, max: 2000 })
    .withMessage('Cover letter must be between 20 and 2000 characters.'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 40 })
    .withMessage('Phone number cannot exceed 40 characters.'),
  body('portfolioUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ require_protocol: true })
    .withMessage('Portfolio link must be a valid URL starting with http:// or https://'),
  body('resumeRef')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Resume reference cannot exceed 500 characters.'),
  body('resumeSource')
    .optional({ values: 'falsy' })
    .isIn(['profile', 'custom'])
    .withMessage('Invalid resume source.'),
];

const listApplicationsValidator = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn(APPLICATION_STATUSES)
    .withMessage('Invalid application status filter.'),
];

const updatePreferencesValidator = [
  body('skills')
    .optional()
    .isArray({ max: 30 })
    .withMessage('Skills must be a list of up to 30 items.'),
  body('experienceLevel')
    .optional({ values: 'falsy' })
    .isIn(EXPERIENCE_LEVELS)
    .withMessage('Invalid experience level.'),
  body('preferredLocation')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Preferred location cannot exceed 120 characters.'),
  body('preferredJobType')
    .optional({ values: 'falsy' })
    .isIn(JOB_TYPES)
    .withMessage('Invalid preferred job type.'),
  body('preferredWorkMode')
    .optional({ values: 'falsy' })
    .isIn(WORK_MODES)
    .withMessage('Invalid preferred work mode.'),
];

module.exports = {
  validateObjectIdParam,
  listJobsValidator,
  applyJobValidator,
  listApplicationsValidator,
  updatePreferencesValidator,
};
