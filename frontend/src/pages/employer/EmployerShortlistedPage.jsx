import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Award,
  Users,
  CheckCircle2,
  Phone,
  Mail,
  FileText,
  ExternalLink,
  Briefcase,
} from 'lucide-react';

const EmployerShortlistedPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShortlisted = async () => {
      try {
        setLoading(true);
        // fetch candidates whose status is Shortlisted or Selected
        const [shortlistedRes, selectedRes] = await Promise.all([
          api.get('/employers/applications?status=Shortlisted'),
          api.get('/employers/applications?status=Selected'),
        ]);

        const combined = [
          ...(shortlistedRes.data?.applications || []),
          ...(selectedRes.data?.applications || []),
        ];
        setCandidates(combined);
      } catch (err) {
        console.error('Failed to load shortlisted candidates:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchShortlisted();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Shortlisted & Selected Candidates
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Top candidates ready for technical round, document verification, or joining
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold flex items-center gap-1.5">
          <Award className="w-4 h-4" />
          {candidates.length} Shortlisted
        </span>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse h-32" />
          ))}
        </div>
      ) : candidates.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <Award className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No candidates shortlisted yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Go to the Applications tab and click "Shortlist" or "Mark Selected" on suitable candidates.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((cand) => (
            <div
              key={cand._id}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-purple-300 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{cand.studentName}</h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        cand.status === 'Selected'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-purple-50 text-purple-700 border-purple-200'
                      }`}
                    >
                      {cand.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-brand-600">
                    Trade: {cand.trade} • {cand.qualification}
                  </p>
                  <p className="text-xs text-slate-500">
                    Applied for: <span className="font-medium text-slate-800">{cand.job?.title}</span>
                  </p>
                </div>

                <a
                  href={cand.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-slate-50 hover:bg-slate-100 text-brand-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                  title="View Resume"
                >
                  <FileText className="w-4 h-4" />
                </a>
              </div>

              {/* Direct Contact Bar */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <a
                  href={`tel:${cand.phone}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 font-bold rounded-lg hover:bg-emerald-100 transition"
                >
                  <Phone className="w-3.5 h-3.5" /> Call: {cand.phone}
                </a>
                <a
                  href={`mailto:${cand.email}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition truncate max-w-[200px]"
                >
                  <Mail className="w-3.5 h-3.5" /> Email Candidate
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployerShortlistedPage;
