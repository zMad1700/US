import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Pencil,
  Plus,
  RotateCcw,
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
import './LoveQuizPage.css';

const EMPTY_QUESTION = {
  question: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  feedbackRight: 'Spot on! You remember our story so warmly.',
  feedbackAlt: 'Cute guess—another memory worth reliving tonight!',
  photo: '',
};

export default function LoveQuizPage() {
  const { archive, rawState, updateArchive, resolveMedia } = useArchive();
  const questions = archive.quiz;

  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const cardRef = useRef(null);
  const feedbackRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const total = questions.length;
  const safeIndex = total > 0 ? Math.min(index, total - 1) : 0;
  const question = questions[safeIndex];

  const handleChoose = (optIdx) => {
    if (selectedOption !== null || !question) return;
    setSelectedOption(optIdx);

    if (optIdx === question.correctIndex) {
      setScore((prev) => prev + 1);
    }

    if (!reducedMotion && feedbackRef.current) {
      requestAnimationFrame(() => {
        gsap.fromTo(
          feedbackRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }
        );
      });
    }
  };

  const handleNext = () => {
    setPreviewOpen(false);
    if (safeIndex + 1 >= total) {
      setFinished(true);
      return;
    }

    if (reducedMotion || !cardRef.current) {
      setIndex(safeIndex + 1);
      setSelectedOption(null);
      return;
    }

    gsap.to(cardRef.current, {
      opacity: 0,
      y: -12,
      duration: 0.22,
      onComplete: () => {
        setIndex(safeIndex + 1);
        setSelectedOption(null);
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out' }
        );
      },
    });
  };

  const handleRestart = () => {
    setPreviewOpen(false);
    setIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const getResultMessage = () => {
    if (total === 0) return '';
    if (score === total) {
      return '100% Heart-Synced! You know our story down to the fairy lights and midnight conversations.';
    }
    if (score >= Math.ceil(total * 0.6)) {
      return 'So wonderfully close! More than enough excuse for another cozy date night to make new memories.';
    }
    return 'Every answer is still a win because we get to keep writing Our Archive together!';
  };

  const openAddModal = () => {
    setEditingId('NEW');
    setDraft({ ...EMPTY_QUESTION, options: ['', '', '', ''] });
  };

  const openEditModal = (id) => {
    const raw = rawState.quiz.find((q) => q.id === id);
    if (!raw) return;
    const opts = [...(raw.options || [])];
    while (opts.length < 4) opts.push('');
    setEditingId(id);
    setDraft({
      question: raw.question || '',
      options: opts.slice(0, 4),
      correctIndex: raw.correctIndex ?? 0,
      feedbackRight: raw.feedbackRight || '',
      feedbackAlt: raw.feedbackAlt || '',
      photo: raw.photo || '',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft || !draft.question.trim()) return;
    const cleanedOptions = draft.options.map((o) => o.trim()).filter(Boolean);
    if (cleanedOptions.length < 2) return;
    const clampedCorrect = Math.min(Number(draft.correctIndex) || 0, cleanedOptions.length - 1);

    const cleaned = {
      id: editingId === 'NEW' ? `q-${Date.now()}` : editingId,
      question: draft.question.trim(),
      options: cleanedOptions,
      correctIndex: clampedCorrect,
      feedbackRight:
        draft.feedbackRight.trim() || 'Spot on! You remember our story so warmly.',
      feedbackAlt:
        draft.feedbackAlt.trim() || 'Cute guess—another reason to smile tonight!',
      photo: draft.photo || '',
    };

    updateArchive((prev) => ({
      ...prev,
      quiz:
        editingId === 'NEW'
          ? [...prev.quiz, cleaned]
          : prev.quiz.map((q) => (q.id === editingId ? cleaned : q)),
    }));
    if (editingId === 'NEW') {
      setFinished(false);
      setIndex(questions.length);
      setSelectedOption(null);
    }
    setDraft(null);
    setEditingId(null);
  };

  const handleQuickPhotoAttach = (id, token) => {
    updateArchive((prev) => ({
      ...prev,
      quiz: prev.quiz.map((q) => (q.id === id ? { ...q, photo: token } : q)),
    }));
  };

  const handleDelete = (id) => {
    setDraft(null);
    setEditingId(null);
    updateArchive((prev) => ({
      ...prev,
      quiz: prev.quiz.filter((q) => q.id !== id),
    }));
    setSelectedOption(null);
    setIndex((prev) => Math.max(0, prev - 1));
  };

  return (
    <PageTransition>
      <div className="quiz-page">
        <header className="page-header">
          <span className="eyebrow-label">
            <Sparkles size={15} /> Playful Keepsake
          </span>
          <h1 className="romantic-title">Love Quiz</h1>
          <p className="page-subtitle">
            How well do you know our little world? Answer each question for a sweet keepsake message at the end.
          </p>
          <div className="divider-ornament">
            <GlowingHeart size={22} />
          </div>
        </header>

        {total === 0 ? (
          <section className="velvet-card velvet-card-gold quiz-result-card">
            <p className="quiz-result-message">
              No quiz questions yet—tap below to craft your personalized couple quiz.
            </p>
            <button type="button" className="btn-romantic" onClick={openAddModal}>
              <Plus size={16} /> Add First Question
            </button>
          </section>
        ) : !finished ? (
          <section ref={cardRef} className="velvet-card velvet-card-gold quiz-card">
            <div className="quiz-top-meta">
              <span className="quiz-counter">
                Question {safeIndex + 1} of {total}
              </span>
              <div className="quiz-top-right-tools">
                <span className="quiz-score-pill">
                  <Heart size={13} fill="currentColor" /> Score: {score}
                </span>
                {question && (
                  <>
                    <PhotoGalleryPlusBadge
                      onTokenSelected={(token) => handleQuickPhotoAttach(question.id, token)}
                      title="Attach or change photo for this question"
                      className="quiz-inline-icon"
                    />
                    <button
                      type="button"
                      className="card-corner-icon-btn"
                      onClick={() => openEditModal(question.id)}
                      title="Edit this question"
                      aria-label="Edit this question"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="card-corner-icon-btn"
                      onClick={openAddModal}
                      title="Add new quiz question"
                      aria-label="Add new quiz question"
                    >
                      <Plus size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="quiz-progress-track" aria-hidden="true">
              <div
                className="quiz-progress-fill"
                style={{ width: `${((safeIndex + (selectedOption !== null ? 1 : 0)) / total) * 100}%` }}
              />
            </div>

            {question.photo && (
              <ClickablePhoto
                className="quiz-question-photo"
                src={question.photo}
                alt={question.question}
                onPreview={() => setPreviewOpen(true)}
                onPhotoSelectToken={(token) => handleQuickPhotoAttach(question.id, token)}
                plusTitle="Change question photo from gallery"
              />
            )}

            <h2 className="font-display quiz-question">{question.question}</h2>

            <div className="quiz-options">
              {question.options.map((opt, optIdx) => {
                const isSelected = selectedOption === optIdx;
                const isCorrect = optIdx === question.correctIndex;
                let stateClass = '';
                if (selectedOption !== null) {
                  if (isCorrect) stateClass = 'is-correct';
                  else if (isSelected) stateClass = 'is-alt';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={selectedOption !== null}
                    onClick={() => handleChoose(optIdx)}
                    className={`quiz-option-btn ${stateClass}`}
                  >
                    <span className="quiz-option-letter">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="quiz-option-text">{opt}</span>
                    {selectedOption !== null && isCorrect && (
                      <CheckCircle2 size={18} className="quiz-check" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div ref={feedbackRef} className="quiz-feedback-box">
                <p className="font-hand quiz-feedback-text">
                  {selectedOption === question.correctIndex
                    ? question.feedbackRight
                    : question.feedbackAlt}
                </p>
                <button type="button" className="btn-romantic" onClick={handleNext}>
                  {safeIndex + 1 >= total ? 'Reveal Final Result' : 'Next Question'}{' '}
                  <ArrowRight size={17} />
                </button>
              </div>
            )}
          </section>
        ) : (
          <section className="velvet-card velvet-card-gold quiz-result-card">
            <div className="quiz-result-heart" aria-hidden="true">
              <Heart size={38} fill="currentColor" />
            </div>
            <span className="eyebrow-label">Quiz Complete</span>
            <h2 className="font-script quiz-result-score">
              {score} / {total} Hearts
            </h2>
            <p className="quiz-result-message">{getResultMessage()}</p>
            <button type="button" className="btn-romantic" onClick={handleRestart}>
              <RotateCcw size={17} /> Play Quiz Again
            </button>
          </section>
        )}

        <PhotoModal
          item={
            previewOpen && question?.photo
              ? {
                  src: question.photo,
                  category: 'Love Quiz',
                  date: `Question ${safeIndex + 1} of ${total}`,
                  title: question.question,
                }
              : null
          }
          onClose={() => setPreviewOpen(false)}
          onPhotoSelectToken={
            question
              ? (token) => handleQuickPhotoAttach(question.id, token)
              : undefined
          }
          onEditDetails={
            question
              ? () => {
                  setPreviewOpen(false);
                  openEditModal(question.id);
                }
              : undefined
          }
        />

        {draft && (
          <EditorModal
            title={editingId === 'NEW' ? 'Add Love Quiz Question' : 'Edit Love Quiz Question'}
            onClose={() => {
              setDraft(null);
              setEditingId(null);
            }}
          >
            <form className="editor-form" onSubmit={handleSave}>
              <ImageUploadField
                label="Optional Memory Photo for This Question"
                previewSrc={draft.photo ? resolveMedia(draft.photo, '') : ''}
                onSelectToken={(token) => setDraft((p) => ({ ...p, photo: token }))}
                onClear={() => setDraft((p) => ({ ...p, photo: '' }))}
                allowRemove
              />

              <label className="editor-field">
                <span>Question</span>
                <input
                  type="text"
                  value={draft.question}
                  onChange={(e) => setDraft((p) => ({ ...p, question: e.target.value }))}
                  placeholder="Where did we share our first sunset?"
                  required
                />
              </label>

              {draft.options.map((optVal, i) => (
                <label key={i} className="editor-field">
                  <span>
                    Choice {String.fromCharCode(65 + i)}
                    {i < 2 ? ' (required)' : ' (optional)'}
                  </span>
                  <input
                    type="text"
                    value={optVal}
                    required={i < 2}
                    onChange={(e) =>
                      setDraft((p) => {
                        const next = [...p.options];
                        next[i] = e.target.value;
                        return { ...p, options: next };
                      })
                    }
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                  />
                </label>
              ))}

              <label className="editor-field">
                <span>Correct Choice</span>
                <select
                  className="quiz-correct-select"
                  value={draft.correctIndex}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, correctIndex: Number(e.target.value) }))
                  }
                >
                  {draft.options.map((optVal, i) =>
                    optVal.trim() || i < 2 ? (
                      <option key={i} value={i}>
                        Choice {String.fromCharCode(65 + i)} — {optVal || '(empty)'}
                      </option>
                    ) : null
                  )}
                </select>
              </label>

              <label className="editor-field">
                <span>Message When Correct</span>
                <input
                  type="text"
                  value={draft.feedbackRight}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, feedbackRight: e.target.value }))
                  }
                />
              </label>

              <label className="editor-field">
                <span>Sweet Message Otherwise</span>
                <input
                  type="text"
                  value={draft.feedbackAlt}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, feedbackAlt: e.target.value }))
                  }
                />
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
                    Save Question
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
