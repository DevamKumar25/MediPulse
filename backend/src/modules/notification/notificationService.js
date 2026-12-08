const Notification = require('../../models/Notification');
const ServiceError = require('../../utils/serviceError');

const getNotifications = async (userId) => {
  const notifications = await Notification.find({ recipient: userId })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    recipient: userId,
    isRead: false
  });

  return { notifications, unreadCount };
};

const markAsRead = async (userId, id) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: userId },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new ServiceError('Notification not found', 404);
  }

  return notification;
};

const markAllAsRead = async (userId) => {
  await Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true }
  );
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
