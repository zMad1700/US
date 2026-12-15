import React, { useEffect, useRef, useState } from 'react';
import { Camera, Pencil, Plus, Trash2 } from 'lucide-react';
import { ARTWORK } from '../assets/artwork';
import { FairyLightsBar, GlowingHeart } from '../assets/decorations';
import {
  EditorModal,
  ImageUploadField,
} from '../components/ArchiveEditorUI';
import PageTransition from '../components/PageTransition';
import PhotoModal from '../components/PhotoModal';
import PolaroidCard from '../components/PolaroidCard';
import { useArchive } from '../context/ArchiveContext';
import { useGsapScope } from '../hooks/useGsapReveal';
import './ScrapbookPage.css';

// Group items into rows of 3 so every clothespin clamps directly to its row's fairy-light wire
function chunkRows(items, size = 3) {
  const rows = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

export default function ScrapbookPage() {
  const {
    archive,
    rawState,
    updateArchive,
    resolveMedia,
    storeMediaFile,
  } = useArchive();
  const polaroids = archive.polaroids;

  const scopeRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(null);
  const [editingIdx, setEditingIdx] = useState(null);
  const [draft, setDraft] = useState(null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState({ headline: '', body: '' });
  const [addingBusy, setAddingBusy] = useState(false);

  const slotsWithAdd = [...polaroids, { id: '__add_slot__', isAddSlot: true }];
  const rows = chunkRows(slotsWithAdd, 3);
  const activeItem = activeIdx !== null ? polaroids[activeIdx] || null : null;

  // Keep every clothespin clamped exactly onto the 100vw curved wire at any screen width
  useEffect(() => {
    const syncPinsToWire = () => {
      if (!scopeRef.current) return;
      const vw = window.innerWidth || 1200;
      const items = scopeRef.current.querySelectorAll('.scrapbook-grid-item');
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const t = Math.max(0, Math.min(1, (rect.left + rect.width / 2) / vw));
        const wireY = 12 + 64 * t * (1 - t);
        el.style.marginTop = `${(wireY + 3).toFixed(1)}px`;
      });
    };

    syncPinsToWire();
    window.addEventListener('resize', syncPinsToWire);
    return () => window.removeEventListener('resize', syncPinsToWire);
  }, [polaroids.length]);

  useGsapScope(scopeRef, (g) => {
    const wires = scopeRef.current.querySelectorAll('.fairy-wire-path');
    wires.forEach((wire, idx) => {
      const len = wire.getTotalLength ? wire.getTotalLength() : 1020;
      g.set(wire, { strokeDasharray: len, strokeDashoffset: len });
      g.to(wire, {
        strokeDashoffset: 0,
        duration: 1.0,
        delay: idx * 0.14,
        ease: 'power2.out',
        clearProps: 'strokeDasharray,strokeDashoffset',
      });
    });

    const items = g.utils.toArray('.scrapbook-grid-item');
    if (!items.length) return;
    g.from(items, {
      rotation: (i) => (i % 2 === 0 ? -15 : 15),
      opacity: 0,
      scale: 0.92,
      transformOrigin: '50% -3px',
      duration: 1.0,
      stagger: 0.08,
      ease: 'elastic.out(1, 0.5)',
      onComplete: () => {
        // Automatic continuous evening breeze sway while hanging from the clips
        items.forEach((el, idx) => {
          const swing = (idx % 2 === 0 ? -1 : 1) * (4.5 + (idx % 3) * 1.8);
          g.fromTo(
            el,
            { rotation: -swing * 0.65 },
            {
              rotation: swing,
              transformOrigin: '50% -3px',
              duration: 2.3 + (idx % 4) * 0.35,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              delay: (idx % 3) * 0.25,
            }
          );
        });
      },
    });
  }, [polaroids.length]);

  const handlePrev = () => {
    setActiveIdx((prev) =>
      prev === 0 ? polaroids.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIdx((prev) =>
      prev === polaroids.length - 1 ? 0 : prev + 1
    );
  };

  const handleQuickPhotoSwap = (idx, token) => {
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.map((item, i) =>
        i === idx ? { ...item, src: token } : item
      ),
    }));
  };

  const handleAddFromGallery = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAddingBusy(true);
    try {
      const token = await storeMediaFile(file, 'image');
      if (!token) return;
      const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const todayLabel = new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const nextItem = {
        id: `pol-${Date.now()}`,
        src: token,
        caption: baseTitle && baseTitle.length <= 36 ? baseTitle : 'Our Captured Moment',
        date: todayLabel,
        note: 'Tap Edit Details anytime to write the story behind this photograph.',
        tilt: polaroids.length % 2 === 0 ? -2.4 : 2.6,
      };
      updateArchive((prev) => ({
        ...prev,
        polaroids: [...prev.polaroids, nextItem],
      }));
    } finally {
      setAddingBusy(false);
    }
  };

  const openEditModal = (idx) => {
    const rawItem = rawState.polaroids[idx];
    if (!rawItem) return;
    setEditingIdx(idx);
    setDraft({ ...rawItem });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft || !draft.caption.trim() || editingIdx === null) return;
    const cleaned = {
      ...draft,
      caption: draft.caption.trim(),
      date: draft.date.trim() || 'Our Memory',
      note: draft.note.trim(),
      tilt: Number(draft.tilt) || 0,
    };
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.map((item, i) => (i === editingIdx ? cleaned : item)),
    }));
    setDraft(null);
    setEditingIdx(null);
  };

  const handleDelete = (idx) => {
    setActiveIdx(null);
    setDraft(null);
    setEditingIdx(null);
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.filter((_, i) => i !== idx),
    }));
  };

  const openNoteEditor = () => {
    setNoteDraft({
      headline: archive.config.scrapbookNoteHeadline || 'You make my life brighter ♥',
      body:
        archive.config.scrapbookNoteBody ||
        'Tap the + icon on any Polaroid anytime to pick photos straight from your gallery and keep them saved forever.',
    });
    setNoteModalOpen(true);
  };

  const saveScrapbookNote = (e) => {
    e.preventDefault();
    updateArchive((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        scrapbookNoteHeadline:
          noteDraft.headline.trim() || 'You make my life brighter ♥',
        scrapbookNoteBody: noteDraft.body.trim(),
      },
    }));
    setNoteModalOpen(false);
  };

  return (
    <PageTransition>
      <div ref={scopeRef} className="scrapbook-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <Camera size={15} /> Polaroid Keepsakes ({polaroids.length} Slots)
          </span>
          <h1 className="romantic-title">Digital Love Scrapbook</h1>
          <p className="page-subtitle">
            Every photograph sways gently in the evening breeze along glowing fairy-light garlands. Tap any Polaroid to inspect, or tap + to add photos straight from your gallery.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        <section className="scrapbook-board">
          <div className="scrapbook-rows-stack">
            {rows.map((rowItems, rowIdx) => (
              <div key={rowIdx} className="scrapbook-string-row">
                <FairyLightsBar count={19} />

                <div
                  className={`scrapbook-row-grid ${
                    rowItems.length === 1 ? 'scrapbook-row-grid--single' : ''
                  }`}
                >
                  {rowItems.map((item, colIdx) => {
                    const globalIdx = rowIdx * 3 + colIdx;

                    if (item.isAddSlot) {
                      return (
                        <div
                          key={item.id}
                          className={`scrapbook-grid-item scrapbook-col-${colIdx}`}
                        >
                          <label
                            className={`polaroid-card is-hanging scrapbook-add-polaroid ${addingBusy ? 'is-busy' : ''}`}
                            aria-label="Add new Polaroid photo from gallery"
                          >
                            <span className="clothespin" aria-hidden="true" />
                            <div className="polaroid-photo-wrap scrapbook-add-frame">
                              <span className="scrapbook-add-circle">
                                <Plus size={28} strokeWidth={2.2} />
                              </span>
                              <span className="scrapbook-add-hint">
                                {addingBusy ? 'Adding Photo...' : 'Choose Photo'}
                              </span>
                            </div>
                            <p className="polaroid-caption">Add a New Memory</p>
                            <span className="polaroid-date">From your gallery</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleAddFromGallery}
                              hidden
                            />
                          </label>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        className={`scrapbook-grid-item scrapbook-col-${colIdx}`}
                      >
                        <PolaroidCard
                          src={item.src}
                          caption={item.caption}
                          date={item.date}
                          tilt={item.tilt}
                          hanging
                          onClick={() => setActiveIdx(globalIdx)}
                          onPhotoSelectToken={(token) =>
                            handleQuickPhotoSwap(globalIdx, token)
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Closing Bottom Fairy-Light Garland & Editable Keepsake Note */}
          <div className="scrapbook-bottom-wrap">
            <aside className="parchment-note scrapbook-sticky-note">
              <span className="washi-tape washi-tape--top-left" aria-hidden="true" />
              <button
                type="button"
                className="card-corner-icon-btn scrapbook-note-corner-btn"
                onClick={openNoteEditor}
                title="Edit closing note"
                aria-label="Edit closing note"
              >
                <Pencil size={13} />
              </button>
              <p className="font-hand scrapbook-note-headline">
                {archive.config.scrapbookNoteHeadline || 'You make my life brighter ♥'}
              </p>
              <p className="scrapbook-note-body">
                {archive.config.scrapbookNoteBody ||
                  'Tap the + icon on any Polaroid anytime to pick photos straight from your gallery and keep them saved forever.'}
              </p>
            </aside>
            <FairyLightsBar count={19} />
          </div>
        </section>

        <PhotoModal
          item={activeItem}
          onClose={() => setActiveIdx(null)}
          onPrev={handlePrev}
          onNext={handleNext}
          hasNavigation={polaroids.length > 1}
          onPhotoSelectToken={
            activeIdx !== null
              ? (token) => handleQuickPhotoSwap(activeIdx, token)
              : undefined
          }
          onEditDetails={
            activeIdx !== null
              ? () => {
                  const targetIdx = activeIdx;
                  setActiveIdx(null);
                  openEditModal(targetIdx);
                }
              : undefined
          }
          onDeleteItem={
            activeIdx !== null ? () => handleDelete(activeIdx) : undefined
          }
        />

        {draft && (
          <EditorModal
            title="Edit Polaroid Memory"
            onClose={() => {
              setDraft(null);
              setEditingIdx(null);
            }}
          >
            <form className="editor-form" onSubmit={handleSave}>
              <ImageUploadField
                label="Polaroid Photograph"
                previewSrc={resolveMedia(draft.src, ARTWORK.heartHands)}
                onSelectToken={(token) => setDraft((p) => ({ ...p, src: token }))}
              />

              <label className="editor-field">
                <span>Caption (Handwritten Label)</span>
                <input
                  type="text"
                  value={draft.caption}
                  onChange={(e) => setDraft((p) => ({ ...p, caption: e.target.value }))}
                  placeholder="Golden hour smiles together"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Date / Occasion</span>
                <input
                  type="text"
                  value={draft.date}
                  onChange={(e) => setDraft((p) => ({ ...p, date: e.target.value }))}
                  placeholder="August 2025"
                />
              </label>

              <label className="editor-field">
                <span>Hidden Keepsake Back-Note</span>
                <textarea
                  rows={3}
                  value={draft.note}
                  onChange={(e) => setDraft((p) => ({ ...p, note: e.target.value }))}
                  placeholder="Write what happened behind this photograph..."
                />
              </label>

              <div className="editor-actions-split">
                <button
                  type="button"
                  className="btn-ghost editor-remove-btn"
                  onClick={() => handleDelete(editingIdx)}
                >
                  <Trash2 size={14} /> Delete Polaroid
                </button>
                <div className="editor-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setDraft(null);
                      setEditingIdx(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-romantic">
                    Save Polaroid
                  </button>
                </div>
              </div>
            </form>
          </EditorModal>
        )}

        {noteModalOpen && (
          <EditorModal
            title="Edit Scrapbook Closing Note"
            onClose={() => setNoteModalOpen(false)}
          >
            <form className="editor-form" onSubmit={saveScrapbookNote}>
              <label className="editor-field">
                <span>Note Headline</span>
                <input
                  type="text"
                  value={noteDraft.headline}
                  onChange={(e) =>
                    setNoteDraft((p) => ({ ...p, headline: e.target.value }))
                  }
                  required
                />
              </label>

              <label className="editor-field">
                <span>Note Message</span>
                <textarea
                  rows={3}
                  value={noteDraft.body}
                  onChange={(e) =>
                    setNoteDraft((p) => ({ ...p, body: e.target.value }))
                  }
                />
              </label>

              <div className="editor-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setNoteModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-romantic">
                  Save Note
                </button>
              </div>
            </form>
          </EditorModal>
        )}
      </div>
    </PageTransition>
  );
}
