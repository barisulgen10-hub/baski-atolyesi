/* İsim ve açılış hikayesi listeleri. Her yeni oyunda buradan rastgele seçilir. */
(function (kok) {
  'use strict';
  const KADIN = 'Elif Zeynep Merve Ayşe Selin Ece Derya Melis İrem Buse Gamze Esra Ceren Damla Pınar Yasemin Tuğçe Beren Aslı Nehir Duygu Sude Ebru Hazal Nisa Özge Cansu Yaren Dilara Şeyma Burcu Simge Eylül Nazlı Begüm Ilgın Asya Pelin Gül Sena'.split(' ');
  const ERKEK = 'Cem Emre Mert Burak Can Kerem Onur Tolga Efe Kaan Ozan Umut Barkın Yusuf Alper Deniz Furkan Sinan Hakan Eren Berk Arda Koray Selim Volkan Tuna Oğuz İlker Murat Halil Batu Yiğit Taner Ufuk Bora Rıza'.split(' ');
  const SAC = ['#16243A', '#3B2A22', '#5B3A22', '#7A4A28', '#2A2F3A', '#8C5A2B'];
  // İşi nasıl bıraktın, yazıcıyı nereye koydun
  const ACILIS = [
    'Fabrikadaki işinden ayrıldın. Tazminatınla bir A1 Combo aldın, apartmanın altındaki küçük odayı kiraladın.',
    'Baristaydın, bir sabah önlüğü çıkarıp işi bıraktın. Son maaşınla bir A1 Combo aldın, odanın bir kenarına koydun.',
    'Motokuryeydin, yağmurda sipariş taşımaktan bıktın. Motoru sattın, yerine bir A1 Combo aldın.',
    'Çağrı merkezinde günde yüz kişiye “Sizi bekletiyorum” diyordun. Kulaklığı bıraktın, küçük bir odaya A1 Combo kurdun.',
    'Yazılımcıydın, şirket küçülünce ilk sen gittin. Evde duran masayı boşalttın, üstüne bir A1 Combo koydun.',
    'Garsondun, son tepsiyi de taşıyıp ayrıldın. Biriktirdiğin bahşişlerle bir A1 Combo aldın.',
    'Üniversiteyi bitirdin, altmış yere başvurdun, kimse aramadı. Kendi işini kendin kurmaya karar verdin ve bir A1 Combo aldın.',
    'Muhasebeciydin, hep başkasının kârını hesapladın. Bu sefer kendi defterini açtın: bir A1 Combo, küçük bir oda.',
    'Gece bekçisiydin, sabaha kadar 3D yazıcı videosu izlerdin. Bir sabah eve değil, yazıcı almaya gittin.',
    'Markette kasadaydın. Kırılan sepet kulpunu evde kendin basınca herkes şaşırdı, sen de bu işe girdin.',
    'Grafikerdin, müşteriler son dakika “Logoyu büyüt” derdi. Artık logoları ekranda değil, elde tutulur hâlde yapacaksın.',
    'Oyuncakçıda çalışıyordun, kırık oyuncaklar hep çöpe giderdi. Birini tamir etmek için aldığın A1 Combo işin oldu.',
    'Otelde resepsiyondaydın, sezon bitince iş de bitti. Kışı beklemedin, bir A1 Combo alıp küçük odaya yerleştin.',
    'Taksiciydin, bir müşterin arabada 3D baskıyı anlattı, yol boyu dinledin. Ertesi gün plakayı devrettin.',
    'Emlakçıydın, herkese dükkân buldun, kendine bulamadın. Şimdilik küçük bir oda ve bir A1 Combo ile başlıyorsun.',
    'Düğünlerde gitar çalıyordun. Kırılan penanı kendin basınca grubun hepsi istedi, gitarı duvara astın.',
    'Depoda koli taşıyordun, belin iflas etti. Artık kolileri sen dolduracaksın: Bir A1 Combo aldın.',
    'Tezgâhtardın, telefon kılıfı satardın. Aynısını kendin basabileceğini öğrenince istifanı verdin.',
  ];
  // {r} ve {k}: Kız arkadaşın / Erkek arkadaşın, {g}: adı; ek almadan kullanılır
  const DESTEK = [
    '{r} {g} ilk günden yanında: “Kolileri ben hazırlarım, sen baskıya bak.”',
    '{r} {g} çayı koydu, kolları sıvadı: “Bu iş olur, ben inanıyorum.”',
    'Herkes “Yapma!” dedi, bir tek {k} {g} “Yap!” dedi. Bugün o da burada.',
    '{r} {g} kendi işinden ayrılıp sana katıldı. Artık bu ikinizin atölyesi.',
    '{r} {g} duvarları boyadı, koltuğu da o seçti. Şimdi sıra ilk siparişte.',
    '{r} {g} ilk siparişleri çoktan buldu bile: “Üç kişiye söz verdim, haberin olsun.”',
  ];
  const HEDEF = ['Hedefin belli: tabelasında kendi adın yazan bir mağaza.', 'Bir gün bu küçük odadan koca bir mağaza çıkacak.', 'Aklında tek şey var: kendi mağazanı açmak.', 'Söz verdiniz: Bir gün bu işin mağazası da olacak.'];
  // İşe alınabilecek kişiler: kim olduğu, ne der
  const ADAY = [
    ['Arkadaşın', 'Mahalleden arkadaşın. Eli işe yatkın, makineleri merak ediyor.'], ['Arkadaşın', 'Eski işinden tanışıyorsunuz. O da ayrılmış, iş arıyor.'], ['Kuzenin', 'Kuzenin bu yıl boşta. Para biriktirip araba almak istiyor.'],
    ['Stajyer', 'Meslek lisesinde makine okuyor. Yazıcıyı söküp takmayı biliyor.'], ['Çırak', 'Sanayide yetişmiş, tornavidayı iyi tutar.'], ['Komşun', 'İki sokak ötede oturuyor. Sabah ilk o gelir.'],
  ];
  /* Oyuncunun görünüşü ve atölyenin süsü: oyunun hesabını etkilemez. gom: üst, on: önlük ya da tulum */
  const MODEL = [['Kısa', 'kisa'], ['Uzun', 'uzun'], ['Topuz', 'topuz'], ['Dik', 'dik'], ['Kıvırcık', 'kivircik'], ['Küt', 'kut'], ['At kuyruğu', 'kuyruk'], ['Kel', 'kel']], AKS = ['Yok', 'Gözlük', 'Şapka', 'Kulaklık'], SACREN = ['#16243A', '#5B3A22', '#8C5A2B', '#C99A4B', '#A8472E', '#9AA6B5', '#D06A93', '#3F7DBF'];
  const GIY = [['Turuncu kapüşonlu', '#F0A233'], ['Lacivert tişört', '#2B4C7A'], ['Siyah tişört', '#2C3A4D'], ['Kırmızı gömlek', '#B5453C'], ['Yeşil tişört', '#4F8C74'], ['Pembe tişört', '#D58FA3'], ['Kot tulum', '#F1F4F7', '#3F6FA8'], ['Usta önlüğü', '#8DB6E0', '#2C3A4D'],
    ['Usta ceketi', '#B5453C', '#F1F4F7'], ['Şampiyon tulumu', '#16243A', '#F0A233'], ['Altın tulum', '#F6E3B0', '#D29A1E'], ['Smokin', '#16243A', '#F1F4F7'], ['Uzay tulumu', '#E4EAF1', '#5E6F86'], ['Neon kapüşonlu', '#2FD3BC'], ['Dinozor kostümü', '#58A56B'], ['Görünmezlik pelerini', '#A9CDEE'], ['Robot kostümü', '#B4C0CD']], GIYACIK = 11;   // ilk 11 baştan açık; sonraki 3 elmasla, son 3 sürpriz hediyeyle gelir
  const DUVAR = [['Mavi', '#3F7DBF', '#5E95CF'], ['Lacivert', '#27466E', '#365C8C'], ['Gri', '#8794A6', '#A5B1C0'], ['Beyaz', '#D3DBE4', '#E6EBF1'], ['Krem', '#D8C49C', '#E8D9B8'], ['Yeşil', '#5B9580', '#7BB09B'], ['Turuncu', '#D88B36', '#E8A657'], ['Pembe', '#C78596', '#DAA5B3'],
    ['Kiremit', '#A8553F', '#C0705A'], ['Antrasit', '#4A5563', '#5E6B7B'], ['Turkuaz', '#10B3AE', '#43CCC7'], ['Mor', '#7B45CF', '#9A6CE3'],
    ['Kırmızı', '#D43838', '#E85B58'], ['Fuşya', '#E23F8C', '#EF6BA9'], ['Sarı', '#F0BA1C', '#F9D250'], ['Canlı yeşil', '#2DB162', '#57C984']];
  const ZEMIN = [['Gri parke', '#B7C2CE', '#A8B4C2'], ['Ahşap', '#CDAB80', '#BA966B'], ['Koyu', '#8290A1', '#738193'], ['Açık', '#DCE2E9', '#CBD4DD'], ['Ceviz', '#8E6444', '#7A5236'], ['Kiremit', '#C27B5C', '#AE6A4C'], ['Mavi', '#7FA3C7', '#6C90B6'], ['Yeşil', '#8FB39F', '#7CA28D'],
    ['Kırmızı', '#D24B46', '#BC3B37'], ['Pembe', '#F29CC1', '#E384AD'], ['Mor', '#9468D6', '#8054C4'], ['Sarı', '#F3CB4B', '#E3B62B'], ['Turkuaz', '#3CC0BA', '#29A9A3'], ['Turuncu', '#F2924A', '#DF7C32'], ['Lacivert', '#2C4A78', '#213A62'], ['Siyah', '#3A424E', '#2D343E']];
  const DESEN = ['Düz', 'Çizgili', 'Tuğla', 'Lambri', 'Puantiye', 'Zikzak', 'İki renk', 'Dama'], DOSEME = ['Parke', 'Karo', 'Düz', 'Balıksırtı', 'Fayans', 'Şeritli'], PENCERE = ['Yok', 'Klasik', 'Geniş', 'Yuvarlak', 'Kemerli', 'Panjurlu'];
  const PERDE = [['Perdesiz', 'transparent'], ['Beyaz', '#F6F8FA'], ['Mavi', '#2F6FB5'], ['Turuncu', '#F0A233'], ['Yeşil', '#4F9478'], ['Pembe', '#D58FA3'], ['Kırmızı', '#D63A3A'], ['Mor', '#7E48CF']], ODA = { duvar: 0, desen: 0, zemin: 0, doseme: 0, pencere: 1, perde: 0, koltuk: 0, kmodel: 0, masa: 0, susu: 0, isik: 0, hali: 0, halir: 0, kapi: 0 };
  const KOLTUK = [['Mavi', '#2F6FB5'], ['Kırmızı', '#D63A3A'], ['Fuşya', '#E8478F'], ['Mor', '#7E48CF'], ['Turuncu', '#F2791F'], ['Sarı', '#F2BE22'], ['Yeşil', '#2FA65E'], ['Turkuaz', '#14B1AC'], ['Lacivert', '#27466E'], ['Gri', '#8794A6'], ['Krem', '#D9C7A3'], ['Siyah', '#39434F']], KMODEL = ['Kanepe', 'Berjer', 'Puf', 'Palet', 'Yok'];
  const MASA = [['Beyaz', '#D3DBE4'], ['Ahşap', '#C79A66'], ['Ceviz', '#8E6444'], ['Siyah', '#3D4D62'], ['Mavi', '#5E95CF'], ['Kırmızı', '#D9534F'], ['Pembe', '#F08DB8'], ['Mor', '#8F62DA']], SUSU = ['Yok', 'Flama', 'Ampul', 'Sarmaşık', 'Bordür'];
  const HALI = ['Yok', 'Klasik', 'Yuvarlak', 'Çizgili', 'Kareli', 'Kalp', 'Yıldız', 'Püsküllü'];   // rengi KOLTUK listesinden
  const ISIK = [['Sıcak', '#FFBA56'], ['Beyaz', '#F3F6FF'], ['Mavi', '#6FB4FF'], ['Pembe', '#FF8FB8'], ['Yeşil', '#7FE0A8']];   // akşam yanan lambaların rengi
  /* Hazır tarzlar: tek dokunuşla bütün odayı değiştirir, sonra parça parça oynanabilir */
  const TARZ = [['Klasik mavi', {}],
    ['Şeker', { duvar: 13, desen: 4, zemin: 9, doseme: 4, pencere: 3, perde: 1, koltuk: 3, kmodel: 1, masa: 6, susu: 1, isik: 3, hali: 5, halir: 1, kapi: 2 }],
    ['Kırmızı şimşek', { duvar: 12, desen: 7, zemin: 15, doseme: 1, pencere: 2, koltuk: 11, masa: 3, susu: 4, hali: 3, halir: 1, kapi: 1 }],
    ['Mor gece', { duvar: 11, desen: 5, zemin: 14, doseme: 5, pencere: 4, perde: 7, koltuk: 2, kmodel: 2, masa: 7, susu: 2, isik: 2, hali: 6, halir: 5, kapi: 3 }],
    ['Limonata', { duvar: 14, desen: 1, zemin: 12, doseme: 4, pencere: 5, perde: 1, koltuk: 6, kmodel: 1, susu: 1, hali: 2, halir: 4, kapi: 6 }],
    ['Sıcak ahşap', { duvar: 4, desen: 3, zemin: 4, perde: 1, koltuk: 4, masa: 1, susu: 3, hali: 7, halir: 1, kapi: 4 }],
    ['Fabrika', { duvar: 8, desen: 2, zemin: 2, doseme: 2, pencere: 2, koltuk: 9, kmodel: 3, masa: 3, susu: 2, hali: 4, halir: 11, kapi: 11 }],
    ['Orman', { duvar: 15, desen: 6, zemin: 1, doseme: 3, pencere: 4, koltuk: 10, masa: 2, susu: 3, hali: 2, halir: 6, kapi: 6 }],
    ['Deniz', { duvar: 10, desen: 6, zemin: 3, doseme: 5, pencere: 3, perde: 1, koltuk: 8, kmodel: 0, susu: 1, hali: 3, halir: 7, kapi: 7 }]].map(([ad, o]) => [ad, { ...ODA, ...o }]);
  const ESYA = { neon: ['Neon tabela', 0, 'Arka duvarda parlar, gece çok güzel durur.', 1], kahve: ['Kahve makinesi', 5000, 'Canın çekince gidip kahveni içersin.'], cikartma: ['Duvar çıkartması', 0, 'Kocaman bir roket. Sol duvara, saatin altına yapıştı.', 1], bitki: ['Saksı bitkisi', 800, 'Koltuğun yanına yakışır.'], tablo: ['Tablo', 600, 'Çayın üstündeki duvara asılır.'], saat: ['Duvar saati', 400, 'Oyundaki saati gösterir.'], kupa: ['Usta kupası', 0, 'Teslimatlarının hatırası.', 1], kedi: ['Atölye kedisi', 0, 'Dolaşır, en sıcak yerde uyur.', 1], disko: ['Disko topu', 0, 'Gece odayı renge boyar.', 1] };
  /* Sürpriz hediyeler: kazanılana kadar oyunun hiçbir yerinde adı geçmez */
  const SURPRIZ = {
    dino: { giy: 14, y: 'Kuyruğu bile var. Müşteri şaşırır ama siparişi verir.' }, pelerin: { giy: 15, y: 'Giyince geriye sadece kafan, ellerin ve ayakkabıların kalıyor.' }, robot: { giy: 16, y: 'Kartondan değil, bildiğin makine. Anteni yanıp sönüyor.' },
    kedi: { esya: 'kedi', y: 'Kapıdan girdi, koltuğa yattı, bir daha da çıkmadı. Artık o da ekipten.' }, disko: { esya: 'disko', y: 'Gece olunca bak. Atölye hiç böyle görünmemişti.' },
  };
  const TEN = ['#F8DAC4', '#EDBB96', '#DDA078', '#C08457', '#96603C', '#6B432B'], GOZ = [['Kahverengi', '#5B3720'], ['Ela', '#8A6A2E'], ['Yeşil', '#3F7F52'], ['Mavi', '#3B7CC4'], ['Gri', '#6D7B8A']];
  const SAKAL = ['Yok', 'Kirli', 'Bıyık', 'Sakal'], BOY = ['Kısa', 'Orta', 'Uzun'], YAPI = ['İnce', 'Normal', 'Geniş'], TUR = ['kap', 'tis', 'tis', 'gom', 'tis', 'tis', 'tulum', 'onluk', 'ceket', 'tulum', 'tulum', 'ceket', 'tulum', 'kap', 'dino', 'pelerin', 'robot'];   // TUR: GIY sırasıyla kıyafetin biçimi
  const YUZ = ['Oval', 'Yuvarlak', 'Köşeli', 'İnce'], IZ = ['Yok', 'Çil', 'Ben', 'Gamze', 'Yara'], GOZB = ['Yuvarlak', 'Badem', 'Kısık', 'İri'], KAS = ['Doğal', 'Kalın', 'İnce', 'Kavisli'], BURUN = ['Küçük', 'Düz', 'Geniş', 'Kemerli'], AGIZ = ['Gülen', 'Sırıtan', 'Sakin', 'Muzip'], RUJ = [['Doğal', '#B8504C'], ['Pembe', '#DE6E8E'], ['Kırmızı', '#C22E3A'], ['Mürdüm', '#7E3557']];
  const BEN = { ad: '', kadin: 0, model: 0, sac: 0, giy: 0, aks: 0, ten: 1, goz: 0, sakal: 0, boy: 1, yapi: 1, yuzb: 0, iz: 0, gozb: 0, kas: 0, burun: 0, agiz: 0, ruj: 0 };
  /* Ekipteki kişinin yüzü: adından çıkar, bir kere belirlenir, ismi değişse de aynı kalır */
  function kisilik(ad, kadin) {
    let h = 7; for (const x of ad) h = h * 31 + x.codePointAt(0) >>> 0; const al = L => { const v = L[h % L.length]; h = h / L.length + 97 >>> 0; return v; };
    return kadin ? { tip: al(['uzun', 'kuyruk', 'kut', 'uzun', 'kivircik', 'topuz']), ten: al([TEN[0], TEN[1], TEN[1], TEN[2]]), goz: al(GOZ)[1], sakal: 0, boy: al([0, 1, 1]) } : { tip: al(['kisa', 'dik', 'kisa', 'kivircik']), ten: al([TEN[0], TEN[1], TEN[2], TEN[2]]), goz: al(GOZ)[1], sakal: al([0, 1, 0, 3, 2]), boy: al([1, 1, 2]) };
  }
  const gorunus = b => ({ kadin: !!b.kadin, tip: MODEL[b.model][1], sac: SACREN[b.sac], gom: GIY[b.giy][1], on: GIY[b.giy][2] || null, tur: TUR[b.giy], aks: b.aks, ten: TEN[b.ten], goz: GOZ[b.goz][1], sakal: b.kadin ? 0 : b.sakal, boy: b.boy, yapi: b.yapi, yuzb: b.yuzb, iz: b.iz, gozb: b.gozb, kas: b.kas, burun: b.burun, agiz: b.agiz, ruj: b.kadin && b.ruj ? RUJ[b.ruj][1] : null });
  /* Süs fiyatları (TL), listelerle aynı sırada. İlk seçenekler dükkanla birlikte gelir, ücretsizdir. */
  const kat = (n, a, m = n, b = a) => Array.from({ length: n }, (_, i) => !i ? 0 : i < m ? a : b);
  const FIYAT = { duvar: kat(16, 40, 10, 60), desen: [0, 50, 90, 120, 60, 80, 50, 70], zemin: kat(16, 60, 8, 80), doseme: [0, 90, 40, 150, 120, 70], pencere: [0, 0, 150, 120, 180, 140], perde: kat(8, 40, 6, 50), kapi: kat(12, 50), koltuk: kat(12, 60), kmodel: [0, 180, 90, 120, 0], masa: kat(8, 50), susu: [0, 60, 90, 110, 50], isik: kat(5, 40), hali: [0, 120, 100, 110, 110, 160, 150, 180], halir: kat(12, 30) };
  const TAKIM = .2;   // hazır tarzı bütün alınca indirim
  const api = { FIYAT, TAKIM, KADIN, ERKEK, SAC, ACILIS, DESTEK, HEDEF, ADAY, MODEL, AKS, SACREN, GIY, GIYACIK, SURPRIZ, DUVAR, ZEMIN, DESEN, DOSEME, PENCERE, PERDE, ODA, KOLTUK, KMODEL, MASA, SUSU, HALI, ISIK, TARZ, YUZ, IZ, GOZB, KAS, BURUN, AGIZ, RUJ, ESYA, TEN, GOZ, SAKAL, BOY, YAPI, kisilik, BEN, gorunus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Kadro = api;
})(typeof window !== 'undefined' ? window : globalThis);
