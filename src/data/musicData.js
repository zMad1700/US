import { ARTWORK } from '../assets/artwork';

/**
 * Playlist Configuration
 *
 * By default, each track plays a gentle built-in Web Audio romantic ambient melody
 * (music-box / warm Rhodes pad chords) so the player works immediately with zero
 * copyrighted assets.
 *
 * To use your own local audio files:
 * 1. Place your .mp3 / .wav files inside `public/audio/` (e.g. `public/audio/our-song.mp3`)
 * 2. Set `audioUrl: '/audio/our-song.mp3'` on any track below.
 */
export const PLAYLIST_TRACKS = [
  {
    id: 'track-1',
    title: 'Parang Panaginip (Track 01)',
    artist: 'Our Special Song',
    durationLabel: '5:13',
    durationSec: 313,
    cover: ARTWORK.albumMidnight,
    audioUrl: '/audio/track-1.mp3',
    synthPreset: {
      tempoMs: 650,
      chords: [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0],  // G6
      ],
      melody: [523.25, 659.25, 587.33, 493.88, 440.0, 523.25, 392.0, 440.0],
    },
    dedication: 'Our first real song in Our Archive ♥',
  },
  {
    id: 'track-2',
    title: 'Sa Gitna ng Ulan (Track 02)',
    artist: 'Our Special Song',
    durationLabel: '3:50',
    durationSec: 230,
    cover: ARTWORK.albumVelvet,
    audioUrl: '/audio/track-2.mp3',
    synthPreset: {
      tempoMs: 720,
      chords: [
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [196.0, 246.94, 293.66, 349.23], // G7
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 440.0],  // Am
      ],
      melody: [587.33, 523.25, 493.88, 440.0, 392.0, 440.0, 523.25, 493.88],
    },
    dedication: 'Dancing in the rain together ♥',
  },
  {
    id: 'track-3',
    title: 'Aking Sinta (Track 03)',
    artist: 'Our Special Song',
    durationLabel: '4:04',
    durationSec: 244,
    cover: ARTWORK.cafeRain,
    audioUrl: '/audio/track-3.mp3',
    synthPreset: {
      tempoMs: 600,
      chords: [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [146.83, 174.61, 220.0, 261.63], // Dm7
        [130.81, 164.81, 196.0, 246.94], // Cmaj7
      ],
      melody: [440.0, 392.0, 349.23, 329.63, 293.66, 329.63, 392.0, 523.25],
    },
    dedication: 'For slow mornings and holding on forever ♥',
  },
  {
    id: 'track-4',
    title: 'Di Tulad ng Ulap (Track 04)',
    artist: 'Our Special Song',
    durationLabel: '3:20',
    durationSec: 200,
    cover: ARTWORK.lanternWalk,
    audioUrl: '/audio/track-4.mp3',
    synthPreset: {
      tempoMs: 680,
      chords: [
        [246.94, 293.66, 369.99, 440.0], // Bm7
        [196.0, 246.94, 293.66, 369.99], // Gmaj7
        [293.66, 369.99, 440.0, 554.37], // Dmaj7
        [220.0, 277.18, 329.63, 415.30], // Amaj7
      ],
      melody: [587.33, 659.25, 739.99, 659.25, 587.33, 493.88, 440.0, 554.37],
    },
    dedication: 'Unwavering love in every season ♥',
  },
];
