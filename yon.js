/* Oyun hep yatay durur. Telefon dik tutulursa bütün çerçeve yan çevrilir; ölçüler ve dokunuşlar buradan geçer. window.Yon */
(() => {
  const kok = document.documentElement, dik = matchMedia('(orientation:portrait) and (pointer:coarse)'), cer = () => document.getElementById('cerceve');
  const yaziyor = () => document.activeElement?.matches?.('input:not([type=range])');   // klavye açılınca ekran küçülür, yön değişmiş sayılmasın
  const bak = () => { if (!yaziyor()) kok.classList.toggle('donuk', dik.matches); };
  bak(); dik.addEventListener('change', bak); addEventListener('focusout', () => setTimeout(bak, 300));
  const yan = () => kok.classList.contains('donuk');
  /* Öğenin çerçeve içindeki yeri. z: eski Safari'nin küçültülmüş kutular için düzeltmesi */
  function kutu(el, z = 1) {
    const r = el.getBoundingClientRect(); let [left, top, width, height] = [r.left * z, r.top * z, r.width * z, r.height * z];
    if (yan()) { const c = cer().getBoundingClientRect(); [left, top, width, height] = [top - c.top, c.right - left - width, height, width]; }
    return { left, top, width, height, right: left + width, bottom: top + height };
  }
  function nokta(e, el) {
    let x = e.clientX, y = e.clientY; if (yan()) { const c = cer().getBoundingClientRect(); [x, y] = [y - c.top, c.right - x]; }
    if (el) { const r = kutu(el); x -= r.left; y -= r.top; } return { x, y };
  }
  window.Yon = { kutu, nokta, yan };
})();
