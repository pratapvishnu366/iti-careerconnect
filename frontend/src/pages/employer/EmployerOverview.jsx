import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Briefcase,
  Users,
  Award,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  Send,
  Building2,
  Clock,
} from 'lucide-react';

const EmployerOverview = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/employers/dashboard-stats');
        if (res.data.success) {
          setStats(res.data.stats);
          setRecentApplications(res.data.recentApplications);
        }
      } catch (err) {
        console.error('Failed to load employer dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Welcome Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-300 border border-white/20">
              Employer Recruitment Dashboard
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {profile?.companyName || user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Manage your ITI apprenticeships, review verified candidate credentials, and shortlist candidates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/employer/post-job"
            className="flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-emerald-600/30"
          >
            <PlusCircle className="w-4 h-4" /> Post a Vacancy
          </Link>
          <Link
            to="/employer/profile"
            className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition"
          >
            Company Profile
          </Link>
        </div>
      </div>

      {/* Approval Status Alert Banner */}
      {!user?.isApproved && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Account Verification Pending Administrator Approval</p>
            <p className="leading-relaxed">
              Your company profile has been submitted and is currently in the verification queue. You can complete your company profile details. As soon as an administrator verifies your industrial credentials, your job postings will go live.
            </p>
          </div>
        </div>
      )}

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Posted</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {stats?.totalJobsPosted || 0}
          </p>
          <span className="text-[11px] text-slate-400">Total job listings created</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Jobs</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
            {stats?.activeJobs || 0}
          </p>
          <span className="text-[11px] text-slate-400">Currently accepting applications</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Applicants</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-purple-600">
            {stats?.totalApplications || 0}
          </p>
          <span className="text-[11px] text-slate-400">Student submissions received</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Shortlisted</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">
            {stats?.shortlistedCandidates || 0}
          </p>
          <span className="text-[11px] text-slate-400">Candidates marked for interview</span>
        </div>
      </div>

      {/* Recent Applications Table */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Candidate Applications</h3>
            <p className="text-xs text-slate-500">Latest trade candidates who applied to your vacancies</p>
          </div>
          <Link
            to="/employer/applications"
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            View All Applications <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-medium text-slate-600">No applications received yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentApplications.map((app) => (
              <div key={app._id} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{app.studentName}</span>
                    <span className="text-[11px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
                      {app.trade}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Applied for: <span className="font-medium text-slate-700">{app.job?.title}</span>
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Contact: {app.email} • {app.phone}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                      app.status === 'Selected'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : app.status === 'Shortlisted'
                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                        : app.status === 'Under Review'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {app.status}
                  </span>

                  <Link
                    to="/employer/applications"
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition"
                  >
                    Review Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerOverview;
