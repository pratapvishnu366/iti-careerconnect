import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ApplyJobModal from '../../components/jobs/ApplyJobModal';
import JobCard from '../../components/jobs/JobCard';
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Clock,
  Calendar,
  Building2,
  Bookmark,
  Share2,
  CheckCircle2,
  AlertCircle,
  Users,
  Award,
  ShieldCheck,
  ChevronLeft,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [relatedJobs, setRelatedJobs] = useState([]);
  const [applyModalOpen, setApplyModalOpen] = useState(searchParams.get('apply') === 'true');

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/jobs/${id}`);
        if (res.data.success) {
          setJob(res.data.job);
          setIsSaved(res.data.isSaved);
          setHasApplied(res.data.hasApplied);
          setApplicationStatus(res.data.applicationStatus);
          setRelatedJobs(res.data.relatedJobs || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id]);

  const handleSaveToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/jobs/${id}` } });
      return;
    }

    if (user?.role !== 'STUDENT') {
      alert('Only student accounts can save jobs.');
      return;
    }

    try {
      const res = await api.post(`/applications/save-job/${id}`);
      if (res.data.success) {
        setIsSaved(res.data.isSaved);
      }
    } catch (err) {
      console.error('Error toggling save:', err);
    }
  };

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/jobs/${id}?apply=true` } });
      return;
    }

    if (user?.role !== 'STUDENT') {
      alert('Only registered students can apply for jobs.');
      return;
    }

    setApplyModalOpen(true);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse space-y-6">
        <div className="h-6 bg-slate-200 rounded w-1/4" />
        <div className="h-40 bg-white rounded-3xl border border-slate-200" />
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 h-96 bg-white rounded-3xl border border-slate-200" />
          <div className="h-96 bg-white rounded-3xl border border-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Job Opening Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'This vacancy may have expired or been removed.'}</p>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Browse Other Jobs
        </Link>
      </div>
    );
  }

  const isExpired = new Date(job.applicationDeadline) < new Date();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Listings
        </button>
      </div>

      {/* Hero Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center p-2 flex-shrink-0 shadow-inner overflow-hidden">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.companyName}
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <Building2 className="w-8 h-8 text-slate-400" />
            )}
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200">
                {job.tradeRequired}
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                {job.jobType}
              </span>
              {isExpired && (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                  Expired
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {job.title}
            </h1>

            <p className="text-sm font-semibold text-slate-600 flex items-center gap-2">
              {job.companyName}
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1 font-normal text-slate-500 text-xs">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {job.location?.city}, {job.location?.state}
              </span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={handleSaveToggle}
            className={`p-3 rounded-2xl border transition ${
              isSaved
                ? 'bg-amber-50 border-amber-200 text-amber-500'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
            title={isSaved ? 'Saved to Bookmarks' : 'Save Job'}
          >
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-amber-500' : ''}`} />
          </button>

          {hasApplied ? (
            <div className="px-5 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Applied • Status: {applicationStatus}
            </div>
          ) : isExpired ? (
            <button
              disabled
              className="px-6 py-3 rounded-2xl bg-slate-200 text-slate-500 text-sm font-bold cursor-not-allowed"
            >
              Application Closed
            </button>
          ) : (
            <button
              onClick={handleApplyClick}
              className="w-full md:w-auto px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-2xl transition shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2"
            >
              Apply Now
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Overview + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Job Description & Requirements */}
        <div className="lg:col-span-2 space-y-6">
          {/* Key Quick Info Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="space-y-1">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Monthly Stipend / Salary
              </span>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-1">
                <IndianRupee className="w-4 h-4 text-emerald-600" />
                ₹{job.salaryOrStipend?.min?.toLocaleString('en-IN')} - ₹{job.salaryOrStipend?.max?.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Experience
              </span>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-1">
                <Briefcase className="w-4 h-4 text-slate-400" />
                {job.experienceRequired || 'Fresher / 0-1 Yr'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Open Vacancies
              </span>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-1">
                <Users className="w-4 h-4 text-slate-400" />
                {job.vacancies} Seats Available
              </p>
            </div>
          </div>

          {/* Job Description */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Job / Apprenticeship Description
            </h3>
            <div className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {job.description}
            </div>

            {/* Required Skills */}
            {job.requiredSkills && job.requiredSkills.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Required Practical Skills & Tools
                </h4>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-xl text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Qualifications & Eligibility */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Qualification & Eligibility Criteria
            </h3>
            <div className="space-y-3 text-xs sm:text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Required Qualification: </span>
                  <span>{job.qualification}</span>
                </div>
              </div>

              {job.eligibilityCriteria && (
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Eligibility & Passing Criteria: </span>
                    <span>{job.eligibilityCriteria}</span>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Shift & Working Hours: </span>
                  <span>{job.workingHours || '8 Hours / Shift'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Company & Application Deadline */}
        <div className="space-y-6">
          {/* Deadline card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Application Timeline
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Posted On:</span>
                <span className="font-bold text-slate-800">
                  {new Date(job.createdAt).toLocaleDateString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Last Date to Apply:</span>
                <span className="font-bold text-brand-600">
                  {new Date(job.applicationDeadline).toLocaleDateString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500">Total Applicants:</span>
                <span className="font-bold text-slate-800">{job.totalApplications} Applicants</span>
              </div>
            </div>
          </div>

          {/* Employer Profile Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              About the Employer
            </h4>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5 overflow-hidden">
                {job.companyLogo ? (
                  <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <Building2 className="w-6 h-6 text-slate-400" />
                )}
              </div>
              <div>
                <h5 className="text-sm font-bold text-slate-900">{job.companyName}</h5>
                <p className="text-xs text-slate-500">{job.employerProfile?.industryType || 'Manufacturing'}</p>
              </div>
            </div>

            {job.employerProfile?.description && (
              <p className="text-xs text-slate-600 leading-relaxed">
                {job.employerProfile.description}
              </p>
            )}

            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                <span>
                  {job.location?.address ? `${job.location.address}, ` : ''}
                  {job.location?.city}, {job.location?.state}
                </span>
              </div>
              {job.employerProfile?.website && (
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <a
                    href={job.employerProfile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-600 hover:underline truncate"
                  >
                    {job.employerProfile.website}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Jobs Section */}
      {relatedJobs && relatedJobs.length > 0 && (
        <div className="pt-8 border-t border-slate-200 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            Similar Openings in {job.tradeRequired}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedJobs.map((relJob) => (
              <Link
                key={relJob._id}
                to={`/jobs/${relJob._id}`}
                className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-300 transition shadow-sm space-y-2.5 block group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-brand-50 text-brand-700 rounded border border-brand-200">
                    {relJob.tradeRequired}
                  </span>
                  <span className="text-[10px] text-slate-400">{relJob.jobType}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition line-clamp-1">
                  {relJob.title}
                </h4>
                <p className="text-[11px] text-slate-500 truncate">{relJob.companyName}</p>
                <div className="text-xs font-semibold text-emerald-700 pt-1 border-t border-slate-100 flex items-center justify-between">
                  <span>₹{relJob.salaryOrStipend?.min?.toLocaleString('en-IN')} / mo</span>
                  <span className="text-[11px] text-slate-400 font-normal">{relJob.location?.city}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Application Modal */}
      <ApplyJobModal
        job={job}
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        onSuccess={() => {
          setHasApplied(true);
          setApplicationStatus('Applied');
        }}
      />
    </div>
  );
};

export default JobDetailsPage;
