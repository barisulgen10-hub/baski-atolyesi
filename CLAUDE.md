# Baskı Atölyesi: proje notları

Oyunun dosyaları README.md içinde anlatılıyor. Yayından önce `./surumle.sh X.Y` çalıştırılır ve `test/` altındaki denemeler geçmelidir.

## Ücretli sürüm ve App Store

Oyunun sahibi "ücretli sürüm", "ücret" ya da "App Store" dediğinde şunları ona hatırlat:

- **Gece nöbeti** şu an ücretsiz. Gece 00.00'dan sonra oynayana bir pencere çıkar: "Bu gece siparişleri (yanındaki kişi) yönetebilir, oyun kapalıyken de kazanırsın." Ücretli sürüme geçince ücretsiz hâli kaldırılacak ve ücretli sunulacak.
  Yeri: `motor.js` içinde `NOBET`, `oyun.js` içinde `nobet`, `nobetver`, `nobetZamani`.
- Elmas marketi ve reklamlar şu an sahtedir, gerçek para almaz.
