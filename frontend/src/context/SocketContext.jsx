import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import api from '../api/axios';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { token, user, role } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [statsTrigger, setStatsTrigger] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.data.notifications);
        setUnreadCount(res.data.data.unreadCount);
      }
    } catch (err) {
      // silently fail if offline
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!token || !user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    newSocket.on('connect', () => {
      console.log(`[Socket.io] Connected with id: ${newSocket.id}`);
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('[Socket.io] Disconnected');
      setIsConnected(false);
    });

    // Real-time Event: notification:new
    newSocket.on('notification:new', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      toast(
        (t) => (
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-teal-800 text-sm">{notification.title}</span>
            <span className="text-xs text-slate-600">{notification.message}</span>
          </div>
        ),
        { icon: '🔔', duration: 5000 }
      );
    });

    // Real-time Event: appointment:new (for Doctor)
    newSocket.on('appointment:new', (data) => {
      setStatsTrigger((prev) => prev + 1);
      toast.success(data.message || 'New Appointment Booked!', {
        duration: 6000,
        icon: '📅'
      });
      fetchNotifications();
    });

    // Real-time Event: appointment:statusChanged (for Patient)
    newSocket.on('appointment:statusChanged', (data) => {
      toast.success(data.notification?.message || `Appointment status updated to ${data.status}`, {
        duration: 5000,
        icon: '🩺'
      });
      fetchNotifications();
    });

    // Real-time Event: prescription:issued (for Patient)
    newSocket.on('prescription:issued', (data) => {
      toast.success('Prescription Issued by your doctor! View in Records.', {
        duration: 7000,
        icon: '📋'
      });
      fetchNotifications();
    });

    // Real-time Event: appointment cancellation requested/handled
    newSocket.on('appointment:cancellationRequested', (data) => {
      toast('Patient requested appointment cancellation', { icon: '⚠️', duration: 6000 });
      setStatsTrigger((prev) => prev + 1);
      fetchNotifications();
    });

    newSocket.on('appointment:cancellationHandled', (data) => {
      toast(`Cancellation request was ${data.action}d`, { icon: 'ℹ️' });
      fetchNotifications();
    });

    // Real-time Event: order:statusChanged
    newSocket.on('order:statusChanged', (data) => {
      toast.success(data.notification?.message || 'Order update received', { icon: '📦' });
      fetchNotifications();
    });

    // Real-time Event: labBooking:statusChanged
    newSocket.on('labBooking:statusChanged', (data) => {
      toast.success(data.notification?.message || 'Lab booking update received', { icon: '🧪' });
      fetchNotifications();
    });

    // Real-time Event: stats:updated
    newSocket.on('stats:updated', () => {
      setStatsTrigger((prev) => prev + 1);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [token, user]);

  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      if (socket) {
        socket.emit('notification:markRead', notificationId);
      }
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        notifications,
        unreadCount,
        statsTrigger,
        markAsRead,
        markAllAsRead,
        fetchNotifications
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
