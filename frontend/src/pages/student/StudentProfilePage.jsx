import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Building2,
  Wrench,
  Award,
  CheckCircle2,
  Camera,
  Loader2,
  Plus,
  Trash2,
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
  'Tool & Die Maker',
  'Automobile Technician',
];

const StudentProfilePage = () => {
  const { user, profile, updateProfileState, refreshUser } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Prefer not to say',
    address: '',
    city: '',
    state: '',
    pincode: '',
    itiInstituteName: '',
    trade: 'Electrician',
    qualification: 'ITI Certified',
    passingYear: 2024,
    rollNumber: '',
    ncvtScvt: 'NCVT',
    technicalSkills: '',
    workExperience: [],
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || user?.name || '',
        phone: profile.phone || user?.phone || '',
        dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.split('T')[0] : '',
        gender: profile.gender || 'Prefer not to say',
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || '',
        pincode: profile.pincode || '',
        itiInstituteName: profile.itiInstituteName || '',
        trade: profile.trade || 'Electrician',
        qualification: profile.qualification || 'ITI Certified',
        passingYear: profile.passingYear || 2024,
        rollNumber: profile.rollNumber || '',
        ncvtScvt: profile.ncvtScvt || 'NCVT',
        technicalSkills: (profile.technicalSkills || []).join(', '),
        workExperience: profile.workExperience || [],
      });
      setPhotoPreview(profile.profilePhoto || user?.avatar || '');
    }
  }, [profile, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setSavingPhoto(true);
      setErrorMsg('');
      const data = new FormData();
      data.append('photo', file);

      const res = await api.post('/students/photo', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setPhotoPreview(res.data.photoUrl);
        await refreshUser();
        setSuccessMsg('Profile photo updated successfully!');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to upload photo');
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleAddExperience = () => {
    setFormData({
      ...formData,
      workExperience: [
        ...formData.workExperience,
        { title: '', company: '', duration: '', description: '' },
      ],
    });
  };

  const handleRemoveExperience = (index) => {
    const updated = formData.workExperience.filter((_, idx) => idx !== index);
    setFormData({ ...formData, workExperience: updated });
  };

  const handleExperienceChange = (index, field, value) => {
    const updated = [...formData.workExperience];
    updated[index][field] = value;
    setFormData({ ...formData, workExperience: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const res = await api.put('/students/profile', formData);
      if (res.data.success) {
        updateProfileState(res.data.profile);
        setSuccessMsg('Profile information updated successfully!');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header & Completeness */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            My Student Profile
          </h1>
          <p className="text-xs text-slate-500">
            Keep your ITI institute, trade, and practical skills up-to-date
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Completeness
            </span>
            <span className="text-lg font-extrabold text-brand-600">
              {profile?.completionPercentage || 30}%
            </span>
          </div>
          <div className="w-12 h-12 rounded-full border-4 border-brand-100 border-t-brand-600 flex items-center justify-center font-bold text-xs text-brand-700">
            <Sparkles className="w-5 h-5 text-brand-600" />
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Photo Section */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Profile Photo
          </h3>
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 overflow-hidden font-bold text-xl">
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  formData.fullName?.charAt(0) || 'U'
                )}
              </div>
              <label
                htmlFor="photoUpload"
                className="absolute inset-0 bg-slate-900/40 rounded-2xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
              >
                <Camera className="w-6 h-6" />
              </label>
            </div>

            <div className="space-y-1.5">
              <input
                type="file"
                id="photoUpload"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <label
                htmlFor="photoUpload"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer transition"
              >
                {savingPhoto ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                Change Photo
              </label>
              <p className="text-[11px] text-slate-400">JPG, PNG, or WEBP (Max 5MB)</p>
            </div>
          </div>
        </div>

        {/* 1. Personal Information */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Date of Birth
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                City / District *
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
                State
              </label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Pincode
              </label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* 2. ITI Vocational Education Details */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            ITI Vocational Education
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                ITI Institute / College Name
              </label>
              <input
                type="text"
                name="itiInstituteName"
                value={formData.itiInstituteName}
                onChange={handleChange}
                placeholder="e.g. Govt ITI Pusa New Delhi"
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                ITI Trade *
              </label>
              <select
                required
                name="trade"
                value={formData.trade}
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
                Certification Body
              </label>
              <select
                name="ncvtScvt"
                value={formData.ncvtScvt}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
              >
                <option value="NCVT">NCVT (National Council for Vocational Training)</option>
                <option value="SCVT">SCVT (State Council for Vocational Training)</option>
                <option value="Other">Other Equivalent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Passing Year
              </label>
              <input
                type="number"
                name="passingYear"
                min="1990"
                max="2030"
                value={formData.passingYear}
                onChange={handleChange}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Technical Skills (Comma separated)
            </label>
            <input
              type="text"
              name="technicalSkills"
              value={formData.technicalSkills}
              onChange={handleChange}
              placeholder="e.g. 3-Phase Wiring, Motor Testing, Transformer Maintenance, Multimeter"
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 outline-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">Separate skills with commas to create searchable tags</p>
          </div>
        </div>

        {/* 3. Work Experience / Previous Apprenticeships */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Work Experience & Apprenticeships
            </h3>
            <button
              type="button"
              onClick={handleAddExperience}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 text-brand-700 font-bold text-xs rounded-xl hover:bg-brand-100 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Experience
            </button>
          </div>

          {formData.workExperience.length === 0 ? (
            <p className="text-xs text-slate-400 italic">
              No prior work experience listed. (Freshers are encouraged to apply for apprenticeships!)
            </p>
          ) : (
            <div className="space-y-4">
              {formData.workExperience.map((exp, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl relative space-y-3">
                  <button
                    type="button"
                    onClick={() => handleRemoveExperience(idx)}
                    className="absolute top-3 right-3 text-red-500 hover:text-red-700 p-1 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Role / Designation</label>
                      <input
                        type="text"
                        value={exp.title}
                        onChange={(e) => handleExperienceChange(idx, 'title', e.target.value)}
                        placeholder="e.g. Trainee Electrician"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Company / Workshop</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => handleExperienceChange(idx, 'company', e.target.value)}
                        placeholder="e.g. Bajaj Auto Ancillaries"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Duration</label>
                      <input
                        type="text"
                        value={exp.duration}
                        onChange={(e) => handleExperienceChange(idx, 'duration', e.target.value)}
                        placeholder="e.g. 6 Months (2023)"
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-brand-500/20 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving Changes...
              </>
            ) : (
              'Save Profile Changes'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentProfilePage;
