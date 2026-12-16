import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useArchive } from '../context/ArchiveContext';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * GSAP quickTo ambient halo that softly follows the pointer
 * on desktop devices, shifting between warm rose-gold and midnight starlight-crimson.
 */
export default function CursorAura() {
  const { isNightMode } = useArchive();
  const auraRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isLiteMode = usePerformanceMode();

  useEffect(() => {
    if (reducedMotion || isLiteMode || typeof window === 'undefined') return undefined;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch || !auraRef.current) return undefined;

    const el = auraRef.current;
    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });

    const xTo = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' });

    const onMove = (e) => {
      gsap.to(el, { opacity: 1, duration: 0.4, overwrite: 'auto' });
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const onLeave = () => {
      gsap.to(el, { opacity: 0, duration: 0.4, overwrite: 'auto' });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion, isLiteMode]);

  if (reducedMotion || isLiteMode) return null;

  return (
    <div
      ref={auraRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '320px',
        height: '320px',
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: 1,
        background: isNightMode
          ? 'radial-gradient(circle, rgba(255, 76, 94, 0.16) 0%, rgba(124, 196, 255, 0.08) 38%, transparent 72%)'
          : 'radial-gradient(circle, rgba(233, 166, 187, 0.14) 0%, rgba(201, 164, 106, 0.06) 38%, transparent 72%)',
        filter: 'blur(12px)',
        mixBlendMode: 'screen',
      }}
    />
  );
}
