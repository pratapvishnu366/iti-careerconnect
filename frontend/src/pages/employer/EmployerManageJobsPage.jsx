import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Briefcase,
  Users,
  Eye,
  Calendar,
  CheckCircle2,
  Trash2,
  AlertCircle,
  PlusCircle,
  ExternalLink,
  Power,
} from 'lucide-react';

const EmployerManageJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/employers/my-jobs');
      if (res.data.success) {
        setJobs(res.data.jobs);
      }
    } catch (err) {
      console.error('Failed to load employer jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleToggleStatus = async (job) => {
    try {
      const newStatus = job.status === 'active' ? 'closed' : 'active';
      const res = await api.put(`/jobs/${job._id}`, { status: newStatus });
      if (res.data.success) {
        setActionMsg(`Job "${job.title}" marked as ${newStatus}`);
        setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, status: newStatus } : j)));
        setTimeout(() => setActionMsg(''), 3000);
      }
    } catch (err) {
      alert('Failed to update job status.');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to permanently delete this job posting?')) {
      return;
    }

    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        setActionMsg('Job posting deleted successfully.');
        setJobs((prev) => prev.filter((j) => j._id !== jobId));
        setTimeout(() => setActionMsg(''), 3000);
      }
    } catch (err) {
      alert('Failed to delete job posting.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Manage Vacancies & Apprenticeships
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Total {jobs.length} postings created by your organization
          </p>
        </div>

        <Link
          to="/employer/post-job"
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-emerald-600/25"
        >
          <PlusCircle className="w-4 h-4" /> Post New Vacancy
        </Link>
      </div>

      {actionMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse h-32" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No job openings posted yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Create an apprenticeship opening or technical job listing to start receiving student applications.
          </p>
          <Link
            to="/employer/post-job"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition"
          >
            <PlusCircle className="w-4 h-4" /> Post Your First Vacancy
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {jobs.map((job) => (
            <div key={job._id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:bg-slate-50/50 transition">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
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
                  className="text-base font-bold text-slate-900 hover:text-brand-600 transition block"
                >
                  {job.title}
                </Link>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span>{job.location?.city}, {job.location?.state}</span>
                  <span>•</span>
                  <span>₹{job.salaryOrStipend?.min?.toLocaleString('en-IN')} - ₹{job.salaryOrStipend?.max?.toLocaleString('en-IN')}/mo</span>
                  <span>•</span>
                  <span>{job.vacancies} Vacancies</span>
                </div>

                <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Deadline:{' '}
                    {new Date(job.applicationDeadline).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> {job.totalViews} Views
                  </span>
                </div>
              </div>

              {/* Stats & Actions */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0">
                {/* Applicants counter button */}
                <Link
                  to={`/employer/applications?jobId=${job._id}`}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-xl text-xs font-bold border border-purple-200 transition"
                >
                  <Users className="w-4 h-4" />
                  <span>{job.totalApplications} Applicants</span>
                </Link>

                {/* Status Toggle Button */}
                <button
                  onClick={() => handleToggleStatus(job)}
                  className={`p-2 rounded-xl border text-xs font-semibold transition ${
                    job.status === 'active'
                      ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  }`}
                  title={job.status === 'active' ? 'Close Applications' : 'Activate Posting'}
                >
                  <Power className="w-4 h-4" />
                </button>

                {/* Delete button */}
                <button
                  onClick={() => handleDeleteJob(job._id)}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-50 border border-transparent hover:border-red-200 transition"
                  title="Delete Job"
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

export default EmployerManageJobsPage;
