import React, { useMemo, useRef, useState } from 'react';
import { MailOpen, Plus, Trash2 } from 'lucide-react';
import { CornerRose, GlowingHeart } from '../assets/decorations';
import {
  EditorModal,
  ImageUploadField,
} from '../components/ArchiveEditorUI';
import EnvelopeCard from '../components/EnvelopeCard';
import PageTransition from '../components/PageTransition';
import PhotoModal from '../components/PhotoModal';
import { useArchive } from '../context/ArchiveContext';
import { useGsapScope } from '../hooks/useGsapReveal';
import './OpenWhenLettersPage.css';

const EMPTY_LETTER = {
  prompt: '',
  mood: 'Love Letter',
  sealLabel: 'Open',
  salutation: 'My Love,',
  paragraphsText: '',
  signOff: 'Forever yours ♥',
  photo: '',
};

export default function OpenWhenLettersPage() {
  const { archive, rawState, updateArchive, resolveMedia } = useArchive();
  const letters = archive.letters;

  const scopeRef = useRef(null);
  const [openIds, setOpenIds] = useState(() =>
    letters[0]?.id ? [letters[0].id] : []
  );
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [previewLetterId, setPreviewLetterId] = useState(null);

  const lettersWithPhotos = useMemo(
    () => letters.filter((l) => Boolean(l.photo)),
    [letters]
  );
  const previewIdx = previewLetterId
    ? lettersWithPhotos.findIndex((l) => l.id === previewLetterId)
    : -1;
  const activeLetter = previewIdx >= 0 ? lettersWithPhotos[previewIdx] : null;
  const activePhotoItem = activeLetter
    ? {
        src: activeLetter.photo,
        category: activeLetter.mood,
        date: activeLetter.signOff,
        title: activeLetter.prompt,
        description: activeLetter.paragraphs?.[0] || '',
      }
    : null;

  useGsapScope(scopeRef, (gsap) => {
    gsap.from('.letters-envelope-slot', {
      y: 26,
      opacity: 0,
      duration: 0.65,
      stagger: 0.1,
      ease: 'power2.out',
      clearProps: 'transform',
    });
  }, [letters.length]);

  const toggleEnvelope = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openAddModal = () => {
    setEditingId('NEW');
    setDraft({ ...EMPTY_LETTER });
  };

  const openEditModal = (id) => {
    const raw = rawState.letters.find((l) => l.id === id);
    if (!raw) return;
    setEditingId(id);
    setDraft({
      prompt: raw.prompt || '',
      mood: raw.mood || 'Love Letter',
      sealLabel: raw.sealLabel || 'Open',
      salutation: raw.salutation || 'My Love,',
      paragraphsText: (raw.paragraphs || []).join('\n\n'),
      signOff: raw.signOff || 'Forever yours ♥',
      photo: raw.photo || '',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft || !draft.prompt.trim()) return;
    const paragraphs = draft.paragraphsText
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    const id = editingId === 'NEW' ? `letter-${Date.now()}` : editingId;
    const cleaned = {
      id,
      prompt: draft.prompt.trim(),
      mood: draft.mood.trim() || 'Keepsake Letter',
      sealLabel: draft.sealLabel.trim() || 'Open',
      salutation: draft.salutation.trim() || 'My Love,',
      paragraphs: paragraphs.length ? paragraphs : ['Write your personal letter here...'],
      signOff: draft.signOff.trim() || 'Always yours ♥',
      photo: draft.photo || '',
    };

    updateArchive((prev) => ({
      ...prev,
      letters:
        editingId === 'NEW'
          ? [...prev.letters, cleaned]
          : prev.letters.map((l) => (l.id === editingId ? cleaned : l)),
    }));
    setDraft(null);
    setEditingId(null);
  };

  const handleQuickPhotoAttach = (id, token) => {
    updateArchive((prev) => ({
      ...prev,
      letters: prev.letters.map((l) => (l.id === id ? { ...l, photo: token } : l)),
    }));
  };

  const handleDelete = (id) => {
    setOpenIds((prev) => prev.filter((item) => item !== id));
    setDraft(null);
    setEditingId(null);
    updateArchive((prev) => ({
      ...prev,
      letters: prev.letters.filter((l) => l.id !== id),
    }));
  };

  return (
    <PageTransition>
      <div ref={scopeRef} className="letters-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <MailOpen size={15} /> Wax-Sealed Keepsakes
          </span>
          <h1 className="romantic-title">Open When Letters</h1>
          <p className="page-subtitle">
            Letters tucked inside crimson wax seals for every mood, quiet hour, and moment you need my voice beside you.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        <section className="letters-stage">
          <div className="letters-controls-bar">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setOpenIds(letters.map((l) => l.id))}
            >
              Unseal All Letters
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setOpenIds([])}
            >
              Fold All Envelopes
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={openAddModal}
            >
              <Plus size={15} /> Write Letter
            </button>
          </div>

          <div className="letters-grid">
            {letters.map((letter) => (
              <div key={letter.id} className="letters-envelope-slot">
                <EnvelopeCard
                  letter={letter}
                  isOpen={openIds.includes(letter.id)}
                  onToggle={() => toggleEnvelope(letter.id)}
                  onEdit={() => openEditModal(letter.id)}
                  onPhotoSelectToken={(token) => handleQuickPhotoAttach(letter.id, token)}
                  onPhotoClick={() => setPreviewLetterId(letter.id)}
                />
              </div>
            ))}
          </div>

          <CornerRose className="letters-corner-rose" flip />
        </section>

        <PhotoModal
          item={activePhotoItem}
          onClose={() => setPreviewLetterId(null)}
          onPrev={() => {
            if (!lettersWithPhotos.length) return;
            const prevIdx =
              previewIdx <= 0 ? lettersWithPhotos.length - 1 : previewIdx - 1;
            setPreviewLetterId(lettersWithPhotos[prevIdx].id);
          }}
          onNext={() => {
            if (!lettersWithPhotos.length) return;
            const nextIdx =
              previewIdx >= lettersWithPhotos.length - 1 ? 0 : previewIdx + 1;
            setPreviewLetterId(lettersWithPhotos[nextIdx].id);
          }}
          hasNavigation={lettersWithPhotos.length > 1}
          onPhotoSelectToken={
            activeLetter
              ? (token) => handleQuickPhotoAttach(activeLetter.id, token)
              : undefined
          }
          onEditDetails={
            activeLetter
              ? () => {
                  const id = activeLetter.id;
                  setPreviewLetterId(null);
                  openEditModal(id);
                }
              : undefined
          }
        />

        {draft && (
          <EditorModal
            title={editingId === 'NEW' ? 'Write New Open When Letter' : 'Edit Open When Letter'}
            onClose={() => {
              setDraft(null);
              setEditingId(null);
            }}
          >
            <form className="editor-form" onSubmit={handleSave}>
              <label className="editor-field">
                <span>Envelope Title ("Open when...")</span>
                <input
                  type="text"
                  value={draft.prompt}
                  onChange={(e) => setDraft((p) => ({ ...p, prompt: e.target.value }))}
                  placeholder="Open when you miss my hug"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Mood / Tag</span>
                <input
                  type="text"
                  value={draft.mood}
                  onChange={(e) => setDraft((p) => ({ ...p, mood: e.target.value }))}
                  placeholder="Longing & Warmth"
                />
              </label>

              <label className="editor-field">
                <span>Greeting (Salutation)</span>
                <input
                  type="text"
                  value={draft.salutation}
                  onChange={(e) => setDraft((p) => ({ ...p, salutation: e.target.value }))}
                  placeholder="My Sweetest,"
                />
              </label>

              <label className="editor-field">
                <span>Letter Paragraphs</span>
                <textarea
                  rows={5}
                  value={draft.paragraphsText}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, paragraphsText: e.target.value }))
                  }
                  placeholder="Write your heartfelt letter here..."
                  required
                />
              </label>

              <label className="editor-field">
                <span>Sign-Off</span>
                <input
                  type="text"
                  value={draft.signOff}
                  onChange={(e) => setDraft((p) => ({ ...p, signOff: e.target.value }))}
                  placeholder="Always yours ♥"
                />
              </label>

              <ImageUploadField
                label="Optional Keepsake Photo Inside Envelope"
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
                    onClick={() => handleDelete(editingId)}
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
                    Seal Letter
                  </button>
                </div>
              </div>
            </form>
          </EditorModal>
        )}
      </div>
    </PageTransition>
  );
}
