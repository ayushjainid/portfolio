// The site used to install an offline service worker (gatsby-plugin-offline),
// which could keep serving old pages and files. Browsers that still have it
// fetch this file on their next visit; it clears the caches and removes itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.map(key => caches.delete(key))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(clients => clients.forEach(client => client.navigate(client.url))),
  );
});
