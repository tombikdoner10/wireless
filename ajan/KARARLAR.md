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

## K-013: M2 çatal odasında ilk kanca zıplayarak fırlatma istiyor
- Durum: KARAR VERİLDİ (lider, 12 Aralık 22:35; ekip yokken, gözden geçirmeye açık)
- Soran: yardımcı lider, döngü 7 (G-033 uygulayıcısı)
- Soru: Vitrin yerden fırlatmayı öğretiyor. Çatal odasının ilk kancasına (H1, satır 8, y=136) yerden fırlatma yetişmiyor; zıplayarak fırlatmak gerekiyor (128 denemenin 52'si tutuyor: Liam kancanın 0-120 px solunda, zıplamanın 6-30. karesinde S). Çekilişten sonra üst platforma inmek için çekiliş bittikten 2-16 kare sonra zıplamak gerekiyor (52/52); yalnız sağ ok yetmiyor (0/52), çünkü yukarı basılı değilken yerçekimi yüksek ve kablo 96 px olduğu için kanca daha yükseğe konamıyor. İkinci kanca (H2) yalnız sağ okla da çalışıyor (14/14).
- Seçenekler: (a) böyle kalsın; (b) H1'i vitrin gibi satır 10'a indir: o zaman M1'in rotası (yukarı basılı çekiliş + çift zıplama) gerekir, "yalnız geç zıplama" çalışmaz.
- Ek oynanış notları (karar gerektirmez, ekibe): Lora H1'de asılı kalır ve Liam üst platformda (U1) sağa yürürse kablo onu tutuyor; yerde takılma sıçraması eşiği (70 px) dolmuyor (~52 px). Oyuncu zıplamalı ya da S'ye basmalı (mevcut kablo kuralı). Lora gerilme çekişiyle U1'e indiğinde Liam'dan ~39 px öteye düşüyor.
- Yardımcı liderin önerisi: (a). Zıplayarak fırlatma penceresi geniş ve yerden atan oyuncu Lora'nın kancanın altında kaldığını görüp ikinci denemede zıplar; (b) M1'in dar zamanlamasını (lider notu) tekrar getirir. Tarayıcıda bakılacak.
- Liderin kararı: (a). Zıplayarak fırlatma penceresi geniş (0-120 px, 24 kare); (b) M1'in dar rotasını geri getirir. Ancak "çekiliş bittikten 2-16 kare sonra zıpla" koşulu G-036 ile birleşince sorun olur: bugün çekiliş sırasında basılan zıplama yutuluyor, yani tuşa erken basan oyuncu düşer ve nedenini anlamaz. Bu yüzden G-036'nın yönünü de burada karara bağlıyorum (K-014).

## K-031: Kısa boss hazırlıkları 0,35 sn'ye çıkar (G-086 madde 6)
- Durum: KAPANDI, BU SÜRÜMDE UYGULANMADI (lider, 15:25). Değişiklik imza.mjs SIG.off eşitliğini (taban eea194c, bölüm 1, 87. kare) kırdı; ekibe verilen koşul gereği madde düştü, taban taşınmadı.
- Soran: yardımcı lider (G-077 bulgusu)
- Karar: 0,35 sn'den kısa boss/alfa saldırı hazırlıkları 0,35 sn'ye çıkar (Alfa Koşucu öfke atılması 0,26, çift atılma 0,20, öfke pençesi 0,30, çift pençe 0,22; Kuluçka 3. faz pençe 0,30; varsa başkaları). Sabit tabanlı testleri (imza*, nisan, ses, sema, duman) kırarsa taban/bant değiştirilmez, madde bırakılır.

## K-030: Kod donması 15:00'e alındı; iş başına model seçimi liderde
- Durum: KARAR VERİLDİ (ekip, 13 Aralık; Egemen: "Evet, 15:00 olsun")
- Soran: lider
- Karar: Kod donması 13:30 değil 15:00. Yeni ekip istekleri 15:00'e kadar girebilir; büyük iş 14:00'ten sonra başlamaz. 15:00-17:00 arası yalnız oynarken bulunan hatalar ve belge işleri; son kararlı etiket 17:00. Ekip model seçimini lidere bıraktı: lider her işin modelini yönergede yazar (küçük ayar, stil ve metin işleri sonnet uygulayıcı; yeni davranış ya da ortak yollara dokunan işler opus; belge işleri haiku).
- Ek (ekip, 13 Aralık ~14:20; Egemen: "bekle"): G-074/G-075 (bölüm uzunluğu, zombi sayısı) için main'e giriş sınırı 15:30. Yalnız bu iş için; diğer işlerin sınırı 14:50. Kontrol noktası testinin kalma nedeni kanıtlanmadan dal girmez.
- Ek (lider, ekip kararı, Egemen "17:15'e al"): son etiket 17:15; main'e giriş sınırı 16:55. Ajan teslimleri değişmedi (G-087 16:30, G-089 hazır olunca, G-090 16:35); yeni iş yok.

## K-029: Uzun kanalda yavaş oyuncu ölüyor; kanal modunda drenaj çarpanı (G-053)
- Durum: KARAR VERİLDİ (lider, 13 Aralık sabah; K-023 yetkisiyle)
- Soran: yardımcı lider, döngü 11 (L3 uygulayıcısının ölçümü)
- Soru: L3'te kanal 1,48 kat uzadı ve iki buhar püskürtücü eklendi. 50, 70 ve 80 enerjiyle giren %50 yavaş oyuncu 8/8 ölüyor (dikkatli ve aceleci geçiyor); `LC` düşman sayılarıyla düzelmiyor; KANAL (K-018) ve İPUCU kapıları kalıyor.
- Seçenekler: (a) ölçütü uzun kanala göre yeniden yazmak (yavaş oyuncu için alt sınır 70+); (b) yalnız kanal modunda enerji drenajını yavaşlatmak; (c) kanalı uzatmamak.
- Karar: (b). `LC.dr` adlı tek çarpan, yalnız `S.lc` açıkken enerji drenajına uygulanır; başka drenaj sayısı değişmez. Çarpan yeni ölçüt uydurmak için değil K-018'in eski tablosunu korumak için seçilir: uzun kanalda vanaya varış enerjisi L3 öncesine yakın (giriş 70 → 39/22/30, 50 → 20/8/14; durmadan / %50 yavaş / 2 sn duraksama); beklenen değer kabaca 0,68 ya da biraz altı. Şartlar: 50 ile giren %50 yavaş oyuncu 8/8 hayatta; 70 ile dikkatli oyuncunun vanada kalanı 39'u 10 puandan fazla aşmaz; İPUCU test gevşetilmeden geçer; 30 ile giren için eski davranış kabul. Gerekçe: 80 ile giren temkinli oyuncunun 8/8 ölmesi K-018'in önlemek istediği haksız ölüm; (a) ölçütü gevşetirdi, (c) L3'ün amacına ters. Yeni sayı ONERILER'e ekibe not olarak yazılır.
- Son hal (lider, 13 Aralık 06:50 civarı): çarpan tek başına yetmedi; yavaş oyuncu drenajdan değil düşman vuruşlarından ölüyordu (uzun kanalda ~15 sn kalıyor). Ölçüm turundan sonra: kanal 1,48 kat kalır; `LC.dr=.64`; yeni sayı `LC.d2=6` (ikinci düşman birinciden 6 sn sonra doğar). Ölçüm (8 tohum): yavaş-50 0/8 ölüm, vanada en az 6,3; durmadan-70'e 8/8 düşman ulaşır; durmadan/duraksama 70'te 38/30 (eski 39/30), 50'de 21/16 (eski 20/14). .66 yerine .64: yavaş-50 payı 5 eşiğinin üstünde rahat kalsın diye. Dürüst not: d2=6 çoğu oyuncu için tek düşman demek; durmadan giden oyuncu ikinci düşmanı görmez, baskı yalnız oyalanan oyuncuda artar. `dl`/`dx` ayarı işe yaramadı. `nisan.mjs` tabanı bu son L3 değişikliği için bir kez daha yapay commit ile yenilenir; bir daha yapılmaz (Ö-015).

## K-028: Kablo yayıyla hızlanan Lora duvara gömülüyor (G-060)
- Durum: KARAR VERİLDİ (lider, 13 Aralık 04:45 civarı; K-023 yetkisiyle)
- Soran: yardımcı lider, döngü 11 (L2 uygulayıcısının bulgusu)
- Soru: `moveBody` bir karede yalnız öndeki sütuna bakıyor; 960 px/sn'den hızlı gövde duvara giriyor ya da tek karoluk kapıdan geçiyor. `updCable` yayının üst sınırı yok; main'de vx 1000 olan Lora arena kapısından geçti, L2 rastgele testinde Lora bloğa gömülüp takıldı (kilit).
- Seçenekler: (1) `moveBody`'de bir karede TS'den uzun yol varsa alt adımlara bölmek (kökten, bütün gövdeleri etkiler); (2) `updCable` sonrasında Lora'nın hızını kısmak.
- Karar: (2). Lora'nın hızı bir karede bir karodan az yol alacak biçimde kısılır (|v|·h < TS; büyüklükte, yön korunur). Gerekçe: küçük, yalnız Lora, yalnız aşırı uçta etkili; (1) bu saatte fazla. Koşullar: normal oyunda Lora hızının 960 px/sn'yi kaç karede aştığı ölçülür; fırlatma ve topaç hızları sınırın üstündeyse lidere yazılır ve kısma yalnız kablo yayı sonrasına uygulanır. Mevcut kapılar önce/sonra aynı. Kalıcı test: vx 1000-1500 verilen Lora arena, M3, tırmanış kapılarından ve katı bloktan geçmez. Liam ve düşmanlar için tünelleme olasılığı ölçülür, kod değişmez. G-060 girince L2 `tirmanis.mjs`'teki "bilinen tünelleme" istisnasını kaldırır.
- Not (uygulama): sınır `(TS-1)/h` yerine sabit `(TS-1)*60` = 900 px/sn yazıldı. Ağır çekimde h küçüldüğü için `/h` sınırı ~2570 px/sn olur ve ağır çekim biten karede duvar atlanabilir; oyun döngüsü sabit 1/60 adımla koştuğu için sabit sınır her durumda güvenli. Lider onayladı (döngü 11). G-060 main'de: kararli-24, ca22668.

## K-027: Zorunlu tırmanış yükseklikle sağlanamıyor; kancaya bağlı kapı
- Durum: KARAR VERİLDİ (lider, 13 Aralık 02:00 civarı; K-023 yetkisiyle)
- Ölçüm (oyun-testcisi): kancasız çıkılamayan duvar yok. Havada Q zinciri yerçekimini düşürüyor (17,5 karo; çift zıplamayla 25,4), duvar zıplaması hava zıplamasını yeniliyor (tek duvarda 25,6 karo); 2. bölümde tavan 14-15 karo, kanca en çok ~12 karoda. Hareket sayılarını değiştirmek yasak (K-002) ve oyunun hissini bozar.
- Seçenekler: (a) ölçütü gevşet, kanca yalnız "kolay yol" olsun; (b) geniş asit çukuru + alçak tavan (yatay süzülme ölçülmeden genişlik belirlenemiyor; ölçüm ve yeni oda riski); (c) kapıyı kancaya bağla.
- Karar: (c). Lora kancaya tutununca üst zemindeki kapı kalıcı açılır. Gerekçe: zorunluluk geometriye değil mantığa bağlı olduğu için kesin ölçülebilir; M3'ün denenmiş kapı kodunu kullanır; hareket sayılarına dokunmaz; ekibin şikâyetini ("yapmadan da devam edilebiliyor") doğrudan karşılar. Zayıflığı: usta oyuncu için kanca "tırmanış aracı" değil "anahtar" olur; çekilme yine en kolay yol olarak kalır. (b) reddedildi: ek ölçüm turu ve asit çukurunda haksız ölüm riski, bu saatte fazla.
- Ekibe not: sabah oynayınca "kancaya asınca kapı açılıyor" fikrinin oyunun diline uyup uymadığına bakın.

## K-026: Tek yazar kuralı gevşetildi (en çok iki yazar)
- Durum: KARAR VERİLDİ (liderin önerisi, ekip onayladı: "önerilerine katılıyorum"; 13 Aralık 01:40 civarı)
- Ekip işlerin uzun sürdüğünü söyledi. Ölçüm: kayıp yazımda değil, sıra beklemede ve doğrulamada.
- Karar: kodun farklı bölümlerine dokunan en çok iki uygulayıcı aynı anda çalışabilir; ikinci biten teslimden önce `main`'i kendi dalına alıp kapıları yeniden koşar. Aynı bölüme dokunan işler art arda kalır. Yalnız görsel işlerde büyük kalıcı test yazılmaz; kilit, haksız ölüm ve yeniden başlatma içeren işlerde tam test ve bağımsız inceleme sürer.
- Risk (ekibe söylendi): iki dal aynı satıra dokunursa birleştirme durur (görünür gecikme, sessiz bozulma değil). Her birleştirmeden sonra kapılar koşulur.
- Ekip uyudu ("proje sana emanet"); sabah durum raporu istedi.

## K-025: Kontrol şeması ve fare (M6)
- Durum: KARAR VERİLDİ (ekip isteği 13 Aralık 01:50 civarı; değerlendirme ve ayrıntılar liderin, K-023 yetkisiyle)
- Ekip WASD, Shift atılma, C/V/B yetenekler, sol/sağ tık hafif/ağır saldırı ve rastgele kombolar, fareyi izleyen kılıç ve kamera istedi; "değerlendirme yap ve plan yap" dedi.
- Liderin değerlendirmesi: tuş değişimi ucuz ve güvenli yapılabilir (tuş kullanımı kodda 17 yerde; eşleme katmanı, testler değişmez, eski şema geri dönüş olarak kalır). Kamera ve kol nişanı ucuz. Ağır saldırı ve rastgele kombolar yeni dövüş tasarımı; donmaya 12 saat kala en riskli kısım, en sona ve en yalın haliyle.
- Liderin seçtiği ayrıntılar (ekip belirtmedi): zıplama W ve Boşluk; Lora'yı al/fırlat E; Lora'yı çek Q (Boşluk zıplamaya gittiği için); başlık ekranında şema seçimi ve "Klasik" şemanın korunması; sol tıkta fareye dönme.
- Değişiklik (ekip, 13 Aralık 02:00 civarı): "ağır saldırı sistemini iptal et, sadece sol tık olsun, sağ tık da ateş olsun farenin olduğu yere." K3 iptal; sağ tık Ark Mermisi, yeni şemada fareye doğru (K2). Yetenekler C = Topaç, V = Hasat (liderin seçimi).
- Sıra: L1 → G-055 → K1 → L2 → K2 → L3 → küçük düzeltmeler → K4 / M4.
- K1 ayrıntı kararları (lider, 13 Aralık 01:50 civarı; keşif raporuna göre): (1) çift tıkla tam ekran yeni şemada yalnız oynanış dışında; F tuşu kalır. (2) Ara sahne ve eşya ekranında fiziksel Boşluk da ilerletir. (3) W ve Boşluk için kaynak başına basılı sayacı (birini bırakmak zıplamayı kesmesin). (4) Ok tuşları yeni şemada da çalışır; fiziksel R ve B boşa eşlenir. (5) Ek almış tuş adları ("S'ye" → "E'ye", "Boşluk'a" → "Q'ya", "sol tıka") elle yazılmış ek tablosuyla değişir; bu "yalnız tuş adı değişir" sayılır, cümleler aynı kalır; Klasik şemada metinler bayt düzeyinde eskisiyle aynı üretilmeli. (6) Klasik şema `e.key`, yeni şema `e.code`. (7) Shift'e art arda basınca Windows Yapışkan Tuşlar penceresi açılabilir; kodla engellenemez, ekibe bildirilecek. K2: oynanışta nişan imleci çizilir; mermi tek yönlü platformdan bugünkü gibi geçer.
- Beyan: istek ekibin; eşleme tablosu, ayrıntılar, uygulama ve yeni sayılar yapay zekânın; ekip henüz gözden geçirmedi.

## K-024: Bölüm ortası kontrol noktası (G-055), Plan A
- Durum: KARAR VERİLDİ (lider, 13 Aralık 01:40 civarı; K-023 yetkisiyle)
- Fizibilite (oyun-testcisi): boss yolundaki `S.bck` kalıbı genelleştirilebilir; arena bitince kontrol noktası, ölünce canlı dünya korunarak arenanın çıkışından devam. Tahmini 3 satır; prototip 1-4. bölümde hatasız.
- Karar: Plan A. Lora canı tam; Liam enerjisi kaydedilen değer, en az 70 (bölüm başıyla aynı). Kanal düşmanları (`e.m3`), mermiler ve `S.lc` temizlenir. Boss yolu (`S.bck` boss) değişmez.
- Kabul edilen sonuçlar: kontrol noktasından sonra toplanan eşya ölünce geri gelmez (canlı dünya); kontrol noktasından önce atlanmış canlı düşmanlar yerinde kalır. 5. bölümde arena olmadığı için kontrol noktası yok.
- Sıra: L1'den hemen sonra, küçük düzeltmelerden ve L2'den önce (küçük, bağımsız ve L2/L3'ün ölüm bedelini düşürüyor). Tam bağımsız inceleme var (`restart` hassas).

## K-023: Ekip uyurken karar yetkisi liderde
- Durum: KARAR VERİLDİ (ekip, 13 Aralık 01:30 civarı)
- Ekip (Egemen): "ben uyuyacağım, projeyi sabaha kadar kendin geliştirebilir misin? karar verme yetkisi sende."
- Kapsam (liderin yorumu, ekibe söylendi): sıradaki işlerin (K-020 M5, K-022 zayıflıklar, zaman kalırsa K-019 M4) tasarım ayrıntıları, yeni sayıları, sırası ve `main`'e birleştirme kararı liderde; her karar buraya yazılır. Yeni mekaniklerin kendi sayıları ayarlanabilir.
- Yetki DIŞI (ekip dönene kadar yapılmaz): hikâye ve diyalog metinlerinin değiştirilmesi; mevcut düşman/boss/Liam denge sayıları (K-002), bir düzeltme bunu zorunlu kılmadıkça; müzik dosyaları; depo görünürlüğü, itch.io, formlar; commit geçmişinin yeniden yazılması; M5/M4/K-022 dışında yeni mekanik.
- Beyan: bu saatten ekip dönene kadar verilen bütün tasarım ve uygulama kararları yapay zekânındır; ekip sabah gözden geçirecek.

## K-022: Ekip bilinen zayıflıkların da düzeltilmesini istedi
- Durum: KARAR VERİLDİ (ekip isteği 13 Aralık 01:15 civarı; kapsam ve sıra liderin)
- Ekip (Egemen): "bütün zayıf noktaları ve bulduğun zayıflık, yanlışları sıraya ekle onları da düzelt."
- Sıra (lider): süren dal → L1 (+G-044) → G-054 küçük düzeltmeler (G-040 çekiş, G-037 asit sayacı, G-045 kalp atışı sesi) → L2 → G-055 ara kontrol noktası (önce fizibilite) → L3 → M4.
- Yapılmayacaklar ve gerekçe: G-038 (Lora alt yolda ölebiliyor; çözüm denge/oda tasarımı ister), K-012 (çatala kancasız çıkış; zorunluluğu L2 sağlıyor).
- Liderin ekibe söylediği: hepsi donmaya (13:30) yetişmez; alfa saldırıları (M4) büyük olasılıkla yapılamayacak.
- Beyan: istek ekibin; hangi zayıflığın nasıl düzeltileceği, sıra ve uygulama yapay zekânın.

## K-021: G-044 (boşa Q kombo efekti) için kural
- Durum: KARAR VERİLDİ (lider, 13 Aralık 01:12 civarı)
- Soran: yardımcı lider, döngü 10 (G-044 uygulayıcısı ölçtü, kod yazmadı)
- Ölçüm (düşmansız 4'lü Q zinciri): basış anında (`startQ`) kusursuz vuruşlarda "KUSURSUZ" yazısı ve halka; kusursuz zincirde `comboFx` ("KOMBO · KUSURSUZ ZİNCİR", halka, `S.flash`, `S.slow`, `sfx.combo`, `S.combos`+1, Lora'nın kombo repliği); 4. vuruşta kıvılcım, `sfx.charge`, `S.slow`. Vuruş anında (`qHit`) 4. vuruşta `slamFx` (şok, moloz, duman), `S.flash` .12, `sfx.slam`, `S.shake` 9, kamera tepmesi; her vuruşta kesik ve kıvılcım.
- Sorun: kombo yazısı/sesi ve kusursuz zincir efektleri basış anında oynuyor; isabet ancak 0,08-0,22 sn sonra belli. Bunları isabete bağlamak için ya efektleri vuruş anına ertelemek (isabetli zincirin zamanlaması değişir; `S.slow` oyun zamanını etkiler) ya da yeni bir kural gerekiyor.
- Seçenekler: (1) Yalnız `qHit` efektleri (4. vuruşun sarsıntısı, flaşı, slam sesi, moloz) `hit>0` koşuluna bağlanır; basış anı efektleri kalır. Küçük, isabetli zincir birebir aynı. (2) (1) + `comboFx`/KUSURSUZ "zincirin önceki vuruşlarından en az biri isabet ettiyse" gösterilir (yeni kural; ilk boşa vuruşlarda kombo yok). (3) Ekiple konuşulana kadar dokunulmaz.
- Yardımcı liderin önerisi: (2). Ekibin şikâyeti "boşa Q basınca kombo efektleri" büyük olasılıkla KOMBO yazısı ve slam/sarsıntı; (1) tek başına yazıyı kaldırmaz. (2)'nin kuralı basit ve isabetli zincirde (ilk vuruş isabet ettiyse) her şey aynı kalır. M5'ten sonra yapılır.
- Liderin kararı: (2). Ekibin sözü "boşluğa Q bastığımızda kombo efektlerini kaldıralım"; KOMBO/KUSURSUZ yazısı kalırsa istek karşılanmış olmaz. Kural: zincirde o ana kadar hiçbir vuruş isabet etmediyse basış anındaki kombo/kusursuz efektleri (yazı, halka, flaş, yavaşlama, `sfx.combo`, `sfx.charge`, `S.combos` sayacı, Lora'nın kombo repliği) ve vuruş anındaki 4. vuruş efektleri (sarsıntı, flaş, slam sesi, moloz, kamera tepmesi) oynamaz. Kesik çizimi ve vuruşun kendi hareketi kalır. İsabetli zincirde (ilk vuruş isabet ettiyse) her şey birebir aynı; bu ölçülür. Bilinen sonuç: ilk vuruşu boşa, sonrakileri isabetli zincirde ilk isabete kadar kusursuz yazısı görünmez; kabul. `S.combos` sayacı bir istatistikse boşa zincirde artmaması ekip isteğiyle uyumlu. Zamanı: M5'ten sonra değil, L1 dalının ilk commit'i olarak (küçük, ekibin ilk isteği).
- Ek (lider, 13 Aralık 02:30 civarı, K-023 yetkisiyle): zincirde daha önce isabet varsa 4. vuruşun slam efektleri oynar (`hit||P.qHitN>0`); zincir bütünüyle boşaysa hiçbiri oynamaz. Neden: ilk uygulama, düşman 3. vuruşta ölünce isabetli zincirin slam efektlerini de kesiyordu; K-021'in niyeti "isabetli zincirde her şey aynı". L1 düzeltme turunda (7. kalem).

## K-020: Ekip Lora mekaniklerini yetersiz buldu; M5 iyileştirmeleri
- Durum: KARAR VERİLDİ (ekip isteği 13 Aralık 01:05 civarı; ayrıntılar liderin, ekip gözden geçirecek)
- Ekip (Egemen) M1-M3'ü oynadı: mekanikler işe yaramıyor, tünel yetersiz, açıklamalar yetersiz, tırmanma yapılmadan devam edilebiliyor; "güzelleştir ve işe yarar yap".
- Lider üç iş tanımladı (`TASARIM_YENI_MEKANIK.md` "M5"): L1 kalıcı tuş etiketleri ve ipuçlarının ölümden sonra yinelenmesi; L2 kancasız geçilemeyen tırmanış odası (2, 3, 4. bölüm); L3 tünelin uzaması ve zamanlamalı buhar püskürtücüler. Yetki sınırı M5'te yazdığı kadar açık.
- Öncelik: M5, M4'ten (alfa saldırıları) önce. Gerekçe: jüri eleştirisi Lora'nın edilgenliği ve lineerlikti; alfa saldırıları buna yanıt değil. M4 kalan zamana göre yapılır; dördü büyük olasılıkla yetişmez. Ekibe söylendi.
- Beyan: geri bildirim ve "işe yarar yap" isteği ekibin; L1-L3'ün tarifi, etiket metinleri (`S fırlat`, `Boşluk çekil`, `S Lora'yı gönder`, `← → sürün · Boşluk vazgeç`), uygulama ve sayılar yapay zekânın; ekip henüz gözden geçirmedi.
- K-012'nin sonucu (üst yola kancasız çıkılabiliyor) çatal odası için geçerli kalır; zorunluluk yeni tırmanış odasıyla sağlanır.

## K-019: Ekip dört alfaya imza saldırı istedi (M4)
- Durum: KARAR VERİLDİ (ekip, 13 Aralık 01:00 civarı)
- Ekip (Egemen) boss'lara yeni saldırı istedi. Lider kapsamı önerdi: Kuluçka'ya dokunmadan dört alfaya birer imza saldırı (koşucu sıçrama, tükürücü asit yaylımı, kalkanlı hücum, şişkin gaz halkası). Ekibin yanıtı: "dört alfaya birer imza saldırı, senin önerdiğin gibi".
- Sonuç: K-009 gibi bir istisna; yetki sınırı yalnızca `ajan/TASARIM_YENI_MEKANIK.md` "M4"te yazdığı kadar açılır. Fikir (boss'lara saldırı) ekibin; saldırıların ne olacağı yapay zekânın önerisi, ekip onayladı; uygulama ve sayılar yapay zekânın. Beyana böyle yazılır.
- Liderin çekincesi (ekibe söylendi): donmaya 12 saat kala boss dengesine dokunmak riskli; dördü yetişmeyebilir; "zevkli mi" sorusunu yalnız ekip oynayarak yanıtlar.
- Aynı gün ekibin doğrudan istediği küçük işler (yetki açık): giriş ekranı başlığının ortalanması ve alt başlık ("Bir kablo seni hayatta tutuyor.", ekibin itch metninden, ekip seçti); boşa Q'da kombo efektlerinin kaldırılması (G-044); dururken çalan yürüme sesinin düzeltilmesi (G-045); W sesinin lazere uygun yapılması (G-046).

## K-018: M3'te düşük enerjili oyuncunun haksız ölümü
- Durum: KARAR VERİLDİ (lider, 13 Aralık 00:55; ekip yokken, gözden geçirmeye açık)
- Soran: yardımcı lider, döngü 8 (ikinci bağımsız incelemenin ölçümü; K-017 (a)'nın koşulu)
- Ölçüm (8 tohum, ölüm sayısı): odaya 50 enerjiyle gelip %50 yavaş oynayan 8'de 5 ölüyor; 30 enerjiyle yavaş ya da 2 sn duraksayan 8'de 8. Durmadan sürünen 30 ve 50'de ölmüyor. Lora hiç hasar almıyor.
- Karar: `LC.dx` 210 → 300 (düşmanların kanal ağzından uzaklığı; M3'ün kendi sayısı, mevcut dengeye dokunmaz). Sonuç: 50 enerjide yavaş oyuncu ölmüyor (kalan 8-9); 70 enerjide düşman yine Liam'a ulaşıyor (1 vuruş), yani gerilim duruyor. Reddedilenler: gecikmeyi 3 sn yapmak (düşman hiç ulaşmıyor, "Liam savunmasız" kararı boşa çıkar); yalnız yürüyen düşman (yine 8'de 4 ölüm); sürünme hızını artırmak (sürünme pozunu bozuyor).
- Kabul edilen kalıntı: 30 enerjiyle gelip yavaş oynayan ya da duraksayan oyuncu her seçenekte ölüyor, çünkü ölüm düşmandan değil enerjinin tükenmesinden. Bu oyunun ana kuralı (enerji tükenir, kan gerekir) ve ekibin kararı ("Liam'ın enerjisi tükenir, oyuncu acele eder"). Çıkış yolu var: Boşluk ile vazgeçip gelen iki düşmanla dövüşmek kan verir. Ama oyuncunun bunu bilmesi gerekiyor ve ipucu bunu söylemiyor.
- Yan etki: `dx` 300 ile düşmanlar bir önceki (arena) odasının son sütunlarında doğup açık kapıdan yürüyerek geliyor; kilitlenme ölçülmedi, yok.
- Ekibe not: bu en zayıf nokta. Kanalda ölen 2. bölümü baştan oynar (K-017 a). Oynayıp ağır bulursanız seçenekler: odayı arenadan öne almak, odaya bir enerji eşyası koymak, mod sırasında tükenmeyi yavaşlatmak. Üçü de tasarım kararı; yapmadım.

## K-017: M3 uygulamasında belgede yazmayan üç seçim
- Durum: KARAR VERİLDİ (lider, 13 Aralık 00:10; ekip yokken, gözden geçirmeye açık)
- Soran: yardımcı lider, döngü 8 (G-034; dal `worktree-agent-a2eb6b964c892dcae`)
- (a) Oda sırası: kanal odası arenadan sonra (hook → fork → arena → duct → den), yani boss'tan hemen önceki oda. Brif "çataldan sonra" diyordu; `catal.mjs` çataldan hemen sonra arena beklediği için uygulayıcı arenadan sonraya koydu. Sonuç: kontrol noktası bölüm başında; kanalda ölen 2. bölümü baştan oynar; odada moda girmeden kan kaynağı yok. Öneri: kalsın (yer değiştirmek catal testini değiştirmeyi gerektirir, bu turda risk); ölümün maliyeti ekip oynayınca değerlendirilsin.
- (b) Liam vurulunca mod bitmiyor (normal hasar, mod sürer). Belge "ona vururlarsa normal hasar alır" diyor; K-016 ve brif mod bitiş listesinde "Liam hasar alıp mod bozulursa" sayıyordu. Ölçüm: normal oyunda zaten 1 vuruş alınıyor; vuruş modu bitirseydi ilk denemede geçmek çok zorlaşırdı. Öneri: kalsın; K-016'daki ifade koşul olarak okunsun.
- (c) Vazgeçip yeniden denemede canlı düşmanlar sayılıyor (birikme yok), ama öldürülenlerin yerine her denemede 2 düşman yeniden doğuyor (4 denemede 8). Kan/enerji kaynağı olarak kullanılabilir. Öneri: kalsın; her deneme enerji ve süre harcatıyor, bölüm sonu boss'a hazırlık için zararsız. İstenirse sınır (oda başına en çok N doğuş) küçük bir değişiklik.
- Liderin kararı: Üçü de kalsın. (a) Oda arenadan sonra kalır: çalışan çatal testini bu saatte değiştirmek riskli. Bedeli: kanalda ölen oyuncu 2. bölümü baştan oynar; bu yüzden M3'te haksız ölüm olmaması birleştirme koşuludur (düşük enerjiyle gelen oyuncu için de ölçülsün: giriş enerjisi 30 ve 50 ile sonuç). (b) Liam vurulunca mod bitmez; belgenin sözü bu ("normal hasar alır"), K-016'daki "mod bozulursa" ifadesi benim fazladan yazdığım bir koşuldu, geri alıyorum. (c) Yeniden denemede düşmanların yeniden doğması kalır; vazgeçip dövüşmek düşük enerjili oyuncunun kan kaynağıdır ve (a)'nın bedelini hafifletir. Sınırsız kan toplama açığı kabul: her deneme süre ve enerji harcatıyor. Ekibe not: üçü de oynanışa dokunur; özellikle (a), yani kanalda ölmenin bölümü baştan başlatması, oynayınca değerlendirilmeli.

## K-016: M3'te "Liam'ın sığmadığı kanal" nasıl kurulur
- Durum: KARAR VERİLDİ (lider, 12 Aralık 23:40; ekip yokken, gözden geçirmeye açık)
- Soran: yardımcı lider, döngü 8 (M3 brifi hazırlanırken)
- Sorun: Liam 10x30 px, Lora 14x20 px, karo 16 px. 1 karoluk kanal Lora'ya dar, 2 karoluk kanal Liam'a geniş; mevcut karo türleriyle "yalnız Lora'nın sığdığı" bir boşluk kurulamıyor.
- Karar: Kanal, yeni bir karo türüyle (ızgara/boru) kurulur: Liam, düşmanlar ve normal durumdaki Lora için katıdır; yalnızca oyuncu Lora'yı yönetirken (M3 modu) Lora için geçilebilirdir. Görsel olarak dar bir boru/ızgara çizilir; "Liam sığmaz" böyle anlatılır. Bu karo yalnızca M3 odasında kullanılır; başka hiçbir odanın şablonuna girmez.
- Belgeden bir sapma: belge "kontrol Liam'a dönünce Lora mevcut çekişle geri gelir" diyor. Lora mod bittiği anda ızgara karosunun içindeyse katı karoya gömülü kalır (G-027'nin kapattığı hata sınıfı). Bu yüzden mod bitince (vana açıldığında, vazgeçildiğinde, Liam hasar alıp mod bozulursa, ölümde) Lora önce kanala girdiği noktaya (kanal ağzı, kaydedilmiş boş konum) alınır; oradan sonrası mevcut kurallarla sürer. Geri dönüşün görseli (hızlı geri sürünme ya da kısa bir kıvılcımla yer değiştirme) uygulayıcının seçimi; koşul, Lora'nın hiçbir karede katı karoda kalmaması ve bunun kalıcı testte ölçülmesi.
- Gerekçe: Ekibin kararı "Lora dar kanalda yönetilir, Liam savunmasızdır"; kanalın çarpışma olarak nasıl kurulduğu uygulama ayrıntısı. Seçilen yol mevcut fizik sayılarına ve öbür bölümlere dokunmuyor. Kanalı Liam'ın erişemeyeceği bir yere koymak (seçenek b) fırlatma isabetine bağlı olurdu ve M1'deki dar zamanlama sorununu yineleyebilirdi.

## K-015: K-014'ün ikinci yarısı çıkış penceresini daraltıyor
- Durum: KARAR VERİLDİ (lider, 12 Aralık 23:30; ekip yokken, gözden geçirmeye açık)
- Soran: yardımcı lider, döngü 8 (G-036 uygulayıcısı; dal `worktree-agent-a6b9e21f8f99e81c0`, `7683b4c`)
- Soru: K-014'ün bayat tuş kısmı uygulandı (`hookPull`'da `P.jumpBuf=0`; çekilişten 1-6 kare önce basılan zıplama artık bitişte kendiliğinden zıplatmıyor; pencereler main ile kare kare aynı). "Çekiliş sırasında basılan zıplama yutulmaz, bitişte tamponla çalışır" kısmı uygulanmadı: bitişte hava zıplama hakkı yenilendiği için bağlanan zıplama bir sonraki karede vy=-375 koyuyor, oysa çekilişin çıkış hızı daha yüksek (M1 -405, M2 H1 -440). Yani zıplama yukarı hızı düşürüyor ve tek hava zıplama hakkını harcıyor. İki yorum ölçüldü: (A) tampon çekilişte azalır, son 6 karede basılan sayılır: M2 U1 penceresi 44→38, 54→48 kare. (B) çekilişte basılan her zıplama saklanır (lafza daha yakın): M2 U1 44→27; Up'ı Boşlukla birlikte basıp tutan oyuncu ("zıpla + çek") M1 çıkıntısına da M2 U1'e de hiç çıkamıyor (29→0, 54→0).
- Seçenekler: (1) Bayat tuş silme kalsın, ikinci yarı geri alınsın: çekiliş sırasında basılan zıplama main'deki gibi yutulur. (2) Yeni kural (a): bağlanan zıplama vy > -375 olunca, yani yukarı hızı artıracağı anda çalışır. (3) Yeni kural (b): bağlanan zıplama vy=min(vy,-375) uygular (hızı düşürmez, hakkı harcar). (2) ve (3) ölçülmedi.
- Yardımcı liderin önerisi: (1). K-014'ün amacı erken basan oyuncunun düşmemesiydi; ölçüm, çekiliş sırasında basılan tuşu bitişte çalıştırmanın tam tersini yaptığını gösteriyor. Bayat tuşun silinmesi asıl hatayı (kendiliğinden zıplama, çıkış hızını ezme) kapatıyor. (2) ve (3) yeni kural ve ölçüm ister; M3'ün 11:00 sınırı varken değmez. Ekip oynayıp isterse sonra (2) denenebilir.
- Liderin kararı: (1). K-014'ün ikinci yarısını geri alıyorum; varsayımım yanlıştı. "Erken basılan zıplama çekiliş sonunda çalışırsa çıkış kolaylaşır" diye düşünmüştüm; ölçüm tersini gösterdi: çekilişin çıkış hızı zıplamadan yüksek, bağlanan zıplama oyuncuyu yavaşlatıyor ve tek hava hakkını harcıyor, pencere daralıyor (44→27 kare), "zıpla + çek" yapan oyuncu hiç çıkamıyor. Kalan: çekiliş başlarken bayat tuş silinir (asıl hata buydu). Çekiliş sırasında basılan zıplama `main`'deki gibi yutulur. M1'de iki tarayıcı denemesinde çıkıntının kaçırılmasını bu açıklamıyor; neden hâlâ bilinmiyor, ekip oynayınca bakılmalı. (2) ve (3) ölçülmedi; ekip isterse sonra denenir.

## K-014: Çekiliş sırasında basılan zıplama (G-036)
- Durum: KARAR VERİLDİ (lider, 12 Aralık 22:35; ekip yokken, gözden geçirmeye açık)
- Bağlam: G-036'da iki yön vardı; kullanıcıya sormuştum, yanıt gelmedi ve kullanıcı yönetimi lidere bıraktı. K-013 bu kararı M2 için gerekli kıldı.
- Karar: Kanca çekilişi sırasında basılan zıplama yutulmaz; çekiliş bitince oyunun mevcut zıplama tamponuyla (`jumpBuf`, mevcut süre) çalışır. Çekiliş başlamadan önce basılmış bayat tuş çekiliş başlarken silinir (kendiliğinden zıplama olmaz). Yeni sayı yok: mevcut tampon süresi kullanılır. Yalnızca kanca çekilişini etkiler; yerdeki, havadaki ve mevcut Lora çekişindeki zıplama davranışı değişmez.
- Gerekçe: Oyunun kendi zıplama tamponu zaten "erken basılan tuş sayılır" kuralını uyguluyor; çekiliş bu kuralın işlemediği tek yer. M1'de iki ayrı tarayıcı denemesinde çıkıntı kaçırıldı, M2'nin üst yolu da çekiliş sonrası zıplama istiyor. Yutulan tuş oyuncuya hata gibi görünür.
- Uygulama: G-033 `main`'e girdikten hemen sonra, ayrı küçük dal (G-036). Kalıcı testte: çekilişin her karesinde basılan zıplama için sonuç; bayat tuşun silindiği; M1 çıkıntısına ve M2 üst platformuna çıkış penceresinin önce/sonra genişliği.
- Ekibe not: bu bir his kararı. Oynayıp beğenmezseniz tek satırla geri alınır.

## K-012: M2 üst yoluna kancasız çıkış geometriyle kapatılamıyor
- Durum: KARAR VERİLDİ (lider, 12 Aralık 22:05; ekip yokken, gözden geçirmeye açık)
- Soran: yardımcı lider, döngü 7 (G-033 uygulayıcısı DUR koşulunda durdu; kod yazılmadı, dal `worktree-agent-a09f177b355390cb5` boş)
- Soru: Belge "üst yola kancasız çıkılamaz" diyor; lider K-011 9'dan sonra Q zinciri ve maxAir 2'nin de kapatılmasını istedi. Uygulayıcının ölçümü (1. bölüm açık gök, zeminden kancasız en çok yükselme): Q'suz maxAir 1: 138 px; Q'suz maxAir 2: 198 px; Q zinciri maxAir 1: 255 px; Q zinciri maxAir 2: 367 px; tek duvarda Q'suz duvar sekmesi + çift zıplama: 409 px ve sınır görünmüyor. Oda iç yüksekliği 224-240 px (zemin y=272, tavan y=32/48); Q zinciri tavana kadar çıkarıyor. "Üstten düşen alt yola iner" kuralı bir açıklık gerektiriyor ve aynı sütundan alttan tırmanılabiliyor; dar pencere (2 karo, 32 px; Liam 30 px) bile Q ile girildi. Asit her karede yukarı itiyor (vy -380), içinden hasar alarak geçilebiliyor. Q fiziği, maxAir ve bölüm yüksekliği (22 satır) yetki dışı ya da büyük iş.
- Seçenekler: (a) K-011 9 gibi kabul: üst yola çift zıplama, duvar sekmesi ve Q'suz maxAir 1 ile çıkılamaz; Q zinciri ve maxAir 2 ölçülür, testte bilgi satırı; üst yol yalnız tek yönlü (`=`) platformlardan, yanında duvar yok. (b) Girişi imkânsız değil pahalı yapmak (ör. asit şeridi), tasarım kararı. (c) Bölüm yüksekliğini artırmak (kamera, şablonlar, öbür bölümlerin üretimi etkilenir). (d) 2. bölümde Q'nun havada tutmasını ya da maxAir'i sınırlamak (mekanik ve sayı değişikliği, yasak).
- Yardımcı liderin önerisi: (a), bir ekle: üst yolun tabanı Q'suz maxAir 2 erişiminin (198 px) payla üstünde olsun (ör. zeminden en az 208 px, taban y≤64; tavan y=32 ile Liam'ın 30 px boyu sığar); böylece açık kalan tek yol Q zinciri olur, bu da usta oyuncunun bulacağı bir yol. Uygulayıcı bu yükseklikte kancayla çıkılabildiğini ölçmeli; çıkılamıyorsa (a) eksiz. Gerekçe: K-009'un amacı yol seçimi ve "kancayla kolay"; Q zinciri mevcut fizik, değiştirmek yetki dışı. Belge cümlesi ("kancasız çıkılamaz") G-035'in M2 turunda ölçüme uydurulmalı. Uygulayıcının tek duvar bulgusu (duvar sekmesi + çift zıplamayla sınırsız tırmanma gibi) mevcut davranış; ayrıca bilgi.
- Liderin kararı: (a). Döngü 7 yönergesinde koyduğum koşul ("Q zinciri ve maxAir 2 ile de çıkılamasın") ölçümlere göre bu oda yüksekliğinde sağlanamıyor; koşulu geri alıyorum. Zorunlu olan: üst yola çift zıplama, duvar sekmesi ve Q'suz maxAir 1 ile çıkılamaz; kancayla rahat çıkılır. Q zinciri ve maxAir 2 denemeleri ölçülür ve testte bilgi satırı olarak raporlanır. Yardımcı liderin eki (taban zeminden ≥208 px) zorunlu değil, tercih: yalnızca üst yolda en az 48 px baş boşluğu kalıyorsa ve kanca rotası rahat oynanıyorsa uygulanır. 32 px boşlukta (Liam 30 px) yürümek ve kancaya fırlatmak oynanışı bozar; oynanabilirlik, usta oyuncunun kısayolunu kapatmaktan önce gelir. Üst yol tek yönlü platformlardan, yanında tırmanılacak duvar olmadan kurulur. Gerekçe: ekibin kararı "üst yol güvenli ama kansız, alt yol kanlı" seçimidir; Q zinciriyle üste çıkan oyuncu da aynı seçimi yapmış olur (kansız yolu seçer), yalnızca kancayı kullanmadan. Seçimin kendisi bozulmuyor. (b), (c), (d) reddedildi: yeni tasarım kararı, büyük iş ya da yasak sayı değişikliği. Belge cümlesi G-035'in M2 turunda ölçüme uydurulur. Ekibe not: kancayı gerçekten zorunlu kılmak isterseniz bu bir tasarım kararıdır (ör. bölüm yüksekliği ya da Q'nun havada kullanımına sınır); söylerseniz yapılır.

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
