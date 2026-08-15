const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true, maxlength: 100 },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:   { type: String, required: true, minlength: 8 },
  role:       { type: String, enum: ['jobseeker', 'employer', 'admin'], default: 'jobseeker' },
  avatar:     { type: String, default: '' },
  isVerified: { type: Boolean, default: true },
  isActive:   { type: Boolean, default: true },

  // Job Seeker
  resume:     { type: String, default: '' },
  skills:     [{ type: String }],
  experience: { type: String, default: '' },
  location:   { type: String, default: '' },
  country:    { type: String, default: '' },
  bio:        { type: String, default: '' },

  // Employer
  companyName:        { type: String, default: '' },
  companyLogo:        { type: String, default: '' },
  companyWebsite:     { type: String, default: '' },
  companySize:        { type: String, default: '' },
  industry:           { type: String, default: '' },
  companyDescription: { type: String, default: '' },

  refreshToken: { type: String, default: '' },
}, { timestamps: true });

// Hash password ONLY when it is actually modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
