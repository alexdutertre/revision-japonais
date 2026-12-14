// Service worker : sert uniquement aux notifications (rappels de révision).
// Il n'intercepte aucune requête (pas de gestionnaire « fetch ») : l'application
// se charge toujours depuis le réseau, comme sans service worker.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Message envoyé par le serveur (server/push.py) : {titre, corps, url, tag}
self.addEventListener('push', e => {
    let d = {};
    try {
        d = e.data ? e.data.json() : {};
    } catch {
        d = {corps: e.data ? e.data.text() : ''};
    }
    e.waitUntil(self.registration.showNotification(d.titre || '日本語 · Révision', {
        body: d.corps || '',
        icon: '/icons/icone-192.png',
        tag: d.tag || 'rappel',
        data: {url: d.url || '/'},
    }));
});

// Toucher la notification : ramène l'application au premier plan, ou l'ouvre
self.addEventListener('notificationclick', e => {
    e.notification.close();
    const url = new URL(e.notification.data?.url || '/', self.location.origin).href;
    e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(fenetres => {
        const ouverte = fenetres.find(f => new URL(f.url).origin === self.location.origin);
        return ouverte ? ouverte.focus() : self.clients.openWindow(url);
    }));
});
