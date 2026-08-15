import { Link } from 'react-router-dom';
import { MapPin, Clock, Briefcase, DollarSign, Users, CheckCircle } from 'lucide-react';
import './JobCard.css';

const TYPE_COLORS  = { 'full-time': 'blue', 'part-time': 'amber', contract: 'purple', internship: 'green', freelance: 'amber' };
const MODE_COLORS  = { 'on-site': 'green', remote: 'blue', hybrid: 'amber' };

export default function JobCard({ job, applied = false }) {
  const companyInitial = (job.companyName || 'C')[0].toUpperCase();

  const since = (() => {
    const diff = Date.now() - new Date(job.createdAt).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return `${Math.floor(days / 30)} months ago`;
  })();

  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return null;
    const fmt = n => n >= 1000 ? `${(n / 1000).toFixed(0)}K` : n;
    const curr = job.currency || 'USD';
    const period = job.salaryPeriod === 'monthly' ? 'mo' : job.salaryPeriod === 'yearly' ? 'yr' : 'hr';
    if (job.salaryMin && job.salaryMax) return `${curr} ${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}/${period}`;
    return `${curr} ${fmt(job.salaryMax || job.salaryMin)}/${period}`;
  };

  const salary = formatSalary();

  return (
    <Link to={`/jobs/${job._id}`} className={`job-card ${job.isFeatured ? 'job-card--featured' : ''}`}>
      {job.isFeatured && <div className="job-card__featured-banner">Featured</div>}

      <div className="job-card__top">
        <div className="job-card__logo" style={{ background: `hsl(${(companyInitial.charCodeAt(0) * 37) % 360}, 65%, 50%)` }}>
          {job.companyLogo
            ? <img src={job.companyLogo} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
            : companyInitial
          }
        </div>
        <div className="job-card__info">
          <h3 className="job-card__title">{job.title}</h3>
          <p className="job-card__company">{job.companyName}</p>
        </div>
        {applied && (
          <span className="job-card__applied-badge">
            <CheckCircle size={12} /> Applied
          </span>
        )}
      </div>

      <div className="job-card__meta-row">
        <span className="job-card__meta-item"><MapPin size={12} />{job.location}, {job.country}</span>
        <span className="job-card__meta-item"><Briefcase size={12} />{job.jobType}</span>
        <span className="job-card__meta-item"><Clock size={12} />{job.workMode}</span>
      </div>

      <div className="job-card__tags">
        <span className={`badge badge-${TYPE_COLORS[job.jobType] || 'blue'}`}>{job.jobType}</span>
        <span className={`badge badge-${MODE_COLORS[job.workMode] || 'blue'}`}>{job.workMode}</span>
        {job.experience && job.experience !== 'any' && <span className="badge badge-purple">{job.experience}</span>}
        {job.skills?.slice(0, 2).map(s => <span key={s} className="badge badge-amber">{s}</span>)}
      </div>

      <div className="job-card__footer">
        {salary
          ? <div className="job-card__salary"><DollarSign size={13} />{salary}</div>
          : <div className="job-card__salary" style={{ color: 'var(--text-muted)' }}>Salary not disclosed</div>
        }
        <div className="job-card__footer-right">
          {job.applicantsCount > 0 && (
            <span className="job-card__applicants"><Users size={11} />{job.applicantsCount}</span>
          )}
          <span className="job-card__posted">{since}</span>
        </div>
      </div>

      {job.deadline && new Date(job.deadline) < new Date(Date.now() + 7 * 86400000) && (
        <div className="job-card__deadline">
          <Clock size={12} /> Deadline: {new Date(job.deadline).toLocaleDateString()}
        </div>
      )}
    </Link>
  );
}
