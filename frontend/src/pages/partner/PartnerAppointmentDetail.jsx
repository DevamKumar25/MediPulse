import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Printer,
  FilePlus,
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Trash2,
  Plus,
  Search,
  Check
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const PartnerAppointmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { statsTrigger } = useSocket();

  const [appointment, setAppointment] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Prescription Modal state
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [medicines, setMedicines] = useState([
    { name: 'Paracetamol 650mg (Dolo)', dosage: '1-0-1', timing: 'After Food', days: 5 }
  ]);
  const [medicineMaster, setMedicineMaster] = useState([]);
  const [rxSubmitting, setRxSubmitting] = useState(false);

  const fetchAppointmentDetail = async () => {
    setLoading(true);
    try {
      const [aptRes, medRes] = await Promise.all([
        api.get(`/appointments/${id}`),
        api.get('/medicines')
      ]);

      if (aptRes.data.success) {
        setAppointment(aptRes.data.data.appointment);
        setPrescriptions(aptRes.data.data.prescriptions || []);
        setFiles(aptRes.data.data.files || []);
      }
      if (medRes.data.success) {
        setMedicineMaster(medRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load appointment details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointmentDetail();
  }, [id, statsTrigger]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await api.put(`/appointments/${id}/status`, { status: newStatus });
      if (res.data.success) {
        toast.success(`Appointment marked as ${newStatus}`);
        setAppointment(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleCancellationAction = async (action) => {
    try {
      const res = await api.put(`/appointments/${id}/handle-cancel`, { action });
      if (res.data.success) {
        toast.success(`Cancellation request ${action}d`);
        fetchAppointmentDetail();
      }
    } catch (err) {
      toast.error('Failed to handle cancellation');
    }
  };

  // Medicine items handlers
  const handleAddMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '1-0-1', timing: 'After Food', days: 5 }]);
  };

  const handleRemoveMedicineRow = (index) => {
    if (medicines.length <= 1) return;
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleSelectMedicineFromMaster = (index, medObj) => {
    const updated = [...medicines];
    updated[index].name = medObj.name;
    if (medObj.defaultDosage) updated[index].dosage = medObj.defaultDosage;
    setMedicines(updated);
  };

  const handleSavePrescription = async (statusType) => {
    if (!diagnosis.trim()) {
      toast.error('Please enter a clinical diagnosis');
      return;
    }
    const invalidMed = medicines.find((m) => !m.name.trim());
    if (invalidMed) {
      toast.error('Please specify medicine name for all prescribed items');
      return;
    }

    setRxSubmitting(true);
    try {
      const res = await api.post('/prescriptions', {
        appointmentId: appointment._id,
        patientId: appointment.user?._id,
        diagnosis,
        medicines,
        notes,
        status: statusType // 'draft' or 'sent'
      });

      if (res.data.success) {
        toast.success(statusType === 'sent' ? 'Prescription issued! Patient notified in real-time.' : 'Prescription saved as draft.');
        setIsRxModalOpen(false);
        setDiagnosis('');
        setNotes('');
        fetchAppointmentDetail();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to issue prescription');
    } finally {
      setRxSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-slate-400">Loading appointment details...</div>;
  }

  if (!appointment) {
    return (
      <div className="py-12 text-center text-xs text-slate-500">
        Appointment not found.{' '}
        <button onClick={() => navigate('/partner/appointments')} className="text-teal-600 underline">
          Go back to appointments
        </button>
      </div>
    );
  }

  const patientAvatar = appointment.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80';

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* Top Bar with Back and Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/partner/appointments')}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Appointment {appointment.appointmentNo}
            </h2>
            <p className="text-xs text-slate-500">Manage prescription, diagnosis & patient records</p>
          </div>
        </div>

        {/* Quick status actions */}
        <div className="flex items-center gap-2">
          {appointment.status === 'pending' && (
            <Button
              variant="primary"
              size="sm"
              icon={Check}
              onClick={() => handleStatusChange('confirmed')}
            >
              Confirm
            </Button>
          )}
          {appointment.status === 'confirmed' && (
            <Button
              variant="primary"
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700"
              icon={CheckCircle}
              onClick={() => handleStatusChange('completed')}
            >
              Mark Completed
            </Button>
          )}
        </div>
      </div>

      {/* Patient Header Block exactly matching specifications */}
      <Card className="p-5 bg-gradient-to-r from-teal-50/80 via-white to-teal-50/40 border border-teal-200/80 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <img
              src={patientAvatar}
              alt={appointment.patientName}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-500 shadow-sm shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-slate-900">
                  Appointment ID: {appointment.appointmentNo}
                </span>
                <Badge status={appointment.status} size="sm" />
                <span className="text-xs font-bold text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded-full">
                  {appointment.type}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                Dear {appointment.patientName}
              </h3>
              <p className="text-xs text-slate-500">
                MRN: <strong className="text-slate-800">{appointment.patientMRN}</strong> • Contact: {appointment.user?.phone || '+91 93112 91653'}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right bg-white p-2.5 rounded-xl border border-slate-200/60 shadow-xs">
            <span className="text-xs font-bold text-slate-800 block">{appointment.date}</span>
            <span className="text-xs text-teal-700 font-semibold block">{appointment.time}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Fee: ₹{appointment.invoice?.amount || 200}</span>
          </div>
        </div>

        <div className="p-2.5 bg-white rounded-xl border border-slate-200/60 text-xs text-slate-700">
          <strong>Chief Consultation Reason:</strong> {appointment.reason}
        </div>
      </Card>

      {/* 1. Prescriptions Section */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-600" />
            Prescriptions
          </h4>
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => setIsRxModalOpen(true)}
          >
            Add Prescription
          </Button>
        </div>

        {prescriptions.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 bg-slate-50 rounded-2xl border border-slate-100">
            No Prescription Found!
          </div>
        ) : (
          <div className="space-y-3">
            {prescriptions.map((rx) => (
              <div key={rx._id} className="p-4 rounded-2xl bg-teal-50/50 border border-teal-200/70 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-sm font-bold text-teal-950">{rx.diagnosis}</h5>
                    <span className="text-[10px] text-slate-400">
                      Issued on {new Date(rx.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Badge variant={rx.status === 'sent' ? 'success' : 'warning'} size="sm">
                    {rx.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="bg-white p-3 rounded-xl border border-teal-100 space-y-1 text-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Prescribed Medicines
                  </span>
                  {rx.medicines?.map((m, idx) => (
                    <div key={idx} className="flex justify-between items-center text-slate-800 py-0.5">
                      <span className="font-semibold">• {m.name}</span>
                      <span className="text-slate-500 font-mono text-[11px]">{m.dosage} ({m.timing}, {m.days} days)</span>
                    </div>
                  ))}
                </div>

                {rx.notes && (
                  <p className="text-xs text-slate-600 italic">
                    <strong>Advice:</strong> {rx.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 2. Patient Files Section */}
      <Card className="p-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Patient Files
        </h4>

        {files.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 bg-slate-50 rounded-2xl border border-slate-100">
            No File Found!
          </div>
        ) : (
          <div className="space-y-2">
            {files.map((file) => (
              <div key={file._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/60 text-xs">
                <div className="flex items-center gap-2.5 truncate">
                  <FileText className="w-4 h-4 text-teal-600 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800 block truncate">{file.title}</span>
                    <span className="text-[10px] text-slate-400">{file.category} • {new Date(file.recordDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <a
                  href={file.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal-700 font-bold hover:underline shrink-0 ml-2"
                >
                  View File
                </a>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 3. Invoice Section */}
      <Card className="p-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
          <span>Invoice</span>
          <span className="text-sm font-extrabold text-teal-800">
            Amount: ₹{appointment.invoice?.amount || 200}
          </span>
        </h4>

        <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
          <div>
            <span className="font-bold text-slate-900 block">
              Invoice Id: {appointment.invoice?.no || 'INV-1001'}
            </span>
            <span className="text-[10px] text-slate-500">
              Billing Date: {new Date(appointment.invoice?.date || Date.now()).toLocaleDateString()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge status={appointment.invoice?.status || 'Paid'} size="sm" />
            <button
              onClick={() => window.print()}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors shadow-xs"
              title="Download Invoice as PDF / Print"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>

      {/* 4. Appointment Cancellation Request Section */}
      <Card className="p-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Appointment Cancellation Request
        </h4>

        {appointment.cancellationRequest?.requested ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-amber-900 font-bold">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Cancellation Requested by Patient</span>
            </div>
            <p className="text-slate-700">
              <strong>Reason:</strong> {appointment.cancellationRequest.reason || 'Not specified'}
            </p>
            <p className="text-[11px] text-slate-500">
              Status: <span className="font-bold capitalize">{appointment.cancellationRequest.status}</span>
            </p>

            {appointment.cancellationRequest.status === 'pending' && (
              <div className="flex gap-2 pt-1">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleCancellationAction('approve')}
                >
                  Approve Cancellation
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleCancellationAction('reject')}
                >
                  Reject Cancellation
                </Button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-1">No cancellation requested</p>
        )}
      </Card>

      {/* Sticky Bottom "Add Prescription" Action Button */}
      <div className="sticky bottom-4 z-20 flex justify-end">
        <Button
          variant="accent"
          size="lg"
          icon={FilePlus}
          onClick={() => setIsRxModalOpen(true)}
          className="shadow-xl shadow-orange-700/20"
        >
          Add Prescription
        </Button>
      </div>

      {/* Add Prescription Modal / Builder (Section 5.4) */}
      {isRxModalOpen && (
        <Modal
          isOpen={isRxModalOpen}
          onClose={() => setIsRxModalOpen(false)}
          title="Clinical Prescription Builder"
          subtitle={`Patient: ${appointment.patientName} (${appointment.patientMRN})`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            {/* Patient Header */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <img
                  src={patientAvatar}
                  alt={appointment.patientName}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div>
                  <span className="font-bold text-slate-900">{appointment.patientName}</span>
                  <span className="text-[10px] text-slate-400 block">{appointment.patientMRN}</span>
                </div>
              </div>
              <Badge variant="teal" size="sm">{appointment.type}</Badge>
            </div>

            {/* Diagnosis Input */}
            <Input
              label="Diagnosis / Clinical Impression"
              placeholder="e.g. Acute Upper Respiratory Tract Infection, Hypertension..."
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              required
            />

            {/* Medicines List with Autocomplete */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Prescribed Medicines
                </label>
                <button
                  type="button"
                  onClick={handleAddMedicineRow}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Medicine
                </button>
              </div>

              <div className="space-y-2.5 max-h-60 overflow-y-auto p-1">
                {medicines.map((med, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                      {medicines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMedicineRow(idx)}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-1">
                      <Input
                        placeholder="Type medicine name or select suggestion below..."
                        value={med.name}
                        onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                        required
                        className="text-xs py-1.5"
                      />

                      {/* Autocomplete Quick Select Chips from master medicines */}
                      <div className="flex flex-wrap gap-1 text-[10px] pt-0.5">
                        <span className="text-slate-400">Quick:</span>
                        {medicineMaster.slice(0, 4).map((m) => (
                          <button
                            key={m._id}
                            type="button"
                            onClick={() => handleSelectMedicineFromMaster(idx, m)}
                            className="bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-300 text-slate-700 hover:text-teal-700 px-2 py-0.5 rounded-lg transition-colors"
                          >
                            {m.name.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-slate-500">Dosage Pattern</label>
                        <select
                          value={med.dosage}
                          onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                          className="rounded-lg bg-white border border-slate-200 text-xs p-1.5 focus:outline-none"
                        >
                          <option value="1-0-1">1-0-1 (Morning & Night)</option>
                          <option value="1-0-0">1-0-0 (Morning only)</option>
                          <option value="0-0-1">0-0-1 (Night only)</option>
                          <option value="1-1-1">1-1-1 (Thrice daily)</option>
                          <option value="Once Weekly">Once Weekly</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-slate-500">Timing</label>
                        <select
                          value={med.timing}
                          onChange={(e) => handleMedicineChange(idx, 'timing', e.target.value)}
                          className="rounded-lg bg-white border border-slate-200 text-xs p-1.5 focus:outline-none"
                        >
                          <option value="After Food">After Food</option>
                          <option value="Before Food">Before Food</option>
                          <option value="With Food">With Food</option>
                          <option value="Anytime">Anytime</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-slate-500">Days</label>
                        <input
                          type="number"
                          min="1"
                          max="90"
                          value={med.days}
                          onChange={(e) => handleMedicineChange(idx, 'days', e.target.value)}
                          className="rounded-lg bg-white border border-slate-200 text-xs p-1.5 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes / Advice */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Doctor's Advice / Diet Notes</label>
              <textarea
                rows={2}
                placeholder="e.g. Drink warm water, avoid oily food, return if fever persists..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 text-xs p-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            {/* Actions: Save Draft and Send Prescription */}
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => handleSavePrescription('draft')}
                disabled={rxSubmitting}
              >
                Save Draft
              </Button>
              <Button
                variant="primary"
                className="w-2/3"
                onClick={() => handleSavePrescription('sent')}
                loading={rxSubmitting}
              >
                Send Prescription (Live Notify)
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default PartnerAppointmentDetail;
