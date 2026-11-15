import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  UserCheck,
  FlaskConical,
  Pill,
  Leaf,
  FileSpreadsheet,
  Tag,
  Menu,
  LayoutDashboard,
  CalendarDays,
  Users,
  TestTubes,
  Boxes,
  LogOut,
  Sparkles
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const Sidebar = ({ isPartner = false }) => {
  const { logout, user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const userNavItems = [
    { name: t('home'), path: '/app', icon: Home, end: true },
    { name: t('consultant'), path: '/app/doctors', icon: UserCheck },
    { name: t('labs'), path: '/app/labs', icon: FlaskConical },
    { name: t('medicines'), path: '/app/medicines', icon: Pill },
    { name: t('ayurvedic'), path: '/app/ayurvedic', icon: Leaf },
    { name: t('records'), path: '/app/records', icon: FileSpreadsheet },
    { name: t('offers'), path: '/app/offers', icon: Tag },
    { name: t('more'), path: '/app/more', icon: Menu },
  ];

  const partnerNavItems = [
    { name: t('dashboard'), path: '/partner/dashboard', icon: LayoutDashboard },
    { name: t('appointments'), path: '/partner/appointments', icon: CalendarDays },
    { name: t('patients'), path: '/partner/patients', icon: Users },
    { name: 'Lab Tests', path: '/partner/labs', icon: TestTubes },
    { name: 'Medicines', path: '/partner/medicines', icon: Boxes },
    { name: t('more'), path: '/partner/more', icon: Menu },
  ];

  const navItems = isPartner ? partnerNavItems : userNavItems;

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-white border-r border-slate-200/80 p-4 shrink-0 select-none z-30">
      {/* Brand Logo */}
      <div className="px-2 py-3 mb-6">
        <Logo size="md" to={isPartner ? '/partner/dashboard' : '/app'} />
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                isActive
                  ? 'bg-teal-50 text-teal-700 shadow-sm shadow-teal-700/5'
                  : 'text-slate-600 hover:text-teal-700 hover:bg-slate-50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={`w-5 h-5 transition-colors shrink-0 ${
                    isActive ? 'text-teal-600' : 'text-slate-400 group-hover:text-teal-600'
                  }`}
                />
                <span className="truncate">{item.name}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-4 bg-teal-600 rounded-full" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Partner or Member Badge Card in User Sidebar */}
      {!isPartner && user?.isMember && (
        <div className="my-3 p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="flex-1">
            <p className="text-xs font-bold text-amber-900 leading-tight">Nirog Member</p>
            <p className="text-[10px] text-amber-700">5% Extra OFF on Medicines</p>
          </div>
        </div>
      )}

      {/* Bottom User / Logout Bar */}
      <div className="pt-3 border-t border-slate-100 mt-auto">
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5 text-red-500 shrink-0" />
          <span>{t('logout')}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
