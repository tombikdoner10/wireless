# Jam kuralları: ajan sistemini ilgilendiren maddeler

Kaynak: Kingdom Jam 2026 Kural Kitapçığı (kullanıcı 12 Aralık'ta verdi). Bu dosya özet ve yorumdur; bağlayıcı olan kitapçığın kendisidir.

## Takvim (madde 1)
- Geliştirme **13 Aralık Pazar 17:30**'da biter. Build ve teslim için +1 saat; **bütün teslimler 18:30'da kapanır.**
- Ajan sistemi için: kod donması 13:30, son `kararli-N` etiketi en geç 17:00. 17:30'dan sonra `index.html`'e hiçbir şey girmez.

## Yapay zekâ ve özgünlük (madde 2)
- Yapay zekâ her aşamada kullanılabilir. Ancak: "AI, oyunun tüm sanat diline ve eğlence konseptinde baskın olmamalıdır."
- Jüri, ekibin fikre, mekaniklere ve sanat diline kattığı özgün yoruma bakar.
- Ajan sistemi için: anayasadaki yetki sınırı bu maddeyle örtüşüyor. Ajanlar tasarım, mekanik, hikâye ve sanat yönü kararı vermez; denge sayılarını da değiştirmez, yalnızca ölçüp ekibe önerir (K-002). Bu sınır gevşetilmez.

## Depo ve beyan (madde 3)
- Depo jam sırasında oluşturulmalı, commit geçmişi korunmalı. Kaynak kod, proje dosyaları ve bağımlılıklar depoda olmalı. Organizasyonun erişebildiği özel depo kabul edilir.
- Yapay zekânın nerede ve ne ölçüde kullanıldığı açıklanmalı. Organizasyon depoları yapay zekâ destekli araçlarla inceler.
- **Beyan dışı kullanım, yanlış beyan ya da önceden geliştirilmiş oyun teslimi doğrudan diskalifiye sebebidir.**
- Ajan sistemi için:
  - Commit geçmişi yeniden yazılmaz, tarih değiştirilmez, `main`'e zorla gönderme yapılmaz.
  - `AI_KULLANIM_BEYANI.md` ajan sistemini eksiksiz anlatmalı (G-004). Beyanda yazan her şey doğrulanabilir olmalı; `ajan/` klasörü bu yüzden depoda duruyor.
  - Bir ajan beyanla çelişen bir iş yaparsa (örneğin metin ya da tasarım değişikliği) bu, yanlış beyan riskidir. Yetki denetimi kapısı bu yüzden var.

## Teslim (madde 4)
- itch.io sayfasında açıklama, oynanış ve kontroller olmalı.
- Google Forms: GDD, GitHub bağlantısı, yapay zekâ kullanım formu, harici kaynak beyanı zorunlu. GDD'de fikir, temel döngü, tema bağlantısı ve ilerleyiş önerilir.
- "WebGL tercih edilir. Diğer formatlar puanı etkilemez." Oyun Canvas 2D ile tarayıcıda çalışıyor; belgelerde "WebGL" denmemeli, "tarayıcıda çalışır (HTML5 Canvas)" denmeli.
- Oyun açılmazsa formdaki isteğe bağlı Google Drive yedeği denenir. Çalışan sürüm sunamayan takım elenir.

## Puanlama (madde 5)
| Kriter | Katsayı |
|---|---|
| Oynanış ve Tasarım | 0,25 |
| Özgünlük ve Yaratıcılık | 0,25 |
| Tema Uyumluluğu | 0,20 |
| Görsel Tasarım | 0,10 |
| Ses Tasarımı | 0,10 |
| Polish (Tamamlanmışlık) | 0,10 |

Ajan sisteminin etkileyebildiği alanlar: Polish (hata, kilitlenme, tutarsızlık) ve Oynanış'ın hataya bağlı kısmı (geçilemeyen yer, bozuk boss, öğrenme ve zorluk eğrisindeki sapma). Öncelik sırası buna göre: önce oyunu bitirilemez yapan hatalar, sonra jürinin ilk 5 dakikada göreceği yerler (açılış, eğitim, 1. bölüm, 1. boss).

## Sunum (madde 6)
- Her takım en fazla 3 dakikalık sunum yapar; sunum puanı etkilemez. Ekibin işi.
