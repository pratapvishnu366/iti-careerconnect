const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, requireApprovedEmployer } = require('../middleware/roleMiddleware');
const { verifyToken } = require('../utils/tokenUtils');
const User = require('../models/User');

// Optional auth middleware for public job details to check if user has applied/saved
const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = verifyToken(token);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (e) {
      // ignore invalid token in optional auth
    }
  }
  next();
};

// Public routes
router.get('/', getJobs);
router.get('/:id', optionalAuth, getJobById);

// Protected routes (Employers & Admins)
router.post('/', protect, authorize('EMPLOYER'), requireApprovedEmployer, createJob);
router.put('/:id', protect, authorize('EMPLOYER', 'ADMIN'), updateJob);
router.delete('/:id', protect, authorize('EMPLOYER', 'ADMIN'), deleteJob);

module.exports = router;
