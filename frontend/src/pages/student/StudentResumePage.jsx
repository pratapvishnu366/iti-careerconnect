import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  Trash2,
  Award,
  Calendar,
  ExternalLink,
} from 'lucide-react';

const StudentResumePage = () => {
  const { profile, updateProfileState, refreshUser } = useAuth();

  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeSuccess, setResumeSuccess] = useState('');

  // Certificate form state
  const [certTitle, setCertTitle] = useState('National Trade Certificate (NTC)');
  const [certNumber, setCertNumber] = useState('');
  const [certDate, setCertDate] = useState('');
  const [certFile, setCertFile] = useState(null);
  const [uploadingCert, setUploadingCert] = useState(false);
  const [certSuccess, setCertSuccess] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setErrorMsg('Please select a resume file (PDF, DOC, DOCX).');
      return;
    }

    try {
      setUploadingResume(true);
      setErrorMsg('');
      setResumeSuccess('');

      const formData = new FormData();
      formData.append('resume', resumeFile);

      const res = await api.post('/students/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setResumeSuccess('Resume document uploaded and attached to profile!');
        await refreshUser();
        setResumeFile(null);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to upload resume.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleCertUpload = async (e) => {
    e.preventDefault();
    if (!certFile) {
      setErrorMsg('Please choose a certificate document file.');
      return;
    }

    try {
      setUploadingCert(true);
      setErrorMsg('');
      setCertSuccess('');

      const formData = new FormData();
      formData.append('certificate', certFile);
      formData.append('title', certTitle);
      formData.append('certificateNumber', certNumber);
      if (certDate) formData.append('issueDate', certDate);

      const res = await api.post('/students/certificates', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setCertSuccess('Certificate uploaded successfully!');
        await refreshUser();
        setCertFile(null);
        setCertNumber('');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to upload certificate.');
    } finally {
      setUploadingCert(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Title */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Resume & Vocational Certificates
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Upload your trade resume and NCVT/SCVT certificates for 1-click job applications
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs font-semibold text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. Resume Document Section */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-200">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Current Resume</h3>
              <p className="text-xs text-slate-500">Used automatically when applying for vacancies</p>
            </div>
          </div>

          {profile?.resumeUrl && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Active
            </span>
          )}
        </div>

        {profile?.resumeUrl ? (
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-brand-600">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {profile.resumeOriginalName || 'Uploaded_Resume.pdf'}
                </p>
                <p className="text-[11px] text-slate-400">Ready for application submissions</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" /> View / Download
              </a>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <p className="text-xs text-slate-500">No resume uploaded yet. Upload your CV below to start applying.</p>
          </div>
        )}

        {/* Upload New Resume */}
        <form onSubmit={handleResumeUpload} className="pt-2 space-y-4">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Upload / Replace Resume Document (PDF, DOC, DOCX - max 10MB)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="file"
              required
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResumeFile(e.target.files[0])}
              className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 border border-slate-200 p-2 rounded-xl flex-1"
            />
            <button
              type="submit"
              disabled={uploadingResume}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-brand-500/20 flex items-center justify-center gap-2 disabled:opacity-50 flex-shrink-0"
            >
              {uploadingResume ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" /> Save Resume
                </>
              )}
            </button>
          </div>
          {resumeSuccess && (
            <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {resumeSuccess}
            </p>
          )}
        </form>
      </div>

      {/* 2. Trade Certificates Section */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Trade Certificates & Marksheets</h3>
            <p className="text-xs text-slate-500">NCVT / SCVT certificates, marks sheets, and apprenticeship proofs</p>
          </div>
        </div>

        {/* Existing Certificates List */}
        {profile?.certificates && profile.certificates.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.certificates.map((cert, idx) => (
              <div
                key={idx}
                className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-brand-600" />
                    <h5 className="text-xs font-bold text-slate-800 line-clamp-1">{cert.title}</h5>
                  </div>
                  {cert.certificateNumber && (
                    <p className="text-[11px] text-slate-500">Roll/Cert: {cert.certificateNumber}</p>
                  )}
                  {cert.issueDate && (
                    <p className="text-[10px] text-slate-400">
                      Issued: {new Date(cert.issueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <a
                  href={cert.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-white hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition"
                  title="View Certificate"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">No certificates attached yet.</p>
        )}

        {/* Add Certificate Form */}
        <form onSubmit={handleCertUpload} className="pt-4 border-t border-slate-100 space-y-4">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Attach New Certificate
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Certificate Title *
              </label>
              <input
                type="text"
                required
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                placeholder="National Trade Certificate"
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Certificate / Roll No
              </label>
              <input
                type="text"
                value={certNumber}
                onChange={(e) => setCertNumber(e.target.value)}
                placeholder="NTC-2024-XXXX"
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Issue Date
              </label>
              <input
                type="date"
                value={certDate}
                onChange={(e) => setCertDate(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Select Document File (PDF or Image) *
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="file"
                required
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setCertFile(e.target.files[0])}
                className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 border border-slate-200 p-1.5 rounded-lg flex-1"
              />
              <button
                type="submit"
                disabled={uploadingCert}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {uploadingCert ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5" /> Attach Certificate
                  </>
                )}
              </button>
            </div>
          </div>

          {certSuccess && (
            <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {certSuccess}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default StudentResumePage;
