import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ARTWORK } from '../assets/artwork';
import { ARCHIVE_CONFIG } from '../data/archiveConfig';
import { LOVE_QUIZ_QUESTIONS, SURPRISE_GIFTS } from '../data/giftsAndQuizData';
import { OPEN_WHEN_LETTERS, SECRET_MESSAGES } from '../data/lettersData';
import { PLAYLIST_TRACKS } from '../data/musicData';
import {
  FAVORITE_MEMORIES,
  MEMORY_CATEGORIES,
  SCRAPBOOK_POLAROIDS,
} from '../data/scrapbookData';
import { TIMELINE_MILESTONES } from '../data/timelineData';
import {
  base64ToBlob,
  blobToBase64,
  clearArchiveDb,
  compressImageToBlob,
  loadAllMediaBlobs,
  loadArchiveState,
  saveArchiveState,
  saveMediaBlob,
} from '../utils/archiveDb';

const MEDIA_PREFIX = 'idb://';

const DEFAULT_CHAPTER_COVERS = {
  '/story': ARTWORK.lanternWalk,
  '/scrapbook': ARTWORK.heartHands,
  '/letters': ARTWORK.cafeRain,
  '/secret': ARTWORK.starryBalcony,
  '/music': ARTWORK.albumMidnight,
  '/countdown': ARTWORK.goldenEmbrace,
  '/memories': ARTWORK.roseGarden,
  '/gifts': ARTWORK.albumVelvet,
  '/quiz': ARTWORK.moonlitHero,
};

function buildDefaultState() {
  return {
    config: {
      siteTitle: ARCHIVE_CONFIG.siteTitle,
      tagline: ARCHIVE_CONFIG.tagline,
      heroQuote: ARCHIVE_CONFIG.heroQuote,
      recipientName: ARCHIVE_CONFIG.recipientName,
      senderName: ARCHIVE_CONFIG.senderName,
      relationshipStartDate: ARCHIVE_CONFIG.relationshipStartDate,
      nextAnniversaryDate: ARCHIVE_CONFIG.nextAnniversaryDate,
      anniversaryLabel: 'Our Anniversary',
      anniversaryAutoRepeat: true,
      anniversaryPhoto: '',
      secretPasscode: ARCHIVE_CONFIG.secretPasscode,
      secretPasscodeHint: 'Try our special word: FOREVER',
      scrapbookNoteHeadline: 'You make my life brighter ♥',
      scrapbookNoteBody:
        'Every photograph clipped here holds a piece of our story—tap any frame to relive the moment or add your own pictures anytime.',
      customHeroImage: '',
    },
    chapterCovers: { ...DEFAULT_CHAPTER_COVERS },
    timeline: TIMELINE_MILESTONES.map((item) => ({ ...item })),
    polaroids: SCRAPBOOK_POLAROIDS.map((item) => ({ ...item })),
    memories: FAVORITE_MEMORIES.map((item) => ({ ...item })),
    memoryCategories: [...MEMORY_CATEGORIES],
    letters: OPEN_WHEN_LETTERS.map((item) => ({
      ...item,
      photo: item.photo || '',
    })),
    secrets: SECRET_MESSAGES.map((item) => ({
      ...item,
      photo: item.photo || '',
    })),
    tracks: PLAYLIST_TRACKS.map((item) => ({ ...item })),
    gifts: SURPRISE_GIFTS.map((item) => ({ ...item })),
    quiz: LOVE_QUIZ_QUESTIONS.map((item) => ({
      ...item,
      options: [...item.options],
      photo: item.photo || '',
    })),
  };
}

const ArchiveContext = createContext(null);

export function ArchiveProvider({ children }) {
  const [state, setState] = useState(buildDefaultState);
  const [mediaUrls, setMediaUrls] = useState({});
  const [ready, setReady] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const mediaUrlsRef = useRef({});

  // Hydrate persisted state and media blobs from IndexedDB on mount
  useEffect(() => {
    let active = true;

    async function hydrate() {
      const [savedState, blobs] = await Promise.all([
        loadArchiveState(),
        loadAllMediaBlobs(),
      ]);

      if (!active) return;

      const nextUrls = {};
      Object.entries(blobs).forEach(([id, blob]) => {
        if (blob instanceof Blob) {
          nextUrls[`${MEDIA_PREFIX}${id}`] = URL.createObjectURL(blob);
        }
      });
      mediaUrlsRef.current = nextUrls;
      setMediaUrls(nextUrls);

      if (savedState && typeof savedState === 'object') {
        const defaults = buildDefaultState();
        setState({
          ...defaults,
          ...savedState,
          config: { ...defaults.config, ...(savedState.config || {}) },
          chapterCovers: {
            ...defaults.chapterCovers,
            ...(savedState.chapterCovers || {}),
          },
        });
      }

      setReady(true);
    }

    hydrate();

    return () => {
      active = false;
      Object.values(mediaUrlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Resolve any `idb://<id>` reference to a playable/displayable object URL
  const resolveMedia = useCallback(
    (value, fallback = '') => {
      if (!value) return fallback;
      if (typeof value === 'string' && value.startsWith(MEDIA_PREFIX)) {
        return mediaUrls[value] || fallback;
      }
      return value;
    },
    [mediaUrls]
  );

  // Persist updates atomically
  const updateArchive = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      saveArchiveState(next).catch(() => {});
      return next;
    });
  }, []);

  // Upload an image or audio file into IndexedDB and return its `idb://<id>` token
  const storeMediaFile = useCallback(async (file, kind = 'image') => {
    if (!file) return null;
    const processed =
      kind === 'image' ? await compressImageToBlob(file) : file;
    const id = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await saveMediaBlob(id, processed);
    const token = `${MEDIA_PREFIX}${id}`;
    const objectUrl = URL.createObjectURL(processed);

    setMediaUrls((prev) => {
      const next = { ...prev, [token]: objectUrl };
      mediaUrlsRef.current = next;
      return next;
    });

    return token;
  }, []);

  // Export entire customized archive (JSON + base64 uploaded blobs) for partner sharing
  const exportArchivePackage = useCallback(async () => {
    const blobs = await loadAllMediaBlobs();
    const encodedMedia = {};
    for (const [id, blob] of Object.entries(blobs)) {
      if (blob instanceof Blob) {
        encodedMedia[id] = await blobToBase64(blob);
      }
    }
    return JSON.stringify(
      {
        format: 'our-archive-package-v1',
        exportedAt: new Date().toISOString(),
        state,
        media: encodedMedia,
      },
      null,
      2
    );
  }, [state]);

  // Import an exported `.ourarchive.json` keepsake package
  const importArchivePackage = useCallback(async (jsonText) => {
    const parsed = JSON.parse(jsonText);
    if (!parsed || parsed.format !== 'our-archive-package-v1' || !parsed.state) {
      throw new Error('This file is not a valid Our Archive keepsake package.');
    }

    await clearArchiveDb();
    Object.values(mediaUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));

    const nextUrls = {};
    if (parsed.media && typeof parsed.media === 'object') {
      for (const [id, dataUrl] of Object.entries(parsed.media)) {
        if (typeof dataUrl === 'string') {
          const blob = await base64ToBlob(dataUrl);
          await saveMediaBlob(id, blob);
          nextUrls[`${MEDIA_PREFIX}${id}`] = URL.createObjectURL(blob);
        }
      }
    }

    mediaUrlsRef.current = nextUrls;
    setMediaUrls(nextUrls);

    const defaults = buildDefaultState();
    const merged = {
      ...defaults,
      ...parsed.state,
      config: { ...defaults.config, ...(parsed.state.config || {}) },
      chapterCovers: {
        ...defaults.chapterCovers,
        ...(parsed.state.chapterCovers || {}),
      },
    };
    await saveArchiveState(merged);
    setState(merged);
  }, []);

  const resetArchiveToDefaults = useCallback(async () => {
    await clearArchiveDb();
    Object.values(mediaUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    mediaUrlsRef.current = {};
    setMediaUrls({});
    localStorage.removeItem('love_archive_start_date');
    localStorage.removeItem('love_archive_target_date');
    setState(buildDefaultState());
  }, []);

  // Resolved views of media-containing collections
  const resolved = useMemo(() => {
    return {
      config: {
        ...state.config,
        heroImage: resolveMedia(state.config.customHeroImage, ARCHIVE_CONFIG.heroImage),
        anniversaryPhotoResolved: resolveMedia(state.config.anniversaryPhoto, ''),
      },
      chapterCovers: Object.fromEntries(
        Object.entries(state.chapterCovers).map(([route, src]) => [
          route,
          resolveMedia(src, DEFAULT_CHAPTER_COVERS[route] || ARTWORK.moonlitHero),
        ])
      ),
      timeline: state.timeline.map((m) => ({
        ...m,
        photo: resolveMedia(m.photo, ARTWORK.cafeRain),
      })),
      polaroids: state.polaroids.map((p) => ({
        ...p,
        src: resolveMedia(p.src, ARTWORK.lanternWalk),
      })),
      memories: state.memories.map((m) => ({
        ...m,
        src: resolveMedia(m.src, ARTWORK.roseGarden),
      })),
      letters: state.letters.map((l) => ({
        ...l,
        photo: resolveMedia(l.photo, ''),
      })),
      secrets: state.secrets.map((s) => ({
        ...s,
        photo: resolveMedia(s.photo, ''),
      })),
      tracks: state.tracks.map((t) => ({
        ...t,
        cover: resolveMedia(t.cover, ARTWORK.albumMidnight),
        audioUrl: resolveMedia(t.audioUrl, null),
      })),
      gifts: state.gifts.map((g) => ({
        ...g,
        photo: resolveMedia(g.photo, ARTWORK.roseGarden),
      })),
      quiz: state.quiz.map((q) => ({
        ...q,
        photo: resolveMedia(q.photo, ''),
      })),
    };
  }, [resolveMedia, state]);

  const value = useMemo(
    () => ({
      ready,
      rawState: state,
      archive: resolved,
      editMode,
      setEditMode,
      updateArchive,
      storeMediaFile,
      resolveMedia,
      exportArchivePackage,
      importArchivePackage,
      resetArchiveToDefaults,
    }),
    [
      ready,
      state,
      resolved,
      editMode,
      updateArchive,
      storeMediaFile,
      resolveMedia,
      exportArchivePackage,
      importArchivePackage,
      resetArchiveToDefaults,
    ]
  );

  return (
    <ArchiveContext.Provider value={value}>{children}</ArchiveContext.Provider>
  );
}

export function useArchive() {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error('useArchive must be used inside ArchiveProvider');
  }
  return ctx;
}
