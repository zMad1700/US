import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Heart, Sparkles } from 'lucide-react';
import { GlowingHeart } from '../assets/decorations';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import './EntryGate.css';

/**
 * Interactive opening keepsake screen shown before the rest of Our Archive opens.
 */
export default function EntryGate({ onOpen }) {
  const { archive } = useArchive();
  const [isOpening, setIsOpening] = useState(false);
  const gateRef = useRef(null);
  const sealRef = useRef(null);
  const ringRef = useRef(null);
  const cardRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !gateRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 26,
        opacity: 0,
        scale: 0.94,
        duration: 0.85,
        ease: 'power3.out',
      });

      gsap.to('.entry-orbit-ring', {
        rotation: 360,
        duration: 18,
        repeat: -1,
        ease: 'none',
      });

      gsap.to(sealRef.current, {
        scale: 1.07,
        duration: 1.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, gateRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleEnter = () => {
    if (isOpening) return;
    setIsOpening(true);

    if (reducedMotion || !gateRef.current) {
      onOpen();
      return;
    }

    const tl = gsap.timeline({
      onComplete: onOpen,
    });

    tl.to(sealRef.current, {
      scale: 1.32,
      duration: 0.24,
      ease: 'back.out(2)',
    })
      .fromTo(
        ringRef.current,
        { scale: 0.7, opacity: 0.95 },
        { scale: 3.4, opacity: 0, duration: 0.75, ease: 'power2.out' },
        '<'
      )
      .to(
        cardRef.current,
        {
          y: -24,
          scale: 1.04,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.in',
        },
        '-=0.45'
      )
      .to(
        gateRef.current,
        {
          opacity: 0,
          duration: 0.42,
          ease: 'power2.inOut',
        },
        '-=0.18'
      );
  };

  return (
    <section
      ref={gateRef}
      className="entry-gate-overlay"
      aria-label="Welcome Keepsake Gate"
    >
      <div className="entry-gate-backdrop-blur" aria-hidden="true" />

      <div ref={cardRef} className="entry-gate-center">
        <span className="eyebrow-label entry-gate-eyebrow">
          <Sparkles size={14} /> A Private Keepsake For {archive.config.recipientName}
        </span>

        <h1 className="entry-gate-title">
          {archive.config.siteTitle}
          <GlowingHeart size={38} className="entry-gate-title-heart" />
        </h1>

        <p className="font-hand entry-gate-whisper">
          “Before the pages unfold, break the seal to step inside our memories.”
        </p>

        <button
          type="button"
          className="entry-seal-trigger"
          onClick={handleEnter}
          disabled={isOpening}
          aria-label="Open Our Archive"
        >
          <span className="entry-orbit-ring" aria-hidden="true" />
          <span ref={ringRef} className="entry-burst-ring" aria-hidden="true" />

          <span ref={sealRef} className="wax-seal entry-wax-seal">
            <Heart size={30} fill="currentColor" />
          </span>

          <span className="entry-tap-pill">
            {isOpening ? 'Opening Our Universe...' : 'Click to Open Our Archive'}
          </span>
        </button>
      </div>
    </section>
  );
}
