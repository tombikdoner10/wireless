# Günlük

Kullanıcının okuyacağı rapor. En yeni kayıt en üstte (Sistem durumu bölümünün altında).

## Kullanıcıya hatırlatmalar

Kural kitapçığına göre (özet: `ajan/JAM_KURALLARI.md`). Bunları ajanlar yapamaz:

- **Organizasyona depo erişimi ver.** Özel depo kabul ediliyor, yeter ki organizasyon erişebilsin: ya depoyu aç ya da organizasyonun GitHub hesabını ortak olarak ekle. Depo açılırsa `kaynak/muzik_proje/oyunses.flp` ve ham müzikler herkese görünür; Ahmet Ata Tuncer'in haberi olmalı.
- **Google Forms:** GDD, GitHub bağlantısı, yapay zekâ kullanım formu ve harici kaynak beyanı zorunlu. Forma isteğe bağlı Google Drive yedeği de ekle (`dagitim/wireless.zip`); oyun açılmazsa o denenir.
- **Yapay zekâ formunu `AI_KULLANIM_BEYANI.md`'nin son haliyle aynı doldur.** Yanlış ya da eksik beyan diskalifiye sebebi. Beyan, bu ajan sistemini de anlatacak şekilde güncelleniyor (G-004); formu ondan sonra doldur.
- **Depo geçmişi.** Kural "depoyu jam sırasında oluşturun, commit geçmişini koruyun" diyor. Depo 12 Aralık'ta açıldı ve oyunun v38'e kadarki hali tek commit olarak girdi; önceki sürümler `eski_surumler/` klasöründe dosya olarak duruyor. Geçmişi sonradan üretmek yanlış beyan olur, yapılmadı. Organizasyon sorarsa durumu olduğu gibi anlatın. Oyunun geliştirilmesine 11 Aralık 17:30'dan önce başlandıysa bu ayrı bir kural sorunudur; ekip değerlendirmeli.
- **"AI baskın olmamalı" maddesi.** Kod ve çizim kodunun tamamı yapay zekâyla yazıldı; fikir, mekanik, hikâye, görsel yön ve müzik ekibin. Jüri bunu beyandan okuyacak; sunumda ekibin katkısını açık anlatmak ekibin işi.
- **Teslim edeceğin sürümü kendin oyna.** Otomatik kapılar görsel hatayı ve oynanış hissini ölçmez.
- Teslim edilecek sürüm: son `kararli-N` etiketi. Paket: `python araclar/paketle.py` → `dagitim/wireless.zip`. Geliştirme 13 Aralık 17:30'da biter, teslim 18:30'da kapanır.
- Sunum (en fazla 3 dakika) zorunlu.

- **Yeni mekanikler (K-009) için sizden beklenenler:** (1) Üç ipucu cümlesi onaylandı (12 Aralık); yapılacak bir şey yok. (2) Her mekanik `main`'e girdiğinde oynayın; otomatik testler hissi ölçmez. (3) Yeni mekaniklerin sayı değerleri (çekiş hızı, tutunma yarıçapı vb.) `ajan/ONERILER.md`'de listelenecek; beğenmediğinizi söyleyin. (4) Bir mekanik bozuk çıkarsa geri dönüş noktası `yedek-mekaniksiz` etiketidir.

## Sistem durumu

- Son kararlı etiket: `kararli-28` (13 Aralık 06:02). Ekip uyuyor; karar yetkisi liderde (K-023). Gece özeti aşağıda ("Sabah raporu").
- Kalp atışı: lider oturumunda yaklaşık 20 dakikada bir çalışan oturum içi zamanlayıcı. Uygulama kapanırsa ya da lider oturumu sonlanırsa kaybolur; o durumda kullanıcı lider oturumuna "devam" yazmalı.
- Döngü sayısı: 11
- Takvim (K-030): kod donması 15:00 (önceden 13:30). Yeni istekler 15:00'e kadar; büyük iş 14:00'ten sonra başlamaz; 15:00-17:00 yalnız oynarken bulunan hatalar ve belge; son kararlı etiket 17:00; teslim 17:30. İş başına modeli lider yazar.
- 13 Aralık sabah, ekip isteği ("zayıf noktamız olmasın"), üç paket, üç yazar (lider istisnası), güncel main 94ba893'ten; teslim 11:30, main'e giriş sınırı 12:30; ek inceleme yok, ekran görüntüsü hükmü yardımcı liderde. G-066: imza saldırıları sertleşir (ölçütler GOREVLER'de). G-067: buhar uyarısı, 1. püskürtücü kapıdan uzak (tutmazsa bırakılır), vana izi. G-068: fırlatış bölgesi ≥120 px, blok 6-7 karo (şartlı), boşta dönüş kamerayı kaydırmaz, yeni şemada kombo ×N. Yapılmayacaklar (lider ekibe yazar): ikinci kanal düşmanının erken gelmesi, vazgeçmenin kurtarıcı olması, nişanın tükürücüleri kolaylaştırması, Shift/Yapışkan Tuşlar (yalnız README/itch notu).

## Kayıtlar

### Döngü 12: donma içi ekip istekleri ve oynarken bulunan hatalar (yardımcı lider, 13 Aralık 14:40-17:05)
- `main`'e girenler: G-084/085 tünelde savunma ve HUD (kararli-49), belgeler kararli-44..49, G-086 (1-5) bilinen kusurlar (kararli-50), G-087 havuzlu kanca odası insanla geçilir + kamera kancayı gösterir ve G-090 Kuluçka temas geri bildirimi (kararli-51), G-091 tünel sonu Lora kayması (kararli-52), G-089 sıkışan Lora'dan uzaklaşma yalnız gerçek sıkışmada engellenir (kararli-53). Son etiket adayı kararli-53.
- Düşenler/iptaller: G-086/6 boss hazırlıkları ≥0,35 sn (imza.mjs SIG.off eşitliğini kırdı, K-031 kapandı); G-088 atılım baştan açık (ekip kararıyla iptal, dal duruyor).
- Bu sürümde kalan bilinenler: kablo çiziminde ip asılı bloğun üstünde takılı kalabiliyor (yalnız çizim; düzeltmesi nisan tabanını bozuyordu); Liam havadayken kablo uzaklaşma kuralı yok; havuz odasında yakın kıyıda Liam yetenek çubuğunun arkasında kalıyor (kamera kancayı göstermek için yukarıda); Kuluçka temas kutusu arkada 2-5 px, hücum hazırlığında önde 5-10 px gövdeden taşıyor (daraltma ekipte); Kuluçka pençesinin iki yöne vurması ekibe soruldu.
- Ders: tarayıcı bölmesi DPR 1,25 ile çiziyor, ekran görüntüsü tuvalin sol üst %80'ini alıyor; `document.documentElement.style.zoom=0.8` ile tam tuval görünür (P7 "gerileme" alarmının nedeni buydu). Eşzamanlı iki tam kapı aynı sema geçici dosyasını kullanıp ENOENT ile çöküyor; kapılar tek tek koşulmalı. Ajanların ortak scratchpad'deki kapı çıktı dosyaları birbirini ezebiliyor; sonuç çıkış kodundan okunmalı.

### Döngü 11: sabah ekip istekleri ve M4 (yardımcı lider, 13 Aralık)
- `main`'e girenler: G-059 K4 (kararli-32), G-048 Tükürücü yaylımı (kararli-33), G-065 buhar Lora'ya hasar (kararli-34), G-063/G-064 tırmanış yönlendirmesi ve nişan 360° (kararli-35), G-066 imza sertleştirme + G-071a (kararli-36), G-067 buhar uyarısı ve vana izi (kararli-37), G-068 kamera ve ×N + PAKET D: Esc menüsü, giriş ekranı, ölüm ekranı düğmesi (kararli-38). Her biri için belge turu (haiku).
- Düşenler: G-049, G-050 (zaman ve kota). Yapılmayanlar: G-067 (2) ve G-068 (1)(2); denendi, Klasik taban ya da oyun fiziği izin vermedi.
- Ekran görüntüsü hükümleri: Tükürücü işaretleri, tırmanış etiketi ve çağrı işareti, buhar sütunu, vana izi, başlık ve Esc menüsü 1280×720'de yeterli. Zayıf: başlıktaki kontrol satırı küçük ve soluk.
- Kota yüzünden bağımsız inceleme açılmadı; farklar yardımcı lider tarafından okundu.

### Sabah raporu (lider, 13 Aralık 06:15; gün içinde güncellenecek)

**Gece `main`'e girenler**
- `kararli-19` kalp atışı sesi · `kararli-20` çekiş düzeltmeleri · `kararli-21` Kuluçka giriş animasyonu
- `kararli-22` açıklamalar (kalıcı tuş etiketleri, ipuçlarının ölümden sonra yinelenmesi, vana izi) ve boşa Q'da kombo efekti yok
- `kararli-23` arena bitince kontrol noktası · `kararli-24` kablo çekişinde Lora'ya hız sınırı (duvara gömülme hatası)
- `kararli-25` Fare + WASD kontrol şeması (başlıkta düğme; Klasik şema korunuyor) · `kararli-26` tırmanış odası (kancaya bağlı kapı)
- `kararli-27` fare nişanı, kamera kayması, nişanlı Ark Mermisi · `kararli-28` namlu parlaması

**Dalda / sürüyor:** tünel (uzama + buhar; K-029 ve görünürlük düzeltmesi bekliyor, sınır 11:00), boss ile aynı karede ölme (G-019).
**Yapılmadı:** kombo çeşitleri (K4), alfa imza saldırıları (M4).

**Gece kararları:** K-021 eki, K-024, K-026, K-027, K-028, K-029 (`ajan/KARARLAR.md`). Ekibin gözden geçirmesi gerekenler `ajan/ONERILER.md` Ö-010 – Ö-013.

**Önce bunları oynayın / dinleyin (önem sırasıyla)**
1. Tırmanış odası (2-4. bölüm): fikir işliyor mu; "yüksek duvar" değil "kilitli kapı" gibi okunuyor.
2. Yeni kontrol şeması ve nişan: his; nişan yüksekteki tükürücüleri belirgin kolaylaştırıyor (yatay 0/42, nişanlı 41/42).
3. Etiketler ve vana izi: okunuyor mu (vana izi orta şiddette).
4. Sesler: lazer (`shot`) ve kalp atışı (`heart`) hiç dinlenmedi; eski tanımlar saklı, geri dönüş bir satır.
5. Kontrol noktası: arena sonrası ölümde dönüş.
6. Shift'e art arda basınca Windows Yapışkan Tuşlar penceresi açılabilir.

**Kayıplar:** 01:59-02:31 kota duruşu; 02:45-04:15 internet kesintisi (üç alt ajan düştü, iş kaybı yok).

### Döngü 10: 13 Aralık 2026, yaklaşık 00:30-02:25 (yardımcı lider)

**Döngü içinde `main`'e giren:** G-041 + G-046 (`kararli-18`, a12ca4c). G-054c kalp atışı sesi (dal `worktree-agent-ae804be4b42844a1e`, c4fa45c; `kararli-19`). G-040 + G-028 çekiş düzeltmeleri (dal `worktree-agent-a875868dfdf826262`, 9d48e33 + 36e7024; `kararli-20`, `cekis.mjs` kapılara eklendi).

**Hazır, inceleme bekliyor:** G-044 + G-051 (M5 L1) dalı `worktree-agent-a0befe729fd39e622` (e3cbbf5, 9c1f19b). Dört tuş etiketi, hook/fork/duct ipuçlarının ölümden sonra yinelenmesi, vana ışık izi; boşa Q zinciri kombo efekti oynatmıyor. İPUCU kapısı kalıyor (1. bölüm tohum 10 ve 20); main geçiyor. Bağımsız inceleme gerileme mi test kör noktası mı diye bakıyor. Tarayıcıda dört etiket okunuyor, çakışma yok; vana izi karanlıkta silik, kanal etiketindeki oklar küçük (lider düzeltme turuna ekledi).

**Ölçüm ve keşif:**
- G-055 fizibilitesi: Plan A (boss yolunun `S.bck` kalıbını arena sonuna genelleştirmek) önerildi, lider K-024 ile onayladı (Lora canı tam, enerji en az 70). Brif `g055-brif.md`.
- L2 erişim ölçümü: kancasız çıkılamayan yükseklik yok (havada Q zinciri 17,5 karo, duvar zıplaması sınırsız; 2. bölüm tavanı 14-15 karo). Lider K-027: zorunluluk kancaya bağlı kapıyla. Brif `l2-brif.md`.
- K1 keşfi (M6): girdi tek yerde, eşleme katmanı 40-45 satır, Ark Mermisi serbest açısı 5-6 satır; yedi karar lider tarafından kabul edildi (K-025). Brif `k1-brif.md`. Keşfin atladığı HUD yazısı (`LORA SIRTINDA · sadece W ve E · S: fırlat`) brife eklendi.

**Sürüyor:** L2 (G-052, dal `worktree-agent-acd9093fa60ed0dce`, kota durdurmasından sonra devam), G-026 (küçük), L1 incelemesi. Sıra: G-055, L1 girince K1, sonra G-019.

**Sistemle ilgili:** L2 ölçümü aynı anda 26 node süreci açtı (3,6 GB); bütün briflere "en çok 6 arka plan süreci" kuralı eklendi. İletiler kesişince L2 bir kez gereksiz durduruldu (iş kaybı yok). Kota %90'da bütün ajanlar durduruldu, 02:21'de devam edildi. Kapı koşusu paralel yük altında 3-4 dakika sürüyor.

### Döngü 9: 13 Aralık 2026 (yardımcı lider)

**Döngü içinde `main`'e giren:** G-035 M3 belgeleri (dal `worktree-agent-a4962e8841886afcb`, `04c1c57`; lider 5ee537f). G-039 + K-018 testi (dal `worktree-agent-a2b64c37368f4cbad`, `7f5b3f7` + `dabcb8e`; lider 68a465d, `kararli-17`).

**G-039:** `sayNow(text,h)`: ipucu ekrandaysa ya da sıranın başındaysa replik ipucunun ardına girer; ipucu yokken davranış aynı. Yeni `ipucu.mjs` (4 senaryo). M3 ipucu 35/50 enerji, geride düşman var/yok 8/8 tam (eskide 0/8); M2 dövüşte 8/8 (eskide 5/8); 1. bölümde ipucusuz tohumlarda akış kare kare aynı. Metinler bayt düzeyinde aynı. Kritik replik yazısı en çok 8,4 sn gecikiyor (zorlanmış en kötü durum), kayıp 0. G-042 davranışı değişmedi. Kapılar 10/10, 121 sn. Tam bağımsız inceleme ONAY. K-018 denetimi: dx 210 kopyasında yalnız "%50 yavaş" satırı kalıyor (5/8 ölüm).

**Belge:** G-035 M3 ve G-036 belgeleri (GDD kanal odası ve kontroller, README, ITCH, sürüm geçmişi, beyan). Yalnız `.md`; silinen içerik yok.

**Lider M3 testi (main):** G-041, G-042, G-043 eklendi; gerçekçi akış ölçümü Ö-009'a yazıldı. G-035 kapandı.

### Döngü 8: 12-13 Aralık 2026 (yardımcı lider)

**Döngü içinde `main`'e giren:** G-036 (dal `worktree-agent-a6b9e21f8f99e81c0`, `7683b4c`; `hookPull`'da bayat zıplama tamponu silinir; yeni `ziplama.mjs`; lider 06dfca1, `kararli-13`). G-035 M2 belgeleri (dal `worktree-agent-afd9ff8db786ba043`, `f416d1f` + `aa6f600`).

**G-036 süreci:** Uygulayıcı K-014'ün ikinci yarısını (çekilişte basılan zıplama bitişte çalışsın) ölçüp uygulamadı: bitişteki hava zıplaması vy -375 koyuyor, çekilişin çıkış hızı -405/-440; iki yorumda da pencere daralıyor (B'de "zıpla + çek" yapan oyuncu M1 ve M2'ye hiç çıkamıyor). K-015 (1) ile ikinci yarı geri alındı. İnceleme (haiku) ONAY; kapılar 86 sn.

**Birleştirmeye hazır (İNCELEMEDE):** G-034 (M3, K-009, K-016, K-017, K-018), dal `worktree-agent-a2eb6b964c892dcae`, taban 94056a7, commitler `f300b73` (oda, mod, ızgara karo 6, vana), `b77d2b7` (kanal kapısı), `f18d17d` + `911f721` (boru üstünden giriş yok; modda kablo ızgaradan geçer), `579410f` (giriş karesinde öbür tuşlar silinir), `fefb240` (`LC.dx` 300, giriş enerjisi ölçümleri). Kapılar 9/9 GEÇTİ, 92 sn (yardımcı lider koşumu).

**İnceleme turları:** (1) DÜZELTME GEREK: Lora yerdeyken Liam ızgara bloğunun üstünden moda girebiliyor, düşmanlar ona ulaşamıyor; kablo boru ve kapının üstünden çiziliyor. (2) DENGE KARARI GEREK: S ile aynı karede basılan E/R/A/W modda çalışıyor (atılma + hasar, Lora topacı); 50 enerjide %50 yavaş oyuncu 8 tohumun 5'inde ölüyor. `LC.dx` 300 önerildi (K-018). Liderin beş sorusu yanıtlandı: KRG penceresinde başka gövde yok; duraklatma/odak/ara sahne sorunsuz; `lcEnd` konumunda hasar ya da gömülme yok; boss yolunda kapı açık kalıyor. (3) ONAY (haiku). Notlar: 50 enerji ölçümleri yalnız bilgi satırı, assert değil (dx 210'a dönülse kapılar yeşil kalır); dx 300'de düşmanlar arena odasının son sütunlarında doğuyor (açık kapıdan yürüyüp geliyor).

**Ölçüm (dx 300, Lora canı yarı, vanada kalan enerji):** giriş 70: durmadan 39, %50 yavaş 22, duraksama 30; giriş 50: 20, 8, 14; giriş 30: durmadan 5, yavaş ve duraksayan ölür (K-018 kalıntısı). 30 enerjili oyuncu vazgeçip dövüşüp yeniden denerse 8/8 kurtuluyor (vanada 3-7). Sayılar Ö-009'da.

**İpucu (G-039 sınıfı):** M3 ipucu 70+ enerjide 64/64 tam; enerji 50 ve 35'te 48/48'de son cümle düşük enerji repliğiyle kesiliyor; 35 enerji + geride düşmanda 3/8'de hiç gösterilmiyor. G-039'a katılacak.

**Tarayıcı (yardımcı lider, fefb240, 1280x720):** S ve Boşluk gerçek tuşla, yön tuşları basılı tutularak. Odada yürüyüp S ile moda giriş; Lora ızgarada sürünüyor, kamera izliyor, kablo ızgaranın içinden zemin hizasında; 1,5 sn sonra iki düşman ağzın ~300 px solunda doğup Liam'a geliyor; Boşluk ile vazgeçme: Lora kıvılcımla ağza, kapı kapalı; düşmanlar öldürüldü, Lora alındı, yeniden deneme 4,4 sn'de vana: kapı kalktı, `S.ck.m3=1`; Liam Lora'yı alıp borunun üstünden kapıyı geçti. İpucu cümlesi sıraya birebir girdi. Mod bittiğinde koşucu Liam'ın yanında oluyor; dövüşmeyen oyuncu hızla enerji kaybediyor (beklenen).

**Diğer:** M3 brifi not klasöründe `m3-brif.md`. Kirli iki worktree (`agent-a36754628db16d2bb`, `agent-a09f177b355390cb5`) denetlendi: birleştirilmemiş özgün iş yok; lider kararıyla silinmedi. Kararlar: K-015, K-016, K-017, K-018. G-038, G-039, G-040 (lider M2 testi) eklendi. Ö-008 notu düzeltildi, Ö-009 eklendi.

### Döngü 7: 12-13 Aralık 2026 (yardımcı lider)

**Döngü içinde `main`'e giren:** G-035 (M1 belgeleri; dal `worktree-agent-ac4bb053be5beaf1c`, 1380c97 + c43baa2; lider de19f94 ile birleştirdi). İlk taslakta M2/M3'ün henüz girmediğini ima eden üç cümle ("yalnızca M1 oyunda", "üç mekanikten ilki", "kancalar") yardımcı liderin isteğiyle düzeltildi. Belge dalı ayrı inceleyiciye verilmedi; yardımcı lider okudu.

**M1 testi `d69ef71` bağımsız okuması (haiku inceleyici):** ONAY. Not: vitrin senaryosunun adındaki "duvar sekmesi" denenmiyor, yalnız çıkıntı çevresinde duvar olmadığı denetleniyor.

**Birleştirmeye hazır (İNCELEMEDE):** G-033 (M2, K-009, K-012, K-013), dal `worktree-agent-a64e56bd72a074b77`, taban de19f94, commitler `f85eca7` (oda), `785e714` (çatal kapısı, kanca vitrin komşusu düzeltmesi), `66920d9` (inceleme düzeltmeleri: alt yol düşmanları sağa, gecikmeli üst yol senaryosu; catal.mjs CRLF→LF). Fark: index.html +17/−1 (yeni `RM.fork` şablonu ve `genLevel`'de `list.push('hook','fork')`), yeni `araclar/test/catal.mjs` (11 senaryo), kanca.mjs küçük düzeltme, kapilar.mjs 1 satır. Yardımcı lider dalda kapıları koştu: "SONUÇ: bütün kapılar GEÇTİ", 72 sn. Çatal kapısı eski kodda 11/11 kalıyor.

**Süreç:** Uygulayıcı ilk turda K-012 için DUR koşulunda durdu (üst yola Q zinciri ve maxAir 2 ile kancasız çıkış bu oda yüksekliğinde kapatılamıyor); lider K-012 (a) kararını verdi. İkinci turda uygulayıcının worktree'si ortam tarafından silinmişti (ajan değişikliksiz bitince boş worktree otomatik temizleniyor); aynı yolu elle yeniden açınca bir kanca yazmayı "başka oturumun worktree'si" diye engelledi. Engel aşılmadı: uygulayıcı dosyaları scratchpad'de hazırladı, temiz worktree'li ayrı bir ajan (haiku) bayt bayt kopyalayıp kapıları koşup commit etti. Elle açılmış iki worktree artık kaldı (`agent-a09f177b355390cb5` 086fb6c'de eski ara index.html ile kirli; `agent-a36754628db16d2bb` de19f94'te yarım kopyalarla kirli); silinmedi.

**İnceleme:** ilk tur DÜZELTME GEREK: alt yolun ilk düşmanları H1'in fırlatma yerine 2,2-2,4 sn'de geliyordu (uyanma menzili 210 px); 2-6 sn bekleyip başlayan oyuncuda üst yol 24 denemenin 15'inde başarılı, 3 sn'de 0/6. Yardımcı lider aynı şeyi tarayıcıda gördü. Düzeltme: düşmanlar oda sütunu 25-38'e (sayı ve türler aynı); gecikmeli senaryo 3/5/8 sn'de önce 0/3, sonra 3/3. İkinci tur ONAY: 24/24 U1, vuruş yok; oda sütunu 0-10'da hiçbir düşman uyanmıyor, 11-12'de bazen. K-009 denetimi temiz (ipucu bayt bayt aynı, M1 kodu ve sayılar değişmedi, yeni metin/tuş yok). 1, 3, 4, 5. bölüm üretimi aynı.

**Tarayıcı (yardımcı lider, ilk düzeltmeden önceki commit 785e714'te, 1280x720):** oyunun kendi döngüsü durduruldu, kareler JS'ten ilerletildi, basışlar (S, Yukarı, Boşluk) gerçek tuş olaylarıyla gönderildi, basılı tutulan yön tuşları JS'ten. Üst yol baştan sona geçildi: H1'e zıplayarak fırlatma, çekiliş, geç zıplama, U1; Lora'yı sırtlamak için birkaç adım geri yürümek gerekti (Lora ~40 px öteye iniyor); U1'den H2'ye durarak fırlatma, yalnız sağla U2. Lora H1'de asılıyken U1'de sağa yürüyen Liam yavaşlıyor (60-150. karelerde 44 px), ~3 sn sonra Lora kopuyor; kalıcı sıkışma yok. HUD'daki kablo göstergesinin bu sırada ne dediğini doğrulayamadım. Konsol hatası yok. Düşman kaydırmasından sonra tarayıcıda yeniden bakmadım (inceleyici betikle ölçtü).

**Kararlar:** K-012 (a), K-013 (a), K-014 (G-036 yönü). Yeni sayılar Ö-008'de. G-036 ve G-037 lider tarafından eklendi.

### Döngü 6: 12-13 Aralık 2026 (yardımcı lider)

**Birleştirmeye hazır (İNCELEMEDE):** G-032 (M1, K-009), dal `worktree-agent-a576221c6989d2dbc`, taban b38a210, commitler `70fc196` (kod), `2c59185` (kanca kapısı), `d69ef71` (inceleme düzeltmeleri, yalnız test). Fark: index.html +49/−20 (silinen satırlarda mevcut sayı değişmedi, yalnız koşul ve çağrı eklendi), yeni `araclar/test/kanca.mjs` (22 senaryo), `kapilar.mjs` 1 satır. Yardımcı lider dalda kapıları koştu: "SONUÇ: bütün kapılar GEÇTİ" (yaklaşık 45-57 sn). Kanca kapısı eski kodda 19/19 kalıyor. İnceleyicinin bulduğu iki yakalanmayan dalı (updCable'daki `||P.hpull`, takılma sıçramasındaki `hookRel()`) yardımcı lider kopyada bozdu: ikisinde de "KANCA: KALDI (1/22)".

**Değişmeyenler (ölçüldü):** 1, 3, 4, 5. bölüm üretimi 8 tohumda birebir aynı (uygulayıcı), tohum 1-3'te ve 2400 karelik bot izinde aynı (inceleyici). Kanca olmayan yerde fırlatma, topaç, çekme, taşıma 48/48 senaryoda kare kare aynı. Mevcut sayı değişmedi. 2. bölümde yeni oda galeriden sonra; tavan hash'i ve 3 tohumda elit zarları sütun kayması yüzünden değişti.

**İnceleme:** ilk tur DÜZELTME GEREK: kalıcı test "kancasız çıkılamaz" diyordu ama havada Q + çift zıplamayla çıkılıyor; ayrıca iki dal testsizdi. Test kapsamı dürüstleştirildi (Q'suz, maxAir 1; Q'lu ve maxAir 2 durumu bilgi satırı, ikisinde de çıkılıyor) ve iki senaryo eklendi. Kota nedeniyle ikinci inceleme turu bağımsız inceleyiciyle değil, yardımcı liderin kendi denetimiyle yapıldı (fark okundu, iki bozma, kapılar). K-009 denetimi temiz: yeni tuş yok, yalnız M1 ipucu cümlesi birebir eklendi, mevcut davranış Lora kancada değilken korunuyor.

**Tarayıcı (yardımcı lider, worktree `test.html`, 1280x720, oyun JS'ten adımla ilerletildi):** 2. bölüm vitrin odasında kanca halkası görünüyor; Lora fırlatılınca tutunuyor (kollar halkaya uzanıyor, halka parlıyor); Boşluk Liam'ı kancaya çekiyor (12 kare); test girdisiyle Liam çıkıntıya çıktı (ayak y 112); ipucu cümlesi ekranda çıkıyor. Konsol hatası yok. Görmediğim: gerçek tuşlarla elle oynayış ve sayıların hissi.

**Kararlar:** K-011 (on bir uygulama seçimi) lider tarafından öneriyle aynen kabul edildi. Yeni sayılar Ö-007'de, "ekip ayarlayabilir".

### Döngü 5: 12 Aralık 2026 (yardımcı lider)

**Döngü içinde `main`'e giren:** G-031 (son seçim ekranında odak son düğmesine verilmiyor, K-008). Yardımcı lider dalı worktree'den derlenen `test.html` ile tarayıcıda gerçek tuşlarla denetledi: ilk açılışta ve bir son izlenip dönüldüğünde odak tuvalde, fazladan Enter son seçmiyor (ara sahnenin son karesi de gerçek Enter ile geçildi); 1 ve 2 tuşları, fareyle tıklama çalışıyor; Tab odağı ilk son düğmesine taşıyor. Konsol hatası yok.

**Birleştirmeye hazır (İNCELEMEDE):** G-027 (K-007), dal `worktree-agent-aea6e7f0d9b99745f`, commitler `0de2f8a` (kod ve kalıcı Lora kapısı) ve `565e8f5` (kapıya açık hava yörünge iddiası). Kapılar geçti (yaklaşık 30 sn); yeni Lora kapısı eski kodda 22/23 senaryoda kalıyor, yenisinde geçiyor; açık hava iddiası bilerek bozulmuş bir kopyada kalıyor. Bağımsız inceleme ONAY, bir koşulla (aşağıda). İkinci bağımsız denetim (oyun testçisi, önce/sonra): gömülme, kapı dışına geçme ve harita dışı gömülme her yerde 0'a indi; gerçek boss dövüşünde, ölüm ve `restart` sonrasında sorun yok; topaç hasarı aynı; yeni hata, NaN ya da `console.error` yok.

**Lider kararı gereken iki davranış farkı (G-027):**
- Liam zeminde dururken topaç: eski kodda yörüngenin alt yayı zemine 12 px giriyordu; yenisinde Lora zemine girmiyor, ama yürüyüş çapraz olduğu için o karelerde Liam'a doğru da yaklaşıyor (her turda yaklaşık 7 kare, en çok 16-18 px). Tamamen boş havada fark 0 px. K-007'deki "açık alanda yörünge birebir aynı" koşulu, Liam yerdeyken bu yüzden harfiyen sağlanmıyor.
- Liam duvara ya da kapıya bitişikken fırlatma: Lora artık hedefe (başın üstü) değil Liam'ın ortası hizasında kalıyor. 48 px'lik bir basamağın dibinde, duvara 0-6 px kala topaç fırlatmada eski kod Lora'yı basamağın üstüne çıkarıyordu (büyük olasılıkla Lora'nın duvara 2 px gömülü başlamasından); yenisinde Lora duvarın dibinde kalıyor.

**Sınırlar:** G-027'nin zemindeki yörünge farkı ekranda gözle görülmedi. Kare süresi Node'da gürültü düzeyinde aynı; tarayıcıda ölçülmedi.

### Döngü 4: 12 Aralık 2026 (yardımcı lider)

Kota için küçük tutuldu. İnceleme görevlerinin bir kısmı daha ucuz modelle koşuldu (G-020, G-029, G-030 incelemeleri).

**Döngü içinde `main`'e girenler (`kararli-7`):** G-025 (alfayı öldüren vuruşta artık kükreme yok; koşula `e.hp>0` eklendi, eşik ve süreler aynı), G-020 (yalnızca `GIANT` yorumu; `winGame` K-006 gereği yerinde), G-029 (testlerde `performance.now` adım saatine bağlı; aynı tohumla iki koşu aynı çıktıyı veriyor, yardımcı lider md5 ile doğruladı).

**Birleştirmeye hazır (İNCELEMEDE):** G-030 kod dalı (`d81289a`, can çubuğunda %50 işareti yalnızca öfkelenen iki alfada) ve onun GDD cümlesi (`f57dc5f`). İkisi birlikte birleştirilmeli; birlikte `main`'e çakışmasız giriyor.

**Tarayıcı turu (yardımcı lider):** Son seçim ekranı, iki son ve "Yeniden oyna"; yükseltme kartları. Konsol hatası yok. Paneller doğru açılıp kapanıyor; "Yeniden oyna" 1. bölüme dönüyor, açık panel kalmıyor, sayaçlar sıfırlanıyor (yalnızca "izlendi" işaretleri korunuyor). Yükseltme kartına çift tıklama tek seçim yapıyor. Bulgu: son seçim ekranında odak "Bağı kopar" düğmesinde; tek bir Enter A sonunu seçiyor (G-031). Not: oturum penceresi açık olmadığından tarayıcı bölmesi gizliydi; oyun döngüsü çalışmadı, oyun `step`/`draw` elle çağrılarak ilerletildi. Tuşlar ve tıklamalar gerçek tarayıcı olaylarıydı.

**Test bulguları:**
- T4 (G-027 tasarımı): topaç Lora'yı kapıya yaslıyken arenanın dışına geçiriyor (yardımcı lider yeniden üretti), kapıya doğru topaç fırlatmada kalıcı gömülme, seviye kenarında harita dışına gömülme. Önerilen 6 satırlık düzeltme kopyada denendi; ayrıntı G-027'de.
- T5 (arayüz ve akış, koddan): doğrulanmış hata yok. Son seçim ekranındaki Enter şüphesi tarayıcıda doğrulandı (G-031). Şüphe: Firefox'ta Space'in odaktaki düğmeyi tetiklemesi; tam ekranda Esc'in duraklatmayı açmaması. İkisi de denenmedi.

**Sınırlar:** G-030'un işareti ekranda gözle görülmedi (sahte canvas). T4'ün önerisi gerçek kare süresinde ölçülmedi. Bu oturumdaki `date` saati liderin kayıtlarındaki saatlerden geride görünüyor; bu yüzden kayda saat yazılmadı.

### Döngü 3: 12 Aralık 2026, yaklaşık 18:25-18:45 (yardımcı lider)

Saatler bu oturumdaki `date` çıktısına göre.

**Birleştirmeye hazır (hepsi İNCELEMEDE, kapılar geçti, bağımsız inceleme ONAY, `main`'e çakışmasız):**
- G-018 (`e9c1981`): ölümden sonra kontrol noktasına dönüşte `S.slow`/`S.hitstop` sıfırlanıyor (boss ölümündeki ağır çekim taşınıyordu); boss yolunda parçacık, yazı ve iz dizileri de temizleniyor. `index.html`'de 2 satır.
- G-020 (`5766311`): `GIANT` can yorumu koda uyduruldu (440/460); hiç çağrılmayan `winGame` silindi. Silinen fonksiyon oyunda hiç gösterilmeyen bir "Zafer" son metni taşıyordu; oyuncunun gördüğü bir şey değişmedi. `S.mode==='won'` kontrolleri artık ölü, dokunulmadı.
- G-024 (`c766fae`): testlerde sahte Web Audio. `audioInit`, 45 `sfx` fonksiyonunun tamamı ve müziğin iki yolu artık kapılarda çalışıyor; tarayıcının hata fırlattığı kullanımlar kapıyı düşürüyor (bozulmuş kopyalarla denendi). Yalnızca `araclar/test/`. Kapılar yaklaşık 14-15 sn. Bulunan oyun hatası yok. Not: ses kurulumu rastgele sayı tükettiği için aynı tohum eski kayıtlardan farklı senaryo üretir.
- G-015 (`3828a98`, `234bc7c`): GDD ve itch metninde kontroller; itch metnindeki yapay zekâ beyanı cümlesi doğrulanabilir hale getirildi.

**Döngü içinde `main`'e girenler:** G-023 (ara sahnede tuş tekrarı ilerletmiyor, K-005) ve G-022 (GDD boss/denge anlatımı koda uyduruldu).

**Tarayıcı turu (G-011'in devamı, yardımcı lider):** 2-5. bölümler ve dört boss dövüşü. Konsol hatası yok, görsel bozukluk görülmedi, kare süresi ortalama ~8,2 ms, p99 14,4 ms, 33 ms'yi geçen kare yok.

**Test bulguları:**
- T1 (yükseltme ve kontrol noktası): bulgu yok.
- T3 (boss kodu): ölen alfanın kükremesi (G-025), Kuluçka girişinde faz atlanması (G-026).
- T2 (Lora ve kablo): kalıcı kilitlenme bulunmadı. Topaç Lora'yı kapı karosuna gömüyor (G-027; yardımcı lider yeniden üretti), dar asit çukurunda çekme işe yaramıyor (G-028). Testçinin betikleri not klasöründe (`t2-betikler/`).
- G-024 uygulayıcısının gözlemi: testler aynı tohumla aynı sonucu vermiyor, `sfx.beam` hiç çağrılmıyor (G-029).

**Sınırlar:** Botlar ölümsüz koşturuldu; gerçek zorlukta oynanış ölçülmedi. Bölüm 5'in havuz odalarında kalın duvara gömülme denenmedi. Sahte ses işitsel hataları yakalamaz.

### Döngü 2: 12 Aralık 2026, yaklaşık 18:15-18:30 (yardımcı lider)

Altı iş dalda hazır, hepsinin kapıları geçti; kod dalları bağımsız incelemeden ONAY aldı. Hiçbiri henüz `main`'de değil.

- **G-017 (kod):** Esc, P ve M basılı tutulunca tekrar olayları yok sayılıyor (`onKey` başına tek satır). Önce: Esc basılı tutulunca duraklatma aç-kapa yapıyor ve ara sahne zincirini sonuna kadar atlıyordu; sonra: olmuyor. İnceleme ONAY.
- **G-016 (kod):** `restart()` yalnızca ölüm ekranından çalışıyor; ölüm ekranında Enter'a `preventDefault` eklendi. Önce: ikinci `restart()` ilerlemeyi siliyordu. İnceleme ONAY; inceleyici, ölüm paneli açıkken modun hep `dead` kaldığını ve düğmenin ölü kalmadığını doğruladı. G-017 ile birlikte birleştirilmiş ağaçta da kapılar geçiyor (çakışma yok).
- **G-007 (test aracı):** `araclar/test/akis.mjs` dördüncü kapı oldu: 5 boss, arena, pilon, 1→5 bölüm zinciri, iki son, boss dövüşünde üç yoldan ölüm; 3 tohum, 1410 iddia, yaklaşık 2 sn. Bütün kapılar yaklaşık 10 sn. İnceleyici `index.html` kopyasını on farklı yerden bozdu; kapı onunu da yakaladı. Sınır: oyuncu ışınlanıyor, düşmanlar tek vuruşla ölüyor; gerçek zorluk ve yürünebilirlik sınanmıyor.
- **G-004 (belge):** `AI_KULLANIM_BEYANI.md`'ye otonom ajan sistemi bölümü (roller, modeller, yetki sınırı, K-002, denetim, kayıtların yeri); özet tablosu düzeltildi; README klasör tablosuna `ajan/`, `.claude/agents/`, `araclar/test/` eklendi. Her cümlenin dayanağı (ANAYASA, KARARLAR, ajan tanımları) belge yazarının raporunda.
- **G-021 + G-003 (belge):** GDD Kalkanlı hasarı "22 taban (pençe 18, hücum 24)", Alfa Koşucu pençesi 9, Çığlıkçı §5b'ye "nadir; yalnızca 5. bölümde" notuyla eklendi. Denge kapısındaki Kalkanlı uyarısı kalktı. Belge yazarının ilk metnindeki bir yanlış ("uyanıksa uyandırır") düzelttirildi.
- **G-009 (test):** GDD §5a/§5b tablolarındaki sayılar kodla uyuşuyor (bilinen iki satır dışında). Metin yanlışları bulundu: "Alfalar sersemletilemez" Alfa Kalkanlı için yanlış (kalkanı kırılınca sersemliyor; kodda doğrulandı), faz işareti ve öfke çarpanı belgelenmemiş. Yeni belge işi G-022.
- **G-011 (tarayıcı, yardımcı lider):** `test.html` önizleme sunucusunda açıldı. Başlık, açılış ara sahnesi (10 satır), eğitim (5 sayfa) ve 1. bölümün ilk dakikası (sayfaya gönderilen klavye olaylarıyla sağa yürüme ve Q) oynandı. Konsol hatası yok. Altı müzik dosyası 200 ile yüklendi (Web Audio ile çalınıyor; sesin duyulup duyulmadığı denetlenemedi). Ekran görüntülerinde bariz görsel bozukluk görülmedi. Kare süresi (panel görünürken, 4000 kare): ortalama 8,2 ms, %99 14,4 ms, en uzun 21,8 ms; 33 ms'yi geçen kare yok. Bu ölçüm bu makinede; jürinin makinesini temsil etmez. Ölüm ekranında odaklı düğmeyle gerçek Enter basıldığında çift yeniden başlama olmadı (G-016'daki şüphe bu tarayıcıda üretilemedi).
- Yeni işler: G-022 (GDD metin düzeltmeleri), G-023 (ara sahnede Enter tekrarı; lider kararı gerekiyor).

### Döngü 1: 12 Aralık 2026, yaklaşık 17:55-18:15 (yardımcı lider; bitiş saati önceki kayıtta yanlışlıkla 18:25 yazılmıştı)

Deneme döngüsü. Beş alt ajan çalıştı: bir uygulayıcı, bir belge yazarı, üç testçi; ayrıca bir kod inceleyici.

- **G-005 (kod):** `index.html` denge yorumu (0.18 → 0.11, x1.72 → x1.44, elit can x2.2 → x1.6) ve `claude:search` meta metni ("W E R" → "W E R A", "Dead Cells benzeri zorlu roguelite" → "Beş bölümlük, kontrol noktalı zorlu aksiyon platform"). 3 satır, çalışan kod değişmedi. Kapılar geçti, bağımsız inceleme ONAY. Lider birleştirdi (302dc01).
- **G-002 (belge):** GDD platform satırı (WebGL → Canvas 2D), §4 bölüm sonu geliştirmeleri (pilon modülünün sabit etkisi + 20 kartlık havuzdan 3 kart, 1 seçim), "5. Düşmanlar" → "5b. Düşmanlar". Brifteki "dört madde kodda yok" varsayımı yanlıştı; dört madde pilon modüllerinin (`RELIC`) etkisi. Belge yazarı bunu fark edip maddeleri silmeden yeniden etiketledi. Lider birleştirdi (59cc84b).
- **G-006 (test):** 5 boss, 4 arena, pilon/modül, 1→5 bölüm zinciri, iki son ve boss dövüşünde ölüm Node içinde koşuldu (6 tohum). `console.error` yok, sayısal bozulma yok. Yöntem müdahaleli: oyuncu ışınlandı, düşmanlar tek vuruşla öldürüldü; gerçek boss zorluğu ölçülmedi. Yardımcı lider zincir, ölüm ve Çığlıkçı betiklerini yeniden koşup aynı sonucu aldı. Bulgu: Çığlıkçı 1-4. bölümde hiç çıkmıyor, 5. bölümde 10 tohumun 2'sinde (K-004).
- **G-008 (test):** Kalkanlı 4. bölümde pençe 18, hücum 24 vuruyor. GDD'deki "24 (hücum 26)" 5. bölüm değerleri. Alfa Koşucu pençesi GDD'de 11, kodda 9. Kod tutarlı, GDD yanlış (K-003, G-021).
- **G-010 (test):** Kilitleyen ya da çökerten yol bulunmadı. Küçük bulgular: `restart()` mod denetimsiz (ikinci çağrı ilerlemeyi siler), Esc/P/M tuş tekrarını süzmüyor, kontrol noktası yolunda yavaş çekim sıfırlanmıyor, boss ve oyuncu aynı karede ölürse düğme yazısı yanlış. İlk üçü betikle yeniden üretildi. Yeni işler: G-016 – G-020.
- Bilinmeyen: tarayıcı davranışı (gerçek tuş tekrarı, düğme odağı, tam ekran, sekme gizleme) bu ortamda sınanmadı.

### Kurulum: 12 Aralık 2026, 17:40-18:10 (lider)

- Git deposu kuruldu; gizli GitHub deposu `tombikdoner10/wireless`, `main` ve `v38-baslangic` gönderildi. Commit'lerde GitHub'ın noreply adresi kullanılıyor (GitHub kişisel e-postayı reddetti).
- Test takımı yazıldı (`araclar/test/`): oyun Node içinde sahte canvas ile yükleniyor. Üç kapı değişmemiş `index.html` üzerinde geçti (yaklaşık 8 saniye).
- Bilinen sınır: duman botu bölümleri bitiremiyor; boss dövüşleri, bölüm geçişi ve sonlar henüz sınanmıyor (G-006, G-007).
- Kapıların bozuk kodu reddettiği denendi: bilerek eklenen sözdizimi hatası ve çalışma anı hatası iki kapıda da yakalandı.
- İlk bulgu: GDD Kalkanlı hasarını 24 diyor, koddaki taban hasar 22 (G-008).
