// 初回アクセス時にアプリ一式をiPadに保存し、以後はネットなしでも保存分から表示する
const CACHE = 'drum-notation-v8';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './kit.jpg',
  './sounds/bd.wav', './sounds/sn.wav', './sounds/tom1.wav', './sounds/tom2.wav', './sounds/ft.wav', './sounds/hh.wav', './sounds/hho.wav', './sounds/hp.wav', './sounds/ride.wav', './sounds/crash.wav'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request))
  );
});
