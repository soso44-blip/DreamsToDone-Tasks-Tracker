/* ADHD Task Tracker - service worker (light edition)
 *
 * IMPORTANT: change CACHE every time you upload a new version of the app,
 * otherwise phones that already installed it may keep serving the old one.
 * Any new text works - a date is easiest.
 */
var CACHE = 'adhd-tracker-light-2026-12-18';
var SHELL = ['./tracker-empty-light.html', './icon-512.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();                       // the new version takes over straight away
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // one missing file must never break the install
      return Promise.all(SHELL.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);   // drop older versions
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  var wantsPage = req.mode === 'navigate' ||
                  (req.headers.get('accept') || '').indexOf('text/html') > -1;

  if (wantsPage) {
    // Network first, so an updated app always reaches people who installed it.
    // Falls back to the stored copy when they are offline.
    // NOTE: fetch() refuses a navigation Request, so we refetch by URL.
    // Passing the Request itself makes every load fall back to the old copy.
    e.respondWith(
      fetch(req.url, { cache: 'no-store' }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put('./tracker-empty-light.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./tracker-empty-light.html').then(function (hit) {
          return hit || caches.match(req);
        });
      })
    );
    return;
  }

  // Everything else (the icon) never changes: serve it from the cache.
  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () { return hit; });
    })
  );
});
