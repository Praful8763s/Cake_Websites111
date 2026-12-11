import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

interface LocomotiveBackgroundProps {
  theme: 'light' | 'dark';
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  hue: 'gold' | 'rose' | 'cream';
  depth: number;
}

/**
 * Full-viewport Locomotive Scroll-linked animated website background:
 * - Multi-speed parallax atmospheric orbs (Framer Motion scroll transforms)
 * - Scroll-velocity reactive ambient patisserie gold/rose dust particles on Canvas
 * - Smooth top scroll progress hairline
 */
export const LocomotiveBackground: React.FC<LocomotiveBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Distinct Locomotive-style parallax depth speeds
  const orbOneY = useTransform(smoothProgress, [0, 1], ['0vh', '36vh']);
  const orbOneRotate = useTransform(smoothProgress, [0, 1], [0, 48]);
  const orbTwoY = useTransform(smoothProgress, [0, 1], ['8vh', '-32vh']);
  const orbTwoX = useTransform(smoothProgress, [0, 1], ['0vw', '-12vw']);
  const orbThreeY = useTransform(smoothProgress, [0, 1], ['-10vh', '28vh']);
  const ribbonRotate = useTransform(smoothProgress, [0, 1], [-8, 12]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particleCount = Math.min(48, Math.max(22, Math.floor(width / 32)));
    const hues: Particle['hue'][] = ['gold', 'rose', 'cream'];
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.4 + Math.random() * 3.1,
      vx: (Math.random() - 0.5) * 0.32,
      vy: -0.15 - Math.random() * 0.35,
      alpha: 0.16 + Math.random() * 0.34,
      hue: hues[i % hues.length],
      depth: 0.4 + Math.random() * 1.2,
    }));

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let pointerX = 0;
    let pointerY = 0;
    let rafId = 0;

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onScroll = () => {
      const nextY = window.scrollY;
      scrollVelocity = Math.max(-24, Math.min(24, (nextY - lastScrollY) * 0.35));
      lastScrollY = nextY;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / width - 0.5) * 14;
      pointerY = (e.clientY / height - 0.5) * 14;
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const getColor = (hue: Particle['hue'], alpha: number) => {
      if (theme === 'dark') {
        if (hue === 'gold') return `rgba(223, 168, 86, ${alpha})`;
        if (hue === 'rose') return `rgba(212, 107, 122, ${alpha})`;
        return `rgba(247, 239, 230, ${alpha * 0.7})`;
      }
      if (hue === 'gold') return `rgba(184, 130, 52, ${alpha})`;
      if (hue === 'rose') return `rgba(158, 59, 74, ${alpha * 0.85})`;
      return `rgba(128, 92, 74, ${alpha * 0.6})`;
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      scrollVelocity *= 0.92;

      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx + pointerX * 0.015 * p.depth;
          p.y += p.vy - scrollVelocity * 0.25 * p.depth + pointerY * 0.01 * p.depth;

          if (p.y < -12) p.y = height + 12;
          if (p.y > height + 12) p.y = -12;
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = getColor(p.hue, p.alpha);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [theme]);

  return (
    <>
      {/* Sleek Locomotive Scroll Progress Hairline */}
      <motion.div
        className="scroll-progress-bar"
        style={{ scaleX: smoothProgress }}
        aria-hidden="true"
      />

      {/* Fixed Multi-Layer Parallax Website Background */}
      <div className="locomotive-bg-layer" aria-hidden="true">
        <motion.div
          className="loco-orb loco-orb-rose"
          style={{ y: orbOneY, rotate: orbOneRotate }}
        />
        <motion.div
          className="loco-orb loco-orb-gold"
          style={{ y: orbTwoY, x: orbTwoX }}
        />
        <motion.div
          className="loco-orb loco-orb-cream"
          style={{ y: orbThreeY }}
        />
        <motion.div
          className="loco-bg-ribbon"
          style={{ rotate: ribbonRotate }}
        />
        <canvas ref={canvasRef} className="loco-particle-canvas" />
      </div>
    </>
  );
};
