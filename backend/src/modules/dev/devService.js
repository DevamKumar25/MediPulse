const Notification = require('../../models/Notification');
const { emitToUser, emitToDoctor } = require('../../sockets/socket');

const emitTest = async ({ targetType, targetId, event, payload, createNotification }) => {
  let notification = null;
  if (createNotification) {
    notification = await Notification.create({
      recipient: targetId,
      type: 'system',
      title: payload?.title || 'Test Notification',
      message: payload?.message || 'This is a real-time socket simulation test',
      link: payload?.link || ''
    });
  }

  const dataToSend = {
    ...payload,
    ...(notification && { notification })
  };

  if (targetType === 'doctor') {
    emitToDoctor(targetId, event || 'appointment:new', dataToSend);
  } else {
    emitToUser(targetId, event || 'notification:new', dataToSend);
  }

  return { targetType, targetId, event, payload: dataToSend };
};

module.exports = { emitTest };
