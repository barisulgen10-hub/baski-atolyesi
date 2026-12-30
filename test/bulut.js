/* Hesaba kayıt: bir telefonda oyna, başka telefonda devam et (sahte veritabanıyla) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const kok = path.join(__dirname, '..'), TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }, depo = {};
const srv = http.createServer((q, r) => { const f = path.join(kok, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TUR[path.extname(f)] }); r.end(fs.readFileSync(f)); }).listen(0, async () => {
  const b = await chromium.launch();
  const telefon = async () => {
    const c = await b.newContext({ viewport: { width: 844, height: 390 } }), p = await c.newPage(); p.on('pageerror', e => { console.log('HATA', e.message); process.exitCode = 1; });
    await p.exposeFunction('_oku', k => depo[k] || null); await p.exposeFunction('_yaz', (k, v) => { depo[k] = v; });
    await p.addInitScript(() => { Date.prototype.getHours = () => 14; window.claude = { use: async n => n === 'user' ? { id: async () => 'ben' } : n === 'db' ? { doc: k => ({ get: async () => { const v = await _oku(k); return { exists: !!v, data: () => v }; }, set: v => _yaz(k, v) }) } : null }; });
    await p.goto(`http://localhost:${srv.address().port}/`); await p.click('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden' }); return p;
  };
  const p = await telefon(); await p.click('[data-is=m-basla]'); await p.click('[data-is=m-anladim]'); await p.click('[data-is=kimtamam]'); await p.click('#kart .dugme'); await p.click('#kart .dugme'); await p.click('[data-is=r-gec]'); await p.evaluate(() => { __oyun.S.kasa = 7777; });
  await p.click('#b-menu'); await p.click('[data-is=yedekle]'); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); }); await p.waitForTimeout(400);
  assert.deepEqual(Object.keys(depo).sort(), ['data/users/ben/devam', 'data/users/ben/yedek']);
  const q = await telefon(); await q.click('[data-is=m-kayit]'); assert.match(await q.textContent('[data-v=devam]'), /7\.777/); await q.click('[data-v=yedek]'); assert.equal(await q.evaluate(() => Math.round(__oyun.S.kasa)), 7777);
  // eski sürüm kaydı: yeni filamentler ve alanlar eksik
  const e = await telefon(); await e.evaluate(() => { const s = __oyun.M.yeni(); s.fil = { esun: 500, porima: 0, bambu: 0, petg: 0 }; delete s.sonFil; __oyun.ac(s); __oyun.ilerle(3); }); await e.click('#sekmeler [data-v=siparis]'); await e.click('#liste [data-is=siparis]'); assert(!/NaN|undefined/.test(await e.textContent('#telefon')));
  console.log('Hesaba kayıt, ikinci telefon ve eski kayıt geçti'); await b.close(); srv.close();
});
