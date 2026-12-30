/* Hikaye ve haftalık görevler. Ekrandan bağımsızdır, motorun üstünde çalışır (test/denge.js de kullanır). */
(function (kok) {
  'use strict';
  const M = typeof module !== 'undefined' && module.exports ? require('./motor.js') : kok.Motor, K = typeof module !== 'undefined' && module.exports ? require('./kadro.js') : kok.Kadro;
  // ad, kim olduğu, çizim: saç rengi, saç biçimi, üst rengi
  const KISI = {
    nermin: { ad: 'Nermin Teyze', kim: 'Üst kat komşun', sac: '#B9BEC6', tip: 'topuz', ust: '#7A5C8E', kadin: true, ten: '#F0C6A6', goz: '#6D7B8A', aks: 1 },
    kadir: { ad: 'Kadir Usta', kim: 'Sanayide oto tamircisi', sac: '#4A4E57', tip: 'kisa', ust: '#2F5E8C', aks: 2, sapka: '#2F5E8C', ten: '#DDA078', sakal: 2, tur: 'gom' },
    defne: { ad: 'Defne', kim: 'Üniversitenin cosplay kulübünden', sac: '#8C3F2E', tip: 'uzun', ust: '#D98A1F', kadin: true, ten: '#F8DAC4', goz: '#3F7F52' },
    serkan: { ad: 'Serkan', kim: 'Karşıdaki Turbo Baskı’nın sahibi', dukkan: 'Turbo Baskı', sac: '#1E2430', tip: 'dik', ust: '#A83A34', tur: 'gom', sakal: 1, ten: '#EDBB96' },
    gizem: { ad: 'Gizem', kim: 'Üç gün sonra evleniyor', sac: '#3B2A22', tip: 'topuz', ust: '#C9D3DF', kadin: true, tur: 'gom', ten: '#EDBB96' },
    dursun: { ad: 'Dursun Dede', kim: 'Zemin katta oturan emekli saatçi', sac: '#D5DAE0', tip: 'kel', ust: '#6B5A48', aks: 1, sakal: 2, tur: 'gom', ten: '#EDBB96' },
    zelis: { ad: 'Zeliş', kim: 'Alt kattaki 9 yaşındaki mucit', sac: '#5B3A22', tip: 'kuyruk', ust: '#E0705C', kadin: true, ten: '#F8DAC4', goz: '#5B3720' },
    berna: { ad: 'Berna Şef', kim: 'Alt sokaktaki kafenin sahibi', sac: '#A8472E', tip: 'kut', ust: '#F1F4F7', kadin: true, tur: 'gom', ten: '#EDBB96', goz: '#3F7F52' },
    rifat: { ad: 'Rıfat Bey', kim: 'Apartman yöneticisi', sac: '#6B7480', tip: 'kisa', ust: '#4A5E78', tur: 'gom', aks: 1, sakal: 2, ten: '#F0C6A6' },
    hatice: { ad: 'Hatice Kaptan', kim: 'Balıkçı teknesinin kaptanı', sac: '#4A4E57', tip: 'kuyruk', ust: '#27466E', kadin: true, aks: 2, sapka: '#F6F8FA', ten: '#DDA078' },
    songul: { ad: 'Songül Abla', kim: 'Cuma pazarında tezgâhı var', sac: '#3B2A22', tip: 'topuz', ust: '#4F8C74', kadin: true, ten: '#DDA078' },
    metin: { ad: 'Metin', kim: 'Gezici tiyatronun dekorcusu', sac: '#8C5A2B', tip: 'kivircik', ust: '#7A3E63', tur: 'gom', sakal: 3, ten: '#EDBB96' },
    baran: { ad: 'Baran', kim: 'Garajda uzay filmi çekiyor', sac: '#16243A', tip: 'dik', ust: '#2C3A4D', aks: 3, sakal: 1, ten: '#DDA078' },
    ipek: { ad: 'İpek', kim: 'Kutu oyunu tasarlıyor', sac: '#C99A4B', tip: 'kivircik', ust: '#5E95CF', kadin: true, aks: 1, ten: '#F8DAC4', goz: '#3B7CC4' },
    aylin: { ad: 'Aylin Hoca', kim: 'Kazıdan yeni dönmüş bir arkeolog', sac: '#7A4A28', tip: 'kuyruk', ust: '#C2A878', kadin: true, tur: 'gom', aks: 2, sapka: '#A9876B', ten: '#EDBB96' },
    melike: { ad: 'Melike', kim: 'Karşıdaki Robot Baskı’nın sahibi', dukkan: 'Robot Baskı', sac: '#16243A', tip: 'kut', ust: '#A83A34', kadin: true, tur: 'gom', ten: '#F8DAC4' },
    tarik: { ad: 'Tarık', kim: 'Okuldan sıra arkadaşın, Baskı Kralı’nın sahibi', dukkan: 'Baskı Kralı', sac: '#5B3A22', tip: 'dik', ust: '#8A3E8C', tur: 'gom', ten: '#EDBB96' },
    nevin: { ad: 'Nevin Hanım', kim: 'On iki dükkânlı Ucuzluk Sarayı’nın sahibi', dukkan: 'Ucuzluk Sarayı', sac: '#B9BEC6', tip: 'kut', ust: '#B4631A', kadin: true, tur: 'gom', aks: 1, ten: '#F0C6A6' },
    hakan: { ad: 'Hakan Hoca', kim: 'Mahalle takımının antrenörü', sac: '#2A2F3A', tip: 'kisa', ust: '#B5453C', aks: 2, sapka: '#B5453C', sakal: 1, ten: '#DDA078' },
    lale: { ad: 'Lale Müdür', kim: 'Yüz yıllık okulun müdürü', sac: '#7A4A28', tip: 'topuz', ust: '#235691', kadin: true, tur: 'gom', aks: 1, ten: '#EDBB96' },
    cihan: { ad: 'Cihan', kim: 'Bir rock grubunun menajeri', sac: '#16243A', tip: 'uzun', ust: '#1F2B3B', aks: 3, sakal: 3, ten: '#EDBB96' },
    fiko: { ad: 'Palyaço Fiko', kim: 'Yan binadaki doğum gününe geç kalmış', sac: '#E2694C', tip: 'kivircik', ust: '#F0A233', tur: 'gom', ten: '#F8DAC4' },
    sukru: { ad: 'Şükrü Bey', kim: 'Çatıda uzaylı arıyor', sac: '#B9BEC6', tip: 'dik', ust: '#4F8C74', aks: 3, sakal: 3, ten: '#F0C6A6' },
    perihan: { ad: 'Perihan Hanım', kim: 'Polisiye yazarı', sac: '#2A2F3A', tip: 'kut', ust: '#5B4A78', kadin: true, aks: 1, tur: 'gom', ten: '#F8DAC4' },
    sude: { ad: 'Veteriner Sude', kim: 'Elinde üç ayaklı bir kaplumbağa var', sac: '#8C5A2B', tip: 'topuz', ust: '#8DB6E0', kadin: true, ten: '#EDBB96' },
    poyraz: { ad: 'Poyraz', kim: '400 bin takipçili yayıncı', sac: '#C99A4B', tip: 'dik', ust: '#D58FA3', aks: 3, ten: '#F8DAC4' },
    yasar: { ad: 'Hurdacı Yaşar', kim: 'El arabası kapının önünde', sac: '#6B7480', tip: 'kisa', ust: '#7A6A52', aks: 2, sapka: '#4A5E78', sakal: 2, ten: '#C08457' },
    murvet: { ad: 'Falcı Mürvet', kim: 'Kahveyi kendi getirmiş', sac: '#16243A', tip: 'uzun', ust: '#7A3E63', kadin: true, ten: '#DDA078' },
    yolcu: { ad: 'Garip Müşteri', kim: 'Yakasında 2075 yazan bir rozet var', sac: '#9AA6B5', tip: 'dik', ust: '#3FB6A0', tur: 'ceket', on: '#16243A', aks: 1, ten: '#F8DAC4' },
    faruk: { ad: 'Faruk', kim: 'Yan komşun, o da 3D baskıcı', sac: '#2A2F3A', tip: 'kivircik', ust: '#4F8C74', aks: 2, sapka: '#F0A233', sakal: 3, ten: '#EDBB96', goz: '#5B3720' },
    banka: { ad: 'Nurhan Hanım', kim: 'Mahalle bankasının müdürü', sac: '#5B3A22', tip: 'kut', ust: '#235691', kadin: true, tur: 'gom', aks: 1, ten: '#EDBB96' },
    sarp: { ad: 'Sarp', kim: 'Nova Baskı’nın bölge müdürü', sac: '#1E2430', tip: 'kisa', ust: '#3A2F5B', tur: 'ceket', on: '#F1F4F7', aks: 1, ten: '#EDBB96' },
    toprak: { ad: 'Toprak', kim: 'On altı yaşında, makinelere meraklı', sac: '#5B3A22', tip: 'kivircik', ust: '#5E95CF', aks: 3, ten: '#DDA078' },
    elvan: { ad: 'Elvan', kim: 'Şehir gazetesinin muhabiri', sac: '#A8472E', tip: 'uzun', ust: '#C2A878', kadin: true, tur: 'gom', aks: 1, ten: '#F8DAC4', goz: '#3F7F52' },
    orhan: { ad: 'Orhan Bey', kim: 'Belediyenin kültür müdürü', sac: '#B9BEC6', tip: 'kisa', ust: '#4F8C74', tur: 'ceket', on: '#F1F4F7', sakal: 2, ten: '#F0C6A6' },
    cem: { ad: 'Stajyerin', kim: 'Stajyer', sac: '#2A2F3A', tip: 'kisa', ust: '#F2F5F8' },
  };
  const h = S => S.hik, etki = (S, gun, e) => { S.etki = { ...e, son: S.t + gun * 24 }; };
  const puan = (S, n) => { S.puan = Math.max(1, Math.min(5, S.puan + n)); };
  const is = (S, id, kod, a) => { h(S).isler[id] = 'acik'; S.sip.unshift(M.ozel(S, kod, { hik: id, ...a })); };
  const oldu = (S, id) => h(S).isler[id] === 'oldu', bitti = (S, id) => ['oldu', 'gec'].includes(h(S).isler[id]), secti = (S, id, n) => h(S).gor[id] === n;
  /* Sahneler sırayla denenir. kos: ne zaman, y: ne der, sec: [tuş, ne olur, cevabı, etkisi, yapılabilir mi] */
  const yok = (S, kim) => !!S.izin && (kim === 'sevgili' || kim === 'cem');   // izin günündeyken konuşmaya gelmez
  const sevgili = S => /^(Kız|Erkek) arkadaşın$/.test(S.kisi[0].rol);
  /* Her oyunda her sıraya bir kişi düşer, kalanlar o oyunda hiç gelmez. ek: araya giren tuhaf ziyaretçiler, oyun başına dördü. */
  const KOL = { komsu: ['nermin', 'dursun', 'zelis', 'berna', 'rifat'], esnaf: ['kadir', 'hatice', 'songul', 'metin'], renk: ['defne', 'baran', 'ipek', 'aylin'], rakip: ['serkan', 'melike', 'tarik', 'nevin'], yetis: ['gizem', 'hakan', 'lale', 'cihan'] };
  const EK = ['fiko', 'sukru', 'perihan', 'sude', 'poyraz', 'yasar', 'murvet', 'yolcu'], EKNE = [6, 24, 44, 72], SIRASI = Object.fromEntries(Object.entries(KOL).flatMap(([k, L]) => L.map(x => [x, k])));
  const esik = (S, sira, n, ek) => S.bitenIs >= n + Math.floor((h(S).kol.z[sira] || 0) * ek), dukkan = S => KISI[h(S).kol.rakip].dukkan, gelir = (S, kim) => SIRASI[kim] ? h(S).kol[SIRASI[kim]] === kim : !EK.includes(kim) || h(S).kol.ek.includes(kim);

  /* Komşu: küçük bir ricayla gelir, sonra müşteri yollar, sonunda dükkânı bulur */
  const komsu = (k, x) => { const ad = KISI[k].ad; return [
    { id: k + '1', kim: k, kos: S => esik(S, 'komsu', 2, 3), y: () => x.y, sec: [
      [x.a[0], S => is(S, k + '1', x.kod, { adet: x.adet, kisi: ad, fark: x.a[1], soz: x.soz }), x.a[2], x.a[1] === -1 ? 'Sipariş listene eklendi, ücretsiz.' : 'Sipariş listene eklendi, yarı fiyat.'],
      [x.b[0], S => is(S, k + '1', x.kod, { adet: x.adet, kisi: ad, soz: x.soz }), x.b[1], 'Sipariş listene eklendi.']] },
    { id: k + '2', kim: k, kos: S => oldu(S, k + '1'), y: S => x.y2[secti(S, k + '1', 0) ? 0 : 1], sec: [
      [x.t[0], S => { const n = secti(S, k + '1', 0) ? 3 : 2; ['anahtarlik', 'katlac', 'cakmak'].slice(0, n).forEach(kod => S.sip.push(M.ozel(S, kod, { kisi: x.yeni[0], soz: x.yeni[1] }))); puan(S, n === 3 ? .15 : .05); }, x.t[1], 'Yeni siparişler listende, puanın arttı.']] },
    { id: k + '3', kim: k, kos: S => S.yaz.length >= 7, y: () => x.y3, sec: [[x.u[0], S => { S.indirim = 25000; }, x.u[1], 'İlk mağazanın bedeli 25.000 TL düştü.']] },
  ]; };
  /* Esnaf: parça ister, parasını sonra vermek ister */
  const esnaf = (k, x) => { const ad = KISI[k].ad; return [
    { id: k + '1', kim: k, kos: S => esik(S, 'esnaf', 8, 10), y: () => x.y, sec: [
      [x.a[0], S => is(S, k + '1', 'parca', { kisi: ad, fark: -1, veresiye: true, soz: x.a[2] }), x.a[1], 'Veresiye sipariş listende. Parası teslimden bir hafta sonra gelir.'],
      [x.b[0], S => is(S, k + '1', 'parca', { kisi: ad, soz: x.b[2] }), x.b[1], 'Sipariş listene eklendi, parası peşin.']] },
    { id: k + '2', kim: k, kos: S => bitti(S, k + '1') && S.t - h(S).bit[k + '1'] >= 7 * 24, y: S => x.y2[secti(S, k + '1', 0) ? 0 : 1], sec: [
      [x.t[0], S => { if (secti(S, k + '1', 0)) { M.ode(S, 1500); etki(S, 6, { lam: 1.5 }); } else puan(S, .08); }, x.t[1], S => secti(S, k + '1', 0) ? '+1.500 TL. 6 gün boyunca daha çok sipariş gelecek.' : 'Puanın biraz arttı.']] },
  ]; };
  /* Hayalperest: önce dört figür, sonra dev bir kask, sonra başarı */
  const renk = (k, x) => { const ad = KISI[k].ad; return [
    { id: k + '1', kim: k, kos: S => esik(S, 'renk', 28, 12), y: () => x.y, sec: [
      [x.a[0], S => is(S, k + '1', 'figur', { kisi: ad, fark: -.3, soz: x.soz }), x.a[1], 'Sipariş listene eklendi, %30 indirimli.'],
      [x.b[0], S => is(S, k + '1', 'figur', { kisi: ad, soz: x.soz }), x.b[1], 'Sipariş listene eklendi.']] },
    { id: k + '2', kim: k, kos: S => bitti(S, k + '1') && S.bitenIs >= 80 && (S.alan >= 2 || S.yaz.some(y => M.MODELLER[y.m].buyuk)), y: S => x.y2[secti(S, k + '1', 0) ? 0 : 1] + ' ' + x.y2[2], sec: [
      [x.k[0], S => is(S, k + '2', 'kask', { kisi: ad, fark: secti(S, k + '1', 0) ? 1 : .3, bekler: 14 * 24, teslim: 120, soz: x.k[2] }), x.k[1], S => secti(S, k + '1', 0) ? 'Kask siparişi listende, iki kat ücretli.' : 'Kask siparişi listende, %30 fazla ücretli.']] },
    { id: k + '3', kim: k, kos: S => oldu(S, k + '2'), y: () => x.y3, sec: [[x.t[0], S => { puan(S, .2); etki(S, 7, { lam: 1.7 }); }, x.t[1], 'Puanın arttı. 7 gün boyunca çok daha fazla sipariş gelecek.']] },
  ]; };
  /* Rakip: meydan okur, zora düşer, sonunda kapını çalar */
  const rakip = (k, x) => { const ad = KISI[k].ad; return [
    { id: k + '1', kim: k, kos: S => esik(S, 'rakip', 14, 10), y: () => x.y, sec: [
      ['Ben de kampanya yaparım', S => etki(S, 6, { lam: 1.8, fark: -.2 }), x.a, '6 gün boyunca %20 indirim var ama çok daha fazla sipariş gelecek.'],
      ['Kalitemle yarışırım', S => etki(S, 6, { lam: .8, puan: 3 }), x.b, '6 gün boyunca daha az sipariş gelecek, ama zamanında teslim puanını 3 kat artıracak.']] },
    { id: k + '2', kim: k, kos: S => S.bitenIs >= 120, y: () => x.y2, sec: [
      ['Anlaştık', S => { M.ode(S, -4000, 'bakim'); etki(S, 12, { lam: 1.8 }); }, x.c, '−4.000 TL. 12 gün boyunca çok daha fazla sipariş gelecek.', S => S.kasa >= 4000],
      ['Kendi müşterim yeter', S => puan(S, .05), x.d, 'Puanın biraz arttı.']] },
    { id: k + '3', kim: k, kos: S => (k + '2') in h(S).gor && S.bitenIs >= 175, y: () => x.y3, sec: [
      ['Gel, beraber çalışalım', S => { S.serkan = ad; }, x.e, `${ad} ekibe katıldı. Bütün baskıların başarısı kalıcı olarak 2 puan arttı.`],
      ['P1S’i 16.500 TL’ye alırım', S => { M.ode(S, -16500, 'yatirim'); S.yaz.push(M.yazici(M.MODELLER.findIndex(m => m.ad === 'P1S Combo'))); }, x.f, 'P1S Combo atölyene kuruldu.', S => S.kasa >= 16500 && S.yaz.length < M.ALAN[S.alan].yer]] },
  ]; };
  /* Yetişmesi gereken büyük iş: üç gün, 75 anahtarlık, iki kat ücret */
  const yetis = (k, x) => { const ad = KISI[k].ad; return [
    { id: k + '1', kim: k, kos: S => esik(S, 'yetis', 48, 14), y: S => x.y(dukkan(S)), sec: [
      ['Yetiştiririz', S => is(S, k + '1', 'anahtarlik', { kisi: ad, tabla: 3, fark: 1, teslim: 66, bekler: 60, soz: 'Ne olur, geç kalmasın.' }), x.a, 'Sipariş listende, iki kat ücretli. Sakın geciktirme.'],
      ['Söz veremem', () => { }, x.b, 'Bir şey değişmedi.']] },
    { id: k + '2', kim: k, kos: S => bitti(S, k + '1'), y: S => x.y2[oldu(S, k + '1') ? 0 : 1], sec: [
      [x.t[0], S => { if (oldu(S, k + '1')) { puan(S, .25); etki(S, 6, { lam: 1.6 }); } else puan(S, -.1); }, x.t[1], S => oldu(S, k + '1') ? 'Puanın arttı. 6 gün boyunca daha çok sipariş gelecek.' : 'Puanın biraz düştü.']] },
  ]; };
  /* Tek seferlik ziyaretçi */
  const ek = (k, y, ...sec) => ({ id: k, kim: k, kos: S => { const i = h(S).kol.ek.indexOf(k); return i >= 0 && esik(S, k, EKNE[i], 8); }, y: () => y, sec });

  /* İlk mağazadan sonra tanıdıklar geri gelir: her sıradan o oyunda tanıştığın kişi. Etki sırasına göre değişir. */
  const magEtki = (S, kat, gun) => { for (const d of S.zincir?.L || []) d.et = { kat, son: S.t + gun * 24 }; }, mag = S => S.zincir ? S.zincir.L.length : 0;
  const DONUS = {
    komsu: [1, S => magEtki(S, 1.3, 5), 'Mağazaların 5 gün boyunca %30 fazla satacak.', S => puan(S, .1), 'Puanın arttı.'],
    esnaf: [2, (S, k, soz) => is(S, k + '4', 'parca', { kisi: KISI[k].ad, tabla: 4, fark: .5, teslim: 96, soz }), 'Büyük sipariş listende, %50 fazla ücretli.', S => puan(S, .05), 'Puanın biraz arttı.'],
    renk: [3, S => magEtki(S, 1.45, 5), 'Mağazaların 5 gün boyunca %45 fazla satacak.', S => { M.ode(S, 20000); }, '+20.000 TL.'],
    rakip: [4, S => { S.zincir.ind = (S.zincir.ind || 0) + 60000; }, 'Sıradaki mağazanın bedeli 60.000 TL düştü.', S => puan(S, .08), 'Puanın arttı.'],
    yetis: [5, (S, k, soz) => is(S, k + '4', 'anahtarlik', { kisi: KISI[k].ad, tabla: 6, fark: .6, teslim: 110, bekler: 72, soz }), 'Büyük sipariş listende, %60 fazla ücretli.', S => puan(S, .05), 'Puanın biraz arttı.'],
  };
  const donus = (k, y, a, b, soz) => { const [n, e1, s1, e2, s2] = DONUS[SIRASI[k]]; return { id: k + '4', kim: k, kos: S => mag(S) >= n && (k + '1') in h(S).gor, y: typeof y === 'function' ? y : () => y, sec: [[a[0], S => e1(S, k, soz), a[1], s1], [b[0], e2, b[1], s2]] }; };
  const ekipte = (S, k) => S.serkan === KISI[k].ad;

  const SAHNE = [
    { id: 'nermin1', kim: 'nermin', kos: S => esik(S, 'komsu', 2, 3), y: () => 'Gürültüyü merak edip indim, meğer makineymiş. Pazar torbaları elimi kesiyor, evladım. Şu katlaçtan bana iki tane yapar mısın? Biri sağ elime, biri sol elime.', sec: [
      ['Yarı fiyatına yaparım', S => is(S, 'nermin1', 'katlac', { adet: 2, kisi: 'Nermin Teyze', fark: -.5, soz: 'Çayı da ben getiririm.' }), 'Ayol, sen ne iyi çocuksun. Bütün apartmana seni anlatacağım.', 'Sipariş listene eklendi, yarı fiyat.'],
      ['Tabii, hemen basarım', S => is(S, 'nermin1', 'katlac', { adet: 2, kisi: 'Nermin Teyze', soz: 'Çayı da ben getiririm.' }), 'Eline sağlık şimdiden. Çayı da ben getiririm.', 'Sipariş listene eklendi.']] },
    { id: 'nermin2', kim: 'nermin', kos: S => oldu(S, 'nermin1'), y: S => secti(S, 'nermin1', 0) ? 'Katlaçlar elimi kurtardı! Asansörde gören sordu, yarı fiyatına yaptığını da söyledim. Üç komşu birden sıraya girdi.' : 'Katlaçlar elimi kurtardı, sağ ol. Asansörde görenler sordu, iki komşu da bir şeyler istiyor.', sec: [
      ['Sağ ol, Nermin Teyze', S => { const n = secti(S, 'nermin1', 0) ? 3 : 2; ['anahtarlik', 'katlac', 'cakmak'].slice(0, n).forEach(k => S.sip.push(M.ozel(S, k, { kisi: 'Apartman komşusu', soz: 'Nermin Hanım gönderdi beni.' }))); puan(S, n === 3 ? .15 : .05); }, 'Rica ederim. Bir şey lazım olursa üst kattayım.', 'Komşuların siparişleri listende, puanın arttı.']] },
    { id: 'kadir1', kim: 'kadir', kos: S => esik(S, 'esnaf', 8, 10), y: () => 'Aynı modelden üç araba bende yatıyor, hepsinin kapı klipsleri kırık, orijinali de bulunmuyor. Araba başı dört, 12 tane basar mısın? Yalnız bu hafta elim dar, parasını haftaya versem olur mu?', sec: [
      ['Olur, usta. Haftaya ver', S => is(S, 'kadir1', 'parca', { kisi: 'Kadir Usta', fark: -1, veresiye: true, soz: 'Bu iyiliğini unutmam.' }), 'Eyvallah. Kadir’in sözü senettir.', 'Veresiye sipariş listende. Parası teslimden bir hafta sonra gelir.'],
      ['Peşin çalışıyorum', S => is(S, 'kadir1', 'parca', { kisi: 'Kadir Usta', soz: 'Tam otursun da ne olursa olsun.' }), 'Haklısın, esnaflık böyle. Bir yerden denkleştiririm.', 'Sipariş listene eklendi, parası peşin.']] },
    { id: 'kadir2', kim: 'kadir', kos: S => bitti(S, 'kadir1') && S.t - h(S).bit.kadir1 >= 7 * 24, y: S => secti(S, 'kadir1', 0) ? 'Borcumu getirdim, üstüne biraz da koydum. Bu devirde veresiye veren kalmadı. Sanayide herkese seni anlattım.' : 'Parçalar tam oturdu, arabalar yola çıktı. Sanayide soran olursa seni söylüyorum.', sec: [
      ['Eyvallah, usta', S => { if (secti(S, 'kadir1', 0)) { M.ode(S, 1500); etki(S, 6, { lam: 1.5 }); } else puan(S, .08); }, 'Hadi, kolay gelsin, tezgâh beni bekler.', S => secti(S, 'kadir1', 0) ? '+1.500 TL. 6 gün boyunca daha çok sipariş gelecek.' : 'Puanın biraz arttı.']] },
    { id: 'serkan1', kim: 'serkan', kos: S => esik(S, 'rakip', 14, 10), y: () => 'Karşıya Turbo Baskı’yı açtım, haberin olsun. Gramı 1 liradan basıyorum. Kapatmaya karar verirsen makineni ikinci el alırım, düşün.', sec: [
      ['Ben de kampanya yaparım', S => etki(S, 6, { lam: 1.8, fark: -.2 }), 'Hah, bak sen. Görelim kim dayanıyor.', '6 gün boyunca %20 indirim var ama çok daha fazla sipariş gelecek.'],
      ['Kalitemle yarışırım', S => etki(S, 6, { lam: .8, puan: 3 }), 'Kalite mi? Millet ucuza bakar, kardeşim.', '6 gün boyunca daha az sipariş gelecek, ama zamanında teslim puanını 3 kat artıracak.']] },
    /* Faruk: herkesin oyununda aynı komşu. İlk teslimattan sonra tanışmaya gelir, sonra ona her şey danışılır (faruk.js) */
    { id: 'faruk1', kim: 'faruk', hemen: true, kos: S => S.bitenIs >= 1, y: () => 'Selam komşu, ben Faruk! Yan taraftayım, ben de 3D baskı yapıyorum. Bu işe girerken çok para yaktım, sen yakma. Bir şey alacağın zaman önce bana sor, kanka.', sec: [
      ['Memnun oldum, Faruk', S => { S.faruk.tanis = 1; }, 'Ben de, kanka. Yazıcı, filament, sipariş, ne olursa sor. Duvara vursan duyarım zaten.', 'Artık Faruk’a danışabilirsin. Ekrandaki yüzüne dokunman yeter.'],
      ['Gel, bir çay iç', S => { S.faruk.tanis = 1; S.faruk.cay = 1; puan(S, .05); }, 'Çaya hayır denmez! Bak, bu sokakta iki kişi vızıldıyoruz, birbirimizi kollayacağız.', 'Artık Faruk’a danışabilirsin. Ekrandaki yüzüne dokunman yeter. Puanın da biraz arttı.']] },
    { id: 'faruk2', kim: 'faruk', kos: S => S.faruk.tanis && esik(S, 'komsu', 18, 6), y: () => 'Kanka, yandım! Makinemin beyni gitti, parçası haftaya geliyor. Elimde 25 çakmak kılıfı kaldı, müşteri kapıda. Sen bassan? Parası da senin olsun.', sec: [
      ['Lafı mı olur, basarım', S => is(S, 'faruk2', 'cakmak', { kisi: 'Faruk', soz: 'Rengi fark etmez, yeter ki çıksın.' }), 'Adamsın! Bunu unutmam, kanka.', 'Sipariş listene eklendi.'],
      ['Şu an çok doluyum', () => { }, 'Olsun, kanka, sıkma canını. Küçük Nazmi’yi uyandırmayı denerim.', 'Bir şey değişmedi.']] },
    { id: 'faruk3', kim: 'faruk', kos: S => oldu(S, 'faruk2'), y: () => 'Müşteri kılıflara bayıldı, ben de rezil olmaktan kurtuldum. Bütün toptancılara seni kardeşim diye tanıttım. Artık bana ne veriyorlarsa sana da o.', sec: [
      ['Sağ ol, kardeşim', S => { S.faruk.dost = 1; for (const m in S.faruk.yaz) if (S.faruk.yaz[m].y < 50) delete S.faruk.yaz[m]; S.faruk.fil = {}; }, 'Ne demek! Hadi, işinin başına. Vızıltı kesilmesin.', 'Faruk’un bulduğu indirimler kalıcı olarak arttı.']] },
    /* Girişimci kredisi: 2. haftada bankadan teklif gelir; kabul etmeyen sonra Atölyem sayfasından çeker */
    { id: 'kredi1', kim: 'banka', hemen: true, kos: S => M.krediAcik(S) && !S.kredi.borc && !S.kredi.biten, y: S => { const k = M.krediTeklif(S), n = x => x.toLocaleString('tr-TR'); return `Merhaba, bankadan geliyorum. Genç girişimcilere kredimiz var: ${n(k.tl)} TL veriyoruz, ${k.hafta} hafta boyunca haftada ${n(k.taksit)} TL geri ödüyorsunuz. Düzgün öderseniz sonraki kredi daha büyük olur.`; }, sec: [
      ['Bir düşüneyim', () => { }, 'Tabii, acele etmeyin. Borç, planı olana iyi gelir. Kapımız açık.', 'Kredi Atölyem sayfasında duruyor. İstersen önce Faruk’a sor.'],
      ['Krediyi çekiyorum', S => { M.krediAl(S); }, 'Hayırlı olsun! İlk taksit hafta sonunda, unutmayın.', 'Kredi kasana girdi. Taksitler pazar gecesi kendiliğinden ödenir.', S => !S.kredi.borc]] },
    { id: 'vekil1', kim: 'sevgili', hemen: true, kos: S => M.gun(S) >= M.VEKIL_GUN && sevgili(S), y: () => 'Günlerdir başını siparişlerden kaldıramadın. Bundan sonra siparişleri ben alayım, makineye de ben koyayım. Sen işi büyütmeye bak, olur mu?', sec: [
      ['Süper, siparişler sende', S => { S.vekil.var = S.vekil.acik = true; }, 'Anlaştık! Defteri bana ver, sen büyük işleri düşün.', 'Sıradan siparişleri makineye artık kendisi koyacak. Marka, zor ve özel işler sana kalır.'],
      ['Şimdilik ben bakayım', S => { S.vekil.var = true; }, 'Peki. Yorulursan bana söyle, defter hazır.', 'Fikrini değiştirirsen Siparişler sayfasından açabilirsin.']] },
    { id: 'vekil2', kim: 'cem', hemen: true, kos: S => M.gun(S) >= M.VEKIL_GUN && !sevgili(S), y: () => 'Usta, siparişlerin nasıl alındığını artık öğrendim. İstersen sıradan işleri ben alıp makineye koyayım, sen işi büyütmeye bak.', sec: [
      ['Süper, siparişler sende', S => { S.vekil.var = S.vekil.acik = true; }, 'Sağ ol, usta! Defter bende, gözün arkada kalmasın.', 'Sıradan siparişleri makineye artık kendisi koyacak. Marka, zor ve özel işler sana kalır.'],
      ['Şimdilik ben bakayım', S => { S.vekil.var = true; }, 'Tamam, usta. Ne zaman istersen söyle.', 'Fikrini değiştirirsen Siparişler sayfasından açabilirsin.']] },
    { id: 'cem1', kim: 'cem', kos: S => S.yaz.length >= 2 && !sevgili(S), y: () => 'Usta, sorun çıkmasın diye her makineye kontrol listesi hazırladım. Akşamları da kalıp bakarım. Karşılığında ufak bir prim olur mu?', sec: [
      ['Al sana 1.000 TL prim', S => { M.ode(S, -1000, 'maas'); S.prim = S.t + 28 * 24; }, 'Sağ ol, usta! Bu makineler artık bana emanet.', '−1.000 TL. 4 hafta boyunca yarı yarıya az sorun çıkacak.', S => S.kasa >= 1000],
      ['Şimdilik olmaz', () => { }, 'Anladım, usta. Ben yine elimden geleni yaparım.', 'Bir şey değişmedi.']] },
    { id: 'sevgili1', kim: 'sevgili', kos: S => S.yaz.length >= 2 && sevgili(S), y: () => 'Sorun çıkmasın diye her makineye kontrol listesi hazırladım, akşamları da ben bakarım. Karşılığında beni şöyle güzel bir yemeğe çıkarır mısın?', sec: [
      ['Bu akşam yemek benden', S => { M.ode(S, -1000, 'maas'); S.prim = S.t + 28 * 24; }, 'İşte bu! Liste hazır, makineler artık bana emanet.', '−1.000 TL. 4 hafta boyunca yarı yarıya az sorun çıkacak.', S => S.kasa >= 1000],
      ['Bu ara işler çok yoğun', () => { }, 'Peki, ama ilk mağazayı açınca kurtuluşun yok.', 'Bir şey değişmedi.']] },
    { id: 'sevgili2', kim: 'sevgili', kos: S => 'sevgili1' in h(S).gor && S.alan >= 1 && sevgili(S), y: () => 'İlk bastığımız anahtarlığı saklamıştım, çerçeveletip getirdim. Nereye asalım? Girişe mi, makinelerin üstüne mi?', sec: [
      ['Girişe, herkes görsün', S => puan(S, .12), 'Gelen müşteri önce onu görsün, nereden başladığımızı bilsin.', 'Müşteriler çok beğendi, puanın arttı.'],
      ['Makinelerin üstüne, uğur olsun', S => { S.prim = Math.max(S.prim || 0, S.t) + 10 * 24; }, 'O zaman makineler bize ayıp edemez artık.', '10 gün boyunca yarı yarıya az sorun çıkacak.']] },
    { id: 'defne1', kim: 'defne', kos: S => esik(S, 'renk', 28, 12), y: () => 'Kulüpte dört kişiyiz, karakterlerimizin figürünü bastırmak istiyoruz. Ama öğrenciyiz, bütçemiz belli. Bir güzellik yapar mısın?', sec: [
      ['Öğrenciye %30 indirim', S => is(S, 'defne1', 'figur', { kisi: 'Defne', fark: -.3, soz: 'Yüzleri düzgün çıkarsa süper olur.' }), 'Gerçekten mi? Kulüpte seni herkese söyleyeceğim!', 'Sipariş listene eklendi, %30 indirimli.'],
      ['Fiyatım belli', S => is(S, 'defne1', 'figur', { kisi: 'Defne', soz: 'Yüzleri düzgün çıkarsa süper olur.' }), 'Peki, aramızda toplarız. Yeter ki güzel çıksın.', 'Sipariş listene eklendi.']] },
    { id: 'gizem1', kim: 'gizem', kos: S => esik(S, 'yetis', 48, 14), y: S => dukkan(S) + ' düğün hediyelerimi berbat etti, hepsi eğri büğrü. Düğün üç gün sonra! 75 anahtarlık yetişir mi? Ne isterseniz veririm.', sec: [
      ['Yetiştiririz', S => is(S, 'gizem1', 'anahtarlik', { kisi: 'Gizem', tabla: 3, fark: 1, teslim: 66, bekler: 60, soz: 'Ne olur, geç kalmasın.' }), 'Hayatımı kurtardınız. Üç gün, unutmayın!', 'Sipariş listende, iki kat ücretli. Sakın geciktirme.'],
      ['Söz veremem', () => { }, 'Dürüst olduğunuz için sağ olun. Başka bir yere bakayım.', 'Bir şey değişmedi.']] },
    { id: 'gizem2', kim: 'gizem', kos: S => bitti(S, 'gizem1'), y: S => oldu(S, 'gizem1') ? 'Düğünde herkes anahtarlıkları sordu! Nikâh memuru bile bir tane cebine attı. Sizi anlatmaktan pastayı kesemedim.' : 'Anahtarlıkların yarısı düğüne yetişmedi. Yine de uğraştınız, sağ olun.', sec: [
      ['Mutluluklar dilerim', S => { if (oldu(S, 'gizem1')) { puan(S, .25); etki(S, 6, { lam: 1.6 }); } else puan(S, -.1); }, 'Çok teşekkürler!', S => oldu(S, 'gizem1') ? 'Puanın arttı. 6 gün boyunca daha çok sipariş gelecek.' : 'Puanın biraz düştü.']] },
    { id: 'defne2', kim: 'defne', kos: S => bitti(S, 'defne1') && S.bitenIs >= 80 && (S.alan >= 2 || S.yaz.some(y => M.MODELLER[y.m].buyuk)), y: S => (secti(S, 'defne1', 0) ? 'Geçen sefer bize indirim yapmıştın, unutmadık. Bu sefer sponsorumuz var! ' : 'Figürler çok güzel çıkmıştı. ') + 'Fuarda yarışmaya katılıyorum, bana tek parça kask lazım. Büyük yazıcı ister, iki hafta beklerim.', sec: [
      ['Kaskı bana bırak', S => is(S, 'defne2', 'kask', { kisi: 'Defne', fark: secti(S, 'defne1', 0) ? 1 : .3, bekler: 14 * 24, teslim: 120, soz: 'Bununla sahneye çıkacağım.' }), 'Harika! Heyecandan uyuyamayacağım.', S => secti(S, 'defne1', 0) ? 'Kask siparişi listende, iki kat ücretli.' : 'Kask siparişi listende, %30 fazla ücretli.']] },
    { id: 'defne3', kim: 'defne', kos: S => oldu(S, 'defne2'), y: () => 'Birinci oldum! Kaskı sahnede çıkarıp senin atölyeni söyledim. Bütün fuar kartını istedi.', sec: [
      ['Tebrikler, Defne', S => { puan(S, .2); etki(S, 7, { lam: 1.7 }); }, 'Bu ödül yarı yarıya senin.', 'Puanın arttı. 7 gün boyunca çok daha fazla sipariş gelecek.']] },
    { id: 'serkan2', kim: 'serkan', kos: S => S.bitenIs >= 120, y: () => 'Bak açık konuşayım, iadeler beni bitirdi. Ucuz iş kolay iş değilmiş. Müşteri listemi sana devredeyim, 4.000 TL ver, ikimiz de kurtulalım.', sec: [
      ['Anlaştık', S => { M.ode(S, -4000, 'bakim'); etki(S, 12, { lam: 1.8 }); }, 'Hayrını gör. Liste sağlamdır.', '−4.000 TL. 12 gün boyunca çok daha fazla sipariş gelecek.', S => S.kasa >= 4000],
      ['Kendi müşterim yeter', S => puan(S, .05), 'Gururlusun. Ben de öyleydim.', 'Puanın biraz arttı.']] },
    { id: 'serkan3', kim: 'serkan', kos: S => 'serkan2' in h(S).gor && S.bitenIs >= 175, y: () => 'Turbo Baskı’yı kapattım. Elimde bir P1S Combo kaldı, yarı fiyatına senin olsun. Ya da beni işe al, bu işin bütün hatalarını ben yaptım, bir daha yapmam.', sec: [
      ['Gel, beraber çalışalım', S => { S.serkan = 'Serkan'; }, 'Pişman etmem. Yarın sabah dokuzda oradayım.', 'Serkan ekibe katıldı. Bütün baskıların başarısı kalıcı olarak 2 puan arttı.'],
      ['P1S’i 16.500 TL’ye alırım', S => { M.ode(S, -16500, 'yatirim'); S.yaz.push(M.yazici(M.MODELLER.findIndex(m => m.ad === 'P1S Combo'))); }, 'İyi makinedir. Bana iyi gelmedi ama sana gelir.', 'P1S Combo atölyene kuruldu.', S => S.kasa >= 16500 && S.yaz.length < M.ALAN[S.alan].yer]] },
    { id: 'nermin3', kim: 'nermin', kos: S => S.yaz.length >= 7, y: () => 'Köşedeki manav boşalıyor, evladım. Sahibi benim eski komşum, konuştum, sana ucuza bırakacak. O dükkân sana çok yakışır.', sec: [
      ['Hakkını ödeyemem', S => { S.indirim = 25000; }, 'Açılışta çaylar benden, baştan söyleyeyim.', 'İlk mağazanın bedeli 25.000 TL düştü.']] },
    ...komsu('dursun', { y: 'Altmış yıllık duvar saatimin iki dişlisi kırıldı. Götürdüğüm yerde “At gitsin, yenisini al!” dediler. O saat hanımın çeyizinden kaldı, atılır mı hiç? Şu iki dişliyi basabilir misin?', kod: 'parca', adet: 2, soz: 'Saat yine çalsın, başka bir şey istemem.',
      a: ['Senden para almam, dede', -1, 'Olmaz öyle şey! Peki, o zaman kol saatini ben tamir ederim.'], b: ['Basarım, ölçüyü ver', 'Ölçü burada, kurşun kalemle çizdim. Milimi milimine.'],
      y2: ['Saat çalıştı! Dün gece on ikide bütün apartmanı ayağa kaldırdı. Kahvede bedava yaptığını anlattım, üç kişi birden sıraya girdi.', 'Saat çalıştı! Dün gece on ikide bütün apartmanı ayağa kaldırdı. Kahveden iki arkadaş da bir şeyler istiyor.'], t: ['Eline sağlık, dede', 'Benim değil, senin eline sağlık. Saat on iki olunca beni hatırla.'], yeni: ['Kahveden biri', 'Dursun Usta’nın selamı var.'],
      y3: 'Eski saatçi dükkânımın kepengi yirmi yıldır kapalı. İçinde bir sürü saat var, hepsi durmuş. Kepengi sen aç, zaman orada da aksın. Kirayı ucuza yazarım.', u: ['O dükkâna iyi bakarım', 'Duvardaki büyük saati indirme, yeter.'] }),
    ...komsu('zelis', { y: 'Merhaba! Yarın okulda robotumu göstereceğim ama iki kolu da koptu, şimdi sadece yürüyen bir kutu. Kumbaramda 40 lira var. Yeter mi?', kod: 'parca', adet: 2, soz: 'Kolu olunca çay taşıyacak.',
      a: ['Kumbaran sende kalsın', -1, 'Gerçekten mi? Robotun adını değiştirdim, artık senin adın!'], b: ['Annenle konuşup hesaplaşırız', 'Annem “Olur!” dedi. Ama robotu ben takacağım, sen karışma.'],
      y2: ['Robotum birinci oldu! Müdürün çayını döktü ama yine de birinci oldu. Sınıfta herkes senden bir şey istiyor, öğretmenim de!', 'Robotum ikinci oldu! Birinci olan volkandı, o da patladı. Sınıftan iki kişi senden bir şey istiyor.'], t: ['Tebrikler, mucit', 'Bir sonraki robotum uçacak. Şimdiden yer ayır.'], yeni: ['Zeliş’in sınıfından', 'Zeliş dedi ki siz her şeyi basıyormuşsunuz.'],
      y3: 'Dayımın köşedeki oyuncakçısı kapanıyor. “Dükkân kime kalsın?” diye düşünüyordu, ben de seni söyledim. Robotum da imzaladı.', u: ['Robotuna teşekkür et', 'O teşekkür anlamıyor ama ben anlıyorum. Vitrine robotumu koyacaksın, anlaştık mı?'] }),
    ...komsu('berna', { y: 'Espresso makinemin düğmesi kırıldı, servis “üç hafta” diyor. Üç hafta kahvesiz kafe olur mu? Müşteriler çaya alıştı, korkuyorum. İki düğme basar mısın?', kod: 'parca', adet: 2, soz: 'Düğme gelmeden kahve yok.',
      a: ['Yarısı para, yarısı kahve', -.5, 'İşte anlaşma dediğin bu. Fincanın hazır, adın yazılı.'], b: ['Hemen basarım', 'Süpersin. Ben makinenin başında bekliyorum.'],
      y2: ['Makine yine fokurduyor! Kartını kasanın yanına koydum, kahvesini bekleyen okuyor. Üç müşterim sipariş bıraktı.', 'Makine yine fokurduyor! Müşterilerden ikisi düğmeyi görüp kimin yaptığını sordu, yolladım.'], t: ['Bir kahveni içerim', 'Köpüğüne yazıcı çizdim, sakın karıştırma.'], yeni: ['Kafe müşterisi', 'Berna Şef’in kahvesini içerken gördüm.'],
      y3: 'Yan dükkân boşaldı, duvarımız bitişik. Sahibiyle konuştum, kahve sevdiği için kırmadı. Araya bir pencere açarız, sana oradan kahve uzatırım.', u: ['O pencereyi açalım', 'Sütlü mü, sade mi? Her sabah dokuzda.'] }),
    ...komsu('rifat', { y: 'Ben yöneticiyim. Hakkında dilekçe var: “Gece vızıldayan bir şey.” Demek buymuş... Madem makine, şunu çözsün: Posta kutularının iki kapağı on yıldır kapanmıyor.', kod: 'parca', adet: 2, soz: 'Tutanağa geçecektir.',
      a: ['Apartmana hediyem olsun', -1, 'Hediye mi? Yönetmelikte yeri yok ama... kabul edilmiştir.'], b: ['Apartman kasasından ödersiniz', 'Fatura isterim. İki nüsha.'],
      y2: ['Posta kutuları on yıl sonra kapandı. Toplantıda karar aldık: “Atölye kalsın, vızıldasın.” Oy birliğiyle! Üç daire de sipariş verdi.', 'Posta kutuları kapanıyor. Toplantıda karar aldık: “Atölye kalsın.” Yedi kabul, bir uyuyan. İki daire sipariş verdi.'], t: ['Teşekkürler, başkanım', 'Başkan değil, yönetici. Ama hoşuma gitti, bir daha söyle.'], yeni: ['3 numaralı daire', 'Rıfat Bey’den izin aldım.'],
      y3: 'Köşedeki dükkân da benim yönetimimde. Altı kişi istedi, altısına da “Hayır!” dedim. Sana bir dilekçe yazdım, altına da kendim “Uygundur.” yazdım.', u: ['Kapak gibi karar olmuş', 'Aidatı ayın beşinde alırım. Geciktirme.'] }),
    ...esnaf('hatice', { y: 'Fırtınada ağ makaralarım parçalandı, on iki tane lazım. Dört gündür denize çıkamadık, kasada tuzdan başka bir şey yok. Parasını balık tutunca versem?',
      a: ['Olur, kaptan. Deniz açılınca', 'Kaptan sözü demir gibidir.', 'Rüzgâr dönmeden yetişsin.'], b: ['Peşin çalışıyorum', 'Haklısın. Bir ağ satarım, parayı bulurum.', 'Tuzlu suya dayanıklı olsun.'],
      y2: ['Deniz açıldı, ağlar doldu taştı! Borcum burada, üstü de balık payın. Limandaki bütün teknelere seni anlattım.', 'Makaralar taş gibi, fırtınayı da gördü. Limanda soran olursa seni söylüyorum.'], t: ['Rastgele, kaptan', 'Denizden selam getiririm. Balık kokusu için kusura bakma.'] }),
    ...esnaf('songul', { y: 'Geçen cuma rüzgâr tentemi uçurdu, karşı tezgâhın karpuzlarının üstüne kondu. On iki klips lazım. Parasını pazardan sonra versem olur mu?',
      a: ['Olur, pazardan sonra ver', 'Allah razı olsun. Sana en iri karpuzu ayırdım.', 'Cuma sabahı beşte kuruyoruz.'], b: ['Peşin çalışıyorum', 'Peki, limonları erken satarım.', 'Rüzgârla şaka olmuyor.'],
      y2: ['Bu cuma yine fırtına çıktı, bütün pazarda bir tek benim tente ayakta kaldı! Millet altına sığındı, hepsi alışveriş yaptı. Borcum, üstü de senin.', 'Tente ayakta, klipsler sapasağlam. Pazarcılara gösterdim, hepsi beğendi.'], t: ['Bereketli olsun', 'Al şu karpuzu, tıklattım, tam olmuş.'] }),
    ...esnaf('metin', { y: 'Turnedeyiz, dekor arabasının on iki tekeri birden kırıldı. Sahnede saray var ama yerinden oynamıyor. Oyun cumartesi, bilet parası gelince ödesem?',
      a: ['Perde kapansın, sonra öde', 'İşte sanatın dostu! Sana ön sıradan yer ayırdım.', 'Saray gıcırdamadan dönsün.'], b: ['Peşin çalışıyorum', 'Anlarım. Kralın tacını rehin bırakırım, plastik zaten.', 'Saray gıcırdamadan dönsün.'],
      y2: ['Saray bir döndü, salon ayağa kalktı! Kral düştü ama onu da oyundan sandılar. Gişeden payını getirdim, selamda adını söyledim.', 'Saray tık demeden döndü. Turnedeki bütün dekorculara tekerleri gösterdim.'], t: ['Alkış size', 'Perde! Pardon, alışkanlık.'] }),
    ...renk('baran', { y: 'Garajda uzay filmi çekiyorum, bütçem iki dürüm parası. Bana dört uzaylı lazım. Yakından çekince seyirci gerçek sanacak. Bir güzellik yapar mısın?', soz: 'Bir tanesi üzgün baksın.',
      a: ['Sanata %30 indirim', 'Efsane! Uzaylılardan birine senin gibi bir kaş çizdim.'], b: ['Fiyatım belli', 'Tamam, dürümün birinden vazgeçtim.'],
      y2: ['İndirimini unutmadım, bu sefer yapımcımız var!', 'Uzaylılar kamerada harika durdu.', 'Başrole tek parça uzay kaskı lazım. Büyük yazıcı ister, iki hafta beklerim.'], k: ['Kaskı bana bırak', 'Kayıt! Yani, teşekkürler.', 'İçinden nefes alınabilsin, geçen sefer unuttuk.'],
      y3: 'Film festivalde ödül aldı! Jüri “Uzaylıları hangi stüdyo yaptı?” diye sordu. Jeneriğin en başında atölyenin adı var.', t: ['İkincisi ne zaman?', 'Senaryo hazır: Uzaylılar dönüyor, bu sefer sekiz tane.'] }),
    ...renk('ipek', { y: 'Bir kutu oyunu tasarladım: Dört kahraman huysuz bir devden kira istiyor. Prototip için dört figür lazım ama bütün paramı zarlara verdim. Ne yaparız?', soz: 'Cüce olanın sakalı belli olsun.',
      a: ['İlk oyuna %30 indirim', 'Oyuna senin için bir kart ekledim: “Usta”. Çok güçlü.'], b: ['Fiyatım belli', 'Tamam. Zarların yarısını iade ederim, zaten hep bir geliyordu.'],
      y2: ['Oyuna inanan ilk sendin, şimdi yayıncımız var!', 'Figürler masada çok güzel durdu.', 'Fuardaki standa tek parça dev bir şövalye kaskı koyacağız. Büyük yazıcı ister, iki hafta beklerim.'], k: ['Kaskı bana bırak', 'Zar attım, altı geldi. Bu iş olur!', 'İçine çocuklar girip fotoğraf çektirecek.'],
      y3: 'Oyunun ilk baskısı üç günde bitti! Herkes kaskın önünde sıraya girdi. Kutunun arkasında “Figürler” yazan yerde sen varsın.', t: ['Bir el atalım mı?', 'Sen dev ol. Kirayı isteyeceğim.'] }),
    ...renk('aylin', { y: 'Kazıda dört küçük heykel bulduk. Asıllarına dokunmak yasak, öğrenciler de dokunmadan duramıyor. Kopyalarını basar mısın? Ödenek dersen, o da henüz toprağın altında.', soz: 'Burnu kırık olan kırık kalsın, aslı öyle.',
      a: ['Tarihe %30 indirim', 'İki bin yıl sonra seni de bulacaklar, iyi anacaklar.'], b: ['Fiyatım belli', 'Haklısın. Bölümün çay parasından karşılarım.'],
      y2: ['Sen bize indirim yapmıştın, bu sefer ödenek çıktı!', 'Kopyaları aslından ayıramadık, bir an çok korktuk.', 'Şimdi iki bin yıllık bir miğferi tek parça istiyoruz. Büyük yazıcı ister, iki hafta beklerim.'], k: ['Miğferi bana bırak', 'Harika. Lütfen üstüne tarih yazma, geçen sefer biri yazdı.', 'Göz delikleri aslıyla aynı olsun.'],
      y3: 'Sergi açıldı, kuyruk caddeye taştı! Bir ziyaretçi miğferin gerçek olduğuna yemin etti, ben de bozmadım. Girişteki tabelada atölyen yazıyor.', t: ['Tarihe geçtik desene', 'Resmen geçtin. Katalog numaran 214.'] }),
    ...rakip('melike', { y: 'Merhaba, ben karşıya Robot Baskı’yı açtım. İçeride hiç insan yok, her şeyi robotlar yapıyor. Gramı 1 lira. Sen uyurken bile basıyorum, haberin olsun.',
      a: 'İlginç. Robotlarıma “kampanya” kelimesini öğretmem gerekecek.', b: 'Kalite mi? Robotlarım bu kelimeyi tanımıyor, bir bakayım.',
      y2: 'Robotlar bir gecede dokuz yüz tane “Mehnet” yazılı anahtarlık basmış. Kimse fark etmemiş, çünkü kimse yok. Müşteri listemi 4.000 TL’ye sana devredeyim.', c: 'Liste sende. Dikkat et, ilk üç kişi biraz sinirli.', d: 'Anlıyorum. Bari bir “Mehnet” anahtarlığı al, elimde çok var.',
      y3: 'Robot Baskı’yı kapattım. Son robot kapıyı üstüme kilitledi. Elimde bir P1S Combo kaldı, yarı fiyatına senin olsun. Ya da beni işe al, insanlarla çalışmak istiyorum.', e: 'Harika! Öğle arası diye bir şey varmış, onu da merak ediyorum.', f: 'İyi makinedir. Konuşmaz, kapıyı da kilitlemez.' }),
    ...rakip('tarik', { y: 'Vay, sıra arkadaşım! Matematik sınavında senden kopya çekerdim, şimdi işini de kopyaladım. Karşıya Baskı Kralı’nı açtım, gramı 1 lira. Alınmaca yok!',
      a: 'Bak bunu da kopyalarım, haberin olsun.', b: 'Kalite mi? Okulda da hep böyle konuşurdun.',
      y2: 'Kral çıplak kaldı, kardeşim. Senden kopyaladım ama yarısını yanlış yazmışım, sınavdaki gibi. İadeler beni bitirdi. Müşteri listemi 4.000 TL’ye al, ikimiz de kurtulalım.', c: 'Listeyi kendi elimle yazdım. Bu sefer kopya değil.', d: 'Gururlusun. Okulda silgini de vermezdin zaten.',
      y3: 'Baskı Kralı’nı kapattım, tacı da çocuklara verdim. Elimde bir P1S Combo kaldı, yarı fiyatına senin olsun. Ya da eskisi gibi yan yana oturalım, beni işe al.', e: 'Pencere kenarı benim! Bu sefer gerçekten çalışacağım.', f: 'İyi bak ona. Benden daha çalışkandı.' }),
    ...rakip('nevin', { y: 'On iki dükkânım var, evladım. On üçüncüsü tam karşında: Ucuzluk Sarayı. Leğen de satarım, terlik de, baskı da. Gramı 1 lira. Yorulursan bana gel, kasada yer var.',
      a: 'Aferin, pazarlığı biliyorsun. Ben de leğenleri indirdim.', b: 'Kalite dediğin terlikte belli olur. Bakalım baskıda ne olacak.',
      y2: 'Muhasebecim ağladı. Müşteri vazo istemiş, bizimkiler leğen basmış. Ben bu işi bırakıyorum. Müşteri listemi 4.000 TL’ye al, hayrını gör.', c: 'Pazarlık bile etmedin. Neyse, yanına bir terlik koyuyorum.', d: 'Tok satıcı gördüm de tok alıcı ilk defa görüyorum.',
      y3: 'Baskı reyonunu kapattım, yerine turşu koydum. Elimde bir P1S Combo kaldı, yarı fiyatına al. Ya da beni yanına al, otuz yıllık esnafım, müşteriyi kapıdan tanırım.', e: 'Çayı ben demlerim, kasaya da karışmam. Biraz karışırım.', f: 'Kutusunu da verdim. Ucuzluk Sarayı’nda kutu paralıdır, kıymetini bil.' }),
    ...yetis('hakan', { y: d => `Takım kırk yıl sonra ilk kez finale çıktı! Taraftara 75 anahtarlık söz verdim. ${d} hepsini rakip takımın renginde basmış! Maç üç gün sonra, yetişir mi? Ne isterseniz öderiz.`, a: 'Kaptan sensin! Üç gün, tek saniye uzatma yok.', b: 'Açık konuştun, sağ ol. Düdüğü çalmadan başka yer bulayım.',
      y2: ['Kupayı aldık! Penaltıda bütün tribün anahtarlık salladı, rakip kaleci şaşırdı. Kupanın bir kulpu senin.', 'Anahtarlıklar maçtan sonra geldi. Kupayı kıl payı kaçırdık. Suç sende değil, biraz sende.'], t: ['Helal olsun size', 'Seneye de buradayız. Forman hazır, 3 numara.'] }),
    ...yetis('lale', { y: d => `Okulumuz yüz yaşına giriyor, mezunlar üç gün sonra geliyor. En yaşlısı doksan dört yaşında! 75 anahtarlık lazım. ${d} “100” yerine “10” yazmış. Yetişir mi? Ne isterseniz öderiz.`, a: 'On numara, beş yıldız. Üç gün sonra sınav var, unutmayın.', b: 'Dürüstlüğe tam not. Başka bir yer arayayım.',
      y2: ['Tören muhteşemdi! Doksan dört yaşındaki mezunumuz anahtarlığı görünce ağladı, sonra bir tane daha istedi. Karnenize yıldız koydum.', 'Anahtarlıkların yarısı törenden sonra geldi. Karnenize “gayretli” yazdım, gerisini siz anlayın.'], t: ['Nice yüzyıllara', 'Zil çaldı, ben kaçtım. Koridorda koşmayın.'] }),
    ...yetis('cihan', { y: d => `Grubun konseri üç gün sonra, hediyelik 75 anahtarlık yok! ${d} basmış ama şekli gitardan çok tavaya benziyor. Yetişir mi? Ne isterseniz öderiz, davulcuyu bile veririz.`, a: 'Sen bir efsanesin! Üç gün. Davulcu bizde kalsın o zaman.', b: 'Saygı duydum. Tavaları satmayı deneyeceğim.',
      y2: ['Konser bitti, anahtarlık kuyruğu bitmedi! Solist sahnede seni andı, sonra mikrofonu düşürdü. Bütün şehir duydu.', 'Anahtarlıklar bis şarkısından sonra geldi. Yine de sattık, davulcu hepsini kendi aldı.'], t: ['Rock’n’roll', 'Kulakların çınlarsa bil ki seni çalıyoruz.'] }),
    ek('fiko', 'Yan binada doğum günü var, yirmi çocuk bekliyor ve ben burnumu kaybettim! Kırmızı burnum yok! Burunsuz palyaço sadece boyalı bir adamdır. Yardım et!',
      ['Al, kırmızı filamentten burun', S => puan(S, .1), 'Düt düt! Oldu bu! Yirmi çocuk adına, yirmi kere teşekkürler.', 'Bir burun bastın. Partideki aileler seni konuşuyor, puanın arttı.'],
      ['Şu an makine dolu', () => { }, 'Olsun, domates takarım. Daha önce de taktım.', 'Bir şey değişmedi.']),
    ek('sukru', 'Sessiz ol, duyuyorlar... Çatıda anten kuruyorum, uzaylılarla konuşacağım. İki özel parça lazım. Parası neyse veririm, yeter ki kimseye söyleme.',
      ['Sırrın bende, basarım', S => is(S, 'sukru', 'parca', { adet: 2, kisi: 'Şükrü Bey', fark: 1, soz: 'Parolayı söyle: vızıltı.' }), 'Güzel. Bu gece üçte gökyüzüne bak. Bakma aslında, belli edersin.', 'Gizli sipariş listende, iki kat ücretli.'],
      ['Önce bir çay içelim', S => puan(S, .05), 'Çay... Onların da en sevdiği şey. Nereden bildin?', 'Uzun uzun konuştunuz. Puanın biraz arttı.']),
    ek('perihan', 'Romanımdaki hırsız, çaldığı elması 3D baskı bir vazonun içine saklıyor. Ama ben bu makineyi hiç görmedim! Bir köşede oturup not alsam olur mu?',
      ['Otur, çayın da benden', S => etki(S, 5, { lam: 1.4 }), '“Makine bir sır gibi vızıldıyordu...” Bunu yazdım bile. Kitapta adresini de vereceğim!', '5 gün boyunca meraklı okurlar gelecek, daha çok sipariş var.'],
      ['Meslek sırrı veremem', S => puan(S, .03), 'Sır mı dedin? O zaman ikinci kitabın konusu hazır.', 'Puanın azıcık arttı.']),
    ek('sude', 'Bu kaplumbağanın adı Şimşek. Bir ayağı yok ama morali yerinde. Altına iki küçük tekerlek takarsak koşar bile. Yapabilir misin?',
      ['Şimşek’ten para almam', S => { is(S, 'sude', 'parca', { adet: 2, kisi: 'Şimşek için', fark: -1, soz: 'Yavaş yavaş bekliyor.' }); puan(S, .12); }, 'Bak, başını çıkardı! Bu onun teşekkürü.', 'Ücretsiz sipariş listende. Haber mahallede yayıldı, puanın arttı.'],
      ['Tabii, ücretini söyleyeyim', S => is(S, 'sude', 'parca', { adet: 2, kisi: 'Şimşek için', soz: 'Yavaş yavaş bekliyor.' }), 'Olur. Şimşek acele etmiyor, bilirsin.', 'Sipariş listene eklendi.']),
    ek('poyraz', 'Selam, millet! Şu an canlı yayındayız... yani izin verirsen. Dört yüz bin kişi bir yazıcının içini görmek istiyor. Açalım mı kamerayı?',
      ['Aç kamerayı!', S => { etki(S, 4, { lam: 1.7 }); puan(S, -.05); }, 'Yayında çayı klavyeye döktün ama en çok orası izlendi!', '4 gün boyunca çok daha fazla sipariş gelecek. Çay olayı yüzünden puanın azıcık düştü.'],
      ['Kamera karşısında donarım', S => puan(S, .04), 'Samimisin, saygı. Şuraya sessizce bir kalp bırakıyorum.', 'Puanın azıcık arttı.']),
    ek('yasar', 'Hurdacıııı! Pardon, alışkanlık. Şu köşedeki spagettiye dönmüş baskıları atıyor musun? Ben onlara müşteri buldum, modern sanat diye satıyorlar.',
      ['Al götür, sanat olsun', S => M.ode(S, 600), 'Bak bu “Yalnızlık”, bu da “Pazartesi Sabahı”. Hadi eyvallah!', '+600 TL. Bozuk baskıların galeride.'],
      ['Kendim eritip kullanacağım', S => puan(S, .06), 'Doğayı seviyorsun. Benden iyi hurdacı olurmuş senden.', 'Geri dönüşüm hoşa gitti, puanın arttı.']),
    ek('murvet', 'Kahveni içtin mi? Ver fincanı. Hmm... Üç katman görüyorum. Bir de tıkanan bir şey. Yol yok, hortum var! Makinelerine nazar değmiş senin.',
      ['Makinelere nazar boncuğu', S => { M.ode(S, -300, 'bakim'); S.prim = Math.max(S.prim || 0, S.t) + 7 * 24; }, 'Boncuğu taktım, vidaları da sıktım. Hangisi işe yarar bilemem.', '−300 TL. 7 gün boyunca yarı yarıya az sorun çıkacak.', S => S.kasa >= 300],
      ['Ben fala değil yağa inanırım', S => puan(S, .03), 'Fincanda o da yazıyordu zaten.', 'Puanın azıcık arttı.']),
    ek('yolcu', 'Tarih kaç? Tamam, erken gelmişim. Sizden dört figür istiyorum. Bizim orada, yani uzakta, bunlar müzede duruyor. Aslını sizden almak istedim. Çok fazla soru sormayın.',
      ['Sormam, basarım', S => is(S, 'yolcu', 'figur', { kisi: 'Garip Müşteri', fark: .6, soz: 'Altına imza atın. Çok değerlenecek.' }), 'Güzel. İlk mağazanızın açılışı da çok güzeldi. Yani... güzel olacak.', 'Sipariş listende, %60 fazla ücretli.'],
      ['Bana geleceği anlat', S => puan(S, .05), 'Çaylar hâlâ sıcak, kediler hâlâ haklı. Fazlasını söyleyemem.', 'Kendine güvenin geldi. Puanın biraz arttı.']),
    /* ---- İlk mağazadan sonra: tanıdıklar geri gelir ---- */
    donus('nermin', 'Evladım, senin mağazaya gittim, kapıda “Ben bunun üst kat komşusuyum.” dedim, bana çay verdiler! Altın günü grubumu da getireyim mi? On iki kişiyiz, hepimiz çok konuşuruz.', ['Hepsini bekliyorum', 'Çantalarını boş getirsinler dedim, dolu dönecekler.'], ['Çaylar benden, sakin gelin', 'Sakin mi? Bizi tanımıyorsun daha.']),
    donus('dursun', 'Mağazanın duvarındaki saat üç dakika geri. Otuz yıl saatçilik yaptım, uyuyamadım bunu düşünmekten. Gelip kurayım, yanına da bir “Saat Köşesi” açalım.', ['Köşe senin, Dursun Dede', 'Tam on ikide hepsi birden çalacak. Kalabalık olur, haberin olsun.'], ['Yalnız saati kuralım', 'Olur. Üç dakikayı geri verdim sana, iyi kullan.']),
    donus('zelis', 'Ben artık on yaşındayım. Robotumun ikinci sürümünü çizdim, bu sefer dans da ediyor! Mağazanın önünde gösterebilir miyim? Annem de izin verdi, yazılı.', ['Kapının önü senin sahnen', 'Yaşasın! Robotun adı artık Bay Vızvız.'], ['Önce bana göster', 'Bak! Tamam, kolu düştü ama dansın bir parçasıydı.']),
    donus('berna', 'Mağazanın yanındaki boşluğa küçük bir kahve arabası koyayım diyorum. Senin ürünlerin, benim kokum. Koku bedava, kahve değil.', ['Arabayı çek, Şef', 'Yarın sabah kokuyla uyanırsınız. Kuyruk ikimize yeter.'], ['Sen bana bir kahve yap', 'Köpüğüne yazıcı çizdim. Ya da tost makinesi, emin değilim.']),
    donus('rifat', 'Apartman toplantısında gündemin birinci maddesi sendin. Karar: “Mağazadan alışveriş yapan daire, merdiven sırasından bir hafta muaftır.” Uygun mudur?', ['Uygundur, imzalıyorum', 'Üç nüsha. Altmış daire şimdiden yola çıktı.'], ['Merdivenler ne olacak?', 'Haklısınız. Ek madde yazıyorum. Siz bilge birisiniz.']),
    donus('kadir', 'Sanayi esnafı toplandı, birlik kurduk. İlk işimiz senden toplu klips almak. Başkan benim, masanın başına oturdum, bir daha da kalkmadım.', ['Hayırlı olsun, başkan', 'Başkan deme, utanıyorum. Tamam, bir daha de.'], ['Bu ara makinelerim dolu', 'Eyvallah, sıranı beklerim. Senet hâlâ sözüm.'], 'Bütün sanayi bekliyor, usta.'),
    donus('hatice', 'Kooperatif olduk, otuz tekneyiz artık. Hepsine makara lazım. Bu sefer para peşin, balık da hediye. Kutunun içindeki kıpırdarsa korkma.', ['Otuz tekneye basarım', 'Rüzgârın bol olsun! Kıpırdayanı denize geri bırak, küçükmüş.'], ['Makinelerim dolu, kaptan', 'Anlarım. Denizde de sıra beklenir, yeter ki fırtına çıkmasın.'], 'Otuz tekneye yetsin.'),
    donus('songul', 'Pazarın bütün tenteleri seninkilere bakıp klips istiyor. Yazdım: elli dört tezgâh. Bir de pazarlık yapmamı bekleme, ben pazarcıyım, yorulurum.', ['Elli dört tezgâha da basarım', 'İşte bu! Karpuzları kapına yığdım, dikkat et, yuvarlanır.'], ['Şu an yetişemem, abla', 'Olsun. Al sen bu kavunu, düşün taşın.'], 'Bütün pazar yolunu gözlüyor.'),
    donus('metin', 'Büyük tiyatrodan teklif aldık! Dönen sahne, uçan halı, batan gemi... Hepsine parça lazım. Yönetmen “İmkânsız.” dedi, ben de senin adını verdim.', ['Perdeyi aç, basıyorum', 'Bravo! Uçan halıya ilk sen bineceksin.'], ['Bu seferlik seyirciyim', 'O da olur. Alkışın güçlü olsun yeter.'], 'Gemi ikinci perdede batıyor, yetişsin.'),
    donus('defne', 'Kask şampiyon oldu ya, şimdi bütün kulüp mağazanın önünde kostüm geçidi yapmak istiyor. Kırk kahraman, üç kötü adam, bir de yanlışlıkla gelen kurye.', ['Geçit bizim sokaktan geçsin', 'Harika! Kuryeye de bir pelerin buldum.'], ['Fotoğrafları bana satın', 'Anlaştık! Kulüp kasası ilk kez işe yaradı.']),
    donus('baran', '“Uzaylılar Dönüyor” bitti! Galayı senin mağazanda yapmak istiyorum. Kırmızı halı var, uzaylı var, bir tek ünlü yok. Ünlü sen olur musun?', ['Galaya hazırım', 'Süper! Flaş patlayınca göz kırpma, uzaylılar kırpmıyor.'], ['Dekorları size kiralayayım', 'Yapımcı “Tamam.” dedi, hem de çeki yırtmadan!']),
    donus('ipek', 'Oyun yirmi bin sattı! Turnuvayı senin mağazanda yapalım mı? Masalar benden. Yalnız uyarayım, kutu oyuncuları kapanışta da gitmiyor.', ['Turnuva bizde', 'Zarlar geldi, millet yolda. Kapıya “Hile yapmak yasak” yazdım.'], ['Figür hakkını sen al', 'Peki, işte ilk payın! Bir de senin kartın var, hâlâ çok güçlü.']),
    donus('aylin', 'Müze, kopyalardan bir köşe açmak istiyor, hem de senin mağazanda. İki bin yıllık vazonun yanında telefon standı satacaksın. Tarihçiler buna ilerleme diyor.', ['Müze köşesi açılsın', 'Muhteşem. Etiketleri ben yazarım, sen yalnız “Dokunabilirsiniz.” yaz.'], ['Kopyaları müzeye satayım', 'Ödenek hazır. Bu sefer toprağın üstünde.']),
    donus('serkan', S => ekipte(S, 'serkan') ? 'Turbo Baskı’dan kalan dükkân kontratı hâlâ bende, taksitini ödüyorum boşuna. Sana devredeyim, yeni mağazana saysınlar.' : 'Bak, eskiden sana tepeden baktım. Şimdi emlakçıyım. Elimde iyi bir dükkân var, eski günlerin hatırına ucuza veririm.', ['Alırım, sağ ol', 'Hayırlı olsun. Tabelanın yerini ben gösteririm, orada tecrübeliyim.'], ['Çay içelim, konuşalım', 'İçelim. Gramı bir liradan basıyordum, düşündükçe gülüyorum.']),
    donus('melike', S => ekipte(S, 'melike') ? 'Robotlarımdan biri kendi kendine bir dükkân kiralamış. Vallahi ben imzalamadım. Kontratı sana devredelim, robot da memnun.' : 'Robotlar gitti, ben kaldım. Şimdi insanlarla çalışıyorum, daha çok konuşuyorlar. Boş bir dükkânım var, ucuza vereyim mi?', ['Devral gitsin', 'İşlem tamam. Bip. Pardon, alışkanlık.'], ['İnsanlarla nasıl gidiyor?', 'Öğle arası istiyorlar. Ben de sevdim öğle arasını.']),
    donus('tarik', S => ekipte(S, 'tarik') ? 'Okuldaki kompozisyonu buldum: “Büyüyünce sıra arkadaşımla dükkân açacağım.” Sen yazmışsın, ben kopya çekmişim. Birikmişim var, yeni mağazana koyalım.' : 'Kral tacını astı. Şimdi babamın dükkânını kiraya veriyorum. Sıra arkadaşına yarı fiyat, kopya çektirdiğin günlerin hatırına.', ['Eski dostlar gibi', 'Bu sefer kopya yok, söz. Hadi hayırlısı.'], ['Kompozisyon kaç almıştı?', 'Sen beş, ben dört. Hoca anlamış demek ki.']),
    donus('nevin', S => ekipte(S, 'nevin') ? 'On iki dükkânımdan birini hiç açmamışım, anahtarını dikiş kutusunda buldum. Yeni mağazan için sana ucuza bırakayım.' : 'Ben emekli oldum evladım. On iki dükkân sattım, sonuncusunu sana saklamıştım. İnsan rakibini özlüyor.', ['Anahtarı alıyorum', 'Kapı biraz gıcırdar, omuzla. Ben yirmi yıl omuzladım.'], ['Akıl ver, yeter', 'Vitrini kapıdan değil, karşı kaldırımdan seyret. Hepsi bu.']),
    donus('gizem', 'Evliliğimizin ilk yılı doldu! Bu sefer iki yüz kişilik kutlama yapıyoruz. Kocam “Ne gerek var?” dedi, ben de listeye ikinci kere yazdım.', ['İki yüz kişiye basarım', 'Harikasın! Pastadan iki dilim ayırdım, biri senin.'], ['Bu sefer davetli gelirim', 'Olur! Hediye getirme, anahtarlık getir. Şaka, şaka.'], 'Kutlama cumartesi.'),
    donus('hakan', 'Takım üst lige çıktı! Stadyumun yarısı anahtarlık istiyor, öteki yarısı da rakip takımdan, onlara söylemedim. Yetişir mi?', ['Tribünü donatırım', 'Aslanım! Sana kenardan bir forma ayırdım, on iki numara.'], ['Ben tribünden bağırırım', 'O da lazım. Hakeme bağırma yalnız, dayım.'], 'Maçtan önce elimizde olsun.'),
    donus('lale', 'Okulumuz yüz bir yaşına girdi. “Yüzü kutladık, bir daha gerek yok.” dediler. Ben de “O zaman yüz bir tane kutlama yapalım.” dedim.', ['Yüz bire de basarım', 'Aferin! Yıldızlı pekiyi, defterine işledim.'], ['Törende konuşma yapayım', 'Kısa tutun. Geçen konuşmacı hâlâ bitirmedi.'], 'Tören öncesi okulda olsun.'),
    donus('cihan', 'Grup dünya turnesine çıkıyor! Yani, üç ülke. Yani, ikisi komşu. Ama biletler bitti. Hatıra anahtarlığı lazım, gitar şeklinde değil, davulcu küsüyor.', ['Turneye yetiştiririm', 'Efsanesin! Seni sahnede anacağız, ismini doğru söylersek.'], ['Bana bir kulis kartı yeter', 'Al. Kulis dediğim minibüs, haberin olsun.'], 'Otobüs kalkmadan, abi.'),
    /* ---- Nova Baskı: şehri isteyen büyük zincir ---- */
    { id: 'nova1', kim: 'sarp', kos: S => mag(S) >= 1, y: () => 'Merhaba, Nova Baskı’dan Sarp. Kırk şehirde iki yüz mağazayız, bu şehir haritamızda boş bir nokta. Vitrininizi beğendik. Atölyeyi de isminizi de satın alalım, siz de dinlenin.', sec: [
      ['Satılık değil', S => { puan(S, .1); }, 'Herkes önce böyle der. Kartımı bırakıyorum, üstünde üç telefon var. Üçü de benim.', 'Haber yayıldı, mahalle seninle gurur duydu. Puanın arttı.'],
      ['Haritanızı görebilir miyim?', S => { S.zincir.ind = (S.zincir.ind || 0) + 30000; }, 'Tabii... Aa, bunu göstermemem gerekiyordu.', 'Gözüne kestirdikleri dükkânın sahibini önce sen aradın. Sıradaki mağazan 30.000 TL ucuzladı.']] },
    { id: 'cirak1', kim: 'toprak', kos: S => mag(S) >= 1 && M.gun(S) >= 60, y: () => 'Abi ya da abla, ne demem gerekiyor bilemedim. Ben Toprak, on altı yaşındayım. Üç gündür camdan makinelere bakıyorum. Okuldan sonra gelsem, yerleri süpürsem, siz de anlatsanız?', sec: [
      ['Süpürgeyi bırak, gel öğren', S => { puan(S, .08); }, 'Gerçekten mi? Bunun adı nozül, değil mi? Bütün gece okudum!', 'Toprak artık okul çıkışı atölyede. Puanın arttı.'],
      ['Önce ödevler, sonra makineler', S => { puan(S, .05); }, 'Tamam! Matematiği yarım saatte bitirir, koşarım.', 'Toprak ödevini bitirip geliyor. Puanın biraz arttı.']] },
    { id: 'faruk4', kim: 'faruk', kos: S => mag(S) >= 2 && S.faruk.tanis, y: () => 'Kanka, sana bir şey diyeceğim ama kızma. Nova bana da geldi. Dükkânımı alıp yerine kendi mağazalarını açacaklarmış. Kira üç ay geride, Nazmi’nin de motoru yandı. Ne diyeyim adamlara?', sec: [
      ['Borcunu ben kapatırım', S => { M.ode(S, -30000, 'bakim'); S.faruk.ortak = 1; }, 'Sen... Dur, gözüme filament kaçtı. Bunu unutursam Nazmi beni ısırsın.', '−30.000 TL. Faruk minnettar: Bütün mağazaların kalıcı olarak %5 fazla satacak.', S => S.kasa >= 30000],
      ['Satma, beraber bakarız', S => { puan(S, .08); }, 'Tamam, kanka. Satmıyorum. Çay koy, konuşalım.', 'Faruk dükkânında kalıyor. Puanın arttı.']] },
    { id: 'gazete1', kim: 'elvan', kos: S => mag(S) >= 3, y: S => `Merhaba, şehir gazetesinden Elvan. ${M.gun(S)} günde tek yazıcıdan ${mag(S)} mağazaya çıkmışsınız. Okurlar tek şey merak ediyor: Nasıl oldu bu iş?`, sec: [
      ['Mahallem sayesinde', S => { puan(S, .15); }, 'Bunu manşete yazıyorum. Annem de ağladı, telefonda okudum.', 'Haber çok sevildi, puanın arttı.'],
      ['Mağazalarımı da yazın', S => magEtki(S, 1.4, 4), 'Bütün adresleri yazdım. Harita da çizdim, biraz eğri oldu.', 'Mağazaların 4 gün boyunca %40 fazla satacak.']] },
    { id: 'nova2', kim: 'sarp', kos: S => mag(S) >= 4 && 'nova1' in h(S).gor, y: () => 'Yine ben. Vitrinimizdeki ürünler sizinkilere benziyormuş, öyle diyorlar. Tesadüf tabii. Bizim tasarımcı da çok üzgün, çünkü tasarımcımız yok.', sec: [
      ['Yarın yeni modelle çıkarım', S => { M.ode(S, -15000, 'bakim'); magEtki(S, 1.5, 5); }, 'Yarın mı? Bizde yeni model için dokuz imza gerekiyor.', '−15.000 TL. Mağazaların 5 gün boyunca %50 fazla satacak.', S => S.kasa >= 15000],
      ['Aslı burada, millet bilir', S => { puan(S, .1); }, 'Haklısınız. Bizimkinin altında sizin adınız yazıyormuş, silmeyi unutmuşlar.', 'Herkes güldü, puanın arttı.']] },
    { id: 'cirak2', kim: 'toprak', kos: S => mag(S) >= 5 && 'cirak1' in h(S).gor, y: () => 'Usta! Kendi tasarımımı yaptım: açılıp kapanan bir kitap ayracı. Kırk kere denedim, otuz dokuzu çöpe gitti. Kırkıncısı burada. Satılır mı sence?', sec: [
      ['Vitrinin ortasına koy', S => magEtki(S, 1.35, 5), 'Annem gelip vitrini öptü. Cam lekeli kaldı, silmedim.', 'Mağazaların 5 gün boyunca %35 fazla satacak.'],
      ['Otuz dokuz denemeyi anlat', S => { puan(S, .12); }, 'Hepsini sakladım! Bak, bu yedincisi, spagettiye benziyor.', 'Hikayesi kulaktan kulağa yayıldı, puanın arttı.']] },
    { id: 'sevgili9', kim: 'sevgili', kos: S => mag(S) >= 5 && sevgili(S), y: S => `Bugün takvime baktım. İlk yazıcıyı kurduğumuz günün üstünden ${M.gun(S)} gün geçmiş. O gün kablosu yetmemişti, hatırlıyor musun? Bu akşam mağazaları unutup sahilde yürüyelim mi?`, sec: [
      ['Telefonu da kapatıyorum', S => { puan(S, .1); }, 'Dondurma benden. Mağazalardan konuşan ikinci topu ısmarlar.', 'İkiniz de dinlendiniz, ekip de. Puanın arttı.'],
      ['Yürürken yeni semt bakalım', S => { S.zincir.ind = (S.zincir.ind || 0) + 40000; }, 'Biliyordum! Tamam, şu köşedeki kiralık ilanını ben gördüm ama.', 'Uygun bir dükkân buldunuz. Sıradaki mağazan 40.000 TL ucuzladı.']] },
    { id: 'okul1', kim: 'orhan', kos: S => mag(S) >= 6, y: () => 'Belediyeden Orhan. Eski çeşmenin yanındaki binayı çocuklara atölye yapıyoruz. Boya tamam, sandalye tamam, bir tek yazıcı yok. Ben de çocuklara “Tanıdığım var.” dedim, daha tanışmamıştık.', sec: [
      ['Yazıcılar benden', S => { M.ode(S, -60000, 'bakim'); puan(S, .25); magEtki(S, 1.3, 7); }, 'Kapısına adınızı yazdık. Çocuklar altına bir de robot çizdi.', '−60.000 TL. Puanın çok arttı, mağazaların 7 gün boyunca %30 fazla satacak.', S => S.kasa >= 60000],
      ['Haftada bir ders vereyim', S => { puan(S, .12); }, 'Yirmi dört öğrenci, yüz kırk soru. Kolay gelsin.', 'Çocuklar seni çok sevdi, puanın arttı.']] },
    { id: 'nova3', kim: 'sarp', kos: S => mag(S) >= 7 && 'nova2' in h(S).gor, y: () => 'Genel merkez “Yarı fiyata satın, batsın.” dedi. Bütün mağazalarımızda indirim başladı. Size söylemem yasak ama iki gündür uyuyamıyorum.', sec: [
      ['Fiyatı bozmam, sözümü tutarım', S => { magEtki(S, .85, 3); puan(S, .25); }, 'Üç gün sonra bizim iadeler başlar. Ben size bir şey demedim.', 'Mağazaların 3 gün boyunca %15 az satacak ama puanın çok arttı.'],
      ['Bir alana bir bedava', S => { M.ode(S, -80000, 'bakim'); magEtki(S, 1.7, 5); }, 'Merkez şu an toplantıda. Toplantının konusu sizsiniz.', '−80.000 TL. Mağazaların 5 gün boyunca %70 fazla satacak.', S => S.kasa >= 80000]] },
    { id: 'nova4', kim: 'sarp', kos: S => mag(S) >= 8 && 'nova3' in h(S).gor, y: () => 'Bugün istifa ettim. Nova şehirden çekiliyor, haritadaki noktayı da silgiyle sildiler. İki yüz mağaza açtım, bir tanesinin bile müşterisinin adını bilmiyorum. Sizde bana iş var mı?', sec: [
      ['Gel, bize yolu göster', S => { S.zincir.sarp = 1; }, 'Üç telefonumu da kapattım. Bir tane yeter artık.', 'Sarp ekibe katıldı. Bütün mağazaların kalıcı olarak %8 fazla satacak.'],
      ['Sana kendi dükkânını açalım', S => { puan(S, .3); }, 'Kendi dükkânım mı? Tabelasına ne yazılır? Adım mı? Güzelmiş.', 'Şehir bu iyiliği konuşuyor, puanın çok arttı.']] },
    { id: 'faruk5', kim: 'faruk', kos: S => mag(S) >= 9 && S.faruk.tanis, y: S => `Kanka, bir tane kaldı! Dükkânı topluyordum, ne buldum bil. Senin ilk günkü başarısız baskın. Hani spagetti gibi çıkan. ${M.gun(S)} gündür saklıyorum, bir gün lazım olur diye.`, sec: [
      ['Son mağazanın duvarına asalım', S => { S.zincir.ind = (S.zincir.ind || 0) + 100000; }, 'Ben de öyle düşündüm! Çerçevesini Nazmi bastı, dükkân sahibi de duygulandı.', 'Son mağazanın bedeli 100.000 TL düştü.'],
      ['O sende kalsın, kardeşim', S => { puan(S, .2); }, 'Kalsın. Batarsam satarım, kesin antikadır artık.', 'Puanın arttı.']] },
  ];
  // Mağaza açılışında her kişinin son sözü: hangi sahne görüldüyse o yazılır
  const SON = {
    nermin: 'Açılışta Nermin Teyze çay dağıttı.', dursun: 'Dursun Dede büyük saati duvara astı, tam on ikide çaldı.', zelis: 'Zeliş’in robotu vitrinde misafirlere el salladı.', berna: 'Berna Şef pencereden herkese kahve uzattı.', rifat: 'Rıfat Bey açılışı tutanağa geçirdi.',
    kadir: 'Tabelayı Kadir Usta astı.', hatice: 'Hatice Kaptan limandan bir kasa balıkla geldi.', songul: 'Songül Abla kapıya kocaman bir karpuz bıraktı.', metin: 'Metin kapıya kırmızı bir perde gerdi.',
    defne: 'Defne şampiyon kaskını vitrine koydu.', baran: 'Baran açılışı filme çekti, uzaylılar da geldi.', ipek: 'İpek mağazayı oyununa yeni bir kart olarak ekledi.', aylin: 'Aylin Hoca miğferi vitrine koydu, altına “Lütfen dokunun.” yazdı.',
  };
  const BUL = Object.fromEntries(SAHNE.map(s => [s.id, s])), ARA = 60;   // iki sahne arasında en az bu kadar oyun saati
  const kisi = (S, k) => k === 'cem' || k === 'sevgili' ? { ...S.kisi[0], ad: S.calisan[0], kim: S.kisi[0].rol, ust: '#F1F4F7', on: '#235691', tur: 'onluk' } : KISI[k];
  /* Bu oyunda kimler gelecek: rastgele. gor: bu telefonda daha önce gelenler, hepsi bitene kadar tekrar gelmez. */
  function kolKur(S, gor = {}) {
    const kol = { z: {} }; for (const k in KOL) { const g = gor[k] || [], y = KOL[k].filter(x => !g.includes(x)); kol[k] = sec(y.length ? y : KOL[k].filter(x => x !== g[g.length - 1])); kol.z[k] = Math.random(); }
    const g = gor.ek || []; kol.ek = EK.map(x => [x, Math.random() + (g.includes(x) ? 1 : 0)]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]); for (const x of kol.ek) kol.z[x] = Math.random(); h(S).kol = kol; return S;
  }
  function kolGor(gor, S) { const o = { ...gor }, kol = h(S).kol; for (const k in KOL) { const g = (o[k] || []).filter(x => x !== kol[k]); o[k] = g.length >= KOL[k].length - 1 ? [kol[k]] : [...g, kol[k]]; } const g = [...new Set([...(o.ek || []), ...kol.ek])]; o.ek = g.length >= EK.length ? [...kol.ek] : g; return o; }
  function tamamla(S) {
    S.hik = S.hik || { gor: {}, isler: {}, bit: {}, bekle: null, son: S.t };
    // Eski kayıtta tanışılmış kişiler kalır, gelmemiş olanlar yenilenir
    if (!S.hik.kol) { kolKur(S); for (const k in KOL) { const ilk = KOL[k][0]; if ([...Object.keys(S.hik.gor), ...Object.keys(S.hik.isler), S.hik.bekle || ''].some(id => id.startsWith(ilk))) { S.hik.kol[k] = ilk; S.hik.kol.z[k] = 0; } } } if (S.serkan === true) S.serkan = 'Serkan';
   S.kisi.forEach((k, i) => { if (!k.ten) Object.assign(k, K.kisilik(S.calisan[i], k.kadin)); }); return S; }

  /* Haftanın görevi: hafta başında verilir, hedefi son haftanın temposuna göre seçilir. */
  const GOREV = {
    teslim: { y: n => `${n} sipariş teslim et`, say: () => 1 }, zaman: { y: n => `${n} siparişi zamanında teslim et`, say: e => e.gec ? 0 : 1 },
    gram: { y: n => `${n.toLocaleString('tr-TR')} g baskı teslim et`, say: e => e.o.gram }, acele: { y: n => `${n} acele siparişi yetiştir`, say: e => e.o.acele && !e.gec ? 1 : 0 }, marka: { y: n => `${n} marka siparişi teslim et`, say: e => e.o.marka ? 1 : 0 },
  };
  function gorevKur(S) {
    const no = Math.floor((M.gun(S) - 1) / 7), kalan = 7 - (S.t / 24 - no * 7); if (kalan < 3) return;
    const g = S.rapor && S.rapor.hafta, n = S.yaz.length, isler = Math.max(4, g ? g.is : 0, n * 5) * kalan / 7, gr = Math.max(900, g ? g.gram : 0, n * 1500) * kalan / 7;
    const u = ['teslim', 'zaman', 'gram']; if (S.bitenIs > 8) u.push('acele'); if (S.bitenIs > 25) u.push('marka');
    const son = S.gorev && S.gorev.tip, tip = u.filter(t => t !== son)[(no * 7 + S.bitenIs) % u.filter(t => t !== son).length];
    const hedef = tip === 'gram' ? Math.ceil(gr * .9 / 100) * 100 : Math.max(tip === 'teslim' || tip === 'zaman' ? 3 : 1, Math.round(isler * { teslim: .95, zaman: .85, acele: .18, marka: .4 }[tip]));
    S.gorev = { tip, hedef, say: 0, no, odul: Math.max(800, Math.round(gr * 1.5 * .28 / 100) * 100), bitti: false };
  }
  const gorevYazi = g => GOREV[g.tip].y(g.hedef);

  /* Motorun her adımından sonra çağrılır; yeni olayları döndürür. */
  function tik(S, ol) {
    const H = h(S), yeni = [], no = Math.floor((M.gun(S) - 1) / 7);
    for (const e of ol) if (e.tip === 'bitti') {
      if (e.o.hik) { H.isler[e.o.hik] = e.gec ? 'gec' : 'oldu'; H.bit[e.o.hik] = S.t; }
      const g = S.gorev; if (g && !g.bitti && g.no === no) { g.say = Math.min(g.hedef, g.say + GOREV[g.tip].say(e)); if (g.say >= g.hedef) { g.bitti = true; M.ode(S, g.odul); puan(S, .05); yeni.push({ tip: 'gorev', tl: g.odul }); } }
    }
    if (S.bitenIs >= 3 && (!S.gorev || S.gorev.no !== no)) gorevKur(S);
    for (const id in H.isler) if (H.isler[id] === 'acik' && !S.sip.some(o => o.hik === id) && !S.yaz.some(y => [y.is, ...y.sira].some(q => q && q.o.hik === id))) H.isler[id] = 'kacti';
    if (!H.bekle && M.saat(S) >= 9.5 && M.saat(S) < 21) { const s = SAHNE.find(s => s.hemen && !(s.id in H.gor) && !yok(S, s.kim) && s.kos(S)); if (s) { H.bekle = s.id; yeni.push({ tip: 'sahne', id: s.id }); } }   // günü gelen teklif, diğer sahnelerin arasını beklemez
    if (!H.bekle && S.t - H.son >= (S.bitenIs < 5 ? 10 : ARA) && M.saat(S) >= 9.5 && M.saat(S) < 21) {
      const s = SAHNE.find(s => !(s.id in H.gor) && gelir(S, s.kim) && !yok(S, s.kim) && s.kos(S)); if (s) { H.bekle = s.id; yeni.push({ tip: 'sahne', id: s.id }); }
    }
    return yeni;
  }
  const olurMu = (S, c) => !c[4] || c[4](S);
  function secim(S, n) { const H = h(S), s = BUL[H.bekle]; if (!s || !s.sec[n] || !olurMu(S, s.sec[n])) return null; H.gor[s.id] = n; H.bekle = null; H.son = S.t; s.sec[n][1](S); return s.id; }
  /* Mağaza açılışında, verdiğin kararlara göre son söz */
  function final(S) {
    const H = h(S), K2 = H.kol, a = [SON[K2.komsu]]; if (S.faruk.tanis) a.push('Faruk tabelayı kendi elleriyle basıp getirdi.'); if (K2.esnaf + '2' in H.gor) a.push(SON[K2.esnaf]); if (K2.renk + '3' in H.gor) a.push(SON[K2.renk]);
    a.push(S.serkan ? `${S.serkan} ilk müşteriyi kapıda karşıladı.` : K2.rakip + '3' in H.gor ? 'Rakibinden aldığın makine arkada ilk siparişi basıyordu.' : `Karşıdaki ${dukkan(S)} tabelasının ışıkları sönüktü.`); a.push(sevgili(S) ? `Kurdeleyi ${kucuk(S.kisi[0].rol)} ${S.calisan[0]} ile beraber kestin.` : `${S.calisan[0]} bütün gün gülümsedi.`); return a.join(' ');
  }
  /* Onuncu mağaza: oyunun sonu, verilen kararlara göre */
  function sonSoz(S) {
    const G = h(S).gor, a = ['Onuncu mağazanın önünde bütün şehir toplandı.'], K2 = h(S).kol, ad = Object.keys(KOL).map(k => K2[k]).filter(k => k + '4' in G).map(k => KISI[k].ad); if (ad.length > 1) a.push(`${ad.slice(0, -1).join(', ')} ve ${ad[ad.length - 1]} en ön sıradaydı.`);
    if ('cirak1' in G) a.push('Makineyi Toprak çalıştırdı, elleri hiç titremedi.'); a.push(S.zincir.sarp ? 'Sarp kapıda herkese adıyla “Hoş geldin.” dedi.' : 'nova4' in G ? 'Sarp kendi küçük dükkânını o gün bir saatliğine kapatıp geldi.' : 'Nova Baskı’nın tabelası o sabah sessizce indirildi.');
    if ('faruk5' in G) a.push(G.faruk5 === 0 ? 'Duvarda ilk günkü başarısız baskı asılıydı, altında “Buradan başladık.” yazıyordu.' : 'Faruk ilk günkü başarısız baskını cebinden çıkarıp herkese gösterdi.');
    a.push(sevgili(S) ? `Kurdeleyi ${S.calisan[0]} ile beraber kestiniz, kablo bu sefer yetti.` : 'Kurdeleyi bütün ekip beraber kesti.'); return a.join(' ');
  }
  /* Yeni oyunun açılışı: hikaye ve isim rastgele. gorulen: bu telefonda daha önce çıkan açılışlar, hepsi bitene kadar tekrar gelmez. */
  const kucuk = s => s[0].toLocaleLowerCase('tr') + s.slice(1), sec = a => a[Math.floor(Math.random() * a.length)];
  function kur(S, gorulen = []) {
    const n = K.ACILIS.map((_, i) => i), yeni = n.filter(i => !gorulen.includes(i)), i = sec(yeni.length ? yeni : n.filter(i => i !== gorulen[gorulen.length - 1]));
    const e = !!(S.ben && S.ben.kadin); S.calisan = [sec((e ? K.ERKEK : K.KADIN).filter(x => !S.ben || x !== S.ben.ad))]; S.kisi = [{ rol: e ? 'Erkek arkadaşın' : 'Kız arkadaşın', kadin: !e, sac: sec(K.SAC), ...K.kisilik(S.calisan[0], !e) }]; S.acilis = [i, Math.floor(Math.random() * K.DESTEK.length), Math.floor(Math.random() * K.HEDEF.length)]; return S;
  }
  const GIRIS = S => { const [a, b, c] = S.acilis || [0, 0, 0]; return `${K.ACILIS[a]} ${K.DESTEK[b].replace('{g}', S.calisan[0]).replace('{r}', S.kisi[0].rol).replace('{k}', kucuk(S.kisi[0].rol))} ${K.HEDEF[c]}`; };
  /* İşe alınabilecek kişi; başkası istenirse yenisi gelir */
  function aday(S, baska) { if (!S.aday || baska) { const kadin = Math.random() < .5, eski = S.aday, [rol, soz] = sec(K.ADAY.filter(x => !eski || x[1] !== eski.soz)); S.aday = { ad: sec((kadin ? K.KADIN : K.ERKEK).filter(x => !S.calisan.includes(x) && (!eski || x !== eski.ad))), kadin, sac: sec(K.SAC), rol, soz }; Object.assign(S.aday, K.kisilik(S.aday.ad, kadin)); } return S.aday; }
  const api = { GIRIS, KOL, EK, kolKur, kolGor, kur, aday, SAHNE, BUL, kisi, tamamla, tik, secim, olurMu, gorevYazi, final, sonSoz };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Hikaye = api;
})(typeof window !== 'undefined' ? window : globalThis);
