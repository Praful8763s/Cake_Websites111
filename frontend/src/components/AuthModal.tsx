import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DEMO_USER } from '../data/cakes';
import { UserAccount } from '../types';
import { CloseIcon, ShieldIcon, SparkIcon } from './Icons';

interface AuthModalProps {
  initialMode: 'login' | 'signup';
  users: UserAccount[];
  onClose: () => void;
  onLoginSuccess: (user: UserAccount) => void;
  onSignupSuccess: (user: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode,
  users,
  onClose,
  onLoginSuccess,
  onSignupSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!found) {
      setError('Invalid email or password. Try the 1-click Demo Account below or sign up.');
      return;
    }
    onLoginSuccess(found);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      setError('An account with this email already exists. Please log in instead.');
      return;
    }

    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: cleanEmail,
      phone: phone.trim() || '+1 (415) 555-0100',
      password,
      address: address.trim(),
      city: city.trim(),
      postalCode: '',
      points: 100,
      createdAt: new Date().toISOString(),
    };
    onSignupSuccess(newUser);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="modal-card modal-card-sm"
        style={{ padding: 28 }}
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24 }}
      >
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={onClose}
          aria-label="Close authentication modal"
        >
          <CloseIcon size={18} />
        </button>

        <span className="eyebrow">
          <SparkIcon size={13} /> Apurva Cake Shop Club
        </span>
        <h2 id="auth-modal-title" className="serif" style={{ fontSize: 28, marginTop: 4 }}>
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4, marginBottom: 18 }}>
          {mode === 'login'
            ? 'Sign in to access saved delivery addresses, Sweet Points, and live orders.'
            : 'Sign up today and earn 100 welcome Sweet Points toward your first celebration cake.'}
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            Log In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`auth-tab ${mode === 'signup' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="error-text" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div className="form-field">
              <label htmlFor="login-email" className="field-label">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="apurva@gmail.com"
              />
            </div>

            <div className="form-field">
              <label htmlFor="login-pass" className="field-label">
                Password
              </label>
              <input
                id="login-pass"
                type="password"
                required
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" style={{ marginTop: 4 }}>
              Log In to Account
            </button>

            <button
              type="button"
              className="btn btn-soft btn-full"
              onClick={() => onLoginSuccess(DEMO_USER)}
            >
              1-Click Demo Login ({DEMO_USER.fullName})
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="form-field">
              <label htmlFor="signup-name" className="field-label">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                className="input-field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Maya Kapoor"
              />
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="signup-email" className="field-label">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  className="input-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maya@example.com"
                />
              </div>

              <div className="form-field">
                <label htmlFor="signup-phone" className="field-label">
                  Phone Number
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  className="input-field"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-5678"
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="signup-pass" className="field-label">
                  Password (6+ chars)
                </label>
                <input
                  id="signup-pass"
                  type="password"
                  required
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <div className="form-field">
                <label htmlFor="signup-confirm" className="field-label">
                  Confirm Password
                </label>
                <input
                  id="signup-confirm"
                  type="password"
                  required
                  className="input-field"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="signup-address" className="field-label">
                  Street Address (Optional)
                </label>
                <input
                  id="signup-address"
                  type="text"
                  className="input-field"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Housing Board Colony"
                />
              </div>
              <div className="form-field">
                <label htmlFor="signup-city" className="field-label">
                  City
                </label>
                <input
                  id="signup-city"
                  type="text"
                  className="input-field"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Pithampur"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" style={{ marginTop: 4 }}>
              Create Account &amp; Earn 100 Points
            </button>
          </form>
        )}

        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12.5,
            color: 'var(--text-muted)',
          }}
        >
          <ShieldIcon size={15} />
          <span>Synced with Django SQLite API when running locally, plus instant browser demo mode.</span>
        </div>
      </motion.div>
    </div>
  );
};
