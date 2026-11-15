const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

let io = null;

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true
    }
  });

  // Authentication middleware for Socket.io handshake
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) {
        return next(new Error('Authentication token missing'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'nirogcare_secret_jwt_key_super_secure_2026_dev');
      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;

      if (user.role === 'partner') {
        const doctor = await Doctor.findOne({ user: user._id });
        if (doctor) {
          socket.doctor = doctor;
        }
      }

      next();
    } catch (err) {
      console.warn('[Socket.io] Handshake Auth Error:', err.message);
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    console.log(`[Socket.io] Connected: ${socket.user.name} (${socket.user.role}) - Socket ID: ${socket.id}`);

    // Join user room
    socket.join(`user:${userId}`);

    // If partner, join doctor rooms (both user ID and doctor profile ID)
    if (socket.doctor) {
      const docId = socket.doctor._id.toString();
      socket.join(`doctor:${docId}`);
      socket.join(`doctor:${userId}`);
      console.log(`[Socket.io] Doctor joined room: doctor:${docId}`);
    }

    // Client can acknowledge read notifications
    socket.on('notification:markRead', async (notificationId) => {
      try {
        const Notification = require('../models/Notification');
        await Notification.findByIdAndUpdate(notificationId, { isRead: true });
        io.to(`user:${userId}`).emit('notification:readAck', { notificationId });
      } catch (err) {
        console.error('[Socket.io] Error in notification:markRead:', err.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Disconnected: ${socket.user?.name} - Socket ID: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized yet!');
  }
  return io;
};

const emitToUser = (userId, event, payload) => {
  if (io) {
    io.to(`user:${userId}`).emit(event, payload);
  }
};

const emitToDoctor = (doctorIdOrUserId, event, payload) => {
  if (io) {
    io.to(`doctor:${doctorIdOrUserId}`).emit(event, payload);
  }
};

module.exports = { initSocket, getIO, emitToUser, emitToDoctor };
