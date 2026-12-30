/* Atölyenin izometrik çizimi ve yürüyen çalışanlar. window.Cizim */
(() => {
  'use strict';
  const M = window.Motor, K = window.Kadro, C = Math.cos(Math.PI / 6);
  const GR = ['#F1F4F7', '#C9D2DC', '#A3B0BF'], DK = ['#5B6C82', '#3D4D62', '#2C3A4D'], AM = ['#F9BE62', '#F0A233', '#CC7F1A'],
    BL = ['#5E9BDB', '#2F6FB5', '#235691'], CB = ['#EDF1F5', '#D3DBE4', '#8E9DB0'];
  const W1 = 7.8, W2 = 6.4, D1 = 3.9, D2 = 7, H = 3.1;
  const GOVDE = { gri: CB, koyu: DK, mavi: BL };

  class Iso {
    constructor(c, ox, oy, k) { Object.assign(this, { c, ox, oy, k }); }
    p(x, y, z = 0) { return [this.ox + (x - y) * C * this.k, this.oy + ((x + y) / 2 - z) * this.k]; }
    yol(pts) { this.c.beginPath(); pts.forEach((q, i) => { const [x, y] = this.p(...q); i ? this.c.lineTo(x, y) : this.c.moveTo(x, y); }); }
    poly(pts, f) { this.yol(pts); this.c.closePath(); this.c.fillStyle = f; this.c.fill(); this.c.strokeStyle = f; this.c.lineWidth = .4; this.c.stroke(); }
    cizgi(pts, f, w = 1, kesik) { this.yol(pts); this.c.strokeStyle = f; this.c.lineWidth = w; this.c.lineJoin = this.c.lineCap = 'round'; this.c.setLineDash(kesik || []); this.c.stroke(); this.c.setLineDash([]); }
    box(x, y, z, a, b, h, [t, l, r]) {
      const X = x + a, Y = y + b, Z = z + h;
      this.poly([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], l); this.poly([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], r); this.poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], t);
    }
    disk(x, y, z, r, f, ax = 'z', n = 22) {
      const q = []; for (let i = 0; i < n; i++) { const u = Math.cos(2 * Math.PI * i / n) * r, v = Math.sin(2 * Math.PI * i / n) * r; q.push(ax === 'z' ? [x + u, y + v, z] : [x + u, y, z + v]); }
      this.poly(q, f);
    }
    silindir(x, y, z, r, h, ust, yan) { for (let i = 0; i < 6; i++) this.disk(x, y, z + h * i / 6, r, yan); this.disk(x, y, z + h, r, ust); }
    makara(x, y, z, r, w, col) {
      this.disk(x, y, z, r, '#B9C4D0', 'y'); for (let i = 0; i < 6; i++) this.disk(x, y + w * (.15 + .7 * i / 5), z, r * .82, col[1], 'y');
      this.disk(x, y + w, z, r, '#EEF2F6', 'y'); this.disk(x, y + w, z, r * .62, '#B9C4D0', 'y'); this.disk(x, y + w, z, r * .24, '#4A5B70', 'y');
    }
  }

  /* Gölgeler: ışık soldan gelir, gölge sağa (+x) ve biraz öne düşer. */
  const GOLGE = 'rgba(22,36,58,.2)';
  function golge(g, x, y, a, b, h, z = 0, sinir) {   // a x b tabanlı, h yüksek kutunun gölgesi; sinir: [x0, y0, x1, y1] dışına taşmaz
    const X = x + a, Y = y + b, dx = h * .5, dy = h * .16, c = g.c; c.save();
    if (sinir) { const [p, q, r, s] = sinir; g.yol([[p, q, z], [r, q, z], [r, s, z], [p, s, z]]); c.closePath(); c.clip(); }
    g.yol([[x, y, z], [X, y, z], [X + dx, y + dy, z], [X + dx, Y + dy, z], [x + dx, Y + dy, z], [x, Y, z]]); c.closePath(); c.fillStyle = GOLGE; c.fill(); c.restore();
  }
  /* Atölyenin zemini kaldırımdan sadece bir eşik kadar yüksektir; şehir de bu kadar aşağıdan çizilir */
  const ESIK = .07;
  function binaGolge(g, x, y, w, d) {   // eşiğin dibindeki ince gölge: oda yere oturur
    for (const t of [.3, .2, .1]) { g.yol([[x, y, -ESIK], [x + w + t, y, -ESIK], [x + w + t, y + d + t, -ESIK], [x, y + d + t, -ESIK]]); g.c.closePath(); g.c.fillStyle = 'rgba(22,36,58,.09)'; g.c.fill(); }
  }
  function duvarGolge(g, x, y, w, d, sol) {   // duvar diplerindeki koyuluk
    for (const t of [.22, .45, .7]) { g.poly([[x, y], [x + w, y], [x + w, y + t], [x, y + t]], 'rgba(22,36,58,.05)'); if (sol) g.poly([[x, y], [x + t * 1.6, y], [x + t * 1.6, y + d], [x, y + d]], 'rgba(22,36,58,.05)'); }
  }

  /* Tabladaki parça: p ilerleme (0-1). Küçük işler parça parça, büyükler tek gövde olarak büyür. */
  function parca(g, x, y, z, u, is) {
    const p = 1 - is.kalan / is.sure;
    if (is.bozuk) {
      let a = 1; const r = () => (a = a * 16807 % 2147483647) / 2147483647, q = [];
      for (let i = 0; i < 46; i++) q.push([x + (.35 + r() * .85) * u, y + (.5 + r() * .8) * u, z + (.31 + r() * .32) * u]);
      g.cizgi(q, '#CC7F1A', 1.4); g.cizgi(q.slice(9, 38), '#F9BE62', 1.4); return .35;
    }
    const buyuk = !is.o.marka && is.o.gram >= 90, h = Math.max(.03, p * (buyuk ? .62 : .24));
    if (buyuk) {
      const n = Math.max(1, Math.round(h / .035)); let r = .2;
      for (let i = 0; i < n; i++) { r = .2 + .13 * Math.sin(i / 14 * 3 + .3); g.disk(x + .75 * u, y + .9 * u, z + (.31 + i * .035) * u, r * u, AM[i % 2 + 1], 'z', 16); }
      g.disk(x + .75 * u, y + .9 * u, z + (.31 + n * .035) * u, r * u, AM[0], 'z', 16);
    } else for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) g.box(x + (.3 + i * .32) * u, y + (.52 + j * .28) * u, z + .3 * u, .22 * u, .18 * u, h * u, is.o.marka && (i + j) % 2 ? BL : AM);
    return h;
  }
  function acikYazici(g, x, y, m, is) {
    const u = 1.05, z = .87, body = GOVDE[m.govde], b = (a, c, e, d, f, h, col) => g.box(x + a * u, y + c * u, z + e * u, d * u, f * u, h * u, col);
    b(0, 0, 0, 1.5, 1.5, .2, body); b(.06, .28, .2, .12, .16, 1.5, DK);
    g.makara(x + .95 * u, y + .22 * u, z + 2.02 * u, .27 * u, .16 * u, body === BL ? GR : AM);
    b(.06, .26, 1.62, 1.38, .2, .12, body); b(1.32, .28, .2, .12, .16, 1.5, DK);
    const p = is && !is.bozuk ? (1 - is.kalan / is.sure) * (!is.o.marka && is.o.gram >= 90 ? .62 : .24) : .3;
    b(.18, .32, .62 + p, 1.14, .1, .1, GR); b(.2, .42, .24, 1.1, 1, .06, DK);
    if (is) parca(g, x, y, z, u, is);
    b(1.02, 1.5, .05, .34, .02, .1, BL);
    if (m.renkli) { b(.02, .1, 1.74, .74, .3, .24, GR);['#F0A233', '#2F6FB5', '#3D4D62'].forEach((c, i) => b(.1 + i * .21, .15, 1.98, .14, .2, .02, [c, c, c])); }
  }
  /* Yazıcının hareketli kısmı: her karede yeniden çizilir. t: geçen süre, basarken kafa sağa sola gider. */
  function kafa(g, x, y, m, is, t) {
    const u = 1.05, z = .87, calis = is && !is.sorun && !is.bozuk, v = is && !is.bozuk ? 1 - is.kalan / is.sure : 0, s = calis ? Math.sin(t * 5.3) * .24 + Math.sin(t * 12.1) * .08 : 0;
    if (m.kasa === 'acik') {
      const body = GOVDE[m.govde], p = is && !is.bozuk ? v * (!is.o.marka && is.o.gram >= 90 ? .62 : .24) : .3, b = (a, c, e, d, f, h, col) => g.box(x + a * u, y + c * u, z + e * u, d * u, f * u, h * u, col);
      b(.6 + s, .42, .5 + p, .3, .24, .34, body); b(.7 + s, .5, .42 + p, .1, .1, .08, AM); if (calis) { const [X, Y] = g.p(x + (.75 + s) * u, y + .6 * u, z + (.41 + p) * u); isilti(g, X, Y, g.k * .2); }
    } else if (calis) {
      const Y = y + 1.45 * u, q = (a, e) => [x + a * u, Y, z + e * u], h = .4 + v * .75, a = .75 + s; g.poly([q(a - .1, h - .05), q(a + .1, h - .05), q(a + .1, h + .13), q(a - .1, h + .13)], '#3D4D62'); const [X, Z] = g.p(...q(a, h - .08)); isilti(g, X, Z, g.k * .2);
    }
  }
  function isilti(g, x, y, r) { const c = g.c, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,236,170,.95)'); q.addColorStop(.35, 'rgba(255,190,80,.55)'); q.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function kapaliYazici(g, x, y, m, is) {
    const u = 1.05, z = .87, body = GOVDE[m.govde], b = (a, c, e, d, f, h, col) => g.box(x + a * u, y + c * u, z + e * u, d * u, f * u, h * u, col);
    b(.05, .05, 0, 1.4, 1.4, 1.5, body); const Y = y + 1.45 * u, X = x + 1.45 * u, q = (a, e) => [x + a * u, Y, z + e * u], p = (c, e) => [X, y + c * u, z + e * u];
    const yan = is && !is.sorun && !is.bozuk;
    g.poly([q(.18, .2), q(1.32, .2), q(1.32, 1.3), q(.18, 1.3)], yan ? '#C9E1F6' : '#7FA3C6'); g.poly([p(.18, .2), p(1.32, .2), p(1.32, 1.3), p(.18, 1.3)], yan ? '#8DB9E3' : '#5F86AD');
    g.poly([q(.25, .25), q(1.25, .25), q(1.25, .33), q(.25, .33)], '#2C3A4D');
    if (is) {
      const v = is.bozuk ? .3 : (1 - is.kalan / is.sure) * .75;
      if (is.bozuk) g.cizgi([[.4, .4], [.9, .5], [.5, .6], [1.1, .4], [.7, .7], [.45, .45], [1.05, .62], [.6, .36]].map(a => q(...a)), '#E0901F', 2);
      else { g.poly([q(.48, .33), q(1.02, .33), q(.94, .34 + v), q(.56, .34 + v)], '#E0901F'); g.poly([q(.3, .4 + v), q(1.2, .4 + v), q(1.2, .46 + v), q(.3, .46 + v)], '#F1F4F7'); }
    }
    if (m.renkli) { b(.2, .3, 1.5, 1.1, .85, .32, GR);['#F0A233', '#2F6FB5', '#FFFFFF', '#3D4D62'].forEach((c, i) => b(.27 + i * .25, .4, 1.82, .18, .6, .02, [c, c, c])); }
    else g.makara(x + .75 * u, y + .5 * u, z + 1.78 * u, .26 * u, .16 * u, AM);
  }
  const uc = h => h === '#2F6FB5' ? BL : h === '#D3DBE4' ? GR : [ton(h, .22), h, ton(h, -.2)];   // bir renkten üst, sol ve sağ yüz
  function masa(g, x, y, m = 0) { const F = uc((K.MASA[m] || K.MASA[0])[1]); for (const a of [.1, 4.7]) g.box(x + a, y + .1, 0, .12, .12, .8, DK); g.box(x, y, .75, 4.95, 1.75, .12, F); for (const a of [.1, 4.7]) g.box(x + a, y + 1.55, 0, .12, .12, .75, DK); }
  const var_ = (S, e) => S.esya[e] && !S.sakla?.[e];   // alınmış ve kaldırılmamış eşya
  function koltuk(g, x, y, renk = 0, tip = 0) {
    if (tip === 4) return;   // koltuksuz
    const h = (K.KOLTUK[renk] || K.KOLTUK[0])[1], F = uc(h), A = uc(ton(h, -.2)), Y = renk > 8 && renk < 11 ? uc(ton(h, .35)) : GR;
    if (tip === 1) for (const i of [0, .97]) {   // iki berjer
      g.box(x + i, y, .12, .88, .24, .95, F); g.box(x + i, y + .1, .12, .17, .8, .5, F); g.box(x + i + .17, y + .24, .12, .54, .64, .2, A); g.box(x + i + .18, y + .26, .32, .52, .62, .13, Y); g.box(x + i + .71, y + .1, .12, .17, .8, .5, F);
    } else if (tip === 2) for (const [a, b, r] of [[.45, .42, .43], [1.38, .55, .43]]) {   // yer pufları
      g.silindir(x + a, y + b, 0, r, .3, F[0], F[1]); g.silindir(x + a, y + b, .3, r * .82, .12, ton(h, .32), F[0]);
    } else if (tip === 3) {   // palet: ahşap kasa, minderler
      const T = uc('#C79A66'); for (const i of [0, .8, 1.6]) g.box(x + i, y, 0, .25, .98, .12, uc('#A87C4C')); g.box(x, y, .12, 1.85, .98, .08, T); g.box(x, y, .2, 1.85, .12, .7, T); for (const i of [0, 1]) { g.box(x + .04 + i * .9, y + .14, .2, .86, .82, .2, F); g.box(x + .06 + i * .9, y + .12, .4, .82, .2, .42, i ? Y : F); }
    } else {
      g.box(x, y, .1, 1.85, .28, .85, F); g.box(x, y + .1, .1, .24, .9, .5, F); g.box(x + .24, y + .28, .1, 1.37, .7, .22, A);
      for (const i of [0, 1]) g.box(x + .27 + i * .67, y + .3, .32, .64, .68, .12, Y); g.box(x + 1.61, y + .1, .1, .24, .9, .5, F);
    }
  }
  /* Duvar: yan true ise soldaki (x = 0), değilse arkadaki (y = 0) duvar. en: duvarın boyu */
  function duvar(g, yan, en, renk, desen) {
    const P = (u, z) => yan ? [0, u, z] : [u, 0, z], q = (a, e, s, u, f) => g.poly([P(a, s), P(e, s), P(e, u), P(a, u)], f); q(0, en, 0, H, renk);
    if (desen === 1) { const n = Math.round(en / .39); for (let i = 1; i < n; i += 2) q(i * en / n, (i + 1) * en / n, 0, H, 'rgba(255,255,255,.17)'); }
    else if (desen === 2) { const f = 'rgba(255,255,255,.3)', b = H / 12; for (let i = 1; i < 12; i++) g.cizgi([P(0, i * b), P(en, i * b)], f, .9); for (let i = 0; i < 12; i++) for (let u = i % 2 ? .35 : .7; u < en; u += .7) g.cizgi([P(u, i * b), P(u, i * b + b)], f, .9); }
    else if (desen === 3) { q(0, en, 0, 1.15, 'rgba(255,255,255,.42)'); for (let u = .35; u < en; u += .35) g.cizgi([P(u, 0), P(u, 1.12)], 'rgba(22,36,58,.13)', .9); q(0, en, 1.15, 1.25, 'rgba(255,255,255,.75)'); }
    else if (desen === 4) { const n = Math.round(en / .52), a = en / n; for (let j = 0; j < 7; j++) for (let i = 0; i < n + j % 2; i++) { const u = (i + (j % 2 ? 0 : .5)) * a, z = .25 + j * .43, d = []; if (u < .12 || u > en - .12) continue; for (let k = 0; k < 10; k++) d.push(P(u + Math.cos(k * .628) * .09, z + Math.sin(k * .628) * .09)); g.poly(d, 'rgba(255,255,255,.38)'); } }
    else if (desen === 5) { const n = Math.round(en / .4), a = en / n; for (let j = 0; j < 5; j++) { const p = []; for (let i = 0; i <= n; i++) p.push(P(i * a, .3 + j * .6 + (i % 2 ? .24 : 0))); g.cizgi(p, 'rgba(255,255,255,.32)', Math.max(1, g.k * .07)); } }
    else if (desen === 6) { q(0, en, 0, 1.45, 'rgba(22,36,58,.24)'); q(0, en, 1.45, 1.53, 'rgba(255,255,255,.7)'); }
    else if (desen === 7) { const n = Math.round(en / .62), a = en / n, b = H / 5; for (let j = 0; j < 5; j++) for (let i = j % 2; i < n; i += 2) q(i * a, i * a + a, j * b, j * b + b, 'rgba(255,255,255,.15)'); }
  }
  /* Duvarın üst bandındaki süs: 1 flama, 2 ampul dizisi, 3 sarmaşık, 4 bordür */
  function duvarSus(g, yan, en, tip, renk) {
    if (!tip) return; const P = (u, z) => yan ? [0, u, z] : [u, 0, z], n = Math.max(2, Math.round(en / 1.9)), a = en / n, ip = u => { const t = u / a % 1; return H - .08 - .26 * 4 * t * (1 - t); };
    if (tip === 4) { const q = (s, u, f) => g.poly([P(0, s), P(en, s), P(en, u), P(0, u)], f); q(H - .34, H - .06, '#F6F8FA'); const m = Math.round(en / .3), b = en / m; for (let i = 0; i < m; i++) g.poly([P(i * b + .04, H - .2), P(i * b + b / 2, H - .1), P(i * b + b - .04, H - .2), P(i * b + b / 2, H - .3)], i % 2 ? '#F0A233' : renk); return; }
    if (tip === 3) { for (let i = 0, u = .12; u < en - .05; i++, u += .2) { const boy = .18 + (i * 37 % 11) / 11 * .52; for (let z = 0; z < boy; z += .11) { const [x, y] = g.p(...P(u + Math.sin(z * 9 + i) * .05, H - .04 - z)), r = g.k * (.085 - z * .03); g.c.fillStyle = ['#3E7D64', '#4F9478', '#62A98B'][(i + Math.round(z * 9)) % 3]; g.c.beginPath(); g.c.ellipse(x, y, r, r * .72, i + z * 8, 0, 7); g.c.fill(); } } return; }
    const L = []; for (let i = 0; i <= n * 12; i++) L.push(P(i * a / 12, ip(Math.min(en - .001, i * a / 12)))); g.cizgi(L, '#3D4D62', 1);
    if (tip === 1) { const m = n * 5, b = en / m; for (let i = 0; i < m; i++) { const u = i * b + b * .14, v = i * b + b * .86; g.poly([P(u, ip(u)), P(v, ip(v)), P((u + v) / 2, ip((u + v) / 2) - .3)], ['#F0A233', '#F6F8FA', '#E2694C', '#5E95CF', '#5CB08C'][i % 5]); } }
    else ampuller(en).forEach(u => { const [x, y] = g.p(...P(u, ip(u) - .07)); g.c.fillStyle = '#FFE6AE'; g.c.beginPath(); g.c.arc(x, y, Math.max(1.4, g.k * .075), 0, 7); g.c.fill(); });
  }
  const ampuller = en => { const n = Math.max(2, Math.round(en / 1.9)) * 5, b = en / n; return Array.from({ length: n }, (_, i) => (i + .5) * b); }, ipYer = (en, u) => { const a = en / Math.max(2, Math.round(en / 1.9)), t = u / a % 1; return H - .15 - .26 * 4 * t * (1 - t); };
  /* Pencere: o ortası, tip 1 klasik, 2 geniş, 3 yuvarlak, 4 kemerli, 5 panjurlu; perde rengi verilirse iki yanına asılır */
  function pencere(g, yan, o, tip, perde, enCok = 9) {
    if (!tip) return; const P = (u, z) => yan ? [0, u, z] : [u, 0, z], q = (a, e, s, u, f) => g.poly([P(a, s), P(e, s), P(e, u), P(a, u)], f), w = Math.min(enCok, [0, 1.3, 2.1, 1.3, 1.3, 1.2][tip]) / 2, zo = 1.98;
    if (tip === 3) { const d = (r, f) => { const n = []; for (let i = 0; i < 28; i++) n.push(P(o + Math.cos(i / 14 * Math.PI) * r, zo + Math.sin(i / 14 * Math.PI) * r)); g.poly(n, f); }; d(w, '#EEF2F6'); d(w - .1, '#BFDCF5'); g.cizgi([P(o - w + .1, zo), P(o + w - .1, zo)], '#EEF2F6', 2); g.cizgi([P(o, zo - w + .1), P(o, zo + w - .1)], '#EEF2F6', 2); }
    else if (tip === 4) { const d = (r, s, f) => { const n = [P(o + r, s), P(o - r, s)]; for (let i = 0; i <= 14; i++) n.push(P(o - Math.cos(i / 14 * Math.PI) * r, 2.12 + Math.sin(i / 14 * Math.PI) * r)); g.poly(n, f); }; d(w, 1.25, '#EEF2F6'); d(w - .1, 1.35, '#BFDCF5'); g.cizgi([P(o, 1.35), P(o, 2.12 + w - .1)], '#EEF2F6', 2); g.cizgi([P(o - w + .1, 2.08), P(o + w - .1, 2.08)], '#EEF2F6', 2); g.poly([P(o - w + .14, 1.4), P(o - .12, 1.4), P(o - .12, 1.7)], 'rgba(255,255,255,.4)'); }
    else { if (tip === 5) for (const u of [o - w - .42, o + w + .04]) { q(u, u + .38, 1.32, 2.63, '#2B4C7A'); for (let i = 0; i < 8; i++) g.cizgi([P(u + .06, 1.44 + i * .15), P(u + .32, 1.44 + i * .15)], '#5E95CF', 1.2); } q(o - w, o + w, 1.35, 2.6, '#EEF2F6'); const n = tip === 2 ? 3 : 2, a = (2 * w - .1) / n; for (let i = 0; i < n; i++) { const u = o - w + .1 + i * a; q(u, u + a - .1, 1.45, 2.5, '#BFDCF5'); g.poly([P(u, 1.45), P(u + (a - .1) * .55, 1.45), P(u + a - .1, 2.2), P(u + a - .1, 2.5), P(u + (a - .1) * .8, 2.5)], 'rgba(255,255,255,.4)'); } }
    if (perde) { const e = w * .34; for (const u of [o - w - .12, o + w + .12 - e]) { q(u, u + e, 1.12, 2.72, perde); for (const k of [.35, .7]) g.cizgi([P(u + e * k, 1.14), P(u + e * k, 2.7)], 'rgba(22,36,58,.16)', 1); } g.cizgi([P(o - w - .22, 2.74), P(o + w + .22, 2.74)], '#3D4D62', 2.2); }
  }
  /* Satın alınan süsler */
  function kahve(g) { g.box(6.72, .18, .9, .6, .46, .62, DK); g.box(6.78, .64, .98, .48, .1, .05, ['#CBD5DF', '#A3B0BF', '#8593A5']); g.box(6.8, .6, 1.28, .44, .1, .16, ['#CBD5DF', '#A3B0BF', '#8593A5']); g.silindir(7.02, .7, 1.03, .07, .12, '#7A4A28', '#EEF2F6'); g.box(6.8, .24, 1.52, .44, .3, .1, ['#F9BE62', '#F0A233', '#CC7F1A']); }
  /* Halı: 1 klasik, 2 yuvarlak, 3 çizgili, 4 kareli, 5 kalp, 6 yıldız, 7 püsküllü. Yön: ekranda yukarı bakar */
  function hali(g, x, y, tip = 1, renk = 0) {
    if (!tip) return; const h = (K.KOLTUK[renk] || K.KOLTUK[0])[1], ko = ton(h, -.22), ak = '#EEF2F6', am = renk === 4 || renk === 5 ? '#E2495A' : '#F0A233', cx = x + 1.35, cy = y + .62, q = (e, f) => g.poly([[x + e, y + e], [x + 2.7 - e, y + e], [x + 2.7 - e, y + 1.25 - e], [x + e, y + 1.25 - e]], f), S = (P, r, f) => g.poly(P.map(([a, b]) => [cx + (a - b) * r, cy + (-a - b) * r]), f);
    if (tip === 2) { for (const [r, f] of [[.72, ko], [.63, ak], [.54, h], [.32, am], [.18, ak]]) g.disk(cx, cy, 0, r, f, 'z', 34); }
    else if (tip === 5) { const P = []; for (let i = 0; i < 40; i++) { const t = i / 20 * Math.PI; P.push([16 * Math.sin(t) ** 3 / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) / 17 * 1.25]); } S(P, .56, ko); S(P, .49, ak); S(P, .42, h); }
    else if (tip === 6) { const P = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .46 : 1; return [Math.sin(i * Math.PI / 5) * r, Math.cos(i * Math.PI / 5) * r * 1.25]; }); S(P, .62, ko); S(P, .5, h); S(P, .24, am); }
    else {
      if (tip === 7) for (let i = 0; i < 12; i++) { const v = y + .06 + i * .103; g.cizgi([[x - .13, v], [x, v]], ak, 1.6); g.cizgi([[x + 2.7, v], [x + 2.83, v]], ak, 1.6); }
      q(0, ko); q(.1, ak); q(.17, h);
      if (tip === 3) for (let i = 0; i < 4; i++) g.poly([[x + .32 + i * .56, y + .17], [x + .6 + i * .56, y + .17], [x + .6 + i * .56, y + 1.08], [x + .32 + i * .56, y + 1.08]], i % 2 ? am : ak);
      else if (tip === 4) for (let i = 0; i < 8; i++) for (let k = i % 2; k < 3; k += 2) { const a = 2.36 / 8, b = .91 / 3; g.poly([[x + .17 + i * a, y + .17 + k * b], [x + .17 + i * a + a, y + .17 + k * b], [x + .17 + i * a + a, y + .17 + k * b + b], [x + .17 + i * a, y + .17 + k * b + b]], ak); }
      else if (tip === 7) for (const u of [.65, 1.35, 2.05]) { g.poly([[x + u - .3, cy], [x + u, cy - .3], [x + u + .3, cy], [x + u, cy + .3]], am); g.poly([[x + u - .15, cy], [x + u, cy - .15], [x + u + .15, cy], [x + u, cy + .15]], ak); }
      else g.cizgi([[x + .5, y + .62], [x + 2.2, y + .62]], am, 3);
    }
  }
  /* Hediye çıkartma: sol duvarda, saatin altında uçan roket */
  function cikartma(g) {
    const o = 3.32, z0 = 1.38, a = -.5, P = (x, y) => { const c = Math.cos(a), s = Math.sin(a); return [0, o - (x * c - y * s) * .5, z0 + (x * s + y * c) * .5]; }, d = (L, f) => g.poly(L.map(([x, y]) => P(x, y)), f), yuv = (x, y, r, f) => d(Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * .3927) * r, y + Math.sin(i * .3927) * r]), f);
    const G = [[-.32, -.5], [-.36, .1], [-.24, .6], [0, .95], [.24, .6], [.36, .1], [.32, -.5]]; d([[-.3, -.42], [-.72, -.72], [-.66, -.2], [-.34, .1]], '#D63A3A'); d([[.3, -.42], [.72, -.72], [.66, -.2], [.34, .1]], '#D63A3A'); d([[-.22, -.5], [0, -1.15], [.22, -.5]], '#F2BE22'); d([[-.12, -.5], [0, -.86], [.12, -.5]], '#F2791F'); d(G, '#F6F8FA'); d([[-.24, .6], [0, .95], [.24, .6]], '#D63A3A'); yuv(0, .2, .21, '#27466E'); yuv(0, .2, .14, '#7CC4F5');
    for (const [x, y, r] of [[.85, .55, .1], [-.75, .5, .08], [.75, -1, .07]]) d(Array.from({ length: 8 }, (_, i) => { const q = i % 2 ? r * .4 : r * 1.5; return [x + Math.sin(i * .785) * q, y + Math.cos(i * .785) * q]; }), '#F2BE22');
  }
  function bitki(g, x, y) { g.silindir(x, y, 0, .2, .34, '#5B3A22', '#D98A3A'); for (const [a, b, z, r, f] of [[-.1, .1, .62, .24, '#3E7D64'], [.14, -.08, .74, .24, '#4F9478'], [0, 0, 1, .25, '#62A98B'], [.12, .14, .58, .19, '#4F9478']]) { const [u, v] = g.p(x + a, y + b, z); g.c.fillStyle = f; g.c.beginPath(); g.c.ellipse(u, v, r * g.k, r * g.k * 1.15, a * 3, 0, 7); g.c.fill(); } }
  function tablo(g) { const q = (a, e, s, u, f) => g.poly([[a, 0, s], [e, 0, s], [e, 0, u], [a, 0, u]], f); q(6.05, 7.4, 1.95, 2.85, '#2C3A4D'); q(6.13, 7.32, 2.03, 2.77, '#F1F4F7'); g.poly([[6.2, 0, 2.08], [6.62, 0, 2.55], [6.9, 0, 2.25], [7.05, 0, 2.4], [7.25, 0, 2.08]], '#2F6FB5'); q(6.95, 7.12, 2.52, 2.69, '#F0A233'); }
  function cay(g, kahveli) {
    g.box(5.75, .1, 0, 1.75, .65, .9, CB); for (const i of [0, 1]) g.poly([[5.82 + i * .85, .75, .1], [6.58 + i * .85, .75, .1], [6.58 + i * .85, .75, .8], [5.82 + i * .85, .75, .8]], '#A3B0BF');
    g.box(5.9, .2, .9, .62, .45, .14, DK); g.silindir(6.21, .42, 1.04, .24, .36, '#EEF2F6', '#B9C4D0'); g.silindir(6.21, .42, 1.44, .16, .24, '#F9BE62', '#E0901F');
    if (kahveli) return kahve(g); for (const [x, y] of [[6.8, .3], [7.1, .45], [7.3, .25]]) g.silindir(x, y, .9, .08, .14, '#B4481A', '#DCE6F0');
  }
  /* Duvar apliği: yan true ise soldaki duvarda (u: y), değilse arkadaki duvarda (u: x). ayak: duvarı olmayan ofiste ayaklı lamba */
  function aplik(g, { yan, u, z, ayak }, isik = 0) { const R = isik ? (h => [ton(h, .7), ton(h, .45), ton(h, .15)])(K.ISIK[isik][1]) : ['#FFF6DE', '#F6DDAE', '#E8C78B'];
    if (ayak) { const [x, y] = ayak; g.disk(x, y, 0, .28, '#3D4D62'); g.cizgi([[x, y, 0], [x, y, z]], '#3D4D62', Math.max(1.5, g.k * .08)); g.silindir(x, y, z - .1, .26, .42, R[0], R[2]); return; }
    const B = (a, b, s, e, d, h, f) => yan ? g.box(b, u + a, s, d, e, h, f) : g.box(u + a, b, s, e, d, h, f); B(-.09, 0, z - .16, .18, .05, .34, DK); B(-.03, .05, z - .02, .06, .12, .06, DK); B(-.15, .13, z - .14, .3, .2, .34, R);
  }
  function koli(g, x, y) { g.box(x, y, 0, .75, .75, .5, CB); g.box(x, y + .3, .5, .75, .14, .01, AM); g.box(x + .1, y + .1, .51, .5, .5, .35, CB); g.box(x + .1, y + .28, .86, .5, .12, .01, BL); }
  function oda(g, x, y, w, d, [, f1, f2], karo) {
    const n = Math.round(d / .55); g.poly([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], f1);
    if (karo === 2) { for (let i = 0; i < w * d * 1.6; i++) g.disk(x + .1 + (i * 73 % 101) / 101 * (w - .2), y + .1 + (i * 47 % 89) / 89 * (d - .2), 0, .03, f2, 'z', 6); }   // düz: hafif benekli
    else if (karo === 3) { g.c.save(); g.yol([[x, y], [x + w, y], [x + w, y + d], [x, y + d]]); g.c.closePath(); g.c.clip(); const a = w / Math.round(w / .5); for (let i = 0; i * a < w - .01; i++) for (let j = -.6; j < d + .6; j += .24) g.cizgi(i % 2 ? [[x + i * a, y + j + a], [x + i * a + a, y + j]] : [[x + i * a, y + j], [x + i * a + a, y + j + a]], f2, .9); g.c.restore(); }
    else if (karo === 5) { const n = Math.round(w / .5); for (let i = 1; i < n; i += 2) g.poly([[x + w * i / n, y], [x + w * (i + 1) / n, y], [x + w * (i + 1) / n, y + d], [x + w * i / n, y + d]], f2); }
    else if (karo === 4) { const p = Math.round(w / .6), q = Math.round(d / .6); for (let i = 1; i < p; i++) g.cizgi([[x + w * i / p, y], [x + w * i / p, y + d]], f2, 1.1); for (let j = 1; j < q; j++) g.cizgi([[x, y + d * j / q], [x + w, y + d * j / q]], f2, 1.1); }
    else if (karo) { const p = Math.round(w / .78), q = Math.round(d / .78), a = w / p, b = d / q; for (let i = 0; i < p; i++) for (let j = i % 2; j < q; j += 2) g.poly([[x + i * a, y + j * b], [x + i * a + a, y + j * b], [x + i * a + a, y + j * b + b], [x + i * a, y + j * b + b]], f2); }
    else for (let i = 1; i < n; i++) g.cizgi([[x, y + d * i / n], [x + w, y + d * i / n]], f2, .8);
    g.poly([[x, y + d, -ESIK], [x + w, y + d, -ESIK], [x + w, y + d, 0], [x, y + d, 0]], '#8593A5'); g.poly([[x + w, y, -ESIK], [x + w, y + d, -ESIK], [x + w, y + d, 0], [x + w, y, 0]], '#6E7E92');
  }
  /* Alınan ekipman ilk odada görünür: masanın altında kurutucu, alet kutusu, güç kaynağı ve tablalar, kolilerin yanında ambalaj ruloları */
  function donanim(g, D) {
    if (D.kurutucu) { g.box(.75, 1.3, 0, .8, .5, .5, ['#EEF2F6', '#CBD5DF', '#A3B0BF']); g.disk(1.15, 1.81, .26, .19, '#F0A233', 'y'); g.disk(1.15, 1.82, .26, .07, '#EEF2F6', 'y'); }
    if (D.alet) { g.box(1.95, 1.36, 0, .75, .42, .3, ['#E85B58', '#D43838', '#A82A2A']); g.box(2.2, 1.52, .3, .25, .1, .08, DK); }
    if (D.ups) { g.box(3.1, 1.3, 0, .42, .5, .5, ['#4A5563', '#2D343E', '#1E242C']); g.disk(3.31, 1.81, .38, .05, '#57E08C', 'y'); }
    if (D.tabla) for (let i = 0; i < 4; i++) g.box(3.95, 1.2, i * .09, .95, .6, .05, i % 2 ? ['#F9D250', '#E0B52C', '#BD9417'] : ['#5E6B7B', '#46525F', '#333D48']);
  }
  function rulo(g, x, y) { g.silindir(x, y, 0, .14, .85, '#C99A5E', '#DDB57C'); g.silindir(x + .02, y + .34, 0, .12, .6, '#5E95CF', '#9CC2E8'); }
  function arsa(g, x, y, w, d, sol) {
    if (g.arsaYok) return;   // odaya bitişik kenar çizilmez
    const q = [[x, y, -ESIK], [x + w, y, -ESIK], [x + w, y + d, -ESIK], [x, y + d, -ESIK]]; g.poly(q, 'rgba(47,111,181,.10)'); g.cizgi(sol ? q : [...q.slice(1), q[0]], '#2F6FB5', 2, [7, 6]);
  }

  // Yazıcı yerleri: sıra numarasına göre oda köşesi
  const YER = []; for (const [x, y] of [[0, 0], [W1 - .1, 0], [W1 - .1, 7], [0, 7]]) for (const yy of [.25, 5.05]) for (const xx of [.75, 3.1]) YER.push([x + xx, y + yy]);
  /* Binanın eni ve derinliği. 4. atölyeyle L biçimi tam kareye tamamlanır */
  const enOf = a => a >= 2 ? W1 + W2 : W1, derin = a => a >= 4 ? D2 * 2 : a ? D2 : D1;
  const kat = i => { const y = YER[i][1]; return y < 4 ? 0 : y < 7 ? 1 : y < 11 ? 2 : 3; };

  /* Gece: 20.00'de kararmaya başlar, 21.30'da lamba yanar, 22.00'de dışarısı karanlıktır; 06.00-08.00 arası aydınlanır. */
  const yumusak = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const karanlik = s => s >= 12 ? yumusak((s - 20) / 2) : yumusak((8 - s) / 2), lamba = s => s >= 12 ? yumusak((s - 21.5) / .3) : yumusak((7.5 - s) / .5);
  const GECE = [11, 19, 34], DIS = .9, gr = a => `rgba(${GECE},${a})`;
  const zemin = s => { const a = DIS * karanlik(s); return `rgb(${[221, 228, 236].map((v, i) => Math.round(v * (1 - a) + GECE[i] * a))})`; };   // sahnenin dışıyla aynı renk

  /* İnsan: ayakları (0,0)'da, orta boy 66 birim. Oyuncu, ekip, kurye ve konuşma portreleri hep bununla çizilir.
     yuzb, iz, gozb, kas, burun, agiz: yüz biçimleri (0 varsayılan); yakin: karakter ekranındaki ayrıntılı yüz; mim: { bx, by, kas, gul, kirp, eg } anlık mimik
     ten, goz, sac: renk; tip: saç modeli; sakal 0-3; boy, yapi 0-2; gom/on/tur: kıyafet; aks: aksesuar */
  const SEKIL = new Map(), sekil = s => { let p = SEKIL.get(s); if (!p) SEKIL.set(s, p = new Path2D(s)); return p; };   // her karede yeniden çözülmesin
  const TON = {}, ton = (h, v) => TON[h + v] || (TON[h + v] = '#' + [1, 3, 5].map(i => { const n = parseInt(h.substr(i, 2), 16); return Math.round(v < 0 ? n * (1 + v) : n + (255 - n) * v).toString(16).padStart(2, '0'); }).join(''));
  const SAKIN = { bx: 0, by: 0, kas: 0, gul: 0, kirp: 0, eg: 0 }, GOZLER = [[1.85, 2.05, 0], [2.1, 1.65, .16], [1.95, 1.2, .04], [2.15, 2.45, 0]], KASLAR = [[1, 0], [1.7, 0], [.55, .1], [.9, .75]];   // göz: en, boy, eğim; kaş: kalınlık, kavis
  const YUZLER = ['M-7.5-2C-7.5-10 7.5-10 7.5-2C7.6 2.8 6.2 6 3.6 7.900Q0 9.7-3.6 7.900C-6.2 6-7.6 2.8-7.5-2Z', 'M-7.7-1.500C-7.9-10 7.9-10 7.7-1.500C8.2 4 6.6 6.8 4.2 8Q0 9.5-4.2 8C-6.6 6.8-8.2 4-7.7-1.500Z', 'M-7.5-2C-7.5-10 7.5-10 7.5-2C7.6 2 7.4 4.6 6.4 6.300L3.8 8.500Q0 9.5-3.8 8.500L-6.4 6.300C-7.4 4.6-7.6 2-7.5-2Z', 'M-7.4-2C-7.5-10 7.5-10 7.4-2C7.2 2.4 4.9 6 2.3 9Q0 10.4-2.3 9C-4.9 6-7.2 2.4-7.4-2Z'];
  const BURUNZ = ['M-.4 2.200Q.6 3.1 1.6 2.200', 'M1.7-.6Q1.4 1 2 1.900Q1.9 2.9 .7 2.700Q0 2.8-.3 2.200', 'M-1.1 1.600Q-1.7 2.7-.5 2.700Q.6 3.3 1.7 2.700Q2.9 2.7 2.3 1.600', 'M1.2-1.300Q3.2 .3 2.3 2.100Q1.9 3 .5 2.800Q-.1 2.7-.3 2.200'];
  const BURUNLAR = ['M1 .8Q2.5 2.4 .7 2.500', 'M1-.8L2.2 2.200Q1.8 2.8 .5 2.700', 'M-1 2.100Q-.6 3.1 .7 2.900Q2.2 3.1 2.6 2.100', 'M.9-1.200Q3.3 .2 2.5 2.300Q2 3 .6 2.700'];
  function insan(c, o) {
    const E = [.9, 1, 1.14][o.yapi ?? 1], d = ((o.boy ?? 1) - 1) * 3.6, ka = !!o.kadin, T = o.ten || '#EDBB96', T2 = ton(T, -.15), S = o.sac || '#3B2A22', S2 = ton(S, .2), G = o.gom, G2 = ton(G, -.13), tur = o.tur || 'tis', on = o.on || '#235691', ozl = tur === 'dino' || tur === 'robot', P = tur === 'tulum' ? on : tur === 'dino' ? G : tur === 'robot' ? ton(G, -.3) : '#3A4C66', P2 = ton(P, -.18);
    const t = o.t || 0, a = o.yuruyor ? Math.sin(t * 11) : 0, nef = o.yuruyor ? Math.abs(a) * 1.1 : Math.sin(t * 2.1) * .35, arka = o.arka, kisaKol = tur === 'tis' || tur === 'tulum', sh = (ka ? 9.3 : 11.2) * E, wa = (ka ? 6.2 : 8.2) * E, hi = (ka ? 8 : 8.1) * E, tip = o.kask ? 'kisa' : o.tip || (ka ? 'uzun' : 'kisa');
    const cz = (w, f, ...p) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }, el = (x, y, rx, ry, f, u = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, u, 0, 7); c.fill(); }, R = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }, yol = (f, s) => { c.fillStyle = f; c.fill(sekil(s)); };
    const yol2 = (x, y, r) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); };
    c.save(); c.lineCap = c.lineJoin = 'round';
    // Bacaklar ve ayakkabılar
    if (tur === 'dino') { const u = Math.sin(t * (o.yuruyor ? 11 : 1.7)) * 1.6; c.save(); c.translate(0, u * .3); yol(ton(G, -.1), 'M2-31C-9-31-15-22-20-17.500C-24-13.5-28.5-13-31.5-16C-30-8.5-22-6.5-15.5-9.500C-8-13-3-17 3-19Z'); for (const [x, y, z] of [[-11.5, -26.5, 3.4], [-17, -20.5, 3], [-22.5, -16.2, 2.4]]) { c.fillStyle = '#F0A233'; c.beginPath(); c.moveTo(x - z * .3, y + z * .9); c.lineTo(x - z, y - z); c.lineTo(x + z, y - z * .1); c.fill(); } c.restore(); }
    for (const s of [-1, 1]) { const q = a * s, kal = Math.max(0, q) * 3, hx = s * 3.8 * E, fx = hx + s * .5 + q * 1.8; if (tur !== 'pelerin') cz(6.6 * E, s > 0 ? P2 : P, hx, -26 - d, hx + s * .3 + q * 1.6, -14 - d / 2 - kal * .8, fx, -5 - kal); R(fx - 3.3, -5 - kal, 8.4, 5, [2.6, 3, 1.4, 1.4], '#22304A'); R(fx - 3.3, -1.3 - kal, 8.4, 1.4, .7, '#EEF2F6'); }
    c.translate(0, -d - nef);
    const arkaSac = () => {
      if (tip === 'uzun') yol(ton(S, -.12), 'M-8.8-59C-9.5-69 9.5-69 8.8-59C9.6-51 10-45 8.6-39.500C5-37.5-5-37.5-8.6-39.500C-10-45-9.6-51-8.8-59Z');
      else if (tip === 'kut') yol(ton(S, -.12), 'M-9-59C-9.5-69 9.5-69 9-59C10-54 9.8-50 8.8-47.500C5-46-5-46-8.8-47.500C-9.8-50-10-54-9-59Z');
      else if (tip === 'kuyruk') { const u = Math.sin(t * (o.yuruyor ? 11 : 2)) * .9; c.fillStyle = ton(S, -.12); c.beginPath(); c.moveTo(-5, -64); c.bezierCurveTo(-15, -65, -14 + u, -52, -11 + u * 2, -45); c.bezierCurveTo(-9 + u, -48, -7, -54, -5, -58); c.fill(); }
      else if (tip === 'topuz') { el(0, -68.6, 4.6, 4.2, S); el(-1, -69.5, 2.2, 1.6, S2); }
      else if (tip === 'kivircik') for (const [x, y, r] of [[-7.5, -56, 3.6], [7.5, -56, 3.6], [-8.4, -60.5, 3.8], [8.4, -60.5, 3.8]]) el(x, y, r, r, ton(S, -.12));
    };
    if (!arka) arkaSac();
    // Kollar: omuz, dirsek, el
    const kol = (s, ex, ey, hx, hy) => { const f = s > 0 ? G2 : G, x = s * (sh - 2.6), y = -43.2, w = 5.7 * (E * .5 + .5); if (tur === 'pelerin'); else if (kisaKol) { cz(w - 1, s > 0 ? T2 : T, x, y, ex, ey, hx, hy); cz(w + .5, f, x, y, x + (ex - x) * .72, y + (ey - y) * .72); } else { cz(w, f, x, y, ex, ey, hx, hy); } el(hx, hy + .6, 2.6, 2.9, s > 0 ? T2 : T); };
    const yan = s => kol(s, s * (sh + .5), -34, s * (sh + .1) - a * s * 1.5, -26 + a * s * 2.4), onde = o.yuk || o.tamir || o.alkis || o.cay || o.tel || o.tikla; if (!onde) { yan(-1); yan(1); } else if ((o.cay || o.tel || o.tikla) && !o.yuk) yan(-1);
    // Boyun ve gövde
    if (tur === 'kap') yol(ton(G, -.22), 'M-8.5-46C-9-53 9-53 8.5-46Z');
    if (tur !== 'pelerin') R(-3.1, -52, 6.2, 8, 2, T2); const gov = sekil(`M-3.4-47.4C-${sh * .7}-47-${sh}-46-${sh}-42.500C-${sh * .92}-38-${wa}-37-${wa}-33C-${wa}-30-${hi}-28-${hi}-24.200Q0-22.6 ${hi}-24.200C${hi}-28 ${wa}-30 ${wa}-33C${wa}-37 ${sh * .92}-38 ${sh}-42.500C${sh}-46 ${sh * .7}-47 3.4-47.4Q0-44.6-3.4-47.4Z`.replace(/--/g, '-'));
    if (tur === 'pelerin') {   // görünmezlik pelerini: gövde yerine belli belirsiz bir ışıltı
      const pel = sekil('M-3-50C-12-47-14-30-13-12Q0-8 13-12C14-30 12-47 3-50Q0-48-3-50Z'); c.fillStyle = 'rgba(205,228,248,.2)'; c.fill(pel); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .9; c.setLineDash([3, 3.4]); c.lineDashOffset = -t * 5; c.stroke(pel); c.setLineDash([]);
      for (const [x, y, z] of [[-8, -34, 0], [7, -40, 1.2], [2, -21, 2.3], [9, -18, 3.1]]) { const v = Math.max(0, Math.sin(t * 2.4 + z * 2)); c.globalAlpha = .35 + v * .65; yol2(x, y, 1 + v * 1.7); } c.globalAlpha = 1;
    } else { c.fillStyle = G; c.fill(gov); } c.save(); if (tur === 'pelerin') c.beginPath(), c.rect(0, 0, 0, 0), c.clip(); else c.clip(gov); c.fillStyle = 'rgba(14,24,40,.1)'; c.fillRect(wa * .45, -50, 14, 30);
    if (tur === 'ceket' && !arka) { yol(on, 'M-2.8-48L2.8-48L2.2-22L-2.2-22Z'); cz(.8, ton(G, -.35), -2.8, -47, -2.2, -23); cz(.8, ton(G, -.35), 2.8, -47, 2.2, -23); }
    if (tur === 'tulum') { R(-hi - 1, -31, hi * 2 + 2, 10, 0, on); if (!arka) R(-5.6 * E, -40.5, 11.2 * E, 11, 1.6, on); for (const s of [-1, 1]) cz(2, on, s * 4.4 * E, arka ? -31 : -39.5, s * 5.6 * E, -47.5); if (!arka) { R(-3, -37.5, 6, 4.4, 1, ton(on, .16)); for (const s of [-1, 1]) el(s * 4.4 * E, -39.2, .9, .9, '#F9BE62'); } else cz(2, on, -4.4 * E, -31, 5.6 * E, -47.5); }
    if (tur === 'onluk') { if (!arka) { R(-5.8 * E, -41, 11.6 * E, 20, 2, on); R(-3.6, -31.5, 7.2, 5, 1.2, ton(on, .16)); } for (const s of [-1, 1]) cz(1.4, on, s * 4.8 * E, arka ? -34 : -40.5, s * 3.2, -47); cz(1.4, on, -wa - 1, -33.5, wa + 1, -33.5); }
    c.restore();
    if (tur === 'dino') { if (!arka) { el(.6, -33, 5.4 * E, 9.4, ton(G, .55)); for (let i = 0; i < 4; i++) cz(.8, ton(G, .2), -3.6, -39 + i * 4, 4.8, -39 + i * 4); } else for (let i = 0; i < 3; i++) { c.fillStyle = '#F0A233'; c.beginPath(); c.moveTo(-2.6, -40 + i * 6); c.lineTo(0, -45.5 + i * 6); c.lineTo(2.6, -40 + i * 6); c.fill(); } }
    if (tur === 'robot') {
      const q = sh - .4; R(-q, -47.5, q * 2, 25, 3, G); R(q - 4, -47.5, 4, 25, [0, 3, 3, 0], G2); for (const s of [-1, 1]) for (const y of [-45, -25]) el(s * (q - 2), y, .8, .8, ton(G, -.4));
      if (!arka) { R(-6.4, -43, 12.8, 9, 1.6, '#1F2B3B'); c.strokeStyle = '#5CE0B8'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(-5 + i, -38.5 - Math.sin(i * 1.3 + t * 6) * 2.2); c.stroke(); for (const [i, f] of ['#E2694C', '#F0A233', '#5CC48C'].entries()) { c.globalAlpha = Math.sin(t * 3 + i * 2) > -.2 ? 1 : .35; el(-4.4 + i * 4.4, -29.5, 1.5, 1.5, f); } c.globalAlpha = 1; } else R(-5, -42, 10, 12, 1.6, ton(G, -.25));
    }
    if (!arka) {
      if (tur === 'tis') { c.strokeStyle = ton(G, -.25); c.lineWidth = 1.1; c.beginPath(); c.arc(0, -48.2, 3.7, .35, Math.PI - .35); c.stroke(); R(2.6 * E, -41.5, 3, 2.6, .7, 'rgba(255,255,255,.55)'); }
      else if (tur === 'gom') { yol(ton(G, .22), 'M-3.6-48L0-44L-3.4-42.400L-5.4-46.800ZM3.6-48L0-44L3.4-42.400L5.4-46.800Z'); cz(.7, ton(G, -.28), 0, -43.5, 0, -24.5); for (let i = 0; i < 4; i++) el(0, -40.5 + i * 4.4, .65, .65, '#F6F8FA'); }
      else if (tur === 'kap') { cz(.9, '#fff', -1.8, -45.5, -2.1, -40.5); cz(.9, '#fff', 1.8, -45.5, 2.1, -41.5); yol(ton(G, -.16), 'M-5.4-32.500L5.4-32.500L7-26.500L-7-26.500Z'); c.strokeStyle = ton(G, -.22); c.lineWidth = 1.6; c.beginPath(); c.arc(0, -48.5, 4.6, .3, Math.PI - .3); c.stroke(); }
      else if (tur === 'ceket') { yol(ton(G, .14), 'M-3-48.500L-6.4-46.500L-4.2-41.500L-2.4-44ZM3-48.500L6.4-46.500L4.2-41.500L2.4-44Z'); }
    }
    // Öndeki eller ve taşıdıkları
    if (o.yuk) { for (let j = 0; j < o.yuk; j++) { const y = -39 - j * 12; R(-9.5, y, 19, 12.5, 1.5, '#F0A233'); R(-9.5, y, 19, 4, [1.5, 1.5, 0, 0], '#F9BE62'); R(-1.6, y, 3.2, 12.5, 0, '#CC7F1A'); } kol(-1, -sh - .8, -34.5, -8.4, -29.5); kol(1, sh + .8, -34.5, 8.4, -29.5); }
    else if (o.tamir) { const v = Math.sin(t * 17) * 2.6; kol(-1, -sh - .6, -35, -4, -33); cz(2.4, '#8593A5', sh + 2.5, -46 - v, sh + 4.5, -57 - v); c.strokeStyle = '#8593A5'; c.lineWidth = 2; c.beginPath(); c.arc(sh + 5, -60 - v, 2.6, -.4, Math.PI + .9); c.stroke(); kol(1, sh + 2.4, -36.5, sh + 2.5, -46 - v); c.fillStyle = '#F9BE62'; for (let j = 0; j < 4; j++) { const z = (t * 2.3 + j / 4) % 1, u = j * 1.7 + 4; c.globalAlpha = 1 - z; c.beginPath(); c.arc(sh + 5 + Math.cos(u) * z * 14, -60 + Math.sin(u) * z * 12, 1.6, 0, 7); c.fill(); } c.globalAlpha = 1; }
    else if (o.tikla) { const v = Math.max(0, Math.sin(t * 15)) * 3.4; kol(1, sh + 3.4, -38, sh + 4.6 + v, -48.5); }
    else if (o.alkis) { const v = Math.abs(Math.sin(t * 9)) * 4.5; kol(-1, -sh - 1.6, -36.5, -1.8 - v, -43); kol(1, sh + 1.6, -36.5, 1.8 + v, -43); }
    const kafa = () => {
      const eg = o.tel ? 1 : 0, Z = o.yakin, mi = o.mim || SAKIN; c.save(); c.translate(.5, -57.6 + eg); if (o.tel) c.rotate(.07); else if (mi.eg) c.rotate(mi.eg);
      if (tur === 'dino') yol(ton(G, -.12), 'M-9.8 7.500C-14-15 14-15 10.2 7.500C6 11-6 11-9.8 7.500Z'); else if (tur === 'robot') { R(-10.6, -12.5, 21.4, 22, 3.4, ton(G, -.16)); for (const s of [-1, 1]) R(s * 11.2 - 1.6, -3.5, 3.2, 6.5, 1.2, ton(G, -.35)); }
      if (arka) { el(0, 0, 7.8, 8.6, tip === 'kel' ? T : S); for (const s of [-1, 1]) el(s * 7.6, .8, 1.5, 2.1, T2); if (tip === 'kel') el(-2, -4, 3, 2, ton(T, .25)); else el(-1.5, -4.5, 4.5, 2.4, S2, -.3); }
      else {
        for (const s of [-1, 1]) { el(s * 7.5, .9, 1.7, 2.3, s > 0 ? T2 : T); }
        if (Z) for (const s of [-1, 1]) { c.strokeStyle = ton(T, -.28); c.lineWidth = .45; c.beginPath(); c.arc(s * 7.7, .9, 1.05, s > 0 ? -1.9 : 1.2, s > 0 ? 1.9 : 5); c.stroke(); }
        const yz = YUZLER[o.yuzb || 0]; yol(T, yz);
        if (Z) {   // yakından: yanak, çene ve alın gölgesi
          c.save(); c.clip(sekil(yz)); c.fillStyle = ton(T, -.1); c.globalAlpha = .5; c.beginPath(); c.moveTo(9, -9); c.bezierCurveTo(4.6, -2, 7.4, 4, 1.6, 10.5); c.lineTo(10, 11); c.fill(); c.globalAlpha = 1;
          const g = c.createLinearGradient(0, -8, 0, -2.8); g.addColorStop(0, ton(T, -.26)); g.addColorStop(1, ton(T, -.26) + '00'); if (tip !== 'kel') { c.fillStyle = g; c.fillRect(-9, -8, 18, 5.4); }
          for (const s of [-1, 1]) { const x = .2 + s * 4.9, y = 3.3 - mi.gul * .4, q = c.createRadialGradient(x, y, 0, x, y, 2.9); q.addColorStop(0, 'rgba(224,104,86,.42)'); q.addColorStop(1, 'rgba(224,104,86,0)'); c.fillStyle = q; c.fillRect(x - 3, y - 3, 6, 6); }
          c.globalAlpha = .35; el(-2.2, -5, 2.6, 1.1, ton(T, .5), -.2); c.globalAlpha = 1; c.restore();
        } else { c.globalAlpha = .28; el(-4.7, 3.5, 1.7, 1.1, '#E0705C'); el(5.1, 3.5, 1.7, 1.1, '#E0705C'); c.globalAlpha = 1; }
        const iz = o.iz || 0; if (iz === 1) for (const [x, y] of [[-5.2, 2.7], [-4, 3.4], [-3, 2.6], [-4.6, 4.1], [4, 2.7], [5.2, 3.4], [6, 2.5], [4.7, 4.1], [-.4, 1.7]]) el(x, y, .32, .28, 'rgba(146,70,38,.6)'); else if (iz === 2) el(4.3, 5.2, .55, .55, ton(T, -.62)); else if (iz === 4) { cz(.6, ton(T, -.22), -5.6, 1.9, -3.7, 4.9); for (const u of [.25, .6]) cz(.4, ton(T, -.3), -5.6 + u * 1.9 - .7, 1.9 + u * 3 + .3, -5.6 + u * 1.9 + .7, 1.9 + u * 3 - .3); }
        // Sakal ve bıyık
        const SK = o.sakal || 0; if (Z && SK === 1) { c.save(); c.clip(sekil('M-7.5-.5C-7.6 3.5-6.4 7-3.8 8.600Q0 10.8 3.8 8.600C6.4 7 7.6 3.5 7.5-.5C6.9 1.8 5.8 3.2 3.9 3.200Q.4 2.2-3 3.200C-5.2 3.2-6.8 1.8-7.5-.5Z')); for (let i = 0; i < 320; i++) el(-7.6 + (i * 0.618034 % 1) * 15.2, i / 30.5, .1, .1, ton(S, -.1)); c.restore(); } if (SK === 1 || SK === 3) { c.globalAlpha = SK === 1 ? .26 : 1; yol(S, 'M-7.5-.5C-7.6 3.5-6.4 7-3.8 8.600Q0 10.8 3.8 8.600C6.4 7 7.6 3.5 7.5-.5C6.9 1.8 5.8 3.2 3.9 3.200Q.4 2.2-3 3.200C-5.2 3.2-6.8 1.8-7.5-.5Z'); c.globalAlpha = 1; }
        if (SK >= 2) yol(S, 'M.4 2.900C-1.4 2.1-3.3 3-3.9 4.700C-2.4 5-.6 4.7.4 4.200C1.4 4.7 3.2 5 4.7 4.700C4.1 3 2.2 2.1.4 2.900Z');
        // Gözler, kaşlar, burun, ağız
        const kirp = (t + (o.n || 0) * 1.3 + (o.ben ? .7 : 0)) % 3.7 < .13, bx = (o.tel ? .2 : .5) * (o.mim ? .4 : 1) + mi.bx * .75, by = .2 + eg * .5 + mi.by * .6;
        const [gx, gy, ge] = GOZLER[o.gozb || 0], gyy = gy * (1 - mi.gul * .14), kr = tip === 'kel' && !o.sakal ? ton(T, -.5) : ton(S, -.2), [kk, kv] = KASLAR[o.kas || 0], IR = o.goz || '#4A2E1B', ir = Math.min(1.5, gy * .8);
        for (const s of [-1, 1]) {
          const x = .4 + s * 3.1, kap = kirp || (mi.kirp && s > 0), e = ge * s, L = [x - gx * .97, -gyy * .49 + (s > 0 ? 0 : -ge * 2.6), x, -gyy * .98, x + gx * .97, -gyy * .54 + (s > 0 ? -ge * 2.6 : 0)];
          if (kap) { c.strokeStyle = '#22304A'; c.lineWidth = .9; c.beginPath(); c.moveTo(x - 1.6, .1); c.quadraticCurveTo(x, mi.kirp && !kirp ? -1 : .7, x + 1.6, .1); c.stroke(); }
          else if (Z) {
            c.save(); c.beginPath(); c.ellipse(x, 0, gx, gyy, -e, 0, 7); c.fillStyle = '#fff'; c.fill(); c.clip(); el(x + bx, by, ir, ir * 1.08, ton(IR, -.35)); el(x + bx, by, ir * .86, ir * .94, IR); el(x + bx, by + ir * .38, ir * .6, ir * .48, ton(IR, .32)); el(x + bx, by, ir * .45, ir * .5, '#101722'); el(x + bx - ir * .36, by - ir * .42, ir * .27, ir * .27, '#fff'); el(x + bx + ir * .38, by + ir * .36, ir * .13, ir * .13, 'rgba(255,255,255,.85)'); c.fillStyle = 'rgba(22,36,58,.17)'; c.fillRect(x - 3, -gyy, 6, gyy * .5); c.restore();
            c.strokeStyle = '#22304A'; c.lineWidth = ka ? .75 : .55; c.beginPath(); c.ellipse(x, 0, gx, gyy, -e, Math.PI * 1.06, Math.PI * 1.94); c.stroke(); c.strokeStyle = ton(T, -.18); c.lineWidth = .3; c.beginPath(); c.ellipse(x, -.55, gx * .95, gyy * 1.08, -e, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
            if (ka) for (const u of [.25, .55, .85]) { const px = x + s * Math.cos(u) * gx, py = -Math.sin(u) * gyy - ge * 1.6; cz(.38, '#22304A', px, py, px + s * .75, py - .35 - u * .35); }
          } else { el(x, 0, gx, gyy, '#fff', -e); el(x + bx, by, ir * .9, ir, IR); el(x + bx, by, ir * .47, ir * .53, '#141C28'); el(x + bx - .4, by - .6, .42, .42, '#fff'); cz(ka ? 1.05 : .75, '#22304A', ...L); if (ka) cz(.7, '#22304A', x + s * 1.7, -1.1, x + s * 2.6, -1.9); }
          const ky = -1.65 - gy - mi.kas * .8; c.strokeStyle = kr; c.lineWidth = (ka ? .85 : 1.25) * kk; c.beginPath(); c.moveTo(x - 1.8, ky - (s < 0 ? 0 : .3) + kv * .35); c.quadraticCurveTo(x + s * .3, ky - .15 - kv - mi.kas * .5, x + 1.8, ky - (s < 0 ? .3 : 0) + kv * .35); c.stroke();
        }
        // Burun
        if (Z) { c.globalAlpha = .4; el(1.5, .7, .55, 1.6, ton(T, -.14), -.12); c.globalAlpha = .45; el(.5, 1, .4, 1, ton(T, .55)); c.globalAlpha = 1; }
        c.strokeStyle = Z ? ton(T, -.32) : T2; c.lineWidth = Z ? .5 : 1; c.stroke(sekil((Z ? BURUNZ : BURUNLAR)[o.burun || 0]));
        // Ağız: gul arttıkça açılır
        { const A = o.agiz || 0, g = mi.gul, w = 2.2 + g * .7 + (A === 1 ? .5 : 0), du = o.ruj || (ka ? '#B8504C' : '#9A4F3E'), sol = 4.9 - (A === 2 ? 0 : g * .5), sag = 4.8 - (A === 2 ? -.1 : g * .5) - (A === 3 ? .9 : 0), dip = A === 2 ? 5.1 + g * 1.6 : 6.7 + g * .7, X = .5, acik = A === 1 || g > .55;
          if (acik) { const ag = () => { c.beginPath(); c.moveTo(X - w, sol); c.quadraticCurveTo(X, sol + .5, X + w, sag); c.quadraticCurveTo(X + w * .7, dip + 1.1, X, dip + 1.1); c.quadraticCurveTo(X - w * .7, dip + 1.1, X - w, sol); c.closePath(); }; c.fillStyle = '#7A2B2B'; ag(); c.fill(); c.save(); c.clip(); R(X - w, 4, w * 2, 1.75, .4, '#fff'); if (Z) el(X, dip + 1.1, 1.5, .9, '#D9706B'); c.restore(); c.strokeStyle = o.ruj || (Z ? ton(T, -.35) : du); c.lineWidth = o.ruj ? .85 : Z ? .5 : .6; ag(); c.stroke(); }
          else { if (Z) { c.fillStyle = o.ruj || ton(T, ka ? -.3 : -.2); c.globalAlpha = o.ruj ? 1 : .75; c.beginPath(); c.moveTo(X - w, sol); c.quadraticCurveTo(X - .9, (sol + dip) / 2 - 1.1, X, (sol + dip) / 2 - .45); c.quadraticCurveTo(X + .9, (sag + dip) / 2 - 1.1, X + w, sag); c.quadraticCurveTo(X, dip + (ka ? 1.7 : 1.1), X - w, sol); c.fill(); c.globalAlpha = 1; } c.strokeStyle = Z ? ton(o.ruj || '#9A4F3E', -.3) : du; c.lineWidth = Z ? .55 : ka ? 1.25 : 1; c.beginPath(); c.moveTo(X - w, sol); c.quadraticCurveTo(X, dip, X + w, sag); c.stroke(); if (Z && SK !== 3) { c.strokeStyle = ton(T, -.2); c.lineWidth = .4; c.beginPath(); c.moveTo(X - .9, dip + 1.5); c.quadraticCurveTo(X, dip + 1.9, X + .9, dip + 1.5); c.stroke(); } }
          if (SK !== 3 && (iz === 3 || Z && g > .3)) for (const s of [-1, 1]) { c.globalAlpha = iz === 3 ? 1 : g * .5; c.strokeStyle = ton(T, -.3); c.lineWidth = .55; c.beginPath(); c.arc(X + s * (w + .3), 4.7 - g * .5, .95, s > 0 ? -.9 : Math.PI - .9, s > 0 ? .9 : Math.PI + .9); c.stroke(); c.globalAlpha = 1; }
        }
        // Öndeki saç
        if (!o.kask && !ozl && o.aks !== 2) {
          if (tip === 'kisa') { yol(S, 'M-8.2 .5C-9.4-11.5 9.4-12.5 8.2 .5C7.6-1.2 7.3-2.8 7-4.400C4-3.9-1.5-4-4.2-6.300C-5-4.5-6.8-3.5-7.2-2C-7.5-1.2-7.9-.3-8.2 .5Z'); yol(S2, 'M-4.5-7.600C-1.5-9.6 3.5-9.5 5.5-7C2.5-8-1.5-8-4.5-7.600Z'); }
          else if (tip === 'dik') { yol(S, 'M-8.2 .5C-9-4-8.5-7-7-8.500L-7.4-11.500L-4.2-10L-2.6-13.200L.2-10.700L3-13L4.3-10.200L7.6-10.900L7-8C8.6-6 8.8-3 8.2 .5C7.5-1.5 7.2-3.5 6.4-5C2.5-4.2-2.5-4.2-6.2-5C-7-3.5-7.6-1.5-8.2 .5Z'); yol(S2, 'M-3-10L-2.3-11.700L-.5-9.500L2.8-11.500L3-9C1-8.3-1.5-8.5-3-10Z'); }
          else if (tip === 'kivircik') { for (const [x, y, r] of [[-7, -4, 2.9], [7.2, -4, 2.9], [-5.5, -7.5, 3.4], [5.7, -7.5, 3.4], [0, -9, 3.9], [-2.6, -6.3, 2.5], [2.4, -6.3, 2.5]]) el(x, y, r, r, S); el(-1.5, -10, 1.7, 1.1, S2, -.4); el(4.8, -8.6, 1.2, .9, S2, .5); }
          else if (tip === 'uzun' || tip === 'kut') { yol(S, 'M-8.5 5C-11-12.5 11-12.5 8.8 5C8.2 1.5 7.5-2 5.2-5.200C2-4.5-1.5-5.5-3-6.800C-4-4-7-1.5-7.3 1C-7.5 2.5-8 4-8.5 5Z'); yol(S2, 'M-4.2-7.800C-1-9.8 3.5-9.5 5.8-6.800C2.5-8-1-8-4.2-7.800Z'); }
          else if (tip === 'topuz' || tip === 'kuyruk') { yol(S, 'M-8.2 1.500C-9.6-12 9.6-12 8.3 1.500C7.9-1.5 6.8-4.2 4.5-5.700C1.5-5-3-5-5-5.900C-7-4-7.7-1.5-8.2 1.500Z'); yol(S2, 'M-4.5-7.600C-1.5-9.5 3.5-9.3 5.3-7C2.5-8-1.5-8-4.5-7.600Z'); }
          else if (tip === 'kel') el(-2.5, -6, 2.4, 1.1, ton(T, .3), -.35);
          if (Z && ['kisa', 'uzun', 'kut', 'topuz', 'kuyruk'].includes(tip)) { c.lineWidth = .35; c.strokeStyle = ton(S, -.28); for (const h of ['M-5.7-4.900C-5-6.500-3.6-7.500-1.6-7.900', 'M-3.4-6.500C-1.8-7.500 0-7.700 1.8-7.500', 'M1-5.900C2.6-6.700 4.200-6.700 5.500-5.700']) c.stroke(sekil(h)); }
        }
      }
      // Aksesuar
      if (o.kask) { yol('#F0A233', 'M-9-1.500C-10-14 10-14 9.2-1.500C5-3.5-5-3.5-9-1.500Z'); yol('#FFD08A', 'M-5-8.500C-2-11 3-11 5-8.500C2-9.4-2-9.4-5-8.500Z'); if (!arka) cz(1.3, '#CC7F1A', -8.8, -1.8, 0, -3.2, 9, -1.8); cz(1, '#2C3A4D', -7.8, -1, -5.5, 6.5); cz(1, '#2C3A4D', 8, -1, 5.7, 6.5); }
      else if (tur === 'dino') {   // başlık: gözleri, dişleri ve dikenleri olan bir kafa
        if (arka) el(0, -1, 10.2, 10.8, G); else { for (let i = 0; i < 5; i++) { const x = -6.6 + i * 3.4; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 1.5, -5.6); c.lineTo(x + 1.5, -5.6); c.lineTo(x, -2.4); c.fill(); } yol(G, 'M-10.4-2.500C-12-17 12.5-17 11.6-4.800C6-6.4-5-6.6-10.4-2.500Z'); for (const s of [-1, 1]) { el(.8 + s * 4.6, -13.6, 2.9, 3, G); el(1 + s * 4.6, -13.9, 2, 2.1, '#fff'); el(1.6 + s * 4.6, -13.8, 1, 1.2, '#141C28'); } el(7.2, -8.3, .6, .5, ton(G, -.4)); el(9.4, -7.8, .6, .5, ton(G, -.4)); }
        for (const [x, y, k] of arka ? [[0, -12, 3], [0, -5, 3], [0, 2, 2.6]] : [[-7.6, -12, 2.8], [-10.4, -6.500, 2.600]]) { c.fillStyle = '#F0A233'; c.beginPath(); c.moveTo(x - k * (arka ? 1 : .2), y + k); c.lineTo(x - (arka ? 0 : k * 1.2), y - k); c.lineTo(x + k, y + (arka ? k : -k * .3)); c.fill(); }
      }
      else if (tur === 'robot') { if (arka) { R(-10.6, -12.5, 21.4, 22, 3.4, G); R(-6, -7, 12, 8, 1.4, ton(G, -.25)); } else { R(-10.6, -12.5, 21.4, 7, [3.4, 3.4, 1, 1], G); R(-10.6, -12.5, 21.4, 2, [3.4, 3.4, 0, 0], ton(G, .35)); for (const s of [-1, 1]) el(s * 8, -8, .8, .8, ton(G, -.4)); } cz(1.3, ton(G, -.4), 0, -12.5, 0, -18.5); el(0, -19.6, 1.9, 1.9, Math.sin(t * 5) > 0 ? '#E2694C' : '#F9BE62'); }
      else if (o.aks === 2) { const f = o.sapka || '#2F6FB5'; if (tip !== 'kel') for (const s of [-1, 1]) R(s * 7.5 - 1.1, -4, 2.2, 5.5, 1, S); yol(f, 'M-8.6-3.500C-9.4-13 9.4-13 8.6-3.500Q0-5.7-8.6-3.500Z'); if (!arka) yol(ton(f, -.3), 'M-7-4.400C-2-6.3 5-6.2 8.5-4.400C11.5-3.6 13.2-2.6 13.3-1.800C8-3.2-2-3.4-7-4.400Z'); el(0, -10.8, 1, .7, ton(f, .3)); }
      if (o.aks === 1 && !arka) { c.strokeStyle = '#1B2636'; c.lineWidth = .95; for (const s of [-1, 1]) { c.fillStyle = 'rgba(200,225,250,.28)'; c.beginPath(); c.roundRect(.4 + s * 3.3 - 2.7, -2.3, 5.4, 4.9, 2); c.fill(); c.stroke(); } cz(.95, '#1B2636', -.2, -.2, 1, -.2); cz(.95, '#1B2636', -5.7, -.5, -7.5, -.1); cz(.95, '#1B2636', 6.5, -.5, 7.7, -.1); }
      if (o.aks === 3) { c.strokeStyle = '#2C3A4D'; c.lineWidth = 2; c.beginPath(); c.arc(0, -1, 9.4, Math.PI * 1.03, -.1); c.stroke(); R(-10.3, -2.5, 3.8, 7, 1.9, '#F0A233'); R(6.6, -2.5, 3.8, 7, 1.9, '#CC7F1A'); }
      c.restore();
    };
    kafa(); if (arka) arkaSac();
    if (o.cay && !o.yuk) { const v = Math.max(0, Math.sin(t * 1.5)), x = 9 - v * 4.5, y = -39 - v * 10, kh = o.x > 6.8; R(x - 1, y - 4.5, 5.4, 5.8, 1.2, '#fff'); R(x - 1, y - 4.5, 5.4, 1.7, .8, kh ? '#6B3F22' : '#B4481A'); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.arc(x + 5, y - 1.8, 1.5, -1.5, 1.5); c.stroke(); kol(1, sh + 1.2, -36, x + 1, y); if (o.ben || kh) for (let i = 0; i < 2; i++) { const z = (t * .6 + i / 2) % 1; c.fillStyle = `rgba(255,255,255,${.7 * (1 - z)})`; c.beginPath(); c.arc(x + 1.7 + Math.sin(z * 6) * 1.3, y - 6 - z * 10, 1.2 + z * 1.4, 0, 7); c.fill(); } }
    else if (o.tel && !o.yuk) { R(3.2, -43.5, 4.6, 7.6, 1, '#1B2636'); R(3.7, -42.9, 3.6, 6.2, .5, '#A9D2F5'); kol(1, sh + 1, -35.5, 6.5, -36); }
    c.restore();
  }
  /* Sürpriz arkadaşlar. Birimler insan() ile aynı, ayakları (0,0)'da. */
  function kedi(c, { t = 0, hal = 'otur' }) {
    const O = '#E8963A', K = '#C2701E', B = '#FCEBD5', el = (x, y, rx, ry, f, u = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, u, 0, 7); c.fill(); }, cz = (w, f, ...p) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); p.length === 4 ? c.lineTo(p[2], p[3]) : c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); };
    c.save(); c.lineCap = c.lineJoin = 'round';
    const kafa = (x, y, uyur) => { for (const s of [-1, 1]) { c.fillStyle = s < 0 ? O : K; c.beginPath(); c.moveTo(x + s * 5.4, y - 1); c.lineTo(x + s * 5, y - 8.6); c.lineTo(x + s * .9, y - 4.6); c.fill(); } el(x, y, 6, 5.2, O); for (const i of [-1, 0, 1]) cz(.9, K, x + i * 1.8, y - 4.9, x + i * 1.5, y - 2.9); el(x + .8, y + 2, 3.3, 2.3, B); el(x + .9, y + .9, .8, .55, '#C65B4C'); const kir = uyur || t % 4 < .14; for (const s of [-1, 1]) if (kir) cz(.9, '#22304A', x + .8 + s * 2.8 - 1.1, y - .7, x + .8 + s * 2.8, y + .1, x + .8 + s * 2.8 + 1.1, y - .7); else { el(x + .8 + s * 2.8, y - .8, 1.25, 1.5, '#D5E86A'); el(x + 1 + s * 2.8, y - .8, .5, 1.2, '#141C28'); } for (const s of [-1, 1]) cz(.4, '#fff', x + .8 + s * 3, y + 1.8, x + .8 + s * 7, y + 1.2); };
    if (hal === 'uyu') { const n = Math.sin(t * 1.8) * .35; el(0, -5.4, 11.5, 5.9 + n, O); for (const i of [-1, 0, 1]) cz(1.3, K, i * 3.6 - 2, -10.6 - n, i * 3.6 - 2.6, -7.4); cz(3.4, O, -10, -4, -6, .6, 4, -1); cz(3.4, K, 2, -1.1, 3.4, -1.2); kafa(7.5, -4.6, true); for (let i = 0; i < 2; i++) { const z = (t * .35 + i / 2) % 1; c.globalAlpha = Math.sin(z * Math.PI); c.fillStyle = '#46566B'; c.font = `700 ${5 + z * 4}px system-ui, sans-serif`; c.fillText('z', 13 + z * 5, -12 - z * 13); } c.globalAlpha = 1; }
    else if (hal === 'yuru') { const a = t * 13; for (const [x, f] of [[-6.5, 0], [-4.5, 3.1], [5, 1.6], [7, 4.7]]) cz(2.7, f > 3 ? K : O, x, -8, x + Math.sin(a + f) * 2.8, -1.2); cz(3, O, -8.5, -11, -15, -13, -13.5 + Math.sin(t * 5) * 1.2, -21); el(0, -10.4, 10, 4.9, O); for (const i of [-1, 0, 1]) cz(1.2, K, i * 3.4 - 1, -15, i * 3.4 - 1.5, -11.8); kafa(10.5, -15.5); }
    else { const u = Math.sin(t * 2) * 2.4; cz(3, O, -4, -2.5, -13, -1.5, -12, -8 - u); el(0, -7.4, 6.2, 7.6, O); el(2, -7, 3.4, 5.4, B); for (const y of [-10, -7, -4]) cz(1.2, K, -6, y, -3.6, y + .3); for (const x of [.6, 4]) el(x, -1.2, 2.1, 1.5, B); kafa(1.6, -17.6); }
    c.restore();
  }
  const DISKO = ['#F0A233', '#5E95CF', '#E0708C', '#5CC48C'];
  function diskoTop(c, x, y, r, t) { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#8593A5'; c.fill(); c.clip(); const n = 7; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = Math.sin(i * 2.1 + j * 3.7 + Math.floor(t * 4 + i) * 1.9); c.fillStyle = v > .82 ? '#fff' : v > .5 ? DISKO[(i + j) % 4] : v > -.2 ? '#C9D3DE' : '#A3B0BF'; c.fillRect(x - r + i * 2 * r / n + .3, y - r + j * 2 * r / n + .3, 2 * r / n - .6, 2 * r / n - .6); } c.restore(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - r * .35, y - r * .4, r * .24, 0, 7); c.fill(); }
  /* Hediye kartındaki büyük resim */
  function dost(c, ad, t) { if (ad === 'kedi') return kedi(c, { t, hal: t % 9 < 6 ? 'otur' : 'uyu' }); c.strokeStyle = '#5B6C82'; c.lineWidth = .8; c.beginPath(); c.moveTo(0, -40); c.lineTo(0, -20); c.stroke(); diskoTop(c, 0, -11, 11, t); for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * .8; c.fillStyle = DISKO[i % 4]; c.globalAlpha = .75; c.beginPath(); c.ellipse(Math.cos(a) * (15 + i % 3 * 2), -10 + Math.sin(a) * 20, 1.7, 1.2, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
  /* Konuşma kartlarındaki portre: aynı kişinin omuzdan yukarısı */
  const PORTRE = {};
  function portre(k) {
    const iz = JSON.stringify(k); if (PORTRE[iz]) return PORTRE[iz]; const t = document.createElement('canvas'); t.width = t.height = 160; const c = t.getContext('2d'); c.fillStyle = '#D5E1EE'; c.fillRect(0, 0, 160, 160); c.translate(80, 326); c.scale(4.3, 4.3); insan(c, { t: 1, ...k, boy: 1 }); return PORTRE[iz] = t.toDataURL();
  }

  /* Hazır tarzların küçük resmi: aynı çizimle ufak bir oda */
  const ODALAR = {};
  function odaResmi(o) {
    const iz = JSON.stringify(o); if (ODALAR[iz]) return ODALAR[iz]; const t = document.createElement('canvas'); t.width = 236; t.height = 188; const g = new Iso(t.getContext('2d'), 86, 88, 23), D = K.DUVAR[o.duvar];
    oda(g, 0, 0, 5.3, 3, K.ZEMIN[o.zemin], o.doseme); duvar(g, false, 5.3, D[1], o.desen); duvar(g, true, 3, D[2], o.desen); pencere(g, true, 1.5, o.pencere, o.perde ? K.PERDE[o.perde][1] : null, 1.5); duvarSus(g, false, 5.3, o.susu, D[1]); duvarSus(g, true, 3, o.susu, D[1]); hali(g, 1.1, 1.65, o.hali, o.halir); aplik(g, { u: 2.6, z: 2.1 }, o.isik); koltuk(g, 2.7, .25, o.koltuk, o.kmodel);
    return ODALAR[iz] = t.toDataURL();
  }

  const BOYDAN = new Map();
  function boydan(k) {
    const iz = JSON.stringify(k); if (BOYDAN.has(iz)) return BOYDAN.get(iz); if (BOYDAN.size > 60) BOYDAN.clear(); const t = document.createElement('canvas'); t.width = 120; t.height = 168; const c = t.getContext('2d'); c.translate(60, 160); c.scale(2, 2); insan(c, { t: 1, ...k }); const u = t.toDataURL(); BOYDAN.set(iz, u); return u;
  }

  const YAKIN = [.62, 3.4];   // en uzak ve en yakın bakış
  class Sahne {
    constructor(tuval) { this.tuval = tuval; this.c = tuval.getContext('2d'); this.kat = [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d'), imza: '' }; }); this.g = new Iso(this.c, 0, 0, 20); this.npc = []; this.sifirla(); this.sn = 0; const i = document.createElement('canvas'); this.golgeKat = { c: i, x: i.getContext('2d'), imza: '' }; this.sehir = new window.Sehir(); this.gz = { z: 1, u: 0, v: 0 }; this.odak = null; this.pay = { ust: 64, alt: 74, sag: 0 }; { const c = document.createElement('canvas'); this.sehirKat = { c, x: c.getContext('2d'), imza: '', su: 0, dt: 0 }; } }
    /* Oyun değişince ya da makine satılınca sahnedeki geçici şeyler silinir. yeni: gökten inen makineler, paket: kargo bekleyen koliler, par: duman ve toz */
    sifirla() { this.bitti = {}; this.yeni = {}; this.paket = [0, 0, 0, 0]; this.kurye = null; this.ben = null; this.kedi = null; this.kargoBekle = 2; this.par = []; this.kapi = 0; if (this.npc[0]) this.npc[0].kargo = null; }
    /* Buradan sonraki i'ler makinenin listedeki sırası değil, masadaki yeridir (y.no) */
    geldi(i) { if (!window.Efekt?.az) this.yeni[i] = { t: performance.now() }; }
    boyut() {
      const r = window.Yon.kutu(this.tuval), d = Math.min(2, window.devicePixelRatio || 1);
      if (this.w === r.width && this.h === r.height && this.d === d) return; this.w = r.width; this.h = r.height; this.d = d;
      { const c = this.sehirKat.c, s = this.sd = Math.min(d, 1.4); c.width = Math.round(r.width * s); c.height = Math.round(r.height * s); }   // arka plan biraz daha yumuşak ve hafif
      for (const c of [this.tuval, this.golgeKat.c, ...this.kat.map(k => k.c)]) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); } this.kat.forEach(k => k.imza = ''); this.golgeKat.imza = '';
    }
    /* Kamera. gz: oyuncunun yakınlığı (1: atölyenin tamamı) ve kaydırması; odak: penceresi açık makinenin yeri; pay: tuşlara bırakılan boşluk.
       Bakılacak yer değişince kamera oraya süzülür; parmak ekrandayken (tut) gecikmesiz gelir. */
    kamera(S) {
      const a = S.alan, m = this.menude, x1 = enOf(a), y1 = a >= 2 ? D2 * 2 : D2, sol = a >= 2 ? -derin(a) : -y1, ust = -H, alt = (x1 + y1) / 2 + (a === 1 && !m ? 1 : .2), pay = m ? { ust: 0, alt: 0, sag: 0 } : this.pay, w = this.w - pay.sag, h = this.h - pay.ust - pay.alt;
      const k = m ? Math.min(w / ((x1 - sol) * C), h / (alt - ust)) * 1.06 : Math.max(6, Math.min((w - 40) / ((x1 - sol) * C), h / (alt - ust), 46)), z = this.gz, t = this.taban = { k, u: (x1 + sol) / 2 * C, v: (alt + ust) / 2, X: w / 2, Y: pay.ust + h / 2, sinir: [sol * C, x1 * C, ust, alt] };
      z.z = Math.max(YAKIN[0], Math.min(YAKIN[1], z.z)); z.u = Math.max(sol * C - t.u, Math.min(x1 * C - t.u, z.u)); z.v = Math.max(ust - t.v, Math.min(alt - t.v, z.v));
      let q = [k * z.z, t.u + z.u, t.v + z.v, t.X, t.Y]; if (this.odak != null && YER[this.odak]) { const [x, y] = YER[this.odak]; q = [Math.max(q[0], Math.min(k * 1.7, 58)), (x - y) * C, (x + y) / 2 + .78 - 1.1, t.X, t.Y]; }
      const su = performance.now(), dt = Math.min(.05, (su - (this.kamS || su)) / 1000), n = this.kam; this.kamS = su; this.oynuyor = false;
      if (!n || m || this.tut || window.Efekt?.az) { this.oynuyor = !!n && !m && q.some((v, i) => Math.abs(v - n[i]) > .001); this.kam = q; }
      else { const f = 1 - Math.exp(-dt * 10), kal = Math.abs(q[0] / n[0] - 1) + (Math.abs(q[1] - n[1]) + Math.abs(q[2] - n[2])) * q[0] / 200 + (Math.abs(q[3] - n[3]) + Math.abs(q[4] - n[4])) / 200; if (kal < .004) { this.oynuyor = kal > 0; this.kam = q; } else { this.oynuyor = true; this.kam = n.map((v, i) => i ? v + (q[i] - v) * f : v * Math.pow(q[0] / v, f)); } }
      const [K_, u, v, X, Y] = this.kam; this.g = new Iso(this.c, X - u * K_, Y - v * K_, K_);
    }
    /* (px, py) noktasının altındaki yer sabit kalarak yakınlaşır */
    yakinlas(oran, px, py) { const t = this.taban, z = this.gz; if (!t) return; px = px ?? t.X; py = py ?? t.Y; const e = t.k * z.z, u = t.u + z.u + (px - t.X) / e, v = t.v + z.v + (py - t.Y) / e; z.z = Math.max(YAKIN[0], Math.min(YAKIN[1], z.z * oran)); const y = t.k * z.z; z.u = u - (px - t.X) / y - t.u; z.v = v - (py - t.Y) / y - t.v; }
    kaydir(dx, dy) { const t = this.taban, z = this.gz; if (!t) return; z.u -= dx / (t.k * z.z); z.v -= dy / (t.k * z.z); }
    get uzakta() { const z = this.gz; return Math.abs(z.z - 1) > .02 || Math.abs(z.u) + Math.abs(z.v) > .15; }
    /* Çizilmiş katmanı bugünkü kameraya göre büyütüp yerine koyar; kamera süzülürken her karede hepsini baştan çizmek gerekmez */
    bas(L, en, boy) { const { ox, oy, k } = this.g, q = L.g ? k / L.g.k : 1, d = this.d; this.c.setTransform(q, 0, 0, q, L.g ? (ox - L.g.ox * q) * d : 0, L.g ? (oy - L.g.oy * q) * d : 0); en ? this.c.drawImage(L.c, 0, 0, en, boy) : this.c.drawImage(L.c, 0, 0); this.c.setTransform(d, 0, 0, d, 0, 0); }
    /* Kendi ürünlerinin satış tezgâhı: kapının yanında, kaldırımda. Stok azaldıkça seyrelir, bitince ürün soluklaşır. */
    tezgahYeri(S) { return [this.kapiYeri(S)[0] + .32, .12, S.alan ? 2.3 : 1.3]; }
    rafYer(S) { const [x, y, d] = this.tezgahYeri(S); return this.g.p(x + .3, y + d / 2, 1.2); }
    tezgah(g, S) {
      const U = window.Urun, L = S.raf ? S.raf.L : []; if (!L.length) return; const [x, y, d] = this.tezgahYeri(S), ad = U.asama(S), kat2 = L.length > (S.alan ? 4 : 2), sira = kat2 ? Math.ceil(L.length / 2) : L.length, ah = ['#E9C48F', '#D3A469', '#B98A52'], be = ['#FFFFFF', '#D9E2EC', '#C5D1DE'];
      golge(g, x, y, .95, d, .6, 0, [x - .2, y - .2, x + 3, y + d + 1.5]);
      g.box(x, y, 0, .44, d, kat2 ? 1.12 : .98, be); g.box(x, y, kat2 ? 1.12 : .98, .44, d, .06, ah); g.box(x + .44, y, 0, .44, d, .56, be); g.box(x + .44, y, .56, .46, d, .06, ah);
      g.poly([[x + .885, y, .5], [x + .885, y + d, .5], [x + .885, y + d, .34], [x + .885, y, .34]], '#F0A233');
      const koy = (p, X, Y, Z, b) => { const im = this.urunResim(p.t, p.r, ad); if (!im) return; const kac = p.stok ? Math.min(2, Math.ceil(p.stok / U.TUR[p.t].sigar)) : 0, boy = b * g.k; g.c.globalAlpha = kac ? 1 : .25; for (let q = Math.max(1, kac) - 1; q >= 0; q--) { const [u, v] = g.p(X - q * .1, Y + q * .12, Z); g.c.drawImage(im, u - boy / 2, v - boy * .92, boy, boy); } g.c.globalAlpha = 1; };
      const b = Math.min(1.1, d / sira * 1.35);
      if (kat2) L.slice(0, sira).forEach((p, i) => koy(p, x + .24, y + (i + .5) * d / sira, 1.18, b)); L.slice(kat2 ? sira : 0).forEach((p, i, A) => koy(p, x + (kat2 ? .7 : .24), y + (i + .5) * d / A.length, kat2 ? .62 : 1.04, b));
    }
    urunResim(t, r, z) { const k = t + r + z, D = this.resimler = this.resimler || {}; if (!D[k]) { const im = D[k] = new Image(); im.onload = () => { im.tamam = 1; this.resimS = (this.resimS || 0) + 1; }; im.src = window.UrunResim.adres(t, window.Urun.RENK[r][1], z); } return D[k].tamam ? D[k] : null; }
    durum(y) { const i = y && y.is; return !y ? '-' : y.m + ':' + (i ? i.o.id + (i.bozuk ? 'x' : i.sorun ? '!' : Math.floor((1 - i.kalan / i.sure) * 16)) : 'b'); }
    ciz(S, dt) {
      this.boyut(); if (!this.w) return; this.kamera(S); const { ox, oy, k } = this.g, kam = [ox, oy, k].join(), an = [S.alan, ...Object.keys(K.ODA).map(a => S[a]), Object.keys(S.esya).filter(e => var_(S, e)), Object.keys(S.donanim || {}), S.raf ? window.Urun.asama(S) + S.raf.L.map(p => p.t + p.r + Math.min(3, Math.ceil(p.stok / window.Urun.TUR[p.t].sigar))).join() : '', this.resimS || 0].join();
      // Kamera kıpırdayınca eskiyen katmanlardan karede bir tanesi, en eskisi yenilenir
      const esk = [...this.kat, this.golgeKat].filter(L => L.imza && L.kam !== kam).sort((a, b) => a.su - b.su)[0], su = performance.now(); this.yenile = L => !L.imza || L.kam === kam || L === esk;
      const yaz = (L, imza) => { L.imza = imza; L.kam = kam; L.g = { ox, oy, k }; L.su = su; }; this.katYaz = yaz;
      this.kat.forEach((L, n) => {
        if (!this.yenile(L)) return; const imza = an + M.yerlestir(S).map(y => kat(y.no) === n ? y.no + ':' + this.durum(y) + (this.yeni[y.no] ? 'y' : '') : '').join('|') + S.yaz.length; if (imza === L.imza && L.kam === kam) return; yaz(L, imza);
        L.x.setTransform(this.d, 0, 0, this.d, 0, 0); L.x.clearRect(0, 0, this.w, this.h); this.katman(new Iso(L.x, ox, oy, k), S, n);
      });
      const c = this.c, gd = Math.min(.1, (su - (this.su || su)) / 1000); this.su = su; this.ort = (this.ort || 16) * .96 + gd * 40; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.tuval.width, this.tuval.height);
      this.sehirCiz(S, dt, su);
      this.yuru(S, dt); this.kargo(S, dt); const on = [...this.npc.filter(o => !o.izin), ...(this.ben ? [this.ben] : []), ...(this.kurye ? [this.kurye] : [])].map(n => ({ n, k: n.y < 4.6 ? 0 : n.y < 6.9 ? 1 : n.y < 11.6 ? 2 : 3 })); this.dostlar(S, dt); const kd = this.kedi, kk = kd && (kd.z ? 1 : kd.y < 4.6 ? 0 : 1);
      this.kat.forEach((L, i) => { this.bas(L); if (!i) this.kapiCiz(S, true); this.canli(S, i, su); if (kd && kk === i) this.kediCiz(kd); for (const o of on) if (o.k === i && !o.n.kurye) this.kisi(o.n); if (!i) { this.kapiCiz(S, false); if (this.kurye) this.kisi(this.kurye); } });
      this.toz(gd); this.isik(S, an); if (var_(S, 'disko')) this.disko(S); if (S.susu === 2) this.ampul(S); if (var_(S, 'neon')) this.neon(S); this.kapici(on.map(o => o.n));
    }
    /* Şehir ayrı bir tuvalde durur ve saniyede en çok 20 kere yenilenir: trafik akar ama telefon yorulmaz. Kareler ağırlaşırsa (ort: ortalama kare süresi, ms) daha da seyrekleşir */
    sehirCiz(S, dt, su) {
      const L = this.sehirKat, s = M.saat(S), b = S.alan >= 2, { ox, oy, k } = this.g, imza = [S.alan, this.w, this.h, this.d].join(), kam = [ox, oy, k].join(); L.dt += window.Efekt?.az ? 0 : dt * (S.hiz > 1 ? 1.5 : 1);
      if (imza !== L.imza || su - L.su > (this.ort > 40 ? 120 : 48) || kam !== L.kam && !this.oynuyor) {
        L.imza = imza; L.kam = kam; L.g = { ox, oy, k }; L.su = su; L.x.setTransform(1, 0, 0, 1, 0, 0); L.x.clearRect(0, 0, L.c.width, L.c.height); L.x.setTransform(this.sd, 0, 0, this.sd, 0, 0);
        this.sehir.ciz(new Iso(L.x, ox, oy + ESIK * k, k), this.w, this.h, this.sd, { ex: b ? W1 + W2 : W1, ey: b ? D2 * 2 : D2, avlu: S.alan === 2 ? D2 : 0, ka: karanlik(s), dt: Math.min(.25, L.dt), saat: s, zemin: zemin(s), durgun: !this.oynuyor && !this.tut }); L.dt = 0;
      }
      this.bas(L, this.tuval.width, this.tuval.height);
    }
    /* Sürpriz arkadaşlar: kedi koridorda dolaşır, oturur, koltukta uyur */
    dostlar(S, dt) {
      const a = S.alan;
      if (!var_(S, 'kedi')) this.kedi = null; else {
        const o = this.kedi = this.kedi || { x: 3.4, y: 2.4, z: 0, yol: [], bekle: 3, hal: 'otur', t: 0, yon: 1 }, kor = a ? 3.7 : 2.35, kol = a ? [6.75, 6.15] : [6.75, 3.25]; o.t += dt;
        if (o.alan !== a) Object.assign(o, { alan: a, x: 3.4, y: kor, z: 0, yol: [], bekle: 2, hal: 'otur' });
        if (o.z && S.kmodel === 4) Object.assign(o, { z: 0, x: 5.5, y: a ? 4.7 : 2.5, hal: 'otur', bekle: 2, uyku: false });   // koltuk kalkınca yere iner
        if (o.bekle > 0) o.bekle -= dt; else if (o.yol.length) {
          const [x, y] = o.yol[0], d = Math.hypot(x - o.x, y - o.y), v = dt * 1.9; o.hal = 'yuru'; const sx = x - o.x - (y - o.y); if (Math.abs(sx) > .02) o.yon = sx < 0 ? -1 : 1;
          if (d <= v) { o.x = x; o.y = y; o.yol.shift(); if (!o.yol.length) { if (o.uyku) { o.hal = 'uyu'; o.z = .5; [o.x, o.y] = kol; o.bekle = 16 + Math.random() * 14; } else { o.hal = 'otur'; o.bekle = 4 + Math.random() * 5; } } } else { o.x += (x - o.x) / d * v; o.y += (y - o.y) / d * v; }
        } else { if (o.z) { o.z = 0; o.x = 5.5; o.y = a ? 4.7 : 2.5; } o.uyku = S.kmodel !== 4 && !o.uyku && Math.random() < .4; const h = o.uyku ? [5.5, a ? 4.7 : 2.5] : [1.3 + Math.random() * 5.2, kor + (Math.random() - .5) * .5]; o.yol = [[o.x, kor], [h[0], kor], h]; }
      }
    }
    kediCiz(o) { const c = this.c, [x, y] = this.g.p(o.x, o.y, o.z), k = this.g.k / 29 * 1.15; c.save(); c.translate(x, y); c.scale(k, k); if (!o.z) { c.fillStyle = 'rgba(22,36,58,.2)'; c.beginPath(); c.ellipse(1, .3, 11, 3.2, 0, 0, 7); c.fill(); } if (o.yon < 0 && o.hal !== 'uyu') c.scale(-1, 1); kedi(c, o); c.restore(); }
    /* Disko topu: gece lambalar yanınca yere renkli ışıklar saçar */
    disko(S) {
      const g = this.g, c = this.c, a = S.alan, la = lamba(M.saat(S)), ye = [[2.7, a ? 3.7 : 2.75], [W1 + 3, 3.7], [W1 + 3, D2 + 3.7], [2.7, D2 + 3.7]].slice(0, Math.max(1, a)), t = this.sn;
      ye.forEach(([X, Y], n) => {
        if (la > .02) { const sag = n === 1 || n === 2, x0 = sag ? W1 : 0, y0 = n > 1 ? D2 : 0, x1 = sag ? W1 + W2 : W1, y1 = n > 1 ? D2 * 2 : a ? D2 : D1; c.save(); g.yol([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); c.closePath(); c.clip(); for (let i = 0; i < 18; i++) { const u = i * 2.4 + t * .55, r = .7 + (i * 37 % 18) / 18 * 3.6; g.disk(X + Math.cos(u) * r * 1.25, Y + Math.sin(u) * r, .02, .2 + r * .035, DISKO[i % 4] + Math.round((.42 + .2 * Math.sin(t * 3 + i)) * la * 255).toString(16).padStart(2, '0'), 'z', 12); } c.restore(); }
        const [x, y] = g.p(X, Y, 2.5), r = Math.max(4, g.k * .24); c.strokeStyle = '#5B6C82'; c.lineWidth = Math.max(1, g.k * .04); c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y - r - g.k * .7); c.stroke(); if (la > .02) { const q = c.createRadialGradient(x, y, r * .5, x, y, r * 3.4); q.addColorStop(0, `rgba(255,255,255,${.4 * la})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r * 3.4, 0, 7); c.fill(); } diskoTop(c, x, y, r, t);
      });
    }
    /* Durağan katmanın üstünde her karede oynayanlar: kafalar, inen makine, duman, çayın buharı, bekleyen koliler */
    canli(S, n, su) {
      const g = this.g, c = this.c;
      if (n === 0 && !window.Efekt?.az) { const [x, y] = g.p(6.21, .42, 1.7); for (let i = 0; i < 3; i++) { const t = (this.sn * .45 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${.5 * Math.sin(t * Math.PI)})`; c.beginPath(); c.arc(x + Math.sin(t * 5 + i * 2) * g.k * .07, y - t * g.k * .75, g.k * (.05 + t * .09), 0, 7); c.fill(); } }
      if (n === 0 && var_(S, 'kupa')) {   // ödül kupası: arka duvarda küçük raf
        g.box(5.02, 0, 1.72, .8, .24, .06, ['#EEF2F6', '#C9D3DE', '#AEBBCA']); g.box(5.28, .05, 1.78, .28, .14, .1, ['#3D4D62', '#2C3A4D', '#1F2B3B']); g.silindir(5.42, .12, 1.88, .035, .12, '#CC8A1A', '#F0A233'); g.silindir(5.42, .12, 2, .14, .24, '#E09A20', '#FFE0A0');
      }
      if (n === 0 && var_(S, 'saat')) {   // duvar saati oyundaki saati gösterir
        const s = M.saat(S), o = 3.38, z = 2.25, d = (r, f) => { const q = []; for (let i = 0; i < 24; i++) q.push([0, o + Math.cos(i / 12 * Math.PI) * r, z + Math.sin(i / 12 * Math.PI) * r]); g.poly(q, f); }, kol = (t, r, w) => g.cizgi([[0, o, z], [0, o - Math.sin(t) * r, z + Math.cos(t) * r]], '#16243A', w); d(.34, '#2C3A4D'); d(.28, '#F6F8FA'); kol(s / 6 * Math.PI, .15, 2); kol(s % 1 * 2 * Math.PI, .22, 1.4);
      }
      M.yerlestir(S).forEach(Y => {
        const i = Y.no; if (kat(i) !== n) return; const [x, y] = YER[i], m = M.MODELLER[Y.m], is = Y.is, d = this.yeni[i];
        if (d) {   // yeni makine yukarıdan iner, masaya değince hafif seker
          const t = (su - d.t) / 1000, h = t < .5 ? 5 * (1 - (t / .5) ** 2) : t < .75 ? .35 * Math.sin((t - .5) / .25 * Math.PI) : 0, q = new Iso(c, g.ox, g.oy - h * g.k, g.k); g.disk(x + .8, y + .8, .88, .8 * Math.max(.25, 1 - h / 6), GOLGE);
          (m.kasa === 'acik' ? acikYazici : kapaliYazici)(q, x, y, m, is); kafa(q, x, y, m, is, 0); if (t >= .5 && !d.toz) { d.toz = true; const [X, Z] = g.p(x + .8, y + .8, .9); for (let j = 0; j < 14; j++) { const a = j / 14 * 6.28; this.par.push({ x: X + Math.cos(a) * g.k * .9, y: Z + Math.sin(a) * g.k * .45, vx: Math.cos(a) * 46, vy: Math.sin(a) * 20 - 8, r: g.k * .13, o: .55, t: 0, f: '255,255,255' }); } } if (t > .95) delete this.yeni[i]; return;
        }
        kafa(g, x, y, m, is, this.sn * (S.hiz > 1 ? 1.35 : 1) * (this.turbo ? 1.6 : 1));
        if (is && (is.sorun || is.bozuk) && !window.Efekt?.az) { const [X, Z] = g.p(x + .8, y + .8, 1.9); for (let j = 0; j < 4; j++) { const t = (this.sn * .5 + j / 4) % 1; c.fillStyle = `rgba(74,91,112,${.42 * (1 - t)})`; c.beginPath(); c.arc(X + Math.sin(t * 6 + j) * g.k * .14, Z - t * g.k * 1.2, g.k * (.09 + t * .2), 0, 7); c.fill(); } }
      });
      [[0, .98, 2.95], [0, W1 + 1.03, 2.95], [2, W1 + 1.03, 9.95], [2, .98, 9.95]].forEach(([q, x, y], i) => { if (q === n) for (let j = 0; j < Math.min(4, this.paket[i]); j++) { const X = x + (j % 2) * .06, Z = j * .3; g.box(X, y, Z, .46, .42, .3, AM); g.box(X, y + .16, Z + .3, .46, .09, .005, ['#EEF2F6', '#EEF2F6', '#EEF2F6']); } });
    }
    /* Neon tabela karanlık katmanının üstüne çizilir ki gece parlasın */
    /* Ampul dizisi akşam yanar, lambaların rengini alır */
    ampul(S) {
      const g = this.g, c = this.c, la = this.aksam ? 1 : lamba(M.saat(S)); if (la < .02) return; const h = K.ISIK[S.isik]?.[1] || K.ISIK[0][1], r = g.k * .26, a = S.alan;
      for (const [yan, en] of [[false, enOf(a)], [true, derin(a)]]) for (const u of ampuller(en)) { const z = ipYer(en, u), [x, y] = g.p(...(yan ? [0, u, z] : [u, 0, z])), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${.95 * la})`); q.addColorStop(.3, h + Math.round(150 * la).toString(16).padStart(2, '0')); q.addColorStop(1, h + '00'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    }
    neon(S) {
      const g = this.g, ka = karanlik(M.saat(S)), q = L => L.map(([x, z]) => [x + .75, 0, z]), Y = [[[1.75, 2.88], [2.3, 2.88], [2.3, 2.6], [1.9, 2.6], [2.3, 2.6], [2.3, 2.32], [1.75, 2.32]], [[2.7, 2.32], [2.7, 2.88], [3.05, 2.88], [3.3, 2.72], [3.3, 2.48], [3.05, 2.32], [2.7, 2.32]]], k = g.k / 20;
      for (const [r, w] of [[`rgba(240,162,51,${.12 + .3 * ka})`, 7], [`rgba(240,162,51,${.25 + .3 * ka})`, 4], [ka > .3 ? '#FFE9C4' : '#FFD48A', 1.8]]) for (const L of Y) g.cizgi(q(L), r, w * k);
    }
    toz(dt) { const c = this.c; this.par = this.par.filter(p => (p.t += dt) < p.o); for (const p of this.par) { p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = `rgba(${p.f},${.8 * (1 - p.t / p.o)})`; c.beginPath(); c.arc(p.x, p.y, p.r * (1 + p.t / p.o), 0, 7); c.fill(); } }
    /* Kapı atölyenin sağ kenarında. Kurye içeri girmez: gelir, kapıyı çalar, kolileri oyuncunun karakteri kapıda verir; ekip yazıcılarla ilgilenir. Gece kurye gelmez. */
    kapiYeri(S) { return [S.alan >= 2 ? W1 + W2 : W1, S.alan ? 3.3 : 2.05]; }
    kargo(S, dt) {
      const [w, ky] = this.kapiYeri(S), d = this.ben || this.npc[0]; let o = this.kurye;
      if (o && o.w !== w) { this.kurye = o = null; if (d) d.kargo = null; }   // atölye büyüdü, kapı taşındı
      const acik = o && o.asama !== 'gel' && d && Math.hypot(d.x - w + .5, d.y - ky) < .8 ? 1 : 0; this.kapi += Math.max(-dt * 4, Math.min(dt * 4, acik - this.kapi));
      if (!o) {
        const s = M.saat(S); if ((this.kargoBekle -= dt) > 0 || !d || s < 8 || s >= 22) return; const i = this.paket.indexOf(Math.max(...this.paket)); if (!this.paket[i]) return;
        this.kurye = { kurye: true, ofis: i, w, x: w + .62, y: ky + 1.5, asama: 'gel', t: 0, yuk: 0, sol: 0, bekle: 0 }; return;
      }
      o.t += dt; o.yuruyor = o.arka = o.tikla = false; o.yon = -1; const adim = dt * 1.9 * (S.hiz > 1 ? 1.6 : 1) * (this.turbo ? 1.5 : 1);
      if (o.asama === 'gel') {
        o.sol = Math.min(1, o.sol + dt * 3); o.y = Math.max(ky, o.y - adim); o.yuruyor = o.arka = true; if (o.y > ky) return;
        o.asama = 'cal'; o.t = 0; this.ses?.(); d.kargo = o.ofis; if (d.bos) { d.yol = []; d.bos = false; d.bekle = 0; }
      } else if (o.asama === 'cal') { if (!o.yuk) { o.tikla = !acik && o.t % 2.6 < 1.25; o.bekle = .7; } else if ((o.bekle -= dt) <= 0) o.asama = 'git'; }
      else { o.yuruyor = true; o.y += adim; if (o.y > ky + .7) o.sol -= dt * 2.6; if (o.sol <= 0) { this.kurye = null; this.kargoBekle = 3; } }
    }
    /* Kapının önü ve kapı. arka: açık kanat kişilerin arkasında, kapalı kanat ve kasa önünde çizilir. */
    kapiCiz(S, arka) {
      const g = this.g, [w, y] = this.kapiYeri(S), a = y - .48, b = y + .48, z = 2.2, q = this.kapi * 1.45, X = w - Math.sin(q) * .9, Y = a + Math.cos(q) * .9;
      const kanat = () => { g.poly([[w, a + .04, .03], [X, Y, .03], [X, Y, z - .08], [w, a + .04, z - .08]], (K.KOLTUK[S.kapi] || K.KOLTUK[0])[1] + (S.kapi ? 'c8' : '9e')); const n = (t, h) => [w + (X - w) * t, a + .04 + (Y - a - .04) * t, h]; g.poly([n(.2, 1.15), n(.8, 1.15), n(.8, 1.95), n(.2, 1.95)], 'rgba(213,232,250,.6)'); const [u, v] = g.p(...n(.86, .98)); this.c.fillStyle = '#F0A233'; this.c.beginPath(); this.c.arc(u, v, Math.max(1.4, g.k * .055), 0, 7); this.c.fill(); };
      if (arka) { g.box(w, y - .62, -ESIK, 1, 2.3, ESIK, ['#C3CEDA', '#A7B4C3', '#96A5B6']); g.poly([[w + .12, a + .06, .01], [w + .52, a + .06, .01], [w + .52, b - .06, .01], [w + .12, b - .06, .01]], '#3D5878'); if (this.kapi > .4) kanat(); return; }
      if (this.kapi <= .4) kanat(); const R = ['#F6F8FA', '#DCE4EC', '#C3CEDA']; g.box(w - .05, a - .08, 0, .1, .1, z, R); g.box(w - .05, b, 0, .1, .1, z, R); g.box(w - .05, a - .08, z, .1, b - a + .18, .1, R);
    }
    /* Büyütülecek alanın ekrandaki köşeleri ve artının yeri */
    arsa(S) {
      const a = S.alan, k = a === 0 ? [0, D1, W1, D2, 3.9, 5.6] : a === 1 ? [W1, 0, W1 + W2, D2, W1 + 2.2, 6] : a === 2 ? [W1, D2, W1 + W2, D2 * 2, 11, 10.5] : a === 3 ? [0, D2, W1, D2 * 2, 3.9, 10.5] : null; if (!k) return null;
      const g = this.g, o = g.p(k[4], k[5]); return { p: [g.p(k[0], k[1], -ESIK), g.p(k[2], k[1], -ESIK), g.p(k[2], k[3], -ESIK), g.p(k[0], k[3], -ESIK)], o: [Math.min(o[0], this.w - 24), Math.min(o[1], this.h - 20)] };
    }
    /* Aplikler: yan/u/z duvardaki yeri, yer: yere düşen ışığın ortası */
    lambalar(S) {
      const a = S.alan, l = [{ u: 5.42, z: 2.66, yer: [5.1, 1.7] }, a ? { yan: true, u: 4.02, z: 2.5, yer: [1.8, 4.1] } : { yan: true, u: .3, z: 2.5, yer: [1.8, 1.6] }];
      if (a >= 2) l.push({ u: 12.75, z: 2.5, yer: [12.3, 1.9] }, { u: 8.1, z: 2.6, yer: [8.6, 2.2] }); if (a >= 3) l.push({ ayak: [W1 + W2 - .5, D2 + .7], z: 2.1, yer: [W1 + 4.6, D2 + 2.4] }, { ayak: [W1 + .45, D2 + 6.4], z: 2.1, yer: [W1 + 2.4, D2 + 5.2] }); if (a >= 4) l.push({ yan: true, u: D2 + 4.02, z: 2.5, yer: [1.8, D2 + 4.1] }, { ayak: [6.6, D2 + .7], z: 2.1, yer: [5.2, D2 + 2.6] }); return l;
    }
    lambaYeri(l) { return l.ayak ? [l.ayak[0], l.ayak[1], l.z + .1] : l.yan ? [.24, l.u, l.z] : [l.u, .24, l.z]; }
    /* Karanlık ve lamba ışığı: atölyenin dışı kararır, içini lamba aydınlatır. */
    isik(S, an) {
      const s = M.saat(S), ka = this.aksam ? .8 : karanlik(s), la = this.aksam ? 1 : lamba(s), rg = [1, 3, 5].map(i => parseInt((K.ISIK[S.isik] || K.ISIK[0])[1].substr(i, 2), 16)), ak = v => rg.map(x => Math.round(x + (255 - x) * v)).join(), { c, g } = this, k = g.k, lar = this.lambalar(S), kam = [g.ox, g.oy, k].join();
      if (ka > 0) {
        const L = this.golgeKat, x = L.x, imza = an + M.yerlestir(S).map(y => y.no) + '|' + Math.round(ka * 50) + '|' + Math.round(la * 25);
        if (this.yenile(L) && (imza !== L.imza || L.kam !== kam)) {
          this.katYaz(L, imza); x.setTransform(this.d, 0, 0, this.d, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, this.w, this.h);
          const yol = new Path2D(), kutu = (X, Y, w, d, h) => { [[X, Y + d, -ESIK], [X, Y + d, h], [X, Y, h], [X + w, Y, h], [X + w, Y, -ESIK], [X + w, Y + d, -ESIK]].forEach((q, i) => { const [u, v] = g.p(...q); i ? yol.lineTo(u, v) : yol.moveTo(u, v); }); yol.closePath(); };
          kutu(0, 0, enOf(S.alan), derin(S.alan), H); if (S.alan === 3) { kutu(W1, D2, W2, D2, 0); S.yaz.forEach(({ no: i }) => i > 7 && kutu(YER[i][0], YER[i][1], 1.6, 1.6, 2.4)); }
          x.save(); x.clip(yol); x.fillStyle = gr(ka * (.42 + .22 * la)); x.fillRect(0, 0, this.w, this.h);
          if (la > 0) { const G = new Iso(x, g.ox, g.oy, k), renk = (op, a) => op === 'sil' ? `rgba(0,0,0,${a * la})` : `rgba(${rg},${a * la})`;
            for (const op of ['sil', 'ver']) for (const l of lar) {
              x.globalCompositeOperation = op === 'sil' ? 'destination-out' : 'source-over'; const s = op === 'sil' ? 1 : .34, [u, v] = g.p(...this.lambaYeri(l));
              // yerdeki ışık: lambanın dibinde güçlü, uzaklaştıkça söner
              { const [a, b] = g.p(...l.yer), R = 6.4 * k; x.save(); x.translate(a, b); x.scale(1, .62); const q = x.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, renk(op, .8 * s)); q.addColorStop(.4, renk(op, .5 * s)); q.addColorStop(1, renk(op, 0)); x.fillStyle = q; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore(); }
              // duvara vuran yukarı ve aşağı huzme
              if (!l.ayak) for (const [son, en] of [[0, 1.75], [H, .62]]) { const P = (o, z) => l.yan ? [0, Math.max(0, l.u + o), z] : [Math.max(0, l.u + o), 0, z], [a, b] = g.p(...P(0, son)), q = x.createLinearGradient(u, v, a, b); q.addColorStop(0, renk(op, .95 * s)); q.addColorStop(1, renk(op, son ? .5 * s : .12 * s)); G.poly([P(-.12, l.z), P(.12, l.z), P(en, son), P(-en, son)], q); }
              { const R = 2.6 * k, q = x.createRadialGradient(u, v, 0, u, v, R); q.addColorStop(0, renk(op, s)); q.addColorStop(.3, renk(op, .55 * s)); q.addColorStop(1, renk(op, 0)); x.fillStyle = q; x.fillRect(u - R, v - R, 2 * R, 2 * R); }
            } }
          x.restore();
        }
        this.bas(L); const q = this.arsa(S); if (q) { c.strokeStyle = `rgba(141,182,224,${.55 * ka})`; c.lineWidth = 1.6; c.setLineDash([7, 6]); c.beginPath(); (S.alan === 1 ? q.p.slice(1) : [...q.p.slice(1), q.p[0]]).forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); c.setLineDash([]); }
      }
      if (la > 0) for (const l of lar) { const [u, v] = g.p(...this.lambaYeri(l)), r = k * .95, q = c.createRadialGradient(u, v, 0, u, v, r); q.addColorStop(0, `rgba(${ak(.7)},${.9 * la})`); q.addColorStop(.28, `rgba(${ak(.35)},${.42 * la})`); q.addColorStop(1, `rgba(${rg},0)`); c.fillStyle = q; c.beginPath(); c.arc(u, v, r, 0, 7); c.fill(); }   // apliğin parıltısı
    }
    katman(g, S, n) {
      const a = S.alan, x2 = W1 - .1, [, dA, dS] = K.DUVAR[S.duvar] || K.DUVAR[0], zm = K.ZEMIN[S.zemin] || K.ZEMIN[0], bolme = [dS, dS, dA], E = Object.fromEntries(Object.keys(S.esya).map(e => [e, var_(S, e)]));
      if (n === 0) {
        if (a === 0) arsa(g, 0, D1, W1, D2 - D1); if (a === 1) arsa(g, W1, 0, W2, D2, true); binaGolge(g, 0, 0, enOf(a), derin(a)); oda(g, 0, 0, W1, a ? D2 : D1, zm, S.doseme); if (a >= 2) oda(g, W1, 0, W2, D2, zm, S.doseme); if (a >= 4) { oda(g, 0, D2, W1, D2, zm, S.doseme); oda(g, W1, D2, W2, D2, zm, S.doseme); } hali(g, 2.1, a ? 2.65 : 2.4, S.hali, S.halir);
        const w = enOf(a), d = derin(a); duvar(g, false, w, dA, S.desen); duvar(g, true, d, dS, S.desen); if (E.tablo) tablo(g); if (E.cikartma) cikartma(g); for (const l of this.lambalar(S)) if (!l.ayak) aplik(g, l, S.isik);
        const prd = S.perde ? K.PERDE[S.perde][1] : null; pencere(g, true, 1.75, S.pencere, prd); if (a) pencere(g, true, 5.6, S.pencere, prd); if (a >= 4) { pencere(g, true, D2 + 1.75, S.pencere, prd); pencere(g, true, D2 + 5.6, S.pencere, prd); } if (a >= 2) pencere(g, false, 13.6, S.pencere, prd, .9); duvarSus(g, false, w, S.susu, dA); duvarSus(g, true, d, S.susu, dA);
        const s = [0, 0, w, d]; duvarGolge(g, 0, 0, w, d, true); golge(g, .4, .2, 4.95, 1.75, .87, 0, s); golge(g, 5.75, .1, 1.75, .65, .95, 0, s); golge(g, .15, 2.75, .75, .75, .8, 0, s);
        cay(g, E.kahve); donanim(g, S.donanim || {}); masa(g, .4, .2, S.masa); koli(g, .15, 2.75); if (S.donanim?.paket) rulo(g, 1.12, 2.86);
        if (a >= 2) { golge(g, W1 - .05, 0, .1, 1.9, .55, 0, s); golge(g, x2 + .4, .2, 4.95, 1.75, .87, 0, s); golge(g, W1 + .2, 2.75, .75, .75, .8, 0, s); g.box(W1 - .05, 0, 0, .1, 1.9, .55, bolme); masa(g, x2 + .4, .2, S.masa); koli(g, W1 + .2, 2.75); }
        if (!g.arsaYok) this.tezgah(g, S);
      }
      if (n === 1) {
        const s = [0, 0, enOf(a), derin(a)]; if (S.kmodel !== 4) golge(g, 5.7, a ? 5.6 : 2.72, 1.85, .98, .75, 0, s); if (a) golge(g, .4, 5, 4.95, 1.75, .87, 0, s); if (a >= 2) golge(g, x2 + .4, 5, 4.95, 1.75, .87, 0, s);
        if (E.bitki) { golge(g, a ? 7.1 : 5.05, a ? 4.8 : 3.3, .36, .36, .8, 0, s); bitki(g, a ? 7.3 : 5.25, a ? 5 : 3.5); }
        if (a === 0) koltuk(g, 5.7, 2.72, S.koltuk, S.kmodel); else { masa(g, .4, 5, S.masa); koltuk(g, 5.7, 5.6, S.koltuk, S.kmodel); }
        if (a >= 2) { g.box(W1 - .05, 4.4, 0, .1, 2.6, .55, bolme); masa(g, x2 + .4, 5, S.masa); }
      }
      if (n === 2 && a >= 2) { if (a === 2) arsa(g, W1, D2, W2, D2); else { const s = [W1, D2, W1 + W2, D2 * 2]; if (a === 3) { arsa(g, 0, D2, W1, D2); binaGolge(g, W1, D2, W2, D2); oda(g, W1, D2, W2, D2, zm, S.doseme); }
        else { const q = [0, D2, W1, D2 * 2]; golge(g, .4, 7.2, 4.95, 1.75, .87, 0, q); golge(g, .15, 9.75, .75, .75, .8, 0, q); masa(g, .4, 7.2, S.masa); koli(g, .15, 9.75); aplik(g, this.lambalar(S)[7], S.isik); golge(g, W1 - .05, D2, .1, 1.9, .55, 0, [0, 0, W1 + W2, D2 * 2]); g.box(W1 - .05, D2, 0, .1, 1.9, .55, bolme); }
        golge(g, x2 + .4, 7.2, 4.95, 1.75, .87, 0, s); golge(g, W1 + .2, 9.75, .75, .75, .8, 0, s); masa(g, x2 + .4, 7.2, S.masa); koli(g, W1 + .2, 9.75); aplik(g, this.lambalar(S)[4], S.isik); } }
      if (n === 3 && a >= 3) { if (a >= 4) { golge(g, .4, 12, 4.95, 1.75, .87, 0, [0, D2, W1, D2 * 2]); masa(g, .4, 12, S.masa); g.box(W1 - .05, D2 + 4.4, 0, .1, 2.6, .55, bolme); } golge(g, x2 + .4, 12, 4.95, 1.75, .87, 0, [W1, D2, W1 + W2, D2 * 2]); masa(g, x2 + .4, 12, S.masa); aplik(g, this.lambalar(S)[5], S.isik); }
      const yer = M.ALAN[a].yer;
      for (let i = 0; i < yer; i++) if (kat(i) === n) {
        const [x, y] = YER[i], Y = this.yeni[i] ? null : M.yerdeki(S, i);
        if (!Y) { g.cizgi([[x, y + .05, .88], [x + 1.55, y + .05, .88], [x + 1.55, y + 1.6, .88], [x, y + 1.6, .88], [x, y + .05, .88]], '#2F6FB5', 1.6, [5, 4]); continue; }
        const m = M.MODELLER[Y.m], mx = x - .35 - (i % 2 ? 2.35 : 0); golge(g, x + .05, y + .05, 1.5, 1.5, m.kasa === 'acik' ? .5 : 1.3, .87, [mx, y - .05, mx + 4.95, y + 1.7]); (m.kasa === 'acik' ? acikYazici : kapaliYazici)(g, x, y, m, Y.is);
        if (Y.is && (Y.is.sorun || Y.is.bozuk)) g.cizgi([[x - .08, y + 1.68, .88], [x + 1.65, y + 1.68, .88], [x + 1.65, y - .05, .88]], '#F0A233', 4);
      }
    }
    /* Atölyenin küçük resmi: oyuncunun kendi renkleriyle, istenen büyüklükte. Boş makine yerleri kesik çizgili görünür. */
    resim(S, alan, en = 264, boy = 190) {
      const w = enOf(alan), d = derin(alan), kose = alan === 3 ? [[0, 0], [w, 0], [0, D2], [W1, D2 * 2], [w, D2 * 2]] : [[0, 0], [w, 0], [0, d], [w, d]], t = document.createElement('canvas'); t.width = en; t.height = boy;
      const p = kose.flatMap(([x, y]) => [H, 0].map(z => [(x - y) * C, (x + y) / 2 - (x && y ? 0 : z)])), X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), y0 = Math.min(...Y), k = Math.min((en - 12) / (Math.max(...X) - x0), (boy - 12) / (Math.max(...Y) - y0));
      const g = new Iso(t.getContext('2d'), (en - (Math.max(...X) - x0) * k) / 2 - x0 * k, (boy - (Math.max(...Y) - y0) * k) / 2 - y0 * k, k); g.arsaYok = true;
      const S2 = { ...S, alan, yaz: M.yerlestir(S).filter(y => y.no < M.ALAN[alan].yer).map(y => ({ ...y, is: null })) }, o = Object.create(this, { yeni: { value: {} }, g: { value: g }, c: { value: g.c } }); for (let n = 0; n < 4; n++) o.katman(g, S2, n);
      return t.toDataURL();
    }
    /* Ekranda dokunulan kişi (kendisi ya da adı): oyuncu 'ben', çalışan sıra numarası */
    kim(X, Y) {
      const k = this.g.k / 29, L = [...this.npc, ...(this.ben ? [this.ben] : [])].filter(o => { if (o.izin) return false; const [x, y] = this.g.p(o.x, o.y); return Math.abs(X - x) < Math.max(20, 15 * k) && Y < y + 8 && Y > y - 76 * k; });
      const o = L.find(o => o.ben) || L[0]; return !o ? null : o.ben ? 'ben' : o.n;
    }
    yer(i) { const [x, y] = YER[i], g = this.g; return { x: g.p(x + .78, y + .78, 0)[0], ust: g.p(x + .4, y + .4, 3.0)[1], orta: g.p(x + .78, y + .78, 1.5)[1], masa: g.p(x + .78, y + .83, .88), k: g.k }; }
    nokta(x, y, z) { return this.g.p(x, y, z); }

    /* Çalışanlar: oyuna etkisi yok, sadece olanı canlandırır. */
    gorev(S, i, tur, kim) {
      const no = M.yerNo(S, i); if (tur === 'al') this.bitti[no] = this.sn + 9;   // yeşil tik: çalışan alana kadar, en çok 9 sn
      const n = kim ?? (tur === 'bak' || tur === 'koy' ? M.bakan(S, i) : tur === 'al' && M.gorevli(S, 'paket') || M.hangiIsci(S, i)), kisi = !n && S.izin && this.ben || this.npc[n]; if (!kisi) return;   // izin gününde onun işini oyuncunun karakteri yapar
      if (kisi.is.length > 3) kisi.is.splice(1, 1); if (kisi.bos) { kisi.yol = []; kisi.bos = false; kisi.bekle = 0; } kisi.is.push({ i: no, tur });
    }
    yuru(S, dt) {
      this.sn += dt; for (const i in this.bitti) if (this.bitti[i] < this.sn) delete this.bitti[i];
      const sayi = M.isci(S), ofis2 = S.alan >= 2; while (this.npc.length < sayi) { const n = this.npc.length; const f = ofis2 ? n % S.alan : 0; this.npc.push({ x: f === 1 || f === 2 ? W1 + 2.5 + n * .3 : 2.6 + (n >> 1) * 1.2 + n % 2 * 2.4, y: f > 1 ? 10.3 : ofis2 ? 3.2 : 2.3, yol: [], is: [], bekle: .6, t: 0, yuk: 0, bos: true, n }); } this.npc.length = sayi;
      const kor = y => y >= D2 ? 10.2 : S.alan ? 3.3 : 2.3, git = (o, x, y) => {
        const a = kor(o.y), b = kor(y); o.yol.push([o.x, a]); if ((o.y >= D2) !== (y >= D2)) o.yol.push([13.72, a], [13.72, b]); o.yol.push([x, b], [x, y]);
      };
      if (S.ben && !this.ben) this.ben = { ben: true, n: 0, x: 5.7, y: 2.2, yol: [], is: [], bekle: 2, t: 0, yuk: 0, bos: true }; if (!S.ben) this.ben = null;
      { const o = this.npc[0]; if (o && !!o.izin !== !!S.izin) { o.izin = !!S.izin; if (o.izin && this.ben) this.ben.is.push(...o.is); const [w, ky] = this.kapiYeri(S); Object.assign(o, { is: [], yol: [], sonra: null, kargo: null, yuk: 0, bos: true, bekle: .4, x: w - .6, y: ky }); } }   // izinliyken yok, dönünce kapıdan girer
      for (const o of this.ben ? [...this.npc, this.ben] : this.npc) {
        if (o.izin) continue;
        if (o.ben) Object.assign(o, K.gorunus(S.ben), { ad: S.ben.ad || 'Sen', rol: 'Sen' }); else { o.ad = S.calisan[o.n]; Object.assign(o, S.kisi[o.n]); } o.t += dt; o.yuruyor = o.arka = false; if (o.bekle > 0) { o.bekle -= dt; continue; } o.tamir = o.cay = o.tel = false;
        if (o.yol.length) {
          let kal = dt * 2.6 * (S.hiz > 1 ? 1.6 : 1) * (this.turbo ? 1.5 : 1); const x0 = o.x, y0 = o.y; o.yuruyor = true;
          while (kal > 0 && o.yol.length) { const [x, y] = o.yol[0], d = Math.hypot(x - o.x, y - o.y); if (d <= kal) { o.x = x; o.y = y; o.yol.shift(); kal -= d; } else { o.x += (x - o.x) / d * kal; o.y += (y - o.y) / d * kal; kal = 0; } }
          { const dx = o.x - x0 - o.y + y0, dy = o.x - x0 + o.y - y0; if (Math.abs(dx) > .001) o.yon = dx < 0 ? -1 : 1; o.arka = dy < -.001; }   // gittiği yöne bakar, uzaklaşırken sırtı görünür
          if (!o.yol.length) { o.arka = false; o.bekle = o.bos ? 1.5 + Math.random() * 2.5 : .5; if (o.sonra) { const f = o.sonra; o.sonra = null; f(); } else if (o.bos && o.y < 1.5 && o.x > 6) { o.cay = true; o.bekle = o.ben ? 4.5 : 3.5; } else if (o.bos && Math.random() < .35) { o.tel = true; o.bekle = 3.5; } } continue;
        }
        if (o.kargo != null) {   // kapı çalındı: kolileri alıp kuryeye verir
          const i = o.kargo, [w, ky] = this.kapiYeri(S); o.kargo = null; o.bos = false; git(o, i === 1 || i === 2 ? W1 + 1.45 : 1.4, i > 1 ? 10.15 : 3.15);
          o.sonra = () => { o.yuk = Math.min(3, Math.max(1, this.paket[i])); this.paket[i] = 0; git(o, w - .5, ky); o.sonra = () => { if (this.kurye) this.kurye.yuk = o.yuk; o.yuk = 0; o.bekle = 1; }; }; continue;
        }
        const g = o.is.shift();
        if (g && YER[g.i]) {
          const [x, y] = YER[g.i], on = y % 7 < 4; o.bos = false; git(o, x + .8, on ? Math.floor(y / 7) * 7 + 2.3 : y - .5);
          if (g.tur === 'al') o.sonra = () => { o.yuk = 1; if (this.bitti[g.i]) this.bitti[g.i] = Math.max(this.sn, this.bitti[g.i] - 6.5); const k = ofis2 ? g.i >> 2 : 0; git(o, k === 1 || k === 2 ? W1 + 1.45 : 1.4, (k > 1 ? 7 : 0) + 3.15); o.sonra = () => { o.yuk = 0; this.paket[k] = Math.min(9, this.paket[k] + 1); }; }; else o.sonra = () => { o.tamir = g.tur !== 'koy'; o.bekle = o.tamir ? 1.5 : .7; };
        } else { o.bos = true; const f = ofis2 ? o.n % S.alan : 0, s = o.ben ? [var_(S, 'kahve') ? [7.05, 1.45] : [6.35, 1.45], var_(S, 'kahve') && Math.random() < .5 ? [7.05, 1.45] : [3.6, 2.55], [1.7, 2.5], [4.9, 2.45], ofis2 ? [W1 + 2.8, 3.3] : [5.4, 2.3]] : f === 3 ? [[1.5, 10.2], [4.2, 10], [2.8, 10.5], [6.4, 10.3]] : f === 2 ? [[W1 + 1.5, 10.2], [W1 + 4.2, 10], [W1 + 2.8, 10.5]] : f ? [[W1 + 1.5, 3.2], [W1 + 4.2, 3], [W1 + 2.8, 3.5]] : o.n ? [[4.6, 2.5], [6.2, 2.1], [5.4, 1.9]] : [[6.5, 1.45], [1.4, 2.6], [3, 2.4], [5.2, 2.3]], q = s[Math.floor(Math.random() * s.length)]; git(o, q[0], q[1]); }
      }
    }
    kisi(o) {
      const c = this.c, [x, y] = this.g.p(o.x, o.y), k = this.g.k / 29 * 1.08; c.save(); if (o.kurye) c.globalAlpha = Math.max(0, Math.min(1, o.sol));
      c.translate(x, y); c.scale(k, k); c.fillStyle = 'rgba(22,36,58,.22)'; c.beginPath(); c.ellipse(4, .5, 15, 4.8, .18, 0, 7); c.fill(); if (o.yon < 0) c.scale(-1, 1);
      insan(c, o.gom ? o : o.kurye ? { ...o, gom: '#2F6FB5', on: '#235691', tur: 'ceket', kask: true } : { ...o, gom: ['#F1F4F7', '#F9BE62', '#8DB6E0', '#C9D2DC'][o.n], on: ['#235691', '#16243A', '#1B4577', '#B4631A'][o.n], tur: 'onluk' }); c.restore();
    }
    kuryeYer(o) { const [x, y] = this.g.p(o.x, o.y), k = this.g.k / 29, cal = o.asama === 'cal' && !o.yuk, en = cal ? 26 : 22; return [Math.min(this.w - en - 3, x), y - (o.yuk > 2 ? 84 : 77) * k - 9, en, cal]; }
    kuryeAdi(o) { const c = this.c, [X, u, en, cal] = this.kuryeYer(o); c.save(); c.globalAlpha = Math.max(0, Math.min(1, o.sol)); c.fillStyle = '#F0A233'; c.beginPath(); c.roundRect(X - en, u - 9, en * 2, 18, 9); c.fill(); c.font = '600 11px -apple-system, "SF Pro Text", Inter, system-ui, sans-serif'; c.fillStyle = '#16243A'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cal ? 'Tık tık!' : 'Kurye', X, u); c.restore(); }
    /* İsimler birbirinin ve makine yazılarının üstüne binmez: üstte yer yoksa yana ya da alta kayar. Kalabalıkta sadece isim yazar. */
    kapici(L) { for (const o of L) if (o.kurye && o.asama === 'cal' && !o.yuk) this.kuryeAdi(o); }   // kapı çalınca “Tık tık!”
  }

  /* Ana menüdeki büyük yazıcı: ilk mağazayı basıyor. p: baskı ilerlemesi */
  function kapak(tuval, p) {
    const r = window.Yon.kutu(tuval), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; tuval.width = r.width * d; tuval.height = r.height * d;
    const c = tuval.getContext('2d'); c.scale(d, d); const k = Math.min(r.width / 3.9, r.height / 4.3), g = new Iso(c, r.width / 2, r.height * .56, k), b = (a, q, e, w, f, h, col) => g.box(a, q, e, w, f, h, col);
    b(-.35, -.35, -.3, 2.2, 2.2, .3, ['#2A6099', '#1B4577', '#163A66']); b(0, 0, 0, 1.5, 1.5, .2, GR); b(.06, .28, .2, .12, .16, 1.5, DK); g.makara(.95, .22, 2.02, .27, .16, AM); b(.06, .26, 1.62, 1.38, .2, .12, GR); b(1.32, .28, .2, .12, .16, 1.5, DK);
    const h = .06 + .5 * p; b(.18, .32, .62 + h, 1.14, .1, .1, GR); b(.2, .42, .24, 1.1, 1, .06, DK);
    const X = .26, Y = .62, Z = .3, a = .92, e = .68; g.box(X, Y, Z, a, e, h, AM); for (let q = .035; q < h; q += .035) { g.cizgi([[X, Y + e, Z + q], [X + a, Y + e, Z + q], [X + a, Y, Z + q]], '#C47A15', .8); }
    const t = v => Math.min(h, v), kapi = (x1, x2, z1, z2) => { if (h > z1) g.poly([[X + x1, Y + e, Z + z1], [X + x2, Y + e, Z + z1], [X + x2, Y + e, Z + t(z2)], [X + x1, Y + e, Z + t(z2)]], '#7A4A08'); }; kapi(.08, .3, 0, .44); kapi(.4, .84, .13, .44);
    if (h > .13) g.poly([[X + a, Y + .14, Z + .13], [X + a, Y + .54, Z + .13], [X + a, Y + .54, Z + t(.44)], [X + a, Y + .14, Z + t(.44)]], '#5F3905');
    g.poly([[X + .05, Y + .05, Z + h], [X + a - .05, Y + .05, Z + h], [X + a - .05, Y + e - .05, Z + h], [X + .05, Y + e - .05, Z + h]], '#B56F12');
    b(.62, .42, .5 + h, .3, .24, .34, GR); b(.72, .5, .42 + h, .1, .1, .08, AM); b(1.02, 1.5, .05, .34, .02, .1, BL);
  }
  window.Cizim = { odaResmi, insan, portre, boydan, dost, Sahne, Iso, kapak, karanlik, zemin };
})();
