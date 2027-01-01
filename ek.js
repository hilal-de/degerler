// Asıl sürüme özel ekranlar
const bekle = (b, p, ek = '') => `<div class="yer">${agacResim(12, '')}</div><div class="ic"><h1>${b}</h1><p>${p}</p>${ek}</div>`;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const KURULU = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let kurIstem = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurIstem = e; if (!HOCA) ciz(true); });
// iPhone'da Safari ile ana ekrandaki uygulamanın hafızası ayrıdır: numara yalnızca ana ekrandan açılınca seçilir
OE.kur = () => bekle('Önce ana ekranına ekle', 'Uygulama ana ekrandan açılınca çalışır. Numaranı orada seçeceksin.', IOS
  ? `<div class="k sari"><h3>1. Bu sayfa Safari'de açık olsun</h3><h3>2. Paylaş düğmesine dokun</h3><p>Yukarı oklu kare. Görünmüyorsa önce üç noktaya dokun.</p><h3>3. “Ana Ekrana Ekle”yi seç</h3><h3>4. Ana ekrandaki Değerler simgesinden gir</h3></div>`
  : `<div class="k sari">${kurIstem ? '<button class="b" data-a="kur">Ana ekrana ekle</button>' : '<h3>1. Sağ üstteki üç noktaya dokun</h3><h3>2. “Ana ekrana ekle”yi seç</h3>'}<h3>Sonra ana ekrandaki Değerler simgesinden gir</h3></div>`);
OA.kur = () => { kurIstem?.prompt(); kurIstem = null; return 'kal'; };
OE.yukleniyor = () => bekle('GCAMTAL DEĞERLER', 'Açılıyor…');
OE.baglanti = () => bekle('Bağlantı kurulamadı', 'İnternetini kontrol edip yeniden dene.', '<button class="b" data-a="yenile">Yeniden dene</button>');
OA.yenile = () => { location.reload(); return 'yok'; };
OE.giris = () => {
  const g = O.giris, r = g.r;
  const alt = g.bek ? '<p>Bakılıyor…</p>' : r?.hata ? '<div class="k pem"><h3>Bağlantı kurulamadı</h3><p>İnternetini kontrol edip yeniden dene.</p></div>'
    : r?.yok ? '<div class="k pem"><h3>Bu sınıfta bu numara yok</h3><p>Sınıfını ve numaranı kontrol et.</p></div>'
    : r?.dolu ? '<div class="k pem"><h3>Bu numara başka bir telefonda açık</h3><p>Numaran buysa öğretmenine söyle, senin için sıfırlasın.</p></div>'
    : r?.o ? `<div class="k sari"><h2>${r.o.no} · ${esc(r.o.ad)} sen misin?</h2><p>Evet dersen bu telefon yalnızca senin için çalışır.</p><button class="b" data-a="bagla">Evet, benim</button></div>` : '';
  return `<div class="yer">${agacResim(12, '')}</div><div class="ic"><h1>GCAMTAL DEĞERLER</h1><div class="iki"><label>Sınıfın<select id="g-sinif" ${g.bag ? "disabled" : ""}>${SINIFLAR.map(s => `<option ${s === g.s ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label>Okul numaran<input id="g-no" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(g.n)}" ${g.bag ? "disabled" : ""}></label></div>${r?.o ? '' : '<button class="b" data-a="bul">Numaramı bul</button>'}<div id="g-alt">${alt}</div></div>`;
};
OA.bul = () => {
  const g = O.giris, n = g.n.trim().replace(/^0+/, ''); if (!/^\d+$/.test(n)) { haber('Okul numaranı yaz'); return 'yok'; }
  const s = g.s, y = g.n, ayni = () => g.s === s && g.n === y; g.bek = true; g.r = null;
  const sure = setTimeout(() => { if (g.bek && ayni()) { g.bek = false; g.r = { hata: true }; ciz(true); } }, 15000);
  V.bul(s, n).then(r => { if (ayni()) g.r = r; }, () => { if (ayni()) g.r = { hata: true }; }).finally(() => { clearTimeout(sure); if (ayni()) g.bek = false; document.activeElement?.blur(); ciz(true); $('g-alt')?.scrollIntoView({ block: 'end' }); }); return 'kal';
};
OA.bagla = () => { const g = O.giris; if (!navigator.onLine) { haber('İnternet yok, bağlanınca yeniden dene'); return 'yok'; } if (g.bag) return 'yok'; g.bek = g.bag = true; const sure = setTimeout(() => { if (g.bag) haber('İnternet yavaş, bekleniyor…'); }, 8000);
  V.bagla(g.r.o).then(() => { O.ekran = 'ana'; haber('Hoş geldin! Bu telefon artık sana ait.'); g.r = null; }, e => { g.r = e.code === 'permission-denied' ? { dolu: true } : { hata: true }; }).finally(() => { clearTimeout(sure); g.bek = g.bag = false; ciz(); }); return 'kal'; };
OE.baslamadi = () => { const o = V.ben(); return bekle('Hoş geldin ' + esc(o.ad), `${o.sinif} · ${o.no}`, `<div class="k yes"><h2>${Date.now() < gunBasi('2027-01-04') ? 'İlk içerik 4 Ocak Pazartesi açılacak' : 'İçerikler yakında açılacak'}</h2><p>Küçük ağacın seni bekliyor.</p></div>`); };

// Öğretmen
const HG = { e: '', s: '', y: '', bek: false };
HE.hocagiris = () => `<div class="yer">${agacResim(12, '')}</div><div class="ic"><h1>Öğretmen girişi</h1><form id="h-giris" style="display:grid;gap:14px"><label>E-posta<input id="h-e" type="email" autocomplete="username" value="${esc(HG.e)}"></label><label>Şifre<input id="h-s" type="password" autocomplete="current-password" value="${esc(HG.s)}"></label>${HG.y ? `<p class="yok"><b>${HG.y}</b></p>` : ''}<button class="b h">${HG.bek ? 'Giriliyor…' : 'Giriş yap'}</button></form><button class="b bos" data-h="unuttum">Şifremi unuttum</button></div>`;
HA.unuttum = () => { const e = $('h-e').value; if (!e) { haber('Önce e-postanızı yazın'); return 'yok'; } HG.e = e; V.sifreUnuttum(e).then(() => haber('Şifre yenileme e-postası gönderildi'), () => haber('Gönderilemedi')); return 'yok'; };
HE.yukleniyor = () => bekle('Öğretmen ekranı', 'Açılıyor…');
HE.izinyok = () => V.durum().hata !== 'permission-denied' ? bekle('Bilgiler şu an alınamadı', 'Birazdan yeniden deneyin.', '<button class="b" data-h="yenile">Yeniden dene</button>') : bekle('Bilgiler açılamadı', 'Bu hesap öğretmen hesabı değil ya da güvenlik kuralları henüz yayımlanmadı.', '<button class="b bos" data-h="cik">Çıkış yap</button>');
HE.baslamadi = () => ogrUst('Sınıflar', 'Henüz içerik açılmadı') + `<div class="ic"><div class="k yes"><h2>${ROSTER.length} öğrenci kayıtlı</h2><p>İçerikler açılınca sınıflar burada görünür.</p></div>${SINIFLAR.map(s => { const l = ROSTER.filter(o => o.sinif === s); return `<div class="sat"><span><b>${s}</b><small>${l.length} öğrenci</small></span><span class="ok">${l.filter(o => V.bagli(o.id)).length} telefon bağlı</span></div>`; }).join('')}</div>`;
HA.cik = () => { L.m = ''; L.l = null; V.hocaCik(); return 'yok'; };
const L = { s: '9-A', m: '', l: null, cik: null, bek: false };
// "1  123  AHMET CAN YILMAZ  Erkek" → 123, A.C.Y. — tam ad telefonda kalır, veritabanına yalnızca baş harfler gider
const coz = (m, s) => {
  const g = new Map(), cift = new Set(); let bekle = 0;
  for (const r0 of m.normalize('NFC').split('\n')) {
    const r = r0.trim(), yil = /sınıf|şube|sayısı|öğretim|eğitim|toplam|listesi/i.test(r.toLocaleLowerCase('tr'));
    if (!r || yil) { if (yil) bekle = 0; continue; }
    const ilk = r.search(/\p{L}/u), sayi = x => (x.match(/(?<![\d./-])\d{1,6}(?![\d./]|-\d)/g) || []).map(Number).filter(Boolean);
    const on = sayi(ilk < 0 ? r : r.slice(0, ilk));
    if (ilk < 0) { if (on.length) bekle = on[1] || on[0]; continue; }
    const son = r.slice(ilk).match(/^[^\d]+(\d{1,6})$/);
    const no = on[1] || on[0] || (son ? +son[1] : 0) || bekle; bekle = 0;
    let k = r.slice(ilk).split(/\d/)[0].split(/[^\p{L}]+/u).filter(Boolean);
    if (k.length > 2 && /^(erkek|kız|kiz|e|k)$/.test(k.at(-1).toLocaleLowerCase('tr'))) k.pop();
    if (!no || !k.length || /^(no|ad|adı|sıra|s|öğrenci|okul|numara)$/.test(k[0].toLocaleLowerCase('tr')) && !on.length) continue;
    if (g.has(no)) cift.add(no);
    g.set(no, { id: `${s}-${no}`, no: String(no), ad: k.slice(0, 4).map(x => x[0].toLocaleUpperCase('tr') + '.').join('') });
  }
  const l = [...g.values()].sort((a, b) => a.no - b.no); l.cift = [...cift]; return l;
};
HE.ogrenciler = () => {
  const v = ROSTER.filter(o => o.sinif === L.s), y = L.l;
  return ogrUst('Öğrenciler', `${ROSTER.length} öğrenci kayıtlı`) + `<div class="ic"><label>Sınıf<select id="l-s" ${L.bek ? "disabled" : ""}>${SINIFLAR.map(s => `<option value="${s}" ${s === L.s ? 'selected' : ''}>${s} (${ROSTER.filter(o => o.sinif === s).length})</option>`).join('')}</select></label>
  ${y ? `<div class="k sari"><h2>${L.s}: ${y.length} öğrenci</h2><p>Numaraları ve baş harfleri kontrol edin.</p>${y.cift.length ? `<p class="yok"><b>Birden çok yazılan numara: ${y.cift.join(', ')}</b></p>` : ''}<div class="cip">${y.map(o => `<span style="background:#fff;padding:6px 10px;border-radius:10px">${o.no} · ${o.ad}</span>`).join('')}</div><button class="b h" data-h="lkaydet">${L.bek ? 'Kaydediliyor…' : 'Doğru, kaydet'}</button><button class="b bos" data-h="lduzelt">Düzelt</button></div>`
  : `<label>Listeyi yapıştırın<textarea id="l-m" rows="6" placeholder="123 Ahmet Yılmaz&#10;124 Ayşe Demir">${esc(L.m)}</textarea></label><p class="kuc">Her satırda numara ve ad olsun. Öğrenci ancak siz kaydedince girebilir. Tam adlar bu telefondan çıkmaz, yalnızca baş harfler kaydedilir.</p><button class="b h" data-h="loku">Devam et (sonra kaydet)</button>`}
  <h2>${L.s} kayıtlı: ${v.length}</h2><div>${v.map(o => `<div class="sat"><span><b>${o.no} · ${esc(o.ad)}</b><small>${V.bagli(o.id) ? 'Telefonu bağlı' : 'Telefon bağlamadı'}</small></span><span class="ikili">${V.bagli(o.id) ? `<button class="b bos" data-h="lsifir" data-v="${o.id}">${L.sif === o.id ? 'Emin misiniz?' : 'Sıfırla'}</button>` : ''}<button class="b bos" data-h="lcikar" data-v="${o.id}">${L.cik === o.id ? 'Emin misiniz?' : 'Çıkar'}</button></span></div>`).join('') || '<p>Bu sınıfta kayıtlı öğrenci yok.</p>'}</div><p class="kuc"><b>Sıfırla:</b> öğrenci yeni telefonundan girebilir, yaptıkları silinmez. <b>Çıkar:</b> öğrenci yaptıklarıyla birlikte silinir.</p><button class="b bos" data-h="cik">Çıkış yap</button></div>`;
};
HA.loku = () => { L.m = $('l-m').value; const l = coz(L.m, L.s); if (!l.length) { haber('Numara ve ad bulunamadı'); return 'yok'; } L.l = l; };
HA.lduzelt = () => { if (L.bek) return 'yok'; L.l = null; };
HA.lkaydet = () => { if (L.bek) return 'yok'; if (!navigator.onLine) { haber('İnternet yok, bağlanınca kaydedin'); return 'yok'; } L.bek = true; const n = L.l.length; V.listeYaz(L.l).then(() => { L.l = null; L.m = ''; haber(n + ' öğrenci kaydedildi'); }, () => haber('Kaydedilemedi')).finally(() => { L.bek = false; ciz(); }); return 'kal'; };
HA.lcikar = v => { if (L.cik !== v) { L.cik = v; L.sif = null; return 'kal'; } L.cik = null; V.cikar(v).then(() => haber('Çıkarıldı'), () => haber('Çıkarılamadı')); return 'kal'; };
// İçerik açılmadan rapor boş yüzdelerle görünmesin
const raporTam = HE.rapor;
HE.rapor = () => ICERIK.length ? raporTam() : ogrUst('Rapor', 'Henüz içerik açılmadı') + `<div class="ic"><div class="k yes"><h2>Rapor ilk içerikle başlayacak</h2><p>İlk içerik açılınca sınıf sınıf tamamlama oranları burada görünür. ${ROSTER.length} öğrenci kayıtlı.</p></div></div>`;
HA.yenile = OA.yenile;
HA.lsifir = v => { if (L.sif !== v) { L.sif = v; L.cik = null; return 'kal'; } L.sif = null; V.sifirla(v); haber('Telefon sıfırlandı'); return 'kal'; };

// Bildirim: öğrenci bir kez izin verir, yeni içerik gelince telefonuna haber düşer
const ACIK_ANAHTAR = 'BP9qOydBjoHJQ8UJwahT38fzjb4sZaWcNM-kNGxsmmeamG5hk8-1Au1ZJQxHNKhvb-780oO2HAkfp9HcAVBuJ9I';
const B = { var: 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator, bek: false, hata: false };
const aboneOl = async () => {
  const k = await navigator.serviceWorker.ready, a = await k.pushManager.getSubscription() || await k.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: ACIK_ANAHTAR });
  await V.abone(JSON.stringify(a)); B.hata = false;
};
const bildirimKart = () => !B.var ? '' : Notification.permission === 'default' || B.hata ? `<div class="k mavi"><h2>Bildirimleri aç</h2><p>Yeni içerik ve duyuru gelince telefonuna haber gelsin.</p><button class="b" data-a="bildirim">${B.bek ? 'Açılıyor…' : 'Bildirimleri aç'}</button></div>`
  : Notification.permission === 'denied' ? '<p class="kuc">Bildirimler kapalı. Telefonunun ayarlarından Değerler için açabilirsin.</p>' : '';
OA.bildirim = () => {
  if (B.bek) return 'yok'; B.bek = true;
  Notification.requestPermission().then(async i => { if (i === 'granted') { await aboneOl(); haber('Bildirimler açıldı'); } else haber('Bildirimler açılmadı'); }).catch(() => { B.hata = true; haber('Açılamadı, internetini kontrol edip yeniden dene'); }).finally(() => { B.bek = false; ciz(true); });
  return 'kal';
};
OE.baslamadi = (f => () => f().replace(/<\/div>$/, bildirimKart() + '</div>'))(OE.baslamadi);

// Öğretmen haftanın içeriğini okur; düğme yoktur, hiçbir şey işaretlenmez
const HI = { h: null };
HE.icerik = () => {
  const ws = HAFTALAR.filter(w => ICERIK.some(c => c.hafta === w.id)), w = ws.find(x => x.id === HI.h) || ws.at(-1);
  if (!w) return ogrUst('İçerik', 'Henüz içerik açılmadı') + '<div class="ic"><p>İçerik açılınca burada okuyabilirsiniz.</p></div>';
  return `<div class="pano">${ogrUst('İçerik', `${w.ad} · ${w.deger}`)}<div class="ic">${ws.length > 1 ? `<label>Hangi hafta?<select id="k-h">${ws.map(x => `<option value="${x.id}" ${x === w ? 'selected' : ''}>${x.ad} · ${x.deger}</option>`).join('')}</select></label>` : ''}
  ${haftaTam(w)}</div></div>`;
};
