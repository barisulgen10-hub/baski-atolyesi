/* Elmas: iyi oynayana verilen ikinci para, sahte market ve sahte reklam. Gerçek para, gerçek reklam, ağ bağlantısı yoktur. window.Elmas
   Hesap (ayar.el) oyunlar arasında ortaktır: yeni oyuna başlayınca elmas, güçlendirme ve özel kıyafet kaybolmaz. */
(function (kok) {
  'use strict';
  const KAZAN = { erken: 1, zor: 2, seri: 3, seriBoy: 10, gorev: 5, ilk: 10, reklam: 2, gunluk: [1, 2, 3, 4, 5] };
  const ILK = { yazici: ['2. yazıcın', S => S.yaz.length >= 2], calisan: ['ilk çalışanın', S => S.isci >= 2], oda: ['geniş odan', S => S.alan >= 1], puan: ['4,5 puanın', S => S.puan >= 4.5] };
  // Kalıcı güçlendirmeler: motor S.guc üstünden okur
  const GUC = { sira: ['Uzun sıra', 25, 'Her makinede 3 yerine 4 iş sırada bekler.'], kapali: ['Gece vardiyası', 30, 'Oyun kapalıyken 8 yerine 12 saat kazanırsın.'], fil: ['Toptancı dostu', 40, 'Bütün filamentler hep %5 ucuz olur.'] };
  const ANLIK = { yenile: 2, sure: 3, kurtar: 5, tanit: 8, tl: 10 };
  // Özel ürünler: giy, Kadro.GIY'deki sıra
  const OZEL = { smokin: { giy: 11, el: 30 }, uzay: { giy: 12, el: 40 }, neon: { giy: 13, el: 50 }, tabela: { esya: 'neon', el: 60 } };
  const PAKET = [{ ad: 'Bir avuç elmas', el: 20, tl: 49.99 }, { ad: 'Bir kutu elmas', el: 55, tl: 99.99 }, { ad: 'Bir kasa elmas', el: 120, tl: 199.99 }], CUZDAN = 200, REKLAM_GUN = 3, REKLAM_SN = 3;
  // Kazanç ekranındaki varsayımlar: fiyatın içindeki KDV, Apple'ın küçük geliştirici payı, bir reklam izlemesinin getirisi
  const KDV = .2, APPLE = .15, REKLAM_TL = .1;

  const gun = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hafta = (d = new Date()) => { const p = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7); return gun(p); };
  const hesap = e => ({ n: 0, seri: 0, ilk: {}, guc: {}, giy: [], esya: {}, gun: '', gunSeri: 0, hafta: '', harcanan: 0, rekGun: '', rek: 0, satis: 0, adet: 0, izle: 0, toplam: 0, ...e });
  const ver = (E, n) => { E.n += n; E.toplam += n; return n; };
  const harca = (E, n) => E.n >= n ? (E.n -= n, true) : false;

  /* Teslim edilen iş kaç elmas eder? Elmasla bitirilen iş erken ya da zor sayılmaz. */
  function teslim(E, S, e) {
    const o = e.o, L = []; if (e.gec) { E.seri = 0; return L; }
    const g = Math.floor(S.t / 24); if (!o.elmasla && o.teslim && o.son - S.t >= o.teslim / 2 && S.elErken !== g) { S.elErken = g; L.push(['erken', KAZAN.erken]); }   // oyundaki her gün bir kere
    if (!o.elmasla && !o.bozuldu && o.zor >= 16) L.push(['zor', KAZAN.zor]);
    if (++E.seri >= KAZAN.seriBoy) { E.seri = 0; L.push(['seri', KAZAN.seri]); }
    for (const [, n] of L) ver(E, n); return L;
  }
  const ilkler = (E, S) => Object.keys(ILK).filter(k => !E.ilk[k] && ILK[k][1](S)).map(k => { E.ilk[k] = 1; ver(E, KAZAN.ilk); return k; });
  /* Günlük hediye: üst üste girilen her gün bir fazla, en çok 5. Ara verilirse baştan başlar. */
  function gunluk(E, d = new Date()) {
    const b = gun(d); if (E.gun === b) return 0; const dun = gun(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
    E.gunSeri = E.gun === dun ? E.gunSeri + 1 : 1; E.gun = b; return ver(E, KAZAN.gunluk[Math.min(E.gunSeri, 5) - 1]);
  }
  const cuzdan = (E, d) => { if (E.hafta !== hafta(d)) { E.hafta = hafta(d); E.harcanan = 0; } return Math.max(0, Math.round((CUZDAN - E.harcanan) * 100) / 100); };
  function paketAl(E, i, d) { const p = PAKET[i]; if (!p || cuzdan(E, d) < p.tl) return 'Bu haftaki sahte bütçen yetmiyor'; E.harcanan += p.tl; E.satis += p.tl; E.adet++; ver(E, p.el); return ''; }
  const reklamKalan = (E, d) => { if (E.rekGun !== gun(d)) { E.rekGun = gun(d); E.rek = 0; } return REKLAM_GUN - E.rek; };
  function reklamBitti(E, d) { if (reklamKalan(E, d) < 1) return 0; E.rek++; E.izle++; return ver(E, KAZAN.reklam); }
  function kazanc(satis, izle) { const net = satis / (1 + KDV), apple = net * APPLE, rek = izle * REKLAM_TL; return { satis, kdv: satis - net, apple, rek, bize: net - apple + rek }; }

  const api = { KAZAN, ILK, GUC, ANLIK, OZEL, PAKET, CUZDAN, REKLAM_GUN, REKLAM_SN, REKLAM_TL, hesap, ver, harca, teslim, ilkler, gunluk, cuzdan, paketAl, reklamKalan, reklamBitti, kazanc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Elmas = api;
})(typeof window !== 'undefined' ? window : globalThis);
