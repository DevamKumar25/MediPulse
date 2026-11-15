import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  UserCheck,
  FlaskConical,
  Pill,
  Menu,
  LayoutDashboard,
  CalendarDays,
  Users
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const BottomNav = ({ isPartner = false }) => {
  const { t } = useLanguage();

  const userTabs = [
    { name: t('home'), path: '/app', icon: Home, end: true },
    { name: t('consultant'), path: '/app/doctors', icon: UserCheck },
    { name: t('labs'), path: '/app/labs', icon: FlaskConical },
    { name: t('medicines'), path: '/app/medicines', icon: Pill },
    { name: t('more'), path: '/app/more', icon: Menu },
  ];

  const partnerTabs = [
    { name: t('dashboard'), path: '/partner/dashboard', icon: LayoutDashboard },
    { name: t('appointments'), path: '/partner/appointments', icon: CalendarDays },
    { name: t('patients'), path: '/partner/patients', icon: Users },
    { name: t('more'), path: '/partner/more', icon: Menu },
  ];

  const tabs = isPartner ? partnerTabs : userTabs;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/80 px-2 py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all duration-200 min-w-[56px] select-none ${
                isActive ? 'text-teal-700 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1 rounded-xl transition-colors ${isActive ? 'bg-teal-50' : ''}`}>
                  <tab.icon className={`w-5 h-5 ${isActive ? 'text-teal-600 stroke-[2.5]' : 'stroke-[1.75]'}`} />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">{tab.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
