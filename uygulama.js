const $ = i => document.getElementById(i);
let zaman;
function haber(x) { $('haber').textContent = x; clearTimeout(zaman); zaman = setTimeout(() => $('haber').textContent = '', 2600); }
const SEKME = HOCA ? [['sinif', 'Sınıflar', 'sinif'], ['etkinlik', 'Etkinlik', 'takvim'], ['icerik', 'İçerik', 'kitap'], ['rapor', 'Rapor', 'rapor'], ['ogrenciler', 'Öğrenciler', 'gorev']] : [['ana', 'Ana sayfa', 'ev'], ['pano', 'Pano', 'pano'], ['gorev', 'Görevler', 'gorev'], ['orman', 'Ormanım', 'orman'], ['icerik', 'İçerikler', 'kitap']];
const UST = { metin: 'ana', test: 'ana', soru: 'pano', duyuru: 'pano', liste: 'sinif', ogr: 'sinif', yeni: 'sinif' };
const ekranBul = () => {
  const d = V.durum();
  if (HOCA) return !d.hazir ? 'yukleniyor' : !d.uid ? 'hocagiris' : d.hata ? 'izinyok' : !ICERIK.length && !['ogrenciler', 'etkinlik', 'rapor', 'icerik'].includes(H.ekran) ? 'baslamadi' : H.ekran;
  if (!KURULU && !window.YEREL) return 'kur';
  return !d.hazir ? 'yukleniyor' : V.ben() ? (ICERIK.length ? O.ekran : 'baslamadi') : d.hata ? 'baglanti' : 'giris';
};
let son = '';
function ciz(kal) {
  const e = ekranBul(), y = $('ana').scrollTop, c = ICERIK.find(x => x.id === O.id);
  const acik = kal && e === son ? [...document.querySelectorAll('#ana details')].map(d => d.open) : [];
  $('ana').innerHTML = HOCA ? HE[e]() : OE[e](c);
  document.querySelectorAll('#ana details').forEach((d, i) => { d.open = !!acik[i]; });
  $('ana').scrollTop = kal && e === son ? y : 0; son = e;
  const gizle = ['kur', 'yukleniyor', 'giris', 'baglanti', 'hocagiris', 'izinyok'].includes(e) || (!HOCA && e === 'baslamadi');
  $('sekme').style.display = gizle ? 'none' : '';
  $('sekme').innerHTML = gizle ? '' : SEKME.map(([k, t, i]) => `<button data-${HOCA ? 'h' : 'a'}="git" data-v="${k}" ${k === (UST[e] || (e === 'baslamadi' ? 'sinif' : e)) ? 'aria-current="page"' : ''}>${ikon(i)}<span>${t}</span></button>`).join('');
}
$('app').addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-h]'); if (!b) return;
  const r = b.dataset.a ? OA[b.dataset.a](b.dataset.v) : HA[b.dataset.h](b.dataset.v);
  if (r !== 'yok') ciz(r === 'kal');
});
$('app').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'h-c') { H.c = t.value; ciz(true); }
  if (t.id === 'r-ay') { RA.ay = t.value; ciz(); }
  if (t.id === 'p-hafta') { O.id = t.value; ciz(); }
  if (t.id === 'g-sinif') { O.giris.s = t.value; O.giris.r = null; O.giris.bek = false; ciz(true); }
  if (t.id === 'k-h') { HI.h = t.value; ciz(); }
  if (t.id === 'l-s') { L.s = t.value; L.l = null; ciz(true); }
});
$('app').addEventListener('input', e => { if (e.target.id === 'l-m') L.m = e.target.value; if (e.target.id === 'h-e') HG.e = e.target.value; if (e.target.id === 'h-s') HG.s = e.target.value; if (e.target.id === 'g-no') { O.giris.n = e.target.value; if (O.giris.r || O.giris.bek) { const p = e.target.selectionStart; O.giris.r = null; O.giris.bek = false; ciz(true); $('g-no').focus(); $('g-no').setSelectionRange(p, p); } } });
$('app').addEventListener('submit', e => {
  e.preventDefault(); if (HG.bek) return;
  const s = $('h-s').value; HG.e = $('h-e').value; HG.bek = true; HG.y = ''; ciz(true);
  V.hocaGir(HG.e, s).catch(x => { HG.y = x.code === 'auth/network-request-failed' ? 'İnternet bağlantısını kontrol edin.' : x.code === 'auth/too-many-requests' ? 'Çok fazla deneme yapıldı, biraz bekleyin.' : 'E-posta ya da şifre yanlış.'; }).finally(() => { HG.bek = false; HG.s = ''; ciz(true); });
});
// Yazı yazılırken gelen veri ekranı yenilemesin
const yaziyor = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
const girisAl = () => V.giris().then(t => { sonGiris = t; tazele(); }, () => {});
// Gelen veriler toplanıp çizilir; parmak ekrandayken ya da yazarken beklenir
let basili = false, bekleyen = false, tz;
const tazele = () => { clearTimeout(tz); tz = setTimeout(() => { if (ekranBul() === son && (basili || yaziyor())) { bekleyen = true; return; } bekleyen = false; ciz(true); }, 150); };
const birakti = () => { basili = false; if (bekleyen) tazele(); };
addEventListener('pointerdown', () => { basili = true; }, true);
['pointerup', 'pointercancel', 'focusout'].forEach(o => addEventListener(o, birakti, true));
if (HOCA) sonGiris = Date.now() - 7 * 864e5;
// Kurulum tarifi gösterilirken hesap açılmaz
if (HOCA || KURULU || window.YEREL) V.basla(tazele, HOCA ? girisAl : null);
// Uygulama arkada açık kalıp ertesi gün dönülürse yeni içerik için yenilenir
const acilis = Date.now();
document.addEventListener('visibilitychange', () => { if (document.hidden) return; const gun = new Date().toDateString() !== new Date(acilis).toDateString(), ana = HOCA || ['ana', 'orman', 'icerik'].includes(O.ekran); if ((gun || (ana && Date.now() - acilis > 36e5)) && !yaziyor() && !(O.test && !O.test.bitti) && !(HOCA && (L.m || L.l || L.bek))) location.reload(); else if (HOCA && V.durum().uid) girisAl(); });
const mesgul = () => yaziyor() || (O.test && !O.test.bitti) || O.sec !== null || O.giris.bag || (HOCA && (L.m || L.l || L.bek || H.emin));
if ('serviceWorker' in navigator && !window.YEREL) {
  const vardi = !!navigator.serviceWorker.controller; let yeni = false, kayit = null;
  const yenile = () => { if (yeni && !mesgul()) location.reload(); };
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(k => { kayit = k; }, () => {});
  // Yeni sürüm gelince, yarım iş yoksa sayfa kendini yeniler
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi) { yeni = true; yenile(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { yenile(); kayit?.update().catch(() => {}); } });
}
ciz();
// Sıradaki ağaç resimleri internet varken indirilir
if (!HOCA) setTimeout(() => { if (!V.ben()) return; const n = AGACLI.filter(c => bit(c)).length; for (let i = n; i <= Math.min(12, n + 4); i++) for (const h of [agacResim(agacNo(i, TOPLAM), ''), ormanResim(i)]) { const m = h.match(/resim[^"]+/); if (m) new Image().src = m[0]; } }, 4000);
// İzin verilmişse abonelik tazelenir (telefon adresi değiştirebilir)
if (!HOCA) setTimeout(() => { if (V.ben() && B.var && Notification.permission === 'granted') aboneOl().catch(() => { B.hata = true; tazele(); }); }, 2500);
