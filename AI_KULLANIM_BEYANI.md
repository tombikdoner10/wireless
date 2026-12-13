# Yapay Zekâ Kullanım Beyanı: Wireless

Kingdom Jam 2026 kuralları gereği, yapay zekâyı nerede ve ne ölçüde kullandığımızı açıkça belirtiyoruz.

**Ekip:** Egemen Ayvaz, Deniz Demir, Ahmet Ata Tuncer

## Kullanılan araç

- **Claude (Anthropic)**, Claude Code / Claude masaüstü uygulaması üzerinden.
- Sohbet tabanlı ve yinelemeli kullanıldı. Ekip ne istediğini tarif etti, oyunu oynayıp geri bildirim verdi; yapay zekâ bu tariflere göre kodu yazdı ve güncelledi.

## Ekibe ait olanlar

Oyunun bütün fikri, mekaniklerin fikirleri, diyalog seçimleri, müzikler ve sesler ekibe aittir.

- **Oyun fikri ve konsept:**
  - Bir kabloyla felçli bir yoldaşa bağlı robot.
  - Zombi kanının enerjiye dönüşmesi.
  - Hızlı, Dead Cells tarzı dövüş hissi.
- **Mekaniklerin fikirleri:**
  - Q / W / E / R / A yetenek seti ve dört vuruşluk kombo.
  - Yoldaşı kendine çekme, sırta alıp fırlatma ve "Lora Topacı".
  - Bölüm sonlarında yükseltme seçme.
  - Can yerine yalnızca enerji olması, vuruşla enerji kazanılması.
  - Her bölümün yeni zombisinin dev "alfa" haliyle boss olması, boss kontrol noktası.
- **Hikâye ve diyaloglar:**
  - Liam ve Lora karakterleri ve isimleri, 2214 yılı, NEKROZ-9 ve Kuluçka.
  - Lora'nın Liam'ı kandırdığı ihanet kurgusu.
  - Kabloyu kesme / bağlı kalma seçimiyle iki son; iki sonun da tek oyunda izlenebilmesi.
  - Diyalog seçimleri: hangi sahnede ne söyleneceği, karakterlerin tonu ve hangi repliklerin oyunda kalacağı ekibin kararıdır.
- **Müzik:** Oyundaki altı müzik parçasının tamamı (menü/hikâye teması ve 1–5. bölüm müzikleri) ekip üyesi **Ahmet Ata Tuncer** tarafından bu oyun için yapıldı. Hangi parçanın nerede çalacağı ve döngü noktaları da ekibin kararıdır.
- **Ses tasarımı:** Hangi seslerin olacağı (uğultular, gök gürültüsü, ortam sesleri, vuruş ve efekt sesleri), karakterleri ve seviyeleri ekibin tasarımı ve kararıdır.
- **Görsel yön:** Önce piksel art, sonra sisli, soluk renkli, siluet karakterli atmosferik bir stile geçiş kararı; şeytani ve epik arka plan, art deco binalar, kanlı ve vahşi görünüm, "gerçekçi" robotlar.
- **Oyun testi ve denge:**
  - Oyunu her sürümde oynayıp hata ve denge geri bildirimi verildi.
  - Örnekler: geçilemeyen parkur, tavanda kalan zombi, çok kolay ya da çok zor bosslar, çok hızlı ya da çok yavaş tükenen enerji, zor ölen düşmanlar, fazla parıltı, takılmalar.
- **Giriş ekranı:** Başlığın ortalanması ve alt başlık ekip isteğiydi. Alt başlık, ekibin itch.io açıklamasındaki ilk cümle (`Bir kablo seni hayatta tutuyor.`). Bu açıklamanın metni yapay zekâyla hazırlandı; ekip onayladı (bkz. "Belgeler").
- **Kapsam kararları:** Neyin ekleneceği, çıkarılacağı ya da değişeceğine dair bütün kararlar.

## Yapay zekânın yaptıkları

Yapay zekâ, ekibin fikirlerini ve tariflerini uygulayan araç olarak kullanıldı.

- **Kod:** Oyunun JavaScript, HTML ve CSS kodu ekibin tarifleri doğrultusunda yapay zekâ tarafından yazıldı: oyun döngüsü, fizik, düşman yapay zekâsı, bölüm üretimi, ara sahne motoru.
- **Görsellerin kodu:** Karakterler, zombiler, bosslar, arka planlar ve efektler kodla çiziliyor; bu çizim kodunu ekibin görsel yönüne göre yapay zekâ yazdı. Harici ya da yapay zekâyla üretilmiş görsel dosyası yok.
- **Giriş ekranı ve oda ipuçları:** Başlığın ortalanması ve alt başlığın eklenmesi (CSS ve bir HTML satırı) ile G-039 düzeltmesi, yani oda ipuçlarının Lora'nın replikleriyle kesilmemesi, yapay zekâ tarafından yazıldı. Düzeltme `araclar/test/ipucu.mjs` ile sınandı.
- **Seslerin kodu:** Ses efektleri ve ambiyans, dosya yerine Web Audio API ile çalışma anında üretiliyor. Ekibin tarif ettiği sesleri üreten bu kodu yapay zekâ yazdı.
- **Müziğin oyuna yerleştirilmesi:** Yapay zekâ müzik üretmedi. Ahmet Ata Tuncer'in parçalarını ekibin belirlediği döngü noktalarından kesen, ek yerlerini yumuşatan ve seviyelerini eşitleyen betikleri ve oyundaki müzik geçişleriyle ses karışımının kodunu yapay zekâ yazdı.
- **Metinlerin yazımı:** Ara sahne diyaloglarının, Lora'nın "gizli iç kayıtlarının", eğitim metinlerinin ve oyun içi repliklerin ilk taslaklarını ekibin hikâyesine ve yönlendirmesine göre yapay zekâ yazdı; hangilerinin kalacağını ekip seçti. Tırmanış odası ipucu ve "Lora'yı al" etiketi (G-063) için iki yeni oyun içi dizgi var: "Kapı kilitli. Beni şu kancaya fırlat (E); kapıyı ben açarım." (klasik şemada S) ve "E Lora'yı al" (klasikte "S Lora'yı al"). İstek ekibin, cümleler yapay zekânın; ekibin onayı bu dosyada yazılı değil.
- **Kararli-36–38 oyun içi dizgileri (ekip isteği, G-066–G-071):** "Kontrol noktasından devam et"; "Devam et"; "Ana ses"; "Müzik"; "Efektler"; "Ana menüye dön"; "İlerleme kaybolur. Emin misin?"; "Evet"; "Hayır"; giriş ekranı kontrol satırı; ekip satırı; "Sol tık ×3 (tekme) → hemen Q". İstek ekibin, metin yapay zekânın; ekibin onayı bu dosyada yazılı değil.
- **Hata ayıklama ve test:** Yapay zekâ, oyunu tarayıcıda otomatik senaryolarla test edip hataları düzeltti, performans ölçümleri yaptı. Bu dönemde denge sayılarına dair karar vermedi; 12-13 Aralık'taki çalışması için aşağıdaki "Otonom ajan sistemi" bölümüne bakın.
- **Belgeler:** README, GDD, bu beyan ve itch.io metni yapay zekâyla hazırlandı; ekip tarafından kontrol edildi.

## Jüri geri bildirimi ve yeni mekanikler (12 Aralık)

12 Aralık'ta jüri, oyunun lineer olduğu ve Lora'nın edilgen kaldığı yönünde geri bildirim verdi. Ekip, lider yapay zekâdan fikir istedi; yapay zekâ beş seçenek sundu. Ekip bunlardan üçünü seçti ve dört tasarım sorusunu kendisi yanıtladı (kayıt: `ajan/KARARLAR.md`, K-009; tasarım: `ajan/TASARIM_YENI_MEKANIK.md`). M1 oyunda: Lora'yı işaretli bir kancaya fırlatma ve Boşluk ile Liam'ın ona çekilmesi. M2 oyunda: 2. bölümde çatallanan yol. M3 oyunda: 2. bölümde kanal odası; kanal ağzında S ile kontrol Lora'ya geçer, Lora kanalın sonundaki vanayı açar.

- **Ekibe ait:** Üç mekaniğin seçimi ve dört tasarım kararı (Lora yalnızca işaretli kancalara tutunur, Liam Boşluk ile Lora'ya çekilir, çatallanan yolun biçimi, Lora yönetilirken Liam'ın savunmasız olması). Oyundaki M1 ipucu cümlesini yapay zekâ yazdı, ekip onayladı. M2 için ekibe ait: yolların farkı kararı (üst yol güvenli ve kansız, alt yol kanlı; K-009) ve onayladıkları ipucu cümlesi (yapay zekâ yazdı, ekip onayladı). M3 için ekibe ait: "Lora yönetilirken Liam savunmasız" kararı (K-009) ve onayladıkları ipucu cümlesi (yapay zekâ yazdı, ekip onayladı).
- **Yapay zekâya ait:** M1'in uygulaması (kod), ilk sayı değerleri (tutunma yarıçapı, çekiş süre sınırı, bırakma sonrası bekleme gibi; `ajan/ONERILER.md`, Ö-007, ekip ayarlayabilir) ve K-011'de listelenen on bir uygulama ayrıntısı. Ekip K-011'i henüz gözden geçirmedi. M2 için yapay zekâya ait: M2'nin uygulaması, oda yerleşimi ve düşman yerleri (ilk sayılar `ajan/ONERILER.md`, Ö-008, ekip ayarlayabilir). K-012 ve K-013, lider yapay zekânın ekip yokken verdiği kararlardır; ekip bunları henüz gözden geçirmedi. M3 için yapay zekâya ait: M3'ün uygulaması, oda yerleşimi, yeni ızgara karosu ve sayılar (`ajan/ONERILER.md`, Ö-009, ekip ayarlayabilir). K-014 – K-018, lider yapay zekânın ekip yokken verdiği kararlardır (K-014 ve K-015 bayat tuş düzeltmesi, K-016 – K-018 M3'ün uygulaması); ekip bunları henüz gözden geçirmedi.

## Jüri geri bildirimi sonrası istekler ve kararlar (13 Aralık, K-020 – K-029)

M1-M3 oynandıktan sonra ekip yeni istekler bildirdi. Ekip uyurken lider yapay zekâ, ekibin verdiği karar yetkisiyle (K-023) işleri sürdürdü. Kayıtlar: `ajan/KARARLAR.md` (K-020 – K-029); sürüm notları: `SURUM_GECMISI.md` (kararli-19 – kararli-54).

- **Ekibe ait:**
  - Lora mekaniklerinin yetersiz bulunması ve "güzelleştir ve işe yarar yap" isteği (K-020).
  - Bilinen zayıflıkların da düzeltilmesi isteği (K-022).
  - Düşük enerji uyarısının kalp atışına benzetilmesi isteği (kararli-19).
  - Boşa Q basınca kombo efektlerinin oynamaması isteği (K-021, kararli-22).
  - Kontrol şeması ve fare isteği (K-025). Kararli-25'te uygulandı.
  - Fare nişanı ve kamera isteği (K-025, K2): "kılıç ve kol fareyi takip etsin; fare hareket ettikçe kamera yumuşakça onunla kaysın" ve "sağ tık da ateş olsun farenin olduğu yere". Kararli-27'de uygulandı.
- **Yapay zekâya ait:**
  - Lora mekaniklerinin iyileştirme tarifi (K-020'deki L1-L3). L1 için etiket metinleri (`S fırlat`, `Boşluk çekil`, `S Lora'yı gönder`, `← → sürün · Boşluk vazgeç`), etiketlerin yerleri, ipucu yinelemesi ve vana izi.
  - Kalp atışı sesinin biçimi (iki kısa vuruş, aralık ve düzey) ve uygulaması (kararli-19).
  - Boşa Q kuralı (K-021): isabet koşulu ve hangi efektlerin kesileceği.
  - Bölüm ortası kontrol noktası kararı, Plan A (K-024).
  - K-025'in ayrıntıları: eşleme tablosu, C ve V yetenek atamaları, sol tıkta fareye dönme. Uygulaması kararli-25'te yapıldı; ekip henüz gözden geçirmedi.
  - K2'nin ayrıntıları: kamera kayması (en çok 60 ve 35 piksel), yumuşatma, atılımda yönün değişmemesi, silah kolunun ve sağ tık ateşin fareye doğru yönelmesi, nişan imleci. Uygulaması kararli-27'de yapıldı; ekip henüz gözden geçirmedi.
  - Kancaya bağlı kapı kararı (K-027). Uygulaması henüz birleştirilmedi.
  - K-026 (en çok iki uygulayıcının aynı anda çalışması): lider önerisi; kayıtta ekibin onayı yazılı.
  - Küçük düzeltmelerin uygulaması (G-040 çekiş, G-028 asit çukuru çekişi, G-026 Kuluçka giriş).
  - K-028 (kablo yayıyla hızlanan Lora'nın duvardan geçmesini önleyen hız sınırı, G-060) ve K-029 (kanal modunda enerji tükenme çarpanı ve ikinci düşmanın gecikmesi, G-053): yapay zekâ ajanları ekip uyurken verdi; ekip henüz görmedi.
- **Gözden geçirme:** Yukarıdaki yapay zekâ kararları ve tasarım ayrıntıları ekip tarafından henüz gözden geçirilmedi.

## Ekip istekleri: kararli-44 – kararli-54 (13 Aralık, G-074 – G-092)

Bu turun istekleri ekibindir; her biri ajan kayıtlarında "ekip isteği" olarak işaretlidir: boss saldırı uyarıları ve Kuluçka zehirlerinin görünürlüğü, düşmanların Lora'yı tercih etmesi, kanca zorunlu asit havuzu, tükürücü işareti, Delici Ark'ın seçimden çıkarılması, Esc ekranındaki güçlendirme listesi, müzik döngüsü başı, bölümlerin uzaması ve zombi sayısı, kanal modunda saldırı, boss çubuğu ile HUD çakışması.

- **Yapay zekâya ait:** Bu isteklerin uygulaması (kod ve çizim), sayılar ve yeni ekran metinleri. Sayılar: `PL.v=150` (havuzda itme hızı); çıkıntıda tükürücü ve kalkanlı ağırlığı ×1,6; 3. bölümden itibaren arena dalgası başına birer zombi fazla; hedef kuralı ve `LT` (0,6 sn değişme süresi); HUD ölçeği 0,85. Yeni ekran metinleri: "Güçlendirmeler", "Henüz yok", "Sol tık: savun" ve "Q: savun". Lider bunları onayladı; ekibin onayı bekleniyor.
- **kararli-50 (G-086):** Ekip "bilinen kusurlar düzeltilsin" dedi; hangi kusurların ele alınacağını lider yapay zekâ önerdi, ekip onayladı. İpucuna eklenen "ve havada zıpla" sözü, liste düzeni ve çizim değişiklikleri yapay zekânındır.
- **kararli-51 – kararli-53 (G-087, G-089, G-090, G-091):** Hataları ekip oynarken buldu (kanca odası geçilmiyor, Lora sıkışınca kablo sınırsız uzuyor, son boss'ta temas hasarı anlaşılmıyor) ve tünel sonu görselini ekip istedi. Nedenlerin bulunması, düzeltmelerin tasarımı ve kodu, yeni sayılar (nişan yardımı yarıçapı 120 px, kamera payı 34 px, kablo kuralında 50 / 24 kare / 0,5 px, görsel süresi 0,35 sn) yapay zekânındır; lider yapay zekâ onayladı. İlk kanca odası düzeltmesi (kararli-47) yapay zekânın bot ölçümüne dayanıyordu ve insan elinde geçilmedi; bunu ekip yakaladı.
- **kararli-54 (G-092):** Lora'nın kancayı kendiliğinden bırakması ekibin isteği; koşul ve sayılar (0,3 sn, 40 px pay) yapay zekânın.
- **Test:** İmza saldırılarının isabet bantları (0,25–0,70) lider kararıyla genişletildi; bu bir oyun sayısı değil, ölçüm eşiğidir.

## Otonom ajan sistemi (12-13 Aralık)

12 Aralık 2026 17:40'tan teslime kadar oyunun geliştirilmesinin bir bölümü, ekip sürekli başında olmadan, Claude modelleriyle çalışan otonom bir ajan sistemiyle yürütüldü. Sistemin kuralları `ajan/ANAYASA.md`'de yazılıdır; ajanlar bu kurallara bağlı çalışır.

**Roller**

| Rol | Model |
|---|---|
| Lider | Claude Fable 5.2 |
| Yardımcı lider | Claude Opus 5.5 |
| Oyun testçisi (alt ajan) | Claude, Sonnet sınıfı |
| Uygulayıcı (alt ajan) | Claude, Opus sınıfı |
| Kod inceleyici (alt ajan) | Claude, Opus sınıfı |
| Belge yazarı (alt ajan) | Claude, Sonnet sınıfı |

Alt ajanların modelleri `.claude/agents/` altındaki tanım dosyalarında `sonnet` ve `opus` olarak yazılıdır. 13 Aralık'ta model atamasını işin büyüklüğüne göre lider ajan yaptı (K-030); o günün belge turları Haiku sınıfı bir modelle yazıldı. Lider görev önceliğini ve kararları verir, birleştirme onayını verir. Yardımcı lider görev seçer, alt ajanlara görev yazar, çıktıları inceler ve kapıları koşar. Oyun testçisi ve kod inceleyici dosya yazmaz. Uygulayıcı `index.html` ve `araclar/` altında, belge yazarı kök dizindeki `.md` dosyalarında kendi ayrı çalışma kopyasında çalışır.

**Ajanların kendi başına karar verdiği alan**

Hata düzeltme, çökme ve kilitlenme giderme, performans, kod temizliği, mevcut efektlerin düzeltilmesi (görsel ve işitsel cila), belgelerin koda uydurulması ve test araçları.

**Denge sayılarını ajanlar değiştirmez.** Ajanlar denge sayılarını yalnızca ölçer ve öneriyi gerekçesiyle `ajan/ONERILER.md`'ye yazar; karar ekibindir. Anayasada iki istisna vardır, ikisi de hata düzeltmesidir: kod ile GDD çelişiyorsa ve hangisinin doğru olduğu belliyse belge koda uydurulur; bir sayı oyunu bitirilemez yapıyorsa (kilitlenme, geçilemeyen yer) lider bunu düzeltir ve günlüğe yazar. Bu kuralın bir istisnası daha var: ekibin 12-13 Aralık'ta istediği yeni işlerin (yeni odalar, kontrol noktası, kontrol şeması, alfa saldırıları) getirdiği YENİ sayıları ajanlar seçti, lider ajan onayladı; 13 Aralık gecesi ekip uyurken bunu ekibin verdiği karar yetkisiyle (K-023) ekibe sormadan yaptı. Örnekler: kontrol noktasından dönüşte enerji en az 70 (K-024); Lora'nın hızı 900 piksel/saniye ile sınırlı (K-028, kablo yayıyla hızlanan Lora'nın duvardan geçmesini önlemek için); kanal modunda Liam'ın enerji tükenme çarpanı 0,64 ve kanalın ikinci düşmanı birinciden 6 saniye sonra doğar (K-029); G-047'nin `SIG` sayıları (Alfa Koşucu uzun sıçraması, M4); G-048'in `SIG.spitter` sayıları; G-066'nın `SIG.runner` pad ve rec sayıları (kararli-36); G-065'in `LCB.dmg`/`LCB.iv` sayıları (ekip isteği, sayıyı lider önerdi); K4'ün `QV` poz/yay sayıları (G-059); G-049'un `SIG.brute` ve G-050'nin `SIG.bloater` sayıları; G-072'nin kalkan kırılma sayısı (`SHB`); G-073'ün ses parametreleri (ateş ve adım sesi, gök gürültüsü aralığı, metalik ses ve uğultu düzeyi). Tam liste ve gerekçeler `ajan/KARARLAR.md`'dedir (K-018 ve K-021 – K-029; sonrakiler de oraya yazılır). Bu işlerden önce var olan denge tablolarındaki (`BAL`, `ZT`, `GIANT`) sayılara dokunulmadı. Ekip gece verilen kararları henüz gözden geçirmedi.

**Ajanlara yasak olanlar**

Yeni mekanik, yetenek, düşman türü, bölüm, yükseltme ya da kombo eklemek veya var olanı kaldırmak; hikâyeyi, ara sahne metinlerini, diyalogları, karakter adlarını ve sonları değiştirmek (yazım hatası düzeltmek serbesttir); kontrol tuşlarını değiştirmek; müzik dosyalarına dokunmak. Bu alanlarla ilgili fikirler `ajan/ONERILER.md`'ye öneri olarak yazılır, karar ekibindir. Ekibin 12-13 Aralık'ta açıkça istediği işler (yeni odalar, alfa saldırıları, kalkan kırılması, kanal modunda savunma, bölümlerin uzaması gibi) bu yasağın dışındadır; onlar yukarıdaki "ekip istekleri" bölümlerinde sayılmıştır.

**Denetim**

- `main` dalına yalnızca lider birleştirir.
- Her değişiklik, birleştirilmeden önce otomatik kapılardan geçer (`node araclar/test/kapilar.mjs`: sözdizimi, oyunu tarayıcısız yükleyip botla oynayan duman testi, GDD tablosu ile kodun eşleşmesi).
- Kural olarak kod değişiklikleri ayrıca, yalnızca görevi ve farkı gören ayrı bir kod inceleyici ajanın (Claude) incelemesinden geçer. Bu, 13 Aralık'ta ekip isteklerinin yapıldığı son turlarda (kararli-44 – kararli-54) zaman darlığı nedeniyle uygulanmadı: o değişiklikleri lider ajan farkı okuyarak ve otomatik kapılarla, yardımcı lider ekran görüntüleriyle denetledi; son sürümleri ekip oynayarak sınadı. Her değişiklik için yetki sınırı denetimi de yapılır: fark yasak listesine girmemelidir.
- Otomatik kapılar oynanışın ve görsel hataların yerini tutmaz; bu sınır anayasada da yazılıdır.
- Kararlar `ajan/KARARLAR.md`'de, döngü kayıtları `ajan/GUNLUK.md`'de, iş listesi `ajan/GOREVLER.md`'de, ekibin kararını bekleyen öneriler `ajan/ONERILER.md`'de tutulur. Ajanların yaptığı değişikliklerin listesi `SURUM_GECMISI.md`'ye işlenecektir; commit geçmişi de korunur.

## Özet

| Alan | Ekip | Yapay zekâ |
|---|---|---|
| Oyun fikri ve konsept | Tamamı | – |
| Mekaniklerin fikirleri | Tamamı | Uygulama (kod) |
| Hikâye ve diyalog seçimleri | Tamamı | Metin taslakları |
| Müzik | Tamamı (Ahmet Ata Tuncer) | Döngü kesimi, seviye eşitleme, oyun içi karışım |
| Ses tasarımı | Tamamı | Sesleri üreten kod |
| Görsel yön | Tamamı | Çizim kodu |
| Kod | – | Tamamı |
| Test ve denge | Oyun testi ve bütün denge kararları | Otomatik test, ölçüm ve hata düzeltme (12-13 Aralık'ta otonom ajan sistemiyle); denge kararı vermedi |
| Ajan sistemi (12-13 Aralık) | Tasarım, hikâye ve denge kararları | Hata düzeltme, performans, kod temizliği, belgeleri koda uydurma, test araçları |
