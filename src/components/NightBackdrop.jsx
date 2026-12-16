import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useArchive } from '../context/ArchiveContext';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { useReducedMotion } from '../hooks/useReducedMotion';
import ShootingStars from './ShootingStars';
import './NightBackdrop.css';

gsap.registerPlugin(MotionPathPlugin);

// Exact measured vertices of the giant constellation heart inside 775x762 artwork
const HEART_VERTICES = [
  { x: 391, y: 178, r: 4.2, delay: 0.0 }, // center cleft
  { x: 352, y: 130, r: 3.2, delay: 0.4 },
  { x: 308, y: 102, r: 4.4, delay: 0.8 }, // left peak
  { x: 245, y: 114, r: 4.0, delay: 1.2 }, // left shoulder
  { x: 218, y: 184, r: 4.2, delay: 0.3 }, // left outer edge
  { x: 248, y: 254, r: 3.4, delay: 0.9 },
  { x: 298, y: 314, r: 3.8, delay: 1.5 },
  { x: 352, y: 362, r: 3.3, delay: 0.6 },
  { x: 391, y: 406, r: 4.8, delay: 1.1 }, // bottom tip
  { x: 432, y: 356, r: 3.3, delay: 0.2 },
  { x: 485, y: 304, r: 3.8, delay: 1.3 },
  { x: 522, y: 244, r: 3.4, delay: 0.7 },
  { x: 554, y: 184, r: 4.2, delay: 1.6 }, // right outer edge
  { x: 532, y: 114, r: 4.0, delay: 0.5 }, // right shoulder
  { x: 470, y: 104, r: 4.4, delay: 1.0 }, // right peak
  { x: 428, y: 134, r: 3.2, delay: 1.4 },
];

const HEART_PATH_D =
  'M 391,178 L 352,130 L 308,102 L 245,114 L 218,184 L 248,254 L 298,314 L 352,362 L 391,406 L 432,356 L 485,304 L 522,244 L 554,184 L 532,114 L 470,104 L 428,134 Z';

// Internal geometric constellation filaments radiating from center star (391, 252)
const HEART_WEB_LINES = [
  { x1: 391, y1: 178, x2: 391, y2: 406 },
  { x1: 391, y1: 252, x2: 308, y2: 102 },
  { x1: 391, y1: 252, x2: 470, y2: 104 },
  { x1: 391, y1: 252, x2: 218, y2: 184 },
  { x1: 391, y1: 252, x2: 554, y2: 184 },
  { x1: 391, y1: 252, x2: 298, y2: 314 },
  { x1: 391, y1: 252, x2: 485, y2: 304 },
  { x1: 245, y1: 114, x2: 522, y2: 244 },
  { x1: 532, y1: 114, x2: 248, y2: 254 },
];

// Extended deep-sky stars for widescreen desktop sky wings
const NIGHT_WINGS_STARS = [
  { left: '4%', top: '12%', size: 2.2, delay: '0.3s' },
  { left: '9%', top: '28%', size: 2.6, delay: '1.2s' },
  { left: '14%', top: '18%', size: 1.8, delay: '0.7s' },
  { left: '18%', top: '42%', size: 2.3, delay: '1.8s' },
  { left: '7%', top: '56%', size: 2.0, delay: '0.9s' },
  { left: '12%', top: '68%', size: 2.4, delay: '1.5s' },
  { left: '21%', top: '31%', size: 1.9, delay: '0.4s' },
  { left: '79%', top: '26%', size: 2.4, delay: '1.1s' },
  { left: '84%', top: '14%', size: 2.0, delay: '0.6s' },
  { left: '88%', top: '38%', size: 2.7, delay: '1.7s' },
  { left: '93%', top: '21%', size: 1.9, delay: '0.2s' },
  { left: '91%', top: '54%', size: 2.3, delay: '1.4s' },
  { left: '82%', top: '64%', size: 2.1, delay: '0.8s' },
  { left: '96%', top: '41%', size: 2.5, delay: '1.9s' },
];

/**
 * Hybrid Constellation Heart & Night Sky Backdrop:
 * - Optical screen-blended SVG Gaussian bloom layer pulsing directly over the red heart
 * - Travelling neon energy filament + twin MotionPath starlight comets orbiting the heart perimeter
 * - Shimmering internal geometric web lines & cross-flare star vertices
 * - Couple moonlight halo & horizon atmospheric depth
 */
export default function NightBackdrop() {
  const { archive } = useArchive();
  const backdropSrc = archive.config.heroImage;
  const hasCustomPhoto = Boolean(archive.config.customHeroImage);
  const rootRef = useRef(null);
  const svgRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isLiteMode = usePerformanceMode();

  useEffect(() => {
    if (reducedMotion || hasCustomPhoto || isLiteMode || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      // 1. Optical screen-bloom layer breathing over the red constellation heart (desktop)
      gsap.fromTo(
        '.night-heart-optical-bloom',
        { opacity: 0.42 },
        {
          opacity: 0.92,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        }
      );

      // 2. Soft crimson-coral radial aura & pulse ring around heart center
      gsap.fromTo(
        '.night-heart-aura',
        { scale: 0.92, opacity: 0.55 },
        {
          scale: 1.14,
          opacity: 0.98,
          duration: 3.1,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          transformOrigin: '391px 250px',
        }
      );

      gsap.fromTo(
        '.night-heart-shock-ring',
        { scale: 0.65, opacity: 0.55 },
        {
          scale: 1.38,
          opacity: 0,
          duration: 3.8,
          repeat: -1,
          ease: 'power2.out',
          transformOrigin: '391px 250px',
        }
      );

      // 3. Travelling neon filament loop along the exact heart contour
      const trace = svgRef.current?.querySelector('.heart-energy-trace');
      if (trace) {
        const len = trace.getTotalLength ? trace.getTotalLength() : 1200;
        gsap.set(trace, {
          strokeDasharray: `${Math.round(len * 0.22)} ${Math.round(len * 0.78)}`,
          strokeDashoffset: 0,
        });
        gsap.to(trace, {
          strokeDashoffset: -len,
          duration: 6.5,
          repeat: -1,
          ease: 'none',
        });
      }

      // 4. Twin MotionPath comets orbiting around the giant heart in counter-phases
      const heartPath = svgRef.current?.querySelector('#constellationHeartPath');
      if (heartPath) {
        gsap.to('#heart-comet-crimson', {
          duration: 7.5,
          repeat: -1,
          ease: 'none',
          motionPath: {
            path: '#constellationHeartPath',
            align: '#constellationHeartPath',
            alignOrigin: [0.5, 0.5],
            start: 0,
            end: 1,
          },
        });

        gsap.to('#heart-comet-ice', {
          duration: 7.5,
          repeat: -1,
          ease: 'none',
          motionPath: {
            path: '#constellationHeartPath',
            align: '#constellationHeartPath',
            alignOrigin: [0.5, 0.5],
            start: 0.5,
            end: 1.5,
          },
        });
      }

      // 5. Internal geometric constellation web shimmer
      gsap.utils.toArray('.heart-web-line').forEach((line, idx) => {
        gsap.fromTo(
          line,
          { opacity: 0.14 },
          {
            opacity: 0.62,
            duration: 1.9 + (idx % 4) * 0.45,
            delay: (idx % 3) * 0.35,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          }
        );
      });

      // 6. Starlight cross-flares pulsing on all 16 constellation vertices
      gsap.utils.toArray('.heart-vertex-flare').forEach((node, idx) => {
        const cfg = HEART_VERTICES[idx];
        gsap.fromTo(
          node,
          { opacity: 0.35, scale: 0.7 },
          {
            opacity: 1,
            scale: 1.45,
            duration: 1.7 + (idx % 3) * 0.5,
            delay: cfg?.delay || 0,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            transformOrigin: 'center center',
          }
        );
      });

      // 7. Gentle center star rotation & couple horizon backlight breath
      gsap.to('.heart-core-star', {
        rotation: 180,
        scale: 1.25,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        transformOrigin: '391px 252px',
      });

      gsap.fromTo(
        '.couple-night-backlight',
        { opacity: 0.32, scale: 0.96 },
        {
          opacity: 0.62,
          scale: 1.06,
          duration: 4.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          transformOrigin: '388px 690px',
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion, hasCustomPhoto, isLiteMode]);

  return (
    <div ref={rootRef} className="night-global-backdrop" aria-hidden="true">
      {/* Extended Midnight Sky & Stars for Widescreen Monitors */}
      {!isLiteMode && (
        <div className="night-sky-wings">
          {NIGHT_WINGS_STARS.map((star, idx) => (
            <span
              key={idx}
              className="night-wing-star"
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Centered Blended Artwork & Aligned Hybrid SVG Effects */}
      <div className="night-backdrop-stage">
        {hasCustomPhoto || isLiteMode ? (
          <>
            <img
              src={backdropSrc}
              alt=""
              className={`night-global-img ${hasCustomPhoto ? 'is-custom' : ''}`}
              decoding="async"
            />
            {!reducedMotion && !hasCustomPhoto && (
              <>
                <div className="night-lite-heart-aura" aria-hidden="true" />
                <svg
                  className="night-lite-fx-svg"
                  viewBox="0 0 775 762"
                  preserveAspectRatio="xMidYMax slice"
                >
                  <defs>
                    <radialGradient id="liteHeartAuraGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ff5e72" stopOpacity="0.46" />
                      <stop offset="50%" stopColor="#ff2e4c" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#ff2e4c" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="liteCoupleBacklight" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#5ec3ff" stopOpacity="0.34" />
                      <stop offset="55%" stopColor="#ff4c64" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#041525" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Soft Heart Aura + Shock Wave Ring */}
                  <circle
                    className="night-lite-aura-circle"
                    cx="391"
                    cy="250"
                    r="230"
                    fill="url(#liteHeartAuraGrad)"
                  />
                  <circle
                    className="night-lite-shock-ring"
                    cx="391"
                    cy="250"
                    r="142"
                    fill="none"
                    stroke="rgba(255, 112, 134, 0.5)"
                    strokeWidth="2.4"
                  />

                  {/* Shimmering Geometric Constellation Web Lines */}
                  <g>
                    {HEART_WEB_LINES.map((line, idx) => (
                      <line
                        key={idx}
                        className={`night-lite-web-line group-${idx % 3}`}
                        x1={line.x1}
                        y1={line.y1}
                        x2={line.x2}
                        y2={line.y2}
                        stroke="rgba(255, 168, 182, 0.68)"
                        strokeWidth="1.35"
                      />
                    ))}
                  </g>

                  {/* Glowing Dual-Layer Neon Heart Perimeter */}
                  <path
                    d={HEART_PATH_D}
                    fill="none"
                    stroke="rgba(255, 76, 98, 0.3)"
                    strokeWidth="9"
                    strokeLinejoin="round"
                  />
                  <path
                    className="night-lite-heart-filament"
                    d={HEART_PATH_D}
                    fill="none"
                    stroke="#ff96a4"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Twin Starlight Comets Orbiting Exact Heart Perimeter (native SMIL GPU motion) */}
                  <g>
                    <circle cx="0" cy="0" r="11" fill="rgba(255, 70, 92, 0.28)" />
                    <circle cx="0" cy="0" r="6.5" fill="rgba(255, 96, 118, 0.58)" />
                    <circle cx="0" cy="0" r="3.2" fill="#fff2f4" />
                    <animateMotion dur="7.5s" repeatCount="indefinite" path={HEART_PATH_D} />
                  </g>
                  <g>
                    <circle cx="0" cy="0" r="10.5" fill="rgba(124, 196, 255, 0.28)" />
                    <circle cx="0" cy="0" r="6" fill="rgba(124, 196, 255, 0.56)" />
                    <circle cx="0" cy="0" r="3" fill="#eaf7ff" />
                    <animateMotion
                      dur="7.5s"
                      begin="-3.75s"
                      repeatCount="indefinite"
                      path={HEART_PATH_D}
                    />
                  </g>

                  {/* Center Rotating Constellation Core Star */}
                  <g className="night-lite-core-star">
                    <circle cx="391" cy="252" r="15" fill="rgba(255, 128, 148, 0.26)" />
                    <path
                      d="M 391 235 L 393.8 249.2 L 408 252 L 393.8 254.8 L 391 269 L 388.2 254.8 L 374 252 L 388.2 249.2 Z"
                      fill="#fff0f3"
                    />
                  </g>

                  {/* All 16 Glowing Constellation Vertex Flares */}
                  <g>
                    {HEART_VERTICES.map((v, idx) => (
                      <g
                        key={idx}
                        className={`night-lite-vertex group-${idx % 4}`}
                        transform={`translate(${v.x}, ${v.y})`}
                      >
                        <circle r={v.r * 2.3} fill="rgba(255, 86, 108, 0.22)" />
                        <circle r={v.r * 1.4} fill="rgba(255, 114, 134, 0.5)" />
                        <circle r={v.r * 0.6} fill="#fff6f8" />
                        <line
                          x1={-v.r * 2.3}
                          y1="0"
                          x2={v.r * 2.3}
                          y2="0"
                          stroke="rgba(255, 224, 230, 0.88)"
                          strokeWidth="1.05"
                        />
                        <line
                          x1="0"
                          y1={-v.r * 2.3}
                          x2="0"
                          y2={v.r * 2.3}
                          stroke="rgba(255, 224, 230, 0.88)"
                          strokeWidth="1.05"
                        />
                      </g>
                    ))}
                  </g>

                  {/* Moonlight Backlight Halo Behind Couple Silhouette */}
                  <ellipse
                    className="night-lite-couple-glow"
                    cx="388"
                    cy="690"
                    rx="138"
                    ry="70"
                    fill="url(#liteCoupleBacklight)"
                  />
                </svg>
              </>
            )}
          </>
        ) : (
          <svg
            ref={svgRef}
            className="night-global-svg"
            viewBox="0 0 775 762"
            preserveAspectRatio="xMidYMax slice"
          >
            <defs>
              {!isLiteMode && (
                <>
                  <filter id="nightHeartOpticalBloom" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="8.5" />
                  </filter>

                  <filter id="nightNeonGlow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="4.5" result="blur1" />
                    <feGaussianBlur stdDeviation="10" result="blur2" />
                    <feMerge>
                      <feMergeNode in="blur2" />
                      <feMergeNode in="blur1" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <filter id="nightSoftMaskBlur">
                    <feGaussianBlur stdDeviation="24" />
                  </filter>

                  <mask id="nightHeartBloomMask">
                    <rect width="775" height="762" fill="black" />
                    <ellipse
                      cx="391"
                      cy="248"
                      rx="210"
                      ry="185"
                      fill="white"
                      filter="url(#nightSoftMaskBlur)"
                    />
                  </mask>
                </>
              )}

              <radialGradient id="heartCenterAuraGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff5e72" stopOpacity="0.48" />
                <stop offset="48%" stopColor="#ff2e4c" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#ff2e4c" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="coupleBacklightGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#5ec3ff" stopOpacity="0.34" />
                <stop offset="52%" stopColor="#ff4c64" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#041525" stopOpacity="0" />
              </radialGradient>

              <path id="constellationHeartPath" d={HEART_PATH_D} fill="none" />
            </defs>

            {/* 1. Base Constellation Heart & Couple Image */}
            <image
              href={backdropSrc}
              x="0"
              y="0"
              width="775"
              height="762"
              preserveAspectRatio="none"
            />

            {!reducedMotion && (
              <>
                {/* 2. Desktop Optical Screen-Blended Bloom Copy (skipped on mobile to avoid slow blur) */}
                {!isLiteMode && (
                  <g
                    mask="url(#nightHeartBloomMask)"
                    className="night-heart-optical-bloom"
                    style={{ mixBlendMode: 'screen' }}
                  >
                    <image
                      href={backdropSrc}
                      x="0"
                      y="0"
                      width="775"
                      height="762"
                      preserveAspectRatio="none"
                      filter="url(#nightHeartOpticalBloom)"
                    />
                  </g>
                )}

                {/* 3. Ambient Crimson Heart Aura + Expanding Pulse Wave (fast GPU gradient on all devices) */}
                <circle
                  className="night-heart-aura"
                  cx="391"
                  cy="250"
                  r="235"
                  fill="url(#heartCenterAuraGrad)"
                  style={isLiteMode ? undefined : { mixBlendMode: 'screen' }}
                />
                <circle
                  className="night-heart-shock-ring"
                  cx="391"
                  cy="250"
                  r="145"
                  fill="none"
                  stroke="rgba(255, 102, 124, 0.44)"
                  strokeWidth="2.2"
                />

                {/* 4. Shimmering Internal Geometric Web Lines */}
                <g filter={isLiteMode ? undefined : 'url(#nightNeonGlow)'}>
                  {HEART_WEB_LINES.map((line, idx) => (
                    <line
                      key={idx}
                      className="heart-web-line"
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke="rgba(255, 168, 182, 0.72)"
                      strokeWidth={isLiteMode ? '1.35' : '1.15'}
                    />
                  ))}
                </g>

                {/* 5. Travelling Energy Filament Along Heart Contour (layered halo for mobile + glow on desktop) */}
                <path
                  d={HEART_PATH_D}
                  fill="none"
                  stroke="rgba(255, 86, 108, 0.28)"
                  strokeWidth="7"
                  strokeLinejoin="round"
                />
                <path
                  className="heart-energy-trace"
                  d={HEART_PATH_D}
                  fill="none"
                  stroke="#ff96a4"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  filter={isLiteMode ? undefined : 'url(#nightNeonGlow)'}
                  opacity="0.95"
                />

                {/* 6. Twin Orbiting Starlight Comets on the Heart Path */}
                <g id="heart-comet-crimson" filter={isLiteMode ? undefined : 'url(#nightNeonGlow)'}>
                  <circle cx="0" cy="0" r="12" fill="rgba(255, 70, 92, 0.24)" />
                  <circle cx="0" cy="0" r="7" fill="rgba(255, 92, 114, 0.48)" />
                  <circle cx="0" cy="0" r="3.4" fill="#fff0f2" />
                </g>
                <g id="heart-comet-ice" filter={isLiteMode ? undefined : 'url(#nightNeonGlow)'}>
                  <circle cx="0" cy="0" r="11" fill="rgba(124, 196, 255, 0.24)" />
                  <circle cx="0" cy="0" r="6.5" fill="rgba(124, 196, 255, 0.48)" />
                  <circle cx="0" cy="0" r="3" fill="#e6f5ff" />
                </g>

                {/* 7. Center Constellation Core Star Flare */}
                <g className="heart-core-star" filter={isLiteMode ? undefined : 'url(#nightNeonGlow)'}>
                  <circle cx="391" cy="252" r="14" fill="rgba(255, 128, 148, 0.22)" />
                  <path
                    d="M 391 236 L 393.5 249.5 L 407 252 L 393.5 254.5 L 391 268 L 388.5 254.5 L 375 252 L 388.5 249.5 Z"
                    fill="#ffeef1"
                    opacity="0.95"
                  />
                </g>

                {/* 8. Twinkling Cross-Flare Star Vertices */}
                <g filter={isLiteMode ? undefined : 'url(#nightNeonGlow)'}>
                  {HEART_VERTICES.map((v, idx) => (
                    <g
                      key={idx}
                      className="heart-vertex-flare"
                      transform={`translate(${v.x}, ${v.y})`}
                    >
                      <circle r={v.r * 2.2} fill="rgba(255, 86, 108, 0.2)" />
                      <circle r={v.r * 1.35} fill="rgba(255, 110, 130, 0.48)" />
                      <circle r={v.r * 0.58} fill="#fff5f7" />
                      <line
                        x1={-v.r * 2.2}
                        y1="0"
                        x2={v.r * 2.2}
                        y2="0"
                        stroke="rgba(255, 224, 230, 0.85)"
                        strokeWidth="1"
                      />
                      <line
                        x1="0"
                        y1={-v.r * 2.2}
                        x2="0"
                        y2={v.r * 2.2}
                        stroke="rgba(255, 224, 230, 0.85)"
                        strokeWidth="1"
                      />
                    </g>
                  ))}
                </g>

                {/* 9. Subtle Moonlight Rim Halo Behind Couple Silhouette */}
                <ellipse
                  className="couple-night-backlight"
                  cx="388"
                  cy="690"
                  rx="135"
                  ry="68"
                  fill="url(#coupleBacklightGrad)"
                  style={isLiteMode ? undefined : { mixBlendMode: 'screen' }}
                />
              </>
            )}
          </svg>
        )}
      </div>

      <div className="night-ground-extension" />
      <div className="night-global-tint" />
      <ShootingStars />
    </div>
  );
}
