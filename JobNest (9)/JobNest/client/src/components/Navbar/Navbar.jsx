import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Moon, Sun, LogOut, LayoutDashboard,
  PlusCircle, ChevronDown, Briefcase, User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const h = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // Admin never sees this navbar — they use their own dashboard sidebar
  if (user?.role === 'admin') return null;

  const getDashLink = () => {
    if (!user) return '/login';
    if (user.role === 'employer')  return '/employer/dashboard';
    if (user.role === 'jobseeker') return '/dashboard';
    return '/';
  };

  const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <nav className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo">
          <div className="navbar__logo-icon">
            <Briefcase size={16} strokeWidth={2.5} />
          </div>
          Job<span>Nest</span>
        </Link>

        <div className="navbar__links">
          <Link to="/"     className={`navbar__link ${pathname === '/' ? 'active' : ''}`}>Home</Link>
          <Link to="/jobs" className={`navbar__link ${pathname.startsWith('/jobs') ? 'active' : ''}`}>Find Jobs</Link>
        </div>

        <div className="navbar__right">
          <button className="navbar__theme-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          {!user ? (
            <>
              <Link to="/login"    className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          ) : (
            <div className="navbar__dropdown" ref={dropRef}>
              <button className="navbar__avatar-btn" onClick={() => setDropOpen(p => !p)}>
                <div className="navbar__avatar">
                  {user.avatar
                    ? <img src={user.avatar} alt="avatar" style={{ width:'100%', height:'100%', borderRadius:'50%', objectFit:'cover' }} />
                    : getInitials(user.name)
                  }
                </div>
                <ChevronDown size={14} style={{ color: 'var(--text-secondary)' }} />
              </button>

              {dropOpen && (
                <div className="navbar__dropdown-menu">
                  <div className="navbar__dropdown-header">
                    <div className="navbar__dropdown-name">{user.name}</div>
                    <div className="navbar__dropdown-role">{user.role}</div>
                  </div>
                  <Link to={getDashLink()} className="navbar__dropdown-item" onClick={() => setDropOpen(false)}>
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  {user.role === 'employer' && (
                    <Link to="/employer/dashboard/post-job" className="navbar__dropdown-item" onClick={() => setDropOpen(false)}>
                      <PlusCircle size={15} /> Post a Job
                    </Link>
                  )}
                  {user.role === 'jobseeker' && (
                    <Link to="/dashboard/profile" className="navbar__dropdown-item" onClick={() => setDropOpen(false)}>
                      <User size={15} /> My Profile
                    </Link>
                  )}
                  <div className="navbar__dropdown-divider" />
                  <button className="navbar__dropdown-item danger" onClick={() => logout(false)}>
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
