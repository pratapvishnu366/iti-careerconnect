import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Send,
  Building2,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Briefcase,
  ChevronRight,
  ExternalLink,
  Filter,
} from 'lucide-react';

const STATUS_TABS = ['all', 'Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'];

const StudentApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const url = activeTab === 'all' ? '/applications/my' : `/applications/my?status=${activeTab}`;
        const res = await api.get(url);
        if (res.data.success) {
          setApplications(res.data.applications);
        }
      } catch (err) {
        console.error('Error fetching student applications:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [activeTab]);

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
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            My Job Applications
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track real-time status updates and feedback from hiring workshops
          </p>
        </div>

        <Link
          to="/jobs"
          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-brand-500/20"
        >
          Find More Jobs
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab, idx) => (
          <button
            key={idx}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition capitalize ${
              activeTab === tab
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse space-y-3">
              <div className="h-5 bg-slate-200 rounded w-1/3" />
              <div className="h-4 bg-slate-200 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No applications in this category</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You can search active trade apprenticeships and submit applications with your verified resume.
          </p>
          <Link
            to="/jobs"
            className="inline-block px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition"
          >
            Browse Openings
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-5 hover:border-brand-300 transition"
            >
              {/* Top row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                      {app.job?.tradeRequired || app.trade}
                    </span>
                    <span className="text-xs text-slate-400">• {app.job?.jobType}</span>
                  </div>

                  <Link
                    to={`/jobs/${app.job?._id}`}
                    className="text-base font-bold text-slate-900 hover:text-brand-600 transition block"
                  >
                    {app.job?.title || 'Trade Position'}
                  </Link>

                  <p className="text-xs text-slate-600 font-semibold flex items-center gap-2">
                    {app.job?.companyName}
                    <span className="text-slate-300">|</span>
                    <span className="text-slate-400 font-normal">{app.job?.location?.city}</span>
                  </p>
                </div>

                <div className="text-right flex flex-col items-start sm:items-end gap-1.5">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold border ${getStatusBadge(
                      app.status
                    )}`}
                  >
                    {app.status}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Applied on{' '}
                    {new Date(app.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              {/* Status Timeline Progress Bar */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-2">
                  <span className={app.status !== 'Rejected' ? 'text-brand-600 font-bold' : ''}>
                    1. Submitted
                  </span>
                  <span
                    className={
                      ['Under Review', 'Shortlisted', 'Selected'].includes(app.status)
                        ? 'text-brand-600 font-bold'
                        : ''
                    }
                  >
                    2. Under Review
                  </span>
                  <span
                    className={
                      ['Shortlisted', 'Selected'].includes(app.status) ? 'text-purple-600 font-bold' : ''
                    }
                  >
                    3. Shortlisted
                  </span>
                  <span
                    className={
                      app.status === 'Selected'
                        ? 'text-emerald-600 font-bold'
                        : app.status === 'Rejected'
                        ? 'text-rose-600 font-bold'
                        : ''
                    }
                  >
                    {app.status === 'Rejected' ? 'Application Closed' : '4. Selected'}
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                  <div className="h-full bg-brand-500 w-1/4" />
                  <div
                    className={`h-full ${
                      ['Under Review', 'Shortlisted', 'Selected'].includes(app.status)
                        ? 'bg-brand-500'
                        : 'bg-slate-200'
                    } w-1/4`}
                  />
                  <div
                    className={`h-full ${
                      ['Shortlisted', 'Selected'].includes(app.status)
                        ? 'bg-purple-500'
                        : 'bg-slate-200'
                    } w-1/4`}
                  />
                  <div
                    className={`h-full ${
                      app.status === 'Selected'
                        ? 'bg-emerald-500'
                        : app.status === 'Rejected'
                        ? 'bg-rose-400'
                        : 'bg-slate-200'
                    } w-1/4`}
                  />
                </div>
              </div>

              {/* Employer Feedback Note if present */}
              {app.employerNotes && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900">
                  <span className="font-bold">Employer Note: </span>
                  {app.employerNotes}
                </div>
              )}

              {/* Actions Footer */}
              <div className="flex items-center justify-between text-xs pt-1">
                <a
                  href={app.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-600 hover:underline flex items-center gap-1 font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> View Submitted Resume
                </a>

                <Link
                  to={`/jobs/${app.job?._id}`}
                  className="font-bold text-slate-700 hover:text-brand-600 flex items-center gap-1"
                >
                  Job Details <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentApplicationsPage;
