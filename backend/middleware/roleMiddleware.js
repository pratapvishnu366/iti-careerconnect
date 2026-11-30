/**
 * Role-based access control middleware
 * @param  {...string} roles Allowed roles, e.g. 'ADMIN', 'EMPLOYER', 'STUDENT'
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User role '${req.user.role}' is not authorized to access this resource.`,
      });
    }

    next();
  };
};

/**
 * Ensures employer is approved before performing restricted actions like posting jobs
 */
const requireApprovedEmployer = (req, res, next) => {
  if (req.user.role === 'EMPLOYER' && !req.user.isApproved) {
    return res.status(403).json({
      success: false,
      message: 'Your employer account is currently pending admin approval. You can browse and complete your profile, but posting jobs requires approval.',
    });
  }
  next();
};

module.exports = { authorize, requireApprovedEmployer };
