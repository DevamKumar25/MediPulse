import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Users,
  Calendar,
  FlaskConical,
  Home,
  Activity,
  FileText,
  FolderLock,
  Bell,
  Settings,
  HelpCircle,
  ChevronRight,
  MapPin,
  LogOut,
  Sparkles
} from 'lucide-react';
import Card from '../../components/common/Card';
import LanguageToggle from '../../components/layout/LanguageToggle';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const MorePage = () => {
  const { user, logout } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [city, setCity] = useState(user?.city || 'New Delhi');

  // Exactly the list required by Section 4.5
  const menuItems = [
    { title: 'Profile', path: '/app/profile', icon: User, color: 'text-teal-600 bg-teal-50' },
    { title: 'Family Members', path: '/app/family', icon: Users, color: 'text-blue-600 bg-blue-50' },
    { title: 'Appointment Booking', path: '/app/doctors', icon: Calendar, color: 'text-emerald-600 bg-emerald-50' },
    { title: 'Lab Booking', path: '/app/labs', icon: FlaskConical, color: 'text-purple-600 bg-purple-50' },
    { title: 'Home Collection', path: '/app/labs', icon: Home, color: 'text-amber-600 bg-amber-50' },
    { title: 'Vitals', path: '/app/records', icon: Activity, color: 'text-rose-600 bg-rose-50' },
    { title: 'Prescriptions', path: '/app/records', icon: FileText, color: 'text-teal-600 bg-teal-50' },
    { title: 'Files', path: '/app/records', icon: FolderLock, color: 'text-indigo-600 bg-indigo-50' },
    { title: 'Notification', path: '/app/notifications', icon: Bell, color: 'text-yellow-600 bg-yellow-50' },
    { title: 'Settings', path: '/app/settings', icon: Settings, color: 'text-slate-600 bg-slate-100' },
    { title: 'Help & Support', path: '/app/support', icon: HelpCircle, color: 'text-teal-600 bg-teal-50' }
  ];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header with Avatar, Hello {name}, city dropdown, and bell */}
      <Card className="p-5 bg-gradient-to-r from-teal-700 via-teal-600 to-teal-700 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
              alt={user?.name || 'User'}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-white/60 shadow-md"
            />
            <div>
              <span className="text-xs text-teal-100 font-medium">Welcome back,</span>
              <h3 className="text-lg font-extrabold text-white leading-tight">
                Hello, {user?.name || 'Rahul Verma'}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[11px] text-teal-200">MRN: {user?.mrn || '#MRN-101'}</span>
                {user?.isMember && (
                  <span className="bg-amber-400 text-amber-950 text-[10px] font-extrabold px-2 py-0.2 rounded-full">
                    PRO
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            {/* City Dropdown */}
            <div className="flex items-center gap-1 text-xs bg-white/10 px-2.5 py-1 rounded-xl backdrop-blur-xs border border-white/20">
              <MapPin className="w-3.5 h-3.5 text-teal-200" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer"
              >
                <option value="New Delhi" className="text-slate-900">New Delhi</option>
                <option value="Noida" className="text-slate-900">Noida</option>
                <option value="Gurugram" className="text-slate-900">Gurugram</option>
                <option value="Mumbai" className="text-slate-900">Mumbai</option>
                <option value="Bengaluru" className="text-slate-900">Bengaluru</option>
              </select>
            </div>

            <LanguageToggle compact className="bg-white/10 text-white border-white/20 hover:bg-white/20" />
          </div>
        </div>
      </Card>

      {/* Menu List matching exact specifications */}
      <Card className="divide-y divide-slate-100 p-2 overflow-hidden shadow-soft">
        {menuItems.map((item, idx) => (
          <Link
            key={idx}
            to={item.path}
            className="flex items-center justify-between p-3.5 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                <item.icon className="w-5 h-5 stroke-[2]" />
              </div>
              <span className="text-sm font-semibold text-slate-800 group-hover:text-teal-700 transition-colors">
                {item.title}
              </span>
            </div>

            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
          </Link>
        ))}

        {/* Logout */}
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full flex items-center justify-between p-3.5 rounded-xl hover:bg-red-50 text-red-600 transition-colors group"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5 stroke-[2]" />
            </div>
            <span className="text-sm font-semibold">{t('logout')}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-red-400 group-hover:translate-x-0.5 transition-all" />
        </button>
      </Card>

      {/* Footer Version exactly per specification */}
      <div className="text-center py-2 text-xs text-slate-400 font-medium">
        Version 1.0.0
      </div>
    </div>
  );
};

export default MorePage;
