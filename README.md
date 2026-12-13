# Wireless

Kingdom Jam 2026 (tema: **The Bound**) için yapılmış, tarayıcıda çalışan, sisli ve atmosferik 2D aksiyon platform oyunu.

2214 yılında NEKROZ-9 virüsü insanlığı zombiye çevirmiştir. Güç hücresi sökülmüş bir savunma androidi olan **Liam**, felçli tıbbi android **Lora**'ya bir kabloyla bağlıdır. Lora zombilerin kanını enerjiye çevirir ve kablodan Liam'a aktarır. Liam'ın hayatta kalmak için öldürmesi, Lora'yı da sürükleyerek Kuluçka'ya ulaştırması gerekir. Ama Lora'nın gerçek amacı sonda ortaya çıkar.

## Nasıl çalıştırılır

- Kurulum ya da derleme gerekmez. `index.html` dosyasını güncel bir tarayıcıda (Chrome, Edge, Firefox) açman yeterli.
- Müzikler `muzik/` klasöründen yüklenir; bu klasör `index.html` ile aynı yerde durmalı.
- itch.io için: `index.html` ile `muzik/` klasörünü birlikte bir `.zip` içine koyup "HTML" türünde yükle (ayrıntılar `ITCH_SAYFASI.md` içinde).
- İnternet bağlantısı gerekmez; oyun yalnızca kendi `muzik/` klasörünü okur.

## Kontroller

Varsayılan şema **Fare + WASD**'dir. Başlık ekranındaki **Kontroller** düğmesiyle **Klasik** şemaya geçebilirsin. Ok tuşları iki şemada da çalışır.

| Tuş | İşlev |
|---|---|
| A / D | Yürü |
| W ya da Boşluk | Zıpla (havada bir kez daha zıplar, duvardan seker) |
| S | İnce platformdan in |
| Sol tık | Dört vuruşluk dövüş kombosu |
| Sağ tık | Ark Mermisi (1. bölüm sonunda açılır) |
| Shift | Faz Atılımı (2. bölüm sonunda açılır) |
| C | Lora Topacı (3. bölüm sonunda açılır) |
| V | Kan Hasadı (4. bölüm sonunda açılır) |
| Q | Lora'yı kendine çek (tek basış). Lora bir kancaya tutunmuşken bunun yerine Liam kancaya çekilir |
| E | Lora'nın yanındayken onu sırtına al; tekrar basınca fırlat (fırlattıktan sonra 2 sn yeniden alınamaz). 2. bölümdeki işaretli kancaya fırlatılan Lora tutunur; Lora kancadayken E onu bırakır. 2. bölümde kanal ağzında E kontrolü Lora'ya verir: A / D ile sürünür, Q vazgeçer; bu sırada Liam savunmasızdır: yerinden kıpırdamaz, ama sol ve sağ tıkla saldırabilir |
| Enter | Ara sahnelerde ve eğitimde ilerle |
| Esc / P | Duraklat (menü: ses, kontroller, ana menü; ara sahnede: atla) |
| M | Sesi aç/kapat |
| - / + | Müzik seviyesi |
| F | Tam ekran (oyunu başlatınca kendiliğinden tam ekrana geçer) |

Windows'ta Shift tuşuna art arda beş kez basmak Yapışkan Tuşlar penceresini açabilir; bu tarayıcıdan engellenemez. Pencere çıkarsa "Hayır" seçin ya da Ayarlar > Erişilebilirlik > Klavye'den Yapışkan Tuşlar kısayolunu kapatın.

Klasik şemada: ← → yürü, ↑ zıpla, ↓ in, Q dövüş, W Ark Mermisi, E Faz Atılımı, R Lora Topacı, A Kan Hasadı, Boşluk Lora'yı kendine çek, S Lora'yı sırtına al / fırlat. Diğer tuşlar aynıdır.

Fare + WASD şemasında nişan fareyle alınır. Sol tık vuruşu ve sağ tık Ark Mermisi başlarken Liam farenin tarafına döner, Ark Mermisi fareye doğru çıkar, silah kolu fareyi izler. Kamera fareye doğru en çok 60 piksel yatay, 35 piksel dikey kayar; kanal odasında, oynanış dışında ve duraklatmada kayma kapalıdır. Oynanışta fare yerinde küçük bir artı imleci gösterilir. Klasik şemada nişan, imleç ve kamera kayması yoktur.

### Yükseltmeler

1-4. bölümlerin sonunda üç karttan birini seçersin (fare ya da 1 / 2 / 3). Yalnızca açtığın yeteneklerin yükseltmeleri çıkar; seçimin kontrol noktasına kaydedilir.

### Kombolar

Yeni tuş yok: kombolar mevcut hareketlerin doğru sırayla ya da doğru anda yapılmasıyla çıkar. Oyunda Esc ile duraklatınca liste görünür.

| Kombo | Nasıl | Etkisi |
|---|---|---|
| Kusursuz Zincir | Sol tık vuruşu değdiği an tekrar sol tık | Vuruş %30 güçlü; 2-3-4 kusursuzsa son vuruş ×1,5 |
| Kablo Kırbacı | Sol tık üç kez (tekme) → hemen Q | Çekiş beklemeden başlar, Lora %50 sert vurur, çekiş bekleme süresi yarıya iner |
| Kan Mührü | Sağ tık ile vur (3 sn işaret) → sol tık son vuruşu ya da Lora ile öldür | Zombi patlar, çevresine hasar verir, Lora'ya kan kazandırır |
| Faz Düşüşü | Havada Shift → hemen sol tık | Son vuruş anında gelir; şok dalgası %50 geniş, %40 güçlü |
| Topaç Fırlatma | C ile dönerken E | Lora ileri fırlar; düştüğü yer %60 sert ve daha geniş sarsılır |

## Proje yapısı

Bütün oyun kodu tek bir dosyada: `index.html`. Yanında yalnızca `muzik/` klasörü var. `index.html` içinde:

- **HTML/CSS:** başlık ekranı, menüler ve kaplamalar.
- **JavaScript (kütüphanesiz):** oyun döngüsü, fizik, yapay zekâ, bölüm üretimi, ara sahneler.
- **Grafik:** Bütün görseller kodla, yüksek çözünürlüklü bir canvas'a vektör şekillerle çiziliyor; sis, ışık huzmeleri ve siluet karakterlerle atmosferik bir görünüm. Harici görsel dosyası yok.
- **Ses efektleri:** Web Audio API ile çalışma anında üretiliyor (adım sesi dahil); hazır efekt dosyası yok.
- **Müzik:** Ahmet Ata Tuncer'in `muzik/` klasöründeki altı WAV parçası (menü/hikâye teması ve 1–5. bölüm müzikleri). Döngü noktalarından kesintisiz tekrar eder.

## Klasörler

| Yol | İçerik |
|---|---|
| `index.html` | Oyunun kendisi (bütün kod) |
| `muzik/` | Oyunun çaldığı, döngüye hazırlanmış 6 müzik (itch.io'ya bununla birlikte yüklenir) |
| `kaynak/muzik_orijinal/` | Ahmet Ata Tuncer'in ham müzik dosyaları |
| `kaynak/muzik_proje/` | Müziklerin FL Studio proje dosyası (`oyunses.flp`) |
| `araclar/muzik_isleme/` | Ham müzikleri `muzik/` klasörüne hazırlayan betikler (bkz. `OKU.md`) |
| `ajan/` | Otonom ajan sisteminin kuralları, iş listesi, kararları, önerileri ve günlüğü |
| `.claude/agents/` | Ajan sisteminin alt ajan tanımları |
| `araclar/test/` | Oyunu tarayıcısız yükleyip sınayan otomatik test kapıları (`node araclar/test/kapilar.mjs`) |
| `eski_surumler/` | Geliştirme sırasında saklanan eski sürümler (v19–v37); açıp oynanabilir |
| `SURUM_GECMISI.md` | Sürümlerde neyin değiştiği |

itch.io'ya yalnızca `index.html` ile `muzik/` yüklenir; diğer klasörler arşiv içindir.

## Ekip

- Egemen Ayvaz
- Deniz Demir
- Ahmet Ata Tuncer (müzik)

Oyunun fikri, mekaniklerin fikirleri, hikâye ve diyalog seçimleri, müzikler ve sesler ekibe aittir. Kod, ekibin tarifleri doğrultusunda yapay zekâyla yazıldı; ayrıntılar `AI_KULLANIM_BEYANI.md` dosyasında.

## Belgeler

- `GDD.md`: Oyun tasarım belgesi
- `AI_KULLANIM_BEYANI.md`: Yapay zekâ kullanım beyanı
- `DIS_KAYNAKLAR.md`: Dış kaynak beyanı
- `ITCH_SAYFASI.md`: itch.io sayfası metni ve yükleme adımları
- `SURUM_GECMISI.md`: Sürüm geçmişi
