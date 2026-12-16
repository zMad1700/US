import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LockOpen,
  Pencil,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { GlowingHeart } from '../assets/decorations';
import {
  ClickablePhoto,
  EditorModal,
  ImageUploadField,
  PhotoGalleryPlusBadge,
} from '../components/ArchiveEditorUI';
import PageTransition from '../components/PageTransition';
import PhotoModal from '../components/PhotoModal';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import './SecretMessagesPage.css';

const EMPTY_SECRET = {
  tag: 'Private Note',
  title: '',
  message: '',
  photo: '',
};

export default function SecretMessagesPage() {
  const { archive, rawState, updateArchive, resolveMedia } = useArchive();
  const secrets = archive.secrets;

  const [passcode, setPasscode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showHint, setShowHint] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [passDraft, setPassDraft] = useState({ code: '', hint: '' });
  const [previewSecretId, setPreviewSecretId] = useState(null);

  const secretsWithPhotos = useMemo(
    () => secrets.filter((s) => Boolean(s.photo)),
    [secrets]
  );
  const previewIdx = previewSecretId
    ? secretsWithPhotos.findIndex((s) => s.id === previewSecretId)
    : -1;
  const activeSecret = previewIdx >= 0 ? secretsWithPhotos[previewIdx] : null;
  const activePhotoItem = activeSecret
    ? {
        src: activeSecret.photo,
        category: activeSecret.tag,
        title: activeSecret.title,
        description: activeSecret.message,
      }
    : null;

  const lockBoxRef = useRef(null);
  const secretStageRef = useRef(null);
  const vaultGridRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!unlocked || reducedMotion || !vaultGridRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from(vaultGridRef.current.children, {
        y: 22,
        opacity: 0,
        scale: 0.97,
        duration: 0.5,
        stagger: 0.08,
        ease: 'back.out(1.2)',
        clearProps: 'transform,opacity',
      });
    }, secretStageRef);
    return () => ctx.revert();
  }, [unlocked, reducedMotion]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = passcode.trim().toUpperCase();
    const expected = (archive.config.secretPasscode || 'FOREVER').trim().toUpperCase();

    if (cleaned === expected) {
      setErrorMsg('');
      if (reducedMotion || !lockBoxRef.current) {
        setUnlocked(true);
        return;
      }

      gsap.to(lockBoxRef.current, {
        scale: 1.03,
        opacity: 0,
        y: -12,
        duration: 0.28,
        ease: 'power2.in',
        onComplete: () => setUnlocked(true),
      });
    } else {
      setErrorMsg('That secret word did not match—try again with love.');
      if (!reducedMotion && lockBoxRef.current) {
        gsap.fromTo(
          lockBoxRef.current,
          { x: -10 },
          { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.3)' }
        );
      }
    }
  };

  const handleRelock = () => {
    setUnlocked(false);
    setPasscode('');
    setErrorMsg('');
    setPreviewSecretId(null);
  };

  const openAddModal = () => {
    setEditingId('NEW');
    setDraft({ ...EMPTY_SECRET });
  };

  const openEditModal = (id) => {
    const raw = rawState.secrets.find((s) => s.id === id);
    if (!raw) return;
    setEditingId(id);
    setDraft({
      tag: raw.tag || 'Private Note',
      title: raw.title || '',
      message: raw.message || '',
      photo: raw.photo || '',
    });
  };

  const handleSaveSecret = (e) => {
    e.preventDefault();
    if (!draft || !draft.title.trim()) return;
    const cleaned = {
      id: editingId === 'NEW' ? `sec-${Date.now()}` : editingId,
      tag: draft.tag.trim() || 'Private Note',
      title: draft.title.trim(),
      message: draft.message.trim(),
      photo: draft.photo || '',
    };
    updateArchive((prev) => ({
      ...prev,
      secrets:
        editingId === 'NEW'
          ? [...prev.secrets, cleaned]
          : prev.secrets.map((s) => (s.id === editingId ? cleaned : s)),
    }));
    setDraft(null);
    setEditingId(null);
  };

  const handleQuickPhotoAttach = (id, token) => {
    updateArchive((prev) => ({
      ...prev,
      secrets: prev.secrets.map((s) => (s.id === id ? { ...s, photo: token } : s)),
    }));
  };

  const handleDeleteSecret = (id) => {
    setDraft(null);
    setEditingId(null);
    updateArchive((prev) => ({
      ...prev,
      secrets: prev.secrets.filter((s) => s.id !== id),
    }));
  };

  const openPasscodeModal = () => {
    setPassDraft({
      code: rawState.config.secretPasscode || 'FOREVER',
      hint: rawState.config.secretPasscodeHint || '',
    });
    setPassModalOpen(true);
  };

  const handleSavePasscode = (e) => {
    e.preventDefault();
    if (!passDraft.code.trim()) return;
    updateArchive((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        secretPasscode: passDraft.code.trim(),
        secretPasscodeHint: passDraft.hint.trim(),
      },
    }));
    setPassModalOpen(false);
  };

  return (
    <PageTransition>
      <div className="secret-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <KeyRound size={15} /> Keepsake Lockbox
          </span>
          <h1 className="romantic-title">Secret Messages</h1>
          <p className="page-subtitle">
            This page is for you alone. Enter the secret keepsake word to unseal the hidden notes inside.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        {!unlocked ? (
          <section
            key="secret-lock-box"
            ref={lockBoxRef}
            className="velvet-card velvet-card-gold secret-lock-card"
          >
            <div className="secret-lock-halo" aria-hidden="true">
              <Lock size={34} />
            </div>

            <h2 className="font-display secret-lock-heading">Enter Our Secret Code</h2>
            <p className="secret-lock-sub">
              Whisper or type the special word known only to the two of us (tap “Need a Clue?” if you forget).
            </p>

            <form onSubmit={handleSubmit} className="secret-form">
              <div className="secret-input-wrap">
                <input
                  type={showCode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter secret word..."
                  aria-label="Secret passcode"
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="secret-eye-btn"
                  onClick={() => setShowCode((prev) => !prev)}
                  aria-label={showCode ? 'Hide code' : 'Show code'}
                >
                  {showCode ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <button type="submit" className="btn-romantic">
                <LockOpen size={17} /> Unlock Secret Notes
              </button>
            </form>

            {errorMsg && <p className="secret-error">{errorMsg}</p>}

            <div className="secret-hint-row">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowHint((prev) => !prev)}
              >
                {showHint ? 'Hide Clue' : 'Need a Clue?'}
              </button>
            </div>

            {showHint && (
              <p className="font-hand secret-hint-text">
                {archive.config.secretPasscodeHint}
              </p>
            )}

            <p className="secret-disclaimer">
              <ShieldAlert size={14} /> Note: This frontend-only lock screen is a playful scrapbook presentation feature, not cryptographic authentication.
            </p>
          </section>
        ) : (
          <section
            key="secret-unlocked-vault"
            ref={secretStageRef}
            className="secret-unlocked-stage"
          >
            <div className="secret-unlocked-banner">
              <span className="eyebrow-label">
                <LockOpen size={15} /> Vault Unsealed
              </span>
              <div className="secret-unlocked-controls">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={openPasscodeModal}
                >
                  <KeyRound size={14} /> Set Secret Word
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={openAddModal}
                >
                  <Plus size={14} /> Add Note
                </button>
                <button type="button" className="btn-ghost" onClick={handleRelock}>
                  <Lock size={15} /> Lock Again
                </button>
              </div>
            </div>

            <div ref={vaultGridRef} className="secret-messages-grid">
              {secrets.map((item) => (
                <article key={item.id} className="parchment-note secret-note-card">
                  <span className="washi-tape washi-tape--top-right" aria-hidden="true" />
                  <div className="secret-card-corner-tools">
                    {!item.photo && (
                      <PhotoGalleryPlusBadge
                        onTokenSelected={(token) => handleQuickPhotoAttach(item.id, token)}
                        title="Attach photo or video from gallery"
                        className="secret-inline-plus"
                      />
                    )}
                    <button
                      type="button"
                      className="card-corner-icon-btn secret-corner-edit"
                      onClick={() => openEditModal(item.id)}
                      title="Edit secret note"
                      aria-label="Edit secret note"
                    >
                      <Pencil size={13} />
                    </button>
                  </div>

                  <span className="secret-note-tag">
                    <Sparkles size={12} /> {item.tag}
                  </span>
                  <h3 className="font-hand secret-note-title">{item.title}</h3>
                  {item.photo && (
                    <ClickablePhoto
                      className="secret-note-photo"
                      src={item.photo}
                      alt={item.title}
                      onPreview={() => setPreviewSecretId(item.id)}
                      onPhotoSelectToken={(token) => handleQuickPhotoAttach(item.id, token)}
                      plusTitle="Change photo from gallery"
                    />
                  )}
                  <p className="secret-note-body">{item.message}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <PhotoModal
          item={activePhotoItem}
          onClose={() => setPreviewSecretId(null)}
          onPrev={() => {
            if (!secretsWithPhotos.length) return;
            const prevIdx =
              previewIdx <= 0 ? secretsWithPhotos.length - 1 : previewIdx - 1;
            setPreviewSecretId(secretsWithPhotos[prevIdx].id);
          }}
          onNext={() => {
            if (!secretsWithPhotos.length) return;
            const nextIdx =
              previewIdx >= secretsWithPhotos.length - 1 ? 0 : previewIdx + 1;
            setPreviewSecretId(secretsWithPhotos[nextIdx].id);
          }}
          hasNavigation={secretsWithPhotos.length > 1}
          onPhotoSelectToken={
            activeSecret
              ? (token) => handleQuickPhotoAttach(activeSecret.id, token)
              : undefined
          }
          onEditDetails={
            activeSecret
              ? () => {
                  const id = activeSecret.id;
                  setPreviewSecretId(null);
                  openEditModal(id);
                }
              : undefined
          }
        />

        {draft && (
          <EditorModal
            title={editingId === 'NEW' ? 'Add Secret Note' : 'Edit Secret Note'}
            onClose={() => {
              setDraft(null);
              setEditingId(null);
            }}
          >
            <form className="editor-form" onSubmit={handleSaveSecret}>
              <label className="editor-field">
                <span>Vault Tag</span>
                <input
                  type="text"
                  value={draft.tag}
                  onChange={(e) => setDraft((p) => ({ ...p, tag: e.target.value }))}
                  placeholder="Midnight Promise"
                />
              </label>

              <label className="editor-field">
                <span>Note Title</span>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Only For Your Eyes"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Secret Message</span>
                <textarea
                  rows={4}
                  value={draft.message}
                  onChange={(e) => setDraft((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Write what is tucked inside this vault..."
                  required
                />
              </label>

              <ImageUploadField
                label="Optional Secret Photo or Video"
                previewSrc={draft.photo ? resolveMedia(draft.photo, '') : ''}
                onSelectToken={(token) => setDraft((p) => ({ ...p, photo: token }))}
                onClear={() => setDraft((p) => ({ ...p, photo: '' }))}
                allowRemove
              />

              <div className="editor-actions-split">
                {editingId !== 'NEW' ? (
                  <button
                    type="button"
                    className="btn-ghost editor-remove-btn"
                    onClick={() => handleDeleteSecret(editingId)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                ) : (
                  <span />
                )}
                <div className="editor-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setDraft(null);
                      setEditingId(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-romantic">
                    Save Secret Note
                  </button>
                </div>
              </div>
            </form>
          </EditorModal>
        )}

        {passModalOpen && (
          <EditorModal
            title="Set Secret Keepsake Word & Clue"
            onClose={() => setPassModalOpen(false)}
          >
            <form className="editor-form" onSubmit={handleSavePasscode}>
              <label className="editor-field">
                <span>Secret Word (case-insensitive)</span>
                <input
                  type="text"
                  value={passDraft.code}
                  onChange={(e) =>
                    setPassDraft((p) => ({ ...p, code: e.target.value }))
                  }
                  placeholder="FOREVER"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Romantic Clue (shown when clicking Need a Clue?)</span>
                <input
                  type="text"
                  value={passDraft.hint}
                  onChange={(e) =>
                    setPassDraft((p) => ({ ...p, hint: e.target.value }))
                  }
                  placeholder="Hint: How long I plan to love you..."
                />
              </label>

              <div className="editor-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setPassModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-romantic">
                  Update Keepsake Word
                </button>
              </div>
            </form>
          </EditorModal>
        )}
      </div>
    </PageTransition>
  );
}
