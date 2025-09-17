const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Access denied. No user found.' });
      }

      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ 
          message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}` 
        });
      }

      next();
    } catch (error) {
      res.status(500).json({ message: 'Server error in role middleware' });
    }
  };
};

module.exports = roleMiddleware;
