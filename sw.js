// Her sürümün dosyaları birlikte saklanır; internet yoksa ya da yavaşsa son sürüm açılır
const S = '489432cf8f', K = 'degerler-' + S, KABUK = ["index.html","ogretmen.html","baglanti.js?v=489432cf8f","icerik.js?v=489432cf8f","firebase.js?v=489432cf8f","veri.js?v=489432cf8f","cizim.js?v=489432cf8f","ogrenci.js?v=489432cf8f","ogretmen.js?v=489432cf8f","ek.js?v=489432cf8f","uygulama.js?v=489432cf8f","stil.css?v=489432cf8f","resim/agac0-3.webp","resim/orman0-3.webp"];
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
