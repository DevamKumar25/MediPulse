import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowLeft,
  Star,
  Video,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  CheckCircle,
  Stethoscope,
  ChevronRight,
  Info
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { DoctorSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const DoctorsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState('All');

  // Booking & Profile Modals
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [familyMembers, setFamilyMembers] = useState([]);

  // Booking Form State
  const [bookingType, setBookingType] = useState('OPD');
  const [bookingDate, setBookingDate] = useState(() => {
    // Default to 2026-03-30 or current date
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [bookingTime, setBookingTime] = useState('');
  const [familyMemberId, setFamilyMemberId] = useState('');
  const [reason, setReason] = useState('General Health Consultation');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  const specialities = [
    'All',
    'General Physician',
    'Cardiologist',
    'Dentist',
    'Gynecologist',
    'Pediatrician',
    'Orthopedic',
    'Dermatologist'
  ];

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedSpeciality && selectedSpeciality !== 'All') {
          params.speciality = selectedSpeciality;
        }
        if (search.trim()) {
          params.search = search.trim();
        }
        const res = await api.get('/doctors', { params });
        if (res.data.success) {
          setDoctors(res.data.data.doctors);
        }
      } catch (err) {
        console.error('Failed to load doctors:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [selectedSpeciality, search]);

  useEffect(() => {
    // Fetch family members for appointment booking dropdown
    const fetchFamily = async () => {
      try {
        const res = await api.get('/family');
        if (res.data.success) {
          setFamilyMembers(res.data.data);
        }
      } catch (err) {
        // silent
      }
    };
    fetchFamily();
  }, []);

  // Fetch slots whenever bookingDoctor or bookingDate changes
  useEffect(() => {
    if (!bookingDoctor) return;

    const fetchSlots = async () => {
      try {
        const res = await api.get(`/appointments/slots/${bookingDoctor._id}?date=${bookingDate}`);
        if (res.data.success) {
          setAvailableSlots(res.data.data.slots);
          // Set first available time
          const firstOpen = res.data.data.slots.find((s) => !s.isBooked);
          if (firstOpen) setBookingTime(firstOpen.time);
        }
      } catch (err) {
        // Fallback to doctor's default slots
        if (bookingDoctor.slots) {
          setAvailableSlots(bookingDoctor.slots.map((s) => ({ time: s, isBooked: false })));
          setBookingTime(bookingDoctor.slots[0] || '10:00 AM');
        }
      }
    };

    fetchSlots();
  }, [bookingDoctor, bookingDate]);

  const handleOpenBooking = (doc) => {
    setBookingDoctor(doc);
    // Determine initial enabled type
    if (doc.enabled?.opd) setBookingType('OPD');
    else if (doc.enabled?.video) setBookingType('Video');
    else if (doc.enabled?.emergency) setBookingType('Emergency');
    else setBookingType('OPD');
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingTime) {
      toast.error('Please select an available time slot');
      return;
    }

    setBookingSubmitting(true);
    try {
      const res = await api.post('/appointments', {
        doctorId: bookingDoctor._id,
        type: bookingType,
        date: bookingDate,
        time: bookingTime,
        familyMemberId: familyMemberId || undefined,
        reason
      });

      if (res.data.success) {
        toast.success(`Appointment ${res.data.data.appointmentNo} booked! Awaiting doctor confirmation.`);
        setBookingDoctor(null);
        navigate('/app/appointments');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBookingSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Arrow & Search */}
      <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => navigate('/app')}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors shadow-sm shrink-0"
            title="Back to Services"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Find a Doctor
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Consult with verified specialists in-clinic or via video
            </p>
          </div>
        </div>

        <div className="w-full sm:w-80">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search by doctor name, speciality..."
          />
        </div>
      </div>

      {/* Speciality Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {specialities.map((spec) => (
          <button
            key={spec}
            onClick={() => setSelectedSpeciality(spec)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 select-none ${
              selectedSpeciality === spec
                ? 'bg-teal-600 text-white shadow-sm shadow-teal-700/20'
                : 'bg-white text-slate-600 hover:text-teal-700 hover:bg-slate-50 border border-slate-200/80'
            }`}
          >
            {spec}
          </button>
        ))}
      </div>

      {/* Doctors List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <DoctorSkeleton key={i} />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No doctors found"
          description="Try selecting a different speciality filter or adjusting your search term."
          actionLabel="Show All Doctors"
          onAction={() => {
            setSelectedSpeciality('All');
            setSearch('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((doc) => {
            const docName = doc.user?.name ? `Dr. ${doc.user.name}` : 'Doctor';
            const photo = doc.photo || doc.user?.avatar || 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=300&q=80';
            const minFee = doc.fees?.opd || 200;
            const hasVideo = doc.enabled?.video !== false;

            return (
              <Card key={doc._id} hover className="flex flex-col justify-between p-4 group">
                <div>
                  <div className="flex gap-3.5 items-start">
                    {/* Doctor Photo */}
                    <div className="relative shrink-0">
                      <img
                        src={photo}
                        alt={docName}
                        className="w-20 h-20 rounded-2xl object-cover border border-slate-100 shadow-sm"
                      />
                      <span className="absolute -bottom-1 -right-1 bg-teal-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-white">
                        Doctor
                      </span>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-bold text-slate-900 truncate">{docName}</h3>
                      </div>

                      <p className="text-xs font-semibold text-teal-700 truncate mt-0.5">
                        {doc.speciality}
                      </p>

                      <p className="text-[11px] text-slate-500 truncate">
                        {doc.qualification}
                      </p>

                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{doc.experienceYears} yrs exp</span>
                        <span>•</span>
                        <div className="flex items-center gap-1 text-amber-600 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>{doc.rating || 4.8}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Badges strip */}
                  <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                    {hasVideo && (
                      <Badge variant="video" size="sm">
                        Video consult available
                      </Badge>
                    )}
                    <span className="text-xs font-bold text-slate-900 ml-auto">
                      ₹{minFee} <span className="text-[10px] text-slate-400 font-normal">consultation</span>
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedDoctor(doc)}
                  >
                    View Profile
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenBooking(doc)}
                  >
                    Book Appointment
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Doctor Profile Modal */}
      {selectedDoctor && (
        <Modal
          isOpen={!!selectedDoctor}
          onClose={() => setSelectedDoctor(null)}
          title={selectedDoctor.user?.name ? `Dr. ${selectedDoctor.user.name}` : 'Doctor Profile'}
          subtitle={`${selectedDoctor.speciality} • ${selectedDoctor.qualification}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={selectedDoctor.photo || selectedDoctor.user?.avatar}
                alt={selectedDoctor.user?.name}
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {selectedDoctor.user?.name ? `Dr. ${selectedDoctor.user.name}` : ''}
                </h4>
                <p className="text-xs text-teal-700 font-semibold">{selectedDoctor.speciality}</p>
                <p className="text-xs text-slate-500">{selectedDoctor.qualification} ({selectedDoctor.experienceYears} Years Experience)</p>
                <div className="flex items-center gap-1 text-amber-600 font-bold text-xs mt-1">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{selectedDoctor.rating || 4.8} ({selectedDoctor.reviewCount || 120} patient reviews)</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs text-slate-600 leading-relaxed">
              <h5 className="font-bold text-slate-800 mb-1">About Doctor</h5>
              <p>{selectedDoctor.bio || 'Dedicated medical professional committed to providing holistic and evidence-based patient healthcare.'}</p>
            </div>

            {/* Fee structure */}
            <div className="space-y-2">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Consultation Options & Fees
              </h5>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className={`p-3 rounded-xl border ${selectedDoctor.enabled?.opd !== false ? 'bg-teal-50/70 border-teal-200' : 'bg-slate-100 border-slate-200 opacity-60'}`}>
                  <span className="block font-semibold text-slate-600">In-Clinic OPD</span>
                  <span className="text-base font-bold text-teal-800 mt-1 block">₹{selectedDoctor.fees?.opd || 200}</span>
                  <span className="text-[10px] text-slate-500">{selectedDoctor.enabled?.opd !== false ? 'Available' : 'Disabled'}</span>
                </div>

                <div className={`p-3 rounded-xl border ${selectedDoctor.enabled?.video !== false ? 'bg-teal-50/70 border-teal-200' : 'bg-slate-100 border-slate-200 opacity-60'}`}>
                  <span className="block font-semibold text-slate-600">Video Call</span>
                  <span className="text-base font-bold text-teal-800 mt-1 block">₹{selectedDoctor.fees?.video || 300}</span>
                  <span className="text-[10px] text-slate-500">{selectedDoctor.enabled?.video !== false ? 'Available' : 'Disabled'}</span>
                </div>

                <div className={`p-3 rounded-xl border ${selectedDoctor.enabled?.emergency !== false ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-100 border-slate-200 opacity-60'}`}>
                  <span className="block font-semibold text-slate-600">Emergency</span>
                  <span className="text-base font-bold text-rose-800 mt-1 block">₹{selectedDoctor.fees?.emergency || 500}</span>
                  <span className="text-[10px] text-slate-500">{selectedDoctor.enabled?.emergency !== false ? 'Available' : 'Disabled'}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex gap-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setSelectedDoctor(null)}
              >
                Close
              </Button>
              <Button
                variant="primary"
                className="w-2/3"
                onClick={() => {
                  const doc = selectedDoctor;
                  setSelectedDoctor(null);
                  handleOpenBooking(doc);
                }}
              >
                Book Appointment
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Appointment Booking Flow Modal */}
      {bookingDoctor && (
        <Modal
          isOpen={!!bookingDoctor}
          onClose={() => setBookingDoctor(null)}
          title={`Book with Dr. ${bookingDoctor.user?.name || ''}`}
          subtitle={`${bookingDoctor.speciality} • Fee: ₹${bookingDoctor.fees?.[bookingType.toLowerCase()] || 200}`}
          maxWidth="max-w-lg"
        >
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            {/* 1. Choose Type (Respecting Doctor's Toggles) */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-2">
                Consultation Type
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['OPD', 'Video', 'Emergency'].map((type) => {
                  const isTypeEnabled = bookingDoctor.enabled?.[type.toLowerCase()] !== false;
                  const fee = bookingDoctor.fees?.[type.toLowerCase()] || 200;

                  return (
                    <button
                      key={type}
                      type="button"
                      disabled={!isTypeEnabled}
                      onClick={() => setBookingType(type)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        !isTypeEnabled
                          ? 'opacity-40 bg-slate-100 border-slate-200 cursor-not-allowed'
                          : bookingType === type
                          ? 'border-teal-600 bg-teal-50 text-teal-900 font-bold shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xs block">{type}</span>
                      <span className="text-xs font-bold text-teal-700">₹{fee}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Date Selection */}
            <div>
              <Input
                label="Appointment Date"
                type="date"
                value={bookingDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setBookingDate(e.target.value)}
                required
              />
            </div>

            {/* 3. Slot Selection (checks availability) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Available Time Slots</label>
                <span className="text-[10px] text-slate-400">Disabled slots are already booked</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-36 overflow-y-auto p-1 border border-slate-100 rounded-xl bg-slate-50/50">
                {availableSlots.map(({ time, isBooked }) => (
                  <button
                    key={time}
                    type="button"
                    disabled={isBooked}
                    onClick={() => setBookingTime(time)}
                    className={`py-2 px-1 text-xs rounded-lg font-semibold transition-all ${
                      isBooked
                        ? 'bg-slate-200/70 text-slate-400 line-through cursor-not-allowed border border-transparent'
                        : bookingTime === time
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-teal-400 hover:text-teal-700'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Patient: Self or Family Member */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Consultation For
              </label>
              <select
                value={familyMemberId}
                onChange={(e) => setFamilyMemberId(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                <option value="">Myself ({user?.name || 'Self'})</option>
                {familyMembers.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} ({m.relation}, {m.age} yrs)
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Reason for Consultation */}
            <div>
              <Input
                label="Reason / Chief Symptoms"
                placeholder="e.g. Seasonal flu, mild fever, BP follow-up..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            {/* Price Confirmation */}
            <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 flex items-center justify-between text-xs">
              <span className="text-slate-600">Total Consultation Fee:</span>
              <span className="text-base font-bold text-teal-800">
                ₹{bookingDoctor.fees?.[bookingType.toLowerCase()] || 200}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setBookingDoctor(null)}
                disabled={bookingSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-2/3"
                loading={bookingSubmitting}
              >
                Confirm Booking
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default DoctorsPage;
