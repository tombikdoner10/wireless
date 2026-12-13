# Lider devir notu

Lider oturumunun belleği özetlendiğinde önce bu dosyayı oku. Son güncelleme: 13 Aralık, yaklaşık 09:00.

## Durum

- `main` = `kararli-35` (+ belge commit'leri), `origin/main` ile eşit. Depo `tombikdoner10/wireless`, gizli; görünürlüğe dokunma.
- Yardımcı lider: oturum `local_32931f3d-dffb-4fb0-812c-418ba0db92f6` (`SendMessage`, `to` = bu id).
- Zaman: kod donması 13:30 (sonra yalnız kritik hata ve belge), son etiket en geç 17:00, teslim 18:30. Saati `date` ile oku, tahmin etme.
- Kota: haftalık toplam %80 (saatte ~2 puan). 5 saatlik pencere %90 olursa ajanları durdur (kullanıcı talimatı). Ek inceleme ajanı açma; belge işleri haiku.
- K-023 gece yetkisi bitti: yeni sayı/metin kararları ekibe bildirilir.

## Açık işler (ekip isteği, 13 Aralık sabah)

Egemen'in sözleri: "zayıf kalan yerlerin zayıflığını gider", "oyunun giriş ekranını cilala. bilinen küçük tutarsızlıkları da gider, oyuna esc ye basıldığında bir menü ekle ses seviyesini falan ayarlayabileceği, ana menüye dönebileceği."

Teslim hedefi 11:15-11:45, `main`'e giriş sınırı 12:30. Ayrıntılı yönergeler yardımcı liderde ve GUNLUK "Sistem durumu"nda.

| İş | İçerik | Durum |
|---|---|---|
| G-066 | Koşucu ve Tükürücü imza saldırılarını sertleştir (yalnız `SIG` sayıları). Ölçüt: kaçmayı bilmeyen bot %30-50 vurulur, bilen ≥18/20 kaçar, hasar normal vuruşu aşmaz, dövüş +%10-30 | yazılıyor |
| G-067 | Buhar uyarısı (turuncu sütun), vana izi (2 sn hat), birinci püskürtücüyü kapıdan uzaklaştır (denge tutmazsa bırak) | yazılıyor |
| G-068 | Fırlatış bölgesi ≥120 px; blok 6-7 karo (iniş/tutunma 20/20 korunursa); boşta fareye dönüş kamerayı kaydırmasın; "Sol tık ×3" metni | yazılıyor |
| G-069 | Esc menüsü: Devam et, Ana ses / Müzik / Efektler kaydırıcıları (localStorage), Kontroller, Ana menüye dön (onaylı); `menu.mjs` | yönerge kuyruğa girdi; başladığını doğrula |
| G-070 | Giriş ekranı cilası (yalnız görsel; başlık ve alt başlık aynen); önce/sonra ekran görüntüsü | aynı |
| G-071 | (a) boss öldükten sonra Lora ölemesin (G-066 yazarı, ikinci commit); (b) ölüm düğmesi "Kontrol noktasından devam et" | aynı |
| Belge | README/itch'e Shift–Yapışkan Tuşlar notu (haiku); hepsi girince tek belge turu (GDD, SURUM_GECMISI, beyan) | sürüyor |

Bilerek yapılmayanlar (ekibe gerekçesiyle söylendi): ikinci kanal düşmanının erken gelmesi, vazgeçmenin kurtarıcı olması, nişanın tükürücüleri kolaylaştırması, K-022 kapsamı, Kalkanlı ve Şişkin alfa saldırıları (G-049/050 düştü), eğitim kartındaki kombo önizlemesi, 5. bölüme kontrol noktası.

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
- Sıradaki etiket: `kararli-36`.
- Dört yazar aynı anda çalışıyor (kural iki; ekip isteğiyle istisna). Çakışma çıkarsa iki tarafı koruyarak çöz, kapıları koş.
- Görsel işler 1280×720 ekran görüntüsüyle doğrulanır (karanlık katman altında görünmeme hatası dört kez yaşandı).

## Kullanıcıyla iletişim

- Türkçe, sade; itiraza hemen uyma, önce tart; zayıflıkları sorulmadan söyle; net tavsiye ver.
- Her girişte: ne girdi, ölçüm, zayıf yanı. Girenleri oynamalarını hatırlat (hiçbir yeni şeyi insan baştan sona oynamadı; sesleri kimse dinlemedi).
- Yerel test: `http://localhost:8765/test.html` (sunucu çalışıyor). Sayfa yenilenince F2/F3/F4/F6 kısayolları gider; istenirse yeniden kurulur.
- Yanıt bekleyenler: buhar hasarı %10 uygun mu; tırmanış odası cümlesinin onayı ("Kapı kilitli. Beni şu kancaya fırlat (E); kapıyı ben açarım."); yeni menü ve ölüm düğmesi metinleri girince onay.
- Ekibin işi: beyanı okuyup onaylamak, formlar, organizasyona depo erişimi, K-021 – K-029 ve ajanların seçtiği sayıları gözden geçirmek, `python araclar/paketle.py`, itch.io yüklemesi, sunum.
