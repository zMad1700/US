import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Runs a GSAP animation callback scoped to `scopeRef`, automatically handling
 * ScrollTrigger registration, cleanup on unmount, and prefers-reduced-motion.
 */
export function useGsapScope(scopeRef, setupFn, deps = []) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return undefined;

    const ctx = gsap.context(() => {
      setupFn(gsap, ScrollTrigger);
    }, scopeRef);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, ...deps]);
}
