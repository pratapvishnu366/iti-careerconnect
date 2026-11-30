import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import {
  Users,
  Search,
  Filter,
  FileText,
  CheckCircle2,
  Clock,
  Award,
  XCircle,
  ExternalLink,
  Phone,
  Mail,
  Loader2,
  ChevronDown,
} from 'lucide-react';

const STATUS_OPTIONS = ['all', 'Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'];

const EmployerApplicationsPage = () => {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || '';

  const [applications, setApplications] = useState([]);
  const [jobsList, setJobsList] = useState([]);
  const [selectedJob, setSelectedJob] = useState(initialJobId);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  // Status updating dialog state
  const [updatingId, setUpdatingId] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedJob) params.append('jobId', selectedJob);
      if (selectedStatus && selectedStatus !== 'all') params.append('status', selectedStatus);
      if (searchKeyword.trim()) params.append('search', searchKeyword.trim());

      const [appsRes, jobsRes] = await Promise.all([
        api.get(`/employers/applications?${params.toString()}`),
        api.get('/employers/my-jobs'),
      ]);

      if (appsRes.data.success) {
        setApplications(appsRes.data.applications);
      }
      if (jobsRes.data.success) {
        setJobsList(jobsRes.data.jobs);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [selectedJob, selectedStatus, searchKeyword]);

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      setUpdatingId(appId);
      const res = await api.patch(`/employers/applications/${appId}/status`, {
        status: newStatus,
        notes: statusNote,
      });

      if (res.data.success) {
        setActionSuccess(`Status updated to "${newStatus}"!`);
        setStatusNote('');
        setApplications((prev) =>
          prev.map((a) => (a._id === appId ? { ...a, status: newStatus, employerNotes: statusNote } : a))
        );
        setTimeout(() => setActionSuccess(''), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update application status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Selected':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Shortlisted':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Under Review':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Rejected':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Candidate Applications Review
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review student resumes, shortlist for interviews, and notify candidates
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold flex items-center gap-1.5">
          <Users className="w-4 h-4" />
          {applications.length} Candidates
        </span>
      </div>

      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search candidate name, email, or trade..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="w-full text-xs pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        {/* Filter by Job */}
        <div>
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
          >
            <option value="">All Job Postings</option>
            {jobsList.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title} ({j.tradeRequired})
              </option>
            ))}
          </select>
        </div>

        {/* Filter by Status */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer capitalize"
          >
            {STATUS_OPTIONS.map((st, idx) => (
              <option key={idx} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse h-40" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <Users className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No applicants found matching this filter</h3>
          <p className="text-xs text-slate-500">Applications from students will appear here in real time.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4 hover:border-emerald-300 transition"
            >
              {/* Header: Candidate summary & Status */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{app.studentName}</h3>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                      {app.trade}
                    </span>
                    <span className="text-xs text-slate-400">
                      Passing: {app.studentProfile?.passingYear || '2024'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Applied for: <span className="font-semibold text-slate-800">{app.job?.title}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusBadge(
                      app.status
                    )}`}
                  >
                    {app.status}
                  </span>
                </div>
              </div>

              {/* Candidate Info Grid: Contact, Education, Skills */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Contact Info</span>
                  <p className="flex items-center gap-1.5 font-medium text-slate-800">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {app.phone}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-600 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {app.email}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Education / ITI</span>
                  <p className="font-semibold text-slate-800">
                    {app.studentProfile?.itiInstituteName || 'Government ITI'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {app.qualification} • {app.studentProfile?.ncvtScvt || 'NCVT'}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Resume & Documents</span>
                  <a
                    href={app.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-brand-700 hover:bg-brand-50 border border-brand-200 rounded-lg text-xs font-bold transition shadow-sm"
                  >
                    <FileText className="w-3.5 h-3.5" /> View Uploaded Resume
                  </a>
                </div>
              </div>

              {/* Cover Note if provided */}
              {app.coverLetter && (
                <div className="text-xs bg-white p-3 rounded-xl border border-slate-200 text-slate-600 leading-relaxed">
                  <span className="font-bold text-slate-800">Candidate Note: </span>
                  "{app.coverLetter}"
                </div>
              )}

              {/* Status Action Buttons for Employer */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">Change Status:</span>
                  <button
                    onClick={() => handleUpdateStatus(app._id, 'Under Review')}
                    disabled={updatingId === app._id || app.status === 'Under Review'}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 disabled:opacity-40 transition"
                  >
                    Under Review
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(app._id, 'Shortlisted')}
                    disabled={updatingId === app._id || app.status === 'Shortlisted'}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 disabled:opacity-40 transition"
                  >
                    Shortlist
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(app._id, 'Selected')}
                    disabled={updatingId === app._id || app.status === 'Selected'}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-40 transition"
                  >
                    Mark Selected
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(app._id, 'Rejected')}
                    disabled={updatingId === app._id || app.status === 'Rejected'}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 disabled:opacity-40 transition"
                  >
                    Reject
                  </button>
                </div>

                <div className="text-[11px] text-slate-400">
                  Applied on {new Date(app.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployerApplicationsPage;
