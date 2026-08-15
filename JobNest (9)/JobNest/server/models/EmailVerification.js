const mongoose = require('mongoose');

const emailVerificationSchema = new mongoose.Schema({
  email: {
    type:     String,
    required: true,
    lowercase: true,
    trim:     true,
    index:    true
  },
  code: {
    type:     String,
    required: true
  },
  expiresAt: {
    type:    Date,
    required: true,
    index:   { expireAfterSeconds: 0 }   // MongoDB auto-deletes expired docs
  },
  verified: {
    type:    Boolean,
    default: false
  },
  attempts: {
    type:    Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('EmailVerification', emailVerificationSchema);
