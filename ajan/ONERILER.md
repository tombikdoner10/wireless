# Ekibin onayını bekleyen öneriler

Ajanların yetkisi dışında kalan fikirler buraya yazılır: yeni mekanik, içerik, hikâye, diyalog, büyük yapısal işler. Ajanlar bunları uygulamaz. Ekip bir öneriyi onaylarsa yanına "ONAYLANDI" yazar; lider onu iş listesine alır.

| No | Öneri | Gerekçe | Tahmini risk | Durum |
|---|---|---|---|---|
| Ö-001 | Müzikleri OGG'ye çevirmek (27 MB → yaklaşık 3 MB) | itch.io'da ilk yükleme kısalır | Döngü ek yerinde boşluk olabilir; `file://` altındaki `<audio>` yolunda denenmeli | BEKLİYOR |
| Ö-002 | İlerlemeyi `localStorage`'a kaydetmek | Sekme kapanınca ilerleme kayboluyor | Yeni özellik; kontrol noktası kodu hassas | BEKLİYOR |
| Ö-003 | Oyun kolu desteği | Yalnızca klavye var | Yeni özellik | BEKLİYOR |
| Ö-004 | Çığlıkçıyı (`ZT.screamer`) 2-5. bölümlerde düzenli olarak yerleştirmek | Kodda ve diyalogda var, ama ölçümde 1-4. bölümde hiç, 5. bölümde 10 yerleşimin 2'sinde çıkıyor (G-006, K-004) | Yerleşim/içerik değişikliği; zorluk artar, dengelenmesi gerekir | BEKLİYOR |
| Ö-005 | Hiç çağrılmayan `winGame` fonksiyonunu ve içindeki kullanılmayan "Wireless: Zafer" son metnini silmek | Ölü kod | İçinde hikâye metni var; ajanlar silmedi (K-006) | BEKLİYOR |
| Ö-006 | Lora kancaya tutunur, Liam ona çekilir (M1); 2. bölümde çatallanan yol (M2); oyuncu Lora'yı yönetir (M3) | Jüri geri bildirimi: lineerlik ve Lora'nın edilgenliği | Çarpışma ve kablo koduna dokunur; süre dar | ONAYLANDI (K-009) |
| Ö-007 | G-032 (M1) uygulayıcısının seçtiği yeni sayıları ekip oynayarak ayarlayabilir: tutunma yarıçapı `HK.r` 24 px; asılma yeri halkanın 17 px altı (`HK.hy`); bırakınca aynı kancaya yeniden tutunma beklemesi `HK.cd` 0,5 sn; çekiliş süre sınırı `HK.max` 0,6 sn. Çekiliş hızı ve varış eşiği yeni değil (mevcut Lora çekişinin formülü: 140'tan başlar, `1500·pullSp` px/sn² artar, en çok `470·pullSp`; varış 14 px). Halka parlama menzili `P.cableLen+30` (R'nin menzili). | Sayılar mevcut değerlere yaslanarak seçildi, hissi ölçülmedi. Yerden fırlatma kancayı dar bir aralıkta (Liam kancanın 28-84 px solunda) tutuyor, zıplayarak fırlatma geniş aralıkta (K-011 madde 10). | Düşük; yalnız `HK` tablosu. K-002 gereği ajanlar değiştirmez. | BEKLİYOR |
