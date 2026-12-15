import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Hybrid audio player hook:
 * - Plays real audio files / IndexedDB blob URLs when `track.audioUrl` is provided.
 * - Falls back seamlessly to a built-in Web Audio romantic synth when `audioUrl` is null.
 * - Supports shuffle, repeat-one, seeking, volume, and live track-list updates.
 */
export function useRomanticAudio(tracks) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [realDuration, setRealDuration] = useState(null);
  const [volume, setVolume] = useState(0.65);
  const [repeatOne, setRepeatOne] = useState(false);
  const [shuffle, setShuffle] = useState(false);

  const audioRef = useRef(null);
  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const synthTimerRef = useRef(null);
  const progressTimerRef = useRef(null);
  const stepRef = useRef(0);

  const safeIndex = tracks.length > 0 ? Math.min(currentIndex, tracks.length - 1) : 0;
  const currentTrack = tracks[safeIndex] || tracks[0];
  const duration =
    currentTrack?.audioUrl && realDuration
      ? realDuration
      : currentTrack?.durationSec || 48;

  useEffect(() => {
    if (safeIndex !== currentIndex) {
      setCurrentIndex(safeIndex);
    }
  }, [currentIndex, safeIndex]);

  const stopSynth = useCallback(() => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  }, []);

  const stopProgressTimer = useCallback(() => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  }, []);

  const ensureAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
      masterGainRef.current = ctxRef.current.createGain();
      masterGainRef.current.gain.value = volume * 0.25;
      masterGainRef.current.connect(ctxRef.current.destination);
    }

    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }

    return ctxRef.current;
  }, [volume]);

  const playDreamyNote = useCallback((freq, durationSec, type = 'sine', gainPeak = 0.22) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(master);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }, []);

  const startSynthPlayback = useCallback(
    (track) => {
      stopSynth();
      const ctx = ensureAudioContext();
      if (!ctx || !track?.synthPreset) return;

      const { tempoMs, chords, melody } = track.synthPreset;

      const triggerBeat = () => {
        const s = stepRef.current;
        if (s % 4 === 0) {
          const chord = chords[Math.floor(s / 4) % chords.length];
          chord.forEach((freq) => playDreamyNote(freq * 0.5, (tempoMs * 3.8) / 1000, 'triangle', 0.14));
        }
        const melodyFreq = melody[s % melody.length];
        playDreamyNote(melodyFreq, (tempoMs * 1.4) / 1000, 'sine', 0.26);
        stepRef.current = s + 1;
      };

      triggerBeat();
      synthTimerRef.current = setInterval(triggerBeat, tempoMs);
    },
    [ensureAudioContext, playDreamyNote, stopSynth]
  );

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    if (masterGainRef.current && ctxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(volume * 0.25, ctxRef.current.currentTime, 0.05);
    }
  }, [volume]);

  const handleNext = useCallback(
    (fromAutoEnd = false) => {
      if (!tracks.length) return;
      stepRef.current = 0;
      setCurrentTime(0);

      if (fromAutoEnd && repeatOne) {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
        }
        return;
      }

      setRealDuration(null);
      if (shuffle && tracks.length > 1) {
        let nextIdx = safeIndex;
        while (nextIdx === safeIndex) {
          nextIdx = Math.floor(Math.random() * tracks.length);
        }
        setCurrentIndex(nextIdx);
        return;
      }
      setCurrentIndex((prev) => (prev + 1) % tracks.length);
    },
    [repeatOne, safeIndex, shuffle, tracks.length]
  );

  const handlePrev = useCallback(() => {
    if (!tracks.length) return;
    stepRef.current = 0;
    setCurrentTime(0);
    setRealDuration(null);
    setCurrentIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  }, [tracks.length]);

  useEffect(() => {
    stopSynth();
    stopProgressTimer();

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    if (!isPlaying || !currentTrack) return undefined;

    if (currentTrack.audioUrl) {
      const audio = new Audio(currentTrack.audioUrl);
      const resumeAt = currentTime;
      audio.volume = volume;
      audioRef.current = audio;

      const onMeta = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setRealDuration(audio.duration);
        }
        if (resumeAt > 0 && resumeAt < (audio.duration || Infinity)) {
          audio.currentTime = resumeAt;
        }
      };
      const onTime = () => setCurrentTime(audio.currentTime);
      const onEnd = () => handleNext(true);
      audio.addEventListener('loadedmetadata', onMeta);
      audio.addEventListener('timeupdate', onTime);
      audio.addEventListener('ended', onEnd);
      audio.play().catch(() => {
        setRealDuration(null);
        startSynthPlayback(currentTrack);
      });

      return () => {
        audio.removeEventListener('loadedmetadata', onMeta);
        audio.removeEventListener('timeupdate', onTime);
        audio.removeEventListener('ended', onEnd);
        audio.pause();
      };
    }

    setRealDuration(null);
    startSynthPlayback(currentTrack);
    progressTimerRef.current = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 0.25 >= duration) {
          handleNext(true);
          return 0;
        }
        return prev + 0.25;
      });
    }, 250);

    return () => {
      stopSynth();
      stopProgressTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, safeIndex, currentTrack?.audioUrl]);

  useEffect(() => {
    return () => {
      stopSynth();
      stopProgressTimer();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, [stopProgressTimer, stopSynth]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const selectTrack = useCallback((idx) => {
    stepRef.current = 0;
    setCurrentTime(0);
    setRealDuration(null);
    setCurrentIndex(idx);
    setIsPlaying(true);
  }, []);

  const seekTo = useCallback((seconds) => {
    setCurrentTime(seconds);
    if (audioRef.current) {
      audioRef.current.currentTime = seconds;
    }
  }, []);

  return {
    currentTrack,
    currentIndex: safeIndex,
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
    handleNext: () => handleNext(false),
    handlePrev,
    selectTrack,
    seekTo,
  };
}
