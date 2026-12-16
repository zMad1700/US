import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Heart, Pencil, Trash2, X } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ArchiveMedia, PhotoGalleryPlusBadge } from './ArchiveEditorUI';
import './PhotoModal.css';

export default function PhotoModal({
  item,
  onClose,
  onPrev,
  onNext,
  hasNavigation = false,
  onPhotoSelectToken,
  onEditDetails,
  onDeleteItem,
  elevated = false,
  allowVideo = true,
}) {
  const cardRef = useRef(null);
  const touchStartRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!item) return undefined;

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', handleKey);

    let ctx;
    if (!reducedMotion && cardRef.current) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, scale: 0.9, y: 20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(1.4)' }
        );
      }, cardRef);
    }

    return () => {
      window.removeEventListener('keydown', handleKey);
      if (ctx) ctx.revert();
    };
  }, [item, onClose, onNext, onPrev, reducedMotion]);

  if (!item) return null;

  const handleTouchStart = (e) => {
    if (e.target?.closest?.('video')) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartRef.current === null || !hasNavigation) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const diff = endX - touchStartRef.current;
    touchStartRef.current = null;
    if (diff > 48 && onPrev) onPrev();
    if (diff < -48 && onNext) onNext();
  };

  const modalNode = (
    <div
      className={`photo-modal-backdrop ${elevated ? 'photo-modal-backdrop--top' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || item.title || 'Photo view'}
      onClick={onClose}
    >
      <div
        ref={cardRef}
        className="photo-modal-card velvet-card"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          className="photo-modal-close"
          onClick={onClose}
          aria-label="Close photo dialog"
        >
          <X size={20} />
        </button>

        {hasNavigation && onPrev && (
          <button
            type="button"
            className="photo-modal-nav photo-modal-nav--prev"
            onClick={onPrev}
            aria-label="Previous photo"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        {hasNavigation && onNext && (
          <button
            type="button"
            className="photo-modal-nav photo-modal-nav--next"
            onClick={onNext}
            aria-label="Next photo"
          >
            <ChevronRight size={22} />
          </button>
        )}

        <div className="photo-modal-frame">
          <div className="photo-modal-img-box">
            <ArchiveMedia
              src={item.src}
              alt={item.caption || item.title || 'Photo view'}
              controls
              autoPlay
              showVideoBadge={false}
            />
            {onPhotoSelectToken && (
              <PhotoGalleryPlusBadge
                onTokenSelected={onPhotoSelectToken}
                allowVideo={allowVideo}
                title={
                  allowVideo
                    ? 'Replace photo or video from gallery'
                    : 'Replace photo from gallery'
                }
              />
            )}
          </div>
        </div>

        <div className="photo-modal-details">
          <div className="photo-modal-meta">
            {item.category && <span className="photo-modal-tag">{item.category}</span>}
            {item.date && <span className="photo-modal-date">{item.date}</span>}
          </div>
          <h3 className="font-hand photo-modal-title">
            {item.title || item.caption}
          </h3>
          {(item.description || item.note) && (
            <p className="photo-modal-desc">{item.description || item.note}</p>
          )}
          <div className="photo-modal-footer">
            <span className="photo-modal-keepsake">
              <Heart size={14} fill="currentColor" />
              <span>Preserved inside Our Archive</span>
            </span>

            {(onEditDetails || onDeleteItem) && (
              <div className="photo-modal-actions">
                {onEditDetails && (
                  <button
                    type="button"
                    className="item-mini-btn"
                    onClick={onEditDetails}
                  >
                    <Pencil size={12} /> Edit Details
                  </button>
                )}
                {onDeleteItem && (
                  <button
                    type="button"
                    className="item-mini-btn item-mini-btn--danger"
                    onClick={onDeleteItem}
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalNode, document.body)
    : modalNode;
}
