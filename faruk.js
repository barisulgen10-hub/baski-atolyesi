/* Faruk: yan komşu ve dost. Bir şey almadan önce ona danışılır; cevabı hazır laf değil, oyunun o anki durumundan çıkar. window.Faruk
   Her cevap: { k: 'al' | 'bekle' | 'alma' | '', y: ne der, git: [tuş yazısı, dokunuş, değer, ek veri] }. Ekrandan bağımsızdır. */
(function (kok) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, M = node ? require('./motor.js') : kok.Motor;
  const YER = ['Toptancı Sami', 'Makineci Nuri', 'Depocu Levent', 'Çarşıdaki Sevim Abla', 'Eski patronum Orhan'];
  const KARAR = { al: 'Al derim', bekle: 'Bekle derim', alma: 'Alma derim', yap: 'Böyle yap' };
  const sayi = n => Math.round(n).toLocaleString('tr-TR'), tl = n => sayi(n) + ' TL', kg = g => (Math.ceil(g / 100) / 10).toFixed(1).replace('.', ',').replace(',0', '') + ' kg';
  const hafta = S => Math.floor((M.gun(S) - 1) / 7), haftaSonu = S => (hafta(S) + 1) * 7 * 24, kalanGun = S => (haftaSonu(S) - S.t) / 24;
  const RAF = M.MODELLER.filter(m => !m.gizli), ad = m => m.ad, MAAS = S => M.maasi(S) * M.isci(S);
  /* Haftalık zar: aynı hafta içinde aynı soruya aynı cevap gelir, ne kadar sorulsa değişmez */
  const zar = (S, a) => { let h = S.faruk.toh + hafta(S) * 7919 + a * 104729 | 0; h = Math.imul(h ^ h >>> 15, 0x9E3779B1); h = Math.imul(h ^ h >>> 13, 0x85EBCA6B); return ((h ^ h >>> 16) >>> 0) % 1000; };

  /* Fırsatlar: Faruk söyleyince geçerli olur, hafta sonuna kadar sürer. Yazıcıda tek makinelik. */
  function yaziciFirsat(S, m) {
    const v = S.faruk.yaz[m.id]; if (v && S.t < v.son) return v; const z = zar(S, m.id + 1); if (z >= 300 || S.faruk.alinan[m.id] === hafta(S)) return null;
    return S.faruk.yaz[m.id] = { y: 5 + z % 5 + (S.faruk.dost ? 2 : 0), son: haftaSonu(S), yer: YER[z % YER.length] };
  }
  function filFirsat(S, tur) {
    const L = Object.keys(M.FILAMENT).filter(f => M.FILAMENT[f].tur === tur), z = zar(S, 100 + tur.length * 7 + tur.charCodeAt(0)), f = L[z % L.length], v = S.faruk.fil[f];
    return { f, ...(v && S.t < v.son ? v : S.faruk.fil[f] = { y: 10 + (S.faruk.dost ? 3 : 0), son: haftaSonu(S), yer: YER[z % 3 ? 0 : 2] }) };
  }

  /* ---- Yazıcı ---- */
  const kapsar = (a, b) => a.fiyat < b.fiyat && a.hata <= b.hata && a.sure <= b.sure && a.renkli >= b.renkli && a.buyuk >= b.buyuk;
  const daha = m => RAF.filter(a => kapsar(a, m)).sort((a, b) => a.sure - b.sure || a.fiyat - b.fiyat)[0];
  const bos = S => S.yaz.filter(y => !y.is).length, basilamaz = (S, m) => S.sip.filter(o => !S.yaz.some(y => M.yapabilir(o, y)) && (!m || M.yapabilir(o, { m: m.id })));
  function huy(m) {   // makinenin huyu, oyundaki değerlerinden
    const h = m.sure <= .6 ? `Uçak gibi: A1 Combo 10 saatte ne basıyorsa bu ${Math.round(10 * m.sure / .95)} saatte bitirir.` : m.sure <= .75 ? 'Çok hızlı makinedir, siparişi bekletmez.' : m.sure <= .85 ? 'A1 Combo’dan hızlıdır, eli de düzgündür.' : m.sure <= .95 ? 'Ne çok hızlı ne yavaş, işini görür.' : 'Yavaştır ama ucuzdur, idare eder.';
    const e = m.buyuk && m.renkli ? 'Tablası büyük, çok renkli de basar; kask gelse geri çevirmezsin.' : m.buyuk ? 'Tablası büyük, kask bile basar ama tek renktir.' : m.renkli ? 'Çok renkli işi de basar.' : 'Yalnız tek renk basar, renkli sipariş gelirse bakakalırsın.';
    return h + ' ' + e + (m.hata <= 2 ? ' Kolay kolay da hata yapmaz.' : m.hata >= 7 ? ' Bir de nazlıdır, arada bozar.' : '');
  }
  const firsatSoz = (v, n) => ` Bu arada ${v.yer} bunu %${v.y} ucuza veriyor, ${tl(n)}. Pazar gecesine kadar tutar, selamımı söyle.`;
  function yazici(S, id) {
    const m = M.MODELLER[id], iyi = daha(m), yer = S.yaz.length < M.ALAN[S.alan].yer, b = bos(S);
    if (iyi) { const v = yaziciFirsat(S, iyi); return { k: 'alma', y: `Kanka, bunu alma. ${ad(iyi)} hem ${tl(m.fiyat - iyi.fiyat)} daha ucuz hem bundan aşağı kalmaz.` + (v ? ` Üstelik ${v.yer} onu %${v.y} indirimle veriyor.` : ''), git: [`${ad(iyi)} nasıl?`, 'yaziciya-bak', iyi.id] }; }
    const v = yaziciFirsat(S, m), f = M.yaziciFiyat(S, id), ek = v ? firsatSoz(v, f) : '', kal = S.kasa - f, ister = basilamaz(S, m).length;
    if (!yer) return { k: 'bekle', y: `Güzel makine ama koyacak yerin yok, kanka. Önce yerini büyüt.${ek}`, git: ['Yerimi büyüteyim', 'ipsek', 'buyume'] };
    if (!ister && b && S.sip.length < b) return { k: 'bekle', y: `Şu an gerek yok, kanka. ${b === 1 ? 'Bir makinen' : b + ' makinen'} boş duruyor, önce ona iş bul.${ek}` };
    if (kal < 0) return { k: 'bekle', y: `${huy(m)} Sana ${tl(-kal)} daha lazım, biriktirmeye bak.${ek}` };
    if (kalanGun(S) < 2 && kal < MAAS(S)) return { k: 'bekle', y: `Alırsın almasına da hafta sonu ${tl(MAAS(S))} maaş var, kasanda ${tl(kal)} kalıyor. İki gün sabret, kanka.${ek}` };
    return { k: 'al', y: huy(m) + (ister ? ` Listende bunu bekleyen ${ister} iş de var.` : '') + (ek || ' Fiyatı her yerde aynı, boşuna dolaşma.') };
  }
  /* Hangi makineyi alayım? Paraya yeten, benzerinden aşağı kalmayanların en verimlisi */
  function makine(S) {
    const a = M.ALAN[S.alan + 1], b = bos(S);
    if (S.yaz.length >= M.ALAN[S.alan].yer) return a ? { k: 'bekle', y: `Makineyi konuşuruz da koyacak yerin kalmadı, kanka. Önce ${a.ad.toLocaleLowerCase('tr')} lazım.`, git: ['Yerimi büyüteyim', 'ipsek', 'buyume'] } : { k: 'alma', y: 'On iki makinen var, kanka. Benim bütün sokakta o kadar tanıdığım yok. Yer de bitti zaten.' };
    const eksik = basilamaz(S), uy = RAF.filter(m => !daha(m)), puan = m => m.sure * (1 + m.hata / 50) * (m.renkli ? 1 : 1.12), ister = m => eksik.filter(o => M.yapabilir(o, { m: m.id })).length;
    if (!eksik.length && b && S.sip.length < b) return { k: 'bekle', y: `Yeni makineye gerek yok, kanka. ${b === 1 ? 'Bir makinen' : b + ' makinen'} zaten boş duruyor. Önce siparişi çoğalt, puanını yükselt.` };
    const alir = uy.filter(m => M.yaziciFiyat(S, m.id) <= S.kasa).sort((x, y) => ister(y) - ister(x) || puan(x) - puan(y))[0];
    if (alir) { const c = yazici(S, alir.id); return { ...c, y: `Bu paraya ${ad(alir)} derim. ` + c.y, git: ['Makineyi göster', 'yaziciya-bak', alir.id] }; }
    const h = uy.sort((x, y) => x.fiyat - y.fiyat)[0], v = yaziciFirsat(S, h), f = M.yaziciFiyat(S, h.id);
    if (f <= S.kasa) return { ...yazici(S, h.id), y: `Bu paraya ${ad(h)} derim. ` + yazici(S, h.id).y, git: ['Makineyi göster', 'yaziciya-bak', h.id] };   // indirimle parası yetti
    return { k: 'bekle', y: `Kasan henüz yetmiyor, kanka. Hedefin ${ad(h)} olsun: ${huy(h)} ${tl(f - S.kasa)} daha biriktir.` + (v ? firsatSoz(v, f) : ''), git: ['Hedefime bakayım', 'yaziciya-bak', h.id] };
  }

  /* ---- Filament ---- */
  /* Sınıfa göre en çok bırakan: müşteri, sınıfının sınırına kadar öder */
  const enIyiFil = (tur, sinif) => Object.keys(M.FILAMENT).filter(f => M.FILAMENT[f].tur === tur).sort((a, b) => deger(b, sinif) - deger(a, sinif))[0];
  const deger = (f, s) => { const F = M.FILAMENT[f]; return M.birim({ tur: F.tur, sinif: s }, f) * 1000 - F.fiyat + F.bonus * 25; };
  function filament(S, tur) {
    const G = {}, sin = {}; for (const o of S.sip) if (S.yaz.some(y => M.yapabilir(o, y))) { G[o.tur] = (G[o.tur] || 0) + o.gram; sin[o.tur] = Math.max(sin[o.tur] || 0, o.sinif || 0); }
    const stok = t => Object.keys(M.FILAMENT).filter(f => M.FILAMENT[f].tur === t).reduce((a, f) => a + S.fil[f], 0), T = tur ? [tur] : ['PLA', 'PETG', 'ABS', 'TPU'], az = T.filter(t => (G[t] || 0) > stok(t)).sort((a, b) => G[b] - G[a])[0], t = az || tur || 'PLA';
    const s = sin[t] || 0, v = filFirsat(S, t), ind = ` Bu hafta ${v.yer} ${M.FILAMENT[v.f].ad} satışını %${v.y} ucuzlattı, kilosu ${tl(M.filFiyat(S, v.f))}.`;
    if (!az && stok(t) >= 600) return { k: 'bekle', t, y: `Elinde ${kg(stok(t))} ${t} var, bekleyen işlere yeter. Boşuna para bağlama, kanka.${ind}`, git: [`İndirimliden 1 kg al`, 'fil-al', v.f, 1] };
    const f = enIyiFil(t, s), F = M.FILAMENT[f], isim = ['Standart', 'Kaliteli', 'Premium'][s];
    return { k: 'al', t, y: (az ? `Bekleyen işlere ${kg(G[t])} ${t} lazım, sende ${stok(t) >= 50 ? kg(stok(t)) + ' var' : 'hiç yok'}. ` : `${t} azalmış, kanka. `) + (t === 'ABS' || t === 'TPU' ? `${F.ad} iyidir, onu al.` : `${isim} işte en çok ${F.ad} kazandırır.` + (s ? '' : ' Pahalısını alma, standart müşteri farkını ödemez.')) + ind, git: [`${F.ad}, 1 kg al`, 'fil-al', f, 1], git2: v.f !== f ? [`İndirimliden 1 kg al`, 'fil-al', v.f, 1] : null };
  }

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
    const iyi = o.sinif ? enIyiFil(o.tur, o.sinif) : null, daha = iyi && M.birim(o, iyi) > M.birim(o, e.f) * 1.15 ? ` Bir de ${M.FILAMENT[iyi].ad} alsan bu müşteri çok daha fazla öder.` : '';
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
    const n = M.isci(S), once = (n - 1) * M.EKIP.makine, acik = S.yaz.length - once;
    if (n >= M.EKIP.yer[S.alan]) return { k: 'alma', y: S.alan < 3 ? 'Bu alana bir kişi daha sığmaz, birbirinize çarparsınız. Önce yerini büyüt.' : 'Ekibin tamam, kanka. Bir kişi daha gelse çay yetmez.' };
    if (acik < 3) return { k: 'bekle', y: `Erken, kanka. Haftada ${tl(M.maasi(S))} maaş alacak, bakacağı makine ${acik < 1 ? 'yok' : acik === 1 ? 'bir tane' : 'iki tane'}. Bakacağı makine en az üç olunca al.` };
    if (S.kasa < M.EKIP.bedel + M.maasi(S)) return { k: 'bekle', y: `Lazım sana biri ama kasan dar. ${tl(M.EKIP.bedel + M.maasi(S))} olsun, ilk maaşı da çıkar.` };
    return { k: 'al', y: `Al, kanka. ${acik >= 4 ? 'Dört' : 'Üç'} makineye bakar, sorunu çözer, sen de rahat edersin. Yanında biri olunca işler de %${M.EKIP.hiz * 100} erken biter.`, git: ['Çalışanlara git', 'calisan'] };
  }
  function gidis(S) {
    const d = S.rapor?.hafta, n = d ? M.net(d) : null, oran = M.teslimOrani(S), eksik = M.MAGAZA.makine - S.yaz.length, para = M.magazaBedel(S) - S.kasa, b = bos(S);
    if (S.magaza) return { k: '', y: 'Mağazan var artık, kanka. Ben hâlâ tezgâhın altındaki kutuları ayıklıyorum. Helal olsun.' };
    const hedef = eksik <= 0 && para <= 0 ? 'Mağaza için her şeyin tamam, ne bekliyorsun?' : `Mağazaya ${[eksik > 0 && eksik + ' makine', para > 0 && tl(para)].filter(Boolean).join(' ve ')} kaldı.`;
    const dert = eksik <= 0 && para <= 0 ? '' : oran < .75 ? `Derdin geç teslim: son işlerin %${Math.round((1 - oran) * 100)} kadarı gecikmiş. Sırayı kısa tut.` : S.kasa < MAAS(S) && kalanGun(S) < 3 ? `Hafta sonu ${tl(MAAS(S))} maaş var, kasana dikkat et.` : b > 1 && S.sip.length ? `${b} makinen boş, listede de iş var. Doldur şunları.` : S.yaz.some(y => y.saat > M.BAKIM_SAAT) ? 'Bir makinen bakım istiyor. Üşenme, 300 lira için baskı yakma.' : n != null && n < 0 ? `Geçen hafta ${tl(-n)} zarar yazmışsın. Çok bozulduysa hızı düşür.` : n != null ? `Geçen hafta net ${tl(n)} yapmışsın, fena değil.` : 'Daha yolun başındasın, acele etme.';
    return { k: '', y: `${hedef} ${dert}`.trim(), git: eksik <= 0 && para <= 0 ? ['Mağazaya bakayım', 'ipsek', 'buyume'] : null };
  }
  /* E: elmas hesabı, G: kalıcı güçlendirmeler (Elmas.GUC) */
  function elmas(S, E, G) {
    const k = (S.yaz.length < 4 ? ['fil', 'sira', 'kapali'] : ['sira', 'fil', 'kapali']).find(g => !E.guc[g]); if (!k) return { k: 'bekle', y: 'Kalıcıların hepsini almışsın, kanka. Kalanı bozulan baskıyı kurtarmaya sakla.' };
    const [isim, f] = G[k], neden = { fil: 'Her kiloda ucuzluk demek, sonsuza kadar sürer.', sira: 'Makine başına bir iş fazla bekler, gece boş durmazlar.', kapali: 'Uyurken daha çok kazanırsın.' }[k];
    return E.n >= f ? { k: 'al', y: `“${isim}” al. ${neden}`, git: ['Elmaslara git', 'elmas'] } : { k: 'bekle', y: `Ufak şeylere harcama. “${isim}” için ${f - E.n} elmas daha biriktir. ${neden}` };
  }
  function sus(S) {
    if (S.kasa < 5000) return { k: 'bekle', y: 'Halı, tablo güzel de karın doyurmaz, kanka. Kasan toparlansın, sonra süslersin.' };
    return S.esya.kahve ? { k: '', y: 'Para kazandırmaz ama keyif verir. Kahve makinen de var, gerisi gönlüne kalmış.' } : { k: '', y: 'Para kazandırmaz, baştan söyleyeyim. Ama alacaksan kahve makinesi al, ben de gelir içerim.', git: ['Süslere bak', 'susle', 'oda'] };
  }
  const LAF = [
    'Dün gece on saatlik baskı yaptım, son katmanda elektrik gitti. Bir saat duvara baktım, kanka.', 'Annem hâlâ ne iş yaptığımı bilmiyor. Komşulara “plastik eritiyor” diyormuş.', 'Bir müşteri “aynısından ama farklı olsun” dedi. Üç gündür düşünüyorum.',
    'Makinelerime isim verdim: Şükran, Nazmi, bir de Küçük Nazmi. Küçük Nazmi hiç çalışmıyor.', 'Spagetti çıkan baskıyı atma, yılbaşında ağaca asıyorsun. Kimse anlamıyor.', 'Geçen gün rüyamda ilk katman tutmadı. Terleyerek uyandım.',
    'Tablayı silmeden baskı başlatan adamla dost olunmaz. Sen siliyorsun, değil mi?', 'Bir ara kahvaltılık bastım: tabak, bardak, yumurtalık. Yumurtayı da basacaktım, olmadı.', 'Kargocu beni her sabah “Yine mi sen?” diye karşılıyor. Adamla kardeş olduk.', 'Mağazanı açarsan tabelanı ben basarım, kanka. Para mara istemem.',
  ];
  const sohbet = S => ({ k: '', y: LAF[S.faruk.laf++ % LAF.length] });
  const KONU = [['makine', 'Yazıcı alayım mı?'], ['filament', 'Filament alayım mı?'], ['hangi', 'Hangi işi basayım?'], ['yer', 'Yerimi büyüteyim mi?'], ['calisan', 'Çalışan alayım mı?'], ['elmas', 'Elmasla ne alayım?'], ['sus', 'Süs eşyası alayım mı?'], ['gidis', 'Nasıl gidiyorum?'], ['sohbet', 'Ne var ne yok?']];
  const selam = S => { const s = M.saat(S), a = S.ben?.ad && S.ben.ad !== 'Patron' ? S.ben.ad : 'kanka'; return s >= 21 || s < 6 ? `Bu saatte ayakta mısın, ${a}? Ben de makine bekliyorum. Söyle.` : s < 12 ? `Günaydın, ${a}! Çay yeni demlendi. Ne soracaksın?` : `Hoş geldin, ${a}. Otur şöyle, dökül bakalım.`; };
  function sor(S, konu, a, b) { return { makine, filament, hangi, yer, calisan, gidis, sus, sohbet, yazici, siparis, elmas }[konu](S, a, b); }

  const api = { KARAR, KONU, selam, sor, yaziciFirsat, filFirsat, enIyiFil, daha, hafta };
  if (node) module.exports = api; else kok.Faruk = api;
})(typeof window !== 'undefined' ? window : globalThis);
