const express = require('express');
const router = express.Router();
const {
  getEmployerProfile,
  updateEmployerProfile,
  uploadCompanyLogo,
  getEmployerDashboardStats,
  getEmployerJobs,
  getEmployerApplications,
  updateApplicationStatus,
  getEmployerById,
} = require('../controllers/employerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Protected routes for EMPLOYER (must be declared BEFORE the public '/:id' route,
// otherwise '/profile', '/dashboard-stats' etc. would be captured as an :id)
const employerOnly = [protect, authorize('EMPLOYER')];

router.get('/profile', employerOnly, getEmployerProfile);
router.put('/profile', employerOnly, updateEmployerProfile);
router.post('/logo', employerOnly, upload.single('logo'), uploadCompanyLogo);
router.get('/dashboard-stats', employerOnly, getEmployerDashboardStats);
router.get('/my-jobs', employerOnly, getEmployerJobs);
router.get('/applications', employerOnly, getEmployerApplications);
router.patch('/applications/:id/status', employerOnly, updateApplicationStatus);

// Public route to view employer by id
router.get('/:id', getEmployerById);

module.exports = router;
