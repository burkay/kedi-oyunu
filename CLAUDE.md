# Kedi Oyunu (çalışma adı)

3. şahıs kedi keşif oyunu (Stray türünden ilham alıyor ama özgün). Oyuncu Sele: kullanıcının kendi kedisi, amber gözlü siyah bir kedi (göğsünde küçük beyaz leke); kullanıcının
kendi dairesinin fotoğraflarından modellenen bir binada geçiyor. Hedef: PC tarayıcı + iOS/Android tarayıcı.

## Teknoloji
- Babylon.js (CDN, `https://cdn.babylonjs.com/babylon.js`, test edilen sürüm 9.38) + düz JavaScript.
- Derleme adımı yok. ES modül değil, klasik `<script>` dosyaları; hepsi `window.KG` ad alanını paylaşır.
- Görseller ve sesler prosedürel: dokular canvas ile (`js/textures.js`), sesler Web Audio ile (`js/audio.js`). Resim/ses dosyası yok.
- Fizik kendi kodumuz (`js/physics.js`): mobilyalar eksen hizalı kutular, duvarlar 2B çizgi parçaları. Havok kullanılmıyor.

## Çalıştırma
- Yerel sunucu gerekir (file:// ile açınca önizleme statik kalıyor):
  `python -m http.server 8766 --bind 127.0.0.1 --directory C:\Users\burka\Desktop\kedi-oyunu`
- Claude önizlemesi: `C:\.claude\launch.json` içindeki `kedi-oyunu` yapılandırması (port 8766).
- Canlı sürüm: GitHub Pages, `main` dalının kökünden yayınlanır (`.nojekyll` var). `git push` sonrası ~1 dk içinde güncellenir.
- Dosya değiştirince `index.html` içindeki tüm `?v=N` sürüm numaralarını bir artır; yoksa telefon/tarayıcı eski dosyayı önbellekten açar.
- Telefonda test canlı sürümle yapılır; `localhost` yalnızca bu bilgisayarda açılır.
- Hata ayıklama: konsolda `KG.game` (cat, world, scene, apt, rig, setQuality).

## Dosyalar
- `index.html`: HUD, başlangıç ekranı, dokunmatik butonlar, script sırası (sıra önemli).
- `css/style.css`: arayüz; `body.touch` dokunmatik cihazda eklenir.
- `js/textures.js`: `KG.rng`, `KG.canvasTex`, `KG.draw.*` (parke, kumaş, manzara, tablolar, `furBlack` = Sele'nin kürkü; `tabby` artık kullanılmıyor).
- `js/physics.js`: `KG.World`, `KG.CatController`, akıllı zıplama (`KG.findJumpTarget`), devrilen eşyalar.
- `js/room.js`: `KG.buildApartment`: daire geometrisi, çarpışma kutuları, eşyalar; sonunda statik parçaları malzemeye göre birleştirir.
- `js/cat.js`: `KG.createCat`: basit şekillerden kedi ve kodla animasyon (yürüme, koşma, zıplama, oturma, pati, su içme).
- `js/controls.js`: klavye/fare + yüzen joystick ve butonlar.
- `js/camera.js`: takip kamerası; `metadata.camBlock` olan parçalara çarpınca yaklaşır.
- `js/main.js`: motor, ışıklar, gölgeler, kalite, oyun döngüsü, görevler.
  - Görevler `tasks` dizisinde (her eşya + "tree", "drink"); `completeTask(key, mesaj)` ile tamamlanır. Görev hapına basınca kalan/tamamlanan listesi (`#tasks`) açılır. Yeni oda eklerken görevlerini de buraya ekle.

## Koordinatlar ve kurallar
- Metre cinsinden. x sağ (TV duvarı +x = 3.4), z ileri (cumba penceresi +z), y yukarı, tavan 2.7.
- Mobilya eklerken: `box(ad, x0,y0,z0, x1,y1,z1, malzeme, { collide, jump, cam, cast })` veya görsel + ayrı `col(...)`.
  - `collide:true` çarpışma kutusu ekler; `jump:false` akıllı zıplama hedefi olmasın.
  - `cam:true` kamerayı durdurur (duvarlar ve büyük mobilyalar).
- Kedi ölçüleri: yarıçap 0.15, boy 0.3, adım 0.12. Kedinin altından geçebileceği şeyler en az 0.3 yüksekte olmalı.
- Akıllı zıplama yalnızca en az 0.16 m genişliğindeki ve üstünde 0.3 m boşluk olan yüzeylere hedef verir.
- Pati (`KG.catSwat`): itme yolu duvar/eşya ile kapalıysa yakın açıları dener; hepsi kapalıysa eşyayı kediye doğru çeker (`pullT` süresince `catPush` onu geri itmez). Eşyalar dar boşluklara (ör. kahve makinesi ile duvar arası) sıkışıp görevi kilitlemesin diye.
- Eşyalar duvar çizgisini tek karede geçemez (`updatePushables` içinde `lineBlocked` kontrolü). Yeni eşya koyarken duvara ~5 cm'den yakın koyma.
- Sele'nin kürkü tam siyah değil (#1f1b1c) ve hafif parlak (specular 0.16): tam siyah koyu zeminde düz siluete döner.
- Kürke çizgili/desenli doku verirsen kürelerin kutuplarında "hedef tahtası" deseni çıkar.

## Mobil kuralları
- Varsayılan her cihazda "Yüksek" (kullanıcı isteği). Seçim `localStorage` `kg.quality` içinde saklanır.
  - Telefonda yüksek: gölge haritası 1024, bloom çekirdeği 24 (PC: 2048 / 48).
  - Dinamik çözünürlük (`main.js`): 2 sn ortalama < 27 fps ise render çözünürlüğü 0.25 adım düşer (en az 1×), > 52 ise geri çıkar. Efektleri kapatmak yerine bunu kullan.
- Işık sayısı en fazla 4 (StandardMaterial sınırı). Yeni ışık yerine mevcutları ayarla.
- iOS: ses yalnızca dokunmayla başlar ("Başla" butonu).
- Tam ekran: Android'de Fullscreen API (Başla'ya basınca + ⛶). iPhone'da API yok; `manifest.webmanifest` (display: fullscreen) + ana ekrana ekleme. iPhone Safari'de ⛶ butonu `#iosFull` rehberini açar.
- Uygulama simgeleri `icons/` (PIL ile çizildi: amber gözlü siyah kedi yüzü).
- Dikey ekranda "Telefonu yan çevir" uyarısı CSS ile gösterilir.
- iOS Safari `user-scalable=no`'yu yok sayar: yakınlaştırma `* { touch-action: none }` + `controls.js` içindeki gesture/çift dokunma engelleriyle kapatılır. Bunları kaldırma; hızlı Zıpla basışları sayfayı büyütüp butonları ekran dışına itiyordu.
- Tuvalde iki parmak = oyun içi kamera yakınlaştırma; kamera yalnızca kedi ileri giderken arkasına döner.

## Yapma
- Stray'in adını, karakterlerini, görsellerini ya da bölümlerini kopyalama; kendi kedimiz ve kendi hikâyemiz.
- Ağır efektleri (hacimsel ışık, splat) telefonda varsayılan açma.
