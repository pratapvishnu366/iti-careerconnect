import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Building2,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Power,
} from 'lucide-react';

const AdminEmployersPage = () => {
  const [employers, setEmployers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchEmployers = async () => {
    try {
      setLoading(true);
      const url = search.trim() ? `/admin/employers?search=${encodeURIComponent(search.trim())}` : '/admin/employers';
      const res = await api.get(url);
      if (res.data.success) {
        setEmployers(res.data.employers);
      }
    } catch (err) {
      console.error('Failed to load employers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployers();
  }, [search]);

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
      const res = await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      if (res.data.success) {
        setMsg(`Employer account marked as ${newStatus}!`);
        setEmployers((prev) =>
          prev.map((e) => (e.user?._id === userId ? { ...e, user: { ...e.user, status: newStatus } } : e))
        );
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (err) {
      alert('Error updating employer status.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Manage Industrial Employers
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Total {employers.length} verified workshops & manufacturing units
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search company or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none"
          />
        </div>
      </div>

      {msg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse h-32" />
          ))}
        </div>
      ) : employers.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No employers found matching search.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {employers.map((emp) => (
            <div key={emp._id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{emp.companyName}</h3>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      emp.isApproved
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {emp.isApproved ? 'Approved' : 'Pending Approval'}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      emp.user?.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {emp.user?.status || 'Active'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="font-semibold text-purple-700">{emp.industryType}</span>
                  <span>•</span>
                  <span>Contact: {emp.contactPerson}</span>
                  <span>•</span>
                  <span>{emp.city}, {emp.state}</span>
                </div>

                <p className="text-[11px] text-slate-400">
                  Email: {emp.email} • Phone: {emp.phone}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {emp.user && (
                  <button
                    onClick={() => handleToggleStatus(emp.user._id, emp.user.status)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      emp.user.status === 'active'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {emp.user.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminEmployersPage;
