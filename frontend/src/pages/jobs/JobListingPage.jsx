import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import JobCard from '../../components/jobs/JobCard';
import {
  Search,
  MapPin,
  Filter,
  Wrench,
  Briefcase,
  IndianRupee,
  Clock,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
} from 'lucide-react';

const TRADES_LIST = [
  'All Trades',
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
];

const JOB_TYPES = ['All Types', 'Apprenticeship', 'Full-Time', 'Contract', 'Part-Time'];

const CITIES_LIST = [
  'All Cities',
  'Faridabad',
  'Pune',
  'Ghaziabad',
  'Noida',
  'Delhi',
  'Gurugram',
  'Chennai',
  'Bengaluru',
  'Ahmedabad',
  'Mumbai',
];

const JobListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [trade, setTrade] = useState(searchParams.get('trade') || 'All Trades');
  const [jobType, setJobType] = useState(searchParams.get('jobType') || 'All Types');
  const [city, setCity] = useState(searchParams.get('city') || 'All Cities');
  const [minSalary, setMinSalary] = useState(searchParams.get('minSalary') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page'), 10) || 1);

  // Data & UI states
  const [jobs, setJobs] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Fetch jobs whenever filters or page changes
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();

        if (search.trim()) params.append('search', search.trim());
        if (trade && trade !== 'All Trades') params.append('trade', trade);
        if (jobType && jobType !== 'All Types') params.append('jobType', jobType);
        if (city && city !== 'All Cities') params.append('city', city);
        if (minSalary) params.append('minSalary', minSalary);
        if (sort) params.append('sort', sort);
        params.append('page', page);
        params.append('limit', 9);

        // Update URL query params without reloading
        setSearchParams(params);

        const res = await api.get(`/jobs?${params.toString()}`);
        if (res.data.success) {
          setJobs(res.data.jobs);
          setTotalPages(res.data.totalPages);
          setTotalJobs(res.data.totalJobs);
        }
      } catch (err) {
        console.error('Error fetching jobs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [search, trade, jobType, city, minSalary, sort, page]);

  const handleResetFilters = () => {
    setSearch('');
    setTrade('All Trades');
    setJobType('All Types');
    setCity('All Cities');
    setMinSalary('');
    setSort('newest');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner & Search Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Explore ITI Apprenticeships & Trade Jobs
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Showing verified openings across India • {totalJobs} opportunities available
            </p>
          </div>

          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="md:hidden flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by job title, company name, or skills (e.g. Electrician, Welding, Lathe)..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs sm:text-sm pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
            />
          </div>

          <div className="sm:w-56">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full text-xs sm:text-sm py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition cursor-pointer text-slate-700 font-medium"
            >
              <option value="newest">Sort: Latest First</option>
              <option value="salary_high">Sort: Highest Stipend</option>
              <option value="salary_low">Sort: Lowest Stipend</option>
              <option value="deadline">Sort: Deadline Approaching</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar Filters + Jobs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Sidebar Filters */}
        <div className="hidden lg:block space-y-6">
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-6 sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-600" /> Filter Options
              </span>
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Trade Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                ITI Trade
              </label>
              <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                {TRADES_LIST.map((t, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                      trade === t
                        ? 'bg-brand-50 font-bold text-brand-700 border border-brand-200'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{t}</span>
                    <input
                      type="radio"
                      name="sidebarTrade"
                      checked={trade === t}
                      onChange={() => {
                        setTrade(t);
                        setPage(1);
                      }}
                      className="hidden"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Job Type Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Opportunity Type
              </label>
              <div className="space-y-1">
                {JOB_TYPES.map((jt, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                      jobType === jt
                        ? 'bg-brand-50 font-bold text-brand-700 border border-brand-200'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{jt}</span>
                    <input
                      type="radio"
                      name="sidebarJobType"
                      checked={jobType === jt}
                      onChange={() => {
                        setJobType(jt);
                        setPage(1);
                      }}
                      className="hidden"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* City Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Industrial City
              </label>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              >
                {CITIES_LIST.map((c, idx) => (
                  <option key={idx} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Minimum Stipend */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Min. Stipend / Month (₹)
              </label>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {['', '10000', '15000', '18000', '20000', '25000'].map((val, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setMinSalary(val);
                      setPage(1);
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-center transition ${
                      minSalary === val
                        ? 'bg-brand-600 text-white font-bold border-brand-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {val === '' ? 'Any' : `₹${parseInt(val) / 1000}k+`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Jobs Results Column */}
        <div className="lg:col-span-3 space-y-6">
          {/* Active Filter Chips */}
          {(trade !== 'All Trades' || jobType !== 'All Types' || city !== 'All Cities' || minSalary) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Applied Filters:</span>
              {trade !== 'All Trades' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                  Trade: {trade}
                  <button onClick={() => setTrade('All Trades')}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {jobType !== 'All Types' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                  Type: {jobType}
                  <button onClick={() => setJobType('All Types')}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {city !== 'All Cities' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                  City: {city}
                  <button onClick={() => setCity('All Cities')}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {minSalary && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                  Min Stipend: ₹{minSalary}
                  <button onClick={() => setMinSalary('')}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                onClick={handleResetFilters}
                className="text-xs text-red-600 hover:underline font-semibold ml-2"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Job Cards Grid */}
          {loading ? (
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
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <Briefcase className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">No matching job opportunities found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Try broadening your search keywords, changing the trade selection, or resetting the filters.
                </p>
              </div>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setPage(num)}
                    className={`w-8 h-8 rounded-xl transition ${
                      page === num
                        ? 'bg-brand-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobListingPage;
