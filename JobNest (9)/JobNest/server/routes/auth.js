const express = require('express');
const router  = express.Router();
const rateLimit = require('express-rate-limit');

const {
  sendCode, verifyCode,
  register, login, adminLogin,
  logout, refreshToken, getMe
} = require('../controllers/authController');

const { protect } = require('../middleware/auth');

// Extra rate limit for sending emails (max 5 per 15 min per IP)
const emailCodeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many code requests. Please wait 15 minutes.' }
});

// ── Email Verification ──
router.post('/send-code',   emailCodeLimiter, sendCode);
router.post('/verify-code', verifyCode);

// ── Auth ──
router.post('/register',    register);
router.post('/login',       login);
router.post('/admin-login', adminLogin);
router.post('/logout',      protect, logout);
router.post('/refresh',     refreshToken);
router.get ('/me',          protect, getMe);

module.exports = router;
