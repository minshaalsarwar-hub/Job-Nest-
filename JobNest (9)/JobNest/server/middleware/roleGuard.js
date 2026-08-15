const roleGuard = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated.' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. This action requires: ${roles.join(' or ')} role.`
      });
    }
    next();
  };
};

module.exports = { roleGuard };
