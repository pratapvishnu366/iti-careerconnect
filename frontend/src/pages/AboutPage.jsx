import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Award, ShieldCheck, Users, Building2, CheckCircle2 } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="text-xs font-bold text-brand-600 uppercase tracking-wider bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
          About ITI CareerConnect
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Connecting Skills with Real Opportunities
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          ITI CareerConnect is a vocational employment exchange bridging certified ITI students, diploma holders, and skilled technicians with workshops, factories, manufacturing plants, and approved NAPS apprenticeship providers.
        </p>
      </div>

      {/* Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-200">
            <Wrench className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Vocational Focus</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Unlike generic job portals, CareerConnect is engineered specifically for practical hands-on trades: Electrician, Fitter, Welder, Machinist, Turner, Diesel Mechanic, and COPA.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Apprenticeship First</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Aligned with National Apprenticeship Promotion Scheme (NAPS) guidelines to help fresh passouts gain certified 1-year shopfloor mentorship with guaranteed stipends.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Verified Recruiters</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every employer account is vetted by administrators before postings go live. Candidates apply directly to factory HR teams with zero intermediary fees.
          </p>
        </div>
      </div>

      {/* Call to action */}
      <div className="bg-slate-900 rounded-3xl p-8 sm:p-10 text-white text-center space-y-4">
        <h3 className="text-xl sm:text-2xl font-bold">Are you ready to begin?</h3>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Create a student profile or post your workshop apprenticeship vacancies in under 2 minutes.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/register-student"
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl transition"
          >
            Register as Student
          </Link>
          <Link
            to="/register-employer"
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 transition"
          >
            Register as Employer
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
