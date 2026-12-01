# Kedi Oyunu (çalışma adı)

3. şahıs kedi keşif oyunu (Stray türünden ilham alıyor ama özgün). Oyuncu Sele: kullanıcının kendi kedisi, ince yapılı dişi siyah kedi (amber gözler, dikey yarık göz bebeği, büyük kulaklar, göğüste küçük beyaz tutam); kullanıcının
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
  - 1. foto: salon, cumba, beyaz/meşe tezgâh (z 0.95..1.6), pencere önü köşe. 2. foto: gri mutfak sol duvarda (x -4.6..-3.98, z -3.15..-0.45; buzdolabı üstü 1.85),
    arka duvarda giriş kapısı (x -3.85..-2.95), aynalı dolap (x -2.8..-1.3), koridor ağzı (x -0.9..0, z -3.5..-5, sonu kapalı kapı: ileride yatak odaları).
  - `pushable(ad, tür, x, y0, z, { r, h, clink, task, msg }, build)`: `task` görev listesindeki yazı (varsayılan "Yere düşür: ad"), `msg` tamamlanınca çıkan mesaj. Yerdeki eşyalar (y0 = 0) "Devir: …".
  - Ayna (`apt.mirror`): yüksek kalitede `MirrorTexture` (main.js `setupMirror`), yalnızca kedi 4.5 m yakındayken güncellenir.
- `js/meshkit.js`: `KG.MeshKit` pürüzsüz mesh kurucu: `loft` (yol boyunca elips kesitler, `sub` ile ara kesit), `blob` (yontulmuş küre; `axis:'z'` kutupları öne/arkaya alır), `sheet`, `cap`; kemik ağırlıkları; `KG.ik2` iki kemikli IK. Yüz yönünü kendisi düzeltir, dikişlerde normalleri birleştirir.
- `js/cat.js`: `KG.createCat(scene)`: Sele. Tek parça kemikli gövde (omurga, boyun, eklemli bacaklar, 8 kemikli kuyruk) + ayrı kafa parçaları (gözler ve göz kapakları, kulaklar, burun, çene, bıyıklar).
  - Her kemik aynı addaki bir TransformNode'a bağlı (`linkTransformNode`); poz düğümlere yazılır (`catVis.J.<ad>.node`).
  - Pozlar (ayakta/yürüme/tırıs/dörtnal/oturma/somun/hava/pati/su içme) parametre karışımı; patiler `KG.ik2` ile hedefe basar. Otururken omurga kısalır, ön bacaklar %12 uzar (sırt dikleşsin diye).
  - Tüy katmanları (`opts.shells`, PC 10 / telefon 6, yalnızca Yüksek kalitede: `catVis.setFur`): `MeshKit.shell` ile gövde ve kafanın kaydırılmış kopyaları + `furAlpha` tel dokusu, alfa testli. Tüy boyu bölgeye göre (`furLen`): kuyruk/karın uzun, pati ve göz/burun çevresi kısa. Gölge ve aynaya yalnızca taban mesh girer.
  - Göz bebeği 5 hazır şekil (yarık..yuvarlak), heyecana göre seçilir. `st.look` verilirse kafa o noktaya döner (main.js: yakın eşya ya da Başak). Otururken 4.5-8 sn arası pati yalar; nefes `sp1` düğümünün x ölçeği.
  - Bekleme döngüsü (`st.idle`): 2.2 sn otur, 4.5-8 pati yala, 9 somun, 13'ten sonra 18 sn'lik döngü: gerin (`strW`) -> sırtüstü yuvarlan (`rollW`, kalça düğümünün z dönüşü; bacaklar IK yerine hazır poz) -> somun. Başak sevince `st.happy` ile hemen sırtüstü döner.
  - Kürk: `furCoat`/`furHead` + tel normal haritası + fresnel kenar parıltısı + yalnızca Sele'yi aydınlatan `seleSheen` ışığı (malzemelerde `maxSimultaneousLights = 5`).
- `js/human.js`: `KG.createBasak`: Başak (Sele'nin "annesi", kullanıcının isteğiyle). Kanepenin solunda yastığa yaslanmış, meshkit ile pürüzsüz model.
  - Gövde tek loft; atlet ve şort `basakTorso` dokusuyla boyanır (u = 0.5 ön orta, v omurga boyunca). Yüz `basakFace` dokusu (kaş, dudak, allık, çil).
  - Referans: `ref/` içindeki iki fotoğraf (gözlüklü + şeftali atlet; gözlüksüz + saç açık). Görünüş: koyu kahve, uzun dalgalı, ortadan ayrık saç; oval yüz; açık sarı yarı saydam kedi gözü gözlük; şeftali ince askılı V yaka atlet; iki ince altın kolye (biri denizyıldızı uçlu); inci bileklik.
  - Kafa düğümü 1.14 ölçekli. Saç üç parça: taban kep (`basakHair`), kafayla dönen tutamlar (`lock(...)`, tek mesh'e birleşir), gövdeye sabit uzun uçlar (`basakHairLong`: omuzdan göğse lüleler + yastığa yayılan saç). Uzun saçı kafaya bağlama: kafa ±70° dönünce gövdeye girer.
  - Tutamlar göz hizasında önden en az ~58° (az ≥ 1.0 rad) açıda durmalı, yoksa gözleri ve gözlüğü kapatır. Alna düşen teller kalın olursa "pençe" gibi görünür (genişlik ≤ 0.004).
  - Gözler Sele'deki yöntemle: göz küresi + badem ten rengi maske + kirpik tüpü + kırpma kapakları.
  - Kolyeler düz halka (torus) olmaz, havada durur: `necklace(...)` zinciri `chestF(s, z)` ile göğüs yüzeyine yatırır.
  - Yakın çekim için konsolda `basakHead` düğümünün dünya matrisinden kamera kur (yerel +z yüzün yönü).
  - Hareketsiz parçalar malzemeye göre birleştirilir (FPS); kafa (Sele'ye döner, göz kırpar) ve ön kollar (sevme, kadeh) ayrı düğümlerde. Kucak: x 0.36..1.24, y 0.55..0.72.
  - Gerçek bir kişi: fotoğraf gerçekliğine yaklaştırma, karikatürleştirme; görünüş değişikliklerini kullanıcıya sor.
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
- Eşya fiziği (`KG.updatePushables`): dik / havada (takla) / yatık durumları. Yatık silindirler, rulo ve toplar (`kind: 'ball'`) yuvarlanır; eşyalar birbirine çarpar; yere düşünce seker (`bounce`); hızlı itilen dik silindir devrilir; `mass` ağır eşyayı yavaşlatır. Dönüşler quaternion ile (`orient`), `node.rotation` kullanma. `noTask: true` eşya görev listesine girmez (oyun topu).
- `KG.Pendulum`: kedi ağacındaki ipli top (`apt.toy`), Sele değince ya da pati atınca sallanır.
- Pati (`KG.catSwat`): itme yolu duvar/eşya ile kapalıysa yakın açıları dener; hepsi kapalıysa eşyayı kediye doğru çeker (`pullT` süresince `catPush` onu geri itmez). Eşyalar dar boşluklara (ör. kahve makinesi ile duvar arası) sıkışıp görevi kilitlemesin diye.
- Eşyalar duvar çizgisini tek karede geçemez (`updatePushables` içinde `lineBlocked` kontrolü). Yeni eşya koyarken duvara ~5 cm'den yakın koyma.
- Sele'nin kürkü tam siyah değil (#1a1615 + teller), hafif parlak ve kenarlarda fresnel parıltılı: tam siyah koyu zeminde düz siluete döner.
- Farklı malzemeli iki yüzeyi aynı düzlemde üst üste bindirme: kamera dönünce titrer (z-fighting). Duvar eklerken uçları başka duvarın yüzüyle çakıştırma; kutular için konsolda `KG.game.apt.boxes` ile taranabilir.
- Gölge düşüren parçalar arasında kılcal aralık bırakma (tavan/duvar birleşimi, kapı üstü): güneş sızar, duvarda ince beyaz çizgi olur. Çatı levhası (`roof`) bunun için var.
- Karakterleri ayrı kürelerden kurma ("balon hayvan" görünümü, kullanıcı beğenmedi); meshkit ile tek parça kur.
- Tarayıcı paneli gizliyken kare hızı 3-4 fps ölçülür (arka plan kısıtlaması); bu oyunun hızı değildir.
- Kürke çizgili/desenli doku verirsen kürelerin kutuplarında "hedef tahtası" deseni çıkar.

## Görsellik
- Yansıma: `main.js` içinde odanın ortasından bir kez çekilen kutu izdüşümlü küp harita (`ReflectionProbe`); parke, mutfak, inox, TV, sehpa malzemelerine fresnel ile bağlanır. Malzeme başına şiddet ve bulanıklık (`roughness`) listede. Yeni oda eklenince prob konumu/kutu boyutu gözden geçirilmeli.
- Yüksek kalite, PC: köşe gölgesi (SSAO2, önce o sonra `DefaultRenderingPipeline`), yumuşayan güneş gölgesi (contact hardening), MSAA 4x. Telefon: bunlar yok, yalnızca gölge + bloom + FXAA.
- Yürüyüş (`cat.js`): adım sıklığı = hız / adım uzunluğu (pati kaymaz); sıra arka sol, ön sol, arka sağ, ön sağ; 1.35 m/sn üstü tırıs, 2 m/sn üstü dörtnal. Ön bacak kemikleri %15 uzun (`legLen`): ayakta dirsek bükük, adım yere yetişir. Kalça/omuz ters yönde döner, basan omuz yükselir. Yürüme hızı 1.25, koşu 3.1 (`physics.js`).
- Pati: enine süpürme (kullanıcı: Sele dikine değil enine vurur). `KG.swatSide` eşyanın yanına göre patiyi seçer; pati önce dışa açılır, 0.15 sn sonra değer (`swatWait`) ve eşya süpürme yönünde çapraz gider.
- Sele'yi fotoğraflarla karşılaştırma: `ref/debug.js` (yerel, git'e girmez) konsoldan yüklenir; `KG.dbg.adv(sn, durum)`, `KG.dbg.head(uzaklık, yan, yukarı)`, `KG.dbg.shot(kamera, hedef)` ile Sele'yi dondurup fotoğrafla aynı açıdan bak. Tarayıcı panelinde ekran görüntüsü için "desktop" görünümünü kullan (800x600 taklidinde görüntü kayıyor).
- Yüz için öğrenilenler: yuvarlak göz "madeni para" gibi durur; badem açıklık ayrı bir kapak mesh'iyle (`seleEyeMask`) verilir, kırpma için yarım küre kapaklar ayrıca durur. Kafa gövdeye göre 1.1 ölçekli. Kürk dokusunda açık renkli benek fazla olursa "karlı" görünür.
- `ref/` klasörü (git'e girmez): kullanıcının Sele videoları/ses kayıtları. ffmpeg kurulu: videodan kare çıkarıp hareketi incele, sesi kes. Kayıtlarda insan sesi olabilir: yalnızca kullanıcının verdiği miyav anlarını kes, gerisini yayınlama.
- Miyav: Sele'nin gerçek kayıtları `audio/meow_short.mp3`, `meow_chirp.mp3` (üçüncü "uzun" klip miyav değil düz bir tınıydı, kullanıcı kaldırttı: spektrogramda dümdüz, kaymayan çizgiler miyav değildir) (kullanıcının `ref/` videolarından ffmpeg ile kesildi: 900 Hz üstü + gürültü azaltma + tepe -3 dB). `KG.Audio.meow(type)` rastgele birini hafif hız farkıyla çalar; `'trill'` = `chirp` (Başak'ın yanında). Yüklenemezse `meowSynth` (kodla üretilen, kullanıcı yapay buldu).
- Kayıt kesme yöntemi: `showspectrumpic` ile spektrograma bak; kedi miyavı 500-1100 Hz temel + düzgün harmonikler, insan sesi 100-250 Hz temel ve sık çizgiler. İnsan sesi olan anları oyuna koyma. Sesi kulakla denetleyemiyorum: her ses değişikliğini kullanıcıya dinlet.
- Sele'nin zıplama pozu `st.vy`/`st.vh` ile (çıkış/iniş); kuyruk yay modeli (`tyS`, `tpS`).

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
