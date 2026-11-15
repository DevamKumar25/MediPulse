import React, { useState, useEffect } from 'react';
import { Boxes, Plus, Trash2, Edit2, ArrowLeft, Pill, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import SearchBar from '../../components/common/SearchBar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const PartnerMedicinesCrud = () => {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    category: 'Allopathy',
    defaultDosage: '1-0-1',
    manufacturer: 'Standard Pharmaceuticals'
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchMedicines = async () => {
    try {
      const res = await api.get('/medicines', { params: { search: search.trim() || undefined } });
      if (res.data.success) {
        setMedicines(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [search]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      genericName: '',
      category: 'Allopathy',
      defaultDosage: '1-0-1',
      manufacturer: 'Standard Pharmaceuticals'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (m) => {
    setEditingId(m._id);
    setFormData({
      name: m.name,
      genericName: m.genericName || '',
      category: m.category || 'Allopathy',
      defaultDosage: m.defaultDosage || '1-0-1',
      manufacturer: m.manufacturer || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/medicines/${editingId}`, formData);
        toast.success('Medicine master updated');
      } else {
        await api.post('/medicines', formData);
        toast.success('Medicine added to master catalogue');
      }
      setModalOpen(false);
      fetchMedicines();
    } catch (err) {
      toast.error('Failed to save medicine');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this medicine from the master catalogue?')) return;
    try {
      await api.delete(`/medicines/${id}`);
      toast.success('Medicine deleted');
      setMedicines((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      toast.error('Failed to delete medicine');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/partner/more')}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Boxes className="w-6 h-6 text-teal-600" />
              Medicines Master List
            </h2>
            <p className="text-xs text-slate-500">Configure medicines used in rapid prescription autocomplete</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="w-full sm:w-64">
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch('')}
              placeholder="Search master list..."
              size="sm"
            />
          </div>
          <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd} className="shrink-0">
            Add
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading medicines...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {medicines.map((m) => (
            <Card key={m._id} className="p-3.5 flex items-center justify-between">
              <div className="space-y-0.5 min-w-0 pr-2">
                <h4 className="text-xs font-bold text-slate-900 truncate">{m.name}</h4>
                <p className="text-[11px] text-teal-700 truncate">Generic: {m.genericName || 'Standard formulation'}</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span>Default: <strong>{m.defaultDosage}</strong></span>
                  <span>•</span>
                  <span>{m.manufacturer}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleOpenEdit(m)}
                  className="p-1.5 text-slate-400 hover:text-teal-700 rounded-lg hover:bg-slate-100"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(m._id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingId ? 'Edit Medicine' : 'Add Medicine to Master'}
          subtitle="This item will instantly appear in doctor prescription autocomplete"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Medicine Brand / Commercial Name"
              placeholder="e.g. Paracetamol 650mg (Dolo)"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />

            <Input
              label="Generic Active Formulation"
              placeholder="e.g. Paracetamol IP"
              value={formData.genericName}
              onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="rounded-xl bg-slate-50 border border-slate-200 text-xs p-2.5 focus:bg-white focus:outline-none"
                >
                  <option value="Allopathy">Allopathy</option>
                  <option value="Antibiotic">Antibiotic</option>
                  <option value="Antipyretic">Antipyretic</option>
                  <option value="Antacid">Antacid</option>
                  <option value="Anti-Diabetic">Anti-Diabetic</option>
                  <option value="Antihypertensive">Antihypertensive</option>
                  <option value="Ayurvedic">Ayurvedic</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Default Dosage</label>
                <select
                  value={formData.defaultDosage}
                  onChange={(e) => setFormData({ ...formData, defaultDosage: e.target.value })}
                  className="rounded-xl bg-slate-50 border border-slate-200 text-xs p-2.5 focus:bg-white focus:outline-none"
                >
                  <option value="1-0-1">1-0-1 (Morning & Night)</option>
                  <option value="1-0-0">1-0-0 (Morning only)</option>
                  <option value="0-0-1">0-0-1 (Night only)</option>
                  <option value="1-1-1">1-1-1 (Thrice daily)</option>
                  <option value="Once Weekly">Once Weekly</option>
                </select>
              </div>
            </div>

            <Input
              label="Manufacturer / Pharma Lab"
              placeholder="e.g. Micro Labs Ltd"
              value={formData.manufacturer}
              onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
            />

            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                className="w-1/3"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-2/3"
                loading={submitting}
              >
                {editingId ? 'Save Changes' : 'Add to Catalogue'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default PartnerMedicinesCrud;
