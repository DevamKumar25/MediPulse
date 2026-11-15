import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Phone, MapPin, Calendar, FileText, Activity, ShieldCheck } from 'lucide-react';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import api from '../../api/axios';

const PartnerPatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatient = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/patients/${id}`);
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load patient history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [id]);

  if (loading) return <div className="py-12 text-center text-xs text-slate-400">Loading patient history...</div>;
  if (!data || !data.patient) return <div className="py-12 text-center text-xs text-slate-500">Patient records not found.</div>;

  const { patient, appointments = [], prescriptions = [], files = [], vitals = [] } = data;

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-8">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/partner/patients')}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Patient Case Record
          </h2>
          <p className="text-xs text-slate-500">Comprehensive clinical records, visits & prescriptions</p>
        </div>
      </div>

      {/* Patient Profile Card */}
      <Card className="p-5 flex items-center gap-4 bg-gradient-to-r from-teal-50/70 via-white to-slate-50 border border-teal-200/80">
        <img
          src={patient.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
          alt={patient.name}
          className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-500 shadow-sm shrink-0"
        />
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">{patient.name}</h3>
            <span className="text-xs font-bold text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-full">
              {patient.mrn || '#MRN-101'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span>{patient.gender} • {patient.bloodGroup}</span>
            <span>•</span>
            <span>{patient.phone}</span>
            <span>•</span>
            <span>{patient.city}</span>
          </div>
        </div>
      </Card>

      {/* Consultations History */}
      <Card className="p-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Consultation History ({appointments.length})
        </h4>
        {appointments.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">No recorded appointments</p>
        ) : (
          <div className="space-y-2">
            {appointments.map((apt) => (
              <div
                key={apt._id}
                onClick={() => navigate(`/partner/appointments/${apt._id}`)}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-teal-200 flex items-center justify-between text-xs cursor-pointer transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{apt.appointmentNo}</span>
                    <Badge status={apt.status} size="sm" />
                    <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.2 rounded-full font-semibold">{apt.type}</span>
                  </div>
                  <p className="text-slate-500 mt-0.5 line-clamp-1">Reason: {apt.reason}</p>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-slate-800 block">{apt.date}</span>
                  <span className="text-[10px] text-slate-400">{apt.time}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Prescriptions Issued */}
      <Card className="p-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Prescriptions Issued ({prescriptions.length})
        </h4>
        {prescriptions.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">No prescriptions issued</p>
        ) : (
          <div className="space-y-2">
            {prescriptions.map((rx) => (
              <div key={rx._id} className="p-3 bg-teal-50/50 rounded-xl border border-teal-100 text-xs space-y-1">
                <div className="flex justify-between font-bold text-teal-950">
                  <span>{rx.diagnosis}</span>
                  <span className="text-[10px] text-slate-400 font-normal">{new Date(rx.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-slate-600">
                  {rx.medicines?.map((m) => `${m.name} (${m.dosage})`).join(', ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Diagnostic Files */}
      <Card className="p-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Patient Medical Files ({files.length})
        </h4>
        {files.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">No uploaded files</p>
        ) : (
          <div className="space-y-2">
            {files.map((file) => (
              <div key={file._id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-teal-600" />
                  <span className="font-semibold text-slate-800">{file.title}</span>
                </div>
                <a href={file.fileUrl} target="_blank" rel="noreferrer" className="text-teal-600 font-bold hover:underline">
                  Download
                </a>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default PartnerPatientDetail;
