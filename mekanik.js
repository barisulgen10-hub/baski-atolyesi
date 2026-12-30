/* Sonradan eklenen mekaniklerin ayarları. Bütün sayılar burada durur; acik: false yapılan mekanik oyundan tamamen kalkar. window.Mekanik */
(function (kok) {
  'use strict';
  const MEKANIK = {
    /* Sürpriz kutu: haftanın görevi ve günlük hediyenin 7. günü verir. Elmasla, reklamla ya da gerçek parayla ASLA satılmaz (kumar olur).
       Ödül: [tür, miktar]. para: kaç günlük kazanç, fil: kg, turbo: saniye, giz: sürpriz kıyafet ya da eşya */
    kutu: {
      acik: true, buyuk: .05, garanti: 30, orta: .2, merak: 1700,
      kucuk: [['para', .3], ['para', .5], ['fil', 1], ['elmas', 3], ['turbo', 60]],
      ortalar: [['para', 1.2], ['fil', 3], ['elmas', 10]],
      buyukler: [['para', 5], ['elmas', 30], ['giz', 1]],
    },
    /* Günlük giriş ödülü: gerçek günde bir kere, yedi günde bir baştan. Gün kaçırınca sıra bozulmaz. enAz: kaç teslimattan sonra başlar */
    giris: { acik: true, enAz: 1, gunler: [['elmas', 3], ['para', .4], ['turbo', 60], ['fil', 1], ['elmas', 5], ['para', .8], ['kutu', 1]] },
    enAzPara: 500,   // yeni başlayanda bir günlük kazanç bundan az sayılmaz
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = MEKANIK; else kok.Mekanik = MEKANIK;
})(typeof window !== 'undefined' ? window : globalThis);
