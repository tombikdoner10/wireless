# Lider devir notu

Lider oturumunun belleği özetlendiğinde önce bu dosyayı oku. Son güncelleme: 13 Aralık, yaklaşık 09:00.

## Durum

- `main` = `kararli-35` (+ belge commit'leri), `origin/main` ile eşit. Depo `tombikdoner10/wireless`, gizli; görünürlüğe dokunma.
- Yardımcı lider: oturum `local_32931f3d-dffb-4fb0-812c-418ba0db92f6` (`SendMessage`, `to` = bu id).
- Zaman (ekip kararı, 13 Aralık ~12:00, Egemen: "Evet, 15:00 olsun"): yeni istekler 15:00'e kadar girebilir; 15:00-17:00 yalnız oynarken bulunan hatalar ve belge; son etiket 17:00; teslim 18:30. Kalp atışı istemindeki "13:30" artık 15:00 diye okunur. Büyük iş 14:00'ten sonra başlatılmaz. Saati `date` ile oku, tahmin etme.
- Kota: haftalık toplam %80 (saatte ~2 puan). 5 saatlik pencere %90 olursa ajanları durdur (kullanıcı talimatı). Ek inceleme ajanı açma; belge işleri haiku.
- K-023 gece yetkisi bitti: yeni sayı/metin kararları ekibe bildirilir.

## Açık işler

17:05 itibarıyla `main` = `kararli-53` (37 kapı), GitHub ile eşit; paket `dagitim/wireless.zip` bu sürümden, kullanıcıya gönderildi. Çalışan ajan yok. SON ETİKET 17:15 (ekip kararı), teslim 18:30. Yeni iş AÇMA; haftalık kota %94.

- 15:00 sonrası girenler: `-50` G-086 (kusurlar 1-5), `-51` G-087 havuzlu kanca odası insan için geçilir + kamera, G-090 Kuluçka teması/pençe hizası, `-52` G-091 tünel sonu çekiş görseli, `-53` G-089 sıkışan Lora (dar koşul: `ex>50 && Kr.nf>=24 && !Kr.anchor`).
- B PLANI: ekip "havuzlu oda geçilmiyor" derse `g076-geri` dalı (cb835a5, `kararli-50` tabanlı, havuzsuz oda, tam kapı geçmişti). `main`'e uygulamak: G-087 birleştirmelerini (4b60e55 ve kamera e803746 öncesi merge) revert etmek yerine `g076-geri`'deki oda/ipucu/test farkını almak gerekir; kapı koş, yeni etiket, paket. 17:15'ten sonra yapma.
- İptal/düşen: G-088 atılım baştan açık (ekip iptal etti), atılımda 2 yük (ekip vazgeçti), G-086/6 kısa boss hazırlıkları (K-031), 3-4. bölüm havuz odası.
- Teslimde kalan bilinenler: kablo çizimi asılı bloğa dolanıyor (yalnız görüntü), Liam havadayken kablo kuralı yok, havuz odasında Liam yetenek çubuğu arkasında, Kuluçka temas kutusu 2-10 px taşıyor, pençe iki yöne vuruyor.
- Ekibin işi: son paketi oynamak (özellikle havuzlu oda), beyanı okumak, formlar, depo görünürlüğü, itch.io yüklemesi.
- Test notu: iki tam kapı aynı anda koşarsa `sema` geçici dosyada ENOENT verir; tarayıcı bölmesi görüntüsü için `document.documentElement.style.zoom=0.8`.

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
