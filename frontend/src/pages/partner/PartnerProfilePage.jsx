import React, { useState, useEffect } from 'react';
import { User, Stethoscope, Award, Camera, Save, ArrowLeft, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const PartnerProfilePage = () => {
  const navigate = useNavigate();
  const { user, doctor, updateDoctor, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    speciality: doctor?.speciality || 'General Physician',
    qualification: doctor?.qualification || 'MBBS, MD',
    experienceYears: doctor?.experienceYears || 8,
    bio: doctor?.bio || '',
    photo: doctor?.photo || ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (doctor) {
      setFormData({
        speciality: doctor.speciality || 'General Physician',
        qualification: doctor.qualification || 'MBBS, MD',
        experienceYears: doctor.experienceYears || 8,
        bio: doctor.bio || '',
        photo: doctor.photo || ''
      });
    }
  }, [doctor]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put('/doctors/me/profile', formData);
      if (res.data.success) {
        const docData = res.data.data.doctor || res.data.data;
        updateDoctor(docData);
        if (res.data.data.user) {
          updateUser(res.data.data.user);
        }
        toast.success('Doctor profile updated successfully');
      }
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-10">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/partner/more')}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Doctor Profile
          </h2>
          <p className="text-xs text-slate-500">Edit clinical qualifications, bio & patient-facing credentials</p>
        </div>
      </div>

      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <img
            src={formData.photo || doctor?.photo || user?.avatar || 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=150&q=80'}
            alt="Doctor"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-teal-500 shadow-md shrink-0"
          />
          <div>
            <h3 className="font-bold text-slate-900 text-base">Dr. {user?.name}</h3>
            <p className="text-xs text-teal-700 font-semibold">{formData.speciality}</p>
            <div className="flex items-center gap-1 text-amber-500 text-xs font-bold mt-1">
              <Star className="w-3.5 h-3.5 fill-amber-500" />
              <span>{doctor?.rating || 4.9} ({doctor?.reviewCount || 142} verified reviews)</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">Medical Speciality</label>
            <select
              value={formData.speciality}
              onChange={(e) => setFormData({ ...formData, speciality: e.target.value })}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 text-sm px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            >
              <option value="General Physician">General Physician</option>
              <option value="Cardiologist">Cardiologist</option>
              <option value="Gynecologist">Gynecologist</option>
              <option value="Dentist">Dentist</option>
              <option value="Pediatrician">Pediatrician</option>
              <option value="Orthopedic">Orthopedic</option>
              <option value="Dermatologist">Dermatologist</option>
              <option value="ENT Specialist">ENT Specialist</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Degrees & Qualifications"
              value={formData.qualification}
              onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
              icon={Award}
              required
            />
            <Input
              label="Experience (Years)"
              type="number"
              value={formData.experienceYears}
              onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
              required
            />
          </div>

          <Input
            label="Photo URL"
            value={formData.photo}
            onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
            placeholder="https://..."
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">Professional Bio</label>
            <textarea
              rows={4}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 text-xs p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 leading-relaxed"
              placeholder="Describe your medical approach, specialty focus areas..."
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full mt-2"
            loading={loading}
            icon={Save}
          >
            Save Profile Changes
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default PartnerProfilePage;
