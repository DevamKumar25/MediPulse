const User = require('../models/User');
const Doctor = require('../models/Doctor');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'dob', 'gender', 'bloodGroup', 'city', 'language', 'notificationPreferences'];
  const updateData = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  return successResponse(res, updatedUser, 'Profile updated successfully');
});

// @desc    Change password
// @route   PUT /api/users/password
// @access  Private
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return errorResponse(res, 'Please provide both current and new passwords', 400);
  }

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return errorResponse(res, 'Current password does not match', 400);
  }

  user.password = newPassword;
  await user.save();

  return successResponse(res, null, 'Password changed successfully');
});

// @desc    Upload avatar
// @route   POST /api/users/avatar
// @access  Private
exports.uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return errorResponse(res, 'Please upload an image file', 400);
  }

  const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: avatarUrl },
    { new: true }
  );

  let updatedDoctor = null;
  if (req.user.role === 'partner') {
    updatedDoctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { photo: avatarUrl },
      { new: true }
    );
  }

  return successResponse(res, { avatar: avatarUrl, user: updatedUser, doctor: updatedDoctor }, 'Avatar updated successfully');
});

// @desc    Join Nirog Care membership
// @route   POST /api/users/join-membership
// @access  Private
exports.joinMembership = asyncHandler(async (req, res) => {
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      isMember: true,
      memberSince: new Date()
    },
    { new: true }
  );

  return successResponse(res, updatedUser, 'Congratulations! You are now a Nirog Care Exclusive Member with extra savings and free delivery!');
});
