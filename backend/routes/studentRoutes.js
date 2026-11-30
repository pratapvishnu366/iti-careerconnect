const express = require('express');
const router = express.Router();
const {
  getStudentProfile,
  updateStudentProfile,
  uploadResume,
  uploadCertificate,
  uploadProfilePhoto,
  getStudentDashboardStats,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All student routes are protected and require STUDENT role
router.use(protect);
router.use(authorize('STUDENT'));

router.get('/profile', getStudentProfile);
router.put('/profile', updateStudentProfile);
router.post('/resume', upload.single('resume'), uploadResume);
router.post('/certificates', upload.single('certificate'), uploadCertificate);
router.post('/photo', upload.single('photo'), uploadProfilePhoto);
router.get('/dashboard-stats', getStudentDashboardStats);

module.exports = router;
