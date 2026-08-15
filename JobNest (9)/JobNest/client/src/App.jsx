import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Home               from './pages/Public/Home/Home';
import Jobs               from './pages/Public/Jobs/Jobs';
import JobDetail          from './pages/Public/JobDetail/JobDetail';
import Login              from './pages/Auth/Login/Login';
import Register           from './pages/Auth/Register/Register';
import AdminLogin         from './pages/Admin/AdminLogin/AdminLogin';
import AdminDashboard     from './pages/Admin/Dashboard/AdminDashboard';
import EmployerDashboard  from './pages/Employer/Dashboard/EmployerDashboard';
import JobSeekerDashboard from './pages/JobSeeker/Dashboard/JobSeekerDashboard';
import NotFound           from './pages/Public/NotFound';

const ADMIN = import.meta.env.VITE_ADMIN_PATH || '/admin-sunset-river';

const Spinner = () => (
  <div className="loading-screen"><div className="spinner" /></div>
);

// ─── ROUTE GUARDS ─────────────────────────────────────────────────────────────

// Public pages (/, /jobs, /jobs/:id)
// Admin logged in → redirect to admin dashboard (admin has no business on public pages)
// Everyone else → show page normally
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user?.role === 'admin') return <Navigate to={`${ADMIN}/dashboard`} replace />;
  return children;
};

// Login / Register — only for guests
// If already logged in → redirect to correct dashboard
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return children;
  if (user.role === 'admin')    return <Navigate to={`${ADMIN}/dashboard`} replace />;
  if (user.role === 'employer') return <Navigate to="/employer/dashboard" replace />;
  return <Navigate to="/dashboard" replace />;
};

// Employer / JobSeeker dashboards
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to={`${ADMIN}/dashboard`} replace />;
  if (role && user.role !== role) {
    return user.role === 'employer'
      ? <Navigate to="/employer/dashboard" replace />
      : <Navigate to="/dashboard" replace />;
  }
  return children;
};

// ─── ADMIN ROUTES — completely isolated ───────────────────────────────────────

// Admin login page at secret URL
// - Not logged in → show login form ✅
// - Admin already logged in → go to dashboard
// - Non-admin logged in → 404 (no hint that admin exists)
const AdminLoginRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return children;                                               // show form
  if (user.role === 'admin') return <Navigate to={`${ADMIN}/dashboard`} replace />;
  return <NotFound />;                                                      // non-admin → 404
};

// Admin dashboard — admin only
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user || user.role !== 'admin') return <NotFound />;
  return children;
};

// ─── ROUTES ───────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Routes>
      {/* Public — admin gets redirected to admin dashboard */}
      <Route path="/"         element={<PublicRoute><Home /></PublicRoute>} />
      <Route path="/jobs"     element={<PublicRoute><Jobs /></PublicRoute>} />
      <Route path="/jobs/:id" element={<PublicRoute><JobDetail /></PublicRoute>} />

      {/* Guest only */}
      <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

      {/* ══ ADMIN — secret URL, no public links anywhere ══ */}
      <Route path={ADMIN}
        element={<AdminLoginRoute><AdminLogin /></AdminLoginRoute>}
      />
      <Route path={`${ADMIN}/dashboard`}
        element={<AdminRoute><AdminDashboard /></AdminRoute>}
      />
      <Route path={`${ADMIN}/dashboard/:tab`}
        element={<AdminRoute><AdminDashboard /></AdminRoute>}
      />

      {/* Employer */}
      <Route path="/employer/dashboard"
        element={<ProtectedRoute role="employer"><EmployerDashboard /></ProtectedRoute>}
      />
      <Route path="/employer/dashboard/:tab"
        element={<ProtectedRoute role="employer"><EmployerDashboard /></ProtectedRoute>}
      />

      {/* Job Seeker */}
      <Route path="/dashboard"
        element={<ProtectedRoute role="jobseeker"><JobSeekerDashboard /></ProtectedRoute>}
      />
      <Route path="/dashboard/:tab"
        element={<ProtectedRoute role="jobseeker"><JobSeekerDashboard /></ProtectedRoute>}
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
