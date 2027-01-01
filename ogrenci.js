const TURAD = { metin: 'Metin', pano: 'Pano', soru: 'Gizli soru', gorev: 'Görev', test: 'Test', duyuru: 'Duyuru' };
const OK_AD = { metin: 'Okudum', pano: 'İnceledim', soru: 'Buldum', gorev: 'Yaptım', test: 'Bitirdim', duyuru: 'Gördüm' };
const O = { ekran: 'ana', id: null, sec: null, test: null, giris: { s: '9-A', n: '' }, uyari: '' };
// Haftanın işleri: metin (yoksa test) + gizli soru + o haftanın duyurusu. Hepsi bitince öğretmene "yaptı" düşer. Sonradan eklenen duyuruya ek: true yazılırsa işlere girmez.
const ikiIs = h => { const l = ICERIK.filter(c => c.hafta === h), q = l.find(c => c.tur === 'soru'), m = l.find(c => c.tur === 'metin') || l.find(c => c.tur === 'test'), d = l.find(c => c.tur === 'duyuru' && !c.ek); return q && m ? [m, q, d].filter(Boolean) : []; };
const IS_AD = { metin: 'metin', test: 'test', soru: 'gizli soru', duyuru: 'duyuru' };
const ikiAl = (o, h) => { const k = ikiIs(h).map(c => V.al(o, c)); return k.length && k.every(Boolean) ? { t: Math.max(...k.map(x => x.t)), gec: k.some(x => x.gec), elle: k.some(x => x.elle) } : null; };
// Duyuruyu görmek ağaç kazandırmaz; ağaç sayısı yalnızca bunlardan gelir
const AGACLI = ICERIK.filter(c => c.tur !== 'duyuru');
const acikIcerik = () => ICERIK.filter(V.acik);
const bit = (c, o = V.ben()) => V.al(o, c);
const dug = (c, yazi = OK_AD[c.tur], ek = '') => bit(c) ? `<button class="b" disabled>✓ ${yazi}</button>` : `<button class="b ${ek}" data-a="yap" data-v="${c.id}">${yazi}</button>`;
const ogrUst = (b, p) => `<div class="ust"><h1>${b}</h1><p>${p}</p></div>`;

const tik = b => `<svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30" style="flex:none"><circle cx="15" cy="15" r="13" fill="${b ? '#1f6b2e' : '#fff'}" stroke="${b ? '#1f6b2e' : '#8fb497'}" stroke-width="2.5"/>${b ? '<path d="M9 15.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`;
function ikiKart(w) {
  const l = ikiIs(w.id); if (!l.length) return '';
  const n = l.filter(c => bit(c)).length, ad = c => c.tur === 'soru' ? 'Gizli soruyu cevapla' : c.tur === 'duyuru' ? 'Duyuruyu gör' : c.tur === 'test' ? 'Testi bitir' : 'Metni oku';
  return `<div class="k iki-is ${n === l.length ? 'tamam' : ''}"><h2>${n === l.length ? V.bekliyor?.() ? 'Haftanın işleri tamam' : 'Öğretmenine bildirildi' : 'Haftanın işleri'}</h2>${l.map(c => `<div class="tik">${tik(bit(c))}<span>${ad(c)}</span><span class="gorunmez">${bit(c) ? 'tamam' : 'yapılmadı'}</span></div>`).join('')}<div class="tik son">${tik(n === l.length)}<span>${n === l.length ? V.bekliyor?.() ? 'İnternet gelince öğretmenine bildirilecek' : 'Öğretmenin yaptığını görüyor' : 'Hepsi bitince öğretmenine bildirilecek'}</span></div></div>`;
}
const bildir = id => { const c = ICERIK.find(x => x.id === id), is = ikiIs(c.hafta).some(x => x.id === id); if (is && ikiAl(V.ben(), c.hafta)) return V.bekliyor?.() ? 'Haftanın işleri tamam! İnternet gelince bildirilecek' : 'Haftanın işleri tamam! Öğretmenine bildirildi'; return c.tur === 'duyuru' ? 'Duyuruyu gördün' : 'Ağacın büyüdü, ormanına yeni bir ağaç dikildi'; };
const yeniDuyuru = () => acikIcerik().filter(c => c.tur === 'duyuru' && !bit(c)).length;
const panoSekme = e => { const n = yeniDuyuru(); return `<div class="psek">${[['pano', 'Haftanın panosu'], ['duyuru', 'Duyurular' + (n ? ` <i>${n}</i>` : '')]].map(([k, t]) => `<button data-a="git" data-v="${k}" ${k === e ? 'aria-current="page"' : ''}>${t}</button>`).join('')}</div>`; };
const duyuruKart = () => {
  const n = yeniDuyuru(), s = acikIcerik().filter(c => c.tur === 'duyuru' && !bit(c)).at(-1);
  if (s) return `<div class="k duyuru-kart"><span class="et">Duyuru</span><h2>${s.ad}</h2><p>${s.metin}</p><button class="b t" data-a="yap" data-v="${s.id}">Duyuruyu gördüm</button><button class="b bos" data-a="git" data-v="duyuru">Duyuru Panosu${n > 1 ? ` (${n} yeni)` : ''}</button></div>`;
  return `<button class="k duyuru-kart" data-a="git" data-v="duyuru"><span class="et">Duyuru Panosu</span><h2>${ETKINLIK.length ? ETKINLIK[0].ad : 'Yeni duyuru yok'}</h2><span class="et">Duyurulara bak ›</span></button>`;
};
const OE = {
  giris() {
    const o = ROSTER.find(x => x.sinif === O.giris.s && x.no === O.giris.n.trim());
    let alt = '';
    if (O.giris.n.trim().length >= 3) alt = !o ? `<div class="k pem"><h3>Bu sınıfta bu numara yok</h3><p>Sınıfını ve numaranı kontrol et.</p></div>`
      : V.dolu(o.id) ? `<div class="k pem"><h3>Bu numara başka bir telefonda açık</h3><p>Numaran buysa öğretmenine söyle, senin için sıfırlasın.</p></div>`
      : `<div class="k sari"><h2>${o.no} · ${o.ad} sen misin?</h2><p>Evet dersen bu telefon yalnızca senin için çalışır.</p><button class="b" data-a="bagla" data-v="${o.id}">Evet, benim</button></div>`;
    return `<div class="yer">${agacResim(12, '')}</div><div class="ic"><h1>GCAMTAL DEĞERLER</h1><div class="iki"><label>Sınıfın<select id="g-sinif">${SINIFLAR.map(s => `<option ${s === O.giris.s ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label>Okul numaran<input id="g-no" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(O.giris.n)}"></label></div><div id="g-alt"><p class="kuc" style="margin-bottom:12px">Denemede ${O.giris.s} numaraları ${ROSTER.find(x => x.sinif === O.giris.s).no} ile ${ROSTER.filter(x => x.sinif === O.giris.s).at(-1).no} arasında. Birini yazın.</p>${alt}</div></div>`;
  },
  ana() {
    const o = V.ben(), w = V.buHafta(), say = AGACLI.filter(c => bit(c)).length, hc = ICERIK.filter(c => c.hafta === w.id && V.acik(c));
    const eski = acikIcerik().filter(c => c.hafta !== w.id && c.tur !== 'duyuru' && !bit(c)), q = hc.find(c => c.tur === 'soru'), pn = hc.find(c => c.tur === 'pano');
    const satir = hc.filter(c => ['metin', 'gorev', 'test'].includes(c.tur)).map(c => `<button class="k ${c.tur === 'metin' ? 'sari' : c.tur === 'test' ? 'mavi' : 'yes'}" style="border:0;text-align:start" data-a="ac" data-v="${c.id}"><span class="et">${c.tur === 'metin' ? 'Yeni metin · ' + c.sure : c.tur === 'test' ? 'Test · 5 soru' : 'Haftanın görevi'}</span><h2>${c.ad}</h2><span class="et ${bit(c) ? 'ok' : 'yok'}">${bit(c) ? '✓ ' + OK_AD[c.tur] : c.tur === 'metin' ? 'Oku ›' : c.tur === 'test' ? 'Teste başla ›' : 'Göreve git ›'}</span></button>`).join('');
    return `<div class="yer">${agacResim(agacNo(say, TOPLAM), say ? 'Büyüyen ağacın' : 'Yeni dikilmiş küçük ağacın')}
    <div style="position:absolute;left:20px;right:20px;top:12px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 8px;margin-bottom:6px"><b style="font-weight:800;font-size:17px;white-space:nowrap">GCAMTAL DEĞERLER</b><span style="font-size:14px">${o.sinif} · ${o.no} · ${o.ad}</span></div>
    <span class="et">${w.tatil ? 'Bu hafta' : 'Haftanın değeri'} · ${w.ad}</span><h1>${w.deger}</h1></div>
    </div>
    <div class="ic"><div><h3>${say >= TOPLAM ? 'Ağacın kocaman oldu!' : say ? 'Ağacın büyüyor' : 'Küçük ağacın dikildi, büyütmek sende'}</h3><p class="kuc">Ocakta ${TOPLAM} içerikten ${say} tanesi tamam</p><div class="cub n" style="margin-top:8px"><i style="width:${say / TOPLAM * 100}%"></i></div></div>${w.tatil ? `<div class="k mavi"><h2>İyi tatiller!</h2><p>${eski.length ? 'Yeni içerik yok. Kaçırdıklarını tamamlayabilirsin.' : say >= TOPLAM ? 'Ocağın bütün içeriklerini tamamladın.' : 'Açılan bütün içerikleri tamamladın.'}</p></div>` : ''}${ikiKart(w)}${typeof bildirimKart === 'function' ? bildirimKart() : ''}${duyuruKart()}${satir}
    ${q ? `<div class="k pem"><h2 style="color:#6d1233">${bit(q) ? 'Gizli soruyu buldun ✓' : 'Panodaki gizli soruyu bul'}</h2><p>${bit(q) ? 'Haftaya soru başka bir yerde saklı olacak.' : 'Bu haftanın sorusu panoda bir yere saklandı. Dikkatli bak!'}</p>${bit(q) ? '' : '<button class="b p" data-a="git" data-v="pano">Panoda ara</button>'}</div>` : ''}
    ${pn ? `<button class="sat" data-a="git" data-v="pano"><span><b>${pn.ad}</b><small>${pn.soz.tur}, kıssa ve resim</small></span><span class="${bit(pn) ? 'ok' : 'yok'}">${bit(pn) ? '✓ İnceledim' : 'Panoyu aç ›'}</span></button>` : ''}
    ${eski.length ? `<button class="sat" data-a="git" data-v="icerik"><span><b>Kaçırdıkların</b><small>Geç de olsa ağacını büyütür</small></span><span class="gec">${eski.length} içerik ›</span></button>` : ''}</div>`;
  },
  metin(c) {
    return `<div class="ust" style="background:#c9ecf7;color:#15351f"><button class="geri" data-a="git" data-v="ana">‹ Ana sayfa</button><p style="color:inherit">${V.hafta(c).deger} · ${c.sure}</p><h1 style="font-size:30px">${c.ad}</h1></div><div class="ic metin">${c.p.map(x => `<p>${x}</p>`).join('')}${dug(c, 'Okudum', 't')}</div>`;
  },
  pano() {
    const pl = HAFTALAR.filter(x => V.acik({ hafta: x.id }) && ICERIK.some(c => c.hafta === x.id && c.tur === 'pano')), w = pl.find(x => x.id === (O.id || V.buHafta().id)) || pl.at(-1);
    if (!w) return `<div class="pano"><div class="ust"><h1>Pano</h1></div>${panoSekme('pano')}<div class="ic"><div class="not a"><h2>Pano yakında açılacak</h2></div></div></div>`;
    const pn = ICERIK.find(c => c.hafta === w.id && c.tur === 'pano'), q = ICERIK.find(c => c.hafta === w.id && c.tur === 'soru');
    const gizli = y => q?.yer !== y ? '' : `<button class="${y === 'raptiye' ? 'igne' : y}" aria-label="Farklı görünen ${y === 'kagit' ? 'kâğıt' : y === 'kose' ? 'kıvrık köşe' : 'raptiye'}" data-a="ac" data-v="${q.id}"><span>?</span></button>`;
    const IPUCU = { kagit: 'Resmin altından ne sarkıyor?', raptiye: 'Kıssanın raptiyesi ötekilere benzemiyor.', kose: 'Kıssanın köşesi kıvrılmış, altında ne var?' };
    const ws = pl;
    return `<div class="pano"><div class="ust"><h1>Pano</h1><p>${w.ad} · ${w.deger}</p></div>${panoSekme('pano')}<div class="ic">
    ${ws.length > 1 ? `<label>Hangi hafta?<select id="p-hafta">${ws.map(x => `<option value="${x.id}" ${x === w ? 'selected' : ''}>${x.ad} · ${x.deger}</option>`).join('')}</select></label>` : ''}
    ${!q ? '' : `<div class="ara">${bit(q) ? '<b>Gizli soruyu buldun ✓</b>' : O.ipucu === q.id ? `<b>İpucu: ${IPUCU[q.yer]}</b><span>Pembe soru işaretini bulup dokun.</span>` : `<b>Bu panoda gizli bir soru var</b><span>Aşağı kaydırıp pembe soru işaretini ara.</span><button class="b p" data-a="ipucu" data-v="${q.id}">İpucu ver</button>`}</div>`}
    <div class="not a"><span class="kay">${pn.soz.tur}</span><blockquote>${pn.soz.metin}</blockquote><span class="kay">${pn.soz.kaynak}</span></div>
    <div class="sar">${gizli('kagit')}<div class="not c">${resim(pn.resim)}<h3>${pn.resimAd}</h3></div></div>
    <div class="not e ${q?.yer === 'raptiye' ? 'r' : ''}" ${q?.yer === 'kagit' ? 'style="margin-top:36px"' : q?.yer === 'kose' ? 'style="padding-bottom:84px"' : ''}>${gizli('raptiye')}<span class="kay">Kıssa</span><h2>${pn.kissa.ad}</h2><p>${pn.kissa.metin}</p><span class="kay">${pn.kissa.kaynak}</span>${gizli('kose')}</div>
    ${pn.liste ? `<div class="not a"><h2>${pn.liste.ad}</h2><ul>${pn.liste.m.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
    <div class="not">${dug(pn, 'Panoyu inceledim', 't')}</div></div></div>`;
  },
  duyuru() {
    const l = acikIcerik().filter(c => c.tur === 'duyuru').reverse(), me = V.ben().id;
    return `<div class="pano"><div class="ust"><h1>Duyuru Panosu</h1><p>Okuldan ve öğretmeninden haberler</p></div>${panoSekme('duyuru')}<div class="ic">
    ${l.map((c, i) => `<div class="not ${i % 2 ? 'a' : 'd'}"><span class="kay">Duyuru · ${V.hafta(c).ad}</span><h2>${c.ad}</h2><p>${c.metin}</p>${dug(c)}</div>`).join('')}
    ${ETKINLIK.map(e => { const v = V.ister(me, e.id); return `<div class="not c"><span class="kay">Etkinlik</span><h2>${e.ad}</h2><p>${e.metin}</p><button class="b ${v ? 'bos' : 'p'}" data-a="iste" data-v="${e.id}">${v ? '✓ Katılmak istiyorum (vazgeç)' : 'Katılmak istiyorum'}</button></div>`; }).join('')}
    ${l.length + ETKINLIK.length ? '' : '<div class="not a"><h2>Şu an duyuru yok</h2><p>Yeni duyuru gelince burada görünür.</p></div>'}</div></div>`;
  },
  soru(c) {
    const k = bit(c), s = k ? k.cevap : O.sec;
    return `<div class="pano"><div class="ust"><button class="geri" data-a="ac" data-v="pano:${c.hafta}">‹ Pano</button><h1>Gizli soruyu buldun!</h1></div><div class="ic"><div class="not" style="background:#ffdbe4"><span class="kay">${V.hafta(c).ad} · ${V.hafta(c).deger}</span><h2 style="font-size:23px;margin-bottom:8px">${c.ad}</h2>${c.sec.map((x, i) => `<button class="sec" data-a="sec" data-v="${i}" aria-pressed="${s === i}" ${k ? 'disabled' : ''}>${x}</button>`).join('')}${k ? '<button class="b" disabled>✓ Cevapladın</button><button class="b p" data-a="git" data-v="orman">Ormanımı gör</button>' : `<button class="b p" data-a="cevap" data-v="${c.id}">Cevapla</button>`}<p>Doğru ya da yanlış cevap yok. Haftaya soru başka bir yerde saklı olacak.</p></div></div></div>`;
  },
  gorev() {
    const g = acikIcerik().filter(c => c.tur === 'gorev').reverse();
    return ogrUst('Görevler', 'Her görev ağacını büyütür') + `<div class="ic">${duyuruKart()}${g.map((c, i) => `<div id="g-${c.id}" class="k ${i ? 'yes' : 'sari'}"><span class="et">${V.hafta(c).ad} · ${V.hafta(c).deger}</span><h2>${c.ad}</h2><p>${c.metin}</p>${bit(c) ? dug(c, c.evet) : `<div class="iki"><button class="b t" data-a="yap" data-v="${c.id}">${c.evet}</button><button class="b bos" data-a="degil">Henüz değil</button></div>`}</div>`).join('') || '<div class="k yes"><h2>Bu hafta görev yok</h2><p>Yeni görev gelince burada görünür.</p></div>'}<div class="k mavi"><h3>Dürüstlük sende</h3><p>Kimse gelip kontrol etmiyor. “Henüz değil” dersen görev açık kalır.</p></div></div>`;
  },
  orman() {
    const yap = AGACLI.filter(c => bit(c)).sort((a, b) => bit(a).t - bit(b).t), n = yap.length, k = TOPLAM - n;
    return ogrUst('Ormanım', 'Yaptığın her içerik küçük bir ağaç olur, sonra büyür') + `<div class="yer">${ormanResim(n)}</div><div class="ic"><div class="k yes"><h1>${n ? n + ' ağacın var' : 'İlk ağacını dik'}</h1><p>${k ? `Ocak için ${k} dikim yeri daha seni bekliyor.` : 'Ocağı tamamladın! Ormanın şubatta büyümeye devam edecek.'}</p></div>${n ? `<h2>Ağaçların</h2><div>${yap.map((c, i) => `<div class="sat"><span><b>${i + 1}. ağaç</b><small>${c.ad}</small></span><span class="ok">${TURAD[c.tur]}</span></div>`).join('')}</div>` : ''}<p class="kuc">Bu orman yalnızca senin. Arkadaşların göremez.</p></div>`;
  },
  icerik() {
    return ogrUst('İçerikler', 'Ocak 2027') + `<div class="ic">${HAFTALAR.filter(w => !w.tatil).map(w => `<div><h2>${w.deger} <span class="kuc" style="font-weight:600">${w.ad}</span></h2>${V.acik({ hafta: w.id }) ? ICERIK.filter(c => c.hafta === w.id).map(c => { const k = bit(c), gz = c.tur === 'soru' && !k; return `<button class="sat" data-a="ac" data-v="${gz ? 'pano:' + w.id : c.id}"><span><b>${gz ? 'Panodaki gizli soru' : c.ad}</b><small>${TURAD[c.tur]}</small></span><span class="${k ? k.gec ? 'gec' : 'ok' : 'yok'}">${k ? '✓ ' + OK_AD[c.tur] : 'Yapılmadı ›'}</span></button>`; }).join('') : `<p class="kuc" style="padding:8px 0">${new Date(w.bas + 'T00:00:00') > V.simdi() ? w.ad.split(/[- ]/)[0] + ' Ocak’ta açılacak.' : 'Yakında açılacak.'}</p>`}</div>`).join('')}</div>`;
  },
  test(c) {
    const k = bit(c), t = O.test;
    if (k && !t) return ogrUst(c.ad, 'Tamamlandı') + `<div class="ic"><div class="k yes"><h1>${k.puan === undefined ? 'Testi bitirdin' : `5 soruda ${k.puan} doğru`}</h1><p>Ağacın büyüdü.</p></div><button class="b bos" data-a="git" data-v="ana">Ana sayfa</button></div>`;
    if (t.bitti) return ogrUst(c.ad, 'Sonucun') + `<div class="ic"><div class="k yes"><h1>5 soruda ${c.soru.filter((q, i) => q.d === t.c[i]).length} doğru</h1></div>${c.soru.map((q, i) => `<div><h3>${i + 1}. ${q.s}</h3><p class="${t.c[i] === q.d ? 'ok' : 'yok'}" style="font-weight:700">${t.c[i] === q.d ? 'Doğru: ' : 'Senin cevabın: '}${q.c[t.c[i]]}</p>${t.c[i] === q.d ? '' : `<p class="ok" style="font-weight:700">Doğrusu: ${q.c[q.d]}</p>`}</div>`).join('')}<button class="b" data-a="git" data-v="ana">Ana sayfa</button></div>`;
    const q = c.soru[t.i];
    return ogrUst(c.ad, `Soru ${t.i + 1} / ${c.soru.length}`) + `<div class="ic"><h2>${q.s}</h2>${q.c.map((x, i) => `<button class="sec" data-a="sec" data-v="${i}" aria-pressed="${O.sec === i}">${x}</button>`).join('')}<button class="b" data-a="testileri" data-v="${c.id}">${t.i === c.soru.length - 1 ? 'Testi bitir' : 'Sonraki soru'}</button></div>`;
  },
};
const OA = {
  git: v => { O.ekran = v; O.id = null; O.sec = null; O.test = null; },
  bagla: v => { V.bagla(v); O.giris.n = ''; O.ekran = 'ana'; haber('Hoş geldin! Bu telefon artık sana ait.'); },
  ac: v => {
    O.sec = null; O.test = null;
    if (v.startsWith('pano:')) { O.ekran = 'pano'; O.id = v.slice(5); return; }
    const c = ICERIK.find(x => x.id === v); O.id = c.id;
    O.ekran = { metin: 'metin', soru: 'soru', test: 'test', gorev: 'gorev', pano: 'pano', duyuru: 'duyuru' }[c.tur];
    if (O.ekran === 'pano') O.id = c.hafta;
    if (c.tur === 'gorev') setTimeout(() => document.getElementById('g-' + c.id)?.scrollIntoView({ block: 'center' }));
    if (c.tur === 'test' && !bit(c)) O.test = { i: 0, c: [] };
  },
  yap: v => { V.yaz(V.ben().id, v, {}); haber(bildir(v)); return 'kal'; },
  ipucu: v => { O.ipucu = v; return 'kal'; },
  degil: () => { haber('Görev açık kalıyor, hafta içinde dönebilirsin'); return 'kal'; },
  iste: v => { const o = V.ben().id; V.iste(o, v, !V.ister(o, v)); return 'kal'; },
  sec: v => { O.sec = +v; return 'kal'; },
  cevap: v => { if (O.sec === null) { haber('Önce bir seçenek seç'); return 'kal'; } V.yaz(V.ben().id, v, { cevap: O.sec }); haber(bildir(v)); return 'kal'; },
  testileri: v => {
    if (O.sec === null) { haber('Önce bir seçenek seç'); return 'kal'; }
    const c = ICERIK.find(x => x.id === v), t = O.test; t.c.push(O.sec); O.sec = null;
    if (++t.i === c.soru.length) { t.bitti = true; V.yaz(V.ben().id, v, { puan: c.soru.filter((q, i) => q.d === t.c[i]).length }); haber(bildir(v)); }
  },
};
