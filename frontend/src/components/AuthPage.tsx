import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DEMO_USER } from '../data/cakes';
import { AppPage, UserAccount } from '../types';
import { ShieldIcon, SparkIcon } from './Icons';

interface AuthPageProps {
  mode: 'login' | 'register';
  users: UserAccount[];
  onSwitchMode: (page: AppPage) => void;
  onLoginSuccess: (user: UserAccount) => void;
  onSignupSuccess: (user: UserAccount) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  users,
  onSwitchMode,
  onLoginSuccess,
  onSignupSuccess,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Pithampur');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!found) {
      setError('Invalid email or password. Try the 1-click Demo Login or register a new account.');
      return;
    }
    onLoginSuccess(found);
  };

  const handleRegister = (e: React.FormEvent) => {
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
      phone: phone.trim() || '9302232222',
      password,
      address: address.trim() || 'Housing Board Colony',
      city: city.trim() || 'Pithampur',
      postalCode: '454775',
      points: 100,
      createdAt: new Date().toISOString(),
    };
    onSignupSuccess(newUser);
  };

  return (
    <section className="section-block container">
      <div className="checkout-grid" style={{ alignItems: 'stretch' }}>
        {/* Left: Form Panel */}
        <motion.div
          key={mode}
          className="panel-card"
          style={{ padding: 'clamp(22px, 3.5vw, 36px)' }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <span className="eyebrow">
            <SparkIcon size={13} /> Apurva Cake Shop Member Portal
          </span>
          <h1 className="page-title" style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.5rem)', marginTop: 6 }}>
            {mode === 'login' ? 'Login to Your Account' : 'Create Your Account'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14.5, marginTop: 6, marginBottom: 20 }}>
            {mode === 'login'
              ? 'Sign in to check your saved Pithampur address, Sweet Points, PayPal orders, and live cake tracking.'
              : 'Register for faster ordering, live Google Maps order tracking, and 100 welcome Sweet Points.'}
          </p>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
              onClick={() => {
                setError(null);
                onSwitchMode('login');
              }}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'is-active' : ''}`}
              onClick={() => {
                setError(null);
                onSwitchMode('register');
              }}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="error-text" style={{ marginBottom: 16 }}>
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-field">
                <label htmlFor="page-login-email" className="field-label">
                  Email Address
                </label>
                <input
                  id="page-login-email"
                  type="email"
                  required
                  className="input-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="apurva@gmail.com"
                />
              </div>

              <div className="form-field">
                <label htmlFor="page-login-pass" className="field-label">
                  Password
                </label>
                <input
                  id="page-login-pass"
                  type="password"
                  required
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full btn-lg" style={{ marginTop: 6 }}>
                Login to Apurva Cake Shop
              </button>

              <button
                type="button"
                className="btn btn-soft btn-full"
                onClick={() => onLoginSuccess(DEMO_USER)}
              >
                1-Click Demo Login ({DEMO_USER.fullName} · {DEMO_USER.email})
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              <div className="form-field">
                <label htmlFor="page-reg-name" className="field-label">
                  Full Name
                </label>
                <input
                  id="page-reg-name"
                  type="text"
                  required
                  className="input-field"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Apurva Patil"
                />
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="page-reg-email" className="field-label">
                    Email Address
                  </label>
                  <input
                    id="page-reg-email"
                    type="email"
                    required
                    className="input-field"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="page-reg-phone" className="field-label">
                    Mobile Number
                  </label>
                  <input
                    id="page-reg-phone"
                    type="tel"
                    className="input-field"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9302232222"
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="page-reg-pass" className="field-label">
                    Password (6+ chars)
                  </label>
                  <input
                    id="page-reg-pass"
                    type="password"
                    required
                    className="input-field"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="page-reg-confirm" className="field-label">
                    Confirm Password
                  </label>
                  <input
                    id="page-reg-confirm"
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
                  <label htmlFor="page-reg-addr" className="field-label">
                    Delivery Address
                  </label>
                  <input
                    id="page-reg-addr"
                    type="text"
                    className="input-field"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Housing Board Colony"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="page-reg-city" className="field-label">
                    City
                  </label>
                  <input
                    id="page-reg-city"
                    type="text"
                    className="input-field"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Pithampur"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full btn-lg" style={{ marginTop: 6 }}>
                Register &amp; Claim 100 Sweet Points
              </button>
            </form>
          )}

          <div
            style={{
              marginTop: 18,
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
            <span>Protected customer accounts backed by Django SQLite API &amp; instant demo sync.</span>
          </div>
        </motion.div>

        {/* Right: Patisserie Visual Card */}
        <div
          className="panel-card"
          style={{
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <img
            src="/assets/cakes/chocolate-truffle.jpg"
            alt="Noir Belgian Chocolate Truffle at Apurva Cake Shop"
            style={{
              width: '100%',
              aspectRatio: '4 / 3',
              objectFit: 'cover',
              borderRadius: 14,
            }}
          />
          <div>
            <span className="badge badge-gold">Apurva Cake Shop · Pithampur</span>
            <h2 className="serif" style={{ fontSize: 24, marginTop: 8 }}>
              Sweet rewards with every slice
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.6 }}>
              Members earn Sweet Points on every PayPal, Card, or UPI cake order, save favorite
              delivery spots in Pithampur, and get instant live tracking from our oven to your door.
            </p>
            <div
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTop: '1px solid var(--border)',
                fontSize: 13.5,
                color: 'var(--text-secondary)',
              }}
            >
              <div><strong>Address:</strong> Housing Board Colony, Pithampur</div>
              <div style={{ marginTop: 3 }}>
                <strong>Call:</strong> <span className="mono">9302232222</span> ·{' '}
                <strong>Email:</strong> apurva@gmail.com
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
