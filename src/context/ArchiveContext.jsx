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
  NIGHT_CONFIG,
  NIGHT_GIFTS,
  NIGHT_LETTERS,
  NIGHT_MEMORIES,
  NIGHT_MEMORY_CATEGORIES,
  NIGHT_PLAYLIST_TRACKS,
  NIGHT_POLAROIDS,
  NIGHT_QUIZ_QUESTIONS,
  NIGHT_SECRETS,
  NIGHT_TIMELINE_MILESTONES,
} from '../data/nightData';
import {
  FAVORITE_MEMORIES,
  MEMORY_CATEGORIES,
  SCRAPBOOK_POLAROIDS,
} from '../data/scrapbookData';
import { TIMELINE_MILESTONES } from '../data/timelineData';
import {
  THEME_STATE_KEYS,
  base64ToBlob,
  blobToBase64,
  clearArchiveDb,
  compressImageToBlob,
  loadAllMediaBlobs,
  loadArchiveState,
  saveArchiveState,
  saveMediaBlob,
  yieldToFrame,
} from '../utils/archiveDb';

const MEDIA_PREFIX = 'idb://';
const THEME_STORAGE_KEY = 'our_archive_theme_mode';
const MAX_VIDEO_BYTES = 120 * 1024 * 1024; // 120 MB safe mobile playback/storage ceiling

function inferBlobKind(id = '', blob = null) {
  const mime = blob?.type || '';
  if (mime.startsWith('video/') || id.startsWith('video-')) return 'video';
  if (mime.startsWith('audio/') || id.startsWith('audio-')) return 'audio';
  return 'image';
}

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

function buildDefaultState(mode = 'twilight') {
  if (mode === 'night') {
    return {
      _nightSchemaVersion: 2,
      config: {
        siteTitle: NIGHT_CONFIG.siteTitle,
        tagline: NIGHT_CONFIG.tagline,
        heroQuote: NIGHT_CONFIG.heroQuote,
        recipientName: NIGHT_CONFIG.recipientName,
        senderName: NIGHT_CONFIG.senderName,
        relationshipStartDate: NIGHT_CONFIG.relationshipStartDate,
        nextAnniversaryDate: NIGHT_CONFIG.nextAnniversaryDate,
        anniversaryLabel: NIGHT_CONFIG.anniversaryLabel,
        anniversaryAutoRepeat: true,
        anniversaryPhoto: '',
        secretPasscode: NIGHT_CONFIG.secretPasscode,
        secretPasscodeHint: NIGHT_CONFIG.secretPasscodeHint,
        scrapbookNoteHeadline: NIGHT_CONFIG.scrapbookNoteHeadline,
        scrapbookNoteBody: NIGHT_CONFIG.scrapbookNoteBody,
        customHeroImage: '',
      },
      chapterCovers: { ...DEFAULT_CHAPTER_COVERS },
      timeline: NIGHT_TIMELINE_MILESTONES.map((item) => ({ ...item })),
      polaroids: NIGHT_POLAROIDS.map((item) => ({ ...item })),
      memories: NIGHT_MEMORIES.map((item) => ({ ...item })),
      memoryCategories: [...NIGHT_MEMORY_CATEGORIES],
      letters: NIGHT_LETTERS.map((item) => ({
        ...item,
        photo: item.photo || '',
      })),
      secrets: NIGHT_SECRETS.map((item) => ({
        ...item,
        photo: item.photo || '',
      })),
      tracks: NIGHT_PLAYLIST_TRACKS.map((item) => ({ ...item })),
      gifts: NIGHT_GIFTS.map((item) => ({ ...item })),
      quiz: NIGHT_QUIZ_QUESTIONS.map((item) => ({
        ...item,
        options: [...item.options],
        photo: item.photo || '',
      })),
    };
  }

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

export function isSampleArtworkSrc(src) {
  return typeof src === 'string' && src.startsWith('data:image/svg+xml');
}

export function getRawAlbumItems(rawAlbum) {
  if (!rawAlbum) return [];
  if (Array.isArray(rawAlbum.items)) {
    return rawAlbum.items;
  }
  if (rawAlbum.src) {
    return [
      {
        id: `${rawAlbum.id}-item-0`,
        src: rawAlbum.src,
        caption: rawAlbum.caption || 'Memory',
        date: rawAlbum.date || '',
        note: rawAlbum.note || '',
        isSample: isSampleArtworkSrc(rawAlbum.src),
      },
    ];
  }
  return [];
}

export function appendTokensToAlbum(rawAlbum, tokens, options = {}) {
  const { makeFirstCover = false } = options;
  const cleanTokens = (Array.isArray(tokens) ? tokens : [tokens]).filter(Boolean);
  if (!cleanTokens.length || !rawAlbum) return rawAlbum;

  const existingRaw = getRawAlbumItems(rawAlbum);
  const nonSample = existingRaw.filter(
    (it) => it && !it.isSample && !isSampleArtworkSrc(it.src)
  );
  const stamp = Date.now();
  const added = cleanTokens.map((token, offset) => ({
    id: `${rawAlbum.id}-media-${stamp}-${offset}-${Math.random().toString(36).slice(2, 6)}`,
    src: token,
    caption: `${rawAlbum.caption || 'Moment'} #${nonSample.length + offset + 1}`,
    date: rawAlbum.date || '',
    note: '',
    isSample: false,
  }));

  const nextItems = [...nonSample, ...added];
  const hadRealCover = nonSample.length > 0 && rawAlbum.src && !isSampleArtworkSrc(rawAlbum.src);
  const chosenCoverItem = makeFirstCover
    ? added[0]
    : hadRealCover
      ? nonSample.find((it) => it.id === rawAlbum.coverItemId) ||
        nonSample.find((it) => it.src === rawAlbum.src) ||
        nextItems[0]
      : nextItems[0];

  return {
    ...rawAlbum,
    src: chosenCoverItem?.src || nextItems[0].src,
    coverItemId: chosenCoverItem?.id || nextItems[0].id,
    items: nextItems,
  };
}

function normalizeAlbumEntry(album, fallbackArt, resolveMedia) {
  const rawItems = Array.isArray(album.items)
    ? album.items
    : getRawAlbumItems({ ...album, src: album.src || fallbackArt });

  const resolvedItems = rawItems.map((it) => ({
    ...it,
    src: resolveMedia(it.src, fallbackArt),
    isSample: typeof it.isSample === 'boolean' ? it.isSample : isSampleArtworkSrc(it.src),
  }));

  const coverMatch =
    (album.coverItemId && resolvedItems.find((it) => it.id === album.coverItemId)) ||
    resolvedItems.find((it, idx) => rawItems[idx]?.src && rawItems[idx].src === album.src) ||
    resolvedItems[0];
  const coverSrc = coverMatch?.src || resolveMedia(album.src, fallbackArt);
  const realCount = resolvedItems.filter((it) => !it.isSample).length;

  return {
    ...album,
    src: coverSrc,
    coverItemId: coverMatch?.id || album.coverItemId || '',
    items: resolvedItems,
    realCount,
    isSampleAlbum: resolvedItems.length > 0 && realCount === 0,
  };
}

function appendMissingDefaults(existingList, defaultList) {
  if (!Array.isArray(existingList)) return defaultList;
  const seen = new Set(existingList.map((item) => item?.id).filter(Boolean));
  const missing = defaultList.filter((item) => item?.id && !seen.has(item.id));
  return missing.length ? [...existingList, ...missing] : existingList;
}

function mergeModeState(mode, savedState) {
  const defaults = buildDefaultState(mode);
  if (!savedState || typeof savedState !== 'object') {
    return mode === 'night' ? { ...defaults, _nightSchemaVersion: 2 } : defaults;
  }
  const savedConfig = savedState.config || {};
  const normalizedConfig = {
    ...defaults.config,
    ...savedConfig,
    // Upgrade legacy default title cleanly so Twilight & Midnight pair symmetrically
    ...(mode === 'twilight' && savedConfig.siteTitle === 'Our Archive'
      ? { siteTitle: defaults.config.siteTitle }
      : {}),
    ...(mode === 'twilight' && savedConfig.tagline === 'You. Me. Always.'
      ? { tagline: defaults.config.tagline }
      : {}),
  };

  let merged = {
    ...defaults,
    ...savedState,
    config: normalizedConfig,
    chapterCovers: {
      ...defaults.chapterCovers,
      ...(savedState.chapterCovers || {}),
    },
  };

  // One-time upgrade so any early 6-slot Night Archive gets all 12 Polaroids & matching counts
  if (mode === 'night' && (savedState._nightSchemaVersion || 1) < 2) {
    merged = {
      ...merged,
      _nightSchemaVersion: 2,
      timeline: appendMissingDefaults(merged.timeline, defaults.timeline),
      polaroids: appendMissingDefaults(merged.polaroids, defaults.polaroids),
      memories: appendMissingDefaults(merged.memories, defaults.memories),
      letters: appendMissingDefaults(merged.letters, defaults.letters),
      secrets: appendMissingDefaults(merged.secrets, defaults.secrets),
      gifts: appendMissingDefaults(merged.gifts, defaults.gifts),
      quiz: appendMissingDefaults(merged.quiz, defaults.quiz),
    };
  }

  return merged;
}

function readInitialThemeMode() {
  if (typeof window === 'undefined') return 'twilight';
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'night'
      ? 'night'
      : 'twilight';
  } catch {
    return 'twilight';
  }
}

const ArchiveContext = createContext(null);

export function ArchiveProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(readInitialThemeMode);
  const [states, setStates] = useState(() => ({
    twilight: buildDefaultState('twilight'),
    night: buildDefaultState('night'),
  }));
  const [mediaUrls, setMediaUrls] = useState({});
  const [mediaKinds, setMediaKinds] = useState({});
  const [mediaNotice, setMediaNotice] = useState('');
  const [ready, setReady] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [themeTransition, setThemeTransition] = useState(null);
  const mediaUrlsRef = useRef({});
  const mediaKindsRef = useRef({});
  const noticeTimerRef = useRef(null);
  const themeModeRef = useRef(themeMode);
  const transitionLockRef = useRef(false);

  const showMediaNotice = useCallback((msg) => {
    setMediaNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setMediaNotice(''), 4500);
  }, []);

  const state = states[themeMode] || states.twilight;

  // Apply data-theme attribute & browser theme-color cleanly
  useEffect(() => {
    themeModeRef.current = themeMode;
    if (typeof document !== 'undefined') {
      if (themeMode === 'night') {
        document.documentElement.setAttribute('data-theme', 'night');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute(
          'content',
          themeMode === 'night' ? '#02060e' : '#0c0722'
        );
      }
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore private-mode storage failures
    }
  }, [themeMode]);

  const setThemeMode = useCallback((nextMode) => {
    setThemeModeState((prev) => {
      const resolvedMode =
        typeof nextMode === 'function' ? nextMode(prev) : nextMode;
      return resolvedMode === 'night' ? 'night' : 'twilight';
    });
  }, []);

  const triggerThemeTransition = useCallback((nextMode, sourceEvent, onSwap) => {
    const targetMode = nextMode === 'night' ? 'night' : 'twilight';
    if (targetMode === themeModeRef.current || transitionLockRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setThemeModeState(targetMode);
      onSwap?.();
      return;
    }

    let x = typeof window !== 'undefined' ? window.innerWidth * 0.85 : 600;
    let y = 36;
    const rect = sourceEvent?.currentTarget?.getBoundingClientRect?.();
    if (rect) {
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    } else if (
      typeof sourceEvent?.clientX === 'number' &&
      typeof sourceEvent?.clientY === 'number' &&
      (sourceEvent.clientX > 0 || sourceEvent.clientY > 0)
    ) {
      x = sourceEvent.clientX;
      y = sourceEvent.clientY;
    }

    transitionLockRef.current = true;
    setThemeTransition({
      id: Date.now(),
      targetMode,
      x,
      y,
      onSwap,
    });
  }, []);

  const toggleThemeMode = useCallback(
    (sourceEvent, onSwap) => {
      const nextMode = themeModeRef.current === 'night' ? 'twilight' : 'night';
      triggerThemeTransition(nextMode, sourceEvent, onSwap);
    },
    [triggerThemeTransition]
  );

  const finishThemeTransition = useCallback(() => {
    transitionLockRef.current = false;
    setThemeTransition(null);
  }, []);

  // Hydrate both Twilight and Night archives + media blobs from IndexedDB on mount
  useEffect(() => {
    let active = true;

    async function hydrate() {
      const [savedTwilight, savedNight, blobs] = await Promise.all([
        loadArchiveState(THEME_STATE_KEYS.twilight),
        loadArchiveState(THEME_STATE_KEYS.night),
        loadAllMediaBlobs(),
      ]);

      if (!active) return;

      const nextUrls = {};
      const nextKinds = {};
      Object.entries(blobs).forEach(([id, blob]) => {
        if (blob instanceof Blob) {
          const token = `${MEDIA_PREFIX}${id}`;
          const objectUrl = URL.createObjectURL(blob);
          const kind = inferBlobKind(id, blob);
          nextUrls[token] = objectUrl;
          nextKinds[token] = kind;
          nextKinds[objectUrl] = kind;
        }
      });
      mediaUrlsRef.current = nextUrls;
      mediaKindsRef.current = nextKinds;
      setMediaUrls(nextUrls);
      setMediaKinds(nextKinds);

      setStates({
        twilight: mergeModeState('twilight', savedTwilight),
        night: mergeModeState('night', savedNight),
      });

      setReady(true);
    }

    hydrate();

    return () => {
      active = false;
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      Object.values(mediaUrlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Show a one-time notice per cache version once offline songs + app are saved
  useEffect(() => {
    const notifyIfReady = (detail) => {
      const { phase, cacheVersion } = detail || {};
      if (phase !== 'full' || !cacheVersion) return;
      const seenKey = `our_archive_offline_seen_${cacheVersion}`;
      try {
        if (window.localStorage.getItem(seenKey)) return;
        window.localStorage.setItem(seenKey, '1');
      } catch {
        // Ignore private storage errors
      }
      showMediaNotice(
        'App & songs saved offline — you can now open and use Our Archive without Wi-Fi!'
      );
    };

    if (window.__ourArchiveOfflinePhase) {
      notifyIfReady(window.__ourArchiveOfflinePhase);
    }
    const onOfflineReady = (event) => notifyIfReady(event.detail);

    window.addEventListener('our-archive-offline-ready', onOfflineReady);
    return () => {
      window.removeEventListener('our-archive-offline-ready', onOfflineReady);
    };
  }, [showMediaNotice]);

  // Determine whether a token or resolved object URL represents a video
  const isVideoMedia = useCallback(
    (value) => {
      if (!value || typeof value !== 'string') return false;
      const clean = value.split('#')[0];
      if (mediaKinds[clean] === 'video') return true;
      if (clean.startsWith(`${MEDIA_PREFIX}video-`) || clean.startsWith('data:video/')) {
        return true;
      }
      return /\.(mp4|mov|webm|m4v|ogv)(\?.*)?$/i.test(clean);
    },
    [mediaKinds]
  );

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

  // Persist updates atomically for the active theme side
  const updateArchive = useCallback((updater) => {
    const mode = themeModeRef.current;
    setStates((prev) => {
      const currentSide = prev[mode] || buildDefaultState(mode);
      const nextSide =
        typeof updater === 'function'
          ? updater(currentSide)
          : { ...currentSide, ...updater };
      saveArchiveState(nextSide, THEME_STATE_KEYS[mode]).catch(() => {});
      return {
        ...prev,
        [mode]: nextSide,
      };
    });
  }, []);

  // Persist a single photo/video/audio into IndexedDB without triggering state yet
  const persistMediaBlobOnly = useCallback(
    async (file, kind = 'image') => {
      if (!file) return null;

      let resolvedKind = kind;
      if (kind === 'media' || kind === 'image') {
        const isVideoExt = /\.(mp4|mov|webm|m4v|3gp|ogv)$/i.test(file.name || '');
        resolvedKind =
          file.type?.startsWith('video/') || isVideoExt ? 'video' : 'image';
      }

      if (resolvedKind === 'video' && file.size > MAX_VIDEO_BYTES) {
        showMediaNotice(
          'Video is over 120 MB. Please choose a shorter clip so your phone stays smooth.'
        );
        return null;
      }

      try {
        const processed =
          resolvedKind === 'image' ? await compressImageToBlob(file) : file;
        const id = `${resolvedKind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        await saveMediaBlob(id, processed);
        const token = `${MEDIA_PREFIX}${id}`;
        const objectUrl = URL.createObjectURL(processed);
        return { token, objectUrl, resolvedKind };
      } catch {
        showMediaNotice(
          'Could not save this file on your device. Try a smaller file or free up storage.'
        );
        return null;
      }
    },
    [showMediaNotice]
  );

  // Upload an image, video, or audio file into IndexedDB and return its `idb://<id>` token
  const storeMediaFile = useCallback(
    async (file, kind = 'image') => {
      const saved = await persistMediaBlobOnly(file, kind);
      if (!saved) return null;

      setMediaUrls((prev) => {
        const next = { ...prev, [saved.token]: saved.objectUrl };
        mediaUrlsRef.current = next;
        return next;
      });

      setMediaKinds((prev) => {
        const next = {
          ...prev,
          [saved.token]: saved.resolvedKind,
          [saved.objectUrl]: saved.resolvedKind,
        };
        mediaKindsRef.current = next;
        return next;
      });

      return saved.token;
    },
    [persistMediaBlobOnly]
  );

  // Upload multiple photos/videos sequentially (yielding each frame to avoid APK UI lag)
  // and commit React state in a single atomic batch
  const storeMediaFiles = useCallback(
    async (fileList, kind = 'media') => {
      const files = Array.from(fileList || []);
      if (!files.length) return [];

      if (files.length > 1) {
        showMediaNotice(`Saving ${files.length} memories to your device...`);
      }

      const savedEntries = [];
      for (const file of files) {
        const saved = await persistMediaBlobOnly(file, kind);
        if (saved) savedEntries.push(saved);
        await yieldToFrame();
      }

      if (!savedEntries.length) return [];

      setMediaUrls((prev) => {
        const next = { ...prev };
        savedEntries.forEach((entry) => {
          next[entry.token] = entry.objectUrl;
        });
        mediaUrlsRef.current = next;
        return next;
      });

      setMediaKinds((prev) => {
        const next = { ...prev };
        savedEntries.forEach((entry) => {
          next[entry.token] = entry.resolvedKind;
          next[entry.objectUrl] = entry.resolvedKind;
        });
        mediaKindsRef.current = next;
        return next;
      });

      if (savedEntries.length > 1) {
        showMediaNotice(
          `Saved ${savedEntries.length} ${savedEntries.length === 1 ? 'memory' : 'memories'} smoothly!`
        );
      }

      return savedEntries.map((entry) => entry.token);
    },
    [persistMediaBlobOnly, showMediaNotice]
  );

  // Export customized archive (supports both sides + backward compatibility)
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
        activeMode: themeModeRef.current,
        state: states[themeModeRef.current],
        states,
        media: encodedMedia,
      },
      null,
      2
    );
  }, [states]);

  // Import an exported `.ourarchive.json` keepsake package
  const importArchivePackage = useCallback(async (jsonText) => {
    const parsed = JSON.parse(jsonText);
    if (!parsed || parsed.format !== 'our-archive-package-v1' || (!parsed.state && !parsed.states)) {
      throw new Error('This file is not a valid Our Archive keepsake package.');
    }

    await clearArchiveDb();
    Object.values(mediaUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));

    const nextUrls = {};
    const nextKinds = {};
    if (parsed.media && typeof parsed.media === 'object') {
      for (const [id, dataUrl] of Object.entries(parsed.media)) {
        if (typeof dataUrl === 'string') {
          const blob = await base64ToBlob(dataUrl);
          await saveMediaBlob(id, blob);
          const token = `${MEDIA_PREFIX}${id}`;
          const objectUrl = URL.createObjectURL(blob);
          const kind = inferBlobKind(id, blob);
          nextUrls[token] = objectUrl;
          nextKinds[token] = kind;
          nextKinds[objectUrl] = kind;
        }
      }
    }

    mediaUrlsRef.current = nextUrls;
    mediaKindsRef.current = nextKinds;
    setMediaUrls(nextUrls);
    setMediaKinds(nextKinds);

    const nextTwilight = mergeModeState(
      'twilight',
      parsed.states?.twilight || parsed.state
    );
    const nextNight = mergeModeState('night', parsed.states?.night);
    await Promise.all([
      saveArchiveState(nextTwilight, THEME_STATE_KEYS.twilight),
      saveArchiveState(nextNight, THEME_STATE_KEYS.night),
    ]);
    setStates({ twilight: nextTwilight, night: nextNight });
  }, []);

  const resetArchiveToDefaults = useCallback(async () => {
    const mode = themeModeRef.current;
    const fresh = buildDefaultState(mode);
    await saveArchiveState(fresh, THEME_STATE_KEYS[mode]);
    setStates((prev) => ({
      ...prev,
      [mode]: fresh,
    }));
  }, []);

  // Resolved views of media-containing collections for the active mode
  const resolved = useMemo(() => {
    const defaultHero =
      themeMode === 'night' ? NIGHT_CONFIG.heroImage : ARCHIVE_CONFIG.heroImage;
    return {
      config: {
        ...state.config,
        heroImage: resolveMedia(state.config.customHeroImage, defaultHero),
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
      polaroids: state.polaroids.map((p) =>
        normalizeAlbumEntry(p, ARTWORK.lanternWalk, resolveMedia)
      ),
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
  }, [resolveMedia, state, themeMode]);

  const value = useMemo(
    () => ({
      ready,
      themeMode,
      isNightMode: themeMode === 'night',
      setThemeMode,
      toggleThemeMode,
      themeTransition,
      triggerThemeTransition,
      finishThemeTransition,
      rawState: state,
      archive: resolved,
      editMode,
      setEditMode,
      updateArchive,
      storeMediaFile,
      storeMediaFiles,
      resolveMedia,
      isVideoMedia,
      mediaNotice,
      exportArchivePackage,
      importArchivePackage,
      resetArchiveToDefaults,
    }),
    [
      ready,
      themeMode,
      setThemeMode,
      toggleThemeMode,
      themeTransition,
      triggerThemeTransition,
      finishThemeTransition,
      state,
      resolved,
      editMode,
      updateArchive,
      storeMediaFile,
      storeMediaFiles,
      resolveMedia,
      isVideoMedia,
      mediaNotice,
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
