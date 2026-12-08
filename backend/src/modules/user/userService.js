const User = require('../../models/User');
const Doctor = require('../../models/Doctor');
const ServiceError = require('../../utils/serviceError');

const updateProfile = async (userId, body) => {
  const allowedFields = ['name', 'phone', 'dob', 'gender', 'bloodGroup', 'city', 'language', 'notificationPreferences'];
  const updateData = {};

  allowedFields.forEach((field) => {
    if (body[field] !== undefined) {
      updateData[field] = body[field];
    }
  });

  return User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true }
  );
};

const changePassword = async (userId, currentPassword, newPassword) => {
  if (!currentPassword || !newPassword) {
    throw new ServiceError('Please provide both current and new passwords', 400);
  }

  const user = await User.findById(userId).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ServiceError('Current password does not match', 400);
  }

  user.password = newPassword;
  await user.save();
};

const uploadAvatar = async (userId, role, avatarUrl) => {
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { avatar: avatarUrl },
    { new: true }
  );

  let updatedDoctor = null;
  if (role === 'partner') {
    updatedDoctor = await Doctor.findOneAndUpdate(
      { user: userId },
      { photo: avatarUrl },
      { new: true }
    );
  }

  return { avatar: avatarUrl, user: updatedUser, doctor: updatedDoctor };
};

const joinMembership = async (userId) => {
  return User.findByIdAndUpdate(
    userId,
    {
      isMember: true,
      memberSince: new Date()
    },
    { new: true }
  );
};

module.exports = {
  updateProfile,
  changePassword,
  uploadAvatar,
  joinMembership
};
