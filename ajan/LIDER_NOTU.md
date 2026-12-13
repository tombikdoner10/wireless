# Lider devir notu

Lider oturumunun belleği özetlendiğinde önce bu dosyayı oku. Son güncelleme: 13 Aralık, yaklaşık 09:00.

## Durum

- `main` = `kararli-35` (+ belge commit'leri), `origin/main` ile eşit. Depo `tombikdoner10/wireless`, gizli; görünürlüğe dokunma.
- Yardımcı lider: oturum `local_32931f3d-dffb-4fb0-812c-418ba0db92f6` (`SendMessage`, `to` = bu id).
- Zaman (ekip kararı, 13 Aralık ~12:00, Egemen: "Evet, 15:00 olsun"): yeni istekler 15:00'e kadar girebilir; 15:00-17:00 yalnız oynarken bulunan hatalar ve belge; son etiket 17:00; teslim 18:30. Kalp atışı istemindeki "13:30" artık 15:00 diye okunur. Büyük iş 14:00'ten sonra başlatılmaz. Saati `date` ile oku, tahmin etme.
- Kota: haftalık toplam %80 (saatte ~2 puan). 5 saatlik pencere %90 olursa ajanları durdur (kullanıcı talimatı). Ek inceleme ajanı açma; belge işleri haiku.
- K-023 gece yetkisi bitti: yeni sayı/metin kararları ekibe bildirilir.

## Açık işler

18:00 itibarıyla TESLİM SÜRÜMÜ `kararli-54` (`main`, GitHub ile eşit; `dagitim/wireless.zip` 17:56, kullanıcıya gönderildi). Yedek: `dagitim/wireless-kararli-52.zip` ve `kararli-53` etiketi. Çalışan ajan yok. YENİ İŞ AÇMA; haftalık kota %95. Teslim 18:30.

- `-54` G-092: havuzlu odada Liam çıkıntıda 0,3 sn durunca Lora kancayı kendiliğinden bırakır (oynanarak doğrulanmadı; test 20/20). Ekip "bozuk" derse `kararli-53`'e dönülür (paketi `git show kararli-53:index.html` ile üret).
- Ekibin işleri: itch.io yüklemesi, 2 dk oynanış videosu (senaryo sohbette verildi; kayıt `Win+Alt+R`, `http://localhost:8765/index.html`), depo görünürlüğü, beyanı okumak, formlar. Slayt istenmiyor.
- Bölüm atlama (yalnız `test.html`): `(W=>{W.newGame();for(let s=1;s<N;s++){W.RELIC[s].ap();W.P.unl[W.RELIC[s].sk]=1}W.S.stage=N;W.safeLoad();W.saveCk();W.S.mode='play';W.S.paused=false;W.S.fade=0})(__W)`.
- Teslimde kalan bilinenler: kablo çizimi asılı bloğa dolanıyor, Liam havadayken kablo kuralı yok, havuz odasında Liam yetenek çubuğu arkasında, Kuluçka temas kutusu taşması, pençe iki yöne vuruyor; atılımda 2 yük ve kısa boss hazırlıkları yapılmadı.
- Teslimden sonra: kalp atışı ve kota nöbeti zamanlayıcılarını kapat (CronList/CronDelete), keep-awake'i bırak.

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
