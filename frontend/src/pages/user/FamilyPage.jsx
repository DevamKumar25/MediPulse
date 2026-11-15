import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Edit2, ArrowLeft, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const FamilyPage = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    relation: 'Father',
    age: '',
    gender: 'Male',
    phone: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchFamily = async () => {
    try {
      const res = await api.get('/family');
      if (res.data.success) {
        setMembers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch family members:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFamily();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: '', relation: 'Father', age: '', gender: 'Male', phone: '' });
    setModalOpen(true);
  };

  const handleOpenEdit = (m) => {
    setEditingId(m._id);
    setFormData({
      name: m.name,
      relation: m.relation,
      age: m.age,
      gender: m.gender,
      phone: m.phone || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/family/${editingId}`, formData);
        toast.success('Family member updated');
      } else {
        await api.post('/family', formData);
        toast.success('Family member added');
      }
      setModalOpen(false);
      fetchFamily();
    } catch (err) {
      toast.error('Failed to save family member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this family member?')) return;
    try {
      await api.delete(`/family/${id}`);
      toast.success('Family member removed');
      setMembers((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Family Members
            </h2>
            <p className="text-xs text-slate-500">Book visits and tests on behalf of your family</p>
          </div>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
          Add Member
        </Button>
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading family members...</div>
      ) : members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Family Members Added"
          description="Add parents, children or spouse to manage appointments and lab tests under one account."
          actionLabel="Add First Member"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="space-y-3">
          {members.map((m) => (
            <Card key={m._id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-sm">
                  {m.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{m.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded-full text-[10px]">
                      {m.relation}
                    </span>
                    <span>•</span>
                    <span>{m.age} yrs</span>
                    <span>•</span>
                    <span>{m.gender}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEdit(m)}
                  className="p-2 text-slate-400 hover:text-teal-700 rounded-lg hover:bg-slate-50 transition-colors"
                  title="Edit member"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(m._id)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-50 transition-colors"
                  title="Delete member"
                >
                  <Trash2 className="w-4 h-4" />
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
          title={editingId ? 'Edit Family Member' : 'Add Family Member'}
          subtitle="Add basic details to book appointments in their name"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="e.g. Ramesh Verma"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Relation</label>
                <select
                  value={formData.relation}
                  onChange={(e) => setFormData({ ...formData, relation: e.target.value })}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 text-sm px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                >
                  {['Father', 'Mother', 'Spouse', 'Child', 'Son', 'Daughter', 'Sibling', 'Brother', 'Sister', 'Grandparent', 'Other'].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <Input
                label="Age (Years)"
                type="number"
                placeholder="62"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 text-sm px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <Input
                label="Phone (Optional)"
                placeholder="+91..."
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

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
                {editingId ? 'Save Changes' : 'Add Member'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default FamilyPage;
