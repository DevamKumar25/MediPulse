import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Calendar, FileText, Package, AlertCircle } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { useSocket } from '../../context/SocketContext';

const NotificationsPage = () => {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useSocket();

  const getIcon = (type) => {
    if (type === 'appointment') return <Calendar className="w-5 h-5 text-teal-600" />;
    if (type === 'prescription') return <FileText className="w-5 h-5 text-blue-600" />;
    if (type === 'order') return <Package className="w-5 h-5 text-amber-600" />;
    return <Bell className="w-5 h-5 text-purple-600" />;
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-teal-600" />
            Notifications {unreadCount > 0 && `(${unreadCount} unread)`}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time updates for appointments, prescriptions and orders
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            icon={CheckCheck}
            onClick={markAllAsRead}
          >
            Mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No Notifications Yet"
          description="You are all caught up! When you book appointments or receive digital prescriptions, alerts will show here in real time."
        />
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <Card
              key={n._id}
              hover
              onClick={() => {
                markAsRead(n._id);
                if (n.link) navigate(n.link);
              }}
              className={`p-4 flex items-start gap-3.5 transition-colors ${
                n.isRead ? 'bg-white opacity-80' : 'bg-teal-50/40 border-teal-200/80 shadow-soft'
              }`}
            >
              <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-xs">
                {getIcon(n.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900">{n.title}</h4>
                  <span className="text-[10px] text-slate-400">
                    {new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
              </div>

              {!n.isRead && (
                <span className="w-2.5 h-2.5 rounded-full bg-teal-600 shrink-0 self-center" />
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
