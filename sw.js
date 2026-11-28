/* Fincash · só notificações push. Não guarda nada em cache (a app funciona apenas online). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  try{ const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); }catch(_){}
  await self.clients.claim();
})()));
self.addEventListener('push', e => {
  let d = {};
  try{ d = e.data ? e.data.json() : {}; }catch(_){ d = {}; }
  const title = String(d.title || '').slice(0, 60), body = String(d.body || '').slice(0, 180);
  let url = String(d.url || '/'); if(url[0] !== '/' || url[1] === '/') url = '/';
  e.waitUntil(self.registration.showNotification(title, { body, icon: '/icon.png', badge: '/icon.png', tag: String(d.tag || ''), renotify: !!d.tag, data: { url } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for(const c of all){ if('focus' in c){ try{ await c.focus(); return; }catch(_){} } }
    if(self.clients.openWindow) await self.clients.openWindow(url);
  })());
});
