import { Link } from 'react-router-dom';
import { Briefcase, Linkedin, Twitter, Facebook } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <div className="footer__logo">
              <Briefcase size={18} strokeWidth={2.5} style={{ color: 'var(--blue)' }} />
              Job<span>Nest</span>
            </div>
            <p className="footer__desc">
              Connecting talent with opportunity — worldwide. Find your dream job or hire the best talent across the globe.
            </p>
            <div className="footer__socials">
              <a href="#" className="footer__social" aria-label="LinkedIn"><Linkedin size={15} /></a>
              <a href="#" className="footer__social" aria-label="Twitter"><Twitter size={15} /></a>
              <a href="#" className="footer__social" aria-label="Facebook"><Facebook size={15} /></a>
            </div>
          </div>

          <div className="footer__col">
            <h4>For Job Seekers</h4>
            <Link to="/jobs">Browse Jobs</Link>
            <Link to="/register">Create Profile</Link>
            <Link to="/jobs?workMode=remote">Remote Jobs</Link>
            <Link to="/login">Sign In</Link>
          </div>

          <div className="footer__col">
            <h4>For Employers</h4>
            <Link to="/register">Post a Job</Link>
            <Link to="/login">Employer Login</Link>
            <a href="#">Pricing</a>
            <a href="#">How It Works</a>
          </div>

          <div className="footer__col">
            <h4>Company</h4>
            <a href="#">About Us</a>
            <a href="#">Careers</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact</a>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} JobNest Inc. All rights reserved. — Global Job Portal</p>
        </div>
      </div>
    </footer>
  );
}
