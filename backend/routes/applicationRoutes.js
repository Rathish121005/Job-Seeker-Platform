const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  uploadApplicationResume,
  uploadApplicationResumePreview,
} = require('../middleware/uploadMiddleware');
const {
  applyToJob,
  getMyApplications,
  getApplicationById,
  getApplicationStatus,
  previewTemporaryResume,
  previewApplicationResume,
  downloadApplicationResume,
} = require('../controllers/applicationController');
const {
  validateObjectIdParam,
  applyJobValidator,
  listApplicationsValidator,
} = require('../validators/jobValidator');

const router = express.Router();

// All application endpoints require authenticated session
router.use(protect);

router.get('/my', listApplicationsValidator, getMyApplications);
router.post('/resume/preview', uploadApplicationResumePreview, previewTemporaryResume);
router.post('/:jobId', uploadApplicationResume, applyJobValidator, applyToJob);
router.get(
  '/:applicationId/resume/preview',
  validateObjectIdParam('applicationId'),
  previewApplicationResume
);
router.get(
  '/:applicationId/resume/download',
  validateObjectIdParam('applicationId'),
  downloadApplicationResume
);
router.get('/:applicationId/status', validateObjectIdParam('applicationId'), getApplicationStatus);
router.get('/:applicationId', validateObjectIdParam('applicationId'), getApplicationById);

module.exports = router;
