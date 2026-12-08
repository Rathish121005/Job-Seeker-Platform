const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  applyToJob,
  getMyApplications,
  getApplicationById,
  getApplicationStatus,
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
router.post('/:jobId', applyJobValidator, applyToJob);
router.get('/:applicationId/status', validateObjectIdParam('applicationId'), getApplicationStatus);
router.get('/:applicationId', validateObjectIdParam('applicationId'), getApplicationById);

module.exports = router;
