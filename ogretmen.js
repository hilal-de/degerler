const H = { ekran: 'sinif', s: null, o: null, c: null, mesaj: false, emin: false };
const DURUM = { metin: 'Okudu', pano: 'İnceledi', soru: 'Yaptı', gorev: 'Yaptı', test: 'Bitirdi', duyuru: 'Gördü' };
const tar = t => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(t);
const icAd = c => c.tur === 'soru' ? 'Gizli soru: ' + c.ad : c.ad;
// "İki iş birden": haftanın metni (ya da testi) ve gizli sorusu birlikte
const ciftler = () => HAFTALAR.filter(w => ikiIs(w.id).length && V.acik({ hafta: w.id })).map(w => ({ id: 'iki-' + w.id, hafta: w.id, tur: 'iki', ad: (x => x[0].toLocaleUpperCase('tr') + x.slice(1))(ikiIs(w.id).map(c => IS_AD[c.tur]).join(' + ')) }));
const dAl = (o, c) => c.tur === 'iki' ? ikiAl(o, c.hafta) : V.al(o, c);
const secC = () => { const a = [...ciftler(), ...acikIcerik()], z = ciftler(); return a.find(c => c.id === H.c) || z.find(c => c.hafta === V.buHafta().id) || z.at(-1); };
const yuz = (a, b) => b ? Math.round(a / b * 100) : 0;
const icSec = c => `<label>Hangi içerik?<select id="h-c">${[...ciftler().reverse(), ...acikIcerik()].map(x => `<option value="${x.id}" ${x === c ? 'selected' : ''}>${V.hafta(x).ad} · ${x.tur === 'iki' ? 'Haftanın işleri' : TURAD[x.tur] + ': ' + x.ad}</option>`).join('')}</select></label>`;
// Rapor dönemi: bir ay ya da bütün yıl. Eski aylar silinmez, buradan seçilir.
const RA = { ay: null };
const ayOf = w => w.ay || w.bas.slice(0, 7);
const ayAd = (a, y = true) => new Intl.DateTimeFormat('tr-TR', y ? { month: 'long', year: 'numeric' } : { month: 'long' }).format(new Date(a + '-15T12:00:00'));
const aylar = () => [...new Set(HAFTALAR.filter(w => V.acik({ hafta: w.id }) && ICERIK.some(c => c.hafta === w.id)).map(ayOf))].sort();
const donem = () => {
  const l = aylar(), ay = RA.ay === 'yil' ? 'yil' : l.includes(RA.ay) ? RA.ay : l.at(-1), sec = ay === 'yil' ? l : [ay];
  const hs = HAFTALAR.filter(w => sec.includes(ayOf(w)) && V.acik({ hafta: w.id }) && ICERIK.some(c => c.hafta === w.id)), a = acikIcerik().filter(c => hs.some(w => w.id === c.hafta));
  return { ay, l, hs, a, ad: ay === 'yil' ? 'Bütün yıl' : ayAd(ay), dosya: ay === 'yil' ? 'butun-yil' : ay };
};
const sayim = (os, a) => os.reduce((s, o) => s + a.filter(c => V.al(o, c)).length, 0);
const oran = (os, a) => yuz(sayim(os, a), os.length * a.length);
const cubuk = l => l.map(([ad, y, ek]) => `<div><div class="cs"><span>${ad}</span><span>%${y}${ek ? ` <small>${ek}</small>` : ''}</span></div><div class="cub"><i style="width:${y}%"></i></div></div>`).join('');
const sutun = l => `<div class="sutun" role="img" aria-label="${l.map(([a, y]) => a + ' yüzde ' + y).join(', ')}">${l.map(([a, y]) => `<div><b>%${y}</b><span><i style="height:${Math.max(y, 1)}%"></i></span><small>${a}</small></div>`).join('')}</div>`;
const grafik = d => d.ay === 'yil' ? ['Aylara göre tamamlama', sutun(d.l.map(m => [ayAd(m, false), oran(ROSTER, d.a.filter(c => ayOf(V.hafta(c)) === m))]))] : ['Haftalara göre tamamlama', sutun(d.hs.map(w => [w.ad, oran(ROSTER, d.a.filter(c => c.hafta === w.id))]))];
const turAd = c => c.tur === 'soru' ? 'Gizli soru: ' + c.ad : TURAD[c.tur] + ': ' + c.ad;
const yapan = c => { const n = ROSTER.filter(o => V.al(o, c)).length; return [n, yuz(n, ROSTER.length)]; };
// Haftanın içeriğinin tamamı, öğretmenin okuması ve rapor için
const haftaTam = w => {
  const l = ICERIK.filter(c => c.hafta === w.id), t = x => l.filter(c => c.tur === x), YER = { kagit: 'resmin altında', raptiye: 'kıssanın raptiyesinde', kose: 'kıssanın kıvrık köşesinde' };
  const sec = (c, d) => `<ul>${c.map((x, i) => `<li>${x}${i === d ? ' <b class="ok">✓ doğru cevap</b>' : ''}</li>`).join('')}</ul>`;
  return t('pano').map(p => `<div class="not a"><span class="kay">Pano · ${p.soz.tur}</span><blockquote>${p.soz.metin}</blockquote><span class="kay">${p.soz.kaynak}</span></div><div class="not c">${resim(p.resim)}<h3>${p.resimAd}</h3></div><div class="not e"><span class="kay">Pano · Kıssa</span><h2>${p.kissa.ad}</h2><p>${p.kissa.metin}</p><span class="kay">${p.kissa.kaynak}</span></div>${p.liste ? `<div class="not a"><span class="kay">Pano</span><h2>${p.liste.ad}</h2><ul>${p.liste.m.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}`).join('')
    + t('soru').map(c => `<div class="not" style="background:#ffdbe4"><span class="kay">Gizli soru · panoda ${YER[c.yer] || ''}</span><h2>${c.ad}</h2>${sec(c.sec)}<p>Doğru ya da yanlış cevap yok.</p></div>`).join('')
    + t('metin').map(c => `<div class="not"><span class="kay">Metin · ${c.sure}</span><h2>${c.ad}</h2>${c.p.map(x => `<p>${x}</p>`).join('')}</div>`).join('')
    + t('gorev').map(c => `<div class="not a"><span class="kay">Görev</span><h2>${c.ad}</h2><p>${c.metin}</p><p>Düğmeler: <b>${c.evet}</b> / <b>Henüz değil</b></p></div>`).join('')
    + t('duyuru').map(c => `<div class="not d"><span class="kay">Duyuru</span><h2>${c.ad}</h2><p>${c.metin}</p></div>`).join('')
    + t('test').map(c => `<div class="not"><span class="kay">Test</span><h2>${c.ad}</h2>${c.soru.map((q, i) => `<h3>${i + 1}. ${q.s}</h3>${sec(q.c, q.d)}`).join('')}</div>`).join('');
};
const testSonuc = a => a.filter(c => c.tur === 'test').map(ts => { const tp = ROSTER.map(o => V.al(o, ts)).filter(k => k?.puan !== undefined); return `<p><b>${ts.ad}:</b> ${tp.length ? `${tp.length} öğrenci bitirdi, ortalama ${ts.soru.length} soruda ${(tp.reduce((s, k) => s + k.puan, 0) / tp.length).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} doğru.` : 'Henüz bitiren yok.'}</p>`; }).join('');
const raporMetni = () => {
  const { a, ay, l } = donem(), n = t => a.filter(c => c.tur === t).length, tt = [['metin', 'metin'], ['pano', 'pano'], ['soru', 'gizli soru'], ['gorev', 'görev'], ['test', 'test'], ['duyuru', 'duyuru']].filter(([k]) => n(k)).map(([k, x]) => n(k) + ' ' + x);
  const d = [...new Set(a.map(c => V.hafta(c).deger.toLocaleLowerCase('tr')))], kim = SINIFLAR.filter(s => ROSTER.some(o => o.sinif === s)).length;
  const ne = ay !== 'yil' ? ayAd(ay, false) + ' ayında' : l.length > 1 ? `${ayAd(l[0])} - ${ayAd(l.at(-1))} döneminde` : ayAd(l[0], false) + ' ayında';
  return `${ne} ${d.join(', ').replace(/, ([^,]*)$/, ' ve $1')} ${d.length > 1 ? 'değerleri' : 'değeri'} işlendi. GCAMTAL DEĞERLER uygulamasında ${tt.join(', ')} paylaşıldı. ${kim} sınıftan ${ROSTER.length} öğrencinin genel tamamlama oranı %${oran(ROSTER, a)} oldu. Görev cevapları öğrencilerin kendi beyanıdır.`;
};
let sonGiris = 0;
const yeniler = () => ROSTER.flatMap(o => ciftler().map(c => ({ o, c, k: dAl(o, c) }))).filter(x => x.k && !x.k.elle && x.k.t > sonGiris).sort((a, b) => b.k.t - a.k.t);
const HE = {
  sinif() {
    const c = secC(), yn = yeniler(), kisi = new Set(yn.map(x => x.o.id)).size;
    return ogrUst('Sınıflar', `${V.hafta(c).ad} · ${V.hafta(c).deger}`) + `<div class="ic"><div class="k sari"><h2>${kisi ? kisi + ' öğrenci haftanın işlerini bitirdi' : 'Yeni yapan yok'}</h2><p>Son girişinizden beri (${tar(sonGiris)})</p>${kisi ? '<button class="b h" data-h="git" data-v="yeni">Kimler yaptı?</button>' : ''}</div>${icSec(c)}${SINIFLAR.map((s, i) => { const l = ROSTER.filter(o => o.sinif === s), y = l.filter(o => dAl(o, c)).length, d = s.split('-')[0]; return `${i && SINIFLAR[i - 1].split('-')[0] === d ? '' : `<h3 style="margin-top:6px">${d}. sınıflar</h3>`}<button class="k yes sinif" data-h="sinifac" data-v="${s}"><div><h1>${s}</h1><b><span class="ok">${y} yaptı</span> · <span class="yok">${l.length - y} yapmadı</span></b></div><div class="cub"><i style="width:${yuz(y, l.length)}%"></i></div></button>`; }).join('')}<p class="kuc">Bir sınıfa dokun, öğrencileri gör.</p></div>`;
  },
  yeni() {
    const yn = yeniler();
    return `<div class="ust"><button class="geri" data-h="git" data-v="sinif">‹ Sınıflar</button><h1>Yeni yapanlar</h1><p>Son girişinizden beri</p></div><div class="ic">${SINIFLAR.map(s => { const l = yn.filter(x => x.o.sinif === s); return l.length ? `<div><h2>${s} <span class="kuc">${l.length} yeni</span></h2>${l.map(x => `<button class="sat" data-h="ogr" data-v="${x.o.id}"><span><b>${x.o.no} · ${x.o.ad}</b><small>${V.hafta(x.c).ad} · ${icAd(x.c)}</small></span><span class="ok">Yaptı<small>${tar(x.k.t)}</small></span></button>`).join('')}</div>` : ''; }).join('') || '<p>Yeni yapan yok.</p>'}</div>`;
  },
  liste() {
    const c = secC(), l = ROSTER.filter(o => o.sinif === H.s).map(o => [o, dAl(o, c)]), y = l.filter(x => !x[1]), g = l.filter(x => x[1]?.gec), e = l.filter(x => x[1] && !x[1].gec);
    const cip = (a, k) => `<div class="cip">${a.map(([o]) => `<button class="${k}" data-h="ogr" data-v="${o.id}">${o.no} · ${o.ad}</button>`).join('')}</div>`;
    const ms = `${H.s} sınıfından ${y.length} kişi ${c.tur === 'iki' ? 'haftanın işlerini (' + c.ad.toLocaleLowerCase('tr') + ')' : '“' + (c.tur === 'soru' ? 'Panodaki gizli soru' : c.ad) + '” içeriğini'} henüz tamamlamadı. GCAMTAL DEĞERLER uygulamasından tamamlayabilirsiniz.`;
    return `<div class="ust"><button class="geri" data-h="git" data-v="sinif">‹ Sınıflar</button><h1>${H.s}</h1><p>${icAd(c)}</p></div><div class="ic">${icSec(c)}<h2 class="yok">Yapmayanlar: ${y.length}</h2>${y.length ? cip(y, 'y') + (H.mesaj ? `<label>Sınıf grubuna mesaj<textarea id="h-m" readonly>${esc(ms)}</textarea></label><button class="b h" data-h="kopya" data-v="h-m">Mesajı kopyala</button>` : '<button class="b bos" data-h="mesaj">Hatırlatma mesajı hazırla</button>') : l.length ? '<p>Bu içeriği herkes tamamladı.</p>' : '<p>Bu sınıfta kayıtlı öğrenci yok.</p>'}${g.length ? `<h2 class="gec">Geç yapanlar: ${g.length}</h2>${cip(g, 'l')}` : ''}<h2 class="ok">Yapanlar: ${e.length}</h2>${cip(e, 'e')}</div>`;
  },
  ogr() {
    const o = V.ogr(H.o), a = acikIcerik(), n = a.filter(c => V.al(o, c)).length;
    return `<div class="ust"><button class="geri" data-h="git" data-v="liste">‹ ${o.sinif}</button><h1>${o.no} · ${o.ad}</h1><p>${V.bagli(o.id) ? 'Telefonu bağlı' : 'Henüz telefon bağlamadı'}</p></div><div class="ic"><h2>${a.length} içerikten ${n} tanesi tamam</h2><div>${a.map(c => { const k = V.al(o, c); return `<div class="sat"><span><b>${icAd(c)}</b><small>${k ? (k.elle ? 'Siz işaretlediniz · ' : '') + tar(k.t) + (k.puan !== undefined ? ` · 5 soruda ${k.puan} doğru` : '') : TURAD[c.tur]}</small></span>${k ? k.elle ? `<button class="b bos" style="width:auto" data-h="elle" data-v="${c.id}">Geri al</button>` : `<span class="${k.gec ? 'gec' : 'ok'}">✓ ${DURUM[c.tur]}${k.gec ? ' (geç)' : ''}</span>` : `<button class="b bos" style="width:auto" data-h="elle" data-v="${c.id}">Elle işaretle</button>`}</div>`; }).join('')}</div>${V.bagli(o.id) ? `<div class="k sari"><h3>Telefonu değişti mi?</h3><p>Sıfırlarsanız öğrenci yeni telefonundan girebilir. Yaptıkları silinmez.</p><button class="b h" data-h="sifirla">${H.emin ? 'Emin misiniz? Evet, sıfırla' : 'Telefonu sıfırla'}</button></div>` : ''}</div>`;
  },
  etkinlik() {
    return ogrUst('Etkinlik', 'Katılmak isteyenler') + `<div class="ic">${ETKINLIK.map(e => { const l = ROSTER.filter(o => V.ister(o.id, e.id)); return `<div class="k sari"><h2>${e.ad}</h2><p>${l.length} öğrenci katılmak istiyor. Veli izni ayrıca kâğıtla alınır.</p><div class="cip">${l.map(o => `<button class="l" style="background:#fff" data-h="ogr" data-v="${o.id}">${o.sinif} · ${o.no}</button>`).join('')}</div></div>`; }).join('') || '<div class="k yes"><h2>Şu an etkinlik yok</h2><p>Etkinlik eklenince katılmak isteyenler burada görünür.</p></div>'}</div>`;
  },
  rapor() {
    const d = donem(), { a } = d, [gb, g] = grafik(d), ts = testSonuc(a), dolu = SINIFLAR.filter(s => ROSTER.some(o => o.sinif === s));
    return ogrUst(d.ad + ' raporu', 'Bugüne kadar açılan içerikler') + `<div class="ic"><label>Hangi dönem?<select id="r-ay">${d.l.map(m => `<option value="${m}" ${m === d.ay ? 'selected' : ''}>${ayAd(m)}</option>`).join('')}<option value="yil" ${d.ay === 'yil' ? 'selected' : ''}>Bütün yıl</option></select></label>
    <div class="uc"><div><b>${a.length}</b>içerik</div><div><b>${ROSTER.length}</b>öğrenci</div><div><b>%${oran(ROSTER, a)}</b>tamamlama</div></div>
    <h2>${gb}</h2>${g}<h2>Sınıflara göre tamamlama</h2>${dolu.length ? cubuk(dolu.map(s => [s, oran(ROSTER.filter(o => o.sinif === s), a)])) : '<p>Kayıtlı öğrenci yok.</p>'}
    <h2>Paylaşılan içerikler</h2>${[...d.hs].reverse().map(w => { const pn = ICERIK.find(c => c.hafta === w.id && c.tur === 'pano'); return `<div class="k yes"><span class="et">${w.ad}</span><h2>${w.deger}</h2>${pn ? resim(pn.resim) : ''}${cubuk(a.filter(c => c.hafta === w.id).map(c => [turAd(c), yapan(c)[1], yapan(c)[0] + ' kişi']))}<details><summary>İçeriğin tamamını oku</summary><div class="tam">${haftaTam(w)}</div></details></div>`; }).join('')}
    ${ts ? `<div class="k mavi"><h3>Test sonucu</h3>${ts}</div>` : ''}<div class="k sari"><label>Faaliyet raporu metni<textarea id="h-r" readonly>${esc(raporMetni())}</textarea></label><button class="b h" data-h="kopya" data-v="h-r">Metni kopyala</button><button class="b bos" data-h="indir">${d.ad} raporunu indir</button><p class="kuc">İndirilen raporda grafikler, içeriklerin tamamı ve sınıf listeleri bulunur.</p></div></div>`;
  },
};
// İndirilen rapor: telefonda ve bilgisayarda açılan tek sayfa
const raporSayfasi = () => {
  const d = donem(), { a } = d, [gb, g] = grafik(d), tr = (h, e = 'td') => `<tr>${h.map(x => `<${e}>${x}</${e}>`).join('')}</tr>`, dolu = SINIFLAR.filter(s => ROSTER.some(o => o.sinif === s));
  const sinif = dolu.map(s => `<section><h2>${s}</h2><table>${tr(['No', 'Ad', 'Tamam', 'Yapmadıkları'], 'th')}${ROSTER.filter(o => o.sinif === s).map(o => { const e = a.filter(c => !V.al(o, c)); return tr([o.no, esc(o.ad), `${a.length - e.length}/${a.length}`, e.map(c => esc(c.tur === 'soru' ? 'Gizli soru (' + V.hafta(c).ad + ')' : c.ad)).join(', ') || 'Yok']); }).join('')}</table></section>`).join('');
  const hafta = d.hs.map(w => `<section><h2>${w.ad} · ${w.deger}</h2>${cubuk(a.filter(c => c.hafta === w.id).map(c => [turAd(c), yapan(c)[1], yapan(c)[0] + ' kişi']))}<div class="tam">${haftaTam(w)}</div></section>`).join('');
  return `<!DOCTYPE html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>GCAMTAL DEĞERLER · ${d.ad} raporu</title><style>*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:15px/1.5 system-ui,sans-serif;max-width:800px;margin:auto;padding:16px;color:#15351f}h1,h2{color:#1f6b2e}table{border-collapse:collapse;width:100%}td,th{border:1px solid #b9cfbb;padding:5px 7px;text-align:left;vertical-align:top}tr,.not,.sutun{break-inside:avoid}h2{margin:26px 0 8px;break-after:avoid}.cs{display:flex;justify-content:space-between;gap:12px;font-weight:700;margin-top:8px}.cs small{font-weight:400}.cub{height:12px;border-radius:6px;background:#f5cdb0;overflow:hidden}.cub i{display:block;height:100%;background:#1f6b2e}.sutun{display:flex;gap:10px;align-items:end;max-width:520px}.sutun div{flex:1;text-align:center}.sutun span{display:flex;align-items:end;height:150px;background:#eef7ec;border-radius:8px;overflow:hidden}.sutun i{display:block;width:100%;background:#1f6b2e}.sutun small{display:block}.tam{display:grid;gap:10px;margin-top:14px}.not{border:1px solid #b9cfbb;border-radius:10px;padding:10px 14px}.not h2,.not h3{margin:4px 0;font-size:17px}.not p{margin:6px 0}.not blockquote{margin:4px 0;font-size:18px;font-weight:700}.not svg{width:100%;max-width:420px;display:block}.kay{font-size:13px;color:#4c6653}@media print{section{break-before:page}}</style><h1>GCAMTAL DEĞERLER: ${d.ad} raporu</h1><p>Rapor tarihi: ${tar(V.simdi())}.${V.canli ? '' : ' <b>Deneme verisidir, öğrenciler uydurmadır.</b>'}</p><p>${esc(raporMetni())}</p><h2>${gb}</h2>${g}<h2>Sınıflara göre tamamlama</h2>${cubuk(dolu.map(s => { const l = ROSTER.filter(o => o.sinif === s); return [s, oran(l, a), l.length + ' öğrenci']; }))}${testSonuc(a) ? '<h2>Test sonucu</h2>' + testSonuc(a) : ''}${hafta}${sinif}</html>`;
};
const indirici = window.claude?.use?.('downloads');
const HA = {
  indir: () => {
    const ad = `GCAMTAL-Degerler-${donem().dosya}-raporu.html`, sayfa = new Blob([raporSayfasi()], { type: 'text/html' });
    (async () => {
      try {
        if (window.claude?.use) { // deneme bağlantısı
          const d = await indirici;
          if (!d) return haber('Bu görünümde indirilemiyor');
          await d.save({ filename: ad, data: sayfa });
        } else {
          const u = URL.createObjectURL(sayfa), l = document.createElement('a'); l.href = u; l.download = ad; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000);
        }
        haber('Rapor indirildi');
      } catch { haber('Rapor indirilmedi'); }
    })();
    return 'yok';
  },
  git: v => { H.ekran = v; H.mesaj = H.emin = false; },
  sinifac: v => { H.s = v; H.ekran = 'liste'; H.mesaj = false; },
  ogr: v => { H.o = v; H.s = V.ogr(v).sinif; H.ekran = 'ogr'; H.emin = false; },
  mesaj: () => { H.mesaj = true; return 'kal'; },
  elle: v => { const k = V.al(V.ogr(H.o), ICERIK.find(c => c.id === v)); V.yaz(H.o, v, k ? null : { elle: true }); return 'kal'; },
  sifirla: () => { if (!H.emin) { H.emin = true; return 'kal'; } V.sifirla(H.o); H.emin = false; haber('Telefon sıfırlandı'); return 'kal'; },
  kopya: v => { const e = document.getElementById(v), yedek = () => { e.focus(); e.select(); haber('Metni seçtim, kopyalayabilirsiniz'); }; try { navigator.clipboard.writeText(e.value).then(() => haber('Kopyalandı'), yedek); } catch { yedek(); } return 'yok'; },
};
