import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Activity,
  Plus,
  Trash2,
  Printer,
  Upload,
  Calendar,
  Clock,
  TrendingUp,
  Download,
  Heart,
  Droplet,
  Scale
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const RecordsPage = () => {
  const { user } = useAuth();
  const { statsTrigger } = useSocket();

  const [activeTab, setActiveTab] = useState('prescriptions'); // 'prescriptions', 'files', 'vitals'

  // Prescriptions state
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedRx, setSelectedRx] = useState(null);

  // Files state
  const [files, setFiles] = useState([]);
  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [fileTitle, setFileTitle] = useState('');
  const [fileCategory, setFileCategory] = useState('Lab Report');
  const [fileDoctor, setFileDoctor] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  // Vitals state
  const [vitals, setVitals] = useState([]);
  const [selectedVitalType, setSelectedVitalType] = useState('Blood Pressure');
  const [vitalModalOpen, setVitalModalOpen] = useState(false);
  const [vitalForm, setVitalForm] = useState({
    type: 'Blood Pressure',
    value: '120/80',
    notes: ''
  });
  const [savingVital, setSavingVital] = useState(false);

  // Fetch data
  const fetchData = async () => {
    try {
      if (activeTab === 'prescriptions') {
        const res = await api.get('/prescriptions/user');
        if (res.data.success) setPrescriptions(res.data.data);
      } else if (activeTab === 'files') {
        const res = await api.get('/files');
        if (res.data.success) setFiles(res.data.data);
      } else if (activeTab === 'vitals') {
        const res = await api.get('/vitals');
        if (res.data.success) setVitals(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load records:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, statsTrigger]);

  // Handle Medical File Upload
  const handleUploadFile = async (e) => {
    e.preventDefault();
    if (!fileToUpload) {
      toast.error('Please select a file to upload');
      return;
    }

    setUploadingFile(true);
    const formData = new FormData();
    formData.append('file', fileToUpload);
    formData.append('title', fileTitle || fileToUpload.name);
    formData.append('category', fileCategory);
    formData.append('doctorName', fileDoctor);

    try {
      const res = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        toast.success('Medical record uploaded successfully');
        setFileUploadModal(false);
        setFileToUpload(null);
        setFileTitle('');
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to upload file');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDeleteFile = async (id) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    try {
      await api.delete(`/files/${id}`);
      toast.success('File deleted');
      setFiles((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      toast.error('Failed to delete file');
    }
  };

  // Handle Vital Submission
  const handleAddVital = async (e) => {
    e.preventDefault();
    setSavingVital(true);
    try {
      const res = await api.post('/vitals', vitalForm);
      if (res.data.success) {
        toast.success('Vital measurement recorded');
        setVitalModalOpen(false);
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to save vital reading');
    } finally {
      setSavingVital(false);
    }
  };

  const handleDeleteVital = async (id) => {
    try {
      await api.delete(`/vitals/${id}`);
      toast.success('Record removed');
      setVitals((prev) => prev.filter((v) => v._id !== id));
    } catch (err) {
      toast.error('Failed to remove record');
    }
  };

  // Chart data for selected vital type
  const chartData = vitals
    .filter((v) => v.type === selectedVitalType)
    .map((v) => ({
      date: new Date(v.recordedAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      value: v.numericValue,
      secondary: v.secondaryNumericValue || null,
      fullValue: v.value
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Health Records
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Your digital prescriptions, diagnostic files & vitals history
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('prescriptions')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'prescriptions'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Prescriptions
          </button>
          <button
            onClick={() => setActiveTab('files')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'files'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Medical Files
          </button>
          <button
            onClick={() => setActiveTab('vitals')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'vitals'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Vitals & Analytics
          </button>
        </div>
      </div>

      {/* TAB 1: PRESCRIPTIONS */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-4">
          {prescriptions.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No Prescriptions Issued Yet"
              description="When doctors issue prescriptions during your consultations, they will automatically appear here."
              actionLabel="Consult a Doctor"
              onAction={() => (window.location.href = '/app/doctors')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prescriptions.map((rx) => {
                const docName = rx.doctor?.user?.name ? `Dr. ${rx.doctor.user.name}` : 'Doctor';

                return (
                  <Card
                    key={rx._id}
                    hover
                    onClick={() => setSelectedRx(rx)}
                    className="p-4 flex flex-col justify-between group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full border border-teal-200">
                          {docName}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(rx.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                        {rx.diagnosis}
                      </h4>

                      <div className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">Prescribed: </span>
                        <span>{rx.medicines?.map((m) => m.name).join(', ')}</span>
                      </div>

                      {rx.notes && (
                        <p className="text-[11px] text-slate-400 italic line-clamp-2">
                          "{rx.notes}"
                        </p>
                      )}
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400">MRN: {rx.patientMRN}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRx(rx);
                        }}
                      >
                        View & Print
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MEDICAL FILES */}
      {activeTab === 'files' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-500">{files.length} uploaded records</span>
            <Button
              variant="primary"
              size="sm"
              icon={Upload}
              onClick={() => setFileUploadModal(true)}
            >
              Upload New Record
            </Button>
          </div>

          {files.length === 0 ? (
            <EmptyState
              icon={Upload}
              title="No Medical Files Uploaded"
              description="Keep all your external lab reports, scans, and discharge summaries securely in one place."
              actionLabel="Upload First File"
              onAction={() => setFileUploadModal(true)}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map((file) => (
                <Card key={file._id} className="p-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200">
                        {file.category}
                      </span>
                      <button
                        onClick={() => handleDeleteFile(file._id)}
                        className="text-slate-400 hover:text-red-600 transition-colors"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="text-xs font-bold text-slate-800 line-clamp-2">
                      {file.title}
                    </h4>

                    {file.doctorName && (
                      <p className="text-[11px] text-slate-500">Ref: {file.doctorName}</p>
                    )}

                    <span className="text-[10px] text-slate-400 block">
                      Recorded on {new Date(file.recordDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <a
                      href={file.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-teal-700 font-bold hover:underline flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> View File
                    </a>
                    <span className="text-[10px] text-slate-400">
                      {Math.round((file.fileSize || 102400) / 1024)} KB
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VITALS & ANALYTICS WITH RECHARTS */}
      {activeTab === 'vitals' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Vital selector buttons */}
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 scrollbar-none">
              {['Blood Pressure', 'Blood Sugar', 'Heart Rate', 'SpO2', 'Weight'].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedVitalType(type)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all select-none ${
                    selectedVitalType === type
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setVitalForm({ type: selectedVitalType, value: '', notes: '' });
                setVitalModalOpen(true);
              }}
              className="shrink-0"
            >
              Record New Reading
            </Button>
          </div>

          {/* Line Chart Component using Recharts */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">{selectedVitalType} Trend</h4>
                <p className="text-xs text-slate-400">Chronological history of recorded metrics</p>
              </div>
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-xl border border-teal-200">
                {chartData.length} records
              </span>
            </div>

            {chartData.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-400">
                No readings recorded yet for {selectedVitalType}. Tap "Record New Reading" to start tracking.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-lg space-y-0.5">
                              <p className="font-bold">{label}</p>
                              <p className="text-teal-300 font-semibold">Value: {payload[0].payload.fullValue}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#0F6B63"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#0F6B63', strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          {/* Readings History Table */}
          <Card className="p-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
              Recorded Entries ({selectedVitalType})
            </h4>

            <div className="divide-y divide-slate-100 text-xs">
              {vitals.filter((v) => v.type === selectedVitalType).length === 0 ? (
                <div className="py-4 text-center text-slate-400">No records found</div>
              ) : (
                vitals
                  .filter((v) => v.type === selectedVitalType)
                  .map((item) => (
                    <div key={item._id} className="py-2.5 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 text-sm">{item.value} {item.unit}</span>
                        {item.notes && <p className="text-slate-500 text-[11px]">{item.notes}</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 text-[11px]">
                          {new Date(item.recordedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button
                          onClick={() => handleDeleteVital(item._id)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Prescription Print/View Modal */}
      {selectedRx && (
        <Modal
          isOpen={!!selectedRx}
          onClose={() => setSelectedRx(null)}
          title="Digital Prescription"
          subtitle={`Issued by Dr. ${selectedRx.doctor?.user?.name || ''}`}
          maxWidth="max-w-xl"
        >
          <div className="space-y-4 print:p-0">
            {/* Clinic / Platform Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-extrabold text-teal-800">NIROG CARE CLINIC</h3>
                <p className="text-[10px] text-slate-500">Digital Health Network • Reg #NCR-2026-99</p>
              </div>
              <div className="text-right text-xs">
                <p className="font-bold text-slate-900">Dr. {selectedRx.doctor?.user?.name}</p>
                <p className="text-slate-500">{selectedRx.doctor?.qualification || 'MBBS, MD'}</p>
              </div>
            </div>

            {/* Patient Meta */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p><strong>Patient:</strong> {selectedRx.patientName}</p>
              <p><strong>MRN:</strong> {selectedRx.patientMRN}</p>
              <p><strong>Date:</strong> {new Date(selectedRx.createdAt).toLocaleDateString()}</p>
              <p><strong>Diagnosis:</strong> <span className="text-teal-800 font-bold">{selectedRx.diagnosis}</span></p>
            </div>

            {/* Rx Medicine List */}
            <div className="space-y-2">
              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Rx (Prescribed Medications)
              </h5>
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs">
                {selectedRx.medicines?.map((m, i) => (
                  <div key={i} className="p-2.5 flex justify-between items-center bg-white">
                    <div>
                      <span className="font-bold text-slate-800">{i + 1}. {m.name}</span>
                      <span className="text-[10px] text-slate-400 block">{m.timing}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-teal-800">{m.dosage}</span>
                      <span className="text-[10px] text-slate-500 block">For {m.days} days</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedRx.notes && (
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900">
                <strong>Doctor's Advice:</strong> {selectedRx.notes}
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <span className="text-[10px] text-slate-400">Digitally generated • Valid without physical signature</span>
              <Button
                variant="primary"
                size="sm"
                icon={Printer}
                onClick={() => window.print()}
              >
                Print Prescription
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Upload File Modal */}
      {fileUploadModal && (
        <Modal
          isOpen={fileUploadModal}
          onClose={() => setFileUploadModal(false)}
          title="Upload Medical Document"
          subtitle="Add lab test results, ultrasound, scan or discharge summary"
        >
          <form onSubmit={handleUploadFile} className="space-y-4">
            <Input
              label="Document Title"
              placeholder="e.g. CBC Blood Report March 2026"
              value={fileTitle}
              onChange={(e) => setFileTitle(e.target.value)}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Category</label>
              <select
                value={fileCategory}
                onChange={(e) => setFileCategory(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 text-sm px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                <option value="Lab Report">Lab Report</option>
                <option value="Prescription">Prescription</option>
                <option value="Discharge Summary">Discharge Summary</option>
                <option value="Scan/X-Ray">Scan/X-Ray</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <Input
              label="Doctor / Hospital Name (Optional)"
              placeholder="e.g. Apollo Diagnostics"
              value={fileDoctor}
              onChange={(e) => setFileDoctor(e.target.value)}
            />

            <div className="p-4 border-2 border-dashed border-teal-300 rounded-2xl bg-teal-50/40 text-center">
              <input
                type="file"
                accept="image/*,.pdf"
                id="doc-upload"
                className="hidden"
                onChange={(e) => setFileToUpload(e.target.files[0])}
              />
              <p className="text-xs font-semibold text-slate-700">
                {fileToUpload ? fileToUpload.name : 'Select file (PDF, PNG, JPG)'}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => document.getElementById('doc-upload').click()}
              >
                Choose File
              </Button>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setFileUploadModal(false)}
                disabled={uploadingFile}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-2/3"
                loading={uploadingFile}
              >
                Upload File
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Record Vital Modal */}
      {vitalModalOpen && (
        <Modal
          isOpen={vitalModalOpen}
          onClose={() => setVitalModalOpen(false)}
          title={`Record ${vitalForm.type}`}
          subtitle="Keep your longitudinal vitals updated for your doctor"
        >
          <form onSubmit={handleAddVital} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Metric</label>
              <select
                value={vitalForm.type}
                onChange={(e) => setVitalForm({ ...vitalForm, type: e.target.value })}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 text-sm px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                <option value="Blood Pressure">Blood Pressure (e.g. 120/80 mmHg)</option>
                <option value="Blood Sugar">Blood Sugar (e.g. 95 mg/dL)</option>
                <option value="Weight">Weight (e.g. 72 kg)</option>
                <option value="Heart Rate">Heart Rate (e.g. 74 bpm)</option>
                <option value="SpO2">SpO2 Oxygen (e.g. 99%)</option>
              </select>
            </div>

            <Input
              label="Measurement Value"
              placeholder={vitalForm.type === 'Blood Pressure' ? '120/80' : '95'}
              value={vitalForm.value}
              onChange={(e) => setVitalForm({ ...vitalForm, value: e.target.value })}
              required
            />

            <Input
              label="Clinical Notes / Circumstances (Optional)"
              placeholder="e.g. Fasting morning reading, after 10 min rest..."
              value={vitalForm.notes}
              onChange={(e) => setVitalForm({ ...vitalForm, notes: e.target.value })}
            />

            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setVitalModalOpen(false)}
                disabled={savingVital}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-2/3"
                loading={savingVital}
              >
                Save Reading
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default RecordsPage;
