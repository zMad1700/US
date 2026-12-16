import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useArchive } from '../context/ArchiveContext';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { useReducedMotion } from '../hooks/useReducedMotion';
import ShootingStars from './ShootingStars';
import './TwilightBackdrop.css';

gsap.registerPlugin(MotionPathPlugin);

// Mapped city building & neon skyline lights (in 1344x756 image coordinates, clear of couple)
const CITY_LIGHTS = [
  // Left skyline towers & windows
  { x: 74, y: 518, r: 2.4, color: '#ffd996', dur: 2.4, delay: 0.1 },
  { x: 82, y: 542, r: 2.0, color: '#ff9ec4', dur: 3.1, delay: 0.8 },
  { x: 112, y: 536, r: 2.6, color: '#9de3ff', dur: 2.7, delay: 0.4 },
  { x: 146, y: 558, r: 3.2, color: '#ffd38c', dur: 2.2, delay: 1.3 },
  { x: 186, y: 508, r: 2.3, color: '#ff9cc3', dur: 2.9, delay: 0.6 },
  { x: 192, y: 528, r: 2.1, color: '#ffe5ad', dur: 1.9, delay: 1.7 },
  { x: 242, y: 576, r: 3.5, color: '#ffd996', dur: 2.5, delay: 0.2 },
  { x: 288, y: 598, r: 3.0, color: '#ff8fb8', dur: 3.2, delay: 1.1 },
  { x: 325, y: 522, r: 2.4, color: '#9be2ff', dur: 2.6, delay: 0.9 },
  { x: 332, y: 546, r: 2.2, color: '#ffe3a8', dur: 2.1, delay: 1.8 },
  { x: 374, y: 562, r: 2.8, color: '#ffd48c', dur: 2.8, delay: 0.5 },
  { x: 406, y: 540, r: 2.3, color: '#d09cff', dur: 2.3, delay: 1.4 },
  { x: 432, y: 595, r: 3.4, color: '#ffe6b0', dur: 2.0, delay: 0.3 },
  { x: 462, y: 558, r: 2.5, color: '#ff9bc2', dur: 3.0, delay: 1.6 },
  // Center sunlit skyline gap between the couple
  { x: 652, y: 534, r: 2.3, color: '#ffe5b4', dur: 2.4, delay: 0.7 },
  { x: 668, y: 552, r: 2.8, color: '#ffd590', dur: 1.9, delay: 1.2 },
  { x: 682, y: 544, r: 2.2, color: '#ff9ec4', dur: 2.7, delay: 0.2 },
  // Right skyline towers & neon clusters
  { x: 856, y: 528, r: 2.6, color: '#ffd996', dur: 2.3, delay: 0.5 },
  { x: 874, y: 556, r: 3.0, color: '#ff97bf', dur: 2.8, delay: 1.5 },
  { x: 902, y: 518, r: 2.4, color: '#ffe7b8', dur: 2.1, delay: 0.9 },
  { x: 938, y: 562, r: 3.2, color: '#ffd58c', dur: 2.6, delay: 0.1 },
  { x: 966, y: 504, r: 2.3, color: '#9ee4ff', dur: 3.1, delay: 1.3 },
  { x: 974, y: 536, r: 2.6, color: '#ffe3a8', dur: 2.0, delay: 0.6 },
  { x: 1012, y: 548, r: 2.8, color: '#ff9cc3', dur: 2.9, delay: 1.8 },
  { x: 1044, y: 582, r: 3.3, color: '#ffd996', dur: 2.4, delay: 0.4 },
  { x: 1088, y: 530, r: 2.4, color: '#cfa3ff', dur: 2.7, delay: 1.1 },
  { x: 1126, y: 566, r: 2.9, color: '#ffe5b0', dur: 2.2, delay: 0.8 },
  { x: 1172, y: 542, r: 2.5, color: '#ff9bc2', dur: 3.0, delay: 1.6 },
  { x: 1218, y: 564, r: 2.6, color: '#ffd996', dur: 2.5, delay: 0.3 },
  { x: 1265, y: 546, r: 2.4, color: '#9de3ff', dur: 2.8, delay: 1.2 },
];

// Traffic vehicles gliding along exact road paths in the cityscape
const TRAFFIC_CARS = [
  // Road 1: Left bright avenue curving toward bottom-left
  { id: 'c1', path: '#roadLeftAvenue', reverse: false, dur: 5.8, delay: 0.0, color: '#fff0c2', glow: '#ffd27a', size: 3.2 },
  { id: 'c2', path: '#roadLeftAvenue', reverse: false, dur: 6.4, delay: 2.1, color: '#fff2cc', glow: '#ffc966', size: 2.8 },
  { id: 'c3', path: '#roadLeftAvenue', reverse: false, dur: 5.5, delay: 4.0, color: '#ffe8b5', glow: '#ffb85c', size: 3.0 },
  { id: 'c4', path: '#roadLeftAvenue', reverse: true, dur: 6.2, delay: 0.9, color: '#ff6f91', glow: '#ff426e', size: 2.8 },
  { id: 'c5', path: '#roadLeftAvenue', reverse: true, dur: 5.9, delay: 3.4, color: '#ff7b9c', glow: '#ff4d79', size: 2.6 },

  // Road 2: Left horizontal cross-street
  { id: 'c6', path: '#roadLeftCross', reverse: false, dur: 7.4, delay: 0.4, color: '#fff0c4', glow: '#ffd580', size: 2.4 },
  { id: 'c7', path: '#roadLeftCross', reverse: false, dur: 7.0, delay: 3.9, color: '#ffe9b8', glow: '#ffc766', size: 2.3 },
  { id: 'c8', path: '#roadLeftCross', reverse: true, dur: 7.8, delay: 1.8, color: '#ff6f91', glow: '#ff3b69', size: 2.3 },
  { id: 'c9', path: '#roadLeftCross', reverse: true, dur: 6.8, delay: 5.1, color: '#ff7d9e', glow: '#ff4f7d', size: 2.2 },

  // Road 3: Right city boulevard
  { id: 'c10', path: '#roadRightBlvd', reverse: false, dur: 8.2, delay: 0.3, color: '#fff2c8', glow: '#ffd37d', size: 2.5 },
  { id: 'c11', path: '#roadRightBlvd', reverse: false, dur: 7.5, delay: 3.6, color: '#ffebb8', glow: '#ffc466', size: 2.4 },
  { id: 'c12', path: '#roadRightBlvd', reverse: true, dur: 8.0, delay: 1.5, color: '#ff6d8f', glow: '#ff3b69', size: 2.4 },
  { id: 'c13', path: '#roadRightBlvd', reverse: true, dur: 7.2, delay: 5.0, color: '#ff7b9c', glow: '#ff4d79', size: 2.3 },

  // Road 4: Right diagonal avenue
  { id: 'c14', path: '#roadRightDiag', reverse: false, dur: 5.4, delay: 0.7, color: '#fff1c6', glow: '#ffd27a', size: 2.7 },
  { id: 'c15', path: '#roadRightDiag', reverse: true, dur: 6.0, delay: 2.8, color: '#ff6f91', glow: '#ff406c', size: 2.5 },
];

/**
 * Fully alive 1344x756 twilight cityscape & rooftop couple backdrop:
 * - Drifting sunlit sunset clouds & mist
 * - City building lights glowing on and off
 * - Two-way busy car headlights/taillights moving along the roads
 * - Living anime couple (gentle breathing, soft hair breeze ripple, & natural blink)
 * - 5-second diagonal shooting stars
 */
export default function TwilightBackdrop() {
  const { archive } = useArchive();
  const hasCustomPhoto = Boolean(archive.config.customHeroImage);
  const backdropSrc = archive.config.heroImage;
  const svgRef = useRef(null);
  const cloudLayerRef = useRef(null);
  const girlBodyRef = useRef(null);
  const boyBodyRef = useRef(null);
  const girlDispRef = useRef(null);
  const boyDispRef = useRef(null);
  const girlOffsetRef = useRef(null);
  const boyOffsetRef = useRef(null);
  const girlEyeRef = useRef(null);
  const boyEyeRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isLiteMode = usePerformanceMode();

  useEffect(() => {
    if (reducedMotion || hasCustomPhoto || isLiteMode || !svgRef.current) return undefined;

    const ctx = gsap.context(() => {
      // 1. Drifting painted clouds + atmospheric sunset mist wisps
      if (cloudLayerRef.current) {
        gsap.fromTo(
          cloudLayerRef.current,
          { x: -16 },
          { x: 18, duration: 16, repeat: -1, yoyo: true, ease: 'sine.inOut' }
        );
      }

      gsap.utils.toArray('.cloud-mist-wisp').forEach((wisp, idx) => {
        gsap.fromTo(
          wisp,
          { x: idx % 2 === 0 ? -55 : 45, opacity: 0.14 },
          {
            x: idx % 2 === 0 ? 65 : -55,
            opacity: 0.34,
            duration: 14 + idx * 3,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          }
        );
      });

      // 2. City lights glowing on and off organically
      gsap.utils.toArray('.city-light-dot').forEach((dot, idx) => {
        const cfg = CITY_LIGHTS[idx];
        if (!cfg) return;
        gsap.fromTo(
          dot,
          { opacity: 0.12, scale: 0.7 },
          {
            opacity: 1,
            scale: 1.3,
            duration: cfg.dur,
            delay: cfg.delay,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            transformOrigin: 'center center',
          }
        );
      });

      // 3. Busy city traffic flowing along road curves
      TRAFFIC_CARS.forEach((car) => {
        const el = svgRef.current.querySelector(`#traffic-${car.id}`);
        if (!el) return;
        gsap.to(el, {
          duration: car.dur,
          delay: car.delay,
          repeat: -1,
          ease: 'none',
          motionPath: {
            path: car.path,
            align: car.path,
            alignOrigin: [0.5, 0.5],
            autoRotate: true,
            start: car.reverse ? 1 : 0,
            end: car.reverse ? 0 : 1,
          },
        });
      });

      // 4. Anime couple subtle breathing, gentle head sway & soft evening hair ripple
      if (girlBodyRef.current) {
        gsap.to(girlBodyRef.current, {
          y: -2.4,
          scaleY: 1.007,
          rotation: 0.45,
          transformOrigin: '590px 690px',
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (boyBodyRef.current) {
        gsap.to(boyBodyRef.current, {
          y: -2.2,
          scaleY: 1.006,
          rotation: -0.4,
          transformOrigin: '765px 690px',
          duration: 4.1,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 0.7,
        });
      }

      if (girlDispRef.current && girlOffsetRef.current) {
        gsap.fromTo(
          girlDispRef.current,
          { attr: { scale: 3 } },
          { attr: { scale: 11 }, duration: 3.1, repeat: -1, yoyo: true, ease: 'sine.inOut' }
        );
        gsap.fromTo(
          girlOffsetRef.current,
          { attr: { dx: 12, dy: -4 } },
          { attr: { dx: -18, dy: 6 }, duration: 4.2, repeat: -1, yoyo: true, ease: 'sine.inOut' }
        );
      }

      if (boyDispRef.current && boyOffsetRef.current) {
        gsap.fromTo(
          boyDispRef.current,
          { attr: { scale: 2 } },
          { attr: { scale: 7 }, duration: 2.9, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 0.5 }
        );
        gsap.fromTo(
          boyOffsetRef.current,
          { attr: { dx: 8, dy: -3 } },
          { attr: { dx: -14, dy: 5 }, duration: 3.9, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 0.4 }
        );
      }

      // 5. Subtle natural eye blinks every ~4.5 seconds
      const blinkLoop = (el, offsetDelay) => {
        if (!el) return;
        gsap.timeline({ repeat: -1, repeatDelay: 4.4, delay: offsetDelay })
          .set(el, { opacity: 0 })
          .to(el, { opacity: 0.9, duration: 0.08, ease: 'power1.in' })
          .to(el, { opacity: 0, duration: 0.14, ease: 'power1.out' });
      };
      blinkLoop(girlEyeRef.current, 1.4);
      blinkLoop(boyEyeRef.current, 2.9);
    }, svgRef);

    return () => ctx.revert();
  }, [reducedMotion, hasCustomPhoto, isLiteMode]);

  return (
    <div className="twilight-global-backdrop" aria-hidden="true">
      {hasCustomPhoto || isLiteMode ? (
        <>
          <img
            src={backdropSrc}
            alt=""
            className="twilight-global-img"
            decoding="async"
          />
          {!reducedMotion && !hasCustomPhoto && (
            <svg
              className="twilight-lite-fx-svg"
              viewBox="0 0 1344 756"
              preserveAspectRatio="xMidYMax slice"
            >
              <defs>
                <radialGradient id="twLiteWarm" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffbfa8" stopOpacity="0.46" />
                  <stop offset="58%" stopColor="#f48b94" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#f48b94" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="twLiteRose" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#e58ca8" stopOpacity="0.34" />
                  <stop offset="62%" stopColor="#9a5388" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#9a5388" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse
                className="twilight-lite-mist"
                cx="420"
                cy="365"
                rx="280"
                ry="72"
                fill="url(#twLiteWarm)"
              />
              <ellipse
                className="twilight-lite-mist delay-1"
                cx="920"
                cy="360"
                rx="280"
                ry="72"
                fill="url(#twLiteRose)"
              />
              <ellipse
                className="twilight-lite-mist delay-2"
                cx="672"
                cy="405"
                rx="240"
                ry="90"
                fill="url(#twLiteWarm)"
              />
              <g>
                {CITY_LIGHTS.map((light, idx) => (
                  <g key={idx} className={`twilight-lite-dot group-${idx % 3}`}>
                    <circle cx={light.x} cy={light.y} r={light.r * 3.0} fill={light.color} opacity="0.22" />
                    <circle cx={light.x} cy={light.y} r={light.r * 1.7} fill={light.color} opacity="0.46" />
                    <circle cx={light.x} cy={light.y} r={light.r} fill={light.color} />
                  </g>
                ))}
              </g>
              {/* Lightweight GPU City Road Traffic Streaks */}
              <g opacity="0.88">
                <g>
                  <ellipse cx="0" cy="0" rx="7" ry="2.2" fill="#ffd27a" opacity="0.6" />
                  <circle cx="2" cy="0" r="1.9" fill="#fff2cc" />
                  <animateMotion dur="5.8s" repeatCount="indefinite" path="M442,542 Q408,582 365,646" />
                </g>
                <g>
                  <ellipse cx="0" cy="0" rx="6.5" ry="2" fill="#ff426e" opacity="0.6" />
                  <circle cx="-2" cy="0" r="1.7" fill="#ff6f91" />
                  <animateMotion dur="6.2s" begin="-2.2s" repeatCount="indefinite" path="M365,646 Q408,582 442,542" />
                </g>
                <g>
                  <ellipse cx="0" cy="0" rx="6.5" ry="2" fill="#ffd37d" opacity="0.58" />
                  <circle cx="2" cy="0" r="1.7" fill="#fff2c8" />
                  <animateMotion dur="6.4s" begin="-1.1s" repeatCount="indefinite" path="M835,556 Q995,568 1190,594" />
                </g>
                <g>
                  <ellipse cx="0" cy="0" rx="6" ry="2" fill="#ff406c" opacity="0.58" />
                  <circle cx="-2" cy="0" r="1.6" fill="#ff6f91" />
                  <animateMotion dur="5.9s" begin="-3.1s" repeatCount="indefinite" path="M1085,632 Q1005,580 920,545" />
                </g>
              </g>
            </svg>
          )}
        </>
      ) : (
        <svg
          ref={svgRef}
          className="twilight-global-svg"
          viewBox="0 0 1344 756"
          preserveAspectRatio="xMidYMax slice"
        >
        <defs>
          <radialGradient id="twilightLiteGlowWarm" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffbfa8" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#f48b94" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#f48b94" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="twilightLiteGlowRose" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e58ca8" stopOpacity="0.34" />
            <stop offset="60%" stopColor="#9a5388" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#9a5388" stopOpacity="0" />
          </radialGradient>
          {!isLiteMode && (
            <>
              <filter id="maskFeather">
                <feGaussianBlur stdDeviation="10" />
              </filter>
              <filter id="cloudFeather">
                <feGaussianBlur stdDeviation="24" />
              </filter>
              <filter id="cityLightGlow" x="-120%" y="-120%" width="340%" height="340%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Cloud band mask carefully carved around the couple */}
              <mask id="cloudsDriftMask">
                <rect width="1344" height="756" fill="black" />
                <g filter="url(#cloudFeather)" fill="white">
                  <ellipse cx="230" cy="375" rx="260" ry="95" />
                  <ellipse cx="1110" cy="365" rx="260" ry="100" />
                  <ellipse cx="675" cy="335" rx="220" ry="60" />
                </g>
                {/* Keep couple heads untouched */}
                <g filter="url(#maskFeather)" fill="black">
                  <ellipse cx="595" cy="455" rx="75" ry="65" />
                  <ellipse cx="760" cy="445" rx="75" ry="68" />
                </g>
              </mask>

              {/* Girl & Boy breathing masks */}
              <mask id="girlBodyMask">
                <rect width="1344" height="756" fill="black" />
                <g filter="url(#maskFeather)" fill="white">
                  <ellipse cx="582" cy="548" rx="95" ry="135" />
                </g>
              </mask>
              <mask id="boyBodyMask">
                <rect width="1344" height="756" fill="black" />
                <g filter="url(#maskFeather)" fill="white">
                  <ellipse cx="770" cy="542" rx="96" ry="145" />
                </g>
              </mask>

              {/* Hair ripple masks */}
              <mask id="girlHairMask">
                <rect width="1344" height="756" fill="black" />
                <g filter="url(#maskFeather)" fill="white">
                  <ellipse cx="524" cy="516" rx="74" ry="72" transform="rotate(-16 524 516)" />
                  <ellipse cx="574" cy="462" rx="30" ry="40" />
                </g>
              </mask>
              <mask id="boyHairMask">
                <rect width="1344" height="756" fill="black" />
                <g filter="url(#maskFeather)" fill="white">
                  <ellipse cx="772" cy="430" rx="52" ry="36" />
                </g>
              </mask>

              <filter id="girlHairWind" x="-25%" y="-25%" width="150%" height="150%">
                <feTurbulence type="fractalNoise" baseFrequency="0.016 0.03" numOctaves="2" seed="4" result="noise" />
                <feOffset ref={girlOffsetRef} in="noise" dx="0" dy="0" result="shiftedNoise" />
                <feDisplacementMap ref={girlDispRef} in="SourceGraphic" in2="shiftedNoise" scale="4" xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <filter id="boyHairWind" x="-25%" y="-25%" width="150%" height="150%">
                <feTurbulence type="fractalNoise" baseFrequency="0.02 0.034" numOctaves="2" seed="9" result="noise" />
                <feOffset ref={boyOffsetRef} in="noise" dx="0" dy="0" result="shiftedNoise" />
                <feDisplacementMap ref={boyDispRef} in="SourceGraphic" in2="shiftedNoise" scale="3" xChannelSelector="R" yChannelSelector="G" />
              </filter>

              {/* Hidden road motion paths aligned to painted avenues */}
              <path id="roadLeftAvenue" d="M442,542 Q408,582 365,646" fill="none" />
              <path id="roadLeftCross" d="M75,582 Q235,570 422,562" fill="none" />
              <path id="roadRightBlvd" d="M835,556 Q995,568 1190,594" fill="none" />
              <path id="roadRightDiag" d="M920,545 Q1005,580 1085,632" fill="none" />
            </>
          )}
        </defs>

        {/* 1. Base Twilight Artwork */}
        <image
          href={backdropSrc}
          x="0"
          y="0"
          width="1344"
          height="756"
          preserveAspectRatio="none"
        />

        {!reducedMotion && isLiteMode && (
          <>
            {/* Mobile-optimized sunset mist & city light bokeh (zero SVG filter blur) */}
            <ellipse className="cloud-mist-wisp" cx="420" cy="365" rx="280" ry="72" fill="url(#twilightLiteGlowWarm)" />
            <ellipse className="cloud-mist-wisp" cx="920" cy="360" rx="280" ry="72" fill="url(#twilightLiteGlowRose)" />
            <ellipse className="cloud-mist-wisp" cx="672" cy="405" rx="240" ry="90" fill="url(#twilightLiteGlowWarm)" />
            <g>
              {CITY_LIGHTS.map((light, idx) => (
                <g key={idx} className="city-light-dot">
                  <circle cx={light.x} cy={light.y} r={light.r * 3.1} fill={light.color} opacity="0.22" />
                  <circle cx={light.x} cy={light.y} r={light.r * 1.7} fill={light.color} opacity="0.45" />
                  <circle cx={light.x} cy={light.y} r={light.r} fill={light.color} />
                </g>
              ))}
            </g>
          </>
        )}

        {!reducedMotion && !isLiteMode && (
          <>
            {/* 2. Drifting Sunlit Cloud Layer + Soft Dusk Mist */}
            <g mask="url(#cloudsDriftMask)">
              <g ref={cloudLayerRef} style={{ mixBlendMode: 'lighten', opacity: 0.56 }}>
                <image
                  href={backdropSrc}
                  x="0"
                  y="0"
                  width="1344"
                  height="756"
                  preserveAspectRatio="none"
                />
              </g>
              <ellipse className="cloud-mist-wisp" cx="240" cy="390" rx="180" ry="34" fill="#f6aa9e" filter="url(#cloudFeather)" />
              <ellipse className="cloud-mist-wisp" cx="1090" cy="380" rx="190" ry="38" fill="#f4a89d" filter="url(#cloudFeather)" />
              <ellipse className="cloud-mist-wisp" cx="460" cy="330" rx="150" ry="26" fill="#9a5388" filter="url(#cloudFeather)" />
              <ellipse className="cloud-mist-wisp" cx="890" cy="325" rx="160" ry="28" fill="#a8598a" filter="url(#cloudFeather)" />
            </g>

            {/* 3. City Building Lights Glowing On & Off */}
            <g filter="url(#cityLightGlow)">
              {CITY_LIGHTS.map((light, idx) => (
                <circle
                  key={idx}
                  className="city-light-dot"
                  cx={light.x}
                  cy={light.y}
                  r={light.r}
                  fill={light.color}
                />
              ))}
            </g>

            {/* 4. Busy City Road Traffic (Headlights & Taillights moving along roads) */}
            <g filter="url(#cityLightGlow)">
              {TRAFFIC_CARS.map((car) => (
                <g key={car.id} id={`traffic-${car.id}`}>
                  <ellipse
                    cx="0"
                    cy="0"
                    rx={car.size * 2.4}
                    ry={car.size * 0.72}
                    fill={car.glow}
                    opacity="0.55"
                  />
                  <circle cx={car.size * 0.8} cy="0" r={car.size * 0.58} fill={car.color} />
                </g>
              ))}
            </g>

            {/* 5. Couple Gentle Breathing & Evening Hair Breeze */}
            <g mask="url(#girlBodyMask)">
              <g ref={girlBodyRef}>
                <image
                  href={backdropSrc}
                  x="0"
                  y="0"
                  width="1344"
                  height="756"
                  preserveAspectRatio="none"
                />
              </g>
            </g>

            <g mask="url(#boyBodyMask)">
              <g ref={boyBodyRef}>
                <image
                  href={backdropSrc}
                  x="0"
                  y="0"
                  width="1344"
                  height="756"
                  preserveAspectRatio="none"
                />
              </g>
            </g>

            <g mask="url(#girlHairMask)">
              <g filter="url(#girlHairWind)">
                <image
                  href={backdropSrc}
                  x="0"
                  y="0"
                  width="1344"
                  height="756"
                  preserveAspectRatio="none"
                />
              </g>
            </g>

            <g mask="url(#boyHairMask)">
              <g filter="url(#boyHairWind)">
                <image
                  href={backdropSrc}
                  x="0"
                  y="0"
                  width="1344"
                  height="756"
                  preserveAspectRatio="none"
                />
              </g>
            </g>

            {/* Subtle Eye Blinks */}
            <ellipse ref={girlEyeRef} cx="621" cy="467" rx="4.5" ry="5.5" fill="#9a646b" opacity="0" />
            <ellipse ref={boyEyeRef} cx="733" cy="456" rx="4.2" ry="5.2" fill="#8b5a64" opacity="0" />
          </>
        )}
      </svg>
      )}

      <div className="twilight-global-tint" />
      <ShootingStars />
    </div>
  );
}
