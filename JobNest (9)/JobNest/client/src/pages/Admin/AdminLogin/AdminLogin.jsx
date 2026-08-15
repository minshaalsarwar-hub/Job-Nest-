import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Clock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import './AdminLogin.css';

const ADMIN = import.meta.env.VITE_ADMIN_PATH || '/admin-sunset-river';

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(form.email.trim(), form.password);
      // Success — navigate to admin dashboard
      navigate(`${ADMIN}/dashboard`, { replace: true });
    } catch (err) {
      // STAY on this page — never redirect to /login
      const msg = err.response?.data?.error;
      setError(msg || 'Login failed. Check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="admin-login__box">
        <div className="admin-login__icon">
          <ShieldCheck size={52} strokeWidth={1.5} />
        </div>
        <h1 className="admin-login__title">Admin Access</h1>
        <p className="admin-login__sub">Restricted area — authorised personnel only.</p>

        {error && (
          <div className="admin-login__error">
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">Admin Email</label>
            <input
              className="form-control"
              type="email"
              placeholder="admin@jobnest.com"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">Admin Password</label>
            <input
              className="form-control"
              type="password"
              placeholder="Admin password"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              required
            />
          </div>
          <button
            className="btn btn-primary btn-full"
            style={{ padding: '12px', marginTop: '4px', fontSize: '15px' }}
            type="submit"
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Access Admin Panel'}
          </button>
        </form>

        <div className="admin-login__footer">
          <span><Lock size={12} /> 256-bit encrypted</span>
          <span><Clock size={12} /> Session: 15 min</span>
        </div>
      </div>
    </div>
  );
}
