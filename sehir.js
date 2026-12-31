/* Atölyenin çevresindeki şehir: yollar, trafik, binalar, yayalar. Sadece görüntü, oyunun hesabına dokunmaz. window.Sehir
   Atölye ortadaki adada durur. Duran şeyler (yol, bina, ağaç, gece ışığı) ekrandan geniş bir resme bir kere çizilir; atölye kaydırılınca aynı resim kayar. Her karede yalnız arabalar ve yayalar çizilir. */
(() => {
  'use strict';
  const YOL = 3.2, UZAK = 34, KOYU = .84;   // yolun eni, yolların uzunluğu, gece karanlığı
  const RENK = [['#F6F8FA', '#DCE3EB', '#BCC7D3'], ['#6FA3DB', '#3F7DC0', '#2F639D'], ['#4A5E78', '#34465D', '#263548'], ['#C6D0DB', '#A8B5C4', '#8C9BAD'], ['#F6BE62', '#EBA23A', '#C9811F'], ['#D98A72', '#C06B52', '#9F523C']];
  const BINA = [['#DCE4ED', '#C3CEDB', '#AAB8C8'], ['#D2DDEA', '#B5C5D8', '#9BAEC5'], ['#E6E2DA', '#D2CBBF', '#B9B0A2'], ['#C9D5E3', '#A9BACE', '#8FA3BB']], CATI = ['#C98F6B', '#A9745A', '#8E5F4A'];
  const ARALIK = [34, 58];   // aynı şeritteki iki aracın arası: cadde sakin, ağırlık yayalarda
  const YAYA = ['#2F6FB5', '#F0A233', '#4A5E78', '#8DB6E0', '#B4634C', '#4F8C74', '#7A3E63', '#E6EBF1'], SAC = ['#3B2A22', '#16243A', '#8C5A2B', '#B9BEC6', '#5B3A22'];
  const rast = (a, b) => a + Math.random() * (b - a);
  const tuval = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d') }; };
  const daire = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  class Sehir {
    constructor() { this.kat = { zemin: tuval(), bina: tuval(), on: tuval(), isik: tuval() }; this.resim = new Map(); this.har = null; this.plan = ''; this.t = 0; }

    /* Adanın ölçüsü değişince (atölye büyüyünce) yollar ve trafik yeniden kurulur */
    kur(ex, ey) {
      this.ex = ex; this.ey = ey; const I = this.I = [-3.4, -3.4, ex + 2.2, ey + 2.2], O = this.O = [I[0] - YOL, I[1] - YOL, I[2] + YOL, I[3] + YOL]; this.serit = []; this.yaya = [];
      for (const eks of ['x', 'y']) for (const on of [0, 1]) for (const yon of [1, -1]) {
        const a = eks === 'x' ? 1 : 0, orta = on ? I[a + 2] + YOL / 2 : I[a] - YOL / 2, b = 1 - a, bas = -UZAK, son = (b ? ey : ex) + UZAK, kes = [[O[b], I[b]], [I[b + 2], O[b + 2]]];
        const L = { eks, on, yon, c: orta + (eks === 'x' ? .78 : -.78) * yon, bas: yon > 0 ? bas : -son, son: yon > 0 ? son : -bas, dur: kes.map(([p, q]) => yon > 0 ? p - .55 : -q - .55).sort((p, q) => p - q), v: [] };
        for (let s = L.son - rast(0, 6); s > L.bas; s -= rast(...ARALIK)) { L.v.push(this.araba(s)); L.v[L.v.length - 1].gizli = Math.random() > .8; } this.serit.push(L);
      }
// Yayalar iki kaldırımda blok çevresinde yürür: içteki atölyenin adasında, dıştaki yolun karşısında (köşelerde yaya geçidinden geçer)
      const ic = [I[0] + .45, I[1] + .45, I[2] - .45, I[3] - .45], dis = [O[0] - .42, O[1] - .42, O[2] + .42, O[3] + .42];
      for (const [r, gec, ara] of [[ic, false, 4.2], [dis, true, 3.8]]) {
        const boy = 2 * (r[2] - r[0] + r[3] - r[1]), n = Math.round(boy / ara);
        for (let i = 0; i < n; i++) { const s = (i + rast(.1, .7)) * boy / n, yon = Math.random() < .5 ? 1 : -1, v = rast(.42, .72), kisi = (ds, o, b) => this.yaya.push({ r, gec, boy, s: s + ds, yon, v, o, b, renk: YAYA[Math.floor(rast(0, YAYA.length))], sac: SAC[Math.floor(rast(0, SAC.length))], t: rast(0, 9), sira: Math.random() }); kisi(0, rast(-.12, .12), rast(.94, 1.06)); if (Math.random() < .28) { const e = this.yaya[this.yaya.length - 1]; e.o = -.17; kisi(.12, .2, Math.random() < .45 ? .68 : 1); this.yaya[this.yaya.length - 1].sira = e.sira; } }   // bazıları çift ya da çocuğuyla
      }
    }
    araba(s) { const r = Math.random(), tur = r < .03 ? 'otobus' : r < .13 ? 'kamyonet' : r < .28 ? 'taksi' : 'araba'; return { s, v: 1.2, tur, boy: { otobus: 4.6, kamyonet: 2.9 }[tur] || 2.35, hiz: rast(1.3, 1.9), renk: tur === 'taksi' ? RENK[4] : tur === 'otobus' ? RENK[1] : RENK[Math.random() < .2 ? 5 : Math.floor(rast(0, 4))], gizli: false }; }

    /* Işıklar sırayla yanar: önce bir yön, sonra öteki. Arabalar kırmızıda ve öndekine gelince durur. */
    yesil(eks) { const f = this.t % 22; return eks === 'x' ? f < 6 : f >= 11 && f < 17; }
    /* Yayanın çevredeki yeri: s kadar yürüyünce hangi noktada. o: kaldırımda yana kayma */
    yeri(y, s = y.s) { const [a, b, c, d] = y.r, w = c - a, h = d - b; s = (s + y.boy) % y.boy; return s < w ? [a + s, b + y.o, 'x'] : s < w + h ? [c + y.o, b + s - w, 'y'] : s < 2 * w + h ? [c - (s - w - h), d + y.o, 'x'] : [a + y.o, d - (s - 2 * w - h), 'y']; }
    /* Yaya geçidinde mi: kestiği yolda arabaların gittiği yön */
    yolda(y, s) { const [u, v, e] = this.yeri(y, s), { I, O } = this, p = e === 'x' ? u : v, n = e === 'x' ? 0 : 1; return (p > O[n] && p < I[n]) || (p > I[n + 2] && p < O[n + 2]) ? (e === 'x' ? 'y' : 'x') : ''; }
    /* Araçlara kırmızı yandı ve karşıya varacak kadar süre var mı */
    gecilir(eks) { const f = this.t % 22; return eks === 'x' ? f > 10.5 && f < 14.5 : f > 21.5 || f < 3.5; }
    ilerle(dt, saat) {
      this.t += dt; const yogun = saat < 6 ? .3 : saat < 8 || saat >= 22 ? .55 : saat < 10 || (saat >= 17 && saat < 20) ? 1 : .8;
      for (const L of this.serit) {
        const kirmizi = !this.yesil(L.eks); let onde = null;
        for (const a of L.v) {
          let sinir = onde ? onde.s - onde.boy / 2 - .75 : 1e9; const bur = a.s + a.boy / 2;
          if (kirmizi) for (const d of L.dur) if (bur <= d + .1 && d < sinir) { sinir = d; break; }
          const hedef = Math.min(a.hiz, Math.sqrt(Math.max(0, 5 * (sinir - bur)))); a.v += Math.max(-9 * dt, Math.min(1.4 * dt, hedef - a.v)); a.s += Math.min(Math.max(0, a.v) * dt, Math.max(0, sinir - bur)); onde = a;
        }
        while (L.v.length && L.v[0].s > L.son) { L.v.shift(); const n = this.araba(0), e = L.v[L.v.length - 1]; n.s = Math.min(L.bas, (e ? e.s : 0) - rast(...ARALIK)); n.gizli = Math.random() > yogun; L.v.push(n); }
      }
      this.kalabalik = saat < 6 ? .12 : saat < 8 || saat >= 22 ? .25 : .5;
      for (const y of this.yaya) {
        const s = (y.s + y.v * y.yon * dt + y.boy) % y.boy; y.bekler = false;
        if (y.gec) { const a = this.yolda(y, y.s), b = this.yolda(y, s); if (b && !a && !this.gecilir(b)) { y.bekler = true; continue; } }
        y.t += dt; y.s = s;
      }
    }

    /* ---- Duran şeyler ---- */
    /* Saklanan resim bu bakışı karşılıyor mu: ekranın tamamı içinde mi, kamera durmuşsa yeterince net mi */
    yeter(g, w, h, d, plan, durgun) {
      const m = this.har; if (!m || m.plan !== plan || m.d !== d) return false; const r = g.k / m.g.k, x = m.g.ox - g.ox / r, y = m.g.oy - g.oy / r;   // ekranın sol üst köşesi, resmin ölçüsüyle
      return x >= -.5 && y >= -.5 && x + w / r <= m.w + .5 && y + h / r <= m.h + .5 && (!durgun || r < 1.3 && r > .5);
    }
    /* Ekranın çevresinden de pay bırakarak çizer; pay geniş olduğu için kaydırırken yeniden çizmek pek gerekmez */
    hazirla(g, w, h, d, plan) { const px = w * .5, py = h * .5, W = w + 2 * px, H = h + 2 * py, y = Math.min(d, Math.sqrt(2.4e6 / (W * H))), G = new g.constructor(null, g.ox + px, g.oy + py, g.k); this.yap(G, W, H, y); this.har = { g: G, w: W, h: H, d, y, plan }; }
    yap(g, w, h, d) {
      // Her binanın rastgeleliği kendi yerinden gelir: görüş alanı değişince şehir değişmez
      const tohum = (x, y) => { let a = (Math.abs(Math.round(x * 1310 + y * 71770)) * 48271 + 7919) % 2147483646 + 1; const s = () => { a = a * 16807 % 2147483647; return a / 2147483647; }; s(); s(); return s; };
      let R = tohum(0, 0); const { I, O } = this, k = g.k, Y = {};
      for (const [ad, { c, x }] of Object.entries(this.kat)) { c.width = Math.round(w * d); c.height = Math.round(h * d); x.setTransform(d, 0, 0, d, 0, 0); Y[ad] = new g.constructor(x, g.ox, g.oy, k); }
      const gorunur = (x, y, a, b, z) => { const sol = g.p(x, y + b)[0], sag = g.p(x + a, y)[0], ust = g.p(x, y, z)[1], alt = g.p(x + a, y + b)[1]; return sag > -4 && sol < w + 4 && alt > -4 && ust < h + 4; };
      const z = Y.zemin, q = (x, y, X, Y2, f) => z.poly([[x, y], [X, y], [X, Y2], [x, Y2]], f), S0 = -UZAK, SX = this.ex + UZAK, SY = this.ey + UZAK;
      // Yollar, kaldırımlar, şerit çizgileri, yaya geçitleri
      const kal = '#E9EEF3', yol = '#C3CDD8', cz = '#EDF1F5';
      for (const [a, b] of [[O[0], I[0]], [I[2], O[2]]]) q(a - .9, S0, b + .9, SY, kal); for (const [a, b] of [[O[1], I[1]], [I[3], O[3]]]) q(S0, a - .9, SX, b + .9, kal);
      q(I[0], I[1], I[2], I[3], '#DFE6EE'); for (let x = I[0] + 1.1; x < I[2] - .1; x += 1.1) z.cizgi([[x, I[1]], [x, I[3]]], '#D2DBE5', .8); for (let y = I[1] + 1.1; y < I[3] - .1; y += 1.1) z.cizgi([[I[0], y], [I[2], y]], '#D2DBE5', .8);   // taş döşeli meydan: atölyenin bastığı yer belli olsun
      for (const [a, b] of [[O[0], I[0]], [I[2], O[2]]]) q(a, S0, b, SY, yol); for (const [a, b] of [[O[1], I[1]], [I[3], O[3]]]) q(S0, a, SX, b, yol);
      const kesX = [[O[0], I[0]], [I[2], O[2]]], kesY = [[O[1], I[1]], [I[3], O[3]]], icte = (v, K) => K.some(([a, b]) => v > a - 1.5 && v < b + 1);
      for (const [a, b] of kesX) for (let y = S0; y < SY; y += 1.7) if (!icte(y, kesY)) q((a + b) / 2 - .05, y, (a + b) / 2 + .05, y + .8, cz); for (const [a, b] of kesY) for (let x = S0; x < SX; x += 1.7) if (!icte(x, kesX)) q(x, (a + b) / 2 - .05, x + .8, (a + b) / 2 + .05, cz);
      for (const [a, b] of kesX) for (const [e, f] of kesY) for (let i = 0; i < 5; i++) { const u = .22 + i * .6; q(a + u, e - .5, a + u + .32, e - .08, cz); q(a + u, f + .08, a + u + .32, f + .5, cz); q(a - .5, e + u, a - .08, e + u + .32, cz); q(b + .08, e + u, b + .5, e + u + .32, cz); }
      // Bina: pencereli kutu. Işık katmanında önce kendi gövdesini siler ki arkasındaki binanın ışığı önüne sızmasın.
      const kutuSil = (x, y, a, b, h2) => { const s = Y.isik, c = s.c; c.globalCompositeOperation = 'destination-out'; s.box(x, y, 0, a, b, h2, ['#000', '#000', '#000']); c.globalCompositeOperation = 'source-over'; };
      const bina = (L, x, y, a, b, h2, r, ev) => {
        if (!gorunur(x, y, a, b, h2 + 1)) return; L.poly([[x + a, y + .1], [x + a + h2 * .22, y + .3], [x + a + h2 * .22, y + b + .1], [x + a, y + b]], 'rgba(22,36,58,.09)'); L.box(x, y, 0, a, b, h2, r); kutuSil(x, y, a, b, h2 + (ev ? .9 : 0));
        if (ev) { const o = y + b / 2; L.poly([[x - .1, y + b + .1, h2], [x + a + .1, y + b + .1, h2], [x + a + .1, o, h2 + .95], [x - .1, o, h2 + .95]], CATI[0]); L.poly([[x + a + .02, y, h2], [x + a + .02, y + b, h2], [x + a + .02, o, h2 + .9]], r[2]); }
        else { L.box(x + .15, y + .15, h2, a - .3, b - .3, .06, [r[1], r[1], r[2]]); if (R() < .6) L.box(x + a * .3, y + b * .3, h2 + .06, .7, .6, .45, r); }
        const kat = Math.max(1, Math.floor((h2 - .3) / 1.05)), nx = Math.max(1, Math.floor(a / .95)), ny = Math.max(1, Math.floor(b / .95));
        for (let i = 0; i < kat; i++) {
          const s = .42 + i * 1.05, u = s + .55;
          for (let j = 0; j < nx; j++) { const p = x + (j + .5) * a / nx - .24, P = [[p, y + b, s], [p + .48, y + b, s], [p + .48, y + b, u], [p, y + b, u]]; L.poly(P, '#93A9C2'); if (R() < .4) Y.isik.poly(P, R() < .7 ? '#FFD48A' : '#CFE4F7'); }
          for (let j = 0; j < ny; j++) { const p = y + (j + .5) * b / ny - .24, P = [[x + a, p, s], [x + a, p + .48, s], [x + a, p + .48, u], [x + a, p, u]]; L.poly(P, '#7E95B0'); if (R() < .4) Y.isik.poly(P, R() < .7 ? '#F9BE62' : '#BFD8F0'); }
        }
      };
      const agac = (L, x, y, r = 1) => { if (!gorunur(x - .6, y - .6, 1.2, 1.2, 2.4)) return; L.disk(x + .25, y + .12, 0, .55 * r, 'rgba(22,36,58,.12)'); L.cizgi([[x, y, 0], [x, y, .8 * r]], '#8A7360', Math.max(1.5, k * .1)); for (const [a, b, s, f] of [[-.18, .16, .62, '#7FAE98'], [.2, -.1, .6, '#93BEA9'], [0, 0, .5, '#A6CDB9']]) { const [u, v] = L.p(x + a, y + b, (f === '#A6CDB9' ? 1.75 : 1.3) * r); daire(L.c, u, v, s * r * k, f); Y.isik.c.globalCompositeOperation = 'destination-out'; daire(Y.isik.c, u, v, s * r * k, '#000'); Y.isik.c.globalCompositeOperation = 'source-over'; } };
      const lamba = (L, x, y, dx, dy) => { if (!gorunur(x - .5, y - .5, 1, 1, 3)) return; L.cizgi([[x, y, 0], [x, y, 2.5], [x + dx * .7, y + dy * .7, 2.6]], '#7D8EA3', Math.max(1.2, k * .07)); const [u, v] = L.p(x + dx * .7, y + dy * .7, 2.55), [a, b] = L.p(x + dx * 1.2, y + dy * 1.2), c = Y.isik.c; let f = c.createRadialGradient(u, v, 0, u, v, k * .8); f.addColorStop(0, 'rgba(255,236,190,.95)'); f.addColorStop(.25, 'rgba(255,214,140,.45)'); f.addColorStop(1, 'rgba(255,205,120,0)'); daire(c, u, v, k * .8, f); c.save(); c.translate(a, b); c.scale(1, .5); f = c.createRadialGradient(0, 0, 0, 0, 0, k * 2.3); f.addColorStop(0, 'rgba(255,205,120,.3)'); f.addColorStop(1, 'rgba(255,205,120,0)'); daire(c, 0, 0, k * 2.3, f); c.restore(); };
      // Arkadaki ve soldaki adalar: apartmanlar. Uzaktan yakına çizilir.
      const L = []; for (let x = O[0] - .95; x > S0; x -= 4.3) for (let y = O[3] - 4.6; y > S0; y -= 4.5) if (y + 3.6 < O[1] - .9 || y > I[1] + .8) L.push([x - 3.7, y]);
      for (let y = O[1] - 4.5; y > S0; y -= 4.5) for (let x = I[0] + 1; x < SX - 4; x += 4.4) if (x + 3.7 < I[2] - .9 || x > O[2] + .9) L.push([x, y]);
      L.sort((a, b) => a[0] + a[1] - b[0] - b[1]); for (const [x, y] of L) (R = tohum(x, y))() < .14 ? (agac(Y.bina, x + 1, y + 1.4), agac(Y.bina, x + 2.6, y + 2.2, .85)) : bina(Y.bina, x, y, 3.7, 3.6, 2.6 + Math.floor(R() * 4) * 1.05, BINA[Math.floor(R() * 4)]);
      for (let y = I[1] + 3; y < I[3]; y += 7) lamba(Y.bina, O[0] - .5, y, 1, 0); for (let x = I[0] + 3; x < I[2]; x += 7) lamba(Y.bina, x, O[1] - .5, 0, 1);
      // Öndeki adalar alçak kalır: ağaçlar ve küçük evler, atölyeyi kapatmaz
      const F = []; for (let x = O[2] + 1.6; x < SX; x += 4.2) for (let y = I[1] + 1; y < SY; y += 4.2) if (y + 3 < I[3] - 1 || y > O[3] + 1) F.push([x, y]); for (let y = O[3] + 1.6; y < SY; y += 4.2) for (let x = S0; x < I[2] - 3.6; x += 4.2) if (x + 3 < O[0] - 1 || x > I[0] + .6) F.push([x, y]);
      F.sort((a, b) => a[0] + a[1] - b[0] - b[1]); for (const [x, y] of F) { R = tohum(x, y); const r = R(); if (r < .5) bina(Y.on, x, y, 2.9, 2.6, r < .2 ? 2.4 : 1.35, r < .2 ? BINA[Math.floor(R() * 4)] : BINA[2], r >= .2); else { agac(Y.on, x + .6, y + .8); if (r > .65) agac(Y.on, x + 2.1, y + 1.7, .85); if (r > .8) agac(Y.on, x + .5, y + 2.6, .75); } }
      for (let y = I[1] + 5; y < SY; y += 7) if (y < I[3] - 1 || y > O[3] + 1) lamba(Y.on, O[2] + .5, y, -1, 0); for (let x = I[0] + 5; x < SX; x += 7) if (x < I[2] - 1 || x > O[2] + 1) lamba(Y.on, x, O[3] + .5, 0, -1);
      if (this.avlu) for (const [x, y, r] of [[1.2, 3.4, 1], [3.6, 4.6, .85], [1.6, 6, .8], [5.6, 3.6, .9]]) agac(Y.on, x, this.avlu + y, r);
    }

    /* ---- Hareketliler ---- */
    /* Aracın resmi türüne, rengine ve yönüne göre bir kere çizilir, sonra kopyalanır */
    arac(g, eks, x, y, a, d) {
      const ad = [eks, a.tur, RENK.indexOf(a.renk), a.yon, g.k, d].join(); let r = this.resim.get(ad);
      if (!r) { if (this.resim.size > 90) this.resim.clear(); const t = tuval(), e = Math.ceil(g.k * (a.boy + 1.2)), w = e * 2, h = Math.ceil(e * 1.7), oy = Math.ceil(e * 1.05); t.c.width = w * d; t.c.height = h * d; t.x.setTransform(d, 0, 0, d, 0, 0); this.ciz1(new g.constructor(t.x, e, oy, g.k), eks, 0, 0, a); this.resim.set(ad, r = { c: t.c, e, oy, w, h }); }
      const [u, v] = g.p(x, y); g.c.drawImage(r.c, u - r.e, v - r.oy, r.w, r.h);
    }
    ciz1(g, eks, x, y, a) {   // araç: gövde, kabin, tekerlek
      const X = eks === 'x', b = a.boy, e = a.tur === 'otobus' ? 1.3 : 1.12, bx = X ? b : e, by = X ? e : b, x0 = x - bx / 2, y0 = y - by / 2, r = a.renk, cam = ['#5E7590', '#7E97B3', '#5E7590'], ic = (m, n, z, h, f) => X ? g.box(x0 + b * m, y0 + .1, z, b * (n - m), e - .2, h, f) : g.box(x0 + .1, y0 + b * m, z, e - .2, b * (n - m), h, f);
      g.poly([[x0 + .1, y0 + .1], [x0 + bx + .3, y0 + .1], [x0 + bx + .3, y0 + by + .1], [x0 + .1, y0 + by + .1]], 'rgba(22,36,58,.16)');
      const uzun = a.tur === 'otobus' || a.tur === 'kamyonet'; g.box(x0, y0, .16, bx, by, uzun ? .5 : .42, r);
      if (a.tur === 'otobus') { g.box(x0, y0, .66, bx, by, .45, cam); g.box(x0, y0, 1.11, bx, by, .16, RENK[0]); } else if (a.tur === 'kamyonet') { const on = a.yon > 0; ic(on ? .72 : .02, on ? .98 : .28, .66, .42, cam); g.box(X ? x0 + (on ? 0 : b * .3) : x0, X ? y0 : y0 + (on ? 0 : b * .3), .66, X ? b * .7 : bx, X ? by : b * .7, .72, RENK[0]); }
      else { ic(.2, .8, .58, .34, cam); ic(.25, .75, .92, .05, r); if (a.tur === 'taksi') ic(.43, .57, .97, .14, RENK[0]); }
      for (const m of [.2, .8]) { const P = []; for (let i = 0; i < 10; i++) { const u = Math.cos(i / 5 * Math.PI) * .2, v = .2 + Math.sin(i / 5 * Math.PI) * .2; P.push(X ? [x0 + b * m + u, y0 + by + .01, v] : [x0 + bx + .01, y0 + b * m + u, v]); } g.poly(P, '#2C3A4D'); }
    }
    yayaCiz(g, o) { const y = o.yaya, [u, v] = g.p(o.x, o.y), k = g.k * .8 * y.b, c = g.c, a = y.bekler ? .05 : Math.sin(y.t * 6.5) * .15; c.fillStyle = 'rgba(22,36,58,.14)'; c.beginPath(); c.ellipse(u + k * .1, v, k * .3, k * .13, 0, 0, 7); c.fill(); c.lineCap = 'round'; c.strokeStyle = '#34465D'; c.lineWidth = k * .16; c.beginPath(); c.moveTo(u, v - k * .65); c.lineTo(u + a * k, v); c.moveTo(u, v - k * .65); c.lineTo(u - a * k, v); c.stroke(); c.strokeStyle = y.renk; c.lineWidth = k * .4; c.beginPath(); c.moveTo(u, v - k * .8); c.lineTo(u, v - k * 1.15); c.stroke(); daire(c, u, v - k * 1.55, k * .2, '#E3B08E'); c.fillStyle = y.sac; c.beginPath(); c.arc(u, v - k * 1.6, k * .2, Math.PI, 0); c.fill(); }

    /* Atölyeden önce çağrılır; atölye bunun üstüne çizilir. ka: 0 gündüz, 1 gece */
    ciz(g, w, h, d, { ex, ey, avlu, ka, dt, saat, zemin, durgun }) {
      const plan = [ex, ey, avlu].join(); if (plan !== this.plan) { this.plan = plan; this.avlu = avlu; this.kur(ex, ey); } if (dt) this.ilerle(dt, saat);
      if (!this.yeter(g, w, h, d, plan, durgun)) this.hazirla(g, w, h, d, plan);
      const c = g.c, { O } = this, m = this.har, r = g.k / m.g.k, kat = ad => c.drawImage(this.kat[ad].c, g.ox - m.g.ox * r, g.oy - m.g.oy * r, m.w * r, m.h * r), uzak = [], yakin = [];
      for (const L of this.serit) for (const a of L.v) {
        if (a.gizli) continue; const s = a.s * L.yon, x = L.eks === 'x' ? s : L.c, y = L.eks === 'x' ? L.c : s, [u, v] = g.p(x, y), p = g.k * a.boy; if (u < -p || u > w + p || v < -p || v > h + p) continue;
        a.yon = L.yon; ((L.eks === 'y' && y < O[1]) || (L.eks === 'x' && !L.on && x < O[0]) ? uzak : yakin).push({ e: L.eks, x, y, a, z: x + y });
      }
      uzak.sort((p, q) => p.z - q.z); for (const y of this.yaya) { if (y.sira > (this.kalabalik ?? 1)) continue; const [x, Y2] = this.yeri(y); yakin.push({ yaya: y, x, y: Y2, z: x + Y2 }); } yakin.sort((p, q) => p.z - q.z);
      kat('zemin'); for (const o of uzak) this.arac(g, o.e, o.x, o.y, o.a, d); kat('bina'); for (const o of yakin) o.yaya ? this.yayaCiz(g, o) : this.arac(g, o.e, o.x, o.y, o.a, d); kat('on');
      for (const [x, y, eks] of [[O[2] + .35, O[3] + .35, 'x'], [this.I[2] - .35, O[3] + .35, 'y'], [O[0] - .35, O[3] + .35, 'y'], [O[2] + .35, O[1] - .35, 'x']]) { const [u, v] = g.p(x, y, 1.9); g.cizgi([[x, y, 0], [x, y, 1.9]], '#5B6C82', Math.max(1, g.k * .07)); g.c.fillStyle = '#2C3A4D'; const r = Math.max(2, g.k * .15); c.fillRect(u - r * 1.3, v - r * 2.6, r * 2.6, r * 5.2); const f = this.yesil(eks); daire(c, u, v + (f ? 1 : -1) * r * 1.2, r * .85, f ? '#5CC48C' : '#E2694C'); }
      if (ka < 1) { c.fillStyle = `rgba(221,228,236,${.34 * (1 - ka)})`; c.fillRect(0, 0, w, h); }   // hafif pus: atölye öne çıksın
      if (ka > 0) {
        c.fillStyle = `rgba(11,19,34,${KOYU * ka})`; c.fillRect(0, 0, w, h); c.globalAlpha = ka; kat('isik'); const far = ({ e, x, y, a }) => {
          const X = e === 'x', n = a.yon, b = a.boy / 2, P = (i, j, z) => X ? [x + n * i, y + j, z] : [x + j, y + n * i, z]; { const p0 = g.p(...P(b, 0, 0)), p1 = g.p(...P(b + 2.2, 0, 0)), h = c.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); h.addColorStop(0, 'rgba(255,226,160,.34)'); h.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = h; g.yol([P(b, -.4, 0), P(b + 2.2, -.75, 0), P(b + 2.2, .75, 0), P(b, .4, 0)]); c.closePath(); c.fill(); }
          for (const j of [-.36, .36]) { const [u, v] = g.p(...(n > 0 ? P(b, j, .42) : P(-b, j, .42))); daire(c, u, v, Math.max(1.2, g.k * .09), n > 0 ? '#FFF0C8' : '#E2694C'); }
        }; for (const o of yakin) if (!o.yaya) far(o); c.globalAlpha = 1;
      }
      const f = c.createLinearGradient(0, h - 30, 0, h); f.addColorStop(0, zemin.replace('rgb(', 'rgba(').replace(')', ',0)')); f.addColorStop(1, zemin); c.fillStyle = f; c.fillRect(0, h - 30, w, 30);
    }
  }
  window.Sehir = Sehir;
})();
