const express = require('express');
const router = express.Router();
const {
  applyForJob,
  getMyApplications,
  getApplicationById,
  toggleSaveJob,
  getSavedJobs,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Student actions
router.post('/', authorize('STUDENT'), applyForJob);
router.get('/my', authorize('STUDENT'), getMyApplications);
router.post('/save-job/:jobId', authorize('STUDENT'), toggleSaveJob);
router.get('/saved-jobs', authorize('STUDENT'), getSavedJobs);

// View specific application (Student owner, Employer owner, or Admin)
router.get('/:id', getApplicationById);

module.exports = router;
