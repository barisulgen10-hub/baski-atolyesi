/* Ekranlar, kayıt, ses ve oyun döngüsü */
(() => {
  'use strict';
  const M = window.Motor, H = window.Hikaye, K = window.Kadro, U = window.Urun, UR = window.UrunResim, Z = window.Zincir, $ = id => document.getElementById(id), tel = $('telefon');
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const sayi = n => Math.round(n).toLocaleString('tr-TR'), tl = n => sayi(n) + ' TL', ond = n => n.toFixed(1).replace('.', ',');
  const kg = g => (g / 1000).toFixed(2).replace(/0$/, '').replace('.', ',') + ' kg';
  const sure = h => h >= 48 ? Math.round(h / 24) + ' gün' : h >= 10 ? Math.round(h) + ' saat' : h >= 1 ? ond(h) + ' saat' : h > 0 ? Math.min(55, Math.max(5, Math.round(h * 12) * 5)) + ' dakika' : 'Süre doldu';
  // Cümle başı büyük, cümle ortası küçük harf; PETG ve ABS gibi kısaltmalar olduğu gibi kalır
  const buyuk = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1), kucuk = s => /^[A-ZÇĞİÖŞÜ]{2}/.test(s) ? s : s.charAt(0).toLocaleLowerCase('tr') + s.slice(1);
  const zorluk = o => o.zor >= 16 ? 'zor' : o.zor ? 'normal' : 'kolay';
  const isAdi = o => o.adet > 1 ? `${o.adet} adet ${kucuk(o.ad)}` : buyuk(o.ad);
  const kimden = o => o.marka || o.kisi;   // siparişi veren marka ya da hikayedeki kişi
  const kurus = n => n.toFixed(2).replace('.', ',') + ' TL';
  const SURUM = '28.11.24.14', TARIH = '31 Aralık 2026, 18:59';   // surumle.sh yazar
  // Buton simgeleri: dolgulu, üstü beyaz altı gri
  const disli = () => { let d = ''; for (let i = 0; i < 32; i++) { const r = i % 4 < 2 ? 9 : 6.6, a = (i + .5) * Math.PI / 16; d += (i ? 'L' : 'M') + (10 + r * Math.sin(a)).toFixed(1) + ' ' + (10 - r * Math.cos(a)).toFixed(1); } return d + 'zM10 6.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z'; };
  const IKON = {
    soru: 'M10 1.2a5.2 5.2 0 0 0-5.2 5.2h3.5a1.7 1.7 0 1 1 2.6 1.5C9.2 9 8.2 10 8.2 12.3h3.5c0-1 .5-1.5 1.5-2.1A5.2 5.2 0 0 0 10 1.2zM8.1 14.2h3.7v3.7H8.1z',
    oynat: 'M5 2.8l12.5 7.2L5 17.2z', dur: 'M3.6 3h4.8v14H3.6zM11.6 3h4.8v14h-4.8z', kapat: 'M5.8 2.8L10 7l4.2-4.2 3 3L13 10l4.2 4.2-3 3L10 13l-4.2 4.2-3-3L7 10 2.8 5.8z', tamam: 'M2 10.6l3-3 3 3L15 3.5l3 3L8 16.6z',
    geri: 'M8.5 3.4a6.7 6.7 0 1 1 0 13.4v-3.6a3.1 3.1 0 1 0 0-6.2v3.2L1.5 5.2 8.5 .4z', nota: 'M7 3.6l9.5-2v3.8l-6 1.3v7.3a3.7 3.3 0 1 1-3.5-3.2z', liste: 'M3 3.3h14v3.6H3zM3 8.2h14v3.6H3zM3 13.1h14v3.6H3z', yildiz: 'M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8z', ayar: disli(),
  };
  const ik = a => `<svg class="ik" viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="${IKON[a]}"/></svg>`, X = ik('kapat');
  /* Bu pencereler açıkken makineler çalışmaya devam eder */
  /* Ortada açılan küçük kutular; öteki bütün pencereler sağdaki sütunun yerinde açılır */
  const ORTA = { ipucu: 1, odul: 1, reklam: 1, gelisti: 1, kutu: 1, gunhediye: 1 };
  const AKAR = { siparis: 1, makine: 1, yazici: 1, buyut: 1, susle: 1, calisan: 1, elmas: 1, vekil: 1, faruk: 1, kredi: 1, alan: 1, donanim: 1, isletme: 1, vazife: 1, urun: 1, yeniurun: 1, dukkan: 1, dukkanac: 1, teklif: 1, hedefler: 1, sok: 1 };
  let bekRapor = null, kartS = 0, elT = 0;
  let S = null, sekme = 'siparis', panel = true, kart = null, durdu = false, menuAcik = true, menuSayfa = 'ana', basili = false, marka = 'Hepsi', yazSekme = 'benim', filTur = 'PLA';
  const etki = f => buyuk([f.bonus && `Başarı ${f.bonus > 0 ? '+' : '−'}${Math.abs(f.bonus)}`, f.hiz < 1 && `%${Math.round((1 - f.hiz) * 100)} hızlı`, f.hiz > 1 && 'biraz yavaş'].filter(Boolean).join(', ') || 'Standart');
  const sahne = new Cizim.Sahne($('tuval')); let calT = -1e9; sahne.ses = () => { const z = performance.now(); if (z - calT > 15000) { calT = z; SES.tikla(); } };   // kurye kapıyı çalar, sık sık duyulmasın

  /* ---- Kayıt: hemen telefona, birkaç saniyede bir de hesaba yazılır ---- */
  const oku = a => { try { return JSON.parse(localStorage.getItem('baski.' + a)); } catch { return null; } };
  const yaz = (a, v) => { try { localStorage.setItem('baski.' + a, JSON.stringify(v)); return true; } catch { return false; } };
  let kayitVar = yaz('dene', 1); try { localStorage.removeItem('baski.dene'); navigator.storage?.persist?.().catch(() => { }); } catch { }   // telefondan kaydı silmemesi istenir
  const gecerli = k => k && k.v === 1 && Array.isArray(k.yaz) && k.yaz.length ? k : null;
  /* Altı ayrı kayıt yeri. Her oyun kendi yerine yazılır, başka oyunun üstüne yazılmaz. aktif: oynanan ya da en son oynanan yer.
     İlk iki yerin adı eski sürümden kalma: o kayıtlar olduğu gibi durur. */
  const YUVA = ['devam', 'yedek', 'oyun3', 'oyun4', 'oyun5', 'oyun6'], kayit = {}, kayitOku = () => { for (const y of YUVA) kayit[y] = gecerli(oku(y)); }; kayitOku();
  const enYeni = () => YUVA.filter(y => kayit[y]).sort((a, b) => (kayit[b].zaman || 0) - (kayit[a].zaman || 0))[0], bosYuva = () => YUVA.find(y => !kayit[y]), dolu = () => YUVA.filter(y => kayit[y]).length;
  let aktif = oku('son'); if (!YUVA.includes(aktif) || !kayit[aktif]) aktif = kayit.devam ? 'devam' : enYeni() || 'devam';
  const yuvaSec = y => { aktif = y; yaz('son', y); };
  const ayar = Object.assign({ ses: true, uyari: false, zorluk: 'orta', ipacik: true }, oku('ayar'));
  if (ayar.tus == null) ayar.tus = ayar.ses; if (typeof ayar.muzik !== 'number') ayar.muzik = 30; if (ayar.muzikAcik == null) ayar.muzikAcik = true; if (!M.ZORLUK[ayar.zorluk]) ayar.zorluk = 'orta';
  if (!ayar.oneri) ayar.oneri = { hiz: kayit[aktif]?.hiz > 1, gece: kayit[aktif]?.geceOto !== false, yavas: false, acele: false, bakim: false };   // ipuçlarından açılıp kapanan ayarlar, bütün oyunlarda geçerli
  const L = Elmas, E = ayar.el = L.hesap(ayar.el), elYaz = () => yaz('ayar', ayar);   // elmas hesabı bütün oyunlarda ortak
  let bulut = null, kirli = new Set(), yaziyor = false;
  /* Oyun başka bir sekmede daha ileri gitmişse bu sekme onun üstüne yazmaz. sonYaz: bu sekmenin son kayıt anı */
  let sonYaz = 0;
  const baskaSekme = () => { const d = gecerli(oku(aktif)); return d && d.zaman > sonYaz ? d : null; };
  function kaydet(yuva = aktif) { if (!S || S.deneme) return;   // rehberin deneme oyunu kaydedilmez
    if (yuva === aktif && baskaSekme()) return;
    S.zaman = Date.now(); if (yuva === aktif) sonYaz = S.zaman; const k = JSON.parse(JSON.stringify({ ...S, ...odenmemis() })); kayit[yuva] = k; kirli.add(yuva);
    if (yaz(yuva, k)) { kayitVar = true; return true; } if (kayitVar) { kayitVar = false; haber('Telefon oyunu kaydedemiyor, yer açman gerekebilir'); } }
  /* Silinen son oyun bir kenarda durur, yanlışlıkla silinirse geri gelir */
  function yuvaSil(y) { const k = kayit[y]; if (!k) return; yaz('silinen', k); kayit[y] = null; try { localStorage.removeItem('baski.' + y); } catch { } kirli.add(y); if (aktif === y) yuvaSec(enYeni() || 'devam'); }
  function silinenAl() { const k = gecerli(oku('silinen')), y = bosYuva(); if (!k || !y) return; kayit[y] = k; if (yaz(y, k)) { kirli.add(y); try { localStorage.removeItem('baski.silinen'); } catch { } } }
  async function bulutaYaz() {
    if (!bulut || yaziyor || !kirli.size) return; yaziyor = true;
    for (const y of [...kirli]) { kirli.delete(y); try { await bulut(y).set({ zaman: kayit[y]?.zaman || Date.now(), veri: JSON.stringify(kayit[y]) }); } catch { kirli.add(y); break; } } yaziyor = false;
  }
  const bulutHazir = (async () => {
    try {
      const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); const id = db && user && await user.id(); if (!id) return;
      const belge = y => db.doc(`data/users/${id}/${y}`);
      for (const y of YUVA) {
        const s = await belge(y).get(), d = s.exists && s.data(), k = d && gecerli(JSON.parse(d.veri)), b = kayit[y];
        if (k && (!b || k.zaman > b.zaman) && !(y === aktif && S)) { kayit[y] = k; yaz(y, k); }
        else if (k && y === aktif && S && k.zaman > baslangic) { const b2 = bosYuva(); if (b2) { kayit[b2] = k; yaz(b2, k); } }
        else if (b && (!k || b.zaman > k.zaman)) kirli.add(y);
      }
      bulut = belge; if (menuAcik) menuCiz(); bulutaYaz();
    } catch { }
  })();
  let baslangic = 0;

  /* ---- Ses ---- */
  let ses = null;
  const nota = (f, t = 0, u = .12, v = .08, tip = 'triangle', tus) => { if (!ses || ses.state === 'interrupted' || !(tus ? ayar.tus : ayar.ses)) return; const o = ses.createOscillator(), g = ses.createGain(), a = ses.currentTime + t; o.type = tip; o.frequency.value = f; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.0008, a + u); o.connect(g).connect(ses.destination); o.start(a); o.stop(a + u); };
  const SES = { tik: () => nota(520, 0, .05, .06, 'triangle', true), para: () => { nota(784); nota(1047, .09, .2); }, sorun: () => { nota(330, 0, .16, .1); nota(262, .16, .24, .1); }, yeni: () => nota(660, 0, .1, .04), gum: () => { nota(120, 0, .16, .2); nota(74, .03, .22, .2); }, tikla: () => [0, .15].forEach(t => nota(210, t, .07, .05)), kapi: () => [0, .16, .32].forEach(t => nota(196, t, .09, .12)), zil: () => { for (const t of [0, .5]) for (let i = 0; i < 6; i++) nota(i % 2 ? 960 : 800, t + i * .06, .07, .07, 'square'); }, zafer: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, i * .13, .35, .1)) };
  const titre = p => { try { navigator.vibrate && ayar.ses && navigator.vibrate(p); } catch { } };
  /* Müzik: ilk dokunuşta başlar, arka plana geçince susar. Düzey 0-100. */
  let muzik = null, muzikAc = false, muzikBas = 0, muzikYer = 0;   // muzikYer: ses yenilenince müziğin süreceği saniye
  const muzikDuzey = () => ayar.ses && ayar.muzikAcik ? ayar.muzik / 100 * .6 : 0;
  async function muzikBasla() {
    if (!ses || muzikAc || !muzikDuzey()) return; muzikAc = true; const s0 = ses;
    try {
      const d = await window.Muzik.hazirla(); if (s0 !== ses) return; const b = ses.createBuffer(1, d.length, window.Muzik.HZ), k = ses.createBufferSource(), g = ses.createGain(); b.getChannelData(0).set(d); k.buffer = b; k.loop = true;
      g.gain.setValueAtTime(.0001, ses.currentTime); g.gain.linearRampToValueAtTime(muzikDuzey(), ses.currentTime + (muzikYer ? .4 : 2.5)); k.connect(g).connect(ses.destination); k.start(0, muzikYer); muzikBas = ses.currentTime - muzikYer; muzik = g;
    } catch { if (s0 === ses) muzikAc = false; }
  }
  const sesAc = () => { try { ses = ses || new (window.AudioContext || window.webkitAudioContext)(); if (ses.state !== 'running') ses.resume()?.catch?.(() => { }); muzikBasla(); } catch { } };
  // Oyun sesi kapalıysa müzik de susar; müziğin kendi tuşu sadece müziği kapatır.
  const muzikYazi = () => ayar.ses && ayar.muzikAcik && ayar.muzik ? '%' + ayar.muzik : 'Kapalı';
  function muzikAyarla() { yaz('ayar', ayar); if (muzik) { muzik.gain.cancelScheduledValues(ses.currentTime); muzik.gain.setTargetAtTime(muzikDuzey(), ses.currentTime, .05); } else sesAc(); }
  /* Aç kapa tuşu: hem yazısı, hem rengi, hem anahtarı değişir. Kapalıyken açık gri durur, basılı tuşa benzemez. */
  const salter = (is, acik, ikon, evet, hayir, ek = '') => `<button type="button" class="dugme ikinci salter" data-is="${is}" role="switch" aria-checked="${!!acik}" ${ek}>${ikon ? ik(ikon) : ''}<span>${acik ? evet : hayir}</span><i></i></button>`;
  const muzikSatir = c => `<div class="sesayar ${c}${ayar.ses ? '' : ' kapali'}"><button type="button" data-is="muzikac" role="switch" aria-label="Müzik" aria-checked="${ayar.ses && ayar.muzikAcik && ayar.muzik > 0}" ${ayar.ses ? '' : 'disabled'}>${ik('nota')}</button><span>Müzik</span><input type="range" data-ayar="muzik" min="0" max="100" step="5" value="${ayar.muzik}" style="--d:${ayar.muzik}%" aria-label="Müzik düzeyi" ${ayar.ses ? '' : 'disabled'}><small>${muzikYazi()}</small></div>`;
  addEventListener('input', e => {
    const r = e.target; if (r.dataset?.ayar !== 'muzik') return; ayar.muzik = +r.value; ayar.muzikAcik = true; muzikAyarla();
    r.style.setProperty('--d', r.value + '%'); r.nextElementSibling.textContent = muzikYazi(); r.parentElement.querySelector('button').setAttribute('aria-checked', ayar.muzik > 0);
  });
  /* Telefon arka planda sesi keser ve iPhone'da eski ses çoğu zaman bir daha açılmaz. Dönünce önce uyandırılır;
     iPhone'da ya da uyanmadıysa ilk dokunuşta ses baştan kurulur, müzik kaldığı yerden sürer. */
  const IOS = 'standalone' in navigator; let bayat = false;
  function sesYenile() {
    bayat = false; const eski = ses; if (!eski) return; if (muzik) muzikYer = Math.max(0, eski.currentTime - muzikBas) % (32 * 4 * 60 / 76);
    ses = muzik = null; muzikAc = false; try { eski.close()?.catch?.(() => { }); } catch { } sesAc();
  }
  function sesDon() {
    if (!ses) return; const s = ses, t = s.currentTime; bayat = true; try { s.resume()?.catch?.(() => { }); } catch { }
    if (!IOS) setTimeout(() => { if (s === ses && s.state === 'running' && s.currentTime > t) bayat = false; }, 400);
  }
  addEventListener('visibilitychange', () => { if (!ses) return; if (document.hidden) { bayat = true; ses.suspend()?.catch?.(() => { }); } else sesDon(); });
  addEventListener('pageshow', e => { if (e.persisted) sesDon(); });
  if (muzikDuzey()) setTimeout(() => window.Muzik?.hazirla(), 300);
  addEventListener('pointerdown', () => { basili = true; sesAc(); }, true);
  /* Basılan tuş turuncu yanar: kısa dokunuşta bile görünsün diye en az 0,16 saniye */
  { let el = null, t0 = 0; const birak = () => { const e = el; el = null; if (e) setTimeout(() => e.classList.remove('basildi'), Math.max(0, 160 - (performance.now() - t0))); };
    addEventListener('pointerdown', e => { birak(); el = e.target.closest?.('.dugme,#menuic>button,#uyari button,#hizlar button,#kart header button,.sesayar button'); if (el?.disabled) el = null; if (el) { t0 = performance.now(); el.classList.add('basildi'); } }, true);
    for (const o of ['pointerup', 'pointercancel']) addEventListener(o, birak, true); }
  for (const e of ['touchend', 'click']) addEventListener(e, () => { if (ses && (bayat || ses.state === 'interrupted')) sesYenile(); else if (!ses || ses.state !== 'running') sesAc(); }, true);
  $('kart').addEventListener('scroll', () => { elT = performance.now(); }, true); addEventListener('pointerup', () => { elT = performance.now(); }, true);
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { basili = false; }, 60), true);

  /* Efektlerin ekrandaki yerleri ve kasanın sayarak değişmesi */
  const FX = window.Efekt, orta = el => { if (!el) return { x: tel.clientWidth / 2, y: tel.clientHeight / 2 }; const r = yeri(el); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; };
  const makineYeri = i => { const o = sahne.w ? sahne.yer(M.yerNo(S, i)) : null, t = yeri($('sahne')); return o ? { x: Math.max(t.x + 40, Math.min(t.x + t.w - 40, t.x + o.x)), y: Math.max(t.y + 40, Math.min(t.y + t.h - 30, t.y + o.orta)) } : orta($('sahne')); };
  let kasaG = null, kasaE = 0, kasaTut = 0;
  const kasaYaz = () => { if (kasaG === null) kasaG = kasaE = S.kasa; const v = tl(Math.round(kasaG)); if ($('kasa').textContent !== v) $('kasa').textContent = v; };
  function kasaTik(dt) {
    if (kasaG === null) return; const eks = kasaE - S.kasa; kasaE = S.kasa; if (eks >= 100 && !toren) FX.eksi(orta($('kasa')), `−${tl(Math.round(eks))}`);
    if (kasaG === S.kasa || (S.kasa > kasaG && performance.now() < kasaTut)) return; const f = S.kasa - kasaG; kasaG = FX.az || Math.abs(f) < 1 ? S.kasa : kasaG + f * Math.min(1, dt * 9); kasaYaz();
  }
  function paraUcur(a, n, ek = '') { if (menuAcik || !(n >= 1)) return; kasaTut = performance.now() + 640; FX.para(a, orta($('kasa')), `+${tl(Math.round(n))}${ek}`, () => FX.zipla($('kasa'))); }

  function haber(m, iyi) { const p = document.createElement('p'); p.textContent = m; if (iyi) p.className = 'iyi'; $('haber').append(p); while ($('haber').children.length > 1) $('haber').firstChild.remove(); setTimeout(() => p.remove(), 2600); }
  /* ---- Elmas ---- */
  const OD = window.Odul, CIZ = {   // ödül resimleri
    para: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="15" cy="25" r="11" fill="#CC7F1A"/><circle cx="15" cy="23.500" r="11" fill="#F0A233"/><circle cx="26" cy="17.500" r="11" fill="#CC7F1A"/><circle cx="26" cy="16" r="11" fill="#F9BE62"/><circle cx="26" cy="16" r="7" fill="none" stroke="#CC7F1A" stroke-width="2"/></svg>',
    fil: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#235691"/><circle cx="20" cy="20" r="12.500" fill="none" stroke="#8DB6E0" stroke-width="5"/><circle cx="20" cy="20" r="5" fill="#DCE4ED"/></svg>',
    turbo: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M23 2 8 23h10l-3 15 17-23H21z" fill="#F0A233" stroke="#CC7F1A" stroke-width="2" stroke-linejoin="round"/></svg>',
    kutu: '<svg class="kutu" viewBox="0 0 64 64" aria-hidden="true"><g class="govde"><path d="M8 30h48v26H8z" fill="#2F6FB5"/><path d="M27 30h10v26H27z" fill="#F0A233"/></g><g class="kapagi"><path d="M5 20h54v11H5z" fill="#5E95CF"/><path d="M27 20h10v11H27z" fill="#F9BE62"/><path d="M32 20C20 0 8 10 18 20zM32 20C44 0 56 10 46 20z" fill="none" stroke="#F0A233" stroke-width="4.500" stroke-linejoin="round"/></g></svg>',
  };
  const TAS = '<svg class="tas" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h10l4.500 5.200H.5z" fill="#BFE6F7"/><path d="M.5 8.200h19L10 18z" fill="#3B9FD6"/><path d="M6.600 8.200h6.800L10 18z" fill="#7CC8EC"/></svg>';
  const NEDEN = { erken: 'erken teslim', zor: 'sağlam biten zor iş', seri: `${L.KAZAN.seriBoy} iş üst üste zamanında` };
  function elVer(n, a, neden, gec = 0) {   // elmas zaten hesapta; burası sadece gösterir
    elYaz(); if (!n || rehber && !rehber.tek || menuAcik) return; if (neden) haber(`+${n} elmas: ${neden}`, 1);
    setTimeout(() => { if (S && !menuAcik) FX.para(a, orta($('b-elmas')), `+${n}`, () => FX.zipla($('b-elmas')), ' elm'); }, gec);
  }
  function elTeslim(e) { if (S.deneme) return; const k = L.teslim(E, S, e), n = k.reduce((t, x) => t + x[1], 0), b = k.filter(x => x[0] !== 'erken').pop(), a = makineYeri(e.yi); elVer(n, { x: a.x, y: a.y - 34 }, b && k.map(x => NEDEN[x[0]]).join(', '), 420); }
  /* Ödülün resmi, uzun adı ve takvimdeki kısa adı */
  const odCiz = t => CIZ[t] || TAS, odSn = n => n < 60 ? n + ' sn' : n / 60 + ' dk';
  const odAd = o => ({ para: () => tl(o.n), elmas: () => o.n + ' elmas', fil: () => `${o.n} kg ${M.FILAMENT[o.f].ad}`, turbo: () => `${odSn(o.n)} fazla turbo`, kutu: () => 'Sürpriz kutu' })[o.tur](), odKisa = o => ({ para: () => sayi(o.n) + ' TL', elmas: () => o.n + ' elmas', fil: () => o.n + ' kg', turbo: () => odSn(o.n), kutu: () => 'Kutu' })[o.tur]();
  /* Kasaya ve depoya girmeyen ödüller burada verilir, para ve elmas ekranda uçar */
  function odGoster(o, a) { if (o.tur === 'para') paraUcur(a, o.n); else if (o.tur === 'elmas') elVer(o.n, a); }
  function odIsle(o) { if (o.tur === 'elmas') { L.ver(E, o.n); elYaz(); } else if (o.tur === 'turbo') { turboDolum(); turbo.kal += o.n; yaz('ayar', ayar); } else if (o.tur === 'giz') o.giz = gizSec(true); return o; }
  function elBak() {   // ilk kez yapılanlar
    if (S.deneme || rehber || kart || toren) return; const k = L.ilkler(E, S); if (k.length) { SES.zafer(); elVer(k.length * L.KAZAN.ilk, orta(), k.map(x => L.ILK[x][0]).join(', ')); }
  }
  const elOde = n => { if (!L.harca(E, n)) { haber('Elmasın yetmiyor'); return false; } elYaz(); FX.eksi(orta($('b-elmas')), `−${n}`); return true; };
  const elTus = (yazi, n, is, v = '', ek = '') => `<button type="button" class="dugme ikinci eltus" data-is="${is}" data-v="${v}" ${E.n < n || ek ? 'disabled' : ''}>${yazi}<b>${TAS}${n}</b></button>`;
  const tlVar = () => S.kasa < 1000 && S.elTL !== Math.floor(S.t / 168), giyVar = i => i < K.GIYACIK || E.giy.includes(i) || (ayar.giz || []).some(z => K.SURPRIZ[z].giy === i);
  const elBagla = () => { S.guc = S.deneme ? {} : E.guc; for (const e in E.esya) if (!S.deneme) S.esya[e] = true; for (const z of ayar.giz || []) if (!S.deneme && K.SURPRIZ[z].esya) S.esya[z] = true; };
  /* Ekrana yazma: bölümü baştan kurmaz, yalnız değişen yerleri değiştirir. Böylece resimler sönüp yanmaz, basılan tuş elinin altından kaçmaz.
     Yüklenmiş resimler saklanır; sayfa değişince aynı resim yeniden yüklenmeden geri konur. */
  const resimler = new Map(), anahtar = e => e.nodeType !== 1 ? '' : e.id || (e.dataset?.is ? [e.dataset.is, e.dataset.v, e.dataset.a].join() : '');
  const resimSakla = i => { const s = i.getAttribute('src'); if (s && i.complete && i.naturalWidth) { resimler.delete(s); resimler.set(s, i); if (resimler.size > 260) resimler.delete(resimler.keys().next().value); } };
  const nitelik = (a, b) => { for (const { name: n, value: v } of [...b.attributes]) if (a.getAttribute(n) !== v) a.setAttribute(n, v); for (const { name: n } of [...a.attributes]) if (!b.hasAttribute(n)) a.removeAttribute(n); };
  function resimKoy(kok) { for (const i of kok.matches?.('img') ? [kok] : kok.querySelectorAll?.('img') || []) { const e = resimler.get(i.getAttribute('src')); if (e && e !== i && !e.isConnected) { resimler.delete(i.getAttribute('src')); nitelik(e, i); i.replaceWith(e); } } }
  const onYukle = L => { for (const s of L) if (!resimler.has(s)) { const i = new Image(); i.onload = () => resimSakla(i); i.src = s; } };   // birazdan görünecek resimler önceden hazırlanır
  function uydur(a, b) {
    let x = a.firstChild;
    for (let y = b.firstChild, sonra; y; y = sonra) {
      sonra = y.nextSibling; const ky = anahtar(y);
      if (x && ky && anahtar(x) !== ky) { let z = x.nextSibling; while (z && anahtar(z) !== ky) z = z.nextSibling; if (z) while (x !== z) { const s = x.nextSibling; x.querySelectorAll?.('img').forEach(resimSakla); x.remove(); x = s; } }
      const ayni = x && x.nodeName === y.nodeName && (x.nodeType !== 1 || anahtar(x) === ky && (x.nodeName !== 'IMG' || x.getAttribute('src') === y.getAttribute('src')));
      if (!ayni) { const kalir = x && x.nodeType === 1 && anahtar(x) && [...b.childNodes].some(q => anahtar(q) === anahtar(x)), s = x && x.nextSibling, yeni = y; const kap = document.createDocumentFragment(); kap.append(yeni); resimKoy(kap); if (x && !kalir) { (x.nodeName === 'IMG' ? [x] : x.querySelectorAll?.('img') || []).forEach(resimSakla); x.replaceWith(kap); x = s; } else a.insertBefore(kap, x); continue; }
      if (x.nodeType !== 1) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; }
      else { nitelik(x, y); if (x.nodeName === 'INPUT' && x !== document.activeElement && x.value !== y.value) x.value = y.value; uydur(x, y); }
      x = x.nextSibling;
    }
    while (x) { const s = x.nextSibling; (x.nodeName === 'IMG' ? [x] : x.querySelectorAll?.('img') || []).forEach(resimSakla); x.remove(); x = s; }
  }
  /* k: gösterilen sayfanın adı. Aynı sayfaysa yalnız fark yazılır, başka sayfaysa bölüm baştan kurulur. */
  const koy = (el, h, k = '') => {
    if (el._h === h && el._k === k) return; const t = document.createElement('template'); t.innerHTML = h;
    if (el._h != null && el._k === k) uydur(el, t.content); else { el.querySelectorAll('img').forEach(resimSakla); el.textContent = ''; resimKoy(t.content); el.append(t.content); }
    el._h = h; el._k = k;
  };

  /* ---- Sabit ekran parçaları ---- */
  const TUMSEKME = [['siparis', 'Siparişler', 'M5 3h10v14H5zM8 7h4M8 11h4'], ['urun', 'Ürünler', 'M3 7l7-4 7 4v7l-7 4-7-4zM3 7l7 4 7-4M10 11v7'], ['yazici', 'Yazıcılar', 'M4 3h12v14H4zM4 7h12M10 7v3M7 14h6'], ['filament', 'Filament', 'M10 3a7 7 0 1 0 .01 0M10 8a2 2 0 1 0 .01 0'], ['magaza', 'Mağaza', 'M3 8v9h14V8M2 8l2-5h12l2 5zM8 17v-5h4v5'], ['buyume', 'Atölyem', 'M3 17V9l5-4 4 4v8zM12 11h5v6h-5']], acikMi = k => panel && sekme === k, sekmeler = () => TUMSEKME.filter(x => x[0] !== 'magaza' || Z.say(S) > 0);
  /* Atölyem sayfasında şu an yapılabilecekler. Sayfa açılınca görülmüş sayılır; yeni bir şey çıkana kadar tuşta nokta yanmaz. */
  const doluYer = S => S.yaz.length >= M.ALAN[S.alan].yer, magazaHazir = S => !S.magaza && S.yaz.length >= M.MAGAZA.makine && S.raf.sira === 1 && S.kasa >= M.magazaBedel(S);
  const gorevsiz = S => S.kisi.findIndex((k, i) => i && i < M.isci(S) && !k.vazife) > 0;   // görevi hiç seçilmemiş çalışan
  const yenilik = S => [M.ALAN[S.alan + 1] && doluYer(S) && S.kasa >= M.ALAN[S.alan + 1].bedel && 'alan' + (S.alan + 1), magazaHazir(S) && 'magaza', S.bitenIs >= 5 && 'sus', M.krediAcik(S) && 'kredi',
    M.isci(S) < M.EKIP.yer[S.alan] && S.yaz.length - M.makineci(S) * M.EKIP.makine >= 3 && S.kasa >= M.EKIP.bedel + M.maasi(S) && 'ekip' + M.isci(S), gorevsiz(S) && 'gorevsiz', ...(S.yaz.length < 2 ? [] : Object.entries(M.DONANIM).map(([k, d]) => !S.donanim[k] && S.kasa >= d.tl + 1000 && k))].filter(Boolean);
  function ust() {
    const s = M.saat(S), y = (v, id) => { if ($(id).textContent !== v) $(id).textContent = v; };
    kasaYaz(); y(ond(S.puan) + ' / 5', 'puan'); y(`${M.gunAdi(S)}, ${M.gun(S)}. gün`, 'gun'); y(`${String(Math.floor(s)).padStart(2, '0')}:${String(Math.floor(s % 1 * 6) * 10).padStart(2, '0')}`, 'saat');
    { const n = Z.say(S), son = n >= Z.HEDEF, b = son ? 1 : n ? Z.enUcuz(S) : M.magazaBedel(S), ad = son ? 'Bütün şehir senin' : n ? `${n + 1}. mağaza` : 'İlk mağaza', e = $('hedef').firstElementChild; if (e.textContent !== ad) e.textContent = ad; $('hedefcubuk').style.width = Math.max(2, Math.min(100, S.kasa / b * 100)) + '%'; y(son ? '10 / 10' : tl(b), 'hedefyazi'); }
    koy($('b-dur'), ik(durdu ? 'oynat' : 'dur')); $('b-dur').setAttribute('aria-label', durdu ? 'Devam et' : 'Duraklat');
    { const t = turboAcik(), n = S.deneme ? 0 : Math.ceil(turboDolum()); koy($('b-hiz'), (t ? TURBO.kat : S.hiz) + 'x' + (n ? `<small>${dkSn(n)}</small>` : '')); $('b-hiz').classList.toggle('turbo', t); $('b-hiz').setAttribute('aria-label', `Oyun hızı ${S.hiz}x, değiştir. ${t ? 'Turbo açık, ' : 'Turbo süren '}${n} saniye`); } { const z = Cizim.zemin(s), o = $('oyun'); if (o._z !== z) { o._z = z; o.style.background = z; } o.classList.toggle('karanlik', Cizim.karanlik(s) > .5); o.classList.toggle('aksam', Cizim.karanlik(s) > .08); }
    $('sekmeler').classList.toggle('alti', Z.say(S) > 0); koy($('sekmeler'), sekmeler().map(([k, a, d]) => `<button type="button" data-is="sekme" data-v="${k}" aria-current="${acikMi(k)}"${k === 'buyume' && !acikMi(k) && !rehber && !S.deneme && yenilik(S).some(v => !S.buyGor.includes(v)) || k === 'urun' && !acikMi(k) && !rehber && !S.deneme && urunYeni() || k === 'magaza' && !acikMi(k) && Z.say(S) < Z.HEDEF && S.kasa >= Z.enUcuz(S) ? ' class="yeni"' : ''}><svg viewBox="0 0 20 20"><path d="${d}"/></svg><span>${a}</span>${k === 'siparis' && S.sip.length ? `<em>${S.sip.length}</em>` : ''}</button>`).join(''));
    { const n = S.sok.L.length, b = $('b-sok'); b.hidden = !n || !!rehber || !!S.deneme; if (n) { koy(b, `<b>${n}</b>Baskıyı sök`); } }
    $('b-ipucu').hidden = !!rehber || !ayar.ipacik; $('b-ipucu').classList.toggle('yeni', !ayar.ipucu);
    { const b = $('b-elmas'); b.hidden = !!S.deneme || !!rehber && !rehber.tek; const el = E.n - (kart?.t === 'kutu' && kart.a === 1 ? { elmas: kart.o.n, giz: kart.o.giz === 'elmas' ? 10 : 0 }[kart.o.tur] || 0 : 0); koy(b, TAS + sayi(el)); b.setAttribute('aria-label', `Elmas: ${el}`); b.classList.toggle('yeni', !E.gordu); }
    { const b = $('b-faruk'); b.hidden = !farukVar() || !!rehber && !rehber.tek; if (!b.hidden) { koy(b, farukYuz('')); b.classList.toggle('yeni', S.faruk.gor !== Faruk.hafta(S)); } }
    koy($('gorunum'), `<button type="button" data-is="zum" data-v="1.45" aria-label="Yakınlaş"${sahne.gz.z > 3.3 ? ' disabled' : ''}>${YAKIN.arti}</button><button type="button" data-is="zum" data-v="0.69" aria-label="Uzaklaş"${sahne.gz.z < .64 ? ' disabled' : ''}>${YAKIN.eksi}</button>${sahne.uzakta ? `<button type="button" data-is="zum" data-v="0" aria-label="Atölyenin tamamını göster">${YAKIN.tum}</button>` : ''}`);
  }
  const YAKIN = Object.fromEntries(Object.entries({ arti: 'M10 4v12M4 10h12', eksi: 'M4 10h12', tum: 'M4 8V4h4M12 4h4v4M16 12v4h-4M8 16H4v-4' }).map(([k, d]) => [k, `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`]));
  // Makine işaretleri: kum saati çalışıyor, kesik daire boş, yeşil tik bitti, ünlem sorun
  const ISARET = { calisiyor: '<path d="M5 3h10M5 17h10M6 3c0 4 8 5 8 7s-8 3-8 7M14 3c0 4-8 5-8 7s8 3 8 7"/>', bos: '<circle cx="10" cy="10" r="6.5" stroke-dasharray="3.4 3.4"/>', bitti: '<path d="M4 10.5l4 4 8-9"/>', sorun: '<path d="M10 4v7M10 15.5v.1"/>', kapali: '<path d="M10 3v7M6 5.5a6.4 6.4 0 1 0 8 0"/>' };
  let bosYer = null;   // oyuncunun dokunduğu boş yer: aldığı makine oraya konur
  const disari = (x, y) => x < -20 || x > sahne.w + 20 || y < -20 || y > sahne.h + 30;   // yakından bakarken ekranın dışında kalan
  function etiketler() {
    const az = S.yaz.length <= 4 || sahne.g.k > 33, h = M.yerlestir(S).map((y, i) => {
      const no = y.no, o = sahne.yer(no); if (disari(o.x, o.orta)) return '';
      const is = y.is, d = !is ? (y.kapali ? 'Kapalı' : 'Boşta') : is.bozuk ? 'Bozuldu' : is.sorun ? M.SORUNLAR[is.sorun].et : '', yuzde = is ? '%' + Math.floor((1 - is.kalan / is.sure) * 100) : '';
      const hal = d && is ? 'sorun' : sahne.bitti[no] ? 'bitti' : is ? 'calisiyor' : y.kapali ? 'bos kapali' : 'bos', im = `<svg viewBox="0 0 20 20" aria-hidden="true">${ISARET[hal] || ISARET.kapali}</svg>`, soz = hal === 'bitti' ? 'Bitti' : d;
      const en = Math.max(44, o.k * 1.9), boy = Math.max(44, o.k * 2.5), kisa = M.MODELLER[y.m].ad.replace(/^(Elegoo|Anycubic) /, '');
      const yazi = az ? `<span>${im}<b>${esc(kisa)}<br>${soz || esc(kimden(is.o) || is.o.ad) + ', ' + yuzde}</b></span>` : `<span>${im}${hal === 'sorun' ? d : ''}</span>`;
      return `<button type="button" data-is="makine" data-v="${i}" class="${hal}" aria-label="${esc(M.MODELLER[y.m].ad)}: ${soz || 'çalışıyor, ' + yuzde}" style="left:${(sahne.uzakta || sahne.odak != null ? o.x : Math.min(sahne.w - 62, Math.max(62, o.x))).toFixed()}px;top:${(o.ust - (az ? (no % 2 ? 6 : 18) : 8)).toFixed()}px;width:${en.toFixed()}px;height:${(boy + (az ? 30 : 0)).toFixed()}px">${yazi}</button>`;
    }).join('');
    const bosa = Array.from({ length: M.ALAN[S.alan].yer }, (_, no) => { if (M.yerdeki(S, no)) return ''; const o = sahne.yer(no); if (disari(...o.masa)) return ''; const b = Math.max(34, o.k * 1.7); return `<button type="button" class="bosyer" data-is="yeral" data-v="${no}" aria-label="Boş yer, yazıcı al" style="left:${o.masa[0].toFixed()}px;top:${(o.masa[1] - b / 2).toFixed()}px;width:${b.toFixed()}px;height:${b.toFixed()}px"><span>+</span></button>`; }).join('');
    // Büyütme alanı: kesik çizgili yerin kendisi dokunulur, içinde sadece küçük bir artı durur
    const a = M.ALAN[S.alan + 1], q = a && sahne.arsa(S); let ar = '';
    if (q) { const [x, y, X, Y] = [Math.min(...q.p.map(v => v[0])), Math.min(...q.p.map(v => v[1])), Math.max(...q.p.map(v => v[0])), Math.max(...q.p.map(v => v[1]))].map(Math.round); ar = `<button type="button" class="arsa" data-is="buyut-sor" aria-label="${a.ad}, ${tl(a.bedel)}" style="left:${x}px;top:${y}px;width:${X - x}px;height:${Y - y}px;clip-path:polygon(${q.p.map(v => `${(v[0] - x).toFixed()}px ${(v[1] - y).toFixed()}px`).join()})"><span style="left:${(q.o[0] - x).toFixed()}px;top:${(q.o[1] - y).toFixed()}px">+</span></button>`; }
    koy($('etiketler'), ar + bosa + h);
  }
  /* Pahalı iş bozulunca çalışan sorar: elmasla kurtarılsın mı, baştan mı basılsın? Cevap gelmezse kendisi baştan basar. */
  const SOR = { tl: 600, basili: .25, sn: 25 }, sorulur = yi => { const is = S.yaz[yi].is; return !!M.tamirci(S, yi) && E.n >= L.ANLIK.kurtar && 1 - is.kalan / is.sure >= SOR.basili && M.bedel(is.o, is.fil) >= SOR.tl; };
  function uyariCubugu() {
    let h = ''; const q = S.yaz.findIndex((y, i) => y.is?.bozuk && y.is.sorSn > 0 && M.tamirci(S, i)); const i = S.yaz.findIndex((y, i) => y.is && y.is.sorun && !M.tamirci(S, i)), b = S.yaz.findIndex((y, i) => y.is && y.is.bozuk && !(M.tamirci(S, i) && !(S.fil[y.is.fil] < y.is.o.gram && S.kasa < 1000)));
    if (S.cagri) h = `<div>${esc(S.cagri.o.marka)} arıyor</div><button type="button" data-is="cagri">Telefonu aç</button>`;
    else if (q >= 0) { const is = S.yaz[q].is; h = `<div class="soru">${esc(buyuk(is.o.ad))} bozuldu, ${tl(M.bedel(is.o, is.fil))}<br><small>${esc(S.calisan[M.tamirci(S, q)])}: Elmasla kurtaralım mı? ${Math.ceil(is.sorSn)} sn</small></div><button type="button" data-is="elkurtar" data-v="${q}">Kurtar ${TAS}${L.ANLIK.kurtar}</button><button type="button" class="hayir" data-is="bastan" data-v="${q}">Baştan bas</button>`; }
    else if (i >= 0) { const y = S.yaz[i], s = M.SORUNLAR[y.is.sorun]; h = `<div>${esc(buyuk(y.is.o.ad))} ${s.baslik}<br>${esc(M.MODELLER[y.m].ad)}</div><button type="button" data-is="duzelt" data-v="${i}">${s.dugme}</button>`; }
    else if (b >= 0) h = `<div>${esc(buyuk(S.yaz[b].is.o.ad))} bozuldu<br>${esc(M.MODELLER[S.yaz[b].m].ad)}</div><button type="button" data-is="makine" data-v="${b}">Bak</button>`;
    else if (S.hik.bekle) { const s = H.BUL[S.hik.bekle], k = H.kisi(S, s.kim); h = `<div>${esc(k.ad)}<br><small>${s.kim === 'cem' || s.kim === 'sevgili' ? 'Sana bir şey soracak' : 'Atölyeye geldi'}</small></div><button type="button" data-is="sahne">Konuş</button>`; }
    else if (S.zincir.olay) h = `<div>${Z.SEMT[S.zincir.olay.s].ad} mağazası<br><small>Sana bir şey soracak</small></div><button type="button" data-is="olay">Bak</button>`;
    else if (S.soz.teklif) h = `<div>${esc(S.soz.teklif.marka)}<br><small>Büyük bir iş teklif ediyor</small></div><button type="button" data-is="teklif">Teklife bak</button>`;
    koy($('uyari'), h);
  }
  const sipKart = o => `<button type="button" class="satir${kimden(o) ? ' marka' : ''}" data-is="siparis" data-v="${o.id}"><h3>${esc(kimden(o) || o.ad)}</h3><span class="fiyat">${o.veresiye ? 'Veresiye' : tl(M.bedel(o, M.varsayilanFil(S, o)))}</span><small>${kimden(o) ? esc(isAdi(o)) : `${o.adet || 1} adet`}, ${sayi(o.gram)} g${o.renkli && o.marka ? ', renkli' : ''}${M.buyukIs(o) ? ', büyük yazıcı ister' : o.sinif ? ', ' + M.SINIF[o.sinif].ad.toLowerCase() : ''}</small><small>${o.acele ? '<em>Acele</em> ' : ''}${sure(o.son - S.t)} bekler</small></button>`;
  /* Siparişleri kız/erkek arkadaş alıyor mu: Siparişler sayfasındaki tuş */
  function vekilSerit() {
    const V = S.vekil; if (!V.var) return ''; const ad = esc(S.calisan[0]); if (S.izin) return `<button type="button" class="vekil eksik" data-is="izin"><b>Bugün siparişlere sen bakacaksın</b><small>${ad} ${M.IZIN[S.izin.n].ne}, yarın sabah dönecek</small></button>`; const uyku = V.acik && !S.geceOto && M.gece(S);
    return `<button type="button" class="vekil${V.acik ? V.eksik ? ' eksik' : ' acik' : ''}" data-is="vekil"><b>${V.acik ? `${ad} siparişleri alıyor` : `Siparişleri ${ad} alsın`}</b><small>${!V.acik ? 'Kapalı, dokun ve aç' : V.eksik ? `${V.eksik} bitti, yenisini al` : uyku ? 'Gece işi kapalı, sabah devam edecek' : `${M.TARZ[V.tarz]}, şimdiye kadar ${sayi(V.say)} iş`}</small></button>`;
  }
  /* Faruk: tavsiye kutusu ve ona soran yuvarlak tuş */
  const farukVar = () => S && S.faruk.tanis && !S.deneme, farukYuz = c => `<img class="${c}" src="${(({ ust, ad, kim, ...k }) => Cizim.portre({ gom: ust, ...k }))(H.kisi(S, 'faruk'))}" alt="">`;
  const farukTus = () => farukVar() ? `<button type="button" class="fsor" data-is="fsor" aria-label="Faruk’a sor">${farukYuz('')}</button>` : '';
  const farukGit = (g, c = '') => g ? `<button type="button" class="dugme${c}" data-is="${g[1]}" data-v="${g[2] ?? ''}" data-n="${g[3] ?? ''}">${g[0]}</button>` : '';
  const farukDer = (c, tus) => !c ? '' : `<div class="faruk">${farukYuz('')}<div>${c.k ? `<b class="k-${c.k}">${Faruk.KARAR[c.k]}</b>` : ''}<p>${esc(c.y)}</p></div></div>${tus || ''}`;
  const HEDIYE = a => a.esya ? K.ESYA[a.esya][0] : a.giz ? 'Sürpriz' : 'Özel müşteri';
  /* Sürpriz hediye: bu telefonda daha önce çıkmamış biri seçilir. İlki kıyafet, ikincisi arkadaş ya da eşya, üçüncüsü ne kaldıysa. Hepsi varsa elmas. */
  function gizSec(sessiz) {
    const g = ayar.giz = ayar.giz || [], kal = Object.keys(K.SURPRIZ).filter(z => !g.includes(z)), n = (S.giz = S.giz || []).length, uy = kal.filter(z => n > 1 || !!K.SURPRIZ[z].giy === !n), L2 = uy.length ? uy : kal, z = L2[Math.floor(Math.random() * L2.length)];
    S.giz.push(z || 'elmas'); if (z) g.push(z); else { L.ver(E, 10); if (!sessiz) elVer(10, orta(), 'sürpriz'); } yaz('ayar', ayar); elBagla(); kaydet(); return z || 'elmas';
  }
  /* Kıyafet dolabı: her biri üstünde görünür, adı yazar. Ödüller en başta, kazanılmamışlar sonda kilitli durur. */
  function dolap() {
    const oz = i => Object.values(Elmas.OZEL).find(x => x.giy === i), var_ = giyVar, L = K.GIY.map((_, i) => i).filter(i => var_(i) || oz(i)), sira = [...L.filter(i => i >= K.GIYACIK && var_(i)).reverse(), ...L.slice(0, K.GIYACIK), ...L.filter(i => i >= K.GIYACIK && !var_(i))];
    return `<h3 class="kucukbas">Kıyafet</h3><div class="secim kay dolap">${sira.map(i => `<button type="button" data-is="ben" data-a="giy" data-v="${i}" aria-pressed="${S.ben.giy === i}" ${var_(i) ? '' : 'disabled'}><img src="${Cizim.boydan(K.gorunus({ ...S.ben, giy: i }))}" alt="">${K.GIY[i][0]}<small>${!var_(i) ? oz(i).el + ' elmas' : i < K.GIYACIK ? '' : oz(i) ? 'Özel' : 'Sürpriz'}</small></button>`).join('')}</div>`;
  }
  const ortala = () => { const sr = $('kart').querySelector('.kay'), se = sr?.querySelector('[aria-pressed=true]'); if (se) sr.scrollLeft = se.offsetLeft - sr.offsetLeft - (sr.clientWidth - se.offsetWidth) / 2; };
  function hediyeYaz() {
    const a = M.ODUL[S.odul]; if (!a || !S.bitenIs) return ''; const o = S.odul ? M.ODUL[S.odul - 1].is : 0;
    return `<div class="hediye"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 9h14v8H3zM2 5.5h16V9H2zM10 5.5V17M10 5.5C8 1 4 2.5 6 5.5M10 5.5c2-4.5 6-3 4 0"/></svg><span>${HEDIYE(a)}</span><i><u style="width:${Math.round((S.bitenIs - o) / (a.is - o) * 100)}%"></u></i><small>${a.is - S.bitenIs} sipariş kaldı</small></div>`;
  }
  /* İpuçlarındaki ayarlar: [kapalıyken yazan, açıkken yazan] */
  const ONERI = { hiz: ['2x hız kapalı', '2x hız açık'], gece: ['Gece işi kapalı', 'Gece işi açık'], yavas: ['Yavaş basma kapalı', 'Yavaş basma açık'], acele: ['Aceleyi öne alma kapalı', 'Aceleyi öne alma açık'], bakim: ['Otomatik bakım kapalı', 'Otomatik bakım açık'] };
  function oneriUygula() { if (!S || S.deneme) return; S.hiz = ayar.oneri.hiz ? 2 : 1; S.geceOto = ayar.oneri.gece; S.otoBakim = ayar.oneri.bakim; }
  function oneriCevir(k) { ayar.oneri[k] = !ayar.oneri[k]; yaz('ayar', ayar); if (k === 'hiz' && S && !ayar.oneri.hiz) S.hiz = 1; oneriUygula(); if (S) { kaydet(); ust(); } }
  const elAlt = () => S.deneme || !S.bitenIs ? '' : `<div class="elalt">${tlVar() && E.n >= L.ANLIK.tl ? elTus('Kasaya 300 TL koy', L.ANLIK.tl, 'eltl') : ''}${elTus('Siparişleri yenile', L.ANLIK.yenile, 'elyenile')}</div>`;
  /* ---- Kendi ürünlerin: raf, Ar-Ge ve pazar ---- */
  let urunSekme = 'raf', satTL = 0, satS = 0, bekGelis = [];
  const urunYeni = () => U.acikMi(S) && S.raf.L.length < U.yer(S) && U.acik(S).length > 0, resimU = (t, r, z = U.asama(S)) => `<img src="${UR.adres(t, U.RENK[r][1], z)}" alt="">`;
  /* Siparişlerin üstündeki tek çubuk: o an en önemli olan. Dokununca bütün hedefler açılır. */
  function tekSerit() {
    if (S.deneme || S.rehber !== undefined) return ''; const a = U.adim(S), g = S.gorev, V = S.vekil, ad = esc(S.calisan[0]), son = S.soz.L.find(z => z.son - S.t < 20 && z.biten < z.parti);
    const serit = (no, us, y, n, sag, is = 'hedefler') => `<button type="button" class="adim" data-is="${is}"><i>${no}</i><span><small>${us}</small><b>${y}</b>${n ? `<u><s style="width:${Math.min(100, Math.round(n[0] / n[1] * 100))}%"></s></u>` : ''}</span><em>${sag}</em></button>`;
    if (a && U.adimHazir(S)) return adimSerit(); if (OD.kutuVar(S)) return serit('?', 'Seni bekliyor', 'Sürpriz kutun var', 0, 'Aç', 'kutu'); if (S.izin) return serit('!', `${ad} ${M.IZIN[S.izin.n].ne}`, 'Bugün siparişlere sen bakacaksın', 0, 'Bak', 'izin'); if (V.var && V.acik && V.eksik) return serit('!', `${ad} bekliyor`, `${V.eksik} filament bitti`, 0, 'Al', 'filgit" data-v="' + V.eksik);
    if (son) return serit('!', 'Sözleşme, süre azalıyor', esc(son.marka), [son.biten, son.parti], `${son.biten} / ${son.parti}`); if (g && !g.bitti && g.say / g.hedef >= .7) return serit('★', 'Haftanın görevi bitmek üzere', H.gorevYazi(g), [g.say, g.hedef], '+' + tl(g.odul));
    if (a) { const n = a.n && a.n(S); return serit(S.raf.adim + 1, 'Sıradaki hedef', a.once && !a.once(S) ? `Önce ${U.AC} sipariş teslim et` : a.y, n, '+' + tl(a.tl)); } return g && !g.bitti ? serit('★', 'Haftanın görevi', H.gorevYazi(g), [g.say, g.hedef], '+' + tl(g.odul)) : '';
  }
  /* Süren sözleşmeler tek satır: ilerlemesi ve kalan süresi */
  const sozSatir = () => S.soz.L.map(z => `<div class="satir sozl"><h3>${esc(z.marka)}</h3><span class="fiyat">+${tl(z.prim)}</span><small>${esc(buyuk(z.ad))}, ${z.biten} / ${z.parti} tabla</small><small>${sure(Math.max(1, z.son - S.t))} kaldı</small><u class="genis"><s style="width:${Math.max(3, z.biten / z.parti * 100)}%"></s></u></div>`).join('');
  let onunAcik = false;
  function adimSerit() {
    const a = U.adim(S); if (!a || S.deneme || S.rehber !== undefined) return ''; const h = U.adimHazir(S), n = !h && a.n && a.n(S), kilit = a.once && !a.once(S);
    return `<button type="button" class="adim${h ? ' hazir' : ''}" data-is="${h ? 'adimal' : 'adimgit'}" data-v="${a.git}"><i>${h ? `<svg viewBox="0 0 24 24"><path d="M5 12.500l5 5 9-11"/></svg>` : S.raf.adim + 1}</i><span><small>${h ? 'Tamam, ödülünü al' : 'Sıradaki hedef'}</small><b>${kilit ? `Önce ${U.AC} sipariş teslim et` : a.y}</b>${n ? `<u><s style="width:${Math.min(100, Math.round(n[0] / n[1] * 100))}%"></s></u>` : ''}</span><em>+${tl(a.tl)}</em></button>`;
  }
  const modaYaz = () => { const m = S.raf.moda, ad = t => U.TUR[t].ad; return `<div class="moda">${resimU(m.sicak[0], m.renk, 3)}<p><b>Bu hafta moda:</b> ${ad(m.sicak[0])}, ${kucuk(ad(m.sicak[1]))} ve ${kucuk(U.RENK[m.renk][0])} <i style="background:${U.RENK[m.renk][1]}"></i><br>${ad(m.soguk)} az satar.</p></div>`; };
  const urunHazirla = () => { const p = S.raf.L[0], t = p?.t || 'anahtarlik', r = p?.r || 0; onYukle([0, 1, 2, 3, 4].map(z => UR.adres(t, U.RENK[r][1], z))); };
  const TUTRENK = ['kotu', 'orta', 'iyi', 'cok'];
  function urunKart(p) {
    const T = U.TUR[p.t], n = U.uretimde(S, p.id), g = U.gunluk(S, p), yok = !U.plaSec(S, T.tane * T.sigar), es = U.eski(S, p) > .1;
    return `<div class="urunk"><button type="button" class="urunust" data-is="urun" data-v="${p.id}">${resimU(p.t, p.r)}<span><b>${T.ad}</b><small>${p.stok ? `Rafta ${sayi(p.stok)}, günde ${g < 10 ? ond(g) : sayi(g)} satar` : n ? `${n} tane basılıyor` : 'Raf boş, satış durdu'}</small><small>${es ? '<em class="kotu">Müşteri sıkıldı, yenile</em>' : p.belli ? `<em class="${TUTRENK[p.tut]}">${U.TUT[p.tut][1]}</em>` : `<em>Yeni, ${Math.max(1, 12 - p.bu)} satışta belli olur</em>`}</small></span><strong>${tl(p.fiyat)}</strong></button>
      <div class="yan"><button type="button" class="dugme" data-is="urunbas" data-v="${p.id}">${yok ? 'Filament al, bas' : `${T.sigar} tane bas`}</button><button type="button" class="dugme ikinci" data-is="uoto" data-v="${p.id}" role="switch" aria-checked="${p.oto}">${p.oto ? ik('tamam') + 'Kendi basılır' : 'Elle basılır'}</button></div></div>`;
  }
  const URUNEK = {
    raf() {
      const L = S.raf.L, y = U.yer(S), a = U.acik(S);
      return modaYaz() + `<h2>Rafın <small>${L.length} / ${y}</small></h2>` + L.map(urunKart).join('')
        + (L.length < y ? a.length ? `<button type="button" class="bosraf" data-is="yeniurun"><i>+</i><span><b>${L.length ? 'Yeni ürün koy' : 'İlk ürününü seç'}</b><small>${a.map(t => U.TUR[t].ad).join(', ')}</small></span></button>` : `<button type="button" class="bosraf" data-is="urunsek" data-v="arge"><i>+</i><span><b>Yeni model lazım</b><small>Ar-Ge’den yeni ürün aç</small></span></button>` : `<p class="ipucu">${S.alan < 3 ? 'Rafın dolu. Atölyen büyüyünce rafın da büyür.' : 'Rafın dolu, bundan büyüğü yok.'}</p>`);
    },
    arge() {
      const R = S.raf, z = U.asama(S), t = R.L[0]?.t || 'anahtarlik', r = R.L[0]?.r || 0, esik = [0, 2, 4, 6, 9];
      return `<div class="asamalar">${U.ASAMA.map((ad, i) => `<div class="${i === z ? 'simdi' : i > z ? 'sonra' : ''}">${resimU(t, r, i)}<b>${ad}</b><small>${i > z ? `Kalite ${esik[i]}` : i === z ? 'Şu an' : 'Geçtin'}</small></div>`).join('')}</div>`
        + (R.is ? `<div class="aris"><b>${U.AR[R.is.d].ad} araştırılıyor</b><small>${sure(R.is.kalan)} kaldı</small><u><s style="width:${Math.round((1 - R.is.kalan / R.is.sure) * 100)}%"></s></u></div>` : '')
        + Object.entries(U.AR).map(([d, a]) => { const n = R.ar[d], son = n >= a.enCok, b = U.arTL(S, d), ym = d === 'model' && U.sonrakiModel(S); return `<div class="arge"><div><b>${a.ad}</b> <small>${n} / ${a.enCok}</small><p>${ym ? `Sırada: ${U.TUR[ym].ad}` : a.y}</p><u><s style="width:${n / a.enCok * 100}%"></s></u></div>${ym ? resimU(ym, r) : ''}${son ? '<span>Tamam</span>' : `<button type="button" class="dugme" data-is="argebas" data-v="${d}" ${R.is || S.kasa < b ? 'disabled' : ''}>${tl(b)}</button>`}</div>`; }).join('')
        + '<p class="ipucu">Aynı anda tek araştırma sürer. Kalite arttıkça ürünlerin görünüşü de değişir.</p>';
    },
    pazar() {
      const R = S.raf, L = U.tablo(S), en = Math.max(1, L[0].ciro), ak = S.t < R.reklam, b = U.reklamTL(S);
      return `<h2>Semtin sıralaması</h2><div class="pazar">${L.map((x, i) => `<div class="${x.ben ? 'ben' : ''}"><i>${i + 1}</i><span><b>${x.ben ? esc(S.ben?.ad && S.ben.ad !== 'Patron' ? S.ben.ad : 'Sen') : x.ad}</b><small>${x.ben ? 'Senin atölyen' : x.huy}</small><u><s style="width:${Math.max(3, x.ciro / en * 100)}%"></s></u></span><strong>${tl(x.ciro)}</strong></div>`).join('')}</div><p class="ipucu">Son 7 günün cirosu. Mağaza açmak için birinci olmalısın.</p>`
        + `<button type="button" class="dugme" style="margin-bottom:10px" data-is="ureklam" ${ak || S.kasa < b ? 'disabled' : ''}>${ak ? `Reklamın yayında, ${sure(R.reklam - S.t)} kaldı` : `Reklam ver, ${tl(b)}`}</button>${ak ? '' : '<p class="ipucu">3 gün boyunca ürünlerin %50 fazla satılır.</p>'}`
        + `<h2>Rakiplerin ne yapıyor?</h2>` + (R.haber.map(h => { const p = h.t && R.L.find(p => p.t === h.t), sur = h.son > S.t, gun = Math.floor((S.t - h.z) / 24); return `<div class="rhaber${sur ? ' surer' : ''}"><i style="background:${U.RAKIP[h.r].renk}"></i><div><p>${h.y}</p><small>${sur ? `${sure(h.son - S.t)} daha sürer` : gun < 1 ? 'Bugün' : gun + ' gün önce'}</small></div>${p && (sur || h.tip === 'taklit') ? `<button type="button" class="dugme ikinci" data-is="urun" data-v="${p.id}">Fiyatına bak</button>` : h.tip === 'kalite' && gun < 4 ? '<button type="button" class="dugme ikinci" data-is="urunsek" data-v="arge">Sen de geliş</button>' : ''}</div>`; }).join('') || '<p class="ipucu">Şimdilik ses yok. Rafına ürün koyunca seni fark ederler.</p>');
    },
  };
  /* Bir tabla ürün basar; filament yetmiyorsa standart makara alıp basar */
  function urunBas(id) {
    const p = U.bul(S, id), T = U.TUR[p.t], g = T.tane * T.sigar; if (!U.plaSec(S, g) && hata(M.filamentAl(S, 'esun', Math.ceil((g - S.fil.esun) / 1000)))) return; const r = U.bas(S, id); if (typeof r === 'string') return hata(r);
    const sirada = S.yaz[r.yi].is.o !== r.o; if (!sirada) sahne.gorev(S, r.yi, 'koy'); haber(`${T.sigar > 1 ? T.sigar + ' ' : ''}${kucuk(T.ad)} ${sirada ? 'sıraya girdi' : 'basılıyor'}`, 1); FX.gonder(orta($('liste')), makineYeri(r.yi), T.ad); if (kart) kartCiz();
  }
  const URUNOLAY = {
    uretildi: e => { if (rehber) rehber.para = true; sahne.gorev(S, e.yi, 'al'); const p = U.bul(S, e.o.urun); if (p && !p.satis) { SES.yeni(); haber(`${e.o.adet} ${kucuk(e.o.ad)} rafına kondu, satış başladı`, 1); } },
    satti: e => { satTL += e.tl; }, rafbas: e => sahne.gorev(S, e.yi, 'koy'), rafbitti: e => { const p = U.bul(S, e.id); if (p && !p.oto) haber(`${U.TUR[p.t].ad} bitti, rafın boş kaldı`); },
    belli: e => { const p = U.bul(S, e.id); if (!p) return; const ad = U.TUR[p.t].ad; if (e.tut > 1) { SES.zafer(); const [x, y] = sahne.rafYer(S), t = yeri($('sahne')); FX.konfeti(t.x + x, t.y + y, 26); } haber([`${ad} tutmadı, modeli yenileyebilirsin`, `${ad} idare eder, düzenli satıyor`, `${ad} tuttu, müşteri seviyor!`, `${ad} çok tuttu, elden ele geziyor!`][e.tut], e.tut > 0); },
    arge: e => { kaydet(); if (e.yeni || e.asama) bekGelis.push(e); else { SES.zafer(); haber(`${U.AR[e.d].ad} ${e.sev}. seviyede`, 1); } },
    moda: () => { const m = S.raf.moda; SES.yeni(); haber(`Bu hafta ${kucuk(U.TUR[m.sicak[0]].ad)} ve ${kucuk(U.TUR[m.sicak[1]].ad)} moda`, 1); }, rakip: e => { SES.kapi(); haber(e.h.y, e.h.tip === 'tokez'); },
    sira: e => { SES.zafer(); haber(e.s === 1 ? 'Semtin birincisi sensin!' : `Semtte ${e.s}. sıraya yükseldin`, 1); const m = orta($('sahne')); FX.konfeti(m.x, m.y, e.s === 1 ? 44 : 24); }, adim: () => { SES.zafer(); haber('Hedef tamam, ödülünü al', 1); FX.zipla(document.querySelector('.adim')); },
  };
  const LISTE = {
    urun() {
      if (!U.acikMi(S)) return `<h2>Kendi ürünlerin</h2><div class="kilitli">${['anahtarlik', 'saksi', 'lamba'].map((t, i) => resimU(t, i, 3)).join('')}</div><p class="ipucu">${U.AC} sipariş teslim edince açılır. Kendi ürününü seçer, rafa koyar, fiyatını sen belirlersin.</p>`;
      return `<div class="secim">${[['raf', 'Rafın'], ['arge', 'Ar-Ge'], ['pazar', 'Pazar']].map(([k, a]) => `<button type="button" data-is="urunsek" data-v="${k}" aria-pressed="${k === urunSekme}">${a}</button>`).join('')}</div>` + URUNEK[urunSekme]();
    },
    siparis() {
      const ust = '', s = [...S.sip].sort((a, b) => (ayar.oneri.acele ? !!b.acele - !!a.acele : 0) || a.son - b.son);
      const al = M.gorevli(S, 'siparis');
      if (al) return ust + sozSatir() + `<button type="button" class="vekil acik" data-is="vazifeler" data-v="${al}"><b>${esc(S.calisan[al])} siparişleri alıyor</b><small>${!S.geceOto && M.gece(S) ? 'Gece işi kapalı, sabah devam edecek' : 'Hepsini sırayla makinelere koyar, telefona da bakar'}</small></button><h2>Bekleyen siparişler</h2>${s.map(sipKart).join('') || '<p class="ipucu">Şu an bekleyen sipariş yok, birazdan gelir.</p>'}` + elAlt();
      if (S.vekil.acik && !S.izin) {
        const onun = s.filter(o => M.vekilAlir(S, o)), senin = s.filter(o => !M.vekilAlir(S, o));
        return ust + `<h2>Sana kalan işler</h2>` + sozSatir() + (senin.map(sipKart).join('') || '<p class="ipucu">Şu an yok. Marka, zor, özel ve kaliteli işler burada çıkar.</p>') + vekilSerit() + (onun.length ? `<button type="button" class="onun" data-is="onunac" aria-expanded="${onunAcik}">${esc(S.calisan[0])} ${onun.length} iş daha alacak, ${onunAcik ? 'gizle' : 'göster'}</button>${onunAcik ? onun.map(sipKart).join('') : ''}` : '') + elAlt();
      }
      return ust + sozSatir() + `<h2>Bekleyen siparişler</h2>${S.bitenIs < 1 && !S.yaz.some(y => y.is) ? '<p class="ipucu">Bir siparişe dokun, hızını seç ve bas.</p>' : ''}${s.map(sipKart).join('') || `<p class="ipucu">${M.gece(S) ? 'Şu an bekleyen sipariş yok. Gece daha seyrek gelir.' : 'Şu an bekleyen sipariş yok, birazdan gelir.'}</p>`}${S.izin ? '' : vekilSerit()}${elAlt()}`;
    },
    yazici() {
      const bas = `<div class="secim"><button type="button" data-is="yazsekme" data-v="benim" aria-pressed="${yazSekme === 'benim'}">Makinelerim</button><button type="button" data-is="yazsekme" data-v="al" aria-pressed="${yazSekme === 'al'}">Yazıcı al</button></div>`;
      if (yazSekme === 'benim') return bas + `<p class="ipucu">${S.yaz.length} makinen var, yerin ${M.ALAN[S.alan].yer} makinelik.</p>` + S.yaz.map((y, i) => `<button type="button" class="satir" data-is="makine" data-v="${i}"><h3>${esc(M.MODELLER[y.m].ad)}</h3><span class="fiyat">${!y.is ? (y.kapali ? 'Kapalı' : 'Boşta') : y.is.bozuk ? 'Bozuldu' : y.is.sorun ? 'Durdu' : '%' + Math.floor((1 - y.is.kalan / y.is.sure) * 100)}</span><small>${y.is ? esc(isAdi(y.is.o)) : y.kapali ? 'Yeni iş almıyor' : 'Sipariş bekliyor'}</small><small>${y.kapali ? y.is ? 'Bitince kapanacak' : 'Satabilirsin' : y.saat > M.bakimSaat(S) ? M.bakimci(S, i) >= 0 && S.kasa >= M.BAKIM + 300 ? 'Bakım yapılacak' : '<em>Bakım ister</em>' : 'Sırada ' + y.sira.length}</small></button>`).join('');
      return bas + `<div class="secim">${['Hepsi', 'Bambu Lab', 'Creality', 'Diğer'].map(m => `<button type="button" data-is="marka" data-v="${m}" aria-pressed="${m === marka}">${m === 'Bambu Lab' ? 'Bambu' : m}</button>`).join('')}</div>` + M.MODELLER.filter(m => !m.gizli && (marka === 'Hepsi' || m.marka === marka)).sort((a, b) => (M.yaziciFiyat(S, b.id) < b.fiyat) - (M.yaziciFiyat(S, a.id) < a.fiyat)).map(m => `<button type="button" class="satir" data-is="yaziciya-bak" data-v="${m.id}"><h3>${m.ad}</h3><span class="fiyat">${fiyatYaz(m)}</span><small>Hata %${m.hata}, ${m.renkli ? 'çok renkli' : 'tek renk'}${m.buyuk ? ', büyük' : ''}</small><small>${M.yaziciFiyat(S, m.id) <= S.kasa ? 'Alabilirsin' : tl(M.yaziciFiyat(S, m.id) - S.kasa) + ' eksik'}</small></button>`).join('');
    },
    filament: () => `<div class="secim">${['PLA', 'PETG', 'ABS', 'TPU'].map(t => `<button type="button" data-is="filtur" data-v="${t}" aria-pressed="${t === filTur}">${t}</button>`).join('')}</div>` + (farukVar() ? `<button type="button" class="satir fsatir" data-is="fkonu" data-v="filament" data-n="${filTur}">${farukYuz('')}<span><b>Faruk’a sor</b><small>Hangisini alayım, ucuzu nerede?</small></span></button>` : '') + Object.entries(M.FILAMENT).filter(([k, f]) => f.tur === filTur && (!f.eski || S.fil[k] > 0)).sort(([a], [b]) => (S.fil[b] > 0) - (S.fil[a] > 0)).map(([k, f]) => `<div class="satir fil${S.fil[k] > 0 ? ' simdi' : ''}"><h3>${f.ad}</h3><small>${S.fil[k] > 0 ? `<b>${kg(S.fil[k])} var</b>` : 'Yok'}</small><small>${f.huy ? f.huy + '. ' : ''}${etki(f)}</small><small>${tl(M.filFiyat(S, k))} / kg${M.firsat(S, 'fil', k) ? `, <b class="ucuz">%${M.firsat(S, 'fil', k).y} indirimli</b>` : ''}</small><small class="genis">Gramı ${kurus(M.filFiyat(S, k) / 1000)}, sen ${kurus(f.fiyat * 3 / 1000)}’ye satıyorsun${/ABS|TPU/.test(f.tur) || f.fiyat <= 700 ? '' : f.fiyat <= 1100 ? ' (kaliteli işte)' : ' (premium işte)'}</small><div class="yan genis"${f.eski ? ' hidden' : ''}><button type="button" class="dugme" data-is="filal" data-v="${k}" data-n="1" ${S.kasa < M.filFiyat(S, k) ? 'disabled' : ''}>1 kg al</button><button type="button" class="dugme ikinci" data-is="filal" data-v="${k}" data-n="5" ${S.kasa < M.filFiyat(S, k) * 5 ? 'disabled' : ''}>5 kg al</button></div></div>`).join(''),
    buyume() {
      const Y = yenilik(S), yeni = v => Y.some(y => typeof v === 'string' ? y.startsWith(v) : v.includes(y)), a = M.ALAN[S.alan + 1], k = M.krediBorc(S), n = Object.keys(M.DONANIM).filter(d => S.donanim[d]).length, on = Object.keys(M.DONANIM), acik = M.krediAcik(S); if (!S.deneme) for (const y of Y) if (!S.buyGor.includes(y)) S.buyGor.push(y);
      const kutu = (is, ad, alt, res, isik) => `<button type="button" class="kutucuk" data-is="${is}"><span class="res">${res}${isik ? `<em>${isik}</em>` : ''}</span><b>${ad}</b><small>${alt}</small></button>`;
      return hedefKart() + hediyeYaz() + '<div class="kutucuklar">'
        + kutu('susle', 'Süsle', 'Atölyen ve karakterin', `<img src="${Cizim.odaResmi(Object.fromEntries(Object.keys(K.ODA).map(o => [o, S[o]])))}" alt="">${S.ben ? `<img class="yuzum" src="${Cizim.portre(K.gorunus(S.ben))}" alt="">` : ''}`)
        + kutu('alanac', 'Büyüt', a ? `Sırada: ${a.ad}` : 'En büyüğü senin', `<img src="${alanResmi(S.alan)}" alt="">`, yeni('alan') && 'Alabilirsin')
        + kutu('donanim', 'Ekipman', n === on.length ? 'Hepsi senin' : n ? `${on.length} parçanın ${n} tanesi senin` : 'Hızlı ve sağlam baskı', sim(ALET.kurutucu) + sim(ALET.alet), yeni(on) && 'Alabilirsin')
        + kutu('calisan', 'Ekibin', `${M.isci(S)} kişi çalışıyor`, S.kisi.slice(0, 3).map(o => `<img class="yuzum" src="${Cizim.portre({ gom: '#2F6FB5', ...o })}" alt="">`).join('') + (M.isci(S) < M.EKIP.yer[S.alan] && M.isci(S) < 3 ? '<i>+</i>' : ''), yeni('gorevsiz') ? 'Görev ver' : yeni('ekip') && 'Birini al')
        + kutu('kredi', 'Kredi', k ? `Borcun ${tl(k.toplam)}` : acik ? `${tl(M.krediTeklif(S).tl)} hazır` : 'Henüz kapalı', sim('M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18'), k && k.kacan && 'Dikkat')
        + kutu('isletme', 'Rakamların', `${sayi(S.bitenIs)} sipariş teslim`, sim('M4 20V11h4v9M10 20V4h4v16M16 20v-6h4v6M3 20h18')) + '</div>';
    },
  };
  const sim = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, GOREV = { makine: 'M5 3h14v18H5zM5 8h14M12 8v4M9 17h6', siparis: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', malzeme: 'M12 3a9 9 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M12 3v6M4.500 16.500l5-3M19.500 16.500l-5-3', paket: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9' };
  const ALET = { kurutucu: 'M4 5h16v14H4zM12 8a4 4 0 1 0 .01 0M12 11a1 1 0 1 0 .01 0', tabla: 'M3 15l9-5 9 5-9 5zM3 10.500l9-5 9 5', alet: 'M4 9h16v10H4zM9 9V6h6v3M4 13h16M11 12v3h2v-3', ups: 'M6 3h12v18H6zM13 6l-4 6h6l-4 6', sayfa: 'M3 5h18v14H3zM3 9h18M6 7h.1M9 7h.1M7 13h5M7 16h8', paket: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9' };
  const alanR = {}, alanResmi = i => { const iz = [i, ...Object.keys(K.ODA).map(a => S[a]), Object.keys(S.esya), Object.keys(S.donanim), S.yaz.map(y => y.no + ':' + y.m)].join(); if (alanR[i]?.iz !== iz) alanR[i] = { iz, u: sahne.resim(S, i) }; return alanR[i].u; };
  const yerAc = i => i === 1 ? 'Odayı genişlet' : M.ALAN[i].ad + 'yi aç';
  /* Mağazaya giden yol: hangi adımda, sıradaki adım için ne lazım */
  function hedefKart() {
    const n = S.yaz.length, A = M.ALAN, Z = S.magaza, L = [['yaz', '2 yazıcı', n >= 2 || S.alan > 0 || Z, 2], ['oda', A[1].ad, S.alan > 0 || Z, 1], ['oda', A[2].ad, S.alan > 1 || Z, 2], ['oda', A[3].ad, S.alan > 2 || Z, 3], ['yaz', M.MAGAZA.makine + ' yazıcı', n >= M.MAGAZA.makine || Z, M.MAGAZA.makine], ['dukkan', 'Mağaza', Z]];
    const s = L.findIndex(x => !x[2]), x = L[s], R = { yaz: 'M5 3h14v18H5zM5 8h14M12 8v4M9 17h6', oda: 'M3 20V10l9-6 9 6v10zM10 20v-6h4v6', dukkan: 'M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6' }, ok = 'M5 12.500l5 5 9-11';
    const yol = `<div class="yol">${L.map((y, i) => `<span class="${y[2] ? 'gecti' : i === s ? 'simdi' : ''}"><i><svg viewBox="0 0 24 24"><path d="${y[2] ? ok : R[y[0]]}"/></svg></i>${y[1]}</span>`).join('')}</div>`;
    if (!x) return `<button type="button" class="hedefkart" style="width:100%;text-align:left" data-is="adimgit" data-v="magaza"><h2>${S.magaza < window.Zincir.HEDEF ? `Sırada ${S.magaza + 1}. mağazan var` : 'Bütün şehir senin!'}</h2><p>${S.magaza < window.Zincir.HEDEF ? `En ucuz semt ${tl(window.Zincir.enUcuz(S))}. Dokun, semtlere bak.` : 'On semtte on mağazan var.'}</p></button>`;
    const a = A[x[3]], ist = x[0] === 'yaz' ? enUcuz() : x[0] === 'oda' ? a.bedel : M.magazaBedel(S), bir = S.raf.sira === 1, hazir = S.kasa >= ist && (x[0] !== 'dukkan' || bir), dol = x[0] === 'yaz' && s ? (n + Math.min(.9, S.kasa / ist)) / x[3] : S.kasa / ist;
    const [ad, soz, is] = x[0] === 'yaz' ? [`${n + 1}. yazıcını al`, `En ucuzu ${tl(ist)}. ${x[3] === 2 ? 'İki makine, iki kat iş.' : `Hedef ${x[3]}, sende ${n} var.`}`, 'yazal'] : x[0] === 'oda' ? [yerAc(x[3]), `${a.yer} makine sığar, kira günde ${tl(a.kira)}.`, 'buyut'] : ['Mağazanı aç', hazir ? 'Paran da makinelerin de hazır!' : bir ? 'Makinelerin hazır, sıra parada.' : `Önce semtin birincisi ol. Şu an ${S.raf.sira}. sıradasın.`, 'magaza'];
    return `<section class="hedefkart">${yol}<div class="ne"><div><h2>${ad}</h2><p>${soz}</p></div>${is === 'yazal' || hazir ? `<button type="button" class="dugme" data-is="${is}">${is === 'yazal' ? 'Seç' : is === 'buyut' ? tl(ist) : 'Aç'}</button>` : x[0] === 'dukkan' && !bir ? '<button type="button" class="dugme" data-is="urunac" data-v="pazar">Pazar</button>' : `<b>${tl(ist - S.kasa)}<small>daha lazım</small></b>`}</div><div class="dolu"><u style="width:${Math.round(Math.max(2, Math.min(100, dol * 100)))}%"></u></div></section>`;
  }

  /* ---- Alttan açılan kartlar ---- */
  const bas = (t, a, sag = '') => `<header><div><h2 id="kartbaslik">${t}</h2>${a ? `<p style="margin:0">${a}</p>` : ''}</div>${sag}<button type="button" data-is="kapat" aria-label="Kapat">${X}</button></header>`;
  const satirlar = a => `<table>${a.filter(Boolean).map(r => `<tr${r[2] ? ' class="top"' : ''}><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
  const enIyi = o => { let en = -1, s = 1e9; S.yaz.forEach((y, i) => { if (!M.yapabilir(o, y) || (y.is && y.sira.length >= M.siraYer(S))) return; const h = M.hesap(S, o, y, 'normal', M.varsayilanFil(S, o)), t = h.bekle + h.sure + (y.is && y.is.bozuk ? 99 : 0); if (t < s) { s = t; en = i; } }); return en; };
  /* Girişimci kredisi: Atölyem sayfasındaki kutu ve penceresi */
  const vadeYaz = k => { const g = Math.ceil((k.vade - S.t) / 24); return g <= 1 ? 'Bu gece' : `Pazar gecesi, ${g} gün sonra`; };
  /* Hikayedeki kişilerin düz, sade portresi */
  const yuz = ({ ust, ad, kim, rol, soz, ...k }) => `<img class="yuz" src="${Cizim.portre({ gom: ust, ...k })}" alt="">`;
  // İpuçları: ortada ufak kutu, her sayfada tek kelime; dokununca açılır. [kelime, başlık, açıklama]
  let ipSayfa = 0;
  const fiyatYaz = m => { const f = M.yaziciFiyat(S, m.id); return f < m.fiyat ? `<s>${tl(m.fiyat)}</s> <b class="ucuz">${tl(f)}</b>` : tl(f); };
  const ekip = () => S ? esc(S.calisan[0]) : 'Ekibin';
  /* [kelime, başlık, açıklama, tuş]: tuş ONERI'deki bir ayarı açar ya da [yazı, dokunuş, değer] ile ilgili yere götürür */
  const IPUCU = [
    ['2x', '2x’te daha hızlı büyürsün', () => 'Açıkken oyun iki kat hızlı akar. Sağdaki tuştan istediğin an değiştirirsin.', 'hiz'],
    ['Ürün', 'Kendi ürünün senden bağımsız satılır', () => 'Rafına koy, fiyatını sen seç. Sen siparişle uğraşırken o satılır.', ['Rafına git', 'urunac', 'raf']],
    ['Ar-Ge', 'Ar-Ge’ye yatır, ürünün güzelleşsin', () => 'Kalite arttıkça müşteri daha çok öder. Yeni modeller de orada.', ['Ar-Ge’ye git', 'urunac', 'arge']],
    ['Rakip', 'Rakiplerini takip et', () => 'Fiyat kırar, taklit ederler. Pazar bölümünden gör, karşılık ver.', ['Pazara bak', 'urunac', 'pazar']],
    ['Gece', 'Gece de sipariş gelir', () => `Açıkken boş makineye siparişi ${S ? ekip() : 'ekibin'} kendisi koyar.`, 'gece'],
    ['Sıra', 'Makineyi boş bırakma', () => `Her makine basarken ${S ? M.siraYer(S) : M.SIRA} işi de sırada bekletir.`, ['Siparişlere git', 'ipsek', 'siparis']],
    ['Filament', 'Filamenti işe göre seç', () => 'Kilosu 650-700 TL olanlar çoğu işe yeter. Pahalısını ancak kaliteli ve premium işin çoksa al.', ['Filamentlere git', 'ipsek', 'filament']],
    ['Zor iş', 'Zor işi yavaş bas', () => 'Figür, oto parçası ve kask yavaşta sağlam çıkar, %12 fazla kazandırır. Açıkken hız hazır seçili gelir.', 'yavas'],
    ['Acele', 'Acele işi kaçırma', () => '%50 fazla öder ama kısa bekler. Açıkken listenin en üstünde durur.', 'acele'],
    ['Bakım', '200 saatte bir bakım yap', () => `Yoksa makine daha çok hata yapar. Açıkken ekibin yapar. Makinelere bakan çalışanın varsa o zaten yapar.`, 'bakim'],
    ['Maaş', 'Hafta sonuna para ayır', () => S ? `Ekip maaşı (${tl(M.maasToplam(S))}) ve elektrik hafta sonunda kesilir.` : 'Ekip maaşı ve elektrik hafta sonunda kesilir.', ['Ekibine bak', 'calisan']],
    ['Çalışan', 'Çalışan al, rahat et', () => 'Görevini sen seçersin: Makinelere bakar, sipariş alır, malzeme alır ya da paketler. 3-4 makinen olunca al.', ['Çalışanlara git', 'calisan']],
    ['Ekipman', 'Ekipman kendini öder', () => 'Bir kere alırsın, etkisi hep sürer: hızlı baskı, az hata, çok sipariş. Hangisi önce, Faruk bilir.', ['Ekipmanlara bak', 'donanim']],
    ['Süsle', 'Atölyeni kendine benzet', () => 'Duvar, zemin ve eşya için önce dokunup odanda dene, beğenirsen al. Aldığın senin olur. Karakterin ise ücretsiz.', ['Süslemeye başla', 'susle', 'oda']],
    ['Elmas', 'İyi oyna, elmas kazan', () => 'Erken teslim, zor iş ve haftanın görevi elmas verir. Elmasla işi hemen bitirir, atölyeni güçlendirirsin.', ['Elmaslara bak', 'elmas']],
    ['Kutu', 'Görevi bitir, kutuyu kap', () => 'Haftanın görevi ve 7. günün hediyesi sürpriz kutu verir. Kutu satılmaz, sadece kazanılır.', ['Hedeflerine bak', 'hedefler']],
    ['Faruk', 'Almadan önce Faruk’a sor', () => 'Neyi alıp neyi almayacağını söyler, ucuzunu da bilir.', ['Faruk’a sor', 'faruk']],
    ['Kredi', 'Krediyle erken büyürsün', () => 'Atölyem sayfasından çekersin. Taksit pazar gecesi kesilir, paranı ona göre ayır.', ['Krediye bak', 'kredi']],
    ['Yakınlaş', 'İki parmağını aç', () => 'Atölyeyi iki parmağınla yakınlaştır, tek parmağınla sürükle. Sağ alttaki artı ve eksi de aynı işi yapar.'],
    ['Turbo', 'Basılı tut, zaman uçsun', () => 'Atölyeye basılı tuttuğun sürece oyun 4x akar, parmağını kaldırınca durur. Her gün 4 dakikan var. Kullanmadığın ertesi güne kalmaz.'],
    ['Kapalıyken', 'Oyunu kapatsan da kazanırsın', () => `Ekibin sen yokken en fazla ${S ? M.kapaliSaat(S) : M.KAPALI.enCok} saat küçük işler basar. Gece 12’den sonra nöbet verirsen daha çok kazanırsın.`],
    ['Hız', 'Hızlının bir bedeli var', () => 'Marka, zor ve kaliteli iş hızlı basılırsa %25 az öder, puanın düşer. Acele iş ise hızlı basılınca %10 fazla öder.'],
    ['Söküş', 'Baskıyı elinle sök', () => 'Biten baskıyı ok yeşilken o yöne çek, prim kazan. Üst üste temiz sökersen prim büyür. Dokunmazsan ekibin söker, bir şey kaybetmezsin.'],
    ['Pazarlık', 'Markayla pazarlık et', () => 'Marka siparişinde ve büyük iş teklifinde bir kere fiyat isteyebilirsin. Az istersen genelde tutar, çok istersen kaçabilirler.'],
    ['Sözleşme', 'Büyük işi kabul et, prim al', () => `${Z.SOZ.is} siparişten ve ${Z.SOZ.makine} makineden sonra markalar günler süren işler getirir. İşler makinelere kendiliğinden girer. Yetişmezse ceza var.`],
    ['Mağaza', 'Her semt başka şey sever', () => 'Mağazanın vitrini üç günde belli olur, tutmazsa değiştir. Müdürsüz mağaza yarı yarıya az satar. On semtte on mağaza açınca şehir senin.'],
  ];
  const ipTus = t => !t ? '' : typeof t === 'string' ? salter('oneri', ayar.oneri[t], '', ONERI[t][1], ONERI[t][0], `data-v="${t}"`) : `<button type="button" class="dugme" data-is="${t[1]}" data-v="${t[2] || ''}">${t[0]}</button>`;
  /* Süsler: dokununca odada görünür, alınca senin olur. kart.asil: denemeye başlamadan önceki hâli. */
  const odaHal = () => Object.fromEntries(Object.keys(K.ODA).map(a => [a, S[a]])), dekorTL = (a, i) => S.dekor[a + i] ? 0 : K.FIYAT[a][i] || 0, KALSIN = 1000;
  const sepet = (o = S) => { const L = Object.keys(K.ODA).filter(a => dekorTL(a, o[a]) && !(a === 'halir' && !o.hali) && !(a === 'koltuk' && o.kmodel === 4) && !(a === 'perde' && !o.pencere)), tam = L.reduce((t, a) => t + dekorTL(a, o[a]), 0), takim = K.TARZ.some(([, z], i) => i && Object.keys(z).every(a => z[a] === o[a])); return { L: L.map(a => a + o[a]), tl: takim ? Math.round(tam * (1 - K.TAKIM) / 10) * 10 : tam, takim: takim && tam > 0 }; };
  const etiket = (a, i) => { const f = K.FIYAT[a][i]; return !f && (a === 'kmodel' ? i === 4 : !i && ['pencere', 'perde', 'susu', 'hali'].includes(a)) ? '' : !f || S.dekor[a + i] ? 'Senin' : f + ' TL'; };
  const odenmemis = () => Object.fromEntries(Object.keys(kart?.asil || {}).filter(a => dekorTL(a, S[a])).map(a => [a, kart.asil[a]]));   // parası verilmemiş denemelerin eski hâli
  const dekorGeri = () => { if (!kart?.asil) return false; const d = sepet().tl > 0; Object.assign(S, odenmemis()); kart.asil = null; return d; };
  const renkler = (ad, a, L, is) => `<h3 class="kucukbas">${ad}</h3><div class="renkler${is === 'oda' ? ' fiyatli' : ''}">${L.map((x, i) => `<button type="button" data-is="${is}" data-a="${a}" data-v="${i}" aria-label="${x[0]}${is === 'oda' && etiket(a, i) ? ', ' + etiket(a, i) : ''}${is === 'ben' && a === 'sac' ? ' ' + (i + 1) : ''}" aria-pressed="${(is === 'ben' ? S.ben : S)[a] === i}"><i style="background:${x[2] && is === 'ben' ? `linear-gradient(${x[1]} 45%,${x[2]} 45%)` : x[1]}"></i>${is === 'oda' ? `<small>${etiket(a, i)}</small>` : ''}</button>`).join('')}</div>`;
  const kimlik = () => `<div class="kimlik"><canvas id="onizle" class="ben" width="640" height="816" role="img" aria-label="Karakterin"></canvas><div><label>Adın<input id="benad" maxlength="12" autocomplete="off" placeholder="Adını yaz" value="${esc(S.ben.ad)}"></label><div class="secim">${[['Erkek', 0], ['Kız', 1]].map(([t, v]) => `<button type="button" data-is="ben" data-a="kadin" data-v="${v}" aria-pressed="${S.ben.kadin === v}">${t}</button>`).join('')}</div><label class="yanad">${/^(Kız|Erkek) arkadaşın$/.test(S.kisi[0].rol) ? S.kisi[0].rol + 'ın' : 'Ekip arkadaşının'} adı<input id="sevad" maxlength="12" autocomplete="off" value="${esc(S.calisan[0])}"></label></div></div>`;
  /* Karakter ekranındaki mimik: sağa sola bakar, arada gülümser, bir şey seçince sevinir ya da göz kırpar */
  const BAKIS = [[0, 0], [1, .1], [0, 0], [-1, 0], [0, 0], [.6, -.7], [0, 0], [-.5, .6]], yum = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  function mimik(z) {
    if (FX.az) return { bx: 0, by: 0, kas: 0, gul: 0, kirp: 0, eg: 0 };
    const n = Math.floor(z / 1.7), a = BAKIS[n % 8], b = BAKIS[(n + 1) % 8], v = yum((z % 1.7 - 1.5) / .2), p = z - (kart.tep || -9), se = yum(p / .15) * yum((1.3 - p) / .3), gu = z % 7.5, ge = yum((gu - 5) / .4) * yum((7.1 - gu) / .4) * .5;
    return { bx: (a[0] + (b[0] - a[0]) * v) * (1 - se), by: (a[1] + (b[1] - a[1]) * v) * (1 - se), kas: Math.max(se, (a[1] < 0 ? 1 - v : 0) * .7), gul: Math.max(se, ge), kirp: se > .5 && (kart.tepN || 0) % 3 === 0 ? 1 : 0, eg: Math.sin(z * .8) * .025 + se * .05 };
  }
  let onZ = 0;
  function onizle(z) { z = onZ = z || onZ;
    const t = $('onizle'); if (!kart || !t || !S?.ben) return; const o = t.classList.contains('ben') ? 2 : 1, w = t.width / o, h = t.height / o, c = t.getContext('2d'), odul = kart.t === 'odul' || kart.t === 'kutu', yakin = !odul && ['yuz', 'goz', 'agiz', 'sac'].includes(kart.kb || 'yuz'), k = yakin ? 12.4 : h / 83.5, sz = odul && K.SURPRIZ[kart.giz || kart.o?.giz], b = sz?.giy ? { ...S.ben, giy: sz.giy } : S.ben;
    if (sz?.esya) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.translate(w / 2, h * .72); c.scale(5.4, 5.4); return Cizim.dost(c, sz.esya, z); }
    c.setTransform(o, 0, 0, o, 0, 0); c.clearRect(0, 0, w, h); c.translate(w / 2, yakin ? 190 + 57 * k + (b.boy - 1) * 3.6 * k : h - 14); c.scale(k, k); Cizim.insan(c, { ...K.gorunus(b), t: z, ben: true, yakin, mim: mimik(z) });
  }
  const parca = (ad, is, a, L) => `<h3 class="kucukbas">${ad}</h3><div class="secim${L.length > 6 ? ' dort' : L.length > 5 ? ' uc' : ''}">${L.map((x, i) => `<button type="button" data-is="${is}" data-a="${a}" data-v="${i}" aria-pressed="${(is === 'ben' ? S.ben : S)[a] === i}">${x}${is === 'oda' && etiket(a, i) ? `<small>${etiket(a, i)}</small>` : ''}</button>`).join('')}</div>`;
  function karakterSec() {
    const b = kart.kb || 'yuz', renk = (ad, a, L) => renkler(ad, a, L, 'ben');
    return kimlik() + `<div class="secim">${[['yuz', 'Yüz'], ['goz', 'Göz'], ['agiz', 'Ağız'], ['sac', 'Saç'], ['vucut', 'Vücut'], ['giy', 'Kıyafet']].map(([v, t]) => `<button type="button" data-is="karbol" data-v="${v}" aria-pressed="${v === b}">${t}</button>`).join('')}</div>` + {
      yuz: () => renk('Ten rengi', 'ten', K.TEN.map((c, i) => ['Ten rengi ' + (i + 1), c])) + parca('Yüz biçimi', 'ben', 'yuzb', K.YUZ) + parca('İz', 'ben', 'iz', K.IZ),
      goz: () => renk('Göz rengi', 'goz', K.GOZ) + parca('Göz biçimi', 'ben', 'gozb', K.GOZB) + parca('Kaş', 'ben', 'kas', K.KAS),
      agiz: () => parca('Ağız', 'ben', 'agiz', K.AGIZ) + parca('Burun', 'ben', 'burun', K.BURUN) + (S.ben.kadin ? renk('Ruj', 'ruj', K.RUJ) : parca('Sakal', 'ben', 'sakal', K.SAKAL)),
      sac: () => renk('Saç rengi', 'sac', K.SACREN.map(c => ['Saç rengi', c])) + parca('Saç modeli', 'ben', 'model', K.MODEL.map(x => x[0])),
      vucut: () => parca('Boy', 'ben', 'boy', K.BOY) + parca('Yapı', 'ben', 'yapi', K.YAPI),
      giy: () => dolap() + parca('Aksesuar', 'ben', 'aks', K.AKS),
    }[b]();
  }
  /* Atölye düzenleme: her seferinde tek bölüm görünür ki arkada oda kapanmasın */
  function odaSec(k, esya) {
    const B = [['tarz', 'Tarz'], ['duvar', 'Duvar'], ['zemin', 'Zemin'], ['hali', 'Halı'], ['pencere', 'Pencere'], ['mobilya', 'Eşya'], ['esya', 'Süs']], b = k.b || 'tarz';
    return `<div class="secim sekmeli">${B.map(([v, t]) => `<button type="button" data-is="odabol" data-v="${v}" aria-pressed="${v === b}">${t}</button>`).join('')}</div>` + {
      duvar: () => renkler('Duvar rengi', 'duvar', K.DUVAR, 'oda') + parca('Duvar deseni', 'oda', 'desen', K.DESEN),
      zemin: () => renkler('Zemin rengi', 'zemin', K.ZEMIN, 'oda') + parca('Döşeme', 'oda', 'doseme', K.DOSEME),
      pencere: () => parca('Pencere', 'oda', 'pencere', K.PENCERE) + (S.pencere ? renkler('Perde', 'perde', K.PERDE, 'oda') : '') + renkler('Kapı rengi', 'kapi', K.KOLTUK, 'oda'),
      tarz: () => `<div class="secim kay tarzlar">${K.TARZ.map(([ad, o], i) => `<button type="button" data-is="tarz" data-v="${i}" aria-pressed="${Object.keys(o).every(a => S[a] === o[a])}"><img src="${Cizim.odaResmi(o)}" alt="">${ad}<small>${(f => f ? f + ' TL' : 'Senin')(sepet(o).tl)}</small></button>`).join('')}</div><p class="ipucu">Tarzı bütün alırsan %${K.TAKIM * 100} ucuza gelir.</p>`,
      hali: () => parca('Halı', 'oda', 'hali', K.HALI) + (S.hali ? renkler('Halı rengi', 'halir', K.KOLTUK, 'oda') : ''),
      mobilya: () => parca('Koltuk', 'oda', 'kmodel', K.KMODEL) + (S.kmodel === 4 ? '' : renkler('Koltuk rengi', 'koltuk', K.KOLTUK, 'oda')) + renkler('Masa rengi', 'masa', K.MASA, 'oda'),
      esya: () => parca('Duvar süsü', 'oda', 'susu', K.SUSU) + renkler('Akşam ışığı', 'isik', K.ISIK, 'oda') + (!esya ? '' : '<h3 class="kucukbas">Eşyalar</h3>' + Object.entries(K.ESYA).filter(([e, x]) => !x[3] || S.esya[e]).map(([e, [ad, f, y]]) => `<div class="esya"><div><b>${ad}</b><small>${y}</small></div>${S.esya[e] ? `<button type="button" class="dugme ikinci" data-is="sakla" data-v="${e}">${S.sakla?.[e] ? 'Koy' : 'Kaldır'}</button>` : `<button type="button" class="dugme" data-is="esyaal" data-v="${e}" ${S.kasa < f ? 'disabled' : ''}>${tl(f)}</button>`}</div>`).join('')),
    }[b]();
  }
  /* Seçilenlerin toplamı. kur: oyunun başı, alınca devam eder */
  function odaAlt(kur) {
    const { tl: t, takim } = sepet(), kal = kur ? KALSIN : 0, az = Math.max(0, t + kal - S.kasa); if (!t) return kur ? `<button type="button" class="dugme" style="margin-top:12px" data-is="kapat">${ik('tamam')}Tamam</button>` : '';
    return `<div class="sepet"><p><b>Seçtiklerin ${tl(t)}</b>${az ? kur ? `Başlarken kasanda ${tl(KALSIN)} kalsın.` : `${tl(Math.ceil(az))} eksiğin var.` : `${takim ? 'Tarz indirimiyle. ' : ''}Kasanda ${tl(Math.floor(S.kasa - t))} kalır.`}</p><div class="ikili"><button type="button" class="dugme ikinci" data-is="dekorvaz">Vazgeç</button><button type="button" class="dugme" data-is="dekoral" ${az ? 'disabled' : ''}>${ik('tamam')}${kur ? 'Al, başla' : 'Satın al'}</button></div></div>`;
  }
  const benOku = () => { const e = $('benad'); if (e) S.ben.ad = e.value.trim().slice(0, 12); const v = $('sevad')?.value.trim().slice(0, 12); if (v && v !== S.calisan[0]) { S.calisan[0] = v; sevSakla(); kaydet(); } };
  /* Oyuncunun sevgilisine verdiği ad saklanır, yeni oyunda da o gelir. Yazmadıysa ad rastgeledir. */
  const sevSakla = () => { const k = S.kisi[0]; if (!/^(Kız|Erkek) arkadaşın$/.test(k.rol) || S.deneme) return; ayar.sev = { ...ayar.sev, [k.kadin ? 'k' : 'e']: S.calisan[0] }; yaz('ayar', ayar); };
  const hikKur = (g = ayar.acilis) => { H.kur(S, g); const ad = ayar.sev?.[S.kisi[0].kadin ? 'k' : 'e']; if (ad) S.calisan[0] = ad; };
  const benSakla = () => { ayar.ben = { ...S.ben }; yaz('ayar', ayar); kaydet(); };
  const KART = {
    /* Ara ödül: birkaç siparişte bir küçük kutlama */
    odul({ n, para, tl: ucret, giz, kisi }) {
      const a = M.ODUL[n], sz = K.SURPRIZ[giz], g = sz?.giy, ad = a.esya ? K.ESYA[a.esya][0] : a.giz ? sz ? (g ? K.GIY[g] : K.ESYA[sz.esya])[0] : '10 elmas' : kisi || a.ozel[0][0];
      const soz = a.esya ? para ? `Sende zaten vardı, ${tl(K.ESYA[a.esya][1])} kasana girdi.` : K.ESYA[a.esya][2] : a.giz ? sz ? sz.y : 'Bütün sürprizleri buldun! Bu sefer elmas geldi.' : `Özel müşterin oldu! İki kat ödüyor: ${tl(ucret)}. Siparişi listede.`;
      return CARPI + `<h2 id="kartbaslik">${a.is}. sipariş tamam!</h2>${sz ? `<canvas id="onizle" width="220" height="284" role="img" aria-label="${esc(ad)}"></canvas>` : `<svg class="kutu" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 30h48v26H8z" fill="#2F6FB5"/><path d="M5 20h54v11H5z" fill="#5E95CF"/><path d="M27 20h10v36H27z" fill="#F0A233"/><path d="M32 20C20 0 8 10 18 20zM32 20C44 0 56 10 46 20z" fill="none" stroke="#F0A233" stroke-width="4.5" stroke-linejoin="round"/></svg>`}<b>${esc(ad)}</b><p>${soz}</p><button type="button" class="dugme" data-is="${g ? 'odulgiy' : 'odulal'}" ${g ? `data-v="${g}"` : ''}>${g ? 'Hemen giy' : 'Harika'}</button>${g ? '<button type="button" class="sade" data-is="odulal">Sonra</button>' : ''}`;
    },
    /* Sürpriz kutu: a 0 kapalı, 1 sallanıyor, 2 açıldı. Ödül daha sallanırken kasaya girmiştir. */
    kutu({ a, o }) {
      if (a === 2) {
        const sz = K.SURPRIZ[o.giz], g = sz?.giy, ad = sz ? (g ? K.GIY[g] : K.ESYA[sz.esya])[0] : o.tur === 'giz' ? '10 elmas' : odAd(o), n = OD.kutuVar(S);
        return CARPI + `<h2 id="kartbaslik">${{ buyuk: 'Büyük ödül!', orta: 'Güzel ödül!', kucuk: 'Kutudan çıktı' }[o.boy]}</h2>${sz ? `<canvas id="onizle" width="220" height="284" role="img" aria-label="${esc(ad)}"></canvas>` : `<span class="odres ${o.boy}">${odCiz(o.tur === 'giz' ? 'elmas' : o.tur)}</span>`}<b>${esc(ad)}</b><p>${sz ? sz.y : o.tur === 'giz' ? 'Bütün sürprizleri buldun! Bu sefer elmas geldi.' : o.tur === 'turbo' ? 'Sadece bugün geçerli.' : o.tur === 'fil' ? 'Depona kondu.' : 'Senin oldu.'}</p><button type="button" class="dugme" data-is="${n ? 'kutu' : g ? 'odulgiy' : 'odulal'}" ${g ? `data-v="${g}"` : ''}>${n ? `Bir kutu daha, ${n} tane` : g ? 'Hemen giy' : 'Harika'}</button>`;
      }
      return CARPI + `<h2 id="kartbaslik">Sürpriz kutu</h2><button type="button" class="kutuac${a ? ' salla' : ''}" data-is="kutuac" aria-label="Kutuyu aç">${CIZ.kutu}</button><p>${a ? 'Bakalım ne çıkacak?' : 'İçinde ne var?'}</p><button type="button" class="dugme" data-is="kutuac" ${a ? 'disabled' : ''}>Kutuyu aç</button><small>${a ? '&nbsp;' : `Büyük ödül en geç ${OD.garantiye(S)} kutu içinde çıkar`}</small>`;
    },
    /* Günlük giriş ödülü: yedi günlük takvim */
    gunhediye() {
      const G = OD.A.giris.gunler, var_ = OD.girisVar(E, S), n = OD.sira(E), b = var_ ? n : (n || G.length) - 1;
      return CARPI + `<h2 id="kartbaslik">Günün hediyesi</h2><div class="gunler">${G.map((x, i) => { const o = OD.hesapla(S, x), al = i < b || i === b && !var_; return `<span class="${al ? 'aldi' : i === b ? 'bugun' : ''}"><small>${i + 1}. gün</small>${al ? ik('tamam') : odCiz(o.tur)}<b>${al ? 'Aldın' : odKisa(o)}</b></span>`; }).join('')}</div><p>${var_ ? 'Bir gün gelmezsen sıran kaybolmaz.' : 'Bugünkünü aldın, yarın yenisi gelir.'}</p>${var_ ? '<button type="button" class="dugme" data-is="hediyeal">Hediyeyi al</button>' : '<button type="button" class="dugme" data-is="kapat">Tamam</button>'}`;
    },
    ipucu(k) {
      const [a, b, y, t] = IPUCU[ipSayfa], ok = (n, ad, d) => `<button type="button" class="ipok" data-is="ipgit" data-v="${n}" aria-label="${ad}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg></button>`;
      return `<div class="ipust"><h2 id="kartbaslik">İpucu</h2><button type="button" class="anahtar" data-is="ipkapa" role="switch" aria-checked="true" aria-label="İpuçları"><span>Açık</span><i></i></button><button type="button" class="ipok" data-is="kapat" aria-label="Kapat"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></div>`
        + `<button type="button" class="ipkutu${k.ac ? ' acik' : ''}" data-is="ipac" aria-expanded="${!!k.ac}">${k.ac ? `<b>${b}</b><span>${y()}</span>` : `<strong>${a}</strong><small>Dokun, aç</small>`}</button>` + (k.ac ? ipTus(t) : '')
        + `<div class="ipalt">${ok(-1, 'Önceki ipucu', 'M12.5 4l-6 6 6 6')}<span>${ipSayfa + 1} / ${IPUCU.length}</span>${ok(1, 'Sonraki ipucu', 'M7.5 4l6 6-6 6')}</div>`;
    },
    /* Yeni oyunda (ve eski kayıtta bir kere) sorulur: adın, kız mı erkek mi, görünüşün, duvarın */
    kimsin: k => bas(k.yeni ? 'Sen kimsin?' : 'Karakterini yap') + karakterSec() + `<button type="button" class="dugme" style="margin-top:10px" data-is="kimtamam">${ik('tamam')}Tamam</button>`,
    /* Yeni oyunda karakterden sonra: duvar, zemin, pencere */
    atolyekur: k => { k.asil = k.asil || odaHal(); return bas('Atölyeni kur', 'Dokun, odanda gör, beğenirsen al') + odaSec(k) + odaAlt(true); },
    susle(k) {
      k.asil = k.asil || odaHal(); const atolye = k.s === 'oda', sek = `<div class="secim"><button type="button" data-is="suslesek" data-v="ben" aria-pressed="${!atolye}">Karakterin</button><button type="button" data-is="suslesek" data-v="oda" aria-pressed="${atolye}">Atölyen</button></div>`;
      return bas('Süsle') + sek + (atolye ? odaSec(k, true) : karakterSec()) + odaAlt();
    },
    giris: () => bas(S.ben?.ad ? 'İlk gün, ' + esc(S.ben.ad) : 'İlk gün') + `<p>${esc(H.GIRIS(S))}</p><button type="button" class="dugme" data-is="kapat">${ik('oynat')}Başlayalım</button>`,
    sahne(k) {
      const s = H.BUL[k.id], p = H.kisi(S, s.kim), c = s.sec[k.c], yazi = v => typeof v === 'function' ? v(S) : v;
      const ust = `<header class="konusan">${yuz(p)}<div><h2 id="kartbaslik">${esc(p.ad)}</h2><p style="margin:0">${p.kim}</p></div><button type="button" data-is="kapat" aria-label="Kapat">${X}</button></header>`;
      if (c) return ust + `<p class="soz">“${yazi(c[2])}”</p><p class="sonuc">${yazi(c[3])}</p><button type="button" class="dugme" data-is="kapat">${ik('tamam')}Tamam</button>`;
      return ust + `<p class="soz">“${s.y(S)}”</p>` + s.sec.map((c, i) => `<button type="button" class="dugme${i ? ' ikinci' : ''}" ${i ? 'style="margin-top:8px"' : ''} data-is="sahnesec" data-v="${i}" ${H.olurMu(S, c) ? '' : 'disabled'}>${c[0]}</button>`).join('') + (s.sec.every(c => H.olurMu(S, c)) ? '' : '<p>Soluk olan için paran ya da yerin yetmiyor.</p>');
    },
    nobet() {
      const ad = esc(S.calisan[0]), a = M.kapaliKazanc(S, 8), b = M.kapaliKazanc(S, 8, true);
      return bas('Gece oldu') + `<p>Uyumaya gidersen bu gece siparişleri <b>${ad}</b> yönetebilir. Oyun kapalıyken de para kazanmaya devam edersin.</p>` + satirlar([['Nöbetle, 8 saatte', '+' + tl(b.tl), 1], ['Nöbetsiz, 8 saatte', '+' + tl(a.tl)]]) + `<button type="button" class="dugme" data-is="nobetver">${ik('tamam')}Bu gece ${ad} baksın</button><button type="button" class="dugme ikinci" style="margin-top:8px" data-is="kapat">Gerek yok</button>`;
    },
    kapali(k) {
      const z = k.z, s = h => h >= 1 ? `${Math.floor(h)} saat${Math.round(h % 1 * 60) ? ' ' + Math.round(h % 1 * 60) + ' dakika' : ''}` : Math.round(h * 60) + ' dakika';
      return bas('Sen yokken') + `<p>${esc(S.calisan[0])} ${z.nobet ? 'gece nöbetindeydi, gelen siparişleri alıp bastı' : 'makineleri boş bırakmadı, ufak tefek işler bastı'}. Senin siparişlerin bıraktığın yerde duruyor.</p>` + satirlar([['Çalışılan süre', s(z.saat)], ['Makine', S.yaz.length], z.mag && ['İçinde mağazaların', '+' + tl(z.mag)], ['Kazanç (masraflar düşüldü)', '+' + tl(z.tl), 1]]) + (z.dolu ? `<p>Sen yokken en fazla ${z.sinir} saat çalışırlar.</p>` : '') + `<button type="button" class="dugme" data-is="kapat">${ik('oynat')}Devam et</button>`;
    },
    alan(k) {
      const a = M.ALAN[S.alan + 1], az = a && S.kasa < a.bedel;
      return bas('Yerini büyüt', 'Yer açıldıkça daha çok makine sığar') + `<div class="alanlar">${M.ALAN.map((x, i) => `<div class="${i === S.alan ? 'simdi' : i > S.alan + 1 ? 'uzak' : ''}"><img src="${alanResmi(i)}" alt=""><b>${x.ad}</b><small>${x.yer} makine, ${M.EKIP.yer[i]} kişi<br>Kira günde ${tl(x.kira)}</small><strong>${i < S.alan ? 'Geçtin' : i === S.alan ? 'Buradasın' : tl(x.bedel)}</strong></div>`).join('')}</div>`
        + (a ? (doluYer(S) ? '' : `<p>Şu an ${M.ALAN[S.alan].yer - S.yaz.length} makinelik boş yerin var. Önce orayı doldurabilirsin.</p>`) + farukDer(k.far) + `<div class="farsira">${k.far ? '' : farukTus()}<button type="button" class="dugme" data-is="buyut" ${az ? 'disabled' : ''}>${az ? tl(a.bedel - S.kasa) + ' daha lazım' : ik('tamam') + yerAc(S.alan + 1)}</button></div>` : '<p>En büyük atölye senin.</p>');
    },
    vazife(k) {
      if (k.i >= M.isci(S)) return ''; const v = M.vazife(S, k.i), ad = esc(S.calisan[k.i]);
      return bas(ad + ' ne yapsın?', 'İstediğin zaman değiştirirsin') + farukDer(k.far) + Object.entries(M.VAZIFE).map(([g, x]) => { const d = g !== 'makine' && M.gorevli(S, g), dolu = d && d !== k.i; return `<button type="button" class="gorevsec" data-is="vazifesec" data-v="${g}" aria-pressed="${g === v}" ${dolu ? 'disabled' : ''}>${sim(GOREV[g])}<span><b>${x.ad}</b><small>${dolu ? `Bu işi ${esc(S.calisan[d])} yapıyor.` : x.y}</small></span></button>`; }).join('')
        + (v === 'makine' ? '' : `<p>${!M.makineci(S) ? 'Makinelere kimse bakmazsa sorunları sen düzeltirsin.' : ''}</p>`) + `<div class="farsira">${k.far ? '' : farukTus()}<button type="button" class="dugme" data-is="vazifetamam">${ik('tamam')}Tamam</button></div>`;
    },
    donanim: k => bas('Ekipman', 'Bir kere alırsın, etkisi hep sürer') + farukDer(k.far) + Object.entries(M.DONANIM).map(([d, x]) => `<div class="esya alet${S.donanim[d] ? ' senin' : ''}"><svg viewBox="0 0 24 24"><path d="${ALET[d]}"/></svg><div><b>${x.ad}</b><small>${x.y}</small></div>${S.donanim[d] ? '<span>Senin</span>' : `<button type="button" class="dugme" data-is="donal" data-v="${d}" ${S.kasa < x.tl ? 'disabled' : ''}>${tl(x.tl)}</button>`}</div>`).join('') + (k.far || !farukVar() ? '' : `<button type="button" class="satir fsatir" style="margin:8px 0 0" data-is="fsor">${farukYuz('')}<span><b>Faruk’a sor</b><small>Hangisini önce alayım?</small></span></button>`),
    isletme: () => bas('Rakamların', `${M.gun(S)}. gündesin`) + satirlar([['Teslim ettiğin sipariş', sayi(S.bitenIs)], ['Zamanında teslim', '%' + Math.round(M.teslimOrani(S) * 100)], ['Bozulan baskı', sayi(S.bozulan)], ['Bastığın parça', sayi(S.top.adet)], ['Kullandığın filament', kg(S.top.gram)], ['Rafından sattığın', `${sayi(S.raf.satis)} ürün, ${tl(S.raf.ciro)}`], ['Ar-Ge harcaman', tl(S.top.arge || 0)], ['Toplam gelirin', tl(S.top.gelir)], S.rapor && ['Geçen haftanın kârı', tl(M.net(S.rapor.hafta)), 1]]) + (S.rapor ? '<button type="button" class="dugme" data-is="rapor">Son raporu aç</button>' : '<p>Her hafta sonu ayrıntılı rapor gelir.</p>'),
    urun(k) {
      const p = U.bul(S, k.i); if (!p) return ''; const T = U.TUR[p.t], g = U.gunluk(S, p, p.fiyat, true), m = U.maliyet(p.t), rk = U.satan(S, p.t), es = U.eski(S, p) > .1, b = U.yenileBedel(S), yok = !U.plaSec(S, T.tane * T.sigar);
      return bas(T.ad, `${U.ASAMA[U.asama(S)]}, rafta ${sayi(p.stok)}`)
        + `<div class="urunb">${resimU(p.t, p.r)}<div><small>Satış fiyatı</small><div class="ayarla"><button type="button" data-is="ufiyat" data-v="-1" aria-label="Fiyatı düşür">−</button><b>${tl(p.fiyat)}</b><button type="button" data-is="ufiyat" data-v="1" aria-label="Fiyatı artır">+</button></div></div></div>`
        + `<div class="ozet"><div><small>Günde satar</small><b>${g < 10 ? ond(g) : sayi(g)}</b></div><div><small>Tanesinde kâr</small><b>${tl(p.fiyat - m)}</b></div><div><small>Günlük kâr</small><b>${tl(g * (p.fiyat - m))}</b></div></div>`
        + (rk.length ? `<p class="kucuk">Rakiplerde: ${rk.map(i => `${U.RAKIP[i].ad} ${tl(U.rakipFiyat(S, i, p.t))}`).join(', ')}</p>` : '<p class="kucuk">Bunu semtte senden başka satan yok.</p>')
        + (k.far ? farukDer(k.far) + (k.far.f && k.far.f !== p.fiyat ? `<button type="button" class="dugme ikinci" style="margin-bottom:8px" data-is="ufkur" data-v="${k.far.f}">${tl(k.far.f)} yap</button>` : '') : '')
        + `<div class="renkler dokuz">${U.RENK.map(([ad, r], i) => `<button type="button" data-is="urenk" data-v="${i}" aria-label="${ad}" aria-pressed="${p.r === i}"><i style="background:${r}"></i></button>`).join('')}</div>`
        + `<div class="altsira${farukVar() && !k.far ? ' uclu' : ''}">${farukVar() && !k.far ? `<button type="button" class="fsor" data-is="ufaruk" aria-label="Fiyatı Faruk’a sor">${farukYuz('')}</button>` : ''}<button type="button" class="dugme ikinci" data-is="uyenile" data-v="${p.id}" ${S.kasa < b ? 'disabled' : ''}>Yenile, ${tl(b)}</button><button type="button" class="dugme" data-is="urunbas" data-v="${p.id}">${yok ? 'Filament al, bas' : `${T.sigar} tane bas`}</button></div>`
        + `<p class="kucuk">${es ? '<b>Müşteri bu modelden sıkıldı.</b> ' : p.belli ? `<b>${U.TUT[p.tut][1]}.</b> ` : 'Tutup tutmadığı 12 satışta belli olur. '}Yenileyince şansın baştan denenir. <button type="button" class="cikart" data-is="ukaldir" data-v="${p.id}">${k.emin ? 'Emin misin? Kaldır' : 'Raftan kaldır'}</button></p>`;
    },
    yeniurun(k) {
      const A = U.acik(S), T = U.TUR[k.v]; if (!T) return ''; const mo = t => S.raf.moda.sicak.includes(t);
      return bas('Yeni ürün', 'Ne satacaksın?') + `<div class="secim kay urunsec">${A.map(t => `<button type="button" data-is="yusec" data-a="v" data-v="${t}" aria-pressed="${t === k.v}">${resimU(t, k.r)}${U.TUR[t].ad}<small>${mo(t) ? 'Bu hafta moda' : S.raf.moda.soguk === t ? 'Bu hafta az satar' : tl(U.piyasa(S, t)) + ' civarı'}</small></button>`).join('')}</div>`
        + `<h3 class="kucukbas">Rengi</h3><div class="renkler dokuz">${U.RENK.map(([ad, r], i) => `<button type="button" data-is="yusec" data-a="r" data-v="${i}" aria-label="${ad}" aria-pressed="${k.r === i}"><i style="background:${r}"></i></button>`).join('')}</div>`
        + `<p class="kucuk">Tanesi sana ${tl(U.maliyet(k.v))} filament eder, ${tl(U.piyasa(S, k.v))} civarına satılır. Tutup tutmayacağını müşteri söyler.</p><button type="button" class="dugme" data-is="yutamam">${ik('oynat')}Rafa koy ve bas</button>`;
    },
    /* Ar-Ge bitince: yeni model ya da ürünlerin yeni görünüşü */
    gelisti(k) {
      const p = S.raf.L[0], t = p?.t || 'anahtarlik', r = p?.r || 0;
      return CARPI + (k.yeni ? `<h2>Yeni model hazır</h2><div class="gelis">${resimU(k.yeni, S.raf.moda.renk > 6 ? 0 : S.raf.moda.renk)}</div><p><b>${U.TUR[k.yeni].ad}</b> artık senin. Rafına koyup satabilirsin.</p><button type="button" class="dugme" data-is="urunac" data-v="raf">Rafıma git</button>`
        : `<h2>${U.ASAMA[k.asama]}</h2><div class="gelis">${resimU(t, r, k.asama - 1)}<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>${resimU(t, r, k.asama)}</div><p>Ürünlerin güzelleşti. Müşteri artık daha çok ödüyor.</p><button type="button" class="dugme" data-is="kapat">${ik('tamam')}Harika</button>`);
    },
    buyut(k) {   // kesik çizgili alana dokununca çıkan küçük pencere
      const a = M.ALAN[S.alan + 1]; if (!a) return ''; const az = S.kasa < a.bedel;
      return bas(a.ad, `${a.yer} makinelik yer, kira günde ${tl(a.kira)}`, `<b class="ucret">${tl(a.bedel)}</b>`) + farukDer(k.far) + `<div class="farsira">${k.far ? '' : farukTus()}<button type="button" class="dugme" data-is="buyut" ${az ? 'disabled' : ''}>${az ? tl(a.bedel - S.kasa) + ' daha lazım' : ik('tamam') + (S.alan ? 'Atölyeyi aç' : 'Odayı genişlet')}</button></div>`;
    },
    /* Küçük panel: atölye arkada görünür. Filament ve hesap dökümü "Ayrıntı"da açılır. */
    siparis(k) {
      const o = S.sip.find(x => x.id === k.id); if (!o) return ''; let h = bas(esc(kimden(o) || o.ad), `${kimden(o) ? esc(isAdi(o)) : o.adet === 1 ? '1 adet' : o.adet + ' adet'}, ${sayi(o.gram)} g`, `<b class="ucret">${o.veresiye ? 'Veresiye' : tl(M.bedel(o, k.f))}</b>`);
      if (k.y < 0) return h + `<p>${M.buyukIs(o) && !S.yaz.some(y => M.MODELLER[y.m].buyuk) ? 'Bu iş küçük yazıcıya sığmaz. A2L Combo gibi büyük bir yazıcı alınca basabilirsin.' : o.renkli && !S.yaz.some(y => M.MODELLER[y.m].renkli) ? 'Bu iş çok renkli. Combo bir yazıcı alınca basabilirsin.' : !S.yaz.some(y => M.yapabilir(o, y)) ? 'Bu işi basacak makinen devre dışı. Yeniden açarsan basabilirsin.' : 'Uygun yazıcıların sırası dolu. Biri boşalınca tekrar dene.'}</p>`;
      const y = S.yaz[k.y], c = M.hesap(S, o, y, k.h, k.f), eksik = S.fil[k.f] < o.gram, al = Math.ceil((o.gram - S.fil[k.f]) / 1000), F = M.FILAMENT[k.f], z = c.riskler, brm = M.birim(o, k.f);
      if (S.yaz.length > 1) h += `<div class="secim kay">${S.yaz.map((q, i) => { const uy = M.yapabilir(o, q), dolu = q.is && q.sira.length >= M.siraYer(S); return `<button type="button" data-is="k" data-a="y" data-v="${i}" aria-pressed="${i === k.y}" ${uy && !dolu ? '' : 'disabled style="opacity:.55"'}>${esc(M.MODELLER[q.m].ad)}<small>${!uy ? q.kapali ? 'Kapalı' : (M.buyukIs(o) ? 'Küçük' : 'Tek renk') : dolu ? 'Sıra dolu' : q.is ? 'Sıra ' + (q.sira.length + 1) : 'Boşta'}</small></button>`; }).join('')}</div>`;
      h += `<div class="secim">${Object.entries(M.HIZLAR).map(([a, b]) => `<button type="button" data-is="k" data-a="h" data-v="${a}" aria-pressed="${a === k.h}">${b.ad}</button>`).join('')}</div>`;
      h += `<div class="ozet"><div><small>Başarı</small><b>%${c.sans}</b></div><div><small>${c.bekle > 0 ? 'Sıra + baskı' : 'Baskı'}</small><b>${sure(c.bekle + c.sure)}</b></div><div><small>Kâr</small><b>${tl(c.kar)}</b></div></div>`;
      if (!c.gec) { const oz = M.ozenli(o), s = k.h === 'yavas' ? oz ? ['iyi', 'Özenli iş: Yavaş basınca müşteri %12 fazla öder.'] : 0 : k.h === 'hizli' ? oz ? ['gec', 'Bu iş özen ister: Hızlı basarsan %25 az öder, puanın da düşer.'] : o.acele ? ['iyi', 'Erken teslim primi: %10 fazla öder.'] : ['gec', 'Hızlı baskı biraz pürüzlü çıkar, %8 az öder.'] : 0; if (s) h += `<p class="${s[0]}">${s[1]}</p>`; }
      if (k.paz) h += `<p class="${k.paz.fark ? 'iyi' : 'gec'}">${PAZSOZ(k.paz)}</p>`; else if (o.marka && !o.paz) h += k.pz ? pazarTus(o.marka, 'sippaz') : `<button type="button" class="dugme ikinci pazac" data-is="pazac">Fiyatta pazarlık et</button>`;
      if (c.gec) h += `<p class="gec">${c.bekle > 0 ? 'Sıra uzun, geç kalır: yarı ücret. Boş makine seç.' : 'Bu hızla geç kalır: yarı ücret.'}</p>`;
      if (o.sinif && F.fiyat < M.SINIF[o.sinif - 1].sinir) h += `<p class="iyi">${M.SINIF[o.sinif].ad} iş: Daha iyi filamentle basarsan gramına ${kurus(3 * M.SINIF[o.sinif].sinir / 1000)}’ye kadar öder.</p>`;
      if (k.ac) {
        h += `<div class="dokum"><p class="soz">“${esc(o.soz)}”</p>`;
        const u = M.uygunFil(o).filter(f => f === k.f || S.fil[f] > 0); h += `<div class="secim kay">${u.map(f => `<button type="button" data-is="k" data-a="f" data-v="${f}" aria-pressed="${f === k.f}">${M.FILAMENT[f].ad}<small>${kg(S.fil[f])} var</small></button>`).join('')}<button type="button" data-is="filgit" data-v="${o.tur}">Başka filament<small>${M.uygunFil(o).filter(f => !M.FILAMENT[f].eski).length} çeşit ${o.tur}</small></button></div><p>${esc(F.ad)}: ${etki(F)}.${brm < 3 * F.fiyat / 1000 ? ` Bu iş ${M.SINIF[o.sinif || 0].ad.toLowerCase()}, müşteri filamentin tamamını ödemez.` : ''}</p>`;
        h += `<div class="ikili">${satirlar([z.zor && [zorluk(o) === 'zor' ? 'Zor model' : 'Normal model', '−' + z.zor], ['Yazıcı', '−' + z.yazici], z.hiz && ['Hız', '−' + z.hiz], z.asinma && ['Aşınma', '−' + z.asinma], z.bonus && ['Filament', (z.bonus > 0 ? '+' : '−') + Math.abs(z.bonus)], z.zorluk && [M.ZORLUK[S.zorluk].ad + ' oyun', (z.zorluk > 0 ? '+' : '−') + Math.abs(z.zorluk)], z.kurutucu && ['Kurutucu', '+' + z.kurutucu], z.malzeme && ['Malzemeci', '+' + z.malzeme], z.serkan && ['Ekip desteği', '+' + z.serkan]])}${satirlar([['Baskı', sure(c.sure)], c.bekle > 0 && ['Sıra bekler', sure(c.bekle)], ['Teslim süresi', sure(o.teslim)]])}</div>`;
        const ham = Math.round(o.gram * brm), acl = o.acele ? Math.round(ham * M.ACELE) : 0, frk = c.ucret - ham - acl, yari = c.gec ? c.ucret + c.bahsis - c.gelir : 0;
        h += satirlar([[`${o.tane} g × ${o.adet} adet`, sayi(o.gram) + ' g'], [`${sayi(o.gram)} g × ${kurus(brm)}`, tl(ham)], acl > 0 && ['Acele farkı', '+' + tl(acl)], Math.abs(frk) > 1 && [o.veresiye ? 'Veresiye, haftaya ödenecek' : frk < 0 ? 'İndirim' : 'Özel iş farkı', (frk < 0 ? '−' : '+') + tl(Math.abs(frk))], c.bahsis && [c.bahsis > 0 ? k.h === 'hizli' ? 'Erken teslim primi' : 'Özen farkı' : 'Hızlı baskı kesintisi', (c.bahsis > 0 ? '+' : '−') + tl(Math.abs(c.bahsis))], yari > 0 && ['Geç teslim kesintisi', '−' + tl(yari)], ['Kazanç', tl(c.gelir), 1], [`Filament (${sayi(o.gram)} g × ${kurus(M.filFiyat(S, k.f) / 1000)})`, '−' + tl(c.filTL)], ['Elektrik (faturaya yazılır)', '−' + tl(c.elek)], ['Kâr', tl(c.kar), 1]]);
        h += '</div>';
      }
      const tus = eksik ? `<button type="button" class="dugme" data-is="albasla" data-n="${al}" ${S.kasa < M.filFiyat(S, k.f) * al ? 'disabled' : ''}>${S.kasa < M.filFiyat(S, k.f) * al ? 'Para yetmiyor' : `${al} kg al, ${tl(M.filFiyat(S, k.f) * al)}, bas`}</button>` : `<button type="button" class="dugme" data-is="basla">${ik('oynat')}${y.is ? 'Sıraya ekle' : 'Baskıyı başlat'}</button>`;
      h += farukDer(k.far, k.far?.kur && (k.far.kur.y !== k.y || k.far.kur.h !== k.h || k.far.kur.f !== k.f) ? '<button type="button" class="dugme ikinci" style="margin-bottom:8px" data-is="fkur">Dediği gibi ayarla</button>' : '');
      return h + `<div class="altsira${farukVar() && !k.far ? ' uclu' : ''}">${k.far ? '' : farukTus()}<button type="button" class="dugme ikinci" data-is="ayrinti" aria-expanded="${!!k.ac}">${k.ac ? 'Gizle' : 'Ayrıntı'}</button>${tus}</div>`;
    },
    makine(k) {
      const y = S.yaz[k.i]; if (!y) return ''; const m = M.MODELLER[y.m], is = y.is; let h = bas(esc(m.ad), is ? esc(isAdi(is.o)) + (kimden(is.o) ? ', ' + esc(kimden(is.o)) : is.o.urun ? ', kendi ürünün' : '') : 'Şu an boşta');
      if (is) {
        const p = Math.floor((1 - is.kalan / is.sure) * 100), s = is.sorun && M.SORUNLAR[is.sorun]; h += `<div class="cubuk gri"><i style="width:${p}%"></i></div>`;
        if (s) h += `<p>${s.metin}</p>` + satirlar([['Masraf', s.tl ? tl(s.tl) : 'Yok'], ['Gecikme', '1 saat'], ['Teslim süresi', 'Sen düzeltene kadar durdu']]) + `<button type="button" class="dugme" data-is="duzelt" data-v="${k.i}">${s.dugme}</button>`;
        else if (is.bozuk) { const az = S.fil[is.fil] < is.o.gram, al = Math.ceil((is.o.gram - S.fil[is.fil]) / 1000), f = M.filFiyat(S, is.fil) * al; h += `<p>Baskı %${p} olunca spagettiye döndü. Filament çöpe gitti, baştan basman gerekiyor.</p>` + satirlar([['Gereken filament', is.o.gram + ' g'], !is.o.urun && ['Teslime', sure(is.o.son - S.t)]]) + `<button type="button" class="dugme" data-is="tekrar" data-v="${k.i}" data-n="${az ? al : 0}" ${az && S.kasa < f ? 'disabled' : ''}>${ik('geri')}${az ? `${al} kg al, ${tl(f)}, baştan bas` : 'Baştan bas'}</button>${S.deneme ? '' : elTus('Kaldığı yerden sürdür', L.ANLIK.kurtar, 'elkurtar', k.i)}<button type="button" class="dugme ikinci" style="margin-top:8px" data-is="iptal" data-v="${k.i}">${is.o.urun ? 'Baskıdan vazgeç' : 'Siparişi iptal et, puan düşer'}</button>`; }
        else h += satirlar(is.o.urun ? [['İlerleme', '%' + p], ['Kalan baskı', sure(is.kalan)], ['Bitince', 'Rafına konur'], ['Raf değeri', tl(is.o.ucret)]] : [['İlerleme', '%' + p], ['Kalan baskı', sure(is.kalan)], ['Teslime', sure(is.o.son - S.t)], ['Ücret', tl(is.o.ucret)]]) + (S.deneme ? '' : elTus('Hemen bitir', M.bitirBedel(is), 'elbitir', k.i));
        { const g = !S.deneme && M.gecikecek(S, k.i); if (g) h += `<p class="gec">${esc(kimden(g.q.o) || g.q.o.ad)} siparişi yetişmeyecek, yarı ücret alırsın.</p>` + elTus('Ek süre iste', L.ANLIK.sure, 'elsure', k.i); }
      }
      if (y.sira.length) h += '<h3>Sırada</h3>' + y.sira.map((q, n) => `<div class="satir" style="background:var(--gri)"><h3>${esc(kimden(q.o) || q.o.ad)}</h3><button type="button" data-is="cikar" data-v="${k.i}" data-n="${n}" style="min-height:44px;font-weight:700;color:var(--mavi)">Sıradan çıkar</button></div>`).join('');
      h += satirlar([['Bakımdan beri', Math.round(y.saat) + ' saat'], ['Hata payı', '%' + m.hata]]); { const b = M.bakimci(S, +k.i), n = M.bakimSaat(S); if (y.kapali) h += `<p>${is ? 'Devre dışı: Bu baskıdan sonra yeni iş almaz.' : 'Devre dışı: Yeni iş almaz.'}</p>`; else if (b >= 0) h += `<p>${y.saat <= n ? `Bakımını ${n} saat dolunca ${esc(S.calisan[b])} yapar.` : S.kasa < M.BAKIM + 300 ? 'Bakım zamanı geldi ama kasada para az.' : `Baskı bitince bakımını ${esc(S.calisan[b])} yapacak.`}</p>`; else if (y.saat > n) h += `<p>${n} saat geçti, bakım yapmazsan hata ihtimali artar.</p>`; }
      if (S.yaz.length > 1 && !S.deneme) h += `<button type="button" class="dugme ikinci" style="margin-bottom:8px" data-is="devre" data-v="${k.i}">${y.kapali ? 'Yeniden aç' : 'Devre dışı bırak'}</button>`;
      if (S.yaz.length < 2) h += '<p>Tek makineni satamazsın, önce bir tane daha al.</p>'; else if (k.sat && (is || y.sira.length)) h += `<p><b>${is ? is.o.urun ? 'Şimdi satarsan bu baskı yarım kalır.' : 'Şimdi satarsan bu baskı yarım kalır, siparişi listeye döner.' : 'Sıradaki işler listeye döner.'}</b></p>`;
      return h + `<div class="yan"><button type="button" class="dugme ikinci" data-is="bakim" data-v="${k.i}" ${y.saat < 10 || S.kasa < M.BAKIM ? 'disabled' : ''}>Bakım, ${tl(M.BAKIM)}</button><button type="button" class="dugme ikinci" data-is="${k.sat ? 'sat' : 'satsor'}" data-v="${k.i}" ${S.yaz.length < 2 ? 'disabled' : ''}>${k.sat ? 'Eminim, sat' : 'Sat, ' + tl(M.satisFiyati(y))}</button></div>`;
    },
    yazici(k) {
      const m = M.MODELLER[k.m], yer = S.yaz.length < M.ALAN[S.alan].yer, f = M.yaziciFiyat(S, k.m), para = S.kasa >= f;
      return bas(m.ad, m.marka === 'Diğer' ? '' : m.marka) + satirlar([['Fiyat', fiyatYaz(m)], ['Hata payı', '%' + m.hata], ['10 saatlik iş', sure(10 * m.sure)], ['Çok renkli iş', m.renkli ? 'Basar' : 'Basamaz'], ['Büyük iş (kask)', m.buyuk ? 'Basar' : 'Basamaz'], ['Kasanda', tl(S.kasa), 1]]) + farukDer(k.far, k.far?.git?.[1] === 'yaziciya-bak' ? farukGit(k.far.git, ' ikinci') : '') + `<div class="farsira">${k.far ? '' : farukTus()}<button type="button" class="dugme" data-is="satinal" data-v="${k.m}" ${yer && para ? '' : 'disabled'}>${!yer ? 'Yer yok, önce alanını büyüt' : para ? ik('tamam') + 'Satın al' : tl(f - S.kasa) + ' eksik'}</button></div>`;
    },
    cagri() {
      const o = S.cagri?.o; if (!o) return ''; const g = S.gec[o.marka] || 0, z = S.marka[o.marka] || 0;
      return bas(esc(o.marka), 'Telefonda, eski müşterin') + `<p class="soz">“${z >= g ? 'Geçen siparişi zamanında yetiştirmiştiniz, çok memnun kaldık.' : 'Geçen sefer geciktiniz ama bir şans daha verelim.'} ${o.adet} adet ${esc(o.ad)} lazım.”</p>` + satirlar([[`${o.tane} g × ${o.adet} adet`, sayi(o.gram) + ' g ' + o.tur + (o.renkli ? ', renkli' : '')], ['Kazanç', tl(M.bedel(o, M.varsayilanFil(S, o)))], ['Teslim süresi', sure(o.teslim)]]) + `<button type="button" class="dugme" data-is="cagri-al">${ik('tamam')}Siparişi al</button><button type="button" class="dugme ikinci" style="margin-top:8px" data-is="cagri-red">${ik('kapat')}Bu sefer alamam</button>`;
    },
    kredi(k) {
      const b = M.krediBorc(S), t = M.krediTeklif(S), acik = M.krediAcik(S), son = M.KREDI.basamak[t.n + 1], alt = `<p class="kucuk">Taksiti ödeyemezsen gecikme parası eklenir, puanın düşer. Üst üste ${M.KREDI.kacan} taksit kaçarsa banka bir yazıcını alır, son yazıcına dokunmaz.</p>`;
      if (b) return bas('Kredi borcun', `${b.kalanTaksit} taksit kaldı`, `<b class="ucret">${tl(b.toplam)}</b>`) + (b.kacan ? `<p class="gec">Üst üste ${b.kacan} taksit kaçtı. ${M.KREDI.kacan} olursa banka yazıcı alır.</p>` : '')
        + satirlar([['Sıradaki taksit', tl(b.taksit)], b.ceza > 0 && ['İçindeki gecikme parası', tl(b.ceza)], ['Ne zaman', vadeYaz(b)], ['Kasanda', tl(S.kasa)], ['Şimdi kapatırsan', tl(b.kapat), 1], ['Kurtulduğun faiz', tl(b.faiz)]]) + farukDer(k.far)
        + `<div class="farsira">${k.far ? '' : farukTus()}<button type="button" class="dugme" data-is="kredikapat" ${S.kasa < b.kapat ? 'disabled' : ''}>${S.kasa < b.kapat ? tl(b.kapat - S.kasa) + ' eksik' : ik('tamam') + 'Borcu kapat'}</button></div>` + alt;
      return bas('Girişimci kredisi', t.n ? `${t.n + 1}. kredin` : 'İlk kredin', `<b class="ucret">${tl(t.tl)}</b>`)
        + satirlar([['Haftalık taksit', tl(t.taksit)], ['Süre', t.hafta + ' hafta'], ['Faiz', tl(t.toplam - t.tl)], ['Toplam geri ödeme', tl(t.toplam), 1]]) + farukDer(k.far)
        + `<div class="farsira">${k.far ? '' : farukTus()}<button type="button" class="dugme" data-is="kredial" ${acik ? '' : 'disabled'}>${acik ? ik('tamam') + (k.emin ? 'Eminim, çek' : 'Krediyi çek') : `${M.KREDI.gun}. günde açılır`}</button></div>`
        + (acik ? '' : `<p class="kucuk">${M.KREDI.gun}. günü geçmen ve ${M.KREDI.is} sipariş teslim etmen gerekiyor.</p>`) + alt + (son ? `<p class="kucuk">Borcunu düzgün bitirirsen sıradaki kredin ${tl(son.tl)} olur.</p>` : '');
    },
    /* Faruk’a danış: konu seçilir, cevabı o anki duruma göre verir */
    faruk(k) {
      const p = H.kisi(S, 'faruk'), c = k.c;
      return `<header class="konusan">${yuz(p)}<div><h2 id="kartbaslik">Faruk</h2><p style="margin:0">${p.kim}</p></div><button type="button" data-is="kapat" aria-label="Kapat">${X}</button></header>`
        + (c ? `${k.soru ? `<p class="fsoru">${k.soru}</p>` : ''}${c.k ? `<b class="k-${c.k}">${Faruk.KARAR[c.k]}</b>` : ''}<p class="soz">“${esc(c.y)}”</p>${farukGit(c.git)}${c.git2 ? farukGit(c.git2, ' ikinci') : ''}<h3 class="kucukbas">Başka ne soracaksın?</h3>` : `<p class="soz">“${esc(k.selam)}”</p>`)
        + `<div class="konular">${Faruk.KONU.map(([v, t]) => `<button type="button" data-is="fkonu" data-v="${v}" aria-pressed="${v === k.konu}">${t}</button>`).join('')}</div>`;
    },
    izin() {   // kız/erkek arkadaş bugün yok
      if (!S.izin) return ''; const p = H.kisi(S, 'sevgili'), z = M.IZIN[S.izin.n];
      return `<header class="konusan">${yuz(p)}<div><h2 id="kartbaslik">${esc(p.ad)} bugün yok</h2><p style="margin:0">${p.kim}</p></div><button type="button" data-is="kapat" aria-label="Kapat">${X}</button></header><p><b>Bugün ${kucuk(p.kim)} ${z.ne}, siparişlere sen bakacaksın.</b></p><p class="soz">${z.soz}</p><p>Yarın sabah dönünce siparişleri yeniden kendisi alacak.</p><button type="button" class="dugme" data-is="izintamam">${ik('tamam')}Bugün bende</button>`;
    },
    vekil() {
      const V = S.vekil, ad = esc(S.calisan[0]);
      return bas('Siparişleri kim alsın?') + salter('vekilac', V.acik, '', ad + ' alıyor', 'Sen alıyorsun')
        + (V.acik ? `<h3 class="kucukbas">Hangisinden başlasın?</h3><div class="secim">${Object.entries(M.TARZ).map(([t, x]) => `<button type="button" data-is="vekiltarz" data-v="${t}" aria-pressed="${V.tarz === t}">${x}</button>`).join('')}</div>` : '')
        + (V.acik && V.eksik ? `<p><b>${V.eksik} filament bitti.</b> Alırsan kaldığı yerden devam eder.</p><button type="button" class="dugme ikinci" data-is="ipsek" data-v="filament">Filamentlere git</button>` : '')
        + satirlar([[`${ad} alır`, 'Sıradan işler'], ['Sana kalır', 'Marka, zor ve özel işler'], ['Kaliteli ve premium', 'Önce 1 gün sana ayırır'], ['Makine başına', 'En çok 1 iş bekletir']])
        + `<p>Hep normal hızda ve standart filamentle basar. Kaliteli ve premium işi sen iyi filamentle basarsan çok daha fazla kazanırsın.</p>`;
    },
    calisan(k) {
      const n = M.isci(S), a = n < M.EKIP.yer[S.alan] && H.aday(S), para = S.kasa >= M.EKIP.bedel;
      return bas('Ekibin', `Kişi başı haftada ${tl(M.maasi(S))}${M.gun(S) <= M.UCRETSIZ ? `. ${esc(S.calisan[0])} ilk ay para istemiyor` : ''}`) + S.calisan.map((ad, i) => `<label>${S.kisi[i].rol}<input id="ad${i}" maxlength="12" autocomplete="off" value="${esc(ad)}"></label>${i ? `<p class="kisialt"><button type="button" class="gorevi" data-is="vazifeler" data-v="${i}">${sim(GOREV[M.vazife(S, i)])}<span><b>${M.VAZIFE[M.vazife(S, i)].hal}</b><small>Görevini değiştir</small></span></button><button type="button" class="cikart" data-is="cikart" data-v="${i}">${k.cik === i ? 'Emin misin? Çıkar' : 'İşten çıkar'}</button></p>` : ''}`).join('')
        + (a ? `<div class="aday"><div class="konusan">${yuz({ ...a, ust: '#F0A233', tur: 'kap' })}<div><h3>${esc(a.ad)}</h3><p>${a.rol}</p></div></div><p>${a.soz} Ne yapacağını sen seçersin: Makinelere bakar, sipariş alır, malzeme alır ya da paketler. <b>Bir kere ${tl(M.EKIP.bedel)}, sonra haftalık maaş.</b></p>${farukDer(k.far)}<div class="yan">${k.far ? '' : farukTus()}<button type="button" class="dugme" data-is="iseal" ${para ? '' : 'disabled'}>${para ? 'İşe al' : 'Paran yetmiyor'}</button><button type="button" class="dugme ikinci" data-is="baskaaday">Başkası</button></div></div>` : `<p>${S.alan < 3 ? 'Yerini büyütünce bir kişi daha alabilirsin.' : 'Ekibin tamam.'}</p>`)
        + salter('geceoto', S.geceOto, '', 'Gece boş makineye iş konur', 'Gece boş makine bekler', 'style="margin-bottom:8px"')
        + (S.vekil.var ? `<button type="button" class="dugme ikinci" style="margin-bottom:8px" data-is="vekil">${S.izin ? 'Bugün siparişlere sen bakıyorsun' : S.vekil.acik ? `Siparişleri ${esc(S.calisan[0])} alıyor` : 'Siparişleri sen alıyorsun'}</button>` : '')
        + (M.makineci(S) && !S.vekil.acik && !M.gorevli(S, 'siparis') ? salter('oto', S.oto, '', 'İşi çalışanlar başlatıyor', 'İşi sen başlatıyorsun', 'style="margin-bottom:8px"') : '')
        + `<button type="button" class="dugme ikinci" data-is="adkaydet">${ik('tamam')}Kaydet</button>`;
    },
    menu: () => bas('Oyun durdu', kayitVar ? 'Oyunun kendiliğinden kaydediliyor' : 'Bu tarayıcı kayıt tutmuyor') + `<button type="button" class="dugme" data-is="kapat">${ik('oynat')}Devam et</button>${nobetVar() ? `<p style="margin:8px 0 0">${esc(S.calisan[0])} bu gece nöbette, oyunu kapatabilirsin.</p>` : nobetZamani() ? `<button type="button" class="dugme ikinci" style="margin-top:8px" data-is="nobet">${ik('yildiz')}Gece nöbeti ver</button>` : ''}<button type="button" class="dugme ikinci" style="margin-top:8px" data-is="yedekle" ${bosYuva() ? '' : 'disabled'}>${ik('tamam')}Kopyasını kaydet</button><p style="margin:4px 0 8px">${bosYuva() ? `Şu anki hâli ayrı bir oyun olarak saklanır. ${YUVA.length - dolu()} boş yerin var.` : `${YUVA.length} yerin de dolu. Kayıtlı oyunlardan birini silip yer açabilirsin.`}</p>${salter('ses', ayar.ses, 'nota', 'Oyun sesi açık', 'Oyun sesi kapalı')}${salter('tus', ayar.tus, 'nota', 'Buton sesi açık', 'Buton sesi kapalı', 'style="margin-top:8px"')}${salter('ipuclari', ayar.ipacik, 'soru', 'İpucu tuşu açık', 'İpucu tuşu kapalı', 'style="margin-top:8px"')}${muzikSatir('acik')}<button type="button" class="dugme ikinci" style="margin-top:8px" data-is="susle">${ik('yildiz')}Karakter ve atölye</button><button type="button" class="dugme ikinci" style="margin-top:8px" data-is="zorluk">${ik('yildiz')}Zorluk: ${M.ZORLUK[S.zorluk].ad}</button><button type="button" class="dugme ikinci" style="margin-top:8px" data-is="anamenu">${ik('geri')}Ana menü</button>`,
    zafer: () => bas('İlk mağazan açıldı!') + `<p class="soz">${esc(H.final(S))}</p><p>Küçük bir odada tek yazıcıyla başladın, ${M.gun(S)}. günde mağaza sahibi oldun. Şimdi sırada şehir var: Dokuz semt daha seni bekliyor.</p>` + satirlar([['Teslim edilen sipariş', S.bitenIs], ['Toplam gelir', tl(S.kazanc)], ['Düzeltilen sorun', S.sorunSay], ['Bozulan baskı', S.bozulan], ['Müşteri puanı', ond(S.puan) + ' / 5']]) + `<button type="button" class="dugme" data-is="dukkan" data-v="0">${ik('oynat')}Müdürünü seç</button>`,
  };
  /* Elmas penceresi: kazan, harca, sahte market */
  const elSatir = (ad, alt, sag) => `<div class="esya"><div><b>${ad}</b><small>${alt}</small></div>${sag}</div>`, elAl = (n, is, v, no = 0) => `<button type="button" class="dugme" data-is="${is}" data-v="${v}" ${E.n < n || no ? 'disabled' : ''}>${TAS}${n}</button>`, art = n => `<span class="art">${TAS}+${n}</span>`;
  const lira = n => n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' TL';
  KART.elmas = k => {
    const gunSatir = (OD.A.giris.acik ? elSatir('Günün hediyesi', OD.girisVar(E, S) ? 'Bugünkü hediyen seni bekliyor.' : S.bitenIs < OD.A.giris.enAz ? 'İlk siparişini teslim edince başlar.' : 'Bugünkünü aldın, yarın yenisi gelir.', `<button type="button" class="dugme${OD.girisVar(E, S) ? '' : ' ikinci'}" data-is="gunhediye">${OD.girisVar(E, S) ? 'Al' : 'Bak'}</button>`) : '');
    const s = k.s || 'kazan', rk = L.reklamKalan(E), W = L.KAZAN, ek = etkinMi(), T = [['kazan', 'Kazan'], ['harca', 'Harca'], ['market', 'Market']];
    return bas('Elmas', '', `<b class="ucret elm">${TAS}${sayi(E.n)}</b>`) + `<div class="secim">${T.map(([v, t]) => `<button type="button" data-is="elsek" data-v="${v}" aria-pressed="${v === s}">${t}</button>`).join('')}</div>` + {
      kazan: () => (OD.girisVar(E, S) ? gunSatir : '') + elSatir('Reklam izle', `${L.REKLAM_SN} saniye, istediğin an kapat. Bugün ${rk} hakkın kaldı.`, `<button type="button" class="dugme" data-is="reklam" ${rk ? '' : 'disabled'}>${TAS}+${W.reklam}</button>`)
        + elSatir('Erken teslim', 'Sürenin yarısı dolmadan ver. Oyunda her gün bir kere.', art(W.erken)) + elSatir('Zor iş', 'Figür, oto parçası ya da kaskı bozmadan bitir.', art(W.zor))
        + elSatir(`${W.seriBoy} iş üst üste zamanında`, `Şu an ${E.seri} / ${W.seriBoy}. Geç kalırsan baştan başlar.`, art(W.seri)) + elSatir('Haftanın görevi', S.gorev && !S.gorev.bitti ? esc(H.gorevYazi(S.gorev)) : 'Her hafta yeni bir görev gelir.', art(W.gorev))
        + elSatir('İlk kez', [['yazici', '2. yazıcı'], ['calisan', 'ilk çalışan'], ['oda', 'geniş oda'], ['puan', '4,5 puan']].map(([a, t]) => E.ilk[a] ? `<s>${t}</s>` : t).join(', '), art(W.ilk))
        + (OD.girisVar(E, S) ? '' : gunSatir) + '<p class="kucuk">Elmasla bitirdiğin iş, erken ya da zor iş sayılmaz.</p>',
      harca: () => '<h3 class="kucukbas">Kalıcı, bir kere alırsın</h3>' + Object.entries(L.GUC).map(([g, [ad, f, y]]) => elSatir(ad, y, E.guc[g] ? '<span>Senin</span>' : elAl(f, 'elguc', g))).join('')
        + '<h3 class="kucukbas">Anlık yardım</h3>' + elSatir('Reklam ver', ek ? 'Şu an zaten çok sipariş geliyor.' : '2 gün boyunca daha çok sipariş gelir.', elAl(L.ANLIK.tanit, 'eltanit', '', ek)) + elSatir('Siparişleri yenile', 'Bekleyen sıradan siparişler yenileriyle değişir.', elAl(L.ANLIK.yenile, 'elyenile', ''))
        + elSatir('Kasaya 300 TL', S.kasa >= 1000 ? 'Kasan 1.000 TL’nin altına düşünce açılır.' : tlVar() ? 'Haftada bir kere.' : 'Bu hafta aldın, haftaya yine açılır.', elAl(L.ANLIK.tl, 'eltl', '', !tlVar()))
        + '<p class="kucuk">Baskıyı hemen bitirmek, bozulanı kurtarmak ve ek süre istemek için makineye dokun.</p><h3 class="kucukbas">Özel</h3>'
        + Object.entries(L.OZEL).map(([z, x]) => { const e = x.esya && K.ESYA[x.esya], al = e ? E.esya[x.esya] : E.giy.includes(x.giy); return elSatir(e ? e[0] : K.GIY[x.giy][0], e ? e[2] : 'Yeni oyunda da dolabında kalır.', al ? '<span>Senin</span>' : elAl(x.el, 'elozel', z)).replace('<div class="esya">', e ? '<div class="esya">' : `<div class="esya"><img src="${Cizim.boydan(K.gorunus({ ...(S.ben || K.BEN), giy: x.giy }))}" alt="">`); }).join(''),
      market: () => `<p class="sahte">Deneme marketi. Buradaki para sahte, senden gerçek para çekilmez.</p><div class="cuzdan"><span>Bu haftaki sahte bütçen</span><b>${lira(L.cuzdan(E))}</b></div>`
        + L.PAKET.map((p, i) => elSatir(p.ad, `${p.el} elmas`, `<button type="button" class="dugme" data-is="paket" data-v="${i}" ${L.cuzdan(E) < p.tl ? 'disabled' : ''}>${lira(p.tl)}</button>`)).join('') + '<button type="button" class="dugme ikinci" style="margin-top:8px" data-is="kazanc">Yayında olsa ne kazanırdık?</button>',
    }[s]();
  };
  const etkinMi = () => !!M.etkin(S);
  KART.paket = k => { const p = L.PAKET[k.i]; return bas(p.ad, `${p.el} elmas`, `<b class="ucret">${lira(p.tl)}</b>`) + `<p class="sahte">Bu bir deneme, gerçek para çekilmez. Kart ya da şifre istemez.</p>` + satirlar([['Sahte bütçen', lira(L.cuzdan(E))], ['Alınca kalan', lira(L.cuzdan(E) - p.tl), 1]]) + `<button type="button" class="dugme" data-is="paketal">${ik('tamam')}Sahte parayla al</button>`; };
  /* Sahte reklam: uydurma ürünler. Çarpı ilk andan açık; 3 saniye dolunca elmas verir ve kendisi kapanır. */
  const REKLAM = [['Dolanmaz Filament', 'Makaran uslu dursun.', '#235691'], ['Çıt Çay Makinesi', 'Baskı bitmeden demlenir.', '#8A4B00'], ['Kırlent Koltuk', 'Baskı beklerken otur.', '#1F7A48']];
  KART.reklam = k => { const [a, b, c] = REKLAM[k.r]; return `<div class="ipust"><h2 id="kartbaslik">Sahte reklam</h2><button type="button" class="ipok" data-is="kapat" aria-label="Reklamı kapat"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></div><div class="rekalan" style="background:${c}"><strong>${a}</strong><span>${b}</span></div><div class="reksure"><u style="animation-duration:${L.REKLAM_SN}s"></u></div><small>${L.REKLAM_SN} saniye beklersen ${L.KAZAN.reklam} elmas senin</small>`; };
  KART.kazanc = () => {
    const a = L.kazanc(E.satis, E.izle), b = L.kazanc(E.satis * 30, E.izle * 1000), t = x => satirlar([['Satış', lira(x.satis)], ['Vergi (KDV)', '−' + lira(x.kdv)], ['Apple’ın payı (%15)', '−' + lira(x.apple)], ['Reklam geliri', '+' + lira(x.rek)], ['Bize kalan', lira(x.bize), 1]]);
    return bas('Yayında olsa', `${E.adet} sahte alışveriş, ${E.izle} reklam`) + '<h3 class="kucukbas">Sadece senden</h3>' + t(a) + '<h3 class="kucukbas">Senin gibi 1.000 kişi oynasa</h3>' + t(b) + `<p class="kucuk">Tahmin: 1.000 kişiden 30’u senin kadar alışveriş yapar, hepsi senin kadar reklam izler, bir izleme ${Math.round(L.REKLAM_TL * 100)} kuruş getirir. Gerçek rakamlar farklı çıkabilir.</p>${E.satis || E.izle ? '' : '<p class="kucuk">Marketten bir şey al ya da reklam izle, rakamlar dolsun.</p>'}`;
  };
  /* Hafta / ay sonu raporu */
  function yorum(d, r) {
    const dolu = d.yer ? d.calis / d.yer : 0;
    if (!d.is) return 'Bu dönem hiç teslimat yok. Makineyi boş bırakma, sıraya da iş koy.';
    if (d.gec / d.is > .2) return `${d.gec} sipariş geç gitti ve yarı ücret aldın. Acele işleri önce bas.`;
    if (d.cop > d.gelir * .08) return `Bozulan baskılar ${tl(d.cop)} filamenti çöpe attı. Zor işleri yavaş bas, bakımı aksatma.`;
    if (dolu < .5) return `Makinelerin zamanın %${Math.round((1 - dolu) * 100)} kadarında boş durdu. Sıraya daha çok iş ekle.`;
    const sabit = d.kira + d.elektrik + (d.maas || 0);
    if (sabit > d.gelir * .5) return `Kazancının %${Math.round(sabit / d.gelir * 100)} kadarı kira, maaş ve elektriğe gitti. Boş yerin varsa yeni makine al, aynı masrafla daha çok iş çevir.`;
    return S.yaz.length >= M.ALAN[S.alan].yer ? 'İşler iyi, makinelerin dolu. Sırada alanını büyütmek var.' : 'İşler iyi, makinelerin dolu. Yeni bir yazıcı kendini çıkarır.';
  }
  const eksi = n => Math.round(n) ? '−' + tl(n) : tl(0);
  const krediSonuc = k => !k ? '' : k.tip === 'odendi' ? `<p>Kredi taksitin ödendi: ${tl(k.tl)}. ${k.kalan} taksit kaldı.</p>` : k.tip === 'bitti' ? '<p><b>Kredi borcun bitti!</b> Yeni bir kredi çekebilirsin.</p>'
    : k.tip === 'kacti' ? `<p class="gec">Kasan yetmedi, ${tl(k.tl)} taksit ödenmedi. ${tl(k.ceza)} gecikme parası eklendi, puanın düştü.</p>` : `<p class="gec">Üst üste ${M.KREDI.kacan} taksit kaçtı. Banka ${esc(M.MODELLER[k.m].ad)} yazıcını aldı, ${tl(k.deger)} borcundan düştü.${k.artan ? ` Artan ${tl(k.artan)} kasana girdi.` : ''}</p>`;
  KART.rapor = k => {
    const r = S.rapor; if (!r) return ''; const ay = k.ay && r.aylik, d = ay ? r.aylik : r.hafta, n = M.net(d), zarar = d.cop + d.bakim, fark = !ay && r.onceki != null ? n - r.onceki : null;
    return bas(ay ? `${r.ay}. ay bitti` : `${r.no}. hafta bitti`, `${d.is} sipariş, ${sayi(d.adet)} ürün, ${sayi(d.gram)} g baskı`)
      + (r.aylik ? `<div class="secim"><button type="button" data-is="raporsec" data-v="0" aria-pressed="${!ay}">Hafta</button><button type="button" data-is="raporsec" data-v="1" aria-pressed="${!!ay}">Ay</button></div>` : '')
      + `<div class="sans net${n < 0 ? ' eksi' : ''}"><span>${n < 0 ? 'Net zarar' : 'Net kâr'}${fark != null ? `<br><small>Geçen haftadan ${tl(Math.abs(fark))} ${fark < 0 ? 'az' : 'fazla'}</small>` : ''}</span><b>${tl(Math.abs(n))}</b></div>`
      + satirlar([['Kazanç', tl(d.gelir)], d.urun > 0 && ['İçinde kendi ürünlerin', tl(d.urun)], d.dukkan > 0 && ['İçinde mağazaların', tl(d.dukkan)], ['Kullanılan filament', eksi(d.filament)], [`Elektrik faturası (${sayi(d.kwh)} kWh)`, eksi(d.elektrik)], ['Kira', eksi(d.kira)], ['Ekip maaşı', eksi(d.maas || 0)], d.faiz > 0 && ['Kredi faizi ve gecikme', eksi(d.faiz)], [`Çöpe giden baskı (${d.bozulan} adet)`, eksi(d.cop)], ['Bakım ve onarım', eksi(d.bakim)], [n < 0 ? 'Net zarar' : 'Net kâr', tl(Math.abs(n)), 1]])
      + krediSonuc(r.kredi) + satirlar([d.kredi > 0 && ['Çekilen kredi', tl(d.kredi)], d.kredi < 0 && ['Ödenen kredi borcu', tl(-d.kredi)], d.yatirim > 0 && [d.arge > 0 ? `Yatırım (${tl(d.arge)} Ar-Ge)` : 'Yatırım (yazıcı, alan)', tl(d.yatirim)], ['Boşa giden (çöp ve onarım)', tl(zarar)], ['Makine doluluğu', '%' + Math.round(d.yer ? d.calis / d.yer * 100 : 0)], ['Geç teslim', d.gec], ['Kasada kalan', tl(r.kasa)]])
      + `<p class="soz">${yorum(d, r)}</p><button type="button" class="dugme" data-is="kapat">${ik('oynat')}Devam et</button>`;
  };
  let odak = null;
  /* ---- Mağazalar, sözleşmeler, elle sökme, hedefler (kuralları zincir.js'te) ---- */
  const SRENK = ['#2F6FB5', '#C8503C', '#5B4A9E', '#1F8FA3', '#6B7480', '#B4631A', '#2F8A5B', '#A83A64', '#8A6A3E', '#27466E'];
  const yuzde = n => '%' + Math.round(n * 100), dkUrun = v => `<img src="${UR.adres(v, U.RENK[(U.TURLER.indexOf(v) * 3 + 2) % 7][1], 3)}" alt="">`;
  /* Küçük mağaza cephesi: tentesi semtin renginde, vitrininde seçilen ürün */
  const cephe = (s, v, sev = 1) => `<span class="cephe${v ? '' : ' bos'}" style="--r:${SRENK[s]}"><i></i>${v ? dkUrun(v) : ''}${v && sev > 1 ? `<em>${'★'.repeat(sev - 1)}</em>` : ''}</span>`;
  const vitrinYaz = d => { const b = S.zincir.bil[d.s + ':' + d.v]; return b == null ? `Vitrin deneniyor, ${sure(Math.max(1, Z.DENE - (S.t - d.vt)))} sonra belli olur` : `Vitrin: ${Z.TUTAD[b].toLocaleLowerCase('tr')}`; };
  const vitrinSec = (s, v) => `<div class="secim kay vitrinler">${Z.vitrinler(S).map(t => { const b = S.zincir.bil[s + ':' + t]; return `<button type="button" data-is="dkvit" data-v="${t}" aria-pressed="${t === v}">${dkUrun(t)}${U.TUR[t].ad}<small class="${b == null ? '' : TUTRENK[b]}">${b == null ? 'Denenmedi' : Z.TUTAD[b]}</small></button>`; }).join('')}</div>`;
  const mudurYuz = m => cephePortre(m), cephePortre = m => { const kadin = K.KADIN.includes(m.ad), g = K.kisilik(m.ad, kadin); return `<img class="yuzum" src="${Cizim.portre({ gom: '#235691', kadin, sac: K.SAC[(m.ad.length * 3 + m.ad.charCodeAt(0)) % K.SAC.length], ...g })}" alt="">`; };
  const novaYaz = () => { const N = S.zincir.nova; return N.hedef == null ? '' : `<p class="novauyari"><b>Nova Baskı ${Z.SEMT[N.hedef].ad} semtini istiyor.</b> ${sure(Math.max(1, N.son - S.t))} içinde sen açmazsan onlar açar.</p>`; };
  LISTE.magaza = () => {
    const L2 = S.zincir.L, bos = Z.SEMT.map((_, s) => s).filter(s => !Z.dukkan(S, s)).sort((a, b) => Z.bedel(S, a) - Z.bedel(S, b)), n = L2.length;
    return `<section class="hedefkart sehir"><h2>${n === Z.HEDEF ? 'Bütün şehir senin!' : `Şehirde ${n} / ${Z.HEDEF} mağaza`}</h2><p>Mağazalardan günde <b>${tl(Z.toplamNet(S))}</b> kalıyor.</p><div class="sokak">${Z.SEMT.map((_, s) => `<i class="${Z.dukkan(S, s) ? 'var' : S.zincir.nova.girdi[s] ? 'nova' : ''}" style="--r:${SRENK[s]}"></i>`).join('')}</div></section>` + novaYaz()
      + `<h2>Mağazaların</h2>` + L2.map(d => `<button type="button" class="satir dk" data-is="dukkan" data-v="${d.s}">${cephe(d.s, d.v, d.sev)}<span><b>${Z.SEMT[d.s].ad}</b><small>${d.mud ? vitrinYaz(d) : '<em class="kotu">Müdürü yok, satış yarıda kalıyor</em>'}</small>${d.et && S.t < d.et.son ? `<small class="${d.et.kat > 1 ? 'iyi' : 'kotu'}">Satış ${d.et.kat > 1 ? '+' : '−'}${yuzde(Math.abs(d.et.kat - 1))}, ${sure(d.et.son - S.t)} sürer</small>` : ''}</span><strong>${tl(Z.net(S, d))}<small>günde</small></strong></button>`).join('')
      + (bos.length ? `<h2>Açabileceğin semtler</h2>` + bos.map(s => { const b = Z.bedel(S, s); return `<button type="button" class="satir dk" data-is="dukkanac" data-v="${s}">${cephe(s)}<span><b>${Z.SEMT[s].ad}</b><small>${Z.SEMT[s].huy}</small>${S.zincir.nova.girdi[s] ? '<small class="kotu">Nova burada: Ucuz ama satış %20 az</small>' : ''}</span><strong class="${S.kasa >= b ? 'iyi' : ''}">${tl(b)}<small>${S.kasa >= b ? 'Açabilirsin' : tl(b - S.kasa) + ' eksik'}</small></strong></button>`; }).join('') : '');
  };
  Object.assign(KART, {
    dukkanac(k) {
      const Q = Z.SEMT[k.s], b = Z.bedel(S, k.s), ilk = !Z.say(S), az = S.kasa < b;
      return bas(ilk ? 'İlk mağazan' : Q.ad, ilk ? `${Q.ad}: ${Q.huy}` : Q.huy, `<b class="ucret">${tl(b)}</b>`) + `<div class="ozet"><div><small>Kira</small><b>${tl(Z.kiraTL(S, { s: k.s }))}</b></div><div><small>Günlük satış</small><b>≈ ${tl(Q.talep)}</b></div><div><small>Mağaza</small><b>${Z.say(S) + 1} / ${Z.HEDEF}</b></div></div>`
        + `<h3 class="kucukbas">Vitrine ne koyalım?</h3>${vitrinSec(k.s, k.v)}<p>Her semt başka şey sever. Tutmazsa sonra değiştirirsin.</p>` + farukDer(k.far) + `<div class="farsira">${k.far ? '' : farukTus()}<button type="button" class="dugme" data-is="dkac" ${az ? 'disabled' : ''}>${az ? tl(b - S.kasa) + ' daha lazım' : ik('tamam') + 'Mağazayı aç'}</button></div>`;
    },
    dukkan(k) {
      const d = Z.dukkan(S, k.s), Q = Z.SEMT[k.s]; if (!d) return ''; const g = Z.satis(S, d), gid = Z.kiraTL(S, d) + Z.maasTL(d), mt = d.mud && Z.MUDUR[d.mud.tip], b = Z.sevTL(S, d);
      let h = bas(Q.ad, Q.huy) + `<div class="ozet"><div><small>Satış</small><b>${tl(g)}</b></div><div><small>Kira ve maaş</small><b>−${tl(gid)}</b></div><div><small>Günde kalan</small><b>${tl(g - gid)}</b></div></div><h3 class="kucukbas">${vitrinYaz(d)}</h3>${vitrinSec(k.s, d.v)}`;
      if (mt) h += `<div class="mudur">${cephePortre(d.mud)}<div><b>${esc(d.mud.ad)}, ${mt.ad.toLowerCase()} müdür</b><small>${mt.y}</small></div></div>`;
      else h += `<h3 class="kucukbas">Müdür seç <small>${tl(Z.MUDUR_TL)}</small></h3><p>Müdürsüz mağaza yarı yarıya az satar.</p>` + Z.adaylar(S, k.s, [...K.KADIN, ...K.ERKEK]).map((a, i) => `<button type="button" class="mudur" data-is="mudural" data-v="${i}">${cephePortre(a)}<div><b>${esc(a.ad)}, ${Z.MUDUR[a.tip].ad.toLowerCase()}</b><small>${Z.MUDUR[a.tip].y} Günde ${tl(Z.MUDUR[a.tip].maas)}.</small></div></button>`).join('');
      return h + farukDer(k.far) + `<div class="farsira">${k.far ? '' : farukTus()}${d.sev >= Z.SEV ? '<button type="button" class="dugme" disabled>Mağaza en büyük halinde</button>' : `<button type="button" class="dugme" data-is="dkbuyut" ${S.kasa < b ? 'disabled' : ''}>${S.kasa < b ? `Büyütmeye ${tl(b - S.kasa)} eksik` : `Mağazayı büyüt, ${tl(b)}`}</button>`}</div>${d.sev < Z.SEV ? '<p style="margin:7px 0 0;text-align:center">Büyüyen mağaza daha çok satar.</p>' : ''}`;
    },
    olay(k) {
      const o = k.o, d = Z.dukkan(S, o.s), Q = Z.BUL[o.id], m = d.mud, kim = m ? m.ad : S.calisan[0], c = k.c;
      const ust = `<header class="konusan">${m ? cephePortre(m) : cephe(d.s, d.v)}<div><h2 id="kartbaslik">${Z.SEMT[d.s].ad}</h2><p style="margin:0">${esc(kim)} arıyor</p></div><button type="button" data-is="kapat" aria-label="Kapat">${X}</button></header>`;
      if (c) return ust + `<p class="soz">“${c.cevap}”</p><p class="sonuc">${[c.tl && `${c.tl > 0 ? '+' : '−'}${tl(Math.abs(c.tl))}.`, c.kat && `Bu mağaza ${c.gun} gün boyunca ${yuzde(Math.abs(c.kat - 1))} ${c.kat > 1 ? 'fazla' : 'az'} satacak.`, c.puan && (c.puan > 0 ? 'Puanın biraz arttı.' : 'Puanın biraz düştü.')].filter(Boolean).join(' ') || 'Bir şey değişmedi.'}</p><button type="button" class="dugme" data-is="kapat">${ik('tamam')}Tamam</button>`;
      return ust + `<p class="soz">“${Q.y}”</p>` + Q.sec.map((x, i) => { const p = Z.olayTL(S, o, i); return `<button type="button" class="dugme${i ? ' ikinci' : ''}" ${i ? 'style="margin-top:8px"' : ''} data-is="olaysec" data-v="${i}" ${p < 0 && S.kasa < -p ? 'disabled' : ''}>${x[0]}${p ? `, ${p > 0 ? '+' : '−'}${tl(Math.abs(p))}` : x[1].sans ? ': şansa kalmış' : ''}</button>`; }).join('');
    },
    teklif(k) {
      const z = S.soz.teklif; if (!z) return ''; const h = Z.sozHesap(S, z), dolu = S.soz.L.length >= Z.enCokSoz(S);
      return bas(esc(z.marka), 'Büyük iş teklifi', `<b class="ucret">${tl(h.toplam)}</b>`) + `<p>${sayi(h.adet)} adet ${esc(z.ad)}, <b>${z.gun} gün</b> içinde.</p><div class="ozet"><div><small>Makinelerin</small><b class="${h.yuk > 75 ? 'kotu' : ''}">%${h.yuk} dolar</b></div><div><small>Bitince prim</small><b>${tl(h.prim)}</b></div><div><small>Yetişmezse</small><b>−${tl(h.ceza)}</b></div></div>`
        + (k.r ? `<p class="${k.r.fark ? 'iyi' : 'gec'}">${PAZSOZ(k.r)}</p>` : z.paz ? '' : pazarTus(z.marka, 'sozpaz')) + (dolu ? '<p class="gec">Elindeki sözleşme bitmeden yenisini alamazsın.</p>' : h.yuk > 85 ? '<p class="gec">Bu iş makinelerine fazla, yetişmeyebilir.</p>' : '<p>İşler makinelere kendiliğinden girer.</p>') + farukDer(k.far)
        + `<div class="altsira${farukVar() && !k.far ? ' uclu' : ''}">${k.far ? '' : farukTus()}<button type="button" class="dugme ikinci" data-is="sozret">Geri çevir</button><button type="button" class="dugme" data-is="sozal" ${dolu ? 'disabled' : ''}>${ik('tamam')}Kabul et</button></div>`;
    },
    hedefler() {
      const a = U.adim(S), hz = a && U.adimHazir(S), g = S.gorev, e = M.etkin(S), n = a && a.n && a.n(S), kilit = a && a.once && !a.once(S), oran = (x, y) => `<u><s style="width:${Math.min(100, Math.round(x / y * 100))}%"></s></u>`;
      const kutu = (us, ad, alt, sag) => `<div class="hedefs"><div><small>${us}</small><b>${ad}</b>${alt}</div>${sag}</div>`;
      return bas('Hedeflerin') + (OD.kutuVar(S) ? kutu('Seni bekliyor', OD.kutuVar(S) > 1 ? `${OD.kutuVar(S)} sürpriz kutu` : 'Sürpriz kutu', '', '<button type="button" class="dugme" data-is="kutu">Aç</button>') : '') + (a ? kutu(`${S.raf.adim + 1}. hedef, +${tl(a.tl)}`, kilit ? `Önce ${U.AC} sipariş teslim et` : a.y, n ? oran(n[0], n[1]) : '', hz ? `<button type="button" class="dugme" data-is="adimal">Ödülü al</button>` : `<button type="button" class="dugme ikinci" data-is="adimgit" data-v="${a.git}">Göster</button>`) : '')
        + (g ? kutu(g.bitti ? 'Haftanın görevi tamam' : `Haftanın görevi, +${tl(g.odul)}${OD.A.kutu.acik ? ' ve kutu' : ''}`, H.gorevYazi(g), oran(g.say, g.hedef), `<strong>${g.bitti ? ik('tamam') : `${sayi(g.say)} / ${sayi(g.hedef)}`}</strong>`) : '') + S.soz.L.map(z => kutu(`${esc(z.marka)} sözleşmesi, ${sure(Math.max(1, z.son - S.t))} kaldı`, `${sayi(z.adet * z.parti)} adet ${esc(z.ad)}`, oran(z.biten, z.parti), `<strong>${z.biten} / ${z.parti}</strong>`)).join('')
        + hediyeYaz() + (e ? `<p>${e.fark ? `%${Math.round(-e.fark * 100)} indirim kampanyan sürüyor` : e.puan ? 'Kalite yarışı sürüyor' : 'Adın yayıldı, sipariş çok'}: ${Math.max(1, Math.ceil((e.son - S.t) / 24))} gün kaldı.</p>` : '');
    },
    sok(k) {
      const x = S.sok.L[0]; if (!x) return ''; const q = S.sok;
      return bas('Baskıyı sök', q.seri > 1 ? `${q.seri} temiz söküş üst üste` : 'Ok yönünde kaydır', `<b class="ucret">+${tl(Z.sokPrim(S, x.tl))}</b>`) + `<div class="sokalan" id="sokalan" data-yon="${k.yon}"><i class="tabla"></i><span class="parca" id="sokparca">${parcaResmi(x)}</span><svg class="yon y${k.yon}" viewBox="0 0 60 30"><path d="M4 15h44M36 4l13 11-13 11"/></svg></div>`
        + `<div class="sokisi" aria-hidden="true"><i style="left:${k.yer * 100}%;width:${k.en * 100}%"></i><b id="sokigne"></b></div><p style="text-align:center">Ok yeşil olunca o yöne çek. ${q.L.length > 1 ? `${q.L.length} baskı bekliyor.` : 'Dokunmazsan ekibin söker.'}</p>`;
    },
    sehir: () => bas('Bütün şehir senin!') + `<p class="soz">${esc(H.sonSoz(S))}</p><p>Küçük bir odada tek yazıcıyla başladın, ${M.gun(S)}. günde on mağazan oldu. Oyunu bitirdin!</p>` + satirlar([['Teslim edilen sipariş', sayi(S.bitenIs)], ['Toplam gelir', tl(S.kazanc)], ['Mağazalardan her gün', tl(Z.toplamNet(S))], ['Biten sözleşme', S.soz.biten], ['En uzun temiz söküş', S.sok.en], ['Müşteri puanı', ond(S.puan) + ' / 5']]) + `<button type="button" class="dugme" data-is="kapat">${ik('oynat')}Oynamaya devam et</button><button type="button" class="dugme ikinci" style="margin-top:8px" data-is="anamenu">${ik('geri')}Ana menü</button>`,
  });
  const PAZSOZ = r => ({ oldu: `Anlaştık! %${Math.round(r.fark * 100)} fazla ödeyecekler.`, orta: `O kadar olmaz dediler, %${Math.round(r.fark * 100)} fazlasında buluştunuz.`, ayni: 'Fiyatı değiştirmediler ama iş duruyor.', gitti: 'Çok istedin, vazgeçtiler.' })[r.k];
  const pazarTus = (marka, is) => `<h3 class="kucukbas">Pazarlık et, tek hakkın var</h3><div class="secim pazarlik">${Z.ISTE.map((x, i) => `<button type="button" data-is="${is}" data-v="${i}">+${yuzde(x[0])}<small>${yuzde(Z.pazarSans(S, marka, i))} şans</small></button>`).join('')}</div>`;
  /* Sökülen parçanın resmi: ürünlerin kendi çizimi varsa o, yoksa sade bir çizim */
  const PARCA = {
    cakmak: r => `<path d="M30 14h26l8 8v62H38l-8-8z" fill="${r[1]}"/><path d="M30 14h26v62H30z" fill="${r[0]}"/><path d="M56 14l8 8v62l-8-8z" fill="${r[2]}"/><path d="M36 26h14v8H36z" fill="${r[2]}"/>`,
    katlac: r => `<path d="M12 40h76v20H12z" fill="${r[0]}"/><path d="M12 60h76l-6 10H18z" fill="${r[2]}"/><path d="M22 40c4-18 52-18 56 0" fill="none" stroke="${r[1]}" stroke-width="9"/><path d="M18 60v14c0 8 12 8 12 0M70 60v14c0 8 12 8 12 0" fill="none" stroke="${r[2]}" stroke-width="6"/>`,
    parca: r => `<path d="M50 12l8 4 2 9 9 4 8-4 6 8-4 8 4 9 9 3-1 10-9 3-4 8 4 9-7 7-9-4-8 4-3 9H45l-4-9-8-4-9 4-7-7 4-9-4-8-9-3V53l9-3 4-9-4-8 7-8 8 4 8-4 3-9z" fill="${r[0]}"/><circle cx="50" cy="55" r="15" fill="${r[2]}"/><circle cx="50" cy="53" r="11" fill="#E1E8F0"/>`,
    isimlik: r => `<path d="M10 34l72-8 8 8v34l-72 8-8-8z" fill="${r[2]}"/><path d="M10 34l72-8v34l-72 8z" fill="${r[0]}"/><path d="M20 46l24-3M20 56l44-5" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="66" cy="41" r="6" fill="#F0A233"/>`,
    kilif: r => `<rect x="30" y="8" width="42" height="84" rx="10" fill="${r[2]}"/><rect x="26" y="8" width="42" height="84" rx="10" fill="${r[0]}"/><rect x="32" y="15" width="17" height="20" rx="6" fill="#E1E8F0"/>`,
    kask: r => `<path d="M16 62c0-32 16-48 36-48s34 16 34 48l-8 22H24z" fill="${r[0]}"/><path d="M52 14c20 0 34 16 34 48l-8 22H58z" fill="${r[2]}"/><path d="M26 54h50l-5 13H31z" fill="#16243A"/>`,
    promo: r => `<ellipse cx="50" cy="62" rx="40" ry="22" fill="${r[2]}"/><ellipse cx="50" cy="54" rx="40" ry="22" fill="${r[0]}"/><ellipse cx="50" cy="54" rx="27" ry="14" fill="${r[1]}"/>`,
  };
  const PRENK = [['#2F6FB5', '#5E95CF', '#1F4C80'], ['#F0A233', '#F9C878', '#B4701A'], ['#C8503C', '#E28674', '#8C3426'], ['#2F8A5B', '#66B58B', '#1F5F3F'], ['#7A5CB0', '#A48DD0', '#523B80']], PARCAT = { stand: 'stand', saksi: 'saksi', figur: 'robot', renklifigur: 'robot', anahtarlik: 'anahtarlik', oto: 'parca', aparat: 'parca', tabela: 'isimlik' };
  function parcaResmi(x) { const ad = x.ad.toLocaleLowerCase('tr'), t = x.u || (/anahtarl/.test(ad) ? 'anahtarlik' : /saksı/.test(ad) ? 'saksi' : /katlaç/.test(ad) ? 'katlac' : /çakmak/.test(ad) ? 'cakmak' : PARCAT[x.kod] || x.kod), r = PRENK[x.id % PRENK.length]; return PARCA[t] ? `<svg viewBox="0 0 100 100">${PARCA[t](r)}</svg>` : U.TURLER.includes(t) ? `<img src="${UR.adres(t, r[0], 3)}" alt="" draggable="false">` : `<svg viewBox="0 0 100 100">${PARCA.promo(r)}</svg>`; }
  /* Sökme oyunu: gösterge gidip gelir, yeşildeyken doğru yöne çekilen baskı temiz çıkar. Seri uzadıkça yeşil daralır. */
  let sokT = 0, sokKilit = false;
  function sokYeni(k) { const en = FX.az ? 1 : Math.max(.24, .42 - S.sok.seri * .012); k.yon = Math.floor(Math.random() * 4); k.en = en; k.yer = Math.random() * (1 - en); return k; }
  const sokYer = () => FX.az ? .5 : .5 - .5 * Math.cos(sokT * (2.6 + Math.min(1.6, S.sok.seri * .09)));
  /* Çekiş başladığı an sayılır: parmak kaymaya başlayınca çizgi durur, kaydırma sürerken yeşil kaçmaz. Az önce yeşil olan da geçerlidir, parmak gözden geç kalır. */
  const SOKPAY = 120, sokYesil = () => { const p = sokYer(); return p >= kart.yer - .015 && p <= kart.yer + kart.en + .015; };
  let sokTut = null, sokSon = -1e9;   // sokTut: parmak baskının üstünde, { x, y, id, an, yesil, hak }
  function sokTik(dt) {
    if (sokKilit) return; if (!S.sok.L.length) return kartKapat(); for (const x of S.sok.L) x.son = Math.max(x.son, S.t + Z.SOK.saat);   // pencere açıkken baskı elinden alınmaz
    if (S.sok.L[0].id !== kart.kim) { if (sokTut) return; kart.kim = S.sok.L[0].id; return kartCiz(); }
    if (sokTut?.hak == null) sokT += dt; const y = sokYesil(), g = $('sokigne'); if (y) sokSon = performance.now(); if (g) g.style.left = sokYer() * 100 + '%'; $('sokalan')?.classList.toggle('hazir', y);
  }
  function sokCek(yon, hak = sokYesil()) {
    if (sokKilit || kart?.t !== 'sok' || !S.sok.L.length) return; const temiz = yon === kart.yon && hak, r = Z.sokBitir(S, [temiz]), el = $('sokparca'), a = orta(el), [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][yon]; sokKilit = true;
    if (temiz) { SES.para(); titre(25); paraUcur(a, r.tl); FX.konfeti(a.x, a.y, 10 + Math.min(20, r.seri * 2)); } else { SES.sorun(); titre([40, 40, 40]); haber(yon !== kart.yon ? 'Ters yöne çektin, kenarı çizildi. Seri sıfırlandı' : 'Çizgi yeşilde değildi, kenarı çizildi. Seri sıfırlandı'); }
    if (!FX.az) el.animate(temiz ? [{ transform: 'none' }, { transform: `translate(${dx * 24}px,${dy * 24 - 26}px) rotate(${dx * 8}deg) scale(1.12)`, offset: .4 }, { transform: `translate(${dx * 190}px,${dy * 150 - 30}px) rotate(${dx * 26}deg)`, opacity: 0 }] : [{ transform: 'none' }, { transform: 'translateX(-9px) rotate(-4deg)' }, { transform: 'translateX(9px) rotate(4deg)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: temiz ? 330 : 300, easing: 'ease-out', fill: 'forwards' });
    kaydet(); setTimeout(() => { sokKilit = false; if (kart?.t !== 'sok' || !S) return; if (!S.sok.L.length) { kartKapat(); return cizHepsi(); } sokYeni(kart); sokTut = null; sokSon = -1e9; kart.kim = S.sok.L[0].id; $('kart')._h = null; $('kart')._k = null; kartCiz(); }, FX.az ? 60 : 340);
  }
  { const K2 = $('kart'), OK = [[1, 0], [0, 1], [-1, 0], [0, -1]], birak = () => { sokTut = null; const el = $('sokparca'); if (el) el.style.transform = ''; };
    /* Okla arası 60 dereceye kadar olan çekiş doğru yön sayılır */
    const bitir = (dx, dy) => { const [a, b] = OK[kart.yon], h = sokTut.hak; birak(); sokCek((dx * a + dy * b) / Math.hypot(dx, dy) >= .5 ? kart.yon : Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 0 : 2 : dy > 0 ? 1 : 3, h); };
    K2.addEventListener('pointerdown', e => { if (kart?.t !== 'sok' || sokKilit || sokTut || e.target.closest('button')) return; const z = performance.now(); sokTut = { ...Yon.nokta(e), id: e.pointerId, an: z, yesil: sokYesil(), hak: null }; try { K2.setPointerCapture(e.pointerId); } catch { } e.preventDefault(); });
    const git = e => { if (!sokTut || e.pointerId !== sokTut.id) return null; if (kart?.t !== 'sok' || !$('sokparca')) { sokTut = null; return null; } const q = Yon.nokta(e), dx = q.x - sokTut.x, dy = q.y - sokTut.y, u = Math.hypot(dx, dy), z = performance.now(); if (u > 7 && sokTut.hak == null) sokTut.hak = sokYesil() || z - sokSon < SOKPAY || sokTut.yesil && z - sokTut.an < 400; return { dx, dy, u }; };
    addEventListener('pointermove', e => { const q = git(e); if (!q) return; if (q.u > 30) return bitir(q.dx, q.dy); $('sokparca').style.transform = `translate(${q.dx * .5}px,${q.dy * .5}px)`; });
    addEventListener('pointerup', e => { const q = git(e); if (q) q.u > 14 ? bitir(q.dx, q.dy) : birak(); }); addEventListener('pointercancel', e => { if (e.pointerId === sokTut?.id) birak(); });
    addEventListener('keydown', e => { const y = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 }[e.key]; if (y != null && kart?.t === 'sok') { e.preventDefault(); sokCek(y); } }); }
  const ZOLAY = {
    vitrin: e => { SES[e.tut > 1 ? 'zafer' : 'yeni'](); haber(`${Z.SEMT[e.s].ad}: ${U.TUR[e.v].ad} ${['tutmadı, vitrini değiştir', 'idare eder', 'tuttu!', 'çok tuttu, kapıda kuyruk var!'][e.tut]}`, e.tut > 0); },
    olay: () => SES.zil(), olaygecti: e => haber(`${Z.SEMT[e.s].ad} mağazası kendi başına halletti`), cozdu: e => haber(`${Z.SEMT[e.s].ad}: ${e.ad} bir işi sana sormadan çözdü`, 1),
    nova: e => { SES.kapi(); haber(`Nova Baskı ${Z.SEMT[e.s].ad} semtine göz koydu`); }, novagirdi: e => haber(`Nova Baskı ${Z.SEMT[e.s].ad} semtinde mağaza açtı`),
    teklif: () => { SES.zil(); titre([60, 50, 60]); }, teklifgitti: () => haber('Büyük iş teklifi geri çekildi'), sozbitti: e => { SES.zafer(); const m = orta($('sahne')); FX.konfeti(m.x, m.y, 40); paraUcur(m, e.z.prim); haber(`${e.z.marka} sözleşmesi bitti, prim +${tl(e.z.prim)}`, 1); kaydet(); },
    sozkacti: e => { SES.sorun(); haber(`${e.z.marka} sözleşmesi yetişmedi, −${tl(e.tl)}`); }, sehir: () => { sehirBek = true; },
  };
  let sehirBek = false;
  function kartAc(k) { dekorGeri(); odak = document.activeElement; kart = k; kartCiz(); if (k.t === 'urun' || k.t === 'yeniurun') onYukle((k.t === 'urun' ? [U.bul(S, k.i)?.t] : U.acik(S)).filter(Boolean).flatMap(t => U.RENK.map(r => UR.adres(t, r[1], U.asama(S))))); $('kart').scrollTop = 0; const sr = $('kart').querySelector('.kay'), se = sr?.querySelector('[aria-pressed=true]'); if (se) sr.scrollLeft = se.offsetLeft - (sr.clientWidth - se.offsetWidth) / 2; $('kart').focus({ preventScroll: true }); }
  /* Pencere yalnız çarpısıyla kapanır; dışına dokununca çarpı kendini gösterir */
  const CARPI = '<button type="button" class="carpi" data-is="kapat" aria-label="Kapat">' + X + '</button>';
  function carpiGoster() { const x = $('kart').querySelector('[aria-label^="Kapat"],[aria-label="Reklamı kapat"]'); if (x && !x.getAnimations?.().some(a => a.id === 'carpi')) { const a = x.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 240, iterations: 2 }); if (a) a.id = 'carpi'; } }
  function kartKapat() { if (['paket', 'reklam', 'kazanc'].includes(kart?.t)) return kartAc({ t: 'elmas', s: kart.t === 'reklam' ? 'kazan' : 'market' }); if (kart?.t === 'kimsin') return kimTamam(); if (dekorGeri()) haber('Almadığın süsler geri alındı'); if (kart?.t === 'atolyekur') { benSakla(); return kartAc({ t: 'giris' }); } if (kart?.t === 'susle') { benOku(); benSakla(); } const g = kart?.t === 'giris'; kart = null; kartCiz(); if (g) return rehberBasla(); odak?.isConnected && odak.focus({ preventScroll: true }); }
  /* İş sürerken açılan pencereler sağdaki sütunda durur, atölye hep görünür; makinenin penceresi açılınca kamera ona yaklaşır */
  /* Kurulum ve düzenleme büyük açılır: karakter bütün ekranda, atölye düzenlerken oda solda görünür kalır */
  const genis = () => !kart ? '' : kart.t === 'kimsin' || kart.t === 'susle' && kart.s === 'ben' ? 'tam' : ['atolyekur', 'susle'].includes(kart.t) ? 'oda' : '';
  const bakis = () => { const yanda = !!kart && !ORTA[kart.t]; sahne.pay = genis() === 'oda' ? { ust: 14, alt: 14, sag: Math.max(0, $('yuva').offsetWidth + $('tuval').offsetWidth - $('telefon').offsetWidth) } : panel ? { ust: 34, alt: 40, sag: 0 } : { ust: 66, alt: 76, sag: yanda ? $('yuva').offsetWidth + 8 : 0 }; sahne.odak = kart?.t === 'makine' && S?.yaz[kart.i] ? M.yerNo(S, kart.i) : null; };
  function kartCiz() { if (kart?.t === 'sok' && sokTut) return;   /* parmak baskıdayken pencere yenilenmez */ sahne.aksam = !!kart?.aks;   /* ışık rengi seçilirken atölye akşam gibi görünür */ const h = kart ? KART[kart.t](kart) : ''; if (kart && !h) kart = null; $('kart').hidden = $('perde').hidden = !h; const x = [...$('kart').querySelectorAll('.kay')].map(e => e.scrollLeft); koy($('kart'), h, kart ? kart.t : ''); { onizle(); const kucuk = ['siparis', 'buyut', 'susle', 'donanim', 'vazife', 'kimsin', 'atolyekur', 'urun', 'yeniurun', 'dukkan', 'dukkanac', 'sok', 'teklif'].includes(kart?.t); $('kart').classList.toggle('mini', kucuk); const yanda = !!kart && !ORTA[kart.t]; $('kart').classList.toggle('yanda', yanda); $('yuva').classList.toggle('sutun', yanda); for (const g of ['tam', 'oda']) { $('yuva').classList.toggle(g, genis() === g); $('perde').classList.toggle(g, genis() === g); } $('perde').classList.toggle('yok', yanda && !!AKAR[kart.t]); bakis(); $('kart').classList.toggle('orta', !!kart && !!ORTA[kart.t]); $('kart').classList.toggle('reklam', kart?.t === 'reklam'); $('kart').classList.toggle('odul', ['odul', 'gelisti', 'kutu', 'gunhediye'].includes(kart?.t)); $('perde').classList.toggle('ince', kucuk); } $('kart').querySelectorAll('.kay').forEach((e, i) => { if (x[i]) e.scrollLeft = x[i]; }); }

  /* ---- Ana menü ---- */
  const yuvaAd = y => `${YUVA.indexOf(y) + 1}. ${esc(kayit[y]?.ben?.ad || 'Oyun')}`, oynandi = k => k.zaman ? new Date(k.zaman).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : ''; let silY = '';
  const ozet = k => k ? `${M.gun(k)}. gün, ${tl(k.kasa)}` : 'Boş';
  const MB = { ayar: 'Ayarlar', yardim: 'Yardım ve bilgi', ipuc: 'İpuçları', uyari: 'Başlamadan önce', sil: 'Oyunu sil', kayit: 'Kayıtlı oyunlar', katki: 'Katkı verenler' };
  function menuCiz() {
    const MI = { 'm-ana': 'geri', 'm-basla': 'oynat', 'm-nasil': 'soru', 'm-kayit': 'liste', 'm-ayar': 'ayar', 'm-katki': 'yildiz', 'm-anladim': 'oynat', 'm-silevet': 'kapat', 'm-gerial': 'geri', 'm-ac': 'oynat', 'm-ses': 'nota', 'm-tus': 'nota', 'm-ipucu': 'soru', 'm-ipuc': 'yildiz', 'm-zorluk': 'yildiz', 'm-yardim': 'soru' };
    const b = (t, is, s = '', c = '', d = '') => `<button type="button" data-is="${is}" class="${c}" ${d}>${ik(MI[is])}<span>${t}</span><small>${s}</small></button>`, sal = (t, is, a) => `<button type="button" class="salter" data-is="${is}" role="switch" aria-checked="${!!a}">${ik(MI[is])}<span>${t} ${a ? 'açık' : 'kapalı'}</span><i></i></button>`, geri = b('Geri', 'm-ana'), p = t => `<p style="font-size:17px;margin-bottom:6px">${t}</p>`;
    const E = {
      ana: () => (kayitVar ? '' : p('Bu tarayıcı kayıt tutmuyor. Gizli sekmedeysen linki normal sekmede aç.')) + (kayit[aktif] ? b('Oyuna gir', 'm-ac', ozet(kayit[aktif]), 'ilk', `data-v="${aktif}"`) : b('Oyuna gir', 'm-basla', '', 'ilk')) + b('Kayıtlı oyunu aç', 'm-kayit') + b('Ayarlar', 'm-ayar'),
      yardim: () => b('Nasıl oynanır?', 'm-nasil') + b('İpuçları', 'm-ipuc') + sal('İpucu tuşu', 'm-ipucu', ayar.ipacik) + b('Katkı verenler', 'm-katki') + geri,
      ipuc: () => `<div class="iplist">${IPUCU.map(([, b, y, t]) => typeof t === 'string' ? `<button type="button" data-is="oneri" data-v="${t}" class="anahtar" role="switch" aria-checked="${ayar.oneri[t]}"><span><b>${b}</b>${y()}</span><em><i></i>${ayar.oneri[t] ? 'Açık' : 'Kapalı'}</em></button>` : `<p><b>${b}</b>${y()}</p>`).join('')}</div>` + geri,
      uyari: () => p('Bu oyunda sigorta, vergi ve şirket masrafları yok. Yazıcı ve filament fiyatları gerçek piyasadan alındı. Bastığın işi, filamentin gramının 3 katına satarsın: Kilosu 1.000 TL olanın gramı 1 TL, satışı 3 TL. Elektrik faturası hafta sonunda gelir.') + p('Bu uyarı bir kez gösterilir.') + b('Anladım, başla', 'm-anladim', '', 'ilk'),
      sil: () => { const k = kayit[silY]; return k ? p(`<b>${yuvaAd(silY)}</b><br>${ozet(k)}<br>Bu oyunu silmek istiyor musun?`) + b('Vazgeç', 'm-kayit', '', 'ilk') + b('Evet, sil', 'm-silevet') : geri; },
      kayit: () => `<div class="kayitlar">${YUVA.map(y => { const k = kayit[y]; return k ? `<div class="kyt${y === aktif ? ' son' : ''}"><button type="button" data-is="m-ac" data-v="${y}"><b>${yuvaAd(y)}</b><span>${ozet(k)}</span><small>${y === aktif ? 'Son oynadığın' : oynandi(k)}</small></button><button type="button" class="kytsil" data-is="m-sil" data-v="${y}" aria-label="${yuvaAd(y)} oyununu sil">${ik('kapat')}</button></div>` : `<div class="kyt bosk"><button type="button" data-is="m-basla" data-v="${y}"><b>${YUVA.indexOf(y) + 1}. Boş yer</b><span>Yeni oyun başlat</span></button></div>`; }).join('')}</div>` + p(bosYuva() ? 'Her oyun kendi yerine kaydedilir, birbirini silmez.' : 'Bütün yerler dolu. Yeni oyun için önce birini silmen gerekir.') + (bosYuva() && gecerli(oku('silinen')) ? b('Son silineni geri getir', 'm-gerial', ozet(gecerli(oku('silinen')))) : '') + geri,
      ayar: () => sal('Oyun sesi', 'm-ses', ayar.ses) + sal('Buton sesi', 'm-tus', ayar.tus) + muzikSatir('') + b('Zorluk', 'm-zorluk', M.ZORLUK[ayar.zorluk].ad) + p(zorlukYazi(ayar.zorluk) + ' Yeni oyunda geçerli olur.') + b('Yardım ve bilgi', 'm-yardim') + geri + `<p id="surum">Sürüm ${SURUM}<br>${TARIH}</p>`, katki: () => `<h2 style="font-size:38px;white-space:nowrap">Barış ve Claude</h2>` + geri,
    };
    $('menu').dataset.s = menuSayfa; koy($('menuic'), (menuSayfa === 'ana' ? '' : `<h2>${MB[menuSayfa]}</h2>`) + E[menuSayfa](), menuSayfa);
  }
  const sonraki = z => { const k = Object.keys(M.ZORLUK); return k[(k.indexOf(z) + 1) % k.length]; };
  const zorlukYazi = z => { const a = M.ZORLUK[z]; return `${tl(a.kasa)} ile başlarsın, maaş kişi başı haftada ${tl(a.maas)}.` + ({ kolay: ' Az sorun çıkar, süreler uzundur, mağaza ucuzdur.', orta: ' Sorunlar ve süreler dengelidir.', zor: ' Daha çok sorun çıkar, süreler kısadır, kira ve mağaza pahalıdır.' })[z]; };
  const USTSAYFA = { yardim: 'ayar', ipuc: 'yardim', katki: 'yardim', sil: 'kayit' };   // Geri tuşu bir üst sayfaya döner
  const sayfa = s => { menuSayfa = s; menuCiz(); };
  function ac(k) { S = Z.tamamla(H.tamamla(U.tamamla(M.tamamla(JSON.parse(JSON.stringify(k)))))); baslangic = S.zaman || 0; if (!S.deneme) sonYaz = Math.max(Date.now(), oku(aktif)?.zaman || 0); sahne.npc = []; sahne.sifirla(); kasaG = null; sahne.kat.forEach(x => x.imza = ''); menuAcik = false; durdu = false; kart = null; bosYer = null; bekGelis = []; satTL = 0; if (S.ben) S.ben = { ...K.BEN, ...S.ben }; S.elde = null; bekRapor = null; elBagla(); oneriUygula(); sahne.gz = { z: 1, u: 0, v: 0 }; sahne.kam = null; sekme = 'siparis'; panel = true; sayfa('ana'); $('menu').hidden = true; $('oyun').hidden = false; $('kart').hidden = $('perde').hidden = true; kaydet(); cizHepsi(); }

  /* ---- Rehber: anlattığı yerin yanında duran minik baloncuk, oradan oraya kayar. Zaman sadece "akar" adımında ilerler, "dokun" adımlarında yalnız işaretli yere basılır. ---- */
  const ILKMAKINE = { hedef: '#etiketler [data-is=makine]', cerceve: '#etiketler [data-is=makine] span' }, basan = () => S.yaz.find(y => y.is), saglam = () => { const y = basan(); if (y) Object.assign(y.is, { bozda: null, sorunda: null }); };
  const ADIM = [
    { acik: '#sahne', ...ILKMAKINE, y: () => 'Burası atölyen, bu da <b>ilk yazıcın</b>. Şu an boşta.' },
    { get acik() { return panel ? '#liste' : '#sekmeler'; }, get hedef() { return panel ? '#liste [data-is=siparis]' : '#sekmeler [data-v=siparis]'; }, dokun: 1, y: () => panel ? 'Bekleyen siparişler burada. <b>Birine dokun.</b>' : 'Yeni sipariş geldi! <b>Siparişler’e dokun.</b>', bitti: () => kart?.t === 'siparis' },
    { hedef: '#kart .secim:not(.kay)', dokun: 1, y: () => 'Hızı buradan seç. <b>Yavaş</b> sağlam, <b>Hızlı</b> riskli.', tus: 'İleri', geri: () => !kart },
    { hedef: '#kart .altsira .dugme:last-child', dokun: 1, y: () => 'Hazırsan <b>baskıyı başlat</b>.', bitti: () => !!basan(), geri: () => !kart && !basan() },
    { acik: '#sahne', ...ILKMAKINE, gir: saglam, y: () => 'Yazıcı basmaya başladı. <b>Yüzde burada dolar</b>, dolunca iş biter.' },
    { acik: '#sahne', hedef: '#b-hiz', dokun: 1, gir: saglam, y: () => (S.deneme ? '' : 'Yazıcı basıyor. ') + 'Zamanı buradan hızlandır, <b>2x’te daha hızlı büyürsün</b>. Dokun, 2x’e geç.', tus: 'İleri' },
    { acik: '#uyari', hedef: '#uyari button', dokun: 1, gir: () => { const y = basan(); if (y) y.is.sorun = 'dolasti'; }, y: () => 'Arada böyle ufak sorun çıkar. <b>Dokun</b>, ' + esc(S.calisan[0]) + ' halletsin.', bitti: () => !S.yaz.some(y => y.is?.sorun) },
    { acik: '#sahne', ...ILKMAKINE, akar: 3, gir: () => { rehber.para = !basan(); }, y: () => `${S.deneme ? 'Düzeldi! ' : ''}Baskı bitsin, ${esc(S.calisan[0])} alıp kolilere götürecek. <b>Az bekle.</b>`, bitti: () => rehber.para },
    { acik: '#ust', hedef: '#kasa', y: () => 'İş bitti, <b>para kasana girdi</b>. ' + (S.deneme ? 'Geç teslim edersen yarısını alırsın.' : 'Hepsi bu! Gerisini yeri gelince söylerim.'), tus: () => S.deneme ? 'İleri' : 'Oyna' },
    { acik: '#ust', hedef: '#puan', y: () => 'Zamanında teslim puanını yükseltir, geç kalırsan paranın yarısı gider. <b>Puan arttıkça daha iyi işler gelir.</b>' },
    { acik: '#liste', hedef: '#sekmeler [data-v=siparis]', sek: 'siparis', y: () => `Makinen boş durmasın. Basarken de iş verebilirsin, <b>${M.siraYer(S)} sipariş sırada bekler</b>.` },
    { acik: '#liste', hedef: '#sekmeler [data-v=filament]', sek: 'filament', y: () => (S.deneme ? 'Baskı yaptıkça filament biter. ' : 'Filamentin azaldı. ') + '<b>Yenisini buradan al.</b>' },
    { acik: '#liste', hedef: '#liste [data-v=al]', sek: 'yazici', gir: () => { yazSekme = 'al'; }, y: () => S.deneme ? 'Paran birikince <b>ikinci yazıcını buradan seç</b>.' : 'Paran yeni makineye yetiyor! <b>İkinci yazıcını buradan seç</b>.' },
    { acik: '#liste', hedef: '#sekmeler [data-v=buyume]', sek: 'buyume', gir: () => { yazSekme = 'benim'; }, y: () => `<b>Atölyeni buradan yönetirsin:</b> süsle, büyüt, ekipman al, ekip kur. Büyük hedefin semtin birincisi olup mağaza açmak, sonra bütün şehre yayılmak.` },
    { acik: '#sahne', hedef: '#etiketler .arsa span', sek: 'siparis', y: () => (S.deneme ? 'Yerin dolunca ' : 'Yerin doldu. Yeni makine için ') + '<b>bu kesik çizgili alana dokun</b>, atölyen büyüsün.' },
    { acik: '#ust', hedef: '#saat', y: () => 'Gün ve saat burada. <b>Hafta sonu maaş ve elektrik kesilir</b>, kasada para bırak.' },
    { acik: '#sahne', hedef: '#b-menu', y: () => `Ses, kayıt ve zorluk burada. Oyunu kapatsan da <b>${esc(S.calisan[0])} küçük işlerle kazandırır</b>.${S.deneme ? ' İyi oyunlar!' : ''}`, tus: 'Menüye dön' },
  ];
  /* Yeni oyunda sadece ilk baskıya yetecek kadarı anlatılır. Kalanı yeri gelince, tek baloncukla çıkar. "Nasıl oynanır?" hepsini gösterir. */
  const KISA = [0, 1, 2, 3, 5, 7, 8].map(i => ADIM[i]), enUcuz = () => Math.min(...M.MODELLER.filter(m => !m.gizli).map(m => M.yaziciFiyat(S, m.id)));
  const URUNADIM = { acik: '#liste', hedef: '#sekmeler [data-v=urun]', sek: 'urun', y: () => '<b>Kendi ürününü de satarsın.</b> Rafına koy, fiyatını seç; Ar-Ge yaptıkça güzelleşir, rakiplerini geçersin.' };
  const YERI = [
    ['urun', { acik: '#liste', hedef: '#sekmeler [data-v=urun]', y: () => '<b>Artık kendi ürününü satabilirsin.</b> Ürününü seç, rafa koy. Sen siparişle uğraşırken o kendi kendine satılır.' }, () => U.acikMi(S) && !S.raf.L.length && !acikMi('urun')],
    ['sorun', 6, () => !S.cagri && S.yaz.some((y, i) => y.is?.sorun && !M.tamirci(S, i))], ['sira', 10, () => basan() && S.sip.length && S.yaz.every(y => !y.sira.length)], ['puan', 9, () => S.bitenIs >= 2],
    ['filament', 11, () => Object.values(S.fil).reduce((a, b) => a + b, 0) < 400], ['yazici', 12, () => S.yaz.length === 1 && S.kasa >= enUcuz()], ['menu', 16, () => S.bitenIs >= 4], ['hafta', 15, () => M.gun(S) >= 5],
    ['gece', { acik: '#ust', hedef: '#saat', y: () => `<b>Gece de sipariş gelir.</b> Makine boşsa ${esc(S.calisan[0])} kendisi koyar.` }, () => S.geceOto && M.gece(S)], ['atolyem', 13, () => S.bitenIs >= 5], ['arsa', 14, () => S.yaz.length >= M.ALAN[S.alan].yer && document.querySelector('#etiketler .arsa span')],
    ['faruk', { acik: '#sahne', hedef: '#b-faruk', y: () => '<b>Faruk hep burada.</b> Bir şey almadan önce yüzüne dokun, sor. Ucuzunu da bilir.' }, () => farukVar() && !$('b-faruk').hidden],
    ['elmas', { acik: '#sahne', hedef: '#b-elmas', y: () => '<b>Elmasların burada.</b> İyi iş çıkardıkça gelir, dokununca nasıl kazanıp harcayacağını görürsün.' }, () => E.n > 0 && S.bitenIs >= 3],
    ['turbo', { acik: '#sahne', hedef: '#b-hiz', y: () => '<b>Turbo hazır.</b> Atölyeye basılı tut, bastığın sürece oyun 4x aksın. Alttaki süre bugünkü turbon, her gün 4 dakika.' }, () => S.bitenIs >= 5 && turboDolum() > 0],
    ['vekil', { acik: '#liste', hedef: '#liste .vekil', y: () => `<b>Artık siparişleri ${esc(S.calisan[0])} alıyor.</b> Buraya dokunup hangisinden başlayacağını seçebilir ya da kapatabilirsin.` }, () => S.vekil.acik && acikMi('siparis') && document.querySelector('#liste .vekil')],
  ];
  let yeriS = 0;
  function yeriGelince() { const x = YERI.find(([id, , k]) => !S.gordu[id] && k()); if (!x) return; yeriS = 0; S.gordu[x[0]] = 1; rehber = { n: 0, L: [{ ...(x[1].y ? x[1] : ADIM[x[1]]), id: x[0], tus: 'Tamam' }], tek: true }; rehberAdim(0); }
  let rehber = null, zoomlu = null;
  /* Hedefin yeri. Eski Safari, zoom verilmiş kutuların ölçüsünü küçültmeden bildirir; bir kere deneyip ona göre düzeltiriz. */
  function yeri(el) {
    if (zoomlu === null) { const d = document.createElement('div'); d.style.cssText = 'zoom:.5;width:100px;height:1px;position:absolute;visibility:hidden'; tel.append(d); zoomlu = Yon.kutu(d).width < 75; d.remove(); }
    const z = zoomlu ? 1 : +getComputedStyle(el.closest('#ust,#liste,#uyari,#kart,#hizlar,#sekmeler,#gorunum,#b-faruk,#b-sok,#cip') || tel).zoom || 1, r = Yon.kutu(el, z), t = Yon.kutu(tel);
    return { x: r.left - t.left, y: r.top - t.top, w: r.width, h: r.height, W: t.width, H: t.height };
  }
  function rehberYer() {
    const el = document.querySelector(rehber.L[rehber.n].hedef), b = $('rehber'); if (!el) return; const r = yeri(el), w = b.offsetWidth, h = b.offsetHeight, orta = r.x + r.w / 2;
    // Baloncuk hedefin yanına geçer, üstünü örtmez; üst ve alt çubukta, bir de yanda yer yoksa altına ya da üstüne
    const sola = r.x - w - 24, saga = r.x + r.w + 24, sigar = [sola >= 8, saga + w <= r.W - 8], yan = (r.y > r.H * .12 && r.y + r.h < r.H * .8 || r.h > r.H * .4) && (sigar[0] || sigar[1]);
    const alt = r.y < h + 23, x = Math.max(12, Math.min(r.W - w - 12, !yan ? orta - w / 2 : sigar[0] && (orta > r.W * .5 || !sigar[1]) ? sola : saga)), y = Math.max(8, Math.min(r.H - h - (yan ? 82 : 8), yan ? r.y + r.h / 2 - h / 2 : alt ? r.y + r.h + 15 : r.y - h - 15)), iz = [Math.round(x), Math.round(y), alt, Math.round(orta - x)].join();
    if (iz === rehber.iz) return; rehber.iz = iz; b.style.left = Math.round(x) + 'px'; b.style.top = Math.round(y) + 'px'; b.style.setProperty('--ok', Math.max(20, Math.min(w - 20, orta - x)) + 'px'); b.classList.toggle('altta', alt); b.classList.toggle('yatik', yan);
  }
  function rehberAdim(n) {
    const a = rehber.L[n]; rehber.n = n; if (!rehber.tek) S.rehber = n; if (!rehber.tek || a.id !== 'sorun') a.gir?.(); if (n !== 1 || rehber.tek) { const l = a.hedef.startsWith('#liste'); if (!rehber.tek || l) panel = true; } if (a.sek) sekme = a.sek; else if (n === 1 && !rehber.tek && panel) sekme = 'siparis'; $('liste').scrollTop = 0; cizHepsi();
    const tus = a.bitti ? '' : typeof a.tus === 'function' ? a.tus() : a.tus || 'İleri';
    koy($('rehber'), `<p>${a.y()}</p><div class="rbas"><small>${rehber.tek ? '' : n + 1 + '/' + rehber.L.length}</small>${tus ? `<button type="button" class="ileri" data-is="r-ileri">${tus}</button>` : ''}</div>`);
    // Atla tuşu köşede durur; baloncukla çakışmasın diye liste anlatılırken üstte, sahne anlatılırken altta
    $('atla').hidden = n === rehber.L.length - 1; $('atla').className = ['#sahne', '#ust', '#uyari'].includes(a.acik) ? 'asagi' : '';
    $('rehber').hidden = false; $('rehber').classList.remove('salla');
    $('rehberstil').textContent = ['#ust', '#sahne', '#liste', '#uyari'].filter(x => x !== a.acik).join(',') + `{opacity:.5}#telefon#telefon ${a.cerceve || a.hedef}{outline:4px solid #F0A233;outline-offset:2px;border-radius:${a.hedef === '#kasa' ? 6 : a.cerceve ? 12 : 18}px;animation:isaret 1.1s ease-in-out infinite}` + (['#b-hiz', '#b-faruk'].includes(a.hedef) ? `#telefon#telefon ${a.hedef}{border-radius:50%}` : '');
    rehberYer();
  }
  function rehberBasla(n = 0) { rehber = { n, L: S.deneme ? [...ADIM.slice(0, 13), URUNADIM, ...ADIM.slice(13)] : KISA }; rehberAdim(n); }
  function rehberBitir(atla) { const d = S?.deneme; if (rehber?.tek) { rehber = null; $('rehber').hidden = $('atla').hidden = true; $('rehberstil').textContent = ''; kaydet(); return cizHepsi(); } if (!atla && !d) { S.gordu = {}; yeriS = 0; } rehber = null; $('rehber').hidden = $('atla').hidden = true; $('rehberstil').textContent = ''; yazSekme = 'benim'; delete S.rehber; kaydet(); kart && kartKapat(); if (d) IS.anamenu(); else { sekme = 'siparis'; panel = true; cizHepsi(); } }
  function rehberTik() { const a = rehber.L[rehber.n]; if (a.bitti?.()) rehber.tek ? rehberBitir() : rehberAdim(rehber.n + 1); else if (a.geri?.()) rehberAdim(1); else rehberYer(); }
  /* Oyun kapalıyken kazanılan para, geri dönünce verilir. */
  /* Gece nöbeti: gerçek saatle 00.00-05.00 arasında, gecede bir kere sorulur. Tarayıcı çıkışı haber vermez, o yüzden oynarken sorulur; menüden de açılır. */
  const nobetZamani = () => new Date().getHours() < 5 && !S.izin && !!S.bitenIs && !S.deneme, nobetVar = () => S.nobet > Date.now(), geceGun = () => new Date().toDateString();
  function kapaliVer(ara) {
    const nobet = S.nobet > Date.now() - ara * 36e5, z = !S.deneme && M.kapaliKazanc(S, ara, nobet); if (ara >= 3 || S.nobet < Date.now()) delete S.nobet; if (!z) return; { const m = Math.round(Math.max(0, Z.toplamNet(S)) * z.saat / 24 / 10) * 10; if (m) { z.mag = m; z.tl += m; } } M.ode(S, z.tl); kaydet(); SES.para(); paraUcur(orta(), z.tl);
    if (kart) haber(`Sen yokken +${tl(z.tl)}`, 1); else kartAc({ t: 'kapali', z });
  }
  // Oyun tanıtımın ortasında kapandıysa kaldığı yerden sürer
  function surdur(k) { const ara = (Date.now() - (k.zaman || Date.now())) / 36e5; ac(k); if (!S.ben) { benKur(); if (S.rehber !== 0) kapaliVer(ara); return kartAc({ t: 'kimsin', yeni: S.rehber === 0 }); } const n = S.rehber; if (n == null) return kapaliVer(ara); const m = S.bitenIs ? 6 : basan() ? Math.max(4, Math.min(n, 5)) : n && 1; if (KISA[m] && (m !== 1 || S.sip.length)) rehberBasla(m); else delete S.rehber; }
  const benKur = () => { const { duvar, ...b } = ayar.ben || {}; S.ben = { ...K.BEN, ...b }; if (!giyVar(S.ben.giy)) S.ben.giy = 0; };
  function kimTamam() {
    benOku(); if (!S.ben.ad) S.ben.ad = 'Patron'; benSakla(); const y = kart.yeni; kart = null; kartCiz(); if (!y) return cizHepsi();
    const g = ayar.acilis || []; if (S.calisan[0] === S.ben.ad && !ayar.sev?.[S.kisi[0].kadin ? 'k' : 'e']) H.kur(S, g); ayar.acilis = g.length >= K.ACILIS.length - 1 ? [S.acilis[0]] : [...g, S.acilis[0]]; ayar.kol = H.kolGor(ayar.kol || {}, S); yaz('ayar', ayar); kaydet(); kartAc({ t: 'atolyekur' });
  }
  let yeniY = null;   // yeni oyunun yazılacağı boş yer
  const yeniOyun = () => { const y = yeniY && !kayit[yeniY] ? yeniY : bosYuva(); yeniY = null; if (!y) return sayfa('kayit'); yuvaSec(y); ac(M.yeni(ayar.zorluk)); benKur(); hikKur(); H.kolKur(S, ayar.kol); S.rehber = 0; kartAc({ t: 'kimsin', yeni: true }); };   // önce karakter, sonra hikaye, sonra tanıtım
  const basla = () => ayar.uyari ? yeniOyun() : sayfa('uyari');

  /* ---- Dokunuşlar ---- */
  const adOku = () => S.calisan.forEach((_, i) => { const v = $('ad' + i)?.value.trim(); if (v) { const y = v.slice(0, 12), d = y !== S.calisan[i]; S.calisan[i] = y; if (!i && d) sevSakla(); } });
  const hata = e => { if (e) { haber(e); return true; } return false; };
  const IS = {
    'm-ana': () => sayfa(USTSAYFA[menuSayfa] || 'ana'), 'm-yardim': () => sayfa('yardim'), 'm-kayit': () => { if (!S) kayitOku(); sayfa('kayit'); }, 'm-sil': v => { silY = v; sayfa('sil'); }, 'm-silevet': () => { yuvaSil(silY); sayfa('kayit'); }, 'm-gerial': () => { silinenAl(); sayfa('kayit'); }, 'm-ayar': () => sayfa('ayar'), 'm-katki': () => sayfa('katki'), 'm-basla': v => { kayitOku(); yeniY = v || null; basla(); },
    'm-anladim': () => { ayar.uyari = true; yaz('ayar', ayar); yeniOyun(); }, 'm-ac': v => { kayit[v] = gecerli(oku(v)) || kayit[v]; if (!kayit[v]) return; yuvaSec(v); surdur(kayit[v]); },
    'm-nasil': () => { ac({ ...M.yeni('orta'), deneme: true }); benKur(); hikKur([]); rehberBasla(); }, 'r-ileri': () => rehber.n < rehber.L.length - 1 ? rehberAdim(rehber.n + 1) : rehberBitir(), 'r-gec': () => rehberBitir(true), 'm-ses': () => { IS.ses(); menuCiz(); }, 'm-tus': () => { IS.tus(); menuCiz(); }, 'm-ipucu': () => { IS.ipuclari(); menuCiz(); }, 'm-zorluk': () => { ayar.zorluk = sonraki(ayar.zorluk); yaz('ayar', ayar); menuCiz(); },
    ipuclari: () => { ayar.ipacik = !ayar.ipacik; yaz('ayar', ayar); kart && kartCiz(); }, ipkapa: () => { ayar.ipacik = false; yaz('ayar', ayar); kartKapat(); haber('İpuçları kapandı, menüden açarsın'); },
    tus: () => { ayar.tus = !ayar.tus; yaz('ayar', ayar); kart && kartCiz(); }, zorluk: () => { S.zorluk = sonraki(S.zorluk); kaydet(); kartCiz(); },
    ses: () => { ayar.ses = !ayar.ses; muzikAyarla(); kart && kartCiz(); },
    muzikac: () => { ayar.muzikAcik = !(ayar.muzikAcik && ayar.muzik); if (!ayar.muzik) ayar.muzik = 30; muzikAyarla(); menuAcik ? menuCiz() : kartCiz(); }, yedekle: () => { kaydet(); kayitOku(); const y = bosYuva(); if (!y) return kartCiz(); if (kaydet(y)) haber(`Kopyası ${YUVA.indexOf(y) + 1}. yere kaydedildi`, 1); kartKapat(); }, anamenu: () => { kaydet(); S = null; kart = null; kartCiz(); menuAcik = true; $('menu').hidden = false; $('oyun').hidden = true; sayfa('ana');  },
    kapat: kartKapat, panelkapat: () => { panel = false; }, sekme: v => { if (!acikMi(v) && !FX.az) $('liste').animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 190, easing: 'ease-out' }); panel = true; sekme = v; if (rehber) rehberAdim(rehber.n); if (v === 'urun') urunHazirla(); $('liste').scrollTop = 0; }, zum: v => { sahne.tut = false; +v ? sahne.yakinlas(+v) : sahne.gz = { z: 1, u: 0, v: 0 }; }, yazsekme: v => { yazSekme = v; }, marka: v => { marka = v; },
    ayrinti: () => { kart.ac = !kart.ac; kartCiz(); $('kart').scrollTop = 0; },
    siparis: v => { const o = S.sip.find(x => x.id === +v); o && kartAc({ t: 'siparis', id: o.id, y: enIyi(o), h: ayar.oneri.yavas && o.zor >= 16 ? 'yavas' : 'normal', f: M.varsayilanFil(S, o) }); }, k: (v, d) => { kart[d.a] = d.a === 'y' ? +v : v; kartCiz(); },
    basla: () => { const o = S.sip.find(x => x.id === kart.id), y = kart.y, a = orta($('kart').querySelector('h2')); if (!hata(M.basla(S, kart.id, kart.y, kart.h, kart.f))) { FX.gonder(a, makineYeri(y), buyuk(o.ad)); kartKapat(); } }, albasla: (v, d) => { if (!hata(M.filamentAl(S, kart.f, +d.n))) IS.basla(); },
    makine: v => kartAc({ t: 'makine', i: +v }), duzelt: v => { if (M.duzelt(S, +v)) { SES.yeni(); sahne.gorev(S, +v, 'duzelt'); haber(`${kimAd(M.hangiIsci(S, +v))} hallediyor`); } if (kart) kartKapat(); },
    tekrar: (v, d) => { if (+d.n && hata(M.filamentAl(S, S.yaz[v].is.fil, +d.n))) return; if (!hata(M.tekrar(S, +v))) { sahne.gorev(S, +v, 'duzelt'); kartKapat(); } }, iptal: v => { M.iptal(S, +v); kartKapat(); }, cikar: (v, d) => { M.siradanCikar(S, +v, +d.n); kartCiz(); },
    bakim: v => { if (!hata(M.bakim(S, +v))) { sahne.gorev(S, +v, 'duzelt'); haber('Bakım yapıldı', 1); kartCiz(); } }, devre: v => { const n = S.yaz[v].sira.some(q => !q.o.urun); if (hata(M.devre(S, +v))) return; const y = S.yaz[v]; kart.sat = 0; haber(!y.kapali ? 'Makine yeniden açık' : (y.is ? 'Bu baskıdan sonra yeni iş almaz' : 'Makine kapandı') + (n ? '. Sıradaki işler listeye döndü' : ''), 1); kaydet(); cizHepsi(); kartCiz(); }, satsor: () => { kart.sat = 1; kartCiz(); }, sat: v => { const y = S.yaz[v], ad = M.MODELLER[y.m].ad, n = M.satisFiyati(y), d = [y.is, ...y.sira].some(q => q && !q.o.urun), no = M.yerNo(S, +v); if (!hata(M.sat(S, +v))) { SES.para(); haber(`${ad} satıldı, +${tl(n)}${d ? '. Siparişi listede' : ''}`, 1); kaydet(); delete sahne.bitti[no]; delete sahne.yeni[no]; kartKapat(); } },
    'yaziciya-bak': v => kartAc({ t: 'yazici', m: +v }), satinal: v => { if (!hata(M.satinAl(S, +v, bosYer ?? undefined))) { bosYer = null; SES.para(); sahne.geldi(M.yerNo(S, S.yaz.length - 1)); setTimeout(SES.gum, FX.az ? 0 : 480); { const i = S.yaz.length - 1; setTimeout(() => S && FX.konfeti(makineYeri(i).x, makineYeri(i).y, 22), 520); } haber(M.MODELLER[v].ad + ' kuruldu', 1); yazSekme = 'benim'; kartKapat(); kaydet(); } },
    filgit: v => { filTur = v; panel = true; sekme = 'filament'; kartKapat(); $('liste').scrollTop = 0; }, filtur: v => { filTur = v; $('liste').scrollTop = 0; },
    filal: (v, d) => { if (!hata(M.filamentAl(S, v, +d.n))) haber(`${d.n} kg ${M.FILAMENT[v].ad} geldi`, 1); }, 'buyut-sor': () => kartAc({ t: 'buyut' }), buyut: () => { if (!hata(M.buyut(S))) { if (kart) kartKapat(); SES.zafer(); haber(M.ALAN[S.alan].ad + ' senin', 1); kaydet(); if (!FX.az) { $('tuval').animate([{ transform: 'scale(1.16)', opacity: .35 }, { transform: 'scale(.985)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'ease-out' }); $('etiketler').animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], { duration: 800 }); } const a = orta($('sahne')); FX.konfeti(a.x, a.y, 40); } },
    calisan: () => kartAc({ t: 'calisan' }), adkaydet: () => { adOku(); kartKapat(); kaydet(); },
    iseal: () => { adOku(); const ad = S.aday.ad; if (!hata(M.iseAl(S, S.aday))) { SES.para(); haber(ad + ' işe başladı', 1); kartAc({ t: 'vazife', i: M.isci(S) - 1 }); kaydet(); } }, baskaaday: () => { adOku(); H.aday(S, true); kartCiz(); }, cikart: v => { adOku(); if (kart.cik !== +v) kart.cik = +v; else { M.isCikar(S, +v); kart.cik = null; sahne.npc = []; kaydet(); } kartCiz(); },
    faruk: () => { if (!farukVar()) return haber('Faruk ile henüz tanışmadın'); S.faruk.gor = Faruk.hafta(S); kartAc({ t: 'faruk', selam: Faruk.selam(S) }); },
    fkonu: (v, d) => { const c = Faruk.sor(S, v, v === 'elmas' ? E : d.n || undefined, L.GUC), soru = Faruk.KONU.find(x => x[0] === v)[1]; S.faruk.gor = Faruk.hafta(S); if (kart?.t !== 'faruk') kartAc({ t: 'faruk', konu: v, soru, c }); else { Object.assign(kart, { konu: v, soru, c }); kartCiz(); $('kart').scrollTop = 0; } kaydet(); },
    fsor: () => { const t = kart?.t; if (t === 'calisan') adOku(); kart.far = t === 'yazici' ? Faruk.sor(S, 'yazici', kart.m) : t === 'siparis' ? Faruk.sor(S, 'siparis', S.sip.find(o => o.id === kart.id)) : Faruk.sor(S, t === 'buyut' || t === 'alan' ? 'yer' : t === 'kredi' || t === 'donanim' ? t : ['dukkan', 'dukkanac', 'teklif'].includes(t) ? t : t === 'vazife' ? 'vazife' : 'calisan', t === 'vazife' ? kart.i : kart.s); kartCiz(); kaydet(); },
    alanac: () => kartAc({ t: 'alan' }), isletme: () => kartAc({ t: 'isletme' }), donanim: () => kartAc({ t: 'donanim' }), donal: v => { if (!hata(M.donanimAl(S, v))) { SES.para(); haber(M.DONANIM[v].ad + ' senin', 1); kaydet(); kartCiz(); } },
    yeral: v => { bosYer = +v; IS.yazal(); }, yazal: () => { panel = true; sekme = 'yazici'; yazSekme = 'al'; $('liste').scrollTop = 0; },
    kredi: () => kartAc({ t: 'kredi' }), kredial: () => { if (!kart.emin) { kart.emin = 1; return kartCiz(); } if (hata(M.krediAl(S))) return; SES.para(); const t = M.krediBorc(S); kartKapat(); paraUcur(orta($('sahne')), t.tl); haber(`${tl(t.tl)} kredi kasana girdi`, 1); kaydet(); },
    kredikapat: () => { const n = S.kredi.biten; if (hata(M.krediKapat(S))) return; SES.zafer(); kartKapat(); haber(S.kredi.biten > n ? 'Borcun bitti, banka sana daha çok güveniyor' : 'Borcun bitti', 1); kaydet(); },
    fkur: () => { const { y, h, f } = kart.far.kur; Object.assign(kart, { y, h, f }); kartCiz(); },
    'fil-al': (v, d) => { if (hata(M.filamentAl(S, v, +d.n))) return; SES.para(); haber(`${d.n} kg ${M.FILAMENT[v].ad} geldi`, 1); if (kart?.t === 'faruk') { kart.c = { k: '', y: 'Hayırlı olsun, kanka! Kuru yerde sakla, nem kaparsa çıtır çıtır kırılır.' }; kart.soru = ''; } kaydet(); kartCiz(); },
    vazifeler: v => { if (kart?.t === 'calisan') adOku(); kartAc({ t: 'vazife', i: +v }); }, vazifesec: v => { if (!hata(M.vazifeVer(S, kart.i, v))) { kaydet(); kartCiz(); } }, vazifetamam: () => { const i = kart.i; M.vazifeVer(S, i, M.vazife(S, i)); kaydet(); haber(`${S.calisan[i]}: ${M.VAZIFE[M.vazife(S, i)].hal.toLocaleLowerCase('tr')}`, 1); kartAc({ t: 'calisan' }); },
    izin: () => kartAc({ t: 'izin' }), izintamam: () => { kartKapat(); panel = true; sekme = 'siparis'; $('liste').scrollTop = 0; },
    vekil: () => { if (kart?.t === 'calisan') adOku(); kartAc({ t: 'vekil' }); }, vekilac: () => { const V = S.vekil; V.acik = !V.acik; V.eksik = null; kaydet(); kartCiz(); cizHepsi(); }, vekiltarz: v => { S.vekil.tarz = v; kaydet(); kartCiz(); cizHepsi(); },
    sahne: () => S.hik.bekle && kartAc({ t: 'sahne', id: S.hik.bekle }), sahnesec: v => { const kk = S.kasa; if (H.secim(S, +v)) { if (/^vekil/.test(kart.id)) { panel = true; sekme = 'siparis'; $('liste').scrollTop = 0; } SES.para(); paraUcur(orta($('kart').querySelector('.yuz')), S.kasa - kk); kart.c = +v; kartCiz(); $('kart').scrollTop = 0; kaydet(); } },
    oneri: v => { oneriCevir(v); menuAcik ? menuCiz() : kartCiz(); }, ipsek: v => { kartKapat(); panel = true; sekme = v; $('liste').scrollTop = 0; }, 'm-ipuc': () => sayfa('ipuc'),
    ipucu: () => { if (!ayar.ipucu) { ayar.ipucu = true; yaz('ayar', ayar); } ipSayfa = 0; kartAc({ t: 'ipucu' }); }, ipac: () => { if (kart.ac) return IS.ipgit(1); kart.ac = true; kartCiz(); }, ipgit: v => { ipSayfa = (ipSayfa + +v + IPUCU.length) % IPUCU.length; kart.ac = false; kartCiz(); },
    ben: (v, d) => { benOku(); S.ben[d.a] = +v; kart.tep = onZ; kart.tepN = (kart.tepN || 0) + 1; if (d.a === 'kadin') { S.ben.model = +v; if (kart.yeni) hikKur(); } kartCiz(); }, oda: (v, d) => { benOku(); S[d.a] = +v; kart.aks = d.a === 'isik'; kartCiz(); }, tarz: v => { Object.assign(S, K.TARZ[v][1]); kart.aks = false; kartCiz(); }, kimtamam: () => kimTamam(),
    dekorvaz: () => { benOku(); Object.assign(S, kart.asil); kart.aks = false; kartCiz(); }, dekoral: () => { benOku(); const q = sepet(), kur = kart.t === 'atolyekur'; if (hata(M.dekorAl(S, q.L, q.tl, kur ? KALSIN : 0))) return; kart.asil = odaHal(); kart.aks = false; SES.para(); kaydet(); if (kur) return kartKapat(); haber('Yeni süslerin yerinde', 1); kartCiz(); cizHepsi(); }, susle: v => { if (!S.ben) benKur(); kartAc({ t: 'susle', s: v || 'ben' }); }, suslesek: v => { benOku(); kart.s = v; kartCiz(); $('kart').scrollTop = 0; },
    kutu: () => OD.kutuVar(S) && kartAc({ t: 'kutu', a: 0 }), gunhediye: () => kartAc({ t: 'gunhediye' }),
    kutuac: () => {
      if (kart?.t !== 'kutu' || kart.a) return; const k = kart, o = OD.kutuAc(S); if (!o) return kartKapat(); if (o.tur === 'para') kasaTut = performance.now() + OD.A.kutu.merak + 900; k.o = odIsle(o); kaydet(); k.a = 1; SES.tikla(); kartCiz();
      setTimeout(() => {
        const acik = kart === k, a = orta(acik ? document.querySelector('.kutuac') : null); if (!S || menuAcik) return; k.a = 2; if (acik) { kartCiz(); FX.konfeti(a.x, a.y, { buyuk: 70, orta: 34, kucuk: 14 }[o.boy]); } else haber(`Kutudan çıktı: ${o.giz ? 'Sürpriz' : odAd(o)}`, 1);
        if (o.boy === 'kucuk') SES.para(); else SES.zafer(); titre(o.boy === 'buyuk' ? [60, 50, 60, 50, 140] : [40, 40, 60]); odGoster(o, a);
      }, FX.az ? 0 : OD.A.kutu.merak);
    },
    hediyeal: () => { const a = orta(document.querySelector('.gunler .bugun')), o = OD.girisAl(E, S); if (!o) return kartKapat(); odIsle(o); elYaz(); kaydet(); SES.para(); titre(25); FX.konfeti(a.x, a.y, 18); kartKapat(); odGoster(o, a); haber(`Günün hediyesi: ${odAd(o)}`, 1); },
    odulal: () => kartKapat(), odulgiy: v => { S.ben.giy = +v; benSakla(); kartKapat(); }, oto: () => { adOku(); S.oto = !S.oto; kaydet(); kartCiz(); }, geceoto: () => { adOku(); oneriCevir('gece'); kartCiz(); },
    karbol: v => { benOku(); kart.kb = v; kartCiz(); $('kart').scrollTop = 0; ortala(); },
    odabol: v => { kart.b = v; kart.aks = false; kartCiz(); $('kart').scrollTop = 0; },
    sakla: v => { S.sakla = { ...S.sakla, [v]: !S.sakla?.[v] }; kaydet(); kartCiz(); },
    esyaal: v => { if (!hata(M.esyaAl(S, v, K.ESYA[v][1]))) { SES.para(); haber(K.ESYA[v][0] + ' geldi', 1); kaydet(); kartCiz(); } },
    elmas: () => { E.gordu = 1; elYaz(); kartAc({ t: 'elmas' }); }, elsek: v => { kart.s = v; kartCiz(); $('kart').scrollTop = 0; },
    elguc: v => { if (E.guc[v] || !elOde(L.GUC[v][1])) return; E.guc[v] = 1; elYaz(); elBagla(); SES.zafer(); haber(L.GUC[v][0] + ' senin', 1); kaydet(); kartCiz(); },
    elozel: v => { const x = L.OZEL[v]; if ((x.esya ? E.esya[x.esya] : E.giy.includes(x.giy)) || !elOde(x.el)) return; if (x.esya) E.esya[x.esya] = 1; else { E.giy.push(x.giy); if (S.ben) { S.ben.giy = x.giy; benSakla(); } } elYaz(); elBagla(); SES.zafer(); haber(x.esya ? K.ESYA[x.esya][0] + ' duvarda' : K.GIY[x.giy][0] + ' üstünde', 1); kaydet(); kartCiz(); },
    eltanit: () => { if (M.etkin(S) || !elOde(L.ANLIK.tanit)) return; M.tanit(S); SES.zafer(); haber('Reklamın yayında, siparişler artıyor', 1); kaydet(); kartCiz(); },
    elyenile: () => { if (!elOde(L.ANLIK.yenile)) return; M.yenile(S); SES.yeni(); haber('Yeni siparişler geldi', 1); kaydet(); if (kart) kartKapat(); panel = true; sekme = 'siparis'; },
    eltl: () => { if (!tlVar() || !elOde(L.ANLIK.tl)) return; S.elTL = Math.floor(S.t / 168); M.ode(S, 300); SES.para(); paraUcur(orta(), 300); kaydet(); if (kart) kartCiz(); },
    elbitir: v => { const is = S.yaz[v]?.is; if (!is || is.sorun || is.bozuk || !elOde(M.bitirBedel(is))) return; M.bitir(S, +v); kartKapat(); }, elkurtar: v => { if (!S.yaz[v]?.is?.bozuk || !elOde(L.ANLIK.kurtar)) return; M.kurtar(S, +v); sahne.gorev(S, +v, 'duzelt'); haber('Baskı kurtuldu, kaldığı yerden sürüyor', 1); kaydet(); kartKapat(); },
    nobet: () => kartAc({ t: 'nobet' }), nobetver: () => { S.nobet = new Date().setHours(12, 0, 0, 0); kaydet(); kartKapat(); SES.zafer(); haber(`${S.calisan[0]} bu gece nöbette, oyunu kapatabilirsin`, 1); },
    bastan: v => { const is = S.yaz[v]?.is; if (!is?.bozuk) return; is.sorSn = 0; is.bak = 99; haber(`${S.calisan[M.tamirci(S, +v)]} baştan basıyor`); cizHepsi(); },
    elsure: v => { if (!M.gecikecek(S, +v) || !elOde(L.ANLIK.sure)) return; M.ekSure(S, +v); haber('Müşteri bekleyecek, tam ücret alırsın', 1); kaydet(); kartCiz(); },
    paket: v => kartAc({ t: 'paket', i: +v }), kazanc: () => kartAc({ t: 'kazanc' }), paketal: () => { const p = L.PAKET[kart.i]; if (hata(L.paketAl(E, kart.i))) return; elYaz(); SES.zafer(); kartKapat(); elVer(p.el, orta(), 'sahte alışveriş'); },
    reklam: () => { if (L.reklamKalan(E) > 0) kartAc({ t: 'reklam', r: E.izle % REKLAM.length, sn: 0 }); },
    rapor: () => kartAc({ t: 'rapor' }), raporsec: v => { kart.ay = +v; kartCiz(); },
    cagri: () => kartAc({ t: 'cagri' }), 'cagri-al': () => { const o = M.cagriAc(S, true); SES.para(); kartKapat(); panel = true; sekme = 'siparis'; haber(`${o.marka} siparişi listede`, 1); }, 'cagri-red': () => { M.cagriAc(S, false); kartKapat(); },
    /* Kendi ürünlerin */
    urunac: v => { urunHazirla(); if (kart) kartKapat(); panel = true; sekme = 'urun'; urunSekme = v || 'raf'; $('liste').scrollTop = 0; }, urunsek: v => { urunSekme = v; $('liste').scrollTop = 0; },
    adimgit: v => { const g = { yazici: () => IS.yazal(), donanim: () => IS.donanim(), calisan: () => IS.calisan(), magaza: () => { panel = true; sekme = 'magaza'; $('liste').scrollTop = 0; }, arge: () => IS.urunac('arge'), pazar: () => IS.urunac('pazar'), urun: () => IS.urunac('raf') }[v]; if (kart) kartKapat(); if (g) g(); else { panel = true; sekme = v; $('liste').scrollTop = 0; } },
    adimal: () => { const a = orta(document.querySelector('.adim') || $('liste')), n = U.adimAl(S); if (!n) return; SES.para(); titre(40); paraUcur(a, n); FX.konfeti(a.x, a.y, 20); kaydet(); if (kart?.t === 'hedefler') kartCiz(); },
    yeniurun: () => kartAc({ t: 'yeniurun', v: U.acik(S)[U.acik(S).length - 1], r: S.raf.moda.renk }), yusec: (v, d) => { kart[d.a] = d.a === 'r' ? +v : v; kartCiz(); },
    yutamam: () => { const t = kart.v; if (hata(U.yeniUrun(S, t, kart.r))) return; const p = S.raf.L[S.raf.L.length - 1]; SES.zafer(); kartKapat(); urunBas(p.id); kaydet(); },
    urun: v => kartAc({ t: 'urun', i: +v }), urunbas: v => urunBas(+v), ufiyat: v => { const p = U.bul(S, kart.i); p.elle = 1; U.fiyatVer(S, p.id, +v); kart.far = null; kartCiz(); }, urenk: v => { U.bul(S, kart.i).r = +v; kaydet(); kartCiz(); },
    uoto: v => { const p = U.bul(S, +v); p.oto = !p.oto; kaydet(); if (kart) kartCiz(); }, ufaruk: () => { const p = U.bul(S, kart.i); kart.far = Faruk.sor(S, 'urunfiyat', p); kartCiz(); }, ufkur: v => { const p = U.bul(S, kart.i); p.fiyat = +v; p.elle = 1; kart.far = null; SES.para(); kaydet(); kartCiz(); },
    uyenile: v => { if (hata(U.yenile(S, +v))) return; SES.yeni(); haber('Yeni tasarım rafta, tutacak mı görelim', 1); kaydet(); kartCiz(); }, ukaldir: v => { if (!kart.emin) { kart.emin = 1; return kartCiz(); } if (hata(U.kaldir(S, +v))) return; kaydet(); kartKapat(); },
    argebas: v => { if (hata(U.arBasla(S, v))) return; SES.para(); haber(`${U.AR[v].ad} araştırması başladı`, 1); kaydet(); }, ureklam: () => { if (hata(U.reklamVer(S))) return; SES.zafer(); haber('Reklamın yayında, 3 gün çok satarsın', 1); kaydet(); },
  };
  Object.assign(IS, {
    dukkan: v => { onYukle(Z.vitrinler(S).map(t => UR.adres(t, U.RENK[(U.TURLER.indexOf(t) * 3 + 2) % 7][1], 3))); kartAc({ t: 'dukkan', s: +v }); }, dukkanac: v => kartAc({ t: 'dukkanac', s: +v, v: Z.vitrinler(S)[0] }),
    magaza: () => { if (S.yaz.length < M.MAGAZA.makine) return haber(`Önce ${M.MAGAZA.makine} makinen olsun`); if (S.raf.sira > 1) return haber('Önce semtin birincisi ol'); IS.dukkanac(0); },
    dkvit: v => { kart.far = null; if (kart.t === 'dukkanac') kart.v = v; else { hata(Z.vitrin(S, kart.s, v)); kaydet(); } kartCiz(); },
    dkac: () => {
      const { s, v } = kart, ilk = !Z.say(S); if (hata(Z.ac(S, s, v))) return; kaydet(); panel = true; sekme = 'magaza'; $('liste').scrollTop = 0; $('liste')._k = null; const son = Z.say(S) >= Z.HEDEF; if (kart) kartKapat(); toren = true;
      const ad = S.ben?.ad && S.ben.ad !== 'Patron' ? S.ben.ad.toLocaleUpperCase('tr') + ' BASKI' : 'BASKI ATÖLYESİ'; document.querySelector('#dukkan h2').textContent = ilk ? 'İlk mağazan açıldı!' : son ? 'Bütün şehir senin!' : `${Z.SEMT[s].ad} mağazan açıldı!`;
      FX.magaza([S.ben ? K.gorunus(S.ben) : S.kisi[0], S.kisi[S.ben ? 0 : 1]].filter(Boolean), ad, () => { SES.zafer(); titre([80, 60, 160]); }, () => { toren = false; if (S) { if (son) { sehirBek = false; S.zincir.bitti = S.zincir.bitti || S.t; } kartAc(ilk ? { t: 'zafer' } : son ? { t: 'sehir' } : { t: 'dukkan', s }); cizHepsi(); } });
    },
    mudural: v => { const s = kart.s; if (hata(Z.mudurAl(S, s, +v))) return; SES.para(); haber(`${Z.dukkan(S, s).mud.ad} işe başladı`, 1); kart.far = null; kaydet(); kartCiz(); $('kart').scrollTop = 0; }, dkbuyut: () => { if (hata(Z.gelistir(S, kart.s))) return; SES.zafer(); const m = orta($('kart')); FX.konfeti(m.x, m.y, 26); haber(`${Z.SEMT[kart.s].ad} mağazan büyüdü`, 1); kaydet(); kartCiz(); },
    olay: () => S.zincir.olay && kartAc({ t: 'olay', o: S.zincir.olay }), olaysec: v => { const c = Z.cevapla(S, +v); if (!c) return kartKapat(); kart.c = c; if (c.tl > 0) { SES.para(); paraUcur(orta($('kart')), c.tl); } else SES.yeni(); kaydet(); kartCiz(); },
    teklif: () => S.soz.teklif && kartAc({ t: 'teklif' }), sozal: () => { if (hata(Z.sozAl(S))) return; SES.zafer(); haber('Sözleşme imzalandı, işler makinelere giriyor', 1); kartKapat(); kaydet(); }, sozret: () => { Z.sozRet(S); kartKapat(); kaydet(); },
    sozpaz: v => { const z = S.soz.teklif, r = Z.sozPazarlik(S, +v); if (!r) return; SES[r.fark ? 'para' : 'sorun'](); kaydet(); if (r.k === 'gitti') { kartKapat(); return haber(`${z.marka}: ${PAZSOZ(r)}`); } kart.r = r; kart.far = null; kartCiz(); },
    sippaz: v => { const o = S.sip.find(x => x.id === kart.id), r = o && Z.sipPazarlik(S, o.id, +v); if (!r) return; SES[r.fark ? 'para' : 'sorun'](); kaydet(); if (r.k === 'gitti') { kartKapat(); return haber(`${o.marka}: ${PAZSOZ(r)}`); } kart.paz = r; kart.pz = 0; kart.far = null; kartCiz(); }, pazac: () => { kart.pz = !kart.pz; kartCiz(); },
    hedefler: () => kartAc({ t: 'hedefler' }), sok: () => { if (!S.sok.L.length) return; sokT = 0; sokKilit = false; sokTut = null; sokSon = -1e9; kartAc(sokYeni({ t: 'sok', kim: S.sok.L[0].id })); }, onunac: () => { onunAcik = !onunAcik; },
  });
  tel.addEventListener('click', e => {
    if (!rehber || e.target.closest('#rehber,#atla')) return; const a = rehber.L[rehber.n]; if (a.dokun && e.target.closest(a.hedef)) return;
    e.stopPropagation(); e.preventDefault(); if (rehber.tek && !a.dokun) return rehberBitir(); $('rehber').classList.remove('salla'); void $('rehber').offsetWidth; $('rehber').classList.add('salla');
  }, true);
  tel.addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (!b || b.disabled) return; if (kart && AKAR[kart.t] && !rehber && !b.closest('#kart') && !['zum', 'panelkapat'].includes(b.dataset.is)) kartKapat(); IS[b.dataset.is]?.(b.dataset.v, b.dataset); SES.tik(); if (S) cizHepsi(); });
  // Karaktere dokununca süsleme, çalışana dokununca ekip açılır
  $('sahne').addEventListener('click', e => { if (!S || rehber || kart || toren || menuAcik || e.target.closest('[data-is],button')) return; const q = Yon.nokta(e, $('sahne')), k = sahne.kim(q.x, q.y); if (k === null) { const [x, y] = sahne.rafYer(S); if (S.raf.L.length && Math.hypot(q.x - x, q.y - y) < 34) { e.stopPropagation(); SES.tik(); IS.urunac('raf'); cizHepsi(); } return; } e.stopPropagation(); SES.tik(); k === 'ben' ? IS.susle('ben') : IS.calisan(); });
  document.querySelector('#panel>header button').innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6"/></svg>'; $('b-menu').onclick = () => { kaydet(); kartAc({ t: 'menu' }); }; $('b-dur').onclick = () => { durdu = !durdu; ust(); }; $('b-hiz').onclick = () => { S.hiz = rehber ? 2 : S.hiz === 1 ? 2 : 1; if (!S.deneme) { ayar.oneri.hiz = S.hiz === 2; yaz('ayar', ayar); } ust(); }; $('perde').onclick = carpiGoster;
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (kart) kartKapat(); else if (panel && S) { panel = false; cizHepsi(); } } if (e.key === 'Enter' && /^ad\d$/.test(e.target.id)) IS.adkaydet(); if (e.key === 'Enter' && /^(ben|sev)ad$/.test(e.target.id)) { benOku(); e.target.blur(); } });

  /* ---- Döngü: 1x hızda gündüz 1 oyun saati 2,9 sn, gece 1,5 sn (M.TEMPO) ---- */
  const kimAd = i => !i && S.izin ? S.ben?.ad || 'Atölye' : S.calisan[i];   // izin gününde iş oyuncunun karakterine kalır
  function olay(e) {
    if (e.tip === 'basladi') { if (!e.sirada) sahne.gorev(S, e.yi, 'koy', e.kim); if (!kart) FX.gonder(orta(acikMi('siparis') && [...document.querySelectorAll('#liste h2')].pop() || document.querySelector('#sekmeler [data-v=siparis]')), makineYeri(e.yi), buyuk(e.o.ad)); }
    else if (URUNOLAY[e.tip]) URUNOLAY[e.tip](e); else if (ZOLAY[e.tip]) ZOLAY[e.tip](e);
    else if (e.tip === 'sabah') { if (e.gelen) haber(`Gece ${e.gelen} sipariş geldi` + (e.konan ? `, ${e.konan} iş makineye kondu` : ''), 1); }
    else if (e.tip === 'filaldi') { SES.tik(); haber(`${S.calisan[e.kim]} ${e.kg} kg ${M.FILAMENT[e.f].ad} aldı, −${tl(e.tl)}`); } else if (e.tip === 'acti') { SES.yeni(); haber(`${S.calisan[e.kim]} telefonu açtı, ${e.marka} siparişi listede`, 1); }
    else if (e.tip === 'filyok') haber(`${kimAd(e.kim)}: ${e.tur ? e.tur + ' filament' : 'Filament'} bitti, alır mısın?`);
    else if (e.tip === 'odul') { const a = M.ODUL[e.n]; if (S.odulBekle.para) M.ode(S, K.ESYA[a.esya][1]); }
    else if (e.tip === 'izin') kaydet();   // penceresi sırası gelince açılır
    else if (e.tip === 'dondu') { if (kart?.t === 'izin') kartKapat(); SES.yeni(); haber(`${S.calisan[0]} döndü${S.vekil.acik ? ', siparişleri yeniden alıyor' : ''}`, 1); kaydet(); }
    else if (e.tip === 'bosaldi') { haber(`${M.MODELLER[S.yaz[e.yi].m].ad} işini bitirdi, kapandı`, 1); if (kart?.t === 'makine') kartCiz(); }
    else if (e.tip === 'bakim') { const kim = e.kim ?? M.hangiIsci(S, e.yi); sahne.gorev(S, e.yi, 'duzelt', kim); haber(`${kimAd(kim)} bakım yaptı, −${tl(M.BAKIM)}`); }
    else if (e.tip === 'hallet') { sahne.gorev(S, e.yi, 'bak', e.kim); haber(`${S.calisan[e.kim]} halletti`); } else if (e.tip === 'yenibas') { sahne.gorev(S, e.yi, 'bak', e.kim); haber(`${S.calisan[e.kim]} bozulan baskıyı yeniden başlattı${e.al ? ', filamentini de aldı' : ''}`, 1); } else if (e.tip === 'sorun' && M.tamirci(S, e.yi)) return; else if (e.tip === 'sorun') { SES.sorun(); titre([60, 50, 60]); } else if (e.tip === 'bozuldu') { SES.sorun(); titre(150); haber((e.nozul ? 'Baskı bozuldu, 200 TL’lik nozül de gitti' : 'Baskı bozuldu') + (M.tamirci(S, e.yi) && !(sorulur(e.yi) && (S.yaz[e.yi].is.sorSn = SOR.sn)) ? `. ${S.calisan[M.tamirci(S, e.yi)]} ilgileniyor` : '')); }
    else if (e.tip === 'bitti') { elTeslim(e); if (rehber) rehber.para = true; SES.para(); sahne.gorev(S, e.yi, 'al'); if (!e.o.veresiye) paraUcur(makineYeri(e.yi), e.tl); if (FX.az || e.gec || e.o.veresiye || e.bahsis || e.kaba) haber(e.o.veresiye ? `${e.o.kisi} teslim aldı, parası haftaya` : e.gec ? `Geç teslim, +${tl(e.tl)}` : `+${tl(e.tl)}${e.bahsis ? ', prim dâhil' : e.kaba ? ', hızlı baskı kesintisiyle' : ''}`, !e.gec); }
    else if (e.tip === 'sahne') SES.kapi(); else if (e.tip === 'gorev') { SES.zafer(); { const a = orta(document.querySelector('.adim') || $('liste')); paraUcur(a, e.tl); FX.konfeti(a.x, a.y, 26); if (!S.deneme) { elVer(L.ver(E, L.KAZAN.gorev), { x: a.x, y: a.y - 34 }, '', 420); OD.kutuVer(S); } } haber(`Haftanın görevi tamam, +${tl(e.tl)} ve ${L.KAZAN.gorev} elmas`, 1); kaydet(); }
    else if (e.tip === 'yeni') { SES.yeni(); if (!acikMi('siparis')) { cizHepsi(); const m = document.querySelector('#sekmeler [data-v=siparis] em'); if (m) FX.zipla(m); } else if (!rehber) { cizHepsi(); FX.gir([...document.querySelectorAll('#liste [data-is=siparis]')].pop()); } } else if (e.tip === 'cagri') { SES.zil(); titre([200, 120, 200]); } else if (e.tip === 'kacti') haber(`${e.marka} aradı, açmadın`);
    else if (e.tip === 'promo') { SES.zafer(); haber('Artık markalar da sipariş verecek', 1); } else if (e.tip === 'rapor') { const kr = e.rapor.kredi?.tip; if (kr === 'haciz') { sahne.bitti = {}; sahne.yeni = {}; if (['makine', 'siparis'].includes(kart?.t)) kartKapat(); } if (kr === 'kacti' || kr === 'haciz') { SES.sorun(); titre([60, 50, 60]); } else SES.zafer(); kaydet(); const ay = e.rapor.ay ? 1 : 0; if (kart) bekRapor = ay; else kartAc({ t: 'rapor', ay }); } else if (e.tip === 'yardim') haber('Komşu esnaf 1 kg filament verdi', 1);
  }
  const cizHepsi = () => { ust(); $('panel').hidden = !panel; $('oyun').classList.toggle('panelli', panel); bakis(); if (panel) { $('panelad').textContent = TUMSEKME.find(x => x[0] === sekme)[1]; koy($('liste'), LISTE[sekme](), sekme + (sekme === 'urun' ? urunSekme : '')); } koy($('cip'), S.rehber !== undefined || S.deneme ? '' : tekSerit()); uyariCubugu(); if (sahne.w) etiketler(); };
  /* Turbo: atölyeye basılı tutulduğu sürece oyun 4x akar, parmak kalkınca durur. Her gerçek gün 4 dakika (4 tane 1 dakikalık) verilir; gün içinde kalan cepte durur, gece yarısı kullanılmayan silinir ve yeniden 4 dakika olur. */
  const TURBO = { gunluk: 240, bas: 220, kat: 4 }, bugun = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, turbo = ayar.turbo = { kal: ayar.turbo?.kal ?? TURBO.gunluk, gun: ayar.turbo?.gun };
  let turboTut = false;
  function turboDolum() { const g = bugun(); if (turbo.gun !== g) { turbo.gun = g; turbo.kal = TURBO.gunluk; yaz('ayar', ayar); } return turbo.kal; }
  const mesgul = () => basili && !turboTut;   // parmak bir tuştayken ekran beklesin; turboda parmak zaten basılı, orada beklemez
  const turboAcik = () => turboTut && turbo.kal > 0 && !rehber, dkSn = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  function turboBas() {
    if (turboDolum() > 0) { turboTut = true; titre(30); SES.yeni(); return ust(); }
    haber('Bugünkü turbon bitti, yarın 4 dakika daha gelir');
  }
  function turboBirak() { if (!turboTut) return; turboTut = false; yaz('ayar', ayar); if (S) ust(); }
  {
    /* Tek parmak: basılı tutunca turbo, sürükleyince atölye kayar. İki parmak: yakınlaşma. */
    const el = $('sahne'), par = new Map(); let z = 0, yut = 0, kay = false, cift = null; const birak = () => { clearTimeout(z); z = 0; el.querySelector('.halka')?.remove(); turboBirak(); };
    const ikili = () => { const [a, b] = [...par.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; }, gezilir = () => S && !rehber && !toren && !menuAcik;
    const tut = id => { yut = performance.now() + 1e6; sahne.tut = true; try { el.setPointerCapture(id); } catch { /* parmak kalkmış olabilir */ } };
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('#hizlar button,#b-faruk,#gorunum')) return; if (e.isPrimary) { par.clear(); kay = false; cift = null; sahne.tut = false; } par.set(e.pointerId, Yon.nokta(e, el));
      if (par.size === 2 && gezilir() && !turboTut) { birak(); cift = ikili(); for (const id of par.keys()) tut(id); return; }
      birak(); if (!S || S.deneme || rehber || kart || toren || menuAcik || durdu || !e.isPrimary) return;
      const q = Yon.nokta(e, el), h = document.createElement('i'); h.className = 'halka'; h.style.cssText = `left:${q.x}px;top:${q.y}px`; h.innerHTML = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" pathLength="100"/></svg>'; el.append(h); z = setTimeout(() => { z = 0; if (kay || cift) return; yut = performance.now() + 1e6; turboBas(); if (!turboTut) h.remove(); }, TURBO.bas);
    });
    el.addEventListener('pointermove', e => {
      const o = par.get(e.pointerId); if (!o || turboTut) return; const q = Yon.nokta(e, el);   // turbo başladıktan sonra parmak kayabilir
      if (cift) { par.set(e.pointerId, q); if (par.size < 2) return; const y = ikili(); sahne.kaydir(y.x - cift.x, y.y - cift.y); sahne.yakinlas(y.d / cift.d, y.x, y.y); cift = y; return; }
      if (!kay) { if (Math.hypot(q.x - o.x, q.y - o.y) <= 12 || !gezilir()) return; birak(); kay = true; tut(e.pointerId); }
      sahne.kaydir(q.x - o.x, q.y - o.y); par.set(e.pointerId, q);
    });
    for (const a of ['pointerup', 'pointercancel']) addEventListener(a, e => { par.delete(e.pointerId); if (yut > performance.now() + 1e5 && !par.size) yut = performance.now(); if (!par.size) { sahne.tut = false; cift = null; } birak(); }); addEventListener('blur', birak); addEventListener('visibilitychange', () => { if (document.hidden) birak(); });
    el.addEventListener('wheel', e => { if (!gezilir()) return; e.preventDefault(); const q = Yon.nokta(e, el); sahne.yakinlas(Math.exp(-e.deltaY * .0016), q.x, q.y); }, { passive: false }); for (const a of ['gesturestart', 'gesturechange']) document.addEventListener(a, e => e.preventDefault());   // Safari sayfayı büyütmesin
    el.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('click', e => { if (yut && performance.now() - yut < 600 && e.isTrusted) { e.stopPropagation(); e.preventDefault(); } yut = 0; }, true);   // uzun basışın sonundaki dokunma sayılmaz
    addEventListener('pointerdown', () => { yut = 0; }, true);
  }
  function ilerle(dt) { let kal = dt * (M.gece(S) ? 1 : .5) * (turboAcik() ? TURBO.kat : S.hiz); while (kal > 0) { const d = Math.min(.1, kal); kal -= d; const ol = M.adim(S, d); for (const e of [...ol, ...H.tik(S, ol), ...U.tik(S, d, ol), ...Z.tik(S, d, ol)]) olay(e); if (kart && !AKAR[kart.t]) break; } }
  let toren = false, puanE = 0, son = 0, cizS = 0, kayS = 0, zilS = 0, geceS = 0;
  /* Ana menünün arkasında kendi kendine çalışan bir atölye durur */
  let vit = null;
  function vitrinCiz(dt) {
    if (!vit) { const s = Z.tamamla(H.tamamla(U.tamamla(M.tamamla(M.yeni())))), o = s.sip[0]; s.alan = 4; s.t = 34; s.hiz = 1; s.sip = []; s.yaz = [9, 12, 15, 21, 15, 12, 4, 18, 9, 12, 15, 4, 12, 21, 9, 15].map((m, i) => ({ ...M.yazici(m), is: { o, hiz: 'normal', fil: 'esun', sure: 10, kalan: 1 + i * .57, sorun: null, sorunda: null, bozda: null, bozuk: false } })); M.tamamla(s); vit = { s, c: new Cizim.Sahne($('kapak')) }; vit.c.menude = true; }
    for (const y of vit.s.yaz) if ((y.is.kalan -= dt * .5) <= 0) y.is.kalan = 10; vit.c.ciz(vit.s, dt);
  }
  function tur(z) {
    const dt = Math.min(.1, (z - son) / 1000 || 0); son = z;
    if (menuAcik) { if (!document.hidden && $('acilis').hidden) vitrinCiz(dt); }
    else if (S && !document.hidden) {
      if (rehber) rehberTik();
      else if (!kart && !durdu && !toren && !mesgul()) {
        if (bekRapor != null) { const ay = bekRapor; bekRapor = null; kartAc({ t: 'rapor', ay }); }
        else if (S.izin && !S.izin.gor) { S.izin.gor = 1; SES.sorun(); kartAc({ t: 'izin' }); kaydet(); }
        else if (S.odulBekle || S.gizBorc > 0) { if (!S.odulBekle) { S.gizBorc--; S.odulBekle = { n: M.ODUL.findIndex(a => a.giz) }; } const o = S.odulBekle; S.odulBekle = null; if (M.ODUL[o.n].giz) o.giz = gizSec(); SES.zafer(); titre([60, 50, 90]); kartAc({ t: 'odul', ...o }); const m = orta(); FX.konfeti(m.x, m.y - 60, 34); }
        else if (OD.kutuVar(S) && S.kutu.sor) { S.kutu.sor = false; SES.yeni(); kartAc({ t: 'kutu', a: 0 }); }
        else if (!S.deneme && S.rehber === undefined && OD.girisVar(E, S) && E.gir.sor !== OD.gun()) { E.gir.sor = OD.gun(); elYaz(); SES.yeni(); kartAc({ t: 'gunhediye' }); }
        else if (sehirBek) { sehirBek = false; SES.zafer(); kartAc({ t: 'sehir' }); }
        else if (bekGelis.length) { SES.zafer(); titre([40, 40, 80]); kartAc({ t: 'gelisti', ...bekGelis.shift() }); const m = orta(); FX.konfeti(m.x, m.y - 60, 30); }
        else if (basili) ;   // soru ve tanıtımlar turboyu bölmez
        else if (ayar.geceSor !== geceGun() && nobetZamani() && !nobetVar() && !S.cagri && (geceS += dt) > 5) { geceS = 0; ayar.geceSor = geceGun(); yaz('ayar', ayar); kartAc({ t: 'nobet' }); }
        else if (S.gordu && (yeriS += dt) > 9) yeriGelince();
      }
      const isler = (!kart || !rehber && AKAR[kart.t]) && !durdu && !toren && (!rehber || !!rehber.L[rehber.n].akar); S.elde = kart?.t === 'siparis' ? kart.id : null; if (isler) ilerle(dt * (rehber ? rehber.L[rehber.n].akar : M.TEMPO));
      { const ac_ = !!isler && turboAcik(); sahne.turbo = ac_; $('sahne').classList.toggle('turbo', ac_); if (ac_) { if ((turbo.kal -= dt) <= 0) { turbo.kal = 0; $('sahne').querySelector('.halka')?.remove(); turboBirak(); haber('Bugünkü turbon bitti, yarın 4 dakika daha gelir'); } } else if (turboTut && !isler) { $('sahne').querySelector('.halka')?.remove(); turboBirak(); } }
      if (satTL && (satS += dt) > 1.1) { const n = satTL; satTL = satS = 0; const [x, y] = sahne.rafYer(S), t = yeri($('sahne')); paraUcur({ x: Math.max(80, Math.min(t.W - 80, t.x + x)), y: Math.max(t.y + 30, t.y + y) }, n); }
      if (isler && !kart) for (const y of S.yaz) if (y.is?.sorSn > 0) y.is.sorSn -= dt;
      if (S.cagri && isler && (zilS += dt) > 1.6) { zilS = 0; SES.zil(); }
      if (kart && isler && (kartS += dt) > 1 && !mesgul() && z - elT > 1500 && kart.t !== 'susle' && kart.t !== 'calisan' && kart.t !== 'sok') { kartS = 0; kartCiz(); }   // açık penceredeki süre ve para da güncel kalır
      if (kart?.t === 'reklam' && (kart.sn += dt) >= L.REKLAM_SN) { const n = L.reklamBitti(E), a = orta(); SES.para(); kartKapat(); elVer(n, a, 'reklam ödülü'); }
      if (kart?.t === 'sok') sokTik(dt); if (kart) onizle(z / 1000); kasaTik(dt); if (S.puan > puanE + .04) { if (puanE) FX.zipla($('puan')); puanE = S.puan; } else if (S.puan < puanE) puanE = S.puan;
      sahne.ciz(S, isler || (rehber && !kart) ? dt : 0);
      if (sahne.oynuyor) etiketler();
      if ((cizS += dt) > .2 && !mesgul()) { cizS = 0; elBak(); cizHepsi(); }
      if (isler && (kayS += dt) > 5) { kayS = 0; kaydet(); }
    }
    requestAnimationFrame(tur);
  }
  setInterval(bulutaYaz, 20000);
  /* Dönünce: oyun bu arada başka sekmede ilerlediyse oradaki kayıttan sürer, menü de güncel kaydı gösterir */
  function sekmeDon() { const d = baskaSekme(); if (!d || S?.deneme) return false; kayitOku(); if (menuAcik) { menuCiz(); return false; } if (!S) return false; kart = null; if (rehber) { rehber = null; $('rehber').hidden = $('atla').hidden = true; $('rehberstil').textContent = ''; } surdur(d); return true; }
  let gizli = 0; addEventListener('visibilitychange', () => { if (!document.hidden && sekmeDon()) { gizli = 0; return; } if (!S) return; if (document.hidden) { gizli = Date.now(); kaydet(); bulutaYaz(); } else if (gizli) { const a = (Date.now() - gizli) / 36e5; gizli = 0; if (!rehber && kart?.t !== 'giris' && !['kimsin', 'atolyekur'].includes(kart?.t)) kapaliVer(a); } }); addEventListener('pagehide', () => S && kaydet());
  const hot = window.claude?.hot; hot?.snapshot?.(() => { if (S) kaydet(); return { oyunda: !!S && !S.deneme }; });
  /* Açılış ekranı gamba.js'te, oyundan bağımsız. Yazı tipi ve hesaptaki kayıt beklenir, en çok 4 sn. */
  const acilis = () => Promise.race([Promise.all([document.fonts?.ready, bulutHazir]), new Promise(r => setTimeout(r, 4000))]).then(Gamba.hazir, Gamba.hazir);
  const baslat = d => { menuCiz(); if (d?.oyunda && kayit[aktif]) { Gamba.kapat(); surdur(kayit[aktif]); } else acilis(); requestAnimationFrame(tur); };
  hot?.ready ? hot.ready(baslat) : baslat(hot?.data);
  if (location.hostname === 'localhost' || location.protocol === 'file:') window.__oyun = { Z, sokCek, get kart() { return kart; }, sokYer, sahne, turbo, turboAcik, get S() { return S; }, get muzik() { return muzik && { duzey: muzik.gain.value, durum: ses.state }; }, ayar, E, L, ac, ilerle, ciz: () => cizHepsi(), kartAc, M, H };
})();
