const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { errorResponse } = require('../utils/response');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return errorResponse(res, 'Not authorized to access this route. No token provided.', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'nirogcare_secret_jwt_key_super_secure_2026_dev');
    
    const user = await User.findById(decoded.id);
    if (!user) {
      return errorResponse(res, 'No user found with this id', 401);
    }

    req.user = user;

    // If user is a partner/doctor, attach doctor profile if available
    if (user.role === 'partner') {
      const doctor = await Doctor.findOne({ user: user._id });
      req.doctor = doctor;
    }

    next();
  } catch (err) {
    return errorResponse(res, 'Not authorized to access this route. Invalid token.', 401);
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return errorResponse(res, `User role '${req.user.role}' is not authorized to access this route`, 403);
    }
    next();
  };
};

module.exports = { protect, authorize };
