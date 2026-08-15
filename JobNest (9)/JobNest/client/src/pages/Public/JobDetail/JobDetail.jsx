import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Briefcase, Users, Eye, Clock,
  DollarSign, Globe, Building2, CheckCircle, Share2, Bookmark, Send
} from 'lucide-react';
import Navbar from '../../../components/Navbar/Navbar';
import Footer from '../../../components/Footer/Footer';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../api/axios';
import './JobDetail.css';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    api.get('/jobs/' + id)
      .then(r => setJob(r.data.job))
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleApply = async () => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'jobseeker') { setMsg({ text: 'Only job seekers can apply.', type: 'error' }); return; }
    setApplying(true);
    try {
      await api.post('/applications/apply/' + id, { coverLetter });
      setApplied(true); setShowApplyModal(false);
      setMsg({ text: 'Application submitted successfully!', type: 'success' });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to apply.', type: 'error' });
    } finally { setApplying(false); }
  };

  if (loading) return <><Navbar /><div className="loading-screen"><div className="spinner" /></div></>;
  if (!job) return null;

  const employer = job.employer || {};

  return (
    <div>
      <Navbar />
      <div className="job-detail">
        <div className="container">
          <Link to="/jobs" className="job-detail__back"><ArrowLeft size={16} /> Back to Jobs</Link>

          <div className="job-detail__layout">
            <div className="job-detail__main">
              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="job-detail__header">
                  <div className="job-detail__logo" style={{ background: `hsl(${(job.companyName?.[0]?.charCodeAt(0) * 37) % 360}, 65%, 50%)` }}>
                    {job.companyLogo
                      ? <img src={job.companyLogo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} />
                      : (job.companyName?.[0] || 'C')
                    }
                  </div>
                  <div>
                    <h1 className="job-detail__title">{job.title}</h1>
                    <p className="job-detail__company">{job.companyName}</p>
                    <div className="job-detail__badges">
                      <span className="badge badge-blue">{job.jobType}</span>
                      <span className="badge badge-green">{job.workMode}</span>
                      {job.experience && job.experience !== 'any' && <span className="badge badge-purple">{job.experience} level</span>}
                      {job.isFeatured && <span className="badge badge-amber">Featured</span>}
                    </div>
                  </div>
                </div>

                {msg.text && <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>{msg.text}</div>}

                <div className="job-detail__meta-row">
                  <div className="job-detail__meta-item"><MapPin size={14} /><span>{job.location}, {job.country}</span></div>
                  <div className="job-detail__meta-item">
                    <DollarSign size={14} />
                    <span>{job.salaryMin && job.salaryMax
                      ? `${job.currency} ${job.salaryMin.toLocaleString()} – ${job.salaryMax.toLocaleString()}/${job.salaryPeriod === 'monthly' ? 'mo' : 'yr'}`
                      : 'Not disclosed'}
                    </span>
                  </div>
                  <div className="job-detail__meta-item"><Users size={14} /><span>{job.applicantsCount || 0} applicants</span></div>
                  <div className="job-detail__meta-item"><Eye size={14} /><span>{job.views || 0} views</span></div>
                  {job.deadline && <div className="job-detail__meta-item"><Clock size={14} /><span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span></div>}
                </div>
              </div>

              <div className="card" style={{ marginBottom: '1rem' }}>
                <h2 className="job-detail__section-title">Job Description</h2>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '14px', whiteSpace: 'pre-wrap' }}>{job.description}</p>

                {job.requirements?.length > 0 && (
                  <>
                    <h2 className="job-detail__section-title" style={{ marginTop: '1.5rem' }}>Requirements</h2>
                    <ul className="job-detail__list">{job.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
                  </>
                )}
                {job.responsibilities?.length > 0 && (
                  <>
                    <h2 className="job-detail__section-title" style={{ marginTop: '1.5rem' }}>Responsibilities</h2>
                    <ul className="job-detail__list">{job.responsibilities.map((r, i) => <li key={i}>{r}</li>)}</ul>
                  </>
                )}
                {job.benefits?.length > 0 && (
                  <>
                    <h2 className="job-detail__section-title" style={{ marginTop: '1.5rem' }}>Benefits</h2>
                    <ul className="job-detail__list job-detail__list--green">{job.benefits.map((b, i) => <li key={i}>{b}</li>)}</ul>
                  </>
                )}
                {job.skills?.length > 0 && (
                  <>
                    <h2 className="job-detail__section-title" style={{ marginTop: '1.5rem' }}>Required Skills</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {job.skills.map(s => <span key={s} className="badge badge-blue">{s}</span>)}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="job-detail__sidebar">
              <div className="card" style={{ marginBottom: '1rem' }}>
                {applied
                  ? <div className="alert alert-success" style={{ margin: 0 }}><CheckCircle size={15} /> Applied Successfully!</div>
                  : user?.role === 'jobseeker'
                    ? <button className="btn btn-primary btn-full btn-lg" onClick={() => setShowApplyModal(true)}>
                        <Send size={16} /> Apply Now
                      </button>
                    : !user
                      ? <Link to="/login" className="btn btn-primary btn-full btn-lg" style={{ textAlign: 'center', justifyContent: 'center' }}>
                          Login to Apply
                        </Link>
                      : <div className="alert alert-info" style={{ margin: 0 }}>Only job seekers can apply.</div>
                }
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button className="btn btn-ghost btn-sm btn-full"><Bookmark size={14} /> Save</button>
                  <button className="btn btn-ghost btn-sm btn-full"><Share2 size={14} /> Share</button>
                </div>
              </div>

              <div className="card">
                <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '1rem' }}>About {job.companyName}</h3>
                {employer.companyDescription && <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: 1.7 }}>{employer.companyDescription}</p>}
                <div className="job-detail__company-info">
                  {employer.industry && <div><Building2 size={14} /><span>{employer.industry}</span></div>}
                  {employer.companySize && <div><Users size={14} /><span>{employer.companySize} employees</span></div>}
                  {employer.companyWebsite && <div><Globe size={14} /><a href={employer.companyWebsite} target="_blank" rel="noreferrer" style={{ color: 'var(--blue)' }}>Company Website</a></div>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showApplyModal && (
        <div className="job-detail__modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="job-detail__modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: '0.5rem' }}>Apply to {job.title}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{job.companyName}</p>
            <div className="form-group">
              <label className="form-label">Cover Letter (optional)</label>
              <textarea className="form-control" rows={5} placeholder="Tell the employer why you are a great fit..."
                value={coverLetter} onChange={e => setCoverLetter(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
              <button className="btn btn-ghost btn-full" onClick={() => setShowApplyModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-full" onClick={handleApply} disabled={applying}>
                {applying ? 'Submitting...' : <><Send size={15} /> Submit Application</>}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
