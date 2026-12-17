// Ma Petite Ferme 3D : garde le jeu sur le téléphone pour qu'il se lance même sans (bonne) connexion.
// - la page du jeu : on essaie Internet d'abord (pour avoir la dernière version), sinon la copie gardée
// - three.js et Firebase (versions fixes) : la copie gardée d'abord
// - la connexion Google (/__/) et la sauvegarde en ligne (Firestore) ne passent jamais par ici
const CACHE = 'ferme-v4';
const CORE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'ui-icons.png'];
const CDN = ['https://cdn.jsdelivr.net/npm/three@', 'https://www.gstatic.com/firebasejs/', 'https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const put = (req, res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (CDN.some(p => req.url.startsWith(p))) {
    // fichiers versionnés : jamais modifiés, on garde la copie
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => put(req, res))));
    return;
  }
  if (url.origin !== location.origin || url.pathname.startsWith('/__/')) return;
  if (url.pathname.includes('/nova/')) return; // NOVA (autre jeu, dossier nova/) a son propre service worker
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html')) {
    // la page : Internet d'abord (4 s max), sinon la dernière version gardée
    const key = new Request('./');
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => caches.match(key).then(hit => { if (!done && hit) { done = true; resolve(hit); } });
      const timer = setTimeout(fallback, 4000);
      fetch(req).then(res => {
        clearTimeout(timer);
        if (res.ok) put(key, res.clone());
        if (!done) { done = true; resolve(res); }
      }).catch(() => { clearTimeout(timer); caches.match(key).then(hit => { if (!done) { done = true; resolve(hit || Response.error()); } }); });
    }));
    return;
  }
  // icônes, manifeste… : la copie tout de suite, mise à jour en arrière-plan
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => put(req, res)).catch(() => hit);
    return hit || net;
  }));
});
