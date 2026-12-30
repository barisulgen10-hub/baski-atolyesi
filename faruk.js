/* Faruk: yan komşu ve dost. Bir şey almadan önce ona danışılır; cevabı hazır laf değil, oyunun o anki durumundan çıkar. window.Faruk
   Her cevap: { k: 'al' | 'bekle' | 'alma' | '', y: ne der, git: [tuş yazısı, dokunuş, değer, ek veri] }. Ekrandan bağımsızdır. */
(function (kok) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('./motor.js') : kok.Motor, U = node ? require('./urun.js') : kok.Urun, Z = node ? require('./zincir.js') : kok.Zincir;
  const YER = ['Toptancı Sami', 'Makineci Nuri', 'Depocu Levent', 'Çarşıdaki Sevim Abla', 'Eski patronum Orhan'];
  const KARAR = { al: 'Al derim', bekle: 'Bekle derim', alma: 'Alma derim', yap: 'Böyle yap' };
  const sayi = n => Math.round(n).toLocaleString('tr-TR'), tl = n => sayi(n) + ' TL', kg = g => (Math.ceil(g / 100) / 10).toFixed(1).replace('.', ',').replace(',0', '') + ' kg';
  const hafta = S => Math.floor((M.gun(S) - 1) / 7), haftaSonu = S => (hafta(S) + 1) * 7 * 24, kalanGun = S => (haftaSonu(S) - S.t) / 24;
  const RAF = M.MODELLER.filter(m => !m.gizli), ad = m => m.ad, MAAS = S => M.maasToplam(S);
  /* Haftalık zar: aynı hafta içinde aynı soruya aynı cevap gelir, ne kadar sorulsa değişmez */
  const zar = (S, a) => { let h = S.faruk.toh + hafta(S) * 7919 + a * 104729 | 0; h = Math.imul(h ^ h >>> 15, 0x9E3779B1); h = Math.imul(h ^ h >>> 13, 0x85EBCA6B); return ((h ^ h >>> 16) >>> 0) % 1000; };

  /* Fırsatlar: Faruk söyleyince geçerli olur, hafta sonuna kadar sürer. Yazıcıda tek makinelik. */
  function yaziciFirsat(S, m) {
    const v = S.faruk.yaz[m.id]; if (v && S.t < v.son) return v; const z = zar(S, m.id + 1); if (z >= 300 || S.faruk.alinan[m.id] === hafta(S)) return null;
    return S.faruk.yaz[m.id] = { y: 5 + z % 5 + (S.faruk.dost ? 2 : 0), son: haftaSonu(S), yer: YER[z % YER.length] };
  }
  function filFirsat(S, tur) {
    const L = uygunFiyatli(tur), z = zar(S, 100 + tur.length * 7 + tur.charCodeAt(0)), f = L[z % L.length], v = S.faruk.fil[f];
    return { f, ...(v && S.t < v.son ? v : S.faruk.fil[f] = { y: 10 + (S.faruk.dost ? 3 : 0), son: haftaSonu(S), yer: YER[z % 3 ? 0 : 2] }) };
  }

  /* ---- Yazıcı ---- */
  const kapsar = (a, b) => a.fiyat < b.fiyat && a.hata <= b.hata && a.sure <= b.sure && a.renkli >= b.renkli && a.buyuk >= b.buyuk;
  const daha = m => RAF.filter(a => kapsar(a, m)).sort((a, b) => a.sure - b.sure || a.fiyat - b.fiyat)[0];
  const bos = S => S.yaz.filter(y => !y.is && !y.kapali).length, basilamaz = (S, m) => S.sip.filter(o => !S.yaz.some(y => M.yapabilir(o, y)) && (!m || M.yapabilir(o, { m: m.id })));
  function huy(m) {   // makinenin huyu, oyundaki değerlerinden
    const h = m.sure <= .6 ? `Uçak gibi: A1 Combo 10 saatte ne basıyorsa bu ${Math.round(10 * m.sure / .95)} saatte bitirir.` : m.sure <= .75 ? 'Çok hızlı makinedir, siparişi bekletmez.' : m.sure <= .85 ? 'A1 Combo’dan hızlıdır, eli de düzgündür.' : m.sure <= .95 ? 'Ne çok hızlı ne yavaş, işini görür.' : 'Yavaştır ama ucuzdur, idare eder.';
    const e = m.buyuk && m.renkli ? 'Tablası büyük, çok renkli de basar; kask gelse geri çevirmezsin.' : m.buyuk ? 'Tablası büyük, kask bile basar ama tek renktir.' : m.renkli ? 'Çok renkli işi de basar.' : 'Yalnız tek renk basar, renkli sipariş gelirse bakakalırsın.';
    return h + ' ' + e + (m.hata <= 2 ? ' Kolay kolay da hata yapmaz.' : m.hata >= 7 ? ' Bir de nazlıdır, arada bozar.' : '');
  }
  const firsatSoz = (v, n) => v.y >= 50 ? ` Üstelik ${v.yer} bunun ikinci elini satıyor, ${tl(n)}. Az kullanılmış, yarı fiyatından ucuz. Kaçırma, kanka.` : ` Bu arada ${v.yer} bunu %${v.y} ucuza veriyor, ${tl(n)}. Pazar gecesine kadar tutar, selamımı söyle.`;
  function yazici(S, id) {
    const m = M.MODELLER[id], iyi = daha(m), yer = S.yaz.length < M.ALAN[S.alan].yer, b = bos(S);
    if (iyi) { const v = yaziciFirsat(S, iyi); return { k: 'alma', y: `Kanka, bunu alma. ${ad(iyi)} hem ${tl(m.fiyat - iyi.fiyat)} daha ucuz hem bundan aşağı kalmaz.` + (v ? ` Üstelik ${v.yer} onu %${v.y} indirimle veriyor.` : ''), git: [`${ad(iyi)} nasıl?`, 'yaziciya-bak', iyi.id] }; }
    const v = yaziciFirsat(S, m), f = M.yaziciFiyat(S, id), ek = v ? firsatSoz(v, f) : '', kal = S.kasa - f, ister = basilamaz(S, m).length;
    if (!yer) return { k: 'bekle', y: `Güzel makine ama koyacak yerin yok, kanka. Önce yerini büyüt.${ek}`, git: ['Yerimi büyüteyim', 'ipsek', 'buyume'] };
    if (!ister && b && S.sip.length < b) return { k: 'bekle', y: `Şu an gerek yok, kanka. ${b === 1 ? 'Bir makinen' : b + ' makinen'} boş duruyor, önce ona iş bul.${ek}` };
    if (kal < 0) return { k: 'bekle', y: `${huy(m)} Sana ${tl(-kal)} daha lazım, biriktirmeye bak.${ek}` };
    if (kal < 1000) return { k: 'bekle', y: `${huy(m)} Ama alırsan kasanda ${tl(kal)} kalıyor, filament bile alamazsın. Biraz daha biriktir, kanka.${ek}` };
    if (kalanGun(S) < 2 && kal < MAAS(S)) return { k: 'bekle', y: `Alırsın almasına da hafta sonu ${tl(MAAS(S))} maaş var, kasanda ${tl(kal)} kalıyor. İki gün sabret, kanka.${ek}` };
    return { k: 'al', y: huy(m) + (ister ? ` Listende bunu bekleyen ${ister} iş de var.` : '') + (ek || ' Fiyatı her yerde aynı, boşuna dolaşma.') };
  }
  /* Hangi makineyi alayım? Paraya yeten, benzerinden aşağı kalmayanların en verimlisi */
  function makine(S) {
    const a = M.ALAN[S.alan + 1], b = bos(S);
    if (S.yaz.length >= M.ALAN[S.alan].yer) return a ? { k: 'bekle', y: `Makineyi konuşuruz da koyacak yerin kalmadı, kanka. Önce ${a.ad.toLocaleLowerCase('tr')} lazım.`, git: ['Yerimi büyüteyim', 'ipsek', 'buyume'] } : { k: 'alma', y: 'On iki makinen var, kanka. Benim bütün sokakta o kadar tanıdığım yok. Yer de bitti zaten.' };
    const eksik = basilamaz(S), uy = RAF.filter(m => !daha(m)), yerK = M.ALAN[S.alan].yer - S.yaz.length, is_ = m => 1 / (m.sure * (1 + m.hata / 50) * (m.renkli ? 1 : 1.12)), iyi = uy.filter(m => m.hata <= 5 && (m.renkli || S.yaz.some(y => M.MODELLER[y.m].renkli))), ister = m => eksik.filter(o => M.yapabilir(o, { m: m.id })).length;
    if (!eksik.length && b && S.sip.length < b) return { k: 'bekle', y: `Yeni makineye gerek yok, kanka. ${b === 1 ? 'Bir makinen' : b + ' makinen'} zaten boş duruyor. Önce siparişi çoğalt, puanını yükselt.` };
    /* Yer varken parasının karşılığını en çok veren, tek yer kaldıysa kasayı kurutmayan en hızlısı */
    const alinir = iyi.filter(m => M.yaziciFiyat(S, m.id) <= S.kasa - 1000), puan = m => yerK > 1 || S.alan < 3 ? is_(m) / M.yaziciFiyat(S, m.id) : is_(m) * (M.yaziciFiyat(S, m.id) <= S.kasa * .6 ? 2 : 1), alir = alinir.sort((x, y) => (ister(y) > 0) - (ister(x) > 0) || puan(y) - puan(x))[0];
    if (alir) { const c = yazici(S, alir.id); return { ...c, y: `Bu paraya ${ad(alir)} derim. ` + c.y, git: ['Makineyi göster', 'yaziciya-bak', alir.id] }; }
    const h = iyi.sort((x, y) => x.fiyat - y.fiyat)[0], v = yaziciFirsat(S, h), f = M.yaziciFiyat(S, h.id);
    if (f <= S.kasa - 1000) return { ...yazici(S, h.id), y: `Bu paraya ${ad(h)} derim. ` + yazici(S, h.id).y, git: ['Makineyi göster', 'yaziciya-bak', h.id] };   // indirimle parası yetti
    return { k: 'bekle', y: `Kasan henüz yetmiyor, kanka. Hedefin ${ad(h)} olsun: ${huy(h)} ${tl(f + 1000 - S.kasa)} daha biriktir, cebinde filament parası da kalsın.` + (v ? firsatSoz(v, f) : ''), git: ['Hedefime bakayım', 'yaziciya-bak', h.id] };
  }

  /* ---- Filament ---- */
  /* Sınıfa göre en çok bırakan: müşteri, sınıfının sınırına kadar öder */
  /* Faruk pahalı makara önermez: parasını hak eden, en çok 900 TL'lik ve sorun çıkarmayanlar. ABS ve TPU'da ucuzu yok. */
  const UST = 900, uygunFiyatli = tur => { const L = Object.keys(M.FILAMENT).filter(f => M.FILAMENT[f].tur === tur && !M.FILAMENT[f].eski), u = L.filter(f => M.FILAMENT[f].fiyat <= UST && M.FILAMENT[f].bonus >= -1); return u.length ? u : L; };
  const enIyiFil = (tur, sinif) => uygunFiyatli(tur).sort((a, b) => deger(b, sinif) - deger(a, sinif))[0];
  const deger = (f, s) => { const F = M.FILAMENT[f]; return M.birim({ tur: F.tur, sinif: s }, f) * 1000 - F.fiyat + F.bonus * 25; };
  function filament(S, tur) {
    const G = {}, para = {}; for (const o of S.sip) if (S.yaz.some(y => M.yapabilir(o, y))) { G[o.tur] = (G[o.tur] || 0) + o.gram; para[o.tur] = (para[o.tur] || 0) + M.bedel(o, enIyiFil(o.tur, o.sinif)); }
    const stok = t => Object.keys(M.FILAMENT).filter(f => M.FILAMENT[f].tur === t).reduce((a, f) => a + S.fil[f], 0), T = tur ? [tur] : ['PLA', 'PETG', 'ABS', 'TPU'], az = T.filter(t => (G[t] || 0) > stok(t)).sort((a, b) => G[b] - G[a])[0], t = az || tur || 'PLA', ozel = t === 'ABS' || t === 'TPU';
    if (!az && (t !== 'PLA' || stok(t) >= 600)) {
      if (G[t] || t === 'PLA') return { k: 'bekle', t, y: `Elinde ${kg(stok(t))} ${t} var, bekleyen işlere yeter. Boşuna para bağlama, kanka.` + (ozel ? '' : ucuzu(S, t)) };
      return { k: 'alma', t, y: `Şu an ${t} isteyen siparişin yok, kanka. İş gelince alırsın, rafta beklemesin.` + (ozel ? '' : ucuzu(S, t)) };
    }
    const v = ozel ? null : filFirsat(S, t), net = f => deger(f, 0) + M.FILAMENT[f].fiyat - M.filFiyat(S, f);
    const L = uygunFiyatli(t).sort((a, b) => net(b) - net(a)), f = L.find(f => M.filFiyat(S, f) <= S.kasa) || L[0], F = M.FILAMENT[f], tane = M.filFiyat(S, f);
    if (ozel && para[t] < tane) return { k: 'bekle', t, y: `${t} makarası ${tl(tane)}, bekleyen iş ${tl(para[t])} getiriyor. Tek iş için alma, kanka. Birkaç tane birikirse al.` };
    const ister = az ? Math.max(1, Math.min(5, Math.ceil((G[t] - stok(t)) / 1000))) : 1, n = Math.max(1, Math.min(ister, Math.floor(S.kasa / tane))), ind = v && v.f === f;
    return { k: 'al', t, y: (az ? `Bekleyen işlere ${kg(G[t])} ${t} lazım, sende ${stok(t) >= 50 ? kg(stok(t)) + ' var' : 'hiç yok'}. ` : `${t} azalmış, kanka. `) + (ozel ? `${F.ad} al, iki işe yarar.` : ind ? `${F.ad} al: ${v.yer} bu hafta %${v.y} ucuza veriyor, kilosu ${tl(tane)}. Hem ucuz hem sağlam.` : `${F.ad} al. Kilosu ${tl(tane)}, bu paraya gayet iyi çıkarır. İki katını verip pahalısını alma.`), git: [`${F.ad}, ${n} kg al`, 'fil-al', f, n] };
  }
  const ucuzu = (S, t) => { const v = filFirsat(S, t); return ` Bitince haber ver: ${v.yer} pazar gecesine kadar ${M.FILAMENT[v.f].ad} makarasını %${v.y} ucuza veriyor.`; };

  /* ---- Sipariş ---- */
  /* Bu iş nasıl basılsın? Bütün makine, hız ve eldeki filamentler denenir; bozulma ihtimali hesaba katılır. */
  function enIyiYol(S, o) {
    let en = null; const L = M.uygunFil(o).filter(f => S.fil[f] >= o.gram), F = L.length ? L : [M.varsayilanFil(S, o)], cok = S.sip.length > bos(S) + 1;
    S.yaz.forEach((y, i) => { if (!M.yapabilir(o, y) || y.is && y.sira.length >= M.siraYer(S)) return; for (const h in M.HIZLAR) for (const f of F) {
      const c = M.hesap(S, o, y, h, f), p = c.sans / 100, bek = c.gelir - c.elek - c.filTL / p, n = cok ? bek / (c.sure / p + c.bekle * .3) : bek * p; if (!en || !c.gec && en.c.gec || c.gec === en.c.gec && n > en.n) en = { n, y: i, h, f, c, bek }; } });
    return en;
  }
  const HIZ = { yavas: 'yavaş', normal: 'normal hızda', hizli: 'hızlı' };
  function siparis(S, o) {
    const e = enIyiYol(S, o); if (!e) return { k: 'bekle', y: 'Buna uygun boş sıran yok, kanka. Makine açılsın, öyle bakarız.' };
    if (e.c.gec) return { k: 'alma', kur: e, y: `Buna bulaşma, kanka. Ne yapsan geç kalıyor, yarı ücret alırsın, puanın da düşer.` };
    const F = M.FILAMENT[e.f], cok = S.sip.length > bos(S) + 1, neden = e.h === 'yavas' ? `Acelen yok, sağlam çıksın: başarı %${e.c.sans}.` : e.h === 'hizli' ? (cok ? `Arkada iş bekliyor, çabuk bitsin. Başarı %${e.c.sans}, göze alınır.` : `Başarı %${e.c.sans}, süreye anca böyle yetişir.`) : `Başarı %${e.c.sans}, süresi de makul.`;
    const iyi = o.sinif ? enIyiFil(o.tur, o.sinif) : null, fark = iyi ? ((M.birim(o, iyi) - M.birim(o, e.f)) - (M.FILAMENT[iyi].fiyat - F.fiyat) / 1000) * o.gram : 0, daha = fark >= 100 ? ` ${M.FILAMENT[iyi].ad} ile basarsan ${tl(fark)} fazla kalır, kilosu da ${tl(M.filFiyat(S, iyi))}.` : '';
    return { k: 'yap', kur: e, y: `${S.yaz.length > 1 ? ad(M.MODELLER[S.yaz[e.y].m]) + ' olsun. ' : ''}${F.ad} tak, ${HIZ[e.h]} bas. ${neden}${daha}` };
  }
  function hangi(S) {
    let en = null; for (const o of S.sip) { const e = enIyiYol(S, o); if (!e || e.c.gec) continue; const n = e.bek / (e.c.sure + 1); if (!en || n > en.n) en = { n, o, e }; }
    if (!S.sip.length) return { k: '', y: 'Bekleyen işin yok, kanka. Tadını çıkar, çayını iç. Birazdan yağar.' };
    if (!en) return { k: 'bekle', y: 'Listedekiler ya makinene uymuyor ya da geç kalır. Sıra açılsın, tekrar sor.' };
    const kim = en.o.marka || en.o.kisi, is = en.o.adet > 1 ? `${en.o.adet} adet ${/^[A-Z]{2}/.test(en.o.ad) ? en.o.ad : en.o.ad[0].toLocaleLowerCase('tr') + en.o.ad.slice(1)}` : en.o.ad;
    return { k: 'yap', y: `İlk şunu bas: ${kim ? kim + ', ' : ''}${is}. Makinenin saatine yaklaşık ${tl(Math.max(1, en.n))} bırakıyor, listende daha iyisi yok.`, git: ['Siparişi aç', 'siparis', en.o.id] };
  }

  /* ---- Büyüme ---- */
  function yer(S) {
    const a = M.ALAN[S.alan + 1], b = M.ALAN[S.alan].yer - S.yaz.length; if (!a) return { k: '', y: 'Bundan büyüğü yok, kanka. Artık hedef mağaza.', git: ['Mağazaya bakayım', 'ipsek', 'buyume'] };
    if (b > 0) return { k: 'bekle', y: `Daha ${b} makinelik yerin var, kanka. Orası dolmadan büyürsen boş yere kira ödersin, hem de günde ${tl(a.kira)}.` };
    const en = Math.min(...RAF.filter(m => m.renkli).map(m => m.fiyat));
    if (S.kasa < a.bedel) return { k: 'bekle', y: `Yerin dolmuş, sıra buna gelmiş. ${tl(a.bedel - S.kasa)} daha biriktir, sonra hemen al.` };
    if (S.kasa < a.bedel + en * .5) return { k: 'bekle', y: `Yeri alırsın ama içine makine de lazım. Kasanda ${tl(a.bedel + en * .5)} olsun, öyle gir. Yoksa boş odaya kira ödersin.` };
    return { k: 'al', y: `Al, kanka, yerin dolmuş. ${a.yer} makinelik olursun. Kira günde ${tl(a.kira)}, bir makine onu çıkarır.`, git: ['Yerimi büyüteyim', 'ipsek', 'buyume'] };
  }
  function calisan(S) {
    const n = M.isci(S), once = M.makineci(S) * M.EKIP.makine, acik = S.yaz.length - once;
    if (n >= M.EKIP.yer[S.alan]) return { k: 'alma', y: S.alan < 3 ? 'Bu alana bir kişi daha sığmaz, birbirinize çarparsınız. Önce yerini büyüt.' : 'Ekibin tamam, kanka. Bir kişi daha gelse çay yetmez.' };
    if (acik < 3) return { k: 'bekle', y: `Erken, kanka. Haftada ${tl(M.maasi(S))} maaş alacak, bakacağı makine ${acik < 1 ? 'yok' : acik === 1 ? 'bir tane' : 'iki tane'}. Bakacağı makine en az üç olunca al.` };
    if (S.kasa < M.EKIP.bedel + M.maasi(S)) return { k: 'bekle', y: `Lazım sana biri ama kasan dar. ${tl(M.EKIP.bedel + M.maasi(S))} olsun, ilk maaşı da çıkar.` };
    return { k: 'al', y: `Al, kanka. ${acik >= 4 ? 'Dört' : 'Üç'} makineye baksın, sorunu çözsün, sen de rahat et. İşler de %${M.EKIP.hiz * 100} erken biter. Başka görev de verebilirsin.`, git: ['Çalışanlara git', 'calisan'] };
  }
  /* Çalışana hangi görev: i. kişi için, ötekilerin yaptığı işi tekrar önermez */
  function vazife(S, i) {
    const bosta = v => { const g = M.gorevli(S, v); return !g || g === +i; }, ad = S.calisan[i], mk = M.makineci(S) - (M.vazife(S, +i) === 'makine' ? 1 : 0), kalan = S.yaz.length - mk * M.EKIP.makine;
    if (kalan >= 3) return { k: 'yap', y: `${ad} makinelere baksın, kanka. ${kalan} makineye bakan yok, orada hem sorun çözer hem işi hızlandırır.` };
    if (bosta('siparis') && !S.vekil.acik) return { k: 'yap', y: `${ad} siparişleri alsın. Sen başka şeyle uğraşırken makineler boş kalmaz, kanka.` };
    if (bosta('malzeme')) return { k: 'yap', y: `${ad} malzemeye baksın. Filament hiç bitmez, baskılar da daha sağlam çıkar.` };
    if (bosta('paket')) return { k: 'yap', y: `${ad} paketlesin. Bahşiş gelir, puanın da yükselir.` };
    return { k: 'yap', y: `${ad} makinelere baksın, kanka. Öteki işlerin hepsinde biri var.` };
  }
  /* Ekipman: önce para kazandıranlar, sonra dert azaltanlar. İkinci makineden önce hiçbirini önermez. */
  function donanim(S) {
    const D = M.DONANIM, var_ = S.donanim, yok = k => !var_[k], git = ['Ekipmanlara bak', 'donanim'], az = S.sip.length < 3 && bos(S) > 0;
    const sira = [az && 'sayfa', S.bozulan > S.bitenIs * .1 && 'kurutucu', 'tabla', 'kurutucu', S.puan < 4.5 && 'paket', 'sayfa', 'paket', 'alet', 'ups'].filter(k => k && yok(k)), k = sira[0];
    if (!k) return { k: '', y: 'Ekipmanın tamam, kanka. Benim dükkânda bu kadarı yok.' };
    if (S.yaz.length < 2) return { k: 'bekle', y: 'Önce ikinci makineni al, kanka. Ekipman tek makineyle parasını geç çıkarır.' };
    const neden = { tabla: 'Makineler daha az bekler, gün sonunda fazladan iş çıkar.', kurutucu: 'Nemli filament baskıyı bozar, bozulan iş de para demek.', sayfa: 'Seni duyan artsın, makinen boş kalmasın.', paket: 'Puanın yükselince daha iyi işler geliyor.', alet: 'Bakıma daha seyrek para verirsin.', ups: 'Tam baskı bitecekken elektrik gider, ondan kurtulursun.' }[k];
    if (S.kasa < D[k].tl + 1500) return { k: 'bekle', y: `Sıradaki “${D[k].ad}” olsun. ${neden} Ama kasanda ${tl(D[k].tl + 1500)} olunca al, dara düşme.` };
    return { k: 'al', y: `“${D[k].ad}” al. ${neden}`, git };
  }
  /* Kredi: işe yarayacak bir yeri ve taksiti çıkaracak kazancı varsa çek der */
  const haftalik = S => { const h = S.hafta, g = (S.t - hafta(S) * 168) / 24, bu = M.net(h) - MAAS(S) * g / 7, n = S.rapor ? M.net(S.rapor.hafta) : null; return n == null ? bu / Math.max(2, g) * 7 : g < 3 ? n : (n + bu / g * 7) / 2; };
  function kredi(S) {
    const b = M.krediBorc(S), git = ['Krediye bak', 'kredi'], kazanc = haftalik(S);
    if (b) {
      if (S.kasa >= b.kapat + MAAS(S) + 3000) return { k: 'yap', y: `Paran varken borcu kapat, kanka. ${tl(b.kapat)} verirsin, ${tl(b.faiz)} faizden kurtulursun.`, git };
      if (b.kacan) return { k: '', y: `${b.kacan === 1 ? 'Bir taksit' : b.kacan + ' taksit üst üste'} kaçmış. ${M.KREDI.kacan} olursa banka makine alıyor. Pazar gecesine ${tl(b.taksit)} ayır, başka şeye para harcama.`, git };
      return { k: '', y: `Zaten borcun var, kanka: ${b.kalanTaksit} taksit kaldı. Pazar gecesine ${tl(b.taksit)} taksit, ${tl(MAAS(S))} da maaş ayır.`, git };
    }
    if (!M.krediAcik(S)) return { k: 'bekle', y: `Banka seni daha tanımıyor. ${M.KREDI.gun}. günü geç, ${M.KREDI.is} sipariş teslim et, kendileri gelir.` };
    const t = M.krediTeklif(S), bosYer = M.ALAN[S.alan].yer - S.yaz.length, a = M.ALAN[S.alan + 1], hedef = bosYer > 0 ? Math.min(...RAF.filter(m => m.hata <= 5 && m.renkli).map(m => M.yaziciFiyat(S, m.id))) + 1000 : a ? a.bedel + 2000 : M.magazaBedel(S), ne = bosYer > 0 ? 'yeni makineye' : a ? 'yerini büyütmeye' : 'mağazaya';
    if (M.teslimOrani(S) < .7) return { k: 'alma', y: 'Önce siparişleri zamanında yetiştir, kanka. Geç işten yarı para gelir, taksit de üstüne biner.', git };
    if (S.kasa >= hedef) return { k: 'alma', y: `Paran zaten ${ne} yetiyor. Boş yere ${tl(t.toplam - t.tl)} faiz ödeme, kanka.`, git };
    if (kazanc < t.taksit * 1.3) return { k: 'bekle', y: `Haftada ${tl(Math.max(0, kazanc))} civarı kalıyor, taksit ${tl(t.taksit)}. Çok sıkışırsın, işler biraz açılsın.`, git };
    if (S.kasa + t.tl < hedef) return { k: 'bekle', y: `Krediyle bile ${ne} yetmiyor, ${tl(hedef - S.kasa - t.tl)} eksik kalıyor. Biraz biriktir, sonra çek.`, git };
    return { k: 'al', y: `Çek, kanka, ama ${ne} harca, çarçur etme. Haftada ${tl(kazanc)} civarı kalıyor, ${tl(t.taksit)} taksiti kaldırır.`, git };
  }
  function gidis(S) {
    const d = S.rapor?.hafta, n = d ? M.net(d) : null, oran = M.teslimOrani(S), eksik = M.MAGAZA.makine - S.yaz.length, para = M.magazaBedel(S) - S.kasa, b = bos(S);
    if (S.magaza) {
      const git = ['Mağazalara bak', 'ipsek', 'magaza'], ms = S.zincir.L.find(d => !d.mud), kt = S.zincir.L.find(d => d.belli && Z.SEMT[d.s].sever[d.v] < 1); if (S.magaza >= Z.HEDEF) return { k: '', y: 'On mağaza, kanka! Ben hâlâ tezgâhın altındaki kutuları ayıklıyorum. Helal olsun.' };
      if (ms) return { k: '', y: `${Z.SEMT[ms.s].ad} mağazanın müdürü yok, satış yarıda kalıyor. İlk iş ona birini bul.`, git }; if (kt) return { k: '', y: `${Z.SEMT[kt.s].ad} vitrini tutmamış. Orası bence ${tutan(S, kt.s)} ister.`, git };
      const p = Z.enUcuz(S) - S.kasa; return { k: '', y: `Mağazalardan günde ${tl(Z.toplamNet(S))} kalıyor. ${p > 0 ? `Sıradaki mağazaya ${tl(p)} kaldı.` : 'Paran sıradaki mağazaya yetiyor, bekletme.'}`, git };
    }
    const birinci = S.raf.sira === 1, hedef = eksik <= 0 && para <= 0 ? !birinci ? `Paran da makinen de tamam ama semtte ${S.raf.sira}. sıradasın. Birinci olunca mağazayı açarsın.` : 'Mağaza için her şeyin tamam, ne bekliyorsun?' : `Mağazaya ${[eksik > 0 && eksik + ' makine', para > 0 && tl(para)].filter(Boolean).join(' ve ')} kaldı.`;
    const dert = eksik <= 0 && para <= 0 ? '' : oran < .75 ? `Derdin geç teslim: son işlerin %${Math.round((1 - oran) * 100)} kadarı gecikmiş. Sırayı kısa tut.` : S.kasa < MAAS(S) && kalanGun(S) < 3 ? `Hafta sonu ${tl(MAAS(S))} maaş var, kasana dikkat et.` : b > 1 && S.sip.length ? `${b} makinen boş, listede de iş var. Doldur şunları.` : S.yaz.some((y, i) => y.saat > M.bakimSaat(S) && M.bakimci(S, i) < 0) ? 'Bir makinen bakım istiyor. Üşenme, 300 lira için baskı yakma.' : n != null && n < 0 ? `Geçen hafta ${tl(-n)} zarar yazmışsın. Çok bozulduysa hızı düşür.` : n != null ? `Geçen hafta net ${tl(n)} yapmışsın, fena değil.` : 'Daha yolun başındasın, acele etme.';
    return { k: '', y: `${hedef} ${dert}`.trim(), git: eksik <= 0 && para <= 0 && !birinci ? ['Pazara bak', 'urunac', 'pazar'] : eksik <= 0 && para <= 0 ? ['Mağazaya bakayım', 'ipsek', 'buyume'] : null };
  }
  /* E: elmas hesabı, G: kalıcı güçlendirmeler (Elmas.GUC) */
  function elmas(S, E, G) {
    const k = (S.yaz.length < 4 ? ['fil', 'sira', 'kapali'] : ['sira', 'fil', 'kapali']).find(g => !E.guc[g]); if (!k) return { k: 'bekle', y: 'Kalıcıların hepsini almışsın, kanka. Kalanı bozulan baskıyı kurtarmaya sakla.' };
    const [isim, f] = G[k], neden = { fil: 'Her kiloda ucuzluk demek, sonsuza kadar sürer.', sira: 'Makine başına bir iş fazla bekler, gece boş durmazlar.', kapali: 'Uyurken daha çok kazanırsın.' }[k];
    return E.n >= f ? { k: 'al', y: `“${isim}” al. ${neden}`, git: ['Elmaslara git', 'elmas'] } : { k: 'bekle', y: `Ufak şeylere harcama. “${isim}” için ${f - E.n} elmas daha biriktir. ${neden}` };
  }
  function sus(S) {
    if (S.kasa < 5000) return { k: 'bekle', y: 'Saat, tablo güzel de karın doyurmaz, kanka. Kasan toparlansın, sonra süslersin.' };
    return S.esya.kahve ? { k: '', y: 'Para kazandırmaz ama keyif verir. Kahve makinen de var, gerisi gönlüne kalmış.' } : { k: '', y: 'Para kazandırmaz, baştan söyleyeyim. Ama alacaksan kahve makinesi al, ben de gelir içerim.', git: ['Süslere bak', 'susle', 'oda'] };
  }
  const LAF = [
    'Dün gece on saatlik baskı yaptım, son katmanda elektrik gitti. Bir saat duvara baktım, kanka.', 'Annem hâlâ ne iş yaptığımı bilmiyor. Komşulara “plastik eritiyor” diyormuş.', 'Bir müşteri “aynısından ama farklı olsun” dedi. Üç gündür düşünüyorum.',
    'Makinelerime isim verdim: Şükran, Nazmi, bir de Küçük Nazmi. Küçük Nazmi hiç çalışmıyor.', 'Spagetti çıkan baskıyı atma, yılbaşında ağaca asıyorsun. Kimse anlamıyor.', 'Geçen gün rüyamda ilk katman tutmadı. Terleyerek uyandım.',
    'Tablayı silmeden baskı başlatan adamla dost olunmaz. Sen siliyorsun, değil mi?', 'Bir ara kahvaltılık bastım: tabak, bardak, yumurtalık. Yumurtayı da basacaktım, olmadı.', 'Kargocu beni her sabah “Yine mi sen?” diye karşılıyor. Adamla kardeş olduk.', 'Mağazanı açarsan tabelanı ben basarım, kanka. Para mara istemem.',
  ];
  const sohbet = S => ({ k: '', y: LAF[S.faruk.laf++ % LAF.length] });
  /* Kendi ürünü: etikete ne yazsın. Tahmin müşterinin gözüyle yapılır, çok pahalı ya da çok ucuz demez */
  function urunfiyat(S, p) {
    const f = U.enFiyat(S, p), T = U.TUR[p.t], ad = T.ad.toLocaleLowerCase('tr'), kar = x => (x - U.maliyet(p.t)) * U.gunluk(S, p, x, true), fark = kar(f) - kar(p.fiyat), ind = U.satan(S, p.t).find(i => S.raf.rakip[i].ind?.t === p.t && S.t < S.raf.rakip[i].ind.son), ek = ind != null ? ` ${U.RAKIP[ind].ad} indirimde, uzun sürmez.` : '';
    if (fark < Math.max(5, kar(f) * .04)) return { k: '', f: p.fiyat, y: `${tl(p.fiyat)} tam yerinde, kanka. Elleme.${ek}` };
    return { k: 'yap', f, y: (f > p.fiyat ? `Çok ucuza veriyorsun, kanka. Bu ${ad} ${tl(f)} eder.` : `Biraz pahalı kalmış, ${ad} rafta bekler. ${tl(f)} yap, daha çok satılır.`) + ` Günde ${tl(fark)} fark eder.${ek}` };
  }
  /* Ürünler, Ar-Ge ve rakipler için tek soru: şimdi neye para vereyim? */
  function urun(S) {
    const R = S.raf, git = b => ['Göster', 'urunac', b]; if (!U.acikMi(S)) return { k: 'bekle', y: `Önce ${U.AC} sipariş teslim et, kanka. Elin alışsın, sonra kendi ürününü satarsın.` };
    if (!R.L.length) return { k: 'yap', y: 'Rafın bomboş, kanka! Bir ürün seç, koy. Sen siparişle uğraşırken o kendi satılır.', git: git('raf') };
    const sik = R.L.find(p => U.eski(S, p) > .1 || p.belli && p.tut < 1); if (sik && S.kasa > U.yenileBedel(S) * 3) return { k: 'yap', y: `${U.TUR[sik.t].ad} artık satmıyor, kanka. Modeli yenile, şansın baştan denenir.`, git: ['Ürüne bak', 'urun', sik.id] };
    if (R.L.length < U.yer(S) && U.acik(S).length) return { k: 'yap', y: `Rafında boş yer var. ${U.TUR[U.acik(S).pop()].ad} koy, iki ayrı müşteriye satarsın.`, git: git('raf') };
    const kotu = R.L.map(p => ({ p, c: urunfiyat(S, p) })).find(x => x.c.k); if (kotu) return { ...kotu.c, git: ['Fiyatına bak', 'urun', kotu.p.id] };
    if (R.is) return { k: 'bekle', y: `${U.AR[R.is.d].ad} araştırman sürüyor. Bitsin, sonrakini konuşuruz.` };
    const D = Object.keys(U.AR).filter(d => R.ar[d] < U.AR[d].enCok); if (!D.length) return { k: '', y: 'Ar-Ge’de yapılacak iş kalmadı, kanka. Bana da öğret.' };
    const d = R.L.length >= U.yer(S) && D.length > 1 ? D.filter(d => d !== 'model').sort((a, b) => U.arTL(S, a) - U.arTL(S, b))[0] : D.includes('model') ? 'model' : D.sort((a, b) => U.arTL(S, a) - U.arTL(S, b))[0], b = U.arTL(S, d);
    if (S.kasa < b * 2.5) return { k: 'bekle', y: `Sıradaki araştırman “${U.AR[d].ad}” olsun ama ${tl(b)} istiyor. Kasanda ${tl(b * 2.5)} birikince başla, dara düşme.` };
    return { k: 'al', y: `“${U.AR[d].ad}” araştırmasını başlat, ${tl(b)}. ${d === 'model' ? 'Yeni ürün, yeni müşteri demek.' : d === 'kalite' ? 'Güzel ürün pahalıya gider.' : d === 'marka' ? 'Seni tanıyan çoğalsın.' : 'Makineler daha çabuk boşalır.'}`, git: git('arge') };
  }
  /* ---- Mağaza ve sözleşme ---- */
  const enTutan = (S, s) => Z.vitrinler(S).sort((a, b) => Z.SEMT[s].sever[b] - Z.SEMT[s].sever[a])[0], tutan = (S, s) => U.TUR[enTutan(S, s)].ad.toLocaleLowerCase('tr');
  function dukkanac(S, s) { const n = Z.SEMT[s].sever[enTutan(S, s)], y = U.TUR[enTutan(S, s)].ad; return S.kasa < Z.bedel(S, s) ? { k: 'bekle', y: `Paran daha yetmiyor, kanka. Yetince vitrine ${tutan(S, s)} koy.` } : { k: 'al', y: `Aç, kanka! ${n > 1 ? `${y} burada iş yapar, vitrine onu koy.` : `Elindekilerden en iyisi ${tutan(S, s)}. Ar-Ge’den yeni model açınca vitrini yine değiştirirsin.`}` }; }
  function dukkan(S, s) {
    const d = Z.dukkan(S, s), iyi = enTutan(S, s), b = Z.sevTL(S, d); if (!d.mud) { const L = d.aday, e = L.map((a, i) => [Z.net(S, { ...d, mud: { ...a, gir: a.tip === 'hevesli' ? S.t - 168 * 3 : S.t } }), i]).sort((x, y) => y[0] - x[0])[0][1]; return { k: 'al', y: `${L[e].ad} olsun, kanka. Bu mağazada en çok o bırakır.` }; }
    if (iyi !== d.v && Z.SEMT[s].sever[iyi] > Z.SEMT[s].sever[d.v]) return { k: 'yap', y: `Vitrine ${tutan(S, s)} koy. Bu semtin insanı ona bayılır.` };
    if (d.sev >= Z.SEV) return { k: '', y: 'Bu mağazaya diyecek lafım yok, tıkır tıkır.' }; const gun = Math.ceil(b / (Z.satis(S, { ...d, sev: d.sev + 1 }) - Z.satis(S, d)));
    return S.kasa < b ? { k: 'bekle', y: `Büyütmeye ${tl(b - S.kasa)} eksiğin var. Büyütürsen parasını ${gun} günde çıkarır.` } : { k: 'al', y: `Büyüt, kanka. Parasını ${gun} günde çıkarır, sonrası kâr.` };
  }
  function teklif(S) { const z = S.soz.teklif, h = Z.sozHesap(S, z), paz = z.paz ? '' : ' Ama önce azıcık pazarlık et, küçük istersen kızmazlar.'; return h.yuk > 85 ? { k: 'alma', y: `Makinelerin buna yetmez, ${tl(h.ceza)} ceza ödersin. Geri çevir, yenisi gelir.` } : { k: 'al', y: `Al, kanka! Makinelerinin %${h.yuk} kadarını doldurur, bitince ${tl(h.prim)} de prim var.${paz}` }; }
  const KONU = [['urun', 'Ürünüm nasıl gidiyor?'], ['makine', 'Yazıcı alayım mı?'], ['filament', 'Filament alayım mı?'], ['hangi', 'Hangi işi basayım?'], ['yer', 'Yerimi büyüteyim mi?'], ['calisan', 'Çalışan alayım mı?'], ['donanim', 'Ne ekipman alayım?'], ['kredi', 'Kredi çekeyim mi?'], ['elmas', 'Elmasla ne alayım?'], ['sus', 'Süs eşyası alayım mı?'], ['gidis', 'Nasıl gidiyorum?'], ['sohbet', 'Ne var ne yok?']];
  const selam = S => { const s = M.saat(S), a = S.ben?.ad && S.ben.ad !== 'Patron' ? S.ben.ad : 'kanka'; return s >= 21 || s < 6 ? `Bu saatte ayakta mısın, ${a}? Ben de makine bekliyorum. Söyle.` : s < 12 ? `Günaydın, ${a}! Çay yeni demlendi. Ne soracaksın?` : `Hoş geldin, ${a}. Otur şöyle, dökül bakalım.`; };
  function sor(S, konu, a, b) { return { makine, filament, hangi, yer, calisan, gidis, sus, sohbet, urun, urunfiyat, yazici, siparis, elmas, kredi, donanim, vazife, dukkan, dukkanac, teklif }[konu](S, a, b); }

  const api = { KARAR, KONU, selam, sor, yaziciFirsat, filFirsat, enIyiFil, daha, hafta };
  if (node) module.exports = api; else kok.Faruk = api;
})(typeof window !== 'undefined' ? window : globalThis);
