# İş listesi

Durumlar: `AÇIK`, `SÜRÜYOR`, `İNCELEMEDE` (dal hazır, lider onayı bekliyor), `BİTTİ`, `REDDEDİLDİ`, `ERTELENDİ`.
Tür: `kod` (uygulayici), `belge` (belge-yazari), `test` (oyun-testcisi), `lider`.
Yeni bulunan işler listenin sonuna eklenir; önceliği lider belirler.

| No | Ö | Tür | Durum | İş |
|---|---|---|---|---|
| G-001 | P0 | lider | BİTTİ | Git deposu, gizli GitHub deposu, test takımı, ajan dosyaları |
| G-002 | P1 | belge | AÇIK | GDD §4 "Bölüm sonu geliştirmeleri" (dört sabit yükseltme) §6'daki 20 kartlık sistemle çelişiyor. Kodda olan §6 (`UPS`, `openUpgrades`). §4'ü koda göre düzelt. Bölüm numarası "5a" sonra "5" geliyor; sırayı düzelt. "HTML5 / WebGL tercihine uygun" ifadesi yanlış: oyun Canvas 2D kullanıyor; "tarayıcıda çalışır (HTML5 Canvas), kurulum gerektirmez" yazılmalı. |
| G-003 | P1 | belge | AÇIK | `Çığlıkçı` (`ZT.screamer`) kodda tanımlı ama GDD düşman tablosunda yok. Önce test görevi G-006'nın sonucuna bak: oyunda gerçekten çıkıyorsa GDD'ye ekle. |
| G-004 | P0 | belge | AÇIK | `AI_KULLANIM_BEYANI.md`: 12-13 Aralık'ta otonom ajan sisteminin (lider Fable 5.2, yardımcı lider Opus 5.5, alt ajanlar) hata düzeltme, performans ve denge kararlarını kendi başına verdiğini; tasarım, hikâye ve diyalog kararlarının ekipte kaldığını; kayıtların `ajan/KARARLAR.md` ve `ajan/GUNLUK.md`'de olduğunu ekle. Özet tablodaki "Test ve denge" satırını buna göre düzelt. README'nin "Klasörler" tablosuna `ajan/` ve `araclar/test/` satırlarını ekle. |
| G-005 | P1 | kod | AÇIK | Koddaki eskimiş metinler: `index.html` satır 287-293 denge yorumu hâlâ "0.18", "x1.72", "Elit: can x2.2" diyor (kod: `.11`, `elHp:1.6`); satır 7 `claude:search` meta etiketi oyunu "roguelite", "W E R" diye tanıtıyor. Yalnızca yorum ve meta metni düzelt; çalışan koda dokunma. |
| G-006 | P1 | test | AÇIK | Duman botu bölümleri bitiremiyor (40 saniyede 300-1700 px ilerliyor, bölüm ~2200 px). Kapsam eksikleri: boss dövüşleri (5 boss), arena kapıları, pilon/modül toplama, bölüm sonu → ara sahne → yükseltme → sonraki bölüm zinciri, son seçim ekranı ve iki son. Bu akışları `window.__W` kancası üzerinden Node'da sına (`araclar/test/kosum.mjs`); oyuncuyu ışınlamak ve düşman canını düşürmek serbest. Bulduğun her hata, kilitlenme ve `console.error` için yeniden üretme adımı ver. Çığlıkçı hangi bölümlerde, ne sıklıkta çıkıyor, say. |
| G-007 | P1 | kod | AÇIK | G-006'da yazılan senaryoları kalıcı kapıya çevir: `araclar/test/akis.mjs` (boss, bölüm geçişi, sonlar) ve `kapilar.mjs`'ye ekle. Toplam süre 60 saniyeyi geçmesin. |
| G-008 | P2 | test | AÇIK | GDD tablosu Kalkanlı'nın 4. bölüm hasarını 24 (hücum 26) diyor; koddaki taban hasar 17 × 1,3 = 22. Saldırı kodunda ayrı bir çarpan mı var, yoksa GDD mi yanlış? Kodu oku, gerçek hasarı ölç, hangisinin düzeltileceğini öner. |
| G-009 | P2 | test | AÇIK | Denge ölçümü: her bölüm için düşman can/hasar, enerji tüketimi ve kazanımı; her boss için can ve en sert vuruş. GDD §5a ve §5'teki bütün sayıları kodla karşılaştır, uyuşmayanları listele. Sayı değişikliği önerme yetkin var, uygulama yetkin yok. |
| G-010 | P2 | test | AÇIK | Statik hata avı: `index.html`'de ölüm, yeniden başlama, kontrol noktası (`saveCk`, `S.bck`, `restart`), duraklatma ve odak kaybı (`blur`), tam ekran, `recoverStep` yollarını oku. Durumun tutarsız kalabileceği yerleri bul; her bulgu için satır ve senaryo ver. |
| G-011 | P2 | lider | AÇIK | Tarayıcıda gerçek ölçüm (yardımcı lider yapar, alt ajan değil): `node araclar/test/test_derle.mjs`, önizleme sunucusu, `test.html`. Konsol hatası, müzik yüklemesi, kare süresi. Alt ajanların tarayıcı araçlarına erişimi doğrulanmadı. |
| G-012 | P2 | lider | AÇIK | `python araclar/paketle.py` ile `dagitim/wireless.zip` üret; `ITCH_SAYFASI.md`'deki koşullarla karşılaştır (index.html en üstte, boyut). |
| G-013 | P3 | belge | AÇIK | Teslim öncesi: `SURUM_GECMISI.md`'ye v39 kaydı (ajan sisteminin yaptığı değişiklikler, `GUNLUK.md`'den), README ve ITCH metninin son hali. Donmadan sonra yapılır. |
| G-014 | — | — | ERTELENDİ | Müzikleri OGG'ye çevirme (27 MB → ~3 MB). Döngü ek yerinde boşluk riski var ve `muzik/` yasak listesinde. Ekip isterse `ONERILER.md`'den alınır. |
| G-015 | P1 | belge | AÇIK | Kural kitapçığı (bkz. `ajan/JAM_KURALLARI.md`) GDD'de fikir, temel döngü, tema bağlantısı ve ilerleyiş istiyor; itch sayfasında açıklama, oynanış ve kontroller. `GDD.md` ve `ITCH_SAYFASI.md`'yi bu listeye göre denetle; eksik başlık varsa mevcut içerikten derle, yeni tasarım uydurma. `ITCH_SAYFASI.md`'deki "GitHub deposundaki" cümlesi depo özel kalırsa da doğru olacak şekilde yazılsın. |
