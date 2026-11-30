import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Clock,
  Bookmark,
  Calendar,
  Building2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const JobCard = ({ job, onSaveToggle, isSaved: initialIsSaved }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(initialIsSaved || false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/jobs/${job._id}` } });
      return;
    }

    if (user?.role !== 'STUDENT') {
      alert('Only student accounts can save jobs.');
      return;
    }

    try {
      setSaving(true);
      const res = await api.post(`/applications/save-job/${job._id}`);
      if (res.data.success) {
        setSaved(res.data.isSaved);
        if (onSaveToggle) onSaveToggle(job._id, res.data.isSaved);
      }
    } catch (err) {
      console.error('Failed to toggle save job:', err);
    } finally {
      setSaving(false);
    }
  };

  const isClosingSoon = () => {
    if (!job.applicationDeadline) return false;
    const diff = new Date(job.applicationDeadline) - new Date();
    const days = diff / (1000 * 60 * 60 * 24);
    return days > 0 && days <= 5;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group hover:border-brand-300">
      <div>
        {/* Header: Company Logo, Trade Badge & Save Button */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1.5 flex-shrink-0 overflow-hidden shadow-inner">
              {job.companyLogo ? (
                <img
                  src={job.companyLogo}
                  alt={job.companyName}
                  className="w-full h-full object-cover rounded-lg"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<span class="text-xs font-bold text-brand-600">CC</span>';
                  }}
                />
              ) : (
                <Building2 className="w-6 h-6 text-slate-400" />
              )}
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                {job.tradeRequired}
              </span>
              <p className="text-xs font-semibold text-slate-500 mt-1 truncate max-w-[170px] sm:max-w-[220px]">
                {job.companyName}
              </p>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className={`p-2 rounded-xl transition ${
              saved
                ? 'bg-amber-50 text-amber-500 hover:bg-amber-100'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title={saved ? 'Remove from Saved' : 'Save this Job'}
          >
            <Bookmark className={`w-4 h-4 ${saved ? 'fill-amber-500' : ''}`} />
          </button>
        </div>

        {/* Job Title */}
        <Link to={`/jobs/${job._id}`} className="block group-hover:text-brand-600 transition">
          <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
            {job.title}
          </h3>
        </Link>

        {/* Key Job Attributes */}
        <div className="mt-3.5 space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">
              {job.location?.city}, {job.location?.state}
            </span>
          </div>

          <div className="flex items-center gap-2 font-medium text-slate-800">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <span>
              ₹{job.salaryOrStipend?.min?.toLocaleString('en-IN')} - ₹{job.salaryOrStipend?.max?.toLocaleString('en-IN')}
              <span className="text-[11px] text-slate-500 font-normal"> / {job.salaryOrStipend?.period || 'Month'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Briefcase className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>
              {job.jobType} • {job.experienceRequired || 'Fresher'}
            </span>
          </div>
        </div>

        {/* Tags / Required Skills Chips */}
        {job.requiredSkills && job.requiredSkills.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {job.requiredSkills.slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-600 font-medium truncate max-w-[130px]"
              >
                {skill}
              </span>
            ))}
            {job.requiredSkills.length > 3 && (
              <span className="px-1.5 py-0.5 rounded text-[10px] text-slate-400 font-medium">
                +{job.requiredSkills.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Info & Actions */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          {isClosingSoon() ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              <Clock className="w-3 h-3" /> Closing Soon
            </span>
          ) : (
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Calendar className="w-3 h-3" />
              <span>
                Due{' '}
                {new Date(job.applicationDeadline).toLocaleDateString('en-IN', {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/jobs/${job._id}`}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Details
          </Link>
          <Link
            to={`/jobs/${job._id}?apply=true`}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition shadow-sm"
          >
            Apply Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
