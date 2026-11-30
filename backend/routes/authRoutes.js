const express = require('express');
const router = express.Router();
const {
  registerStudent,
  registerEmployer,
  login,
  getMe,
  updatePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register-student', registerStudent);
router.post('/register-employer', registerEmployer);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

module.exports = router;
