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
  const MODEL = [['Kısa', 'kisa'], ['Uzun', 'uzun'], ['Topuz', 'topuz'], ['Dik', 'dik'], ['Kıvırcık', 'kivircik'], ['Küt', 'kut'], ['At kuyruğu', 'kuyruk'], ['Kel', 'kel']], AKS = ['Yok', 'Gözlük', 'Şapka', 'Kulaklık'], SACREN = ['#16243A', '#5B3A22', '#8C5A2B', '#C99A4B', '#A8472E', '#9AA6B5'];
  const GIY = [['Turuncu kapüşonlu', '#F0A233'], ['Lacivert tişört', '#2B4C7A'], ['Siyah tişört', '#2C3A4D'], ['Kırmızı gömlek', '#B5453C'], ['Yeşil tişört', '#4F8C74'], ['Pembe tişört', '#D58FA3'], ['Kot tulum', '#F1F4F7', '#3F6FA8'], ['Usta önlüğü', '#8DB6E0', '#2C3A4D'],
    ['Usta ceketi', '#B5453C', '#F1F4F7'], ['Şampiyon tulumu', '#16243A', '#F0A233'], ['Altın tulum', '#F6E3B0', '#D29A1E'], ['Smokin', '#16243A', '#F1F4F7'], ['Uzay tulumu', '#E4EAF1', '#5E6F86'], ['Neon kapüşonlu', '#2FD3BC'], ['Dinozor kostümü', '#58A56B'], ['Görünmezlik pelerini', '#A9CDEE'], ['Robot kostümü', '#B4C0CD']], GIYACIK = 11;   // ilk 11 baştan açık; sonraki 3 elmasla, son 3 sürpriz hediyeyle gelir
  const DUVAR = [['Mavi', '#3F7DBF', '#5E95CF'], ['Lacivert', '#27466E', '#365C8C'], ['Gri', '#8794A6', '#A5B1C0'], ['Beyaz', '#D3DBE4', '#E6EBF1'], ['Krem', '#D8C49C', '#E8D9B8'], ['Yeşil', '#5B9580', '#7BB09B'], ['Turuncu', '#D88B36', '#E8A657'], ['Pembe', '#C78596', '#DAA5B3']];
  const ZEMIN = [['Gri parke', '#B7C2CE', '#A8B4C2'], ['Ahşap', '#CDAB80', '#BA966B'], ['Koyu', '#8290A1', '#738193'], ['Açık', '#DCE2E9', '#CBD4DD']];
  const DESEN = ['Düz', 'Çizgili', 'Tuğla', 'Lambri'], DOSEME = ['Parke', 'Karo'], PENCERE = ['Yok', 'Klasik', 'Geniş', 'Yuvarlak'];
  const PERDE = [['Perdesiz', 'transparent'], ['Beyaz', '#F6F8FA'], ['Mavi', '#2F6FB5'], ['Turuncu', '#F0A233'], ['Yeşil', '#4F9478'], ['Pembe', '#D58FA3']], ODA = { duvar: 0, desen: 0, zemin: 0, doseme: 0, pencere: 1, perde: 0 };
  const ESYA = { neon: ['Neon tabela', 0, 'Arka duvarda parlar, gece çok güzel durur.', 1], kahve: ['Kahve makinesi', 5000, 'Canın çekince gidip kahveni içersin.'], hali: ['Halı', 1500, 'Atölyenin ortasına serilir.'], bitki: ['Saksı bitkisi', 800, 'Koltuğun yanına yakışır.'], tablo: ['Tablo', 600, 'Çayın üstündeki duvara asılır.'], saat: ['Duvar saati', 400, 'Oyundaki saati gösterir.'], kupa: ['Usta kupası', 0, 'Teslimatlarının hatırası.', 1], kedi: ['Atölye kedisi', 0, 'Dolaşır, en sıcak yerde uyur.', 1], disko: ['Disko topu', 0, 'Gece odayı renge boyar.', 1] };
  /* Sürpriz hediyeler: kazanılana kadar oyunun hiçbir yerinde adı geçmez */
  const SURPRIZ = {
    dino: { giy: 14, y: 'Kuyruğu bile var. Müşteri şaşırır ama siparişi verir.' }, pelerin: { giy: 15, y: 'Giyince geriye sadece kafan, ellerin ve ayakkabıların kalıyor.' }, robot: { giy: 16, y: 'Kartondan değil, bildiğin makine. Anteni yanıp sönüyor.' },
    kedi: { esya: 'kedi', y: 'Kapıdan girdi, koltuğa yattı, bir daha da çıkmadı. Artık o da ekipten.' }, disko: { esya: 'disko', y: 'Gece olunca bak. Atölye hiç böyle görünmemişti.' },
  };
  const TEN = ['#F8DAC4', '#EDBB96', '#DDA078', '#C08457', '#96603C', '#6B432B'], GOZ = [['Kahverengi', '#5B3720'], ['Ela', '#8A6A2E'], ['Yeşil', '#3F7F52'], ['Mavi', '#3B7CC4'], ['Gri', '#6D7B8A']];
  const SAKAL = ['Yok', 'Kirli', 'Bıyık', 'Sakal'], BOY = ['Kısa', 'Orta', 'Uzun'], YAPI = ['İnce', 'Normal', 'Geniş'], TUR = ['kap', 'tis', 'tis', 'gom', 'tis', 'tis', 'tulum', 'onluk', 'ceket', 'tulum', 'tulum', 'ceket', 'tulum', 'kap', 'dino', 'pelerin', 'robot'];   // TUR: GIY sırasıyla kıyafetin biçimi
  const BEN = { ad: '', kadin: 0, model: 0, sac: 0, giy: 0, aks: 0, ten: 1, goz: 0, sakal: 0, boy: 1, yapi: 1 };
  /* Ekipteki kişinin yüzü: adından çıkar, bir kere belirlenir, ismi değişse de aynı kalır */
  function kisilik(ad, kadin) {
    let h = 7; for (const x of ad) h = h * 31 + x.codePointAt(0) >>> 0; const al = L => { const v = L[h % L.length]; h = h / L.length + 97 >>> 0; return v; };
    return kadin ? { tip: al(['uzun', 'kuyruk', 'kut', 'uzun', 'kivircik', 'topuz']), ten: al([TEN[0], TEN[1], TEN[1], TEN[2]]), goz: al(GOZ)[1], sakal: 0, boy: al([0, 1, 1]) } : { tip: al(['kisa', 'dik', 'kisa', 'kivircik']), ten: al([TEN[0], TEN[1], TEN[2], TEN[2]]), goz: al(GOZ)[1], sakal: al([0, 1, 0, 3, 2]), boy: al([1, 1, 2]) };
  }
  const gorunus = b => ({ kadin: !!b.kadin, tip: MODEL[b.model][1], sac: SACREN[b.sac], gom: GIY[b.giy][1], on: GIY[b.giy][2] || null, tur: TUR[b.giy], aks: b.aks, ten: TEN[b.ten], goz: GOZ[b.goz][1], sakal: b.kadin ? 0 : b.sakal, boy: b.boy, yapi: b.yapi });
  const api = { KADIN, ERKEK, SAC, ACILIS, DESTEK, HEDEF, ADAY, MODEL, AKS, SACREN, GIY, GIYACIK, SURPRIZ, DUVAR, ZEMIN, DESEN, DOSEME, PENCERE, PERDE, ODA, ESYA, TEN, GOZ, SAKAL, BOY, YAPI, kisilik, BEN, gorunus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Kadro = api;
})(typeof window !== 'undefined' ? window : globalThis);
