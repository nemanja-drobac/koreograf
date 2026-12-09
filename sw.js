// Čuva aplikaciju na uređaju da radi i bez interneta.
const CACHE = 'koreograf-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'kompozicije/index.json', 'kompozicije/najmladji-prvo-kolo.json', 'kompozicije/mladji-djecje-kolo.json',
  'kompozicije/srednji-kolo-7-8.json', 'kompozicije/stariji-kolo-9-8.json', 'kompozicije/svi-uzrasti-koncert.json'];
self.addEventListener('install', e => {
  // Ako neki fajl fali, aplikacija se ipak instalira; kompozicije se dopune pri prvom otvaranju.
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Prvo pokušaj s interneta (da dobiješ novu verziju), a bez interneta koristi sačuvanu.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
