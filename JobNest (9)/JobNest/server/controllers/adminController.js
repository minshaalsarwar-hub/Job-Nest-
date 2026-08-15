const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

const getStats = async (req, res) => {
  try {
    const { period = 'daily' } = req.query;

    const [totalUsers, totalJobs, totalApplications, totalEmployers, totalSeekers, activeJobs] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      Job.countDocuments(),
      Application.countDocuments(),
      User.countDocuments({ role: 'employer' }),
      User.countDocuments({ role: 'jobseeker' }),
      Job.countDocuments({ status: 'active' })
    ]);

    // Generate chart data based on period
    let groupFormat, daysBack;
    if (period === 'daily') { groupFormat = '%Y-%m-%d'; daysBack = 30; }
    else if (period === 'monthly') { groupFormat = '%Y-%m'; daysBack = 365; }
    else { groupFormat = '%Y'; daysBack = 365 * 3; }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    const [userRegistrations, jobsPosted, applications] = await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: startDate }, role: { $ne: 'admin' } } },
        { $group: { _id: { $dateToString: { format: groupFormat, date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Job.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: { $dateToString: { format: groupFormat, date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Application.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: { $dateToString: { format: groupFormat, date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    const jobsByCategory = await Job.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }, { $limit: 8 }
    ]);

    res.json({
      totals: { totalUsers, totalJobs, totalApplications, totalEmployers, totalSeekers, activeJobs },
      charts: { userRegistrations, jobsPosted, applications, jobsByCategory }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { role, status, search, page = 1, limit = 15 } = req.query;
    const filter = { role: { $ne: 'admin' } };
    if (role) filter.role = role;
    if (status === 'active') filter.isActive = true;
    if (status === 'suspended') filter.isActive = false;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { companyName: { $regex: search, $options: 'i' } }
    ];

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') return res.status(404).json({ error: 'User not found.' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ user, message: `User ${user.isActive ? 'activated' : 'suspended'} successfully.` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') return res.status(404).json({ error: 'User not found.' });
    await Application.deleteMany({ $or: [{ applicant: user._id }, { employer: user._id }] });
    await Job.deleteMany({ employer: user._id });
    await user.deleteOne();
    res.json({ message: 'User and all associated data deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllJobs = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 15 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { companyName: { $regex: search, $options: 'i' } }
    ];

    const total = await Job.countDocuments(filter);
    const jobs = await Job.find(filter)
      .populate('employer', 'name email companyName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ jobs, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateJobAdmin = async (req, res) => {
  try {
    const { status, isFeatured } = req.body;
    const update = {};
    if (status) update.status = status;
    if (isFeatured !== undefined) update.isFeatured = isFeatured;

    const job = await Job.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('employer', 'name companyName');
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    res.json({ job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteJobAdmin = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    await Application.deleteMany({ job: req.params.id });
    res.json({ message: 'Job and applications deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getStats, getAllUsers, toggleUserStatus, deleteUser, getAllJobs, updateJobAdmin, deleteJobAdmin };
