import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Glowing rose-gold reading thread along the top edge synced to page scroll.
 */
export default function ScrollProgressBar() {
  const barRef = useRef(null);
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const isLiteMode = usePerformanceMode();

  useEffect(() => {
    if (reducedMotion || isLiteMode || !barRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(barRef.current, { scaleX: 0, transformOrigin: 'left center' });
      gsap.to(barRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      });
    }, barRef);

    return () => ctx.revert();
  }, [location.pathname, reducedMotion, isLiteMode]);

  if (reducedMotion || isLiteMode) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        zIndex: 55,
        pointerEvents: 'none',
        background: 'rgba(255, 255, 255, 0.06)',
      }}
    >
      <div
        ref={barRef}
        style={{
          width: '100%',
          height: '100%',
          background:
            'linear-gradient(90deg, var(--burgundy), var(--rose-pink), var(--gold-accent))',
          boxShadow: 'var(--glow-rose)',
        }}
      />
    </div>
  );
}
