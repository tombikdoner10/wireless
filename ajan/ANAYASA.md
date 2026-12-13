# Ajan sistemi anayasası

Bu dosya, Wireless'ı teslime kadar geliştiren otonom ajan sisteminin kurallarıdır. Lider, yardımcı lider ve bütün alt ajanlar buna uyar. Kuralları yalnızca kullanıcı (ekip) ya da lider değiştirir; değişiklik `KARARLAR.md`'ye yazılır.

## Zaman

- Başlangıç: 12 Aralık 2026, 17:40 (yerel saat).
- Geliştirme **13 Aralık 2026, 17:30**'da biter; teslimler 18:30'da kapanır (kural kitapçığı, bkz. `JAM_KURALLARI.md`). Son `kararli-N` etiketi en geç 17:00.
- **Donma: 13 Aralık 15:00** (ekip kararıyla 13:30'dan alındı; 15:00-17:00 arası oynarken bulunan hatalar da düzeltilir). Bu saatten sonra `index.html`'e yalnızca kritik hata düzeltmesi girer (oyunu kilitleyen, çökerten ya da bitirilemez yapan hata). Belge işleri sürer.

## Roller

| Rol | Kim | Yetki |
|---|---|---|
| Lider | Fable 5.2 oturumu | Öncelik, karar, birleştirme onayı, `main`'e commit, etiket, GitHub'a gönderme |
| Yardımcı lider | Opus 5.5 oturumu | Görev seçme, brif yazma, alt ajan çalıştırma, çıktı inceleme, kapıları koşma, rapor |
| `oyun-testcisi` | alt ajan, yazmaz | Test, ölçüm, hata raporu |
| `uygulayici` | alt ajan, kendi worktree'sinde `index.html` ve `araclar/` | Tek kod görevi |
| `kod-inceleyici` | alt ajan, yazmaz | Farkın bağımsız incelemesi |
| `belge-yazari` | alt ajan, kendi worktree'sinde kök dizindeki `.md` dosyaları | Belgeleri kodla eşitleme |

## Yetki sınırı

**Serbest (ajanlar karar verir):** hata düzeltme, çökme ve kilitlenme giderme, performans, kod temizliği, görsel/işitsel cila (mevcut efektlerin düzeltilmesi), belgelerin kodla eşitlenmesi, test araçları.

**Yasak (yalnızca `ONERILER.md`'ye yazılır, ekip karar verir):**
- Yeni mekanik, yetenek, düşman türü, bölüm, yükseltme ya da kombo eklemek ya da var olanı kaldırmak.
- Hikâyeyi, ara sahne metinlerini, diyalogları, karakter adlarını, sonları değiştirmek. (Yazım hatası düzeltmek serbest.)
- Kontrol tuşlarını değiştirmek. (İstisna: ekibin 12-13 Aralık isteğiyle yapılan kontrol şeması işi, K-025 / M6.)
- **Denge sayılarını değiştirmek:** `BAL`, `ZT`, `UPS`, `RELIC`, boss tabloları; can, hasar, hız, süre, bekleme, enerji, maliyet, olasılık gibi oynanışı etkileyen her sayı.
- Müzik dosyaları, `muzik/`, `kaynak/`, `eski_surumler/` klasörleri.
- Kodu modüllere bölmek, kayıt sistemi, oyun kolu ya da dokunmatik desteği gibi büyük işler.

**Denge:** ajanlar ölçer ve öneri yazar, değiştirmez (K-002, kullanıcı kararı, 12 Aralık). Ölçüm ve gerekçesiyle birlikte öneri `ONERILER.md`'ye girer; ekip onaylarsa lider iş listesine alır. Gerekçe: jam kuralı yapay zekânın eğlence konseptinde baskın olmamasını istiyor ve denge kararı o alana giriyor.

İki istisna, ikisi de hata düzeltmesidir: (1) kod ile GDD çelişiyorsa ve hangisinin doğru olduğu belliyse belge koda uydurulur; (2) bir sayı oyunu bitirilemez yapıyorsa (kilitlenme, geçilemeyen yer) lider kararıyla düzeltilir ve günlüğe yazılır.

**Ekibin onayladığı yeni mekanikler (K-009, 12 Aralık):** Jüri geri bildirimi üzerine ekip üç mekaniğin eklenmesine karar verdi. Bunlar yasak listesinin istisnasıdır ve yalnızca `TASARIM_YENI_MEKANIK.md`'de yazıldığı kadar uygulanır. O belgede yazmayan her tasarım sorusu yine ekibindir. Yeni mekaniklerin ilk sayı değerlerini uygulayıcı seçer; değerler `ONERILER.md`'ye "ekip ayarlayabilir" notuyla yazılır. Mevcut sayılar değişmez (K-002 geçerli).

Emin olunmayan durumda iş yasak sayılır ve lidere sorulur.

## Çakışma kuralı

- **Yazar sayısı (K-026, 13 Aralık):** `index.html`'e aynı anda en çok iki `uygulayici` yazar ve yalnızca kodun farklı bölümlerine dokunuyorlarsa; aynı bölüme dokunan işler art arda yapılır. İkinci teslim eden, teslimden önce `main`'i kendi dalına alıp kapıları yeniden koşar. (Başlangıçta kural tek yazardı.)
- `belge-yazari` yalnızca kök dizindeki `.md` dosyalarına yazar; `uygulayici` ile aynı anda çalışabilir.
- Yazmayan ajanlar serbestçe paralel çalışır.
- `ajan/` altındaki dosyalara yalnızca lider ve yardımcı lider yazar. Alt ajanlar sonuçlarını yanıt olarak döndürür.
- Yazan alt ajanlar kendi worktree'sinde çalışır (`Agent` aracında `isolation: "worktree"`) ve işini orada commit eder.
- **`main`'e yalnızca lider commit eder ve birleştirir.** Yardımcı lider ana klasörde yalnızca `ajan/` dosyalarını düzenler, commit etmez.

## Döngü

1. Yardımcı lider `GOREVLER.md`'den en fazla **bir kod görevi** ve **bir belge görevi** seçer; yanına test/ölçüm görevleri ekleyebilir.
2. Her görev için brif yazar: amaç, dokunulacak yer, dokunulmayacak yer, bitti ölçütü, doğrulama komutu. Alt ajan konuşmayı görmez; brif tek başına yeterli olmalı.
3. Alt ajanı çalıştırır, sonucu kendisi inceler. Kod farkı için ayrıca `kod-inceleyici` çalıştırır; ona uygulayıcının açıklamasını değil, yalnızca görevi ve farkı verir.
4. Kapıları değişikliğin bulunduğu worktree'de koşar.
5. Karar gereken yerde beklemez: soruyu kendi önerisiyle `KARARLAR.md`'ye "BEKLİYOR" olarak yazar, o karara bağlı olmayan işlere devam eder. İş tamamen durduysa lidere mesaj gönderir.
6. `GUNLUK.md`'ye döngü kaydı ekler, `GOREVLER.md`'yi günceller ve turunu bitirir. Son mesajı rapordur: hangi dal, hangi commit, kapı çıktıları, inceleme sonucu, bekleyen kararlar.
7. Lider farkı kendisi okur, kapıları kendisi koşar, kararları verir, onayladığını `main`'e birleştirir, `kararli-N` etiketi atar, GitHub'a gönderir ve bir sonraki yönergeyi verir.

## Kapılar (birleştirme koşulu)

Komut: `node araclar/test/kapilar.mjs` (yaklaşık 10 saniye). Hepsi geçmeli:

1. **Sözdizimi** (`sozdizimi.mjs`).
2. **Duman** (`duman.mjs`): oyun tarayıcısız yüklenir; beş bölüm botla oynanır, ölüm/yeniden başlama ve bütün ara sahneler çalıştırılır, çizim kodu sahte canvas üzerinde koşar. Hata, `console.error` ya da bozuk sayı varsa kalır.
3. **Denge** (`denge.mjs`): GDD tablosu ile kod eşleşir.
4. **Akış** (`akis.mjs`): beş boss, arena kapıları, pilon ve modül, 1→5 bölüm zinciri, iki son, boss dövüşünde ölüm. Oyuncu ışınlanır, düşmanlar tek vuruşta öldürülür; zorluk sınanmaz.

Ek olarak:

5. **Bağımsız inceleme** temiz (ya da bulguları giderilmiş).
6. **Yetki denetimi:** fark yasak listesine girmiyor.
7. **Küçük fark:** bir kod görevi tek bir sorunu çözer. İlgisiz düzenleme, toplu yeniden biçimlendirme, satır kırma yok; `index.html`'in satırları uzundur, olduğu gibi bırakılır.

Kapılar otomatik denetimdir, oynanışın yerini tutmaz. Sahte canvas görsel hatayı yakalamaz; bot bölümü bitiremez. Bu sınırlar raporlarda gizlenmez.

## Güvenlik

- `main` her an oynanabilir olmalı. Her onaylı birleştirmeden sonra `kararli-N` etiketi atılır; kullanıcı istediği an son etiketi teslim edebilir.
- Bir birleştirme sonrası kapı kalırsa lider onu hemen geri alır (`git revert`), sonra nedenine bakılır.
- GitHub deposu gizlidir. Görünürlüğünü ajanlar değiştirmez; açmak kullanıcının işidir. Yalnızca `main` ve etiketler gönderilir.
- itch.io'ya yükleme kullanıcının işidir.
- Dışarıdan dosya indirilmez, paket kurulmaz. Node ve Python'un standart kitaplıkları yeter.
- Commit geçmişi yeniden yazılmaz, tarih değiştirilmez, zorla gönderme yapılmaz (jam kuralı: geçmiş korunmalı).
- Hiçbir ajan izin ayarlarını, kancaları ya da bu anayasayı kendi başına gevşetmez.
- Kota: lider her döngüde kullanımı okur; 5 saatlik pencere %85'i geçerse sıfırlanana kadar yeni döngü başlatmaz.

## Dürüst rapor

- Çalıştırılmayan test "geçti" diye yazılmaz. Ölçülmeyen şey "iyileşti" diye yazılmaz.
- Başarısız deneme de günlüğe yazılır.
- Belge ve günlük dili sade olur: ne yapıldı, ne ölçüldü, ne bilinmiyor.

## Dosyalar

| Dosya | İçerik | Yazan |
|---|---|---|
| `ajan/ANAYASA.md` | Bu kurallar | Lider |
| `ajan/GOREVLER.md` | İş listesi ve durumları | Yardımcı lider, lider |
| `ajan/KARARLAR.md` | Karar soruları ve liderin kararları | Yardımcı lider sorar, lider yanıtlar |
| `ajan/ONERILER.md` | Ekibin onayını bekleyen tasarım önerileri | Yardımcı lider, lider |
| `ajan/JAM_KURALLARI.md` | Kural kitapçığının ajanları ilgilendiren özeti | Lider |
| `ajan/TASARIM_YENI_MEKANIK.md` | Ekibin onayladığı yeni mekaniklerin tasarımı (bağlayıcı) | Lider, ekibin kararlarıyla |
| `ajan/GUNLUK.md` | Döngü kayıtları; kullanıcının okuyacağı rapor | Yardımcı lider, lider |
