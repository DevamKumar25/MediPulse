import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, ChevronRight, Calendar, User, Phone, MapPin } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import EmptyState from '../../components/common/EmptyState';
import api from '../../api/axios';

const PartnerPatients = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/patients', { params: { search: search.trim() || undefined } });
      if (res.data.success) {
        setPatients(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-600" />
            Patient Directory & MRN Records
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registered patients, clinical consult history & medical files
          </p>
        </div>

        <div className="w-full sm:w-72">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search by name, MRN, phone..."
          />
        </div>
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading patients...</div>
      ) : patients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Patients Found"
          description="Patients will appear here once they book appointments or register with your clinic."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map((p) => (
            <Card
              key={p.userId}
              hover
              onClick={() => navigate(`/partner/patients/${p.userId}`)}
              className="p-4 flex flex-col justify-between group"
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={p.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                  alt={p.patientName}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-100 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                      {p.mrn}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {p.totalVisits || 1} visits
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 truncate mt-1 group-hover:text-teal-700 transition-colors">
                    {p.patientName}
                  </h4>

                  <p className="text-xs text-slate-500 truncate">{p.phone || '+91 93112 91653'}</p>
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Last visit: <strong className="text-slate-700">{p.lastVisit?.split(' ')[0] || 'Recent'}</strong></span>
                <span className="text-teal-600 font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                  History <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PartnerPatients;
