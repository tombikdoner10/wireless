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

## K-011: G-032 (M1) uygulamasında belgede yazmayan seçimler
- Durum: KARAR VERİLDİ (lider, 12 Aralık 20:40; ekip yokken, ekibin gözden geçirmesine açık)
- Soran: yardımcı lider, döngü 6 (dal `worktree-agent-a576221c6989d2dbc`, uygulayıcının raporu)
- Soru: Uygulayıcı aşağıdaki noktalarda belge sustuğu için bir seçim yaptı (dal bu seçimlerle hazır). Hangisi kalsın, hangisi değişsin?
  1. Lora kancaya `loraYerles` ile değil, aynı kuralı (katı karoya girmez) Lora'nın kendi konumundan işleten `hookPut` ile yerleştiriliyor. `loraYerles` Liam'ın ortasından yürüdüğü için Liam çıkıntı altındayken Lora kancaya değil çıkıntının altına konurdu.
  2. "Lora hasar alıp sersemlerse" bırakır: oyunda Lora'nın sersemleme durumu yok; geçerli her hasar bırakıyor. Seçenek: yalnızca bir eşiğin üstündeki hasar (yeni sayı).
  3. Liam kancaya varınca Lora asılı kalıyor (belgedeki dört bırakma yolunda varış yok); Liam kablo boyunu aşarsa mevcut gerilme Lora'yı koparıp getiriyor. Seçenek: varışta bırak.
  4. Çekiliş havada da başlıyor (mevcut çekiş yalnız yerde). Seçenek: yalnız yerde.
  5. Liam çekiliş sırasında hasar alırsa çekiliş bitiyor (mevcut çekişteki gibi). Seçenek: sürsün.
  6. Lora tutunuyorken R (topaç) sessizce reddediliyor (`sfx.err`, metin yok). Seçenek: R Lora'yı kancadan alıp topacı başlatsın (beşinci bırakma yolu olur).
  7. `updCable`'daki mevcut "takılma sıçraması" da (b) bırakma yoluna sayıldı.
  8. Vitrin odası zorunlu değil: zemin yolu açık, çıkıntının üstünde bir şey yok. Seçenekler: (a) böyle; (b) çıkıntıya mevcut pil eşyası (`B`); (c) çıkıntı zorunlu (duman/akış etkilenir).
  9. Çıkıntıya kancasız iki mevcut yolla çıkılabiliyor: havada Q zinciri + çift zıplama, ve "Sıçrama İticileri" yükseltmesiyle üçlü zıplama. Çift zıplama ve duvar sekmesiyle çıkılamıyor (kalıcı test bunu ölçüyor). Seçenekler: (a) kabul; (b) çıkıntıyı geniş asit çukurunun ortasına alan yeni geometri.
  9 (ek, inceleyici). Q zincirli kancasız çıkış sık oynanan bir yol: zıpla, havada bir Q, sonra çift zıplama yeter (ayak y≈62, çıkıntı y=112; tavan en alçak y=48). Yani vitrin odası kancayı "öğretir" ama zorlamaz. Geometriyle kapatmak için yükseklik yetmiyor; çekilişin yatay hızına dayanan bir boşluk ya da üstü kapalı giriş gibi yeni bir oda biçimi gerekir.
  11. Kanca çıkıntının "üstünde" değil, sol altında (kanca y=168, çıkıntı y=112). Yerden fırlatılan Lora en çok ~41 px yükseliyor; çıkıntının üstündeki bir kancaya yerden ulaşılamaz. Yerleşim fiziğe uyuyor, belgenin sözüne uymuyor.
  10. Yerden kancaya fırlatma dar bir aralıkta tutuyor (Liam kancanın 28-84 px solunda); zıplayarak fırlatma geniş aralıkta. His ancak elle oynanarak değerlendirilir.
- Yardımcı liderin önerisi: 1, 3, 5, 6, 7 böyle kalsın (belgenin kurallarıyla ve mevcut çekişin davranışıyla tutarlı, ek sayı ya da yol eklemiyor). 2 böyle kalsın (eşik yeni bir sayı ve yeni bir kural olur). 4 böyle kalsın: "zıplayarak ulaşamayacağı yere çıkar" amacı ve 10'daki ölçüm havada fırlatıp çekilmeyi doğal yol yapıyor. 8: (a); vitrinin amacı öğretmek, M2'nin üst yolu kancayı gerekli kılacak, ödül eklemek tasarım kararı. 9: (a); Q zinciri mevcut fizik, değiştirmek yetki dışı; vitrin odası zaten zorunlu değil (8), kancayı yalnız gösteriyor. Kalıcı test kapsamını dürüstçe söylüyor (Q'suz; Q'lu ve maxAir 2 durumu bilgi satırı). 11: kabul; belgedeki "üstünde" yerine "çıkıntıya çıkmak için kullanılan" okunsun, belge G-035'te koda uydurulsun. 10: ekibin oynayarak bakması için kullanıcıya hatırlatılsın.
- Liderin kararı: Yardımcı liderin önerisi aynen kabul: 1-7 dalda olduğu gibi kalır; 8 (a); 9 (a); 11 kabul, belge G-035'te koda uydurulur; 10 ekibe hatırlatılır. Gerekçe: on bir seçimin hiçbiri ekibin dört kararından birini değiştirmiyor; hepsi o kararların uygulanırken ortaya çıkan ayrıntısı ve seçilen yol her seferinde "yeni sayı ya da yeni kural eklemeyen, mevcut çekişin davranışına en yakın" olan. Kullanıcı ayrılırken kontrolü lidere bıraktı; bu yüzden beklemeden karar verdim, ama bunlar oynanışa dokunan seçimler olduğu için ekibe ayrıca bildirilecek ve istenirse değiştirilecek. Liderin dikkat çektikleri: (10) yerden fırlatmada tutunma aralığı dar (56 px); oyuncu mekaniği ilk denemede kaçırabilir, his sorunu çıkarsa ilk bakılacak yer burası. (9) Vitrin odası kancayı zorlamıyor; kancanın gerçekten gerekli olduğu yer M2'nin üst yolu olacak, M2 brifinde üst yola Q zinciriyle çıkılamadığı ölçülmeli. (2) Her hasar Lora'yı kancadan düşürüyor; düşmanlı odada sinir bozucu olabilir, M2'nin üst yolu "güvenli" olduğu için şimdilik sorun değil.

## K-010: G-027 iki davranış farkıyla birleştirildi
- Durum: KARAR VERİLDİ (lider, 12 Aralık)
- Soran: yardımcı lider, döngü 5
- Soru: K-007 "açık alanda yörünge birebir aynı" diyordu. Dalda iki fark kaldı: (1) Liam yerdeyken topacın alt yayında Lora zemine girmiyor, o karelerde Liam'a en çok 16-18 px yaklaşıyor; (2) duvara bitişikken fırlatmada Lora başın üstünden değil gövde hizasından çıkıyor, 48 px basamağın üstüne artık rastlantıyla çıkmıyor.
- Karar: İkisi de kabul; birleştirildi (`kararli-10`). Zemin de katı karodur; eski davranış zemine gömülmeydi. Boş havada fark 0. İkinci fark bir gömülme rastlantısının kalkması. Hiçbir sayı değişmedi; topaç hasarı aynı ölçüldü. K-007'deki koşulu fazla katı yazmışım: doğrusu "katı karoya değmeyen yörünge aynı kalır" olmalıydı.
- Ekibe not: topacın yerdeki görünüşünü ekranda kimse gözle görmedi; oynarken bakın.

## K-009: Ekip üç yeni mekaniği onayladı
- Durum: KARAR VERİLDİ (kullanıcı/ekip, 12 Aralık yaklaşık 21:30)
- Bağlam: Jüri oyuna baktı; oyunun lineer olduğunu ve Lora ile de bir şeyler yapılabileceğini söyledi (örnek: kollarıyla sallanma). Kullanıcı liderden fikir istedi; lider beş seçenek sundu ve 1 + 2'yi önerdi, 4'ü (Lora'yı yönetmek) süre ve risk nedeniyle önermedi.
- Karar (ekip): 1 + 2 + 4 yapılacak. Tasarım seçimleri ekibin: yalnızca işaretli kancalar; Boşluk ile Lora'ya çekilme; üst yol güvenli/kansız, alt yol kanlı; Lora yönetilirken Liam savunmasız.
- Liderin eklediği güvenlik kuralları: sıra M1 → M2 → M3; M3'e ancak M1 ve M2 13 Aralık 09:00'a kadar `main`'deyse başlanır; `yedek-mekaniksiz` etiketi geri dönüş noktasıdır; donma (13:30) geçerlidir.
- Ayrıntı: `TASARIM_YENI_MEKANIK.md`. Anayasa ve alt ajan tanımları güncellendi. Beyan, her mekanik birleştiğinde güncellenecek.
- Üç ipucu cümlesi: lider yer tutucu olarak yazdı; ekip 12 Aralık'ta "bu haliyle kalsın" dedi. Kapandı. Beyana doğrusu yazılır: cümleleri yapay zekâ yazdı, ekip onayladı.

## K-008: Son seçim ekranında tek Enter A sonunu seçiyor (G-031)
- Durum: KARAR VERİLDİ (lider, 12 Aralık 20:35)
- Soran: yardımcı lider, döngü 4 (tarayıcıda doğrulandı)
- Seçenekler: (a) yükseltme ekranındaki gibi 700 ms koruma, (b) seçim ekranı açılırken odak hiçbir son düğmesine verilmesin.
- Yardımcı liderin önerisi: (a).
- Liderin kararı: (b). Ara sahneyi Enter'la geçen oyuncu 700 ms'den sonra da bir kez daha basabilir; koruma süresi sorunu küçültür, kaldırmaz. Bu ekran oyunun temayla bağlanan tek kararı; yanlışlıkla verilmemeli. Odak düğmeye verilmezse Enter hiçbir şey seçmez; 1 / 2 tuşları, fare ve Tab ile klavye erişimi olduğu gibi kalır. Tuş ataması, metin ve seçeneklerin kendisi değişmez.

## K-007: Lora'nın kapıdan geçmesi ve duvara gömülmesi (G-027)
- Durum: KARAR VERİLDİ (lider, 12 Aralık 20:35)
- Soran: yardımcı lider, döngü 4 (T4 araştırması; yardımcı lider yeniden üretti)
- Soru: T4'ün A önerisi (`loraYerles`: Lora, Liam'ın ortasından hedefe yürütülür, katı karoda durur; üç çağrı noktası) uygulansın mı?
- Liderin kararı: Evet, tek başına bir görev olarak. Hata düzeltmesidir: Lora'nın kapalı kapının dışına geçmesi arena kuralını bozuyor ve çekişi işlevsiz bırakıyor. Hasar, süre, menzil gibi hiçbir sayı değişmez; değişen tek davranış, duvar ve kapı yanında Lora'nın katı karonun içine girmemesidir. Koşullar: açık alanda yörüngenin birebir aynı kaldığı betikle gösterilmeli; T4'ün gömülme ve dışarı geçme betikleri kalıcı kapıya eklenmeli; inceleme özellikle boss dövüşü, taşıma ve kontrol noktası dönüşüne bakmalı. Kapılardan biri kalırsa ya da inceleme şüphe bırakırsa birleştirilmez; hata bilinen sorun olarak belgelenir.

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
