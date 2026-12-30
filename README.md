# Baskı Atölyesi

Telefonda hep yatay oynanan 3D yazıcı işletme oyunu. Solda atölye (iki parmakla yakınlaşır, tek parmakla kayar), sağda canlı sütun durur; iş sürerken açılan pencereler (`AKAR`) o sütunda açılır. Kurulum istemez, `index.html` dosyasını açmak yeterli.

- `motor.js`: oyunun hesapları (sipariş, fiyat, başarı ihtimali, haftalık rapor)
- `urun.js`: oyuncunun kendi ürünleri, Ar-Ge, rakipler ve adım adım hedefler
- `zincir.js`: mağazalar, müdürler, sözleşmeler, pazarlık ve elle sökme
- `odul.js`: sürpriz kutu ve günlük giriş ödülü
- `mekanik.js`: bu eklerin bütün sayıları ve açma kapama ayarları
- `urunresim.js`: ürünlerin kaliteye göre değişen çizimleri
- `cizim.js`: atölye çizimi
- `faruk.js`: yan komşu Faruk’un tavsiyeleri ve haftalık fırsatları
- `muzik.js`: arka plan müziği (notalardan üretilir)
- `oyun.js`: ekranlar, ses, kayıt
- `stil.css`: görünüm
- `surumle.sh`: yüklemeden önce sürüm tarihini yazar
- `test/`: denemeler (`node test/ekran.js <klasör>`, `node test/bulut.js`, `node test/denge.js`, `node test/muzik.js`)

Kayıt, oynanan telefonun tarayıcısında durur.

`yon.js`: Oyunu hep yatay tutar; telefon dikken çerçeveyi çevirir. Ekran ölçüsü ve dokunuş yeri hep `Yon.kutu` ve `Yon.nokta` ile alınır.

`gamba.js`: Gamba Game Studios açılış ekranı. Oyundan bağımsızdır, başka oyuna aynen kopyalanır; nasıl kullanılacağı dosyanın başında yazar.
