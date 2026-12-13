# Lider devir notu

Lider oturumunun belleği özetlendiğinde önce bu dosyayı oku. Son güncelleme: 13 Aralık, yaklaşık 09:00.

## Durum

- `main` = `kararli-35` (+ belge commit'leri), `origin/main` ile eşit. Depo `tombikdoner10/wireless`, gizli; görünürlüğe dokunma.
- Yardımcı lider: oturum `local_32931f3d-dffb-4fb0-812c-418ba0db92f6` (`SendMessage`, `to` = bu id).
- Zaman (ekip kararı, 13 Aralık ~12:00, Egemen: "Evet, 15:00 olsun"): yeni istekler 15:00'e kadar girebilir; 15:00-17:00 yalnız oynarken bulunan hatalar ve belge; son etiket 17:00; teslim 18:30. Kalp atışı istemindeki "13:30" artık 15:00 diye okunur. Büyük iş 14:00'ten sonra başlatılmaz. Saati `date` ile oku, tahmin etme.
- Kota: haftalık toplam %80 (saatte ~2 puan). 5 saatlik pencere %90 olursa ajanları durdur (kullanıcı talimatı). Ek inceleme ajanı açma; belge işleri haiku.
- K-023 gece yetkisi bitti: yeni sayı/metin kararları ekibe bildirilir.

## Açık işler

12:10 itibarıyla ekibin 13 Aralık isteklerinin hepsi `main`'de; son etiket `kararli-43`, 30 kapı geçiyor, belgeler eşit. Sıradaki etiket `kararli-44`. Çalışan ajan yok.

- `kararli-40` G-072 kalkan 4. önden vuruşta kırılır (`SHB`); `-41` G-050 Şişkin gaz halkası; `-42` G-049 Kalkanlı hücum (isabet eşiği %55'e alındı, gerekçe testte); `-43` G-073 sesler (ateş yeniden, adım sesi eklendi, gök gürültüsü ~29 sn, "demir sesi" TAHMİN: creak + müziksiz drone).
- Paket: `python araclar/paketle.py` → `dagitim/wireless.zip` (11:41'de `kararli-43`'ten üretildi; kod değişirse yeniden üret). Ekip arkadaşlarına oynatacak; `test.html` müziksizdir, gönderilmez.
- Yeni iş başlatma; ekibin ve arkadaşlarının oynayış notlarını bekle. Donma 15:00.
- Ekipten yanıt bekleyenler: sesler oldu mu (özellikle demir sesi, adım sesi sıklığı); buhar hasarı %10; kalkan sayısı 4; yapay zekânın yazdığı yeni metinlerin onayı (tırmanış cümlesi, Esc menüsü, "Kontrol noktasından devam et", giriş ekranı satırları).
- Ekran görüntüleri: `ajan/goruntu/`.

## Birleştirme kalıbı

Her "birleştirmeye hazır" bildiriminde: farkı oku, sonra

```
git stash -q -- ajan 2>/dev/null; st=$(git stash list | wc -l)
git merge -q --no-ff <dal> -m "..."        # belge dalı ve iletisi yanlışsa: --squash ya da cherry-pick -x
[ "$st" -gt 0 ] && git stash pop -q
node araclar/test/kapilar.mjs | grep "KALDI\|SONUÇ: bütün kapılar"   # ~5 dk
git tag kararli-N; git add -A ajan; git commit; git push -q origin main --tags
node araclar/test/test_derle.mjs
```

- Commit sonu: `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Geçmiş yeniden yazılmaz, zorla gönderme yok.
- Dört yazar aynı anda çalışıyor (kural iki; ekip isteğiyle istisna). Çakışma çıkarsa iki tarafı koruyarak çöz, kapıları koş.
- Görsel işler 1280×720 ekran görüntüsüyle doğrulanır (karanlık katman altında görünmeme hatası dört kez yaşandı).

## Kullanıcıyla iletişim

- Türkçe, sade; itiraza hemen uyma, önce tart; zayıflıkları sorulmadan söyle; net tavsiye ver.
- Her girişte: ne girdi, ölçüm, zayıf yanı. Girenleri oynamalarını hatırlat (hiçbir yeni şeyi insan baştan sona oynamadı; sesleri kimse dinlemedi).
- Yerel test: `http://localhost:8765/test.html` (sunucu çalışıyor). Sayfa yenilenince F2/F3/F4/F6 kısayolları gider; istenirse yeniden kurulur.
- Yanıt bekleyenler: buhar hasarı %10 uygun mu; tırmanış odası cümlesinin onayı ("Kapı kilitli. Beni şu kancaya fırlat (E); kapıyı ben açarım."); yeni menü ve ölüm düğmesi metinleri girince onay.
- Ekibin işi: beyanı okuyup onaylamak, formlar, organizasyona depo erişimi, K-021 – K-029 ve ajanların seçtiği sayıları gözden geçirmek, `python araclar/paketle.py`, itch.io yüklemesi, sunum.
