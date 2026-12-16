import React, { useState } from 'react';
import { Images } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ArchiveMedia, PhotoGalleryPlusBadge } from './ArchiveEditorUI';

/**
 * Interactive Polaroid Frame with optional clothespin or washi tape + 3D tilt hover
 * + optional direct gallery `+` icon and album stack support.
 */
export default function PolaroidCard({
  src,
  caption,
  date,
  tilt = 0,
  hanging = false,
  tape = false,
  onClick,
  onPhotoSelectToken,
  onTokensSelected,
  multiple = false,
  isAlbum = false,
  itemCount = 0,
  isSampleAlbum = false,
  className = '',
}) {
  const reducedMotion = useReducedMotion();
  const [hoverTilt, setHoverTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setHoverTilt({ rx: -py * 8, ry: px * 8, active: true });
  };

  const handleMouseLeave = () => {
    setHoverTilt({ rx: 0, ry: 0, active: false });
  };

  const transformStyle = hoverTilt.active
    ? `perspective(700px) rotateX(${hoverTilt.rx}deg) rotateY(${hoverTilt.ry}deg) rotate(0deg) translateY(-4px) scale(1.03)`
    : `rotate(${tilt}deg)`;

  return (
    <article
      className={`polaroid-card ${hanging ? 'is-hanging' : ''} ${
        isAlbum ? 'polaroid-card--album' : ''
      } ${isAlbum && itemCount > 1 ? 'polaroid-card--stacked' : ''} ${className}`}
      style={{
        transform: transformStyle,
        transformOrigin: hanging ? '50% -3px' : 'center center',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `${isAlbum ? 'Open album' : 'Open photograph'}: ${caption}` : undefined}
    >
      {hanging && <span className="clothespin" aria-hidden="true" />}
      {tape && <span className="washi-tape washi-tape--top-center" aria-hidden="true" />}

      <div className="polaroid-photo-wrap">
        <ArchiveMedia src={src} alt={caption} />
        {isAlbum && (
          <span
            className={`polaroid-count-pill ${itemCount === 0 && !isSampleAlbum ? 'is-empty' : ''}`}
            aria-label={
              isSampleAlbum
                ? 'Starter album cover'
                : `${itemCount} ${itemCount === 1 ? 'moment' : 'moments'} inside album`
            }
          >
            <Images size={12} aria-hidden="true" />
            <span>{isSampleAlbum ? 'Album' : itemCount}</span>
          </span>
        )}
        {(onPhotoSelectToken || onTokensSelected) && (
          <PhotoGalleryPlusBadge
            onTokenSelected={onPhotoSelectToken}
            onTokensSelected={onTokensSelected}
            multiple={multiple}
            title={
              isAlbum
                ? 'Add photos or videos to this album'
                : 'Choose photo or video from gallery'
            }
          />
        )}
      </div>

      <p className="polaroid-caption">{caption}</p>
      {date && <span className="polaroid-date">{date}</span>}
    </article>
  );
}
