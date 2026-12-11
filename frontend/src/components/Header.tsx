import React from 'react';
import { AppPage, UserAccount } from '../types';
import { BagIcon, CakeLogoIcon, IndiaFlagIcon, MoonIcon, SunIcon, TruckIcon, UserIcon } from './Icons';

interface HeaderProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  cartCount: number;
  onOpenBag: () => void;
  user: UserAccount | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  cartCount,
  onOpenBag,
  user,
  theme,
  onToggleTheme,
}) => {
  const initials = user
    ? user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';

  return (
    <header className="site-header">
      {/* Indian Tricolor Accent Bar (Saffron · White · India Green) */}
      <div className="india-tricolor-bar" aria-hidden="true">
        <span className="tricolor-saffron" />
        <span className="tricolor-white" />
        <span className="tricolor-green" />
      </div>

      <div className="container header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onNavigate('home')}
          aria-label="Apurva Cake Shop Home"
        >
          <span className="brand-emblem">
            <CakeLogoIcon size={20} />
          </span>
          <span>
            <span className="brand-name" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              Apurva Cake Shop
              <IndiaFlagIcon width={20} height={13} />
            </span>
            <span className="brand-tag">By Apurva Patil · Pithampur, India</span>
          </span>
        </button>

        <nav className="header-nav" aria-label="Primary Navigation">
          <button
            type="button"
            className={`nav-item ${currentPage === 'home' ? 'is-active' : ''}`}
            onClick={() => onNavigate('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={`nav-item ${currentPage === 'about' ? 'is-active' : ''}`}
            onClick={() => onNavigate('about')}
          >
            About
          </button>
          <button
            type="button"
            className={`nav-item ${
              currentPage === 'cakes' || currentPage === 'checkout' ? 'is-active' : ''
            }`}
            onClick={() => onNavigate('cakes')}
          >
            Order
          </button>
          <button
            type="button"
            className={`nav-item ${currentPage === 'track' ? 'is-active' : ''}`}
            onClick={() => onNavigate('track')}
          >
            <TruckIcon size={15} />
            Tracking
          </button>
          {!user ? (
            <button
              type="button"
              className={`nav-item ${currentPage === 'register' ? 'is-active' : ''}`}
              onClick={() => onNavigate('register')}
            >
              Register
            </button>
          ) : (
            <button
              type="button"
              className={`nav-item ${currentPage === 'account' ? 'is-active' : ''}`}
              onClick={() => onNavigate('account')}
            >
              My Account
            </button>
          )}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
          </button>

          {user ? (
            <button
              type="button"
              className="user-pill"
              onClick={() => onNavigate('account')}
              aria-label="Open customer account"
            >
              <span className="user-avatar">{initials}</span>
              <span className="user-pill-name">{user.fullName.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              className={`btn btn-sm ${currentPage === 'login' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onNavigate('login')}
            >
              <UserIcon size={15} />
              <span>Login</span>
            </button>
          )}

          <button
            type="button"
            className="bag-btn"
            onClick={onOpenBag}
            aria-label="Open order bag"
          >
            <BagIcon size={17} />
            <span className="bag-btn-label">Bag</span>
            <span className="bag-pill-count">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* Compact scrollable nav bar on mobile (single Login in header actions above) */}
      <nav className="mobile-nav-bar" aria-label="Mobile Navigation">
        <button
          type="button"
          className={`nav-item ${currentPage === 'home' ? 'is-active' : ''}`}
          onClick={() => onNavigate('home')}
        >
          Home
        </button>
        <button
          type="button"
          className={`nav-item ${currentPage === 'about' ? 'is-active' : ''}`}
          onClick={() => onNavigate('about')}
        >
          About
        </button>
        <button
          type="button"
          className={`nav-item ${
            currentPage === 'cakes' || currentPage === 'checkout' ? 'is-active' : ''
          }`}
          onClick={() => onNavigate('cakes')}
        >
          Order
        </button>
        <button
          type="button"
          className={`nav-item ${currentPage === 'track' ? 'is-active' : ''}`}
          onClick={() => onNavigate('track')}
        >
          Tracking
        </button>
        {user ? (
          <button
            type="button"
            className={`nav-item ${currentPage === 'account' ? 'is-active' : ''}`}
            onClick={() => onNavigate('account')}
          >
            Account
          </button>
        ) : (
          <button
            type="button"
            className={`nav-item ${currentPage === 'register' ? 'is-active' : ''}`}
            onClick={() => onNavigate('register')}
          >
            Register
          </button>
        )}
      </nav>
    </header>
  );
};
