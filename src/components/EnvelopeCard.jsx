import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Heart, MailOpen, Pencil, Sparkles } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { PhotoGalleryPlusBadge } from './ArchiveEditorUI';
import './EnvelopeCard.css';

/**
 * Interactive Wax-Sealed Vintage Envelope with GSAP opening + direct gallery photo picker.
 */
export default function EnvelopeCard({
  letter,
  isOpen,
  onToggle,
  onEdit,
  onPhotoSelectToken,
}) {
  const rootRef = useRef(null);
  const flapRef = useRef(null);
  const sealRef = useRef(null);
  const paperRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !flapRef.current || !sealRef.current) return undefined;

    const ctx = gsap.context(() => {
      if (isOpen) {
        const tl = gsap.timeline();
        tl.to(sealRef.current, {
          scale: 1.18,
          opacity: 0,
          duration: 0.25,
          ease: 'power2.in',
        }).to(
          flapRef.current,
          {
            rotateX: 180,
            duration: 0.45,
            ease: 'power2.inOut',
          },
          '-=0.05'
        );

        if (paperRef.current) {
          tl.fromTo(
            paperRef.current,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
            '-=0.15'
          );
        }
      } else {
        gsap.to(flapRef.current, { rotateX: 0, duration: 0.3, ease: 'power2.out' });
        gsap.to(sealRef.current, { scale: 1, opacity: 1, duration: 0.28, ease: 'power2.out' });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [isOpen, reducedMotion]);

  return (
    <div ref={rootRef} className={`envelope-item ${isOpen ? 'is-open' : ''}`}>
      <button
        type="button"
        className="envelope-shell"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <div ref={flapRef} className="envelope-flap" aria-hidden="true" />
        <div className="envelope-body">
          <div className="envelope-header">
            <span className="envelope-mood">
              <Sparkles size={13} />
              {letter.mood}
            </span>
            <h3 className="font-hand envelope-prompt">{letter.prompt}</h3>
            <span className="envelope-action-hint">
              <MailOpen size={14} />
              {isOpen ? 'Fold letter back' : 'Break wax seal to read'}
            </span>
          </div>
          <div ref={sealRef} className="wax-seal envelope-seal" aria-hidden="true">
            <Heart size={18} fill="currentColor" />
          </div>
        </div>
      </button>

      {isOpen && (
        <div ref={paperRef} className="parchment-note envelope-letter-paper">
          <span className="washi-tape washi-tape--top-right" aria-hidden="true" />
          {onEdit && (
            <button
              type="button"
              className="card-corner-icon-btn envelope-corner-edit"
              onClick={onEdit}
              title="Edit letter"
              aria-label="Edit letter"
            >
              <Pencil size={13} />
            </button>
          )}

          <p className="font-hand envelope-salutation">{letter.salutation}</p>

          {letter.photo ? (
            <div className="envelope-attached-photo">
              <img src={letter.photo} alt={letter.prompt} />
              {onPhotoSelectToken && (
                <PhotoGalleryPlusBadge
                  onTokenSelected={onPhotoSelectToken}
                  title="Change photo from gallery"
                />
              )}
            </div>
          ) : (
            onPhotoSelectToken && (
              <div className="envelope-attach-wrap">
                <span className="envelope-attach-hint">Attach a keepsake photo:</span>
                <PhotoGalleryPlusBadge
                  onTokenSelected={onPhotoSelectToken}
                  title="Add photo from gallery"
                  className="envelope-inline-plus"
                />
              </div>
            )
          )}

          <div className="envelope-paragraphs">
            {letter.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
          <p className="font-hand envelope-signoff">{letter.signOff}</p>
        </div>
      )}
    </div>
  );
}
