import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  LayoutDashboard, Users, Briefcase, ClipboardList,
  ShieldCheck, TrendingUp, CheckCircle, XCircle, Star, Trash2, UserX, UserCheck
} from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout/DashboardLayout';
import StatCard from '../../../components/StatCard/StatCard';
import api from '../../../api/axios';
import './AdminDashboard.css';

const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || '/admin-sunset-river';
const PIE_COLORS = ['#2563eb', '#7c3aed', '#16a34a'];

const NAV = [
  { key: 'overview',      label: 'Overview',      icon: <LayoutDashboard size={16} /> },
  { key: 'users',         label: 'Users',          icon: <Users size={16} /> },
  { key: 'jobs',          label: 'Job Listings',   icon: <Briefcase size={16} /> },
  { key: 'applications',  label: 'Applications',   icon: <ClipboardList size={16} /> },
];

export default function AdminDashboard() {
  const { tab = 'overview' } = useParams();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('');
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatus, setJobStatus] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const fetchStats = async (p = period) => {
    try { const { data } = await api.get('/admin/stats?period=' + p); setStats(data); } catch {}
  };
  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (userSearch) params.set('search', userSearch);
      if (userRole) params.set('role', userRole);
      const { data } = await api.get('/admin/users?' + params.toString());
      setUsers(data.users);
    } catch {}
  };
  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      if (jobSearch) params.set('search', jobSearch);
      if (jobStatus) params.set('status', jobStatus);
      const { data } = await api.get('/admin/jobs?' + params.toString());
      setJobs(data.jobs);
    } catch {}
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchStats(), fetchUsers(), fetchJobs()]).finally(() => setLoading(false));
  }, []);
  useEffect(() => { fetchUsers(); }, [userSearch, userRole]);
  useEffect(() => { fetchJobs(); }, [jobSearch, jobStatus]);

  const handlePeriod = (p) => { setPeriod(p); fetchStats(p); };

  const toggleUser = async (id) => {
    try { const { data } = await api.put('/admin/users/' + id + '/toggle'); setActionMsg(data.message); fetchUsers(); }
    catch { setActionMsg('Action failed.'); }
  };
  const deleteUser = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return;
    try { await api.delete('/admin/users/' + id); setActionMsg('User deleted.'); fetchUsers(); }
    catch { setActionMsg('Delete failed.'); }
  };
  const updateJob = async (id, update) => {
    try { await api.put('/admin/jobs/' + id, update); setActionMsg('Job updated.'); fetchJobs(); }
    catch { setActionMsg('Update failed.'); }
  };
  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try { await api.delete('/admin/jobs/' + id); setActionMsg('Job deleted.'); fetchJobs(); }
    catch { setActionMsg('Delete failed.'); }
  };

  const t = stats?.totals || {};
  const charts = stats?.charts || {};
  const pieData = [
    { name: 'Job Seekers', value: t.totalSeekers || 0 },
    { name: 'Employers',   value: t.totalEmployers || 0 },
    { name: 'Admins',      value: 1 },
  ];

  return (
    <DashboardLayout navItems={NAV} basePath={ADMIN_PATH + '/dashboard'} title="Admin Panel">
      {actionMsg && (
        <div className="alert alert-success" style={{ marginBottom: '1rem', cursor: 'pointer' }} onClick={() => setActionMsg('')}>
          {actionMsg} — click to dismiss
        </div>
      )}

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="adash">
          <div className="adash__stats">
            <StatCard label="Total Users"   value={(t.totalUsers || 0).toLocaleString()}       icon={<Users size={20} />}     color="blue"   change="Registered users"  changeType="neutral" />
            <StatCard label="Active Jobs"   value={(t.activeJobs || 0).toLocaleString()}        icon={<Briefcase size={20} />} color="green"  change="Live listings"     changeType="up" />
            <StatCard label="Applications"  value={(t.totalApplications || 0).toLocaleString()} icon={<ClipboardList size={20} />} color="purple" change="Total submitted" changeType="up" />
            <StatCard label="Employers"     value={(t.totalEmployers || 0).toLocaleString()}    icon={<ShieldCheck size={20} />} color="amber" change="Companies"         changeType="neutral" />
          </div>

          <div className="adash__charts">
            <div className="adash__chart-card">
              <div className="adash__chart-header">
                <span className="adash__chart-title">User Registrations</span>
                <div className="adash__period-btns">
                  {['daily','monthly','yearly'].map(p => (
                    <button key={p} className={`adash__period-btn ${period === p ? 'active' : ''}`} onClick={() => handlePeriod(p)}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={charts.userRegistrations || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="_id" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="var(--blue)" radius={[4,4,0,0]} name="Users" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="adash__chart-card">
              <div className="adash__chart-header"><span className="adash__chart-title">User Distribution</span></div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="adash__chart-card" style={{ marginTop: '1rem' }}>
            <div className="adash__chart-header"><span className="adash__chart-title">Applications Over Time</span></div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={charts.applications || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="_id" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="count" stroke="var(--purple)" strokeWidth={2} dot={{ r: 3 }} name="Applications" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="adash__chart-card" style={{ marginTop: '1rem' }}>
            <div className="adash__chart-header"><span className="adash__chart-title">Jobs Posted Over Time</span></div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={charts.jobsPosted || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="_id" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="var(--green)" radius={[4,4,0,0]} name="Jobs" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="adash__table-section">
          <div className="adash__table-toolbar">
            <input className="form-control" placeholder="Search users..." style={{ maxWidth: '260px' }}
              value={userSearch} onChange={e => setUserSearch(e.target.value)} />
            <select className="form-control" style={{ maxWidth: '160px' }} value={userRole} onChange={e => setUserRole(e.target.value)}>
              <option value="">All Roles</option>
              <option value="jobseeker">Job Seekers</option>
              <option value="employer">Employers</option>
            </select>
          </div>
          <div className="adash__table-wrap">
            <table className="adash__table">
              <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td><div className="adash__user-cell"><div className="adash__avatar">{u.name?.[0]?.toUpperCase()}</div><span>{u.name}</span></div></td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td><span className={`badge badge-${u.role === 'employer' ? 'purple' : 'blue'}`}>{u.role}</span></td>
                    <td><span className={`badge badge-${u.isActive ? 'green' : 'red'}`}>{u.isActive ? 'Active' : 'Suspended'}</span></td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => toggleUser(u._id)} title={u.isActive ? 'Suspend' : 'Activate'}>
                          {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                          {u.isActive ? ' Suspend' : ' Activate'}
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => deleteUser(u._id)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No users found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* JOBS */}
      {tab === 'jobs' && (
        <div className="adash__table-section">
          <div className="adash__table-toolbar">
            <input className="form-control" placeholder="Search jobs..." style={{ maxWidth: '260px' }}
              value={jobSearch} onChange={e => setJobSearch(e.target.value)} />
            <select className="form-control" style={{ maxWidth: '160px' }} value={jobStatus} onChange={e => setJobStatus(e.target.value)}>
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div className="adash__table-wrap">
            <table className="adash__table">
              <thead><tr><th>Job Title</th><th>Company</th><th>Status</th><th>Featured</th><th>Posted</th><th>Actions</th></tr></thead>
              <tbody>
                {jobs.map(j => (
                  <tr key={j._id}>
                    <td style={{ fontWeight: 500, fontSize: '13px' }}>{j.title}</td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{j.companyName}</td>
                    <td><span className={`badge badge-${j.status === 'active' ? 'green' : j.status === 'pending' ? 'amber' : 'red'}`}>{j.status}</span></td>
                    <td><span className={`badge badge-${j.isFeatured ? 'amber' : 'blue'}`}>{j.isFeatured ? 'Yes' : 'No'}</span></td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(j.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {j.status !== 'active' && (
                          <button className="btn btn-sm btn-success" onClick={() => updateJob(j._id, { status: 'active' })}>
                            <CheckCircle size={13} /> Approve
                          </button>
                        )}
                        {j.status === 'active' && (
                          <button className="btn btn-sm btn-danger" onClick={() => updateJob(j._id, { status: 'rejected' })}>
                            <XCircle size={13} /> Reject
                          </button>
                        )}
                        <button className="btn btn-sm btn-ghost" onClick={() => updateJob(j._id, { isFeatured: !j.isFeatured })}>
                          <Star size={13} /> {j.isFeatured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => deleteJob(j._id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {jobs.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No jobs found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'applications' && (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <ClipboardList size={48} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Applications Management</h3>
          <p>All applications are managed through the Jobs and Users sections above.</p>
        </div>
      )}
    </DashboardLayout>
  );
}
