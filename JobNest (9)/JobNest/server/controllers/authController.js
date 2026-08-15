const User              = require('../models/User');
const EmailVerification = require('../models/EmailVerification');
const jwt               = require('jsonwebtoken');
const { generateAccessToken, generateRefreshToken, sendRefreshToken } = require('../utils/generateToken');
const { generateCode, sendVerificationEmail } = require('../utils/mailer');

// ─── SEND VERIFICATION CODE ───────────────────────────────────────────────────
const sendCode = async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });

    const emailLower = email.toLowerCase().trim();
    const exists = await User.findOne({ email: emailLower });
    if (exists)
      return res.status(400).json({ error: 'An account with this email already exists.' });

    await EmailVerification.deleteMany({ email: emailLower });
    const code = generateCode();
    await EmailVerification.create({
      email: emailLower, code,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      verified: false, attempts: 0
    });

    await sendVerificationEmail(emailLower, code, name || '');
    res.json({ message: `Verification code sent to ${emailLower}. Check your inbox.` });
  } catch (error) {
    console.error('SendCode error:', error.message);
    if (error.message?.includes('GMAIL_APP_PASSWORD') || error.message?.includes('placeholder'))
      return res.status(500).json({ error: 'Email not configured. Open server/.env and set GMAIL_APP_PASSWORD.' });
    if (error.message?.includes('Invalid login') || error.message?.includes('Username and Password'))
      return res.status(500).json({ error: 'Gmail login failed. Check GMAIL_APP_PASSWORD in server/.env — get it from https://myaccount.google.com/apppasswords' });
    res.status(500).json({ error: 'Failed to send code. ' + error.message });
  }
};

// ─── VERIFY CODE ──────────────────────────────────────────────────────────────
const verifyCode = async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code)
      return res.status(400).json({ error: 'Email and code are required.' });

    const emailLower = email.toLowerCase().trim();
    const record = await EmailVerification.findOne({ email: emailLower });

    if (!record)
      return res.status(400).json({ error: 'No code found. Please request a new one.' });
    if (new Date() > record.expiresAt) {
      await record.deleteOne();
      return res.status(400).json({ error: 'Code expired. Please request a new one.' });
    }
    if (record.attempts >= 5) {
      await record.deleteOne();
      return res.status(400).json({ error: 'Too many attempts. Please request a new code.' });
    }
    if (record.code !== code.toString().trim()) {
      record.attempts += 1;
      await record.save();
      const left = 5 - record.attempts;
      return res.status(400).json({ error: `Wrong code. ${left} attempt${left === 1 ? '' : 's'} remaining.` });
    }

    record.verified = true;
    await record.save();
    res.json({ message: 'Email verified! You can now complete registration.' });
  } catch (error) {
    res.status(500).json({ error: 'Verification failed. Please try again.' });
  }
};

// ─── REGISTER ────────────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, password, role, companyName } = req.body;
    if (!name || !email || !password || !role)
      return res.status(400).json({ error: 'All fields are required.' });
    if (!['jobseeker', 'employer'].includes(role))
      return res.status(400).json({ error: 'Role must be jobseeker or employer.' });
    if (role === 'employer' && !companyName)
      return res.status(400).json({ error: 'Company name is required for employers.' });
    if (password.length < 8)
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });

    const emailLower = email.toLowerCase().trim();
    const verRecord  = await EmailVerification.findOne({ email: emailLower, verified: true });
    if (!verRecord)
      return res.status(400).json({ error: 'Email not verified. Please verify your email first.' });

    const exists = await User.findOne({ email: emailLower });
    if (exists)
      return res.status(400).json({ error: 'An account with this email already exists.' });

    const user = await User.create({
      name: name.trim(), email: emailLower, password, role, isVerified: true,
      ...(role === 'employer' && { companyName: companyName.trim() })
    });

    await EmailVerification.deleteMany({ email: emailLower });

    const accessToken  = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id, user.role);
    await User.updateOne({ _id: user._id }, { refreshToken });
    sendRefreshToken(res, refreshToken);

    res.status(201).json({ user, accessToken });
  } catch (error) {
    console.error('Register error:', error.message);
    if (error.code === 11000)
      return res.status(400).json({ error: 'An account with this email already exists.' });
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required.' });

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ error: 'Invalid email or password.' });
    if (!user.isActive)
      return res.status(401).json({ error: 'Account suspended. Contact support.' });
    if (user.role === 'admin')
      return res.status(403).json({ error: 'Admins must use the admin login page.' });

    const accessToken  = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id, user.role);
    await User.updateOne({ _id: user._id }, { refreshToken });
    sendRefreshToken(res, refreshToken);
    res.json({ user, accessToken });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
};

// ─── ADMIN LOGIN ──────────────────────────────────────────────────────────────
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required.' });

    const emailLower = email.toLowerCase().trim();
    const user       = await User.findOne({ email: emailLower, role: 'admin' });

    if (!user) {
      console.log('[AdminLogin] No admin found for:', emailLower);
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const match = await user.matchPassword(password);
    if (!match) {
      console.log('[AdminLogin] Password mismatch for:', emailLower);
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    if (!user.isActive)
      return res.status(401).json({ error: 'Admin account suspended.' });

    const accessToken  = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id, user.role);
    await User.updateOne({ _id: user._id }, { refreshToken });
    sendRefreshToken(res, refreshToken);

    console.log('[AdminLogin] Success:', emailLower);
    res.json({ user, accessToken });
  } catch (error) {
    console.error('[AdminLogin] Error:', error.message);
    res.status(500).json({ error: 'Admin authentication failed. ' + error.message });
  }
};

// ─── LOGOUT — Full session destroy ────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    // Invalidate in DB
    await User.updateOne({ _id: req.user._id }, { refreshToken: '' });
  } catch (e) {
    console.error('Logout DB error:', e.message);
    // Still clear the cookie even if DB fails
  }

  // Clear cookie — EXACT same options as when it was set
  res.clearCookie('jn_refresh', {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path:     '/'
  });

  res.json({ message: 'Logged out.' });
};

// ─── REFRESH TOKEN ────────────────────────────────────────────────────────────
const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.jn_refresh;
    if (!token)
      return res.status(401).json({ error: 'No session.' });

    let decoded;
    try { decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET); }
    catch { return res.status(401).json({ error: 'Session expired.' }); }

    const user = await User.findById(decoded.id);
    // Token must match DB — if logged out, DB has '' so this will fail
    if (!user || user.refreshToken !== token)
      return res.status(401).json({ error: 'Session invalid.' });
    if (!user.isActive)
      return res.status(401).json({ error: 'Account suspended.' });

    const accessToken = generateAccessToken(user._id, user.role);
    res.json({ accessToken });
  } catch (error) {
    res.status(401).json({ error: 'Session error.' });
  }
};

// ─── GET ME ───────────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshToken');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user.' });
  }
};

module.exports = { sendCode, verifyCode, register, login, adminLogin, logout, refreshToken, getMe };
