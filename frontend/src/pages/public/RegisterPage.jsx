import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User, Phone, Stethoscope, Award, ArrowRight, ShieldCheck } from 'lucide-react';
import Logo from '../../components/common/Logo';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuth } from '../../context/AuthContext';
import LanguageToggle from '../../components/layout/LanguageToggle';
import { validatePassword } from '../../utils/passwordValidator';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'partner' ? 'partner' : 'user';

  const [activeTab, setActiveTab] = useState(initialRole);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    speciality: 'General Physician',
    qualification: 'MBBS, MD',
    experienceYears: 5
  });
  const [loading, setLoading] = useState(false);

  const { register, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(role === 'partner' ? '/partner/dashboard' : '/app', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const passwordCheck = validatePassword(formData.password, {
      email: formData.email,
      name: formData.name,
      phone: formData.phone
    });
    if (!passwordCheck.isValid) {
      toast.error(passwordCheck.errors[0]);
      return;
    }

    setLoading(true);
    const res = await register({
      ...formData,
      role: activeTab
    });
    setLoading(false);

    if (res?.success) {
      if (res.user.role === 'partner') {
        navigate('/partner/dashboard');
      } else {
        navigate('/app');
      }
    }
  };

  return (
    <div className="min-h-screen bg-page flex flex-col justify-between selection:bg-teal-200">
      <header className="p-4 sm:p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Logo size="md" />
        <LanguageToggle />
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-soft border border-slate-100 p-6 sm:p-8 animate-fade-in">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Create your account
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Join thousands improving their health and medical practice
            </p>
          </div>

          {/* Toggle Tab */}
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

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Full Name"
              name="name"
              icon={User}
              placeholder={activeTab === 'partner' ? 'Dr. Name' : 'Full Name'}
              value={formData.name}
              onChange={handleChange}
              required
            />

            <Input
              label="Email Address"
              type="email"
              name="email"
              icon={Mail}
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <Input
              label="Phone Number"
              name="phone"
              icon={Phone}
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={handleChange}
              required
            />

            <Input
              label="Password (at least 12 characters)"
              type="password"
              name="password"
              icon={Lock}
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />

            {/* Doctor specific fields */}
            {activeTab === 'partner' && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">Speciality</label>
                  <select
                    name="speciality"
                    value={formData.speciality}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                  >
                    <option value="General Physician">General Physician</option>
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="Gynecologist">Gynecologist</option>
                    <option value="Dentist">Dentist</option>
                    <option value="Pediatrician">Pediatrician</option>
                    <option value="Orthopedic">Orthopedic</option>
                    <option value="Dermatologist">Dermatologist</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="Qualification"
                    name="qualification"
                    placeholder="MBBS, MD"
                    value={formData.qualification}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Exp (Years)"
                    type="number"
                    name="experienceYears"
                    placeholder="8"
                    value={formData.experienceYears}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              loading={loading}
              icon={ArrowRight}
              iconPosition="right"
            >
              Register as {activeTab === 'partner' ? 'Doctor' : 'Patient'}
            </Button>
          </form>

          <div className="text-center mt-5">
            <span className="text-xs text-slate-500">Already have an account? </span>
            <Link
              to={`/login?role=${activeTab}`}
              className="text-xs font-bold text-teal-600 hover:text-teal-700"
            >
              Sign in
            </Link>
          </div>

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

export default RegisterPage;
