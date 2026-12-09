const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  uploadResume,
  uploadProfileAssets,
} = require('../middleware/uploadMiddleware');
const {
  createProfile,
  getProfile,
  updateProfile,
  uploadResumeFile,
  getResume,
  previewResume,
  downloadResume,
  deleteResume,
  getProfilePicture,
} = require('../controllers/profileController');

const router = express.Router();

router.use(protect);
router.post('/onboarding', uploadProfileAssets, createProfile);
router.get('/me', getProfile);
router.put('/me', uploadProfileAssets, updateProfile);
router.get('/picture', getProfilePicture);
router.post('/resume', uploadResume, uploadResumeFile);
router.get('/resume', getResume);
router.get('/resume/preview', previewResume);
router.get('/resume/download', downloadResume);
router.delete('/resume', deleteResume);

module.exports = router;