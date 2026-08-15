const express = require('express');
const router = express.Router();
const { getJobs, getJob, createJob, updateJob, deleteJob, getEmployerJobs, getFeaturedJobs, getStats } = require('../controllers/jobController');
const { protect } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');

router.get('/', getJobs);
router.get('/featured', getFeaturedJobs);
router.get('/stats', getStats);
router.get('/my-jobs', protect, roleGuard('employer'), getEmployerJobs);
router.get('/:id', getJob);
router.post('/', protect, roleGuard('employer'), createJob);
router.put('/:id', protect, roleGuard('employer', 'admin'), updateJob);
router.delete('/:id', protect, roleGuard('employer', 'admin'), deleteJob);

module.exports = router;
