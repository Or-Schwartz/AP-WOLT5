import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateRegisterForm, isFormValid, validators } from '../utils/validation';
import BASE_URL from '../utils/api';
import './AuthPages.css';

const INITIAL_FIELDS = {
  username: '', password: '', confirmPassword: '',
  name: '', displayName: '', phone: '', address: '',
  profilePicture: '', role: '',
};
const INITIAL_ERRORS = Object.fromEntries(Object.keys(INITIAL_FIELDS).map(k => [k, null]));
const INITIAL_TOUCHED = Object.fromEntries(Object.keys(INITIAL_FIELDS).map(k => [k, false]));

export default function RegisterPage() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const [fields,       setFields]       = useState(INITIAL_FIELDS);
  const [errors,       setErrors]       = useState(INITIAL_ERRORS);
  const [touched,      setTouched]      = useState(INITIAL_TOUCHED);
  const [showPw,       setShowPw]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [serverError, setServerError] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  const fileInputRef = useRef(null);

  /* Per-field validator map for real-time feedback */
  const validateField = (name, value) => {
    if (name === 'confirmPassword') return validators.confirmPassword(value, fields.password);
    return validators[name] ? validators[name](value) : null;
  };

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setFields(prev => ({ ...prev, [field]: val }));
    if (touched[field]) {
      setErrors(prev => ({ ...prev, [field]: validateField(field, val) }));
    }
    // Re-validate confirmPassword when password changes
    if (field === 'password' && touched.confirmPassword) {
      setErrors(prev => ({
        ...prev,
        confirmPassword: validators.confirmPassword(fields.confirmPassword, val),
      }));
    }
    setServerError('');
  };

  const handleBlur = (field) => () => {
    setTouched(prev => ({ ...prev, [field]: true }));
    setErrors(prev => ({ ...prev, [field]: validateField(field, fields[field]) }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, profilePicture: 'File must be an image' }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, profilePicture: 'Image must be smaller than 2MB' }));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setImagePreview(base64);
      setFields(prev => ({ ...prev, profilePicture: base64 }));
      setTouched(prev => ({ ...prev, profilePicture: true }));
      setErrors(prev => ({ ...prev, profilePicture: null }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Mark all fields touched
    const allTouched = Object.fromEntries(Object.keys(INITIAL_FIELDS).map(k => [k, true]));
    setTouched(allTouched);
    const newErrors = validateRegisterForm(fields);
    setErrors(newErrors);
    if (!isFormValid(newErrors)) return;

    setLoading(true);
    setServerError('');

    try {
      const { confirmPassword, ...payload } = fields; // don't send confirmPassword to server

      const res = await fetch(`${BASE_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Registration failed. Please try again.');
        setLoading(false);
        return;
      }

      // Auto-login after registration
      const tokenRes = await fetch(`${BASE_URL}/api/tokens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fields.username, password: fields.password }),
      });
      const tokenData = await tokenRes.json();

      if (tokenRes.ok) {
        loginUser(tokenData.token, tokenData.user);
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch {
      setServerError('Could not connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) => {
    if (!touched[field]) return 'form-input';
    return `form-input ${errors[field] ? 'error' : 'success'}`;
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide card slide-up">
        <div className="auth-header">
          <div className="auth-logo">
            <span className="logo-dot-lg" />
            wolt
          </div>
          <h2 className="auth-title">Create account</h2>
          <p className="auth-subtitle">Join us — it only takes a minute</p>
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
          {/* Profile picture upload */}
          <div className="form-group">
            <label className="form-label">Profile picture *</label>
            <div className="image-upload-area" onClick={() => fileInputRef.current?.click()}>
              {imagePreview ? (
                <div className="image-preview-container">
                  <img src={imagePreview} alt="Preview" className="image-preview" />
                  <div className="image-overlay">
                    <span>Change photo</span>
                  </div>
                </div>
              ) : (
                <div className="image-placeholder">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
                  </svg>
                  <span>Click to upload photo</span>
                  <span className="image-hint">JPG, PNG — max 2MB</span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
            {touched.profilePicture && errors.profilePicture && (
              <span className="field-error">⚠ {errors.profilePicture}</span>
            )}
          </div>

          {/* Two-column grid for smaller fields */}
          <div className="form-grid-2">
            {/* Username */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-username">Username *</label>
              <input
                id="reg-username"
                type="text"
                className={inputClass('username')}
                placeholder="e.g. john_doe"
                value={fields.username}
                onChange={handleChange('username')}
                onBlur={handleBlur('username')}
                autoComplete="username"
              />
              {touched.username && errors.username && (
                <span className="field-error">⚠ {errors.username}</span>
              )}
              {!errors.username && (
                <span className="field-hint">Letters, numbers, underscores only</span>
              )}
            </div>

            {/* Display name */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-displayName">Display name *</label>
              <input
                id="reg-displayName"
                type="text"
                className={inputClass('displayName')}
                placeholder="How others see you"
                value={fields.displayName}
                onChange={handleChange('displayName')}
                onBlur={handleBlur('displayName')}
              />
              {touched.displayName && errors.displayName && (
                <span className="field-error">⚠ {errors.displayName}</span>
              )}
            </div>

            {/* Full name */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full name *</label>
              <input
                id="reg-name"
                type="text"
                className={inputClass('name')}
                placeholder="Your full name"
                value={fields.name}
                onChange={handleChange('name')}
                onBlur={handleBlur('name')}
                autoComplete="name"
              />
              {touched.name && errors.name && (
                <span className="field-error">⚠ {errors.name}</span>
              )}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Phone *</label>
              <input
                id="reg-phone"
                type="tel"
                className={inputClass('phone')}
                placeholder="+972 50 123 4567"
                value={fields.phone}
                onChange={handleChange('phone')}
                onBlur={handleBlur('phone')}
                autoComplete="tel"
              />
              {touched.phone && errors.phone && (
                <span className="field-error">⚠ {errors.phone}</span>
              )}
            </div>
          </div>

          {/* Address - full width */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-address">Delivery address *</label>
            <input
              id="reg-address"
              type="text"
              className={inputClass('address')}
              placeholder="123 Main St, City"
              value={fields.address}
              onChange={handleChange('address')}
              onBlur={handleBlur('address')}
              autoComplete="street-address"
            />
            {touched.address && errors.address && (
              <span className="field-error">⚠ {errors.address}</span>
            )}
          </div>

{/* Role selector */}
<div className="form-group">
  <label className="form-label">I am a *</label>
  <div className="role-selector">
    <button
      type="button"
      className={`role-option ${fields.role === 'customer' ? 'selected' : ''}`}
      onClick={() => {
        setFields(prev => ({ ...prev, role: 'customer' }));
        setTouched(prev => ({ ...prev, role: true }));
        setErrors(prev => ({ ...prev, role: null }));
      }}
    >
      <span className="role-icon">🛍️</span>
      <span className="role-label">Customer</span>
      <span className="role-desc">I want to order food</span>
    </button>
    <button
      type="button"
      className={`role-option ${fields.role === 'restaurant_owner' ? 'selected' : ''}`}
      onClick={() => {
        setFields(prev => ({ ...prev, role: 'restaurant_owner' }));
        setTouched(prev => ({ ...prev, role: true }));
        setErrors(prev => ({ ...prev, role: null }));
      }}
    >
      <span className="role-icon">🍽️</span>
      <span className="role-label">Restaurant Owner</span>
      <span className="role-desc">I want to list my restaurant</span>
    </button>
  </div>
  {touched.role && errors.role && (
    <span className="field-error">⚠ {errors.role}</span>
  )}
</div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">Password *</label>
            <div className="input-wrapper">
              <input
                id="reg-password"
                type={showPw ? 'text' : 'password'}
                className={inputClass('password')}
                placeholder="Minimum 8 characters"
                value={fields.password}
                onChange={handleChange('password')}
                onBlur={handleBlur('password')}
                autoComplete="new-password"
                style={{ paddingRight: '44px' }}
              />
              <button type="button" className="input-icon-btn" onClick={() => setShowPw(p => !p)} tabIndex={-1}>
                {showPw ? '🙈' : '👁'}
              </button>
            </div>
            {touched.password && errors.password ? (
              <span className="field-error">⚠ {errors.password}</span>
            ) : (
              <span className="field-hint">Min 8 chars, must include letters and numbers</span>
            )}
          </div>

          {/* Confirm password */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">Confirm password *</label>
            <div className="input-wrapper">
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                className={inputClass('confirmPassword')}
                placeholder="Repeat your password"
                value={fields.confirmPassword}
                onChange={handleChange('confirmPassword')}
                onBlur={handleBlur('confirmPassword')}
                autoComplete="new-password"
                style={{ paddingRight: '44px' }}
              />
              <button type="button" className="input-icon-btn" onClick={() => setShowConfirm(p => !p)} tabIndex={-1}>
                {showConfirm ? '🙈' : '👁'}
              </button>
            </div>
            {touched.confirmPassword && errors.confirmPassword && (
              <span className="field-error">⚠ {errors.confirmPassword}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
            style={{ marginTop: '8px', height: '48px', fontSize: '1rem' }}
          >
            {loading ? <span className="spinner" /> : 'Create account'}
          </button>
        </form>

        <div className="divider">or</div>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}