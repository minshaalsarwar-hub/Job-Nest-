import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Moon, Sun, LogOut, Menu, X, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import './DashboardLayout.css';

export default function DashboardLayout({ navItems, basePath, children, title }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { tab } = useParams();
  const [sideOpen, setSideOpen] = useState(false);
  const activeTab = tab || navItems[0]?.key;

  const isAdmin = user?.role === 'admin';

  // Pass isAdmin so logout redirects correctly
  const handleLogout = () => logout(isAdmin);

  const getInitials = (name = '') =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="dl">
      {sideOpen && <div className="dl__overlay" onClick={() => setSideOpen(false)} />}

      <aside className={`dl__sidebar ${sideOpen ? 'dl__sidebar--open' : ''}`}>
        <div className="dl__sidebar-header">
          {/* Admin: no clickable logo link (stays in admin panel) */}
          {isAdmin ? (
            <div className="dl__logo" style={{ cursor: 'default' }}>
              Job<span>Nest</span>
              <span style={{ fontSize: '11px', color: 'var(--red)', fontWeight: 600, marginLeft: '6px',
                background: 'var(--red-light)', padding: '2px 6px', borderRadius: '4px' }}>
                ADMIN
              </span>
            </div>
          ) : (
            <Link to="/" className="dl__logo">
              <div className="dl__logo-icon"><Briefcase size={14} strokeWidth={2.5} /></div>
              Job<span>Nest</span>
            </Link>
          )}
          <button className="dl__sidebar-close" onClick={() => setSideOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="dl__user-card">
          <div className="dl__avatar" style={{ background: isAdmin ? 'var(--red)' : 'var(--blue)' }}>
            {user?.avatar
              ? <img src={user.avatar} alt="" style={{ width:'100%', height:'100%', borderRadius:'50%', objectFit:'cover' }} />
              : getInitials(user?.name)
            }
          </div>
          <div>
            <div className="dl__user-name">{user?.name}</div>
            <div className="dl__user-role">
              {isAdmin ? 'Administrator' : user?.role === 'employer' ? 'Employer' : 'Job Seeker'}
            </div>
          </div>
        </div>

        <nav className="dl__nav">
          {navItems.map(item => (
            <Link
              key={item.key}
              to={`${basePath}/${item.key}`}
              className={`dl__nav-item ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => setSideOpen(false)}
            >
              <span className="dl__nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge > 0 && <span className="dl__nav-badge">{item.badge}</span>}
            </Link>
          ))}
        </nav>

        <div className="dl__sidebar-footer">
          <button className="dl__nav-item w-full" onClick={toggleTheme}>
            <span className="dl__nav-icon">
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </span>
            <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
          <button className="dl__nav-item danger w-full" onClick={handleLogout}>
            <span className="dl__nav-icon"><LogOut size={16} /></span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dl__main">
        <header className="dl__topbar">
          <button className="dl__hamburger" onClick={() => setSideOpen(true)}>
            <Menu size={20} />
          </button>
          <h1 className="dl__page-title">
            {title || navItems.find(n => n.key === activeTab)?.label || 'Dashboard'}
          </h1>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}>
            {/* Admin does not get a "Browse Jobs" link — they have no business on public pages */}
            {!isAdmin && (
              <Link to="/jobs" className="btn btn-ghost btn-sm hide-mobile">Browse Jobs</Link>
            )}
          </div>
        </header>
        <div className="dl__content">{children}</div>
      </div>
    </div>
  );
}
