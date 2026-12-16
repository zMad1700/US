import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowRight,
  BookHeart,
  Camera,
  Gift,
  Heart,
  Hourglass,
  Images,
  LockKeyhole,
  MailOpen,
  Music,
  Sparkles,
} from 'lucide-react';
import { ARTWORK } from '../assets/artwork';
import { FairyLightsBar, GlowingHeart } from '../assets/decorations';
import MusicPlayerWidget from '../components/MusicPlayerWidget';
import PageTransition from '../components/PageTransition';
import PhotoModal from '../components/PhotoModal';
import PolaroidCard from '../components/PolaroidCard';
import { useArchive, appendTokensToAlbum } from '../context/ArchiveContext';
import { useGsapScope } from '../hooks/useGsapReveal';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { useReducedMotion } from '../hooks/useReducedMotion';
import './HomePage.css';

const PREVIEW_SECTIONS = [
  {
    to: '/story',
    title: 'Our Love Story',
    desc: 'Walk through every chapter and milestone that brought us here.',
    icon: BookHeart,
    badge: 'Timeline',
    art: ARTWORK.lanternWalk,
  },
  {
    to: '/scrapbook',
    title: 'Digital Scrapbook',
    desc: 'Polaroids hung on warm fairy lights with handwritten notes.',
    icon: Camera,
    badge: 'Polaroids',
    art: ARTWORK.heartHands,
  },
  {
    to: '/letters',
    title: 'Open When Letters',
    desc: 'Wax-sealed envelopes written for every mood and midnight hour.',
    icon: MailOpen,
    badge: 'Letters',
    art: ARTWORK.cafeRain,
  },
  {
    to: '/secret',
    title: 'Secret Messages',
    desc: 'A private keepsake vault unlocked with our special word.',
    icon: LockKeyhole,
    badge: 'Vault',
    art: ARTWORK.starryBalcony,
  },
  {
    to: '/music',
    title: 'Our Love Playlist',
    desc: 'Spin our vinyl soundtrack and linger inside the melodies.',
    icon: Music,
    badge: 'Vinyl Player',
    art: ARTWORK.albumMidnight,
  },
  {
    to: '/countdown',
    title: 'Anniversary Clock',
    desc: 'Every day, hour, and second celebrating how long we have shared.',
    icon: Hourglass,
    badge: 'Countdown',
    art: ARTWORK.goldenEmbrace,
  },
  {
    to: '/memories',
    title: 'Favorite Memories',
    desc: 'Curated gallery of date nights, adventures, and quiet moments.',
    icon: Images,
    badge: 'Gallery',
    art: ARTWORK.roseGarden,
  },
  {
    to: '/gifts',
    title: 'Surprise Gifts',
    desc: 'Ribbon-wrapped keepsake boxes waiting to be unwrapped.',
    icon: Gift,
    badge: 'Surprises',
    art: ARTWORK.albumVelvet,
  },
  {
    to: '/quiz',
    title: 'Interactive Love Quiz',
    desc: 'Playful questions about us with sweet keepsake results.',
    icon: Sparkles,
    badge: 'Quiz',
    art: ARTWORK.moonlitHero,
  },
];

export default function HomePage({ tracks = [], audioState }) {
  const { archive, updateArchive, isNightMode } = useArchive();
  const polaroids = archive.polaroids;
  const siteTitle =
    archive.config.siteTitle ||
    (isNightMode ? 'Our Midnight Archive' : 'Our Twilight Archive');

  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const deckCardsRef = useRef([]);
  const deckIndexRef = useRef(0);
  const coverflowViewportRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const marqueeItemsRef = useRef([]);
  const marqueePausedRef = useRef(false);
  const interludeRef = useRef(null);
  const footerRef = useRef(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [selectedPolaroidIdx, setSelectedPolaroidIdx] = useState(null);
  const [interludeVisible, setInterludeVisible] = useState(false);
  const [footerRevealed, setFooterRevealed] = useState(false);

  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const isLiteMode = usePerformanceMode();

  const selectedPolaroid =
    selectedPolaroidIdx !== null ? polaroids[selectedPolaroidIdx] || null : null;

  // Position all 9 coverflow cards along a smooth 3D arc on desktop (mobile uses native swipe strip)
  const layoutCoverflow = useCallback(
    (centerFloat, immediate = false) => {
      if (isLiteMode) return;
      const cards = deckCardsRef.current;
      if (!cards.length) return;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const stepX = vw < 860 ? 196 : 235;
      const stepZ = 135;

      cards.forEach((el, idx) => {
        if (!el) return;
        const offset = idx - centerFloat;
        const abs = Math.abs(offset);
        const clamped = Math.min(abs, 3.6);

        const x = offset * stepX;
        const y = clamped * clamped * 12;
        const z = -clamped * stepZ;
        const rotateY = Math.max(-42, Math.min(42, -offset * 20));
        const rotateZ = offset * 2.4;
        const scale = Math.max(0.68, 1.05 - clamped * 0.14);
        const opacity = abs > 3.2 ? 0 : Math.max(0.28, 1 - clamped * 0.25);
        const zIndex = 20 - Math.round(abs * 4);

        el.dataset.zIndex = el.dataset.zIndex || '';
        if (el.dataset.zIndex !== String(zIndex)) {
          el.dataset.zIndex = String(zIndex);
          el.style.zIndex = String(zIndex);
        }
        el.style.pointerEvents = abs > 3.3 ? 'none' : 'auto';

        if (reducedMotion || immediate) {
          gsap.set(el, {
            x,
            y,
            z,
            rotateY,
            rotateZ,
            scale,
            opacity,
            transformPerspective: 1200,
          });
        } else {
          gsap.to(el, {
            x,
            y,
            z,
            rotateY,
            rotateZ,
            scale,
            opacity,
            transformPerspective: 1200,
            duration: 0.55,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
      });
    },
    [reducedMotion, isLiteMode]
  );

  // Initial coverflow placement & responsive resize recalculation (desktop only)
  useEffect(() => {
    if (isLiteMode) {
      deckCardsRef.current.forEach((el) => {
        if (!el) return;
        el.style.transform = '';
        el.style.opacity = '';
        el.style.zIndex = '';
        el.style.pointerEvents = '';
      });
      return undefined;
    }
    layoutCoverflow(deckIndexRef.current, true);
    const onResize = () => layoutCoverflow(deckIndexRef.current, true);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [layoutCoverflow, isLiteMode]);

  // Continuous leftward clothesline glide (pauses off-screen and while actively scrolling on mobile)
  useEffect(() => {
    const items = marqueeItemsRef.current.slice(0, polaroids.length).filter(Boolean);
    const trackEl = marqueeTrackRef.current;
    if (!items.length || !trackEl) return undefined;

    const count = polaroids.length;
    let offset = 0;
    let speedFactor = 1;
    let elapsed = 0;
    let isVisible = true;
    let isScrolling = false;
    let scrollTimer = 0;

    const getMetrics = () => {
      const vw = window.innerWidth || 1200;
      const isCompact = vw < 640;
      const cardW = isCompact ? 220 : 258;
      const gap = isCompact ? 28 : 42;
      return { vw, cardW, slotStep: cardW + gap };
    };

    const renderPositions = (dtSec) => {
      const { vw, cardW, slotStep } = getMetrics();
      const totalWidth = Math.max(count * slotStep, vw + slotStep);
      const halfCard = cardW / 2;

      const targetSpeed = marqueePausedRef.current || reducedMotion ? 0 : 1;
      speedFactor += (targetSpeed - speedFactor) * Math.min(1, dtSec * 6);
      offset -= 48 * speedFactor * dtSec;
      elapsed += dtSec;

      items.forEach((el, idx) => {
        const rawCenter =
          (((idx * slotStep + offset) % totalWidth) + totalWidth) % totalWidth -
          slotStep;
        const offScreen = rawCenter + halfCard < -30 || rawCenter - halfCard > vw + 30;
        if (offScreen) {
          if (el.style.visibility !== 'hidden') {
            el.style.visibility = 'hidden';
          }
          return;
        }
        if (el.style.visibility !== 'visible') {
          el.style.visibility = 'visible';
        }
        const t = Math.max(0, Math.min(1, rawCenter / vw));
        const wireY = 12 + 64 * t * (1 - t);
        const baseTilt = polaroids[idx]?.tilt || 0;
        const sway = reducedMotion
          ? baseTilt
          : baseTilt * 0.55 + Math.sin(elapsed * 1.5 + idx * 0.9) * 2.1;

        if (el.dataset.cardW !== String(cardW)) {
          el.dataset.cardW = String(cardW);
          el.style.width = `${cardW}px`;
        }
        el.style.transform = `translate3d(${(rawCenter - halfCard).toFixed(1)}px, ${(wireY + 3).toFixed(1)}px, 0) rotate(${sway.toFixed(1)}deg)`;
      });
    };

    renderPositions(0);
    if (reducedMotion) return undefined;

    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: '120px 0px' }
      );
      observer.observe(trackEl);
    }

    const handleScrollPause = () => {
      if (!isLiteMode) return;
      isScrolling = true;
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        isScrolling = false;
      }, 140);
    };

    if (isLiteMode) {
      window.addEventListener('scroll', handleScrollPause, { passive: true });
    }

    const onTick = (_time, deltaMs) => {
      if (document.hidden || !isVisible || isScrolling) return;
      renderPositions(Math.min(deltaMs, 50) / 1000);
    };

    gsap.ticker.add(onTick);
    const onResize = () => renderPositions(0);
    window.addEventListener('resize', onResize);

    return () => {
      gsap.ticker.remove(onTick);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', handleScrollPause);
      window.clearTimeout(scrollTimer);
      observer?.disconnect();
    };
  }, [reducedMotion, isLiteMode, polaroids]);

  const scrollToLiteChapter = (idx) => {
    const clamped = Math.max(0, Math.min(PREVIEW_SECTIONS.length - 1, idx));
    setActiveChapter(clamped);
    const card = deckCardsRef.current[clamped];
    if (card?.scrollIntoView) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  };

  const handleHeroPointer = (e) => {
    if (reducedMotion || isLiteMode || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    const content = heroRef.current.querySelector('.home-hero-content');
    if (content) content.style.transform = `translate3d(${nx * 8}px, ${ny * 6}px, 0)`;
  };

  const resetHeroPointer = () => {
    if (isLiteMode || !heroRef.current) return;
    const content = heroRef.current.querySelector('.home-hero-content');
    if (content) content.style.transform = 'translate3d(0, 0, 0)';
  };

  // GPU-only IntersectionObserver triggers for Stage 3 quote reveal + Stage 6 footer wax seal on mobile
  useEffect(() => {
    if (reducedMotion || !isLiteMode) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setInterludeVisible(true);
      setFooterRevealed(true);
      return undefined;
    }

    const interludeObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInterludeVisible(entry.isIntersecting);
      },
      { rootMargin: '90px 0px', threshold: 0.05 }
    );

    const footerObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setFooterRevealed(true);
          footerObserver.disconnect();
        }
      },
      { rootMargin: '40px 0px', threshold: 0.15 }
    );

    if (interludeRef.current) interludeObserver.observe(interludeRef.current);
    if (footerRef.current) footerObserver.observe(footerRef.current);

    return () => {
      interludeObserver.disconnect();
      footerObserver.disconnect();
    };
  }, [reducedMotion, isLiteMode]);

  useGsapScope(pageRef, (gsapInstance, ScrollTrigger) => {
    if (isLiteMode) {
      // Mobile / Capacitor WebView fast path: crisp initial hero fade, zero scroll-scrub listeners or clipPath repaints
      gsapInstance.from('.home-hero-content', {
        y: 12,
        opacity: 0,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
      return;
    }

    // 1) HERO KINETIC ENTRANCE (Desktop)
    const titleChars = gsapInstance.utils.toArray('.hero-title-char');
    const heartPaths = gsapInstance.utils.toArray('.glow-heart-path');

    heartPaths.forEach((path) => {
      const len = path.getTotalLength ? path.getTotalLength() : 120;
      gsapInstance.set(path, { strokeDasharray: len, strokeDashoffset: len });
    });

    const heroTl = gsapInstance.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from(titleChars, {
        y: 36,
        opacity: 0,
        rotateX: -70,
        transformOrigin: '50% 100%',
        duration: 0.78,
        stagger: 0.035,
        ease: 'back.out(1.6)',
      })
      .to(
        heartPaths,
        { strokeDashoffset: 0, duration: 1.15, stagger: 0.12, ease: 'power2.inOut' },
        '-=0.45'
      )
      .from(
        '.hero-anim',
        { y: 20, opacity: 0, duration: 0.65, stagger: 0.12 },
        '-=0.55'
      );

    gsapInstance.to('.home-hero-content', {
      y: 36,
      opacity: 0.15,
      scale: 0.94,
      ease: 'none',
      scrollTrigger: {
        trigger: '.home-hero',
        start: '18% top',
        end: 'bottom top',
        scrub: true,
      },
    });

    // 2) STAGE 2: FAIRY-LIGHT WIRE DRAW
    const wire = pageRef.current.querySelector('.fairy-wire-path');
    if (wire) {
      const wireLen = wire.getTotalLength ? wire.getTotalLength() : 1020;
      gsapInstance.set(wire, { strokeDasharray: wireLen, strokeDashoffset: wireLen });
      gsapInstance.to(wire, {
        strokeDashoffset: 0,
        ease: 'none',
        clearProps: 'strokeDasharray,strokeDashoffset',
        scrollTrigger: {
          trigger: '.home-featured-section',
          start: 'top 84%',
          end: 'top 42%',
          scrub: 0.6,
        },
      });
    }

    gsapInstance.from('.home-featured-section .fairy-bulb', {
      scale: 0,
      opacity: 0,
      duration: 0.45,
      stagger: 0.05,
      ease: 'back.out(2)',
      scrollTrigger: {
        trigger: '.home-featured-section',
        start: 'top 76%',
        once: true,
      },
    });

    // 3) STAGE 3: COUNTER-SCROLLING KINETIC RIBBON + INK-WIPE QUOTE
    gsapInstance.to('.kinetic-ribbon-top', {
      xPercent: -18,
      ease: 'none',
      scrollTrigger: {
        trigger: '.home-kinetic-interlude',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.4,
      },
    });

    gsapInstance.to('.kinetic-ribbon-bottom', {
      xPercent: 18,
      ease: 'none',
      scrollTrigger: {
        trigger: '.home-kinetic-interlude',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.4,
      },
    });

    gsapInstance.fromTo(
      '.interlude-ink-quote',
      { clipPath: 'inset(0 100% 0 0)', opacity: 0.35 },
      {
        clipPath: 'inset(0 0% 0 0)',
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.home-kinetic-interlude',
          start: 'top 92%',
          end: 'top 58%',
          scrub: 0.35,
        },
      }
    );

    // 4) STAGE 4: SCROLL-DRIVEN 3D COVERFLOW ARC (inside sticky runway)
    ScrollTrigger.create({
      trigger: '.archive-coverflow-runway',
      start: 'top top+=80',
      end: 'bottom bottom-=80',
      scrub: true,
      onUpdate: (self) => {
        const floatIdx = self.progress * (PREVIEW_SECTIONS.length - 1);
        const rounded = Math.round(floatIdx);
        if (rounded !== deckIndexRef.current) {
          deckIndexRef.current = rounded;
          setActiveChapter(rounded);
        }
        layoutCoverflow(floatIdx, true);
      },
    });

    // 5) STAGE 5: FOOTER WAX-SEAL STAMP & PULSE RING
    const footerTl = gsapInstance.timeline({
      scrollTrigger: {
        trigger: '.home-footer-note',
        start: 'top 88%',
        once: true,
      },
    });

    footerTl
      .from('.home-parchment-footer', {
        y: 40,
        rotateX: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform',
      })
      .from(
        '.footer-wax-stamp',
        {
          scale: 2.3,
          y: -36,
          opacity: 0,
          duration: 0.55,
          ease: 'bounce.out',
        },
        '-=0.35'
      )
      .fromTo(
        '.footer-stamp-ring',
        { scale: 0.5, opacity: 0.9 },
        { scale: 2.4, opacity: 0, duration: 0.9, ease: 'power2.out' },
        '-=0.35'
      );
  }, [layoutCoverflow, isLiteMode]);

  return (
    <PageTransition>
      <div ref={pageRef} className="home-page">
        {/* STAGE 1: Transparent Hero Framing the Persistent Twilight Sky & Couple */}
        <section
          ref={heroRef}
          className="home-hero"
          onPointerMove={handleHeroPointer}
          onPointerLeave={resetHeroPointer}
        >
          <div className="home-hero-content">
            <div className="twilight-title-row">
              <h1 className="twilight-hero-title" aria-label={siteTitle}>
                {siteTitle.split(/\s+/).map((word, wIdx, arr) => (
                  <React.Fragment key={wIdx}>
                    <span className="hero-title-word">
                      {word.split('').map((ch, cIdx) => (
                        <span key={cIdx} className="hero-title-char">
                          {ch}
                        </span>
                      ))}
                    </span>
                    {wIdx < arr.length - 1 ? ' ' : null}
                  </React.Fragment>
                ))}
              </h1>
              <span className="twilight-title-heart" aria-hidden="true">
                <GlowingHeart size={48} />
              </span>
            </div>

            <p className="twilight-subtitle hero-anim">
              {archive.config.tagline}
            </p>

            <p className="twilight-personal-note hero-anim">
              For {archive.config.recipientName} — {archive.config.heroQuote}
            </p>

            <div className="home-hero-actions hero-anim">
              <Link to="/story" className="twilight-cta-pill">
                Explore Our Story <ArrowRight size={18} />
              </Link>
              <Link to="/letters" className="twilight-secondary-pill">
                <MailOpen size={16} /> Open When Letters
              </Link>
            </div>
          </div>
        </section>

        {/* STAGE 2: Continuous Leftward Hanging Polaroids (All 12 Clipped Along Curved Wire) */}
        <section className="home-featured-section">
          <div className="section-intro">
            <span className="eyebrow-label">Chapter I • Pinned in Warm Light</span>
            <h2 className="section-heading">Featured Scrapbook Polaroids</h2>
            <p className="page-subtitle">
              All {polaroids.length} memories glide across our fairy-light string—hover to pause or click any Polaroid to inspect.
            </p>
          </div>

          <FairyLightsBar count={19} />

          <div
            ref={marqueeTrackRef}
            className="home-polaroid-marquee"
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') marqueePausedRef.current = true;
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') marqueePausedRef.current = false;
            }}
          >
            {polaroids.map((item, idx) => (
              <div
                key={item.id}
                ref={(el) => {
                  marqueeItemsRef.current[idx] = el;
                }}
                className="home-marquee-polaroid"
              >
                <PolaroidCard
                  src={item.src}
                  caption={item.caption}
                  date={item.date}
                  tilt={0}
                  hanging
                  isAlbum
                  itemCount={item.realCount}
                  isSampleAlbum={item.isSampleAlbum}
                  onClick={() => setSelectedPolaroidIdx(idx)}
                />
              </div>
            ))}
          </div>

          <div className="home-section-cta">
            <Link to="/scrapbook" className="btn-ghost">
              Open Full Scrapbook <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* STAGE 3: Full-Width Edge-to-Edge Kinetic Ribbon & Borderless Quote */}
        <section
          ref={interludeRef}
          className={`home-kinetic-interlude ${isLiteMode ? 'is-lite-interlude' : ''} ${
            interludeVisible ? 'is-revealed' : ''
          }`}
          aria-label="Romantic keepsake interlude"
        >
          <div className="kinetic-ribbon-track" aria-hidden="true">
            <div
              className={`kinetic-ribbon kinetic-ribbon-top font-display ${
                isLiteMode && !reducedMotion
                  ? `is-css-marquee ${interludeVisible ? '' : 'is-paused'}`
                  : ''
              }`}
            >
              <span>Forever & Always</span>
              <span>♥</span>
              <span>Moonlit Memories</span>
              <span>♥</span>
              <span>Starlit Promises</span>
              <span>♥</span>
              <span>Handwritten Letters</span>
              <span>♥</span>
              <span>Forever & Always</span>
              <span>♥</span>
              <span>Moonlit Memories</span>
              <span>♥</span>
              <span>Starlit Promises</span>
              <span>♥</span>
              <span>Handwritten Letters</span>
              <span>♥</span>
            </div>
            <div
              className={`kinetic-ribbon kinetic-ribbon-bottom font-hand ${
                isLiteMode && !reducedMotion
                  ? `is-css-marquee ${interludeVisible ? '' : 'is-paused'}`
                  : ''
              }`}
            >
              <span>Every shared glance</span>
              <span>✦</span>
              <span>Wax-sealed letters</span>
              <span>✦</span>
              <span>Our midnight playlist</span>
              <span>✦</span>
              <span>Polaroids in warm light</span>
              <span>✦</span>
              <span>Every shared glance</span>
              <span>✦</span>
              <span>Wax-sealed letters</span>
              <span>✦</span>
              <span>Our midnight playlist</span>
              <span>✦</span>
              <span>Polaroids in warm light</span>
              <span>✦</span>
            </div>
          </div>

          <div className="interlude-quote-card">
            <p className="font-script interlude-ink-quote">
              “In every quiet universe, my favorite story is still ours.”
            </p>
          </div>
        </section>

        {/* STAGE 4: 3D Scroll-Driven Coverflow Memory Arc (Desktop) / Native Horizontal Strip (Mobile) */}
        <section
          className={`archive-coverflow-runway ${isLiteMode ? 'is-lite-carousel' : ''}`}
          aria-label="Inside Our Archive"
        >
          <div className="archive-sticky-stage">
            <div className="section-intro coverflow-header">
              <span className="eyebrow-label">Chapter II • Keepsake Carousel</span>
              <h2 className="section-heading">Inside Our Archive</h2>
              <p className="page-subtitle">
                {isLiteMode
                  ? 'Swipe sideways across our chapters and tap any card to open.'
                  : 'Scroll to glide through our 3D keepsake arc, and click any card to open that chapter.'}
              </p>
            </div>

            <div
              ref={coverflowViewportRef}
              className="coverflow-viewport"
            >
              {PREVIEW_SECTIONS.map((sec, idx) => {
                const Icon = sec.icon;
                const isCenter = idx === activeChapter;
                const coverArt = archive.chapterCovers?.[sec.to] || sec.art;
                return (
                  <article
                    key={sec.to}
                    ref={(el) => {
                      deckCardsRef.current[idx] = el;
                    }}
                    className={`coverflow-card ${isCenter ? 'is-active' : ''}`}
                    onClick={() => navigate(sec.to)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(sec.to);
                      }
                    }}
                    role="link"
                    tabIndex={0}
                    aria-label={`Open ${sec.title}`}
                  >
                    <div className="coverflow-art-wrap">
                      <img src={coverArt} alt="" loading="lazy" decoding="async" />
                      <span className="coverflow-icon-medallion">
                        <Icon size={19} />
                      </span>
                    </div>

                    <div className="coverflow-body">
                      <span className="coverflow-badge">{sec.badge}</span>
                      <h3 className="font-display coverflow-title">{sec.title}</h3>
                      <p className="coverflow-desc">{sec.desc}</p>
                      <span className="coverflow-cta">
                        Enter Chapter <ArrowRight size={15} />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {isLiteMode && (
              <div className="coverflow-controls">
                <button
                  type="button"
                  className="coverflow-nav-btn"
                  onClick={() => scrollToLiteChapter(activeChapter - 1)}
                  disabled={activeChapter <= 0}
                  aria-label="Previous chapter"
                >
                  ‹
                </button>
                <div className="coverflow-dots" role="tablist" aria-label="Chapter shortcuts">
                  {PREVIEW_SECTIONS.map((sec, idx) => (
                    <button
                      key={sec.to}
                      type="button"
                      className={`coverflow-dot ${idx === activeChapter ? 'is-active' : ''}`}
                      onClick={() => scrollToLiteChapter(idx)}
                      aria-label={`Jump to ${sec.title}`}
                      aria-selected={idx === activeChapter}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="coverflow-nav-btn"
                  onClick={() => scrollToLiteChapter(activeChapter + 1)}
                  disabled={activeChapter >= PREVIEW_SECTIONS.length - 1}
                  aria-label="Next chapter"
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </section>

        {/* STAGE 5: Embedded Our Love Playlist Music Player */}
        {audioState && tracks.length > 0 && (
          <section className="home-music-section" aria-label="Our Love Playlist">
            <div className="section-intro">
              <span className="eyebrow-label">Chapter III • Vinyl Soundtrack</span>
              <h2 className="section-heading">Our Love Playlist</h2>
              <p className="page-subtitle">
                Press play and let the melodies linger while you browse our memories.
              </p>
            </div>

            <MusicPlayerWidget tracks={tracks} audioState={audioState} />
          </section>
        )}

        {/* STAGE 6: Footer Wax-Seal Stamp Dedication */}
        <footer
          ref={footerRef}
          className={`home-footer-note ${isLiteMode ? 'is-lite-footer' : ''} ${
            footerRevealed ? 'is-revealed' : ''
          }`}
        >
          <div className="parchment-note home-parchment-footer">
            <span className="washi-tape washi-tape--top-center" aria-hidden="true" />
            <div className="footer-stamp-wrap" aria-hidden="true">
              <span className="footer-stamp-ring" />
              <span className="wax-seal footer-wax-stamp">
                <Heart size={18} fill="currentColor" />
              </span>
            </div>
            <p className="font-hand">
              {isNightMode
                ? '“Beneath the midnight stars, every night bond & after-dark memory lives forever ♥”'
                : '“A place where our memories live forever — Forever and Always ♥”'}
            </p>
          </div>
        </footer>

        <PhotoModal
          item={selectedPolaroid}
          onClose={() => setSelectedPolaroidIdx(null)}
          onPrev={() =>
            setSelectedPolaroidIdx((prev) =>
              prev === 0 ? polaroids.length - 1 : prev - 1
            )
          }
          onNext={() =>
            setSelectedPolaroidIdx((prev) =>
              prev === polaroids.length - 1 ? 0 : prev + 1
            )
          }
          hasNavigation={polaroids.length > 1}
          onPhotoSelectToken={
            selectedPolaroidIdx !== null
              ? (token) =>
                  updateArchive((prev) => ({
                    ...prev,
                    polaroids: prev.polaroids.map((item, i) =>
                      i === selectedPolaroidIdx
                        ? appendTokensToAlbum(item, [token], { makeFirstCover: true })
                        : item
                    ),
                  }))
              : undefined
          }
        />
      </div>
    </PageTransition>
  );
}
