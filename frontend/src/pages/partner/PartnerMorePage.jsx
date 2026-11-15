import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Bell,
  Users,
  TestTubes,
  Boxes,
  CalendarDays,
  User,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Stethoscope
} from 'lucide-react';
import Card from '../../components/common/Card';
import LanguageToggle from '../../components/layout/LanguageToggle';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const PartnerMorePage = () => {
  const { user, doctor, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-10">
      {/* Partner Header with English/Hindi toggle */}
      <Card className="p-5 bg-gradient-to-r from-teal-800 via-teal-700 to-teal-800 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src={doctor?.photo || user?.avatar || 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=150&q=80'}
              alt={user?.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-300 shadow-md"
            />
            <div>
              <span className="text-[10px] text-teal-200 font-bold uppercase tracking-wider block">
                Partner Portal
              </span>
              <h3 className="text-base font-extrabold text-white">
                Dr. {user?.name || 'Tanu Sharma'}
              </h3>
              <p className="text-xs text-teal-100">{doctor?.speciality || 'General Physician'}</p>
            </div>
          </div>

          <LanguageToggle compact className="bg-white/10 text-white border-white/20 hover:bg-white/20" />
        </div>
      </Card>

      {/* SECTION 1: MENU */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
          MENU
        </span>
        <Card className="divide-y divide-slate-100 p-1.5 shadow-soft">
          <Link
            to="/partner/appointments"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">Prescriptions Issued</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/partner/notifications"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-yellow-50 text-yellow-700 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">Real-Time Notifications</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </Card>
      </div>

      {/* SECTION 2: MANAGE */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
          MANAGE
        </span>
        <Card className="divide-y divide-slate-100 p-1.5 shadow-soft">
          <Link
            to="/partner/patients"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">Patients Directory</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/partner/labs"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <TestTubes className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">Lab Tests Catalogue</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/partner/medicines"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Boxes className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">Medicines Master List</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/partner/appointments"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <CalendarDays className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">All Appointments</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </Card>
      </div>

      {/* SECTION 3: ACCOUNT */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
          ACCOUNT
        </span>
        <Card className="divide-y divide-slate-100 p-1.5 shadow-soft">
          <Link
            to="/partner/profile"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">Doctor Profile & Fees</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/app/settings"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Settings className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">Settings & Security</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/app/support"
            className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <HelpCircle className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700">Help & Support</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          {/* Red Logout */}
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-red-50 text-red-600 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-red-600">{t('logout')}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-red-400 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </Card>
      </div>

      <div className="text-center text-xs text-slate-400 pt-2 font-medium">
        Version 1.0.0 • Partner Portal
      </div>
    </div>
  );
};

export default PartnerMorePage;
