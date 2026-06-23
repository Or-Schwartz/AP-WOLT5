import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm, isFormValid } from '../utils/validation';
import BASE_URL from '../utils/api';
import './AuthPages.css';

export default function LoginPage() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [fields, setFields] = useState({ username: '', password: '' });
  const [errors,  setErrors]  = useState({ username: null, password: null });
  const [touched, setTouched] = useState({ username: false, password: false });
  const [showPw,  setShowPw]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const usernameRef = useRef(null);
  const passwordRef = useRef(null);

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setFields(prev => ({ ...prev, [field]: val }));
    if (touched[field]) {
      const newErrors = validateLoginForm({ ...fields, [field]: val });
      setErrors(prev => ({ ...prev, [field]: newErrors[field] }));
    }
    setServerError('');
  };

  const handleBlur = (field) => () => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const newErrors = validateLoginForm(fields);
    setErrors(prev => ({ ...prev, [field]: newErrors[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ username: true, password: true });
    const newErrors = validateLoginForm(fields);
    setErrors(newErrors);
    if (!isFormValid(newErrors)) return;

    setLoading(true);
    setServerError('');

    try {
      const res = await fetch(`${BASE_URL}/api/tokens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fields.username, password: fields.password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Invalid username or password');
        setLoading(false);
        return;
      }

      const { token, user } = data;
      loginUser(token, user);
      navigate(redirectTo, { replace: true });

    } catch {
      setServerError('Could not connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card slide-up">
        <div className="auth-header">
          <div className="auth-logo">
            <span className="logo-dot-lg" />
            wolt
          </div>
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>

        {serverError && (
          <div className="alert alert-error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="username">Username</label>
            <div className="input-wrapper">
              <input
                ref={usernameRef}
                id="username"
                type="text"
                className={`form-input ${touched.username && errors.username ? 'error' : touched.username && !errors.username ? 'success' : ''}`}
                placeholder="Enter your username"
                value={fields.username}
                onChange={handleChange('username')}
                onBlur={handleBlur('username')}
                autoComplete="username"
              />
              {touched.username && !errors.username && (
                <span className="input-icon" style={{ color: 'var(--success)' }}>✓</span>
              )}
            </div>
            {touched.username && errors.username && (
              <span className="field-error">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12" stroke="white" strokeWidth="2"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="white" strokeWidth="2"/></svg>
                {errors.username}
              </span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div className="input-wrapper">
              <input
                ref={passwordRef}
                id="password"
                type={showPw ? 'text' : 'password'}
                className={`form-input ${touched.password && errors.password ? 'error' : ''}`}
                placeholder="Enter your password"
                value={fields.password}
                onChange={handleChange('password')}
                onBlur={handleBlur('password')}
                autoComplete="current-password"
                style={{ paddingRight: '44px' }}
              />
              <button
                type="button"
                className="input-icon-btn"
                onClick={() => setShowPw(p => !p)}
                tabIndex={-1}
              >
                {showPw ? '🙈' : '👁'}
              </button>
            </div>
            {touched.password && errors.password && (
              <span className="field-error">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12" stroke="white" strokeWidth="2"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="white" strokeWidth="2"/></svg>
                {errors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
            style={{ marginTop: '8px', height: '48px', fontSize: '1rem' }}
          >
            {loading ? <span className="spinner" /> : 'Sign in'}
          </button>
        </form>

        <div className="divider">or</div>

        <p className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}