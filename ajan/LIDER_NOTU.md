# Lider devir notu

Lider oturumunun belleği özetlendiğinde önce bu dosyayı oku. Son güncelleme: 13 Aralık, yaklaşık 09:00.

## Durum

- `main` = `kararli-35` (+ belge commit'leri), `origin/main` ile eşit. Depo `tombikdoner10/wireless`, gizli; görünürlüğe dokunma.
- Yardımcı lider: oturum `local_32931f3d-dffb-4fb0-812c-418ba0db92f6` (`SendMessage`, `to` = bu id).
- Zaman (ekip kararı, 13 Aralık ~12:00, Egemen: "Evet, 15:00 olsun"): yeni istekler 15:00'e kadar girebilir; 15:00-17:00 yalnız oynarken bulunan hatalar ve belge; son etiket 17:00; teslim 18:30. Kalp atışı istemindeki "13:30" artık 15:00 diye okunur. Büyük iş 14:00'ten sonra başlatılmaz. Saati `date` ile oku, tahmin etme.
- Kota: haftalık toplam %80 (saatte ~2 puan). 5 saatlik pencere %90 olursa ajanları durdur (kullanıcı talimatı). Ek inceleme ajanı açma; belge işleri haiku.
- K-023 gece yetkisi bitti: yeni sayı/metin kararları ekibe bildirilir.

## Açık işler

14:20 itibarıyla `main` = `kararli-47` (34 kapı), sıradaki etiket `kararli-48`. Ekibin 12:05 listesinden dört paket girdi (`-44` boss uyarıları+Kuluçka, `-45` tükürücü işareti/Delici Ark/Güçlendirmeler/müzik, `-46` Lora hedeflemesi, `-47` vitrin kanca odasında zorunlu asit havuzu). İki paket yolda:

1. **P7** dal `worktree-agent-ac75ed7566702d49c`: G-084 tünelde Liam saldırabilir (iyi) + G-085 boss çubuğu/HUD (ilk teslimde sağ üst panel ekran dışına kaymıştı; düzeltme 14:30'da bekleniyor). Sınır 14:50. Düzeltme yetişmezse G-085 düşer; G-084'ü tek almak için dalı G-085'siz kurmak gerekir. nisan tabanını 49a206b yapmış (ayrı dal `nisan-taban-g085`): birleştirirken o commit'in `main`'den erişilebilir olduğunu denetle (etiketle ya da dalı koru).
2. **P1** dal `worktree-agent-a4ce9b40392866851`: G-074/075 (2-4. bölüme birer dövüş odası, arena dalgaları +1, yüksekte tükürücü/kalkanlı ×1,6; bot süresi 326→446 sn). EKİP KARARI ("bekle"): giriş sınırı 15:30. Şartlar: `ckdugme` "bölüm 3 orta: ölüm olmadı" nedeni KANITLANACAK (gerçek hata mı, kurulum mu); üç imza testinde "habersiz bot" bandı lider kararıyla 0,25-0,70; nisan/ses bayat önbellek. Tabanlar `g074.mjs` ile yamalanıyor (hash değişmiyor).

- İkinci gelen dal `merge main` yapar. Yeni test dosyalarını (`g074.mjs` kapı değilse hariç, `hud.mjs`, kanal güncellemeleri) `kapilar.mjs`'e ekle.
- Hepsi girince: 5 bölüm bot ölçümü (toplam etki), belge turu (haiku), `python araclar/paketle.py`, paketi kullanıcıya SendUserFile ile gönder (kullanıcı arkadaşına oynatıyor; 13:46'da `kararli-46` paketi gönderildi).
- 15:00-17:00: yalnız oynarken bulunan hatalar. Bekleyen küçük iş: vitrin kanca odası ipucu çift zıplamayı söylemiyor ("…kendini bana çek ve havada zıpla." denedim, `sema` tabanı değişen satıra izin vermedi, geri aldım; istenirse `sema.mjs`'e değişen-satır istisnasıyla yapılır).
- Haftalık kota %89: yeni büyük iş başlatma.
- Ekibe bırakılanlar: 0,35 sn'den kısa boss hazırlıkları, Kuluçka pençesi iki yöne vuruyor, Şişkin parlaması; kalkan sayısı 4 (önerim 6); buhar %10; yapay zekânın yazdığı metinlerin onayı; müzik boşluğu yalnız çift tıklamayla açılışta (itch.io'da yok).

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
