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
OA.kur = () => { kurIstem?.prompt(); kurIstem = null; return 'yok'; };
OE.yukleniyor = () => bekle('GCAMTAL DEĞERLER', 'Açılıyor…');
OE.baglanti = () => bekle('Bağlantı kurulamadı', 'İnternetini kontrol edip yeniden dene.', '<button class="b" data-a="yenile">Yeniden dene</button>');
OA.yenile = () => { location.reload(); return 'yok'; };
OE.giris = () => {
  const g = O.giris, r = g.r;
  const alt = g.bek ? '<p>Bakılıyor…</p>' : r?.hata ? '<div class="k pem"><h3>Bağlantı kurulamadı</h3><p>İnternetini kontrol edip yeniden dene.</p></div>'
    : r?.yok ? '<div class="k pem"><h3>Bu sınıfta bu numara yok</h3><p>Sınıfını ve numaranı kontrol et.</p></div>'
    : r?.dolu ? '<div class="k pem"><h3>Bu numara başka bir telefonda açık</h3><p>Numaran buysa öğretmenine söyle, senin için sıfırlasın.</p></div>'
    : r?.o ? `<div class="k sari"><h2>${r.o.no} · ${esc(r.o.ad)} sen misin?</h2><p>Evet dersen bu telefon yalnızca senin için çalışır.</p><button class="b" data-a="bagla">Evet, benim</button></div>` : '';
  return `<div class="yer">${agacResim(12, '')}</div><div class="ic"><h1>GCAMTAL DEĞERLER</h1><div class="iki"><label>Sınıfın<select id="g-sinif">${SINIFLAR.map(s => `<option ${s === g.s ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label>Okul numaran<input id="g-no" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(g.n)}"></label></div>${r?.o ? '' : '<button class="b" data-a="bul">Numaramı bul</button>'}<div id="g-alt">${alt}</div></div>`;
};
OA.bul = () => {
  const g = O.giris, n = g.n.trim().replace(/^0+/, ''); if (!/^\d+$/.test(n)) { haber('Okul numaranı yaz'); return 'yok'; }
  g.bek = true; g.r = null; V.bul(g.s, n).then(r => g.r = r, () => g.r = { hata: true }).finally(() => { g.bek = false; ciz(true); }); return 'kal';
};
OA.bagla = () => { const g = O.giris; g.bek = true; V.bagla(g.r.o).then(() => { O.ekran = 'ana'; haber('Hoş geldin! Bu telefon artık sana ait.'); g.r = null; }, () => { g.r = { dolu: true }; }).finally(() => { g.bek = false; ciz(); }); return 'kal'; };
OE.baslamadi = () => { const o = V.ben(); return bekle('Hoş geldin ' + esc(o.ad), `${o.sinif} · ${o.no}`, '<div class="k yes"><h2>İlk içerik 4 Ocak Pazartesi açılacak</h2><p>Küçük ağacın seni bekliyor.</p></div>'); };

// Öğretmen
const HG = { e: '', y: '', bek: false };
HE.hocagiris = () => `<div class="yer">${agacResim(12, '')}</div><div class="ic"><h1>Öğretmen girişi</h1><form id="h-giris" style="display:grid;gap:14px"><label>E-posta<input id="h-e" type="email" autocomplete="username" value="${esc(HG.e)}"></label><label>Şifre<input id="h-s" type="password" autocomplete="current-password"></label>${HG.y ? `<p class="yok"><b>${HG.y}</b></p>` : ''}<button class="b h">${HG.bek ? 'Giriliyor…' : 'Giriş yap'}</button></form><button class="b bos" data-h="unuttum">Şifremi unuttum</button></div>`;
HA.unuttum = () => { const e = $('h-e').value; if (!e) { haber('Önce e-postanızı yazın'); return 'yok'; } HG.e = e; V.sifreUnuttum(e).then(() => haber('Şifre yenileme e-postası gönderildi'), () => haber('Gönderilemedi')); return 'yok'; };
HE.yukleniyor = () => bekle('Öğretmen ekranı', 'Açılıyor…');
HE.izinyok = () => bekle('Bilgiler açılamadı', 'Bu hesap öğretmen hesabı değil ya da güvenlik kuralları henüz yayımlanmadı.', '<button class="b bos" data-h="cik">Çıkış yap</button>');
HE.baslamadi = () => ogrUst('Sınıflar', 'Henüz içerik açılmadı') + `<div class="ic"><div class="k yes"><h2>${ROSTER.length} öğrenci kayıtlı</h2><p>İçerikler açılınca sınıflar burada görünür.</p></div>${SINIFLAR.map(s => { const l = ROSTER.filter(o => o.sinif === s); return `<div class="sat"><span><b>${s}</b><small>${l.length} öğrenci</small></span><span class="ok">${l.filter(o => V.bagli(o.id)).length} telefon bağlı</span></div>`; }).join('')}</div>`;
HA.cik = () => { V.hocaCik(); return 'yok'; };
const L = { s: '9-A', m: '', l: null, cik: null, bek: false };
// "1  123  AHMET CAN YILMAZ  Erkek" → 123, A.C.Y. — tam ad telefonda kalır, veritabanına yalnızca baş harfler gider
const coz = (m, s) => {
  const g = new Map();
  for (const r of m.split('\n')) {
    const n = (r.match(/(?<!\d)\d{1,6}(?!\d)/g) || []).map(Number).filter(Boolean), no = n[1] || n[0];
    const k = r.replace(/\b(erkek|kız|kiz)(?![\p{L}])/giu, ' ').split(/[^\p{L}]+/u).filter(x => x && !/^(ERKEK|KIZ|Kız)$/u.test(x));
    if (no && k.length) g.set(no, { id: `${s}-${no}`, no: String(no), ad: k.slice(0, 4).map(x => x[0].toLocaleUpperCase('tr') + '.').join('') });
  }
  return [...g.values()].sort((a, b) => a.no - b.no);
};
HE.ogrenciler = () => {
  const v = ROSTER.filter(o => o.sinif === L.s), y = L.l;
  return ogrUst('Öğrenciler', `${ROSTER.length} öğrenci kayıtlı`) + `<div class="ic"><label>Sınıf<select id="l-s">${SINIFLAR.map(s => `<option value="${s}" ${s === L.s ? 'selected' : ''}>${s} (${ROSTER.filter(o => o.sinif === s).length})</option>`).join('')}</select></label>
  ${y ? `<div class="k sari"><h2>${L.s}: ${y.length} öğrenci</h2><p>Numaraları ve baş harfleri kontrol edin.</p><div class="cip">${y.map(o => `<span style="background:#fff;padding:6px 10px;border-radius:10px">${o.no} · ${o.ad}</span>`).join('')}</div><button class="b h" data-h="lkaydet">${L.bek ? 'Kaydediliyor…' : 'Doğru, kaydet'}</button><button class="b bos" data-h="lduzelt">Düzelt</button></div>`
  : `<label>Listeyi yapıştırın<textarea id="l-m" rows="6" placeholder="123 Ahmet Yılmaz&#10;124 Ayşe Demir">${esc(L.m)}</textarea></label><p class="kuc">Her satırda numara ve ad olsun. Tam adlar bu telefondan çıkmaz, yalnızca baş harfler kaydedilir.</p><button class="b h" data-h="loku">Listeyi kontrol et</button>`}
  <h2>${L.s} kayıtlı: ${v.length}</h2><div>${v.map(o => `<div class="sat"><span><b>${o.no} · ${esc(o.ad)}</b><small>${V.bagli(o.id) ? 'Telefonu bağlı' : 'Telefon bağlamadı'}</small></span><button class="b bos" style="width:auto" data-h="lcikar" data-v="${o.id}">${L.cik === o.id ? 'Emin misiniz?' : 'Çıkar'}</button></div>`).join('') || '<p>Bu sınıfta kayıtlı öğrenci yok.</p>'}</div><p class="kuc">Çıkarılan öğrencinin yaptıkları da silinir.</p><button class="b bos" data-h="cik">Çıkış yap</button></div>`;
};
HA.loku = () => { L.m = $('l-m').value; const l = coz(L.m, L.s); if (!l.length) { haber('Numara ve ad bulunamadı'); return 'yok'; } L.l = l; };
HA.lduzelt = () => { L.l = null; };
HA.lkaydet = () => { if (L.bek) return 'yok'; L.bek = true; const n = L.l.length; V.listeYaz(L.l).then(() => { L.l = null; L.m = ''; haber(n + ' öğrenci kaydedildi'); }, () => haber('Kaydedilemedi')).finally(() => { L.bek = false; ciz(); }); return 'kal'; };
HA.lcikar = v => { if (L.cik !== v) { L.cik = v; return 'kal'; } L.cik = null; V.cikar(v).then(() => haber('Çıkarıldı'), () => haber('Çıkarılamadı')); return 'kal'; };
// İçerik açılmadan rapor boş yüzdelerle görünmesin
const raporTam = HE.rapor;
HE.rapor = () => ICERIK.length ? raporTam() : ogrUst('Ocak raporu', 'Henüz içerik açılmadı') + `<div class="ic"><div class="k yes"><h2>Rapor 4 Ocakta başlayacak</h2><p>İlk içerik açılınca sınıf sınıf tamamlama oranları burada görünür. ${ROSTER.length} öğrenci kayıtlı.</p></div></div>`;
