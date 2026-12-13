# Lider devir notu

Lider oturumunun belleği özetlendiğinde önce bu dosyayı oku. Son güncelleme: 13 Aralık, yaklaşık 09:00.

## Durum

- `main` = `kararli-35` (+ belge commit'leri), `origin/main` ile eşit. Depo `tombikdoner10/wireless`, gizli; görünürlüğe dokunma.
- Yardımcı lider: oturum `local_32931f3d-dffb-4fb0-812c-418ba0db92f6` (`SendMessage`, `to` = bu id).
- Zaman (ekip kararı, 13 Aralık ~12:00, Egemen: "Evet, 15:00 olsun"): yeni istekler 15:00'e kadar girebilir; 15:00-17:00 yalnız oynarken bulunan hatalar ve belge; son etiket 17:00; teslim 18:30. Kalp atışı istemindeki "13:30" artık 15:00 diye okunur. Büyük iş 14:00'ten sonra başlatılmaz. Saati `date` ile oku, tahmin etme.
- Kota: haftalık toplam %80 (saatte ~2 puan). 5 saatlik pencere %90 olursa ajanları durdur (kullanıcı talimatı). Ek inceleme ajanı açma; belge işleri haiku.
- K-023 gece yetkisi bitti: yeni sayı/metin kararları ekibe bildirilir.

## Açık işler

14:55 itibarıyla `main` = `kararli-49` (36 kapı) + belge turu (f075538 cherry-pick). Ekibin 12:05 listesi (G-074..G-085) TAMAMI `main`'de; çalışan ajan yok. Paket `dagitim/wireless.zip` 14:50'de `kararli-49`'dan üretildi ve kullanıcıya gönderildi.

- DONMA (15:00-17:00): yeni istek yok; yalnız ekibin oynarken bulduğu hatalar. Son etiket 17:00, teslim 18:30. Kod değişirse: kapılar, `kararli-50`, `python araclar/paketle.py`, paketi SendUserFile ile gönder, SURUM_GECMISI'ye girdi.
- Haftalık kota %90 (15 Aralık'ta sıfırlanır): yeni büyük iş başlatma; hata düzeltmesi için tek ajan, küçük fark.
- Yapılmayanlar (ekibe söylendi): 3-4. bölüm havuz odası; toplam etki bot ölçümü (bot 3-4. bölümde zaten ölüyor); vitrin kanca odası ipucu havada zıplamayı söylemiyor (`sema` tabanı değişen satıra izin vermiyor; istenirse istisnayla yapılır).
- Ekibin bakacakları: 3-4. bölüm sertliği, Lora'nın canı iniyor mu, havuzlu oda anlaşılıyor mu, toplam süre, tünel fazla kolay mı, sesler; yapay zekânın yazdığı metinlerin onayı; itch.io taslağında deneme (müzik boşluğu orada olmamalı, denenmedi); depo görünürlüğü, formlar.
- Testlerde RNG tabanları: `g074.mjs` eski taban metnine G-074 farkını uyguluyor; nisan tabanı 49a206b (`taban-nisan-g085` etiketi). İmza isabet bantları 0,25-0,70 (lider kararı).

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
