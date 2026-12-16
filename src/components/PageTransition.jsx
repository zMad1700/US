import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Fast GPU-only page entrance transition (zero clip-path layout repaint on mobile).
 */
export default function PageTransition({ children }) {
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isLiteMode = usePerformanceMode();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current,
        {
          opacity: 0,
          y: isLiteMode ? 6 : 12,
        },
        {
          opacity: 1,
          y: 0,
          duration: isLiteMode ? 0.18 : 0.28,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion, isLiteMode]);

  return (
    <div ref={containerRef} className="page-shell">
      {children}
    </div>
  );
}
