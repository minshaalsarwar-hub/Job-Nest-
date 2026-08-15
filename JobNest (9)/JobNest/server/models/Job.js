const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  responsibilities: [{ type: String }],
  benefits: [{ type: String }],

  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: true },
  companyLogo: { type: String, default: '' },

  location: { type: String, required: true },
  country: { type: String, required: true },
  jobType: { type: String, enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance'], required: true },
  workMode: { type: String, enum: ['on-site', 'remote', 'hybrid'], required: true },
  category: { type: String, required: true },

  salaryMin: { type: Number, default: 0 },
  salaryMax: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  salaryPeriod: { type: String, enum: ['hourly', 'monthly', 'yearly'], default: 'monthly' },

  experience: { type: String, enum: ['entry', 'mid', 'senior', 'lead', 'any'], default: 'any' },
  skills: [{ type: String }],
  deadline: { type: Date },

  status: { type: String, enum: ['active', 'closed', 'pending', 'rejected'], default: 'active' },
  isFeatured: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  applicantsCount: { type: Number, default: 0 },
}, { timestamps: true });

jobSchema.index({ title: 'text', description: 'text', skills: 'text', companyName: 'text' });

module.exports = mongoose.model('Job', jobSchema);
