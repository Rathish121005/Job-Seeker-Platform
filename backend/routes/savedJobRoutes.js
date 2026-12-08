const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getSavedJobs,
  saveJob,
  unsaveJob,
} = require('../controllers/savedJobController');
const { validateObjectIdParam } = require('../validators/jobValidator');

const router = express.Router();

router.use(protect);

router.get('/', getSavedJobs);
router.post('/:jobId', validateObjectIdParam('jobId'), saveJob);
router.delete('/:jobId', validateObjectIdParam('jobId'), unsaveJob);

module.exports = router;
