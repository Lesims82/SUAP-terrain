const CACHE_NAME = 'suap-terrain-dgscgc-2026-v29';
// Pages officielles en images : cache à part, rempli par js/modules/captures.js,
// pour qu'elles ne bloquent jamais l'installation du cœur de l'application.
const PAGES_CACHE = 'suap-terrain-pages-2026-07-v1';
const NETWORK_TIMEOUT_MS = 2000;

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './assets/favicon.png',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/logo-sdis82.jpg',
  './assets/sac-o2-badge.svg',
  './assets/ecg/membres.webp',
  './assets/ecg/thorax.webp',
  './js/data/constantes.js',
  './js/data/referentiel.js',
  './js/data/captures.js',
  './js/data/referentiel-pages.js',
  './js/data/inventaire-vsav.js',
  './js/modules/search-engine.js',
  './js/modules/official-search.js',
  './js/modules/captures.js',
  './js/modules/fiches.js',
  './js/modules/bilans-sdis82.js',
  './js/modules/outils.js',
  './js/modules/ecg.js',
  './js/modules/centre.js',
  './js/modules/install.js',
  './js/app.js',
];

// addAll est « tout ou rien » : si un seul fichier échoue, la copie existante reste intacte
function downloadAllAssets() {
  return caches
    .open(CACHE_NAME)
    .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))));
}

function isOfflineReady() {
  return caches
    .open(CACHE_NAME)
    .then((cache) => Promise.all(ASSETS.map((url) => cache.match(url))))
    .then((found) => found.every(Boolean));
}

self.addEventListener('install', (event) => {
  event.waitUntil(downloadAllAssets().then(() => self.skipWaiting()));
});

// Questions posées par la page : copie hors-ligne complète ? / retélécharger la copie
self.addEventListener('message', (event) => {
  const port = event.ports && event.ports[0];
  if (!port) return;
  let work = null;
  if (event.data === 'OFFLINE_STATUS') work = isOfflineReady();
  else if (event.data === 'REFRESH_ASSETS') work = downloadAllAssets().then(() => true);
  if (!work) return;
  event.waitUntil(work.catch(() => false).then((ok) => port.postMessage(ok)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== PAGES_CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

// Network-First with 2s anti-slow-network timeout + instant offline cache fallback
function fetchWithTimeout(request, timeoutMs) {
  return new Promise((resolve, reject) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => {
      if (controller) controller.abort();
      reject(new Error('Network timeout'));
    }, timeoutMs);

    fetch(request, {
      cache: 'no-cache',
      signal: controller ? controller.signal : undefined,
    })
      .then((response) => {
        clearTimeout(timer);
        resolve(response);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('/assets/referentiel/')) {
    event.respondWith(
      caches
        .open(PAGES_CACHE)
        .then((cache) => cache.match(event.request))
        .then((saved) => saved || fetch(event.request))
    );
    return;
  }
  event.respondWith(
    fetchWithTimeout(event.request, NETWORK_TIMEOUT_MS)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
