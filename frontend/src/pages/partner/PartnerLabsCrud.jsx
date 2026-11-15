import React, { useState, useEffect } from 'react';
import { TestTubes, Plus, Trash2, Edit2, ArrowLeft, FlaskConical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const PartnerLabsCrud = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    mrp: '',
    category: 'Pathology',
    description: '',
    parametersCount: 15,
    sampleType: 'Blood Sample',
    reportTime: 'Same Day Report'
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchTests = async () => {
    try {
      const res = await api.get('/labs/tests');
      if (res.data.success) {
        setTests(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load tests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      price: '',
      mrp: '',
      category: 'Pathology',
      description: '',
      parametersCount: 15,
      sampleType: 'Blood Sample',
      reportTime: 'Same Day Report'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (t) => {
    setEditingId(t._id);
    setFormData({
      name: t.name,
      price: t.price,
      mrp: t.mrp || t.price * 1.3,
      category: t.category,
      description: t.description || '',
      parametersCount: t.parametersCount || 15,
      sampleType: t.sampleType || 'Blood Sample',
      reportTime: t.reportTime || 'Same Day Report'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/labs/tests/${editingId}`, formData);
        toast.success('Lab test updated');
      } else {
        await api.post('/labs/tests', formData);
        toast.success('Lab test added to catalogue');
      }
      setModalOpen(false);
      fetchTests();
    } catch (err) {
      toast.error('Failed to save lab test');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lab test?')) return;
    try {
      await api.delete(`/labs/tests/${id}`);
      toast.success('Lab test deleted');
      setTests((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      toast.error('Failed to delete lab test');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/partner/more')}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <TestTubes className="w-6 h-6 text-teal-600" />
              Manage Lab Tests
            </h2>
            <p className="text-xs text-slate-500">Add, edit and manage diagnostic test catalogue & pricing</p>
          </div>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
          Add Lab Test
        </Button>
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading tests...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tests.map((test) => (
            <Card key={test._id} className="p-4 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full border border-teal-200">
                    {test.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(test)}
                      className="p-1.5 text-slate-400 hover:text-teal-700 rounded-lg hover:bg-slate-100"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(test._id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="text-xs font-bold text-slate-900">{test.name}</h4>
                <p className="text-[11px] text-slate-500 line-clamp-2">{test.description}</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span>{test.parametersCount || 10} params</span>
                  <span>•</span>
                  <span>{test.reportTime || 'Same Day'}</span>
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 flex justify-between items-center text-xs font-bold">
                <span className="text-teal-800 text-sm">₹{test.price}</span>
                <span className="text-slate-400 text-[11px]">MRP: ₹{test.mrp || Math.round(test.price * 1.3)}</span>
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
          title={editingId ? 'Edit Diagnostic Test' : 'Add New Diagnostic Test'}
          subtitle="Configure parameters and testing rates"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Test Name"
              placeholder="e.g. Complete Hemogram (CBC)"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Offer Price (₹)"
                type="number"
                placeholder="350"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
              <Input
                label="MRP (₹)"
                type="number"
                placeholder="600"
                value={formData.mrp}
                onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="rounded-xl bg-slate-50 border border-slate-200 text-xs p-2.5 focus:bg-white focus:outline-none"
                >
                  {['Pathology', 'Radiology', 'Profiles', 'Packages', 'Full Body', 'Diabetes', 'Cardiac', 'Thyroid'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <Input
                label="Parameters Count"
                type="number"
                value={formData.parametersCount}
                onChange={(e) => setFormData({ ...formData, parametersCount: e.target.value })}
              />
            </div>

            <Input
              label="Description / Purpose"
              placeholder="Clinical significance..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                {editingId ? 'Save Changes' : 'Create Test'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default PartnerLabsCrud;
