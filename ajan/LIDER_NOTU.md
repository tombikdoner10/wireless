# Lider devir notu

Lider oturumunun belleği özetlendiğinde önce bu dosyayı oku. Son güncelleme: 13 Aralık, yaklaşık 09:00.

## Durum

- `main` = `kararli-35` (+ belge commit'leri), `origin/main` ile eşit. Depo `tombikdoner10/wireless`, gizli; görünürlüğe dokunma.
- Yardımcı lider: oturum `local_32931f3d-dffb-4fb0-812c-418ba0db92f6` (`SendMessage`, `to` = bu id).
- Zaman (ekip kararı, 13 Aralık ~12:00, Egemen: "Evet, 15:00 olsun"): yeni istekler 15:00'e kadar girebilir; 15:00-17:00 yalnız oynarken bulunan hatalar ve belge; son etiket 17:00; teslim 18:30. Kalp atışı istemindeki "13:30" artık 15:00 diye okunur. Büyük iş 14:00'ten sonra başlatılmaz. Saati `date` ile oku, tahmin etme.
- Kota: haftalık toplam %80 (saatte ~2 puan). 5 saatlik pencere %90 olursa ajanları durdur (kullanıcı talimatı). Ek inceleme ajanı açma; belge işleri haiku.
- K-023 gece yetkisi bitti: yeni sayı/metin kararları ekibe bildirilir.

## Açık işler

13:32 itibarıyla `main` = `kararli-46` (33 kapı), sıradaki etiket `kararli-47`. Ekibin 12:05 listesi (G-074..G-085) altı pakette; üçü girdi, üçü yolda. Ajan teslimi 14:15, `main`'e giriş sınırı 14:50, donma 15:00 (K-030); düzeltme turu yok.

Girenler: `-44` P3 G-077/078 (13 boss saldırısına karanlığın üstünde uyarı; Kuluçka pençe pozu, birikintiler, temas kutusu), `-45` P5+P6 G-080..083 (tükürücü işareti, Delici Ark seçimden çıktı, Esc menüsünde Güçlendirmeler, müzik: dosyalarda boşluk YOK, boşluk `file:` protokolünde `<audio loop>` yolundan; itch.io'da olmaz, iş açılmadı), `-46` P4 G-079 (düşman yakındaki yerdeki Lora'yı hedefler; boss arenasında eski kural).

Yolda (dalları yardımcı lider bildirecek; birleştirme sırası bu):
1. P7 G-085 boss can çubuğu / HUD çakışması (dal `worktree-agent-ac75ed7566702d49c`; aynı dalda G-084 de var, nisan tabanını 49a206b yapmış).
2. P1 G-074/075 bölümler uzar, zombi artar (dal `worktree-agent-a4ce9b40392866851`).
3. P2 G-076 zehir havuzu: vitrin kanca odasında kanca zorunlu; 3-4. bölüm ayrı havuz odası GERİ ALINDI (dal `worktree-agent-aad9814bb2ce12d30`).
4. P7 G-084 tünelde Liam saldırabilir.

- RNG tabanları: `ses.mjs` `TABAN` şu an aeda48a (geçiyor). P1/P2/P7 kendi tabanlarını yeniliyor; her birleştirmeden sonra kapı KALIRSA ilgili testin taban sabitini yeni `main` commit'ine çek (önce commit, sonra sabiti o commit'e yaz, yeniden commit). `imza_siskin` tabanı c7c94ca kalmalı (SIG'siz taban).
- Yeni test dosyalarını `kapilar.mjs` listesine ben ekliyorum (python ile, son eklenen girdinin ardına).
- Hepsi girince: 5 bölümü botla koşturup toplam etkiye bak (zombi + Lora hedefi + uzunluk); sertse `LT.p` kıs. Sonra tek belge turu (haiku), `python araclar/paketle.py`.
- Ekibe söylenenler: yüksek duvar yok; ikinci tünel ve yeni mekanikler yok; 0,35 sn'den kısa boss hazırlıkları, Kuluçka pençesinin iki yöne vurması, Şişkin parlaması ekibe bırakıldı; müzik için itch.io taslağından oynatmalarını önerdim.
- Ekipten yanıt bekleyenler: sesler oldu mu; buhar %10; kalkan sayısı 4 (önerim 6); yapay zekânın yazdığı metinlerin onayı.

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
