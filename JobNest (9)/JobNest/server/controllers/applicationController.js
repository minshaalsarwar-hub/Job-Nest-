const Application = require('../models/Application');
const Job = require('../models/Job');

const applyJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job || job.status !== 'active')
      return res.status(404).json({ error: 'Job not available.' });

    const existing = await Application.findOne({ job: req.params.jobId, applicant: req.user._id });
    if (existing) return res.status(400).json({ error: 'You have already applied to this job.' });

    const application = await Application.create({
      job: req.params.jobId,
      applicant: req.user._id,
      employer: job.employer,
      coverLetter: req.body.coverLetter || '',
      resume: req.user.resume || ''
    });

    await Job.findByIdAndUpdate(req.params.jobId, { $inc: { applicantsCount: 1 } });
    res.status(201).json({ application, message: 'Application submitted successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSeekerApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title companyName companyLogo location jobType workMode salaryMin salaryMax currency status')
      .populate('employer', 'name companyName')
      .sort({ createdAt: -1 });
    res.json({ applications });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getEmployerApplications = async (req, res) => {
  try {
    const applications = await Application.find({ employer: req.user._id })
      .populate('job', 'title location jobType')
      .populate('applicant', 'name email avatar skills experience location resume country')
      .sort({ createdAt: -1 });
    res.json({ applications });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    if (job.employer.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not authorized.' });

    const applications = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email avatar skills experience location resume country')
      .sort({ createdAt: -1 });
    res.json({ applications });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    if (application.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ error: 'Not authorized.' });

    application.status = req.body.status;
    if (req.body.notes !== undefined) application.notes = req.body.notes;
    await application.save();

    res.json({ application, message: `Status updated to ${req.body.status}.` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, applicant: req.user._id });
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    if (application.status !== 'pending')
      return res.status(400).json({ error: 'Cannot withdraw application at this stage.' });
    await application.deleteOne();
    await Job.findByIdAndUpdate(application.job, { $inc: { applicantsCount: -1 } });
    res.json({ message: 'Application withdrawn.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { applyJob, getSeekerApplications, getEmployerApplications, getJobApplications, updateApplicationStatus, withdrawApplication };
