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

  class Sahne {
    constructor(tuval) { this.tuval = tuval; this.c = tuval.getContext('2d'); this.kat = [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d'), imza: '' }; }); this.g = new Iso(this.c, 0, 0, 20); this.npc = []; this.sifirla(); this.sn = 0; const i = document.createElement('canvas'); this.golgeKat = { c: i, x: i.getContext('2d'), imza: '' }; }
    /* Oyun değişince ya da makine satılınca sahnedeki geçici şeyler silinir. yeni: gökten inen makineler, paket: kargo bekleyen koliler, par: duman ve toz */
    sifirla() { this.bitti = {}; this.yeni = {}; this.paket = [0, 0, 0]; this.kurye = null; this.ben = null; this.kargoBekle = 2; this.par = []; }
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
      this.kat.forEach((L, i) => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(L.c, 0, 0); c.setTransform(this.d, 0, 0, this.d, 0, 0); this.canli(S, i, su); for (const o of on) if (o.k === i) this.kisi(o.n); });
      this.toz(gd); this.isik(S, an, gor); this.isimler(on.map(o => o.n), S);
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
    toz(dt) { const c = this.c; this.par = this.par.filter(p => (p.t += dt) < p.o); for (const p of this.par) { p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = `rgba(${p.f},${.8 * (1 - p.t / p.o)})`; c.beginPath(); c.arc(p.x, p.y, p.r * (1 + p.t / p.o), 0, 7); c.fill(); } }
    /* Kurye: koli birikince sağdaki açık kenardan girer, hepsini alıp çıkar. */
    kargo(S, dt) {
      const w = S.alan >= 2 ? W1 + W2 : W1; let o = this.kurye;
      if (!o) {
        if ((this.kargoBekle -= dt) > 0) return; const i = this.paket.indexOf(Math.max(...this.paket)); if (!this.paket[i]) return;
        const y = i === 2 ? 10.2 : S.alan ? 3.3 : 2.3, bx = i ? W1 + 1.85 : 1.8, by = i === 2 ? 10.25 : 3.25; this.kurye = { kurye: true, ofis: i, x: w - .15, y, yol: [[bx, y], [bx, by]], don: [[bx, y], [w - .15, y]], t: 0, yuk: 0, sol: 0, bekle: 0 }; return;
      }
      o.t += dt; o.yuruyor = false; if (o.git) { o.sol -= dt * 3; if (o.sol <= 0) { this.kurye = null; this.kargoBekle = 3; } return; } if (o.sol < 1) { o.sol = Math.min(1, o.sol + dt * 3); }
      if (o.bekle > 0) { o.bekle -= dt; if (o.bekle <= 0) { o.yuk = Math.min(3, Math.max(1, this.paket[o.ofis])); this.paket[o.ofis] = 0; o.yol = o.don; } return; }
      let kal = dt * 3.4 * (S.hiz > 1 ? 1.6 : 1); o.yuruyor = true;
      while (kal > 0 && o.yol.length) { const [x, y] = o.yol[0], d = Math.hypot(x - o.x, y - o.y); if (d <= kal) { o.x = x; o.y = y; o.yol.shift(); kal -= d; } else { o.x += (x - o.x) / d * kal; o.y += (y - o.y) / d * kal; kal = 0; } }
      if (!o.yol.length) { if (o.yuk) o.git = true; else o.bekle = .5; }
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
        if (o.ben) Object.assign(o, K.gorunus(S.ben), { ad: S.ben.ad || 'Sen', rol: 'Sen' }); else { o.ad = S.calisan[o.n]; Object.assign(o, S.kisi[o.n]); } o.t += dt; o.yuruyor = false; if (o.bekle > 0) { o.bekle -= dt; continue; } o.tamir = o.cay = false;
        if (o.yol.length) {
          let kal = dt * 2.6 * (S.hiz > 1 ? 1.6 : 1); o.yuruyor = true;
          while (kal > 0 && o.yol.length) { const [x, y] = o.yol[0], d = Math.hypot(x - o.x, y - o.y); if (d <= kal) { o.x = x; o.y = y; o.yol.shift(); kal -= d; } else { o.x += (x - o.x) / d * kal; o.y += (y - o.y) / d * kal; kal = 0; } }
          if (!o.yol.length) { o.bekle = o.bos ? 1.5 + Math.random() * 2.5 : .5; if (o.sonra) { const f = o.sonra; o.sonra = null; f(); } else if (o.bos && o.y < 1.5 && o.x > 6) { o.cay = true; o.bekle = o.ben ? 4.5 : 3.5; } } continue;
        }
        const g = o.is.shift();
        if (g && YER[g.i]) {
          const [x, y] = YER[g.i], on = y % 7 < 4; o.bos = false; git(o, x + .8, on ? Math.floor(y / 7) * 7 + 2.3 : y - .5);
          if (g.tur === 'al') o.sonra = () => { o.yuk = 1; if (this.bitti[g.i]) this.bitti[g.i] = Math.max(this.sn, this.bitti[g.i] - 6.5); const u = o.y >= D2 ? 7 : 0; const k = !ofis2 || g.i < 4 ? 0 : g.i < 8 ? 1 : 2; git(o, k ? W1 + 1.45 : 1.4, u + 3.15); o.sonra = () => { o.yuk = 0; this.paket[k] = Math.min(9, this.paket[k] + 1); }; }; else o.sonra = () => { o.tamir = g.tur !== 'koy'; o.bekle = o.tamir ? 1.5 : .7; };
        } else { o.bos = true; const f = ofis2 ? o.n % S.alan : 0, s = o.ben ? [S.esya.kahve ? [7.05, 1.45] : [6.35, 1.45], S.esya.kahve && Math.random() < .5 ? [7.05, 1.45] : [3.6, 2.55], [1.7, 2.5], [4.9, 2.45], ofis2 ? [W1 + 2.8, 3.3] : [5.4, 2.3]] : f === 2 ? [[W1 + 1.5, 10.2], [W1 + 4.2, 10], [W1 + 2.8, 10.5]] : f ? [[W1 + 1.5, 3.2], [W1 + 4.2, 3], [W1 + 2.8, 3.5]] : o.n ? [[4.6, 2.5], [6.2, 2.1], [5.4, 1.9]] : [[6.5, 1.45], [1.4, 2.6], [3, 2.4], [5.2, 2.3]], q = s[Math.floor(Math.random() * s.length)]; git(o, q[0], q[1]); }
      }
    }
    kisi(o) {
      if (o.kurye) { this.c.save(); this.c.globalAlpha = Math.max(0, Math.min(1, o.sol)); }
      const c = this.c, [x, y] = this.g.p(o.x, o.y), k = this.g.k / 29, a = o.yuruyor ? Math.sin(o.t * 13) : 0, R = (X, Y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(X, Y, w, h, r); c.fill(); };
      const uzun = o.tip ? o.tip === 'uzun' : o.kadin, gom = o.gom || (o.kurye ? '#2F6FB5' : ['#F1F4F7', '#F9BE62', '#8DB6E0', '#C9D2DC'][o.n]), on = o.gom ? o.on : o.kurye ? '#235691' : ['#235691', '#16243A', '#1B4577', '#B4631A'][o.n], sac = o.kurye ? '#F0A233' : o.sac;
      c.save(); c.translate(x, y); c.scale(k * 1.08, k * 1.08); c.fillStyle = 'rgba(22,36,58,.22)'; c.beginPath(); c.ellipse(5, 1.5, 16, 5, .18, 0, 7); c.fill(); c.translate(-17, -55 - Math.abs(a) * 1.2);
      R(10, 38 - Math.max(0, a) * 3, 6.5, 17, 3, '#2C3A4D'); R(17.5, 38 - Math.max(0, -a) * 3, 6.5, 17, 3, '#2C3A4D'); R(8, 17, 18, 25, 7, gom); if (on) R(11, 24, 12, 18, 4, on); else { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(16.4, 20, 1.2, 20); R(12, 31, 10, 6, 2, 'rgba(14,24,40,.16)'); }
      if (uzun) { R(8, 7, 5, 18, 2.5, sac); R(21, 7, 5, 18, 2.5, sac); }
      if (o.yuk) { R(5, 21, 5.5, 13, 2.7, gom); R(23.5, 21, 5.5, 13, 2.7, gom); for (let j = 0; j < o.yuk; j++) { R(8, 25 - j * 11.5, 18, 12, 1.5, '#F0A233'); R(8, 25 - j * 11.5, 18, 4, 1.5, '#F9BE62'); } }
      else if (o.tamir || o.alkis) { const v = Math.sin(o.t * 17) * 3; R(4 + (o.alkis ? v * .8 + 2 : 0), 14 + v, 5.5, 13, 2.7, gom); R(24.5 - (o.alkis ? v * .8 + 2 : 0), 14 - v, 5.5, 13, 2.7, gom); if (o.tamir) { R(26, 6 - v, 2.6, 11, 1, '#8593A5'); R(24.3, 3 - v, 6, 5, 2, '#8593A5'); c.fillStyle = '#F9BE62'; for (let j = 0; j < 4; j++) { const t = (o.t * 2.3 + j / 4) % 1, a = j * 1.7 + 4; c.globalAlpha = 1 - t; c.beginPath(); c.arc(28 + Math.cos(a) * t * 15, 3 + Math.sin(a) * t * 13, 1.8, 0, 7); c.fill(); } c.globalAlpha = 1; } }
      else if (o.cay) { R(5, 19, 5.5, 16, 2.7, gom); R(22, 19, 5.5, 11, 2.7, gom); R(20.5, 17, 6, 6.5, 1.5, '#fff'); R(20.5, 17, 6, 2.2, 1, o.x > 6.8 ? '#6B3F22' : '#B4481A'); if (o.ben) for (let i = 0; i < 2; i++) { const t = (o.t * .6 + i / 2) % 1; c.fillStyle = `rgba(255,255,255,${.7 * (1 - t)})`; c.beginPath(); c.arc(23 + Math.sin(t * 6) * 1.5, 15 - t * 11, 1.4 + t * 1.5, 0, 7); c.fill(); } }
      else { R(5, 19 + a, 5.5, 16, 2.7, gom); R(23.5, 19 - a, 5.5, 16, 2.7, gom); }
      c.fillStyle = '#E3B08C'; c.beginPath(); c.arc(17, 9.5, 7.5, 0, 7); c.fill(); c.fillStyle = sac; c.beginPath(); c.arc(17, 9.3, 7.8, Math.PI * .98, Math.PI * 2.02); c.quadraticCurveTo(17, 4.5, 9.3, 9.8); c.fill(); if (o.kurye) R(8, 7.5, 18, 3, 1.5, '#CC7F1A');
      if (o.tip === 'topuz') { c.beginPath(); c.arc(17, .2, 4.4, 0, 7); c.fill(); }
      if (o.aks === 1) { c.strokeStyle = '#16243A'; c.lineWidth = 1.3; c.beginPath(); c.arc(13.8, 11, 2.7, 0, 7); c.moveTo(22.9, 11); c.arc(20.2, 11, 2.7, 0, 7); c.stroke(); } else if (o.aks === 2) { c.fillStyle = '#2F6FB5'; c.beginPath(); c.arc(17, 7.6, 8.4, Math.PI, 0); c.fill(); R(8, 6.6, 21, 3, 1.5, '#1B4577'); } else if (o.aks === 3) { c.strokeStyle = '#2C3A4D'; c.lineWidth = 2.2; c.beginPath(); c.arc(17, 9, 9, Math.PI, 0); c.stroke(); R(6.2, 7.5, 4, 7, 2, '#F0A233'); R(23.8, 7.5, 4, 7, 2, '#F0A233'); } c.restore(); if (o.kurye) c.restore();
    }
    kuryeAdi(o) { const c = this.c, [x, y] = this.g.p(o.x, o.y), k = this.g.k / 29, u = y - (o.yuk > 2 ? 68 : 62) * k - 10; c.save(); c.globalAlpha = Math.max(0, Math.min(1, o.sol)); c.fillStyle = '#F0A233'; c.beginPath(); c.roundRect(x - 25, u - 10, 50, 19, 9.5); c.fill(); c.font = '600 12px -apple-system, "SF Pro Text", Inter, system-ui, sans-serif'; c.fillStyle = '#16243A'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Kurye', x, u); c.restore(); }
    /* İsimler birbirinin ve makine yazılarının üstüne binmez: üstte yer yoksa yana ya da alta kayar. Kalabalıkta sadece isim yazar. */
    isimler(L, S) {
      const c = this.c, F = (a, b) => `${a} ${b}px -apple-system, "SF Pro Text", Inter, system-ui, sans-serif`, kisi = L.filter(o => !o.kurye), iki = kisi.length <= 2 && this.g.k > 19, dolu = [...(this.engel || [])], k = this.g.k / 29;
      for (const o of kisi.sort((a, b) => !!b.ben - !!a.ben || a.n - b.n)) {
        const [x, y] = this.g.p(o.x, o.y); c.font = F(600, iki ? 13 : 12); let w = c.measureText(o.ad).width; if (iki) { c.font = F(500, 11); w = Math.max(w, c.measureText(o.rol).width, 42); } w += 14; const h = iki ? 31 : 19, u = -62 * k - h - 1;
        const Y = [[-w / 2, u], [15 * k, u + 18 * k], [-w - 15 * k, u + 18 * k], [17 * k, -34 * k], [-w - 17 * k, -34 * k], [-w / 2, 5], [-w / 2, u - h - 4], [15 * k, u - 6], [-w - 15 * k, u - 6], [17 * k, 4], [-w - 17 * k, 4], [-w / 2, 5 + h + 4], [-w / 2, u - 2 * h - 8]];
        const ust = ([a, b]) => { const X = Math.max(4, Math.min(this.w - w - 4, x + a)), Z = y + b; return dolu.reduce((t, r) => t + Math.max(0, Math.min(X + w, r[2]) - Math.max(X, r[0]) + 2) * Math.max(0, Math.min(Z + h, r[3]) - Math.max(Z, r[1]) + 2), 0); };
        let s = o.et ?? 0; if (ust(Y[s]) > 0 || s && !ust(Y[0]) && (o.etT = (o.etT || 0) + 1) > 40) { const A = Y.map(ust), en = Math.min(...A); s = A.indexOf(en); o.etT = 0; } o.et = s; if (!o.ben && ust(Y[s]) > 60) { o.etY = null; continue; }   // hiç yer yoksa bir an yazılmaz
        const d = o.etY && Math.hypot(o.etY[0] - Y[s][0], o.etY[1] - Y[s][1]) < 200 ? [o.etY[0] + (Y[s][0] - o.etY[0]) * .2, o.etY[1] + (Y[s][1] - o.etY[1]) * .2] : Y[s]; o.etY = d;
        const X = Math.max(4, Math.min(this.w - w - 4, x + d[0])), Z = y + d[1]; dolu.push([Math.max(4, Math.min(this.w - w - 4, x + Y[s][0])), y + Y[s][1], Math.max(4, Math.min(this.w - w - 4, x + Y[s][0])) + w, y + Y[s][1] + h]);
        c.fillStyle = o.ben ? '#235691' : '#fff'; c.beginPath(); c.roundRect(X, Z, w, h, iki ? 10 : 9); c.fill(); c.fillStyle = o.ben ? '#fff' : '#16243A'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = F(600, iki ? 13 : 12); c.fillText(o.ad, X + w / 2, Z + (iki ? 9 : 10));
        if (iki) { c.font = F(500, 11); c.fillStyle = o.ben ? '#D5E3F3' : '#46566B'; c.fillText(o.rol, X + w / 2, Z + 23); }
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
  window.Cizim = { Sahne, Iso, kapak, karanlik, zemin };
})();
