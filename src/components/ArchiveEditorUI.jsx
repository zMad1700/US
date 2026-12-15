import React, { useState } from 'react';
import { Check, ImagePlus, Music, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import './ArchiveEditorUI.css';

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
  label = 'Photo',
  previewSrc,
  onSelectToken,
  onClear,
  allowRemove = false,
}) {
  const { storeMediaFile } = useArchive();
  const [busy, setBusy] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const token = await storeMediaFile(file, 'image');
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
          <img src={previewSrc} alt="" className="editor-image-thumb" />
        ) : (
          <div className="editor-image-placeholder">No photo</div>
        )}

        <div className="editor-image-btns">
          <label className="btn-ghost editor-file-label">
            <ImagePlus size={15} />
            {busy ? 'Saving...' : previewSrc ? 'Change Photo' : 'Choose Photo'}
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              hidden
            />
          </label>

          {allowRemove && previewSrc && onClear && (
            <button type="button" className="btn-ghost editor-remove-btn" onClick={onClear}>
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Direct frosted `+` icon placed on an image corner that opens the device photo gallery
 * and saves the picked image straight into IndexedDB without extra steps.
 */
export function PhotoGalleryPlusBadge({
  onTokenSelected,
  title = 'Choose photo from gallery',
  corner = 'bottom-right',
  className = '',
}) {
  const { storeMediaFile } = useArchive();
  const [busy, setBusy] = useState(false);

  const handlePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const token = await storeMediaFile(file, 'image');
      if (token && onTokenSelected) {
        onTokenSelected(token);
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
      <input type="file" accept="image/*" onChange={handlePick} hidden />
    </label>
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
        <input type="file" accept="audio/*" onChange={handleAudio} hidden />
      </label>
    </div>
  );
}

export function EditorModal({ title, onClose, children }) {
  return (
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
}
