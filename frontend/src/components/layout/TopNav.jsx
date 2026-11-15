import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Bell,
  ShoppingCart,
  MapPin,
  ChevronDown,
  User,
  LogOut,
  Settings,
  Calendar,
  CheckCircle2,
  FileText,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSocket } from '../../context/SocketContext';
import { useLanguage } from '../../context/LanguageContext';
import LanguageToggle from './LanguageToggle';

const TopNav = ({ title, showBack = false, onBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, doctor, logout, role } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useSocket();
  const { t } = useLanguage();

  const [selectedCity, setSelectedCity] = useState(user?.city || 'New Delhi');
  const [isCityOpen, setIsCityOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const cityRef = useRef(null);

  const cities = ['New Delhi', 'Noida', 'Gurugram', 'Mumbai', 'Bengaluru', 'Kolkata'];

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setIsNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setIsProfileOpen(false);
      if (cityRef.current && !cityRef.current.contains(e.target)) setIsCityOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isPartner = role === 'partner';

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-100">
      {/* Mobile Teal Gradient Bar (<768px) */}
      <div className="md:hidden bg-gradient-to-r from-teal-700 via-teal-600 to-teal-700 text-white px-4 py-3 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          {showBack && (
            <button
              onClick={onBack || (() => navigate(-1))}
              className="p-1 -ml-1 text-white/90 hover:text-white rounded-lg hover:bg-white/10"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <span className="font-bold text-base tracking-tight truncate max-w-[200px]">
            {title || (isPartner ? 'Partner Portal' : 'Nirog Care')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle compact className="bg-white/10 border-white/20 text-white hover:bg-white/20 py-1 px-2" />

          {/* Cart Icon (User only) */}
          {!isPartner && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-white/90 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-accent-orange text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Notification Bell */}
          <Link
            to={isPartner ? '/partner/notifications' : '/app/notifications'}
            className="relative p-2 text-white/90 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Desktop / Tablet Topbar (>=768px) */}
      <div className="hidden md:flex items-center justify-between px-6 py-3.5 max-w-7xl mx-auto">
        {/* Title or Breadcrumb */}
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-slate-800 tracking-tight">
            {title || (isPartner ? 'Partner Dashboard' : 'Healthcare Services')}
          </h1>
          {user?.isMember && !isPartner && (
            <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full border border-amber-300">
              PRO MEMBER
            </span>
          )}
        </div>

        {/* Right Action Icons: City Selector, Language, Cart, Bell, Avatar */}
        <div className="flex items-center gap-3">
          {/* City Selector */}
          <div className="relative" ref={cityRef}>
            <button
              onClick={() => setIsCityOpen(!isCityOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/60 text-xs font-semibold text-slate-700 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              <span>{selectedCity}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isCityOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-40 animate-fade-in">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Select Location
                </div>
                {cities.map((city) => (
                  <button
                    key={city}
                    onClick={() => {
                      setSelectedCity(city);
                      setIsCityOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-1.5 text-xs font-medium hover:bg-teal-50 hover:text-teal-700 flex items-center justify-between ${
                      selectedCity === city ? 'text-teal-700 font-bold bg-teal-50/50' : 'text-slate-600'
                    }`}
                  >
                    <span>{city}</span>
                    {selectedCity === city && <CheckCircle2 className="w-3 h-3 text-teal-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language Toggle */}
          <LanguageToggle />

          {/* Cart Badge with Count (User only) */}
          {!isPartner && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-xl text-slate-600 hover:text-teal-700 hover:bg-slate-100 transition-colors"
              title="View Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-orange text-white text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Bell with Unread Count & Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative p-2 rounded-xl text-slate-600 hover:text-teal-700 hover:bg-slate-100 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-40 animate-fade-in">
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800">
                    Notifications {unreadCount > 0 && `(${unreadCount})`}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-[11px] text-teal-600 hover:text-teal-700 font-semibold"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50 my-1">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((n) => (
                      <div
                        key={n._id}
                        onClick={() => {
                          markAsRead(n._id);
                          if (n.link) navigate(n.link);
                          setIsNotifOpen(false);
                        }}
                        className={`p-2.5 rounded-xl cursor-pointer transition-colors ${
                          n.isRead ? 'hover:bg-slate-50' : 'bg-teal-50/40 hover:bg-teal-50'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.isRead ? 'bg-transparent' : 'bg-teal-600'}`} />
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-slate-800 leading-tight">{n.title}</p>
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{n.message}</p>
                            <span className="text-[9px] text-slate-400 mt-1 block">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <Link
                  to={isPartner ? '/partner/notifications' : '/app/notifications'}
                  onClick={() => setIsNotifOpen(false)}
                  className="block text-center py-2 text-xs font-semibold text-teal-600 hover:text-teal-700 bg-slate-50 rounded-xl mt-1"
                >
                  View all notifications
                </Link>
              </div>
            )}
          </div>

          {/* User Avatar Menu */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-1 pl-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <img
                src={(isPartner ? (doctor?.photo || user?.avatar) : (user?.avatar || doctor?.photo)) || 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=100&q=80'}
                alt={user?.name || 'User'}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
              />
              <div className="text-left hidden lg:block">
                <span className="text-xs font-semibold text-slate-800 block leading-tight">
                  {isPartner ? `Dr. ${user?.name || ''}` : user?.name || 'My Account'}
                </span>
                <span className="text-[10px] text-slate-500 capitalize block">
                  {isPartner ? doctor?.speciality || 'Partner' : 'Patient'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-40 animate-fade-in">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                </div>

                <Link
                  to={isPartner ? '/partner/profile' : '/app/profile'}
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>Profile & Account</span>
                </Link>

                <Link
                  to={isPartner ? '/partner/more' : '/app/settings'}
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Settings</span>
                </Link>

                <div className="border-t border-slate-100 my-1"></div>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                    navigate('/');
                  }}
                  className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNav;
