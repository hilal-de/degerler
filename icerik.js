const HAFTALAR = [{"id":"o1","ad":"4-8 Ocak","bas":"2027-01-01","son":"2027-01-10","deger":"Çalışkanlık"},{"id":"o2","ad":"11-15 Ocak","bas":"2027-01-11","son":"2027-01-17","deger":"Tasarruf"},{"id":"o3","ad":"18-22 Ocak","bas":"2027-01-18","son":"2027-01-24","deger":"Tasarruf"},{"id":"o4","ad":"25-29 Ocak","bas":"2027-01-25","son":"2027-01-31","deger":"Yarıyıl tatili","tatil":true}];
const ICERIK = [
 {
  "id": "m1",
  "hafta": "o1",
  "tur": "metin",
  "ad": "Azar azar ama her gün",
  "sure": "2 dakika",
  "p": [
   "Büyük işler çoğu zaman bir günde değil, her gün atılan küçük adımlarla biter. Bir kitabı bir gecede bitirmek zordur, ama günde on sayfa okuyan biri bir ayda üç yüz sayfa okur.",
   "Peygamberimiz, Allah’a en sevimli amelin “az da olsa devamlı yapılanı” olduğunu söyler (Müslim, Müsâfirîn, 218). Kur’an da insana ancak çalıştığının karşılığı olduğunu hatırlatır (Necm, 39).",
   "Sınav haftasındasın. Bugün yalnızca yirmi dakika ayır: telefonu başka odaya koy, tek bir konu seç ve bitir. Yarın aynı saatte yine otur.",
   "Çalışkanlık hiç yorulmamak değildir. Yorulunca dinlenmek, sonra kaldığın yerden devam etmektir."
  ]
 },
 {
  "id": "p1",
  "hafta": "o1",
  "tur": "pano",
  "ad": "Çalışkanlık panosu",
  "resim": "odun",
  "resimAd": "Emeğin bereketi",
  "soz": {
   "tur": "Hadis",
   "metin": "Hiçbir kimse, asla kendi kazancından daha hayırlı bir rızık yememiştir.",
   "kaynak": "Buhârî, Büyû, 15"
  },
  "kissa": {
   "ad": "Balta ve ip",
   "metin": "Medineli bir adam Peygamberimizden yardım istedi. Evinde yalnızca bir örtü ile bir su kabı vardı. Peygamberimiz bunları sattırdı, paranın bir kısmıyla yiyecek, kalanıyla bir balta aldırdı ve adamı odun toplamaya gönderdi. Adam bir süre sonra kazandığı parayla geri geldi. Peygamberimiz, bunun istemekten daha hayırlı olduğunu söyledi.",
   "kaynak": "Ebû Dâvûd, Zekât (1641)"
  },
  "liste": {
   "ad": "Sınav haftası için 5 öneri",
   "m": [
    "Zor konuyu sabah çalış",
    "25 dakika çalış, 5 dakika dinlen",
    "Telefonu başka odada bırak",
    "Konuyu birine anlat",
    "Uykunu kısma"
   ]
  }
 },
 {
  "id": "s1",
  "hafta": "o1",
  "tur": "soru",
  "ad": "Bir işi ertelememek için en çok ne işine yarıyor?",
  "yer": "kagit",
  "sec": [
   "Küçük parçaya bölmek",
   "Telefonu kaldırmak",
   "Saat belirlemek",
   "Arkadaşla çalışmak"
  ]
 },
 {
  "id": "g1",
  "hafta": "o1",
  "tur": "gorev",
  "ad": "Bu hafta ailene yardım ettin mi?",
  "metin": "Sofrayı kurmak, odanı toplamak, kardeşine ders anlatmak... Ne yapacağına sen karar ver.",
  "evet": "Evet, ettim"
 },
 {
  "id": "d1",
  "hafta": "o1",
  "tur": "duyuru",
  "ad": "Uygulamayı her hafta takip et",
  "metin": "Bu uygulamayı haftalık takip etmelisin. Her hafta yeni içerikler gelecek: pano, gizli soru ve daha fazlası seni bekliyor."
 }
];
const TOPLAM = 12;
