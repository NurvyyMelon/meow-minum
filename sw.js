const CACHE_NAME = 'meowminum-v19';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './cat-canvas.js',
  './room-engine.js',
  './cat-data.js',
  './vessel-icons.js',
  './gamification.js',
  './features-v4.js',
  './features-v5.js',
  './features-v6.js',
  './features-v7.js',
  './features-v8.js',
  './confetti.js',
  './runner.js',
  './flappy.js',
  './piano.js',
  './photobooth.js',
  './cat-id-card.js',
  './minigame.js',
  './share-card.js',
  './native-bridge.js',
  './sound.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Network-first so GitHub Pages PWA users immediately get new updates whenever online,
// while still falling back seamlessly to offline cache when offline.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() =>
        caches
          .match(event.request, { ignoreSearch: true })
          .then((cached) => cached || caches.match('./index.html')),
      ),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const ml = event.notification.data?.ml || 250;
  const action = event.action;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      if (clients.length > 0) {
        const client = clients[0];
        if (action === 'drink') {
          client.postMessage({ type: 'LOG_DRINK', ml });
        } else if (action === 'snooze') {
          client.postMessage({ type: 'SNOOZE_REMINDER', minutes: 10 });
        }
        return client.focus();
      }
      const targetUrl = action === 'drink' ? `./index.html?quickDrink=${ml}` : './index.html';
      return self.clients.openWindow(targetUrl);
    }),
  );
});
