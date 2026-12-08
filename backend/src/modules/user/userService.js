const User = require('../../models/User');
const Doctor = require('../../models/Doctor');
const UserSession = require('../../models/UserSession');
const ServiceError = require('../../utils/serviceError');
const { validatePassword } = require('../../utils/passwordValidator');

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

  const passwordCheck = validatePassword(newPassword, {
    email: user.email,
    name: user.name,
    phone: user.phone
  });
  if (!passwordCheck.isValid) {
    throw new ServiceError(passwordCheck.errors[0], 400, 'WEAK_PASSWORD');
  }

  user.password = newPassword;
  await user.save();
  await UserSession.updateMany({ user: userId, isActive: true }, { isActive: false });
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
