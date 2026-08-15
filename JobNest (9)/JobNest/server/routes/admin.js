const express = require('express');
const router = express.Router();
const { getStats, getAllUsers, toggleUserStatus, deleteUser, getAllJobs, updateJobAdmin, deleteJobAdmin } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');

router.use(protect, roleGuard('admin'));

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/jobs', getAllJobs);
router.put('/jobs/:id', updateJobAdmin);
router.delete('/jobs/:id', deleteJobAdmin);

module.exports = router;
