import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, Lock, Zap, BarChart2, Briefcase } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'employer') navigate('/employer/dashboard');
      else navigate('/dashboard');
    } catch (err) { setError(err.response?.data?.error || 'Login failed. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__left">
        <div className="auth-page__brand">
          <div className="auth-page__brand-logo">
            <Briefcase size={22} strokeWidth={2.5} /> JobNest
          </div>
          <h2 className="auth-page__brand-tagline">Your Global Career Starts Here</h2>
          <p className="auth-page__brand-sub">Join millions of professionals finding jobs and hiring talent across 190+ countries.</p>
          <div className="auth-page__features">
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><Globe size={14} /></div>Worldwide job opportunities</div>
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><Lock size={14} /></div>Secure and private accounts</div>
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><Zap size={14} /></div>Apply in one click</div>
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><BarChart2 size={14} /></div>Track your applications live</div>
          </div>
          <div className="auth-page__stats">
            <div className="auth-page__stat"><strong>2M+</strong><span>Job Seekers</span></div>
            <div className="auth-page__stat"><strong>50K+</strong><span>Live Jobs</span></div>
            <div className="auth-page__stat"><strong>190+</strong><span>Countries</span></div>
          </div>
        </div>
      </div>
      <div className="auth-page__right">
        <div className="auth-page__form-wrap">
          <h2>Welcome back</h2>
          <p>No account? <Link to="/register" className="auth-page__link">Sign up free</Link></p>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-control" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" placeholder="Your password"
                value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            </div>
            <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
