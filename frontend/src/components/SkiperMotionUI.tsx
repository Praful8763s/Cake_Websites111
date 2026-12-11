import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LocomotiveScroll from 'locomotive-scroll';
import { AppPage, Cake } from '../types';
import { formatMoney } from '../utils/storage';
import {
  ArrowRightIcon,
  BagIcon,
  CakeLogoIcon,
  StarIcon,
  TruckIcon,
  UserIcon,
} from './Icons';

gsap.registerPlugin(ScrollTrigger);

/**
 * Initializes Locomotive Scroll v5 smooth scroll synced with GSAP ScrollTrigger.
 */
export function useLocomotiveScroll(pageKey: string) {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let loco: LocomotiveScroll | null = null;
    try {
      loco = new LocomotiveScroll({
        lenisOptions: {
          duration: 1.15,
          smoothWheel: true,
        },
        scrollCallback: () => {
          ScrollTrigger.update();
        },
      });
    } catch {
      // Fallback to native smooth scroll if environment restricts wheel hooks
    }

    return () => {
      if (loco) {
        loco.destroy();
      }
    };
  }, [pageKey]);
}

/**
 * Interactive 3D Real-Photo Tilt Card used across cake menus for tactile depth & specular sweep.
 */
interface Cake3DTiltCardProps {
  children: React.ReactNode;
  className?: string;
}

export const Cake3DTiltCard: React.FC<Cake3DTiltCardProps> = ({
  children,
  className = '',
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 220, damping: 20 });
  const springY = useSpring(y, { stiffness: 220, damping: 20 });

  const rotateX = useTransform(springY, [-0.5, 0.5], [9, -9]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-9, 9]);
  const sheenX = useTransform(springX, [-0.5, 0.5], ['0%', '100%']);
  const sheenY = useTransform(springY, [-0.5, 0.5], ['0%', '100%']);
  const sheenBg = useMotionTemplate`radial-gradient(320px circle at ${sheenX} ${sheenY}, rgba(255, 246, 232, 0.22), transparent 68%)`;

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.article
      layout
      className={`cake-card cake3d-tilt-card ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1000,
        transformStyle: 'preserve-3d',
      }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="cake3d-card-sheen"
        style={{ background: sheenBg }}
        aria-hidden="true"
      />
      {children}
    </motion.article>
  );
};

/**
 * Continuous Kinetic Artisan Marquee Strip (GSAP / CSS smooth dual-track ribbon).
 */
const MARQUEE_ITEMS = [
  'NOIR BELGIAN CHOCOLATE TRUFFLE',
  'BURNT BASQUE ESPRESSO CHEESECAKE',
  'SICILIAN PISTACHIO & ROSE',
  '100% EGGLESS & VEGAN BAKES',
  'SAME-DAY CHILLED VAN DELIVERY',
  'HAND-PIPED CUSTOM INSCRIPTIONS',
];

export const ArtisanMarquee: React.FC = () => (
  <div className="artisan-marquee" aria-label="Patisserie highlights marquee">
    <div className="artisan-marquee-track">
      {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
        <span key={`${item}-${idx}`} className="artisan-marquee-item mono">
          <span className="marquee-dot" aria-hidden="true">✦</span>
          {item}
        </span>
      ))}
    </div>
  </div>
);

/**
 * Skiper UI-style Spotlight Bento Card with cursor-following radial glow + Framer Motion entrance.
 */
interface SkiperSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const SkiperSpotlightCard: React.FC<SkiperSpotlightCardProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(158, 59, 74, 0.16), transparent 75%)`;

  return (
    <motion.div
      className={`craft-card skiper-spotlight-card ${className}`}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5, scale: 1.015 }}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: spotlightBg,
        }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </motion.div>
  );
};

/**
 * Skiper UI-inspired Horizontal Expanding Cake Gallery powered by Framer Motion layout springs.
 */
interface SkiperExpandGalleryProps {
  cakes: Cake[];
  onSelectCake: (cake: Cake) => void;
}

export const SkiperExpandGallery: React.FC<SkiperExpandGalleryProps> = ({
  cakes,
  onSelectCake,
}) => {
  const [activeId, setActiveId] = useState<string>(cakes[0]?.id || '');

  return (
    <div className="skiper-gallery" role="list" aria-label="Interactive expanding cake gallery">
      {cakes.map((cake) => {
        const isActive = cake.id === activeId;
        return (
          <motion.div
            key={cake.id}
            layout
            role="listitem"
            className={`skiper-gallery-card ${isActive ? 'is-expanded' : ''}`}
            onMouseEnter={() => setActiveId(cake.id)}
            onClick={() => (isActive ? onSelectCake(cake) : setActiveId(cake.id))}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          >
            <img src={cake.image} alt={cake.name} className="skiper-gallery-img" />
            <div className="skiper-gallery-scrim" />

            <div className="skiper-gallery-top">
              <span className="cake-pill-dark">{cake.category}</span>
              <span className="cake-rating-pill">
                <StarIcon size={12} /> {cake.rating}
              </span>
            </div>

            <div className="skiper-gallery-content">
              <motion.h3 layout="position" className="serif skiper-gallery-title">
                {cake.name}
              </motion.h3>

              {isActive && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="skiper-gallery-extra"
                >
                  <p>{cake.subtitle}</p>
                  <div className="skiper-gallery-actions">
                    <span className="mono" style={{ fontWeight: 700, fontSize: 16 }}>
                      From {formatMoney(cake.basePrice)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: '#faf6f0', color: '#211713' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCake(cake);
                      }}
                    >
                      Customize <ArrowRightIcon size={14} />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

/**
 * GSAP staggered scroll reveal wrapper for sections.
 */
export const GsapStaggerGroup: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.children,
        { opacity: 0, y: 28, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.68,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

/**
 * Skiper UI Floating Interactive Navigation Dock (bottom center pill with spring animations).
 */
interface SkiperFloatingDockProps {
  currentPage: AppPage;
  cartCount: number;
  onNavigate: (page: AppPage) => void;
  onOpenBag: () => void;
}

export const SkiperFloatingDock: React.FC<SkiperFloatingDockProps> = ({
  currentPage,
  cartCount,
  onNavigate,
  onOpenBag,
}) => {
  const items: { id: AppPage | 'bag'; label: string; icon: React.ReactNode; active: boolean }[] = [
    { id: 'home', label: 'Home', icon: <CakeLogoIcon size={17} />, active: currentPage === 'home' },
    { id: 'about', label: 'About', icon: <UserIcon size={17} />, active: currentPage === 'about' },
    {
      id: 'cakes',
      label: 'Order',
      icon: <StarIcon size={16} />,
      active: currentPage === 'cakes' || currentPage === 'checkout',
    },
    { id: 'track', label: 'Tracking', icon: <TruckIcon size={17} />, active: currentPage === 'track' },
    { id: 'bag', label: `Bag (${cartCount})`, icon: <BagIcon size={17} />, active: false },
  ];

  return (
    <motion.nav
      aria-label="Quick floating dock"
      className="skiper-dock"
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 24 }}
    >
      {items.map((item) => (
        <motion.button
          key={item.id}
          type="button"
          whileHover={{ scale: 1.09, y: -4 }}
          whileTap={{ scale: 0.94 }}
          className={`skiper-dock-item ${item.active ? 'is-active' : ''}`}
          onClick={() => (item.id === 'bag' ? onOpenBag() : onNavigate(item.id))}
        >
          {item.icon}
          <span>{item.label}</span>
        </motion.button>
      ))}
    </motion.nav>
  );
};
