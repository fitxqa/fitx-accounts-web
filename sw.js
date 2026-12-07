// The app moved to https://fitx-accounts.web.app. This replaces the old offline copy: clear it, unregister, send open pages to the new address.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.registration.unregister(); })
    .then(function () { return self.clients.matchAll({type: 'window'}); })
    .then(function (cs) { cs.forEach(function (c) { var u = new URL(c.url); c.navigate('https://fitx-accounts.web.app' + (u.pathname.replace(/^\/fitx-accounts-web/, '') || '/') + u.search + u.hash); }); }));
});
self.addEventListener('fetch', function () {});
