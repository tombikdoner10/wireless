# Lider devir notu

Lider oturumunun belleği özetlendiğinde önce bu dosyayı oku. Son güncelleme: 13 Aralık, yaklaşık 09:00.

## Durum

- `main` = `kararli-35` (+ belge commit'leri), `origin/main` ile eşit. Depo `tombikdoner10/wireless`, gizli; görünürlüğe dokunma.
- Yardımcı lider: oturum `local_32931f3d-dffb-4fb0-812c-418ba0db92f6` (`SendMessage`, `to` = bu id).
- Zaman (ekip kararı, 13 Aralık ~12:00, Egemen: "Evet, 15:00 olsun"): yeni istekler 15:00'e kadar girebilir; 15:00-17:00 yalnız oynarken bulunan hatalar ve belge; son etiket 17:00; teslim 18:30. Kalp atışı istemindeki "13:30" artık 15:00 diye okunur. Büyük iş 14:00'ten sonra başlatılmaz. Saati `date` ile oku, tahmin etme.
- Kota: haftalık toplam %80 (saatte ~2 puan). 5 saatlik pencere %90 olursa ajanları durdur (kullanıcı talimatı). Ek inceleme ajanı açma; belge işleri haiku.
- K-023 gece yetkisi bitti: yeni sayı/metin kararları ekibe bildirilir.

## Açık işler

`main` = `kararli-43` (30 kapı), sıradaki etiket `kararli-44`. 12:10'da ekibin büyük listesi için beş ajan başladı (ayrıntılı yönerge yardımcı liderde, GOREVLER G-074..G-083). Ajan teslimi 14:15, `main`'e giriş sınırı 14:50, donma 15:00; düzeltme turu yok.

| Paket | İş | Model |
|---|---|---|
| P1 | G-074 bölümler ~%35 uzar (mevcut odalardan 2-3 ek oda), G-075 zombi ~%30 artar | opus |
| P2 | G-076 zehir havuzu odası (Lora'yı kancaya fırlat, çekil); zaman kalırsa iki kademeli tırmanış | opus |
| P3 | G-077 bütün boss saldırı uyarıları görünür; G-078 Kuluçka zehirleri ve "boş dururken hasar" | opus |
| P4 | G-079 düşman, Lora sırtta değil ve daha yakınsa Lora'yı hedefler | opus |
| P5+P6 | G-083 müzik döngü boşluğu (dosyalara dokunmadan), G-081 delen mermi havuzdan çıkar, G-080 tükürücü işareti, G-082 Esc menüsünde güçlendirme listesi | sonnet |

- RNG tabanı: `nisan`/`sema`/`ses` karşılaştırma tabanları bu turda yenilenecek. Yazarlar kendi commit'lerine çeker (tek satırlık sabit); HER BİRLEŞTİRMEDEN SONRA tabanı ben yeni `main` commit'ine çekerim, sonra kapıları koşarım. Tur bitince tabanlar son birleştirme commit'ine sabitlenir.
- Çakışma beklenir (beş yazar); iki tarafı koruyarak çöz. Birleştirme betiği çakışmada DURMALI (`merge` çıkış kodunu denetle).
- Ekibe söylenenler: yüksek duvar fizik gereği olmuyor (iki kademeli tırmanış denenecek); Lora hedeflemesi az etkili olabilir (Lora çoğunlukla sırtta); önerilerim: kalkan 4→6, sırttaki Lora'nın hasardan pay alması (ekip yanıtlamadı, başlatma).
- Sonra: tek belge turu (haiku); paket `python araclar/paketle.py`; ekip oynar.
- Ekipten yanıt bekleyenler: sesler oldu mu; buhar %10; kalkan sayısı; yapay zekânın yazdığı metinlerin onayı.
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
