import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import Navbar from '../../components/Navbar/Navbar';

export default function NotFound() {
  return (
    <div>
      <Navbar />
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '72px', fontWeight: 800, color: 'var(--blue)', lineHeight: 1, marginBottom: '1rem' }}>404</div>
        <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '0.5rem' }}>Page Not Found</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '380px' }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/" className="btn btn-primary"><Home size={16} /> Go Home</Link>
          <Link to="/jobs" className="btn btn-outline"><Search size={16} /> Browse Jobs</Link>
        </div>
      </div>
    </div>
  );
}
