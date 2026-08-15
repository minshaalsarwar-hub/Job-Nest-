import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import Navbar from '../../../components/Navbar/Navbar';
import Footer from '../../../components/Footer/Footer';
import JobCard from '../../../components/JobCard/JobCard';
import api from '../../../api/axios';
import './Jobs.css';

const JOB_TYPES  = ['full-time', 'part-time', 'contract', 'internship', 'freelance'];
const WORK_MODES = ['on-site', 'remote', 'hybrid'];
const EXPERIENCE = ['entry', 'mid', 'senior', 'lead'];
const CATEGORIES = [
  'Technology', 'Finance', 'Healthcare', 'Design',
  'Marketing', 'Education', 'Engineering', 'Sales', 'Legal', 'Operations'
];

const DEFAULT_FILTERS = {
  search: '', location: '', country: '',
  jobType: '', workMode: '', experience: '',
  category: '', sort: 'latest', page: 1,
};

export default function Jobs() {
  const [searchParams] = useSearchParams();
  const [jobs,    setJobs]    = useState([]);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    search:   searchParams.get('search')   || '',
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || '',
    workMode: searchParams.get('workMode') || '',
    sort:     searchParams.get('sort')     || 'latest',
  });

  const [localSearch, setLocalSearch] = useState(filters.search);

  const fetchJobs = useCallback(async (f) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => { if (v) params.set(k, v); });
      const { data } = await api.get('/jobs?' + params.toString());
      setJobs(data.jobs);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchJobs(filters); }, [filters, fetchJobs]);

  const updateFilter = (key, value) =>
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilter('search', localSearch);
  };

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setLocalSearch('');
  };

  const activeCount = [
    filters.jobType, filters.workMode, filters.experience,
    filters.category, filters.location, filters.country
  ].filter(Boolean).length;

  return (
    <div>
      <Navbar />
      <div className="jobs-page">

        {/* ── SIDEBAR FILTERS ── */}
        <aside className={`jobs-page__sidebar ${showFilters ? 'jobs-page__sidebar--open' : ''}`}>
          <div className="jobs-page__filter-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <SlidersHorizontal size={15} />
              <span className="fw-600">Filters</span>
              {activeCount > 0 && (
                <span className="badge badge-blue" style={{ fontSize: '11px', padding: '1px 7px' }}>
                  {activeCount}
                </span>
              )}
            </div>
            {activeCount > 0 && (
              <button className="jobs-page__clear-btn" onClick={clearFilters}>
                <X size={13} /> Clear all
              </button>
            )}
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="jobs-page__search-box">
            <input
              className="form-control"
              placeholder="Keywords..."
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
            />
            <input
              className="form-control"
              placeholder="Location or country..."
              value={filters.location}
              onChange={e => updateFilter('location', e.target.value)}
              style={{ marginTop: '6px' }}
            />
            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '8px' }}>
              <Search size={14} /> Search
            </button>
          </form>

          {/* Job Type */}
          <div className="jobs-page__filter-section">
            <div className="jobs-page__filter-title">Job Type</div>
            {JOB_TYPES.map(t => (
              <label key={t} className="jobs-page__checkbox">
                <input
                  type="radio" name="jobType"
                  checked={filters.jobType === t}
                  onChange={() => updateFilter('jobType', filters.jobType === t ? '' : t)}
                />
                <span>{t.charAt(0).toUpperCase() + t.slice(1).replace('-', ' ')}</span>
              </label>
            ))}
          </div>

          {/* Work Mode */}
          <div className="jobs-page__filter-section">
            <div className="jobs-page__filter-title">Work Mode</div>
            {WORK_MODES.map(m => (
              <label key={m} className="jobs-page__checkbox">
                <input
                  type="radio" name="workMode"
                  checked={filters.workMode === m}
                  onChange={() => updateFilter('workMode', filters.workMode === m ? '' : m)}
                />
                <span>{m.charAt(0).toUpperCase() + m.slice(1).replace('-', ' ')}</span>
              </label>
            ))}
          </div>

          {/* Experience */}
          <div className="jobs-page__filter-section">
            <div className="jobs-page__filter-title">Experience Level</div>
            {EXPERIENCE.map(e => (
              <label key={e} className="jobs-page__checkbox">
                <input
                  type="radio" name="experience"
                  checked={filters.experience === e}
                  onChange={() => updateFilter('experience', filters.experience === e ? '' : e)}
                />
                <span>{e.charAt(0).toUpperCase() + e.slice(1)} Level</span>
              </label>
            ))}
          </div>

          {/* Category */}
          <div className="jobs-page__filter-section">
            <div className="jobs-page__filter-title">Category</div>
            <select
              className="form-control"
              value={filters.category}
              onChange={e => updateFilter('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="jobs-page__main">
          <div className="jobs-page__main-header">
            <div className="jobs-page__result-info">
              {loading
                ? 'Loading...'
                : <><strong>{total.toLocaleString()}</strong> jobs found {filters.search && `for "${filters.search}"`}</>
              }
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                className="btn btn-ghost btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
                onClick={() => setShowFilters(p => !p)}
              >
                <SlidersHorizontal size={14} /> Filters
                {activeCount > 0 && <span className="badge badge-blue" style={{ fontSize: '10px', padding: '1px 6px' }}>{activeCount}</span>}
              </button>
              <select
                className="form-control"
                style={{ width: 'auto', padding: '6px 10px', fontSize: '13px' }}
                value={filters.sort}
                onChange={e => updateFilter('sort', e.target.value)}
              >
                <option value="latest">Latest First</option>
                <option value="featured">Featured First</option>
                <option value="salary">Highest Salary</option>
              </select>
            </div>
          </div>

          {loading
            ? <div className="flex-center" style={{ padding: '4rem' }}><div className="spinner" /></div>
            : jobs.length === 0
              ? <div className="jobs-page__empty">
                  <Search size={44} strokeWidth={1} style={{ opacity: 0.3 }} />
                  <h3>No jobs found</h3>
                  <p>Try adjusting your filters or search terms.</p>
                  <button className="btn btn-outline mt-2" onClick={clearFilters}>
                    <X size={14} /> Clear Filters
                  </button>
                </div>
              : <div className="jobs-page__grid">
                  {jobs.map(job => <JobCard key={job._id} job={job} />)}
                </div>
          }

          {pages > 1 && (
            <div className="jobs-page__pagination">
              <button
                className="btn btn-ghost btn-sm"
                disabled={filters.page === 1}
                onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
              >
                Previous
              </button>
              <span className="jobs-page__page-info">Page {filters.page} of {pages}</span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={filters.page === pages}
                onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}
