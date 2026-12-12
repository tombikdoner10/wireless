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

- Son kararlı etiket: `kararli-0` (oyun `v38-baslangic` ile aynı; yalnızca test takımı ve ajan dosyaları eklendi)
- Kalp atışı: lider oturumunda yaklaşık 20 dakikada bir çalışan oturum içi zamanlayıcı. Uygulama kapanırsa ya da lider oturumu sonlanırsa kaybolur; o durumda kullanıcı lider oturumuna "devam" yazmalı.
- Döngü sayısı: 0

## Kayıtlar

### Kurulum: 12 Aralık 2026, 17:40-18:10 (lider)

- Git deposu kuruldu; gizli GitHub deposu `tombikdoner10/wireless`, `main` ve `v38-baslangic` gönderildi. Commit'lerde GitHub'ın noreply adresi kullanılıyor (GitHub kişisel e-postayı reddetti).
- Test takımı yazıldı (`araclar/test/`): oyun Node içinde sahte canvas ile yükleniyor. Üç kapı değişmemiş `index.html` üzerinde geçti (yaklaşık 8 saniye).
- Bilinen sınır: duman botu bölümleri bitiremiyor; boss dövüşleri, bölüm geçişi ve sonlar henüz sınanmıyor (G-006, G-007).
- Kapıların bozuk kodu reddettiği denendi: bilerek eklenen sözdizimi hatası ve çalışma anı hatası iki kapıda da yakalandı.
- İlk bulgu: GDD Kalkanlı hasarını 24 diyor, koddaki taban hasar 22 (G-008).
