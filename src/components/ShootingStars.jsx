import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { useReducedMotion } from '../hooks/useReducedMotion';
import './ShootingStars.css';

const STAR_TRAJECTORIES = [
  { id: 's1', startX: '28%', startY: '9%', travelX: -280, travelY: 162, delay: 0 },
  { id: 's2', startX: '83%', startY: '7%', travelX: -320, travelY: 185, delay: 0.35 },
  { id: 's3', startX: '93%', startY: '21%', travelX: -260, travelY: 150, delay: 0.72 },
];

const TWINKLE_STARS = [
  { left: '10%', top: '14%', size: 2.2, delay: '0.2s' },
  { left: '18%', top: '27%', size: 2.5, delay: '1.1s' },
  { left: '31%', top: '11%', size: 1.8, delay: '0.7s' },
  { left: '43%', top: '19%', size: 2.1, delay: '1.9s' },
  { left: '57%', top: '8%', size: 2.4, delay: '0.4s' },
  { left: '66%', top: '20%', size: 1.8, delay: '1.5s' },
  { left: '77%', top: '13%', size: 2.6, delay: '0.9s' },
  { left: '89%', top: '24%', size: 2.1, delay: '2.2s' },
  { left: '7%', top: '34%', size: 1.8, delay: '1.4s' },
  { left: '94%', top: '33%', size: 2.2, delay: '0.6s' },
];

/**
 * Animated diagonal shooting stars that fire right on a 5-second cadence (desktop),
 * or pure-CSS twinkling stars on mobile/Capacitor (`isLiteMode`).
 */
export default function ShootingStars() {
  const layerRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isLiteMode = usePerformanceMode();

  useEffect(() => {
    if (reducedMotion || isLiteMode || !layerRef.current) return undefined;

    let intervalId = null;

    const ctx = gsap.context(() => {
      const stars = gsap.utils.toArray('.shooting-star-item');

      const fireWave = () => {
        STAR_TRAJECTORIES.forEach((cfg, idx) => {
          const el = stars[idx];
          if (!el) return;

          gsap.killTweensOf(el);
          gsap
            .timeline({ delay: cfg.delay })
            .set(el, { x: 0, y: 0, opacity: 0, scaleX: 0.35 })
            .to(el, {
              opacity: 1,
              scaleX: 1,
              duration: 0.24,
              ease: 'power1.out',
            })
            .to(
              el,
              {
                x: cfg.travelX,
                y: cfg.travelY,
                duration: 1.25,
                ease: 'power2.inOut',
              },
              '<'
            )
            .to(
              el,
              {
                opacity: 0,
                scaleX: 0.45,
                duration: 0.42,
                ease: 'power1.in',
              },
              '-=0.42'
            );
        });
      };

      // Initial streak right after hero loads, then repeat every 5 seconds
      const initialTimer = window.setTimeout(fireWave, 450);
      intervalId = window.setInterval(fireWave, 5000);

      return () => {
        window.clearTimeout(initialTimer);
        if (intervalId) window.clearInterval(intervalId);
      };
    }, layerRef);

    return () => {
      if (intervalId) window.clearInterval(intervalId);
      ctx.revert();
    };
  }, [reducedMotion, isLiteMode]);

  const starsToRender = isLiteMode ? TWINKLE_STARS.slice(0, 8) : TWINKLE_STARS;

  return (
    <div ref={layerRef} className="shooting-stars-layer" aria-hidden="true">
      {starsToRender.map((star, idx) => (
        <span
          key={idx}
          className="twilight-star"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.delay,
          }}
        />
      ))}

      {!reducedMotion &&
        STAR_TRAJECTORIES.map((cfg) => (
          <div
            key={cfg.id}
            className={`shooting-star-item ${isLiteMode ? 'is-css-glide' : ''}`}
            style={
              isLiteMode
                ? {
                    left: cfg.startX,
                    top: cfg.startY,
                    '--star-dx': `${cfg.travelX}px`,
                    '--star-dy': `${cfg.travelY}px`,
                    animationDelay: `${cfg.delay + 0.4}s`,
                  }
                : { left: cfg.startX, top: cfg.startY, opacity: 0 }
            }
          >
            <span className="shooting-star-head" />
            <span className="shooting-star-tail" />
          </div>
        ))}
    </div>
  );
}
