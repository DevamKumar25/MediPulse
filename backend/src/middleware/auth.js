const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const UserSession = require('../models/UserSession');
const { verifyToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/response');

const authFailure = (message, code) => {
  const error = new Error(message);
  error.statusCode = 401;
  error.code = code;
  return error;
};

const authenticateToken = async (token) => {
  if (!token) {
    throw authFailure('Not authorized to access this route. No token provided.', 'NO_TOKEN');
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    if (err.message && (err.message.includes('JWT_PRIVATE_KEY') || err.message.includes('JWT_PUBLIC_KEY'))) {
      console.error(err.message);
    }
    throw authFailure('Not authorized to access this route. Invalid token.', 'INVALID_TOKEN');
  }

  if (!decoded?.id || !decoded?.sid || decoded.typ !== 'access' || !mongoose.isValidObjectId(decoded.sid)) {
    throw authFailure('Not authorized to access this route. Invalid token.', 'INVALID_TOKEN');
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw authFailure('No user found with this id', 'NO_USER');
  }

  const status = user.status || 'active';
  if (status !== 'active') {
    await UserSession.updateMany({ user: user._id, isActive: true }, { isActive: false });
    const code = status === 'deleted' ? 'ACCOUNT_DELETED' : 'ACCOUNT_DISABLED';
    throw authFailure('This account is disabled.', code);
  }

  const session = await UserSession.findOne({
    _id: decoded.sid,
    user: user._id,
    isActive: true
  });

  if (!session || session.expiresAt <= new Date()) {
    throw authFailure(
      'Session terminated. Please sign in again.',
      'SESSION_TERMINATED'
    );
  }

  UserSession.updateOne({ _id: session._id }, { lastActivity: new Date() }).catch(() => {});

  let doctor = null;
  if (user.role === 'partner') {
    doctor = await Doctor.findOne({ user: user._id });
  }

  return { user, doctor, session };
};

const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header && header.startsWith('Bearer ') ? header.split(' ')[1] : null;

  try {
    const auth = await authenticateToken(token);
    req.user = auth.user;
    req.doctor = auth.doctor;
    req.sessionId = auth.session._id;
    next();
  } catch (err) {
    return errorResponse(
      res,
      err.message || 'Not authorized to access this route. Invalid token.',
      err.statusCode || 401,
      null,
      err.code || 'INVALID_TOKEN'
    );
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

module.exports = { protect, authorize, authenticateToken };
