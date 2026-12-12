# Yeni mekanikler: tasarım belgesi

**Kaynak:** Jüri, 12 Aralık akşamı oyuna baktı ve iki şey söyledi: oyun fazla lineer; Lora ile de bir şeyler yapılabilmeli (örnek olarak kollarıyla sallanma). Ekip buna karşılık üç mekanik eklemeye karar verdi ve aşağıdaki tasarım seçimlerini yaptı (K-009). Ekip fikir aşamasında lider yapay zekâya danıştı; seçenekleri lider sundu, seçimleri ekip yaptı.

Bu belge bağlayıcıdır. Ajanlar burada yazanı uygular, fazlasını değil. Burada yazmayan bir tasarım sorusu çıkarsa uygulayıcı durur, yardımcı lider `KARARLAR.md`'ye yazar.

## Ekibin kararları

| Konu | Karar |
|---|---|
| Hangi mekanikler | M1 Lora tutunur ve Liam ona çekilir; M2 2. bölümde çatallanan yol; M3 oyuncu kısa süre Lora'yı yönetir |
| M1: Lora nereye tutunur | Yalnızca işaretli kancalara |
| M1: Liam nasıl hareket eder | Boşluk ile Lora'ya doğru çekilir (sarkaç yok) |
| M2: yolların farkı | Üst yol güvenli ama kansız; alt yol dövüşlü ve bol kanlı. Ek ödül ya da metin yok |
| M3: kapsam | Lora dar kanalda yönetilirken Liam savunmasızdır |

## Sıra ve güvenlik

1. Sıra: M1 → M2 → M3. Her biri ayrı dal, ayrı inceleme, ayrı tarayıcı denetimi. Bir sonraki, önceki `main`'e girmeden başlamaz.
2. `yedek-mekaniksiz` etiketi, yeni mekanikler girmeden önceki son sürümdür. Bir mekanik bozuk çıkarsa geri dönülecek yer orasıdır.
3. **M3 kesme saati (liderin güvenlik kuralı):** M1 ve M2, 13 Aralık 09:00'a kadar `main`'de değilse M3'e başlanmaz.
4. Kod donması (13:30) bu mekanikler için de geçerlidir. Donmada yarım olan mekanik `main`'e girmez.
5. Mevcut bölümlerin (1, 3, 4, 5) akışı ve mevcut yeteneklerin davranışı değişmez. Yeni mekanikler yalnızca 2. bölümde zorunlu hale gelir.
6. Mevcut tuşlar yeni anlam kazanabilir (aşağıda yazıldığı kadar); yeni tuş atanmaz.

## M1: Kanca, tutunma ve çekilme

**Oyuncu ne yapar:** Lora'yı sırtına alır (S), kancaya doğru fırlatır (S). Lora kancaya kollarıyla tutunur. Oyuncu Boşluk'a basar; bu kez Lora ona değil, o Lora'ya çekilir ve hızını koruyarak fırlar. Böylece zıplayarak ulaşamayacağı yere çıkar.

**Kurallar:**
- Kanca, oda şablonunda yeni bir işarettir (`H`); karo değil, nesnedir (`L.hooks`). Çarpışması yoktur. Tavana ya da tavandan sarkan boruya asılı, uzaktan seçilebilen bir halka olarak çizilir; Lora menzildeyken hafifçe parlar.
- Tutunma: fırlatılmış (`Kr.thrown`) ya da topaçtan fırlatılmış Lora bir kancanın tutunma yarıçapına girerse tutunur (`Kr.anchor`). Sürüklenen ya da çekilen Lora tutunmaz.
- Tutunurken Lora yerinde asılı durur; hasar alabilir (mevcut `hurtLora`). Kolları kancaya uzanır (mevcut IK kolları kullanılır).
- Boşluk, Lora tutunuyorken: Liam kancaya doğru çekilir. Kancaya varınca ya da kısa bir süre dolunca çekiş biter; Liam o anki hızıyla serbest kalır ve havada zıplama hakkı yenilenir. Çekiş sırasında Liam hasar vermez. Çekişin bekleme süresi mevcut `pullCd`'dir.
- Bırakma: (a) S'ye basılınca, (b) kablo gerilince (mevcut `updCable` çekişi Lora'yı kancadan koparır ve Liam'ın peşinden sürükler), (c) Lora hasar alıp sersemlerse, (d) bölüm yeniden yüklenince. Bıraktıktan sonra aynı kancaya kısa süre yeniden tutunmaz.
- Lora tutunuyorken Liam kablo boyundan uzağa gidemez (mevcut kural); zorlarsa (b) çalışır.
- Kontrol noktası: `Kr.anchor` kaydedilmez; dönüşte Lora yerde başlar.
- G-027'nin `loraYerles` kuralı geçerlidir: Lora katı karonun içine yerleştirilmez.

**Sayılar:** Tutunma yarıçapı, çekiş hızı, çekiş süresi, bırakma sonrası bekleme. Ekip değer vermedi; uygulayıcı mevcut değerlere yaslanarak seçer (çekiş hızı için mevcut `P.pullSp`), seçtiği değerleri raporlar, yardımcı lider `ONERILER.md`'ye "ekip ayarlayabilir" notuyla yazar. Mevcut hiçbir sayı değişmez.

**Öğretme:** 2. bölümde bir vitrin odası: çift zıplama ve duvardan sekmeyle çıkılamayan bir çıkıntı, üstünde tek kanca. Oda ipucu olarak kısa bir işlev cümlesi gösterir (aşağıda "Metinler").

## M2: Çatallanan yol (2. bölüm)

- 2. bölüme yeni bir oda: girişten sonra yol ikiye ayrılır, odanın sonunda birleşir.
- **Üst yol:** kancalarla geçilir (M1). Düşman yok ya da çok az; kan kazanılmaz, enerji tükenmeye devam eder.
- **Alt yol:** zemin seviyesinde, kalabalık düşman grubu (arena kapısı yok); bol kan.
- İki yol da tek başına geçilebilir olmalı: üst yola kancasız çıkılamaz, alt yoldan kanca kullanmadan geçilir. Oyuncu hiçbir noktada geri dönülemez biçimde sıkışmaz; üst yoldan düşen alt yola iner ve devam eder.
- Oda `mir` (ayna) ile çevrilmez; vitrin odasından sonra gelir.
- Düşman türleri ve sayıları mevcut bölüm kurallarına uyar (`stagePick`, bölümde izinli türler).

## M3: Oyuncu Lora'yı yönetir (2. bölüm, tek yer)

**Oyuncu ne yapar:** Yolu bir kapı keser. Yanında Liam'ın sığmadığı dar bir kanal ağzı vardır. Oyuncu Lora'yı kanal ağzına getirir ve S'ye basar; kontrol Lora'ya geçer. Lora kollarıyla sürünerek kanalın sonundaki vanaya ulaşır; vana kapıyı açar. Kontrol Liam'a döner, Lora mevcut çekişle geri gelir.

**Kurallar:**
- Lora yalnızca ← → ile sürünür (mevcut sürünme animasyonu). Zıplamaz, saldırmaz.
- Kamera Lora'yı izler.
- Kanalın uzunluğu kablo boyunu aşabilir; Lora yönetilirken kablo sınırı askıdadır, kablo çizilmeye devam eder.
- **Liam savunmasızdır:** hareket etmez, saldırmaz. Enerjisi normal hızda tükenir. Kontrol Lora'ya geçtikten kısa süre sonra Liam'a doğru düşman gelir; ona vururlarsa normal hasar alır. Liam'ın enerjisi biterse normal ölüm ve kontrol noktası.
- Vazgeçme: Boşluk ile kontrol hemen Liam'a döner ve Lora geri çekilir; kapı kapalı kalır, yeniden denenebilir.
- Vanaya ulaşılınca kapı kalıcı açılır; durum kontrol noktasına kaydedilir.
- Ölümden sonra bölüm baştan yüklendiğinde bulmaca sıfırdan kurulur.
- Bu durum için ayrı bir mod bayrağı kullanılır; duraklatma, ölüm, ara sahne ve odak kaybıyla etkileşimi açıkça ele alınır.

**Sayılar:** Lora'nın sürünme hızı, düşmanların gelme gecikmesi ve sayısı. M1'deki kural geçerli: uygulayıcı seçer, raporlanır, ekip ayarlayabilir.

## M4: Alfalara imza saldırı (ekip isteği ve onayı, 13 Aralık 01:40)

Ekip: "bosslara skiller ekleyelim, mekaniği biraz zevkli olsun." Lider dört alfaya birer imza saldırı önerdi, ekip "senin önerdiğin gibi" diye onayladı. Kuluçka'ya (5. bölüm) dokunulmaz.

Ortak kurallar (bağlayıcı):
- Her saldırı önceden belli olur: en az 0,6 sn hazırlık (duruş, renk/halka, mevcut `sfx.tele`), sonra saldırı. Hazırlığı gören oyuncu hasarsız kaçabilmeli; bu botla ölçülür.
- Alfanın mevcut davranışı, canı (`GIANT`), hasar çarpanları ve kükremesi değişmez. İmza saldırı araya girer: bekleme süresiyle (öneri 5-7 sn) tekrarlanır, sersemleme ve kükreme sırasında başlamaz.
- Saldırının hasarı alfanın kendi vuruş hasarını geçmez (yeni sayı; mevcut sayılar değişmez). Yeni sayılar tek bir tabloda (`SIG`) durur ve `ONERILER.md`'ye yazılır.
- Yeni metin yok (ekranda yalnızca mevcut türden kısa uyarı yazısı gerekiyorsa lidere sorulur). Yeni ses yok; mevcut `sfx` kullanılır.
- Sıra: koşucu (1. bölüm) → tükürücü (2) → kalkanlı (3) → şişkin (4). Biri `main`'e girmeden öbürüne başlanmaz. Donmaya (13:30) yetişmeyen alfa olduğu gibi kalır; son saldırının `main`'e giriş sınırı 12:00.

Saldırılar:
1. **Alfa Koşucu, uzun sıçrama:** eğilip hazırlanır, Liam'ın o anki yerine yay çizerek sıçrar; indiği yerde kısa bir an açık kalır (oyuncuya vuruş fırsatı). Hazırlık sırasında yer değiştiren oyuncu ıskalatır.
2. **Alfa Tükürücü, asit yaylımı:** yukarı doğru birkaç asit damlası atar; damlalar düştüğü yerde kısa süre duran birikinti bırakır (mevcut asit/birikinti hasar kuralları). Düşeceği yerler düşmeden önce yerde işaretlenir.
3. **Alfa Kalkanlı, hücum:** geri çekilip hazırlanır, düz bir hat boyunca koşar; duvara ya da arena kapısına çarparsa sersemler ve arkası açılır. Üstünden atlanabilir ya da atılmayla geçilebilir.
4. **Alfa Şişkin, gaz halkası:** şişer, sonra yerden genişleyen bir halka salar; halka üstünden zıplanarak geçilir. Mevcut patlama davranışı değişmez.
- Lora: imza saldırıların Lora'ya hasarı mevcut kurallara uyar (düşman vuruşu Lora'ya ne yapıyorsa o); Lora'yı tek vuruşta öldürecek bir şey olmaz.

## Metinler (ekip onayladı, 12 Aralık)

Oyundaki her yazı ekibin kararıdır. Yeni mekaniklerin çalışması için en az şu üç ipucu cümlesi gerekir. Cümleleri lider yer tutucu olarak yazdı; **ekip 12 Aralık'ta bu haliyle kalmasını onayladı.** Aynen kullanılır:

| Yer | Metin |
|---|---|
| M1 vitrin odası | "Kancayı görüyor musun? Beni ona fırlat (S), sonra Boşluk ile kendini bana çek." |
| M2 çatal girişi | "Yukarısı sessiz ama kan yok. Aşağısı kalabalık." |
| M3 kanal ağzı | "Sen sığmazsın. Beni kanala bırak (S); vanayı ben açarım. Çabuk ol, sen savunmasız kalacaksın." |

Başka yeni diyalog, ara sahne ya da hikâye metni eklenmez. Mevcut metinler değişmez.

## Belgeler

Her mekanik `main`'e girdiğinde aynı döngüde: GDD (mekanikler, bölüm yapısı, tema bağlantısı), README ve itch sayfası (kontroller), `AI_KULLANIM_BEYANI.md` (fikir: jüri geri bildirimi ve ekip; seçenekleri yapay zekâ sundu, seçimi ekip yaptı; uygulama ve seçilen ilk sayı değerleri yapay zekâ).

## Test

- Her mekanik için `araclar/test/` altında kalıcı senaryo: tutunma ve çekilme, bırakma yolları, kontrol noktası dönüşü, çatal odasının iki yolunun da geçilebilirliği, M3'ün başarı/vazgeçme/ölüm yolları.
- Mevcut dört kapı değişmeden geçmeli.
- Her mekanik birleştirilmeden önce yardımcı lider tarayıcıda gerçek çizimle bakar ve ekran görüntüsü alır.
- Otomatik testler oynanış hissini ölçmez. Bu mekanikleri ekibin oynayıp onaylaması gerekir.
