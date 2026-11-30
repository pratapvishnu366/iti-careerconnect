import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Briefcase,
  Search,
  CheckCircle2,
  Trash2,
  Power,
  Eye,
  Users,
  Calendar,
  AlertTriangle,
} from 'lucide-react';

const AdminJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const url = search.trim() ? `/admin/jobs?search=${encodeURIComponent(search.trim())}` : '/admin/jobs';
      const res = await api.get(url);
      if (res.data.success) {
        setJobs(res.data.jobs);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [search]);

  const handleToggleJobStatus = async (jobId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'closed' : 'active';
      const res = await api.patch(`/admin/jobs/${jobId}/status`, { status: newStatus });
      if (res.data.success) {
        setMsg(`Job status updated to ${newStatus}`);
        setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, status: newStatus } : j)));
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (err) {
      alert('Failed to update job status.');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job listing? (Moderation Action)')) {
      return;
    }

    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        setMsg('Job removed from platform.');
        setJobs((prev) => prev.filter((j) => j._id !== jobId));
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (err) {
      alert('Failed to delete job.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Job & Apprenticeship Moderation
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Total {jobs.length} postings across all employers and trades
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search title, company, trade..."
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
      ) : jobs.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No job postings found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {jobs.map((job) => (
            <div key={job._id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition">
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                    {job.tradeRequired}
                  </span>
                  <span className="text-xs text-slate-400">• {job.jobType}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      job.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>

                <Link
                  to={`/jobs/${job._id}`}
                  className="text-base font-bold text-slate-900 hover:text-purple-600 transition block"
                >
                  {job.title}
                </Link>

                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">{job.companyName}</span> • {job.location?.city}, {job.location?.state}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                  <span>₹{job.salaryOrStipend?.min?.toLocaleString('en-IN')} - ₹{job.salaryOrStipend?.max?.toLocaleString('en-IN')}/mo</span>
                  <span>•</span>
                  <span>{job.vacancies} Vacancies</span>
                  <span>•</span>
                  <span>{job.totalApplications} Applicants</span>
                  <span>•</span>
                  <span>{job.totalViews} Views</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleJobStatus(job._id, job.status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    job.status === 'active'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <Power className="w-3.5 h-3.5 inline mr-1" />
                  {job.status === 'active' ? 'Close' : 'Activate'}
                </button>

                <button
                  onClick={() => handleDeleteJob(job._id)}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl border border-transparent hover:border-rose-200 transition"
                  title="Remove Listing"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminJobsPage;
