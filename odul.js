/* Sürpriz kutu ve günlük giriş ödülü. Ekrandan bağımsızdır, Node ile de çalışır. Sayılar mekanik.js içinde. window.Odul
   S.kutu (oyunun kaydında): n bekleyen kutu, seri büyük ödülsüz açılan kutu, top açılan, sor: kendiliğinden gösterilecek mi
   E.gir (bütün oyunlarda ortak): n alınan hediye sayısı, gun son alınan gün, sor son gösterilen gün */
(function (kok) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, A = node ? require('./mekanik.js') : kok.Mekanik, M = node ? require('./motor.js') : kok.Motor;
  const gun = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  /* Son haftaya göre bir günlük kazanç: ödül, oyuncu büyüdükçe büyür */
  function gunluk(S) { const h = S.rapor && S.rapor.hafta, bu = S.hafta.gelir / Math.max(1, (S.t / 24) % 7); return Math.max(A.enAzPara, h ? h.gelir / 7 : bu); }
  const yuvarla = n => n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 100) * 100;
  /* En çok harcanan PLA: makinelerde takılı olan, yoksa başlangıç filamenti */
  const filSec = S => { const y = S.yaz.find(y => y.is && M.FILAMENT[y.is.fil] && M.FILAMENT[y.is.fil].tur === 'PLA'); return y ? y.is.fil : M.ILK_FIL.PLA; };
  const hesapla = (S, [tur, n]) => tur === 'para' ? { tur, n: yuvarla(gunluk(S) * n) } : tur === 'fil' ? { tur, n, f: filSec(S) } : { tur, n };
  /* Para ve filamenti kasaya, depoya koyar. Elmas, turbo, kutu ve sürprizi ekran tarafı verir. */
  function koy(S, o) { if (o.tur === 'para') M.ode(S, o.n); else if (o.tur === 'fil') S.fil[o.f] = (S.fil[o.f] || 0) + o.n * 1000; else if (o.tur === 'kutu') kutuVer(S, o.n, true); return o; }

  const kutuKur = S => S.kutu = S.kutu || { n: 0, seri: 0, top: 0, sor: false };
  function kutuVer(S, n = 1, sor = true) { if (!A.kutu.acik) return 0; const k = kutuKur(S); k.n += n; if (sor) k.sor = true; return n; }
  const kutuVar = S => A.kutu.acik && S.kutu ? S.kutu.n : 0, garantiye = S => A.kutu.garanti - kutuKur(S).seri;
  /* Kutuyu açar. Şans kötü giderse büyük ödül en geç garanti sayısında gelir. */
  function kutuAc(S, r = Math.random) {
    if (!kutuVar(S)) return null; const k = S.kutu, K = A.kutu; k.n--; k.top++; if (!k.n) k.sor = false;
    const z = r(), boy = k.seri + 1 >= K.garanti || z < K.buyuk ? 'buyuk' : z < K.buyuk + K.orta ? 'orta' : 'kucuk', L = { buyuk: K.buyukler, orta: K.ortalar, kucuk: K.kucuk }[boy];
    k.seri = boy === 'buyuk' ? 0 : k.seri + 1; return { boy, ...koy(S, hesapla(S, L[Math.min(L.length - 1, Math.floor(r() * L.length))])) };
  }

  const girKur = E => E.gir = E.gir || { n: 0, gun: '', sor: '' }, girisVar = (E, S, d) => A.giris.acik && S.bitenIs >= A.giris.enAz && girKur(E).gun !== gun(d);
  const sira = E => girKur(E).n % A.giris.gunler.length;   // sıradaki hediye, 0'dan başlar
  function girisAl(E, S, d) { if (!girisVar(E, S, d)) return null; const o = koy(S, hesapla(S, A.giris.gunler[sira(E)])); E.gir.n++; E.gir.gun = E.gir.sor = gun(d); return o; }

  const api = { A, gun, gunluk, hesapla, koy, kutuKur, kutuVer, kutuVar, kutuAc, garantiye, girKur, girisVar, girisAl, sira };
  if (node) module.exports = api; else kok.Odul = api;
})(typeof window !== 'undefined' ? window : globalThis);
