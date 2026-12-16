import React, { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Gift, Heart, Pencil, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { ARTWORK } from '../assets/artwork';
import { GlowingHeart } from '../assets/decorations';
import {
  ClickablePhoto,
  EditorModal,
  ImageUploadField,
} from '../components/ArchiveEditorUI';
import PageTransition from '../components/PageTransition';
import PhotoModal from '../components/PhotoModal';
import { useArchive } from '../context/ArchiveContext';
import { useGsapScope } from '../hooks/useGsapReveal';
import { useReducedMotion } from '../hooks/useReducedMotion';
import './SurpriseGiftsPage.css';

const EMPTY_GIFT = {
  title: '',
  ribbonLabel: 'Tap to Unwrap',
  revealTitle: '',
  message: '',
  voucherCode: 'DATE-NIGHT-VOUCHER',
  photo: ARTWORK.moonlitHero,
  colorTheme: 'burgundy',
};

export default function SurpriseGiftsPage() {
  const { archive, rawState, updateArchive, resolveMedia } = useArchive();
  const gifts = archive.gifts;

  const [openedIds, setOpenedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [previewGiftId, setPreviewGiftId] = useState(null);
  const scopeRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const openedGifts = useMemo(
    () => gifts.filter((g) => openedIds.includes(g.id)),
    [gifts, openedIds]
  );
  const previewIdx = previewGiftId
    ? openedGifts.findIndex((g) => g.id === previewGiftId)
    : -1;
  const activeGift = previewIdx >= 0 ? openedGifts[previewIdx] : null;
  const activePhotoItem = activeGift
    ? {
        src: activeGift.photo,
        category: activeGift.voucherCode,
        date: activeGift.title,
        title: activeGift.revealTitle,
        description: activeGift.message,
      }
    : null;

  useGsapScope(scopeRef, (g) => {
    g.from('.gift-slot', {
      y: 30,
      opacity: 0,
      duration: 0.7,
      stagger: 0.12,
      ease: 'back.out(1.2)',
      clearProps: 'transform',
    });
  }, [gifts.length]);

  const handleOpenGift = (id, cardEl) => {
    if (openedIds.includes(id)) return;

    if (reducedMotion || !cardEl) {
      setOpenedIds((prev) => [...prev, id]);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setOpenedIds((prev) => [...prev, id]);
        requestAnimationFrame(() => {
          const reveal = cardEl.querySelector('.gift-reveal-content');
          if (reveal) {
            gsap.fromTo(
              reveal,
              { scale: 0.88, opacity: 0, y: 14 },
              { scale: 1, opacity: 1, y: 0, duration: 0.55, ease: 'back.out(1.3)' }
            );
          }
        });
      },
    });

    const lid = cardEl.querySelector('.gift-box-lid');
    const box = cardEl.querySelector('.gift-box-visual');
    if (box && lid) {
      tl.to(box, { scale: 1.07, duration: 0.16, ease: 'power1.out' })
        .to(lid, { y: -26, rotation: -12, opacity: 0, duration: 0.35, ease: 'power2.in' })
        .to(box, { scale: 0.9, opacity: 0, duration: 0.22 }, '-=0.12');
    } else {
      setOpenedIds((prev) => [...prev, id]);
    }
  };

  const openAddModal = () => {
    setEditingId('NEW');
    setDraft({ ...EMPTY_GIFT });
  };

  const openEditModal = (id) => {
    const raw = rawState.gifts.find((g) => g.id === id);
    if (!raw) return;
    setEditingId(id);
    setDraft({ ...raw });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft || !draft.title.trim()) return;
    const cleaned = {
      ...draft,
      id: editingId === 'NEW' ? `gift-${Date.now()}` : draft.id,
      title: draft.title.trim(),
      ribbonLabel: draft.ribbonLabel.trim() || 'Tap to Unwrap',
      revealTitle: draft.revealTitle.trim() || draft.title.trim(),
      message: draft.message.trim(),
      voucherCode: draft.voucherCode.trim() || 'LOVE-KEEPSAKE',
      colorTheme: draft.colorTheme || 'burgundy',
    };
    updateArchive((prev) => ({
      ...prev,
      gifts:
        editingId === 'NEW'
          ? [...prev.gifts, cleaned]
          : prev.gifts.map((g) => (g.id === editingId ? cleaned : g)),
    }));
    setDraft(null);
    setEditingId(null);
  };

  const handleQuickPhotoSwap = (id, token) => {
    updateArchive((prev) => ({
      ...prev,
      gifts: prev.gifts.map((g) => (g.id === id ? { ...g, photo: token } : g)),
    }));
  };

  const handleDelete = (id) => {
    setOpenedIds((prev) => prev.filter((item) => item !== id));
    setDraft(null);
    setEditingId(null);
    updateArchive((prev) => ({
      ...prev,
      gifts: prev.gifts.filter((g) => g.id !== id),
    }));
  };

  return (
    <PageTransition>
      <div ref={scopeRef} className="gifts-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <Gift size={15} /> Little Surprises
          </span>
          <h1 className="romantic-title">Surprise Gifts</h1>
          <p className="page-subtitle">
            Each ribbon-wrapped keepsake hides a special message, photograph, and personal voucher. Tap any gift box to unwrap it.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        {openedIds.length > 0 && (
          <div className="gifts-reset-bar">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setOpenedIds([]);
                setPreviewGiftId(null);
              }}
            >
              <RotateCcw size={15} /> Re-wrap All Gifts
            </button>
          </div>
        )}

        <section className="gifts-grid">
          {gifts.map((gift) => {
            const isOpened = openedIds.includes(gift.id);
            return (
              <article
                key={gift.id}
                className={`velvet-card velvet-card-gold gift-slot gift-theme-${gift.colorTheme} ${
                  isOpened ? 'is-opened' : ''
                }`}
              >
                <button
                  type="button"
                  className="card-corner-icon-btn gift-corner-edit"
                  onClick={() => openEditModal(gift.id)}
                  title="Edit surprise gift"
                  aria-label="Edit surprise gift"
                >
                  <Pencil size={13} />
                </button>

                {!isOpened ? (
                  <button
                    type="button"
                    className="gift-unopened-btn"
                    onClick={(e) => handleOpenGift(gift.id, e.currentTarget.closest('.gift-slot'))}
                  >
                    <div className="gift-box-visual" aria-hidden="true">
                      <div className="gift-box-lid">
                        <span className="gift-bow-left" />
                        <span className="gift-bow-right" />
                        <span className="gift-ribbon-top" />
                      </div>
                      <div className="gift-box-base">
                        <span className="gift-ribbon-vert" />
                        <span className="gift-ribbon-horiz" />
                        <Sparkles size={22} className="gift-sparkle-icon" />
                      </div>
                    </div>

                    <h2 className="font-display gift-box-title">{gift.title}</h2>
                    <span className="btn-romantic gift-open-pill">{gift.ribbonLabel}</span>
                  </button>
                ) : (
                  <div className="gift-reveal-content">
                    <ClickablePhoto
                      className="gift-reveal-photo"
                      src={gift.photo}
                      alt={gift.revealTitle}
                      onPreview={() => setPreviewGiftId(gift.id)}
                      onPhotoSelectToken={(token) => handleQuickPhotoSwap(gift.id, token)}
                      plusTitle="Choose gift reveal photo from gallery"
                    />
                    <span className="gift-voucher-badge">
                      <Heart size={13} fill="currentColor" /> {gift.voucherCode}
                    </span>
                    <h2 className="font-hand gift-reveal-title">{gift.revealTitle}</h2>
                    <p className="gift-reveal-message">{gift.message}</p>
                  </div>
                )}
              </article>
            );
          })}

          <button
            type="button"
            className="velvet-card gift-slot gift-add-slot"
            onClick={openAddModal}
          >
            <span className="gift-add-plus">
              <Plus size={26} strokeWidth={2.2} />
            </span>
            <h2 className="font-display gift-box-title">Wrap New Gift</h2>
            <span className="gift-add-hint">Add a surprise photo & voucher</span>
          </button>
        </section>

        <PhotoModal
          item={activePhotoItem}
          onClose={() => setPreviewGiftId(null)}
          onPrev={() => {
            if (!openedGifts.length) return;
            const prevIdx =
              previewIdx <= 0 ? openedGifts.length - 1 : previewIdx - 1;
            setPreviewGiftId(openedGifts[prevIdx].id);
          }}
          onNext={() => {
            if (!openedGifts.length) return;
            const nextIdx =
              previewIdx >= openedGifts.length - 1 ? 0 : previewIdx + 1;
            setPreviewGiftId(openedGifts[nextIdx].id);
          }}
          hasNavigation={openedGifts.length > 1}
          onPhotoSelectToken={
            activeGift
              ? (token) => handleQuickPhotoSwap(activeGift.id, token)
              : undefined
          }
          onEditDetails={
            activeGift
              ? () => {
                  const id = activeGift.id;
                  setPreviewGiftId(null);
                  openEditModal(id);
                }
              : undefined
          }
        />

        {draft && (
          <EditorModal
            title={editingId === 'NEW' ? 'Add Surprise Gift' : 'Edit Surprise Gift'}
            onClose={() => {
              setDraft(null);
              setEditingId(null);
            }}
          >
            <form className="editor-form" onSubmit={handleSave}>
              <ImageUploadField
                label="Gift Reveal Photo"
                previewSrc={resolveMedia(draft.photo, ARTWORK.moonlitHero)}
                onSelectToken={(token) => setDraft((p) => ({ ...p, photo: token }))}
              />

              <label className="editor-field">
                <span>Box Front Title</span>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Midnight Coffee Date"
                  required
                />
              </label>

              <label className="editor-field">
                <span>Inside Surprise Heading</span>
                <input
                  type="text"
                  value={draft.revealTitle}
                  onChange={(e) => setDraft((p) => ({ ...p, revealTitle: e.target.value }))}
                  placeholder="My Treat Whenever You Smile"
                />
              </label>

              <label className="editor-field">
                <span>Voucher Code / Badge</span>
                <input
                  type="text"
                  value={draft.voucherCode}
                  onChange={(e) => setDraft((p) => ({ ...p, voucherCode: e.target.value }))}
                  placeholder="COZY-NIGHT-FOREVER"
                />
              </label>

              <label className="editor-field">
                <span>Surprise Message</span>
                <textarea
                  rows={3}
                  value={draft.message}
                  onChange={(e) => setDraft((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Write what happens when your partner redeems this gift..."
                />
              </label>

              <label className="editor-field">
                <span>Box Color Ribbon Style</span>
                <select
                  className="gift-theme-select"
                  value={draft.colorTheme}
                  onChange={(e) => setDraft((p) => ({ ...p, colorTheme: e.target.value }))}
                >
                  <option value="burgundy">Velvet Burgundy</option>
                  <option value="rose">Blush Rose</option>
                  <option value="gold">Antique Gold</option>
                  <option value="twilight">Twilight Velvet</option>
                </select>
              </label>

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
                    Save Gift Box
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
