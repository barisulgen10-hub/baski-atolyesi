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
    await dok('#etiketler .arsa span'); await bek(250); await cek('10b-buyut'); assert(/15\.000 TL/.test(await p.textContent('#kart'))); await dok('#kart [data-is=buyut]'); assert(await p.locator('#kart').isHidden()); await bek(400); await dok('#etiketler .arsa span'); await bek(250); await cek('10c-buyut2'); assert(await p.locator('#kart [data-is=buyut]').isVisible()); await dok('#kart [data-is=kapat]'); assert.equal(await S(() => __oyun.S.alan), 1);
    await S(() => { const s = __oyun.S; s.marka = { 'Ahmet Eczanesi': 2, 'Köşe Kebap': 1, 'Sahil Otel': 1, 'Usta Berber': 1, 'Yıldız Emlak': 3 }; s.sip = []; s.gecmis = [true]; s.bitenIs = 40; s.puan = 4.3; s.arama = 1; s.t = 24 * 33 + 11; __oyun.M.tohum(() => .0001); });
    await p.waitForFunction(() => __oyun.S.cagri, null, { timeout: 15000 }); await S(() => __oyun.M.tohum()); await bek(400); await cek('11-ariyor'); await dok('#uyari button'); await bek(200); await cek('12-telefon'); await dok('[data-is=cagri-al]'); assert(await S(() => __oyun.S.sip.some(o => o.telefon)));
  };
  const b2 = async () => {
    await gir();
    // Kask sadece büyük yazıcıda basılır
    assert.deepEqual(await S(() => { const M = __oyun.M, s = M.yeni(); s.fil.esun = 5000; const dene = ad => { const o = M.siparis(s, 'kask'); s.sip = [o]; s.yaz[0].is = null; s.yaz[0].m = M.MODELLER.find(m => m.ad === ad).id; return M.basla(s, o.id, 0, 'normal', 'esun'); }; return [dene('A1 Combo'), dene('X2D Combo'), dene('A2L Combo'), M.MODELLER.filter(m => m.buyuk).length]; }), ['Bu iş büyük yazıcı ister', 'Bu iş büyük yazıcı ister', '', 8]);
    // Siparişler hep dolu tabla; 25 anahtarlık 25 x 20 dk, %18 kısalır; çakmak kılıfı aynı süre ve aynı para
    assert.deepEqual(await S(() => { const M = __oyun.M, s = M.yeni(), t = k => { const o = M.siparis(s, k); return [o.adet, o.saat, o.ucret]; }; const ilk = [t('anahtarlik'), t('cakmak')]; Object.assign(s, { bitenIs: 90, puan: 5 }); let dolu = true; for (let i = 0; i < 400; i++) { const o = M.siparis(s, M.ISLER[i % M.ISLER.length].kod); dolu = dolu && o.adet > 0 && o.adet % o.sigar === 0; } return [...ilk, dolu]; }), [[25, 6.8, 525], [25, 6.8, 525], true]); await S(() => { const s = __oyun.S; s.t = 24 * 33 + 11; s.bitenIs = 40; s.puan = 4.3; });
    await dok('#sekmeler >> text=Siparişler'); await doldur(1, [0, 9, 12, 15]); await bek(900); await cek('13-genisoda'); await S(() => { __oyun.S.sip.push({ ...__oyun.M.yeni().sip[0], id: 990, son: __oyun.S.t + 50 }); __oyun.ciz(); }); await dok('[data-is=siparis]'); await bek(250); await cek('13b-coklu'); await dok('[data-is=kapat]');
    await doldur(2, [0, 9, 12, 15, 15, 21, 4, 8]); await S(() => { __oyun.S.yaz[4].is.bozuk = true; }); await bek(1500); await cek('14-ikiofis');
    await dok('#uyari button'); await bek(200); await cek('15-bozuldu'); await dok('[data-is=tekrar]'); await dok('#gorunum >> text=2. ofis'); await bek(500); await cek('16-ofis2'); await dok('#gorunum >> text=Tümü');
    await doldur(3, [0, 9, 12, 15, 15, 21, 4, 8, 1, 3, 17, 23]); await S(() => { __oyun.S.t = 24 * 60 + 23.5; }); await bek(900); await cek('17-ucofis-gece');
    // Gece: dışarısı karanlık, atölyenin içi lambayla aydınlık; gündüz karartma yok
    await dok('#sekmeler >> text=Siparişler'); await dok('#b-dur'); const isik = async (alan, saat, ad) => { await S(([a, s]) => { const S = __oyun.S; S.alan = a; if (a < 2) S.yaz.length = Math.min(S.yaz.length, a ? 4 : 2); S.t = 24 * 60 + s; }, [alan, saat]); await bek(900); await cek(ad); return S(() => { const t = document.querySelector('#tuval'), c = t.getContext('2d'), k = c.getImageData(3, t.height - 4, 1, 1).data, [x, y] = __oyun.sahne.nokta(4.6, 3.1, 0), d = t.width / t.clientWidth, i = c.getImageData(x * d, y * d, 1, 1).data; return { dis: k[3], ic: (i[0] + i[1] + i[2]) / 3 }; }); };
    const g3 = await isik(3, 23, '50-gece3'), g2 = await isik(2, 22.5, '51-gece2'), g1 = await isik(1, 22.2, '52-gece1'), g0 = await isik(0, 23, '53-gece0'), a21 = await isik(0, 21, '54-aksam'), s19 = await isik(0, 19.9, '55-gunduz');
    for (const g of [g3, g2, g1, g0]) assert(g.dis > 180 && g.ic > 110, 'gece ışığı ' + JSON.stringify(g)); assert(a21.dis > 60 && a21.dis < 180); assert.equal(s19.dis, 0); await dok('#b-dur');
    await doldur(3, [0, 9, 12, 15, 15, 21, 4, 8, 1, 3, 17, 23]);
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
  /* Rehber: yeni oyuncu baştan sona, sonra menüden deneme oyunu, küçük ekran ve eski Safari ölçüsü */
  const b4 = async () => {
    const adres = `http://localhost:${srv.address().port}/`, var_ = s => p.waitForFunction(x => document.querySelector('.rbas small')?.textContent === x, s + '/17', { timeout: 40000 });
    // Baloncuk ekranda mı, hedefi kapatmıyor mu, oku hedefi gösteriyor mu? (olc: gerçek ekran ölçüsü)
    const bak = async (h, ad) => { await bek(420); await cek(ad); const y = await S(h => { const olc = window.__olc || (e => e.getBoundingClientRect()), r = olc(document.querySelector('#rehber')), t = olc(document.querySelector(h)), ok = r.left + parseFloat(document.querySelector('#rehber').style.getPropertyValue('--ok')); return [r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, t.bottom <= r.top + 1 || t.top >= r.bottom - 1, ok > t.left - 4 && ok < t.right + 4, Math.min(Math.abs(t.bottom - r.top), Math.abs(t.top - r.bottom)) < 24]; }, h); assert.deepEqual(y, [true, true, true, true], ad + ' ' + h + ' ' + y); if (await p.locator('#atla').isVisible()) assert(await S(h => { const olc = window.__olc || (e => e.getBoundingClientRect()), a = olc(document.querySelector('#atla')), uz = e => { const r = olc(document.querySelector(e)); return a.right <= r.left || a.left >= r.right || a.bottom <= r.top || a.top >= r.bottom; }; return a.left >= 0 && a.right <= innerWidth && a.bottom <= innerHeight && uz('#rehber') && uz(h); }, h), 'atla tuşu çakışıyor: ' + ad); };
    const makine = '#etiketler [data-is=makine]', ileri = () => dok('[data-is=r-ileri]');
    const turla = async (ek, kes) => {
      await var_(1); await bak(makine, '30-rehber' + ek); const t0 = await S(() => __oyun.S.t); await bek(300); assert.equal(await S(() => __oyun.S.t), t0); await ileri();
      await bak('#liste [data-is=siparis]', '31-rehber' + ek); await dok('#sekmeler [data-v=filament]'); await var_(2); await dok('#liste [data-is=siparis]'); await var_(3);
      await bak('#kart .secim:not(.kay)', '32-rehber' + ek); await dok('#kart [data-v=yavas]'); await dok('#kart [data-v=normal]'); await ileri(); await bak('#kart .altsira .dugme:last-child', '33-rehber' + ek); await dok('#kart [data-is=basla]');
      await var_(5); if (kes) await kes(); await bak(makine, '34-rehber' + ek); await ileri(); await var_(6); await bak('#b-hiz', '35-rehber' + ek); await dok('#b-hiz'); assert.equal(await S(() => __oyun.S.hiz), 2); await ileri();
      await var_(7); await bak('#uyari button', '36-rehber' + ek); await dok('#uyari button'); await var_(8); await bek(100); await cek('37-rehber' + ek); await var_(9); assert(await S(() => __oyun.S.bitenIs === 1)); await bak('#kasa', '38-rehber' + ek); await ileri();
      for (const [i, h] of [[10, '#puan'], [11, '#sekmeler [data-v=siparis]'], [12, '#sekmeler [data-v=filament]'], [13, '#liste [data-v=al]'], [14, '#sekmeler [data-v=buyume]'], [15, '#etiketler .arsa span'], [16, '#saat'], [17, '#b-menu']]) { await var_(i); await bak(h, 29 + i + '-rehber' + ek); await ileri(); }
      await bek(200); assert(await p.locator('#rehber').isHidden());
    };
    await p.goto(adres); await dok('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden', timeout: 6000 }); await cek('29-menu'); await dok('[data-is=m-basla]'); await dok('text=Anladım');
    // Tanıtımın ortasında sayfa yenilenirse kaldığı yerden sürmeli
    await turla('', async () => { await S(() => dispatchEvent(new Event('pagehide'))); await p.reload(); await dok('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden', timeout: 6000 }); await dok('[data-is=m-kayit]'); await dok('[data-is=m-ac]'); await var_(5); });
    assert(await S(() => __oyun.S.rehber === undefined && !__oyun.S.deneme)); await dok('#b-menu'); await dok('text=Ana menü'); const once = await S(() => localStorage['baski.devam']);
    await p.addInitScript(() => { const g = Element.prototype.getBoundingClientRect; window.__olc = e => g.call(e); Element.prototype.getBoundingClientRect = function () { const r = g.call(this); let z = 1; for (let e = this; e instanceof Element; e = e.parentElement) z *= +getComputedStyle(e).zoom || 1; return new DOMRect(r.x / z, r.y / z, r.width / z, r.height / z); }; });
    await p.setViewportSize({ width: 360, height: 600 }); await p.reload(); await dok('#acilis'); await p.waitForSelector('#acilis', { state: 'hidden', timeout: 6000 }); await bek(200); await cek('29-menu-k'); assert(await S(() => __olc(document.querySelector('[data-is=m-katki]')).bottom <= innerHeight && __olc(document.querySelector('#menuic')).top >= __olc(document.querySelector('#menu h1')).bottom), 'menü sığmadı');
    await dok('[data-is=m-nasil]'); assert(await S(() => __oyun.S.deneme)); await turla('-k'); assert(await p.locator('#menu').isVisible()); assert.equal(await S(() => localStorage['baski.devam']), once, 'deneme oyunu kaydı bozdu');
    await dok('[data-is=m-basla]'); await dok('[data-is=m-yeni]'); await var_(1); await dok('[data-is=r-gec]'); assert(await p.locator('#rehber').isHidden());
  };
  try {
    await ({ 1: b1, 2: b2, 3: b3, 4: b4 })[parca]();
    console.log(`${parca}. parça: bütün adımlar geçti`);
  } catch (e) { console.log(`${parca}. parça KALDI:`, e.message.slice(0, 900)); await cek('hata' + parca); process.exitCode = 1; }
  console.log(`${parca}. parça sayfa hataları:`, hata.length, hata.slice(0, 5).join('\n')); await b.close(); srv.close();
});
