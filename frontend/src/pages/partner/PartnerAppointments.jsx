import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  Check,
  ChevronRight,
  Eye,
  FileEdit
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import SearchBar from '../../components/common/SearchBar';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const PartnerAppointments = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || searchParams.get('filter') || 'All';

  const [selectedTab, setSelectedTab] = useState(initialStatus);
  const [search, setSearch] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const { statsTrigger } = useSocket();

  const tabs = ['All', 'Today', 'Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'];

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (selectedTab === 'Today') {
        params.filter = 'Today';
      } else if (selectedTab !== 'All') {
        params.status = selectedTab.toLowerCase();
      }
      if (search.trim()) {
        params.search = search.trim();
      }

      const res = await api.get('/appointments/doctor', { params });
      if (res.data.success) {
        setAppointments(res.data.data.appointments);
        setTotalPages(res.data.data.pagination.pages || 1);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [selectedTab, search, page, statsTrigger]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await api.put(`/appointments/${id}/status`, { status });
      if (res.data.success) {
        toast.success(`Appointment status updated to ${status}`);
        fetchAppointments();
      }
    } catch (err) {
      toast.error('Failed to update appointment status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-teal-600" />
            Patient Appointments
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your schedule, confirm visits, and track patient consultation history
          </p>
        </div>

        <div className="w-full sm:w-72">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search patient, MRN, apt no..."
          />
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setSelectedTab(tab);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all select-none ${
              selectedTab === tab
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Appointments List */}
      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading appointments...</div>
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No Appointments Found"
          description="There are no appointments matching the current filter criteria."
        />
      ) : (
        <div className="space-y-3">
          {appointments.map((apt) => (
            <Card
              key={apt._id}
              hover
              onClick={() => navigate(`/partner/appointments/${apt._id}`)}
              className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-800 border border-teal-200/80 flex items-center justify-center font-bold text-sm shrink-0">
                  {apt.patientName?.charAt(0) || 'P'}
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-teal-800">{apt.appointmentNo}</span>
                    <Badge status={apt.status} size="sm" />
                    <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                      {apt.type}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                    {apt.patientName} <span className="text-xs text-slate-400 font-normal">({apt.patientMRN})</span>
                  </h4>

                  <p className="text-xs text-slate-500">
                    Reason: <strong className="text-slate-700">{apt.reason}</strong>
                  </p>

                  <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                    <span>Date: <strong>{apt.date}</strong></span>
                    <span>•</span>
                    <span>Slot: <strong>{apt.time}</strong></span>
                  </div>
                </div>
              </div>

              {/* Action Buttons based on status */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                {apt.status === 'pending' && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Check}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateStatus(apt._id, 'confirmed');
                      }}
                    >
                      Confirm
                    </Button>
                    <Button
                      variant="danger-outline"
                      size="sm"
                      icon={XCircle}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateStatus(apt._id, 'rejected');
                      }}
                    >
                      Reject
                    </Button>
                  </>
                )}

                {apt.status === 'confirmed' && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700"
                    icon={CheckCircle}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUpdateStatus(apt._id, 'completed');
                    }}
                  >
                    Complete
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/partner/appointments/${apt._id}`);
                  }}
                >
                  Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs font-semibold text-slate-600 py-2 px-3">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default PartnerAppointments;
