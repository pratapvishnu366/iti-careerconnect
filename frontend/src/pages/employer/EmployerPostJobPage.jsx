import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Briefcase,
  Wrench,
  IndianRupee,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Users,
  Clock,
  Sparkles,
} from 'lucide-react';

const TRADES_OPTIONS = [
  'Electrician',
  'Fitter',
  'Welder',
  'Machinist',
  'Turner',
  'Diesel Mechanic',
  'Electronics Mechanic',
  'Plumber',
  'COPA',
  'CNC Operator',
  'Mechanical Technician',
  'Production Technician',
  'Tool & Die Maker',
  'Automobile Technician',
];

const EmployerPostJobPage = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    tradeRequired: 'Electrician',
    jobType: 'Apprenticeship',
    description: '',
    requiredSkills: '',
    qualification: 'ITI in relevant trade',
    eligibilityCriteria: '',
    experienceRequired: 'Fresher / 0-1 Year',
    salaryMin: 12000,
    salaryMax: 15000,
    salaryPeriod: 'Per Month',
    city: profile?.city || 'Faridabad',
    state: profile?.state || 'Haryana',
    address: profile?.businessAddress || '',
    pincode: profile?.pincode || '',
    vacancies: 3,
    workingHours: '8 Hours / Shift',
    applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user?.isApproved) {
      setErrorMsg('Your employer account is currently pending admin approval before publishing vacancies.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const payload = {
        title: formData.title,
        tradeRequired: formData.tradeRequired,
        jobType: formData.jobType,
        description: formData.description,
        requiredSkills: formData.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        qualification: formData.qualification,
        eligibilityCriteria: formData.eligibilityCriteria,
        experienceRequired: formData.experienceRequired,
        salaryOrStipend: {
          min: Number(formData.salaryMin),
          max: Number(formData.salaryMax),
          period: formData.salaryPeriod,
          currency: 'INR',
        },
        location: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        vacancies: Number(formData.vacancies),
        workingHours: formData.workingHours,
        applicationDeadline: formData.applicationDeadline,
      };

      const res = await api.post('/jobs', payload);
      if (res.data.success) {
        setSuccessMsg('Job posting published successfully! Redirecting...');
        setTimeout(() => navigate('/employer/manage-jobs'), 1500);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to publish job opening.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Post a New Apprenticeship or Technical Job
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Reach thousands of qualified ITI technicians and diploma holders across India
        </p>
      </div>

      {!user?.isApproved && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-600" />
          <span>
            <strong>Notice:</strong> Your employer account is awaiting Administrator verification. You can fill out the form, but publishing requires an approved account.
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs font-semibold text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Vacancy Information */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Job / Apprenticeship Role
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Vacancy Title *
            </label>
            <input
              type="text"
              required
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Electrician Apprentice (NAPS Scheme) or CNC Machine Operator"
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none font-semibold text-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Required ITI Trade *
              </label>
              <select
                required
                name="tradeRequired"
                value={formData.tradeRequired}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
              >
                {TRADES_OPTIONS.map((t, idx) => (
                  <option key={idx} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Opportunity Type *
              </label>
              <select
                required
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
              >
                <option value="Apprenticeship">Apprenticeship (NAPS / NATS)</option>
                <option value="Full-Time">Full-Time Job</option>
                <option value="Part-Time">Part-Time / Trainee</option>
                <option value="Contract">Fixed-Term Contract</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Job Description & Shopfloor Responsibilities *
            </label>
            <textarea
              required
              rows="5"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the practical hands-on tasks, machinery involved, toolroom mentoring, and day-to-day duties..."
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Required Skills (Comma separated)
            </label>
            <input
              type="text"
              name="requiredSkills"
              value={formData.requiredSkills}
              onChange={handleChange}
              placeholder="e.g. Single & 3-Phase Wiring, Motor Testing, Multimeter, Blueprint Reading"
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
            />
          </div>
        </div>

        {/* Qualification & Eligibility */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Candidate Requirements
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Qualification Required *
              </label>
              <input
                type="text"
                required
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                placeholder="ITI in relevant trade (NCVT/SCVT)"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Experience Required
              </label>
              <select
                name="experienceRequired"
                value={formData.experienceRequired}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
              >
                <option value="Fresher">Fresher (Zero Experience)</option>
                <option value="Fresher / 0-1 Year">Fresher / 0-1 Year</option>
                <option value="1-2 Years">1-2 Years</option>
                <option value="2-5 Years">2-5 Years</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Specific Eligibility / Age / Passing Criteria
            </label>
            <input
              type="text"
              name="eligibilityCriteria"
              value={formData.eligibilityCriteria}
              onChange={handleChange}
              placeholder="e.g. Passing year 2023 or 2024. Age between 18 and 24 years. Valid NAPS registration."
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
            />
          </div>
        </div>

        {/* Stipend, Location, Deadlines */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Stipend, Location & Timeline
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Min. Stipend / Salary (₹) *
              </label>
              <input
                type="number"
                required
                name="salaryMin"
                value={formData.salaryMin}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Max. Stipend / Salary (₹) *
              </label>
              <input
                type="number"
                required
                name="salaryMax"
                value={formData.salaryMax}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Period
              </label>
              <select
                name="salaryPeriod"
                value={formData.salaryPeriod}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
              >
                <option value="Per Month">Per Month</option>
                <option value="Per Year">Per Year</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                City *
              </label>
              <input
                type="text"
                required
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                State *
              </label>
              <input
                type="text"
                required
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Vacancies *
              </label>
              <input
                type="number"
                min="1"
                required
                name="vacancies"
                value={formData.vacancies}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Working Hours / Shift
              </label>
              <input
                type="text"
                name="workingHours"
                value={formData.workingHours}
                onChange={handleChange}
                placeholder="8 Hours / General or Rotational Shifts"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Application Deadline *
              </label>
              <input
                type="date"
                required
                name="applicationDeadline"
                value={formData.applicationDeadline}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/employer/manage-jobs')}
            className="px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200 rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-emerald-600/25 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Publishing...
              </>
            ) : (
              'Publish Vacancy Now'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployerPostJobPage;
