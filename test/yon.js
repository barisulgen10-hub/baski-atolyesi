/* Oyun telefon nasıl tutulursa tutulsun aynı yana bakar. Kullanım: node test/yon.js [ekran görüntüsü klasörü] */
const { chromium, devices } = require('playwright'), assert = require('assert'), http = require('http'), fs = require('fs'), path = require('path');
const kok = path.join(__dirname, '..'), tip = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(kok, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': tip[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(); let kod = 0;
  try {
    const c = await b.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined }), p = await c.newPage(), hata = []; p.on('pageerror', e => hata.push(e.message));
    await p.route(/fonts\.g/, r => r.abort()); const cdp = await c.newCDPSession(p), bek = ms => p.waitForTimeout(ms);
    const cevir = async a => { const yatik = a % 180 !== 0; await cdp.send('Emulation.setDeviceMetricsOverride', { width: yatik ? 750 : 390, height: yatik ? 331 : 664, deviceScaleFactor: 2, mobile: true, screenOrientation: { type: yatik ? (a === 90 ? 'landscapePrimary' : 'landscapeSecondary') : 'portraitPrimary', angle: a } }); await bek(600); };
    const hal = () => p.evaluate(() => { const k = document.documentElement.classList, m = document.querySelector('#cerceve'); return [k.contains('donuk'), k.contains('ters'), m.clientWidth > m.clientHeight]; });
    /* Menü tuşu ekranın hangi köşesinde, ortasına dokununca kendisi mi */
    const kose = s => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, k = Yon.kutu(e); return [x < innerWidth / 2 ? 'sol' : 'sağ', y < innerHeight / 2 ? 'üst' : 'alt', e.contains(document.elementFromPoint(x, y)), k.left >= 0 && k.left < 40 && k.top >= 0 && k.top < 40, ...[Yon.nokta({ clientX: x, clientY: y }, e)].map(q => Math.abs(q.x - k.width / 2) < 1 && Math.abs(q.y - k.height / 2) < 1)]; }, s);
    const cek = ad => process.argv[2] && p.screenshot({ path: path.join(process.argv[2], ad + '.png') });
    await p.goto(`http://localhost:${srv.address().port}/`); await cevir(0); assert.deepEqual(await hal(), [true, false, true]); await p.locator('#acilis').tap(); await p.waitForSelector('#acilis', { state: 'hidden' });
    await p.locator('[data-is=m-basla]').tap(); await p.locator('text=Anladım').tap(); await p.locator('[data-is=kimtamam]').waitFor();
    // İsim yazarken çevirmek de oyunu dikeye döndürmez
    await cevir(90); await p.locator('#kart input:not([type=range])').first().focus(); await cevir(0); assert.deepEqual(await hal(), [true, false, true], 'isim yazarken dikeye döndü'); await cevir(90); assert.deepEqual(await hal(), [false, false, true]); await p.evaluate(() => document.activeElement.blur()); await bek(400);
    await p.locator('[data-is=kimtamam]').tap(); for (let i = 0; i < 2; i++) { await bek(300); await p.locator('#kart .dugme').first().tap(); } await bek(500); await p.locator('[data-is=r-gec]').tap(); await bek(500);
    // Sola yatıktan dike: sol üst köşe telefonun sağ üstünde kalır. Sağa yatıktan dike: sol altta kalır
    await cevir(0); assert.deepEqual(await hal(), [true, false, true]); assert.deepEqual(await kose('#b-menu'), ['sağ', 'üst', true, true, true]); await cek('y-sol-dik');
    await cevir(270); assert.deepEqual(await hal(), [false, false, true]); await cek('y-sag-yatik'); await cevir(0); assert.deepEqual(await hal(), [true, true, true]); assert.deepEqual(await kose('#b-menu'), ['sol', 'alt', true, true, true]); await cek('y-sag-dik');
    await p.locator('#sekmeler [data-v=filament]').tap(); await bek(400); assert(await p.locator('#panel').isVisible()); await cek('y-sag-dik-panel');
    await cevir(90); await cevir(0); assert.deepEqual(await hal(), [true, false, true]); assert.deepEqual(hata, []); /* Dış kutular kaydırılamaz: iPhone klavye ya da giren pencere yüzünden oyunu kaymış bırakamaz */
  for (const [w, h] of [[896, 414], [414, 896]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), q = await c.newPage(); await q.goto(`http://localhost:${srv.address().port}/`); await q.tap('#acilis'); await q.waitForSelector('#acilis', { state: 'hidden' }); await q.tap('[data-is=m-basla]'); await q.tap('[data-is=m-anladim]');
    const it = () => q.evaluate(async () => { const L = ['html', 'body', '#cerceve', '#telefon', '#oyun', '#sahne', '#panel', '#yuva'].map(x => document.querySelector(x)); for (const e of L) { e.scrollLeft = 60; e.scrollTop = 60; } await new Promise(r => setTimeout(r, 60)); return L.reduce((t, e) => t + e.scrollLeft + e.scrollTop, 0); });
    assert.equal(await it(), 0, w + ' isim ekranında kayıyor'); await q.tap('[data-is=kimtamam]'); assert.equal(await it(), 0, w + ' pencere girerken kayıyor'); await c.close();
  }
  console.log('yön: bütün adımlar geçti');
  } catch (e) { kod = 1; console.log('yön KALDI:', e.message.slice(0, 600)); }
  await b.close(); srv.close(); process.exit(kod);
});
