// Billiard Traveller Τουρνουά — service worker (v43)
// Σελίδες: πρώτα από το internet (για να έρχονται αμέσως οι αναβαθμίσεις), αλλιώς από την αποθήκευση.
const VERSION = 'bt-tour-v103';
  // v103 (26/12/2026) — 📱 Κινητό: μενού με βελάκι, σκούρο, χορηγοί · εγκατάσταση μόνο με λινκ
  // v102 (26/12/2026) — 🛟 Αντίγραφα ασφαλείας τουρνουά (δίσκος PC + cloud) και επαναφορά
  // v101 (23/12/2026) — Πίνακας τραπεζιών: «Επεκτάσεις χρόνου ανά παίκτη» (0–5) για κάθε τουρνουά, στέλνεται στο τραπέζι
const CORE = ['./app.html', './index.html', './info.html', './manifest.webmanifest', './install.webmanifest', './tour-icon-192.png', './tour-icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;            // Firebase, QR κ.λπ. πάνε κανονικά στο internet
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./app.html')))
  );
});
