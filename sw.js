const CACHE_NAME = 'smors-cafe-v82';
const ASSETS = [
  './',
  './index.html',
  './battle-pass.js',
  './patch-notes.js',
  './Tokyo3Cinematic.js',
  './tokyo3-env-city.js',
  './tokyo3-characters.js',
  './tokyo3-camera-timeline.js',
  './tokyo3-audio-ui.js',
  './HogwartsLakeCinematic.js',
  './hogwarts-env-water.js',
  './hogwarts-characters.js',
  './hogwarts-camera-timeline.js',
  './hogwarts-audio-ui.js',
  './HaikyuuGymCinematic.js',
  './haikyuu-court-lighting.js',
  './haikyuu-characters.js',
  './haikyuu-camera-timeline.js',
  './haikyuu-audio-ui.js',
  './ApothecaryPalaceCinematic.js',
  './apothecary-palace-particles.js',
  './apothecary-characters.js',
  './apothecary-camera-timeline.js',
  './apothecary-audio-ui.js',
  './house-furniture.js',
  './kitchen-photo.js',
  './fish-models.js',
  './museum-models.js',
  './excavation-minigame.js',
  './bug-models.js',
  './bug-minigames.js',
  './weather-system.js',
  './midi-tracks.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  const isHtml = event.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  const fetchPromise = isHtml
    ? fetch(event.request, { cache: 'no-cache' })
    : fetch(event.request);

  event.respondWith(
    fetchPromise
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});