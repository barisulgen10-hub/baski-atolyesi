/* Ekran efektleri: uçan para, konfeti, siparişin makineye gidişi ve mağaza açılışı. Oyunun hesabına dokunmaz. window.Efekt */
(() => {
  'use strict';
  const az = matchMedia('(prefers-reduced-motion: reduce)'), RENK = ['#F0A233', '#F9BE62', '#2F6FB5', '#8DB6E0', '#FFFFFF'], rast = (a, b) => a + Math.random() * (b - a);
  const kap = () => document.getElementById('efekt');
  function parca(sinif, x, y, yazi = '') { const e = document.createElement('i'); e.className = sinif; e.textContent = yazi; e.style.left = x + 'px'; e.style.top = y + 'px'; kap().append(e); return e; }
  function oynat(e, kare, ayar) { const a = e.animate(kare, { fill: 'both', ...ayar }), sil = () => e.remove(); a.onfinish = a.oncancel = sil; }
  let ucan = 0;
  /* a'dan b'ye para uçar: üstte yazı, arkasında bozuk paralar. Varınca bitti() çağrılır. */
  function para(a, b, yazi, bitti, ek = '') {
    if (az.matches || document.hidden) return bitti?.();
    oynat(parca('fxyazi' + ek, a.x, a.y, yazi), [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-110%) scale(1.08)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-190%) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-230%) scale(1)', opacity: 0 }], { duration: 1150, easing: 'ease-out' });
    const n = ucan > 8 ? 2 : 6; let say = n; ucan += n;
    for (let i = 0; i < n; i++) {
      const dx = b.x - a.x, dy = b.y - a.y, sx = rast(-34, 34), sy = rast(-26, 12);
      oynat(parca('fxpara' + ek, a.x, a.y), [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: `translate(calc(-50% + ${sx}px),calc(-50% + ${sy}px)) scale(1)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.6)`, opacity: 1 }], { duration: 640 + i * 55, delay: i * 25 });
      setTimeout(() => { ucan--; if (--say === n - 1) bitti?.(); }, 640 + i * 80);
    }
  }
  function eksi(a, yazi) { if (!az.matches) oynat(parca('fxeksi', a.x, a.y, yazi), [{ transform: 'translate(-50%,0)', opacity: 0 }, { transform: 'translate(-50%,8px)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,16px)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,24px)', opacity: 0 }], { duration: 1200 }); }
  function gonder(a, b, yazi) { if (!az.matches) oynat(parca('fxis', a.x, a.y, yazi), [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${(b.x - a.x) * .5}px),calc(-50% + ${(b.y - a.y) * .62}px)) scale(.95)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${b.x - a.x}px),calc(-50% + ${b.y - a.y}px)) scale(.25)`, opacity: .2 }], { duration: 520, easing: 'ease-in-out' }); }
  function konfeti(x, y, n = 34) {
    if (az.matches) return;
    for (let i = 0; i < n; i++) { const e = parca('fxkon', x, y), u = rast(-Math.PI * .95, -Math.PI * .05), g = rast(70, 210), dx = Math.cos(u) * g, dy = Math.sin(u) * g, d = rast(-540, 540); e.style.background = RENK[i % 5]; oynat(e, [{ transform: 'translate(0,0) rotate(0)', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${dx}px,${dy}px) rotate(${d * .5}deg)`, opacity: 1, offset: .4, easing: 'ease-in' }, { transform: `translate(${dx * 1.25}px,${dy + 330}px) rotate(${d}deg)`, opacity: 0 }], { duration: rast(1500, 2300) }); }
  }
  const zipla = e => { if (e && !az.matches) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); };
  const gir = e => { if (e && !az.matches) e.animate([{ transform: 'translateX(46px)', opacity: 0 }, { transform: 'translateX(-4px)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' }); };

  /* Mağaza açılışı: bina önce baskı gibi katman katman yükselir, sonra boyanır, ışıkları yanar, kurdele kesilir. */
  const SURE = 5600, KES = 3500;
  function dukkan(c, w, h, z, adlar, tabela) {
    const { Iso, Sahne } = window.Cizim, k = Math.min(w / 8, h / 7.4), g = new Iso(c, w / 2 + .52 * k, h * .5, k), A = ['#F9BE62', '#F0A233', '#CC7F1A'], arasi = (a, b) => Math.max(0, Math.min(1, (z - a) / (b - a)));
    const W = 3, D = 2.2, H = 2.1, p = arasi(300, 1900), boya = arasi(2000, 2700), isik = arasi(2900, 3200), y0 = -.9, x0 = -1.5, X = x0 + W, Y = y0 + D;
    g.box(x0 - .7, y0 - .7, -.25, W + 1.4, D + 2.2, .25, ['#C9D2DC', '#A3B0BF', '#8593A5']); g.poly([[x0 - .7, Y + .85], [X + .7, Y + .85], [X + .7, Y + 1.5], [x0 - .7, Y + 1.5]], '#9AA8B8');
    for (let i = 0; i < 6; i++) g.poly([[x0 - .4 + i * .7, Y + 1.13], [x0 - .05 + i * .7, Y + 1.13], [x0 - .05 + i * .7, Y + 1.2], [x0 - .4 + i * .7, Y + 1.2]], '#EEF2F6');
    const kat = Math.floor(p * 26), y = kat * H / 26; if (kat && boya < 1) { g.box(x0, y0, 0, W, D, y, A); for (let i = 1; i < kat; i++) g.cizgi([[x0, Y, i * H / 26], [X, Y, i * H / 26], [X, y0, i * H / 26]], '#C47A15', .8); }
    if (p > 0 && p < 1) { const u = x0 + W * (.5 + .46 * Math.sin(z / 90)), v = y0 + D * (.5 + .4 * Math.sin(z / 230)); g.box(u - .16, v - .16, y + .16, .32, .32, .42, ['#5B6C82', '#3D4D62', '#2C3A4D']); g.box(u - .05, v - .05, y + .03, .1, .1, .13, A); }
    if (boya > 0) {
      const b = H * boya, cephe = (u, sol, sag) => { g.poly([[x0, Y, 0], [X, Y, 0], [X, Y, u], [x0, Y, u]], sol); g.poly([[X, y0, 0], [X, Y, 0], [X, Y, u], [X, y0, u]], sag); }; if (boya === 1) g.poly([[x0, y0, H], [X, y0, H], [X, Y, H], [x0, Y, H]], '#DCE4EC'); cephe(b, '#EEF2F6', '#C3CEDA'); cephe(Math.min(.24, b), '#2F6FB5', '#235691');
      if (boya === 1) {
        const cam = isik ? '#FFE3A6' : '#8DB9E3', on = (a, e, s, u, f) => g.poly([[x0 + a, Y, s], [x0 + e, Y, s], [x0 + e, Y, u], [x0 + a, Y, u]], f);
        on(.2, 1.75, .35, 1.35, '#3D4D62'); on(.26, 1.69, .41, 1.29, cam); on(1.98, 2.78, 0, 1.38, '#3D4D62'); on(2.05, 2.71, .06, 1.31, cam); on(2.56, 2.62, .6, .8, '#CC7F1A');
        for (const a of [.42, 1.08]) { on(a, a + .46, .41, .5, '#235691'); on(a + .02, a + .08, .5, 1, '#235691'); on(a + .38, a + .44, .5, 1, '#235691'); on(a, a + .46, 1, 1.07, '#2F6FB5'); on(a + .14, a + .32, .5, .72, '#E0901F'); }
        g.poly([[X, y0 + .5, .5], [X, y0 + 1.7, .5], [X, y0 + 1.7, 1.3], [X, y0 + .5, 1.3]], isik ? '#F5CF86' : '#6E9BC9');
        const t = arasi(2700, 2950); for (let i = 0; i < 8; i++) { const a = x0 + i * W / 8, e = a + W / 8; g.poly([[a, Y, 1.62], [e, Y, 1.62], [e, Y + .5 * t, 1.62 - .24 * t], [a, Y + .5 * t, 1.62 - .24 * t]], i % 2 ? '#EEF2F6' : '#F0A233'); }
        const s = arasi(2850, 3100), sh = .46 * s; g.box(x0 + .25, Y - .16, H, W - .5, .14, sh, ['#5E9BDB', '#1B4577', '#163A66']);
        if (s === 1) { const [px, py] = g.p(x0 + W / 2, Y - .02, H + .23); c.save(); c.transform(Math.cos(Math.PI / 6), .5, 0, 1, px, py); c.font = `800 ${k * .27}px Inter, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(tabela, 0, 0, k * 2.3); c.restore(); }
        if (isik) { const [u, v] = g.p(x0 + 1.4, Y + .5, 0), r = k * 2.1, q = c.createRadialGradient(u, v, 0, u, v, r); q.addColorStop(0, `rgba(255,214,130,${.5 * isik})`); q.addColorStop(1, 'rgba(255,214,130,0)'); c.save(); c.translate(0, v * .5); c.scale(1, .5); c.fillStyle = q; c.fillRect(u - r, v - r, r * 2, r * 2); c.restore(); }
        const e = arasi(3150, 3350); if (e > 0) {
          const r = Y + .95, a = [x0 + 1.75, r], b2 = [x0 + 3.02, r], o = [(a[0] + b2[0]) / 2, r], f = arasi(KES, KES + 420); adlar.forEach((q, i) => Sahne.prototype.kisi.call({ c, g }, { ...q, n: i, x: i ? x0 + 3.35 : x0 + 1.25, y: r + (i ? .05 : .1), t: z / 1000, alkis: z > KES }));
          for (const q of [a, b2]) g.box(q[0] - .04, q[1] - .04, 0, .08, .08, .62 * e, ['#EEF2F6', '#B9C4D0', '#8E9DB0']);
          if (e === 1) { if (!f) g.cizgi([[...a, .55], [...o, .46], [...b2, .55]], '#F0A233', 4); else { g.cizgi([[...a, .55], [a[0] + (o[0] - a[0]) * (1 - f * .85), r, .46 * (1 - f)]], '#F0A233', 4); g.cizgi([[...b2, .55], [b2[0] + (o[0] - b2[0]) * (1 - f * .85), r, .46 * (1 - f)]], '#F0A233', 4); } }
        }
      }
    }
  }
  function magaza(adlar, tabela, ses, bitti) {
    if (az.matches) return bitti();
    const el = document.getElementById('dukkan'), t = el.querySelector('canvas'), b = el.querySelector('h2'); let t0 = 0, son = false, kesti = false; b.className = ''; el.hidden = false;
    const kapat = () => { if (son) return; son = true; el.onclick = null; el.hidden = true; bitti(); }; el.onclick = kapat;
    const kare = a => {
      if (son) return; t0 = t0 || a; const z = a - t0, r = t.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d); if (t.width !== W || t.height !== H) { t.width = W; t.height = H; }
      const c = t.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height); dukkan(c, r.width, r.height, z, adlar, tabela);
      if (z > KES && !kesti) { kesti = true; b.className = 'ac'; ses(); konfeti(r.width * .25, r.height * .55, 40); konfeti(r.width * .75, r.height * .55, 40); }
      if (z > SURE) return kapat(); requestAnimationFrame(kare);
    };
    requestAnimationFrame(kare);
  }
  window.Efekt = { para, eksi, gonder, konfeti, zipla, gir, magaza, get az() { return az.matches; } };
})();
