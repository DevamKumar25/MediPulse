const authService = require('./authService');
const { send } = require('../../utils/controller');
const { setRefreshCookie, clearRefreshCookie, readRefreshCookie } = require('../../utils/authCookie');

const clientMeta = (req) => ({
  userAgent: req.get('user-agent'),
  ip: req.ip
});

const bearerToken = (req) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.split(' ')[1];
  return null;
};

// @desc    Register a new user or doctor
// @route   POST /api/auth/register
// @access  Public
exports.register = send(async (req, res) => {
  const data = await authService.register(req.body, clientMeta(req));
  setRefreshCookie(res, data.refreshToken);
  delete data.refreshToken;
  return { data, message: 'Registration successful', statusCode: 201 };
});

// @desc    Login user or partner
// @route   POST /api/auth/login
// @access  Public
exports.login = send(async (req, res) => {
  const data = await authService.login(req.body, clientMeta(req));
  setRefreshCookie(res, data.refreshToken);
  delete data.refreshToken;
  return { data, message: 'Login successful' };
});

// @desc    Issue a new access token and rotate the refresh cookie
// @route   POST /api/auth/refresh
// @access  Public (refresh cookie)
exports.refresh = send(async (req, res) => {
  try {
    const data = await authService.refresh(readRefreshCookie(req));
    setRefreshCookie(res, data.refreshToken);
    delete data.refreshToken;
    return { data, message: 'Session refreshed' };
  } catch (err) {
    clearRefreshCookie(res);
    throw err;
  }
});

// @desc    End the current session
// @route   POST /api/auth/logout
// @access  Public (refresh cookie or bearer)
exports.logout = send(async (req, res) => {
  await authService.logout({
    refreshToken: readRefreshCookie(req),
    accessToken: bearerToken(req)
  });
  clearRefreshCookie(res);
  return { data: null, message: 'Logged out successfully' };
});

// @desc    Get currently logged-in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = send(async (req) => {
  const data = await authService.getMe(req.user._id);
  return { data, message: 'Current user data' };
});
