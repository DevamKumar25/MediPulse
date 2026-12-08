const authService = require('./authService');
const { send } = require('../../utils/controller');

// @desc    Register a new user or doctor
// @route   POST /api/auth/register
// @access  Public
exports.register = send(async (req) => {
  const data = await authService.register(req.body);
  return { data, message: 'Registration successful', statusCode: 201 };
});

// @desc    Login user or partner
// @route   POST /api/auth/login
// @access  Public
exports.login = send(async (req) => {
  const data = await authService.login(req.body);
  return { data, message: 'Login successful' };
});

// @desc    Get currently logged-in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = send(async (req) => {
  const data = await authService.getMe(req.user._id);
  return { data, message: 'Current user data' };
});
