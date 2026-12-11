import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Cake } from '../types';
import { formatMoney } from '../utils/storage';
import { SparkIcon, StarIcon } from './Icons';

interface Cake3DStageProps {
  cakes: Cake[];
  onSelectCake: (cake: Cake) => void;
}

/**
 * Interactive 3D Real-Photo Cake Showcase:
 * - True CSS 3D perspective stage (`preserve-3d`) with Framer Motion springs
 * - Cursor & touch-drag 3D tilt + optional automatic 3D orbital levitation
 * - Moving studio specular highlight glare over the real cake photo
 * - Floating 3D depth callout chips at translateZ(56px)
 * - 3D rotateY flip animation when switching between signature cakes
 */
export const Cake3DStage: React.FC<Cake3DStageProps> = ({ cakes, onSelectCake }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const cake = cakes[activeIndex] || cakes[0];

  // Raw pointer / orbit tilt values (-1 to 1)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 140, damping: 18, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 140, damping: 18, mass: 0.6 });

  const rotateY = useTransform(smoothX, [-1, 1], [-18, 18]);
  const rotateX = useTransform(smoothY, [-1, 1], [14, -14]);
  const shadowX = useTransform(smoothX, [-1, 1], [24, -24]);
  const glareX = useTransform(smoothX, [-1, 1], ['15%', '85%']);
  const glareY = useTransform(smoothY, [-1, 1], ['15%', '85%']);

  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255, 248, 238, 0.34) 0%, rgba(255, 248, 238, 0.08) 32%, transparent 64%)`;

  // Smooth continuous 3D orbital sway when idle
  useEffect(() => {
    if (!autoOrbit) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const t = (now - start) / 1000;
      rawX.set(Math.sin(t * 0.95) * 0.62);
      rawY.set(Math.cos(t * 0.72) * 0.42);
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoOrbit, rawX, rawY]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    if (autoOrbit) setAutoOrbit(false);
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rawX.set(Math.max(-1, Math.min(1, nx)));
    rawY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setAutoOrbit(true);
  };

  return (
    <div className="cake3d-shell">
      <div className="cake3d-header">
        <span className="badge badge-gold">
          <SparkIcon size={12} /> Interactive 3D Real-Photo Stage
        </span>
        <button
          type="button"
          className={`diet-chip ${autoOrbit ? 'is-active' : ''}`}
          onClick={() => setAutoOrbit((v) => !v)}
          aria-pressed={autoOrbit}
        >
          {autoOrbit ? '● 3D Orbit On' : '○ Move Cursor to Tilt'}
        </button>
      </div>

      {/* 3D Perspective Viewport */}
      <div
        ref={stageRef}
        className="cake3d-viewport"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* Orbiting 3D Golden Atelier Ring */}
        <div className="cake3d-orbit-ring" aria-hidden="true" />
        <div className="cake3d-orbit-ring cake3d-orbit-ring-inner" aria-hidden="true" />

        {/* Dynamic Counter-Shifting Ground Plinth Shadow */}
        <motion.div
          className="cake3d-ground-shadow"
          style={{ x: shadowX }}
          aria-hidden="true"
        />

        {/* Floating 3D Real Cake Photo Card */}
        <motion.div
          className="cake3d-card-rig"
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
          }}
          animate={{ y: [0, -9, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
          onClick={() => onSelectCake(cake)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onSelectCake(cake)}
          aria-label={`Inspect and customize ${cake.name} in 3D`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={cake.id}
              className="cake3d-photo-plane"
              initial={{ opacity: 0, rotateY: -28, scale: 0.92 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: 28, scale: 0.92 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={cake.image} alt={cake.name} className="cake3d-real-img" />
              <motion.div
                className="cake3d-glare"
                style={{ background: glareBg }}
                aria-hidden="true"
              />
            </motion.div>
          </AnimatePresence>

          {/* True 3D Parallax Floating Badges (translateZ) */}
          <div className="cake3d-float-chip cake3d-chip-top">
            <StarIcon size={13} />
            <span>
              {cake.rating} · {cake.badge || 'Signature'}
            </span>
          </div>

          <div className="cake3d-float-chip cake3d-chip-note">
            <span>{cake.flavorNotes[0]}</span>
            <span style={{ opacity: 0.5 }}>•</span>
            <span>{cake.prepTime}</span>
          </div>

          <div className="cake3d-float-chip cake3d-chip-price mono">
            From {formatMoney(cake.basePrice)}
          </div>
        </motion.div>
      </div>

      {/* Caption + 3D Flavor Switcher */}
      <div className="hero-spotlight-body">
        <div className="hero-spotlight-top">
          <div>
            <h2 className="hero-spotlight-title">{cake.name}</h2>
            <p className="hero-spotlight-sub">{cake.subtitle}</p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn btn-primary btn-sm"
            onClick={() => onSelectCake(cake)}
          >
            Customize
          </motion.button>
        </div>

        <div className="spotlight-switcher" role="tablist" aria-label="Switch 3D showcase cake">
          {cakes.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`spotlight-tab ${idx === activeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(idx)}
            >
              <img src={item.image} alt="" />
              <span>{item.name.split(' ').slice(0, 2).join(' ')}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
