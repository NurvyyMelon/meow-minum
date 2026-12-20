const CACHE_NAME = 'meowminum-v3';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './cat-canvas.js',
  './cat-data.js',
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

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(() => caches.match('./index.html'));
    }),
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
