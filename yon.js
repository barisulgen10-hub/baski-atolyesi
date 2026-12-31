/* Oyun hep yatay durur. Telefon dik tutulursa bütün çerçeve yan çevrilir; ölçüler ve dokunuşlar buradan geçer.
   Telefon yanken yükseklik azdır: her şey bir miktar küçültülür ki atölyeye yer kalsın. window.Yon */
(() => {
  const kok = document.documentElement, dik = matchMedia('(orientation:portrait) and (pointer:coarse)'), cer = () => document.getElementById('cerceve');
  const yaziyor = () => document.activeElement?.matches?.('input:not([type=range])');
  const aci = () => window.orientation ?? screen.orientation?.angle ?? 0;   // 90: telefon sola yatık, -90 / 270: sağa yatık
  /* Klavye açılınca pencere kısalır ve yön karışır; yazarken telefonun kendi açısına bakılır */
  const dikMi = () => yaziyor() && matchMedia('(pointer:coarse)').matches ? aci() % 180 === 0 : dik.matches;
  let ters = false;   // telefon en son hangi yana yatıksa dikken de oyun aynı yana bakar, yani dönmez
  let o = 1; const deneme = +new URLSearchParams(location.search).get('olcek');
  const bak = () => {
    const d = dikMi(), a = aci(); if (!d && a % 180) ters = a === -90 || a === 270;
    kok.classList.toggle('donuk', d); kok.classList.toggle('ters', d && ters); if (yaziyor()) return; const h = innerHeight;
    o = deneme || (d || h > 520 ? 1 : Math.max(.8, Math.min(.9, h / 400))); kok.style.setProperty('--o', o);
  };
  bak(); dik.addEventListener('change', bak); addEventListener('resize', bak); addEventListener('orientationchange', bak); addEventListener('focusout', () => setTimeout(bak, 300));
  /* Oyunun dış kutuları hiç kaymaz. iPhone klavye açılınca ya da bir pencere yandan girerken onları kaydırıp öyle bırakabiliyor: anında yerine döner. */
  const SABIT = '#cerceve,#telefon,#oyun,#menu,#sahne,#panel,#yuva';
  function yerine() {
    for (const e of document.querySelectorAll(SABIT)) if (e.scrollLeft || e.scrollTop) e.scrollLeft = e.scrollTop = 0;
    if (!yaziyor()) for (const e of [document.body, document.scrollingElement]) if (e && (e.scrollLeft || e.scrollTop)) e.scrollLeft = e.scrollTop = 0;
    if (!yaziyor() && (scrollX || scrollY)) scrollTo(0, 0);
  }
  addEventListener('scroll', e => { if (e.target === document || e.target.matches?.(SABIT + ',body')) yerine(); }, true);
  const topla = () => { for (const s of [0, 120, 400, 900]) setTimeout(() => { bak(); yerine(); }, s); };   // klavye ve Safari çubukları yerine otururken
  for (const o of ['focusout', 'pageshow', 'orientationchange']) addEventListener(o, topla); document.addEventListener('visibilitychange', topla); window.visualViewport?.addEventListener('resize', topla);
  const yan = () => kok.classList.contains('donuk');
  const tersMi = () => kok.classList.contains('ters');
  /* Öğenin çerçeve içindeki yeri. z: eski Safari'nin küçültülmüş kutular için düzeltmesi */
  function kutu(el, z = 1) {
    const r = el.getBoundingClientRect(); let [left, top, width, height] = [r.left * z, r.top * z, r.width * z, r.height * z];
    if (yan()) { const c = cer().getBoundingClientRect(); [left, top, width, height] = tersMi() ? [c.bottom - top - height, left - c.left, height, width] : [top - c.top, c.right - left - width, height, width]; }
    left /= o; top /= o; width /= o; height /= o; return { left, top, width, height, right: left + width, bottom: top + height };
  }
  function nokta(e, el) {
    let x = e.clientX, y = e.clientY; if (yan()) { const c = cer().getBoundingClientRect(); [x, y] = tersMi() ? [c.bottom - y, x - c.left] : [y - c.top, c.right - x]; } x /= o; y /= o;
    if (el) { const r = kutu(el); x -= r.left; y -= r.top; } return { x, y };
  }
  window.Yon = { kutu, nokta, yan, olcek: () => o };
})();
