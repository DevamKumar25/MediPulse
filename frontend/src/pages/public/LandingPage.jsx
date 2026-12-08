import React from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Pill,
  UserCheck,
  FlaskConical,
  Leaf,
  ShieldCheck,
  Truck,
  Percent,
  Clock,
  ArrowRight,
  CheckCircle,
  Stethoscope,
  BellRing,
  FileCheck
} from 'lucide-react';
import Logo from '../../components/common/Logo';
import Button from '../../components/common/Button';
import LanguageToggle from '../../components/layout/LanguageToggle';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

const LandingPage = () => {
  const { t } = useLanguage();
  const { isAuthenticated, role } = useAuth();

  return (
    <div className="min-h-screen bg-page flex flex-col selection:bg-teal-200">
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo size="md" />

          <div className="flex items-center gap-3">
            <LanguageToggle />

            {isAuthenticated ? (
              <Link to={role === 'partner' ? '/partner/dashboard' : '/app'}>
                <Button variant="primary" size="sm">
                  Go to {role === 'partner' ? 'Doctor Portal' : 'App'}
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    {t('login')}
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    {t('register')}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-teal-50/50 via-white to-page">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col gap-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 self-center lg:self-start bg-teal-100/80 text-teal-800 text-xs font-bold px-3.5 py-1.5 rounded-full border border-teal-200 shadow-sm">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <span>Nirog Care Healthcare Ecosystem</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Your Health Partner —{' '}
                <span className="text-teal-600 block lg:inline">
                  Genuine Medicines, Best Prices, Fast Delivery
                </span>
              </h1>

              <p className="text-base text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Connect with verified doctors, book NABL-certified home pathology tests, and order 100% genuine medicines with up to 18% savings and instant delivery tracking.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <Link to="/login">
                  <Button variant="primary" size="lg" icon={ArrowRight} iconPosition="right">
                    Patient Portal
                  </Button>
                </Link>
                <Link to="/login?role=partner">
                  <Button variant="outline" size="lg" icon={Stethoscope}>
                    Doctor (Partner) Portal
                  </Button>
                </Link>
              </div>

              {/* Trust Badges Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-200/70">
                <div className="flex items-center gap-2 text-left">
                  <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">100% Genuine Products</span>
                </div>
                <div className="flex items-center gap-2 text-left">
                  <Percent className="w-5 h-5 text-accent-orange shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">Best Prices & Offers</span>
                </div>
                <div className="flex items-center gap-2 text-left">
                  <Truck className="w-5 h-5 text-teal-600 shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">Fast & Safe Delivery</span>
                </div>
                <div className="flex items-center gap-2 text-left">
                  <Clock className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">Real-Time Updates</span>
                </div>
              </div>
            </div>

            {/* Visual Hero Mock Card */}
            <div className="relative mx-auto max-w-md lg:max-w-none w-full">
              <div className="relative bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 overflow-hidden">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-teal-100 rounded-full blur-3xl opacity-60"></div>
                
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-bold">
                      <Heart className="w-5 h-5 fill-white" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-medium">Active Prescription Care</span>
                      <h4 className="text-sm font-bold text-slate-900">Live Consultation Ready</h4>
                    </div>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                    ONLINE
                  </span>
                </div>

                <div className="py-4 space-y-3">
                  <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-teal-900">Dr. Tanu Sharma</span>
                      <p className="text-[11px] text-teal-700">General Physician • 8 yrs exp</p>
                    </div>
                    <span className="text-xs font-bold text-teal-800">OPD ₹200</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-amber-900">Full Body Checkup (85+ Tests)</span>
                      <p className="text-[11px] text-amber-700">Home Collection • Same Day Report</p>
                    </div>
                    <span className="text-xs font-bold text-amber-800">₹1999</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-900">Paracetamol vs Generic Dolo</span>
                      <p className="text-[11px] text-emerald-600 font-semibold">Save 55% with certified generic</p>
                    </div>
                    <span className="text-xs font-bold text-teal-700">₹18</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 text-teal-700 font-semibold">
                    <CheckCircle className="w-4 h-4 text-teal-600" />
                    Socket.io Real-time Connected
                  </span>
                  <span>v1.0.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Complete Healthcare at Your Fingertips
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Everything you and your family need to live healthier, happier, and stress-free.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:border-teal-200 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mb-4">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">Find a Doctor</h3>
              <p className="text-xs text-slate-500 mb-4">
                Consult with verified doctors across OPD, Video, and Emergency slots with transparent fees.
              </p>
              <Link to="/login" className="text-xs font-bold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1">
                Book Consultation <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:border-teal-200 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                <FlaskConical className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">Pathology Labs</h3>
              <p className="text-xs text-slate-500 mb-4">
                NABL accredited home sample collection with same-day digital reports delivered to your portal.
              </p>
              <Link to="/login" className="text-xs font-bold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1">
                Explore Lab Tests <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:border-teal-200 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <Pill className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">Medicine Shop</h3>
              <p className="text-xs text-slate-500 mb-4">
                Up to 18% discount on branded medicines with certified generic alternatives that save up to 70%.
              </p>
              <Link to="/login" className="text-xs font-bold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1">
                Order Medicines <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:border-teal-200 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">Ayurvedic Wellness</h3>
              <p className="text-xs text-slate-500 mb-4">
                Authentic classical formulations from Dabur, Himalaya, Baidyanath, and Patanjali.
              </p>
              <Link to="/login" className="text-xs font-bold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1">
                Shop Ayurvedic <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Nirog Care Partner (Doctor) Section */}
      <section className="py-20 bg-gradient-to-r from-teal-900 via-teal-800 to-teal-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold tracking-widest text-teal-300 uppercase block mb-2">
                For Healthcare Professionals
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
                Nirog Care Partner — Your Partner in Better Healthcare
              </h2>
              <p className="text-sm text-teal-100/90 leading-relaxed mb-6">
                Manage appointments, digital prescriptions & patient records effortlessly. Receive instant real-time notifications when patients book, and grow your medical practice with modern tools.
              </p>

              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <span className="text-sm">Manage Appointments & Toggle Consultation Fees (OPD, Video, Emergency)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                    <FileCheck className="w-4 h-4" />
                  </div>
                  <span className="text-sm">Quick Prescription Builder with Intelligent Medicine Autocomplete</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                    <BellRing className="w-4 h-4" />
                  </div>
                  <span className="text-sm">Instant Real-Time Socket.io Alerts for New Bookings & Cancellations</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link to="/login?role=partner">
                  <Button variant="accent" size="lg">
                    Partner / Doctor Login
                  </Button>
                </Link>
                <Link to="/register?role=partner">
                  <Button variant="outline" size="lg" className="border-teal-400 text-white hover:bg-teal-700/50">
                    Join as Doctor
                  </Button>
                </Link>
              </div>
            </div>

            <div className="bg-teal-800/60 border border-teal-700/80 rounded-3xl p-6 backdrop-blur-md shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-teal-700">
                <div className="flex items-center gap-3">
                  <img
                    src="https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=120&q=80"
                    alt="Dr. Tanu Sharma"
                    className="w-12 h-12 rounded-2xl object-cover border-2 border-teal-400"
                  />
                  <div>
                    <h4 className="text-base font-bold">Hello, Dr. Tanu Sharma</h4>
                    <p className="text-xs text-teal-200">General Physician ★ 4.9 (142 reviews)</p>
                  </div>
                </div>
                <span className="bg-teal-700 text-teal-200 text-xs px-2.5 py-1 rounded-full font-medium">
                  Verified Partner
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 my-4">
                <div className="bg-teal-900/60 p-3 rounded-xl text-center">
                  <span className="text-xs text-teal-300 block">Today's Visits</span>
                  <span className="text-xl font-bold">4</span>
                </div>
                <div className="bg-teal-900/60 p-3 rounded-xl text-center">
                  <span className="text-xs text-teal-300 block">Pending</span>
                  <span className="text-xl font-bold text-amber-300">2</span>
                </div>
                <div className="bg-teal-900/60 p-3 rounded-xl text-center">
                  <span className="text-xs text-teal-300 block">Confirmed</span>
                  <span className="text-xl font-bold text-emerald-300">8</span>
                </div>
              </div>

              <div className="p-3 bg-teal-900/80 rounded-xl border border-teal-700/50 flex items-center justify-between">
                <span className="text-xs text-teal-200">Consultation Availability:</span>
                <span className="text-xs font-bold text-emerald-300">OPD ₹200 • Video ₹300 • Emer ₹500</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3">
              <Logo size="md" light to="/" />
              <p className="text-slate-400 text-xs">
                Your Health, Our Priority. Trusted digital platform offering medicines, pathology tests, and qualified doctors across India.
              </p>
            </div>
            <div>
              <h5 className="font-bold text-white mb-3 uppercase tracking-wider">Services</h5>
              <ul className="space-y-2">
                <li><Link to="/login" className="hover:text-white">Medicine Shop</Link></li>
                <li><Link to="/login" className="hover:text-white">Find a Doctor</Link></li>
                <li><Link to="/login" className="hover:text-white">Pathology Labs</Link></li>
                <li><Link to="/login" className="hover:text-white">Ayurvedic Wellness</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-white mb-3 uppercase tracking-wider">Partners</h5>
              <ul className="space-y-2">
                <li><Link to="/login?role=partner" className="hover:text-white">Partner Portal</Link></li>
                <li><Link to="/register?role=partner" className="hover:text-white">Register as Doctor</Link></li>
                <li><a href="tel:+919311291653" className="hover:text-white">Call Support: +91 93112 91653</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-white mb-3 uppercase tracking-wider">Demo Credentials</h5>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 space-y-1">
                <p className="text-[11px]"><strong className="text-teal-400">User:</strong> user@nirogcare.com</p>
                <p className="text-[11px]"><strong className="text-teal-400">Pass:</strong> Clinic#482916</p>
                <div className="border-t border-slate-700 my-1"></div>
                <p className="text-[11px]"><strong className="text-amber-400">Doctor:</strong> doctor@nirogcare.com</p>
                <p className="text-[11px]"><strong className="text-amber-400">Pass:</strong> Pulse#847291</p>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500">
            <p>© {new Date().getFullYear()} Nirog Care. All rights reserved.</p>
            <p>Version 1.0.0 • Designed for Indian Healthcare Standard</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
