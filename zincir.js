/* Mağaza zinciri, markalarla sözleşme ve pazarlık, baskıyı elle sökme. Ekrandan bağımsızdır, Node ile de çalışır. window.Zincir
   S.zincir: L mağazalar [{ s semt, v vitrin, sev, mud müdür, ac açılış zamanı, vt vitrin değişme zamanı, ciro, net }], bil denenmiş vitrinler, olay müdürün sorusu, nova rakip zincir
   S.soz: teklif, L süren sözleşmeler. S.sok: L sökülmeyi bekleyen baskılar, seri üst üste temiz söküş */
(function (kok) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('./motor.js') : kok.Motor, U = node ? require('./urun.js') : kok.Urun;
  let rnd = Math.random; const tohum = f => { rnd = f || Math.random; }, sec = a => a[Math.floor(rnd() * a.length)], arasi = (a, b) => a + rnd() * (b - a), yuv = (n, k = 100) => Math.round(n / k) * k;

  /* ---- Semtler. talep günlük satış (TL), kira günlük (TL), kat bedel çarpanı, sever: vitrindeki ürün burada ne kadar tutar (0 tutmaz, 3 çok tutar) ---- */
  const SEMT = [
    { ad: 'Bizim Mahalle', huy: 'Çocuklu aileler, akşam yürüyüşleri', talep: 10200, kira: 1800, kat: 1, sever: { anahtarlik: 1, stand: 1, robot: 3, saksi: 2, kulaklik: 0, lamba: 2, saat: 1, satranc: 1 } },
    { ad: 'Çarşı', huy: 'Kalabalık, herkes hediyelik bakıyor', talep: 13800, kira: 3400, kat: 1.15, sever: { anahtarlik: 3, stand: 1, robot: 2, saksi: 1, kulaklik: 1, lamba: 2, saat: 1, satranc: 0 } },
    { ad: 'Üniversite', huy: 'Öğrenciler, yurt odaları, sınav haftaları', talep: 10500, kira: 1700, kat: .9, sever: { anahtarlik: 1, stand: 2, robot: 1, saksi: 0, kulaklik: 3, lamba: 2, saat: 0, satranc: 1 } },
    { ad: 'Sahil', huy: 'Yazlıkçılar, balkon sofraları, gün batımı', talep: 14400, kira: 3700, kat: 1.2, sever: { anahtarlik: 2, stand: 0, robot: 1, saksi: 2, kulaklik: 1, lamba: 3, saat: 0, satranc: 1 } },
    { ad: 'İstasyon', huy: 'Herkesin eli telefonda, treni bekliyor', talep: 12000, kira: 2500, kat: 1, sever: { anahtarlik: 2, stand: 3, robot: 1, saksi: 0, kulaklik: 2, lamba: 0, saat: 1, satranc: 0 } },
    { ad: 'Sanayi', huy: 'Ustalar mola saatini hiç şaşırmaz', talep: 9600, kira: 1200, kat: .8, sever: { anahtarlik: 2, stand: 1, robot: 0, saksi: 0, kulaklik: 1, lamba: 1, saat: 3, satranc: 2 } },
    { ad: 'Hastane', huy: 'Ziyaretçiler eli boş gelmek istemiyor', talep: 11400, kira: 2300, kat: .95, sever: { anahtarlik: 1, stand: 1, robot: 2, saksi: 3, kulaklik: 0, lamba: 1, saat: 0, satranc: 1 } },
    { ad: 'Stadyum', huy: 'Maç günü sel gibi taraftar', talep: 13200, kira: 2900, kat: 1.1, sever: { anahtarlik: 3, stand: 1, robot: 1, saksi: 0, kulaklik: 2, lamba: 0, saat: 2, satranc: 0 } },
    { ad: 'Eski Kent', huy: 'Çınar altında kahve, bitmeyen oyunlar', talep: 12000, kira: 2100, kat: 1, sever: { anahtarlik: 2, stand: 0, robot: 0, saksi: 2, kulaklik: 0, lamba: 1, saat: 2, satranc: 3 } },
    { ad: 'Gökdelenler', huy: 'Tertemiz masalar, dolu cüzdanlar', talep: 19200, kira: 6000, kat: 1.45, sever: { anahtarlik: 0, stand: 2, robot: 0, saksi: 3, kulaklik: 2, lamba: 1, saat: 2, satranc: 2 } },
  ];
  const HEDEF = SEMT.length, TUT = [.6, 1, 1.4, 1.85], TUTAD = ['Tutmadı', 'İdare eder', 'Tuttu', 'Çok tuttu'], DENE = 72;   // vitrin kaç saatte belli olur
  /* Müdürler: her birinin bir iyi, bir kötü yanı var. maas günlük */
  const MUDUR = {
    satici: { ad: 'Satıcı', y: 'Kapıdan gireni boş çevirmez: satış %30 fazla. Pahalıya çalışır.', maas: 1700, kat: 1.3 },
    tutumlu: { ad: 'Tutumlu', y: 'Kirayı yarıya indirir, ışığı bile sayar. Satışa etkisi yok.', maas: 700, kat: 1, kira: .5 },
    titiz: { ad: 'Titiz', y: 'Çıkan işleri sana sormadan çözer, satış %10 fazla.', maas: 1100, kat: 1.1, cozer: true },
    hevesli: { ad: 'Hevesli', y: 'Ucuz ve acemi. Her hafta öğrenir, sonunda en iyisi olur.', maas: 350, kat: .85, ogrenir: .07, enCok: 1.45 },
  };
  const MUDURSUZ = .55, MUDUR_TL = 5000, SEV = 4, SEVKAT = .4;
  const sayi = n => Math.round(n).toLocaleString('tr-TR');

  const say = S => S.zincir ? S.zincir.L.length : 0, dukkan = (S, s) => S.zincir.L.find(d => d.s === +s) || null;
  /* n. mağazanın bedeli: her yenisi daha pahalı, semte göre değişir. Rakip zincir girdiyse %25 ucuzlar (ama talep de düşer) */
  const BASAMAK = [1, 1.6, 2.4, 3.4, 4.8, 6.6, 8.8, 11.5, 15, 19];
  const bedel = (S, s) => say(S) ? yuv(M.MAGAZA.bedel * BASAMAK[Math.min(9, say(S))] * SEMT[s].kat * M.zorlukAyar(S).mag * (S.zincir.nova.girdi[s] ? .75 : 1), 5000) - (S.zincir.ind || 0) : M.magazaBedel(S);
  const enUcuz = S => Math.min(...SEMT.map((_, s) => s).filter(s => !dukkan(S, s)).map(s => bedel(S, s)));
  const vitrinler = S => U.TURLER.filter(t => U.TUR[t].sev <= S.raf.ar.model);
  const mudurKat = (S, d) => { const m = d.mud && MUDUR[d.mud.tip]; return !m ? MUDURSUZ : m.ogrenir ? Math.min(m.enCok, m.kat + m.ogrenir * Math.floor((S.t - d.mud.gir) / 168)) : m.kat; };
  const kiraTL = (S, d) => Math.round(SEMT[d.s].kira * M.zorlukAyar(S).kira * (d.mud && MUDUR[d.mud.tip].kira || 1)), maasTL = d => d.mud ? MUDUR[d.mud.tip].maas : 0;
  /* Günlük satış. v verilirse o vitrinle tahmin eder; denenmemiş vitrin "idare eder" sayılır. */
  function satis(S, d, v = d.v, tahmin = false) {
    const Q = SEMT[d.s], bil = S.zincir.bil[d.s + ':' + v], tut = tahmin && bil == null ? 1 : Q.sever[v], yeni = !tahmin && S.t - d.vt < 24 ? .7 : 1;
    return Q.talep * TUT[tut] * (1 + SEVKAT * (d.sev - 1)) * mudurKat(S, d) * (.6 + .1 * S.puan) * (1 + .03 * S.raf.ar.kalite) * (1 + .015 * S.raf.ar.marka) * (S.raf.moda.sicak.includes(v) ? 1.25 : S.raf.moda.soguk === v ? .85 : 1) * M.zorlukAyar(S).satis * yeni * (S.zincir.sarp ? 1.08 : 1) * (S.faruk.ortak ? 1.05 : 1) * (d.et && S.t < d.et.son ? d.et.kat : 1) * (S.zincir.nova.girdi[d.s] ? .8 : 1);
  }
  const net = (S, d) => satis(S, d) - kiraTL(S, d) - maasTL(d), toplamNet = S => S.zincir.L.reduce((t, d) => t + net(S, d), 0), toplamSatis = S => S.zincir.L.reduce((t, d) => t + satis(S, d), 0);
  const sevTL = (S, d) => yuv(SEMT[d.s].talep * 7 * d.sev * M.zorlukAyar(S).mag, 1000);

  /* İlk mağaza motorun şartlarıyla açılır (10 makine, semt birinciliği); sonrakiler için yalnız para gerekir. */
  function ac(S, s, v) {
    s = +s; if (!SEMT[s] || dukkan(S, s)) return 'Burada zaten mağazan var'; if (!vitrinler(S).includes(v)) return 'Bu ürün henüz açık değil';
    if (!say(S)) { const h = M.magazaAc(S); if (h) return h; } else { const b = bedel(S, s); if (S.kasa < b) return 'Kasada yeterli para yok'; M.ode(S, -b, 'yatirim'); S.magaza++; S.zincir.ind = 0; }
    S.zincir.L.push({ s, v, sev: 1, mud: null, ac: S.t, vt: S.t, belli: S.zincir.bil[s + ':' + v] != null, ciro: 0, net: 0, et: null }); if (S.zincir.nova.hedef === s) S.zincir.nova = { ...S.zincir.nova, hedef: null, t: S.t + arasi(170, 260) }; return '';
  }
  function vitrin(S, s, v) { const d = dukkan(S, s); if (!d || d.v === v) return ''; if (!vitrinler(S).includes(v)) return 'Bu ürün henüz açık değil'; d.v = v; d.vt = S.t; d.belli = S.zincir.bil[d.s + ':' + v] != null; return ''; }
  function gelistir(S, s) { const d = dukkan(S, s); if (!d || d.sev >= SEV) return 'Bu mağaza en iyi halinde'; const b = sevTL(S, d); if (S.kasa < b) return 'Kasada yeterli para yok'; M.ode(S, -b, 'yatirim'); d.sev++; return ''; }
  /* Müdür adayları: üç farklı huy, isimleri kadrodan. Mağaza başına aynı üçü bekler, alınca yenilenir. */
  function adaylar(S, s, adlar) { const d = dukkan(S, s); if (!d.aday) { const t = Object.keys(MUDUR), at = Math.floor(rnd() * t.length), kul = S.zincir.L.map(x => x.mud?.ad); d.aday = t.filter((_, i) => i !== at).map(tip => { let ad, n = 0; do ad = sec(adlar); while ((kul.includes(ad) || S.calisan.includes(ad)) && n++ < 40); kul.push(ad); return { tip, ad }; }); } return d.aday; }
  function mudurAl(S, s, n) { const d = dukkan(S, s), a = d?.aday?.[n]; if (!a) return 'Yok'; if (S.kasa < MUDUR_TL) return 'Kasada yeterli para yok'; M.ode(S, -MUDUR_TL, 'maas'); d.mud = { ...a, gir: S.t }; d.aday = null; return ''; }

  /* ---- Mağazalardan gelen sorular. para günlük satışın katı; kat: satış çarpanı, gun: kaç gün; sans: tutma ihtimali, ters: tutmazsa ---- */
  const OLAY = [
    { id: 'cam', y: 'Vitrin camı çatladı. Bekçi “kedi yaptı” diyor ama kedi gayet sakin.', sec: [['Hemen değiştir', { para: -.25 }, 'Pırıl pırıl oldu. Kedi de beğendi.'], ['Bantla, idare et', { kat: .8, gun: 4 }, 'Bandı kalp şeklinde yaptım, belki anlaşılmaz.']] },
    { id: 'gezi', y: 'Kapıda kırk çocukla bir öğretmen var. Hepsi aynı anda “Bu ne, bu ne?” diyor.', sec: [['Herkese küçük hediye', { para: -.15, kat: 1.35, gun: 4 }, 'Akşam kırk anne baba geldi. Kasaya yetişemedik!'], ['Gezsinler, dokunmasınlar', { puan: .03 }, 'Dokundular. Ama teşekkür de ettiler.']] },
    { id: 'dizi', y: 'Bir dizi ekibi geldi, mağazayı bir gün kapatıp çekim yapmak istiyorlar. Başrol çok ünlüymüş, ben tanımadım.', sec: [['Kapat, çeksinler', { para: 1.3, kat: .1, gun: 1 }, 'Parayı peşin verdiler. Başrol bizden imza istedi.'], ['Çeksinler ama açık kalalım', { sans: .55, kat: 1.7, gun: 3, ters: { kat: .7, gun: 1 } }, 'Millet sahneyi görmeye geldi, eli dolu çıktı!', 'Herkes çekimi izledi, kimse alışveriş yapmadı.']] },
    { id: 'kira', y: 'Dükkân sahibi geldi. “Her yer zamlandı” diyor, eliyle de üç işareti yapıyor.', sec: [['Bir kerelik farkı öde', { para: -.4 }, 'Aldı, çayını içti, gitti. Mutlu ayrıldı.'], ['Çay ver, konuşalım', { sans: .6, puan: .02, ters: { para: -.7 } }, 'Üçüncü çayda vazgeçti. Oğlunu anlattı, dinledik.', 'Beş çay içti, yine de istedi. Üstüne gecikme koydu.']] },
    { id: 'kuyruk', y: 'Kuyruk karşı kaldırıma taştı. Birisi simit satmaya başladı bile.', sec: [['İki kasa daha açalım', { para: -.12, kat: 1.4, gun: 3 }, 'Yetiştik! Simitçi de memnun.'], ['Beklesinler, havamız olur', { sans: .45, kat: 1.5, gun: 2, ters: { kat: .75, gun: 3 } }, 'Kuyruğu gören kuyruğa girdi. İnsanlar tuhaf.', 'Yağmur yağdı, herkes dağıldı.']] },
    { id: 'tabela', y: 'Yeni tabela geldi. Üstünde “BASKİ ATÖYLESİ” yazıyor. Tabelacı “Böyle daha samimi” diyor.', sec: [['Yeniden yaptır', { para: -.2 }, 'Bu sefer doğru. Eskisini duvara astım, çok komik.'], ['Kalsın, konuşulsun', { sans: .6, kat: 1.45, gun: 4, ters: { kat: .85, gun: 3 } }, 'Fotoğrafı bütün şehri dolaştı. Yanlış tabela turisti geldi!', 'İki dil bilimci şikâyet yazdı. Uzun yazmışlar.']] },
    { id: 'muzik', y: 'Kapının önünde bir akordeoncu çalıyor. Güzel çalıyor ama hep aynı şarkı.', sec: [['İçeri davet et', { para: -.05, kat: 1.25, gun: 3 }, 'İkinci şarkıyı da öğrendi. Müşteri dans ederek giriyor.'], ['Bahşiş ver, gitsin', { para: -.03 }, 'Teşekkür etti, karşı kaldırımda devam ediyor.']] },
    { id: 'iade', y: 'Bir amca on iki parça iade getirdi. “Çok sağlam, bozulmuyor, yenisini alamıyorum” diyor.', sec: [['Parasını geri ver', { para: -.15, puan: .1 }, 'Amca şaşırdı, on iki komşusuna anlatmış.'], ['Yanlarına bir parça hediye et', { para: -.03, sans: .7, puan: .06, ters: { puan: -.05 } }, 'On üç parçayla mutlu mutlu gitti.', '“Ben az sadaka mı istedim?” dedi, kapıyı çarptı.']] },
    { id: 'fener', y: 'Bütün sokağın elektriği kesildi. Karanlıkta bir tek bizim gece lambaları yanıyor.', sec: [['Lambaları sokağa diz', { para: -.08, kat: 1.4, gun: 3, puan: .05 }, 'Sokak masal gibi oldu. Herkes bizi konuşuyor.'], ['Kapatalım, erken çıkalım', { kat: .7, gun: 1 }, 'Ekip dinlendi. Ben de uyuyakalmışım zaten.']] },
    { id: 'kedi', y: 'Mağazaya bir kedi yerleşti. En pahalı ürünün üstünde uyuyor, müşteri de uyandırmaya kıyamıyor.', sec: [['Kadroya al, adını koy', { para: -.02, kat: 1.2, gun: 5 }, 'Adını “Filament” koyduk. Kıvrılıp duruyor.'], ['Nazikçe dışarı', { puan: -.03 }, 'Camdan bakıyor. Bütün mahalle de bize bakıyor.']] },
    { id: 'toplu', y: 'Bir şirket iki yüz parça istiyor ama raflar boşalacak. Yarın gelen müşteri ne yapacak bilmem.', sec: [['Ver gitsin', { para: .9, kat: .6, gun: 2 }, 'Raflar tamtakır, kasa dopdolu.'], ['Yarısını ver', { para: .4 }, 'İkisini de idare ettik. Şirket yine arayacakmış.']] },
    { id: 'usta', y: 'Yandaki pideci ortak kampanya öneriyor: “Pide yiyene anahtarlık, anahtarlık alana ayran.”', sec: [['Olur, deneyelim', { sans: .7, kat: 1.45, gun: 4, ters: { para: -.12 } }, 'Kapıda ayran kuyruğu var. Hepsi elinde poşetle çıkıyor!', 'Herkes ayranı içip gitti. Ürünler de biraz pide kokuyor.'], ['Biz ayrı takılalım', { puan: .02 }, 'Pideci üzüldü ama bir pide yine de getirdi.']] },
  ];
  const BUL = Object.fromEntries(OLAY.map(o => [o.id, o]));
  function uygula(S, d, e) { const g = Math.max(8000, satis(S, d)); const r = {}; if (e.para) { r.tl = yuv(g * e.para, 50); M.ode(S, r.tl, r.tl < 0 ? 'bakim' : undefined); } if (e.kat) { d.et = { kat: e.kat, son: S.t + e.gun * 24 }; r.kat = e.kat; r.gun = e.gun; } if (e.puan) { S.puan = Math.max(1, Math.min(5, S.puan + e.puan)); r.puan = e.puan; } return r; }
  /* Oyuncunun cevabı: { cevap, tl, kat, gun, puan } */
  function cevapla(S, n) { const o = S.zincir.olay, d = o && dukkan(S, o.s), c = o && BUL[o.id].sec[n]; if (!d || !c) return null; const e = c[1], iyi = e.sans == null || rnd() < e.sans; S.zincir.olay = null; return { cevap: iyi ? c[2] : c[3], ...uygula(S, d, iyi ? e : e.ters) }; }
  const olayTL = (S, o, n) => { const e = BUL[o.id].sec[n][1], d = dukkan(S, o.s); return e.para ? yuv(Math.max(8000, satis(S, d)) * e.para, 50) : 0; };

  /* ---- Pazarlık: marka siparişi ya da sözleşme teklifi için bir kere. n: 0 az, 1 orta, 2 çok ister ---- */
  const ISTE = [[.1, .88, 'Büyük ihtimalle kabul eder'], [.2, .58, 'Yarı yarıya'], [.35, .28, 'Zor, kaçırabilirsin']];
  const pazarSans = (S, marka, n) => Math.max(.08, Math.min(.96, ISTE[n][1] + (S.puan - 3.7) * .14 + Math.min(.12, (S.marka[marka] || 0) * .02) - (S.gec[marka] || 0) * .04));
  /* Sonuç: { k: 'oldu' | 'orta' | 'ayni' | 'gitti', fark } */
  function pazarlik(S, marka, n) { const [ist] = ISTE[n], z = rnd(), p = pazarSans(S, marka, n); if (z < p) return { k: 'oldu', fark: ist }; const kac = [0, .3, .6][n]; if (n && rnd() < kac) return { k: 'gitti', fark: 0 }; return n ? { k: 'orta', fark: n > 1 ? .08 : .06 } : { k: 'ayni', fark: 0 }; }
  function sipPazarlik(S, id, n) { const o = S.sip.find(o => o.id === +id); if (!o || !o.marka || o.paz || o.sozl) return null; o.paz = 1; const r = pazarlik(S, o.marka, n); if (r.fark) { o.fark = (o.fark || 0) + r.fark; o.ucret = M.bedel(o); } if (r.k === 'gitti') S.sip = S.sip.filter(x => x !== o); return r; }

  /* ---- Sözleşme: marka günler sürecek büyük bir iş verir. Kabul edince tablalar makinelere kendiliğinden girer, bitince prim gelir, yetişmezse ceza kesilir. ---- */
  const SOZ = { is: 45, makine: 4, prim: .3, ceza: .2, fark: .1 }, sozAcik = S => S.bitenIs >= SOZ.is && S.yaz.length >= SOZ.makine, enCokSoz = S => S.yaz.length >= 8 ? 2 : 1;
  const hizi = S => S.yaz.reduce((t, y) => t + (y.kapali ? 0 : 1 / M.MODELLER[y.m].sure), 0);
  function teklif(S) {
    const kul = S.soz.L.map(x => x.marka), m = sec(M.MARKALAR.filter(m => !kul.includes(m.ad))), [ad, tane, sigar] = sec(m.urun), gunu = 4 + Math.floor(rnd() * 5), adetP = sigar * Math.max(1, Math.floor(600 / (sigar * tane))), gP = adetP * tane;
    const parti = Math.max(4, Math.round(hizi(S) * 560 * gunu * arasi(.28, .56) / gP)); return { id: S.no++, marka: m.ad, ad, tane, sigar, adet: adetP, parti, gun: gunu, fark: SOZ.fark, paz: 0, son: S.t + 60 };
  }
  const partiIs = (S, z) => { const o = { id: 0, kod: 'promo', marka: z.marka, sozl: z.id, ad: z.ad, tane: z.tane, sigar: z.sigar, adet: z.adet, zor: 5, tur: 'PLA', renkli: false, acele: false, sinif: 0, kez: 1, fark: z.fark, soz: 'Sözleşmeli iş.', gel: S.t }; o.gram = o.tane * o.adet; o.saat = M.isSaat(o); o.ucret = M.bedel(o); return o; };
  /* Teklifin özeti: iş parası, bitince gelen prim, ceza, makinelerin yüzde kaçını doldurur */
  function sozHesap(S, z) { const o = partiIs(S, z), is = o.ucret * z.parti, prim = yuv(is * SOZ.prim), saat = o.saat * z.parti * Math.pow(.95, S.raf.ar.sanayi); return { is, prim, toplam: is + prim, ceza: yuv(is * SOZ.ceza), adet: z.adet * z.parti, gram: o.gram * z.parti, yuk: Math.round(saat / (hizi(S) * 24 * z.gun) * 100) }; }
  function sozPazarlik(S, n) { const z = S.soz.teklif; if (!z || z.paz) return null; z.paz = 1; const r = pazarlik(S, z.marka, n); z.fark += r.fark; if (r.k === 'gitti') S.soz.teklif = null; return r; }
  const teklifSonra = S => { S.soz.t = S.t + 24 * arasi(3, 7); };
  function sozAl(S) { const z = S.soz.teklif; if (!z) return 'Teklif kalmadı'; if (S.soz.L.length >= enCokSoz(S)) return 'Önce süren sözleşmen bitsin'; const h = sozHesap(S, z); S.soz.L.push({ ...z, biten: 0, son: S.t + z.gun * 24, bas: S.t, prim: h.prim, ceza: h.ceza }); S.soz.teklif = null; teklifSonra(S); return ''; }
  function sozRet(S) { S.soz.teklif = null; teklifSonra(S); }
  const makinede = (S, id) => S.yaz.reduce((t, y) => t + [y.is, ...y.sira].filter(q => q && q.o.sozl === id).length, 0);
  /* Sıradaki tablayı koyar: önce boş makine, yoksa kuyruğu boş olan. Makinelerin en çok %85'ini kullanır ki öteki işler de yürüsün. */
  function sozKoy(S) {
    const acik = S.yaz.filter(y => !y.kapali).length, dolu = S.yaz.filter(y => [y.is, ...y.sira].some(q => q && q.o.sozl)).length; if (dolu >= Math.max(1, Math.ceil(acik * .85))) return null;
    for (const z of [...S.soz.L].sort((a, b) => a.son - b.son)) {
      let o = S.sip.find(o => o.sozl === z.id); if (!o && z.biten + makinede(S, z.id) >= z.parti) continue;
      let yi = S.yaz.findIndex(y => !y.is && !y.kapali), sirada = false; if (yi < 0) { sirada = true; let en = 1e9; S.yaz.forEach((y, i) => { if (y.is && !y.kapali && !y.is.bozuk && !y.sira.length && !y.is.o.sozl && y.is.kalan < en) { en = y.is.kalan; yi = i; } }); } if (yi < 0) return null;
      const g = z.adet * z.tane; let f = U.plaSec(S, g), al = 0; if (!f) { al = Math.max(2, Math.ceil(g / 1000)); if (S.kasa - M.filFiyat(S, 'esun') * al < 200 || M.filamentAl(S, 'esun', al)) return null; f = 'esun'; }
      if (!o) { o = { ...partiIs(S, z), id: S.no++ }; S.sip.push(o); } o.teslim = Math.max(1, z.son - S.t); o.son = z.son; if (M.basla(S, o.id, yi, 'normal', f)) { S.sip = S.sip.filter(x => x !== o); return null; }
      return { tip: 'basladi', yi, kim: 0, o, sirada, soz: true };
    } return null;
  }

  /* ---- Elle sökme: biten baskı bir süre tablada bekler. Temiz söken prim alır, seri büyüdükçe prim de büyür. Dokunmayanınkini ekip söker, kayıp olmaz. ---- */
  const SOK = { pay: .07, saat: 12, enCok: 6, seri: 10 }, sokPrim = (S, tl) => Math.max(5, Math.round(tl * SOK.pay * (1 + .1 * Math.min(SOK.seri, S.sok.seri)) / 5) * 5);
  /* temiz: sökülen her parça için true/false, S.sok.L sırasıyla. Toplam prim, temiz sayısı ve yeni seri döner. */
  function sokBitir(S, temiz) { let tl = 0, n = 0; const L = S.sok.L.splice(0, temiz.length); L.forEach((x, i) => { if (temiz[i]) { tl += sokPrim(S, x.tl); S.sok.seri++; n++; } else S.sok.seri = 0; }); S.sok.en = Math.max(S.sok.en, S.sok.seri); S.sok.top += n; if (tl) M.ode(S, tl); return { tl, n, seri: S.sok.seri, hepsi: n === L.length }; }

  function tamamla(S) {
    S.zincir = S.zincir || { L: [], bil: {}, olay: null, olayT: 0, son: [], nova: { girdi: {}, hedef: null, t: 0, son: 0 }, pay: 0 };
    if (S.magaza && !say(S)) { S.zincir.L.push({ s: 0, v: vitrinler(S).includes('robot') ? 'robot' : 'anahtarlik', sev: 1, mud: null, ac: S.t, vt: S.t, belli: false, ciro: 0, net: 0, et: null }); S.magaza = 1; }   // zincirden önce açılmış mağaza
    S.soz = S.soz || { teklif: null, L: [], t: 0, biten: 0 }; S.sok = S.sok || { L: [], seri: 0, en: 0, top: 0 }; return S;
  }
  const kapida = h => h >= 9.5 && h < 21;
  /* Motorun her adımından sonra çağrılır; yeni olayları döndürür. */
  function tik(S, dt, ol) {
    const Z = S.zincir, y = [], sa = M.saat(S);
    for (const e of ol) {
      if (e.tip === 'bitti' && !e.o.veresiye && !e.gec || e.tip === 'uretildi') { S.sok.L.push({ no: M.yerNo(S, e.yi), id: e.o.id, ad: e.o.ad, kod: e.o.kod, u: e.o.urun ? U.bul(S, e.o.urun)?.t : undefined, tl: e.tip === 'bitti' ? e.tl : e.o.gram * 2, son: S.t + SOK.saat }); if (S.sok.L.length > SOK.enCok) S.sok.L.splice(1, 1); }
      if (e.tip === 'bitti' && e.o.sozl) { const z = S.soz.L.find(z => z.id === e.o.sozl); if (z) { z.biten++; if (z.biten >= z.parti) { S.soz.L = S.soz.L.filter(x => x !== z); S.soz.biten++; M.ode(S, z.prim); S.puan = Math.min(5, S.puan + .12); y.push({ tip: 'sozbitti', z }); } } }
    }
    if (S.sok.L.length) S.sok.L = S.sok.L.filter(x => x.son > S.t);
    /* sözleşmeler */
    if (sozAcik(S)) {
      if (!S.soz.t) S.soz.t = S.t + 6; if (S.soz.teklif && S.t > S.soz.teklif.son) { sozRet(S); y.push({ tip: 'teklifgitti' }); }
      if (!S.soz.teklif && S.soz.L.length < enCokSoz(S) && S.t >= S.soz.t && kapida(sa)) { S.soz.teklif = teklif(S); y.push({ tip: 'teklif' }); }
      for (const z of [...S.soz.L]) if (S.t > z.son) { S.soz.L = S.soz.L.filter(x => x !== z); S.sip = S.sip.filter(o => o.sozl !== z.id); for (const m of S.yaz) m.sira = m.sira.filter(q => q.o.sozl !== z.id || (S.fil[q.fil] += q.o.gram, false)); const c = Math.round(z.ceza * (1 - z.biten / z.parti)); M.ode(S, -c, 'bakim'); S.puan = Math.max(1, S.puan - .2); S.gec[z.marka] = (S.gec[z.marka] || 0) + 1; y.push({ tip: 'sozkacti', z, tl: c }); }
      if (S.soz.L.length && (S.soz.bos = (S.soz.bos || 0) + dt) >= .3) { S.soz.bos = 0; const e = sozKoy(S); if (e) y.push(e); }
    }
    /* mağazalar: satış saatlere yayılır, kira ve maaş içinden düşer */
    for (const d of Z.L) {
      const b = satis(S, d) * (M.gece(S) ? .44 : 1.4) / 24 * dt, k = kiraTL(S, d) / 24 * dt, m = maasTL(d) / 24 * dt; M.ode(S, b); M.ode(S, -k, 'kira'); M.ode(S, -m, 'maas'); for (const x of ['hafta', 'ay', 'top']) S[x].dukkan = (S[x].dukkan || 0) + b; d.ciro += b; d.net += b - k - m; Z.pay += b - k - m;
      if (!d.belli && S.t - d.vt >= DENE) { d.belli = true; const tut = SEMT[d.s].sever[d.v]; Z.bil[d.s + ':' + d.v] = tut; y.push({ tip: 'vitrin', s: d.s, v: d.v, tut }); }
    }
    if (Z.L.length) {
      if (Z.olay && S.t > Z.olay.son) { y.push({ tip: 'olaygecti', s: Z.olay.s }); Z.olay = null; }
      if (!Z.olayT) Z.olayT = S.t + arasi(40, 70);
      if (!Z.olay && S.t >= Z.olayT && kapida(sa)) {
        Z.olayT = S.t + arasi(60, 120); const d = sec(Z.L), o = sec(OLAY.filter(o => !Z.son.includes(o.id))); Z.son = [...Z.son, o.id].slice(-9);
        if (d.mud && MUDUR[d.mud.tip].cozer) { const e = o.sec[0][1]; uygula(S, d, e); y.push({ tip: 'cozdu', s: d.s, ad: d.mud.ad }); } else { Z.olay = { s: d.s, id: o.id, son: S.t + 48 }; y.push({ tip: 'olay', s: d.s }); }
      }
      const N = Z.nova; if (!N.t) N.t = S.t + arasi(120, 200);   // rakip zincir boş bir semte göz koyar: önce davranan alır
      if (N.hedef != null) { if (S.t > N.son) { N.girdi[N.hedef] = 1; y.push({ tip: 'novagirdi', s: N.hedef }); N.hedef = null; N.t = S.t + arasi(170, 280); } }
      else if (S.t >= N.t && Z.L.length < HEDEF && Object.keys(N.girdi).length < 4) { const b = SEMT.map((_, s) => s).filter(s => !dukkan(S, s) && !N.girdi[s]); if (b.length > 1) { N.hedef = sec(b); N.son = S.t + arasi(130, 190); y.push({ tip: 'nova', s: N.hedef }); } else N.t = 1e9; }
      if (Z.L.length >= HEDEF && !Z.bitti) { Z.bitti = S.t; y.push({ tip: 'sehir' }); }
    }
    return y;
  }
  const api = { SEMT, HEDEF, TUTAD, DENE, MUDUR, MUDUR_TL, SEV, OLAY, BUL, ISTE, SOZ, SOK, tohum, tamamla, tik, say, dukkan, bedel, enUcuz, vitrinler, mudurKat, kiraTL, maasTL, satis, net, toplamNet, toplamSatis, sevTL, ac, vitrin, gelistir, adaylar, mudurAl, cevapla, olayTL, pazarSans, sipPazarlik, sozAcik, enCokSoz, sozHesap, sozPazarlik, sozAl, sozRet, makinede, sokPrim, sokBitir, sayi };
  if (node) module.exports = api; else kok.Zincir = api;
})(typeof window !== 'undefined' ? window : globalThis);
