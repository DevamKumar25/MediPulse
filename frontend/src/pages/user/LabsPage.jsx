import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  Search,
  MapPin,
  ShieldCheck,
  Clock,
  Home,
  CheckCircle,
  Plus,
  ArrowRight,
  Sparkles,
  Calendar,
  FileCheck,
  Check
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/Loader';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const LabsPage = () => {
  const { user } = useAuth();

  const [tests, setTests] = useState([]);
  const [popularTests, setPopularTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' or 'home-collection'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [myBookings, setMyBookings] = useState([]);

  // Booking Modal
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedTestsForBooking, setSelectedTestsForBooking] = useState([]);
  const [collectionType, setCollectionType] = useState('home');
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [bookingSlot, setBookingSlot] = useState('07:00 AM - 08:00 AM');
  const [familyMemberId, setFamilyMemberId] = useState('');
  const [familyMembers, setFamilyMembers] = useState([]);
  const [address, setAddress] = useState({
    street: 'B-42, Defence Colony',
    city: user?.city || 'New Delhi',
    pincode: '110024'
  });
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const categories = ['All', 'Full Body', 'Profiles', 'Pathology', 'Packages', 'Diabetes', 'Cardiac', 'Thyroid'];

  useEffect(() => {
    const fetchLabData = async () => {
      setLoading(true);
      try {
        const [testsRes, popularRes, bookingsRes, familyRes] = await Promise.all([
          api.get('/labs/tests', { params: { search: search || undefined, category: selectedCategory !== 'All' ? selectedCategory : undefined } }),
          api.get('/labs/popular'),
          api.get('/labs/my-bookings'),
          api.get('/family')
        ]);

        if (testsRes.data.success) setTests(testsRes.data.data);
        if (popularRes.data.success) setPopularTests(popularRes.data.data);
        if (bookingsRes.data.success) setMyBookings(bookingsRes.data.data);
        if (familyRes.data.success) setFamilyMembers(familyRes.data.data);
      } catch (err) {
        console.error('Failed to load lab tests:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLabData();
  }, [search, selectedCategory]);

  const handleBookSingleTest = (test) => {
    setSelectedTestsForBooking([test]);
    setBookingModalOpen(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (selectedTestsForBooking.length === 0) return;

    setSubmittingBooking(true);
    try {
      const res = await api.post('/labs/book', {
        testIds: selectedTestsForBooking.map((t) => t._id),
        collectionType,
        date: bookingDate,
        slot: bookingSlot,
        address,
        familyMemberId: familyMemberId || undefined
      });

      if (res.data.success) {
        toast.success(`Lab booking ${res.data.data.bookingNo} confirmed! Certified phlebotomist scheduled.`);
        setBookingModalOpen(false);
        setActiveTab('home-collection');
        // Refresh bookings
        const bRes = await api.get('/labs/my-bookings');
        if (bRes.data.success) setMyBookings(bRes.data.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book lab test');
    } finally {
      setSubmittingBooking(false);
    }
  };

  const bookingTotalAmount = selectedTestsForBooking.reduce((sum, t) => sum + (t.price || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header with Title and City Selector */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Pathology Lab
            </h2>
            <div className="flex items-center gap-1 text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-xl border border-teal-200">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              <span>{user?.city || 'New Delhi'}</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            NABL accredited testing with fast results & same-day digital reports
          </p>
        </div>

        {/* View Switch: Browse vs My Bookings */}
        <div className="flex bg-slate-100 p-1 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('browse')}
            className={`flex-1 sm:flex-none px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'browse'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Browse Tests
          </button>
          <button
            onClick={() => setActiveTab('home-collection')}
            className={`flex-1 sm:flex-none px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'home-collection'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Home Collection ({myBookings.length})
          </button>
        </div>
      </div>

      {activeTab === 'browse' ? (
        <>
          {/* Home Collection (NEW) Banner exactly per specification */}
          <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-r from-teal-800 via-teal-700 to-teal-800 text-white shadow-lg">
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="bg-accent-orange text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-sm">
                    HOME COLLECTION (NEW)
                  </span>
                  <span className="bg-teal-600/80 text-teal-100 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-teal-500">
                    NABL Certified
                  </span>
                  <span className="bg-emerald-500/80 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-emerald-400">
                    Same Day Report
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Free Sample Pickup From Your Doorstep
                </h3>

                <p className="text-xs text-teal-100/90 leading-relaxed">
                  Our certified phlebotomists follow strict sterile protocols. Choose your convenient morning time slot and receive verified digital reports online.
                </p>
              </div>

              <Button
                variant="accent"
                size="md"
                onClick={() => {
                  if (popularTests.length > 0) handleBookSingleTest(popularTests[0]);
                }}
                className="shrink-0"
              >
                Book Home Sample Now
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search pathology or lab test (e.g. Thyroid, CBC, Vitamin D)..."
          />

          {/* Popular Tests Grid (4 Key Tests specified in prompt) */}
          {!search && selectedCategory === 'All' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-orange" />
                  Popular Tests
                </h3>
                <span className="text-xs font-semibold text-teal-600">High Accuracy Guaranteed</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {popularTests.slice(0, 4).map((test) => (
                  <Card key={test._id} hover className="p-4 flex flex-col justify-between group">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full border border-teal-200">
                          {test.category}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold">
                          {test.reportTime || 'Same Day'}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                        {test.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {test.description}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-2">
                        <span>{test.parametersCount || 15}+ parameters</span>
                        <span>•</span>
                        <span>{test.sampleType || 'Blood'}</span>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-base font-extrabold text-teal-800">₹{test.price}</span>
                        {test.mrp > test.price && (
                          <span className="text-[11px] text-slate-400 line-through ml-1.5">₹{test.mrp}</span>
                        )}
                      </div>

                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleBookSingleTest(test)}
                      >
                        Book Test
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all select-none ${
                  selectedCategory === cat
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* All Tests Grid */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              {selectedCategory === 'All' ? 'All Laboratory Tests & Profiles' : `${selectedCategory} Tests`}
            </h3>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : tests.length === 0 ? (
              <EmptyState
                icon={FlaskConical}
                title="No tests found"
                description="Try a different search keyword or category filter."
                actionLabel="Show All Tests"
                onAction={() => {
                  setSelectedCategory('All');
                  setSearch('');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {tests.map((test) => (
                  <Card key={test._id} hover className="p-4 flex flex-col justify-between group">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200">
                          {test.category}
                        </span>
                        <span className="text-[10px] text-teal-700 font-semibold">
                          {test.reportTime || 'Same Day Report'}
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                        {test.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {test.description}
                      </p>

                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-2">
                        <span>{test.parametersCount || 10} Tests included</span>
                        <span>•</span>
                        <span>{test.fastingRequired ? '10-12 hrs fasting' : 'No fasting'}</span>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-teal-800">₹{test.price}</span>
                        {test.mrp > test.price && (
                          <span className="text-[10px] text-slate-400 line-through ml-1">₹{test.mrp}</span>
                        )}
                      </div>

                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleBookSingleTest(test)}
                      >
                        Book
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Home Collection Tracker View */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Track Home Sample Pickups
            </h3>
            <span className="text-xs text-slate-500">Live sample tracking</span>
          </div>

          {myBookings.length === 0 ? (
            <EmptyState
              icon={Home}
              title="No Home Collection Bookings Yet"
              description="Book your routine tests or full body health packages to have our certified technician visit your home."
              actionLabel="Book a Test"
              onAction={() => setActiveTab('browse')}
            />
          ) : (
            <div className="space-y-3">
              {myBookings.map((booking) => (
                <Card key={booking._id} className="p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{booking.bookingNo}</span>
                        <Badge status={booking.status} size="sm" />
                        <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                          {booking.collectionType === 'home' ? 'Home Sample Pickup' : 'Lab Visit'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Patient: <strong className="text-slate-800">{booking.patientName}</strong>
                      </p>
                    </div>

                    <span className="text-base font-bold text-teal-800">₹{booking.totalAmount}</span>
                  </div>

                  {/* Scheduled Slot & Address */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Scheduled Time</span>
                      <span className="font-semibold text-slate-800">{booking.date} ({booking.slot})</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Pickup Location</span>
                      <span className="font-semibold text-slate-800">{booking.address?.street || 'Defence Colony'}, {booking.address?.city}</span>
                    </div>
                  </div>

                  {/* Tests Included */}
                  <div className="text-xs">
                    <span className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Tests Included:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {booking.tests?.map((t) => (
                        <span key={t._id} className="bg-slate-100 text-slate-700 px-2 py-1 rounded-lg font-medium">
                          {t.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {booking.status === 'completed' && booking.reportUrl && (
                    <div className="pt-2 flex justify-end">
                      <a
                        href={booking.reportUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-xl border border-teal-200 transition-colors"
                      >
                        <FileCheck className="w-4 h-4" />
                        Download Certified Report
                      </a>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Lab Booking Flow Modal */}
      {bookingModalOpen && (
        <Modal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          title="Schedule Diagnostic Lab Test"
          subtitle="NABL certified sample collection at your convenience"
        >
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            {/* Selected Tests Summary */}
            <div className="bg-teal-50/70 p-3 rounded-2xl border border-teal-100 space-y-1.5">
              <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block">
                Selected Tests:
              </span>
              {selectedTestsForBooking.map((t) => (
                <div key={t._id} className="flex justify-between items-center text-xs font-bold text-slate-900">
                  <span>{t.name}</span>
                  <span className="text-teal-700">₹{t.price}</span>
                </div>
              ))}
            </div>

            {/* Collection Type: Home Collection vs Lab Visit */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Collection Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCollectionType('home')}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    collectionType === 'home'
                      ? 'border-teal-600 bg-teal-50 text-teal-900 font-bold shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <Home className="w-4 h-4 mx-auto mb-1 text-teal-600" />
                  <span className="text-xs block">Home Sample Collection</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">FREE Pickup</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCollectionType('lab')}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    collectionType === 'lab'
                      ? 'border-teal-600 bg-teal-50 text-teal-900 font-bold shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <FlaskConical className="w-4 h-4 mx-auto mb-1 text-slate-500" />
                  <span className="text-xs block">Visit Certified Lab</span>
                  <span className="text-[10px] text-slate-400">Direct walkthrough</span>
                </button>
              </div>
            </div>

            {/* Date & Slot */}
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Pickup Date"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                required
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Time Slot</label>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs px-3 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                >
                  <option value="06:30 AM - 07:30 AM">06:30 AM - 07:30 AM (Fasting)</option>
                  <option value="07:30 AM - 08:30 AM">07:30 AM - 08:30 AM (Fasting)</option>
                  <option value="08:30 AM - 09:30 AM">08:30 AM - 09:30 AM</option>
                  <option value="09:30 AM - 10:30 AM">09:30 AM - 10:30 AM</option>
                  <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                </select>
              </div>
            </div>

            {/* Patient Select */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Patient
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

            {/* Address */}
            {collectionType === 'home' && (
              <div className="space-y-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Home Address for Phlebotomist
                </span>
                <Input
                  label="Street / Apartment"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="City"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    required
                  />
                  <Input
                    label="Pincode"
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            {/* Total */}
            <div className="flex justify-between items-center p-3 bg-teal-50 rounded-xl border border-teal-200 text-xs font-bold text-slate-900">
              <span>Total Payable Amount:</span>
              <span className="text-base text-teal-800">₹{bookingTotalAmount}</span>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setBookingModalOpen(false)}
                disabled={submittingBooking}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-2/3"
                loading={submittingBooking}
              >
                Confirm Test Booking
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default LabsPage;
