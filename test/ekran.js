/* Oyunu telefon boyutunda gerçekten dokunarak dener: node test/ekran.js <çıktı klasörü> [1|2|3|4]. Parça verilmezse hepsi aynı anda çalışır. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const kok = path.join(__dirname, '..'), out = process.argv[2] || '/tmp';
const parca = process.argv[3];
if (!parca) {
  const { spawn } = require('child_process');
  for (const n of ['1', '2', '3', '4']) spawn(process.execPath, [__filename, out, n], { stdio: 'inherit' }).on('exit', k => { if (k) process.exitCode = 1; });
  return;
}
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => {
  const f = path.join(kok, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TUR[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f));
}).listen(0, async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await c.newPage(), hata = [];
  p.on('pageerror', e => hata.push(e.stack)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && hata.push(m.text()));
  const cek = n => p.screenshot({ path: `${out}/${n}.png` }), dok = s => p.locator(s).first().tap({ timeout: 4000 }), S = (f, a) => p.evaluate(f, a), bek = t => p.waitForTimeout(t);
  const doldur = (alan, mod) => S(([alan, mod]) => {
    const s = __oyun.S, M = __oyun.M; s.alan = alan; s.yaz = mod.map(m => ({ m, saat: 20, sira: [], is: null })); s.kasa = 90000;
    for (let i = 0; i < mod.length - 1; i++) {
      const o = { ...M.yeni().sip[0], id: 900 + i, gram: 150, tane: 150, adet: 1, saat: 30, teslim: 90, son: s.t + 90, ucret: 950, ad: 'Figür', soz: 'x' }; if (i % 2) Object.assign(o, { marka: 'Yıldız Emlak', adet: 50, ad: 'anahtarlık' });
      s.sip.push(o); s.fil.esun = 9000; M.basla(s, o.id, i, 'normal', 'esun'); Object.assign(s.yaz[i].is, { bozda: null, sorunda: null }); s.yaz[i].is.kalan *= .15 + .08 * i;
    }
    s.sip = s.sip.filter(o => o.id < 900);
  }, [alan, mod]);
  const gir = async () => { await p.goto(`http://localhost:${srv.address().port}/`); await dok('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden', timeout: 6000 }); await dok('[data-is=m-basla]'); await dok('text=Anladım'); await dok('[data-is=r-gec]'); await bek(300); };
  const b1 = async () => {
    await p.goto(`http://localhost:${srv.address().port}/`); await bek(1100); await cek('00-acilis'); await bek(1100); await cek('00b-acilis'); await p.waitForSelector('#acilis', { state: 'hidden', timeout: 6000 }); await cek('01-menu');
    await dok('text=Katkı verenler'); assert(await p.locator('text=Barış ve Claude').isVisible()); await cek('01b-katki'); await dok('text=Geri');
    await dok('[data-is=m-ayar]'); await bek(200); await cek('01c-ayar'); assert.equal(await p.inputValue('[data-ayar=muzik]'), '30'); await p.waitForFunction(() => __oyun.muzik, null, { timeout: 15000 }); await p.locator('[data-ayar=muzik]').fill('0'); await bek(500); assert(/Kapalı$/.test((await p.textContent('.sesayar')).trim())); assert(await S(() => __oyun.muzik.duzey < .01 && JSON.parse(localStorage['baski.ayar']).muzik === 0), 'müzik susmadı'); await p.locator('[data-ayar=muzik]').fill('60'); await bek(500); assert(await S(() => Math.abs(__oyun.muzik.duzey - .36) < .02), 'müzik düzeyi'); await p.locator('[data-ayar=muzik]').fill('30');
    const duz = async (v, m) => { await bek(500); assert(await S(v => Math.abs(__oyun.muzik.duzey - v) < .01, v), m); };
    await dok('[data-is=m-ses]'); await duz(0, 'oyun sesi müziği kapatmadı'); assert(await p.locator('[data-ayar=muzik]').isDisabled()); await cek('01d-ses-kapali'); await dok('[data-is=m-ses]'); await duz(.18, 'müzik geri gelmedi');
    await dok('[data-is=muzikac]'); await duz(0, 'müzik tuşu kapatmadı'); assert.equal(await p.getAttribute('[data-is=m-ses]', 'aria-checked'), 'true'); await cek('01e-muzik-kapali'); await dok('[data-is=muzikac]'); await duz(.18, 'müzik tuşu açmadı'); assert(/^Sürüm \d+\.\d+\d{1,2} \S+ 20\d\d, \d\d:\d\d$/.test(await p.textContent('#surum')), 'sürüm tarihi yok'); await dok('[data-is=m-tus]'); assert.equal(await p.getAttribute('[data-is=m-tus]', 'aria-checked'), 'false'); assert.equal(await p.getAttribute('[data-is=m-ses]', 'aria-checked'), 'true'); await dok('[data-is=m-tus]');
    for (const z of ['Zor', 'Kolay', 'Orta']) { await dok('[data-is=m-zorluk]'); assert(new RegExp(z + '$').test(await p.textContent('[data-is=m-zorluk]')), z); } await dok('text=Geri');
    await dok('[data-is=m-basla]'); await cek('02-uyari'); await dok('text=Anladım'); await dok('[data-is=r-gec]'); await bek(600); await cek('03-baslangic');
    await dok('[data-is=siparis]'); await bek(250); await cek('04-siparis'); const pay = await S(() => { const k = document.querySelector('#kart').getBoundingClientRect(), g = document.querySelector('#sahne').getBoundingClientRect(); return (k.top - g.top) / g.height; }); assert(pay > .95, 'panel atölyeyi kapatıyor ' + pay); await dok('[data-is=ayrinti]'); await bek(150); await cek('04b-ayrinti'); assert(/Elektrik/.test(await p.textContent('#kart'))); await dok('[data-is=ayrinti]'); assert(await S(() => __oyun.S.sip.every(o => o.acele || o.ucret === o.gram * 3)));
    const h0 = await p.textContent('.ozet b'); await dok('text=Yavaş'); assert.notEqual(h0, await p.textContent('.ozet b')); await dok('[data-is=basla]'); assert(await S(() => !!__oyun.S.yaz[0].is));
    await dok('[data-is=siparis]'); assert(/Sıraya/.test(await p.textContent('[data-is=basla]'))); await dok('[data-is=basla]'); await dok('#b-hiz');
    await p.waitForFunction(() => __oyun.S.bitenIs >= 1, null, { timeout: 40000 }); await p.waitForSelector('#etiketler .bitti', { timeout: 3000 }); await cek('05-teslim'); await p.waitForSelector('#etiketler .bitti', { state: 'detached', timeout: 15000 });
    await S(() => { const s = __oyun.S; if (!s.yaz[0].is) __oyun.M.basla(s, s.sip[0].id, 0, 'normal', 'esun'); Object.assign(s.yaz[0].is, { bozuk: false, bozda: null, sorunda: null, sorun: 'dolasti' }); });
    await bek(500); await cek('06-sorun'); await dok('#uyari button'); assert(await S(() => !__oyun.S.yaz[0].is.sorun));
    for (const [n, t] of [['07-yazici', 'Yazıcılar'], ['08-filament', 'Filament'], ['09-buyume', 'Büyüme']]) { await dok(`#sekmeler >> text=${t}`); if (n[1] === '7') await dok('text=Yazıcı al'); await bek(250); await cek(n); }
    await S(() => { __oyun.S.kasa = 60000; }); await dok('#sekmeler >> text=Yazıcılar'); await dok('#liste >> text=A1 Combo'); assert(!/Ender/.test(await p.textContent('#liste'))); await bek(200); await cek('10-satinal'); await dok('[data-is=satinal]'); assert.equal(await S(() => __oyun.S.yaz.length), 2);
    await dok('#etiketler .arsa'); await dok('[data-is=buyut]'); assert.equal(await S(() => __oyun.S.alan), 1);
    await S(() => { const s = __oyun.S; s.marka = { 'Ahmet Eczanesi': 2, 'Köşe Kebap': 1, 'Sahil Otel': 1, 'Usta Berber': 1, 'Yıldız Emlak': 3 }; s.sip = []; s.gecmis = [true]; s.bitenIs = 40; s.puan = 4.3; s.arama = 1; s.t = 24 * 33 + 11; __oyun.M.tohum(() => .0001); });
    await p.waitForFunction(() => __oyun.S.cagri, null, { timeout: 15000 }); await S(() => __oyun.M.tohum()); await bek(400); await cek('11-ariyor'); await dok('#uyari button'); await bek(200); await cek('12-telefon'); await dok('[data-is=cagri-al]'); assert(await S(() => __oyun.S.sip.some(o => o.telefon)));
  };
  const b2 = async () => {
    await gir(); await S(() => { const s = __oyun.S; s.t = 24 * 33 + 11; s.bitenIs = 40; s.puan = 4.3; });
    await dok('#sekmeler >> text=Siparişler'); await doldur(1, [0, 9, 12, 15]); await bek(900); await cek('13-genisoda'); await S(() => { __oyun.S.sip.push({ ...__oyun.M.yeni().sip[0], id: 990, son: __oyun.S.t + 50 }); __oyun.ciz(); }); await dok('[data-is=siparis]'); await bek(250); await cek('13b-coklu'); await dok('[data-is=kapat]');
    await doldur(2, [0, 9, 12, 15, 15, 21, 4, 8]); await S(() => { __oyun.S.yaz[4].is.bozuk = true; }); await bek(1500); await cek('14-ikiofis');
    await dok('#uyari button'); await bek(200); await cek('15-bozuldu'); await dok('[data-is=tekrar]'); await dok('#gorunum >> text=2. ofis'); await bek(500); await cek('16-ofis2'); await dok('#gorunum >> text=Tümü');
    await doldur(3, [0, 9, 12, 15, 15, 21, 4, 8, 1, 3, 17, 23]); await S(() => { __oyun.S.t = 24 * 60 + 23.5; }); await bek(900); await cek('17-ucofis-gece');
    await S(() => { __oyun.S.kasa = 200000; }); await dok('#sekmeler >> text=Büyüme'); await dok('[data-is=calisan]'); await p.fill('#ad0', '<b>Ali'); await cek('18-isim'); await dok('[data-is=adkaydet]'); assert.equal(await S(() => __oyun.S.calisan[0]), '<b>Ali');
    await dok('[data-is=magaza]'); await bek(300); assert.equal(await p.textContent('#hedef span:last-child'), '150.000 TL'); await cek('19-zafer'); await dok('[data-is=kapat].dugme'); assert.equal(await S(() => __oyun.S.magaza), 1);
    await S(() => { const s = __oyun.S; Object.assign(s, { t: 24 * 63 - .4, hafta: { ...s.hafta, gelir: 21400, filament: 4700, cop: 380, kira: 6300, bakim: 340, is: 19, adet: 640, gram: 7130, bozulan: 2, kwh: 88, calis: 900, yer: 1500 } }); __oyun.ilerle(1); });
    await p.waitForSelector('.net', { timeout: 3000 }); await bek(300); await cek('23-hafta'); assert(await S(() => __oyun.S.rapor.no === 9 && __oyun.S.hafta.gelir < 5000)); assert(/Stajyer maaşı/.test(await p.textContent('#kart')) && await S(() => __oyun.S.rapor.hafta.maas > 0)); await dok('[data-is=kapat].dugme');
    await S(() => { __oyun.S.t = 24 * 84 - .4; __oyun.ilerle(1); }); await p.waitForSelector('[data-is=raporsec]'); await bek(300); await cek('24-ay'); await dok('[data-is=raporsec][data-v="0"]'); await dok('[data-is=kapat].dugme');
    await dok('#b-menu'); await dok('[data-is=ses]'); await bek(300); await cek('19b-oyunmenu'); assert.equal(await p.getAttribute('[data-is=ses]', 'aria-checked'), 'false'); await dok('[data-is=ses]'); await dok('text=Yedeğe kaydet'); await bek(400); await p.reload(); await bek(300); await dok('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden', timeout: 1500 }); await dok('text=Kayıtlı oyunu aç'); await cek('20-kayit'); await dok('text=Devam et'); assert.equal(await S(() => __oyun.S.magaza), 1);
  };
  const b3 = async () => {
    await p.goto(`http://localhost:${srv.address().port}/`); await dok('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden', timeout: 6000 }); await dok('[data-is=m-ayar]'); await dok('[data-is=m-zorluk]'); await dok('[data-is=m-zorluk]'); await cek('25-kolay-ayar'); await dok('text=Geri'); await dok('[data-is=m-basla]'); await dok('text=Anladım'); await dok('[data-is=r-gec]'); await bek(1500); await cek('26-kolay');
    assert.deepEqual(await S(() => [__oyun.S.zorluk, __oyun.S.kasa > 5900, __oyun.M.isci(__oyun.S)]), ['kolay', true, 2]); await dok('#b-menu'); await bek(300); await cek('27-oyunmenu'); await dok('#kart [data-is=muzikac]'); assert.equal(await p.getAttribute('#kart [data-is=muzikac]', 'aria-checked'), 'false'); await dok('#kart [data-is=ses]'); await dok('#kart [data-is=ses]'); assert.equal(await S(() => __oyun.ayar.muzikAcik), false); await dok('#kart [data-is=muzikac]'); await dok('[data-is=zorluk]'); assert.equal(await S(() => __oyun.S.zorluk), 'orta'); await dok('text=Ana menü'); await p.setViewportSize({ width: 360, height: 600 }); await dok('[data-is=m-ayar]'); await bek(200); await cek('28-ayar-kucuk'); assert(await S(() => { const g = document.querySelector('[data-is=m-ana]').getBoundingClientRect(), h = document.querySelector('#menu h1').getBoundingClientRect(), i = document.querySelector('#menuic').getBoundingClientRect(); return g.bottom <= innerHeight && i.top >= h.bottom; }), 'ayarlar küçük ekrana sığmadı'); await p.setViewportSize({ width: 390, height: 844 }); await S(() => localStorage.clear());
    await p.goto('about:blank'); await gir(); await S(() => { const s = __oyun.S; s.t = 24 * 84; s.magaza = 1; s.bitenIs = 200; s.puan = 4.3; s.marka = { 'Ahmet Eczanesi': 2, 'Yıldız Emlak': 3 }; }); await doldur(3, [0, 9, 12, 15, 15, 21, 4, 8, 1, 3, 17, 23]);
    await S(() => { for (let i = 0; i < 4000; i++) { document.querySelector('#kart [data-is=kapat]')?.click(); __oyun.ilerle(.5); __oyun.S.yaz.forEach((y, k) => { if (y.is?.sorun) __oyun.M.duzelt(__oyun.S, k); }); if (i % 50 === 0) __oyun.ciz(); } });
    await p.setViewportSize({ width: 360, height: 640 }); await bek(500); await cek('21-kucuk'); const tas = await S(() => document.documentElement.scrollWidth); assert(tas <= 360, 'yatay taşma ' + tas);
    await S(() => document.querySelector('#kart [data-is=kapat]')?.click()); await dok('[data-is=siparis]'); await bek(250); await cek('21b-kucuk-siparis'); assert(await S(() => { const s = document.querySelector('#kart .kay [aria-pressed=true]').getBoundingClientRect(); return s.left >= 0 && s.right <= innerWidth; }), 'seçili makine görünmüyor'); await dok('[data-is=kapat]');
    await S(() => { __oyun.S.kasa = 1234567; __oyun.S.t = 24 * 121 + 12; __oyun.ciz(); }); const boy = await S(() => document.querySelector('#ust dl').offsetHeight + '/' + (document.querySelector('#ust dl').scrollWidth - document.querySelector('#ust dl').clientWidth)); assert(+boy.split('/')[0] < 50 && +boy.split('/')[1] <= 0, 'üst çubuk taştı ' + boy); await cek('22-zengin');
  };
  /* Rehber: yeni oyuncu baştan sona, sonra menüden deneme oyunu ve küçük ekran */
  const b4 = async () => {
    const adres = `http://localhost:${srv.address().port}/`, n = () => p.textContent('.rbas small'), var_ = s => p.waitForFunction(x => document.querySelector('.rbas small')?.textContent === x, s, { timeout: 40000 });
    const gorunur = async h => assert(await S(h => { const r = document.querySelector('#rehber').getBoundingClientRect(), t = document.querySelector(h).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && (t.bottom <= r.top + 1 || t.top >= r.bottom - 1); }, h), 'rehber hedefi kapatıyor: ' + h);
    const turla = async ek => {
      await var_('1 / 13'); await bek(300); await cek('30-rehber' + ek); const t0 = await S(() => __oyun.S.t); await bek(400); assert.equal(await S(() => __oyun.S.t), t0); await dok('[data-is=r-ileri]');
      await gorunur('#liste [data-is=siparis]'); await cek('31-rehber' + ek); await dok('#sekmeler [data-v=filament]'); assert.equal(await n(), '2 / 13'); await dok('#liste [data-is=siparis]'); await var_('3 / 13'); await bek(250);
      await gorunur('#kart .ozet'); await cek('32-rehber' + ek); await dok('#kart [data-v=yavas]'); await dok('#kart [data-v=normal]'); await dok('[data-is=r-ileri]'); await gorunur('#kart .altsira'); await cek('33-rehber' + ek); await dok('#kart [data-is=basla]');
      await var_('5 / 13'); await gorunur('#b-hiz'); await dok('#b-hiz'); await dok('#b-hiz'); await cek('34-rehber' + ek); await var_('6 / 13'); await cek('35-rehber' + ek); assert(await S(() => __oyun.S.bitenIs === 1)); await dok('[data-is=r-ileri]');
      for (const [v, i] of [['filament', 7], ['yazici', 9], ['buyume', 11]]) { await var_(i + ' / 13'); await gorunur(`#sekmeler [data-v=${v}]`); await dok(`#sekmeler [data-v=${v}]`); await var_(i + 1 + ' / 13'); await bek(100); await cek(29 + i + '-rehber' + ek); await dok('[data-is=r-ileri]'); }
      await var_('13 / 13'); await cek('42-rehber' + ek); await dok('[data-is=r-ileri]'); await bek(200); assert(await p.locator('#rehber').isHidden());
    };
    await p.goto(adres); await dok('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden', timeout: 6000 }); await cek('29-menu'); await dok('[data-is=m-basla]'); await dok('text=Anladım'); await turla('');
    assert(await S(() => __oyun.ayar.ogrendi && !__oyun.S.deneme)); await dok('#b-menu'); await dok('text=Ana menü'); const once = await S(() => localStorage['baski.devam']);
    await p.setViewportSize({ width: 360, height: 600 }); await bek(200); await cek('29-menu-k'); assert(await S(() => document.querySelector('[data-is=m-katki]').getBoundingClientRect().bottom <= innerHeight && document.querySelector('#menuic').getBoundingClientRect().top >= document.querySelector('#menu h1').getBoundingClientRect().bottom), 'menü sığmadı');
    await dok('[data-is=m-nasil]'); assert(await S(() => __oyun.S.deneme)); await turla('-k'); assert(await p.locator('#menu').isVisible()); assert.equal(await S(() => localStorage['baski.devam']), once, 'deneme oyunu kaydı bozdu');
    await dok('[data-is=m-basla]'); await dok('[data-is=m-yeni]'); await bek(300); assert(await p.locator('#rehber').isHidden(), 'rehber ikinci kez çıktı');
  };
  try {
    await ({ 1: b1, 2: b2, 3: b3, 4: b4 })[parca]();
    console.log(`${parca}. parça: bütün adımlar geçti`);
  } catch (e) { console.log(`${parca}. parça KALDI:`, e.message.slice(0, 900)); await cek('hata' + parca); process.exitCode = 1; }
  console.log(`${parca}. parça sayfa hataları:`, hata.length, hata.slice(0, 5).join('\n')); await b.close(); srv.close();
});
