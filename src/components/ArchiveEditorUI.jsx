import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ImagePlus, Music, Pencil, Play, Plus, Trash2, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import PhotoModal from './PhotoModal';
import './ArchiveEditorUI.css';

const videoPosterCache = new Map();
const posterWaiters = new Map();
const posterQueue = [];
let posterWorkerBusy = false;

function pumpPosterQueue() {
  if (posterWorkerBusy || posterQueue.length === 0) return;
  if (typeof document === 'undefined') return;
  posterWorkerBusy = true;

  const src = posterQueue.shift();
  const finish = (posterUrl) => {
    videoPosterCache.set(src, posterUrl);
    const cbs = posterWaiters.get(src) || [];
    posterWaiters.delete(src);
    cbs.forEach((cb) => cb(posterUrl));
    posterWorkerBusy = false;
    window.setTimeout(pumpPosterQueue, 16);
  };

  let settled = false;
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';

  const cleanup = () => {
    window.clearTimeout(timer);
    video.onloadeddata = null;
    video.onseeked = null;
    video.onerror = null;
    video.removeAttribute('src');
    video.load();
  };

  const timer = window.setTimeout(() => {
    if (settled) return;
    settled = true;
    cleanup();
    finish('fallback');
  }, 3500);

  const captureFrame = () => {
    if (settled) return;
    try {
      const vw = video.videoWidth || 480;
      const vh = video.videoHeight || 360;
      const maxEdge = 640;
      const scale = Math.min(1, maxEdge / Math.max(vw, vh));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(vw * scale));
      canvas.height = Math.max(1, Math.round(vh * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no-ctx');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (settled) return;
          settled = true;
          cleanup();
          finish(blob ? URL.createObjectURL(blob) : 'fallback');
        },
        'image/jpeg',
        0.78
      );
    } catch {
      settled = true;
      cleanup();
      finish('fallback');
    }
  };

  video.onloadeddata = () => {
    if (settled) return;
    try {
      const seekTarget = Number.isFinite(video.duration) && video.duration > 0.2 ? 0.08 : 0;
      if (seekTarget > 0) {
        video.currentTime = seekTarget;
      } else {
        captureFrame();
      }
    } catch {
      captureFrame();
    }
  };
  video.onseeked = captureFrame;
  video.onerror = () => {
    if (settled) return;
    settled = true;
    cleanup();
    finish('fallback');
  };
  video.src = src;
}

function requestVideoPoster(src, onResult) {
  if (!src) return () => {};
  const cached = videoPosterCache.get(src);
  if (cached) {
    onResult(cached);
    return () => {};
  }
  const existingWaiters = posterWaiters.get(src);
  if (existingWaiters) {
    existingWaiters.push(onResult);
  } else {
    posterWaiters.set(src, [onResult]);
    posterQueue.push(src);
    pumpPosterQueue();
  }
  return () => {
    const list = posterWaiters.get(src);
    if (!list) return;
    const filtered = list.filter((cb) => cb !== onResult);
    if (filtered.length) {
      posterWaiters.set(src, filtered);
    } else {
      posterWaiters.delete(src);
    }
  };
}

/**
 * Renders either an image or video smoothly based on media kind.
 * Thumbnails convert videos into lightweight cached poster frames to avoid multi-decoder mobile lag;
 * full preview modals render the live `<video controls>` player.
 */
export function ArchiveMedia({
  src,
  alt = '',
  className = '',
  controls = false,
  autoPlay = false,
  showVideoBadge = true,
  loading = 'lazy',
}) {
  const { isVideoMedia } = useArchive();
  const isVideo = isVideoMedia(src);
  const [posterUrl, setPosterUrl] = useState(() =>
    isVideo && !controls ? videoPosterCache.get(src) || null : null
  );

  useEffect(() => {
    if (!isVideo || controls || !src) {
      setPosterUrl(null);
      return undefined;
    }
    const cached = videoPosterCache.get(src);
    if (cached) {
      setPosterUrl(cached);
      return undefined;
    }
    setPosterUrl(null);
    return requestVideoPoster(src, setPosterUrl);
  }, [isVideo, controls, src]);

  if (isVideo) {
    if (controls) {
      return (
        <video
          key={src}
          src={src}
          controls
          autoPlay={autoPlay}
          playsInline
          className={className}
        />
      );
    }

    const hasCachedImage =
      typeof posterUrl === 'string' && posterUrl !== 'fallback';

    return (
      <>
        {hasCachedImage ? (
          <img
            src={posterUrl}
            alt={alt}
            className={className}
            loading={loading}
            decoding="async"
          />
        ) : (
          <video
            src={`${src}#t=0.05`}
            muted
            playsInline
            preload="metadata"
            className={className}
          />
        )}
        {showVideoBadge && (
          <span className="media-video-pill" aria-hidden="true">
            <Play size={10} fill="currentColor" /> Video
          </span>
        )}
      </>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
    />
  );
}

export function ArchiveNoticeToast() {
  const { mediaNotice } = useArchive();
  if (!mediaNotice) return null;

  return (
    <div className="archive-toast" role="status" aria-live="polite">
      {mediaNotice}
    </div>
  );
}

export function ChapterEditToolbar({
  addLabel,
  onAdd,
  extraButton = null,
}) {
  const { editMode, setEditMode } = useArchive();

  return (
    <div className="chapter-edit-toolbar">
      <button
        type="button"
        className={`btn-ghost chapter-edit-toggle ${editMode ? 'is-editing' : ''}`}
        onClick={() => setEditMode((prev) => !prev)}
      >
        {editMode ? <Check size={15} /> : <Pencil size={15} />}
        {editMode ? 'Done Customizing' : 'Customize & Add Photos'}
      </button>

      {onAdd && (
        <button type="button" className="btn-romantic chapter-add-btn" onClick={onAdd}>
          <Plus size={16} /> {addLabel}
        </button>
      )}

      {extraButton}
    </div>
  );
}

export function ImageUploadField({
  label = 'Photo or Video',
  previewSrc,
  onSelectToken,
  onClear,
  allowRemove = false,
  allowVideo = true,
}) {
  const { storeMediaFile } = useArchive();
  const [busy, setBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const token = await storeMediaFile(file, allowVideo ? 'media' : 'image');
      if (token) onSelectToken(token);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="editor-media-field">
      <span className="editor-field-label">{label}</span>
      <div className="editor-image-row">
        {previewSrc ? (
          <button
            type="button"
            className="editor-thumb-btn"
            onClick={() => setPreviewOpen(true)}
            title="Click to view full media"
            aria-label={`View full media: ${label}`}
          >
            <ArchiveMedia
              src={previewSrc}
              alt={label}
              className="editor-image-thumb"
              showVideoBadge={false}
            />
          </button>
        ) : (
          <div className="editor-image-placeholder">
            {allowVideo ? 'No media' : 'No photo'}
          </div>
        )}

        <div className="editor-image-btns">
          <label className="btn-ghost editor-file-label">
            <ImagePlus size={15} />
            {busy
              ? 'Saving...'
              : previewSrc
                ? allowVideo
                  ? 'Change Photo / Video'
                  : 'Change Photo'
                : allowVideo
                  ? 'Choose Photo / Video'
                  : 'Choose Photo'}
            <input
              type="file"
              className="sr-file-input"
              accept={allowVideo ? 'image/*,video/*' : 'image/*'}
              onChange={handleFile}
            />
          </label>

          {allowRemove && previewSrc && onClear && (
            <button type="button" className="btn-ghost editor-remove-btn" onClick={onClear}>
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
      </div>

      <PhotoModal
        elevated
        item={
          previewOpen && previewSrc
            ? {
                src: previewSrc,
                category: 'Media Preview',
                title: label,
              }
            : null
        }
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}

/**
 * Direct frosted `+` icon placed on a media corner that opens the device gallery
 * (photos & videos) and saves the picked file straight into IndexedDB.
 */
export function PhotoGalleryPlusBadge({
  onTokenSelected,
  onTokensSelected,
  multiple = false,
  title = 'Choose photo or video from gallery',
  corner = 'bottom-right',
  className = '',
  allowVideo = true,
}) {
  const { storeMediaFile, storeMediaFiles } = useArchive();
  const [busy, setBusy] = useState(false);

  const handlePick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      const kind = allowVideo ? 'media' : 'image';
      if (multiple && typeof storeMediaFiles === 'function') {
        const tokens = await storeMediaFiles(files, kind);
        if (tokens.length) {
          if (onTokensSelected) {
            onTokensSelected(tokens);
          } else if (onTokenSelected) {
            onTokenSelected(tokens[0]);
          }
        }
      } else {
        const token = await storeMediaFile(files[0], kind);
        if (token) {
          if (onTokensSelected) {
            onTokensSelected([token]);
          } else if (onTokenSelected) {
            onTokenSelected(token);
          }
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <label
      className={`photo-plus-badge photo-plus-badge--${corner} ${busy ? 'is-busy' : ''} ${className}`}
      title={title}
      aria-label={title}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <Plus size={15} strokeWidth={2.5} />
      <input
        type="file"
        className="sr-file-input"
        accept={allowVideo ? 'image/*,video/*' : 'image/*'}
        multiple={multiple}
        disabled={busy}
        onChange={handlePick}
      />
    </label>
  );
}

/**
 * Clickable media container that opens full-screen PhotoModal on click
 * while keeping the corner gallery `+` picker independent.
 */
export function ClickablePhoto({
  src,
  alt,
  onPreview,
  onPhotoSelectToken,
  plusTitle = 'Choose photo or video from gallery',
  plusCorner = 'bottom-right',
  allowVideo = true,
  className = '',
  children = null,
}) {
  return (
    <div className={className}>
      <button
        type="button"
        className="photo-preview-trigger"
        onClick={onPreview}
        aria-label={`View media: ${alt || 'Keepsake memory'}`}
        title="Click to view full photo or play video"
      >
        <ArchiveMedia src={src} alt={alt || ''} />
      </button>
      {onPhotoSelectToken && (
        <PhotoGalleryPlusBadge
          corner={plusCorner}
          onTokenSelected={onPhotoSelectToken}
          title={plusTitle}
          allowVideo={allowVideo}
        />
      )}
      {children}
    </div>
  );
}

export function AudioUploadField({
  label = 'Audio Track (.mp3, .wav, .m4a)',
  hasAudio,
  onUploaded,
}) {
  const { storeMediaFile } = useArchive();
  const [busy, setBusy] = useState(false);

  const handleAudio = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      // Detect real audio length before saving
      const tempUrl = URL.createObjectURL(file);
      const detectedSec = await new Promise((resolve) => {
        const audio = new Audio(tempUrl);
        audio.onloadedmetadata = () => {
          const sec = Number.isFinite(audio.duration) ? Math.round(audio.duration) : 180;
          URL.revokeObjectURL(tempUrl);
          resolve(sec);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(tempUrl);
          resolve(180);
        };
      });

      const token = await storeMediaFile(file, 'audio');
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const mins = Math.floor(detectedSec / 60);
      const secs = String(detectedSec % 60).padStart(2, '0');
      onUploaded({
        audioUrl: token,
        durationSec: detectedSec,
        durationLabel: `${mins}:${secs}`,
        suggestedTitle: cleanName,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="editor-media-field">
      <span className="editor-field-label">{label}</span>
      <label className="btn-ghost editor-file-label">
        <Music size={15} />
        {busy ? 'Saving Audio...' : hasAudio ? 'Replace MP3 / Audio' : 'Choose MP3 / Audio File'}
        <input type="file" className="sr-file-input" accept="audio/*" onChange={handleAudio} />
      </label>
    </div>
  );
}

export function EditorModal({ title, onClose, children }) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (document.querySelector('.photo-modal-backdrop--top')) return;
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [onClose]);

  const modalNode = (
    <div className="editor-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="editor-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="editor-modal-head">
          <h3 className="font-display editor-modal-title">{title}</h3>
          <button
            type="button"
            className="editor-modal-close"
            onClick={onClose}
            aria-label="Close editor"
          >
            <X size={18} />
          </button>
        </div>
        <div className="editor-modal-body">{children}</div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalNode, document.body)
    : modalNode;
}
