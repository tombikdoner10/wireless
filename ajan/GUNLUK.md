# Günlük

Kullanıcının okuyacağı rapor. En yeni kayıt en üstte (Sistem durumu bölümünün altında).

## Kullanıcıya hatırlatmalar

- **Teslimden önce GitHub deposunu aç.** Depo gizli; itch.io metni okuyucuyu depodaki beyana yönlendiriyor. Depo açılınca `kaynak/muzik_proje/oyunses.flp` ve ham müzikler de herkese görünür olur; Ahmet Ata Tuncer'in haberi olmalı.
- **Teslim edeceğin sürümü kendin oyna.** Otomatik kapılar görsel hatayı ve oynanış hissini ölçmez.
- Teslim edilecek sürüm: son `kararli-N` etiketi. Paket: `python araclar/paketle.py` → `dagitim/wireless.zip`.
- Otonom karar veren yapay zekânın jam kurallarına uygunluğunu ekip kontrol etmeli.
- Teslim saati kesin değilse lidere söyle; donma saati ona göre kayar (şu an 13 Aralık 13:30).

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
