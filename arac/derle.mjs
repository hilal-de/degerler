// Yayın klasörünü hazırlar: yalnızca öğretmenin onayladığı haftalar içeri girer.
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { createHash } from 'crypto';
const K = path.resolve(import.meta.dirname, '..'), Y = path.join(K, 'yayin'), ONAYLI = JSON.parse(fs.readFileSync(path.join(K, 'canli/onayli.json')));
const ek = process.argv.slice(2), hepsi = ek.includes('hepsi'), yer = ek.find(x => x !== 'hepsi'), hedef = yer ? path.resolve(yer) : Y;
const c = {}; vm.runInNewContext(fs.readFileSync(path.join(K, 'icerik.js'), 'utf8') + ';this.H=HAFTALAR;this.I=ICERIK;this.T=TOPLAM', c);
for (const h of ONAYLI) if (!c.I.some(x => x.hafta === h)) throw Error('onayli.json: bilinmeyen hafta ' + h);
fs.mkdirSync(path.join(hedef, 'resim'), { recursive: true });
const yaz = (a, b) => fs.writeFileSync(path.join(hedef, a), b), kop = (a, b = path.basename(a)) => fs.copyFileSync(path.join(K, a), path.join(hedef, b));
yaz('icerik.js', `const HAFTALAR = ${JSON.stringify(c.H)};\nconst ICERIK = ${JSON.stringify(c.I.filter(x => hepsi || ONAYLI.includes(x.hafta)), null, 1)};\nconst TOPLAM = ${c.T};\n`);
['baglanti.js', 'cizim.js', 'ogrenci.js', 'ogretmen.js', 'stil.css', 'canli/veri.js', 'canli/ek.js', 'canli/uygulama.js', 'canli/firebase.js'].forEach(f => kop(f));
const r = [...fs.readFileSync(path.join(K, 'cizim.js'), 'utf8').matchAll(/resim\/(agac|orman)\$\{k\}(-\d+)\.webp/g)];
for (const [, n, s] of r) for (let i = 0; i < 13; i++) kop(`resim/${n}${i}${s}.webp`, `resim/${n}${i}${s}.webp`);
for (const f of fs.readdirSync(path.join(K, 'canli')).filter(f => f.startsWith('simge'))) kop('canli/' + f);
const JS = ['baglanti', 'icerik', 'firebase', 'veri', 'cizim', 'ogrenci', 'ogretmen', 'ek', 'uygulama'].map(f => f + '.js'), sablon = fs.readFileSync(path.join(K, 'canli/derle.mjs'), 'utf8') + fs.readFileSync(path.join(K, 'canli/sw.js'), 'utf8');
const v = createHash('sha1').update(sablon + [...JS, 'stil.css'].map(f => fs.readFileSync(path.join(hedef, f))).join('')).digest('hex').slice(0, 10);
const kabuk = ['index.html', 'ogretmen.html', ...[...JS, 'stil.css'].map(f => f + '?v=' + v), ...r.map(([, n, s]) => `resim/${n}0${s}.webp`)];
yaz('sw.js', fs.readFileSync(path.join(K, 'canli/sw.js'), 'utf8').replace('__SURUM__', v).replace('__KABUK__', JSON.stringify(kabuk)));
for (const [d, rol, ad] of [['index', 'ogr', 'Değerler'], ['ogretmen', 'hoca', 'Değerler Öğretmen']]) {
  yaz(d + '.webmanifest', JSON.stringify({ id: d, name: rol === 'ogr' ? 'GCAMTAL DEĞERLER' : 'GCAMTAL DEĞERLER Öğretmen', short_name: ad, start_url: d + '.html', scope: rol === 'ogr' ? './' : 'ogretmen.html', display: 'standalone', background_color: '#eef7ea', theme_color: '#1f6b2e', lang: 'tr', icons: [192, 512].map(s => ({ src: `simge-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any' })) }));
  yaz(d + '.html', `<!DOCTYPE html>
<html lang="tr" data-rol="${rol}">
<head>
<meta charset="utf-8">
<title>${rol === 'ogr' ? 'GCAMTAL DEĞERLER' : 'GCAMTAL DEĞERLER · Öğretmen'}</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${ad}">
<link rel="manifest" href="${d}.webmanifest">
<link rel="apple-touch-icon" href="simge-180.png"><link rel="icon" href="simge-192.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Balsamiq+Sans:wght@400;700&family=Nunito:wght@500;600;700;800&display=swap">
<link rel="stylesheet" href="stil.css?v=${v}">
</head>
<body>
<div id="app"><main id="ana"></main><div id="haber" role="status"></div><nav id="sekme" aria-label="Bölümler"></nav></div>
${JS.map(f => `<script src="${f}?v=${v}"></script>`).join('')}
</body>
</html>`);
}
console.log('hazır', hedef, c.I.filter(x => hepsi || ONAYLI.includes(x.hafta)).length, 'içerik');
