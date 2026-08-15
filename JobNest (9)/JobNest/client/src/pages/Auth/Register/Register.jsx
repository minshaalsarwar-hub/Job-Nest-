import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Globe, FileText, Bell, Gift, Search, Building2,
  Mail, ShieldCheck, RefreshCw, CheckCircle, AlertCircle, Loader
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../api/axios';
import '../Login/Login.css';
import './Register.css';

const STEPS = ['Role & Info', 'Verify Email', 'Set Password'];

export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'jobseeker', companyName: ''
  });

  // Email verification
  const [codeSent,      setCodeSent]      = useState(false);
  const [code,          setCode]          = useState(['', '', '', '', '']);
  const [emailVerified, setEmailVerified] = useState(false);
  const [sendingCode,   setSendingCode]   = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);

  // Separate visible-always error vs inside-code-section messages
  const [sendError,   setSendError]   = useState('');   // shown always in step 2
  const [verifyError, setVerifyError] = useState('');   // shown inside code section
  const [codeSuccess, setCodeSuccess] = useState('');

  const [formError,  setFormError]  = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setField = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // ── Step 1 → 2
  const goToVerify = () => {
    setFormError('');
    if (!form.name.trim())  return setFormError('Please enter your full name.');
    if (!form.email.trim()) return setFormError('Please enter your email address.');
    if (!/\S+@\S+\.\S+/.test(form.email))
      return setFormError('Please enter a valid email address.');
    if (form.role === 'employer' && !form.companyName.trim())
      return setFormError('Please enter your company name.');
    setSendError('');
    setStep(2);
  };

  // ── Send code
  const handleSendCode = async () => {
    setSendingCode(true);
    setSendError('');
    setVerifyError('');
    setCodeSuccess('');
    setCode(['', '', '', '', '']);
    try {
      const { data } = await api.post('/auth/send-code', {
        email: form.email.trim(),
        name:  form.name.trim()
      });
      setCodeSent(true);
      setCodeSuccess(data.message);
    } catch (err) {
      // Error shown OUTSIDE codeSent block — always visible
      setSendError(err.response?.data?.error || 'Failed to send code. Please check your internet connection.');
      setCodeSent(false);
    } finally {
      setSendingCode(false);
    }
  };

  // ── Code input — one digit per box
  const handleDigit = (i, val) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next  = [...code];
    next[i]     = digit;
    setCode(next);
    setVerifyError('');
    // Auto-focus next box
    if (digit && i < 4) {
      document.getElementById(`code-box-${i + 1}`)?.focus();
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !code[i] && i > 0) {
      document.getElementById(`code-box-${i - 1}`)?.focus();
    }
  };

  // ── Verify code
  const handleVerifyCode = async () => {
    const fullCode = code.join('');
    if (fullCode.length !== 5) return setVerifyError('Please enter all 5 digits.');
    setVerifyingCode(true);
    setVerifyError('');
    try {
      const { data } = await api.post('/auth/verify-code', {
        email: form.email.trim(),
        code:  fullCode
      });
      setEmailVerified(true);
      setCodeSuccess(data.message);
      setTimeout(() => setStep(3), 900);
    } catch (err) {
      setVerifyError(err.response?.data?.error || 'Invalid code. Please try again.');
    } finally {
      setVerifyingCode(false);
    }
  };

  // ── Paste handler
  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 5);
    if (!pasted) return;
    const next = ['', '', '', '', ''];
    pasted.split('').forEach((d, i) => { next[i] = d; });
    setCode(next);
    document.getElementById(`code-box-${Math.min(pasted.length, 4)}`)?.focus();
  };

  // ── Final submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!emailVerified) return setFormError('Please verify your email first.');
    if (form.password.length < 8) return setFormError('Password must be at least 8 characters.');
    if (form.password !== form.confirmPassword) return setFormError('Passwords do not match.');
    setSubmitting(true);
    try {
      const user = await register({
        name: form.name.trim(), email: form.email.trim(),
        password: form.password, role: form.role,
        companyName: form.companyName.trim()
      });
      if (user.role === 'employer') navigate('/employer/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setFormError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const codeComplete = code.join('').length === 5;

  return (
    <div className="auth-page">

      {/* ── Left Panel ── */}
      <div className="auth-page__left">
        <div className="auth-page__brand">
          <div className="auth-page__brand-logo">JobNest</div>
          <h2 className="auth-page__brand-tagline">Start Your Journey Today</h2>
          <p className="auth-page__brand-sub">
            Create your free account and unlock access to thousands of opportunities worldwide.
          </p>
          <div className="auth-page__features">
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><Globe size={14}/></div>Jobs in 190+ countries</div>
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><ShieldCheck size={14}/></div>Email verified accounts</div>
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><FileText size={14}/></div>Upload your resume</div>
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><Bell size={14}/></div>Real-time application updates</div>
            <div className="auth-page__feature"><div className="auth-page__feature-icon"><Gift size={14}/></div>Always free for job seekers</div>
          </div>
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="auth-page__right">
        <div className="auth-page__form-wrap">

          {/* Step indicator */}
          <div className="reg__steps">
            {STEPS.map((label, i) => (
              <div key={label} className={`reg__step ${step > i + 1 ? 'done' : step === i + 1 ? 'active' : ''}`}>
                <div className="reg__step-dot">
                  {step > i + 1 ? <CheckCircle size={13}/> : i + 1}
                </div>
                <span className="reg__step-label">{label}</span>
                {i < STEPS.length - 1 && <div className="reg__step-line"/>}
              </div>
            ))}
          </div>

          <h2 className="reg__title">
            {step === 1 && 'Create your account'}
            {step === 2 && 'Verify your email'}
            {step === 3 && 'Set your password'}
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            {step === 1 && <> Already have one? <Link to="/login" className="auth-page__link">Sign in</Link></>}
            {step === 2 && <>Code will be sent to <strong>{form.email}</strong></>}
            {step === 3 && 'Almost done — set a strong password.'}
          </p>

          {formError && (
            <div className="alert alert-error" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
              <AlertCircle size={15}/> {formError}
            </div>
          )}

          {/* ════════════ STEP 1 ════════════ */}
          {step === 1 && (
            <div>
              <div className="register__roles">
                <button type="button"
                  className={`register__role-btn ${form.role === 'jobseeker' ? 'active' : ''}`}
                  onClick={() => setField('role', 'jobseeker')}>
                  <Search size={24} strokeWidth={1.5} className="register__role-icon-svg"/>
                  <span className="register__role-label">Job Seeker</span>
                  <span className="register__role-sub">Find your dream job</span>
                </button>
                <button type="button"
                  className={`register__role-btn ${form.role === 'employer' ? 'active' : ''}`}
                  onClick={() => setField('role', 'employer')}>
                  <Building2 size={24} strokeWidth={1.5} className="register__role-icon-svg"/>
                  <span className="register__role-label">Employer</span>
                  <span className="register__role-sub">Hire top talent</span>
                </button>
              </div>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-control" placeholder="John Smith"
                  value={form.name} onChange={e => setField('name', e.target.value)}/>
              </div>

              {form.role === 'employer' && (
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input className="form-control" placeholder="Acme Inc."
                    value={form.companyName} onChange={e => setField('companyName', e.target.value)}/>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-control" type="email" placeholder="you@example.com"
                  value={form.email} onChange={e => setField('email', e.target.value)}/>
              </div>

              <button className="btn btn-primary btn-full btn-lg" onClick={goToVerify} type="button">
                Continue <Mail size={16}/>
              </button>
            </div>
          )}

          {/* ════════════ STEP 2 — EMAIL VERIFY ════════════ */}
          {step === 2 && (
            <div className="reg__verify">

              {emailVerified ? (
                <div className="reg__verified-msg">
                  <CheckCircle size={18}/> Email verified! Redirecting...
                </div>
              ) : (
                <>
                  {/* ── ALWAYS VISIBLE: send error ── */}
                  {sendError && (
                    <div className="alert alert-error"
                      style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '1rem', fontSize: '13px', lineHeight: '1.5' }}>
                      <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '2px' }}/>
                      <span>{sendError}</span>
                    </div>
                  )}

                  {/* ── Success after sending ── */}
                  {codeSuccess && !codeSent && (
                    <div className="alert alert-success"
                      style={{ fontSize: '13px', marginBottom: '1rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <CheckCircle size={13}/> {codeSuccess}
                    </div>
                  )}

                  {!codeSent ? (
                    /* ── Send Button Section ── */
                    <div className="reg__send-section">
                      <div className="reg__mail-icon"><Mail size={52} strokeWidth={1.5}/></div>
                      <p className="reg__verify-desc">
                        Click the button below to receive a <strong>5-digit verification code</strong> at your email address.
                      </p>
                      <button className="btn btn-primary btn-full btn-lg"
                        onClick={handleSendCode} disabled={sendingCode} type="button">
                        {sendingCode
                          ? <><Loader size={16} className="reg__spin"/> Sending...</>
                          : <><Mail size={16}/> Send Verification Code</>}
                      </button>
                    </div>
                  ) : (
                    /* ── Code Input Section ── */
                    <div className="reg__code-section">
                      <div className="alert alert-success"
                        style={{ fontSize: '13px', marginBottom: '1.25rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <CheckCircle size={13}/> Code sent! Check your inbox and spam folder.
                      </div>

                      {verifyError && (
                        <div className="alert alert-error"
                          style={{ fontSize: '13px', marginBottom: '1rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <AlertCircle size={13}/> {verifyError}
                        </div>
                      )}

                      <label className="form-label" style={{ display: 'block', marginBottom: '10px', textAlign: 'center' }}>
                        Enter the 5-digit code
                      </label>

                      {/* Individual digit boxes */}
                      <div className="reg__digit-row" onPaste={handlePaste}>
                        {code.map((digit, i) => (
                          <input
                            key={i}
                            id={`code-box-${i}`}
                            className={`reg__digit-box ${digit ? 'filled' : ''}`}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={e => handleDigit(i, e.target.value)}
                            onKeyDown={e => handleKeyDown(i, e)}
                            autoFocus={i === 0}
                          />
                        ))}
                      </div>

                      <button
                        className="btn btn-primary btn-full"
                        style={{ padding: '12px', marginTop: '1.25rem', fontSize: '15px' }}
                        onClick={handleVerifyCode}
                        disabled={verifyingCode || !codeComplete}
                        type="button">
                        {verifyingCode
                          ? <><Loader size={15} className="reg__spin"/> Verifying...</>
                          : <><ShieldCheck size={15}/> Verify Code</>}
                      </button>

                      <button className="reg__resend-btn"
                        onClick={handleSendCode} disabled={sendingCode} type="button">
                        {sendingCode
                          ? <><Loader size={13} className="reg__spin"/> Sending...</>
                          : <><RefreshCw size={13}/> Resend Code</>}
                      </button>
                    </div>
                  )}
                </>
              )}

              <button className="reg__back-btn"
                onClick={() => { setStep(1); setCodeSent(false); setCode(['','','','','']); setSendError(''); setCodeSuccess(''); }}
                type="button">
                ← Back
              </button>
            </div>
          )}

          {/* ════════════ STEP 3 — PASSWORD ════════════ */}
          {step === 3 && (
            <form onSubmit={handleSubmit}>
              <div className="reg__email-confirmed">
                <CheckCircle size={15} style={{ color: 'var(--green)', flexShrink: 0 }}/>
                <span><strong>{form.email}</strong> — verified</span>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-control" type="password" placeholder="Min. 8 characters"
                  value={form.password} onChange={e => setField('password', e.target.value)}
                  required autoFocus/>
                {form.password && (
                  <div className="reg__strength">
                    <div className={`reg__strength-bar ${form.password.length >= 12 ? 'strong' : form.password.length >= 8 ? 'medium' : 'weak'}`}/>
                    <span>{form.password.length >= 12 ? 'Strong' : form.password.length >= 8 ? 'Good' : 'Too short'}</span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input className="form-control" type="password" placeholder="Repeat password"
                  value={form.confirmPassword} onChange={e => setField('confirmPassword', e.target.value)} required/>
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <p style={{ fontSize: '12px', color: 'var(--red)', marginTop: '4px' }}>Passwords do not match</p>
                )}
              </div>

              <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={submitting}>
                {submitting
                  ? <><Loader size={16} className="reg__spin"/> Creating Account...</>
                  : <><CheckCircle size={16}/> Create {form.role === 'employer' ? 'Employer' : 'Job Seeker'} Account</>}
              </button>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '10px' }}>
                By registering, you agree to our Terms of Service and Privacy Policy.
              </p>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
