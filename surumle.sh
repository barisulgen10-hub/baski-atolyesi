#!/bin/bash
# Her yüklemeden önce çalıştır: ayarlarda görünen sürüm tarihini yazar ve telefonun eski dosyayı kullanmasını önler.
cd "$(dirname "$0")" || exit 1
AY=(Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık)
export TZ=Europe/Istanbul; read -r g a y s k <<< "$(date '+%-d %-m %Y %H:%M %Y%m%d%H%M')"
eski=$(grep -oP "const SURUM = '\K[^']+" oyun.js); yeni=${1:-${eski%.*}.$((${eski##*.}+1))}   # numara verilmezse son hane bir artar: 28.11.24.1 -> 28.11.24.2
sed -i -E "s/const SURUM = '[^']*', TARIH = '[^']*'/const SURUM = '$yeni', TARIH = '$g ${AY[$((a-1))]} $y, $s'/" oyun.js
sed -i -E "s/(href|src)=\"(stil\.css|yon\.js|gamba\.js|motor\.js|urun\.js|urunresim\.js|hikaye\.js|kadro\.js|zincir\.js|cizim\.js|efekt\.js|sehir\.js|elmas\.js|mekanik\.js|odul\.js|muzik\.js|faruk\.js|oyun\.js)(\?v=[0-9]+)?\"/\1=\"\2?v=$k\"/" index.html
grep -o "const SURUM = .*';" oyun.js
