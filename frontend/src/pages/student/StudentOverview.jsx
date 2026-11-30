import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Send,
  Clock,
  Award,
  CheckCircle2,
  Bookmark,
  FileText,
  AlertCircle,
  Briefcase,
  ChevronRight,
  TrendingUp,
  MapPin,
  IndianRupee,
} from 'lucide-react';

const StudentOverview = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentApplications, setRecentApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [statsRes, jobsRes] = await Promise.all([
          api.get('/students/dashboard-stats'),
          api.get(`/jobs?limit=3&trade=${encodeURIComponent(profile?.trade || 'all')}`),
        ]);

        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
          setRecentApplications(statsRes.data.recentApplications);
        }

        if (jobsRes.data.success) {
          setRecommendedJobs(jobsRes.data.jobs);
        }
      } catch (err) {
        console.error('Error loading student dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [profile?.trade]);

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

  const completeness = profile?.completionPercentage || stats?.completionPercentage || 25;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="max-w-2xl space-y-2 relative z-10">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 border border-white/20 text-brand-100">
            {profile?.trade || 'ITI Vocational Trade'} Candidate
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xs sm:text-sm text-brand-100 leading-relaxed">
            Track your apprentice applications, update your technical credentials, and discover active manufacturing vacancies.
          </p>
        </div>

        {/* Profile Completeness Alert / Bar */}
        <div className="mt-6 pt-5 border-t border-white/20 max-w-xl">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span>Profile Completeness</span>
            <span>{completeness}%</span>
          </div>
          <div className="w-full h-2.5 bg-brand-900/40 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent-500 rounded-full transition-all duration-500"
              style={{ width: `${completeness}%` }}
            />
          </div>
          {completeness < 100 && (
            <p className="text-[11px] text-brand-200 mt-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Complete your profile & upload certificates to boost employer visibility!{' '}
              <Link to="/student/profile" className="font-bold underline text-white ml-1">
                Complete Now →
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* 4 Core Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Applications */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Applied</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Send className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {stats?.totalApplications || 0}
          </p>
          <span className="text-[11px] text-slate-400 font-medium">Total job submissions</span>
        </div>

        {/* Under Review */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">In Review</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">
            {stats?.underReviewCount || 0}
          </p>
          <span className="text-[11px] text-slate-400 font-medium">Employer evaluating</span>
        </div>

        {/* Shortlisted */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Shortlisted</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-purple-600">
            {stats?.shortlistedCount || 0}
          </p>
          <span className="text-[11px] text-slate-400 font-medium">Interview / Test calls</span>
        </div>

        {/* Selected */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Selected</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
            {stats?.selectedCount || 0}
          </p>
          <span className="text-[11px] text-slate-400 font-medium">Apprenticeship offers</span>
        </div>
      </div>

      {/* Main Grid: Recent Applications + Recommended Jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Applications */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Applications</h3>
              <p className="text-xs text-slate-500">Live status updates from hiring workshops</p>
            </div>
            <Link
              to="/student/applications"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl space-y-3">
              <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs font-medium text-slate-600">You haven't submitted any applications yet.</p>
              <Link
                to="/jobs"
                className="inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition"
              >
                Explore Active Openings
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentApplications.map((app) => (
                <div key={app._id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <Link
                      to={`/jobs/${app.job?._id}`}
                      className="text-xs sm:text-sm font-bold text-slate-900 hover:text-brand-600 transition line-clamp-1"
                    >
                      {app.job?.title || 'Trade Vacancy'}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {app.job?.companyName} • {app.job?.location?.city}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Applied on{' '}
                      {new Date(app.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  <div>
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadge(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Recommended Trade Openings */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Recommended for You</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              {profile?.trade || 'Matches'}
            </span>
          </div>

          <div className="space-y-3">
            {recommendedJobs.map((job) => (
              <Link
                key={job._id}
                to={`/jobs/${job._id}`}
                className="p-3.5 rounded-2xl border border-slate-100 hover:border-brand-300 bg-slate-50/50 hover:bg-white transition block space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-brand-700 uppercase">{job.tradeRequired}</span>
                  <span className="text-[10px] text-slate-400">{job.jobType}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition line-clamp-1">
                  {job.title}
                </h4>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  <span>{job.location?.city}</span>
                  <span className="font-semibold text-emerald-700">₹{job.salaryOrStipend?.min?.toLocaleString('en-IN')}/mo</span>
                </div>
              </Link>
            ))}
          </div>

          <Link
            to="/jobs"
            className="w-full py-2.5 block text-center rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
          >
            Find More Openings
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentOverview;
