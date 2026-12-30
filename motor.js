/* Baskı Atölyesi – oyun motoru. Ekrandan bağımsızdır, Node ile de çalışır (test/denge.js). Zaman birimi: oyun saati. */
(function (kok) {
  'use strict';
  const B = 'Bambu Lab', C = 'Creality', D = 'Diğer';
  // ad, marka, fiyat (TL, Aralık 2026), hata payı %, süre çarpanı, çok renkli, kasa tipi, gövde rengi
  const MODELLER = [
    ['Ender 3 V3 SE', C, 11999, 8, 1.25, 0, 'acik', 'gri'], ['Elegoo Neptune 4 Pro', D, 13379, 7, 1.1, 0, 'acik', 'koyu'],
    ['Ender 3 V3 KE', C, 17431, 7, 1.1, 0, 'acik', 'gri'], ['Anycubic Kobra 3 Combo', D, 18796, 7, 1.0, 1, 'acik', 'koyu'],
    ['A1 mini Combo', B, 18999, 5, 1.0, 1, 'acik', 'mavi'], ['Elegoo Centauri Carbon', D, 21721, 5, 0.9, 0, 'kapali', 'koyu'],
    ['Hi Combo', C, 23000, 6, 1.0, 1, 'acik', 'koyu'], ['P1S', B, 23840, 4, 0.85, 0, 'kapali', 'koyu'],
    ['K1C', C, 24852, 5, 0.85, 0, 'kapali', 'koyu'], ['A1 Combo', B, 25152, 4, 0.95, 1, 'acik', 'mavi'],
    ['Anycubic Kobra S1 Combo', D, 31000, 5, 0.9, 1, 'kapali', 'gri'], ['A2L Combo', B, 31395, 4, 0.9, 1, 'acik', 'mavi'],
    ['P1S Combo', B, 33020, 4, 0.85, 1, 'kapali', 'koyu'], ['K2 Combo', C, 33499, 5, 0.85, 1, 'kapali', 'koyu'],
    ['K1 Max', C, 34999, 5, 0.85, 0, 'kapali', 'koyu'], ['P2S Combo', B, 41999, 3, 0.75, 1, 'kapali', 'gri'],
    ['K2 Pro Combo', C, 43860, 4, 0.75, 1, 'kapali', 'gri'], ['X2D Combo', B, 54149, 2, 0.7, 1, 'kapali', 'gri'],
    ['K2 Plus Combo', C, 72683, 4, 0.7, 1, 'kapali', 'gri'], ['P3C Combo', B, 72887, 2, 0.6, 1, 'kapali', 'mavi'],
    ['H2S Combo', B, 78358, 2, 0.65, 1, 'kapali', 'gri'], ['H2D Combo', B, 114312, 2, 0.55, 1, 'kapali', 'gri'],
    ['H2C Combo', B, 123516, 2, 0.5, 1, 'kapali', 'mavi'], ['H3C Combo', B, 160103, 1, 0.45, 1, 'kapali', 'mavi'],
  ].map((m, i) => ({ id: i, ad: m[0], marka: m[1], fiyat: m[2], hata: m[3], sure: m[4], renkli: !!m[5], kasa: m[6], govde: m[7], buyuk: /^(A2L|K1 Max|K2 Pro|K2 Plus|H2S|H2D|H2C|H3C)/.test(m[0]), gizli: /^Ender/.test(m[0]) }));   // buyuk: tablası 30 cm ve üstü
    // gizli: mağazada satılmaz, sıra numarası eski kayıtlar için durur

  // anahtar: ad, tür, kilo fiyatı (TL, Aralık 2026 piyasası), başarıya etkisi, süre çarpanı
  const FILAMENT = Object.fromEntries([
    ['valment', 'Valment PLA Premium', 'PLA', 463, -3, 1], ['elegoo', 'Elegoo PLA', 'PLA', 585, -1, 1], ['anycubic', 'Anycubic PLA', 'PLA', 590, -1, .98],
    ['esun', 'eSUN PLA Basic', 'PLA', 655, 0, 1], ['porima', 'Porima PLA', 'PLA', 665, 1, 1], ['sunluhs', 'Sunlu High Speed PLA', 'PLA', 672, -1, .9],
    ['anycubichs', 'Anycubic High Speed PLA', 'PLA', 676, 0, .92], ['sunlu', 'Sunlu PLA+ 2.0', 'PLA', 680, 1, .98], ['hyper', 'Creality Hyper PLA', 'PLA', 827, 1, .86],
    ['esunhyper', 'eSUN Hyper PLA+', 'PLA', 830, 2, .9], ['mat', 'Bambu PLA Matte', 'PLA', 1303, 2, 1], ['bambu', 'Bambu PLA Basic', 'PLA', 1310, 4, .92], ['ipek', 'Bambu PLA Silk', 'PLA', 2083, 0, 1.05],
    ['petg', 'Robo90 PETG', 'PETG', 428, -3, 1], ['filenta', 'Filenta PETG', 'PETG', 466, -2, 1], ['crpetg', 'Creality CR-PETG', 'PETG', 508, -1, 1], ['filameon', 'Filameon PETG', 'PETG', 602, 0, 1],
    ['esunpetg', 'eSUN PETG', 'PETG', 603, 0, .98], ['rapid', 'Elegoo Rapid PETG', 'PETG', 671, 0, .88], ['porimapetg', 'Porima PETG', 'PETG', 690, 2, 1], ['hyperpetg', 'Creality Hyper PETG', 'PETG', 1039, 2, .82],
    ['abs', 'Bambu ABS', 'ABS', 1399, 0, 1], ['absgf', 'Bambu ABS-GF', 'ABS', 1430, 2, 1], ['tpu', 'Bambu TPU 90A', 'TPU', 1600, 0, 1],
  ].map(f => [f[0], { ad: f[1], tur: f[2], fiyat: f[3], bonus: f[4], hiz: f[5] }]));
  /* Rafta satılanlar: her birinin tek cümlelik belirgin bir farkı var. Listede olmayanlar satılmaz ama eski kayıttaki stok kullanılır. */
  const FIL_HUY = { valment: 'En ucuzu, arada bozar', esun: 'Her işe yeten standart', porima: 'Az farka daha sağlam', hyper: 'Hızlı basar, kaliteli işe', bambu: 'En sağlamı, premium işe', ipek: 'Parlak, en çok kazandıran premium', petg: 'En ucuz PETG, arada bozar', filameon: 'Standart PETG', rapid: 'Hızlı PETG', hyperpetg: 'En hızlı ve sağlam PETG', abs: 'Sıcağa dayanır', absgf: 'Sıcağa dayanır, daha sağlam', tpu: 'Esnek işler için' };
  for (const f in FILAMENT) { FILAMENT[f].huy = FIL_HUY[f]; FILAMENT[f].eski = !FIL_HUY[f]; }
  const ILK_FIL = { PLA: 'esun', PETG: 'filameon', ABS: 'abs', TPU: 'tpu' };

  // kod, ad, tane gramı, bir tablaya sığan adet (24 x 24 cm tabla, oyuncuya gösterilmez), zorluk riski, en az puan, çok renkli, tür, grup (0 ilk ürünler, 1 promosyon, 2 diğer), müşteri sözleri
  const ISLER = [
    ['anahtarlik', 'Anahtarlık', 7, 25, 0, 0, 0, 'PLA', 0, ['İsimleri doğru yazın lütfen.', 'Halkası sağlam olsun.', 'Dün lazımdı aslında.']],
    ['cakmak', 'Çakmak kılıfı', 7, 25, 4, 0, 0, 'PLA', 0, ['Çakmağım tam otursun.', 'Üstüne plaka yazar mısın?', 'Çakmaklar hep kayboluyor, bol olsun.']],
    ['katlac', 'Katlaç', 20, 6, 0, 0, 0, 'PLA', 0, ['Toplu alınca indirim yok mu?', 'Komşu gördü, o da istiyor.', 'Kenarları pürüzsüz olsun.']],
    ['promo', 'Promosyon', 0, 0, 4, 0, 0, 'PLA', 1, ['Logo net görünsün.', 'Faturayı şirkete keselim.', 'Müşterilerimize dağıtacağız.', 'Beğenirsek devamı gelir.', 'Hepsi aynı renk olsun.', 'Açılışa yetişmesi lazım.']],
    ['stand', 'Telefon standı', 55, 4, 0, 0, 0, 'PLA', 2, ['Masada dursun, sallanmasın.', 'Kılıflı telefon da sığsın.']],
    ['parca', 'Yedek parça', 35, 12, 4, 0, 0, 'PLA', 2, ['Gramı 2 liradan olmaz mı, usta?', 'Çamaşır makinesi seni bekliyor.']],
    ['figur', 'Figür', 120, 4, 16, 3.1, 0, 'PLA', 2, ['Yüzü düzgün çıksın, hediye.', 'Kılıcı kırılmasın lütfen.']],
    ['isimlik', 'Renkli isimlik', 25, 10, 4, 0, 1, 'PLA', 2, ['Harfler sarı, zemin mavi.', 'Ofisteki herkese birer tane.']],
    ['renklifigur', 'Renkli figür', 140, 4, 16, 3.3, 1, 'PLA', 2, ['Boyayla uğraşamam, renkli bas.', 'Oğlumun doğum günü.']],
    ['saksi', 'Saksı', 90, 4, 0, 3.5, 0, 'PLA', 2, ['Kaktüslerim yer bekliyor.', 'Altı delik olsun.']],
    ['aparat', 'PETG aparat', 45, 6, 4, 3.8, 0, 'PETG', 2, ['Motorun yanında duracak.', 'Sıcağa dayansın yeter.']],
    ['kilif', 'Esnek telefon kılıfı', 30, 3, 4, 3.4, 0, 'TPU', 2, ['Düşürünce kırılmasın.', 'Kenarları yumuşak olsun.']],
    ['oto', 'ABS oto parçası', 110, 3, 16, 3.9, 0, 'ABS', 2, ['Torpidoda duracak, güneşte erimesin.', 'Orijinali bulunmuyor.']],
    ['tabela', 'Renkli tabela', 320, 1, 4, 4.0, 1, 'PLA', 2, ['Dükkânın açılışına yetişsin.', 'Uzaktan okunsun.']],
    ['kask', 'Cosplay kaskı', 650, 1, 16, 4.2, 0, 'PLA', 2, ['Fuara bununla gireceğim.', 'Destek izleri kalmasın.']],
  ].map(j => ({ kod: j[0], ad: j[1], tane: j[2], sigar: j[3], zor: j[4], puan: j[5], renkli: !!j[6], tur: j[7], grup: j[8], soz: j[9] }));

  /* Fiyat kuralı: kullanılan filamentin gramı x 3. Kilosu 1.000 TL olanın gramı 1 TL, satışı 3 TL.
     Müşterinin sınıfı, ödeyeceği en pahalı filamenti belirler (kilo fiyatı): standart işte pahalı filament kullanmak boşa gider. ABS ve TPU'da sınır yok.
     Ekler: acele iş +%50, fark: kampanya, indirim ya da özel iş (hikaye). */
  const KAT = 3, ACELE = .5, SINIF = [{ ad: 'Standart', sinir: 700 }, { ad: 'Kaliteli', sinir: 1100 }, { ad: 'Premium', sinir: 2100 }];
  const birim = (o, fil) => KAT * Math.min(FILAMENT[fil].fiyat, o.tur === 'ABS' || o.tur === 'TPU' ? 1e9 : SINIF[o.sinif || 0].sinir) / 1000;
  const bedel = (o, fil = ILK_FIL[o.tur]) => o.urun ? o.ucret : Math.round(o.gram * birim(o, fil) * (1 + (o.acele ? ACELE : 0) + (o.fark || 0)));
  /* Baskı süresi gerçek saatle: 7 gram 20 dakika, 14 gram 40 dakika. Tabla doldukça hazırlık paylaşılır, dolu tablada toplam %18 kısalır (25 anahtarlık 6,8 saat). */
  const GRAM_DK = 20 / 7, TABLA_AZ = .18;
  function isSaat(o) {
    const n = o.adet, c = o.sigar || n, tane = o.gram / n, dk = k => k * tane * GRAM_DK * (1 - TABLA_AZ * (c > 1 ? (k - 1) / (c - 1) : 1)); return Math.max(.1, Math.round((Math.floor(n / c) * dk(c) + (n % c ? dk(n % c) : 0)) / 6) / 10);
  }
  // Promosyon veren markalar (hepsi uydurma): ad, ürünler [ad, tane gramı, tablaya sığan]
  const MARKALAR = [
    ['Ahmet Eczanesi', [['ilaç kutulu anahtarlık', 12, 25], ['haftalık ilaç kutusu', 22, 6]]],
    ['Köşe Kebap', [['logolu çakmak kılıfı', 11, 25], ['logolu katlaç', 14, 8]]],
    ['Mavi Fincan Kafe', [['bardak altlığı', 13, 4], ['logolu anahtarlık', 8, 25]]],
    ['Yıldız Emlak', [['ev şeklinde anahtarlık', 10, 25]]],
    ['Demir Spor Salonu', [['dambıl anahtarlık', 12, 25], ['havlu askısı', 18, 15]]],
    ['Pati Veteriner', [['pati anahtarlık', 9, 25], ['mama kaşığı', 16, 4]]],
    ['Usta Berber', [['logolu tarak', 12, 6], ['logolu çakmak kılıfı', 11, 25]]],
    ['Gül Çiçekçilik', [['mini saksı', 20, 9]]],
    ['Kaya Nakliyat', [['kamyon anahtarlık', 13, 25], ['logolu katlaç', 14, 8]]],
    ['Nokta Kırtasiye', [['kitap ayracı', 6, 6], ['kalemlik', 24, 9]]],
    ['Sahil Otel', [['oda anahtarlığı', 15, 12]]],
    ['Umut Diş Kliniği', [['diş şeklinde anahtarlık', 10, 25], ['diş fırçalık', 20, 15]]],
  ].map(m => ({ ad: m[0], urun: m[1] }));
  const PROMO = 15, AGIRLIK = [3.2, 8, 1];   // promosyon kaç sipariş sonra açılır; grupların gelme ağırlığı
  const IS = Object.fromEntries(ISLER.map(j => [j.kod, j]));

  const HIZLAR = { yavas: { ad: 'Yavaş', c: 1.35, risk: 0, puan: .06 }, normal: { ad: 'Normal', c: 1, risk: 2, puan: .04 }, hizli: { ad: 'Hızlı', c: .78, risk: 12, puan: .01 } };
  const ALAN = [
    { ad: 'Küçük oda', yer: 2, bedel: 0, kira: 60 }, { ad: 'Geniş oda', yer: 4, bedel: 10000, kira: 120 },
    { ad: '2. atölye', yer: 8, bedel: 40000, kira: 300 }, { ad: '3. atölye', yer: 12, bedel: 90000, kira: 550 },
    { ad: '4. atölye', yer: 16, bedel: 160000, kira: 800 },
  ];
  const MAGAZA = { bedel: 250000, makine: 10 }, magazaBedel = S => Math.round(MAGAZA.bedel * zorlukAyar(S).mag / 1000) * 1000 - (S.indirim || 0);
  const SORUNLAR = {
    dolasti: { et: 'Dolaştı', baslik: 'yarıda kaldı', metin: 'Filament makarada dolaştı. Düzeltince baskı kaldığı yerden devam eder.', dugme: 'Filamenti düzelt', tl: 10 },
    katman: { et: 'Tutmadı', baslik: 'tablaya tutmadı', metin: 'İlk katman kalktı. Tablayı silip baştan başlatmak yeter.', dugme: 'Tablayı sil, başlat', tl: 5, bas: true },
    elektrik: { et: 'Durdu', baslik: 'yarıda kaldı', metin: 'Elektrik gidip geldi. Yazıcı nerede kaldığını hatırlıyor.', dugme: 'Devam ettir', tl: 0 },
    nozul: { et: 'Tıkandı', baslik: 'yarıda kaldı', metin: 'Nozül hafif tıkandı. İğneyle açınca baskı devam eder.', dugme: 'Nozülü aç', tl: 15 },
    dosya: { et: 'Dosya', baslik: 'dosyası bozuk çıktı', metin: 'Müşterinin dosyasında delik var. Onarınca baskı devam eder.', dugme: 'Dosyayı onar', tl: 0 },
  };
  /* Ekipman: bir kere alınır, etkisi kalıcıdır (S.donanim). ad, fiyat, ne işe yarar */
  const DONANIM = {
    tabla: { ad: 'Yedek tabla', tl: 2000, y: 'Biten iş beklemeden sökülür, baskılar %8 erken biter.' },
    kurutucu: { ad: 'Filament kurutucu', tl: 1500, y: 'Nemi alır, baskı başarısı 3 puan artar.' },
    sayfa: { ad: 'İnternet sayfası', tl: 2500, y: 'Siparişler %20 daha sık gelir.' },
    paket: { ad: 'Paketleme seti', tl: 1800, y: 'Özenli paket sevilir, puanın %30 hızlı artar.' },
    alet: { ad: 'Alet takımı', tl: 900, y: 'Bakım 200 değil 300 saatte bir gelir.' },
    ups: { ad: 'Kesintisiz güç', tl: 1200, y: 'Elektrik gitse de baskı yarıda kalmaz.' },
  };
  const bakimSaat = S => S.donanim?.alet ? 300 : BAKIM_SAAT;
  const TEMPO = .8;   // zamanın akışı: 1x hızda bir gün 48 saniye, 2x hızda 24 saniye
  const SIRA = 3, KWH = 4.78, BAKIM = 300, BAKIM_SAAT = 200, NOZUL = 200, BORC = -2000, MAAS = 3000;
  /* Zorluk: başlangıç kasası, kişi başı haftalık maaş, minik sorun çarpanı, başarıya etkisi, süre çarpanı, sipariş sıklığı, kira çarpanı, mağaza bedeli çarpanı, ürün ve mağaza satışı çarpanı */
  const ZORLUK = {
    kolay: { ad: 'Kolay', kasa: 6000, maas: 2000, sorun: .5, bonus: 3, sure: 1.3, gel: 1.15, kira: .8, mag: .8, satis: 1.15 },
    orta: { ad: 'Orta', kasa: 3000, maas: MAAS, sorun: 1, bonus: 0, sure: 1, gel: 1, kira: 1, mag: 1, satis: 1 },
    zor: { ad: 'Zor', kasa: 2000, maas: 4500, sorun: 2, bonus: -4, sure: .65, gel: .8, kira: 2, mag: 1.4, satis: .75 },
  };
  const zorlukAyar = S => ZORLUK[S.zorluk] || ZORLUK.orta;
  const kira = (S, n = S.alan) => Math.round(ALAN[n].kira * zorlukAyar(S).kira / 10) * 10;
  const etkin = S => S.etki && S.t < S.etki.son ? S.etki : null;   // hikayeden gelen geçici etki: lam sipariş sıklığı, fark ücret, puan artış çarpanı

  let rnd = Math.random;
  const tohum = f => { rnd = f || Math.random; };
  const sec = a => a[Math.floor(rnd() * a.length)];
  const arasi = (a, b) => a + rnd() * (b - a);
  const gun = S => Math.floor(S.t / 24) + 1;
  const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'], gunAdi = S => GUNLER[(gun(S) - 1) % 7];
  const saat = S => S.t % 24;
  const gece = S => saat(S) < 9 || saat(S) >= 23;
  const sorunOrani = S => { const g = gun(S); return zorlukAyar(S).sorun * (S.t < (S.prim || 0) ? .5 : 1) * (g <= 1 ? 0 : g <= 10 ? .12 : g <= 20 ? .1 : g <= 30 ? .08 : .04); };   // ilk gün sorunsuz
  const SORUN_ARA = 30, BOZ_ARA = 48;   // iki minik sorun ve (ilk ayda) iki bozulma arasında en az bu kadar saat geçer
  const ilkAy = S => gun(S) <= 30;

  function agirlikli(u) { let x = rnd() * u.reduce((s, j) => s + AGIRLIK[j.grup], 0); for (const j of u) if ((x -= AGIRLIK[j.grup]) < 0) return j; return u[u.length - 1]; }
  const teslimSuresi = (S, o) => Math.round((o.acele ? 24 + o.saat * 2 : 60 + o.saat * 2.6) * zorlukAyar(S).sure);
  function siparis(S, kod, acele, arayan) {
    const j = IS[kod], o = { id: S.no++, kod, ad: j.ad, tane: j.tane, zor: j.zor, tur: j.tur, renkli: j.renkli, acele: !!acele, soz: sec(j.soz) };
    if (kod === 'promo') {
      const bos = MARKALAR.filter(m => !S.sip.some(x => x.marka === m.ad)), eski = bos.filter(m => S.marka[m.ad]);
      const m = arayan ? MARKALAR.find(x => x.ad === arayan) : eski.length && rnd() < .45 ? sec(eski) : sec(bos), u = sec(m.urun), kez = S.marka[m.ad] || 0;
      const enCok = S.bitenIs < 30 ? 900 : S.bitenIs < 80 ? 1500 : 2400;   // işletme büyüdükçe toplu sipariş de büyür
      const olur = [...new Set([30, 50, 75, 100, 150, 200, 250].map(a => Math.max(1, Math.round(a / u[2])) * u[2]))].filter(a => a * u[1] <= enCok);   // hep dolu tabla
      o.marka = m.ad; o.ad = u[0]; o.tane = u[1]; o.sigar = u[2]; o.kez = kez; o.adet = sec(kez || arayan ? olur.slice(-3) : olur.slice(0, 3)) || Math.ceil(30 / u[2]) * u[2];
      o.renkli = S.yaz.some(y => !y.kapali && MODELLER[y.m].renkli) && rnd() < .3; if (arayan) o.telefon = true;
    } else {
      // Hep dolu tabla. İşletme büyüdükçe sıradan sipariş de büyür: önce bir, sonra iki üç dört tabla
      const n = S.bitenIs, enG = n < 50 ? 500 : n < 150 ? 800 : 1100, sig = Math.max(1, Math.min(n < 50 ? 2 : 6, Math.floor(enG / (j.sigar * j.tane)))); o.sigar = j.sigar;
      o.adet = j.sigar * (n < 6 || j.sigar < 2 || sig < 2 ? 1 : n < 50 ? (rnd() < .35 ? 2 : 1) : Math.ceil(arasi(.35, 1) * sig));
    }
    const et = etkin(S); if (et && et.fark) o.fark = et.fark;
    // İlk işler hep standart; işletme büyüdükçe ve zor modellerde kaliteli iş artar
    { const z = rnd(), p = S.bitenIs < 10 || o.tur === 'ABS' || o.tur === 'TPU' ? 0 : S.bitenIs < 40 ? .8 : 1, q = o.zor >= 16 ? 2 : 1; o.sinif = z < .1 * q * p ? 2 : z < .32 * q * p ? 1 : 0; }
    o.gram = o.tane * o.adet; o.saat = isSaat(o); o.ucret = bedel(o);
    // Listede beklerken son = müşterinin vazgeçeceği an. Teslim süresi iş başlatılınca işler (basla).
    o.gel = S.t; o.teslim = teslimSuresi(S, o); o.son = S.t + (acele ? arasi(44, 64) : arasi(96, 150)) * zorlukAyar(S).sure;
    return o;
  }
  /* Hikayeden gelen sipariş: kimden, kaç tabla, ücret farkı, listede kaç saat bekler, teslim süresi */
  function ozel(S, kod, a) {
    const o = siparis(S, kod); o.adet = a.adet || o.sigar * (a.tabla || 1); o.kisi = a.kisi; o.fark = a.fark || 0; o.sinif = 0; if (a.hik) o.hik = a.hik; if (a.veresiye) o.veresiye = true; if (a.soz) o.soz = a.soz;
    o.gram = o.tane * o.adet; o.saat = isSaat(o); o.ucret = bedel(o); o.teslim = a.teslim || teslimSuresi(S, o) + 24; o.son = S.t + (a.bekler || 240); return o;
  }
  /* Hikaye ve görev parası: gelir yazılır; ödeme ise verilen kaleme gider. */
  function ode(S, tl, kalem) { S.kasa += tl; if (kalem) isle(S, kalem, -tl); else { isle(S, 'gelir', tl); S.kazanc += tl; } }
  /* Oyun kapalıyken: ekip küçük işlerle makineleri döndürür. Oyun saati ilerlemez, zarar yazmaz. */
  /* Gece nöbeti: gece 12'den sonra oyuncu izin verirse yanındaki kişi sipariş de alır, daha uzun ve daha kazançlı çalışır.
     ÜCRETLİ SÜRÜM NOTU: App Store sürümünde ücretsiz verilmeyecek, ücretli sunulacak (bkz. CLAUDE.md). */
  const KAPALI = { saatTL: 150, enAz: 10 / 60, enCok: 8 }, NOBET = { kat: 1.5, saat: 2 };
  function kapaliKazanc(S, gercekSaat, nobet = false) {
    if (!(gercekSaat >= KAPALI.enAz) || !S.bitenIs) return null; const sinir = kapaliSaat(S) + (nobet ? NOBET.saat : 0), saat = Math.min(sinir, gercekSaat);
    const tl = Math.round(saat * KAPALI.saatTL * (nobet ? NOBET.kat : 1) * S.yaz.reduce((t, y) => t + (y.kapali ? 0 : 1 / MODELLER[y.m].sure), 0) * S.puan / 4 * (1 + .15 * (isci(S) - 1)) / 10) * 10; return tl > 0 ? { tl, saat, gercek: gercekSaat, sinir, nobet, dolu: gercekSaat > sinir } : null;
  }
  /* Telefon siparişi: haftada ortalama 2, düzensiz. Zamanında teslim oranı düştükçe arama seyrekleşir. */
  const teslimOrani = S => S.gecmis.length ? S.gecmis.filter(Boolean).length / S.gecmis.length : 1;
  const aramaKur = S => { S.arama = S.t + 24 * arasi(1.2, 5) * (1 + 2 * (1 - teslimOrani(S))); };
  function arayanSec(S) {
    const a = MARKALAR.filter(m => ((S.marka[m.ad] || 0) + (S.gec[m.ad] || 0)) && !S.sip.some(o => o.marka === m.ad) && !S.yaz.some(y => [y.is, ...y.sira].some(q => q && q.o.marka === m.ad)));
    const ag = m => (S.marka[m.ad] || 0) + .25; let x = rnd() * a.reduce((t, m) => t + ag(m), 0);
    for (const m of a) if ((x -= ag(m)) < 0) return m.ad; return a.length ? a[0].ad : null;
  }
  function cagriAc(S, kabul) { const c = S.cagri; if (!c) return null; S.cagri = null; if (kabul) { c.o.son += S.t - c.t; S.sip.unshift(c.o); } return c.o; }
  // Yazıcının ortalama çektiği güç (kW): kapalı kasa ve sıcak malzeme daha çok yer. OFIS_KWH: ışık, çaycı, bilgisayar (haftalık)
  const guc = (y, o) => (MODELLER[y.m].kasa === 'acik' ? .1 : .14) * (o.tur === 'PLA' || o.tur === 'TPU' ? 1 : 1.6), OFIS_KWH = [20, 32, 70, 105, 140];
  /* Defter: haftalık, aylık ve toplam. gelir/filament/cop/elektrik/kira/bakim kârı belirler; yatirim ve alis sadece kasayı etkiler. */
  const bosDefter = () => ({ gelir: 0, filament: 0, cop: 0, elektrik: 0, kira: 0, maas: 0, bakim: 0, yatirim: 0, alis: 0, kredi: 0, faiz: 0, is: 0, adet: 0, gram: 0, gec: 0, bozulan: 0, copGram: 0, kwh: 0, calis: 0, yer: 0 });
  const isle = (S, k, v) => { for (const d of ['hafta', 'ay', 'top']) S[d][k] += v; };
  const net = d => d.gelir - d.filament - d.cop - d.elektrik - d.kira - (d.maas || 0) - d.bakim - (d.faiz || 0);   // kredinin kendisi gelir gider değildir, yalnız faizi masraftır
  const filBedel = (S, is) => is.o.gram * filFiyat(S, is.fil) / 1000;
  /* Ekip: herkes tek kişiyle başlar. İşe alınan her çalışan sırayla 4 makineye bakar: sorunu düzeltir, boşalana sıradaki siparişi koyar, tablayı çabuk değiştirdiği için iş %20 erken biter. */
  const EKIP = { bedel: 2000, yer: [2, 2, 3, 4, 4], makine: 4, sure: .6, hiz: .2 };
  const isci = S => S.isci;
  /* İşe alınan herkesin bir görevi vardır, oyuncu seçer (S.kisi[i].vazife). Makineye birden çok kişi bakabilir, ötekiler tek kişiliktir. */
  const VAZIFE = {
    makine: { ad: 'Makinelere baksın', hal: 'Makinelere bakıyor', y: 'Duran ve bozulan makineyi düzeltir, bakımını vaktinde yapar. Pahalı iş bozulursa önce sana sorar. 4 makineye iş de koyar, baskı %20 erken biter.' },
    siparis: { ad: 'Siparişleri alsın', hal: 'Siparişleri alıyor', y: 'Marka, zor ve kaliteli işler dâhil hepsini makineye koyar, telefona bakar, pazarlıkla %8 fazla alır.' },
    malzeme: { ad: 'Malzemeye baksın', hal: 'Malzemeye bakıyor', y: 'Filament bitmeden en ucuz sağlamını, %10 pazarlıkla alır. Bakımı aksatmaz, baskı başarısı 3 puan artar.' },
    paket: { ad: 'Paketleme yapsın', hal: 'Paketleme yapıyor', y: 'Biten işi özenle paketler. Zamanında teslimde %10 bahşiş gelir, puanın hızlı artar.' },
  };
  const PAZARLIK = .08, PAKET_PAY = .1, vazife = (S, i) => i < 1 ? null : S.kisi[i]?.vazife || 'makine', gorevli = (S, v) => { for (let i = 1; i < isci(S); i++) if (vazife(S, i) === v) return i; return 0; };
  const makineci = S => { let n = 0; for (let i = 1; i < isci(S); i++) if (vazife(S, i) === 'makine') n++; return n; };
  const bakan = (S, i) => { let n = Math.floor(i / EKIP.makine); if (i >= 0) for (let k = 1; k < isci(S); k++) if (vazife(S, k) === 'makine' && !n--) return k; return 0; };
  // Duran ya da bozulan makineyi düzeltecek çalışan: önce kendi dörtlüsünün bakıcısı, yoksa makineye bakan herhangi biri
  const tamirci = (S, i) => bakan(S, i) || gorevli(S, 'makine');
  /* Bakımı kim yapar: makineye bakan, yoksa malzemeci; işe alınan yoksa ve ipucundan açıldıysa kız/erkek arkadaş (0). Kimse yapmıyorsa -1. */
  const bakimci = (S, yi) => S.yaz[yi].kapali ? -1 : tamirci(S, yi) || gorevli(S, 'malzeme') || (S.otoBakim && !S.izin ? 0 : -1);
  /* En doğru an iki baskının arasıdır: basan makine durmaz, yeni iş yıpranmamış makinede başlar, para da erkenden harcanmaz. */
  function otoBakimYap(S, yi) { const kim = bakimci(S, yi); return kim >= 0 && S.yaz[yi].saat > bakimSaat(S) && S.kasa >= BAKIM + 300 && !bakim(S, yi) ? [{ tip: 'bakim', yi, kim }] : []; }
  /* Bozulan baskıyı baştan basar. Filament yetmiyorsa eldekine geçer, o da yoksa alır. */
  function yenidenBas(S, yi, kim) {
    const is = S.yaz[yi].is, g = is.o.gram; let al = 0;
    if (S.fil[is.fil] < g) { const b = uygunFil(is.o).filter(f => S.fil[f] >= g).sort((a, c) => filFiyat(S, a) - filFiyat(S, c))[0]; if (b) is.fil = b; else { al = Math.ceil((g - S.fil[is.fil]) / 1000); if (S.kasa - filFiyat(S, is.fil) * al < 300 || filamentAl(S, is.fil, al)) { if (S.t - (S.filT ?? -99) <= 30) return null; S.filT = S.t; return { tip: 'filyok', kim, tur: is.o.tur }; } } }
    return tekrar(S, yi) ? null : { tip: 'yenibas', yi, kim, al };
  }
  function vazifeVer(S, i, v) { if (i < 1 || i >= isci(S) || !VAZIFE[v]) return 'Olmaz'; const g = gorevli(S, v); if (v !== 'makine' && g && g !== i) return `Bu işi ${S.calisan[g]} yapıyor`; S.kisi[i].vazife = v; return ''; }
  /* Siparişçi: makine saatine en çok kazandıran işi, en erken bitirecek makineye koyar; süresi dolmak üzere olanı ve aceleyi öne alır.
     Zor işi yavaş, eldeki en kazançlı filamentle basar. Makine başına bir iş bekletir ki sonra gelen iyi işe yer kalsın. */
  function siparisci(S, kim) {
    let eksik = null, en = null; const Y = S.yaz.map((y, yi) => ({ y, yi })).filter(({ y }) => !(y.is && (y.is.bozuk || y.sira.length)));
    for (const o of S.sip) {
      const U = o.id === S.elde ? [] : Y.filter(({ y }) => yapabilir(o, y)); if (!U.length) continue;
      const f = varsayilanFil(S, o); if (S.fil[f] < o.gram) { eksik = eksik || o.tur; continue; }
      for (const h of o.zor >= 16 ? ['yavas', 'normal', 'hizli'] : ['normal', 'hizli']) {
        let e = null; for (const { y, yi } of U) { const c = hesap(S, o, y, h, f), b = c.bekle + c.sure; if (!c.gec && (!e || b < e.b)) e = { b, yi, bos: !y.is, d: c.kar * c.sans / c.sure }; }
        if (!e) continue; const d = e.d * (o.acele ? 1.5 : 1) * (o.hik || o.veresiye || o.kisi ? 3 : 1) * (o.son - S.t < 14 ? 1.3 : 1); if (!en || d > en.d) en = { ...e, d, o, h, f }; break;
      }
    }
    if (en) en.o.fark = (en.o.fark || 0) + PAZARLIK;   // müşteriyle pazarlığını da yapar
    if (en && !basla(S, en.o.id, en.yi, en.h, en.f)) return { tip: 'basladi', yi: en.yi, kim, o: en.o, sirada: !en.bos };
    if (eksik && S.t - (S.filT ?? -99) > 30) { S.filT = S.t; return { tip: 'filyok', kim, tur: eksik }; } return null;
  }
  /* Malzemeci: PLA hep elde bulunur, ötekiler sipariş gelince alınır. Kasayı boşaltmaz. */
  function malzemeci(S, kim) {
    for (const tur of ['PLA', 'PETG', 'ABS', 'TPU']) {
      const L = S.sip.filter(o => o.tur === tur && S.yaz.some(y => yapabilir(o, y))), enCok = L.reduce((t, o) => Math.max(t, o.gram), tur === 'PLA' ? 500 : 0); if (!enCok) continue;
      const T = Object.keys(FILAMENT).filter(f => FILAMENT[f].tur === tur); if (T.some(f => S.fil[f] >= enCok)) continue;
      const u = T.filter(f => !FILAMENT[f].eski && FILAMENT[f].bonus >= 0 && (tur === 'ABS' || tur === 'TPU' || FILAMENT[f].fiyat <= SINIF[0].sinir)), f = (u.length ? u : T).sort((x, y) => filFiyat(S, x) - filFiyat(S, y))[0];
      const kac = Math.max(1, Math.ceil((enCok - S.fil[f]) / 1000)), fiyat = filFiyat(S, f);
      if (S.kasa - fiyat * kac < 300 || (tur !== 'PLA' && L.reduce((t, o) => t + (o.veresiye ? 0 : o.ucret), 0) < fiyat * kac * .5)) continue;
      if (!filamentAl(S, f, kac)) return { tip: 'filaldi', kim, f, kg: kac, tl: Math.round(fiyat * kac) };
    }
    return null;
  }
  function iseAl(S, k) {
    if (isci(S) >= EKIP.yer[S.alan]) return 'Bu alana daha fazla çalışan sığmaz'; if (S.kasa < EKIP.bedel) return 'Kasada yeterli para yok';
    S.kasa -= EKIP.bedel; isle(S, 'maas', EKIP.bedel); S.calisan.push(k.ad); { const { ad, soz, ...kisi } = k; S.kisi.push(kisi); } S.isci++; S.aday = null; return '';
  }
  function isCikar(S, i) { if (i < 1 || i >= isci(S)) return; S.calisan.splice(i, 1); S.kisi.splice(i, 1); S.isci--; }
  /* Süs alma: L alınacakların anahtarları ('duvar5'), kalsin kasada kalması gereken en az para */
  function dekorAl(S, L, tl, kalsin = 0) { if (S.kasa - tl < kalsin) return kalsin ? `Kasanda en az ${kalsin.toLocaleString('tr')} TL kalsın` : 'Kasada yeterli para yok'; if (tl) { S.kasa -= tl; isle(S, 'yatirim', tl); } for (const k of L) S.dekor[k] = 1; return ''; }
  function esyaAl(S, k, tl) { if (S.esya[k]) return 'Bu zaten var'; if (S.kasa < tl) return 'Kasada yeterli para yok'; S.kasa -= tl; isle(S, 'yatirim', tl); S.esya[k] = true; return ''; }
  function donanimAl(S, k) { const d = DONANIM[k]; if (S.donanim[k]) return 'Bu zaten var'; if (S.kasa < d.tl) return 'Kasada yeterli para yok'; S.kasa -= d.tl; isle(S, 'yatirim', d.tl); S.donanim[k] = true; return ''; }
  /* Gece boş kalan her makineye siparişi ekipten biri kendisi koyar (S.geceOto). Gündüz sadece işe alınan, baktığı makineye koyar (S.oto).
     Bekleyen siparişlerden en uygun olanı kendisi başlatır. Hikaye siparişlerini oyuncuya bırakır. */
  function isciBaslat(S, yi) {
    const y = S.yaz[yi]; let en = null, fil = false;
    for (const o of S.sip) if (o.id !== S.elde && !o.hik && !o.veresiye && yapabilir(o, y)) {
      const f = varsayilanFil(S, o); if (S.fil[f] < o.gram) { fil = true; continue; }
      for (const h of o.zor >= 16 ? ['yavas', 'normal', 'hizli'] : ['normal', 'hizli']) { const c = hesap(S, o, y, h, f); if (c.gec) continue; const d = c.kar / c.sure * (o.acele ? 1.5 : 1); if (!en || d > en.d) en = { d, o, h, f }; break; }
    }
    if (en) return basla(S, en.o.id, yi, en.h, en.f) ? null : { tip: 'basladi', yi, kim: bakan(S, yi), o: en.o };
    if (fil && S.t - (S.filT ?? -99) > 30) { S.filT = S.t; return { tip: 'filyok', kim: bakan(S, yi) }; } return null;
  }
  /* 10. günden sonra siparişleri kız/erkek arkadaş alır (S.vekil). Sadece sıradan işler: marka, zor, hikaye ve özel müşteri işleri oyuncuda kalır.
     Hep normal hızda ve standart filamentle basar; kendisi seçen oyuncu daha çok kazanır. Makine başına en çok bir iş bekletir ki oyuncuya yer kalsın. */
  const VEKIL_GUN = 10, VEKIL_SIRA = 1, TARZ = { acele: 'Önce acele', kazanc: 'Önce kazançlı', kisa: 'Önce kısa iş' };
  const siradanIs = o => !o.marka && !o.kisi && !o.hik && !o.veresiye && o.zor < 16;
  /* Kaliteli ve premium işi önce oyuncuya ayırır (iyi filamentle çok daha kazançlı); bir gün bakılmazsa kendisi alır */
  const VEKIL_BEKLE = 24, vekilBekler = (S, o) => o.sinif > 0 && o.gel != null ? Math.max(0, o.gel + VEKIL_BEKLE - S.t) : 0;
  const vekilAlir = (S, o) => siradanIs(o) && !vekilBekler(S, o) && S.yaz.some(y => yapabilir(o, y));
  const standartFil = (S, o) => [ILK_FIL[o.tur], ...uygunFil(o).filter(f => FILAMENT[f].fiyat <= SINIF[0].sinir).sort((a, b) => FILAMENT[a].fiyat - FILAMENT[b].fiyat)].find(f => S.fil[f] >= o.gram);
  /* İzin günü: siparişleri alan kız/erkek arkadaş arada bir gün gelemez, o gün siparişlere oyuncu bakar. İlki her zaman grip.
     ne: "Bugün kız arkadaşın ..." diye biten cümle, soz: ondan gelen mesaj. S.izin: { n, son, gor }, S.izinT: sıradaki izin */
  const IZIN = [{ ne: 'grip oldu', soz: 'Ateşim var, yataktan kalkamıyorum. Defter masada, yarına toparlarım.' }, { ne: 'izinli', soz: 'Uzun zamandır ilk kez dinleneceğim. Aklım sende kalacak ama telefonum kapalı!' }, { ne: 'dişçiye gitti', soz: 'Yirmilik dişim sonunda isyan etti. Dua et, akşama konuşabileyim.' }, { ne: 'kuzeninin düğününde', soz: 'Halay başı beni bekliyor. Dönerken sana bir tabak pasta kaçırırım.' }, { ne: 'ailesinin yanına gitti', soz: 'Annem yaprak sarmış, gitmemek olmaz. Yarın bir tencere ile dönerim.' }, { ne: 'yolda kaldı', soz: 'Otobüs bozuldu, ben de ortada kaldım. Bugünlük sen idare et, olur mu?' }];
  function izinBak(S, dt) {
    if (S.izin) { if (S.t < S.izin.son) return null; S.izin = null; return { tip: 'dondu' }; }
    if (!S.vekil.acik || gorevli(S, 'siparis')) return null; if (S.izinT == null) S.izinT = S.t + 24 * arasi(4, 8);
    if (S.t < S.izinT || !(S.t % 24 >= 9 && (S.t - dt) % 24 < 9)) return null;
    const n = S.izinN == null ? 0 : (S.izinN + 1 + Math.floor(rnd() * (IZIN.length - 1))) % IZIN.length; S.izinN = n; S.izin = { n, son: S.t + 24 }; S.izinT = S.t + 24 * arasi(10, 18); return { tip: 'izin' };
  }
  function vekilIs(S) {
    const V = S.vekil, L = S.sip.filter(o => o.id !== S.elde && vekilAlir(S, o)), kar = o => bedel(o);
    L.sort((a, b) => (V.tarz === 'kazanc' ? kar(b) - kar(a) : V.tarz === 'kisa' ? a.saat - b.saat : !!b.acele - !!a.acele) || a.son - b.son); V.eksik = null;
    for (const o of L) {
      const f = standartFil(S, o); if (!f) { V.eksik = V.eksik || o.tur; continue; }
      let en = null; S.yaz.forEach((y, yi) => {
        if (!yapabilir(o, y) || (y.is && (y.is.bozuk || y.sira.length >= VEKIL_SIRA))) return;
        const c = hesap(S, o, y, 'normal', f), b = c.bekle + c.sure; if (!c.gec && (!en || b < en.b)) en = { b, yi, bos: !y.is };
      });
      if (en && !basla(S, o.id, en.yi, 'normal', f)) { V.say++; return { tip: 'basladi', yi: en.yi, kim: 0, o, vekil: true, sirada: !en.bos }; }
    }
    if (V.eksik && S.t - (S.filT ?? -99) > 30) { S.filT = S.t; return { tip: 'filyok', kim: 0, tur: V.eksik }; } return null;
  }
  /* Ara ödüller: kaçıncı teslimatta ne gelir. esya: süs, giy: yeni kıyafet, ozel: iki kat ödeyen özel müşteri */
  const ODUL = [{ is: 5, esya: 'cikartma' }, { is: 15, giz: 1 }, { is: 30, ozel: [['Belediye Kültür Evi', 'Halk Kütüphanesi', 'Gençlik Merkezi'], 'isimlik'] }, { is: 50, esya: 'kahve' }, { is: 80, giz: 1 }, { is: 120, ozel: [['Oyuncak Müzesi', 'Masal Kahvesi', 'Maket Kulübü'], 'figur'] }, { is: 180, esya: 'kupa' }, { is: 250, ozel: [['Üniversite Atölyesi', 'Meslek Lisesi', 'Robot Takımı'], 'aparat'] }, { is: 330, giz: 1 }];
  function odulVer(S) {
    const n = S.odul, a = ODUL[n]; if (!a || S.bitenIs < a.is) return null; S.odul++; S.odulBekle = { n };
    if (a.esya) { if (S.esya[a.esya]) S.odulBekle.para = true; S.esya[a.esya] = true; }
    if (a.ozel) { const o = ozel(S, a.ozel[1], { kisi: sec(a.ozel[0]), fark: 1, soz: 'Bu iş bizim için önemli. Ücretin iki katını ödüyoruz.' }); S.sip.push(o); S.odulBekle.tl = o.ucret; S.odulBekle.kisi = o.kisi; }
    return { tip: 'odul', n };
  }
  /* Yanındaki kişi (ilk sıradaki) ilk ay para istemez, işe alınanlar baştan alır */
  const UCRETSIZ = 28, maasi = S => zorlukAyar(S).maas, maasToplam = S => maasi(S) * (isci(S) - (gun(S) <= UCRETSIZ ? 1 : 0));
  /* i numaralı makineden baskıyı alan kişi. Maaş gün gün birikir, hafta sonunda ödenir. */
  function hangiIsci(S, i) { const n = isci(S), of = S.alan < 2 ? 1 : S.alan, o = S.alan < 2 ? 0 : Math.min(of - 1, i >> 2), w = []; for (let k = 0; k < n; k++) if (k % of === o) w.push(k); return w.length ? w[i % w.length] : o % n; }
  /* Girişimci kredisi: basamak basamak büyür. Taksit hafta sonunda, maaş ve elektrikten sonra kesilir.
     borc: ana = kalan anapara, ceza = birikmiş gecikme parası, kacan = üst üste ödenmeyen taksit */
  const KREDI = { basamak: [{ tl: 10000, hafta: 8 }, { tl: 20000, hafta: 10 }, { tl: 40000, hafta: 10 }], oran: .1, gun: 8, is: 10, ceza: .1, puan: .15, kacan: 3 };
  const krediAcik = S => gun(S) >= KREDI.gun && S.bitenIs >= KREDI.is, krediSira = S => Math.min(S.kredi.biten, KREDI.basamak.length - 1);
  const krediTeklif = S => { const n = krediSira(S), b = KREDI.basamak[n]; return { n, ...b, taksit: Math.round(b.tl * (1 + KREDI.oran) / b.hafta), toplam: Math.round(b.tl * (1 + KREDI.oran)) }; };
  /* Şu anki borcun dökümü. ilk: ilk taksit haftası, alındıktan en az 3 gün sonraki hafta sonu */
  function krediBorc(S) {
    const b = S.kredi.borc; if (!b) return null; const pay = b.tl / b.hafta, ana = Math.min(b.ana, pay), hs = Math.ceil(Math.max(S.t + .01, b.ilk) / 168) * 168;
    return { taksit: Math.round(ana * KREDI.oran + ana) + b.ceza, kalanTaksit: Math.ceil(b.ana / pay - 1e-6), kapat: Math.round(b.ana) + b.ceza, faiz: Math.round(b.ana * KREDI.oran), toplam: Math.round(b.ana * (1 + KREDI.oran)) + b.ceza, kacan: b.kacan, ceza: b.ceza, vade: hs, ana, tl: b.tl };
  }
  function krediAl(S) {
    if (S.kredi.borc) return 'Önce eski borcunu bitir'; if (!krediAcik(S)) return 'Banka seni henüz tanımıyor'; const t = krediTeklif(S);
    S.kredi.borc = { tl: t.tl, hafta: t.hafta, ana: t.tl, ceza: 0, kacan: 0, haciz: false, ilk: S.t + 72 }; S.kasa += t.tl; isle(S, 'kredi', t.tl); return '';
  }
  const krediBitti = S => { const b = S.kredi.borc; S.kredi.borc = null; if (!b.haciz) S.kredi.biten++; };
  function krediKapat(S) {   // erken kapatınca kalan faiz ödenmez
    const k = krediBorc(S); if (!k) return 'Borcun yok'; if (S.kasa < k.kapat) return 'Kasada yeterli para yok';
    S.kasa -= k.kapat; isle(S, 'faiz', k.ceza); isle(S, 'kredi', -(k.kapat - k.ceza)); krediBitti(S); return '';
  }
  /* Bankanın alacağı makine: önce boş olan, sonra en ucuzu. Son makineye dokunulmaz, üstündeki işler listeye döner. */
  function haciz(S) {
    const b = S.kredi.borc; if (S.yaz.length < 2) return null;
    const i = S.yaz.map((y, i) => i).sort((p, q) => !!S.yaz[p].is - !!S.yaz[q].is || satisFiyati(S.yaz[p]) - satisFiyati(S.yaz[q]))[0], y = S.yaz[i], deger = satisFiyati(y);
    while (y.sira.length) siradanCikar(S, i, 0); if (y.is && !y.is.o.urun) { const o = y.is.o; o.son = S.t + 48; o.ucret = bedel(o); S.sip.unshift(o); }
    S.yaz.splice(i, 1); isle(S, 'yatirim', -deger); const cz = Math.min(b.ceza, deger); b.ceza -= cz; isle(S, 'faiz', cz); const ana = Math.min(b.ana, deger - cz); b.ana -= ana; isle(S, 'kredi', -ana); S.kasa += deger - cz - ana;
    b.haciz = true; b.kacan = 0; if (b.ana < 1) krediBitti(S); return { m: y.m, deger, artan: Math.round(deger - cz - ana) };
  }
  function krediHafta(S) {
    const k = krediBorc(S), b = S.kredi.borc; if (!k || S.t < b.ilk) return null;
    if (S.kasa >= k.taksit) {
      S.kasa -= k.taksit; isle(S, 'faiz', k.taksit - k.ana); isle(S, 'kredi', -k.ana); b.ana -= k.ana; b.ceza = 0; b.kacan = 0; if (b.ana < 1) { krediBitti(S); return { tip: 'bitti', tl: k.taksit }; } return { tip: 'odendi', tl: k.taksit, kalan: k.kalanTaksit - 1 };
    }
    const cz = Math.round((k.taksit - k.ceza) * KREDI.ceza / 10) * 10; b.ceza += cz; b.kacan++; S.puan = Math.max(1, S.puan - KREDI.puan);
    if (b.kacan >= KREDI.kacan) { const h = haciz(S); if (h) return { tip: 'haciz', ...h }; }
    return { tip: 'kacti', tl: k.taksit, ceza: cz, kacan: b.kacan };
  }
  function haftaKapat(S) {
    const maas = Math.max(0, Math.min(Math.round(S.maas), Math.round(S.kasa - BORC + 1000))); S.maas = 0; S.kasa -= maas; isle(S, 'maas', maas);   // kira gibi, borç -3.000 TL'yi geçmez
    const kwh = S.hafta.kwh + OFIS_KWH[S.alan], tl = Math.round(kwh * KWH); isle(S, 'kwh', OFIS_KWH[S.alan]); isle(S, 'elektrik', tl); S.kasa -= tl; const kredi = krediHafta(S);
    const no = Math.round((gun(S) - 1) / 7), aySonu = no % 4 === 0;
    S.rapor = { no, ay: aySonu ? no / 4 : 0, hafta: S.hafta, aylik: aySonu ? S.ay : null, onceki: S.oncekiNet, kredi, kasa: Math.round(S.kasa), puan: S.puan };
    S.oncekiNet = net(S.hafta); S.hafta = bosDefter(); if (aySonu) S.ay = bosDefter(); return S.rapor;
  }
  const yazici = m => ({ m, saat: 0, sira: [], is: null });

  const ILK_YAZICI = MODELLER.findIndex(m => m.ad === 'A1 Combo');
  function yeni(zorluk = 'orta') {
    const S = { v: 1, zorluk, t: 9, kasa: ZORLUK[zorluk].kasa, puan: 3, alan: 0, a1: true, yaz: [yazici(ILK_YAZICI)], sip: [], fil: { esun: 1000 }, sonFil: {},
      marka: {}, gec: {}, gecmis: [], arama: 0, cagri: null, hafta: bosDefter(), ay: bosDefter(), top: bosDefter(), oncekiNet: null, rapor: null, no: 1, bitenIs: 0, bozulan: 0, kazanc: 0, sorunSay: 0, sorunT: -99, bozT: -99, isci: 1, calisan: ['Elif'], kisi: [{ rol: 'Kız arkadaşın', kadin: true, sac: '#3B2A22' }], aday: null, ben: null, sureV: 2, geceOto: true, geceIs: [0, 0], vekil: yeniVekil(), duvar: 0, desen: 0, zemin: 0, doseme: 0, pencere: 1, perde: 0, koltuk: 0, kmodel: 0, masa: 0, susu: 0, isik: 0, hali: 0, halir: 0, kapi: 0, esya: {}, donanim: {}, buyGor: [], magaza: 0, maas: 0, ipucu: 0, hiz: 1, zaman: 0 };
    S.sip.push(siparis(S, 'anahtarlik'), siparis(S, 'cakmak'), siparis(S, 'katlac'));
    return tamamla(S);
  }
  /* Eski kayıtlarda olmayan alanları ekler. */
  /* var: teklif geldi mi, acik: şu an alıyor mu, say: kaç iş koydu, eksik: hangi filament yetmedi */
  function yeniVekil() { return { var: false, acik: false, tarz: 'acele', say: 0, bos: 0, eksik: null }; }
  function tamamla(S) { S.fil = S.fil || {}; for (const f in FILAMENT) S.fil[f] = S.fil[f] || 0; S.sonFil = S.sonFil || {};
    if (!S.top) { S.hafta = bosDefter(); S.ay = bosDefter(); S.top = bosDefter(); S.oncekiNet = null; S.rapor = null; S.cagri = null; S.sip = S.sip.filter(o => o.tane); }
    if (!S.isci) { S.isci = S.zorluk === 'kolay' || S.alan >= 2 ? 2 : 1; S.calisan = S.calisan.slice(0, S.isci); S.kisi = [{ rol: 'Stajyer', kadin: false, sac: '#16243A' }, { rol: 'Stajyer', kadin: true, sac: '#5B3A22' }].slice(0, S.isci); S.aday = null; }   // eski kayıttaki stajyerler kalır
    for (const a of ['duvar', 'desen', 'zemin', 'doseme', 'perde', 'koltuk', 'kmodel', 'masa', 'susu', 'isik', 'halir', 'kapi']) S[a] = S[a] || 0; if (S.pencere == null) S.pencere = 1; if (!S.dekor) { S.dekor = {}; for (const a of ['duvar', 'desen', 'zemin', 'doseme', 'pencere', 'perde', 'koltuk', 'kmodel', 'masa', 'susu', 'isik', 'hali', 'halir', 'kapi']) if (S[a]) S.dekor[a + S[a]] = 1; }   // eski kayıtta kullandığı süsler onundur
    S.esya = S.esya || {};
    if (S.hali == null) { S.hali = S.esya.hali ? 1 : 0; if (S.odul > 0) S.esya.cikartma = true; } delete S.esya.hali;   // halı eskiden hediyeydi, artık baştan seçiliyor
    S.donanim = S.donanim || {}; S.buyGor = S.buyGor || [];   // buyGor: Atölyem sayfasında daha önce görülmüş yenilikler
    S.faruk = S.faruk || { tanis: 0, dost: 0, toh: Math.floor(Math.random() * 1e6), yaz: {}, fil: {}, alinan: {}, laf: 0, gor: -1 };   // yan komşu: tanışıldı mı, fırsatlar, gor: yüzüne en son hangi hafta bakıldı
    S.kredi = S.kredi || { biten: 0, borc: null }; for (const d of [S.hafta, S.ay, S.top]) { d.kredi = d.kredi || 0; d.faiz = d.faiz || 0; }
    if (S.geceOto == null) S.geceOto = true; S.geceIs = S.geceIs || [0, 0]; S.vekil = S.vekil || yeniVekil();
    if (S.sureV !== 2) {   // eski kayıttaki işlerin süresi yeni hesaba geçer, teslim zamanı da kaymaz
      S.sureV = 2; const yeni = o => { const e = o.saat || 1; o.saat = isSaat(o); return o.saat / e; };
      for (const o of [...S.sip, ...(S.cagri ? [S.cagri.o] : [])]) { yeni(o); o.teslim = Math.max(o.teslim || 0, teslimSuresi(S, o)); }
      for (const y of S.yaz) { let b = S.t; for (const q of [y.is, ...y.sira]) if (q) { const k = yeni(q.o); q.sure *= k; if (q === y.is) q.kalan *= k; b += q === y.is ? q.kalan : q.sure; q.o.son = Math.max(q.o.son || 0, b + 10); } }
    }
    if (S.oto == null) S.oto = true; if (S.odul == null) { S.odul = 0; while (ODUL[S.odul] && S.bitenIs >= ODUL[S.odul].is) { const a = ODUL[S.odul++]; if (a.esya) S.esya[a.esya] = true; } }
    if (!S.giz) { S.giz = []; S.gizBorc = ODUL.slice(0, S.odul).filter(a => a.giz).length; }   // sürpriz gelmeden önceki kayıt: hak edilenler sırayla verilir. Eski kayıtta geçilmiş ödüller sessizce verilir
    S.maas = S.maas || 0; for (const d of [S.hafta, S.ay, S.top]) d.maas = d.maas || 0;
    if (!ZORLUK[S.zorluk]) S.zorluk = 'orta';
    if (S.sorunT == null) S.sorunT = S.bozT = -99;
    if (!S.a1) { S.a1 = true; for (const y of S.yaz) if (MODELLER[y.m].gizli) y.m = ILK_YAZICI; }   // eski kayıttaki Ender'ler A1 Combo olur
    for (const o of [...S.sip, ...(S.cagri ? [S.cagri.o] : [])]) if (!o.teslim) { o.teslim = teslimSuresi(S, o); o.son = Math.max(o.son, S.t + 30); }
    for (const y of S.yaz) { let b = S.t + (y.is ? y.is.kalan : 0); for (const q of [y.is, ...y.sira]) if (q && !q.o.teslim) { if (q !== y.is) b += q.sure; q.o.teslim = teslimSuresi(S, q.o); q.o.son = Math.max(q.o.son, b + 10); } }
    if (!S.kat3) { S.kat3 = true; for (const o of [...S.sip, ...(S.cagri ? [S.cagri.o] : [])]) o.ucret = bedel(o); for (const y of S.yaz) for (const q of [y.is, ...y.sira]) if (q) q.o.ucret = bedel(q.o, q.fil); }   // filamentin gramı x 3'ten yeniden hesapla
    return S; }
  /* Hızın bedeli: özenli iş (kaliteli, premium, marka, zor) yavaş basılınca fazla, hızlı basılınca az öder. Acele iş hızlı basılınca erken teslim primi gelir. */
  const ozenli = o => !!o.sinif || !!o.marka || o.zor >= 16;
  const bahsisPay = (o, hiz) => o.urun || hiz === 'normal' ? 0 : hiz === 'yavas' ? (ozenli(o) ? .12 : 0) : ozenli(o) ? -.25 : o.acele ? .1 : -.08;

  /* Bir işin seçilen yazıcı, hız ve filamentle hesabı. */
  function hesap(S, o, y, hiz, fil) {
    const j = o, m = MODELLER[y.m], h = HIZLAR[hiz], f = FILAMENT[fil];
    const asinma = Math.max(0, Math.floor((y.saat - bakimSaat(S)) / 50));
    const sans = Math.max(40, Math.min(98, 100 - m.hata - h.risk - j.zor - asinma + f.bonus + zorlukAyar(S).bonus + (S.serkan ? 2 : 0) + (S.donanim?.kurutucu ? 3 : 0) + (gorevli(S, 'malzeme') ? 3 : 0)));
    const sure = j.saat * m.sure * h.c * f.hiz * (bakan(S, S.yaz.indexOf(y)) ? 1 - EKIP.hiz : 1) * (S.donanim?.tabla ? .92 : 1) * Math.pow(.95, S.raf?.ar.sanayi || 0), filTL = Math.round(j.gram * filFiyat(S, fil) / 1000), elek = Math.max(1, Math.round(sure * guc(y, o) * KWH));
    let bekle = y.is ? y.is.kalan : 0;
    for (const q of y.sira) bekle += q.sure;
    const ucret = bedel(o, fil), bahsis = Math.round(ucret * bahsisPay(o, hiz)), gec = S.t + bekle + sure > S.t + o.teslim;
    const gelir = gec ? Math.round(ucret * .5) : ucret + bahsis;
    return { ucret, sans, sure, filTL, elek, bahsis, gec, bekle, gelir, kar: gelir - filTL - elek, asinma, riskler: { zor: j.zor, yazici: m.hata, hiz: h.risk, asinma, bonus: f.bonus, zorluk: zorlukAyar(S).bonus, serkan: S.serkan ? 2 : 0, kurutucu: S.donanim?.kurutucu ? 3 : 0, malzeme: gorevli(S, 'malzeme') ? 3 : 0 } };
  }
  const uygunFil = o => Object.keys(FILAMENT).filter(f => FILAMENT[f].tur === o.tur);
  // Elde yetecek kadar olanlardan en çok kazandıran; hiçbiri yetmiyorsa son kullanılan
  const varsayilanFil = (S, o) => { const g = o.gram, kar = f => bedel(o, f) - g * FILAMENT[f].fiyat / 1000, v = uygunFil(o).filter(f => S.fil[f] >= g).sort((a, b) => kar(b) - kar(a)); return v[0] || (FILAMENT[S.sonFil[o.tur]]?.eski ? null : S.sonFil[o.tur]) || ILK_FIL[o.tur]; };
  // Kask küçük tablaya sığmaz, büyük yazıcı ister
  const buyukIs = o => o.kod === 'kask', yapabilir = (o, y) => !y.kapali && (!o.renkli || MODELLER[y.m].renkli) && (!buyukIs(o) || MODELLER[y.m].buyuk);

  /* Elmasla alınan kalıcı güçlendirmeler (S.guc) */
  const siraYer = S => SIRA + (S.guc?.sira ? 1 : 0), firsat = (S, a, k) => { const v = S.faruk?.[a]?.[k]; return v && S.t < v.son ? v : null; }, indirim = (S, a, k) => { const v = firsat(S, a, k); return v ? 1 - v.y / 100 : 1; },   // Faruk'un söylediği haftalık fırsat
    filFiyat = (S, f) => FILAMENT[f].fiyat * (S.guc?.fil ? .95 : 1) * (S.kisi && gorevli(S, 'malzeme') ? .9 : 1) * indirim(S, 'fil', f), yaziciFiyat = (S, m) => { const i = indirim(S, 'yaz', m); return i < 1 ? Math.round(MODELLER[m].fiyat * i / 10) * 10 : MODELLER[m].fiyat; }, kapaliSaat = S => S.guc?.kapali ? 12 : KAPALI.enCok;
  function kur(S, y, q) {   // yazıcıda işi başlat
    const is = { o: q.o, hiz: q.hiz, fil: q.fil, sure: q.sure, kalan: q.sure, sorun: null, sorunda: null, bozda: null, bozuk: false };
    const deneyim = S.bitenIs + S.yaz.filter(z => z.is).length;
    const sans = hesap(S, q.o, { m: y.m, saat: y.saat, sira: [], is: null }, q.hiz, q.fil).sans;
    if (deneyim >= 1 && S.t - S.sorunT >= SORUN_ARA && rnd() < sorunOrani(S) * (S.donanim?.ups ? .8 : 1)) {
      const tip = sec(Object.keys(SORUNLAR).filter(t => t !== 'elektrik' || !S.donanim?.ups));
      is.sorunda = { tip, p: tip === 'katman' ? arasi(.06, .14) : tip === 'dosya' ? arasi(.02, .08) : arasi(.25, .8) };
      S.sorunT = S.t;
    }
    if (deneyim >= 3 && gun(S) > 1 && !(ilkAy(S) && (is.sorunda || S.t - S.bozT < BOZ_ARA)) && rnd() * 100 >= sans) { is.bozda = arasi(.4, .9); S.bozT = S.t; }
    y.is = is;
  }
  function basla(S, oid, yi, hiz, fil) {
    const i = S.sip.findIndex(o => o.id === oid), y = S.yaz[yi];
    if (i < 0 || !y) return 'Bu sipariş artık yok';
    const o = S.sip[i], g = o.gram;
    if (y.kapali) return 'Bu makine devre dışı'; if (!yapabilir(o, y)) return buyukIs(o) ? 'Bu iş büyük yazıcı ister' : 'Bu iş çok renkli yazıcı ister';
    if (y.is && y.sira.length >= siraYer(S)) return 'Bu yazıcının sırası dolu';
    if (S.fil[fil] < g) return 'Filament yetmiyor';
    const h = hesap(S, o, y, hiz, fil);
    o.ucret = h.ucret; S.sonFil[o.tur] = fil; S.fil[fil] -= g; S.sip.splice(i, 1); o.son = S.t + o.teslim;
    const q = { o, hiz, fil, sure: h.sure };
    if (y.is) y.sira.push(q); else kur(S, y, q);
    return '';
  }
  function siradanCikar(S, yi, n) {
    const q = S.yaz[yi].sira.splice(n, 1)[0]; if (!q) return;
    S.fil[q.fil] += q.o.gram; if (q.o.urun) return; q.o.son = S.t + 24; S.sip.unshift(q.o);
  }
  function siradaki(S, y) { y.is = null; const q = y.sira.shift(); if (q) kur(S, y, q); }
  function duzelt(S, yi) {
    const is = S.yaz[yi].is; if (!is || !is.sorun) return false;
    const s = SORUNLAR[is.sorun]; S.kasa -= s.tl; isle(S, 'bakim', s.tl); S.sorunSay++;
    is.kalan = (s.bas ? is.sure : is.kalan) + 1; is.sorun = null; is.sorunda = null; is.sure = Math.max(is.sure, is.kalan); return true;
  }
  function tekrar(S, yi) {
    const y = S.yaz[yi], is = y.is; if (!is || !is.bozuk) return 'Yok'; is.o.bozuldu = true;
    const g = is.o.gram; if (S.fil[is.fil] < g) return 'Filament yetmiyor';
    S.fil[is.fil] -= g; const h = hesap(S, is.o, { m: y.m, saat: y.saat, sira: [], is: null }, is.hiz, is.fil);
    kur(S, y, { o: is.o, hiz: is.hiz, fil: is.fil, sure: h.sure });
    if (y.is.bozda && rnd() < .5) y.is.bozda = null;   // aynı iş üst üste zor bozulur
    return '';
  }
  function iptal(S, yi) { const y = S.yaz[yi]; if (!y.is) return; if (!y.is.o.urun) S.puan = Math.max(1, S.puan - .15); siradaki(S, y); }

  /* Her makinenin masada kendi yeri var (y.no). Satılan makinenin yeri boş kalır, ötekiler kaymaz. Yersiz makine ilk boş yere konur. */
  function yerlestir(S) {
    const dolu = new Set(), yok = [], enCok = ALAN[S.alan].yer; for (const y of S.yaz) if (Number.isInteger(y.no) && y.no >= 0 && y.no < enCok && !dolu.has(y.no)) dolu.add(y.no); else yok.push(y);
    let n = 0; for (const y of yok) { while (dolu.has(n)) n++; y.no = n; dolu.add(n); } return S.yaz;
  }
  const yerNo = (S, yi) => yerlestir(S)[yi]?.no ?? yi, yerdeki = (S, no) => yerlestir(S).find(y => y.no === no) || null;
  function satinAl(S, m, no) {
    const tl = yaziciFiyat(S, m);
    if (S.yaz.length >= ALAN[S.alan].yer) return 'Yer kalmadı, önce alanını büyüt';
    if (S.kasa < tl) return 'Kasada yeterli para yok';
    S.kasa -= tl; isle(S, 'yatirim', tl); yerlestir(S); S.yaz.push({ ...yazici(m), no }); yerlestir(S); if (S.faruk?.yaz[m]) { delete S.faruk.yaz[m]; S.faruk.alinan[m] = Math.floor((gun(S) - 1) / 7); } return '';   // indirimli makine tek
  }
  const satisFiyati = y => Math.round(MODELLER[y.m].fiyat * Math.max(.3, .6 - y.saat / 8000) / 10) * 10;
  /* Devre dışı makine yeni iş almaz: sıradaki işler listeye döner, basılan iş biter. kapali: 1 baskısı sürüyor, 2 boşaldı */
  function devre(S, yi) {
    const y = S.yaz[yi]; if (!y) return 'Yok'; if (y.kapali) { delete y.kapali; return ''; }
    if (S.yaz.filter(z => !z.kapali).length < 2) return 'En az bir makinen açık kalsın';
    while (y.sira.length) siradanCikar(S, yi, y.sira.length - 1); y.kapali = y.is ? 1 : 2; return '';
  }
  function sat(S, yi) {
    const y = S.yaz[yi];
    if (S.yaz.length < 2) return 'Son yazıcını satamazsın';
    while (y.sira.length) siradanCikar(S, yi, y.sira.length - 1);
    if (y.is) {   // yarım kalan baskı: sipariş listeye döner, harcanan filament çöpe gider, kalanı rafa
      const is = y.is, g = is.o.gram, kalan = is.bozuk ? 0 : Math.round(g * Math.min(1, is.kalan / is.sure));
      if (!is.bozuk) { S.fil[is.fil] += kalan; isle(S, 'cop', filBedel(S, is) * (g - kalan) / g); isle(S, 'copGram', g - kalan); }
      if (!is.o.urun) { is.o.son = S.t + 24; S.sip.unshift(is.o); } y.is = null;
    }
    S.kasa += satisFiyati(y); isle(S, 'yatirim', -satisFiyati(y)); S.yaz.splice(yi, 1); return '';
  }
  function bakim(S, yi) { const y = S.yaz[yi]; if (S.kasa < BAKIM) return 'Kasada yeterli para yok'; S.kasa -= BAKIM; isle(S, 'bakim', BAKIM); y.saat = 0; return ''; }
  function filamentAl(S, f, kg) {
    const tl = Math.round(filFiyat(S, f) * kg);
    if (S.kasa - tl < BORC) return 'Kasada yeterli para yok';
    S.kasa -= tl; isle(S, 'alis', tl); S.fil[f] += kg * 1000; return '';
  }
  function buyut(S) {
    const a = ALAN[S.alan + 1]; if (!a) return 'Daha büyük alan yok';
    if (S.kasa < a.bedel) return 'Kasada yeterli para yok';
    S.kasa -= a.bedel; isle(S, 'yatirim', a.bedel); S.alan++; return '';
  }
  function magazaAc(S) {
    if (S.yaz.length < MAGAZA.makine) return `En az ${MAGAZA.makine} makine gerekir`;
    if (S.raf && S.raf.sira > 1) return 'Önce semtin birincisi ol'; const b = magazaBedel(S); if (S.kasa < b) return 'Kasada yeterli para yok';
    S.kasa -= b; isle(S, 'yatirim', b); S.magaza++; return '';
  }

  function yeniSiparis(S) {
    const renk = () => S.yaz.some(y => !y.kapali && MODELLER[y.m].renkli), buyuk = () => S.yaz.some(y => !y.kapali && MODELLER[y.m].buyuk);
    const u = ISLER.filter(j => j.puan <= S.puan && (j.grup !== 1 || S.bitenIs >= PROMO) && (j.grup !== 2 || S.bitenIs >= 5) && (renk() || !j.renkli || (rnd() < .3 && !S.sip.some(o => o.renkli))) && (buyuk() || !buyukIs(j) || (rnd() < .3 && !S.sip.some(buyukIs))));
    return siparis(S, agirlikli(u).kod, S.bitenIs > 4 && rnd() < .28);
  }
  /* ---- Elmasla yapılan anlık yardımlar. Bedelini Elmas.ANLIK tutar, burası sadece işi yapar. ---- */
  const bitirBedel = is => Math.max(1, Math.min(8, Math.ceil(is.kalan / 2)));
  function bitir(S, yi) { const is = S.yaz[yi].is; if (!is || is.sorun || is.bozuk) return false; is.kalan = .001; is.bozda = is.sorunda = null; is.o.elmasla = true; return true; }
  // Bozulan baskı kaldığı yerden sürer; çöpe yazılan filament geri silinir
  function kurtar(S, yi) {
    const is = S.yaz[yi].is; if (!is || !is.bozuk) return false; is.bozuk = false; is.bozda = null; is.sorSn = 0; is.o.bozuldu = true; S.bozulan = Math.max(0, S.bozulan - 1);
    for (const [k, v] of [['bozulan', 1], ['cop', filBedel(S, is)], ['copGram', is.o.gram]]) for (const d of [S.hafta, S.ay, S.top]) d[k] = Math.max(0, d[k] - v); return true;
  }
  // Makinedeki ve sıradaki işlerden süresine yetişmeyecek ilk iş
  function gecikecek(S, yi) { const y = S.yaz[yi]; if (!y.is || y.is.bozuk) return null; let b = S.t + y.is.kalan; if (b > y.is.o.son) return { q: y.is, bitis: b }; for (const q of y.sira) { b += q.sure; if (b > q.o.son) return { q, bitis: b }; } return null; }
  function ekSure(S, yi) { const g = gecikecek(S, yi); if (!g) return false; g.q.o.son = g.bitis + 24; return true; }
  // Listedeki sıradan siparişler yenileriyle değişir; hikaye, marka ve özel müşteri kalır
  function yenile(S) { const kal = S.sip.filter(o => o.hik || o.veresiye || o.marka || o.kisi), n = Math.max(4, S.sip.length - kal.length); S.sip = kal; for (let i = 0; i < n; i++) S.sip.push(yeniSiparis(S)); }
  function tanit(S) { if (etkin(S)) return false; S.etki = { lam: 2.2, son: S.t + 48 }; return true; }
  /* Zamanı dt saat ilerletir, olanları liste olarak döndürür. */
  function adim(S, dt) {
    const ol = [], g0 = gun(S); S.t += dt;
    if (gun(S) !== g0) { const k = kira(S); if (S.kasa > BORC - 1000) { S.kasa -= k; isle(S, 'kira', k); ol.push({ tip: 'kira', tl: k }); } S.maas += maasToplam(S) / 7; if ((gun(S) - 1) % 7 === 0) ol.push({ tip: 'rapor', rapor: haftaKapat(S) }); }
    isle(S, 'yer', dt * S.yaz.length);
    S.yaz.forEach((y, yi) => {
      const is = y.is; if (!is) { if (!S.vekil.acik && !gorevli(S, 'siparis') && (bakan(S, yi) ? S.oto : S.geceOto && gece(S) && !S.izin) && (y.bos = (y.bos || 0) + dt) >= .4) { y.bos = 0; const e = isciBaslat(S, yi); if (e) { ol.push(e); if (e.tip === 'basladi' && gece(S)) S.geceIs[1]++; } } return; }
      if (is.bozuk && is.sorSn > 0) { is.o.son += dt; for (const q of y.sira) q.o.son += dt; return; }   // çalışan oyuncuya sordu, cevap bekliyor: müşterinin süresi durur
      const usta = (is.sorun || is.bozuk) && tamirci(S, yi); if (usta && (is.bak = (is.bak || 0) + dt) >= EKIP.sure * (is.bozuk ? 1.5 : 1) * (bakan(S, yi) ? 1 : 2)) { is.bak = 0; if (is.bozuk) { ol.push(...otoBakimYap(S, yi)); const e = yenidenBas(S, yi, usta); if (e) ol.push(e); } else { duzelt(S, yi); ol.push({ tip: 'hallet', yi, kim: usta }); } return; }
      if (is.sorun || (is.bozuk && ilkAy(S))) { is.o.son += dt; for (const q of y.sira) q.o.son += dt; return; }
      if (is.bozuk) return;
      is.kalan -= dt; y.saat += dt; isle(S, 'calis', dt); isle(S, 'kwh', dt * guc(y, is.o)); const p = 1 - is.kalan / is.sure;
      if (is.sorunda && p >= is.sorunda.p) { is.sorun = is.sorunda.tip; ol.push({ tip: 'sorun', yi, sorun: is.sorun }); return; }
      if (is.bozda && p >= is.bozda) {
        is.bozuk = true; S.bozulan++; isle(S, 'bozulan', 1); isle(S, 'cop', filBedel(S, is)); isle(S, 'copGram', is.o.gram); const noz = !ilkAy(S) && rnd() < .15; if (noz) { S.kasa -= NOZUL; isle(S, 'bakim', NOZUL); }
        ol.push({ tip: 'bozuldu', yi, nozul: noz }); return;
      }
      if (is.kalan <= 0 && is.o.urun) {   // kendi ürünü: para değil, rafa mal gelir
        isle(S, 'filament', filBedel(S, is)); isle(S, 'adet', is.o.adet); isle(S, 'gram', is.o.gram); ol.push({ tip: 'uretildi', yi, o: is.o }); ol.push(...otoBakimYap(S, yi)); siradaki(S, y);
      } else if (is.kalan <= 0) {
        const o = is.o, gec = S.t > o.son + .01, ek = bahsisPay(o, is.hiz);
        const pk = !gec && !o.veresiye && gorevli(S, 'paket') ? PAKET_PAY : 0, tl = gec ? Math.round(o.ucret * .5) : Math.round(o.ucret * (1 + ek + pk));
        S.kasa += tl; isle(S, 'gelir', tl); isle(S, 'filament', filBedel(S, is)); isle(S, 'is', 1); isle(S, 'adet', o.adet || 1); isle(S, 'gram', o.gram); if (gec) isle(S, 'gec', 1); S.kazanc += tl; S.bitenIs++; S.gecmis.push(!gec); if (S.gecmis.length > 12) S.gecmis.shift();
        if (o.marka) { const d = gec ? S.gec : S.marka; d[o.marka] = (d[o.marka] || 0) + 1; if (!S.arama) aramaKur(S); } if (S.bitenIs === PROMO) ol.push({ tip: 'promo' });
        S.puan = Math.max(1, Math.min(5, S.puan + (gec ? -.2 : is.hiz === 'hizli' && ozenli(o) ? -.08 : HIZLAR[is.hiz].puan * (5.2 - S.puan) / 2 * ((etkin(S) || {}).puan || 1) * (S.donanim?.paket ? 1.3 : 1) * (gorevli(S, 'paket') ? 1.4 : 1))));
        ol.push({ tip: 'bitti', yi, tl, gec, o, bahsis: ek > 0 && !gec, kaba: ek < 0 && !gec }); ol.push(...otoBakimYap(S, yi)); siradaki(S, y); { const e = odulVer(S); if (e) ol.push(e); }
      }
    });
    { const e = izinBak(S, dt); if (e) ol.push(e); }
    if (S.vekil.acik && !S.izin && (S.geceOto || !gece(S)) && (S.vekil.bos += dt) >= .5) { S.vekil.bos = 0; const e = vekilIs(S); if (e) { ol.push(e); if (e.tip === 'basladi' && gece(S)) S.geceIs[1]++; } }
    if (S.yaz.every(y => y.kapali)) delete S.yaz[0].kapali;   // açık olan satıldıysa kalan kendiliğinden açılır
    S.yaz.forEach((y, yi) => { if (y.kapali === 1 && !y.is) { y.kapali = 2; ol.push({ tip: 'bosaldi', yi }); } });
    { const b = S.yaz.findIndex((y, i) => !y.is && y.saat > bakimSaat(S) && bakimci(S, i) >= 0); if (b >= 0) ol.push(...otoBakimYap(S, b)); }   // boş duran makine
    { const s = gorevli(S, 'siparis'), m = gorevli(S, 'malzeme'); S.isT = (S.isT || 0) + dt;
      if (s && S.cagri && S.t > S.cagri.t + .7) { const o = cagriAc(S, true); ol.push({ tip: 'acti', kim: s, marka: o.marka }); }
      if ((s || m) && S.isT >= .4) { S.isT = 0; for (const e of [m && malzemeci(S, m), s && (S.geceOto || !gece(S)) && siparisci(S, s)]) if (e) { ol.push(e); if (e.tip === 'basladi' && gece(S)) S.geceIs[1]++; } } }
    if (S.cagri && S.t > S.cagri.t + 11) { ol.push({ tip: 'kacti', marka: S.cagri.o.marka }); S.cagri = null; }
    if (S.arama && !S.cagri && S.t >= S.arama && saat(S) >= 10 && saat(S) < 19 && rnd() < dt * .3) {
      const kim = arayanSec(S); if (kim) { S.cagri = { t: S.t, o: siparis(S, 'promo', false, kim) }; ol.push({ tip: 'cagri', marka: kim }); aramaKur(S); }
    }
    const once = S.sip.length; S.sip = S.sip.filter(o => o.son > S.t || o.id === S.elde);   // elde: oyuncunun o an baktığı sipariş, kaçmaz ve ekip almaz
    if (S.sip.length < once) ol.push({ tip: 'gitti' });
    if (S.t % 24 >= 9 && (S.t - dt) % 24 < 9) { if (S.geceIs[0] || S.geceIs[1]) ol.push({ tip: 'sabah', gelen: S.geceIs[0], konan: S.geceIs[1] }); S.geceIs = [0, 0]; }
    {   // sipariş gece de gelir, gündüzün yarısı kadar
      const n = S.yaz.length, bos = S.yaz.filter(y => !y.is && !y.kapali).length;
      const yapilir = S.sip.filter(o => S.yaz.some(y => yapabilir(o, y))).length;
      let lam = .15 + .16 * Math.max(0, S.puan - 2.5) + .05 * n; if (bos && !yapilir) lam = Math.max(lam, .7); lam *= ((etkin(S) || {}).lam || 1) * (gece(S) ? .5 : 1) * zorlukAyar(S).gel * (S.donanim?.sayfa ? 1.2 : 1);
      if (S.sip.length < 6 + Math.floor(n / 2) && rnd() < 1 - Math.pow(1 - Math.min(.95, lam), dt)) {
        const o = yeniSiparis(S); S.sip.push(o); ol.push({ tip: 'yeni', id: o.id }); if (gece(S)) S.geceIs[0]++;
      }
    }
    if (S.kasa < BORC + 700 && S.yaz.every(y => !y.is || y.is.bozuk) && Object.values(S.fil).every(g => g < 300)) { const y = S.yaz.find(y => y.is); S.fil[y ? y.is.fil : 'esun'] += 1000; ol.push({ tip: 'yardim' }); }
    return ol;
  }
  const api = { ILK_FIL, kira, ozenli, zorlukAyar, IZIN, tamirci, bakimci, devre, dekorAl, VAZIFE, vazife, gorevli, makineci, vazifeVer, DONANIM, donanimAl, bakimSaat, KREDI, krediAcik, krediTeklif, krediBorc, krediAl, krediKapat, VEKIL_GUN, TARZ, vekilAlir, vekilBekler, siraYer, filFiyat, yaziciFiyat, firsat, kapaliSaat, bitirBedel, bitir, kurtar, gecikecek, ekSure, yenile, tanit, ODUL, TEMPO, isSaat, siparis, ZORLUK, maasi, maasToplam, UCRETSIZ, hangiIsci, isci, EKIP, bakan, iseAl, isCikar, esyaAl, birim, bedel, SINIF, ACELE, KWH, ozel, ode, yazici, etkin, KAPALI, kapaliKazanc, magazaBedel, net, bosDefter, MARKALAR, MODELLER, FILAMENT, ISLER, IS, HIZLAR, ALAN, MAGAZA, SORUNLAR, SIRA, PROMO, BAKIM, BAKIM_SAAT, NOZUL, tohum, gun, gunAdi, saat, teslimOrani, cagriAc, gece, yeni, tamamla, hesap, uygunFil, varsayilanFil, yapabilir, buyukIs, basla, siradanCikar, duzelt, tekrar, iptal, yerlestir, yerNo, yerdeki, satinAl, satisFiyati, sat, bakim, filamentAl, buyut, magazaAc, adim };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Motor = api;
})(typeof window !== 'undefined' ? window : globalThis);
