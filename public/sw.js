const CACHE_NAME = 'our-archive-offline-v11';
const SHELL_URLS = [
  '/',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
];

const GOOGLE_FONTS_CSS =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Dancing+Script:wght@600;700&family=Great+Vibes&family=Lora:ital,wght@0,400;0,500;1,400&display=swap';

let warmPromise = null;

/**
 * Strip `redirected: true` before storing so Chromium / iOS WebKit / Android TWA
 * never rejects cached responses when serving navigation requests offline.
 */
async function toCleanResponse(res) {
  if (!res || !res.redirected) return res;
  const body = await res.clone().arrayBuffer();
  return new Response(body, {
    status: res.status,
    statusText: res.statusText,
    headers: new Headers(res.headers),
  });
}

async function fetchAndCache(cache, url, fetchOptions = {}) {
  try {
    const existing = await cache.match(url, { ignoreSearch: false });
    if (existing && fetchOptions.skipIfCached) return existing;

    const req = new Request(url, {
      redirect: 'follow',
      ...fetchOptions.requestInit,
    });
    const res = await fetch(req);
    if (res && res.status === 200) {
      const clean = await toCleanResponse(res);
      await cache.put(url, clean.clone());
      return clean;
    }
  } catch {
    // Ignore transient network errors while warming optional/background assets
  }
  return null;
}

async function readManifestUrls() {
  try {
    const res = await fetch('/precache-manifest.json', { cache: 'no-store' });
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list)) {
        return list.filter((u) => typeof u === 'string' && u !== '/index.html');
      }
    }
  } catch {
    // Offline fallback uses SHELL_URLS
  }
  return [];
}

async function broadcastReady(phase) {
  try {
    const clients = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    });
    for (const client of clients) {
      client.postMessage({
        type: 'OUR_ARCHIVE_SW_READY',
        cacheVersion: CACHE_NAME,
        phase,
      });
    }
  } catch {
    // Best-effort status broadcast
  }
}

async function warmBackgroundAssets() {
  if (warmPromise) return warmPromise;
  warmPromise = (async () => {
    const cache = await caches.open(CACHE_NAME);
    const manifestUrls = await readManifestUrls();
    const mediaUrls = manifestUrls.filter(
      (u) => u.startsWith('/audio/') || /\.(mp3|wav|m4a|ogg)$/i.test(u)
    );

    for (const url of mediaUrls) {
      await fetchAndCache(cache, url, { skipIfCached: true });
    }

    // Cache Google Fonts CSS & font files best-effort so script typography works offline
    try {
      const cssRes = await fetchAndCache(cache, GOOGLE_FONTS_CSS, {
        skipIfCached: true,
        requestInit: { mode: 'cors' },
      });
      if (cssRes) {
        const cssText = await cssRes.text();
        const fontUrls = Array.from(
          new Set(cssText.match(/https:\/\/fonts\.gstatic\.com\/[^)'"\s]+/g) || [])
        );
        for (const fontUrl of fontUrls) {
          await fetchAndCache(cache, fontUrl, {
            skipIfCached: true,
            requestInit: { mode: 'cors' },
          });
        }
      }
    } catch {
      // System fallbacks handle typography gracefully if offline during initial warm-up
    }

    await broadcastReady('full');
  })().finally(() => {
    warmPromise = null;
  });

  return warmPromise;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const manifestUrls = await readManifestUrls();
      // Install ONLY lightweight core shell/UI/artwork (<1MB) so SW finishes in <1s
      const coreUrls = Array.from(
        new Set([
          ...SHELL_URLS,
          ...manifestUrls.filter(
            (u) => !u.startsWith('/audio/') && !/\.(mp3|wav|m4a|ogg)$/i.test(u)
          ),
        ])
      );

      await Promise.allSettled(
        coreUrls.map((url) =>
          fetchAndCache(cache, url, { requestInit: { cache: 'reload' } })
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );
      await self.clients.claim();
      await broadcastReady('core');
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'WARM_MEDIA') {
    event.waitUntil(warmBackgroundAssets());
  }
});

async function buildRangeResponse(request, fullResponse) {
  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) return fullResponse;

  const match = /bytes=(\d+)-(\d*)/i.exec(rangeHeader);
  if (!match) return fullResponse;

  const buf = await fullResponse.arrayBuffer();
  const total = buf.byteLength;
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;

  if (start >= total || start > end) {
    return new Response('', {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` },
    });
  }

  const sliced = buf.slice(start, end + 1);
  return new Response(sliced, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': fullResponse.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(sliced.byteLength),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never intercept SW script or manifest check with stale cache
  if (
    url.origin === self.location.origin &&
    (url.pathname === '/sw.js' || url.pathname === '/precache-manifest.json')
  ) {
    return;
  }

  // Instant Cache-First + Background Refresh for all SPA navigations (0ms offline launch)
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match('/', { ignoreSearch: true });

        const networkRefresh = fetch(new Request('/', { cache: 'no-cache', redirect: 'follow' }))
          .then(async (netRes) => {
            if (netRes && netRes.status === 200) {
              const clean = await toCleanResponse(netRes);
              await cache.put('/', clean.clone());
              return clean;
            }
            return netRes;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkRefresh);
          return cached;
        }

        const fresh = await networkRefresh;
        return fresh || Response.error();
      })()
    );
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFont =
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com';

  if (!isSameOrigin && !isGoogleFont) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request.url, { ignoreSearch: isSameOrigin });

      if (cached) {
        if (request.headers.get('range')) {
          return buildRangeResponse(request, cached.clone());
        }
        return cached;
      }

      try {
        const netRes = await fetch(request);
        if (netRes && netRes.status === 200) {
          const clean = await toCleanResponse(netRes);
          cache.put(request.url, clean.clone());
          return clean;
        }
        return netRes;
      } catch {
        return Response.error();
      }
    })()
  );
});
