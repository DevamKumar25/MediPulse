import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User, Stethoscope, ShieldCheck, ArrowRight } from 'lucide-react';
import Logo from '../../components/common/Logo';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuth } from '../../context/AuthContext';
import LanguageToggle from '../../components/layout/LanguageToggle';

const LoginPage = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'partner' ? 'partner' : 'user';

  const [activeTab, setActiveTab] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (role === 'partner') {
        navigate('/partner/dashboard', { replace: true });
      } else {
        navigate('/app', { replace: true });
      }
    }
  }, [isAuthenticated, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    const res = await login(email, password, activeTab);
    setLoading(false);

    if (res?.success) {
      if (res.user.role === 'partner') {
        navigate('/partner/dashboard');
      } else {
        navigate('/app');
      }
    }
  };

  const fillDemoUser = () => {
    setActiveTab('user');
    setEmail('user@nirogcare.com');
    setPassword('Clinic#482916');
  };

  const fillDemoDoctor = () => {
    setActiveTab('partner');
    setEmail('doctor@nirogcare.com');
    setPassword('Pulse#847291');
  };

  return (
    <div className="min-h-screen bg-page flex flex-col justify-between selection:bg-teal-200">
      {/* Top Header */}
      <header className="p-4 sm:p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Logo size="md" />
        <LanguageToggle />
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-soft border border-slate-100 p-6 sm:p-8 animate-fade-in">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Sign in to Nirog Care
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Select your account type to access your healthcare portal
            </p>
          </div>

          {/* Toggle Tab: Patient vs Doctor (Partner) */}
          <div className="flex bg-slate-100 p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => setActiveTab('user')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'user'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Patient</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('partner')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'partner'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>Doctor (Partner)</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              icon={Mail}
              placeholder={activeTab === 'partner' ? 'doctor@nirogcare.com' : 'user@nirogcare.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant={activeTab === 'partner' ? 'primary' : 'primary'}
              size="lg"
              className="w-full mt-2"
              loading={loading}
              icon={ArrowRight}
              iconPosition="right"
            >
              Sign In as {activeTab === 'partner' ? 'Doctor' : 'Patient'}
            </Button>
          </form>

          {/* Quick Demo Fill Buttons */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center mb-2.5">
              One-Click Demo Credentials
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={fillDemoUser}
                className="py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 text-[11px] font-semibold text-slate-700 hover:text-teal-700 text-left transition-colors"
              >
                <span className="block font-bold text-teal-800">Demo Patient</span>
                <span className="text-[10px] text-slate-500">user@nirogcare.com</span>
              </button>

              <button
                type="button"
                onClick={fillDemoDoctor}
                className="py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 text-[11px] font-semibold text-slate-700 hover:text-teal-700 text-left transition-colors"
              >
                <span className="block font-bold text-teal-800">Demo Doctor</span>
                <span className="text-[10px] text-slate-500">doctor@nirogcare.com</span>
              </button>
            </div>
          </div>

          {/* Register Link */}
          <div className="text-center mt-5">
            <span className="text-xs text-slate-500">Don't have an account? </span>
            <Link
              to={`/register?role=${activeTab}`}
              className="text-xs font-bold text-teal-600 hover:text-teal-700"
            >
              Register here
            </Link>
          </div>

          {/* Partner Footer Note */}
          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Secure & Reliable — Your data is always safe with us</span>
            </p>
          </div>
        </div>
      </main>

      <footer className="p-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Nirog Care. All rights reserved.
      </footer>
    </div>
  );
};

export default LoginPage;
