// İnternet yoksa son görülen sürüm açılır
const K = 'degerler-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const resim = /\.(webp|png)$/.test(u.pathname);
  e.respondWith(caches.open(K).then(async c => {
    const v = await c.match(e.request); if (resim && v) return v;
    try { const r = await fetch(e.request, resim ? {} : { cache: 'no-cache' }); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { if (v) return v; throw x; }
  }));
});
