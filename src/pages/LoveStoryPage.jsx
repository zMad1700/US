import React, { useRef, useState } from 'react';
import { BookHeart, Heart, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { ARTWORK } from '../assets/artwork';
import { GlowingHeart } from '../assets/decorations';
import {
  EditorModal,
  ImageUploadField,
} from '../components/ArchiveEditorUI';
import PageTransition from '../components/PageTransition';
import PhotoModal from '../components/PhotoModal';
import PolaroidCard from '../components/PolaroidCard';
import { useArchive } from '../context/ArchiveContext';
import { useGsapScope } from '../hooks/useGsapReveal';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import './LoveStoryPage.css';

const EMPTY_MILESTONE = {
  chapter: 'New Chapter',
  title: '',
  dateLabel: '',
  caption: '',
  description: '',
  loveNote: '',
  photo: ARTWORK.lanternWalk,
  tilt: -2,
};

export default function LoveStoryPage() {
  const { archive, rawState, updateArchive, resolveMedia } = useArchive();
  const milestones = archive.timeline;

  const scopeRef = useRef(null);
  const isLiteMode = usePerformanceMode();
  const [activeIdx, setActiveIdx] = useState(null);
  const [editingIdx, setEditingIdx] = useState(null);
  const [draft, setDraft] = useState(null);

  const activePhoto =
    activeIdx !== null && milestones[activeIdx]
      ? {
          src: milestones[activeIdx].photo,
          title: milestones[activeIdx].title,
          date: milestones[activeIdx].dateLabel,
          description: milestones[activeIdx].description,
          category: milestones[activeIdx].chapter,
        }
      : null;

  useGsapScope(scopeRef, (gsap, ScrollTrigger) => {
    if (isLiteMode) {
      gsap.from('.timeline-milestone', {
        y: 14,
        opacity: 0,
        duration: 0.38,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
      return;
    }

    gsap.from('.timeline-spine-fill', {
      scaleY: 0,
      transformOrigin: 'top center',
      ease: 'none',
      scrollTrigger: {
        trigger: '.story-timeline',
        start: 'top 72%',
        end: 'bottom 80%',
        scrub: 0.5,
      },
    });

    gsap.utils.toArray('.timeline-milestone').forEach((row, idx) => {
      const isEven = idx % 2 === 1;
      const photo = row.querySelector('.timeline-photo-col');
      const card = row.querySelector('.timeline-text-col');
      const node = row.querySelector('.timeline-node');

      if (node) {
        gsap.from(node, {
          scale: 0,
          rotation: -90,
          duration: 0.65,
          ease: 'back.out(2)',
          scrollTrigger: {
            trigger: row,
            start: 'top 80%',
            once: true,
          },
        });
      }

      if (photo) {
        gsap.from(photo, {
          x: isEven ? 60 : -60,
          rotation: isEven ? 10 : -10,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: row,
            start: 'top 82%',
            once: true,
          },
        });

        // Subtle dual-depth scroll parallax
        gsap.to(photo, {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: row,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }

      if (card) {
        gsap.from(card, {
          rotateY: isEven ? -28 : 28,
          x: isEven ? -48 : 48,
          opacity: 0,
          transformPerspective: 900,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: row,
            start: 'top 82%',
            once: true,
          },
        });
      }
    });
  }, [milestones.length, isLiteMode]);

  const handleQuickPhotoSwap = (idx, token) => {
    updateArchive((prev) => ({
      ...prev,
      timeline: prev.timeline.map((m, i) => (i === idx ? { ...m, photo: token } : m)),
    }));
  };

  const openAddModal = () => {
    setEditingIdx(-1);
    setDraft({ ...EMPTY_MILESTONE, tilt: milestones.length % 2 === 0 ? -2 : 2 });
  };

  const openEditModal = (idx) => {
    const rawItem = rawState.timeline[idx];
    if (!rawItem) return;
    setEditingIdx(idx);
    setDraft({ ...rawItem });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft || !draft.title.trim()) return;
    const cleaned = {
      ...draft,
      id: editingIdx === -1 ? `ms-${Date.now()}` : draft.id,
      chapter: draft.chapter.trim() || 'Our Chapter',
      title: draft.title.trim(),
      dateLabel: draft.dateLabel.trim() || 'Our Date',
      caption: draft.caption.trim() || draft.title.trim(),
      description: draft.description.trim(),
      loveNote: draft.loveNote.trim() || 'Every chapter with you is my favorite.',
      tilt: Number(draft.tilt) || 0,
    };
    updateArchive((prev) => ({
      ...prev,
      timeline:
        editingIdx === -1
          ? [...prev.timeline, cleaned]
          : prev.timeline.map((m, i) => (i === editingIdx ? cleaned : m)),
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
      timeline: prev.timeline.filter((_, i) => i !== idx),
    }));
  };

  return (
    <PageTransition>
      <div ref={scopeRef} className="story-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <BookHeart size={15} /> Relationship Timeline
          </span>
          <h1 className="romantic-title">Our Love Story</h1>
          <p className="page-subtitle">
            Two hearts, one unfolding journey. Scroll through our chapters—tap + on any Polaroid to choose a photo or video straight from your gallery.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        <section className="story-timeline" aria-label="Relationship milestones">
          <div className="timeline-spine" aria-hidden="true">
            <div className="timeline-spine-fill" />
          </div>

          {milestones.map((item, idx) => {
            const isEven = idx % 2 === 1;
            return (
              <article
                key={item.id}
                className={`timeline-milestone ${isEven ? 'is-reversed' : ''}`}
              >
                <div className="timeline-node" aria-hidden="true">
                  <Heart size={15} fill="currentColor" />
                </div>

                <div className="timeline-photo-col">
                  <PolaroidCard
                    src={item.photo}
                    caption={item.caption}
                    date={item.dateLabel}
                    tilt={item.tilt}
                    tape
                    onClick={() => setActiveIdx(idx)}
                    onPhotoSelectToken={(token) => handleQuickPhotoSwap(idx, token)}
                  />
                </div>

                <div className="velvet-card velvet-card-gold timeline-text-col">
                  <button
                    type="button"
                    className="card-corner-icon-btn story-corner-edit"
                    onClick={() => openEditModal(idx)}
                    title="Edit milestone text"
                    aria-label="Edit milestone text"
                  >
                    <Pencil size={13} />
                  </button>

                  <span className="timeline-chapter">
                    <Sparkles size={13} /> {item.chapter} • {item.dateLabel}
                  </span>
                  <h2 className="font-display timeline-title">{item.title}</h2>
                  <p className="timeline-desc">{item.description}</p>
                  <blockquote className="font-hand timeline-quote">
                    {item.loveNote}
                  </blockquote>
                </div>
              </article>
            );
          })}

          <div className="story-add-milestone-row">
            <button
              type="button"
              className="story-add-milestone-card"
              onClick={openAddModal}
            >
              <span className="story-add-plus">
                <Plus size={20} strokeWidth={2.2} />
              </span>
              <span className="font-hand story-add-label">Add Another Milestone Chapter</span>
            </button>
          </div>
        </section>

        <PhotoModal
          item={activePhoto}
          onClose={() => setActiveIdx(null)}
          onPrev={() =>
            setActiveIdx((prev) =>
              prev === 0 ? milestones.length - 1 : prev - 1
            )
          }
          onNext={() =>
            setActiveIdx((prev) =>
              prev === milestones.length - 1 ? 0 : prev + 1
            )
          }
          hasNavigation={milestones.length > 1}
          onPhotoSelectToken={
            activeIdx !== null
              ? (token) => handleQuickPhotoSwap(activeIdx, token)
              : undefined
          }
          onEditDetails={
            activeIdx !== null
              ? () => {
                  const target = activeIdx;
                  setActiveIdx(null);
                  openEditModal(target);
                }
              : undefined
          }
          onDeleteItem={
            activeIdx !== null ? () => handleDelete(activeIdx) : undefined
          }
        />

        {draft && (
          <EditorModal
            title={editingIdx === -1 ? 'Add Love Story Milestone' : 'Edit Milestone'}
            onClose={() => {
              setDraft(null);
              setEditingIdx(null);
            }}
          >
            <form className="editor-form" onSubmit={handleSave}>
              <ImageUploadField
                label="Milestone Polaroid Photo or Video"
                previewSrc={resolveMedia(draft.photo, ARTWORK.lanternWalk)}
                onSelectToken={(token) => setDraft((p) => ({ ...p, photo: token }))}
              />

              <label className="editor-field">
                <span>Chapter Label</span>
                <input
                  type="text"
                  value={draft.chapter}
                  onChange={(e) => setDraft((p) => ({ ...p, chapter: e.target.value }))}
                  placeholder="Chapter VII"
                />
              </label>

              <label className="editor-field">
                <span>Milestone Title</span>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Our First Sunset Walk"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Date / Memory Tag</span>
                <input
                  type="text"
                  value={draft.dateLabel}
                  onChange={(e) => setDraft((p) => ({ ...p, dateLabel: e.target.value }))}
                  placeholder="June 14, 2025"
                />
              </label>

              <label className="editor-field">
                <span>Polaroid Caption</span>
                <input
                  type="text"
                  value={draft.caption}
                  onChange={(e) => setDraft((p) => ({ ...p, caption: e.target.value }))}
                  placeholder="Handwritten Polaroid caption..."
                />
              </label>

              <label className="editor-field">
                <span>Story Description</span>
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                  placeholder="What happened in this chapter of your love story?"
                />
              </label>

              <label className="editor-field">
                <span>Romantic Side Note</span>
                <input
                  type="text"
                  value={draft.loveNote}
                  onChange={(e) => setDraft((p) => ({ ...p, loveNote: e.target.value }))}
                  placeholder="A sweet quote for this memory..."
                />
              </label>

              <div className="editor-actions-split">
                {editingIdx !== -1 ? (
                  <button
                    type="button"
                    className="btn-ghost editor-remove-btn"
                    onClick={() => handleDelete(editingIdx)}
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
                      setEditingIdx(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-romantic">
                    Save Milestone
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
