// Lets the app install on a phone and open quickly. It always fetches fresh files when online,
// so a new deployment shows up straight away. Data always comes live from Firebase.
const V = 'savoria-v1';
const CORE = ['login.html', 'signup.html', 'dashboard.html', 'css/app.css', 'js/app.js', 'js/firebase.js', 'js/login.js', 'js/signup.js', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(V).then((x) => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then((m) => m || caches.match('dashboard.html'))));
});
