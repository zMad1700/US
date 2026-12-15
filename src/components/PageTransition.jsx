import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Velvet clip-path curtain + perspective page entrance transition.
 */
export default function PageTransition({ children }) {
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current,
        {
          opacity: 0,
          y: 22,
          clipPath: 'inset(0 0 6% 0 round 12px)',
        },
        {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0 0 0% 0 round 0px)',
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,clipPath',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className="page-shell">
      {children}
    </div>
  );
}
