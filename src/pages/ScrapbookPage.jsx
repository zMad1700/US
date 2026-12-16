import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  Camera,
  ImagePlus,
  Images,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ARTWORK } from '../assets/artwork';
import { FairyLightsBar, GlowingHeart } from '../assets/decorations';
import {
  ArchiveMedia,
  EditorModal,
  ImageUploadField,
} from '../components/ArchiveEditorUI';
import PageTransition from '../components/PageTransition';
import PhotoModal from '../components/PhotoModal';
import PolaroidCard from '../components/PolaroidCard';
import {
  appendTokensToAlbum,
  getRawAlbumItems,
  isSampleArtworkSrc,
  useArchive,
} from '../context/ArchiveContext';
import { useGsapScope } from '../hooks/useGsapReveal';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import './ScrapbookPage.css';

// Group items per wire row so every clothespin clamps directly to its row's fairy-light wire
function chunkRows(items, size = 3) {
  const rows = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

function getResponsiveRowSize() {
  if (typeof window === 'undefined') return 3;
  const vw = window.innerWidth;
  if (vw > 600 && vw <= 960) return 2;
  return 3;
}

export default function ScrapbookPage() {
  const {
    archive,
    rawState,
    isNightMode,
    updateArchive,
    resolveMedia,
    storeMediaFiles,
  } = useArchive();
  const polaroids = archive.polaroids;

  const scopeRef = useRef(null);
  const isLiteMode = usePerformanceMode();
  const [rowSize, setRowSize] = useState(getResponsiveRowSize);
  const [albumIdx, setAlbumIdx] = useState(null);
  const [activeItemIdx, setActiveItemIdx] = useState(null);
  const [albumDraft, setAlbumDraft] = useState(null);
  const [itemDraft, setItemDraft] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createDraft, setCreateDraft] = useState({ caption: '', date: '', note: '' });
  const [createFiles, setCreateFiles] = useState([]);
  const [createBusy, setCreateBusy] = useState(false);
  const [albumUploadBusy, setAlbumUploadBusy] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState({ headline: '', body: '' });

  const slotsWithAdd = [...polaroids, { id: '__add_slot__', isAddSlot: true }];
  const rows = chunkRows(slotsWithAdd, rowSize);
  const currentAlbum = albumIdx !== null ? polaroids[albumIdx] || null : null;
  const activeMediaItem =
    currentAlbum && activeItemIdx !== null
      ? currentAlbum.items[activeItemIdx] || null
      : null;

  useEffect(() => {
    const syncRowSize = () => {
      const next = getResponsiveRowSize();
      setRowSize((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', syncRowSize);
    window.addEventListener('orientationchange', syncRowSize);
    return () => {
      window.removeEventListener('resize', syncRowSize);
      window.removeEventListener('orientationchange', syncRowSize);
    };
  }, []);

  // Keep every clothespin clamped onto the 100vw curved wire on multi-column layouts
  useEffect(() => {
    const syncPinsToWire = () => {
      if (!scopeRef.current) return;
      const vw = window.innerWidth || 1200;
      const items = scopeRef.current.querySelectorAll('.scrapbook-grid-item');
      items.forEach((el) => {
        if (vw <= 600) {
          el.style.marginTop = '';
          return;
        }
        const rect = el.getBoundingClientRect();
        const t = Math.max(0, Math.min(1, (rect.left + rect.width / 2) / vw));
        const wireY = 12 + 64 * t * (1 - t);
        el.style.marginTop = `${(wireY + 3).toFixed(1)}px`;
      });
    };

    const rafId = window.requestAnimationFrame(syncPinsToWire);
    window.addEventListener('resize', syncPinsToWire);
    window.addEventListener('orientationchange', syncPinsToWire);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncPinsToWire);
      window.removeEventListener('orientationchange', syncPinsToWire);
    };
  }, [polaroids.length, rowSize]);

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
    if (isLiteMode) {
      g.from(items, {
        opacity: 0,
        duration: 0.32,
        stagger: 0.03,
        ease: 'power2.out',
        clearProps: 'opacity',
      });
      return;
    }

    const isNarrowMobile =
      typeof window !== 'undefined' && window.innerWidth <= 600;
    g.from(items, {
      rotation: (i) => (i % 2 === 0 ? -1 : 1) * (isNarrowMobile ? 6 : 15),
      opacity: 0,
      scale: 0.92,
      transformOrigin: '50% -3px',
      duration: 1.0,
      stagger: 0.08,
      ease: 'elastic.out(1, 0.5)',
      onComplete: () => {
        // Automatic continuous evening breeze sway while hanging from the clips
        items.forEach((el, idx) => {
          const swing =
            (idx % 2 === 0 ? -1 : 1) *
            (isNarrowMobile
              ? 1.8 + (idx % 3) * 0.55
              : 4.5 + (idx % 3) * 1.8);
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
  }, [polaroids.length, rowSize, isLiteMode]);

  useEffect(() => {
    setAlbumIdx(null);
    setActiveItemIdx(null);
    setAlbumDraft(null);
    setItemDraft(null);
    setCreateModalOpen(false);
  }, [isNightMode]);

  const isAlbumOpen = Boolean(currentAlbum);

  useEffect(() => {
    if (!isAlbumOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isAlbumOpen]);

  useEffect(() => {
    if (!currentAlbum) return undefined;
    const onKeyDown = (e) => {
      if (
        activeItemIdx !== null ||
        albumDraft ||
        itemDraft ||
        createModalOpen ||
        noteModalOpen
      ) {
        return;
      }
      if (e.key === 'Escape') {
        setAlbumIdx(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentAlbum,
    activeItemIdx,
    albumDraft,
    itemDraft,
    createModalOpen,
    noteModalOpen,
  ]);

  const openAlbum = (idx) => {
    setActiveItemIdx(null);
    setAlbumIdx(idx);
  };

  const handleItemPrev = () => {
    if (!currentAlbum || currentAlbum.items.length < 2) return;
    setActiveItemIdx((prev) =>
      prev === 0 ? currentAlbum.items.length - 1 : prev - 1
    );
  };

  const handleItemNext = () => {
    if (!currentAlbum || currentAlbum.items.length < 2) return;
    setActiveItemIdx((prev) =>
      prev === currentAlbum.items.length - 1 ? 0 : prev + 1
    );
  };

  const handleAddTokensToAlbum = (idx, tokens) => {
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.map((album, i) =>
        i === idx ? appendTokensToAlbum(album, tokens) : album
      ),
    }));
  };

  const handleAlbumFilePick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || albumIdx === null) return;
    const targetIdx = albumIdx;
    setAlbumUploadBusy(true);
    try {
      const tokens = await storeMediaFiles(files, 'media');
      if (tokens.length) {
        handleAddTokensToAlbum(targetIdx, tokens);
      }
    } finally {
      setAlbumUploadBusy(false);
    }
  };

  const openCreateAlbumModal = () => {
    const todayLabel = new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    setCreateDraft({
      caption: '',
      date: todayLabel,
      note: '',
    });
    setCreateFiles([]);
    setCreateModalOpen(true);
  };

  const handleCreateAlbumSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = createDraft.caption.trim();
    if (!cleanTitle || createBusy) return;
    setCreateBusy(true);
    try {
      const tokens = createFiles.length
        ? await storeMediaFiles(createFiles, 'media')
        : [];
      const cleanDate = createDraft.date.trim() || 'Our Moment';
      const cleanNote = createDraft.note.trim();
      const stamp = Date.now();
      const newId = `pol-${stamp}`;
      const items = tokens.map((token, offset) => ({
        id: `${newId}-media-${offset}`,
        src: token,
        caption: `${cleanTitle} #${offset + 1}`,
        date: cleanDate,
        note: '',
        isSample: false,
      }));
      const nextAlbum = {
        id: newId,
        src: items[0]?.src || '',
        coverItemId: items[0]?.id || '',
        caption: cleanTitle,
        date: cleanDate,
        note: cleanNote,
        tilt: polaroids.length % 2 === 0 ? -2.4 : 2.6,
        items,
      };
      let createdIdx = polaroids.length;
      updateArchive((prev) => {
        createdIdx = prev.polaroids.length;
        return {
          ...prev,
          polaroids: [...prev.polaroids, nextAlbum],
        };
      });
      setCreateModalOpen(false);
      setCreateFiles([]);
      setAlbumIdx(createdIdx);
      setActiveItemIdx(null);
    } finally {
      setCreateBusy(false);
    }
  };

  const openAlbumEditor = (idx) => {
    const rawAlbum = rawState.polaroids[idx];
    if (!rawAlbum) return;
    setAlbumDraft({
      idx,
      caption: rawAlbum.caption || '',
      date: rawAlbum.date || '',
      note: rawAlbum.note || '',
    });
  };

  const handleSaveAlbum = (e) => {
    e.preventDefault();
    if (!albumDraft || !albumDraft.caption.trim()) return;
    const { idx, caption, date, note } = albumDraft;
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.map((album, i) =>
        i === idx
          ? {
              ...album,
              caption: caption.trim(),
              date: date.trim() || 'Our Moment',
              note: note.trim(),
            }
          : album
      ),
    }));
    setAlbumDraft(null);
  };

  const handleDeleteAlbum = (idx) => {
    setActiveItemIdx(null);
    setAlbumIdx(null);
    setAlbumDraft(null);
    setItemDraft(null);
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.filter((_, i) => i !== idx),
    }));
  };

  const handleSetAlbumCover = (idx, itemId) => {
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.map((album, i) => {
        if (i !== idx) return album;
        const rawItems = getRawAlbumItems(album);
        const match = rawItems.find((it) => it.id === itemId);
        if (!match) return album;
        return {
          ...album,
          src: match.src,
          coverItemId: match.id,
          items: rawItems,
        };
      }),
    }));
  };

  const handleReplaceAlbumItemToken = (idx, itemIdx, token) => {
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.map((album, i) => {
        if (i !== idx) return album;
        const rawItems = getRawAlbumItems(album);
        const target = rawItems[itemIdx];
        if (!target) return appendTokensToAlbum(album, [token]);
        const updatedItems = rawItems.map((it, j) =>
          j === itemIdx ? { ...it, src: token, isSample: false } : it
        );
        const shouldUpdateCover =
          target.isSample || album.coverItemId === target.id || itemIdx === 0;
        return {
          ...album,
          src: shouldUpdateCover ? token : album.src,
          coverItemId: shouldUpdateCover ? target.id : album.coverItemId,
          items: updatedItems,
        };
      }),
    }));
  };

  const openItemEditor = (idx, itemIdx) => {
    const rawAlbum = rawState.polaroids[idx];
    if (!rawAlbum) return;
    const rawItems = getRawAlbumItems(rawAlbum);
    const rawItem = rawItems[itemIdx];
    if (!rawItem) return;
    setItemDraft({
      albumIdx: idx,
      itemIdx,
      id: rawItem.id,
      src: rawItem.src,
      caption: rawItem.caption || '',
      date: rawItem.date || '',
      note: rawItem.note || '',
      isSample: !!rawItem.isSample,
    });
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!itemDraft) return;
    const { albumIdx: idx, itemIdx, src, caption, date, note } = itemDraft;
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.map((album, i) => {
        if (i !== idx) return album;
        const rawItems = getRawAlbumItems(album);
        const target = rawItems[itemIdx];
        if (!target) return album;
        const nextIsSample = isSampleArtworkSrc(src);
        const updatedItem = {
          ...target,
          src,
          caption: caption.trim() || album.caption || 'Memory',
          date: date.trim() || album.date || '',
          note: note.trim(),
          isSample: nextIsSample,
        };
        const updatedItems = rawItems.map((it, j) =>
          j === itemIdx ? updatedItem : it
        );
        const isCover = album.coverItemId === target.id || itemIdx === 0;
        return {
          ...album,
          src: isCover ? updatedItem.src : album.src,
          coverItemId: isCover ? updatedItem.id : album.coverItemId,
          items: updatedItems,
        };
      }),
    }));
    setItemDraft(null);
  };

  const handleDeleteItem = (idx, itemIdx) => {
    setActiveItemIdx(null);
    setItemDraft(null);
    updateArchive((prev) => ({
      ...prev,
      polaroids: prev.polaroids.map((album, i) => {
        if (i !== idx) return album;
        const rawItems = getRawAlbumItems(album);
        const removed = rawItems[itemIdx];
        const remaining = rawItems.filter((_, j) => j !== itemIdx);
        const keptCover =
          album.coverItemId && removed?.id !== album.coverItemId
            ? remaining.find((it) => it.id === album.coverItemId)
            : null;
        const nextCover = keptCover || remaining[0] || null;
        return {
          ...album,
          src: nextCover?.src || '',
          coverItemId: nextCover?.id || '',
          items: remaining,
        };
      }),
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
            <Camera size={15} /> Polaroid Moment Albums ({polaroids.length}{' '}
            {polaroids.length === 1 ? 'Album' : 'Albums'})
          </span>
          <h1 className="romantic-title">Digital Love Scrapbook</h1>
          <p className="page-subtitle">
            Every hanging Polaroid is a dedicated moment album — name it after a date, add a story at the top, and gather all your photos &amp; videos inside. Tap any Polaroid to open its gallery, or tap + to add multiple memories at once.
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
                    const globalIdx = rowIdx * rowSize + colIdx;

                    if (item.isAddSlot) {
                      return (
                        <div
                          key={item.id}
                          className={`scrapbook-grid-item scrapbook-col-${colIdx}`}
                        >
                          <button
                            type="button"
                            className="polaroid-card is-hanging polaroid-card--album scrapbook-add-polaroid"
                            onClick={openCreateAlbumModal}
                            aria-label="Create a new Moment Album"
                          >
                            <span className="clothespin" aria-hidden="true" />
                            <div className="polaroid-photo-wrap scrapbook-add-frame">
                              <span className="scrapbook-add-circle">
                                <Plus size={28} strokeWidth={2.2} />
                              </span>
                              <span className="scrapbook-add-hint">
                                Moment Album
                              </span>
                            </div>
                            <p className="polaroid-caption">Create New Album</p>
                            <span className="polaroid-date">Name, story &amp; photos</span>
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        className={`scrapbook-grid-item scrapbook-col-${colIdx} ${
                          isLiteMode ? 'is-css-breeze' : ''
                        }`}
                        style={
                          isLiteMode
                            ? {
                                '--sway-a': `${(globalIdx % 2 === 0 ? -1 : 1) * -1.4}deg`,
                                '--sway-b': `${(globalIdx % 2 === 0 ? -1 : 1) * (1.8 + (globalIdx % 3) * 0.45)}deg`,
                                animationDuration: `${(2.6 + (globalIdx % 4) * 0.4).toFixed(2)}s`,
                                animationDelay: `${((globalIdx % 3) * 0.25).toFixed(2)}s`,
                              }
                            : undefined
                        }
                      >
                        <PolaroidCard
                          src={item.src}
                          caption={item.caption}
                          date={item.date}
                          tilt={item.tilt}
                          hanging
                          isAlbum
                          itemCount={item.realCount}
                          isSampleAlbum={item.isSampleAlbum}
                          multiple
                          onClick={() => openAlbum(globalIdx)}
                          onTokensSelected={(tokens) =>
                            handleAddTokensToAlbum(globalIdx, tokens)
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
                  'Tap any Polaroid to open its moment gallery, or create a new album for dates like coffee nights and monthsaries.'}
              </p>
            </aside>
            <FairyLightsBar count={19} />
          </div>
        </section>

        {currentAlbum &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className="album-gallery-backdrop"
              onClick={() => setAlbumIdx(null)}
              role="dialog"
              aria-modal="true"
              aria-label={`Moment Album: ${currentAlbum.caption}`}
            >
              <div
                className="album-gallery-panel"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="album-gallery-topbar">
                  <span className="album-badge-pill">
                    <Images size={14} aria-hidden="true" />
                    {currentAlbum.isSampleAlbum
                      ? 'Starter Album'
                      : `${currentAlbum.realCount} ${
                          currentAlbum.realCount === 1 ? 'Moment' : 'Moments'
                        }`}
                  </span>
                  <div className="album-topbar-actions">
                    <button
                      type="button"
                      className="btn-ghost album-edit-meta-btn"
                      onClick={() => openAlbumEditor(albumIdx)}
                    >
                      <Pencil size={14} /> Edit Album
                    </button>
                    <button
                      type="button"
                      className="album-close-btn"
                      onClick={() => setAlbumIdx(null)}
                      aria-label="Close album gallery"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>

                <div className="album-gallery-header">
                  <div>
                    <h2 className="romantic-title album-gallery-title">
                      {currentAlbum.caption}
                    </h2>
                    {currentAlbum.date && (
                      <p className="album-gallery-date">{currentAlbum.date}</p>
                    )}
                  </div>

                  <label
                    className={`btn-romantic album-add-media-btn ${
                      albumUploadBusy ? 'is-busy' : ''
                    }`}
                  >
                    <ImagePlus size={16} />
                    <span>
                      {albumUploadBusy ? 'Saving Media...' : 'Add Photos / Videos'}
                    </span>
                    <input
                      type="file"
                      className="sr-file-input"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleAlbumFilePick}
                      disabled={albumUploadBusy}
                    />
                  </label>
                </div>

                {currentAlbum.note ? (
                  <div className="album-story-box">
                    <BookOpen
                      size={15}
                      className="album-story-icon"
                      aria-hidden="true"
                    />
                    <p className="album-story-text">{currentAlbum.note}</p>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="album-story-empty"
                    onClick={() => openAlbumEditor(albumIdx)}
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    <span>
                      Add a short story or note for the top of this album...
                    </span>
                  </button>
                )}

                {currentAlbum.isSampleAlbum && (
                  <p className="album-sample-hint">
                    Showing a starter cover preview. Once you add your own photos or videos, this starter cover clears automatically.
                  </p>
                )}

                {currentAlbum.items.length === 0 ? (
                  <div className="album-empty-state">
                    <span className="album-empty-icon">
                      <Upload size={26} />
                    </span>
                    <h3>No moments inside “{currentAlbum.caption}” yet</h3>
                    <p>
                      Gather all your photos and videos from this date together in one gallery.
                    </p>
                    <label
                      className={`btn-romantic album-add-media-btn ${
                        albumUploadBusy ? 'is-busy' : ''
                      }`}
                    >
                      <Plus size={16} />
                      <span>
                        {albumUploadBusy
                          ? 'Saving Media...'
                          : 'Choose Photos / Videos'}
                      </span>
                      <input
                        type="file"
                        className="sr-file-input"
                        accept="image/*,video/*"
                        multiple
                        onChange={handleAlbumFilePick}
                        disabled={albumUploadBusy}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="album-media-grid">
                    {currentAlbum.items.map((media, itemIdx) => {
                      const isCover =
                        !media.isSample &&
                        (currentAlbum.coverItemId
                          ? media.id === currentAlbum.coverItemId
                          : itemIdx === 0);
                      return (
                        <article
                          key={media.id || itemIdx}
                          className="album-media-tile"
                        >
                          <div
                            className="album-media-thumb-wrap"
                            onClick={() => setActiveItemIdx(itemIdx)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setActiveItemIdx(itemIdx);
                              }
                            }}
                            role="button"
                            tabIndex={0}
                            aria-label={`View moment: ${
                              media.caption || currentAlbum.caption
                            }`}
                          >
                            <ArchiveMedia
                              src={media.src}
                              alt={media.caption || currentAlbum.caption}
                            />
                            {isCover && (
                              <span className="album-cover-badge">
                                <Star
                                  size={11}
                                  fill="currentColor"
                                  aria-hidden="true"
                                />
                                Cover
                              </span>
                            )}
                          </div>

                          <div className="album-media-footer">
                            <p className="album-media-caption">
                              {media.caption ||
                                `${currentAlbum.caption} #${itemIdx + 1}`}
                            </p>
                            <div className="album-media-actions">
                              {!media.isSample && !isCover && (
                                <button
                                  type="button"
                                  className="album-tile-btn"
                                  onClick={() =>
                                    handleSetAlbumCover(albumIdx, media.id)
                                  }
                                  title="Set as Polaroid cover"
                                >
                                  <Star size={12} /> Set Cover
                                </button>
                              )}
                              <button
                                type="button"
                                className="album-tile-btn"
                                onClick={() => openItemEditor(albumIdx, itemIdx)}
                                aria-label="Edit photo or video details"
                                title="Edit details"
                              >
                                <Pencil size={12} /> Edit
                              </button>
                              <button
                                type="button"
                                className="album-tile-btn album-tile-btn--danger"
                                onClick={() => handleDeleteItem(albumIdx, itemIdx)}
                                aria-label="Remove item from album"
                                title="Remove from album"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>,
            document.body
          )}

        <PhotoModal
          elevated
          item={
            activeMediaItem && currentAlbum
              ? {
                  src: activeMediaItem.src,
                  caption: activeMediaItem.caption || currentAlbum.caption,
                  date: activeMediaItem.date || currentAlbum.date,
                  note: activeMediaItem.note || currentAlbum.note,
                }
              : null
          }
          onClose={() => setActiveItemIdx(null)}
          onPrev={handleItemPrev}
          onNext={handleItemNext}
          hasNavigation={Boolean(currentAlbum && currentAlbum.items.length > 1)}
          onPhotoSelectToken={
            albumIdx !== null && activeItemIdx !== null
              ? (token) =>
                  handleReplaceAlbumItemToken(albumIdx, activeItemIdx, token)
              : undefined
          }
          onEditDetails={
            albumIdx !== null && activeItemIdx !== null
              ? () => {
                  const targetAlbumIdx = albumIdx;
                  const targetItemIdx = activeItemIdx;
                  setActiveItemIdx(null);
                  openItemEditor(targetAlbumIdx, targetItemIdx);
                }
              : undefined
          }
          onDeleteItem={
            albumIdx !== null && activeItemIdx !== null
              ? () => handleDeleteItem(albumIdx, activeItemIdx)
              : undefined
          }
        />

        {createModalOpen && (
          <EditorModal
            title="Create Moment Album"
            onClose={() => {
              if (!createBusy) {
                setCreateModalOpen(false);
                setCreateFiles([]);
              }
            }}
          >
            <form className="editor-form" onSubmit={handleCreateAlbumSubmit}>
              <label className="editor-field">
                <span>Album Name</span>
                <input
                  type="text"
                  value={createDraft.caption}
                  onChange={(e) =>
                    setCreateDraft((p) => ({ ...p, caption: e.target.value }))
                  }
                  placeholder="e.g. Coffee Date, Monthsary Date"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Date / Occasion</span>
                <input
                  type="text"
                  value={createDraft.date}
                  onChange={(e) =>
                    setCreateDraft((p) => ({ ...p, date: e.target.value }))
                  }
                  placeholder="December 16, 2026"
                />
              </label>

              <label className="editor-field">
                <span>Album Story / Note (Optional)</span>
                <textarea
                  rows={3}
                  value={createDraft.note}
                  onChange={(e) =>
                    setCreateDraft((p) => ({ ...p, note: e.target.value }))
                  }
                  placeholder="Write a short memory for the top of this album..."
                />
              </label>

              <div className="editor-media-field">
                <span className="editor-field-label">
                  Photos or Videos (Select Multiple, Optional)
                </span>
                <div className="album-create-file-row">
                  <label className="btn-ghost editor-file-label">
                    <ImagePlus size={15} />
                    {createFiles.length > 0
                      ? `${createFiles.length} ${
                          createFiles.length === 1 ? 'file' : 'files'
                        } ready`
                      : 'Choose Photos / Videos'}
                    <input
                      type="file"
                      className="sr-file-input"
                      accept="image/*,video/*"
                      multiple
                      onChange={(e) => {
                        const picked = Array.from(e.target.files || []);
                        e.target.value = '';
                        if (picked.length) {
                          setCreateFiles((prev) => [...prev, ...picked]);
                        }
                      }}
                    />
                  </label>
                  {createFiles.length > 0 && (
                    <button
                      type="button"
                      className="btn-ghost editor-remove-btn"
                      onClick={() => setCreateFiles([])}
                    >
                      <Trash2 size={14} /> Clear
                    </button>
                  )}
                </div>
                {createFiles.length > 0 && (
                  <p className="album-picked-summary">
                    Selected: {createFiles.slice(0, 3).map((f) => f.name).join(', ')}
                    {createFiles.length > 3
                      ? ` +${createFiles.length - 3} more`
                      : ''}
                  </p>
                )}
              </div>

              <div className="editor-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    if (!createBusy) {
                      setCreateModalOpen(false);
                      setCreateFiles([]);
                    }
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-romantic"
                  disabled={createBusy}
                >
                  {createBusy ? 'Creating Album...' : 'Create Album'}
                </button>
              </div>
            </form>
          </EditorModal>
        )}

        {albumDraft && (
          <EditorModal
            title="Edit Moment Album"
            onClose={() => setAlbumDraft(null)}
          >
            <form className="editor-form" onSubmit={handleSaveAlbum}>
              <label className="editor-field">
                <span>Album Name</span>
                <input
                  type="text"
                  value={albumDraft.caption}
                  onChange={(e) =>
                    setAlbumDraft((p) => ({ ...p, caption: e.target.value }))
                  }
                  placeholder="e.g. Coffee Date, Monthsary Date"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Date / Occasion</span>
                <input
                  type="text"
                  value={albumDraft.date}
                  onChange={(e) =>
                    setAlbumDraft((p) => ({ ...p, date: e.target.value }))
                  }
                  placeholder="August 2025"
                />
              </label>

              <label className="editor-field">
                <span>Album Story / Note</span>
                <textarea
                  rows={3}
                  value={albumDraft.note}
                  onChange={(e) =>
                    setAlbumDraft((p) => ({ ...p, note: e.target.value }))
                  }
                  placeholder="Write what happened during this date or moment..."
                />
              </label>

              <div className="editor-actions-split">
                <button
                  type="button"
                  className="btn-ghost editor-remove-btn"
                  onClick={() => handleDeleteAlbum(albumDraft.idx)}
                >
                  <Trash2 size={14} /> Delete Album
                </button>
                <div className="editor-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setAlbumDraft(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-romantic">
                    Save Album
                  </button>
                </div>
              </div>
            </form>
          </EditorModal>
        )}

        {itemDraft && (
          <EditorModal
            title="Edit Moment Details"
            onClose={() => setItemDraft(null)}
          >
            <form className="editor-form" onSubmit={handleSaveItem}>
              <ImageUploadField
                label="Photo or Video"
                previewSrc={resolveMedia(itemDraft.src, ARTWORK.heartHands)}
                onSelectToken={(token) =>
                  setItemDraft((p) => ({ ...p, src: token, isSample: false }))
                }
              />

              <label className="editor-field">
                <span>Moment Title / Caption</span>
                <input
                  type="text"
                  value={itemDraft.caption}
                  onChange={(e) =>
                    setItemDraft((p) => ({ ...p, caption: e.target.value }))
                  }
                  placeholder="Our iced coffee toast"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Date / Time</span>
                <input
                  type="text"
                  value={itemDraft.date}
                  onChange={(e) =>
                    setItemDraft((p) => ({ ...p, date: e.target.value }))
                  }
                  placeholder="December 16, 2026"
                />
              </label>

              <label className="editor-field">
                <span>Note for this Moment</span>
                <textarea
                  rows={3}
                  value={itemDraft.note}
                  onChange={(e) =>
                    setItemDraft((p) => ({ ...p, note: e.target.value }))
                  }
                  placeholder="Write a personal note behind this photo or video..."
                />
              </label>

              <div className="editor-actions-split">
                <button
                  type="button"
                  className="btn-ghost editor-remove-btn"
                  onClick={() =>
                    handleDeleteItem(itemDraft.albumIdx, itemDraft.itemIdx)
                  }
                >
                  <Trash2 size={14} /> Delete Item
                </button>
                <div className="editor-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setItemDraft(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-romantic">
                    Save Moment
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
