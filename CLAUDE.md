# Wireless

Tarayıcıda çalışan 2D aksiyon platform oyunu (Kingdom Jam 2026). Bütün oyun `index.html` içinde: kütüphanesiz JavaScript, Canvas 2D, Web Audio. Tasarım `GDD.md`'de.

Bu depo teslime kadar otonom bir ajan sistemiyle geliştiriliyor. **Herhangi bir iş yapmadan önce `ajan/ANAYASA.md`'yi oku ve uy.** Özellikle: yetki sınırı (yeni mekanik, hikâye, diyalog yasak), tek yazar kuralı, `main`'e yalnızca liderin commit etmesi.

## Kod hakkında

- `index.html` yaklaşık 2400 satır, satırlar çok uzun (birkaç yüz karakter). Satırları kırma, yeniden biçimlendirme. Düzenlerken küçük ve benzersiz bir parçayı değiştir.
- Kod tek bir `{ ... }` bloğunda kapalı; adlar kısa: `S` durum, `P` oyuncu (Liam), `Kr` Lora, `E` düşmanlar, `L` bölüm, `BAL`/`ZT` denge tabloları, `UPS` yükseltmeler, `CINE` ara sahneler.
- Bölümler yorum başlıklarıyla ayrılmış (`/* ---------- combat ---------- */` gibi); aradığın yeri `Grep` ile bul, dosyanın tamamını okuma.
- Yazı dili Türkçe; yorumlar ve belgeler sade olsun.

## Test

```
node araclar/test/kapilar.mjs
```

Sözdizimi, duman, denge ve akış kapılarını koşar (yaklaşık 10 saniye). Oyunu tarayıcısız yükleyip iç durumuna erişmek için `araclar/test/kosum.mjs` (`oyunuYukle`, `bolumBaslat`, `adim`, `durumDenetle`); örnek kullanım `araclar/test/duman.mjs`.

Dışarıdan paket kurma; Node ve Python standart kitaplıkları yeter.
