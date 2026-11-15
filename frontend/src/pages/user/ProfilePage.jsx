import React, { useState } from 'react';
import { User, Mail, Phone, Calendar, MapPin, Camera, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, doctor, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    dob: user?.dob || '1992-08-14',
    gender: user?.gender || 'Male',
    bloodGroup: user?.bloodGroup || 'O+',
    city: user?.city || 'New Delhi'
  });
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put('/users/profile', formData);
      if (res.data.success) {
        updateUser(res.data.data);
        toast.success('Profile updated successfully');
      }
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAvatarUploading(true);
    const form = new FormData();
    form.append('avatar', file);

    try {
      const res = await api.post('/users/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        updateUser(res.data.data.user);
        toast.success('Avatar updated successfully');
      }
    } catch (err) {
      toast.error('Failed to upload avatar');
    } finally {
      setAvatarUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Personal Profile
          </h2>
          <p className="text-xs text-slate-500">Manage your basic demographics & contact details</p>
        </div>
      </div>

      <Card className="p-6 space-y-6">
        {/* Avatar Section */}
        <div className="flex items-center gap-5 pb-6 border-b border-slate-100">
          <div className="relative">
            <img
              src={user?.avatar || (user?.role === 'partner' ? doctor?.photo : null) || 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=150&q=80'}
              alt={user?.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-teal-500 shadow-md shrink-0"
            />
            <label
              htmlFor="avatar-input"
              className="absolute bottom-0 right-0 p-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-full cursor-pointer shadow-sm transition-colors"
              title="Change photo"
            >
              <Camera className="w-3.5 h-3.5" />
            </label>
            <input
              type="file"
              id="avatar-input"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
              disabled={avatarUploading}
            />
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-base">{user?.name}</h4>
            <span className="text-xs text-slate-400 block">{user?.email}</span>
            <span className="text-xs text-teal-700 font-semibold block mt-1">
              Medical Record Number: {user?.mrn || '#MRN-101'}
            </span>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Legal Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            icon={User}
            required
          />

          <Input
            label="Phone Number"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            icon={Phone}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Date of Birth"
              type="date"
              value={formData.dob}
              onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
              required
            />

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
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Blood Group</label>
              <select
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 text-sm px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <Input
              label="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              icon={MapPin}
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full mt-4"
            loading={loading}
            icon={Save}
          >
            Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default ProfilePage;
