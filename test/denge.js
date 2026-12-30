/* Oyunu bilgisayara oynatır: node test/denge.js [oyun sayısı] [yavas|normal|hizli|akilli] [kolay|orta|zor] */
const M = require('../motor.js'), H = require('../hikaye.js'), L = require('../elmas.js'), F = require('../faruk.js'), U = require('../urun.js'), Z = require('../zincir.js'), N = +process.argv[2] || 200;
const ALIS = [4, 9, 12, 12, 15, 15, 15, 15, 15, 15, 15];   // sıradaki yazıcı modelleri
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* Kendi ürünleri: rafı doldurur, tutmayanı yeniler, parası bollaşınca Ar-Ge yapar. URUN=0 ile kapanır */
function urunBot(S, not) {
  if (process.env.URUN === '0') return; const R = S.raf; while (U.adimAl(S)) not('adım ' + R.adim);
  if (U.acikMi(S) && R.L.length < U.yer(S)) { const t = U.acik(S).pop(); if (t) { U.yeniUrun(S, t, R.moda.renk); not('ürün ' + R.L.length); } }
  if (R.L.length && S.kasa > 700 && !U.plaSec(S, 400)) M.filamentAl(S, 'esun', 1);
  for (const p of R.L) if ((p.belli && p.tut < 1 || U.eski(S, p) > .2) && S.kasa > 6000) U.yenile(S, p.id);
  if (!R.is) { const d = Object.keys(U.AR).filter(d => R.ar[d] < U.AR[d].enCok).sort((a, b) => U.arTL(S, a) * (a === 'sanayi' ? 1.5 : 1) - U.arTL(S, b) * (b === 'sanayi' ? 1.5 : 1))[0], T = d && U.arTL(S, d); if (d && S.kasa > T * (+process.env.ARGE || (S.yaz.length < 2 ? 5 : 4)) + 1000) U.arBasla(S, d); }
}
/* Mağaza zinciri ve sözleşmeler. ZINCIR=1 ilk mağazadan sonra 10 mağazaya kadar oynar, SOZ=0 sözleşmeyi, SOK=0 elle sökmeyi kapatır (SOK: temiz sökülen pay, 0,7 gibi) */
const ZINCIR = +process.env.ZINCIR || 0, SOZ = process.env.SOZ !== '0', SOK = +(process.env.SOK ?? .6), ADLAR = ['Ali', 'Ece', 'Can', 'Su', 'Efe', 'Naz', 'Ada', 'Mert', 'Oya', 'Kaan', 'Ayla', 'Umut', 'Lale', 'Cem', 'Derya', 'Bora'];
function zincirBot(S, not, r, say) {
  if (S.sok.L.length) { const L = S.sok.L.map(() => r() < SOK); say.sok += Z.sokBitir(S, L).tl; }
  if (SOZ && S.soz.teklif) { const h = Z.sozHesap(S, S.soz.teklif); if (h.yuk < 75 && !Z.sozAl(S)) say.soz++; else Z.sozRet(S); }
  if (S.zincir.olay) { Z.cevapla(S, r() < .5 ? 0 : 1); say.olay++; }
  for (const d of S.zincir.L) {
    if (!d.mud && S.kasa > Z.MUDUR_TL * 2) { Z.adaylar(S, d.s, ADLAR); Z.mudurAl(S, d.s, Math.floor(r() * 3)); }
    if (d.belli && Z.SEMT[d.s].sever[d.v] < 2) { const v = Z.vitrinler(S).filter(v => S.zincir.bil[d.s + ':' + v] == null); if (v.length) Z.vitrin(S, d.s, v[Math.floor(r() * v.length)]); }
    if (d.sev < Z.SEV && S.kasa > Z.sevTL(S, d) * 1.3 && Z.sevTL(S, d) < Z.enUcuz(S) * .5) Z.gelistir(S, d.s);
  }
  if (Z.say(S) && Z.say(S) < Z.HEDEF) { const s = Z.SEMT.map((_, s) => s).filter(s => !Z.dukkan(S, s)).sort((a, b) => Z.bedel(S, a) - Z.bedel(S, b))[0]; if (S.kasa > Z.bedel(S, s) + 5000) { Z.ac(S, s, Z.vitrinler(S)[Math.floor(r() * Z.vitrinler(S).length)]); not(Z.say(S) + '. mağaza'); say.net[Z.say(S)] = Math.round(Z.toplamNet(S)); } }
}
let krediSay = 0; const krediOl = {};
function oyna(tohum, tarz) {
  M.tohum(rng(tohum)); U.tohum(rng(tohum + 999)); Z.tohum(rng(tohum + 1999)); const zr = rng(tohum + 2999), say = { sok: 0, soz: 0, olay: 0, sozB: 0, sozK: 0, net: {}, cozdu: 0 }; const S = Z.tamamla(H.tamamla(U.tamamla(M.yeni(process.argv[4])))), ilkKasa = S.kasa, iz = {}; let promo = 0, sahne = 0, gorev = 0, arge = 0, urunTL = 0, arama = 0, ilk = 0, sorun = [0, 0], tikla = 0, enaz = S.kasa, sn = 0; const E = L.hesap(), HARCA = +process.argv[7] || 0, elK = {}, el = (k, n) => { elK[k] = (elK[k] || 0) + n; };   // 7. değer: 1 ise kazandığı elması harcar
  const not = k => { iz[k] = iz[k] || [M.gun(S), S.bitenIs, Math.round(sn / 6) / 10]; };
  const ARA = +process.argv[6] || 1; let sonBak = 0;   // 6. değer: oyuncu kaç oyun saatinde bir bakıyor (insan gibi)
  const VEKIL = +process.argv[8] || 0;   // 8. değer 1 ise 10. günden sonra sıradan siparişleri arkadaşı alır, oyuncu sadece kalanlara bakar
  while (S.t < 24 * 700) {
    const dt = .5, ol = M.adim(S, dt); for (const e of U.tik(S, dt, ol)) if (e.tip === 'arge') { arge++; if (!iz.arge1) not('arge1'); if (e.d === 'kalite') not('kalite ' + e.sev); } else if (e.tip === 'satti') urunTL += e.tl; else if (e.tip === 'sira') not('sıra ' + e.s); sn += dt * (M.gece(S) ? 1 : 2) / M.TEMPO; for (const e of H.tik(S, ol)) if (e.tip === 'gorev') { gorev++; el('gorev', L.ver(E, L.KAZAN.gorev)); } else { sahne++; const c = H.BUL[e.id].sec, u = c.map((_, i) => i).filter(i => H.olurMu(S, c[i])); H.secim(S, e.id === 'kredi1' ? 0 : /^vekil/.test(e.id) ? 1 - Math.min(1, VEKIL) : u[Math.floor(tohum % 7 / 7 * u.length)]); if (VEKIL && S.vekil.acik) S.vekil.tarz = process.argv[9] || 'acele'; } enaz = Math.min(enaz, S.kasa);
    for (const e of ol) if (e.tip === 'rapor' && e.rapor.kredi) krediOl[e.rapor.kredi.tip] = (krediOl[e.rapor.kredi.tip] || 0) + 1;
    for (const e of ol) if (e.tip === 'bitti') for (const [k, n] of L.teslim(E, S, e)) el(k, n); el('ilk', L.ilkler(E, S).length * L.KAZAN.ilk);
    if (HARCA) {
      S.guc = E.guc; for (const k of ['fil', 'sira']) if (!E.guc[k] && L.harca(E, L.GUC[k][1])) E.guc[k] = 1;
      if (E.guc.sira) { if (S.kasa < 1000 && S.elTL !== Math.floor(S.t / 168) && L.harca(E, L.ANLIK.tl)) { S.elTL = Math.floor(S.t / 168); M.ode(S, 300); } S.yaz.forEach((y, i) => { if (y.is && y.is.bozuk && L.harca(E, L.ANLIK.kurtar)) M.kurtar(S, i); else if (y.is && !y.is.sorun && !y.is.bozuk && S.sip.length + y.sira.length > 1 && y.is.kalan > 6 && L.harca(E, M.bitirBedel(y.is))) M.bitir(S, i); }); }
    }
    for (const e of ol) if (e.tip === 'sorun') sorun[M.gun(S) <= 30 ? 0 : 1]++; else if (e.tip === 'bitti' && e.o.marka) promo++; else if (e.tip === 'cagri') { arama++; ilk = ilk || M.gun(S); M.cagriAc(S, true); }
    for (const e of Z.tik(S, dt, ol)) if (e.tip === 'sozbitti') say.sozB++; else if (e.tip === 'sozkacti') say.sozK++; else if (e.tip === 'cozdu') say.cozdu++;
    urunBot(S, not); zincirBot(S, not, zr, say); if (Z.say(S) >= Z.HEDEF) break;
    if (Math.round(S.t * 2) % 2 || S.t - sonBak < ARA) continue; sonBak = S.t;
    S.yaz.forEach((y, i) => { if (y.is && y.is.sorun) { M.duzelt(S, i); tikla++; } else if (y.is && y.is.bozuk) { if (M.tekrar(S, i)) { M.filamentAl(S, y.is.fil, 2); M.tekrar(S, i); } tikla++; } if (y.saat > 150 && S.kasa > 1500) M.bakim(S, i); });
    S.yaz.forEach((y, i) => {
      if (y.is && y.sira.length >= 1) return;
      let en = null;
      for (const o of S.sip) if (M.yapabilir(o, y) && !(S.vekil.acik && M.vekilAlir(S, o))) for (const h of tarz === 'akilli' ? [o.acele || o.saat < 5 ? 'hizli' : o.zor >= 16 || S.sip.length < 3 ? 'yavas' : 'normal'] : [tarz]) {
        const f = M.varsayilanFil(S, o), c = M.hesap(S, o, y, h, f); if (c.gec) continue;
        const d = (c.sans / 100 * c.gelir - c.filTL / (c.sans / 100)) / (c.sure / (c.sans / 100)); if (!en || d > en.d) en = { d, o, h, f };
      }
      if (en) { if (S.fil[en.f] < en.o.gram) M.filamentAl(S, en.f, Math.ceil(en.o.gram / 1000)); if (!M.basla(S, en.o.id, i, en.h, en.f)) tikla++; }
    });
    if (S.vekil.acik) for (const [f, g] of [['esun', 1200], ['filameon', 600]]) if (S.fil[f] < g && S.kasa > 1000 && (f === 'esun' || S.vekil.eksik === 'PETG')) M.filamentAl(S, f, 1); if (S.vekil.acik && S.vekil.eksik === 'TPU' && S.kasa > 3000) M.filamentAl(S, 'tpu', 1);
    const KR = +process.argv[11] || 0;   // 11. değer: 1 krediyi Faruk çek deyince çeker, 2 açıldığı an çeker
    if (KR && !S.kredi.borc && (KR === 2 || F.sor(S, 'kredi').k === 'al') && !M.krediAl(S)) krediSay++;
    const FAR = +process.argv[10] || 0;   // 10. değer: 1 yazıcı almadan önce Faruk'un indirimini sorar, 2 yazıcıyı ve büyümeyi tamamen Faruk'a bırakır
    if (FAR === 2) {
      const m = S.yaz.length < M.MAGAZA.makine && F.sor(S, 'makine'), y = F.sor(S, 'yer');
      if (m && m.k === 'al' && !M.satinAl(S, m.git[2])) not(`${S.yaz.length}. yazıcı`); else if (S.alan < M.ALAN.length - 1 && y.k === 'al' && !M.buyut(S)) not(M.ALAN[S.alan].ad);
      if (S.yaz.length >= M.MAGAZA.makine && !Z.say(S) && S.kasa >= M.magazaBedel(S) + 2000 && !Z.ac(S, 0, 'anahtarlik')) { not('mağaza'); if (!ZINCIR) break; } if (M.gun(S) === 31) not('30 gün'); continue;
    }
    if (FAR && S.yaz.length < M.MAGAZA.makine) F.sor(S, 'yazici', ALIS[S.yaz.length - 1]);
    if (+process.argv[12] && S.yaz.length > 1) { const c = F.sor(S, 'donanim'); if (c.k === 'al') { const k = Object.keys(M.DONANIM).find(k => c.y.includes(M.DONANIM[k].ad)); if (!M.donanimAl(S, k)) not('ekipman ' + Object.keys(S.donanim).length); } }   // 12. değer: 1 ise Faruk al deyince ekipman alır
    const n = S.yaz.length, bekle = n < M.MAGAZA.makine && n < M.ALAN[S.alan].yer; if (+process.argv[5] && n >= M.EKIP.makine * M.isci(S) - 1 && S.kasa > 6000 && M.isci(S) < M.EKIP.yer[S.alan]) { if (!M.iseAl(S, H.aday(S)) && process.argv[13]) M.vazifeVer(S, M.isci(S) - 1, process.argv[13]); }   // 13. değer: işe alınanın görevi
    if (n >= M.MAGAZA.makine && !Z.say(S) && S.kasa >= M.magazaBedel(S) + 2000 && !Z.ac(S, 0, 'anahtarlik')) { not('mağaza'); if (!ZINCIR) break; }  // mağaza
    if (n >= M.ALAN[S.alan].yer) { if (S.alan < M.ALAN.length - 1 && S.kasa >= M.ALAN[S.alan + 1].bedel + 2000) { M.buyut(S); not(M.ALAN[S.alan].ad); } }
    else if (n < M.MAGAZA.makine && S.kasa >= M.yaziciFiyat(S, ALIS[n - 1]) + 1500) { M.satinAl(S, ALIS[n - 1]); not(`${n + 1}. yazıcı`); }
    if (M.gun(S) === 31) not('30 gün');
  }
  const T = S.top, fark = ilkKasa + T.gelir - T.elektrik - T.kira - T.maas - T.bakim - T.alis - T.yatirim + T.kredi - T.faiz - S.kasa; if (Math.abs(fark) > .5) throw new Error('Defter kasayla tutmuyor: ' + fark);
  return { say, gel: T.gelir, arge, urunPay: urunTL / S.top.gelir, elK, hafSay: M.gun(S) / 7, sahne, gorev, hafta: arama / Math.max(1, (M.gun(S) - ilk) / 7), promo, iz, sorun, tikla, enaz, bozulan: S.bozulan, biten: S.bitenIs };
}
const ort = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const tarz of process.argv[3] ? [process.argv[3]] : ['yavas', 'normal', 'hizli', 'akilli']) {
  const R = Array.from({ length: N }, (_, i) => oyna(i + 1, tarz)), bitti = R.filter(r => r.iz['mağaza']);
  console.log(`\n${tarz}: ${bitti.length}/${N} mağazaya ulaştı, en düşük kasa ${Math.min(...R.map(r => r.enaz)).toFixed(0)}, bozulma %${(100 * R.reduce((s, r) => s + r.bozulan, 0) / R.reduce((s, r) => s + r.biten + r.bozulan, 0)).toFixed(0)}, ilk ay sorun ${ort(R.map(r => r.sorun[0]))}, sonra ${ort(R.map(r => r.sorun[1]))}, promosyon ${ort(R.map(r => r.promo))}, haftada arama ${ort(R.map(r => r.hafta)).toFixed(1)}, ürünün payı %${Math.round(100 * ort(R.map(r => r.urunPay)))}, dokunuş ${ort(R.map(r => r.tikla))}, sahne ${ort(R.map(r => r.sahne))}, görev ${ort(R.map(r => r.gorev))}`);
  if (krediSay) console.log('   kredi', krediSay, JSON.stringify(krediOl));
  console.log('   haftada elmas', ['erken', 'zor', 'seri', 'gorev', 'ilk'].map(k => k + ' ' + (R.reduce((s, r) => s + (r.elK[k] || 0) / r.hafSay, 0) / N).toFixed(1)).join(', '));
  { const o = k => ort(R.map(r => r.say[k])); console.log(`   sözleşme alınan ${o('soz')}, biten ${o('sozB')}, yetişmeyen ${o('sozK')}; sökme primi gelirin %${(100 * ort(R.map(r => r.say.sok / r.gel))).toFixed(1)}; mağaza olayı ${o('olay')}, müdür çözdü ${o('cozdu')}; günlük net ${JSON.stringify(R[0].say.net)}`); }
  for (const k of ['2. yazıcı', 'Geniş oda', '4. yazıcı', '30 gün', '2. atölye', '8. yazıcı', '3. atölye', '10. yazıcı', '4. atölye', 'mağaza', '2. mağaza', '3. mağaza', '4. mağaza', '5. mağaza', '6. mağaza', '7. mağaza', '8. mağaza', '9. mağaza', '10. mağaza', 'sıra 3', 'sıra 2', 'sıra 1', 'arge1', 'ürün 1', 'ürün 3', 'ürün 5', 'kalite 2', 'kalite 4', 'kalite 6', 'kalite 8', 'kalite 10', ...[1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 25].map(i => 'adım ' + i)]) { const v = R.map(r => r.iz[k]).filter(Boolean); if (v.length) console.log('  ', k.padEnd(10), 'gün', ort(v.map(x => x[0])), 'sipariş', ort(v.map(x => x[1])), 'dakika', ort(v.map(x => x[2]))); }
}
