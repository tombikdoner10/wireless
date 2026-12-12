# Wireless

Kingdom Jam 2026 (tema: **The Bound**) için yapılmış, tarayıcıda çalışan, sisli ve atmosferik 2D aksiyon platform oyunu.

2214 yılında NEKROZ-9 virüsü insanlığı zombiye çevirmiştir. Güç hücresi sökülmüş bir savunma androidi olan **Liam**, felçli tıbbi android **Lora**'ya bir kabloyla bağlıdır. Lora zombilerin kanını enerjiye çevirir ve kablodan Liam'a aktarır. Liam'ın hayatta kalmak için öldürmesi, Lora'yı da sürükleyerek Kuluçka'ya ulaştırması gerekir. Ama Lora'nın gerçek amacı sonda ortaya çıkar.

## Nasıl çalıştırılır

- Kurulum ya da derleme gerekmez. `index.html` dosyasını güncel bir tarayıcıda (Chrome, Edge, Firefox) açman yeterli.
- Müzikler `muzik/` klasöründen yüklenir; bu klasör `index.html` ile aynı yerde durmalı.
- itch.io için: `index.html` ile `muzik/` klasörünü birlikte bir `.zip` içine koyup "HTML" türünde yükle (ayrıntılar `ITCH_SAYFASI.md` içinde).
- İnternet bağlantısı gerekmez; oyun yalnızca kendi `muzik/` klasörünü okur.

## Kontroller

| Tuş | İşlev |
|---|---|
| ← → | Yürü |
| ↑ | Zıpla (havada bir kez daha zıplar, duvardan seker) |
| ↓ | İnce platformdan in |
| Q | Dört vuruşluk dövüş kombosu |
| Boşluk | Lora'yı kendine çek (tek basış). Lora bir kancaya tutunmuşken bunun yerine Liam kancaya çekilir |
| S | Lora'nın yanındayken onu sırtına al; tekrar basınca fırlat (fırlattıktan sonra 2 sn yeniden alınamaz). 2. bölümdeki işaretli kancaya fırlatılan Lora tutunur; Lora kancadayken S onu bırakır. 2. bölümde kanal ağzında S kontrolü Lora'ya verir: ← → ile sürünür, Boşluk vazgeçer; bu sırada Liam savunmasızdır |
| W | Ark Mermisi (1. bölüm sonunda açılır) |
| E | Faz Atılımı (2. bölüm sonunda açılır) |
| R | Lora Topacı (3. bölüm sonunda açılır) |
| A | Kan Hasadı (4. bölüm sonunda açılır) |
| Enter | Ara sahnelerde ve eğitimde ilerle |
| Esc / P | Duraklat (ara sahnede: atla) |
| M | Sesi aç/kapat |
| - / + | Müzik seviyesi |
| F | Tam ekran (oyunu başlatınca kendiliğinden tam ekrana geçer) |

### Yükseltmeler

1-4. bölümlerin sonunda üç karttan birini seçersin (fare, Enter ya da 1 / 2 / 3). Yalnızca açtığın yeteneklerin yükseltmeleri çıkar; seçimin kontrol noktasına kaydedilir.

### Kombolar

Yeni tuş yok: kombolar mevcut hareketlerin doğru sırayla ya da doğru anda yapılmasıyla çıkar. Oyunda Esc ile duraklatınca liste görünür.

| Kombo | Nasıl | Etkisi |
|---|---|---|
| Kusursuz Zincir | Q vuruşu değdiği an tekrar Q | Vuruş %30 güçlü; 2-3-4 kusursuzsa son vuruş ×1,5 |
| Kablo Kırbacı | Q Q Q (tekme) → hemen Boşluk | Çekiş beklemeden başlar, Lora %50 sert vurur, çekiş bekleme süresi yarıya iner |
| Kan Mührü | W ile vur (3 sn işaret) → Q son vuruşu ya da Lora ile öldür | Zombi patlar, çevresine hasar verir, Lora'ya kan kazandırır |
| Faz Düşüşü | Havada E → hemen Q | Son vuruş anında gelir; şok dalgası %50 geniş, %40 güçlü |
| Topaç Fırlatma | R ile dönerken S | Lora ileri fırlar; düştüğü yer %60 sert ve daha geniş sarsılır |

## Proje yapısı

Bütün oyun kodu tek bir dosyada: `index.html`. Yanında yalnızca `muzik/` klasörü var. `index.html` içinde:

- **HTML/CSS:** başlık ekranı, menüler ve kaplamalar.
- **JavaScript (kütüphanesiz):** oyun döngüsü, fizik, yapay zekâ, bölüm üretimi, ara sahneler.
- **Grafik:** Bütün görseller kodla, yüksek çözünürlüklü bir canvas'a vektör şekillerle çiziliyor; sis, ışık huzmeleri ve siluet karakterlerle atmosferik bir görünüm. Harici görsel dosyası yok.
- **Ses efektleri:** Web Audio API ile çalışma anında üretiliyor; hazır efekt dosyası yok.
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
