import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Phone, Mail, MapPin, ExternalLink, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-md">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-white">ITI</span>
                <span className="text-xl font-bold tracking-tight text-brand-400">CareerConnect</span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              India's dedicated vocational employment exchange bridging certified ITI apprentices, technicians, and skilled diploma tradespeople with certified workshops and manufacturing industries.
            </p>
            <div className="flex items-center gap-2 text-xs text-brand-300 bg-brand-950/60 border border-brand-800/60 p-2.5 rounded-xl max-w-sm">
              <ShieldCheck className="w-4 h-4 text-brand-400 flex-shrink-0" />
              <span>Aligned with NAPS & NATS Vocational Employment Standards</span>
            </div>
          </div>

          {/* Popular Trades */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Popular Trades</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/jobs?trade=Electrician" className="hover:text-brand-400 transition">
                  Electrician
                </Link>
              </li>
              <li>
                <Link to="/jobs?trade=Fitter" className="hover:text-brand-400 transition">
                  Fitter
                </Link>
              </li>
              <li>
                <Link to="/jobs?trade=Welder" className="hover:text-brand-400 transition">
                  Welder (MIG/TIG)
                </Link>
              </li>
              <li>
                <Link to="/jobs?trade=Machinist" className="hover:text-brand-400 transition">
                  Machinist & CNC
                </Link>
              </li>
              <li>
                <Link to="/jobs?trade=Turner" className="hover:text-brand-400 transition">
                  Turner
                </Link>
              </li>
              <li>
                <Link to="/jobs?trade=Diesel+Mechanic" className="hover:text-brand-400 transition">
                  Diesel Mechanic
                </Link>
              </li>
              <li>
                <Link to="/jobs?trade=Electronics+Mechanic" className="hover:text-brand-400 transition">
                  Electronics Mechanic
                </Link>
              </li>
              <li>
                <Link to="/jobs?trade=COPA" className="hover:text-brand-400 transition">
                  COPA
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/jobs" className="hover:text-brand-400 transition">
                  Find Technical Jobs
                </Link>
              </li>
              <li>
                <Link to="/jobs?jobType=Apprenticeship" className="hover:text-brand-400 transition">
                  NAPS Apprenticeships
                </Link>
              </li>
              <li>
                <Link to="/register-student" className="hover:text-brand-400 transition">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/register-employer" className="hover:text-brand-400 transition">
                  Post Trade Vacancy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-brand-400 transition">
                  About Our Mission
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-400 transition">
                  Helpline & Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Help & Contact */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact & Support</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <span>Sector 62, Noida, Uttar Pradesh 201309</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>+91 (0120) 456-7890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>support@careerconnect.org</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} ITI CareerConnect. All rights reserved. Connecting Skills with Opportunities.</p>
          <p className="flex items-center gap-1">
            Empowering vocational talent across Indian manufacturing & trade sectors
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
