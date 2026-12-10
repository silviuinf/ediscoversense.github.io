// Service worker pentru varianta web Android (/web/) a aplicațiilor eSense.
// Numele memoriei și lista fișierelor de bază sunt completate de scriptul de construire.
const CACHE = 'ediscoversense_web-3be5a362df';
const CORE = ["./", "harta.romania.js", "index.html", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "site/version.json", "site/data/educatie.json", "site/data/natura.json", "site/data/sanatate.json", "site/data/util.json"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    // doar versiunile vechi ale ACESTEI aplicații: toate aplicațiile stau pe același site (silviuinf.github.io)
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k.split('-')[0] === CACHE.split('-')[0]).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Doar fișierele aplicației (din folderul ei): întâi din memorie, altfel de pe internet și apoi păstrate.
// Datele actualizabile de pe GitHub (în afara folderului aplicației) trec neatinse; aplicația le gestionează singură.
self.addEventListener('fetch', e => {
  const req = e.request;
  // folderele mari (sigle, steaguri) nu sunt copiate în /web/: se citesc din varianta iPhone, ../app/, și se păstrează tot aici
  const shared = new URL('../app/', self.registration.scope).href;
  if (req.method !== 'GET' || !(req.url.startsWith(self.registration.scope) || req.url.startsWith(shared))) return;
  const key = req.mode === 'navigate' ? './' : req;
  e.respondWith(caches.match(key, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
