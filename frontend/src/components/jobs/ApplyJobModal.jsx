import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  X,
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  Building2,
} from 'lucide-react';

const ApplyJobModal = ({ job, isOpen, onClose, onSuccess }) => {
  const { user, profile } = useAuth();

  const [coverLetter, setCoverLetter] = useState('');
  const [useProfileResume, setUseProfileResume] = useState(true);
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen || !job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('You must be logged in as a student to apply.');
      return;
    }

    if (user.role !== 'STUDENT') {
      setError('Only student accounts can apply for jobs.');
      return;
    }

    let finalResumeUrl = profile?.resumeUrl;

    try {
      setSubmitting(true);

      // If user uploaded a new resume specifically for this job
      if (!useProfileResume && resumeFile) {
        const formData = new FormData();
        formData.append('resume', resumeFile);
        const uploadRes = await api.post('/students/resume', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (uploadRes.data.success) {
          finalResumeUrl = uploadRes.data.resumeUrl;
        }
      }

      if (!finalResumeUrl) {
        setError('A resume document is required. Please upload a PDF or DOC resume.');
        setSubmitting(false);
        return;
      }

      const payload = {
        jobId: job._id,
        coverLetter,
        resumeUrl: finalResumeUrl,
      };

      const res = await api.post('/applications', payload);
      if (res.data.success) {
        setSuccess(true);
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit application. Please check requirements.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
              Job Application
            </span>
            <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-1">
              {job.title}
            </h3>
            <p className="text-xs text-slate-500">{job.companyName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {success ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900">Application Submitted!</h4>
                <p className="text-sm text-slate-600 mt-1 max-w-xs mx-auto">
                  Your application and trade resume have been forwarded directly to {job.companyName}.
                </p>
              </div>
              <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-xl text-left text-xs text-blue-800 space-y-1">
                <p className="font-bold">Next Steps:</p>
                <p>• You can track real-time employer reviews in your Student Dashboard.</p>
                <p>• Make sure your contact phone and email are active for interview calls.</p>
              </div>
              <button
                onClick={onClose}
                className="w-full py-2.5 px-4 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition"
              >
                Close & Return
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Candidate Info Summary */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Applicant:</span>
                  <span className="font-bold text-slate-800">{user?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Registered Trade:</span>
                  <span className="font-semibold text-brand-700">{profile?.trade || job.tradeRequired}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Contact:</span>
                  <span className="text-slate-700">{user?.email} • {user?.phone}</span>
                </div>
              </div>

              {/* Resume Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Resume Document *
                </label>

                {profile?.resumeUrl ? (
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-slate-50 transition border-slate-300">
                      <input
                        type="radio"
                        name="resumeChoice"
                        checked={useProfileResume}
                        onChange={() => setUseProfileResume(true)}
                        className="text-brand-600 focus:ring-brand-500"
                      />
                      <FileText className="w-5 h-5 text-brand-600 flex-shrink-0" />
                      <div className="text-xs truncate">
                        <p className="font-semibold text-slate-800">
                          {profile.resumeOriginalName || 'Uploaded Trade Resume.pdf'}
                        </p>
                        <p className="text-slate-500">Profile default resume</p>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-slate-50 transition border-slate-300">
                      <input
                        type="radio"
                        name="resumeChoice"
                        checked={!useProfileResume}
                        onChange={() => setUseProfileResume(false)}
                        className="text-brand-600 focus:ring-brand-500"
                      />
                      <UploadCloud className="w-5 h-5 text-slate-500 flex-shrink-0" />
                      <span className="text-xs font-semibold text-slate-700">
                        Upload a different resume for this job
                      </span>
                    </label>

                    {!useProfileResume && (
                      <div className="pl-6 pt-1">
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => setResumeFile(e.target.files[0])}
                          className="text-xs text-slate-600 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200 mb-2">
                      No resume found on your profile. Please upload one below:
                    </p>
                    <input
                      type="file"
                      required
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => {
                        setResumeFile(e.target.files[0]);
                        setUseProfileResume(false);
                      }}
                      className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 w-full border border-slate-200 p-2 rounded-xl"
                    />
                  </div>
                )}
              </div>

              {/* Cover Note / Why Hire */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Brief Note to Employer (Optional)
                </label>
                <textarea
                  rows="3"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Mention your relevant trade experience, workshop skills, or enthusiasm for this apprenticeship..."
                  className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition shadow-md shadow-brand-500/20 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Confirm & Submit Application
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyJobModal;
