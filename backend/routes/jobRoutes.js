const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { optionalAuth } = require('../middleware/optionalAuth');
const {
  listJobs,
  getFeaturedJobs,
  getRecommendedJobs,
  getRecentlyViewedJobs,
  getPreferences,
  updatePreferences,
  getJobById,
  getRelatedJobs,
} = require('../controllers/jobController');
const {
  validateObjectIdParam,
  listJobsValidator,
  updatePreferencesValidator,
} = require('../validators/jobValidator');

const router = express.Router();

// Static routes must precede dynamic :id routes
router.get('/featured', optionalAuth, getFeaturedJobs);
router.get('/recommended', optionalAuth, getRecommendedJobs);
router.get('/recently-viewed', protect, getRecentlyViewedJobs);
router.get('/preferences', protect, getPreferences);
router.put('/preferences', protect, updatePreferencesValidator, updatePreferences);

router.get('/', optionalAuth, listJobsValidator, listJobs);
router.get('/:id/related', optionalAuth, validateObjectIdParam('id'), getRelatedJobs);
router.get('/:id', optionalAuth, validateObjectIdParam('id'), getJobById);

module.exports = router;
