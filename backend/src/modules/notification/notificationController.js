const notificationService = require('./notificationService');
const { send } = require('../../utils/controller');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = send(async (req) => {
  const data = await notificationService.getNotifications(req.user._id);
  return { data };
});

// @desc    Mark single notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = send(async (req) => {
  const data = await notificationService.markAsRead(req.user._id, req.params.id);
  return { data, message: 'Notification marked as read' };
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = send(async (req) => {
  await notificationService.markAllAsRead(req.user._id);
  return { data: null, message: 'All notifications marked as read' };
});
