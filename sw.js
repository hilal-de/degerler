// Her sürümün dosyaları birlikte saklanır; internet yoksa ya da yavaşsa son sürüm açılır
const S = 'a5d6e3b0ab', K = 'degerler-' + S, KABUK = ["index.html","ogretmen.html","baglanti.js?v=a5d6e3b0ab","icerik.js?v=a5d6e3b0ab","firebase.js?v=a5d6e3b0ab","veri.js?v=a5d6e3b0ab","cizim.js?v=a5d6e3b0ab","ogrenci.js?v=a5d6e3b0ab","ogretmen.js?v=a5d6e3b0ab","ek.js?v=a5d6e3b0ab","uygulama.js?v=a5d6e3b0ab","stil.css?v=a5d6e3b0ab","resim/agac0-3.webp","resim/orman0-3.webp"];
self.addEventListener('install', e => e.waitUntil(caches.open(K).then(c => c.addAll(KABUK.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('degerler-') && k !== K && k !== 'degerler-resim').map(k => caches.delete(k)))).then(() => self.clients.claim())));
const sayfa = async r => {
  const ad = new URL(r.url).pathname.endsWith('ogretmen.html') ? 'ogretmen.html' : 'index.html', c = await caches.open(K), v = await c.match(ad);
  const ag = fetch(r, { cache: 'no-cache' }).then(y => y.ok || !v ? y : v);
  return v ? Promise.race([ag.catch(() => v), new Promise(t => setTimeout(() => t(v), 4000))]) : ag;
};
const dosya = async (r, ad) => {
  const v = await caches.match(r); if (v) return v;
  const y = await fetch(r); if (y.ok) { const k = y.clone(); caches.open(ad).then(c => c.put(r, k)); } return y;
};
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') e.respondWith(sayfa(e.request));
  else if (/\.(webp|png)$/.test(u.pathname)) e.respondWith(dosya(e.request, 'degerler-resim'));
  else if (u.searchParams.has('v')) e.respondWith(dosya(e.request, K));
});
self.addEventListener('push', e => {
  let b = {}; try { b = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(b.baslik || 'GCAMTAL DEĞERLER', { body: b.metin || 'Yeni içerik geldi', icon: 'simge-192.png', badge: 'simge-192.png', tag: b.id || 'degerler', lang: 'tr' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => { const p = l.find(x => !x.url.includes('ogretmen')); return p ? p.navigate('index.html').then(x => x?.focus()).catch(() => p.focus()) : self.clients.openWindow('index.html'); }));
});
