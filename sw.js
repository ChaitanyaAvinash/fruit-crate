// Fruit Crate offline cache. Bump the number whenever any file changes: installed
// copies then download the full new set together, so versions never mix.
const CACHE = 'fruit-crate-v11';
const FILES = [
  './', './index.html', './styles.js', './ui.js', './music.js', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './sounds/glowgrove.js', './sounds/kalamkari.js', './sounds/kagenashi.js', './sounds/kerala.js',
  './sounds/shuimo.js', './sounds/gothic.js', './sounds/ndebele.js', './sounds/tenango.js',
  './fonts/m-plus-rounded-1c-latin-500-normal.woff2', './fonts/m-plus-rounded-1c-latin-800-normal.woff2',
  './fonts/galindo-latin-400-normal.woff2',
  './fonts/ravi-prakash-latin-400-normal.woff2',
  './fonts/mochiy-pop-one-latin-400-normal.woff2',
  './fonts/baloo-chettan-2-latin-800-normal.woff2',
  './fonts/ma-shan-zheng-latin-400-normal.woff2',
  './fonts/grenze-gotisch-latin-700-normal.woff2',
  './fonts/bowlby-one-latin-400-normal.woff2',
  './fonts/lilita-one-latin-400-normal.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('fruit-crate-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req) } catch (err) {
      return (req.mode === 'navigate' && await cache.match('./index.html')) || Response.error();
    }
  }));
});
