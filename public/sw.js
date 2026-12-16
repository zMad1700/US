const CACHE_NAME = 'our-archive-offline-v4';
const FALLBACK_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      let urls = FALLBACK_URLS;
      try {
        const res = await fetch('/precache-manifest.json', { cache: 'no-store' });
        if (res.ok) {
          const list = await res.json();
          if (Array.isArray(list) && list.length) {
            urls = Array.from(new Set([...FALLBACK_URLS, ...list]));
          }
        }
      } catch {
        // Fallback shell URLs still get cached below
      }
      await Promise.allSettled(urls.map((url) => cache.add(url)));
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
    })()
  );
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

  // SPA navigation routes fall back cleanly to cached /index.html offline or on slow Lie-Fi
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
        try {
          const netRes = await fetch(
            request,
            controller ? { signal: controller.signal } : undefined
          );
          if (timer) clearTimeout(timer);
          if (netRes && netRes.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            cache.put('/index.html', netRes.clone());
          }
          return netRes;
        } catch {
          if (timer) clearTimeout(timer);
          const cache = await caches.open(CACHE_NAME);
          return (
            (await cache.match('/index.html')) ||
            (await cache.match('/')) ||
            Response.error()
          );
        }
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
      const cached = await cache.match(request.url, { ignoreSearch: false });

      if (cached) {
        if (request.headers.get('range')) {
          return buildRangeResponse(request, cached);
        }
        return cached;
      }

      try {
        const netRes = await fetch(request);
        if (netRes && netRes.status === 200) {
          cache.put(request.url, netRes.clone());
        }
        return netRes;
      } catch {
        return Response.error();
      }
    })()
  );
});
