/* Medicosis first year - offline cache */
var V = 'fy-v2';
var CORE = [
  './', 'index.html', 'manifest.webmanifest', 'assets/icon.svg',
  'assets/site.css', 'assets/site.js', 'assets/qbank.js',
  'data/subjects.json',
  'data/anatomy.json', 'data/histology.json', 'data/physiology.json', 'data/biochemistry.json', 'data/embryology.json',
  'Anatomy.html', 'Anatomy_Questions.html', 'Histology.html', 'Histology_Questions.html',
  'Physiology.html', 'Physiology_Questions.html', 'Biochemistry.html', 'Biochemistry_Questions.html',
  'Embryology.html', 'Embryology_Questions.html'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var fresh = req.mode === 'navigate' || /\.json$/.test(url.pathname) || /\.html?$/.test(url.pathname);
  if (fresh) {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone();
      caches.open(V).then(function (c) { c.put(req, copy); });
      return r;
    }).catch(function () {
      return caches.match(req).then(function (m) { return m || caches.match('index.html'); });
    }));
  } else {
    e.respondWith(caches.match(req).then(function (m) {
      return m || fetch(req).then(function (r) {
        var copy = r.clone();
        caches.open(V).then(function (c) { c.put(req, copy); });
        return r;
      });
    }));
  }
});
