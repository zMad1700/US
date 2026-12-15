import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Hybrid ambient canvas: drifting rose petals, warm gold fairy dust,
 * and subtle glowing heart sparks that softly react to pointer movement.
 */
export default function AmbientParticles() {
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

    const count = Math.min(42, Math.max(20, Math.floor(width / 38)));
    const particles = Array.from({ length: count }, (_, idx) => {
      const kind = idx % 5 === 0 ? 'petal' : idx % 7 === 0 ? 'heart' : 'ember';
      return {
        kind,
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: kind === 'petal' ? 0.28 + Math.random() * 0.45 : -0.15 - Math.random() * 0.35,
        size: kind === 'petal' ? 5 + Math.random() * 5 : kind === 'heart' ? 6 + Math.random() * 4 : 1.4 + Math.random() * 2.1,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.018,
        alpha: 0.22 + Math.random() * 0.5,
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
      ctx.strokeStyle = `rgba(233, 166, 187, ${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.shadowColor = 'rgba(233, 166, 187, 0.75)';
      ctx.shadowBlur = 10;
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
        } else {
          const twinkle = p.alpha * (0.55 + 0.45 * Math.sin(p.phase * 2));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 206, 218, ${twinkle})`;
          ctx.shadowColor = 'rgba(201, 164, 106, 0.75)';
          ctx.shadowBlur = 8;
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
  }, [reducedMotion]);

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
