// GitHub Actions'ta çalışır: zamanı gelmiş ve gönderilmemiş bildirimleri öğrencilerin telefonlarına yollar.
import fs from 'fs'; import crypto from 'crypto'; import webpush from 'web-push';
const S = process.env.BILDIRIM_ANAHTARI?.trim(), P = 'gcamtal-degerler', KEY = 'AIzaSyAbx2S8uiRRfR_W9aQCPP4W83o5QFLzkKw';
const KIM = process.env.KIMLIK_URL || 'https://identitytoolkit.googleapis.com', VT = process.env.VERI_URL || 'https://firestore.googleapis.com';
if (!S) { console.log('BILDIRIM_ANAHTARI tanımlı değil'); process.exit(1); }
const n = Date.now(), liste = JSON.parse(fs.readFileSync('bildirim.json', 'utf8')).filter(b => { const z = Date.parse(b.zaman); if (!z || !/^[\w-]+$/.test(b.id)) throw Error('hatalı bildirim: ' + b.id); return z <= n && n - z < 2 * 864e5; });
if (!liste.length) { console.log('Gönderilecek bildirim yok'); process.exit(); }
const g = await (await fetch(`${KIM}/v1/accounts:signInWithPassword?key=${KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: `bildirim@${P}.firebaseapp.com`, password: S, returnSecureToken: true }) })).json();
if (!g.idToken) throw Error('Giriş yapılamadı: ' + g.error?.message);
const KOK = `${VT}/v1/projects/${P}/databases/(default)/documents/`, iste = (y, o = {}) => fetch(KOK + y, { ...o, headers: { authorization: 'Bearer ' + g.idToken, 'content-type': 'application/json' } });
const e = crypto.createECDH('prime256v1'); e.setPrivateKey(Buffer.from(crypto.hkdfSync('sha256', S, P, 'vapid', 32)));
webpush.setVapidDetails('https://hilal-de.github.io/degerler/', e.getPublicKey('base64url'), e.getPrivateKey('base64url').padStart(43, 'A'));
const IZINLI = /^(fcm\.googleapis\.com|web\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)$/;
for (const b of liste) {
  const k = await iste('gonderilen?documentId=' + b.id, { method: 'POST', body: JSON.stringify({ fields: { t: { timestampValue: new Date().toISOString() } } }) });
  if (k.status === 409) { console.log(b.id, 'daha önce gönderilmiş'); continue; }
  if (!k.ok) throw Error('Kayıt açılamadı: ' + k.status);
  const kim = []; let s = '';
  do { const r = await iste('bildirim?pageSize=300' + (s && '&pageToken=' + encodeURIComponent(s))); if (!r.ok) throw Error('Liste alınamadı: ' + r.status); const j = await r.json(); kim.push(...(j.documents || [])); s = j.nextPageToken; } while (s);
  let iyi = 0, silinen = 0, hata = 0; const govde = JSON.stringify({ id: b.id, baslik: b.baslik, metin: b.metin });
  for (let i = 0; i < kim.length; i += 20) await Promise.all(kim.slice(i, i + 20).map(async d => {
    try { const a = JSON.parse(d.fields.j.stringValue); if (!process.env.DENEME && !IZINLI.test(new URL(a.endpoint).hostname)) throw { statusCode: 410 }; await webpush.sendNotification(a, govde, { TTL: 172800, timeout: 15000 }); iyi++; }
    catch (x) { if ([404, 410].includes(x.statusCode)) { await iste('bildirim/' + d.name.split('/').pop(), { method: 'DELETE' }); silinen++; } else { hata++; console.log('hata', x.statusCode || x.name); } }
  }));
  console.log(`${b.id}: ${iyi} telefona gönderildi, ${silinen} eski kayıt silindi, ${hata} hata`);
}
