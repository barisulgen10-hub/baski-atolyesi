/* Kayıt ve ses: kapatıp açma, arkada kalan eski sekme, kayıt tutmayan tarayıcı, iPhone'da arka plandan dönünce ses */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const kok = path.join(__dirname, '..'), TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }, cik = process.argv[2];
const srv = http.createServer((q, r) => { const f = path.join(kok, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TUR[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), U = `http://localhost:${srv.address().port}/`;
  const baglam = async (hazirlik, w = 390, h = 844) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); if (hazirlik) await c.addInitScript(hazirlik); return c; };
  const sayfa = async c => { const p = await c.newPage(); p.on('pageerror', e => { console.log('HATA', e.message); process.exitCode = 1; }); await p.goto(U); await acil(p); return p; };
  const acil = async p => { await p.tap('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden' }); };
  const yeni = async p => { await p.tap('[data-is=m-basla]'); await p.tap('[data-is=m-anladim]'); await p.tap('[data-is=kimtamam]'); await p.tap('#kart .dugme'); await p.tap('#kart .dugme'); await p.tap('[data-is=r-gec]'); };
  const gizle = (p, g) => p.evaluate(g => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => g }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); }, g);
  const kasa = p => p.evaluate(() => Math.round(__oyun.S.kasa)), koy = (p, n) => p.evaluate(n => { __oyun.S.kasa = n; }, n), sakli = p => p.evaluate(() => Math.round(JSON.parse(localStorage['baski.devam']).kasa));

  const kapatAc = async () => {
    const c = await baglam(), p = await sayfa(c); assert.equal(await p.locator('[data-is=m-ac]').count(), 0); await yeni(p); await koy(p, 7777); await gizle(p, true); await p.close();
    const e = await sayfa(c); await e.tap('[data-is=m-ac]'); await e.waitForTimeout(30);
    const q = await sayfa(c), ilk = q.locator('#menuic button').first(); assert.match(await ilk.textContent(), /Devam et.*7\.777 TL/); if (cik) await q.screenshot({ path: cik + '/180-menu.png' }); await ilk.tap(); assert(await kasa(q) >= 7777);
    // Arkada kalan eski sekme yeni kaydı ezmez, dönünce yeni kayıttan sürer
    await koy(q, 9000); await q.waitForTimeout(30); await gizle(q, true); assert.equal(await sakli(e), 9000);
    await koy(e, 1111); await gizle(e, true); assert.equal(await sakli(e), 9000, 'eski sekme kaydı ezdi'); await e.evaluate(() => dispatchEvent(new Event('pagehide'))); assert.equal(await sakli(e), 9000);
    await gizle(e, false); assert(await kasa(e) >= 9000); await koy(e, 9500); await gizle(e, true); assert.equal(await sakli(e), 9500, 'yeni kayıttan süren sekme kaydetmiyor');
    // Saati ileride kalmış kayıt da kaydetmeyi durdurmaz
    await gizle(e, false); await e.tap('#b-menu'); assert.match(await e.textContent('#kart'), /kendiliğinden kaydediliyor/); if (cik) await e.screenshot({ path: cik + '/181-oyunmenu.png' }); await e.tap('text=Ana menü'); await e.evaluate(() => { const k = JSON.parse(localStorage['baski.devam']); k.zaman = Date.now() + 9e8; localStorage['baski.devam'] = JSON.stringify(k); }); await e.reload(); await acil(e); await e.tap('[data-is=m-ac]'); await koy(e, 9900); await gizle(e, true); assert.equal(await sakli(e), 9900);
    const k = await sayfa(c); await k.setViewportSize({ width: 360, height: 600 }); await k.waitForTimeout(400); if (cik) await k.screenshot({ path: cik + '/182-kucuk.png' }); const son = await k.locator('#menuic button').last().boundingBox(); assert(son.y + son.height <= 600, 'menü sığmıyor'); await c.close(); return 'kapatıp açma ve eski sekme';
  };
  const kayitsiz = async () => {
    const c = await baglam(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; }), p = await sayfa(c); assert.match(await p.textContent('#menuic'), /kayıt tutmuyor/); if (cik) await p.screenshot({ path: cik + '/183-kayitsiz.png' }); await yeni(p); await c.close(); return 'kayıt tutmayan tarayıcı';
  };
  // iPhone gibi: arka plana geçen ses kesilir, uyandırınca bir daha çalışmaz; yalnız yenisi çalar
  const ses = async ios => {
    const c = await baglam(`(${ios => {
      if (ios) Object.defineProperty(Navigator.prototype, 'standalone', { get: () => false }); const A = window.AudioContext; window.sesler = []; if (ios) Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } });
      window.AudioContext = class extends A { constructor() { super(); sesler.push(this); this.olu = false; } get state() { return this.olu && super.state !== 'closed' ? 'interrupted' : super.state; } suspend() { if (ios) this.olu = true; return super.suspend(); } resume() { return this.olu ? new Promise(() => { }) : super.resume(); } };
    }})(${ios})`), p = await sayfa(c), D = () => p.evaluate(() => ({ n: sesler.length, d: sesler.map(s => s.state), m: __oyun.muzik }));
    await yeni(p); await p.waitForFunction(() => __oyun.muzik?.duzey > .05, null, { timeout: 20000 });
    for (let i = 1; i <= 2; i++) {
      await gizle(p, true); await p.waitForTimeout(200); await gizle(p, false); await p.waitForTimeout(500); await p.tap('#b-dur'); await p.waitForFunction(() => __oyun.muzik?.duzey > .1, null, { timeout: 8000 }).catch(() => { }); const d = await D();
      assert.equal(d.n, ios ? i + 1 : 1, JSON.stringify(d)); assert.equal(d.d.at(-1), 'running'); assert(d.m && d.m.duzey > .1 && d.m.durum === 'running', JSON.stringify(d)); if (ios) { assert.equal(d.d.at(-2), 'interrupted', 'eski ses yenisi çalmadan kapandı'); await p.waitForFunction(() => sesler.slice(0, -1).every(s => s.state === 'closed'), null, { timeout: 8000 }); assert.equal(await p.evaluate(() => navigator.audioSession.type), 'playback'); }
      await p.tap('#b-dur'); assert.equal((await D()).n, d.n, 'her dokunuşta ses yeniden kuruluyor');
    }
    // Telefon araması gibi: sayfa gizlenmeden kesilirse de ilk dokunuşta geri gelir
    if (ios) { await p.evaluate(() => sesler.at(-1).suspend()); await p.waitForTimeout(100); await p.tap('#b-dur'); await p.waitForFunction(() => __oyun.muzik?.durum === 'running', null, { timeout: 8000 }); }
    // Sesi kapatıp açmak iPhone'da sesi baştan kurar
    if (ios) { const n = (await D()).n; await p.tap('#b-menu'); await p.tap('[data-is=ses]'); assert.equal((await D()).n, n); await p.tap('[data-is=ses]'); assert.equal((await D()).n, n + 1); await p.waitForFunction(() => __oyun.muzik?.duzey > .1, null, { timeout: 8000 }); await p.tap('#kart header [data-is=kapat]'); }
    // Sesi kapalı oyuncuda dönünce müzik başlamaz
    await p.tap('#b-menu'); await p.tap('[data-is=ses]'); await gizle(p, true); await p.waitForTimeout(100); await gizle(p, false); await p.tap('#kart header [data-is=kapat]'); await p.waitForTimeout(700); const m = (await D()).m; assert(!m || m.duzey < .01, 'kapalı ses geri açıldı'); await c.close(); return ios ? 'iPhone sesi' : 'diğer telefonlarda ses';
  };
  for (const x of await Promise.allSettled([kapatAc(), kayitsiz(), ses(true), ses(false)])) { if (x.status === 'rejected') process.exitCode = 1; console.log(x.status === 'fulfilled' ? 'geçti: ' + x.value : 'KALDI: ' + x.reason.message); }
  await b.close(); srv.close();
});
