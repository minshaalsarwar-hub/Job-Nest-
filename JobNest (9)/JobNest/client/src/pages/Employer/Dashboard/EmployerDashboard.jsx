import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  LayoutDashboard, Briefcase, PlusCircle, ClipboardList,
  Building2, BarChart2, FileText, Trash2, Eye
} from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout/DashboardLayout';
import StatCard from '../../../components/StatCard/StatCard';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import './EmployerDashboard.css';

const NAV = [
  { key: 'overview',      label: 'Overview',        icon: <LayoutDashboard size={16} /> },
  { key: 'my-jobs',       label: 'My Jobs',          icon: <Briefcase size={16} /> },
  { key: 'post-job',      label: 'Post a Job',       icon: <PlusCircle size={16} /> },
  { key: 'applications',  label: 'Applications',     icon: <ClipboardList size={16} /> },
  { key: 'profile',       label: 'Company Profile',  icon: <Building2 size={16} /> },
];

const EMPTY_JOB = {
  title: '', description: '', category: 'Technology', location: '', country: '',
  jobType: 'full-time', workMode: 'on-site', experience: 'mid',
  salaryMin: '', salaryMax: '', currency: 'USD', salaryPeriod: 'monthly',
  skills: '', requirements: '', responsibilities: '', benefits: '', deadline: ''
};

const CURRENCIES = ['USD','EUR','GBP','CAD','AUD','PKR','INR','AED','SAR'];
const CATEGORIES  = ['Technology','Finance','Healthcare','Design','Marketing','Education','Engineering','Sales','Legal','Operations','Other'];

export default function EmployerDashboard() {
  const { tab = 'overview' } = useParams();
  const { user, updateUser } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobForm, setJobForm] = useState(EMPTY_JOB);
  const [posting, setPosting] = useState(false);
  const [postMsg, setPostMsg] = useState({ text: '', type: '' });
  const [profileForm, setProfileForm] = useState({
    companyName: user?.companyName || '', companyWebsite: user?.companyWebsite || '',
    companySize: user?.companySize || '', industry: user?.industry || '',
    companyDescription: user?.companyDescription || '', country: user?.country || ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.get('/jobs/my-jobs'),
        api.get('/applications/employer')
      ]);
      setJobs(jobsRes.data.jobs);
      setApplications(appsRes.data.applications);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handlePostJob = async (e) => {
    e.preventDefault(); setPosting(true); setPostMsg({ text: '', type: '' });
    try {
      const payload = {
        ...jobForm,
        skills: jobForm.skills.split(',').map(s => s.trim()).filter(Boolean),
        requirements: jobForm.requirements.split('\n').map(s => s.trim()).filter(Boolean),
        responsibilities: jobForm.responsibilities.split('\n').map(s => s.trim()).filter(Boolean),
        benefits: jobForm.benefits.split('\n').map(s => s.trim()).filter(Boolean),
        salaryMin: Number(jobForm.salaryMin) || 0,
        salaryMax: Number(jobForm.salaryMax) || 0,
      };
      await api.post('/jobs', payload);
      setPostMsg({ text: 'Job posted successfully!', type: 'success' });
      setJobForm(EMPTY_JOB); fetchAll();
    } catch (err) {
      setPostMsg({ text: err.response?.data?.error || 'Failed to post job.', type: 'error' });
    } finally { setPosting(false); }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    await api.delete('/jobs/' + id); fetchAll();
  };

  const updateStatus = async (appId, status) => {
    await api.put('/applications/' + appId + '/status', { status }); fetchAll();
  };

  const saveProfile = async (e) => {
    e.preventDefault(); setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', profileForm);
      updateUser(data.user); setProfileMsg('Profile updated successfully!');
    } catch { setProfileMsg('Failed to save.'); }
    finally { setSavingProfile(false); }
  };

  const chartData = (() => {
    const counts = {};
    applications.forEach(a => {
      const d = new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      counts[d] = (counts[d] || 0) + 1;
    });
    return Object.entries(counts).slice(-14).map(([date, count]) => ({ date, count }));
  })();

  const statusCounts = { pending: 0, reviewing: 0, shortlisted: 0, interview: 0, hired: 0, rejected: 0 };
  applications.forEach(a => { if (statusCounts[a.status] !== undefined) statusCounts[a.status]++; });

  const jobApps = selectedJob ? applications.filter(a => a.job?._id === selectedJob) : applications;

  return (
    <DashboardLayout navItems={NAV} basePath="/employer/dashboard" title="Employer Dashboard">

      {tab === 'overview' && (
        <div>
          <div className="edash__stats">
            <StatCard label="Active Jobs"     value={jobs.filter(j => j.status === 'active').length} icon={<Briefcase size={20} />}      color="blue"   change="Live listings"   changeType="neutral" />
            <StatCard label="Total Applicants" value={applications.length}                             icon={<ClipboardList size={20} />} color="purple" change="All received"    changeType="up" />
            <StatCard label="Shortlisted"      value={statusCounts.shortlisted}                        icon={<BarChart2 size={20} />}     color="amber"  change="Candidates"      changeType="neutral" />
            <StatCard label="Hired"            value={statusCounts.hired}                              icon={<Building2 size={20} />}    color="green"  change="Total hires"     changeType="up" />
          </div>

          <div className="edash__charts">
            <div className="edash__chart-card">
              <div className="edash__chart-title">Applications Received (Last 14 Days)</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="var(--purple)" radius={[4,4,0,0]} name="Applications" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="edash__chart-card">
              <div className="edash__chart-title">Application Pipeline</div>
              {Object.entries(statusCounts).map(([status, count]) => (
                <div key={status} className="edash__pipeline-row">
                  <span className="edash__pipeline-label">{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                  <div className="edash__pipeline-bar-wrap">
                    <div className="edash__pipeline-bar" style={{ width: applications.length ? (count / applications.length * 100) + '%' : '0%' }} />
                  </div>
                  <span className="edash__pipeline-count">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="edash__recent-card">
            <div className="edash__section-header"><span>Recent Applicants</span></div>
            {applications.slice(0, 5).map(a => (
              <div key={a._id} className="edash__applicant-row">
                <div className="edash__applicant-avatar">{a.applicant?.name?.[0]?.toUpperCase()}</div>
                <div className="edash__applicant-info">
                  <div className="edash__applicant-name">{a.applicant?.name}</div>
                  <div className="edash__applicant-job">{a.job?.title}</div>
                </div>
                <span className={`badge badge-${a.status === 'hired' ? 'green' : a.status === 'shortlisted' ? 'amber' : a.status === 'rejected' ? 'red' : 'blue'}`}>{a.status}</span>
              </div>
            ))}
            {applications.length === 0 && (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                No applications yet. Post a job to start receiving applications.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'my-jobs' && (
        <div className="edash__table-section">
          {loading ? <div className="flex-center" style={{ padding: '3rem' }}><div className="spinner" /></div> : (
            <div className="adash__table-wrap">
              <table className="adash__table">
                <thead><tr><th>Job Title</th><th>Type</th><th>Status</th><th>Applicants</th><th>Views</th><th>Posted</th><th>Actions</th></tr></thead>
                <tbody>
                  {jobs.map(j => (
                    <tr key={j._id}>
                      <td style={{ fontWeight: 500, fontSize: '13px' }}>{j.title}</td>
                      <td><span className="badge badge-blue">{j.jobType}</span></td>
                      <td><span className={`badge badge-${j.status === 'active' ? 'green' : 'amber'}`}>{j.status}</span></td>
                      <td style={{ fontSize: '13px' }}>{j.applicantsCount || 0}</td>
                      <td style={{ fontSize: '13px' }}>{j.views || 0}</td>
                      <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(j.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => deleteJob(j._id)}>
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {jobs.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No jobs posted yet.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'post-job' && (
        <div className="edash__form-card">
          <h2 className="edash__form-title">Post a New Job</h2>
          {postMsg.text && <div className={`alert alert-${postMsg.type === 'error' ? 'error' : 'success'}`}>{postMsg.text}</div>}
          <form onSubmit={handlePostJob}>
            <div className="edash__form-grid">
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Job Title *</label>
                <input className="form-control" placeholder="e.g. Senior React Developer" value={jobForm.title} onChange={e => setJobForm(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div className="form-group"><label className="form-label">Category *</label>
                <select className="form-control" value={jobForm.category} onChange={e => setJobForm(p => ({ ...p, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Job Type *</label>
                <select className="form-control" value={jobForm.jobType} onChange={e => setJobForm(p => ({ ...p, jobType: e.target.value }))}>
                  {['full-time','part-time','contract','internship','freelance'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Work Mode *</label>
                <select className="form-control" value={jobForm.workMode} onChange={e => setJobForm(p => ({ ...p, workMode: e.target.value }))}>
                  {['on-site','remote','hybrid'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Experience Level</label>
                <select className="form-control" value={jobForm.experience} onChange={e => setJobForm(p => ({ ...p, experience: e.target.value }))}>
                  {['entry','mid','senior','lead','any'].map(e => <option key={e}>{e}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Location / City *</label>
                <input className="form-control" placeholder="e.g. London" value={jobForm.location} onChange={e => setJobForm(p => ({ ...p, location: e.target.value }))} required />
              </div>
              <div className="form-group"><label className="form-label">Country *</label>
                <input className="form-control" placeholder="e.g. United Kingdom" value={jobForm.country} onChange={e => setJobForm(p => ({ ...p, country: e.target.value }))} required />
              </div>
              <div className="form-group"><label className="form-label">Currency</label>
                <select className="form-control" value={jobForm.currency} onChange={e => setJobForm(p => ({ ...p, currency: e.target.value }))}>
                  {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Salary Min</label>
                <input className="form-control" type="number" placeholder="e.g. 5000" value={jobForm.salaryMin} onChange={e => setJobForm(p => ({ ...p, salaryMin: e.target.value }))} />
              </div>
              <div className="form-group"><label className="form-label">Salary Max</label>
                <input className="form-control" type="number" placeholder="e.g. 8000" value={jobForm.salaryMax} onChange={e => setJobForm(p => ({ ...p, salaryMax: e.target.value }))} />
              </div>
              <div className="form-group"><label className="form-label">Salary Period</label>
                <select className="form-control" value={jobForm.salaryPeriod} onChange={e => setJobForm(p => ({ ...p, salaryPeriod: e.target.value }))}>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="hourly">Hourly</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Application Deadline</label>
                <input className="form-control" type="date" value={jobForm.deadline} onChange={e => setJobForm(p => ({ ...p, deadline: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Skills (comma-separated)</label>
                <input className="form-control" placeholder="React, Node.js, MongoDB" value={jobForm.skills} onChange={e => setJobForm(p => ({ ...p, skills: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Job Description *</label>
                <textarea className="form-control" rows={5} placeholder="Describe the role..." value={jobForm.description} onChange={e => setJobForm(p => ({ ...p, description: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Requirements (one per line)</label>
                <textarea className="form-control" rows={4} placeholder="5+ years React experience" value={jobForm.requirements} onChange={e => setJobForm(p => ({ ...p, requirements: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Responsibilities (one per line)</label>
                <textarea className="form-control" rows={4} placeholder="Lead frontend architecture" value={jobForm.responsibilities} onChange={e => setJobForm(p => ({ ...p, responsibilities: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Benefits (one per line)</label>
                <textarea className="form-control" rows={3} placeholder="Health insurance" value={jobForm.benefits} onChange={e => setJobForm(p => ({ ...p, benefits: e.target.value }))} />
              </div>
            </div>
            <button className="btn btn-primary btn-lg" type="submit" disabled={posting}>
              {posting ? 'Posting...' : 'Post Job'}
            </button>
          </form>
        </div>
      )}

      {tab === 'applications' && (
        <div>
          <div className="edash__job-filter">
            <span style={{ fontSize: '13px', fontWeight: 600 }}>Filter by job:</span>
            <button className={`btn btn-sm ${!selectedJob ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setSelectedJob(null)}>All</button>
            {jobs.map(j => (
              <button key={j._id} className={`btn btn-sm ${selectedJob === j._id ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setSelectedJob(j._id)}>{j.title}</button>
            ))}
          </div>
          <div className="edash__table-section">
            <div className="adash__table-wrap">
              <table className="adash__table">
                <thead><tr><th>Candidate</th><th>Email</th><th>Applied For</th><th>Applied</th><th>Status</th><th>Resume</th><th>Update Status</th></tr></thead>
                <tbody>
                  {jobApps.map(a => (
                    <tr key={a._id}>
                      <td><div className="adash__user-cell"><div className="adash__avatar">{a.applicant?.name?.[0]?.toUpperCase()}</div><span style={{ fontSize: '13px', fontWeight: 500 }}>{a.applicant?.name}</span></div></td>
                      <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{a.applicant?.email}</td>
                      <td style={{ fontSize: '12px' }}>{a.job?.title}</td>
                      <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                      <td><span className={`badge badge-${a.status === 'hired' ? 'green' : a.status === 'shortlisted' ? 'amber' : a.status === 'rejected' ? 'red' : 'blue'}`}>{a.status}</span></td>
                      <td>{a.applicant?.resume
                        ? <a href={a.applicant.resume} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline" style={{ fontSize: '11px', display: 'inline-flex', gap: '4px' }}><FileText size={12} /> CV</a>
                        : <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>None</span>}
                      </td>
                      <td>
                        <select className="form-control" style={{ padding: '4px 8px', fontSize: '12px', width: 'auto' }}
                          value={a.status} onChange={e => updateStatus(a._id, e.target.value)}>
                          {['pending','reviewing','shortlisted','interview','hired','rejected'].map(s => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {jobApps.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No applications yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="edash__form-card">
          <h2 className="edash__form-title">Company Profile</h2>
          {profileMsg && <div className="alert alert-success">{profileMsg}</div>}
          <form onSubmit={saveProfile}>
            <div className="edash__form-grid">
              <div className="form-group"><label className="form-label">Company Name</label>
                <input className="form-control" value={profileForm.companyName} onChange={e => setProfileForm(p => ({ ...p, companyName: e.target.value }))} />
              </div>
              <div className="form-group"><label className="form-label">Industry</label>
                <select className="form-control" value={profileForm.industry} onChange={e => setProfileForm(p => ({ ...p, industry: e.target.value }))}>
                  <option value="">Select industry</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Company Size</label>
                <select className="form-control" value={profileForm.companySize} onChange={e => setProfileForm(p => ({ ...p, companySize: e.target.value }))}>
                  <option value="">Select size</option>
                  {['1-10','11-50','51-200','201-500','500-1000','1000+'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Country</label>
                <input className="form-control" placeholder="e.g. United States" value={profileForm.country} onChange={e => setProfileForm(p => ({ ...p, country: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Website</label>
                <input className="form-control" placeholder="https://yourcompany.com" value={profileForm.companyWebsite} onChange={e => setProfileForm(p => ({ ...p, companyWebsite: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Company Description</label>
                <textarea className="form-control" rows={5} placeholder="Tell job seekers about your company..." value={profileForm.companyDescription} onChange={e => setProfileForm(p => ({ ...p, companyDescription: e.target.value }))} />
              </div>
            </div>
            <button className="btn btn-primary btn-lg" type="submit" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
