import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  CheckSquare,
  Building2,
  CheckCircle2,
  XCircle,
  MapPin,
  Globe,
  Phone,
  Mail,
  ShieldCheck,
  Briefcase,
  AlertCircle,
} from 'lucide-react';

const AdminApprovalsPage = () => {
  const [employers, setEmployers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchPendingEmployers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/employers?approvalStatus=pending');
      if (res.data.success) {
        setEmployers(res.data.employers);
      }
    } catch (err) {
      console.error('Failed to load pending employers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingEmployers();
  }, []);

  const handleApproval = async (id, isApproved) => {
    try {
      const res = await api.patch(`/admin/employers/${id}/approval`, { isApproved });
      if (res.data.success) {
        setMsg(`Employer ${isApproved ? 'Approved' : 'Rejected'} successfully!`);
        setEmployers((prev) => prev.filter((e) => e._id !== id));
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (err) {
      alert('Error updating employer status.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Employer Registration Approvals
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review company credentials before employers are permitted to publish apprenticeships
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
          {employers.length} Pending Approvals
        </span>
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
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse h-40" />
          ))}
        </div>
      ) : employers.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">Approvals Queue is Clear!</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            All registered employers have been reviewed and approved. New registrations will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {employers.map((emp) => (
            <div
              key={emp._id}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-purple-300 transition"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 flex-shrink-0 overflow-hidden">
                    {emp.companyLogo ? (
                      <img src={emp.companyLogo} alt={emp.companyName} className="w-full h-full object-cover rounded-xl" />
                    ) : (
                      <Building2 className="w-7 h-7 text-slate-400" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{emp.companyName}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        Pending
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Contact: <span className="font-semibold text-slate-800">{emp.contactPerson}</span>
                    </p>
                    <p className="text-xs text-purple-700 font-semibold">{emp.industryType}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => handleApproval(emp._id, true)}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve Registration
                  </button>
                  <button
                    onClick={() => handleApproval(emp._id, false)}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-2xl text-xs text-slate-600">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Contact Info</span>
                  <p className="flex items-center gap-1.5 text-slate-800">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {emp.email}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-800">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {emp.phone}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Workshop Location</span>
                  <p className="flex items-start gap-1.5 text-slate-800">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span>{emp.businessAddress}, {emp.city}, {emp.state}</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Company Size & Web</span>
                  <p className="text-slate-800">{emp.companySize || '50-200 Employees'}</p>
                  {emp.website && (
                    <a href={emp.website} target="_blank" rel="noreferrer" className="text-purple-600 hover:underline block truncate">
                      {emp.website}
                    </a>
                  )}
                </div>
              </div>

              {emp.description && (
                <p className="text-xs text-slate-600 leading-relaxed italic bg-white p-3 rounded-xl border border-slate-100">
                  "{emp.description}"
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminApprovalsPage;
