/**
 * IndexedDB storage engine for Our Archive.
 * Stores structured archive state (stories, captions, letters, quiz, config)
 * and binary uploaded media Blobs (images & MP3 audio files) without the ~5MB
 * localStorage ceiling.
 */

const DB_NAME = 'our_archive_db';
const DB_VERSION = 1;
const STATE_STORE = 'archive_state';
const MEDIA_STORE = 'archive_media';
const STATE_KEY = 'current_archive';

export const THEME_STATE_KEYS = {
  twilight: 'current_archive',
  night: 'night_archive',
};

let dbPromise = null;

function openDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STATE_STORE)) {
        db.createObjectStore(STATE_STORE);
      }
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE);
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      db.onclose = () => {
        dbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
    req.onblocked = () => {
      dbPromise = null;
    };
  });

  return dbPromise;
}

export async function loadArchiveState(stateKey = STATE_KEY) {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STATE_STORE, 'readonly');
      const req = tx.objectStore(STATE_STORE).get(stateKey);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveArchiveState(data, stateKey = STATE_KEY) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STATE_STORE, 'readwrite');
    tx.objectStore(STATE_STORE).put(data, stateKey);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveMediaBlob(mediaId, blob) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE, 'readwrite');
    tx.objectStore(MEDIA_STORE).put(blob, mediaId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAllMediaBlobs() {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readonly');
      const store = tx.objectStore(MEDIA_STORE);
      const result = {};
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          result[cursor.key] = cursor.value;
          cursor.continue();
        } else {
          resolve(result);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return {};
  }
}

export async function clearArchiveDb() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STATE_STORE, MEDIA_STORE], 'readwrite');
    tx.objectStore(STATE_STORE).clear();
    tx.objectStore(MEDIA_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Yield back to browser compositor frame cleanly between heavy batch items
 * so Android WebView / mobile UI stays responsive while uploading photos/videos.
 */
export function yieldToFrame() {
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    return new Promise((resolve) => window.requestAnimationFrame(() => resolve()));
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function drawResizedToBlob(source, rawW, rawH, file, maxDimension, quality) {
  let width = rawW;
  let height = rawH;
  if (!width || !height || (width <= maxDimension && height <= maxDimension)) {
    return Promise.resolve(file);
  }
  const scale = Math.min(maxDimension / width, maxDimension / height);
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(file);

  ctx.drawImage(source, 0, 0, width, height);
  // Keep smaller PNGs lossless for alpha, convert oversized >1.2MB screenshots/photos to crisp JPEG
  const keepPng = file.type === 'image/png' && file.size < 1200 * 1024;
  const outMime = keepPng ? 'image/png' : 'image/jpeg';
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob || file),
      outMime,
      outMime === 'image/jpeg' ? quality : undefined
    );
  });
}

/**
 * Resize huge camera images smoothly using hardware-accelerated createImageBitmap
 * when available (keeping crisp quality <= 1440px and fast mobile upload UX).
 */
export async function compressImageToBlob(file, maxDimension = 1440, quality = 0.86) {
  if (!file || !file.type.startsWith('image/')) return file;
  if (file.type === 'image/svg+xml' || file.type === 'image/gif' || file.size < 280 * 1024) {
    return file;
  }

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      try {
        return await drawResizedToBlob(
          bitmap,
          bitmap.width,
          bitmap.height,
          file,
          maxDimension,
          quality
        );
      } finally {
        bitmap.close?.();
      }
    } catch {
      // Fall back cleanly to HTMLImageElement path below
    }
  }

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      URL.revokeObjectURL(url);
      const blob = await drawResizedToBlob(
        img,
        img.naturalWidth || img.width,
        img.naturalHeight || img.height,
        file,
        maxDimension,
        quality
      );
      resolve(blob);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function base64ToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}
