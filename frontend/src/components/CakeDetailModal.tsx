import React, { useState } from 'react';
import { CAKE_ADDONS, CAKE_SIZES } from '../data/cakes';
import { Cake, CakeAddon, CartItem } from '../types';
import { formatMoney } from '../utils/storage';
import { CheckIcon, ClockIcon, CloseIcon, StarIcon } from './Icons';

interface CakeDetailModalProps {
  cake: Cake;
  onClose: () => void;
  onAddToBag: (item: CartItem, buyNow: boolean) => void;
}

export const CakeDetailModal: React.FC<CakeDetailModalProps> = ({
  cake,
  onClose,
  onAddToBag,
}) => {
  const canEggless = cake.dietary.includes('Eggless Available') || cake.dietary.includes('Vegan');
  const isStrictlyVegan = cake.dietary.includes('Vegan');

  const [sizeId, setSizeId] = useState(CAKE_SIZES[1].id);
  const [eggless, setEggless] = useState(isStrictlyVegan);
  const [inscription, setInscription] = useState('');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [qty, setQty] = useState(1);

  const selectedSize = CAKE_SIZES.find((s) => s.id === sizeId) || CAKE_SIZES[0];
  const addonObjects: CakeAddon[] = CAKE_ADDONS.filter((a) => selectedAddons.includes(a.id));
  const addonsPrice = addonObjects.reduce((sum, a) => sum + a.price, 0);
  const egglessFee = eggless && !isStrictlyVegan ? 3 : 0;
  const cakePrice = Math.round(cake.basePrice * selectedSize.multiplier) + egglessFee;
  const unitTotal = cakePrice + addonsPrice;
  const grandTotal = unitTotal * qty;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const buildItem = (): CartItem => {
    const cleanInscription = inscription.trim();
    const addonKey = [...selectedAddons].sort().join(',');
    return {
      key: `${cake.id}|${selectedSize.id}|${eggless ? 'eggless' : 'classic'}|${cleanInscription}|${addonKey}`,
      cakeId: cake.id,
      name: cake.name,
      image: cake.image,
      sizeLabel: selectedSize.label,
      unitPrice: unitTotal,
      eggless,
      inscription: cleanInscription,
      addons: addonObjects,
      qty,
    };
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cake-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={onClose}
          aria-label="Close cake customizer"
        >
          <CloseIcon size={18} />
        </button>

        <div className="cake-modal-grid">
          <div className="cake-modal-visual">
            <img src={cake.image} alt={cake.name} className="cake-modal-img" />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <span className="badge badge-gold">
                <StarIcon size={12} /> {cake.rating} ({cake.reviewCount} reviews)
              </span>
              <span className="badge badge-neutral">
                <ClockIcon size={12} /> {cake.prepTime}
              </span>
              {cake.dietary.map((d) => (
                <span key={d} className="badge badge-success">
                  {d}
                </span>
              ))}
            </div>

            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {cake.description}
            </p>

            <div>
              <span className="field-label">Tasting Notes</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {cake.flavorNotes.map((note) => (
                  <span key={note} className="badge badge-accent">
                    {note}
                  </span>
                ))}
              </div>
            </div>

            {inscription.trim() && (
              <div className="inscription-preview">
                <span className="field-label">Chocolate Plaque Preview</span>
                <div className="inscription-preview-text">“{inscription.trim()}”</div>
              </div>
            )}
          </div>

          <div className="cake-modal-form">
            <div>
              <span className="cake-card-category">{cake.category}</span>
              <h2 id="cake-modal-title" className="serif" style={{ fontSize: 26, marginTop: 3 }}>
                {cake.name}
              </h2>
            </div>

            {/* Weight & Size Selector */}
            <div>
              <span className="field-label" style={{ display: 'block', marginBottom: 8 }}>
                1. Choose Size & Servings
              </span>
              <div className="option-grid">
                {CAKE_SIZES.map((s) => {
                  const sPrice = Math.round(cake.basePrice * s.multiplier);
                  const active = s.id === sizeId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`option-tile ${active ? 'is-active' : ''}`}
                      onClick={() => setSizeId(s.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: 13.5 }}>
                        <span>{s.label}</span>
                        <span className="mono">{formatMoney(sPrice)}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {s.servings}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sponge Preference */}
            <div>
              <span className="field-label" style={{ display: 'block', marginBottom: 8 }}>
                2. Sponge Style
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                {!isStrictlyVegan && (
                  <button
                    type="button"
                    className={`filter-pill ${!eggless ? 'is-active' : ''}`}
                    onClick={() => setEggless(false)}
                  >
                    Classic French Sponge
                  </button>
                )}
                {canEggless && (
                  <button
                    type="button"
                    className={`filter-pill ${eggless ? 'is-active' : ''}`}
                    onClick={() => setEggless(true)}
                  >
                    {isStrictlyVegan ? '100% Vegan & Eggless' : '100% Eggless (+$3)'}
                  </button>
                )}
              </div>
            </div>

            {/* Custom Cake Inscription */}
            <div className="form-field">
              <label htmlFor="cake-inscription" className="field-label">
                3. Custom Piped Message (Optional · Free)
              </label>
              <input
                id="cake-inscription"
                type="text"
                maxLength={42}
                className="input-field"
                value={inscription}
                onChange={(e) => setInscription(e.target.value)}
                placeholder="e.g. Happy Birthday Maya! or Happy Anniversary"
              />
            </div>

            {/* Celebration Add-ons */}
            <div>
              <span className="field-label" style={{ display: 'block', marginBottom: 8 }}>
                4. Celebration Add-Ons
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {CAKE_ADDONS.map((addon) => {
                  const active = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      className={`addon-row ${active ? 'is-active' : ''}`}
                      onClick={() => toggleAddon(addon.id)}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <span
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 5,
                            border: '1px solid var(--border-strong)',
                            background: active ? 'var(--accent)' : 'transparent',
                            color: '#fff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {active && <CheckIcon size={12} />}
                        </span>
                        {addon.name}
                      </span>
                      <span className="mono" style={{ fontWeight: 600 }}>
                        +{formatMoney(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Qty + Actions */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                paddingTop: 14,
                borderTop: '1px solid var(--border)',
              }}
            >
              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="mono" style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8, flex: 1, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onAddToBag(buildItem(), false)}
                >
                  Add to Bag · {formatMoney(grandTotal)}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onAddToBag(buildItem(), true)}
                >
                  Order Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
