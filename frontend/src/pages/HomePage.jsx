import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Wrench,
  Zap,
  Flame,
  Settings,
  Cpu,
  Truck,
  Droplets,
  HardHat,
  Monitor,
  CheckCircle2,
  TrendingUp,
  Building2,
  Users,
  ShieldCheck,
  Award,
  ArrowRight,
  Briefcase,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import JobCard from '../components/jobs/JobCard';

const POPULAR_TRADES = [
  { name: 'Electrician', icon: Zap, count: '38+ Jobs', color: 'bg-amber-500/10 text-amber-600 border-amber-200' },
  { name: 'Fitter', icon: Settings, count: '45+ Jobs', color: 'bg-blue-500/10 text-blue-600 border-blue-200' },
  { name: 'Welder', icon: Flame, count: '29+ Jobs', color: 'bg-orange-500/10 text-orange-600 border-orange-200' },
  { name: 'Machinist', icon: Wrench, count: '24+ Jobs', color: 'bg-indigo-500/10 text-indigo-600 border-indigo-200' },
  { name: 'Turner', icon: HardHat, count: '18+ Jobs', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
  { name: 'Diesel Mechanic', icon: Truck, count: '22+ Jobs', color: 'bg-red-500/10 text-red-600 border-red-200' },
  { name: 'Electronics Mechanic', icon: Cpu, count: '31+ Jobs', color: 'bg-purple-500/10 text-purple-600 border-purple-200' },
  { name: 'Plumber', icon: Droplets, count: '15+ Jobs', color: 'bg-cyan-500/10 text-cyan-600 border-cyan-200' },
  { name: 'COPA', icon: Monitor, count: '27+ Jobs', color: 'bg-pink-500/10 text-pink-600 border-pink-200' },
  { name: 'Mechanical Technician', icon: HardHat, count: '33+ Jobs', color: 'bg-teal-500/10 text-teal-600 border-teal-200' },
];

const FEATURED_EMPLOYERS = [
  {
    name: 'Bharat Precision Engineering Works',
    industry: 'Heavy Engineering & CNC Manufacturing',
    location: 'Faridabad, Haryana',
    jobs: '4 Openings',
    logo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=150&auto=format&fit=crop&q=80',
    verified: true,
  },
  {
    name: 'Apex Auto Ancillaries Pvt Ltd',
    industry: 'Automobile & Chassis Assemblies',
    location: 'Pune, Maharashtra',
    jobs: '6 Openings',
    logo: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=150&auto=format&fit=crop&q=80',
    verified: true,
  },
  {
    name: 'Metro ElectroTech Systems',
    industry: 'Industrial Control Panels & Automation',
    location: 'Noida, Uttar Pradesh',
    jobs: '3 Openings',
    logo: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=150&auto=format&fit=crop&q=80',
    verified: true,
  },
  {
    name: 'Southern Power Fabrication Ltd',
    industry: 'Structural Steel & Boiler Maintenance',
    location: 'Chennai, Tamil Nadu',
    jobs: '5 Openings',
    logo: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=150&auto=format&fit=crop&q=80',
    verified: true,
  },
];

const TESTIMONIALS = [
  {
    name: 'Rahul Sharma',
    trade: 'Electrician (NCVT 2024)',
    company: 'Bharat Precision Engineering',
    role: 'NAPS Apprentice',
    quote:
      'Finding an authentic NAPS apprenticeship was stressful until I joined ITI CareerConnect. Within three days of uploading my ITI certificate, I got a call for a technical interview and joined with a ₹13,500 monthly stipend!',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80',
  },
  {
    name: 'Priya Singh',
    trade: 'Electronics Mechanic (SCVT 2023)',
    company: 'Metro ElectroTech Systems',
    role: 'SMD Assembly Technician',
    quote:
      'The direct application workflow saved me from agents charging commissions. The platform showed verified factory details and allowed me to track my application status live until selection.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
  },
  {
    name: 'Amit Kumar',
    trade: 'Fitter (NCVT 2023)',
    company: 'Apex Auto Ancillaries',
    role: 'Toolroom Fitter',
    quote:
      'The trade filter here specifically understands ITI designations like Lathe, Bench Fitting, and Milling. Every ITI passout should create their profile here.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [latestJobs, setLatestJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  // Search hero inputs
  const [searchTitle, setSearchTitle] = useState('');
  const [selectedTrade, setSelectedTrade] = useState('all');
  const [searchLocation, setSearchLocation] = useState('');

  useEffect(() => {
    const fetchLatestJobs = async () => {
      try {
        setLoadingJobs(true);
        const res = await api.get('/jobs?limit=6&sort=newest');
        if (res.data.success) {
          setLatestJobs(res.data.jobs);
        }
      } catch (err) {
        console.error('Failed to load latest jobs:', err);
      } finally {
        setLoadingJobs(false);
      }
    };
    fetchLatestJobs();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTitle.trim()) params.append('search', searchTitle.trim());
    if (selectedTrade !== 'all') params.append('trade', selectedTrade);
    if (searchLocation.trim()) params.append('city', searchLocation.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-900 via-brand-800 to-slate-900 text-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* Subtle grid background pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-brand-200">
            <Sparkles className="w-4 h-4 text-accent-500 animate-spin" />
            <span>Empowering ITI & Diploma Talent Nationwide</span>
          </div>

          {/* Heading & Subheading */}
          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Build Your Career with the <span className="text-brand-300">Right Opportunity</span>
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
              Discover apprenticeships and technical jobs that match your ITI skills and qualifications. Connect directly with verified factories, workshops, and employers.
            </p>
          </div>

          {/* Hero Search Box */}
          <form
            onSubmit={handleHeroSearch}
            className="max-w-4xl mx-auto bg-white p-3 sm:p-4 rounded-3xl shadow-2xl border border-white/20 text-slate-800 flex flex-col md:flex-row gap-3 items-center"
          >
            {/* Job Title / Skill */}
            <div className="flex-1 flex items-center gap-2.5 px-3 py-2 w-full border-b md:border-b-0 md:border-r border-slate-200">
              <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Job title, skills (e.g. Electrician, CNC)"
                value={searchTitle}
                onChange={(e) => setSearchTitle(e.target.value)}
                className="w-full text-sm font-medium placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Trade Selector */}
            <div className="flex-1 flex items-center gap-2.5 px-3 py-2 w-full border-b md:border-b-0 md:border-r border-slate-200">
              <Wrench className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <select
                value={selectedTrade}
                onChange={(e) => setSelectedTrade(e.target.value)}
                className="w-full text-sm font-medium bg-transparent focus:outline-none cursor-pointer text-slate-700"
              >
                <option value="all">All ITI Trades</option>
                <option value="Electrician">Electrician</option>
                <option value="Fitter">Fitter</option>
                <option value="Welder">Welder</option>
                <option value="Machinist">Machinist</option>
                <option value="Turner">Turner</option>
                <option value="Diesel Mechanic">Diesel Mechanic</option>
                <option value="Electronics Mechanic">Electronics Mechanic</option>
                <option value="Plumber">Plumber</option>
                <option value="COPA">COPA</option>
                <option value="CNC Operator">CNC Operator</option>
              </select>
            </div>

            {/* Location Search */}
            <div className="flex-1 flex items-center gap-2.5 px-3 py-2 w-full">
              <MapPin className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="City or state (e.g. Pune, Noida)"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="w-full text-sm font-medium placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full md:w-auto px-7 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-2xl transition flex items-center justify-center gap-2 shadow-lg shadow-brand-600/30 flex-shrink-0"
            >
              <Search className="w-4 h-4" />
              Search Jobs
            </button>
          </form>

          {/* Quick CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/jobs?jobType=Apprenticeship"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-sm font-bold shadow-md transition"
            >
              <Award className="w-4 h-4" />
              Explore Apprenticeships
            </Link>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/20 transition"
            >
              Browse All Jobs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. POPULAR TRADES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Popular ITI Trades
          </h2>
          <p className="text-sm text-slate-500">
            Browse high-demand technical specializations with active apprentice quotas and workshop vacancies.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {POPULAR_TRADES.map((trade, idx) => {
            const Icon = trade.icon;
            return (
              <Link
                key={idx}
                to={`/jobs?trade=${encodeURIComponent(trade.name)}`}
                className="group p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-brand-300 shadow-sm hover:shadow-md transition text-center flex flex-col items-center justify-center gap-3"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition group-hover:scale-110 ${trade.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-brand-600 transition">
                    {trade.name}
                  </h4>
                  <span className="text-[11px] font-medium text-slate-400 block mt-0.5">
                    {trade.count}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. LATEST JOB OPPORTUNITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">
              <TrendingUp className="w-3.5 h-3.5" /> Recent Postings
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Latest Job & Apprenticeship Openings
            </h2>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700 transition"
          >
            View All Openings <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingJobs ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-white rounded-2xl p-5 border border-slate-200 animate-pulse space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-200" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-200 rounded w-2/3" />
                  </div>
                </div>
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="space-y-2">
                  <div className="h-3 bg-slate-200 rounded" />
                  <div className="h-3 bg-slate-200 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : latestJobs.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-600 font-medium">No active opportunities found at this moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="bg-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Simple Process</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              How ITI CareerConnect Works
            </h2>
            <p className="text-sm text-slate-500">
              Four streamlined steps from ITI certificate to your first industrial job or apprenticeship.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-base border border-brand-200">
                1
              </div>
              <h4 className="font-bold text-slate-900 text-base">Create Profile</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sign up as a student, select your trade (Electrician, Fitter, Welder, etc.), and enter your ITI Institute details.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-base border border-brand-200">
                2
              </div>
              <h4 className="font-bold text-slate-900 text-base">Upload Credentials</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload your resume, NCVT/SCVT marksheet or trade certificate to build a 100% verified candidate profile.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-base border border-brand-200">
                3
              </div>
              <h4 className="font-bold text-slate-900 text-base">Apply in 1-Click</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Filter vacancies by location, trade, or stipend range. Send applications directly to workshop HR teams.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-base border border-brand-200">
                4
              </div>
              <h4 className="font-bold text-slate-900 text-base">Get Hired & Certified</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Track status changes (Shortlisted, Selected) in real time and kickstart your industrial technician career.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURED EMPLOYERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Verified Recruiters</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Featured Industrial Employers
          </h2>
          <p className="text-sm text-slate-500">
            Work with top-tier workshops, manufacturing plants, and OEM automotive suppliers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_EMPLOYERS.map((emp, idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition space-y-4"
            >
              <div className="flex items-center gap-3">
                <img
                  src={emp.logo}
                  alt={emp.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-100 shadow-inner"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{emp.name}</h4>
                    {emp.verified && <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{emp.industry}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{emp.location}</span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {emp.jobs}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. STATISTICS SECTION */}
      <section className="bg-brand-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center divide-y lg:divide-y-0 lg:divide-x divide-brand-800">
            <div className="space-y-1 pt-4 lg:pt-0">
              <p className="text-3xl sm:text-4xl font-extrabold text-white">10,000+</p>
              <p className="text-xs sm:text-sm text-brand-200">ITI Apprenticeships Posted</p>
            </div>
            <div className="space-y-1 pt-4 lg:pt-0">
              <p className="text-3xl sm:text-4xl font-extrabold text-white">500+</p>
              <p className="text-xs sm:text-sm text-brand-200">Verified Factories & Workshops</p>
            </div>
            <div className="space-y-1 pt-4 lg:pt-0">
              <p className="text-3xl sm:text-4xl font-extrabold text-white">94.8%</p>
              <p className="text-xs sm:text-sm text-brand-200">Apprentice Placement Rate</p>
            </div>
            <div className="space-y-1 pt-4 lg:pt-0">
              <p className="text-3xl sm:text-4xl font-extrabold text-white">₹12K - ₹25K</p>
              <p className="text-xs sm:text-sm text-brand-200">Monthly Stipend Range</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE CAREERCONNECT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Platform Advantages</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Why Choose ITI CareerConnect?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-200">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">100% Verified Employers</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every employer account is thoroughly verified and approved by administrators before any job or stipend listing goes live. Zero fake jobs.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-accent-500/10 text-accent-600 flex items-center justify-center border border-accent-200">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">NAPS Scheme Compliance</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apprenticeship postings adhere to government NAPS/NATS standards, guaranteeing official stipend benefits, safety standards, and practical trade exposure.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Real-Time Status Tracking</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Never wonder if your application was seen. Get instant notifications when an employer reviews your resume, shortlists you, or selects you for joining.
            </p>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS */}
      <section className="bg-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Candidate Success</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Hear From Placed ITI Apprentices
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
              >
                <p className="text-xs text-slate-600 italic leading-relaxed">"{t.quote}"</p>
                <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{t.name}</h5>
                    <p className="text-[11px] text-brand-600 font-semibold">{t.trade}</p>
                    <p className="text-[10px] text-slate-400">{t.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. CALL TO ACTION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Connect Skills with Real Opportunities?
            </h3>
            <p className="text-sm text-brand-100 leading-relaxed">
              Join thousands of ITI certified technicians and premier manufacturing workshops. Registration is completely free.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <Link
              to="/register-student"
              className="w-full sm:w-auto px-6 py-3 bg-white text-brand-700 font-bold text-sm rounded-xl hover:bg-brand-50 transition text-center shadow-md"
            >
              Register as ITI Student
            </Link>
            <Link
              to="/register-employer"
              className="w-full sm:w-auto px-6 py-3 bg-brand-900/60 hover:bg-brand-900 text-white font-bold text-sm rounded-xl border border-white/20 transition text-center"
            >
              Register as Employer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
