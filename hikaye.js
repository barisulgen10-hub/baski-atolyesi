/* Hikaye ve haftalık görevler. Ekrandan bağımsızdır, motorun üstünde çalışır (test/denge.js de kullanır). */
(function (kok) {
  'use strict';
  const M = typeof module !== 'undefined' && module.exports ? require('./motor.js') : kok.Motor, K = typeof module !== 'undefined' && module.exports ? require('./kadro.js') : kok.Kadro;
  // ad, kim olduğu, çizim: saç rengi, saç biçimi, üst rengi
  const KISI = {
    nermin: { ad: 'Nermin Teyze', kim: 'Üst kat komşun', sac: '#B9BEC6', tip: 'topuz', ust: '#7A5C8E', kadin: true, ten: '#F0C6A6', goz: '#6D7B8A', aks: 1 },
    kadir: { ad: 'Kadir Usta', kim: 'Sanayide oto tamircisi', sac: '#4A4E57', tip: 'kisa', ust: '#2F5E8C', aks: 2, sapka: '#2F5E8C', ten: '#DDA078', sakal: 2, tur: 'gom' },
    defne: { ad: 'Defne', kim: 'Üniversitenin cosplay kulübünden', sac: '#8C3F2E', tip: 'uzun', ust: '#D98A1F', kadin: true, ten: '#F8DAC4', goz: '#3F7F52' },
    serkan: { ad: 'Serkan', kim: 'Karşıdaki Turbo Baskı’nın sahibi', sac: '#1E2430', tip: 'dik', ust: '#A83A34', tur: 'gom', sakal: 1, ten: '#EDBB96' },
    gizem: { ad: 'Gizem', kim: 'Üç gün sonra evleniyor', sac: '#3B2A22', tip: 'topuz', ust: '#C9D3DF', kadin: true, tur: 'gom', ten: '#EDBB96' },
    cem: { ad: 'Stajyerin', kim: 'Stajyer', sac: '#2A2F3A', tip: 'kisa', ust: '#F2F5F8' },
  };
  const h = S => S.hik, etki = (S, gun, e) => { S.etki = { ...e, son: S.t + gun * 24 }; };
  const puan = (S, n) => { S.puan = Math.max(1, Math.min(5, S.puan + n)); };
  const is = (S, id, kod, a) => { h(S).isler[id] = 'acik'; S.sip.unshift(M.ozel(S, kod, { hik: id, ...a })); };
  const oldu = (S, id) => h(S).isler[id] === 'oldu', bitti = (S, id) => ['oldu', 'gec'].includes(h(S).isler[id]), secti = (S, id, n) => h(S).gor[id] === n;
  /* Sahneler sırayla denenir. kos: ne zaman, y: ne der, sec: [tuş, ne olur, cevabı, etkisi, yapılabilir mi] */
  const sevgili = S => /^(Kız|Erkek) arkadaşın$/.test(S.kisi[0].rol);
  const SAHNE = [
    { id: 'nermin1', kim: 'nermin', kos: S => S.bitenIs >= 2, y: () => 'Gürültüyü merak edip indim, meğer makineymiş. Pazar torbaları elimi kesiyor evladım. Şu katlaçtan bana iki tane yapar mısın? Biri sağ elime, biri sol elime.', sec: [
      ['Yarı fiyatına yaparım', S => is(S, 'nermin1', 'katlac', { adet: 2, kisi: 'Nermin Teyze', fark: -.5, soz: 'Çayı da ben getiririm.' }), 'Ayol sen ne iyi çocuksun. Bütün apartmana seni anlatacağım.', 'Sipariş listene eklendi, yarı fiyat.'],
      ['Tabii, hemen basarım', S => is(S, 'nermin1', 'katlac', { adet: 2, kisi: 'Nermin Teyze', soz: 'Çayı da ben getiririm.' }), 'Eline sağlık şimdiden. Çayı da ben getiririm.', 'Sipariş listene eklendi.']] },
    { id: 'nermin2', kim: 'nermin', kos: S => oldu(S, 'nermin1'), y: S => secti(S, 'nermin1', 0) ? 'Katlaçlar elimi kurtardı! Asansörde gören sordu, yarı fiyatına yaptığını da söyledim. Üç komşu birden sıraya girdi.' : 'Katlaçlar elimi kurtardı, sağ ol. Asansörde görenler sordu, iki komşu da bir şeyler istiyor.', sec: [
      ['Sağ ol Nermin Teyze', S => { const n = secti(S, 'nermin1', 0) ? 3 : 2; ['anahtarlik', 'katlac', 'cakmak'].slice(0, n).forEach(k => S.sip.push(M.ozel(S, k, { kisi: 'Apartman komşusu', soz: 'Nermin Hanım gönderdi beni.' }))); puan(S, n === 3 ? .15 : .05); }, 'Rica ederim. Bir şey lazım olursa üst kattayım.', 'Komşuların siparişleri listende, puanın arttı.']] },
    { id: 'kadir1', kim: 'kadir', kos: S => S.bitenIs >= 9, y: () => 'Aynı modelden üç araba bende yatıyor, hepsinin kapı klipsleri kırık, orijinali de bulunmuyor. Araba başı dört, 12 tane basar mısın? Yalnız bu hafta elim dar, parasını haftaya versem olur mu?', sec: [
      ['Olur usta, haftaya ver', S => is(S, 'kadir1', 'parca', { kisi: 'Kadir Usta', fark: -1, veresiye: true, soz: 'Bu iyiliğini unutmam.' }), 'Eyvallah. Kadir’in sözü senettir.', 'Veresiye sipariş listende. Parası teslimden bir hafta sonra gelir.'],
      ['Peşin çalışıyorum', S => is(S, 'kadir1', 'parca', { kisi: 'Kadir Usta', soz: 'Tam otursun da ne olursa olsun.' }), 'Haklısın, esnaflık böyle. Bir yerden denkleştiririm.', 'Sipariş listene eklendi, parası peşin.']] },
    { id: 'kadir2', kim: 'kadir', kos: S => bitti(S, 'kadir1') && S.t - h(S).bit.kadir1 >= 7 * 24, y: S => secti(S, 'kadir1', 0) ? 'Borcumu getirdim, üstüne biraz da koydum. Bu devirde veresiye veren kalmadı. Sanayide herkese seni anlattım.' : 'Parçalar tam oturdu, arabalar yola çıktı. Sanayide soran olursa seni söylüyorum.', sec: [
      ['Eyvallah usta', S => { if (secti(S, 'kadir1', 0)) { M.ode(S, 1500); etki(S, 6, { lam: 1.5 }); } else puan(S, .08); }, 'Hadi kolay gelsin, tezgâh beni bekler.', S => secti(S, 'kadir1', 0) ? '+1.500 TL. 6 gün boyunca daha çok sipariş gelecek.' : 'Puanın biraz arttı.']] },
    { id: 'serkan1', kim: 'serkan', kos: S => S.bitenIs >= 18, y: () => 'Karşıya Turbo Baskı’yı açtım, haberin olsun. Gramı 1 liradan basıyorum. Kapatmaya karar verirsen makineni ikinci el alırım, düşün.', sec: [
      ['Ben de kampanya yaparım', S => etki(S, 6, { lam: 1.8, fark: -.2 }), 'Hah, bak sen. Görelim kim dayanıyor.', '6 gün boyunca %20 indirim var ama çok daha fazla sipariş gelecek.'],
      ['Kalitemle yarışırım', S => etki(S, 6, { lam: .8, puan: 3 }), 'Kalite mi? Millet ucuza bakar kardeşim.', '6 gün boyunca daha az sipariş gelecek, ama zamanında teslim puanını 3 kat artıracak.']] },
    { id: 'cem1', kim: 'cem', kos: S => S.yaz.length >= 2 && !sevgili(S), y: () => 'Usta, sorun çıkmasın diye her makineye kontrol listesi hazırladım. Akşamları da kalıp bakarım. Karşılığında ufak bir prim olur mu?', sec: [
      ['Al sana 1.000 TL prim', S => { M.ode(S, -1000, 'maas'); S.prim = S.t + 28 * 24; }, 'Sağ ol usta! Bu makineler artık bana emanet.', '−1.000 TL. 4 hafta boyunca yarı yarıya az sorun çıkacak.', S => S.kasa >= 1000],
      ['Şimdilik olmaz', () => { }, 'Anladım usta. Ben yine elimden geleni yaparım.', 'Bir şey değişmedi.']] },
    { id: 'sevgili1', kim: 'sevgili', kos: S => S.yaz.length >= 2 && sevgili(S), y: () => 'Sorun çıkmasın diye her makineye kontrol listesi hazırladım, akşamları da ben bakarım. Karşılığında beni şöyle güzel bir yemeğe çıkarır mısın?', sec: [
      ['Bu akşam yemek benden', S => { M.ode(S, -1000, 'maas'); S.prim = S.t + 28 * 24; }, 'İşte bu! Liste hazır, makineler artık bana emanet.', '−1.000 TL. 4 hafta boyunca yarı yarıya az sorun çıkacak.', S => S.kasa >= 1000],
      ['Bu ara işler çok yoğun', () => { }, 'Peki, ama ilk mağazayı açınca kurtuluşun yok.', 'Bir şey değişmedi.']] },
    { id: 'sevgili2', kim: 'sevgili', kos: S => 'sevgili1' in h(S).gor && S.alan >= 1 && sevgili(S), y: () => 'İlk bastığımız anahtarlığı saklamıştım, çerçeveletip getirdim. Nereye asalım? Girişe mi, makinelerin üstüne mi?', sec: [
      ['Girişe, herkes görsün', S => puan(S, .12), 'Gelen müşteri önce onu görsün, nereden başladığımızı bilsin.', 'Müşteriler çok beğendi, puanın arttı.'],
      ['Makinelerin üstüne, uğur olsun', S => { S.prim = Math.max(S.prim || 0, S.t) + 10 * 24; }, 'O zaman makineler bize ayıp edemez artık.', '10 gün boyunca yarı yarıya az sorun çıkacak.']] },
    { id: 'defne1', kim: 'defne', kos: S => S.bitenIs >= 32, y: () => 'Kulüpte dört kişiyiz, karakterlerimizin figürünü bastırmak istiyoruz. Ama öğrenciyiz, bütçemiz belli. Bir güzellik yapar mısın?', sec: [
      ['Öğrenciye %30 indirim', S => is(S, 'defne1', 'figur', { kisi: 'Defne', fark: -.3, soz: 'Yüzleri düzgün çıkarsa süper olur.' }), 'Gerçekten mi? Kulüpte seni herkese söyleyeceğim!', 'Sipariş listene eklendi, %30 indirimli.'],
      ['Fiyatım belli', S => is(S, 'defne1', 'figur', { kisi: 'Defne', soz: 'Yüzleri düzgün çıkarsa süper olur.' }), 'Peki, aramızda toplarız. Yeter ki güzel çıksın.', 'Sipariş listene eklendi.']] },
    { id: 'gizem1', kim: 'gizem', kos: S => S.bitenIs >= 55, y: () => 'Turbo Baskı düğün hediyelerimi berbat etti, hepsi eğri büğrü. Düğün üç gün sonra! 75 anahtarlık yetişir mi? Ne isterseniz veririm.', sec: [
      ['Yetiştiririz', S => is(S, 'gizem1', 'anahtarlik', { kisi: 'Gizem', tabla: 3, fark: 1, teslim: 60, bekler: 40, soz: 'Ne olur geç kalmasın.' }), 'Hayatımı kurtardınız. Üç gün, unutmayın!', 'Sipariş listende, iki kat ücretli. Sakın geciktirme.'],
      ['Söz veremem', () => { }, 'Dürüst olduğunuz için sağ olun. Başka bir yer bakayım.', 'Bir şey değişmedi.']] },
    { id: 'gizem2', kim: 'gizem', kos: S => bitti(S, 'gizem1'), y: S => oldu(S, 'gizem1') ? 'Düğünde herkes anahtarlıkları sordu! Turbo Baskı’nın altına yorum yazdım, sizin adınızı da ekledim.' : 'Anahtarlıkların yarısı düğüne yetişmedi. Yine de uğraştınız, sağ olun.', sec: [
      ['Mutluluklar dilerim', S => { if (oldu(S, 'gizem1')) { puan(S, .25); etki(S, 6, { lam: 1.6 }); } else puan(S, -.1); }, 'Çok teşekkürler!', S => oldu(S, 'gizem1') ? 'Puanın arttı. 6 gün boyunca daha çok sipariş gelecek.' : 'Puanın biraz düştü.']] },
    { id: 'defne2', kim: 'defne', kos: S => bitti(S, 'defne1') && S.bitenIs >= 80 && (S.alan >= 2 || S.yaz.some(y => M.MODELLER[y.m].buyuk)), y: S => (secti(S, 'defne1', 0) ? 'Geçen sefer bize indirim yapmıştın, unutmadık. Bu sefer sponsorumuz var! ' : 'Figürler çok güzel çıkmıştı. ') + 'Fuarda yarışmaya katılıyorum, bana tek parça kask lazım. Büyük yazıcı ister, iki hafta beklerim.', sec: [
      ['Kaskı bana bırak', S => is(S, 'defne2', 'kask', { kisi: 'Defne', fark: secti(S, 'defne1', 0) ? 1 : .3, bekler: 14 * 24, teslim: 120, soz: 'Bununla sahneye çıkacağım.' }), 'Harika! Heyecandan uyuyamayacağım.', S => secti(S, 'defne1', 0) ? 'Kask siparişi listende, iki kat ücretli.' : 'Kask siparişi listende, %30 fazla ücretli.']] },
    { id: 'defne3', kim: 'defne', kos: S => oldu(S, 'defne2'), y: () => 'Birinci oldum! Kaskı sahnede çıkarıp senin atölyeni söyledim. Bütün fuar kartını istedi.', sec: [
      ['Tebrikler Defne', S => { puan(S, .2); etki(S, 7, { lam: 1.7 }); }, 'Bu ödül yarı yarıya senin.', 'Puanın arttı. 7 gün boyunca çok daha fazla sipariş gelecek.']] },
    { id: 'serkan2', kim: 'serkan', kos: S => S.bitenIs >= 120, y: () => 'Bak açık konuşayım, iadeler beni bitirdi. Ucuz iş kolay iş değilmiş. Müşteri listemi sana devredeyim, 4.000 TL ver, ikimiz de kurtulalım.', sec: [
      ['Anlaştık', S => { M.ode(S, -4000, 'bakim'); etki(S, 12, { lam: 1.8 }); }, 'Hayrını gör. Liste sağlamdır.', '−4.000 TL. 12 gün boyunca çok daha fazla sipariş gelecek.', S => S.kasa >= 4000],
      ['Kendi müşterim yeter', S => puan(S, .05), 'Gururlusun. Ben de öyleydim.', 'Puanın biraz arttı.']] },
    { id: 'serkan3', kim: 'serkan', kos: S => 'serkan2' in h(S).gor && S.bitenIs >= 175, y: () => 'Turbo Baskı’yı kapattım. Elimde bir P1S Combo kaldı, yarı fiyatına senin olsun. Ya da beni işe al, bu işin bütün hatalarını ben yaptım, bir daha yapmam.', sec: [
      ['Gel, beraber çalışalım', S => { S.serkan = true; }, 'Pişman etmem. Yarın sabah dokuzda oradayım.', 'Serkan ekibe katıldı. Bütün baskıların başarısı kalıcı olarak 2 puan arttı.'],
      ['P1S’i 16.500 TL’ye alırım', S => { M.ode(S, -16500, 'yatirim'); S.yaz.push(M.yazici(M.MODELLER.findIndex(m => m.ad === 'P1S Combo'))); }, 'İyi makinedir. Bana iyi gelmedi ama sana gelir.', 'P1S Combo atölyene kuruldu.', S => S.kasa >= 16500 && S.yaz.length < M.ALAN[S.alan].yer]] },
    { id: 'nermin3', kim: 'nermin', kos: S => S.yaz.length >= 7, y: () => 'Köşedeki manav boşalıyor evladım. Sahibi benim eski komşum, konuştum, sana ucuza bırakacak. O dükkân sana çok yakışır.', sec: [
      ['Hakkını ödeyemem', S => { S.indirim = 10000; }, 'Açılışta çaylar benden, baştan söyleyeyim.', 'İlk mağazanın bedeli 10.000 TL düştü.']] },
  ];
  const BUL = Object.fromEntries(SAHNE.map(s => [s.id, s])), ARA = 40;   // iki sahne arasında en az bu kadar oyun saati
  const kisi = (S, k) => k === 'cem' || k === 'sevgili' ? { ...S.kisi[0], ad: S.calisan[0], kim: S.kisi[0].rol, ust: '#F1F4F7', on: '#235691', tur: 'onluk' } : KISI[k];
  function tamamla(S) { S.hik = S.hik || { gor: {}, isler: {}, bit: {}, bekle: null, son: S.t }; S.kisi.forEach((k, i) => { if (!k.ten) Object.assign(k, K.kisilik(S.calisan[i], k.kadin)); }); return S; }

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
    if (!H.bekle && S.t - H.son >= (S.bitenIs < 5 ? 10 : ARA) && M.saat(S) >= 9.5 && M.saat(S) < 21) {
      const s = SAHNE.find(s => !(s.id in H.gor) && s.kos(S)); if (s) { H.bekle = s.id; yeni.push({ tip: 'sahne', id: s.id }); }
    }
    return yeni;
  }
  const olurMu = (S, c) => !c[4] || c[4](S);
  function secim(S, n) { const H = h(S), s = BUL[H.bekle]; if (!s || !s.sec[n] || !olurMu(S, s.sec[n])) return null; H.gor[s.id] = n; H.bekle = null; H.son = S.t; s.sec[n][1](S); return s.id; }
  /* Mağaza açılışında, verdiğin kararlara göre son söz */
  function final(S) {
    const H = h(S), a = ['Açılışta Nermin Teyze çay dağıttı.']; if ('kadir2' in H.gor) a.push('Tabelayı Kadir Usta astı.'); if ('defne3' in H.gor) a.push('Defne şampiyon kaskını vitrine koydu.');
    a.push(S.serkan ? 'Serkan ilk müşteriyi kapıda karşıladı.' : 'serkan3' in H.gor ? 'Serkan’ın eski makinesi arkada ilk siparişi basıyordu.' : 'Karşıdaki Turbo Baskı’nın ışıkları sönüktü.'); a.push(sevgili(S) ? `Kurdeleyi ${kucuk(S.kisi[0].rol)} ${S.calisan[0]} ile beraber kestin.` : `${S.calisan[0]} bütün gün gülümsedi.`); return a.join(' ');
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
  const api = { GIRIS, kur, aday, SAHNE, BUL, kisi, tamamla, tik, secim, olurMu, gorevYazi, final };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Hikaye = api;
})(typeof window !== 'undefined' ? window : globalThis);
