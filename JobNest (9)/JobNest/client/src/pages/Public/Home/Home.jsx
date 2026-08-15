import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Globe, Lock, Zap, BarChart2, Building2, Smartphone,
  ArrowRight, CheckCircle, Monitor, DollarSign, Heart, Megaphone,
  BookOpen, Settings, ShoppingBag, Scale, Cpu, Wifi
} from 'lucide-react';
import Navbar from '../../../components/Navbar/Navbar';
import Footer from '../../../components/Footer/Footer';
import JobCard from '../../../components/JobCard/JobCard';
import api from '../../../api/axios';
import './Home.css';

const CATEGORIES = [
  { label: 'Technology',  icon: <Monitor size={28} strokeWidth={1.5} />,    count: '12K+ jobs' },
  { label: 'Finance',     icon: <DollarSign size={28} strokeWidth={1.5} />, count: '8K+ jobs'  },
  { label: 'Healthcare',  icon: <Heart size={28} strokeWidth={1.5} />,      count: '9K+ jobs'  },
  { label: 'Design',      icon: <Cpu size={28} strokeWidth={1.5} />,        count: '5K+ jobs'  },
  { label: 'Marketing',   icon: <Megaphone size={28} strokeWidth={1.5} />,  count: '6K+ jobs'  },
  { label: 'Education',   icon: <BookOpen size={28} strokeWidth={1.5} />,   count: '4K+ jobs'  },
  { label: 'Engineering', icon: <Settings size={28} strokeWidth={1.5} />,   count: '10K+ jobs' },
  { label: 'Remote',      icon: <Wifi size={28} strokeWidth={1.5} />,       count: '15K+ jobs' },
];

const WHY_ITEMS = [
  { icon: <Globe size={30} strokeWidth={1.5} />,      title: 'Truly Global',        desc: 'Access jobs from 190+ countries — work anywhere, hire from anywhere.' },
  { icon: <Lock size={30} strokeWidth={1.5} />,       title: 'Secure & Private',    desc: 'JWT auth, encrypted tokens, role-based access. Your data stays yours.' },
  { icon: <Zap size={30} strokeWidth={1.5} />,        title: 'Apply in Seconds',    desc: 'One-click apply with your saved profile. No friction, no repeated forms.' },
  { icon: <BarChart2 size={30} strokeWidth={1.5} />,  title: 'Real-time Tracking',  desc: 'Watch your applications move from submitted to shortlisted to hired.' },
  { icon: <Building2 size={30} strokeWidth={1.5} />,  title: 'Verified Employers',  desc: 'Every employer is reviewed. No fake listings, ever.' },
  { icon: <Smartphone size={30} strokeWidth={1.5} />, title: 'Works Everywhere',    desc: 'Fully responsive on desktop, tablet, and mobile.' },
];

export default function Home() {
  const navigate = useNavigate();
  const [search,   setSearch]   = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [stats,       setStats]        = useState({ totalJobs: 0, totalCompanies: 0 });
  const [loadingJobs, setLoadingJobs]  = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/jobs/featured').then(r => setFeaturedJobs(r.data.jobs)).catch(() => {}),
      api.get('/jobs/stats').then(r => setStats(r.data)).catch(() => {}),
    ]).finally(() => setLoadingJobs(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (search)   p.set('search',   search);
    if (location) p.set('location', location);
    navigate('/jobs?' + p.toString());
  };

  return (
    <div className="home">
      <Navbar />

      {/* ── HERO ── */}
      <section className="home__hero">
        <div className="container">
          <div className="home__hero-badge">
            <Globe size={13} /> Global Job Platform — 190+ Countries
          </div>
          <h1 className="home__hero-title">
            Find Your <span className="home__hero-accent">Dream Job</span><br />
            Anywhere in the World
          </h1>
          <p className="home__hero-sub">
            Connect with top employers worldwide. Whether local or global,
            your next opportunity is on JobNest.
          </p>

          <form className="home__search" onSubmit={handleSearch}>
            <div className="home__search-field">
              <Search size={17} className="home__search-icon" />
              <input
                placeholder="Job title, skill, or company..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="home__search-divider" />
            <div className="home__search-field">
              <MapPin size={17} className="home__search-icon" />
              <input
                placeholder="City, country, or Remote..."
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg home__search-btn">
              <Search size={16} /> Search Jobs
            </button>
          </form>

          <div className="home__hero-tags">
            <span>Trending:</span>
            {['Remote', 'Software Engineer', 'Product Manager', 'Data Analyst', 'UX Designer'].map(t => (
              <Link key={t} to={'/jobs?search=' + t} className="home__hero-tag">{t}</Link>
            ))}
          </div>

          <div className="home__hero-stats">
            <div className="home__hero-stat">
              <strong>{(stats.totalJobs || 50000).toLocaleString()}+</strong>
              <span>Active Jobs</span>
            </div>
            <div className="home__hero-stat-divider" />
            <div className="home__hero-stat">
              <strong>{(stats.totalCompanies || 12000).toLocaleString()}+</strong>
              <span>Companies</span>
            </div>
            <div className="home__hero-stat-divider" />
            <div className="home__hero-stat"><strong>190+</strong><span>Countries</span></div>
            <div className="home__hero-stat-divider" />
            <div className="home__hero-stat"><strong>2M+</strong><span>Professionals</span></div>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="section">
        <div className="container">
          <div className="home__section-header">
            <div>
              <h2 className="section-title">Browse by Category</h2>
              <p className="section-subtitle">Explore opportunities across every industry</p>
            </div>
            <Link to="/jobs" className="btn btn-outline">
              View All Jobs <ArrowRight size={15} />
            </Link>
          </div>
          <div className="home__categories">
            {CATEGORIES.map(cat => (
              <Link
                key={cat.label}
                to={'/jobs?category=' + cat.label}
                className="home__category-card"
              >
                <div className="home__category-icon">{cat.icon}</div>
                <span className="home__category-label">{cat.label}</span>
                <span className="home__category-count">{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED JOBS ── */}
      <section className="section" style={{ background: 'var(--bg-tertiary)' }}>
        <div className="container">
          <div className="home__section-header">
            <div>
              <h2 className="section-title">Featured Jobs</h2>
              <p className="section-subtitle">Hand-picked from top global employers</p>
            </div>
            <Link to="/jobs?sort=featured" className="btn btn-outline">
              See All <ArrowRight size={15} />
            </Link>
          </div>
          {loadingJobs
            ? <div className="flex-center" style={{ padding: '3rem' }}><div className="spinner" /></div>
            : featuredJobs.length > 0
              ? <div className="home__jobs-grid">{featuredJobs.map(job => <JobCard key={job._id} job={job} />)}</div>
              : <div className="home__empty-jobs">
                  <Search size={40} strokeWidth={1} />
                  <p>No featured jobs yet.</p>
                  <Link to="/register" className="btn btn-outline btn-sm">Post the first one</Link>
                </div>
          }
        </div>
      </section>

      {/* ── WHY JOBNEST ── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 className="section-title">Why Millions Choose JobNest</h2>
            <p className="section-subtitle">Built for professionals and companies across the globe</p>
          </div>
          <div className="home__why-grid">
            {WHY_ITEMS.map(item => (
              <div key={item.title} className="home__why-card">
                <div className="home__why-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="home__cta">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Ready for Your Next Opportunity?</h2>
          <p>Join 2M+ professionals using JobNest to grow their careers globally.</p>
          <div className="home__cta-btns">
            <Link to="/register" className="btn btn-lg" style={{ background: '#fff', color: 'var(--blue)' }}>
              <CheckCircle size={16} /> Get Started Free
            </Link>
            <Link to="/jobs" className="btn btn-lg" style={{ border: '2px solid rgba(255,255,255,0.5)', color: '#fff', background: 'transparent' }}>
              <Search size={16} /> Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
