/* Kendi ürünlerin: raf, moda, rakipler, Ar-Ge ve adım adım hedefler. Ekrandan bağımsızdır, Node ile de çalışır. window.Urun
   S.raf: L ürünler, ar Ar-Ge seviyeleri, is süren araştırma, moda, rakip, haber, adim sıradaki hedef */
(function (kok) {
  'use strict';
  const M = typeof module !== 'undefined' && module.exports ? require('./motor.js') : kok.Motor;
  let rnd = Math.random; const tohum = f => { rnd = f || Math.random; }, sec = a => a[Math.floor(rnd() * a.length)], arasi = (a, b) => a + rnd() * (b - a);

  // tane gramı, bir tablaya sığan, piyasa fiyatı (TL), bütün semtin günlük talebi, hangi Ar-Ge seviyesinde açılır
  const TUR = {
    anahtarlik: { ad: 'Anahtarlık', tane: 7, sigar: 25, fiyat: 26, talep: 80, sev: 0 },
    stand: { ad: 'Telefon standı', tane: 55, sigar: 4, fiyat: 150, talep: 15, sev: 0 },
    robot: { ad: 'Oyuncak robot', tane: 48, sigar: 6, fiyat: 170, talep: 17, sev: 1 },
    saksi: { ad: 'Saksı', tane: 90, sigar: 4, fiyat: 230, talep: 11, sev: 2 },
    kulaklik: { ad: 'Kulaklık standı', tane: 130, sigar: 2, fiyat: 340, talep: 9.5, sev: 3 },
    lamba: { ad: 'Gece lambası', tane: 160, sigar: 2, fiyat: 480, talep: 7.5, sev: 4 },
    saat: { ad: 'Duvar saati', tane: 140, sigar: 2, fiyat: 520, talep: 7.5, sev: 5 },
    satranc: { ad: 'Satranç takımı', tane: 300, sigar: 1, fiyat: 980, talep: 4.5, sev: 6 },
  };
  const TURLER = Object.keys(TUR);
  const RENK = [['Mavi', '#2F6FB5'], ['Kırmızı', '#DF4A4F'], ['Turuncu', '#EF8A2C'], ['Sarı', '#EFC02F'], ['Yeşil', '#3E9E68'], ['Mor', '#8659CC'], ['Pembe', '#E9749F'], ['Beyaz', '#E9EEF3'], ['Siyah', '#3A4350']];
  const AR = {
    kalite: { ad: 'Ürün kalitesi', y: 'Ürünlerin gözle görülür güzelleşir, daha pahalıya ve daha çok satılır.', tl: 1200, enCok: 10 },
    model: { ad: 'Yeni model', y: 'Rafına koyabileceğin yeni bir ürün açılır.', tl: 1500, enCok: 6 },
    sanayi: { ad: 'Üretim hızı', y: 'Siparişler dâhil bütün baskılar %5 erken biter.', tl: 1800, enCok: 8 },
    marka: { ad: 'Marka', y: 'Seni tanıyan çoğalır, bütün ürünlerin %12 fazla satılır.', tl: 1000, enCok: 10 },
  };
  const ASAMA = ['Acemi işi', 'Düzgün iş', 'Özenli iş', 'Usta işi', 'Efsane'], asama = S => { const k = S.raf.ar.kalite; return k >= 9 ? 4 : k >= 6 ? 3 : k >= 4 ? 2 : k >= 2 ? 1 : 0; };
  const YER = [2, 3, 5, 8], yer = S => YER[S.alan];   // rafta kaç çeşit durur
  const TUT = [[.6, 'Tutmadı'], [1, 'İdare eder'], [1.5, 'Tuttu'], [2.2, 'Çok tuttu']], BELLI = 12;   // kaç satıştan sonra tutup tutmadığı anlaşılır
  const IKINCI = { m: M.MODELLER.findIndex(m => m.ad === 'A1 mini Combo'), y: 55, yer: 'Makineci Nuri' };   // ilk ek makine: ikinci el, yarı fiyatından ucuz
  const AC = 2;   // kaç teslimattan sonra ürün satılır

  /* ---- Rakipler: uydurma dükkânlar. kal kalite, fk fiyat katsayısı, ciro haftalık (TL) ---- */
  const RAKIP = [
    { ad: 'Kare Baskı', huy: 'Ucuza satar', renk: '#3E9E68', kal: 1, fk: .84, ciro: 11000, urun: ['anahtarlik', 'saksi', 'robot'] },
    { ad: 'Hızır 3D', huy: 'Modayı kovalar', renk: '#8659CC', kal: 1.25, fk: 1, ciro: 32000, urun: ['anahtarlik', 'stand', 'kulaklik', 'lamba'] },
    { ad: 'Nova Atölye', huy: 'Kaliteli ve pahalı', renk: '#DF4A4F', kal: 1.6, fk: 1.25, ciro: 95000, urun: ['stand', 'saksi', 'lamba', 'saat', 'satranc'] },
  ];

  function tamamla(S) {
    if (S.hiz > 2) S.hiz = 2;
    if (!S.raf) {
      S.raf = { L: [], no: 1, ar: { kalite: 0, model: 0, sanayi: 0, marka: 0 }, is: null, moda: null, rakip: RAKIP.map(r => ({ kal: r.kal, urun: [...r.urun], ciro: r.ciro, ind: null, yok: 0 })), haber: [], hamle: S.t + 90, baski: 0, reklam: 0, gun: [], sira: 4, adim: 0, satis: 0, ciro: 0, bos: 0 };
      if (!S.bitenIs && S.t < 10 && S.yaz.length < 2) S.faruk.yaz[IKINCI.m] = { y: IKINCI.y, son: 1e6, yer: IKINCI.yer };   // açılış fırsatı: tek makinelik ikinci el
      if (S.bitenIs) while (ADIM[S.raf.adim] && ADIM[S.raf.adim].k(S)) S.raf.adim++;   // eski kayıt: çoktan geçilmiş hedefler atlanır
    }
    if (!S.raf.moda) modaKur(S); return S;
  }
  const hafta = S => Math.floor(S.t / 168);
  /* Her hafta iki ürün moda olur, birinin yıldızı söner, bir renk öne çıkar */
  function modaKur(S) {
    const R = S.raf, e = R.moda, acik = TURLER.filter(t => TUR[t].sev <= R.ar.model + 1), a = sec(acik.filter(t => !e || !e.sicak.includes(t)).concat(acik.length < 3 ? acik : [])), b = sec(TURLER.filter(t => t !== a)), c = sec(TURLER.filter(t => t !== a && t !== b && (R.L.length > 1 || !R.L.some(p => p.t === t))));
    R.moda = { hafta: hafta(S), sicak: [a, b], soguk: c, renk: sec(RENK.map((_, i) => i).filter(i => !e || e.renk !== i)) };
  }
  const modaKat = (S, t) => S.raf.moda.sicak.includes(t) ? 1.8 : S.raf.moda.soguk === t ? .5 : 1;

  /* ---- Satış ---- */
  const guzel = S => 1 + .18 * S.raf.ar.kalite, piyasa = (S, t) => TUR[t].fiyat * (1 + .1 * S.raf.ar.kalite);
  const cekim = (q, p, R) => Math.pow(q, 1.6) * Math.exp(-1.7 * (p / R - 1));
  const rakipFiyat = (S, i, t) => { const r = S.raf.rakip[i]; return Math.max(1, Math.round(TUR[t].fiyat * RAKIP[i].fk * (1 + .35 * (r.kal - RAKIP[i].kal)) * (r.ind && r.ind.t === t && S.t < r.ind.son ? .7 : 1))); };
  const satan = (S, t) => S.raf.rakip.map((r, i) => i).filter(i => S.raf.rakip[i].urun.includes(t) && S.t >= S.raf.rakip[i].yok);
  const eski = (S, p) => Math.max(0, Math.min(.45, ((S.t - p.dog) / 24 - 18) * .02));   // aynı model uzun sürünce müşteri sıkılır
  /* Günde kaç tane satar. fiyat verilirse o fiyata göre tahmin eder; bilinmeyen tutma payı tahmine katılmaz. */
  function gunluk(S, p, fiyat = p.fiyat, tahmin = false) {
    const R = S.raf, T = TUR[p.t], ben = cekim(guzel(S), fiyat, piyasa(S, p.t)) * (tahmin && !p.belli ? 1 : TUT[p.tut][0]) * (1 - eski(S, p)), o = satan(S, p.t).reduce((a, i) => a + cekim(R.rakip[i].kal, rakipFiyat(S, i, p.t), T.fiyat), 0);
    return T.talep * ben / (ben + o + .5) * modaKat(S, p.t) * (R.moda.renk === p.r ? 1.25 : 1) * (1 + .12 * R.ar.marka) * (S.t < R.reklam ? 1.5 : 1) * (S.t < R.baski ? .8 : 1) * (.6 + .1 * S.puan) * M.zorlukAyar(S).satis;
  }
  const maliyet = t => Math.ceil(TUR[t].tane * M.FILAMENT.esun.fiyat / 1000);
  /* En çok kâr bırakan fiyat: Faruk ve yeni ürünün ilk etiketi bunu kullanır */
  function enFiyat(S, p) { let en = [0, 0]; const T = TUR[p.t], a = adimFiyat(p.t); for (let f = a; f < T.fiyat * 6; f += a) { const k = (f - maliyet(p.t)) * gunluk(S, p, f, true); if (k > en[1]) en = [f, k]; } return en[0]; }
  const yuvar = f => f < 60 ? Math.round(f) : Math.round(f / 5) * 5, adimFiyat = t => TUR[t].fiyat < 60 ? 1 : TUR[t].fiyat < 300 ? 5 : 10;

  /* ---- Ürün işleri ---- */
  const acikMi = S => S.bitenIs >= AC, bul = (S, id) => S.raf.L.find(p => p.id === +id), acik = S => TURLER.filter(t => TUR[t].sev <= S.raf.ar.model && !S.raf.L.some(p => p.t === t));
  function yeniUrun(S, t, r) {
    if (!acikMi(S)) return `Önce ${AC} sipariş teslim et`; if (S.raf.L.length >= yer(S)) return 'Rafta yer yok'; if (!acik(S).includes(t)) return 'Bu ürün henüz açık değil';
    const p = { id: S.raf.no++, t, r: +r || 0, fiyat: 0, stok: 0, satis: 0, ciro: 0, bu: 0, kes: 0, oto: true, dog: S.t, belli: false, tut: 1 }; zar(S, p); p.fiyat = yuvar(piyasa(S, t)); S.raf.L.push(p); return '';
  }
  const zar = (S, p) => { const z = rnd(), ilk = S.raf.L.length < 1 && S.raf.no < 3; p.tut = z < (ilk ? 0 : .25) ? 0 : z < .7 ? 1 : z < .92 ? 2 : 3; p.belli = false; p.bu = 0; };
  const yenileBedel = S => 400 + 300 * S.raf.ar.kalite;
  function yenile(S, id) { const p = bul(S, id), b = yenileBedel(S); if (!p) return 'Yok'; if (S.kasa < b) return 'Kasada yeterli para yok'; M.ode(S, -b, 'bakim'); zar(S, p); p.dog = S.t; return ''; }
  function kaldir(S, id) { const p = bul(S, id); if (!p) return 'Yok'; const y = [...S.yaz].some(y => [y.is, ...y.sira].some(q => q && q.o.urun === p.id)); if (y) return 'Şu an basılıyor, bitsin'; S.raf.L = S.raf.L.filter(x => x !== p); return ''; }
  const fiyatVer = (S, id, yon) => { const p = bul(S, id), a = adimFiyat(p.t); p.fiyat = Math.max(maliyet(p.t) + 1, Math.min(TUR[p.t].fiyat * 6, p.fiyat + yon * a)); };
  const uretimde = (S, id) => S.yaz.reduce((t, y) => t + [y.is, ...y.sira].reduce((a, q) => a + (q && q.o.urun === id ? q.o.adet : 0), 0), 0);
  const plaSec = (S, g) => M.uygunFil({ tur: 'PLA' }).filter(f => S.fil[f] >= g).sort((a, b) => M.FILAMENT[a].fiyat - M.FILAMENT[b].fiyat)[0];
  function isYap(S, p) {
    const T = TUR[p.t], o = { id: S.no++, kod: 'urun', urun: p.id, ad: T.ad, tane: T.tane, sigar: T.sigar, adet: T.sigar, zor: 0, tur: 'PLA', renkli: false, acele: false, soz: '', sinif: 0, gel: S.t, teslim: 1e6, son: S.t + 1e6 };
    o.gram = o.tane * o.adet; o.saat = M.isSaat(o); o.ucret = Math.round(o.adet * p.fiyat); return o;
  }
  /* Bir tabla ürün basar. yi verilmezse en erken bitirecek makine seçilir. */
  function bas(S, id, yi) {
    const p = bul(S, id); if (!p) return 'Yok'; const o = isYap(S, p), f = plaSec(S, o.gram); if (!f) return 'PLA filament yetmiyor';
    if (yi == null) { let en = 1e9; S.yaz.forEach((y, i) => { if (y.kapali || y.is && (y.is.bozuk || y.sira.length >= M.siraYer(S))) return; const c = M.hesap(S, o, y, 'normal', f), b = c.bekle + c.sure; if (b < en) { en = b; yi = i; } }); if (yi == null) return 'Bütün sıralar dolu'; }
    S.sip.push(o); const h = M.basla(S, o.id, yi, 'normal', f); if (h) S.sip.pop(); return h || { yi, o };
  }
  /* Boş makine rafı doldurur, en çok biten üründen başlar. Boş makine yoksa süren siparişin arkasına girer; siparişlerle bir o bir bu gider. */
  function otoBas(S) {
    const L = S.raf.L.filter(p => p.oto).map(p => ({ p, d: (p.stok + uretimde(S, p.id)) / Math.max(TUR[p.t].sigar * .9, gunluk(S, p) * 2.5) })).filter(x => x.d < 1).sort((a, b) => a.d - b.d); if (!L.length) return null;
    let yi = S.yaz.findIndex(y => !y.is && !y.kapali && !y.sira.length && (y.rafBos || 0) >= .8), ara = false;
    if (yi < 0 && L[0].d < .5) { let en = 1e9; S.yaz.forEach((y, i) => { if (y.is && !y.kapali && !y.is.bozuk && !y.is.o.urun && y.sira.length < M.siraYer(S) && !y.sira.some(q => q.o.urun) && y.is.kalan < en) { en = y.is.kalan; yi = i; ara = true; } }); }
    if (yi < 0) return null; S.yaz[yi].rafBos = 0;
    const r = bas(S, L[0].p.id, yi); if (typeof r === 'object' && ara) { const q = S.yaz[yi].sira; q.unshift(q.pop()); return null; } if (typeof r === 'object') return { tip: 'rafbas', yi, o: r.o };
    if (/filament/.test(r) && S.t - (S.filT ?? -99) > 30) { S.filT = S.t; return { tip: 'filyok', kim: 0, tur: 'PLA' }; } return null;
  }

  /* ---- Ar-Ge ---- */
  const arTL = (S, d) => Math.round(AR[d].tl * Math.pow(1.7, S.raf.ar[d]) / 100) * 100, arSaat = (S, d) => 8 + 6 * S.raf.ar[d];
  function arBasla(S, d) {
    const R = S.raf; if (R.is) return 'Önce süren araştırma bitsin'; if (R.ar[d] >= AR[d].enCok) return 'Bu dal tamam'; const b = arTL(S, d); if (S.kasa < b) return 'Kasada yeterli para yok';
    S.kasa -= b; for (const x of ['hafta', 'ay', 'top']) { S[x].yatirim += b; S[x].arge = (S[x].arge || 0) + b; } R.is = { d, kalan: arSaat(S, d), sure: arSaat(S, d) }; return '';
  }
  const sonrakiModel = S => TURLER.find(t => TUR[t].sev === S.raf.ar.model + 1);

  /* ---- Rakiplerin hamleleri ve sıralama ---- */
  const enCokSatan = S => [...S.raf.L].sort((a, b) => b.ciro - a.ciro)[0];
  function hamle(S) {
    const R = S.raf, i = Math.floor(rnd() * 3), r = R.rakip[i], ad = RAKIP[i].ad, ben = R.L.filter(p => r.urun.includes(p.t)), en = enCokSatan(S), z = rnd(), kucuk = t => TUR[t].ad.toLocaleLowerCase('tr'); let h;
    if (S.t < r.yok) return null;
    if (ben.length && z < .34) { const p = sec(ben); r.ind = { t: p.t, son: S.t + 96 }; h = { tip: 'indirim', t: p.t, son: r.ind.son, y: `${ad}, ${kucuk(p.t)} fiyatını ${rakipFiyat(S, i, p.t)} TL’ye indirdi.` }; }
    else if (en && en.satis > 30 && !r.urun.includes(en.t) && z < .5) { r.urun.push(en.t); h = { tip: 'taklit', t: en.t, y: `${ad} senin ürününe özendi, o da ${kucuk(en.t)} satmaya başladı.` }; }
    else if (z < .66) { r.kal += .12; h = { tip: 'kalite', y: `${ad} yeni makine aldı, ürünleri güzelleşti.` }; }
    else if (z < .84) { R.baski = S.t + 60; h = { tip: 'reklam', son: R.baski, y: `${ad} reklam veriyor, müşterinin aklı onda.` }; }
    else { r.yok = S.t + 72; h = { tip: 'tokez', son: r.yok, y: `${ad} siparişleri yetiştiremiyor, müşterisi sana geliyor.` }; }
    h.r = i; h.z = S.t; R.haber.unshift(h); R.haber.length = Math.min(6, R.haber.length); return h;
  }
  const reklamTL = S => Math.max(600, Math.round(ciro7(S) * .05 / 100) * 100);
  function reklamVer(S) { const b = reklamTL(S); if (S.t < S.raf.reklam) return 'Reklamın zaten yayında'; if (S.kasa < b) return 'Kasada yeterli para yok'; M.ode(S, -b, 'bakim'); S.raf.reklam = S.t + 72; return ''; }
  const ciro7 = S => { const g = S.raf.gun; return Math.max(0, S.top.gelir - (g.length ? g[0] : 0)); };
  /* Son yedi günün cirosuna göre: [{ ad, ciro, ben }] büyükten küçüğe */
  const tablo = S => [{ ad: 'Sen', ben: true, ciro: ciro7(S) }, ...S.raf.rakip.map((r, i) => ({ i, ad: RAKIP[i].ad, huy: RAKIP[i].huy, ciro: r.ciro * (S.t < r.yok ? .6 : 1) }))].sort((a, b) => b.ciro - a.ciro), sira = S => tablo(S).findIndex(x => x.ben) + 1;

  /* ---- Adım adım hedefler: her biri para verir, sıradakini gösterir. git: dokununca nereye gider ---- */
  const enSev = S => Object.values(S.raf.ar).reduce((a, b) => a + b, 0);
  const zin = S => S.zincir?.L || [];
  const ADIM = [
    { y: 'İlk siparişini teslim et', k: S => S.bitenIs >= 1, tl: 1000, git: 'siparis' },
    { y: 'Kendi ürününü rafa koy', k: S => S.raf.L.length > 0, tl: 1000, git: 'urun', once: S => acikMi(S) },
    { y: '10 ürün sat', k: S => S.raf.satis >= 10, n: S => [S.raf.satis, 10], tl: 1500, git: 'urun' },
    { y: 'İlk araştırmanı başlat', k: S => enSev(S) > 0 || !!S.raf.is, tl: 1500, git: 'arge' },
    { y: '6 sipariş teslim et', k: S => S.bitenIs >= 6, n: S => [S.bitenIs, 6], tl: 2000, git: 'siparis' },
    { y: 'İkinci yazıcını al', k: S => S.yaz.length >= 2 || S.alan > 0, tl: 1500, git: 'yazici' },
    { y: 'İkinci ürününü çıkar', k: S => S.raf.L.length > 1, tl: 1500, git: 'urun' },
    { y: 'Bir ekipman al', k: S => Object.keys(S.donanim).length > 0, tl: 1000, git: 'donanim' },
    { y: '100 ürün sat', k: S => S.raf.satis >= 100, n: S => [S.raf.satis, 100], tl: 2000, git: 'urun' },
    { y: 'Odanı genişlet', k: S => S.alan > 0, tl: 2000, git: 'buyume' },
    { y: 'Kaliteyi 2. seviyeye çıkar', k: S => S.raf.ar.kalite >= 2, tl: 2000, git: 'arge' },
    { y: 'Bir rakibini geç', k: S => sira(S) <= 3, tl: 2500, git: 'pazar' },
    { y: '3 yazıcın olsun', k: S => S.yaz.length >= 3 || S.alan > 1, n: S => [S.yaz.length, 3], tl: 2500, git: 'yazici' },
    { y: 'Rafında 3 çeşit ürün olsun', k: S => S.raf.L.length > 2, n: S => [S.raf.L.length, 3], tl: 2500, git: 'urun' },
    { y: 'Bir çalışan al', k: S => S.isci > 1, tl: 2000, git: 'calisan' },
    { y: 'Ürünlerinden 25.000 TL kazan', k: S => S.raf.ciro >= 25000, n: S => [S.raf.ciro, 25000], tl: 3000, git: 'urun' },
    { y: '2. atölyeni aç', k: S => S.alan > 1, tl: 4000, git: 'buyume' },
    { y: 'Kaliteyi 4. seviyeye çıkar', k: S => S.raf.ar.kalite >= 4, tl: 4000, git: 'arge' },
    { y: '500 ürün sat', k: S => S.raf.satis >= 500, n: S => [S.raf.satis, 500], tl: 4000, git: 'urun' },
    { y: 'Sıralamada 2. ol', k: S => sira(S) <= 2, tl: 5000, git: 'pazar' },
    { y: '6 yazıcın olsun', k: S => S.yaz.length >= 6, n: S => [S.yaz.length, 6], tl: 5000, git: 'yazici' },
    { y: 'Rafında 5 çeşit ürün olsun', k: S => S.raf.L.length > 4, n: S => [S.raf.L.length, 5], tl: 5000, git: 'urun' },
    { y: 'Kaliteyi 6. seviyeye çıkar', k: S => S.raf.ar.kalite >= 6, tl: 6000, git: 'arge' },
    { y: '8 yazıcın olsun', k: S => S.yaz.length >= 8, n: S => [S.yaz.length, 8], tl: 6000, git: 'yazici' },
    { y: 'Semtin birincisi ol', k: S => sira(S) === 1, tl: 10000, git: 'pazar' },
    { y: 'Mağazanı aç', k: S => S.magaza > 0, tl: 10000, git: 'buyume' },
    { y: 'Mağazana müdür al', k: S => zin(S).some(d => d.mud), tl: 10000, git: 'magaza' },
    { y: 'Bir marka sözleşmesi bitir', k: S => S.soz?.biten > 0, tl: 15000, git: 'siparis' },
    { y: '2. mağazanı aç', k: S => S.magaza >= 2, tl: 20000, git: 'magaza' },
    { y: 'Bir vitrini tam tuttur', k: S => zin(S).some(d => d.belli && S.zincir.bil[d.s + ':' + d.v] >= 2), tl: 20000, git: 'magaza' },
    { y: '3 mağazan olsun', k: S => S.magaza >= 3, n: S => [S.magaza, 3], tl: 30000, git: 'magaza' },
    { y: 'Bir mağazanı geliştir', k: S => zin(S).some(d => d.sev > 1), tl: 30000, git: 'magaza' },
    { y: '5 mağazan olsun', k: S => S.magaza >= 5, n: S => [S.magaza, 5], tl: 50000, git: 'magaza' },
    { y: 'Kaliteyi son seviyeye çıkar', k: S => S.raf.ar.kalite >= 10, tl: 15000, git: 'arge' },
    { y: '7 mağazan olsun', k: S => S.magaza >= 7, n: S => [S.magaza, 7], tl: 80000, git: 'magaza' },
    { y: 'Bir mağazayı son seviyeye çıkar', k: S => zin(S).some(d => d.sev >= 4), tl: 80000, git: 'magaza' },
    { y: 'Şehirde 10 mağazan olsun', k: S => S.magaza >= 10, n: S => [S.magaza, 10], tl: 200000, git: 'magaza' },
  ];
  const adim = S => ADIM[S.raf.adim] || null, adimHazir = S => { const a = adim(S); return !!a && (S.raf.hazir === S.raf.adim || a.k(S)); };
  function adimAl(S) { if (!adimHazir(S)) return 0; const tl = adim(S).tl; S.raf.adim++; M.ode(S, tl); return tl; }

  /* Motorun her adımından sonra çağrılır; yeni olayları döndürür. */
  function tik(S, dt, ol) {
    const R = S.raf, y = [];
    for (const e of ol) if (e.tip === 'uretildi') { const p = bul(S, e.o.urun); if (p) p.stok += e.o.adet; }
    for (const m of S.yaz) m.rafBos = m.is ? 0 : (m.rafBos || 0) + dt;
    { const g = Math.floor(S.t / 24); if (R.gunNo !== g) { R.gunNo = g; R.gun.push(S.top.gelir); if (R.gun.length > 7) R.gun.shift(); } }
    if (R.is && (R.is.kalan -= dt) <= 0) { const d = R.is.d; R.is = null; const a0 = asama(S); R.ar[d]++; if (d === 'kalite') for (const p of R.L) if (!p.elle) p.fiyat = yuvar(piyasa(S, p.t)); y.push({ tip: 'arge', d, sev: R.ar[d], yeni: d === 'model' ? TURLER.find(t => TUR[t].sev === R.ar.model) : null, asama: asama(S) > a0 ? asama(S) : 0 }); }
    if (R.moda.hafta !== hafta(S)) { modaKur(S); for (const r of R.rakip) r.ciro = Math.min(r.ciro * (1.02 + rnd() * .02), 220000); if (acikMi(S)) y.push({ tip: 'moda' }); }
    const saatlik = (M.gece(S) ? .44 : 1.4) / 24 * dt;
    for (const p of R.L) if (p.stok > 0) {
      p.kes += gunluk(S, p) * saatlik; const n = Math.min(p.stok, Math.floor(p.kes)); if (!n) continue; p.kes -= n; p.stok -= n; const tl = n * p.fiyat; p.satis += n; p.bu += n; p.ciro += tl; R.satis += n; R.ciro += tl; M.ode(S, tl); for (const x of ['hafta', 'ay', 'top']) S[x].urun = (S[x].urun || 0) + tl;
      y.push({ tip: 'satti', id: p.id, n, tl }); if (!p.belli && p.bu >= BELLI) { p.belli = true; y.push({ tip: 'belli', id: p.id, tut: p.tut }); } if (!p.stok) y.push({ tip: 'rafbitti', id: p.id });
    } else p.kes = 0;
    if (R.L.length && S.t >= R.hamle) { R.hamle = S.t + arasi(70, 130); const h = hamle(S); if (h) y.push({ tip: 'rakip', h }); }
    if (R.L.length && (R.bos += dt) >= .4) { R.bos = 0; const e = otoBas(S); if (e) y.push(e); }
    { const s = sira(S); if (s < R.sira && S.t > 100) y.push({ tip: 'sira', s }); R.sira = s; }
    if (R.hazir !== R.adim && adimHazir(S)) { R.hazir = R.adim; y.push({ tip: 'adim' }); }
    return y;
  }

  const api = { TUR, TURLER, RENK, AR, ASAMA, asama, TUT, AC, RAKIP, tohum, tamamla, modaKat, gunluk, maliyet, enFiyat, piyasa, rakipFiyat, satan, eski, acikMi, acik, yer, bul, yeniUrun, yenile, yenileBedel, kaldir, fiyatVer, uretimde, plaSec, bas, arTL, arSaat, arBasla, sonrakiModel, reklamTL, reklamVer, ciro7, tablo, sira, ADIM, adim, adimHazir, adimAl, tik };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Urun = api;
})(typeof window !== 'undefined' ? window : globalThis);
