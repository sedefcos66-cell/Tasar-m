/* Defterim service worker: çevrimdışı çalışma + sabah/öğlen bildirimleri */
var CACHE = 'defterim-v5';
var SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'dusunurler.js', 'img/gun-batimi.jpg', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/bildirim-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.indexOf('/api/') >= 0) return; // API her zaman ağdan

  var isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return;

  // Önce ağ, olmazsa önbellek (güncellemeler hemen gelsin, internetsiz de açılsın)
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined);
      });
    })
  );
});

self.addEventListener('push', function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { body: e.data && e.data.text() }; }
  var title = data.title || 'Günün düşünürü ✨';
  e.waitUntil(self.registration.showNotification(title, {
    body: data.body || 'Bugünün sözü seni bekliyor.',
    icon: 'icons/bildirim-192.png',
    badge: 'icons/badge-96.png',
    tag: data.tag || 'defterim-aksam',
    renotify: true,
    data: { url: data.url || './?bugun=1' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var target = new URL((e.notification.data && e.notification.data.url) || './?bugun=1', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) {
        c.postMessage({ type: 'go-today' });
        return c.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
