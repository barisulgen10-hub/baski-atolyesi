/* Arka plan müziği: sakin, sözsüz bir döngü. Hazır kayıt kullanılmaz, notalardan burada üretilir. */
(function (kok) {
  const HZ = 22050, BPM = 76, OLCU = 32, VURUS = 60 / BPM, N = Math.round(OLCU * 4 * VURUS * HZ);
  // Akorlar: [bas, notalar]. A bölümü ve B bölümü sekizer ölçü.
  const F = [41, [57, 60, 64, 67]], Em = [40, [55, 59, 62, 67]], Dm = [38, [57, 60, 62, 65]], C = [36, [55, 59, 60, 64]], Am = [45, [55, 60, 64, 67]], G = [43, [53, 57, 59, 64]];
  const A = [F, Em, Dm, C, F, Em, Am, Am], B = [Dm, G, C, Am, Dm, G, C, C];
  // Ezgi: [vuruş, nota, uzunluk]
  const EA = [[0, 76, 1.5], [1.5, 72, 1], [2.5, 69, 1.5], [4, 71, 2], [6.5, 67, 1], [8, 69, 1], [9, 72, .5], [9.5, 74, 2.5], [12, 76, 1], [13.5, 74, .5], [14, 72, 2], [16, 81, 1.5], [17.5, 79, 1], [18.5, 76, 1.5], [20, 74, 1.5], [21.5, 71, 2.5], [24, 72, 1], [25, 74, .5], [25.5, 76, 2.5], [30, 67, .5], [30.5, 69, 1.5]];
  const EB = [[0, 77, 2], [2.5, 76, .5], [3, 74, 1], [4, 71, 3], [8, 79, 1.5], [9.5, 76, 1], [10.5, 74, 1.5], [12, 72, 3], [16, 74, 1], [17.5, 77, 1], [18.5, 81, 1.5], [20, 79, 2], [22.5, 77, 1], [24, 76, 4], [30, 74, .5], [30.5, 72, 1]];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12), yer = v => { const t = Math.floor(v), k = v - t; return (t + (k === .5 ? .58 : k)) * VURUS; };   // yarım vuruşlar hafif salınır

  /* Üretim parça parça yapılır ki telefon takılmasın. Sonu başına sarıldığı için döngüde kesinti olmaz. */
  function* uret() {
    const s = new Float32Array(N); let r = 7; const rast = () => { r = (r * 16807) % 2147483647; return r / 1073741823.5 - 1; };
    const ekle = (t, sure, f) => { const b = Math.round(t * HZ), n = Math.round(sure * HZ); for (let i = 0; i < n; i++) s[(b + i) % N] += f(i / HZ, i / n); };
    const tus = (t, n, sure, v, parlak) => { const w = hz(n) * 2 * Math.PI, son = sure + .35, az = 1.1 + (n - 50) * .03; ekle(t, son, x => { const z = Math.min(1, x / .012) * Math.exp(-x * az) * Math.min(1, (son - x) / .35); return v * z * (Math.sin(w * x + parlak * Math.exp(-x * 5) * Math.sin(w * 2 * x)) + .18 * Math.sin(w * 2 * x)); }); };
    const bas = (t, n, sure, v) => { const w = hz(n) * 2 * Math.PI; ekle(t, sure, (x, k) => v * Math.min(1, x / .02) * Math.exp(-x * 1.2) * Math.min(1, (1 - k) * 8) * (Math.sin(w * x) + .45 * Math.sin(2 * w * x) + .15 * Math.sin(3 * w * x))); };
    for (let o = 0; o < OLCU; o++) {
      const [kok, nota] = (o >= 16 && o < 24 ? B : A)[o % 8], b = o * 4;
      nota.forEach((n, i) => { tus(yer(b) + i * .014, n, VURUS * 1.4, .1, .5); tus(yer(b + (o % 2 ? 2.5 : 1.5)) + i * .01, n, VURUS * 1.9, .075, .4); });
      bas(yer(b), kok, VURUS * 1.7, .2); bas(yer(b + 2.5), kok + (o % 4 === 3 ? 7 : 0), VURUS * 1.2, .15);
      yield;
      if (o >= 4) for (const v of [0, 2.5]) ekle(yer(b + v), .22, x => .24 * Math.exp(-x * 16) * Math.sin(2 * Math.PI * (52 * x + 5 * (1 - Math.exp(-x * 28)))));
      if (o >= 4) for (const v of [1, 3]) { let y = 0; ekle(yer(b + v), .16, x => { y += .35 * (rast() - y); return .1 * Math.min(1, x / .004) * Math.exp(-x * 26) * y; }); }
      for (let v = 0; v < 4; v += .5) { let y = 0; ekle(yer(b + v), .05, x => { const g = rast(), c = g - y; y = g; return (v % 1 ? .014 : .009) * Math.exp(-x * 90) * c; }); }
      yield;
    }
    for (const [bolum, ezgi] of [[1, EA], [2, EB], [3, EA]]) for (const [v, n, u] of ezgi) {
      const t = yer(bolum * 32 + v), l = u * VURUS; tus(t, n, l, .13, .9); tus(t + VURUS * .75, n, l, .035, .3); tus(t + VURUS * 1.5, n, l, .014, .2); yield;   // ezgi ve hafif yankısı
    }
    let y = 0, tepe = 0; for (let i = N - 2000; i < N; i++) y += .72 * (s[i] - y);   // tizleri yumuşat
    for (let i = 0; i < N; i++) { y += .72 * (s[i] - y); s[i] = y; const m = Math.abs(y); if (m > tepe) tepe = m; if (i % 200000 === 0) yield; }
    for (let i = 0; i < N; i++) s[i] *= .75 / tepe;
    return s;
  }
  let soz = null;
  const hazirla = () => soz = soz || new Promise(bitti => {
    const g = uret(), adim = () => { const t = Date.now(); let k; do k = g.next(); while (!k.done && Date.now() - t < 6); k.done ? bitti(k.value) : setTimeout(adim, 10); }; adim();
  });
  const api = { HZ, uret, hazirla };
  if (typeof module !== 'undefined') module.exports = api; else kok.Muzik = api;
})(this);
