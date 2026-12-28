/* Rádio AD Alvorada — service worker
   Cacheia apenas a "casca" do app (página, ícones, logo, manifest).
   NUNCA cacheia o stream de áudio nem a API de nowplaying. */
var CACHE = 'radio-ad-alvorada-v1';
var SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  // Stream e API: sempre rede, sem passar pelo cache
  if (url.hostname.indexOf('radio.ministerioalvorada.com.br') !== -1) return;
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var network = fetch(e.request).then(function (resp) {
        if (resp && resp.ok && url.origin === self.location.origin) {
          var copy = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return resp;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
