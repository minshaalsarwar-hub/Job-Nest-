const express = require('express');
const router = express.Router();
const { applyJob, getSeekerApplications, getEmployerApplications, getJobApplications, updateApplicationStatus, withdrawApplication } = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');

router.post('/apply/:jobId', protect, roleGuard('jobseeker'), applyJob);
router.get('/my-applications', protect, roleGuard('jobseeker'), getSeekerApplications);
router.get('/employer', protect, roleGuard('employer'), getEmployerApplications);
router.get('/job/:jobId', protect, roleGuard('employer'), getJobApplications);
router.put('/:id/status', protect, roleGuard('employer', 'admin'), updateApplicationStatus);
router.delete('/:id/withdraw', protect, roleGuard('jobseeker'), withdrawApplication);

module.exports = router;
