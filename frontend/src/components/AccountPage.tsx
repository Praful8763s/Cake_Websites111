import React, { useEffect, useState } from 'react';
import { ORDER_STAGES } from '../data/cakes';
import { Order, UserAccount } from '../types';
import { formatMoney } from '../utils/storage';
import { SparkIcon, TruckIcon, UserIcon } from './Icons';

interface AccountPageProps {
  user: UserAccount | null;
  orders: Order[];
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
  onUpdateProfile: (updated: UserAccount) => void;
  onTrackOrder: (orderId: string) => void;
  onBrowseCakes: () => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  user,
  orders,
  onOpenAuth,
  onLogout,
  onUpdateProfile,
  onTrackOrder,
  onBrowseCakes,
}) => {
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    setAddress(user?.address || '');
    setCity(user?.city || '');
    setPhone(user?.phone || '');
  }, [user?.id, user?.address, user?.city, user?.phone]);

  if (!user) {
    return (
      <section className="section-block container">
        <div
          className="panel-card"
          style={{ maxWidth: 560, marginInline: 'auto', textAlign: 'center', paddingBlock: 52 }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 14,
            }}
          >
            <UserIcon size={26} />
          </div>
          <h1 className="serif" style={{ fontSize: 30 }}>
            Sign in to Apurva Cake Shop
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
            Save delivery addresses, unlock Sweet Points rewards, and track every celebration cake
            from one dashboard.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 22, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onOpenAuth('login')}
            >
              Log In
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onOpenAuth('signup')}
            >
              Create Account
            </button>
          </div>
        </div>
      </section>
    );
  }

  const userOrders = orders.filter(
    (o) => o.userEmail.toLowerCase() === user.email.toLowerCase()
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
    });
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <section className="section-block container">
      <div className="section-header-row">
        <div>
          <span className="eyebrow">Member Profile</span>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Bonjour, {user.fullName}
          </h1>
          <p className="section-desc">{user.email}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="badge badge-gold" style={{ padding: '9px 16px', fontSize: 14 }}>
            <SparkIcon size={15} /> {user.points} Sweet Points
          </span>
          <button type="button" className="btn btn-secondary" onClick={onLogout}>
            Log Out
          </button>
        </div>
      </div>

      <div className="track-grid">
        {/* Order History */}
        <div className="panel-card">
          <h2 className="serif" style={{ fontSize: 23, marginBottom: 16 }}>
            Your Cake Orders ({userOrders.length})
          </h2>

          {userOrders.length === 0 ? (
            <div style={{ textAlign: 'center', paddingBlock: 36 }}>
              <p style={{ color: 'var(--text-secondary)' }}>
                You haven’t ordered a cake yet—your first celebration awaits!
              </p>
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: 14 }}
                onClick={onBrowseCakes}
              >
                Explore Varieties
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {userOrders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 14,
                    padding: 16,
                    background: 'var(--bg)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <span className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                        {order.id}
                      </span>
                      <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 10 }}>
                        {order.createdAt}
                      </span>
                    </div>
                    <span className="badge badge-success">
                      {ORDER_STAGES[order.stageIndex].shortLabel}
                    </span>
                  </div>

                  <div style={{ marginTop: 10, fontSize: 14 }}>
                    {order.items.map((item) => (
                      <div key={item.key}>
                        <strong>{item.name}</strong> ({item.sizeLabel}) × {item.qty}
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 12,
                      paddingTop: 10,
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <span className="mono" style={{ fontWeight: 700 }}>
                      {formatMoney(order.total)} · {order.paymentSummary}
                    </span>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => onTrackOrder(order.id)}
                    >
                      <TruckIcon size={14} />
                      Track Live
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Address Form */}
        <aside className="panel-card">
          <h2 className="serif" style={{ fontSize: 21, marginBottom: 14 }}>
            Saved Delivery Details
          </h2>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="form-field">
              <label htmlFor="acc-phone" className="field-label">
                Phone Number
              </label>
              <input
                id="acc-phone"
                type="tel"
                className="input-field"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="acc-addr" className="field-label">
                Street Address
              </label>
              <input
                id="acc-addr"
                type="text"
                className="input-field"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Housing Board Colony, Pithampur"
              />
            </div>
            <div className="form-field">
              <label htmlFor="acc-city" className="field-label">
                City
              </label>
              <input
                id="acc-city"
                type="text"
                className="input-field"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 4 }}>
              Save Profile Changes
            </button>
            {savedMsg && <div className="success-box">Profile updated!</div>}
          </form>
        </aside>
      </div>
    </section>
  );
};
