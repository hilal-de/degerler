// Yayın klasörünü hazırlar: yalnızca öğretmenin onayladığı haftalar içeri girer.
import fs from 'fs'; import vm from 'vm'; import path from 'path';
const K = path.resolve(import.meta.dirname, '..'), Y = path.join(K, 'yayin'), ONAYLI = JSON.parse(fs.readFileSync(path.join(K, 'canli/onayli.json')));
const ek = process.argv.slice(2), hedef = ek.length ? path.resolve(ek[0]) : Y, hepsi = ek.includes('hepsi');
const c = {}; vm.runInNewContext(fs.readFileSync(path.join(K, 'icerik.js'), 'utf8') + ';this.H=HAFTALAR;this.I=ICERIK;this.T=TOPLAM', c);
fs.mkdirSync(path.join(hedef, 'resim'), { recursive: true });
const yaz = (a, b) => fs.writeFileSync(path.join(hedef, a), b), kop = (a, b = path.basename(a)) => fs.copyFileSync(path.join(K, a), path.join(hedef, b));
yaz('icerik.js', `const HAFTALAR = ${JSON.stringify(c.H)};\nconst ICERIK = ${JSON.stringify(c.I.filter(x => hepsi || ONAYLI.includes(x.hafta)), null, 1)};\nconst TOPLAM = ${c.T};\n`);
['baglanti.js', 'cizim.js', 'ogrenci.js', 'ogretmen.js', 'stil.css', 'canli/veri.js', 'canli/ek.js', 'canli/uygulama.js', 'canli/sw.js', 'canli/firebase.js'].forEach(f => kop(f));
const r = [...fs.readFileSync(path.join(K, 'cizim.js'), 'utf8').matchAll(/resim\/(agac|orman)\$\{k\}(-\d+)\.webp/g)];
for (const [, n, s] of r) for (let i = 0; i < 13; i++) kop(`resim/${n}${i}${s}.webp`, `resim/${n}${i}${s}.webp`);
for (const f of fs.readdirSync(path.join(K, 'canli')).filter(f => f.startsWith('simge'))) kop('canli/' + f);
for (const [d, rol, ad] of [['index', 'ogr', 'Değerler'], ['ogretmen', 'hoca', 'Değerler Öğretmen']]) {
  yaz(d + '.webmanifest', JSON.stringify({ id: d, name: rol === 'ogr' ? 'GCAMTAL DEĞERLER' : 'GCAMTAL DEĞERLER Öğretmen', short_name: ad, start_url: d + '.html', scope: './', display: 'standalone', background_color: '#eef7ea', theme_color: '#1f6b2e', lang: 'tr', icons: [192, 512].map(s => ({ src: `simge-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any' })) }));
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
<link rel="stylesheet" href="stil.css">
</head>
<body>
<div id="app"><main id="ana"></main><div id="haber" role="status"></div><nav id="sekme" aria-label="Bölümler"></nav></div>
${['baglanti', 'icerik', 'firebase', 'veri', 'cizim', 'ogrenci', 'ogretmen', 'ek', 'uygulama'].map(f => `<script src="${f}.js"></script>`).join('')}
</body>
</html>`);
}
console.log('hazır', hedef, c.I.filter(x => hepsi || ONAYLI.includes(x.hafta)).length, 'içerik');
