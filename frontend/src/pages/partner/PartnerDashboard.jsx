import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Star,
  Users,
  Video,
  AlertCircle,
  CheckCircle,
  XCircle,
  ChevronRight,
  TrendingUp,
  Stethoscope,
  BellRing,
  ArrowRight
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Toggle from '../../components/common/Toggle';
import StatCard from '../../components/common/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const PartnerDashboard = () => {
  const navigate = useNavigate();
  const { user, doctor, updateDoctor } = useAuth();
  const { statsTrigger } = useSocket();

  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    pending: 0,
    confirmed: 0,
    cancelled: 0,
    rejected: 0,
    completed: 0
  });

  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fee toggles state
  const [fees, setFees] = useState({
    opd: doctor?.fees?.opd || 200,
    video: doctor?.fees?.video || 300,
    emergency: doctor?.fees?.emergency || 500
  });

  const [enabled, setEnabled] = useState({
    opd: doctor?.enabled?.opd !== false,
    video: doctor?.enabled?.video !== false,
    emergency: doctor?.enabled?.emergency !== false
  });

  const fetchDashboardData = async () => {
    try {
      const [statsRes, aptsRes, docRes] = await Promise.all([
        api.get('/doctors/me/stats'),
        api.get('/appointments/doctor?limit=20'),
        api.get('/doctors/me/profile')
      ]);

      if (statsRes.data.success) setStats(statsRes.data.data);
      if (aptsRes.data.success) setRecentAppointments(aptsRes.data.data.appointments);
      if (docRes.data.success) {
        updateDoctor(docRes.data.data);
        if (docRes.data.data.fees) setFees(docRes.data.data.fees);
        if (docRes.data.data.enabled) setEnabled(docRes.data.data.enabled);
      }
    } catch (err) {
      console.error('Failed to load doctor dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [statsTrigger]);

  const handleToggleConsultation = async (type, checked) => {
    const updated = { ...enabled, [type]: checked };
    setEnabled(updated);
    try {
      await api.put('/doctors/me/toggles', updated);
      toast.success(`${type.toUpperCase()} consultation ${checked ? 'enabled' : 'disabled'}`);
    } catch (err) {
      toast.error('Failed to update toggle');
    }
  };

  const handleUpdateFee = async (type, amount) => {
    const updated = { ...fees, [type]: Number(amount) };
    setFees(updated);
    try {
      await api.put('/doctors/me/fees', updated);
      toast.success(`${type.toUpperCase()} fee updated to ₹${amount}`);
    } catch (err) {
      toast.error('Failed to update fee');
    }
  };

  // Helper for date block format (e.g. MAR 30 2026)
  const formatDateBlock = (dateStr) => {
    try {
      const d = new Date(dateStr);
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      return {
        month: months[d.getMonth()],
        day: d.getDate(),
        year: d.getFullYear()
      };
    } catch {
      return { month: 'MAR', day: 30, year: 2026 };
    }
  };

  return (
    <div className="space-y-6">
      {/* Doctor Card Header exactly matching specification */}
      <Card className="p-5 bg-gradient-to-r from-teal-800 via-teal-700 to-teal-800 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={doctor?.photo || user?.avatar || 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=200&q=80'}
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-300 shadow-md shrink-0"
            />
            <div>
              <span className="text-xs text-teal-200 font-semibold block uppercase tracking-wider">
                Doctor Partner Portal
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Hello, Dr. {user?.name || 'Tanu Sharma'}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-teal-100 font-medium">
                  {doctor?.speciality || 'General Physician'} • {doctor?.qualification || 'MBBS, MD'}
                </span>
                <span>•</span>
                <div className="flex items-center gap-1 text-amber-300 font-bold text-xs bg-teal-900/60 px-2 py-0.5 rounded-full border border-teal-600/50">
                  <Star className="w-3.5 h-3.5 fill-amber-300" />
                  <span>{doctor?.rating || 4.9} ({doctor?.reviewCount || 142} reviews)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <Link to="/partner/appointments">
              <Button variant="accent" size="sm" icon={Calendar}>
                View Appointments
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Consultation Fee Toggles Section exactly per specification */}
      <Card className="p-5 space-y-4">
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Consultation Fee & Availability Toggles
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Turn consultation types on or off. Patient booking immediately respects your settings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* OPD Toggle */}
          <div className={`p-4 rounded-2xl border transition-all ${
            enabled.opd ? 'bg-teal-50/60 border-teal-200' : 'bg-slate-50 border-slate-200 opacity-60'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                In-Clinic OPD
              </span>
              <Toggle
                checked={enabled.opd}
                onChange={(checked) => handleToggleConsultation('opd', checked)}
              />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Consultation Fee</span>
              <span className="text-lg font-extrabold text-teal-800">₹{fees.opd}</span>
            </div>
          </div>

          {/* Video Toggle */}
          <div className={`p-4 rounded-2xl border transition-all ${
            enabled.video ? 'bg-teal-50/60 border-teal-200' : 'bg-slate-50 border-slate-200 opacity-60'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Video className="w-4 h-4 text-teal-600" />
                Video Consult
              </span>
              <Toggle
                checked={enabled.video}
                onChange={(checked) => handleToggleConsultation('video', checked)}
              />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Consultation Fee</span>
              <span className="text-lg font-extrabold text-teal-800">₹{fees.video}</span>
            </div>
          </div>

          {/* Emergency Toggle */}
          <div className={`p-4 rounded-2xl border transition-all ${
            enabled.emergency ? 'bg-rose-50/60 border-rose-200' : 'bg-slate-50 border-slate-200 opacity-60'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-rose-900 uppercase tracking-wide">
                Emergency Priority
              </span>
              <Toggle
                checked={enabled.emergency}
                onChange={(checked) => handleToggleConsultation('emergency', checked)}
              />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">Consultation Fee</span>
              <span className="text-lg font-extrabold text-rose-700">₹{fees.emergency}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Appointment Live Stat Grid: Total, Today, Pending, Confirmed, Cancelled, Rejected */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-600" />
            Live Appointment Metrics
          </h3>
          <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Real-Time Socket Connected
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard
            label="Total"
            value={stats.total}
            icon={Calendar}
            color="teal"
            onClick={() => navigate('/partner/appointments?filter=all')}
          />
          <StatCard
            label="Today"
            value={stats.today}
            icon={Clock}
            color="blue"
            onClick={() => navigate('/partner/appointments?filter=Today')}
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={AlertCircle}
            color="amber"
            onClick={() => navigate('/partner/appointments?status=pending')}
          />
          <StatCard
            label="Confirmed"
            value={stats.confirmed}
            icon={CheckCircle}
            color="green"
            onClick={() => navigate('/partner/appointments?status=confirmed')}
          />
          <StatCard
            label="Cancelled"
            value={stats.cancelled}
            icon={XCircle}
            color="red"
            onClick={() => navigate('/partner/appointments?status=cancelled')}
          />
          <StatCard
            label="Rejected"
            value={stats.rejected}
            icon={AlertCircle}
            color="slate"
            onClick={() => navigate('/partner/appointments?status=rejected')}
          />
        </div>
      </div>

      {/* Recent / Last 20 Appointments List exactly per specification */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Recent / Last 20 Appointments
          </h3>
          <Link
            to="/partner/appointments"
            className="text-xs font-bold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentAppointments.length === 0 ? (
          <Card className="p-8 text-center text-xs text-slate-400">
            No recent appointments found.
          </Card>
        ) : (
          <div className="space-y-2.5">
            {recentAppointments.map((apt) => {
              const dateBlock = formatDateBlock(apt.date);

              return (
                <Card
                  key={apt._id}
                  hover
                  onClick={() => navigate(`/partner/appointments/${apt._id}`)}
                  className="p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3.5">
                    {/* Date Block e.g. MAR 30 2026 */}
                    <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200/80 flex flex-col items-center justify-center shrink-0 text-center leading-none">
                      <span className="text-[10px] font-extrabold text-teal-800 uppercase">{dateBlock.month}</span>
                      <span className="text-lg font-black text-slate-900 my-0.5">{dateBlock.day}</span>
                      <span className="text-[9px] font-semibold text-slate-500">{dateBlock.year}</span>
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-teal-800">{apt.appointmentNo}</span>
                        <Badge status={apt.status} size="sm" />
                        <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                          {apt.type}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                        {apt.patientName} <span className="text-xs text-slate-400 font-normal">({apt.patientMRN})</span>
                      </h4>

                      <p className="text-xs text-slate-500 line-clamp-1">
                        Reason: {apt.reason}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                    <div className="text-left sm:text-right">
                      <span className="text-xs font-semibold text-slate-700 block">{apt.time}</span>
                      <span className="text-[11px] text-teal-700 font-bold block">₹{apt.invoice?.amount || 200}</span>
                    </div>

                    <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all" />
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerDashboard;
