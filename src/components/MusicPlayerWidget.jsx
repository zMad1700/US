import React, { useState } from 'react';
import {
  Check,
  Disc3,
  Heart,
  Pause,
  Pencil,
  Play,
  Plus,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ARTWORK } from '../assets/artwork';
import { useArchive } from '../context/ArchiveContext';
import {
  AudioUploadField,
  ClickablePhoto,
  EditorModal,
  ImageUploadField,
} from './ArchiveEditorUI';
import PhotoModal from './PhotoModal';
import './MusicPlayerWidget.css';

function formatTime(secs) {
  const safe = Math.max(0, Math.floor(secs || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function MusicPlayerWidget({ tracks, audioState }) {
  const { rawState, updateArchive, resolveMedia } = useArchive();
  const [editingTracks, setEditingTracks] = useState(false);
  const [modalDraft, setModalDraft] = useState(null);
  const [previewTrackIdx, setPreviewTrackIdx] = useState(null);

  const {
    currentTrack,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    repeatOne,
    shuffle,
    setVolume,
    setRepeatOne,
    setShuffle,
    togglePlay,
    handleNext,
    handlePrev,
    selectTrack,
    seekTo,
  } = audioState;

  if (!currentTrack) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const openAddTrack = () => {
    setModalDraft({
      isNew: true,
      id: `track-${Date.now()}`,
      title: '',
      artist: 'Our Special Song',
      durationLabel: '3:00',
      durationSec: 180,
      cover: ARTWORK.albumMidnight,
      audioUrl: null,
      dedication: 'Added to Our Love Playlist ♥',
      synthPreset: rawState.tracks[0]?.synthPreset,
    });
  };

  const openEditTrack = (rawTrack) => {
    setModalDraft({
      isNew: false,
      ...rawTrack,
    });
  };

  const handleSaveTrack = (e) => {
    e.preventDefault();
    if (!modalDraft) return;
    const cleanTrack = {
      id: modalDraft.id,
      title: modalDraft.title.trim() || 'Untitled Keepsake Song',
      artist: modalDraft.artist.trim() || 'Our Playlist',
      durationLabel: modalDraft.durationLabel || '3:00',
      durationSec: modalDraft.durationSec || 180,
      cover: modalDraft.cover || ARTWORK.albumMidnight,
      audioUrl: modalDraft.audioUrl || null,
      dedication: modalDraft.dedication.trim() || 'Forever our song ♥',
      synthPreset: modalDraft.synthPreset || rawState.tracks[0]?.synthPreset,
    };

    updateArchive((prev) => {
      if (modalDraft.isNew) {
        return { ...prev, tracks: [...prev.tracks, cleanTrack] };
      }
      return {
        ...prev,
        tracks: prev.tracks.map((t) => (t.id === cleanTrack.id ? cleanTrack : t)),
      };
    });
    setModalDraft(null);
  };

  const handleDeleteTrack = (id) => {
    if (rawState.tracks.length <= 1) return;
    updateArchive((prev) => ({
      ...prev,
      tracks: prev.tracks.filter((t) => t.id !== id),
    }));
  };

  const handleQuickCoverSwap = (trackId, token) => {
    updateArchive((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => (t.id === trackId ? { ...t, cover: token } : t)),
    }));
  };

  return (
    <div className="music-studio-grid">
      {/* Main Vinyl & Controls Card */}
      <div className="velvet-card velvet-card-gold music-main-card">
        <div className="music-vinyl-stage">
          <div className={`vinyl-disc ${isPlaying ? 'is-spinning' : ''}`} aria-hidden="true">
            <div className="vinyl-grooves" />
            <div className="vinyl-center-label">
              <Heart size={18} fill="currentColor" />
            </div>
          </div>

          <ClickablePhoto
            className="album-cover-frame"
            src={currentTrack.cover}
            alt={currentTrack.title}
            onPreview={() => setPreviewTrackIdx(currentIndex)}
            onPhotoSelectToken={(token) => handleQuickCoverSwap(currentTrack.id, token)}
            plusCorner="top-right"
            plusTitle="Choose album cover from gallery"
            allowVideo={false}
          >
            {isPlaying && (
              <div className="eq-bars" aria-hidden="true">
                <span /><span /><span /><span />
              </div>
            )}
          </ClickablePhoto>
        </div>

        <div className="music-info-block">
          <span className="eyebrow-label">
            <Disc3 size={14} /> Now Playing
          </span>
          <h2 className="font-display music-track-title">{currentTrack.title}</h2>
          <p className="music-track-artist">{currentTrack.artist}</p>
          <p className="font-hand music-track-dedication">{currentTrack.dedication}</p>

          {/* Progress Scrubber */}
          <div className="music-progress-wrap">
            <span className="music-time">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration}
              step={0.5}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="music-range"
              style={{ '--range-pct': `${progressPct}%` }}
              aria-label="Song progress"
            />
            <span className="music-time">{formatTime(duration)}</span>
          </div>

          {/* Playback & Volume Controls */}
          <div className="music-controls-row">
            <div className="music-transport">
              <button
                type="button"
                className={`music-icon-btn music-icon-btn--sm ${shuffle ? 'is-toggled' : ''}`}
                onClick={() => setShuffle((prev) => !prev)}
                aria-label="Toggle shuffle"
                title="Shuffle"
              >
                <Shuffle size={16} />
              </button>

              <button
                type="button"
                className="music-icon-btn"
                onClick={handlePrev}
                aria-label="Previous track"
              >
                <SkipBack size={20} />
              </button>

              <button
                type="button"
                className="music-play-btn"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
              >
                {isPlaying ? <Pause size={24} /> : <Play size={24} fill="currentColor" />}
              </button>

              <button
                type="button"
                className="music-icon-btn"
                onClick={handleNext}
                aria-label="Next track"
              >
                <SkipForward size={20} />
              </button>

              <button
                type="button"
                className={`music-icon-btn music-icon-btn--sm ${repeatOne ? 'is-toggled' : ''}`}
                onClick={() => setRepeatOne((prev) => !prev)}
                aria-label="Repeat current track"
                title="Repeat one song"
              >
                <Repeat1 size={16} />
              </button>
            </div>

            <div className="music-volume-wrap">
              <button
                type="button"
                className="music-mute-btn"
                onClick={() => setVolume(volume > 0 ? 0 : 0.65)}
                aria-label={volume === 0 ? 'Unmute' : 'Mute'}
              >
                {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="music-range music-volume-slider"
                style={{ '--range-pct': `${volume * 100}%` }}
                aria-label="Volume"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Playlist Sidebar Card */}
      <div className="velvet-card music-playlist-card">
        <div className="playlist-header">
          <div>
            <h3 className="font-display">Our Love Playlist</h3>
            <span className="playlist-count">{tracks.length} Keepsakes</span>
          </div>

          <div className="playlist-header-actions">
            <button
              type="button"
              className="item-mini-btn"
              onClick={() => setEditingTracks((prev) => !prev)}
              title="Edit playlist tracks"
            >
              {editingTracks ? <Check size={13} /> : <Pencil size={13} />}
              {editingTracks ? 'Done' : 'Edit'}
            </button>
            <button
              type="button"
              className="item-mini-btn"
              onClick={openAddTrack}
              title="Add MP3 song and cover photo"
            >
              <Plus size={13} /> Add Song
            </button>
          </div>
        </div>

        <ul className="playlist-list">
          {tracks.map((track, idx) => {
            const active = idx === currentIndex;
            const rawTrack = rawState.tracks[idx];
            return (
              <li key={track.id} className="playlist-item-wrap">
                <button
                  type="button"
                  className={`playlist-row ${active ? 'is-active' : ''}`}
                  onClick={() => selectTrack(idx)}
                >
                  <img src={track.cover} alt="" className="playlist-thumb" />
                  <div className="playlist-meta">
                    <span className="playlist-name">{track.title}</span>
                    <span className="playlist-artist">{track.artist}</span>
                  </div>
                  <span className="playlist-duration">
                    {active && isPlaying
                      ? formatTime(duration)
                      : track.durationLabel}
                  </span>
                </button>

                {editingTracks && rawTrack && (
                  <div className="playlist-edit-row">
                    <button
                      type="button"
                      className="item-mini-btn"
                      onClick={() => openEditTrack(rawTrack)}
                    >
                      <Pencil size={12} /> Edit / Photo / MP3
                    </button>
                    {tracks.length > 1 && (
                      <button
                        type="button"
                        className="item-mini-btn item-mini-btn--danger"
                        onClick={() => handleDeleteTrack(rawTrack.id)}
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <PhotoModal
        allowVideo={false}
        item={
          previewTrackIdx !== null && tracks[previewTrackIdx]
            ? {
                src: tracks[previewTrackIdx].cover,
                category: tracks[previewTrackIdx].artist,
                date: tracks[previewTrackIdx].durationLabel,
                title: tracks[previewTrackIdx].title,
                description: tracks[previewTrackIdx].dedication,
              }
            : null
        }
        onClose={() => setPreviewTrackIdx(null)}
        onPrev={() =>
          setPreviewTrackIdx((prev) =>
            prev <= 0 ? tracks.length - 1 : prev - 1
          )
        }
        onNext={() =>
          setPreviewTrackIdx((prev) =>
            prev >= tracks.length - 1 ? 0 : prev + 1
          )
        }
        hasNavigation={tracks.length > 1}
        onPhotoSelectToken={
          previewTrackIdx !== null && tracks[previewTrackIdx]
            ? (token) => handleQuickCoverSwap(tracks[previewTrackIdx].id, token)
            : undefined
        }
        onEditDetails={
          previewTrackIdx !== null && rawState.tracks[previewTrackIdx]
            ? () => {
                const rawTarget = rawState.tracks[previewTrackIdx];
                setPreviewTrackIdx(null);
                openEditTrack(rawTarget);
              }
            : undefined
        }
      />

      {modalDraft && (
        <EditorModal
          title={modalDraft.isNew ? 'Add Song to Playlist' : 'Edit Song & Album Cover'}
          onClose={() => setModalDraft(null)}
        >
          <form onSubmit={handleSaveTrack} className="editor-form">
            <AudioUploadField
              hasAudio={Boolean(modalDraft.audioUrl)}
              onUploaded={({ audioUrl, durationSec, durationLabel, suggestedTitle }) =>
                setModalDraft((prev) => ({
                  ...prev,
                  audioUrl,
                  durationSec,
                  durationLabel,
                  title: prev.title || suggestedTitle,
                }))
              }
            />

            <ImageUploadField
              label="Album Cover Picture"
              previewSrc={resolveMedia(modalDraft.cover, ARTWORK.albumMidnight)}
              onSelectToken={(token) => setModalDraft((prev) => ({ ...prev, cover: token }))}
              allowVideo={false}
            />

            <label className="editor-field">
              <span className="editor-field-label">Song Title</span>
              <input
                type="text"
                value={modalDraft.title}
                onChange={(e) => setModalDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Our Special Song"
                required
              />
            </label>

            <label className="editor-field">
              <span className="editor-field-label">Artist</span>
              <input
                type="text"
                value={modalDraft.artist}
                onChange={(e) => setModalDraft((prev) => ({ ...prev, artist: e.target.value }))}
                placeholder="Artist Name"
              />
            </label>

            <label className="editor-field">
              <span className="editor-field-label">Dedication Note</span>
              <input
                type="text"
                value={modalDraft.dedication}
                onChange={(e) => setModalDraft((prev) => ({ ...prev, dedication: e.target.value }))}
                placeholder="Why this song reminds me of us..."
              />
            </label>

            <div className="editor-actions">
              <button type="button" className="btn-ghost" onClick={() => setModalDraft(null)}>
                Cancel
              </button>
              <button type="submit" className="btn-romantic">
                Save Track
              </button>
            </div>
          </form>
        </EditorModal>
      )}
    </div>
  );
}
