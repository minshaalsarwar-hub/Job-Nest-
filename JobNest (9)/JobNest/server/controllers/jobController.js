const Job = require('../models/Job');

const getJobs = async (req, res) => {
  try {
    const { search, location, country, jobType, workMode, experience, category, currency, page = 1, limit = 12, sort = 'latest' } = req.query;
    const filter = { status: 'active' };

    if (search) filter.$text = { $search: search };
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (country) filter.country = { $regex: country, $options: 'i' };
    if (jobType) filter.jobType = jobType;
    if (workMode) filter.workMode = workMode;
    if (experience) filter.experience = experience;
    if (category) filter.category = { $regex: category, $options: 'i' };
    if (currency) filter.currency = currency;

    const sortOptions = { featured: { isFeatured: -1, createdAt: -1 }, latest: { createdAt: -1 }, salary: { salaryMax: -1 } };
    const sortBy = sortOptions[sort] || sortOptions.latest;

    const total = await Job.countDocuments(filter);
    const jobs = await Job.find(filter)
      .populate('employer', 'name companyName companyLogo')
      .sort({ isFeatured: -1, ...sortBy })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ jobs, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'name companyName companyLogo companyWebsite companySize industry companyDescription');
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    await Job.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createJob = async (req, res) => {
  try {
    const job = await Job.create({
      ...req.body,
      employer: req.user._id,
      companyName: req.user.companyName || req.body.companyName,
      companyLogo: req.user.companyLogo || ''
    });
    res.status(201).json({ job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ error: 'Not authorized to edit this job.' });
    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ job: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ error: 'Not authorized.' });
    await job.deleteOne();
    res.json({ message: 'Job deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getEmployerJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getFeaturedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'active', isFeatured: true })
      .populate('employer', 'name companyName companyLogo')
      .sort({ createdAt: -1 }).limit(6);
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getStats = async (req, res) => {
  try {
    const [totalJobs, totalCompanies] = await Promise.all([
      Job.countDocuments({ status: 'active' }),
      Job.distinct('companyName')
    ]);
    res.json({ totalJobs, totalCompanies: totalCompanies.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getJobs, getJob, createJob, updateJob, deleteJob, getEmployerJobs, getFeaturedJobs, getStats };
