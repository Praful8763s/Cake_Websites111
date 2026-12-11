import React from 'react';
import { motion } from 'framer-motion';
import { AppPage } from '../types';
import { GoogleMapsView, SHOP_LOCATION } from './GoogleMapsView';
import {
  ArrowRightIcon,
  ClockIcon,
  LeafIcon,
  MapPinIcon,
  ShieldIcon,
  SparkIcon,
  TruckIcon,
} from './Icons';
import { SkiperSpotlightCard } from './SkiperMotionUI';

interface AboutPageProps {
  onNavigate: (page: AppPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <section className="section-block container">
      {/* Intro Hero */}
      <div className="checkout-grid" style={{ alignItems: 'center', marginBottom: 42 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="eyebrow">
            <SparkIcon size={14} /> About Apurva Cake Shop
          </span>
          <h1 className="page-title" style={{ marginTop: 8 }}>
            Fresh handcrafted cakes baked with love in Pithampur.
          </h1>
          <p className="section-desc" style={{ marginTop: 16 }}>
            Founded by <strong>Apurva Patil</strong> in{' '}
            <strong>Housing Board Colony, Pithampur</strong>, Apurva Cake Shop brings together
            rich Belgian chocolate, fresh seasonal fruits, and 100% eggless &amp; vegan celebration
            recipes—baked to order for birthdays, weddings, anniversaries, and everyday joy.
          </p>

          <div
            className="panel-card"
            style={{
              marginTop: 22,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: 14,
            }}
          >
            <div>
              <span className="field-label">Proprietor &amp; Head Chef</span>
              <p style={{ fontWeight: 700, fontSize: 16, marginTop: 3 }}>
                {SHOP_LOCATION.owner}
              </p>
            </div>
            <div>
              <span className="field-label">Phone / WhatsApp</span>
              <p style={{ fontWeight: 700, fontSize: 16, marginTop: 3 }}>
                <a href={`tel:${SHOP_LOCATION.phone}`} className="mono" style={{ color: 'var(--accent)' }}>
                  {SHOP_LOCATION.phone}
                </a>
              </p>
            </div>
            <div>
              <span className="field-label">Email</span>
              <p style={{ fontWeight: 700, fontSize: 15, marginTop: 3 }}>
                <a href={`mailto:${SHOP_LOCATION.email}`} style={{ color: 'var(--accent)' }}>
                  {SHOP_LOCATION.email}
                </a>
              </p>
            </div>
            <div>
              <span className="field-label">Bakery Hours</span>
              <p style={{ fontWeight: 600, fontSize: 14.5, marginTop: 3 }}>
                Daily · 9:00 AM – 10:00 PM
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('cakes')}
            >
              Order a Cake Now
              <ArrowRightIcon size={17} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate('track')}
            >
              <TruckIcon size={17} />
              Track Your Order
            </button>
          </div>
        </motion.div>

        <motion.div
          className="panel-card"
          style={{ padding: 14 }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55 }}
        >
          <img
            src="/assets/cakes/lemon-wedding.jpg"
            alt="Signature celebration cake crafted at Apurva Cake Shop"
            style={{
              width: '100%',
              aspectRatio: '4 / 3',
              objectFit: 'cover',
              borderRadius: 14,
            }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 6px 4px',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="serif" style={{ fontSize: 19, fontWeight: 600 }}>
                100% Fresh, Never Frozen
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                Custom weights, hand-piped plaques &amp; chilled delivery across Pithampur.
              </div>
            </div>
            <span className="badge badge-gold">Est. Pithampur</span>
          </div>
        </motion.div>
      </div>

      {/* Values Grid */}
      <div className="craft-grid" style={{ marginBottom: 42 }}>
        <SkiperSpotlightCard delay={0}>
          <span className="craft-icon">
            <ClockIcon size={20} />
          </span>
          <h2 className="craft-title">Same-Day Fresh Bake</h2>
          <p className="craft-desc">
            Every sponge is mixed and baked only after you place your order—ready in as little as 3
            hours.
          </p>
        </SkiperSpotlightCard>

        <SkiperSpotlightCard delay={0.07}>
          <span className="craft-icon">
            <LeafIcon size={20} />
          </span>
          <h2 className="craft-title">100% Eggless Specialists</h2>
          <p className="craft-desc">
            Dedicated eggless and plant-based baking equipment so every family celebration feels
            effortless.
          </p>
        </SkiperSpotlightCard>

        <SkiperSpotlightCard delay={0.14}>
          <span className="craft-icon">
            <ShieldIcon size={20} />
          </span>
          <h2 className="craft-title">PayPal, UPI &amp; Card</h2>
          <p className="craft-desc">
            Fast, transparent checkout with PayPal, Credit/Debit Card, Express UPI, or Cash on
            Delivery.
          </p>
        </SkiperSpotlightCard>

        <SkiperSpotlightCard delay={0.21}>
          <span className="craft-icon">
            <MapPinIcon size={20} />
          </span>
          <h2 className="craft-title">Pithampur Doorstep Care</h2>
          <p className="craft-desc">
            Visit us at Housing Board Colony, Pithampur or enjoy live Google Maps tracked chilled
            delivery.
          </p>
        </SkiperSpotlightCard>
      </div>

      {/* Embedded Interactive Google Maps Store Locator */}
      <div>
        <div className="section-header-row" style={{ marginBottom: 18 }}>
          <div>
            <span className="eyebrow">Find Our Bakery</span>
            <h2 className="section-heading" style={{ marginTop: 4 }}>
              Visit Apurva Cake Shop in Pithampur
            </h2>
          </div>
        </div>
        <GoogleMapsView mode="shop" height={380} />
      </div>
    </section>
  );
};
