import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import {
  LayoutDashboard, Search, ClipboardList, Heart,
  FileText, User, Bell, Send, Eye, Star, Mic, Upload
} from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout/DashboardLayout';
import StatCard from '../../../components/StatCard/StatCard';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import './JobSeekerDashboard.css';

const NAV = [
  { key: 'overview',      label: 'Dashboard',        icon: <LayoutDashboard size={16} /> },
  { key: 'applications',  label: 'My Applications',  icon: <ClipboardList size={16} /> },
  { key: 'saved',         label: 'Saved Jobs',        icon: <Heart size={16} /> },
  { key: 'profile',       label: 'My Profile',        icon: <User size={16} /> },
  { key: 'resume',        label: 'Resume',            icon: <FileText size={16} /> },
];

const STATUS_COLORS = {
  pending: '#94a3b8', reviewing: '#2563eb',
  shortlisted: '#d97706', interview: '#7c3aed',
  hired: '#16a34a', rejected: '#dc2626'
};

export default function JobSeekerDashboard() {
  const { tab = 'overview' } = useParams();
  const { user, updateUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '', location: user?.location || '', country: user?.country || '',
    bio: user?.bio || '', experience: user?.experience || '',
    skills: user?.skills?.join(', ') || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeMsg, setResumeMsg] = useState('');

  useEffect(() => {
    api.get('/applications/my-applications')
      .then(r => setApplications(r.data.applications))
      .finally(() => setLoading(false));
  }, []);

  const chartData = (() => {
    const counts = {};
    applications.forEach(a => {
      const d = new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      counts[d] = (counts[d] || 0) + 1;
    });
    return Object.entries(counts).slice(-14).map(([date, count]) => ({ date, count }));
  })();

  const statusData = Object.entries(
    applications.reduce((acc, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc; }, {})
  ).map(([name, value]) => ({ name, value }));

  const saveProfile = async (e) => {
    e.preventDefault(); setSavingProfile(true);
    try {
      const payload = { ...profileForm, skills: profileForm.skills.split(',').map(s => s.trim()).filter(Boolean) };
      const { data } = await api.put('/users/profile', payload);
      updateUser(data.user); setProfileMsg('Profile updated successfully!');
    } catch { setProfileMsg('Failed to save.'); }
    finally { setSavingProfile(false); }
  };

  const uploadResume = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setResumeUploading(true); setResumeMsg('');
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const { data } = await api.post('/users/upload-resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser({ resume: data.resumeUrl }); setResumeMsg('Resume uploaded successfully!');
    } catch (err) { setResumeMsg(err.response?.data?.error || 'Upload failed.'); }
    finally { setResumeUploading(false); }
  };

  const withdrawApp = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    await api.delete('/applications/' + id + '/withdraw');
    setApplications(prev => prev.filter(a => a._id !== id));
  };

  const statusCount = (s) => applications.filter(a => a.status === s).length;

  return (
    <DashboardLayout navItems={NAV} basePath="/dashboard" title="My Dashboard">

      {tab === 'overview' && (
        <div>
          <div className="jsdash__welcome">
            <div>
              <h2 className="jsdash__welcome-name">Welcome back, {user?.name?.split(' ')[0]}!</h2>
              <p className="jsdash__welcome-sub">Keep applying — your next opportunity is just around the corner.</p>
            </div>
            <Link to="/jobs" className="btn btn-primary"><Search size={16} /> Browse Jobs</Link>
          </div>

          <div className="jsdash__stats">
            <StatCard label="Applied"     value={applications.length}        icon={<Send size={20} />}  color="blue"   change="Total applications" changeType="neutral" />
            <StatCard label="In Review"   value={statusCount('reviewing')}   icon={<Eye size={20} />}   color="amber"  change="Active"             changeType="up" />
            <StatCard label="Shortlisted" value={statusCount('shortlisted')} icon={<Star size={20} />}  color="green"  change="This month"         changeType="up" />
            <StatCard label="Interviews"  value={statusCount('interview')}   icon={<Mic size={20} />}   color="purple" change="Scheduled"          changeType="up" />
          </div>

          <div className="jsdash__charts">
            <div className="jsdash__chart-card">
              <div className="jsdash__chart-title">Application Activity</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="var(--green)" radius={[4,4,0,0]} name="Applications" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="jsdash__chart-card">
              <div className="jsdash__chart-title">Status Breakdown</div>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                      {statusData.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                    <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>No applications yet</div>
              )}
            </div>
          </div>

          <div className="jsdash__recent">
            <div className="jsdash__section-header">
              <span>Recent Applications</span>
              <Link to="/dashboard/applications" style={{ fontSize: '13px', color: 'var(--blue)' }}>View All</Link>
            </div>
            {applications.slice(0, 3).map(a => (
              <div key={a._id} className="jsdash__app-row">
                <div className="jsdash__app-logo" style={{ background: `hsl(${(a.job?.companyName?.[0]?.charCodeAt(0) * 37) % 360}, 65%, 50%)` }}>
                  {a.job?.companyName?.[0]?.toUpperCase()}
                </div>
                <div className="jsdash__app-info">
                  <div className="jsdash__app-title">{a.job?.title}</div>
                  <div className="jsdash__app-company">{a.job?.companyName} · {a.job?.location}</div>
                </div>
                <span className={`badge badge-${a.status === 'hired' ? 'green' : a.status === 'shortlisted' ? 'amber' : a.status === 'rejected' ? 'red' : 'blue'}`}>{a.status}</span>
              </div>
            ))}
            {applications.length === 0 && (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                No applications yet. <Link to="/jobs" style={{ color: 'var(--blue)' }}>Browse Jobs</Link>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'applications' && (
        <div className="jsdash__table-section">
          <div className="adash__table-wrap">
            <table className="adash__table">
              <thead><tr><th>Job</th><th>Company</th><th>Type</th><th>Applied</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {applications.map(a => (
                  <tr key={a._id}>
                    <td style={{ fontWeight: 500, fontSize: '13px' }}><Link to={'/jobs/' + a.job?._id} style={{ color: 'var(--blue)' }}>{a.job?.title}</Link></td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{a.job?.companyName}</td>
                    <td><span className="badge badge-blue">{a.job?.jobType}</span></td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td><span className={`badge badge-${a.status === 'hired' ? 'green' : a.status === 'shortlisted' ? 'amber' : a.status === 'rejected' ? 'red' : 'blue'}`}>{a.status}</span></td>
                    <td>{a.status === 'pending' && <button className="btn btn-sm btn-danger" onClick={() => withdrawApp(a._id)}>Withdraw</button>}</td>
                  </tr>
                ))}
                {applications.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No applications yet. <Link to="/jobs" style={{ color: 'var(--blue)' }}>Browse Jobs</Link>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'saved' && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <Heart size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Saved Jobs</h3>
          <p style={{ marginBottom: '1.5rem' }}>Save jobs while browsing to find them here easily.</p>
          <Link to="/jobs" className="btn btn-primary"><Search size={16} /> Browse Jobs</Link>
        </div>
      )}

      {tab === 'profile' && (
        <div className="jsdash__form-card">
          <h2 className="jsdash__form-title">My Profile</h2>
          {profileMsg && <div className="alert alert-success">{profileMsg}</div>}
          <form onSubmit={saveProfile}>
            <div className="jsdash__form-grid">
              <div className="form-group"><label className="form-label">Full Name</label>
                <input className="form-control" value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-group"><label className="form-label">Experience Level</label>
                <select className="form-control" value={profileForm.experience} onChange={e => setProfileForm(p => ({ ...p, experience: e.target.value }))}>
                  <option value="">Select...</option>
                  {['Entry Level','Mid Level','Senior','Lead','Executive'].map(e => <option key={e}>{e}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">City / Location</label>
                <input className="form-control" placeholder="e.g. New York" value={profileForm.location} onChange={e => setProfileForm(p => ({ ...p, location: e.target.value }))} />
              </div>
              <div className="form-group"><label className="form-label">Country</label>
                <input className="form-control" placeholder="e.g. United States" value={profileForm.country} onChange={e => setProfileForm(p => ({ ...p, country: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Skills (comma-separated)</label>
                <input className="form-control" placeholder="React, JavaScript, Node.js" value={profileForm.skills} onChange={e => setProfileForm(p => ({ ...p, skills: e.target.value }))} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Bio</label>
                <textarea className="form-control" rows={4} placeholder="Tell employers about yourself..." value={profileForm.bio} onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))} />
              </div>
            </div>
            <button className="btn btn-primary btn-lg" type="submit" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {tab === 'resume' && (
        <div className="jsdash__form-card">
          <h2 className="jsdash__form-title">My Resume</h2>
          <div className="jsdash__resume-box">
            <FileText size={48} style={{ margin: '0 auto 1rem', opacity: 0.35, color: 'var(--blue)' }} />
            {user?.resume
              ? <><p style={{ color: 'var(--green)', fontWeight: 500, marginBottom: '1rem' }}>Resume uploaded</p>
                  <a href={user.resume} target="_blank" rel="noreferrer" className="btn btn-outline"><Eye size={15} /> View Current Resume</a></>
              : <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No resume uploaded yet.</p>
            }
            {resumeMsg && <div className={`alert ${resumeMsg.includes('successfully') ? 'alert-success' : 'alert-error'}`} style={{ marginTop: '1rem' }}>{resumeMsg}</div>}
            <label className="btn btn-primary" style={{ marginTop: '1rem', cursor: 'pointer', display: 'inline-flex', gap: '6px' }}>
              <Upload size={16} /> {resumeUploading ? 'Uploading...' : user?.resume ? 'Replace Resume' : 'Upload Resume (PDF)'}
              <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={uploadResume} disabled={resumeUploading} />
            </label>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.75rem' }}>PDF format · Max 5MB</p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
