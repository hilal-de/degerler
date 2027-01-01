// Asıl sürümün veri katmanı (Firestore). Denemedeki veri.js ile aynı işlevleri sunar.
const SINIFLAR = '9-A 9-B 9-C 9-D 10-A 10-B 10-C 10-D 11-A 11-B 11-C 12-A 12-B 12-C'.split(' ');
const HOCA = document.documentElement.dataset.rol === 'hoca';
const ROSTER = [], ETKINLIK = [];
const gunBasi = s => new Date(s + 'T00:00:00').getTime();
// Günü gelmemiş içerik hiç görünmez
for (let i = ICERIK.length; i--;) if (gunBasi(HAFTALAR.find(w => w.id === ICERIK[i].hafta).bas) > Date.now() && !window.ONIZLEME) ICERIK.splice(i, 1);
const V = (() => {
  const F = FB, app = F.initializeApp(FIREBASE, HOCA ? 'hoca' : undefined), auth = F.getAuth(app);
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache() });
  if (window.YEREL) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8085); }
  const yer = (k, id) => F.doc(db, k, id), ST = F.serverTimestamp;
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
  let bekler = false, uid = null, ben = null, hazir = false, hata = '', ilk = false, dur = [], il = {}, tel = {}, ist = {}, degisti = () => {};
  const ogrNesne = (id, ad) => { const p = id.split('-'); return { id, sinif: p[0] + '-' + p[1], no: p[2], ad }; };
  const hafta = c => HAFTALAR.find(w => w.id === c.hafta);
  const birak = () => { dur.forEach(f => f()); dur = []; };
  const sorun = () => { haber('Kaydedilemedi, interneti kontrol et'); };
  const al = (o, c) => {
    const k = il[o.id]?.[c.id]; if (!k) return null;
    const t = k.t?.toMillis ? k.t.toMillis() : Date.now();
    return { t, puan: k.p, elle: !!k.e, cevap: ls('cevap-' + c.id) ?? undefined, gec: t > new Date(hafta(c).son + 'T23:59:59').getTime() };
  };
  const tahmin = { serverTimestamps: 'estimate' };
  const izle = () => {
    birak();
    dur.push(F.onSnapshot(yer('ilerleme', ben.id), { includeMetadataChanges: true }, s => { bekler = s.metadata.hasPendingWrites; il = { [ben.id]: s.data(tahmin)?.y || {} }; degisti(); }, () => kimim(true)));
    dur.push(F.onSnapshot(yer('cihaz', uid), { includeMetadataChanges: true }, s => { if (!s.exists() && !s.metadata.fromCache) kimim(true); }, () => {}));
    dur.push(F.onSnapshot(yer('istek', ben.id), s => { ist = { [ben.id]: s.data()?.e || [] }; degisti(); }, () => {}));
  };
  // Bu telefon kime bağlı? Öğretmen sıfırladıysa giriş ekranına döner.
  const kimim = async yeniden => {
    const eski = ls('ben');
    if (eski && !yeniden) { ben = eski; izle(); hazir = true; degisti(); }
    try {
      let c = await F.getDocFromServer(yer('cihaz', uid));
      // Bağı yarım kalmış telefon kendini serbest bırakır
      if (c.exists() && yeniden) {
        const bagli = await F.getDocFromServer(yer('telefon', c.data().o)).then(t => t.exists(), e => { if (e.code === 'permission-denied') return false; throw e; });
        if (!bagli) { await F.deleteDoc(yer('cihaz', uid)); c = await F.getDocFromServer(yer('cihaz', uid)); }
      }
      if (!c.exists()) { if (ben) haber('Öğretmenin telefonunu sıfırladı'); ben = null; il = {}; ls('ben', null); ls('abone', null); birak(); }
      else if (!ben || ben.id !== c.data().o) { const o = await F.getDocFromServer(yer('ogrenci', c.data().o)); if (o.exists()) { ben = ogrNesne(o.id, o.data().ad); ls('ben', ben); izle(); } }
    } catch { if (!ben) hata = 'baglanti'; }
    hazir = true; degisti();
  };
  const hocaIzle = () => {
    birak();
    const k = (ad, f) => dur.push(F.onSnapshot(F.collection(db, ad), s => { f(s); degisti(); }, e => { hata = e.code; hazir = true; degisti(); }));
    k('ogrenci', s => { ROSTER.length = 0; s.forEach(d => ROSTER.push(ogrNesne(d.id, d.data().ad))); ROSTER.sort((a, b) => SINIFLAR.indexOf(a.sinif) - SINIFLAR.indexOf(b.sinif) || a.no - b.no); hazir = true; });
    k('ilerleme', s => { il = {}; s.forEach(d => il[d.id] = d.data(tahmin).y || {}); });
    k('telefon', s => { tel = {}; s.forEach(d => tel[d.id] = d.data().uid); });
    k('istek', s => { ist = {}; s.forEach(d => ist[d.id] = d.data().e || []); });
  };
  return {
    canli: true, al, hafta, simdi: () => Date.now(), oku: () => {},
    basla: (f, girildi) => {
      degisti = f;
      F.onAuthStateChanged(auth, u => {
        uid = u?.uid || null; hata = '';
        if (HOCA) { if (u && !u.isAnonymous) { hazir = false; hocaIzle(); girildi?.(); } else { birak(); ROSTER.length = 0; il = {}; uid = null; hazir = true; } degisti(); }
        else if (u) kimim(); else F.signInAnonymously(auth).catch(() => { hata = 'baglanti'; hazir = true; degisti(); });
      });
    },
    durum: () => ({ hazir, hata, uid }),
    hocaGir: (e, s) => F.signInWithEmailAndPassword(auth, e.trim(), s),
    hocaCik: () => F.signOut(auth),
    sifreUnuttum: e => F.sendPasswordResetEmail(auth, e.trim()),
    // Yarım saatten uzun aradan sonraki giriş "yeni giriş" sayılır
    giris: async () => {
      const n = Date.now(), d = yer('hoca', 'giris'), s = await F.getDocFromServer(d), g = s.exists() ? s.data() : { onceki: n - 7 * 864e5, son: n };
      if (n - g.son > 18e5) g.onceki = g.son; g.son = n; F.setDoc(d, g).catch(() => {}); return g.onceki;
    },
    ogr: id => ROSTER.find(o => o.id === id),
    acik: c => ICERIK.some(x => x.hafta === c.hafta),
    buHafta: () => { const n = Date.now(), w = HAFTALAR.find(x => n >= gunBasi(x.bas) && n <= new Date(x.son + 'T23:59:59').getTime()); return w?.tatil ? w : HAFTALAR.filter(x => ICERIK.some(c => c.hafta === x.id)).at(-1) || HAFTALAR[0]; },
    yaz: (oid, cid, k) => {
      if (k?.cevap !== undefined) ls('cevap-' + cid, k.cevap);
      const d = yer('ilerleme', oid);
      if (HOCA) { (k ? F.setDoc(d, { y: { [cid]: { t: ST(), e: true } } }, { merge: true }) : F.updateDoc(d, { ['y.' + cid]: F.deleteField() })).catch(sorun); return; }
      if (il[oid]?.[cid]) return;
      (il[oid] ??= {})[cid] = { p: k.puan };
      const y = { t: ST() }; if (k.puan !== undefined) y.p = k.puan;
      F.setDoc(d, { y: { [cid]: y }, son: cid }, { merge: true }).catch(e => e.code === 'permission-denied' ? kimim(true) : sorun());
    },
    ben: () => ben,
    // Bildirim aboneliği: yalnızca tarayıcının verdiği adres saklanır
    abone: async j => { const k = uid + j; if (ls('abone') === k) return; await F.setDoc(yer('bildirim', uid), { j, t: ST() }); ls('abone', k); },
    bekliyor: () => bekler && !navigator.onLine,
    bul: async (s, n) => {
      const id = s + '-' + n, o = await F.getDocFromServer(yer('ogrenci', id));
      if (!o.exists()) return { yok: true };
      try { const t = await F.getDocFromServer(yer('telefon', id)); if (t.exists() && t.data().uid !== uid) return { dolu: true }; } catch (e) { if (e.code === 'permission-denied') return { dolu: true }; throw e; }
      return { o: ogrNesne(id, o.data().ad) };
    },
    bagla: async o => {
      const b = F.writeBatch(db); b.set(yer('telefon', o.id), { uid, t: ST() }); b.set(yer('cihaz', uid), { o: o.id }); await b.commit();
      ben = o; ls('ben', o); ls('abone', null); izle();
    },
    bagli: id => !!tel[id],
    sifirla: id => { const b = F.writeBatch(db); b.delete(yer('telefon', id)); if (tel[id]) { b.delete(yer('cihaz', tel[id])); b.delete(yer('bildirim', tel[id])); } b.commit().catch(sorun); },
    ister: (oid, e) => !!ist[oid]?.includes(e),
    iste: (oid, e, v) => { const l = (ist[oid] || []).filter(x => x !== e); if (v) l.push(e); ist[oid] = l; F.setDoc(yer('istek', oid), { e: l }).catch(sorun); },
    listeYaz: l => { const b = F.writeBatch(db); l.forEach(o => b.set(yer('ogrenci', o.id), { ad: o.ad })); return b.commit(); },
    cikar: id => { const b = F.writeBatch(db); ['ogrenci', 'telefon', 'ilerleme', 'istek'].forEach(k => b.delete(yer(k, id))); if (tel[id]) { b.delete(yer('cihaz', tel[id])); b.delete(yer('bildirim', tel[id])); } return b.commit(); },
  };
})();
