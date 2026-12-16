import { useEffect, useState } from 'react';

function detectLiteViewport() {
  if (typeof window === 'undefined') return false;
  if (window.Capacitor?.isNativePlatform?.() || window.Capacitor) return true;
  if (window.innerWidth <= 900) return true;
  const fineMouse = window.matchMedia?.('(any-hover: hover) and (any-pointer: fine)')?.matches;
  if (fineMouse === true) return false;
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  const noHover = window.matchMedia?.('(hover: none)')?.matches ?? false;
  return coarse && noHover;
}

/**
 * Shared mobile/touch performance detector so heavy desktop SVG filters,
 * MotionPath loops, and dense Canvas layers scale cleanly on phones/tablets.
 */
export function usePerformanceMode() {
  const [isLiteMode, setIsLiteMode] = useState(detectLiteViewport);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const sync = () => setIsLiteMode(detectLiteViewport());
    const mq = window.matchMedia?.('(pointer: coarse)');
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    if (mq?.addEventListener) {
      mq.addEventListener('change', sync);
    } else if (mq?.addListener) {
      mq.addListener(sync);
    }
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      if (mq?.removeEventListener) {
        mq.removeEventListener('change', sync);
      } else if (mq?.removeListener) {
        mq.removeListener(sync);
      }
    };
  }, []);

  return isLiteMode;
}
