import React, { useMemo, useRef, useState } from 'react';
import { Images, Plus, Trash2 } from 'lucide-react';
import { ARTWORK } from '../assets/artwork';
import { GlowingHeart } from '../assets/decorations';
import {
  ArchiveMedia,
  EditorModal,
  ImageUploadField,
  PhotoGalleryPlusBadge,
} from '../components/ArchiveEditorUI';
import PageTransition from '../components/PageTransition';
import PhotoModal from '../components/PhotoModal';
import { useArchive } from '../context/ArchiveContext';
import { useGsapScope } from '../hooks/useGsapReveal';
import './MemoriesPage.css';

export default function MemoriesPage() {
  const {
    archive,
    rawState,
    updateArchive,
    resolveMedia,
    storeMediaFile,
  } = useArchive();
  const memories = archive.memories;

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalIdx, setModalIdx] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [addingBusy, setAddingBusy] = useState(false);
  const gridRef = useRef(null);

  const categories = useMemo(() => {
    const base = rawState.memoryCategories || ['All'];
    const fromItems = memories.map((m) => m.category).filter(Boolean);
    return Array.from(new Set(['All', ...base, ...fromItems]));
  }, [rawState.memoryCategories, memories]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return memories;
    return memories.filter((m) => m.category === selectedCategory);
  }, [selectedCategory, memories]);

  useGsapScope(
    gridRef,
    (gsap) => {
      gsap.fromTo(
        '.memory-gallery-card',
        { y: 24, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    },
    [selectedCategory, filtered.length]
  );

  const activeItem = modalIdx !== null ? filtered[modalIdx] || null : null;

  const handleQuickPhotoSwap = (id, token) => {
    updateArchive((prev) => ({
      ...prev,
      memories: prev.memories.map((m) => (m.id === id ? { ...m, src: token } : m)),
    }));
  };

  const handleAddFromGallery = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAddingBusy(true);
    try {
      const isVideo = file.type.startsWith('video/');
      const token = await storeMediaFile(file, 'media');
      if (!token) return;
      const cat = selectedCategory === 'All' ? 'Dates' : selectedCategory;
      const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const todayLabel = new Date().toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
      });
      const nextMemory = {
        id: `mem-${Date.now()}`,
        src: token,
        title:
          baseTitle && baseTitle.length <= 36
            ? baseTitle
            : isVideo
              ? 'New Video Memory'
              : 'New Favorite Memory',
        date: todayLabel,
        category: cat,
        description: isVideo
          ? 'Tap to watch this video anytime or customize its title and story.'
          : 'Open this photograph anytime to customize its title and memory story.',
      };
      updateArchive((prev) => ({
        ...prev,
        memories: [...prev.memories, nextMemory],
      }));
    } finally {
      setAddingBusy(false);
    }
  };

  const openEditModal = (id) => {
    const raw = rawState.memories.find((m) => m.id === id);
    if (!raw) return;
    setEditingId(id);
    setDraft({ ...raw });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft || !draft.title.trim()) return;
    const cat = draft.category.trim() || 'Quiet Moments';
    const cleaned = {
      ...draft,
      title: draft.title.trim(),
      date: draft.date.trim() || 'Our Memory',
      category: cat,
      description: draft.description.trim(),
    };
    updateArchive((prev) => {
      const nextCategories = prev.memoryCategories?.includes(cat)
        ? prev.memoryCategories
        : [...(prev.memoryCategories || ['All']), cat];
      return {
        ...prev,
        memoryCategories: nextCategories,
        memories: prev.memories.map((m) => (m.id === editingId ? cleaned : m)),
      };
    });
    setDraft(null);
    setEditingId(null);
  };

  const handleDelete = (id) => {
    setModalIdx(null);
    setDraft(null);
    setEditingId(null);
    updateArchive((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
  };

  return (
    <PageTransition>
      <div className="memories-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <Images size={15} /> Curated Gallery
          </span>
          <h1 className="romantic-title">Our Favorite Memories</h1>
          <p className="page-subtitle">
            Browse by chapter or mood—tap any card to inspect its story, or tap + to add photos directly from your gallery.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        <div className="memories-filters" role="tablist" aria-label="Memory categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`memory-filter-pill ${selectedCategory === cat ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedCategory(cat);
                setModalIdx(null);
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <section ref={gridRef} className="memories-grid">
          {filtered.map((mem, idx) => (
            <article
              key={mem.id}
              className="velvet-card memory-gallery-card"
              onClick={() => setModalIdx(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setModalIdx(idx);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`View memory: ${mem.title}`}
            >
              <div className="memory-img-wrap">
                <ArchiveMedia src={mem.src} alt={mem.title} />
                <span className="memory-category-chip">{mem.category}</span>
                <PhotoGalleryPlusBadge
                  onTokenSelected={(token) => handleQuickPhotoSwap(mem.id, token)}
                  title="Choose photo or video from gallery"
                />
              </div>
              <div className="memory-card-body">
                <span className="font-hand memory-date">{mem.date}</span>
                <h3 className="font-display memory-title">{mem.title}</h3>
                <p className="memory-desc">{mem.description}</p>
              </div>
            </article>
          ))}

          <label
            className={`velvet-card memory-gallery-card memory-add-card ${addingBusy ? 'is-busy' : ''}`}
            aria-label="Add new memory photo from gallery"
          >
            <div className="memory-add-inner">
              <span className="memory-add-plus">
                <Plus size={28} strokeWidth={2.2} />
              </span>
              <span className="font-display memory-add-title">
                {addingBusy ? 'Saving Media...' : 'Add Photo or Video'}
              </span>
              <span className="memory-add-sub">Tap to pick a favorite moment</span>
            </div>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleAddFromGallery}
              hidden
            />
          </label>
        </section>

        <PhotoModal
          item={activeItem}
          onClose={() => setModalIdx(null)}
          onPrev={() => setModalIdx((prev) => (prev === 0 ? filtered.length - 1 : prev - 1))}
          onNext={() => setModalIdx((prev) => (prev === filtered.length - 1 ? 0 : prev + 1))}
          hasNavigation={filtered.length > 1}
          onPhotoSelectToken={
            activeItem
              ? (token) => handleQuickPhotoSwap(activeItem.id, token)
              : undefined
          }
          onEditDetails={
            activeItem
              ? () => {
                  const id = activeItem.id;
                  setModalIdx(null);
                  openEditModal(id);
                }
              : undefined
          }
          onDeleteItem={
            activeItem ? () => handleDelete(activeItem.id) : undefined
          }
        />

        {draft && (
          <EditorModal
            title="Edit Memory Details"
            onClose={() => {
              setDraft(null);
              setEditingId(null);
            }}
          >
            <form className="editor-form" onSubmit={handleSave}>
              <ImageUploadField
                label="Memory Photograph"
                previewSrc={resolveMedia(draft.src, ARTWORK.roseGarden)}
                onSelectToken={(token) => setDraft((p) => ({ ...p, src: token }))}
              />

              <label className="editor-field">
                <span>Title</span>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Midnight gelato walk"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Date / Tag</span>
                <input
                  type="text"
                  value={draft.date}
                  onChange={(e) => setDraft((p) => ({ ...p, date: e.target.value }))}
                  placeholder="September 2025"
                />
              </label>

              <label className="editor-field">
                <span>Category (pick existing or type a new one)</span>
                <input
                  type="text"
                  list="memory-category-options"
                  value={draft.category}
                  onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
                  placeholder="Dates"
                />
                <datalist id="memory-category-options">
                  {categories
                    .filter((c) => c !== 'All')
                    .map((c) => (
                      <option key={c} value={c} />
                    ))}
                </datalist>
              </label>

              <label className="editor-field">
                <span>Memory Story</span>
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe why this photograph means so much to both of you..."
                />
              </label>

              <div className="editor-actions-split">
                <button
                  type="button"
                  className="btn-ghost editor-remove-btn"
                  onClick={() => handleDelete(editingId)}
                >
                  <Trash2 size={14} /> Delete Memory
                </button>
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
                    Save Memory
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
