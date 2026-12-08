const userService = require('./userService');
const ServiceError = require('../../utils/serviceError');
const { send } = require('../../utils/controller');
const { clearRefreshCookie } = require('../../utils/authCookie');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = send(async (req) => {
  const data = await userService.updateProfile(req.user._id, req.body);
  return { data, message: 'Profile updated successfully' };
});

// @desc    Change password
// @route   PUT /api/users/password
// @access  Private
exports.changePassword = send(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await userService.changePassword(req.user._id, currentPassword, newPassword);
  clearRefreshCookie(res);
  return { data: null, message: 'Password changed successfully' };
});

// @desc    Upload avatar
// @route   POST /api/users/avatar
// @access  Private
exports.uploadAvatar = send(async (req) => {
  if (!req.file) {
    throw new ServiceError('Please upload an image file', 400);
  }

  const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  const data = await userService.uploadAvatar(req.user._id, req.user.role, avatarUrl);
  return { data, message: 'Avatar updated successfully' };
});

// @desc    Join Nirog Care membership
// @route   POST /api/users/join-membership
// @access  Private
exports.joinMembership = send(async (req) => {
  const data = await userService.joinMembership(req.user._id);
  return {
    data,
    message: 'Congratulations! You are now a Nirog Care Exclusive Member with extra savings and free delivery!'
  };
});
