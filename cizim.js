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
  function binaGolge(g, x, y, w, d) {   // odanın altındaki yumuşak gölge
    for (const t of [1, .8, .6, .4, .2]) { const s = .25 + t * .55, e = t * .18; g.yol([[x + s - e, y + s - e, -.2], [x + w + s, y + s - e, -.2], [x + w + s, y + d + s, -.2], [x + s - e, y + d + s, -.2]]); g.c.closePath(); g.c.fillStyle = 'rgba(22,36,58,.07)'; g.c.fill(); }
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
  function masa(g, x, y) { for (const a of [.1, 4.7]) g.box(x + a, y + .1, 0, .12, .12, .8, DK); g.box(x, y, .75, 4.95, 1.75, .12, GR); for (const a of [.1, 4.7]) g.box(x + a, y + 1.55, 0, .12, .12, .75, DK); }
  function koltuk(g, x, y) {
    g.box(x, y, .1, 1.85, .28, .85, BL); g.box(x, y + .1, .1, .24, .9, .5, BL); g.box(x + .24, y + .28, .1, 1.37, .7, .22, ['#4A86C6', '#235691', '#1B4577']);
    for (const i of [0, 1]) g.box(x + .27 + i * .67, y + .3, .32, .64, .68, .12, GR); g.box(x + 1.61, y + .1, .1, .24, .9, .5, BL);
  }
  /* Duvar: yan true ise soldaki (x = 0), değilse arkadaki (y = 0) duvar. en: duvarın boyu */
  function duvar(g, yan, en, renk, desen) {
    const P = (u, z) => yan ? [0, u, z] : [u, 0, z], q = (a, e, s, u, f) => g.poly([P(a, s), P(e, s), P(e, u), P(a, u)], f); q(0, en, 0, H, renk);
    if (desen === 1) { const n = Math.round(en / .39); for (let i = 1; i < n; i += 2) q(i * en / n, (i + 1) * en / n, 0, H, 'rgba(255,255,255,.17)'); }
    else if (desen === 2) { const f = 'rgba(255,255,255,.3)', b = H / 12; for (let i = 1; i < 12; i++) g.cizgi([P(0, i * b), P(en, i * b)], f, .9); for (let i = 0; i < 12; i++) for (let u = i % 2 ? .35 : .7; u < en; u += .7) g.cizgi([P(u, i * b), P(u, i * b + b)], f, .9); }
    else if (desen === 3) { q(0, en, 0, 1.15, 'rgba(255,255,255,.42)'); for (let u = .35; u < en; u += .35) g.cizgi([P(u, 0), P(u, 1.12)], 'rgba(22,36,58,.13)', .9); q(0, en, 1.15, 1.25, 'rgba(255,255,255,.75)'); }
  }
  /* Pencere: o ortası, tip 1 klasik, 2 geniş, 3 yuvarlak; perde rengi verilirse iki yanına asılır */
  function pencere(g, yan, o, tip, perde, enCok = 9) {
    if (!tip) return; const P = (u, z) => yan ? [0, u, z] : [u, 0, z], q = (a, e, s, u, f) => g.poly([P(a, s), P(e, s), P(e, u), P(a, u)], f), w = Math.min(enCok, [0, 1.3, 2.1, 1.3][tip]) / 2, zo = 1.98;
    if (tip === 3) { const d = (r, f) => { const n = []; for (let i = 0; i < 28; i++) n.push(P(o + Math.cos(i / 14 * Math.PI) * r, zo + Math.sin(i / 14 * Math.PI) * r)); g.poly(n, f); }; d(w, '#EEF2F6'); d(w - .1, '#BFDCF5'); g.cizgi([P(o - w + .1, zo), P(o + w - .1, zo)], '#EEF2F6', 2); g.cizgi([P(o, zo - w + .1), P(o, zo + w - .1)], '#EEF2F6', 2); }
    else { q(o - w, o + w, 1.35, 2.6, '#EEF2F6'); const n = tip === 2 ? 3 : 2, a = (2 * w - .1) / n; for (let i = 0; i < n; i++) { const u = o - w + .1 + i * a; q(u, u + a - .1, 1.45, 2.5, '#BFDCF5'); g.poly([P(u, 1.45), P(u + (a - .1) * .55, 1.45), P(u + a - .1, 2.2), P(u + a - .1, 2.5), P(u + (a - .1) * .8, 2.5)], 'rgba(255,255,255,.4)'); } }
    if (perde) { const e = w * .34; for (const u of [o - w - .12, o + w + .12 - e]) { q(u, u + e, 1.12, 2.72, perde); for (const k of [.35, .7]) g.cizgi([P(u + e * k, 1.14), P(u + e * k, 2.7)], 'rgba(22,36,58,.16)', 1); } g.cizgi([P(o - w - .22, 2.74), P(o + w + .22, 2.74)], '#3D4D62', 2.2); }
  }
  /* Satın alınan süsler */
  function kahve(g) { g.box(6.72, .18, .9, .6, .46, .62, DK); g.box(6.78, .64, .98, .48, .1, .05, ['#CBD5DF', '#A3B0BF', '#8593A5']); g.box(6.8, .6, 1.28, .44, .1, .16, ['#CBD5DF', '#A3B0BF', '#8593A5']); g.silindir(7.02, .7, 1.03, .07, .12, '#7A4A28', '#EEF2F6'); g.box(6.8, .24, 1.52, .44, .3, .1, ['#F9BE62', '#F0A233', '#CC7F1A']); }
  function hali(g, x, y) { const q = (e, f) => g.poly([[x + e, y + e], [x + 2.7 - e, y + e], [x + 2.7 - e, y + 1.25 - e], [x + e, y + 1.25 - e]], f); q(0, '#235691'); q(.1, '#EEF2F6'); q(.17, '#2F6FB5'); g.cizgi([[x + .5, y + .62], [x + 2.2, y + .62]], '#F0A233', 3); }
  function bitki(g, x, y) { g.silindir(x, y, 0, .2, .34, '#5B3A22', '#D98A3A'); for (const [a, b, z, r, f] of [[-.1, .1, .62, .24, '#3E7D64'], [.14, -.08, .74, .24, '#4F9478'], [0, 0, 1, .25, '#62A98B'], [.12, .14, .58, .19, '#4F9478']]) { const [u, v] = g.p(x + a, y + b, z); g.c.fillStyle = f; g.c.beginPath(); g.c.ellipse(u, v, r * g.k, r * g.k * 1.15, a * 3, 0, 7); g.c.fill(); } }
  function tablo(g) { const q = (a, e, s, u, f) => g.poly([[a, 0, s], [e, 0, s], [e, 0, u], [a, 0, u]], f); q(6.05, 7.4, 1.95, 2.85, '#2C3A4D'); q(6.13, 7.32, 2.03, 2.77, '#F1F4F7'); g.poly([[6.2, 0, 2.08], [6.62, 0, 2.55], [6.9, 0, 2.25], [7.05, 0, 2.4], [7.25, 0, 2.08]], '#2F6FB5'); q(6.95, 7.12, 2.52, 2.69, '#F0A233'); }
  function cay(g, kahveli) {
    g.box(5.75, .1, 0, 1.75, .65, .9, CB); for (const i of [0, 1]) g.poly([[5.82 + i * .85, .75, .1], [6.58 + i * .85, .75, .1], [6.58 + i * .85, .75, .8], [5.82 + i * .85, .75, .8]], '#A3B0BF');
    g.box(5.9, .2, .9, .62, .45, .14, DK); g.silindir(6.21, .42, 1.04, .24, .36, '#EEF2F6', '#B9C4D0'); g.silindir(6.21, .42, 1.44, .16, .24, '#F9BE62', '#E0901F');
    if (kahveli) return kahve(g); for (const [x, y] of [[6.8, .3], [7.1, .45], [7.3, .25]]) g.silindir(x, y, .9, .08, .14, '#B4481A', '#DCE6F0');
  }
  function koli(g, x, y) { g.box(x, y, 0, .75, .75, .5, CB); g.box(x, y + .3, .5, .75, .14, .01, AM); g.box(x + .1, y + .1, .51, .5, .5, .35, CB); g.box(x + .1, y + .28, .86, .5, .12, .01, BL); }
  function oda(g, x, y, w, d, [, f1, f2], karo) {
    const n = Math.round(d / .55); g.poly([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], f1);
    if (karo) { const p = Math.round(w / .78), q = Math.round(d / .78), a = w / p, b = d / q; for (let i = 0; i < p; i++) for (let j = i % 2; j < q; j += 2) g.poly([[x + i * a, y + j * b], [x + i * a + a, y + j * b], [x + i * a + a, y + j * b + b], [x + i * a, y + j * b + b]], f2); }
    else for (let i = 1; i < n; i++) g.cizgi([[x, y + d * i / n], [x + w, y + d * i / n]], f2, .8);
    g.poly([[x, y + d, -.2], [x + w, y + d, -.2], [x + w, y + d, 0], [x, y + d, 0]], '#8593A5'); g.poly([[x + w, y, -.2], [x + w, y + d, -.2], [x + w, y + d, 0], [x + w, y, 0]], '#6E7E92');
  }
  function arsa(g, x, y, w, d) { const q = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]; g.poly(q, 'rgba(47,111,181,.10)'); g.cizgi([...q, q[0]], '#2F6FB5', 2, [7, 6]); }

  // Yazıcı yerleri: sıra numarasına göre oda köşesi
  const YER = []; for (const [x, y] of [[0, 0], [W1 - .1, 0], [W1 - .1, 7]]) for (const yy of [.25, 5.05]) for (const xx of [.75, 3.1]) YER.push([x + xx, y + yy]);
  const kat = i => { const y = YER[i][1]; return y < 4 ? 0 : y < 7 ? 1 : y < 11 ? 2 : 3; };

  /* Gece: 20.00'de kararmaya başlar, 21.30'da lamba yanar, 22.00'de dışarısı karanlıktır; 06.00-08.00 arası aydınlanır. */
  const yumusak = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const karanlik = s => s >= 12 ? yumusak((s - 20) / 2) : yumusak((8 - s) / 2), lamba = s => s >= 12 ? yumusak((s - 21.5) / .3) : yumusak((7.5 - s) / .5);
  const GECE = [11, 19, 34], DIS = .9, gr = a => `rgba(${GECE},${a})`;
  const zemin = s => { const a = DIS * karanlik(s); return `rgb(${[221, 228, 236].map((v, i) => Math.round(v * (1 - a) + GECE[i] * a))})`; };   // sahnenin dışıyla aynı renk

  /* İnsan: ayakları (0,0)'da, orta boy 66 birim. Oyuncu, ekip, kurye ve konuşma portreleri hep bununla çizilir.
     ten, goz, sac: renk; tip: saç modeli; sakal 0-3; boy, yapi 0-2; gom/on/tur: kıyafet; aks: aksesuar */
  const SEKIL = new Map(), sekil = s => { let p = SEKIL.get(s); if (!p) SEKIL.set(s, p = new Path2D(s)); return p; };   // her karede yeniden çözülmesin
  const TON = {}, ton = (h, v) => TON[h + v] || (TON[h + v] = '#' + [1, 3, 5].map(i => { const n = parseInt(h.substr(i, 2), 16); return Math.round(v < 0 ? n * (1 + v) : n + (255 - n) * v).toString(16).padStart(2, '0'); }).join(''));
  function insan(c, o) {
    const E = [.9, 1, 1.14][o.yapi ?? 1], d = ((o.boy ?? 1) - 1) * 3.6, ka = !!o.kadin, T = o.ten || '#EDBB96', T2 = ton(T, -.15), S = o.sac || '#3B2A22', S2 = ton(S, .2), G = o.gom, G2 = ton(G, -.13), tur = o.tur || 'tis', on = o.on || '#235691', P = tur === 'tulum' ? on : '#3A4C66', P2 = ton(P, -.18);
    const t = o.t || 0, a = o.yuruyor ? Math.sin(t * 11) : 0, nef = o.yuruyor ? Math.abs(a) * 1.1 : Math.sin(t * 2.1) * .35, arka = o.arka, kisaKol = tur === 'tis' || tur === 'tulum', sh = (ka ? 9.3 : 11.2) * E, wa = (ka ? 6.2 : 8.2) * E, hi = (ka ? 8 : 8.1) * E, tip = o.kask ? 'kisa' : o.tip || (ka ? 'uzun' : 'kisa');
    const cz = (w, f, ...p) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }, el = (x, y, rx, ry, f, u = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, u, 0, 7); c.fill(); }, R = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }, yol = (f, s) => { c.fillStyle = f; c.fill(sekil(s)); };
    c.save(); c.lineCap = c.lineJoin = 'round';
    // Bacaklar ve ayakkabılar
    for (const s of [-1, 1]) { const q = a * s, kal = Math.max(0, q) * 3, hx = s * 3.8 * E, fx = hx + s * .5 + q * 1.8; cz(6.6 * E, s > 0 ? P2 : P, hx, -26 - d, hx + s * .3 + q * 1.6, -14 - d / 2 - kal * .8, fx, -5 - kal); R(fx - 3.3, -5 - kal, 8.4, 5, [2.6, 3, 1.4, 1.4], '#22304A'); R(fx - 3.3, -1.3 - kal, 8.4, 1.4, .7, '#EEF2F6'); }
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
    const kol = (s, ex, ey, hx, hy) => { const f = s > 0 ? G2 : G, x = s * (sh - 2.6), y = -43.2, w = 5.7 * (E * .5 + .5); if (kisaKol) { cz(w - 1, s > 0 ? T2 : T, x, y, ex, ey, hx, hy); cz(w + .5, f, x, y, x + (ex - x) * .72, y + (ey - y) * .72); } else { cz(w, f, x, y, ex, ey, hx, hy); } el(hx, hy + .6, 2.6, 2.9, s > 0 ? T2 : T); };
    const yan = s => kol(s, s * (sh + .5), -34, s * (sh + .1) - a * s * 1.5, -26 + a * s * 2.4), onde = o.yuk || o.tamir || o.alkis || o.cay || o.tel || o.tikla; if (!onde) { yan(-1); yan(1); } else if ((o.cay || o.tel || o.tikla) && !o.yuk) yan(-1);
    // Boyun ve gövde
    if (tur === 'kap') yol(ton(G, -.22), 'M-8.5-46C-9-53 9-53 8.5-46Z');
    R(-3.1, -52, 6.2, 8, 2, T2); const gov = sekil(`M-3.4-47.4C-${sh * .7}-47-${sh}-46-${sh}-42.500C-${sh * .92}-38-${wa}-37-${wa}-33C-${wa}-30-${hi}-28-${hi}-24.200Q0-22.6 ${hi}-24.200C${hi}-28 ${wa}-30 ${wa}-33C${wa}-37 ${sh * .92}-38 ${sh}-42.500C${sh}-46 ${sh * .7}-47 3.4-47.4Q0-44.6-3.4-47.4Z`.replace(/--/g, '-'));
    c.fillStyle = G; c.fill(gov); c.save(); c.clip(gov); c.fillStyle = 'rgba(14,24,40,.1)'; c.fillRect(wa * .45, -50, 14, 30);
    if (tur === 'ceket' && !arka) { yol(on, 'M-2.8-48L2.8-48L2.2-22L-2.2-22Z'); cz(.8, ton(G, -.35), -2.8, -47, -2.2, -23); cz(.8, ton(G, -.35), 2.8, -47, 2.2, -23); }
    if (tur === 'tulum') { R(-hi - 1, -31, hi * 2 + 2, 10, 0, on); if (!arka) R(-5.6 * E, -40.5, 11.2 * E, 11, 1.6, on); for (const s of [-1, 1]) cz(2, on, s * 4.4 * E, arka ? -31 : -39.5, s * 5.6 * E, -47.5); if (!arka) { R(-3, -37.5, 6, 4.4, 1, ton(on, .16)); for (const s of [-1, 1]) el(s * 4.4 * E, -39.2, .9, .9, '#F9BE62'); } else cz(2, on, -4.4 * E, -31, 5.6 * E, -47.5); }
    if (tur === 'onluk') { if (!arka) { R(-5.8 * E, -41, 11.6 * E, 20, 2, on); R(-3.6, -31.5, 7.2, 5, 1.2, ton(on, .16)); } for (const s of [-1, 1]) cz(1.4, on, s * 4.8 * E, arka ? -34 : -40.5, s * 3.2, -47); cz(1.4, on, -wa - 1, -33.5, wa + 1, -33.5); }
    c.restore();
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
      const eg = o.tel ? 1 : 0; c.save(); c.translate(.5, -57.6 + eg); if (o.tel) c.rotate(.07);
      if (arka) { el(0, 0, 7.8, 8.6, tip === 'kel' ? T : S); for (const s of [-1, 1]) el(s * 7.6, .8, 1.5, 2.1, T2); if (tip === 'kel') el(-2, -4, 3, 2, ton(T, .25)); else el(-1.5, -4.5, 4.5, 2.4, S2, -.3); }
      else {
        for (const s of [-1, 1]) { el(s * 7.5, .9, 1.7, 2.3, s > 0 ? T2 : T); }
        yol(T, 'M-7.5-2C-7.5-10 7.5-10 7.5-2C7.6 2.8 6.2 6 3.6 7.900Q0 9.7-3.6 7.900C-6.2 6-7.6 2.8-7.5-2Z'); c.globalAlpha = .28; el(-4.7, 3.5, 1.7, 1.1, '#E0705C'); el(5.1, 3.5, 1.7, 1.1, '#E0705C'); c.globalAlpha = 1;
        // Sakal ve bıyık
        const SK = o.sakal || 0; if (SK === 1 || SK === 3) { c.globalAlpha = SK === 1 ? .26 : 1; yol(S, 'M-7.5-.5C-7.6 3.5-6.4 7-3.8 8.600Q0 10.8 3.8 8.600C6.4 7 7.6 3.5 7.5-.5C6.9 1.8 5.8 3.2 3.9 3.200Q.4 2.2-3 3.200C-5.2 3.2-6.8 1.8-7.5-.5Z'); c.globalAlpha = 1; }
        if (SK >= 2) yol(S, 'M.4 2.900C-1.4 2.1-3.3 3-3.9 4.700C-2.4 5-.6 4.7.4 4.200C1.4 4.7 3.2 5 4.7 4.700C4.1 3 2.2 2.1.4 2.900Z');
        // Gözler, kaşlar, burun, ağız
        const kirp = (t + (o.n || 0) * 1.3 + (o.ben ? .7 : 0)) % 3.7 < .13, bx = o.tel ? .2 : .5;
        for (const s of [-1, 1]) { const x = .4 + s * 3.1; if (kirp) cz(.9, '#22304A', x - 1.5, .2, x + 1.5, .2); else { el(x, 0, 1.85, 2.05, '#fff'); el(x + bx, .2 + eg * .5, 1.35, 1.5, o.goz || '#4A2E1B'); el(x + bx, .2 + eg * .5, .7, .8, '#141C28'); el(x + bx - .4, -.4, .42, .42, '#fff'); cz(ka ? 1.05 : .75, '#22304A', x - 1.8, -1, x, -2, x + 1.8, -1.1); if (ka) cz(.7, '#22304A', x + s * 1.7, -1.1, x + s * 2.6, -1.9); } cz(ka ? .85 : 1.25, tip === 'kel' && !o.sakal ? ton(T, -.5) : ton(S, -.2), x - 1.7, -3.7 - (s < 0 ? 0 : .3), x + 1.7, -3.7 - (s < 0 ? .3 : 0)); }
        c.strokeStyle = T2; c.lineWidth = 1; c.beginPath(); c.moveTo(1, .8); c.quadraticCurveTo(2.5, 2.4, .7, 2.5); c.stroke(); c.strokeStyle = ka ? '#B8504C' : '#9A4F3E'; c.lineWidth = ka ? 1.25 : 1; c.beginPath(); c.moveTo(-1.7, 4.9); c.quadraticCurveTo(.5, 6.7, 2.7, 4.8); c.stroke();
        // Öndeki saç
        if (!o.kask && o.aks !== 2) {
          if (tip === 'kisa') { yol(S, 'M-8.2 .5C-9.4-11.5 9.4-12.5 8.2 .5C7.6-1.2 7.3-2.8 7-4.400C4-3.9-1.5-4-4.2-6.300C-5-4.5-6.8-3.5-7.2-2C-7.5-1.2-7.9-.3-8.2 .5Z'); yol(S2, 'M-4.5-7.600C-1.5-9.6 3.5-9.5 5.5-7C2.5-8-1.5-8-4.5-7.600Z'); }
          else if (tip === 'dik') { yol(S, 'M-8.2 .5C-9-4-8.5-7-7-8.500L-7.4-11.500L-4.2-10L-2.6-13.200L.2-10.700L3-13L4.3-10.200L7.6-10.900L7-8C8.6-6 8.8-3 8.2 .5C7.5-1.5 7.2-3.5 6.4-5C2.5-4.2-2.5-4.2-6.2-5C-7-3.5-7.6-1.5-8.2 .5Z'); yol(S2, 'M-3-10L-2.3-11.700L-.5-9.500L2.8-11.500L3-9C1-8.3-1.5-8.5-3-10Z'); }
          else if (tip === 'kivircik') { for (const [x, y, r] of [[-7, -4, 2.9], [7.2, -4, 2.9], [-5.5, -7.5, 3.4], [5.7, -7.5, 3.4], [0, -9, 3.9], [-2.6, -6.3, 2.5], [2.4, -6.3, 2.5]]) el(x, y, r, r, S); el(-1.5, -10, 1.7, 1.1, S2, -.4); el(4.8, -8.6, 1.2, .9, S2, .5); }
          else if (tip === 'uzun' || tip === 'kut') { yol(S, 'M-8.5 5C-11-12.5 11-12.5 8.8 5C8.2 1.5 7.5-2 5.2-5.200C2-4.5-1.5-5.5-3-6.800C-4-4-7-1.5-7.3 1C-7.5 2.5-8 4-8.5 5Z'); yol(S2, 'M-4.2-7.800C-1-9.8 3.5-9.5 5.8-6.800C2.5-8-1-8-4.2-7.800Z'); }
          else if (tip === 'topuz' || tip === 'kuyruk') { yol(S, 'M-8.2 1.500C-9.6-12 9.6-12 8.3 1.500C7.9-1.5 6.8-4.2 4.5-5.700C1.5-5-3-5-5-5.900C-7-4-7.7-1.5-8.2 1.500Z'); yol(S2, 'M-4.5-7.600C-1.5-9.5 3.5-9.3 5.3-7C2.5-8-1.5-8-4.5-7.600Z'); }
          else if (tip === 'kel') el(-2.5, -6, 2.4, 1.1, ton(T, .3), -.35);
        }
      }
      // Aksesuar
      if (o.kask) { yol('#F0A233', 'M-9-1.500C-10-14 10-14 9.2-1.500C5-3.5-5-3.5-9-1.500Z'); yol('#FFD08A', 'M-5-8.500C-2-11 3-11 5-8.500C2-9.4-2-9.4-5-8.500Z'); if (!arka) cz(1.3, '#CC7F1A', -8.8, -1.8, 0, -3.2, 9, -1.8); cz(1, '#2C3A4D', -7.8, -1, -5.5, 6.5); cz(1, '#2C3A4D', 8, -1, 5.7, 6.5); }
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
  /* Konuşma kartlarındaki portre: aynı kişinin omuzdan yukarısı */
  const PORTRE = {};
  function portre(k) {
    const iz = JSON.stringify(k); if (PORTRE[iz]) return PORTRE[iz]; const t = document.createElement('canvas'); t.width = t.height = 160; const c = t.getContext('2d'); c.fillStyle = '#D5E1EE'; c.fillRect(0, 0, 160, 160); c.translate(80, 326); c.scale(4.3, 4.3); insan(c, { t: 1, ...k, boy: 1 }); return PORTRE[iz] = t.toDataURL();
  }

  const BOYDAN = new Map();
  function boydan(k) {
    const iz = JSON.stringify(k); if (BOYDAN.has(iz)) return BOYDAN.get(iz); if (BOYDAN.size > 60) BOYDAN.clear(); const t = document.createElement('canvas'); t.width = 120; t.height = 168; const c = t.getContext('2d'); c.translate(60, 160); c.scale(2, 2); insan(c, { t: 1, ...k }); const u = t.toDataURL(); BOYDAN.set(iz, u); return u;
  }

  class Sahne {
    constructor(tuval) { this.tuval = tuval; this.c = tuval.getContext('2d'); this.kat = [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d'), imza: '' }; }); this.g = new Iso(this.c, 0, 0, 20); this.npc = []; this.sifirla(); this.sn = 0; const i = document.createElement('canvas'); this.golgeKat = { c: i, x: i.getContext('2d'), imza: '' }; }
    /* Oyun değişince ya da makine satılınca sahnedeki geçici şeyler silinir. yeni: gökten inen makineler, paket: kargo bekleyen koliler, par: duman ve toz */
    sifirla() { this.bitti = {}; this.yeni = {}; this.paket = [0, 0, 0]; this.kurye = null; this.ben = null; this.kargoBekle = 2; this.par = []; this.kapi = 0; if (this.npc[0]) this.npc[0].kargo = null; }
    geldi(i) { if (!window.Efekt?.az) this.yeni[i] = { t: performance.now() }; }
    boyut() {
      const r = this.tuval.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      if (this.w === r.width && this.h === r.height && this.d === d) return; this.w = r.width; this.h = r.height; this.d = d;
      for (const c of [this.tuval, this.golgeKat.c, ...this.kat.map(k => k.c)]) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); } this.kat.forEach(k => k.imza = ''); this.golgeKat.imza = '';
    }
    kamera(S, gor) {   // gor: 'tum' veya ofis sırası
      let [x0, y0, x1, y1] = [0, 0, W1, D2];
      if (S.alan >= 2) { if (gor === 'tum') [x1, y1] = [W1 + W2, D2 * 2]; else if (gor === 1) [x0, x1] = [W1, W1 + W2]; else if (gor === 2) [x0, y0, x1, y1] = [W1, D2, W1 + W2, D2 * 2]; }
      const sol = gor === 'tum' && S.alan >= 2 ? -D2 : x0 - y1, sag = x1 - y0, ust = (x0 + y0) / 2 - (y0 ? 2.4 : H), alt = (x1 + y1) / 2 + .2, bos = 48, dip = S.alan >= 2 ? 56 : 14;
      const k = Math.min((this.w - 52) / ((sag - sol) * C), (this.h - bos - dip) / (alt - ust), 46);
      this.g = new Iso(this.c, this.w / 2 - (sag + sol) / 2 * C * k, bos + (this.h - bos - dip - (alt - ust) * k) / 2 - ust * k, k);
    }
    durum(y) { const i = y && y.is; return !y ? '-' : y.m + ':' + (i ? i.o.id + (i.bozuk ? 'x' : i.sorun ? '!' : Math.floor((1 - i.kalan / i.sure) * 16)) : 'b'); }
    ciz(S, gor, dt) {
      this.boyut(); if (!this.w) return; this.kamera(S, gor); const { ox, oy, k } = this.g, an = [S.alan, gor, ox, oy, k, S.duvar, S.desen, S.zemin, S.doseme, S.pencere, S.perde, Object.keys(S.esya)].join();
      this.kat.forEach((L, n) => {
        const imza = an + S.yaz.map((y, i) => kat(i) === n ? this.durum(y) + (this.yeni[i] ? 'y' : '') : '').join('|') + S.yaz.length; if (imza === L.imza) return; L.imza = imza;
        L.x.setTransform(this.d, 0, 0, this.d, 0, 0); L.x.clearRect(0, 0, this.w, this.h); this.katman(new Iso(L.x, ox, oy, k), S, n);
      });
      const c = this.c, su = performance.now(), gd = Math.min(.1, (su - (this.su || su)) / 1000); this.su = su; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.tuval.width, this.tuval.height);
      this.yuru(S, dt); this.kargo(S, dt); const on = [...this.npc, ...(this.ben ? [this.ben] : []), ...(this.kurye ? [this.kurye] : [])].map(n => ({ n, k: n.y < 4.6 ? 0 : n.y < 6.9 ? 1 : n.y < 11.6 ? 2 : 3 }));
      this.kat.forEach((L, i) => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(L.c, 0, 0); c.setTransform(this.d, 0, 0, this.d, 0, 0); if (!i) this.kapiCiz(S, true); this.canli(S, i, su); for (const o of on) if (o.k === i && !o.n.kurye) this.kisi(o.n); if (!i) { this.kapiCiz(S, false); if (this.kurye) this.kisi(this.kurye); } });
      this.toz(gd); this.isik(S, an, gor); if (S.esya.neon) this.neon(S); this.isimler(on.map(o => o.n), S);
    }
    /* Durağan katmanın üstünde her karede oynayanlar: kafalar, inen makine, duman, çayın buharı, bekleyen koliler */
    canli(S, n, su) {
      const g = this.g, c = this.c;
      if (n === 0 && !window.Efekt?.az) { const [x, y] = g.p(6.21, .42, 1.7); for (let i = 0; i < 3; i++) { const t = (this.sn * .45 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${.5 * Math.sin(t * Math.PI)})`; c.beginPath(); c.arc(x + Math.sin(t * 5 + i * 2) * g.k * .07, y - t * g.k * .75, g.k * (.05 + t * .09), 0, 7); c.fill(); } }
      if (n === 0 && S.esya.kupa) {   // ödül kupası: arka duvarda küçük raf
        g.box(5.02, 0, 1.72, .8, .24, .06, ['#EEF2F6', '#C9D3DE', '#AEBBCA']); g.box(5.28, .05, 1.78, .28, .14, .1, ['#3D4D62', '#2C3A4D', '#1F2B3B']); g.silindir(5.42, .12, 1.88, .035, .12, '#CC8A1A', '#F0A233'); g.silindir(5.42, .12, 2, .14, .24, '#E09A20', '#FFE0A0');
      }
      if (n === 0 && S.esya.saat) {   // duvar saati oyundaki saati gösterir
        const s = M.saat(S), o = 3.38, z = 2.25, d = (r, f) => { const q = []; for (let i = 0; i < 24; i++) q.push([0, o + Math.cos(i / 12 * Math.PI) * r, z + Math.sin(i / 12 * Math.PI) * r]); g.poly(q, f); }, kol = (t, r, w) => g.cizgi([[0, o, z], [0, o - Math.sin(t) * r, z + Math.cos(t) * r]], '#16243A', w); d(.34, '#2C3A4D'); d(.28, '#F6F8FA'); kol(s / 6 * Math.PI, .15, 2); kol(s % 1 * 2 * Math.PI, .22, 1.4);
      }
      S.yaz.forEach((Y, i) => {
        if (kat(i) !== n) return; const [x, y] = YER[i], m = M.MODELLER[Y.m], is = Y.is, d = this.yeni[i];
        if (d) {   // yeni makine yukarıdan iner, masaya değince hafif seker
          const t = (su - d.t) / 1000, h = t < .5 ? 5 * (1 - (t / .5) ** 2) : t < .75 ? .35 * Math.sin((t - .5) / .25 * Math.PI) : 0, q = new Iso(c, g.ox, g.oy - h * g.k, g.k); g.disk(x + .8, y + .8, .88, .8 * Math.max(.25, 1 - h / 6), GOLGE);
          (m.kasa === 'acik' ? acikYazici : kapaliYazici)(q, x, y, m, is); kafa(q, x, y, m, is, 0); if (t >= .5 && !d.toz) { d.toz = true; const [X, Z] = g.p(x + .8, y + .8, .9); for (let j = 0; j < 14; j++) { const a = j / 14 * 6.28; this.par.push({ x: X + Math.cos(a) * g.k * .9, y: Z + Math.sin(a) * g.k * .45, vx: Math.cos(a) * 46, vy: Math.sin(a) * 20 - 8, r: g.k * .13, o: .55, t: 0, f: '255,255,255' }); } } if (t > .95) delete this.yeni[i]; return;
        }
        kafa(g, x, y, m, is, this.sn * (S.hiz > 1 ? 1.35 : 1));
        if (is && (is.sorun || is.bozuk) && !window.Efekt?.az) { const [X, Z] = g.p(x + .8, y + .8, 1.9); for (let j = 0; j < 4; j++) { const t = (this.sn * .5 + j / 4) % 1; c.fillStyle = `rgba(74,91,112,${.42 * (1 - t)})`; c.beginPath(); c.arc(X + Math.sin(t * 6 + j) * g.k * .14, Z - t * g.k * 1.2, g.k * (.09 + t * .2), 0, 7); c.fill(); } }
      });
      [[0, .98, 2.95], [0, W1 + 1.03, 2.95], [2, W1 + 1.03, 9.95]].forEach(([q, x, y], i) => { if (q === n) for (let j = 0; j < Math.min(4, this.paket[i]); j++) { const X = x + (j % 2) * .06, Z = j * .3; g.box(X, y, Z, .46, .42, .3, AM); g.box(X, y + .16, Z + .3, .46, .09, .005, ['#EEF2F6', '#EEF2F6', '#EEF2F6']); } });
    }
    /* Neon tabela karanlık katmanının üstüne çizilir ki gece parlasın */
    neon(S) {
      const g = this.g, ka = karanlik(M.saat(S)), q = L => L.map(([x, z]) => [x + .75, 0, z]), Y = [[[1.75, 2.88], [2.3, 2.88], [2.3, 2.6], [1.9, 2.6], [2.3, 2.6], [2.3, 2.32], [1.75, 2.32]], [[2.7, 2.32], [2.7, 2.88], [3.05, 2.88], [3.3, 2.72], [3.3, 2.48], [3.05, 2.32], [2.7, 2.32]]], k = g.k / 20;
      for (const [r, w] of [[`rgba(240,162,51,${.12 + .3 * ka})`, 7], [`rgba(240,162,51,${.25 + .3 * ka})`, 4], [ka > .3 ? '#FFE9C4' : '#FFD48A', 1.8]]) for (const L of Y) g.cizgi(q(L), r, w * k);
    }
    toz(dt) { const c = this.c; this.par = this.par.filter(p => (p.t += dt) < p.o); for (const p of this.par) { p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = `rgba(${p.f},${.8 * (1 - p.t / p.o)})`; c.beginPath(); c.arc(p.x, p.y, p.r * (1 + p.t / p.o), 0, 7); c.fill(); } }
    /* Kapı atölyenin sağ kenarında. Kurye içeri girmez: gelir, kapıyı çalar, ekipten ilk kişi kolileri kapıda verir. Gece kurye gelmez. */
    kapiYeri(S) { return [S.alan >= 2 ? W1 + W2 : W1, S.alan ? 3.3 : 2.05]; }
    kargo(S, dt) {
      const [w, ky] = this.kapiYeri(S), d = this.npc[0]; let o = this.kurye;
      if (o && o.w !== w) { this.kurye = o = null; if (d) d.kargo = null; }   // atölye büyüdü, kapı taşındı
      const acik = o && o.asama !== 'gel' && d && Math.hypot(d.x - w + .5, d.y - ky) < .8 ? 1 : 0; this.kapi += Math.max(-dt * 4, Math.min(dt * 4, acik - this.kapi));
      if (!o) {
        const s = M.saat(S); if ((this.kargoBekle -= dt) > 0 || !d || s < 8 || s >= 22) return; const i = this.paket.indexOf(Math.max(...this.paket)); if (!this.paket[i]) return;
        this.kurye = { kurye: true, ofis: i, w, x: w + .62, y: ky + 1.5, asama: 'gel', t: 0, yuk: 0, sol: 0, bekle: 0 }; return;
      }
      o.t += dt; o.yuruyor = o.arka = o.tikla = false; o.yon = -1; const adim = dt * 1.9 * (S.hiz > 1 ? 1.6 : 1);
      if (o.asama === 'gel') {
        o.sol = Math.min(1, o.sol + dt * 3); o.y = Math.max(ky, o.y - adim); o.yuruyor = o.arka = true; if (o.y > ky) return;
        o.asama = 'cal'; o.t = 0; this.ses?.(); d.kargo = o.ofis; if (d.bos) { d.yol = []; d.bos = false; d.bekle = 0; }
      } else if (o.asama === 'cal') { if (!o.yuk) { o.tikla = !acik && o.t % 2.6 < 1.25; o.bekle = .7; } else if ((o.bekle -= dt) <= 0) o.asama = 'git'; }
      else { o.yuruyor = true; o.y += adim; if (o.y > ky + .7) o.sol -= dt * 2.6; if (o.sol <= 0) { this.kurye = null; this.kargoBekle = 3; } }
    }
    /* Kapının önü ve kapı. arka: açık kanat kişilerin arkasında, kapalı kanat ve kasa önünde çizilir. */
    kapiCiz(S, arka) {
      const g = this.g, [w, y] = this.kapiYeri(S), a = y - .48, b = y + .48, z = 2.2, q = this.kapi * 1.45, X = w - Math.sin(q) * .9, Y = a + Math.cos(q) * .9;
      const kanat = () => { g.poly([[w, a + .04, .03], [X, Y, .03], [X, Y, z - .08], [w, a + .04, z - .08]], 'rgba(47,111,181,.62)'); const n = (t, h) => [w + (X - w) * t, a + .04 + (Y - a - .04) * t, h]; g.poly([n(.2, 1.15), n(.8, 1.15), n(.8, 1.95), n(.2, 1.95)], 'rgba(213,232,250,.6)'); const [u, v] = g.p(...n(.86, .98)); this.c.fillStyle = '#F0A233'; this.c.beginPath(); this.c.arc(u, v, Math.max(1.4, g.k * .055), 0, 7); this.c.fill(); };
      if (arka) { g.box(w, y - .62, -.16, 1, 2.3, .16, ['#C3CEDA', '#A7B4C3', '#96A5B6']); g.poly([[w + .12, a + .06, .01], [w + .52, a + .06, .01], [w + .52, b - .06, .01], [w + .12, b - .06, .01]], '#3D5878'); if (this.kapi > .4) kanat(); return; }
      if (this.kapi <= .4) kanat(); const R = ['#F6F8FA', '#DCE4EC', '#C3CEDA']; g.box(w - .05, a - .08, 0, .1, .1, z, R); g.box(w - .05, b, 0, .1, .1, z, R); g.box(w - .05, a - .08, z, .1, b - a + .18, .1, R);
    }
    // [ampulün yeri, ışığın ortası]: ampul makine işaretlerinin arkasında kalmasın diye boş koridorda durur
    /* Büyütülecek alanın ekrandaki köşeleri ve artının yeri */
    arsa(S, gor) {
      const a = S.alan, k = a === 0 ? [0, D1, W1, D2, 3.9, 5.6] : a === 1 ? [W1, 0, W1 + W2, D2, W1 + 2.2, 6] : a === 2 && gor === 'tum' ? [W1, D2, W1 + W2, D2 * 2, 11, 10.5] : null; if (!k) return null;
      const g = this.g, o = g.p(k[4], k[5]); return { p: [g.p(k[0], k[1]), g.p(k[2], k[1]), g.p(k[2], k[3]), g.p(k[0], k[3])], o: [Math.min(o[0], this.w - 24), Math.min(o[1], this.h - 20)] };
    }
    lambalar(S) { const a = S.alan, l = [a ? [[6.2, 4.4], [4.3, 3.4]] : [[5.2, 3], [4.7, 2.1]]]; if (a >= 2) l.push([[W1 + 5.4, 4.3], [W1 + 3.1, 3.4]]); if (a >= 3) l.push([[W1 + 5.4, D2 + 4.3], [W1 + 3.1, D2 + 3.6]]); return l; }
    /* Karanlık ve lamba ışığı: atölyenin dışı kararır, içini lamba aydınlatır. */
    isik(S, an, gor) {
      const s = M.saat(S), ka = karanlik(s), la = lamba(s), { c, g } = this, k = g.k, lar = this.lambalar(S);
      if (ka > 0) {
        const L = this.golgeKat, x = L.x, imza = an + S.yaz.length + '|' + Math.round(ka * 50) + '|' + Math.round(la * 25);
        if (imza !== L.imza) {
          L.imza = imza; x.setTransform(this.d, 0, 0, this.d, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, this.w, this.h); x.fillStyle = gr(DIS * ka); x.fillRect(0, 0, this.w, this.h);
          const yol = new Path2D(), kutu = (X, Y, w, d, h) => { [[X, Y + d, -.2], [X, Y + d, h], [X, Y, h], [X + w, Y, h], [X + w, Y, -.2], [X + w, Y + d, -.2]].forEach((q, i) => { const [u, v] = g.p(...q); i ? yol.lineTo(u, v) : yol.moveTo(u, v); }); yol.closePath(); };
          kutu(0, 0, S.alan >= 2 ? W1 + W2 : W1, S.alan ? D2 : D1, H); if (S.alan >= 3) { kutu(W1, D2, W2, D2, 0); S.yaz.forEach((y, i) => i > 7 && kutu(YER[i][0], YER[i][1], 1.6, 1.6, 2.4)); }
          const leke = (op, r, d) => { x.globalCompositeOperation = op; for (const [, [X, Y]] of lar) { const [u, v] = g.p(X, Y, .7), R = r * k, q = x.createRadialGradient(u, v, 0, u, v, R); d.forEach(([t, f]) => q.addColorStop(t, f)); x.fillStyle = q; x.fillRect(u - R, v - R, R * 2, R * 2); } };
          leke('destination-out', 9, [[0, `rgba(0,0,0,${.2 * la})`], [1, 'rgba(0,0,0,0)']]);   // dışarı hafif sızan ışık
          x.save(); x.clip(yol); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, this.w, this.h); x.fillStyle = gr(ka * (.42 + .16 * la)); x.fillRect(0, 0, this.w, this.h);
          leke('destination-out', 7.6, [[0, `rgba(0,0,0,${la})`], [.45, `rgba(0,0,0,${.8 * la})`], [1, 'rgba(0,0,0,0)']]); leke('source-over', 6.4, [[0, `rgba(255,190,90,${.3 * la})`], [.6, `rgba(255,180,80,${.12 * la})`], [1, 'rgba(255,180,80,0)']]); x.restore();
        }
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(L.c, 0, 0); c.setTransform(this.d, 0, 0, this.d, 0, 0);
        const q = this.arsa(S, gor); if (q) { c.strokeStyle = `rgba(141,182,224,${.55 * ka})`; c.lineWidth = 1.6; c.setLineDash([7, 6]); c.beginPath(); (S.alan === 1 ? q.p.slice(1) : [...q.p.slice(1), q.p[0]]).forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.stroke(); c.setLineDash([]); }
      }
      for (const [[X, Y]] of lar) {   // tavandan sarkan ampul
        const [u, v] = g.p(X, Y, 2.15), r = Math.max(3.4, k * .17); c.lineCap = 'round'; c.strokeStyle = la > .5 ? '#8593A5' : '#3D4D62'; c.lineWidth = Math.max(1, k * .045); c.beginPath(); c.moveTo(u, v - k * 1.05); c.lineTo(u, v - r); c.stroke();
        if (la > 0) { const q = c.createRadialGradient(u, v, 0, u, v, r * 7); q.addColorStop(0, `rgba(255,222,150,${.75 * la})`); q.addColorStop(.35, `rgba(255,205,115,${.24 * la})`); q.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = q; c.beginPath(); c.arc(u, v, r * 7, 0, 7); c.fill(); }
        c.fillStyle = '#2C3A4D'; c.fillRect(u - r * .5, v - r * 1.7, r, r); c.fillStyle = la > .3 ? '#FFF3CF' : '#EEF2F6'; c.beginPath(); c.arc(u, v, r, 0, 7); c.fill(); if (la <= .3) { c.strokeStyle = '#8593A5'; c.lineWidth = 1; c.stroke(); }
      }
    }
    katman(g, S, n) {
      const a = S.alan, x2 = W1 - .1, [, dA, dS] = K.DUVAR[S.duvar] || K.DUVAR[0], zm = K.ZEMIN[S.zemin] || K.ZEMIN[0], bolme = [dS, dS, dA], E = S.esya;
      if (n === 0) {
        if (a === 0) arsa(g, 0, D1, W1, D2 - D1); if (a === 1) arsa(g, W1, 0, W2, D2); binaGolge(g, 0, 0, a >= 2 ? W1 + W2 : W1, a ? D2 : D1); oda(g, 0, 0, W1, a ? D2 : D1, zm, S.doseme); if (a >= 2) oda(g, W1, 0, W2, D2, zm, S.doseme); if (E.hali) hali(g, 2.1, a ? 2.65 : 2.4);
        const w = a >= 2 ? W1 + W2 : W1, d = a ? D2 : D1; duvar(g, false, w, dA, S.desen); duvar(g, true, d, dS, S.desen); if (E.tablo) tablo(g);
        const prd = S.perde ? K.PERDE[S.perde][1] : null; pencere(g, true, 1.75, S.pencere, prd); if (a) pencere(g, true, 5.6, S.pencere, prd); if (a >= 2) pencere(g, false, 13.6, S.pencere, prd, .9);
        const s = [0, 0, w, d]; duvarGolge(g, 0, 0, w, d, true); golge(g, .4, .2, 4.95, 1.75, .87, 0, s); golge(g, 5.75, .1, 1.75, .65, .95, 0, s); golge(g, .15, 2.75, .75, .75, .8, 0, s);
        cay(g, E.kahve); masa(g, .4, .2); koli(g, .15, 2.75);
        if (a >= 2) { golge(g, W1 - .05, 0, .1, 1.9, .55, 0, s); golge(g, x2 + .4, .2, 4.95, 1.75, .87, 0, s); golge(g, W1 + .2, 2.75, .75, .75, .8, 0, s); g.box(W1 - .05, 0, 0, .1, 1.9, .55, bolme); masa(g, x2 + .4, .2); koli(g, W1 + .2, 2.75); }
      }
      if (n === 1) {
        const s = [0, 0, a >= 2 ? W1 + W2 : W1, a ? D2 : D1]; golge(g, 5.7, a ? 5.6 : 2.72, 1.85, .98, .75, 0, s); if (a) golge(g, .4, 5, 4.95, 1.75, .87, 0, s); if (a >= 2) golge(g, x2 + .4, 5, 4.95, 1.75, .87, 0, s);
        if (E.bitki) { golge(g, a ? 7.1 : 5.05, a ? 4.8 : 3.3, .36, .36, .8, 0, s); bitki(g, a ? 7.3 : 5.25, a ? 5 : 3.5); }
        if (a === 0) koltuk(g, 5.7, 2.72); else { masa(g, .4, 5); koltuk(g, 5.7, 5.6); }
        if (a >= 2) { g.box(W1 - .05, 4.4, 0, .1, 2.6, .55, bolme); masa(g, x2 + .4, 5); }
      }
      if (n === 2 && a >= 2) { if (a === 2) arsa(g, W1, D2, W2, D2); else { const s = [W1, D2, W1 + W2, D2 * 2]; binaGolge(g, W1, D2, W2, D2); oda(g, W1, D2, W2, D2, zm, S.doseme); golge(g, x2 + .4, 7.2, 4.95, 1.75, .87, 0, s); golge(g, W1 + .2, 9.75, .75, .75, .8, 0, s); masa(g, x2 + .4, 7.2); koli(g, W1 + .2, 9.75); } }
      if (n === 3 && a >= 3) { golge(g, x2 + .4, 12, 4.95, 1.75, .87, 0, [W1, D2, W1 + W2, D2 * 2]); masa(g, x2 + .4, 12); }
      const yer = M.ALAN[a].yer;
      for (let i = 0; i < yer; i++) if (kat(i) === n) {
        const [x, y] = YER[i], Y = this.yeni[i] ? null : S.yaz[i];
        if (!Y) { g.cizgi([[x, y + .05, .88], [x + 1.55, y + .05, .88], [x + 1.55, y + 1.6, .88], [x, y + 1.6, .88], [x, y + .05, .88]], '#2F6FB5', 1.6, [5, 4]); continue; }
        const m = M.MODELLER[Y.m], mx = x - .35 - (i % 2 ? 2.35 : 0); golge(g, x + .05, y + .05, 1.5, 1.5, m.kasa === 'acik' ? .5 : 1.3, .87, [mx, y - .05, mx + 4.95, y + 1.7]); (m.kasa === 'acik' ? acikYazici : kapaliYazici)(g, x, y, m, Y.is);
        if (Y.is && (Y.is.sorun || Y.is.bozuk)) g.cizgi([[x - .08, y + 1.68, .88], [x + 1.65, y + 1.68, .88], [x + 1.65, y - .05, .88]], '#F0A233', 4);
      }
    }
    yer(i) { const [x, y] = YER[i], g = this.g; return { x: g.p(x + .78, y + .78, 0)[0], ust: g.p(x + .4, y + .4, 3.0)[1], orta: g.p(x + .78, y + .78, 1.5)[1], k: g.k }; }
    nokta(x, y, z) { return this.g.p(x, y, z); }

    /* Çalışanlar: oyuna etkisi yok, sadece olanı canlandırır. */
    gorev(S, i, tur) {
      if (tur === 'al') this.bitti[i] = this.sn + 9;   // yeşil tik: çalışan alana kadar, en çok 9 sn
      const n = tur === 'bak' || tur === 'koy' ? M.bakan(S, i) : M.hangiIsci(S, i), kisi = this.npc[n]; if (!kisi) return;
      if (kisi.is.length > 3) kisi.is.splice(1, 1); if (kisi.bos) { kisi.yol = []; kisi.bos = false; kisi.bekle = 0; } kisi.is.push({ i, tur });
    }
    yuru(S, dt) {
      this.sn += dt; for (const i in this.bitti) if (this.bitti[i] < this.sn) delete this.bitti[i];
      const sayi = M.isci(S), ofis2 = S.alan >= 2; while (this.npc.length < sayi) { const n = this.npc.length; const f = ofis2 ? n % S.alan : 0; this.npc.push({ x: f ? W1 + 2.5 + n * .3 : 2.6 + (n >> 1) * 1.2 + n % 2 * 2.4, y: f === 2 ? 10.3 : ofis2 ? 3.2 : 2.3, yol: [], is: [], bekle: .6, t: 0, yuk: 0, bos: true, n }); } this.npc.length = sayi;
      const kor = y => y >= D2 ? 10.2 : S.alan ? 3.3 : 2.3, git = (o, x, y) => {
        const a = kor(o.y), b = kor(y); o.yol.push([o.x, a]); if ((o.y >= D2) !== (y >= D2)) o.yol.push([13.72, a], [13.72, b]); o.yol.push([x, b], [x, y]);
      };
      if (S.ben && !this.ben) this.ben = { ben: true, n: 0, x: 5.7, y: 2.2, yol: [], is: [], bekle: 2, t: 0, yuk: 0, bos: true }; if (!S.ben) this.ben = null;
      for (const o of this.ben ? [...this.npc, this.ben] : this.npc) {
        if (o.ben) Object.assign(o, K.gorunus(S.ben), { ad: S.ben.ad || 'Sen', rol: 'Sen' }); else { o.ad = S.calisan[o.n]; Object.assign(o, S.kisi[o.n]); } o.t += dt; o.yuruyor = o.arka = false; if (o.bekle > 0) { o.bekle -= dt; continue; } o.tamir = o.cay = o.tel = false;
        if (o.yol.length) {
          let kal = dt * 2.6 * (S.hiz > 1 ? 1.6 : 1); const x0 = o.x, y0 = o.y; o.yuruyor = true;
          while (kal > 0 && o.yol.length) { const [x, y] = o.yol[0], d = Math.hypot(x - o.x, y - o.y); if (d <= kal) { o.x = x; o.y = y; o.yol.shift(); kal -= d; } else { o.x += (x - o.x) / d * kal; o.y += (y - o.y) / d * kal; kal = 0; } }
          { const dx = o.x - x0 - o.y + y0, dy = o.x - x0 + o.y - y0; if (Math.abs(dx) > .001) o.yon = dx < 0 ? -1 : 1; o.arka = dy < -.001; }   // gittiği yöne bakar, uzaklaşırken sırtı görünür
          if (!o.yol.length) { o.arka = false; o.bekle = o.bos ? 1.5 + Math.random() * 2.5 : .5; if (o.sonra) { const f = o.sonra; o.sonra = null; f(); } else if (o.bos && o.y < 1.5 && o.x > 6) { o.cay = true; o.bekle = o.ben ? 4.5 : 3.5; } else if (o.bos && Math.random() < .35) { o.tel = true; o.bekle = 3.5; } } continue;
        }
        if (!o.ben && o.kargo != null) {   // kapı çalındı: kolileri alıp kuryeye verir
          const i = o.kargo, [w, ky] = this.kapiYeri(S); o.kargo = null; o.bos = false; git(o, i ? W1 + 1.45 : 1.4, i === 2 ? 10.15 : 3.15);
          o.sonra = () => { o.yuk = Math.min(3, Math.max(1, this.paket[i])); this.paket[i] = 0; git(o, w - .5, ky); o.sonra = () => { if (this.kurye) this.kurye.yuk = o.yuk; o.yuk = 0; o.bekle = 1; }; }; continue;
        }
        const g = o.is.shift();
        if (g && YER[g.i]) {
          const [x, y] = YER[g.i], on = y % 7 < 4; o.bos = false; git(o, x + .8, on ? Math.floor(y / 7) * 7 + 2.3 : y - .5);
          if (g.tur === 'al') o.sonra = () => { o.yuk = 1; if (this.bitti[g.i]) this.bitti[g.i] = Math.max(this.sn, this.bitti[g.i] - 6.5); const u = o.y >= D2 ? 7 : 0; const k = !ofis2 || g.i < 4 ? 0 : g.i < 8 ? 1 : 2; git(o, k ? W1 + 1.45 : 1.4, u + 3.15); o.sonra = () => { o.yuk = 0; this.paket[k] = Math.min(9, this.paket[k] + 1); }; }; else o.sonra = () => { o.tamir = g.tur !== 'koy'; o.bekle = o.tamir ? 1.5 : .7; };
        } else { o.bos = true; const f = ofis2 ? o.n % S.alan : 0, s = o.ben ? [S.esya.kahve ? [7.05, 1.45] : [6.35, 1.45], S.esya.kahve && Math.random() < .5 ? [7.05, 1.45] : [3.6, 2.55], [1.7, 2.5], [4.9, 2.45], ofis2 ? [W1 + 2.8, 3.3] : [5.4, 2.3]] : f === 2 ? [[W1 + 1.5, 10.2], [W1 + 4.2, 10], [W1 + 2.8, 10.5]] : f ? [[W1 + 1.5, 3.2], [W1 + 4.2, 3], [W1 + 2.8, 3.5]] : o.n ? [[4.6, 2.5], [6.2, 2.1], [5.4, 1.9]] : [[6.5, 1.45], [1.4, 2.6], [3, 2.4], [5.2, 2.3]], q = s[Math.floor(Math.random() * s.length)]; git(o, q[0], q[1]); }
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
    isimler(L, S) {
      const c = this.c, F = (a, b) => `${a} ${b}px -apple-system, "SF Pro Text", Inter, system-ui, sans-serif`, kisi = L.filter(o => !o.kurye), iki = kisi.length <= 2 && this.g.k > 19, k = this.g.k / 29, bas = o => (69 + ((o.boy ?? 1) - 1) * 3.6 + (o.tip === 'topuz' || o.tip === 'dik' || o.tip === 'kivircik' ? 5 : 0)) * 1.08, dolu = [...(this.engel || []), ...L.filter(o => o.kurye).map(o => { const [X, u, en] = this.kuryeYer(o); return [X - en, u - 9, X + en, u + 9]; }), ...L.map(o => { const [x, y] = this.g.p(o.x, o.y); return [x - 8 * k, y - bas(o) * k + 5, x + 8 * k, y - 52 * k]; })];   // yüzlerin üstüne de binmez
      for (const o of kisi.sort((a, b) => !!b.ben - !!a.ben || a.n - b.n)) {
        const [x, y] = this.g.p(o.x, o.y); c.font = F(600, 11.5); let w = c.measureText(o.ad).width; if (iki) { c.font = F(500, 10); w = Math.max(w, c.measureText(o.rol).width, 34); } w += 12; const h = iki ? 27 : 17, u = -bas(o) * k - h + 1;
        const Y = [[-w / 2, u], [15 * k, u + 18 * k], [-w - 15 * k, u + 18 * k], [17 * k, -34 * k], [-w - 17 * k, -34 * k], [-w / 2, 5], [-w / 2, u - h - 4], [15 * k, u - 6], [-w - 15 * k, u - 6], [17 * k, 4], [-w - 17 * k, 4], [-w / 2, 5 + h + 4], [-w / 2, u - 2 * h - 8]];
        const ust = ([a, b]) => { const X = Math.max(4, Math.min(this.w - w - 4, x + a)), Z = y + b; return dolu.reduce((t, r) => t + Math.max(0, Math.min(X + w, r[2]) - Math.max(X, r[0]) + 2) * Math.max(0, Math.min(Z + h, r[3]) - Math.max(Z, r[1]) + 2), 0); };
        let s = o.et ?? 0; if (ust(Y[s]) > 0 || s && !ust(Y[0]) && (o.etT = (o.etT || 0) + 1) > 40) { const A = Y.map(ust), en = Math.min(...A); s = A.indexOf(en); o.etT = 0; } o.et = s; if (!o.ben && ust(Y[s]) > 35) { o.etY = null; continue; }   // hiç yer yoksa bir an yazılmaz
        const d = o.etY && Math.hypot(o.etY[0] - Y[s][0], o.etY[1] - Y[s][1]) < 200 ? [o.etY[0] + (Y[s][0] - o.etY[0]) * .35, o.etY[1] + (Y[s][1] - o.etY[1]) * .35] : Y[s]; o.etY = d;
        const X = Math.max(4, Math.min(this.w - w - 4, x + d[0])), Z = y + d[1]; dolu.push([Math.max(4, Math.min(this.w - w - 4, x + Y[s][0])), y + Y[s][1], Math.max(4, Math.min(this.w - w - 4, x + Y[s][0])) + w, y + Y[s][1] + h]);
        c.fillStyle = o.ben ? 'rgba(35,86,145,.86)' : 'rgba(255,255,255,.82)'; c.beginPath(); c.roundRect(X, Z, w, h, 8.5); c.fill(); c.fillStyle = o.ben ? '#fff' : '#16243A'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = F(600, 11.5); c.fillText(o.ad, X + w / 2, Z + (iki ? 8.5 : 9));
        if (iki) { c.font = F(500, 10); c.fillStyle = o.ben ? '#D5E3F3' : '#46566B'; c.fillText(o.rol, X + w / 2, Z + 20); }
      }
      for (const o of L) if (o.kurye) this.kuryeAdi(o);
    }
  }

  /* Ana menüdeki büyük yazıcı: ilk mağazayı basıyor. p: baskı ilerlemesi */
  function kapak(tuval, p) {
    const r = tuval.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; tuval.width = r.width * d; tuval.height = r.height * d;
    const c = tuval.getContext('2d'); c.scale(d, d); const k = Math.min(r.width / 3.9, r.height / 4.3), g = new Iso(c, r.width / 2, r.height * .56, k), b = (a, q, e, w, f, h, col) => g.box(a, q, e, w, f, h, col);
    b(-.35, -.35, -.3, 2.2, 2.2, .3, ['#2A6099', '#1B4577', '#163A66']); b(0, 0, 0, 1.5, 1.5, .2, GR); b(.06, .28, .2, .12, .16, 1.5, DK); g.makara(.95, .22, 2.02, .27, .16, AM); b(.06, .26, 1.62, 1.38, .2, .12, GR); b(1.32, .28, .2, .12, .16, 1.5, DK);
    const h = .06 + .5 * p; b(.18, .32, .62 + h, 1.14, .1, .1, GR); b(.2, .42, .24, 1.1, 1, .06, DK);
    const X = .26, Y = .62, Z = .3, a = .92, e = .68; g.box(X, Y, Z, a, e, h, AM); for (let q = .035; q < h; q += .035) { g.cizgi([[X, Y + e, Z + q], [X + a, Y + e, Z + q], [X + a, Y, Z + q]], '#C47A15', .8); }
    const t = v => Math.min(h, v), kapi = (x1, x2, z1, z2) => { if (h > z1) g.poly([[X + x1, Y + e, Z + z1], [X + x2, Y + e, Z + z1], [X + x2, Y + e, Z + t(z2)], [X + x1, Y + e, Z + t(z2)]], '#7A4A08'); }; kapi(.08, .3, 0, .44); kapi(.4, .84, .13, .44);
    if (h > .13) g.poly([[X + a, Y + .14, Z + .13], [X + a, Y + .54, Z + .13], [X + a, Y + .54, Z + t(.44)], [X + a, Y + .14, Z + t(.44)]], '#5F3905');
    g.poly([[X + .05, Y + .05, Z + h], [X + a - .05, Y + .05, Z + h], [X + a - .05, Y + e - .05, Z + h], [X + .05, Y + e - .05, Z + h]], '#B56F12');
    b(.62, .42, .5 + h, .3, .24, .34, GR); b(.72, .5, .42 + h, .1, .1, .08, AM); b(1.02, 1.5, .05, .34, .02, .1, BL);
  }
  window.Cizim = { insan, portre, boydan, Sahne, Iso, kapak, karanlik, zemin };
})();
