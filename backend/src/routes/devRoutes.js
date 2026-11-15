const express = require('express');
const router = express.Router();
const { emitToUser, emitToDoctor } = require('../sockets/socket');
const Notification = require('../models/Notification');
const { successResponse } = require('../utils/response');

router.post('/emit-test', async (req, res) => {
  const { targetType, targetId, event, payload } = req.body;

  let notification = null;
  if (req.body.createNotification) {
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

  return successResponse(res, { targetType, targetId, event, payload: dataToSend }, 'Real-time test event emitted successfully!');
});

module.exports = router;
