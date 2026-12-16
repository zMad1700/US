import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { Heart, MoonStar, Sparkles, Sun } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import './ThemeTransitionOverlay.css';

const BURST_ANGLES = Array.from({ length: 18 }, (_, idx) => {
  const angle = (idx / 18) * Math.PI * 2;
  return {
    dx: Math.cos(angle),
    dy: Math.sin(angle),
    dist: 150 + (idx % 3) * 85,
    size: 4 + (idx % 4) * 2.2,
    delay: (idx % 3) * 0.03,
  };
});

/**
 * Full-screen GSAP celestial portal & shockwave sweep triggered whenever
 * switching between Twilight Mode and Night Bond Dark Mode.
 * Swaps the active theme cleanly at peak coverage so the entire world transforms seamlessly.
 */
export default function ThemeTransitionOverlay() {
  const { themeTransition, setThemeMode, finishThemeTransition } = useArchive();
  const isLiteMode = usePerformanceMode();
  const rootRef = useRef(null);
  const veilRef = useRef(null);
  const ringRef = useRef(null);
  const ring2Ref = useRef(null);
  const emblemRef = useRef(null);

  const isToNight = themeTransition?.targetMode === 'night';

  const burstSparks = useMemo(
    () => (isLiteMode ? BURST_ANGLES.filter((_, idx) => idx % 2 === 0) : BURST_ANGLES),
    [isLiteMode]
  );

  useEffect(() => {
    if (!themeTransition || !rootRef.current) return undefined;

    const { x, y, targetMode } = themeTransition;
    const vw = window.innerWidth || 1200;
    const vh = window.innerHeight || 800;
    const maxRadius = Math.ceil(
      Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.08
    );
    const maxRingScale = Math.max(1.2, (maxRadius * 2) / 220);

    let switched = false;
    const applySwap = () => {
      if (switched) return;
      switched = true;
      setThemeMode(targetMode);
      themeTransition.onSwap?.();
    };

    const swapAt = isLiteMode ? 0.34 : 0.44;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          applySwap();
          finishThemeTransition();
        },
      });

      // 1. Expanding circular portal from the exact button coordinates
      tl.fromTo(
        veilRef.current,
        {
          clipPath: `circle(0px at ${x}px ${y}px)`,
          opacity: 0.92,
        },
        {
          clipPath: `circle(${maxRadius}px at ${x}px ${y}px)`,
          opacity: 1,
          duration: swapAt,
          ease: 'power3.inOut',
        }
      )
        // 2. Leading luminous shockwave rings (GPU scale, zero layout thrash)
        .fromTo(
          ringRef.current,
          {
            xPercent: -50,
            yPercent: -50,
            scale: 0.1,
            opacity: 1,
          },
          {
            scale: maxRingScale,
            opacity: 0,
            duration: isLiteMode ? 0.5 : 0.68,
            ease: 'power2.out',
          },
          0
        )
        .fromTo(
          ring2Ref.current,
          {
            xPercent: -50,
            yPercent: -50,
            scale: 0.08,
            opacity: 0.85,
          },
          {
            scale: maxRingScale * 0.82,
            opacity: 0,
            duration: isLiteMode ? 0.45 : 0.6,
            ease: 'power2.out',
          },
          0.05
        )
        // 3. Radial spark / petal burst shooting out from the toggle point
        .fromTo(
          '.theme-burst-spark',
          {
            x: 0,
            y: 0,
            scale: 0.3,
            opacity: 1,
          },
          {
            x: (i) => burstSparks[i].dx * burstSparks[i].dist,
            y: (i) => burstSparks[i].dy * burstSparks[i].dist,
            scale: 1.2,
            opacity: 0,
            duration: isLiteMode ? 0.48 : 0.64,
            stagger: { amount: 0.06, from: 'random' },
            ease: 'power2.out',
          },
          0.02
        )
        // 4. Center celestial emblem flash while portal peaks
        .fromTo(
          emblemRef.current,
          { scale: 0.56, opacity: 0, rotate: -10 },
          {
            scale: 1.04,
            opacity: 1,
            rotate: 0,
            duration: isLiteMode ? 0.24 : 0.32,
            ease: 'back.out(1.6)',
          },
          isLiteMode ? 0.1 : 0.14
        )
        // Swap theme cleanly right under full portal coverage
        .call(applySwap, [], swapAt)
        .to(
          emblemRef.current,
          {
            scale: 1.18,
            opacity: 0,
            duration: isLiteMode ? 0.22 : 0.28,
            ease: 'power2.in',
          },
          swapAt + 0.05
        )
        // 5. Smooth luminous dissolve revealing the newly transformed universe
        .to(
          veilRef.current,
          {
            opacity: 0,
            duration: isLiteMode ? 0.28 : 0.4,
            ease: 'power2.out',
          },
          swapAt + 0.06
        );
    }, rootRef);

    return () => {
      applySwap();
      ctx.revert();
    };
  }, [themeTransition, setThemeMode, finishThemeTransition, burstSparks, isLiteMode]);

  if (!themeTransition) return null;

  return (
    <div
      ref={rootRef}
      className={`theme-transition-overlay ${isToNight ? 'is-to-night' : 'is-to-twilight'}`}
      aria-hidden="true"
    >
      <div ref={veilRef} className="theme-portal-veil" />

      <div
        ref={ringRef}
        className="theme-shockwave-ring"
        style={{ left: themeTransition.x, top: themeTransition.y }}
      />
      <div
        ref={ring2Ref}
        className="theme-shockwave-ring theme-shockwave-ring--inner"
        style={{ left: themeTransition.x, top: themeTransition.y }}
      />

      <div
        className="theme-burst-origin"
        style={{ left: themeTransition.x, top: themeTransition.y }}
      >
        {burstSparks.map((s, idx) => (
          <span
            key={idx}
            className={`theme-burst-spark ${idx % 2 === 0 ? 'is-alt' : ''}`}
            style={{ width: `${s.size}px`, height: `${s.size}px` }}
          />
        ))}
      </div>

      <div ref={emblemRef} className="theme-center-emblem">
        <span className="theme-emblem-halo" />
        <span className="theme-emblem-icon">
          {isToNight ? <MoonStar size={34} /> : <Sun size={34} />}
          <Heart size={16} fill="currentColor" className="theme-emblem-heart" />
        </span>
        <span className="theme-emblem-label">
          <Sparkles size={13} />
          {isToNight ? 'Entering Our Midnight Archive' : 'Entering Our Twilight Archive'}
        </span>
      </div>
    </div>
  );
}
