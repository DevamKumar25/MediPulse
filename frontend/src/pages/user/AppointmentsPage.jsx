import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Video,
  FileText,
  AlertCircle,
  XCircle,
  CheckCircle,
  ArrowRight,
  Printer,
  Download,
  Stethoscope,
  Filter
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/Loader';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Detail Modal & Cancel Modal
  const [activeAppointment, setActiveAppointment] = useState(null);
  const [appointmentDetails, setAppointmentDetails] = useState(null);
  const [cancelModalAppointment, setCancelModalAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const { statsTrigger } = useSocket();

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedStatus !== 'all') {
        params.status = selectedStatus;
      }
      const res = await api.get('/appointments/my', { params });
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [selectedStatus, statsTrigger]);

  const handleOpenDetails = async (apt) => {
    setActiveAppointment(apt);
    try {
      const res = await api.get(`/appointments/${apt._id}`);
      if (res.data.success) {
        setAppointmentDetails(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch appointment detail:', err);
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancelModalAppointment) return;

    setSubmittingCancel(true);
    try {
      const res = await api.post(`/appointments/${cancelModalAppointment._id}/cancel-request`, {
        reason: cancelReason || 'Patient requested cancellation'
      });

      if (res.data.success) {
        toast.success('Cancellation request sent to your doctor.');
        setCancelModalAppointment(null);
        setCancelReason('');
        if (activeAppointment) setActiveAppointment(null);
        fetchAppointments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request cancellation');
    } finally {
      setSubmittingCancel(false);
    }
  };

  const statuses = ['all', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            My Appointments
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            View scheduled visits, prescription records & invoices
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 scrollbar-none">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all select-none ${
                selectedStatus === st
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Appointment Cards */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description="You don't have any appointments matching this filter."
          actionLabel="Consult a Doctor"
          onAction={() => (window.location.href = '/app/doctors')}
        />
      ) : (
        <div className="space-y-3.5">
          {appointments.map((apt) => {
            const docUser = apt.doctor?.user;
            const docName = docUser?.name ? `Dr. ${docUser.name}` : 'Doctor';
            const docPhoto = apt.doctor?.photo || docUser?.avatar || 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=150&q=80';

            return (
              <Card
                key={apt._id}
                hover
                onClick={() => handleOpenDetails(apt)}
                className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={docPhoto}
                    alt={docName}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-100 shrink-0"
                  />

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-teal-800">{apt.appointmentNo}</span>
                      <Badge status={apt.status} size="sm" />
                      <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200">
                        {apt.type}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900">{docName}</h4>
                    <p className="text-xs text-slate-500">
                      Patient: <strong className="text-slate-700">{apt.patientName}</strong> ({apt.patientMRN})
                    </p>

                    <div className="flex items-center gap-3 text-xs text-slate-500 pt-0.5">
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-teal-600" />
                        {apt.date}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-teal-600" />
                        {apt.time}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                  {apt.status === 'pending' || apt.status === 'confirmed' ? (
                    <Button
                      variant="danger-outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCancelModalAppointment(apt);
                      }}
                    >
                      Cancel Visit
                    </Button>
                  ) : null}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDetails(apt);
                    }}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Appointment Details Modal */}
      {activeAppointment && (
        <Modal
          isOpen={!!activeAppointment}
          onClose={() => {
            setActiveAppointment(null);
            setAppointmentDetails(null);
          }}
          title={`Appointment Details (${activeAppointment.appointmentNo})`}
          subtitle={`With Dr. ${activeAppointment.doctor?.user?.name || ''}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5">
            {/* Patient Header Block exactly matching specification */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Patient Details
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-0.5">
                  Dear {activeAppointment.patientName}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-semibold text-slate-600">MRN: {activeAppointment.patientMRN}</span>
                  <span>•</span>
                  <Badge status={activeAppointment.status} size="sm" />
                  <span className="text-xs font-bold text-teal-700 bg-teal-100/70 px-2 py-0.5 rounded-full">
                    {activeAppointment.type}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-slate-800 block">{activeAppointment.date}</span>
                <span className="text-xs text-slate-500 block">{activeAppointment.time}</span>
                <span className="text-[11px] text-teal-600 block mt-0.5">Dr. {activeAppointment.doctor?.user?.name}</span>
              </div>
            </div>

            {/* Prescriptions Section */}
            <div className="border border-slate-200/80 rounded-2xl p-4 bg-white">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Prescriptions</span>
                {appointmentDetails?.prescriptions?.length > 0 && (
                  <span className="text-teal-600 font-semibold lowercase">
                    {appointmentDetails.prescriptions.length} issued
                  </span>
                )}
              </h5>

              {!appointmentDetails?.prescriptions || appointmentDetails.prescriptions.length === 0 ? (
                <div className="text-center py-5 text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-100">
                  No Prescription Found!
                </div>
              ) : (
                <div className="space-y-3">
                  {appointmentDetails.prescriptions.map((rx) => (
                    <div key={rx._id} className="p-3.5 rounded-xl bg-teal-50/50 border border-teal-100 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-bold text-teal-900">{rx.diagnosis}</span>
                          <span className="text-[10px] text-slate-400 block">
                            Issued on {new Date(rx.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <Badge variant="teal" size="sm">
                          {rx.status}
                        </Badge>
                      </div>

                      {/* Medicines List */}
                      <div className="bg-white p-2.5 rounded-lg border border-teal-100 space-y-1.5 text-xs">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Medicines:</span>
                        {rx.medicines?.map((med, idx) => (
                          <div key={idx} className="flex justify-between items-center text-slate-800">
                            <span className="font-semibold">• {med.name}</span>
                            <span className="text-slate-500">{med.dosage} ({med.timing}, {med.days} days)</span>
                          </div>
                        ))}
                      </div>

                      {rx.notes && (
                        <p className="text-[11px] text-slate-600 italic">
                          <strong>Note:</strong> {rx.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Patient Files Section */}
            <div className="border border-slate-200/80 rounded-2xl p-4 bg-white">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                Patient Files & Records
              </h5>
              {!appointmentDetails?.files || appointmentDetails.files.length === 0 ? (
                <div className="text-center py-5 text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-100">
                  No File Found!
                </div>
              ) : (
                <div className="space-y-2">
                  {appointmentDetails.files.slice(0, 3).map((f) => (
                    <div key={f._id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/60 text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-4 h-4 text-teal-600 shrink-0" />
                        <span className="font-semibold text-slate-800 truncate">{f.title}</span>
                      </div>
                      <a
                        href={f.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-600 hover:text-teal-700 font-bold shrink-0 ml-2"
                      >
                        View
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Invoice Section */}
            <div className="border border-slate-200/80 rounded-2xl p-4 bg-white">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Invoice</span>
                <span className="text-xs font-bold text-teal-800">
                  ₹{activeAppointment.invoice?.amount || 200}
                </span>
              </h5>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <div>
                  <span className="font-bold text-slate-800">Invoice Id: {activeAppointment.invoice?.no || 'INV-1001'}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Date: {new Date(activeAppointment.invoice?.date || Date.now()).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={activeAppointment.invoice?.status || 'Paid'} size="sm" />
                  <button
                    onClick={() => window.print()}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-colors"
                    title="Download / Print Invoice"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Cancellation Request Section */}
            <div className="border border-slate-200/80 rounded-2xl p-4 bg-white">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Appointment Cancellation Request
              </h5>

              {activeAppointment.cancellationRequest?.requested ? (
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-900">Cancellation Status:</span>
                    <span className="capitalize font-bold text-rose-700">
                      {activeAppointment.cancellationRequest.status}
                    </span>
                  </div>
                  <p className="text-rose-700">
                    Reason: {activeAppointment.cancellationRequest.reason || 'Patient requested cancellation'}
                  </p>
                </div>
              ) : activeAppointment.status === 'pending' || activeAppointment.status === 'confirmed' ? (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-500">Need to cancel or reschedule?</span>
                  <Button
                    variant="danger-outline"
                    size="sm"
                    onClick={() => {
                      setCancelModalAppointment(activeAppointment);
                    }}
                  >
                    Request Cancellation
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No cancellation requested</p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <Button
                variant="primary"
                onClick={() => {
                  setActiveAppointment(null);
                  setAppointmentDetails(null);
                }}
              >
                Close Details
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Cancellation Request Reason Modal */}
      {cancelModalAppointment && (
        <Modal
          isOpen={!!cancelModalAppointment}
          onClose={() => setCancelModalAppointment(null)}
          title="Cancel Appointment"
          subtitle={`Appointment ${cancelModalAppointment.appointmentNo}`}
        >
          <form onSubmit={handleCancelSubmit} className="space-y-4">
            <p className="text-xs text-slate-600">
              Please let the doctor know why you need to cancel your appointment on {cancelModalAppointment.date} ({cancelModalAppointment.time}):
            </p>

            <Input
              label="Cancellation Reason"
              placeholder="e.g. Feeling better, travel plans, timing clash..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              required
            />

            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setCancelModalAppointment(null)}
                disabled={submittingCancel}
              >
                Go Back
              </Button>
              <Button
                variant="danger"
                type="submit"
                className="w-2/3"
                loading={submittingCancel}
              >
                Confirm Cancellation Request
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AppointmentsPage;
