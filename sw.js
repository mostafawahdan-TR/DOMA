/* DOMA service worker v40
   Privacy/stability: cache ONLY the same-origin app shell allowlist.
   Cross-origin API/search/image responses are never cached, and neither
   are same-origin non-shell files (docs, tests, APK payloads). */
const C = 'doma-v101';
const SHELL = ['./', './index.html', './assets/manifest.webmanifest', './assets/icon.svg'];
function isShell(url) {
  const scope = self.registration.scope; /* e.g. https://host/DOMA/ */
  return [scope, scope + 'index.html',
          scope + 'assets/manifest.webmanifest',
          scope + 'assets/icon.svg'].includes(url.href.split(/[?#]/)[0]);
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; /* never cache external APIs */
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r && r.ok && isShell(url)) {
          const copy = r.clone();
          caches.open(C).then(c => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() =>
        caches.match(e.request).then(hit =>
          hit || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())
        )
      )
  );
});
