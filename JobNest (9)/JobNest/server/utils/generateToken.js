const jwt = require('jsonwebtoken');

const generateAccessToken = (id, role) => {
  return jwt.sign(
    { id: id.toString(), role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m' }
  );
};

const generateRefreshToken = (id, role) => {
  return jwt.sign(
    { id: id.toString(), role },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
  );
};

// Cookie options MUST be identical in set & clear
const COOKIE_OPTIONS = {
  httpOnly: true,                                       // JS cannot read this cookie
  secure:   process.env.NODE_ENV === 'production',      // HTTPS only in prod
  sameSite: 'lax',                                      // works in local dev
  path:     '/',                                        // available site-wide
  maxAge:   7 * 24 * 60 * 60 * 1000                    // 7 days
};

const sendRefreshToken = (res, token) => {
  res.cookie('jn_refresh', token, COOKIE_OPTIONS);
};

module.exports = { generateAccessToken, generateRefreshToken, sendRefreshToken, COOKIE_OPTIONS };
