import React, { useEffect, useRef } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Hybrid ambient canvas:
 * - Twilight Mode: drifting rose petals, warm gold fairy dust & glowing rose hearts
 * - Night Mode: crimson constellation sparks, moonlight starlight dust & ember fireflies
 */
export default function AmbientParticles() {
  const { isNightMode } = useArchive();
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const pointer = { x: width * 0.5, y: height * 0.4, active: false };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handleMove, { passive: true });

    const count = Math.min(44, Math.max(22, Math.floor(width / 36)));
    const particles = Array.from({ length: count }, (_, idx) => {
      const kind = isNightMode
        ? idx % 4 === 0
          ? 'ember'
          : idx % 6 === 0
            ? 'heart'
            : 'star'
        : idx % 5 === 0
          ? 'petal'
          : idx % 7 === 0
            ? 'heart'
            : 'ember';
      return {
        kind,
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy:
          kind === 'petal'
            ? 0.28 + Math.random() * 0.45
            : -0.14 - Math.random() * 0.34,
        size:
          kind === 'petal'
            ? 5 + Math.random() * 5
            : kind === 'heart'
              ? 6 + Math.random() * 4
              : 1.3 + Math.random() * 2.1,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.018,
        alpha: 0.24 + Math.random() * 0.52,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const drawHeart = (x, y, size, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size / 14, size / 14);
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(-6, -2, -12, 3, -6, 10);
      ctx.lineTo(0, 15);
      ctx.lineTo(6, 10);
      ctx.bezierCurveTo(12, 3, 6, -2, 0, 4);
      ctx.strokeStyle = isNightMode
        ? `rgba(255, 84, 104, ${alpha})`
        : `rgba(233, 166, 187, ${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.shadowColor = isNightMode
        ? 'rgba(255, 68, 88, 0.85)'
        : 'rgba(233, 166, 187, 0.75)';
      ctx.shadowBlur = 11;
      ctx.stroke();
      ctx.restore();
    };

    const drawPetal = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(-1, -1, 1, 0, 0, p.size);
      grad.addColorStop(0, `rgba(196, 56, 94, ${p.alpha})`);
      grad.addColorStop(1, `rgba(112, 31, 54, ${p.alpha * 0.85})`);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += 0.02;
        p.angle += p.spin;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            p.x += (dx / dist) * 0.45;
            p.y += (dy / dist) * 0.45;
          }
        }

        p.x += p.vx + Math.sin(p.phase) * 0.22;
        p.y += p.vy;

        if (p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.y < -24) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

        if (p.kind === 'petal') {
          drawPetal(p);
        } else if (p.kind === 'heart') {
          const pulse = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.4));
          drawHeart(p.x, p.y, p.size, pulse);
        } else if (p.kind === 'star') {
          const twinkle = p.alpha * (0.45 + 0.55 * Math.sin(p.phase * 2.2));
          // Soft bloom halo around midnight starlight dust
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(124, 196, 255, ${twinkle * 0.22})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(196, 232, 255, ${Math.min(1, twinkle * 1.15)})`;
          ctx.shadowColor = 'rgba(124, 196, 255, 0.95)';
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          const twinkle = p.alpha * (0.55 + 0.45 * Math.sin(p.phase * 2));
          if (isNightMode) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 76, 94, ${twinkle * 0.24})`;
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = isNightMode
            ? `rgba(255, 134, 148, ${Math.min(1, twinkle * 1.15)})`
            : `rgba(245, 206, 218, ${twinkle})`;
          ctx.shadowColor = isNightMode
            ? 'rgba(255, 68, 86, 0.95)'
            : 'rgba(201, 164, 106, 0.75)';
          ctx.shadowBlur = isNightMode ? 14 : 8;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handleMove);
    };
  }, [reducedMotion, isNightMode]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}
