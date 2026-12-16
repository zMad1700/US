import React from 'react';

/**
 * Vintage crimson rose cluster SVG placed in scrapbook corners
 */
export function CornerRose({ className = '', flip = false }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 180"
      aria-hidden="true"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <defs>
        <radialGradient id="rosePetalA" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#b53358" />
          <stop offset="60%" stopColor="#701f36" />
          <stop offset="100%" stopColor="#2e0914" />
        </radialGradient>
        <radialGradient id="rosePetalB" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#d45679" />
          <stop offset="65%" stopColor="#7c213b" />
          <stop offset="100%" stopColor="#3b0c1a" />
        </radialGradient>
      </defs>
      {/* Leaves */}
      <path d="M24,132 C12,102 38,76 68,88 C62,116 44,134 24,132 Z" fill="#233022" opacity="0.9" />
      <path d="M98,148 C118,125 148,132 154,158 C132,166 108,162 98,148 Z" fill="#1e2a1e" opacity="0.9" />
      <path d="M38,52 C32,22 60,12 78,34 C68,52 52,58 38,52 Z" fill="#283625" opacity="0.85" />
      {/* Main Rose */}
      <g transform="translate(86, 86)">
        <circle cx="-18" cy="12" r="28" fill="url(#rosePetalA)" />
        <circle cx="20" cy="14" r="26" fill="url(#rosePetalA)" />
        <circle cx="0" cy="-16" r="30" fill="url(#rosePetalA)" />
        <circle cx="-8" cy="2" r="22" fill="url(#rosePetalB)" />
        <circle cx="12" cy="0" r="20" fill="url(#rosePetalB)" />
        <circle cx="2" cy="-2" r="13" fill="#e06f8f" opacity="0.92" />
        <path
          d="M-6,-2 C-2,-10 10,-8 8,2 C6,10 -8,8 -6,-2 Z"
          fill="none"
          stroke="#461020"
          strokeWidth="2"
        />
      </g>
      {/* Secondary Bud */}
      <g transform="translate(36, 98) scale(0.55)">
        <circle cx="0" cy="0" r="28" fill="url(#rosePetalA)" />
        <circle cx="4" cy="-3" r="16" fill="url(#rosePetalB)" />
      </g>
    </svg>
  );
}

/**
 * Glowing neon-warm hand-drawn heart SVG accent
 */
export function GlowingHeart({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 36"
      fill="none"
      className={`glow-heart-svg ${className}`}
      aria-hidden="true"
    >
      <path
        d="M20 33.5C20 33.5 4 23.4 4 12.2C4 6.8 8.3 3 13.4 3C16.6 3 18.8 4.6 20 6.8C21.2 4.6 23.4 3 26.6 3C31.7 3 36 6.8 36 12.2C36 23.4 20 33.5 20 33.5Z"
        stroke="var(--rose-pink)"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.28"
      />
      <path
        className="glow-heart-path"
        d="M20 33.5C20 33.5 4 23.4 4 12.2C4 6.8 8.3 3 13.4 3C16.6 3 18.8 4.6 20 6.8C21.2 4.6 23.4 3 26.6 3C31.7 3 36 6.8 36 12.2C36 23.4 20 33.5 20 33.5Z"
        stroke="var(--rose-pink)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Full-bleed edge-to-edge fairy light string wire (spans 100vw from left edge
 * to right edge) with quadratic Bézier curve y(t) = 12 + 64 * t * (1 - t).
 */
export function FairyLightsBar({ count = 19 }) {
  const bulbs = Array.from({ length: count }, (_, idx) => {
    const t = (idx + 0.5) / count;
    const y = 12 + 64 * t * (1 - t);
    return {
      left: `${(t * 100).toFixed(2)}%`,
      top: `${(y - 4.5).toFixed(1)}px`,
      delay: `${(idx * 0.25).toFixed(2)}s`,
    };
  });

  return (
    <div className="fairy-wire" aria-hidden="true">
      <svg
        viewBox="0 0 1000 48"
        preserveAspectRatio="none"
        style={{ width: '100%', height: '48px', display: 'block' }}
      >
        <path
          className="fairy-wire-path"
          d="M 0 12 Q 500 44 1000 12"
          fill="none"
          stroke="var(--gold-soft)"
          strokeWidth="2"
        />
      </svg>
      {bulbs.map((b, idx) => (
        <span
          key={idx}
          className="fairy-bulb"
          style={{ left: b.left, top: b.top, animationDelay: b.delay }}
        />
      ))}
    </div>
  );
}

/**
 * Draped vertical fairy-light garland used on left/right sides to surround photos.
 */
export function VerticalFairyGarland({ side = 'left', count = 12 }) {
  const bulbs = Array.from({ length: count }, (_, idx) => {
    const t = (idx + 0.5) / count;
    const xSwing = side === 'left' ? 12 + Math.sin(t * Math.PI * 3) * 8 : 28 - Math.sin(t * Math.PI * 3) * 8;
    return {
      left: `${xSwing.toFixed(1)}px`,
      top: `${(t * 100).toFixed(2)}%`,
      delay: `${(idx * 0.31).toFixed(2)}s`,
    };
  });

  const pathD =
    side === 'left'
      ? 'M 12 0 Q 28 166 12 333 T 12 666 T 12 1000'
      : 'M 28 0 Q 12 166 28 333 T 28 666 T 28 1000';

  return (
    <div className={`vertical-fairy-garland vertical-fairy-garland--${side}`} aria-hidden="true">
      <svg
        viewBox="0 0 40 1000"
        preserveAspectRatio="none"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <path
          d={pathD}
          fill="none"
          stroke="var(--border-gold)"
          strokeWidth="1.8"
        />
      </svg>
      {bulbs.map((b, idx) => (
        <span
          key={idx}
          className="fairy-bulb"
          style={{ left: b.left, top: b.top, animationDelay: b.delay }}
        />
      ))}
    </div>
  );
}
