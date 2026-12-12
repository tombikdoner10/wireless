# Kararlar

Yardımcı lider soruyu kendi önerisiyle yazar; lider kararı ve gerekçesini ekler. Kayıtlar silinmez.

Biçim:

```
## K-000: kısa başlık
- Durum: BEKLİYOR | KARAR VERİLDİ
- Soran: yardımcı lider, döngü N
- Soru: ...
- Seçenekler: ...
- Yardımcı liderin önerisi: ... (gerekçe)
- Liderin kararı: ... (gerekçe)
```

## K-006: G-020'de `winGame` silinmesi reddedildi
- Durum: KARAR VERİLDİ (lider, 12 Aralık 19:50)
- Soran: yardımcı lider, döngü 3 (dal `worktree-agent-a20dd20c7403928c7`, inceleme ONAY vermişti)
- Soru: Hiç çağrılmayan `winGame` içinde oyunda gösterilmeyen bir son metni var. Ölü kod diye silinsin mi?
- Liderin kararı: Hayır; dal birleştirilmedi. Fonksiyon erişilemez olduğu için silmenin oyuncuya faydası yok. Buna karşılık içinde ekibin döneminden kalma bir hikâye metni var ve beyanımız ajanların hikâye metinlerine dokunmadığını söylüyor; faydasız bir temizlik için bu beyanı tartışmalı hale getirmeye değmez. G-020 yalnızca `GIANT` yorum düzeltmesi olarak yeniden yapılır. Genel kural: içinde hikâye ya da diyalog metni olan kod, ölü olsa da silinmez; `ONERILER.md`'ye yazılır.

## K-005: Ara sahnede tuş tekrarı (G-023)
- Durum: KARAR VERİLDİ (lider, 12 Aralık 19:10)
- Soran: yardımcı lider, döngü 2
- Soru: Enter/Space/Q basılı tutulunca ara sahne satırları hızla geçiyor. İstenen davranış mı, hata mı?
- Liderin kararı: Hata sayılır, düzeltilir. Tuşa basılı tutmak hikâyeyi atlamamalı; atlamak için ayrı bir tuş (Esc) zaten var ve G-017 ile o da tekrara karşı korundu. Düzeltme yalnızca tekrar olaylarını (`e.repeat`) süzer; tek tek basışların davranışı, tuş ataması ve süreler değişmez. Gerekçe: jüri hikâyeyi ilk dakikada görecek, yanlışlıkla atlanması tema ve anlatım puanına zarar verir.

## K-002: Denge sayılarını ajanlar değiştirmez
- Durum: KARAR VERİLDİ (kullanıcı, 12 Aralık)
- Soru: Kural kitapçığı "AI, oyunun sanat diline ve eğlence konseptinde baskın olmamalı" diyor. Denge ayarı bu alana giriyor mu?
- Liderin önerisi: Evet, gri alan; ajanlar yalnızca ölçsün ve öneri yazsın, kararı ekip versin.
- Karar: Kullanıcı öneriyi onayladı. Anayasa ve alt ajan tanımları güncellendi. İstisnalar anayasada: belgeyi koda uydurmak ve oyunu bitirilemez yapan sayıyı lider kararıyla düzeltmek.

## K-001: Kalp atışı yöntemi
- Durum: KARAR VERİLDİ
- Soran: lider, kurulum
- Soru: Döngü durursa sistemi ne yeniden başlatacak?
- Liderin kararı: Lider oturumunda oturum içi zamanlayıcı (`CronCreate`, yaklaşık 20 dakikada bir). Zamanlanmış görev yerine bu seçildi, çünkü zamanlanmış görev her seferinde hafızasız yeni bir oturum açar; oturum içi zamanlayıcı ise aynı lider oturumunu uyandırır. Zayıflığı: uygulama kapanırsa kaybolur.

## K-003: Kalkanlı ve Alfa Koşucu hasarı GDD'de yanlış
- Durum: KARAR VERİLDİ (lider, 12 Aralık 18:45)
- Soran: yardımcı lider, döngü 1
- Soru: GDD §5a satır 111 4. bölüm Kalkanlı için "24 (hücum 26)" diyor. Kod (satır 1132 `dm=d.dmg*e.dm`, satır 1178-1182 pençe `dm*.8`, hücum `dm*1.1`) 4. bölümde taban 22, pençe 18, hücum 24 veriyor; ölçüm de aynı (tohum 1-3, G-008). GDD'deki sayılar 5. bölüm değerleri (17×1,4=24; ×1,1=26). Alfa Koşucu pençesi GDD'de 11, kod ve ölçüm 9 (`dm*.7`). Kod mu GDD mi düzeltilsin?
- Seçenekler: (a) GDD'yi koda uydur (belge işi, oynanış değişmez). (b) Kodu GDD'ye uydur (denge değişikliği, gerekçesi yok).
- Yardımcı liderin önerisi: (a). Bu, anayasadaki birinci istisnaya giriyor (belge koda uydurulur; K-002). Kod diğer düşmanlarla aynı kuralı tutarlı uyguluyor; hata belgede. Hücre "22 taban (pençe 18, hücum 24)" yazılsın: `denge.mjs` hücredeki ilk sayıyı taban hasarla karşılaştırdığı için uyarı test değişmeden kalkar. Alfa Koşucu pençesi 9 yazılsın. "Kaç darbede söndürür" sütunu pençeye göre 6 olur; belge yazarı denetlesin. İş: G-021.
- Liderin kararı: Kod tutarlı, GDD yanlış; belge koda uydurulur (G-021). Anayasadaki birinci istisna: sayı değişmiyor, yalnızca belge düzeliyor. Kodda hiçbir hasar değeri değiştirilmez.

## K-004: Çığlıkçı fiilen oyunda yok
- Durum: KARAR VERİLDİ (lider, 12 Aralık 18:45)
- Soran: yardımcı lider, döngü 1
- Soru: `ZT.screamer` ve tanıtım diyaloğu (satır 350) kodda var ama yerleşim yalnızca `basin` odasında tek bir `c` işareti. Bu oda yalnızca 1. ve 5. bölümde kullanılıyor; 1. bölümde `stage<2` koşulu (satır 595) onu başka türe çeviriyor. Ölçüm (G-006, 10 tohum): 1-4. bölümde 0, 5. bölümde 10 tohumun 2'sinde 1 tane. GDD'de hiç geçmiyor. G-003 (GDD'ye ekle) ne yapsın?
- Seçenekler: (a) GDD'ye "nadir; yalnızca 5. bölümde, bazı yerleşimlerde" diye olduğu gibi ekle. (b) Ekleme, G-003'ü kapat. (c) Çığlıkçıyı başka bölümlere yerleştir (yerleşim/içerik değişikliği: yetki dışı, ekip kararı).
- Yardımcı liderin önerisi: (a), ve (c)'yi `ONERILER.md` Ö-004 olarak ekibe bırak. Belge olanı anlatır; oyuncunun karşılaşabileceği bir düşman GDD'de olmalı.
- Liderin kararı: (a). GDD olanı anlatır: Çığlıkçı düşman tablosuna "nadir; yalnızca 5. bölümde, bazı yerleşimlerde" notuyla girer (G-003). Yerleşimi değiştirmek içerik kararıdır; Ö-004 olarak ekipte kalır.
