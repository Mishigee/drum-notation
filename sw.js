// アプリ一式を端末に保存して、ネットがなくても動くようにする。
// ページ本体（index.html）はネット優先：つながっていれば毎回最新版を表示し、保存分も更新する。
// つながらない・3秒以上かかるときだけ保存分を使う。画像と音は保存分を優先（変わらないため）。
const CACHE = 'drum-notation-v10';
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

const isPage = req => req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);

const networkFirst = req => {
  const net = fetch(req, { cache: 'no-store' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
    return res;
  });
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000));
  return Promise.race([net, timeout]).catch(() =>
    caches.match('./index.html').then(hit => hit || net)
  );
};

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (isPage(e.request)) { e.respondWith(networkFirst(e.request)); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
