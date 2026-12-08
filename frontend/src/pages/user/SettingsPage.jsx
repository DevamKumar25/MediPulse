import React, { useState } from 'react';
import { Settings, Lock, Globe, Bell, LogOut, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Toggle from '../../components/common/Toggle';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { validatePassword } from '../../utils/passwordValidator';

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // Notification toggles
  const [notifPrefs, setNotifPrefs] = useState({
    email: user?.notificationPreferences?.email !== false,
    sms: user?.notificationPreferences?.sms !== false,
    push: user?.notificationPreferences?.push !== false
  });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    const passwordCheck = validatePassword(newPassword, {
      email: user?.email,
      name: user?.name,
      phone: user?.phone
    });
    if (!passwordCheck.isValid) {
      toast.error(passwordCheck.errors[0]);
      return;
    }

    setChangingPass(true);
    try {
      const res = await api.put('/users/password', { currentPassword, newPassword });
      if (res.data.success) {
        toast.success('Password changed. Sign in again with the new password.');
        setCurrentPassword('');
        setNewPassword('');
        logout({ silent: true });
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setChangingPass(false);
    }
  };

  const handleTogglePref = async (key, val) => {
    const updated = { ...notifPrefs, [key]: val };
    setNotifPrefs(updated);
    try {
      await api.put('/users/profile', { notificationPreferences: updated });
      toast.success('Notification preferences updated');
    } catch (err) {
      // silent
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-teal-600" />
          Account & App Settings
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure language preferences, password security & notification channels
        </p>
      </div>

      {/* Language Section */}
      <Card className="p-5 space-y-3">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-4 h-4 text-teal-600" />
          Language / भाषा
        </h3>
        <p className="text-xs text-slate-500">
          Select your preferred interface display language
        </p>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`p-3 rounded-xl border text-center font-bold text-xs transition-all ${
              language === 'en'
                ? 'bg-teal-50 border-teal-600 text-teal-800 shadow-sm'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            English (EN)
          </button>
          <button
            type="button"
            onClick={() => setLanguage('hi')}
            className={`p-3 rounded-xl border text-center font-bold text-xs transition-all ${
              language === 'hi'
                ? 'bg-teal-50 border-teal-600 text-teal-800 shadow-sm'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            हिंदी (HI)
          </button>
        </div>
      </Card>

      {/* Notification Preferences */}
      <Card className="p-5 space-y-4">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
          <Bell className="w-4 h-4 text-teal-600" />
          Notification Alerts
        </h3>
        <div className="space-y-3 divide-y divide-slate-100">
          <div className="flex items-center justify-between pt-2">
            <div>
              <span className="text-xs font-bold text-slate-800 block">Push Notifications</span>
              <span className="text-[11px] text-slate-400">Live browser & device sound alerts</span>
            </div>
            <Toggle
              checked={notifPrefs.push}
              onChange={(val) => handleTogglePref('push', val)}
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs font-bold text-slate-800 block">SMS Updates</span>
              <span className="text-[11px] text-slate-400">Appointment time slots & OTP notifications</span>
            </div>
            <Toggle
              checked={notifPrefs.sms}
              onChange={(val) => handleTogglePref('sms', val)}
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs font-bold text-slate-800 block">Email Invoices</span>
              <span className="text-[11px] text-slate-400">Digital prescription PDF & billing copies</span>
            </div>
            <Toggle
              checked={notifPrefs.email}
              onChange={(val) => handleTogglePref('email', val)}
            />
          </div>
        </div>
      </Card>

      {/* Change Password */}
      <Card className="p-5 space-y-4">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
          <Lock className="w-4 h-4 text-teal-600" />
          Change Password
        </h3>
        <form onSubmit={handlePasswordChange} className="space-y-3">
          <Input
            label="Current Password"
            type="password"
            placeholder="••••••••"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <Input
            label="New Password"
            type="password"
            placeholder="At least 12 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <p className="text-[11px] text-slate-400">
            Use 12 to 128 characters. Do not include your name, email, phone number, or common words.
          </p>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            loading={changingPass}
          >
            Update Password
          </Button>
        </form>
      </Card>

      {/* Logout Action */}
      <Card className="p-5 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-slate-800 block">Sign Out</span>
          <span className="text-[11px] text-slate-400">Log out of your Nirog Care account on this device</span>
        </div>
        <Button
          variant="danger"
          size="sm"
          icon={LogOut}
          onClick={() => {
            logout();
            navigate('/');
          }}
        >
          {t('logout')}
        </Button>
      </Card>
    </div>
  );
};

export default SettingsPage;
