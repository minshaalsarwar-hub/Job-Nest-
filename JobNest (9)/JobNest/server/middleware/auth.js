const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer '))
      return res.status(401).json({ error: 'Access denied. Please login first.' });

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError')
        return res.status(401).json({ error: 'Session expired. Please login again.' });
      return res.status(401).json({ error: 'Invalid token. Please login again.' });
    }

    const user = await User.findById(decoded.id).select('-password -refreshToken');
    if (!user)
      return res.status(401).json({ error: 'User no longer exists.' });

    if (!user.isActive)
      return res.status(401).json({ error: 'Your account has been suspended.' });

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Authentication failed.' });
  }
};

module.exports = { protect };
