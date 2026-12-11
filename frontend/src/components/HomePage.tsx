import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAKES } from '../data/cakes';
import { AppPage, Cake } from '../types';
import { formatMoney } from '../utils/storage';
import { Cake3DStage } from './Cake3DStage';
import { GoogleMapsView } from './GoogleMapsView';
import {
  ArrowRightIcon,
  ClockIcon,
  IndiaFlagIcon,
  LeafIcon,
  ShieldIcon,
  StarIcon,
  TruckIcon,
} from './Icons';
import {
  ArtisanMarquee,
  Cake3DTiltCard,
  GsapStaggerGroup,
  SkiperExpandGallery,
  SkiperSpotlightCard,
} from './SkiperMotionUI';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (page: AppPage) => void;
  onSelectCake: (cake: Cake) => void;
  onQuickAdd: (cake: Cake) => void;
  onTrackLookup: (orderId: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  isLoggedIn: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectCake,
  onQuickAdd,
  onTrackLookup,
  onOpenAuth,
  isLoggedIn,
}) => {
  const featuredCakes = CAKES.filter((c) => c.featured);
  const [quickOrderId, setQuickOrderId] = useState('MC-2026-4821');
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const promoRef = useRef<HTMLDivElement | null>(null);

  const showcaseSlice = CAKES.slice(0, 4);
  const gallerySlice = CAKES.slice(4, 9);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (heroCopyRef.current) {
        gsap.fromTo(
          heroCopyRef.current.querySelectorAll('.gsap-hero-item'),
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.09,
            ease: 'power3.out',
          }
        );
      }

      if (promoRef.current) {
        gsap.fromTo(
          promoRef.current,
          { opacity: 0.85, y: 34, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: promoRef.current,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickOrderId.trim()) {
      onTrackLookup(quickOrderId.trim().toUpperCase());
    }
  };

  return (
    <div>
      {/* Editorial Hero with 3D Real-Photo Cake Animation Stage */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div ref={heroCopyRef} data-scroll data-scroll-speed="0.12">
            <span className="eyebrow gsap-hero-item india-hero-pill">
              <IndiaFlagIcon width={22} height={14} />
              <span>Apurva Cake Shop · Housing Board Colony, Pithampur, India</span>
            </span>
            <h1 className="hero-headline gsap-hero-item">
              Handcrafted cakes for every <em>unforgettable</em> table.
            </h1>
            <p className="hero-copy gsap-hero-item">
              Tilt and explore our real artisan cakes in interactive 3D—from single-origin
              Belgian chocolate truffles to burnt Basque cheesecakes—customize inscriptions, and
              track your bake live from oven to doorstep.
            </p>

            <div className="hero-cta-row gsap-hero-item">
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="btn btn-primary btn-lg"
                onClick={() => onNavigate('cakes')}
              >
                Explore All {CAKES.length} Varieties
                <ArrowRightIcon size={17} />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="btn btn-secondary btn-lg"
                onClick={() => onNavigate('track')}
              >
                <TruckIcon size={17} />
                Track Live Order
              </motion.button>
              {!isLoggedIn && (
                <button
                  type="button"
                  className="btn btn-soft btn-lg"
                  onClick={() => onOpenAuth('signup')}
                >
                  Create Free Account
                </button>
              )}
            </div>

            <div className="hero-metrics gsap-hero-item">
              <div>
                <div className="hero-metric-val">10+</div>
                <div className="hero-metric-label">Artisan Cake Varieties</div>
              </div>
              <div>
                <div className="hero-metric-val">3 hrs</div>
                <div className="hero-metric-label">Same-Day Chilled Delivery</div>
              </div>
              <div>
                <div className="hero-metric-val">4.9 ★</div>
                <div className="hero-metric-label">1,600+ Happy Celebrations</div>
              </div>
            </div>
          </div>

          {/* 3D Interactive Real-Photo Cake Stage */}
          <motion.div
            data-scroll
            data-scroll-speed="-0.08"
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Cake3DStage cakes={featuredCakes} onSelectCake={onSelectCake} />
          </motion.div>
        </div>
      </section>

      {/* Kinetic Continuous Marquee Ribbon */}
      <ArtisanMarquee />

      {/* Instant Order Tracking Strip */}
      <section className="container" style={{ marginTop: 34 }}>
        <motion.div
          className="quick-track-bar"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="quick-track-info">
            <div className="quick-track-icon">
              <TruckIcon size={22} />
            </div>
            <div>
              <h2 className="serif" style={{ fontSize: '19px', fontWeight: 600 }}>
                Waiting on a fresh bake? Track it live.
              </h2>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                Enter your order number (try sample <span className="mono">MC-2026-4821</span> or{' '}
                <span className="mono">MC-2026-3905</span>) for real-time kitchen updates.
              </p>
            </div>
          </div>

          <form className="quick-track-form" onSubmit={handleTrackSubmit}>
            <input
              type="text"
              className="input-field mono"
              value={quickOrderId}
              onChange={(e) => setQuickOrderId(e.target.value)}
              placeholder="e.g. MC-2026-4821"
              aria-label="Order tracking ID"
            />
            <button type="submit" className="btn btn-primary">
              Track
            </button>
          </form>
        </motion.div>
      </section>

      {/* Signature Cakes Preview with 3D Tilt Cards + GSAP Stagger */}
      <section className="section-block container">
        <div className="section-header-row">
          <div>
            <span className="eyebrow">Signature 3D Menu</span>
            <h2 className="section-heading" style={{ marginTop: 6 }}>
              Most-loved varieties this week
            </h2>
            <p className="section-desc">
              Hover over any cake card for interactive 3D real-photo tilt and specular light sweep.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('cakes')}
          >
            View Full Cake Menu ({CAKES.length})
            <ArrowRightIcon size={15} />
          </button>
        </div>

        <GsapStaggerGroup className="cakes-grid-4">
          {showcaseSlice.map((cake) => (
            <Cake3DTiltCard key={cake.id}>
              <div className="cake-card-media" onClick={() => onSelectCake(cake)}>
                <img src={cake.image} alt={cake.name} loading="lazy" />
                <div className="cake-card-badges">
                  {cake.badge ? <span className="cake-pill-dark">{cake.badge}</span> : <span />}
                  <span className="cake-rating-pill">
                    <StarIcon size={12} /> {cake.rating}
                  </span>
                </div>
              </div>

              <div className="cake-card-body">
                <span className="cake-card-category">{cake.category}</span>
                <h3 className="cake-card-title" onClick={() => onSelectCake(cake)}>
                  {cake.name}
                </h3>
                <p className="cake-card-desc">{cake.subtitle}</p>

                <div className="cake-card-footer">
                  <div className="cake-price-block">
                    <span className="cake-price-label">Starting at</span>
                    <span className="cake-price">{formatMoney(cake.basePrice)}</span>
                  </div>
                  <div className="cake-card-actions">
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => onQuickAdd(cake)}
                    >
                      + Add
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectCake(cake)}
                    >
                      Order
                    </button>
                  </div>
                </div>
              </div>
            </Cake3DTiltCard>
          ))}
        </GsapStaggerGroup>
      </section>

      {/* Skiper UI Interactive Expanding Gallery */}
      <section className="section-block container" style={{ paddingTop: 0 }}>
        <div className="section-header-row">
          <div>
            <span className="eyebrow">Skiper UI Showcase</span>
            <h2 className="section-heading" style={{ marginTop: 6 }}>
              Celebration Tiers, Entremets &amp; Plant-Based Bakes
            </h2>
            <p className="section-desc">
              Hover or tap any panel to smoothly expand the real cake photography and tasting notes.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => onNavigate('cakes')}
          >
            Filter All Varieties <ArrowRightIcon size={15} />
          </button>
        </div>

        <SkiperExpandGallery cakes={gallerySlice} onSelectCake={onSelectCake} />
      </section>

      {/* Craftsmanship Pillars with Skiper UI Spotlight Cards */}
      <section className="section-block container" style={{ paddingTop: 10 }}>
        <div className="section-header-row">
          <div>
            <span className="eyebrow">The Atelier Promise</span>
            <h2 className="section-heading" style={{ marginTop: 6 }}>
              Crafted with care, delivered chilled
            </h2>
          </div>
        </div>

        <div className="craft-grid">
          <SkiperSpotlightCard delay={0}>
            <span className="craft-icon">
              <ClockIcon size={20} />
            </span>
            <h3 className="craft-title">Baked Fresh to Order</h3>
            <p className="craft-desc">
              Zero frozen stock. Every sponge enters the oven only after your celebration order is
              confirmed.
            </p>
          </SkiperSpotlightCard>

          <SkiperSpotlightCard delay={0.07}>
            <span className="craft-icon">
              <LeafIcon size={20} />
            </span>
            <h3 className="craft-title">Eggless, Vegan &amp; GF</h3>
            <p className="craft-desc">
              Dedicated dietary recipes crafted so every guest at the table shares the exact same
              centerpiece.
            </p>
          </SkiperSpotlightCard>

          <SkiperSpotlightCard delay={0.14}>
            <span className="craft-icon">
              <TruckIcon size={20} />
            </span>
            <h3 className="craft-title">Live Kitchen-to-Door Tracking</h3>
            <p className="craft-desc">
              Watch your cake progress from baking and piping to chilled van dispatch with live
              timestamps.
            </p>
          </SkiperSpotlightCard>

          <SkiperSpotlightCard delay={0.21}>
            <span className="craft-icon">
              <ShieldIcon size={20} />
            </span>
            <h3 className="craft-title">Flexible Secure Checkout</h3>
            <p className="craft-desc">
              Pay effortlessly via Card, Express UPI Wallet, or Cash on Delivery with instant order
              confirmation.
            </p>
          </SkiperSpotlightCard>
        </div>
      </section>

      {/* Celebration Promo Banner */}
      <section className="container" style={{ paddingBottom: 24 }}>
        <div ref={promoRef} className="promo-banner">
          <div>
            <span
              className="eyebrow"
              style={{ color: '#f2d7b6', marginBottom: 8, display: 'inline-flex' }}
            >
              First Celebration Treat
            </span>
            <h2 className="section-heading" style={{ color: '#fff' }}>
              Enjoy 10% off your handcrafted cake order today
            </h2>
            <p style={{ color: 'rgba(250, 246, 240, 0.84)', marginTop: 8, maxWidth: '52ch' }}>
              Apply our promo code in your Order Bag before checkout—plus free chilled doorstep
              delivery on orders above $75.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="promo-code-chip">CODE: SWEET10</span>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="btn btn-lg"
              style={{ background: '#faf6f0', color: '#211713' }}
              onClick={() => onNavigate('cakes')}
            >
              Browse Cakes
            </motion.button>
          </div>
        </div>
      </section>

      {/* Visit & Contact Apurva Cake Shop + Google Maps */}
      <section className="container" style={{ paddingBottom: 16 }}>
        <div className="quick-track-bar" style={{ marginBottom: 18 }}>
          <div>
            <span className="eyebrow">Visit &amp; Contact Us</span>
            <h2 className="serif" style={{ fontSize: 22, marginTop: 4 }}>
              Apurva Cake Shop · By Apurva Patil
            </h2>
            <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', marginTop: 4 }}>
              Address: <strong>Housing Board Colony, Pithampur</strong>
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <a href="tel:9302232222" className="btn btn-secondary">
              Call: 9302232222
            </a>
            <a href="mailto:apurva@gmail.com" className="btn btn-soft">
              Email: apurva@gmail.com
            </a>
          </div>
        </div>

        <GoogleMapsView mode="shop" height={300} />
      </section>
    </div>
  );
};
