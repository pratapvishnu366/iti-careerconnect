const express = require('express');
const router = express.Router();
const {
  getAdminDashboardStats,
  getStudents,
  getEmployers,
  updateEmployerApproval,
  toggleUserStatus,
  getAllJobs,
  updateJobStatus,
  getAllApplications,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.use(authorize('ADMIN'));

router.get('/dashboard', getAdminDashboardStats);
router.get('/students', getStudents);
router.get('/employers', getEmployers);
router.patch('/employers/:id/approval', updateEmployerApproval);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/jobs', getAllJobs);
router.patch('/jobs/:id/status', updateJobStatus);
router.get('/applications', getAllApplications);

module.exports = router;
