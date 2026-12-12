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

## Sistem durumu

- Son kararlı etiket: `kararli-4`. `v38-baslangic`'e göre oyun kodundaki farklar: Esc/P/M tuş tekrarı süzülüyor (G-017), `restart` yalnızca ölüm ekranında çalışıyor (G-016), yorum ve meta metni (G-005). Denge ve içerik aynı.
- Kalp atışı: lider oturumunda yaklaşık 20 dakikada bir çalışan oturum içi zamanlayıcı. Uygulama kapanırsa ya da lider oturumu sonlanırsa kaybolur; o durumda kullanıcı lider oturumuna "devam" yazmalı.
- Döngü sayısı: 2

## Kayıtlar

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
