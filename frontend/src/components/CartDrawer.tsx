import React, { useState } from 'react';
import { PROMO_CODES } from '../data/cakes';
import { CartItem } from '../types';
import { formatMoney } from '../utils/storage';
import { ArrowRightIcon, BagIcon, CloseIcon } from './Icons';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  promoCode: string;
  onApplyPromo: (code: string) => void;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
  onBrowseCakes: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  promoCode,
  onApplyPromo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onBrowseCakes,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const activePromo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : undefined;
  const discount = activePromo ? Number(((subtotal * activePromo.discountPct) / 100).toFixed(2)) : 0;
  const freeDeliveryThreshold = 75;
  const deliveryFee = subtotal === 0 || subtotal - discount >= freeDeliveryThreshold ? 0 : 8;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - (subtotal - discount));
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoInput.trim().toUpperCase();
    if (!clean) {
      onApplyPromo('');
      setPromoMsg(null);
      return;
    }
    if (PROMO_CODES[clean]) {
      onApplyPromo(clean);
      setPromoMsg(`Applied ${clean}: ${PROMO_CODES[clean].label}`);
    } else {
      setPromoMsg('Invalid code. Try SWEET10 or FIRSTCAKE.');
    }
  };

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} aria-hidden="true" />
      <aside className="cart-drawer" aria-label="Your Order Bag" role="dialog" aria-modal="true">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BagIcon size={19} />
            <h2 className="serif" style={{ fontSize: 22 }}>
              Your Cake Bag
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close bag">
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', paddingBlock: 64 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: '50%',
                  background: 'var(--bg-subtle)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                  color: 'var(--text-muted)',
                }}
              >
                <BagIcon size={24} />
              </div>
              <h3 className="serif" style={{ fontSize: 20 }}>
                Your bag is currently empty
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
                Explore our freshly baked chocolate truffles, cheesecakes, and custom tiers.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: 18 }}
                onClick={() => {
                  onClose();
                  onBrowseCakes();
                }}
              >
                Explore Cake Varieties
              </button>
            </div>
          ) : (
            <>
              {/* Free chilled delivery progress */}
              <div
                style={{
                  background: 'var(--bg-subtle)',
                  borderRadius: 12,
                  padding: '10px 14px',
                  marginBottom: 18,
                  fontSize: 13,
                }}
              >
                {remainingForFree === 0 ? (
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                    You unlocked complimentary chilled doorstep delivery!
                  </span>
                ) : (
                  <span>
                    Add <strong className="mono">{formatMoney(remainingForFree)}</strong> more for
                    free chilled delivery.
                  </span>
                )}
                <div className="route-track-bar" style={{ height: 6, marginBlock: '8px 0' }}>
                  <div
                    className="route-track-fill"
                    style={{
                      width: `${Math.min(100, ((subtotal - discount) / freeDeliveryThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {items.map((item) => (
                <div key={item.key} className="cart-item-card">
                  <img src={item.image} alt={item.name} className="cart-item-thumb" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <h3 style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.25 }}>
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-muted)',
                          fontSize: 12,
                        }}
                      >
                        Remove
                      </button>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                      {item.sizeLabel} · {item.eggless ? '100% Eggless' : 'Classic Sponge'}
                    </p>
                    {item.inscription && (
                      <p style={{ fontSize: 12.5, color: 'var(--accent)', marginTop: 3 }}>
                        Plaque: “{item.inscription}”
                      </p>
                    )}
                    {item.addons.length > 0 && (
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                        + {item.addons.map((a) => a.name.split(' (')[0]).join(', ')}
                      </p>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 10,
                      }}
                    >
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease item quantity"
                        >
                          −
                        </button>
                        <span className="mono" style={{ fontSize: 13.5, fontWeight: 700 }}>
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase item quantity"
                        >
                          +
                        </button>
                      </div>
                      <span className="mono" style={{ fontWeight: 700, fontSize: 15 }}>
                        {formatMoney(item.unitPrice * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo Code Box */}
              <form
                onSubmit={handlePromoSubmit}
                style={{ display: 'flex', gap: 8, marginTop: 12 }}
              >
                <input
                  type="text"
                  className="input-field mono"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (SWEET10)"
                  aria-label="Promo code"
                />
                <button type="submit" className="btn btn-secondary btn-sm">
                  Apply
                </button>
              </form>
              {promoMsg && (
                <p
                  style={{
                    fontSize: 12.5,
                    marginTop: 6,
                    color: activePromo ? 'var(--success)' : 'var(--danger)',
                  }}
                >
                  {promoMsg}
                </p>
              )}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="mono">{formatMoney(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Promo ({promoCode})</span>
                <span className="mono">−{formatMoney(discount)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Chilled Delivery</span>
              <span className="mono">{deliveryFee === 0 ? 'FREE' : formatMoney(deliveryFee)}</span>
            </div>
            <div className="summary-total" style={{ marginBottom: 16 }}>
              <span>Estimated Total</span>
              <span className="mono">{formatMoney(total)}</span>
            </div>

            <button type="button" className="btn btn-primary btn-full btn-lg" onClick={onCheckout}>
              Proceed to Order & Payment
              <ArrowRightIcon size={17} />
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
