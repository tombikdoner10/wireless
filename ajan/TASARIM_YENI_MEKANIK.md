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

## M4: Alfalara imza saldırı (ekip isteği ve onayı, 13 Aralık 01:00 civarı)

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

## M5: Lora mekaniklerini işe yarar kılma (ekip geri bildirimi, 13 Aralık 01:05 civarı)

Ekip üç mekaniği oynadı ve şunu söyledi: "Lora için getirdiğimiz mekanikler oyunda pek işe yaramıyor; güzelleştir ve işe yarar yap. Tünel kısmı yetersiz. Açıklamalar yetersiz. Lora ile tırmanma yapılmadan da devam edilebiliyor." Ayrıntıları lider belirledi (ekip "güzelleştir" dedi); ekip gözden geçirecek. Bu bölüm M4'ten ÖNCE yapılır (jüri eleştirisi Lora hakkındaydı).

Sıra ve işler (her biri ayrı dal, biri `main`'e girmeden öbürü başlamaz):

**L1. Açıklamalar (en önce; en ucuz ve en çok işe yarayan).**
- Bağlama duyarlı tuş etiketi: oyuncu bir mekaniği kullanabilecek durumdayken ilgili nesnenin yanında küçük, kalıcı bir etiket çizilir (bir kez değil, her seferinde; tutorial bitince kaybolmaz). Etiketler yalnızca tuş adı ve tek fiil:
  - Kanca menzilinde, Lora sırtta: kancanın yanında `S fırlat`. Lora kancada asılı: Liam'ın yanında `Boşluk çekil`.
  - Kanal ağzında, kapı kapalı: ağzın yanında `S Lora'yı gönder`. Lora kanalda: ekranın altında `← → sürün · Boşluk vazgeç`.
- Oda ipuçları (M1, M2, M3 cümleleri) ölümden sonra o odaya yeniden girildiğinde yeniden gösterilir (yalnız bu üç ipucu; öbür ipuçlarının davranışı değişmez).
- M3 vanası ve kapısı arasındaki bağ görünür olsun: vana açılınca kapıya giden kısa bir ışık/kıvılcım izi (metin yok).
- Yeni cümle yazılmaz; yukarıdaki etiketler dışında metin eklenmez. Etiketleri lider yazdı, ekip gözden geçirecek.

**L2. Tırmanma zorunlu olsun.**
- 2. bölümde, vitrin kanca odasından sonra yeni bir "tırmanış" odası: ilerlemek için aşılması gereken, kancasız hiçbir yolla (Q zinciri, çift zıplama yükseltmesi, atılma, duvar zıplaması dahil) çıkılamayan bir yükseklik; tepesinde kanca. Ölçüm: kancasız 5.000+ denemede 0 çıkış.
- Affedici olmalı: çekiliş bittiğinde Liam ek tuş gerekmeden üst zemine konar (kanca duvarın tepesinin üstünde/ötesinde durur). Özensiz zamanlamalı botla (rastgele ±0,3 sn) 20 denemenin en az 19'u ilk çekilişte üstte bitmeli. Düşen oyuncu aşağıdan yeniden deneyebilmeli; Lora her zaman geri alınabilmeli; kilit olmamalı (Lora yukarıda Liam aşağıda, tersi, enerji az).
- Odada düşman yok (öğrenme odası); oda kısa.
- Aynı oda 3. ve 4. bölümde de birer kez üretilir (mekanik bir kez görülüp unutulmasın). 3-4. bölümde odanın dibinde o bölümün tehlikesi olabilir (ör. asit); bu ikinci adım, ilk dalda şart değil.
- Vitrin odası ve çatal odası olduğu gibi kalır.

**L2 DEĞİŞİKLİĞİ (K-027, 13 Aralık 02:00 civarı): zorunluluk yükseklikle değil, kancaya bağlı kapıyla sağlanır.** Ölçüm: oyunda kancasız çıkılamayan yükseklik yok (havada Q zinciri ve duvar zıplaması tavana kadar çıkarıyor; mevcut hareket sayıları değişmez). Yeni kural:
- Tırmanış odasında üst zeminde kapalı bir kapı vardır; kapı yalnızca **Lora odanın kancasına tutunduğunda** kalıcı açılır (kanca kapıya bağlı bir kol gibi; M3 kapısıyla aynı kapı mantığı). Kancadan kapıya giden görünür bir hat/ışık izi bağı gösterir (L1'deki vana izi gibi; metin yok).
- Oda yine tırmanış olarak kurulur: yüksek bir çıkıntı, tepesinde kanca; doğal yol Lora'yı kancaya fırlatıp çekilmek. Ustaca kancasız tırmanan oyuncu da kapıyı açmak için Lora'yı kancaya asmak zorundadır.
- Ölçüt: Lora kancaya tutunmadan kapıdan geçmenin hiçbir yolu yok (M3 kapı ölçümleri gibi); Lora tutununca kapı açık kalır (Lora bırakılsa da); kilit yok: Lora üstte/altta, Liam üstte/altta bütün birleşimlerde ikisi de kapının ötesine geçebiliyor; özensiz botla fırlatma en geç 3 denemede tutunuyor; çekiliş sonunda Liam ek tuşsuz üst zemine konuyor (20'de en az 19).
- Kontrol noktası/yeniden başlatma: kapı durumu M3 kapısıyla aynı kurala uyar.
- "Kancasız 5.000 denemede 0 çıkış" ölçütü kaldırıldı.

**L3. Tünel zenginleşsin.**
- Kanal uzar (yaklaşık 1,5 katı) ve içine iki buhar püskürtücü konur: düzenli aralıkla açılıp kapanır (açılmadan önce görünür uyarı, mevcut `sfx.steam`). Açık buhara giren Lora hasar almaz, püskürtücünün gerisine itilir (zaman kaybı; Liam'ın enerjisi tükenirken). Oyuncu geçişi zamanlar: bulmaca artık "sağa bas" değil.
- K-018 ölçümleri yeni uzunlukla yinelenir: gerçekçi akışta (ağza ~80 enerjiyle gelen) ortalama oyuncu ölmemeli; 50 enerjide %50 yavaş oyuncu ölmemeli. Gerekirse `LC` sayıları (düşman gecikmesi/uzaklığı) ayarlanır.
- G-041 (Lora ağzın soluna geçemez) korunur.

Ortak: mevcut denge sayıları ve hikâye/diyalog metinleri değişmez; yeni sayılar `ONERILER.md`'ye; her iş için kalıcı test, bağımsız inceleme, tarayıcı denetimi.

## M6: Kontrol şeması ve fare (ekip isteği, 13 Aralık 01:50 civarı)

Ekip: "ok tuşları yerine WASD, dash Shift, skiller C V B; sol tık hafif saldırı (3-4 adımlı, rastgele gelen 2-3 kombo), sağ tık ağır saldırı (1-2 kombo); kılıç ve kol fareyi takip etsin; fare hareket ettikçe kamera yumuşakça onunla kaysın." Değerlendirme, sıra ve ayrıntılar liderin (K-025); ekip sabah gözden geçirecek.

İlke: oyunun iç eylemleri ve mevcut testler değişmez. Yeni şema bir **eşleme katmanı**dır: fiziksel tuş/fare → mevcut iç kod. Eski şema ("Klasik") tek sabitle geri gelir ve başlık ekranından seçilebilir.

**K1. Tuş eşlemesi ve fare düğmeleri (önce bu).**
| Yeni | İç eylem (eski tuş) |
|---|---|
| A / D | yürü (← →) |
| W ya da Boşluk | zıpla (↑) |
| S | ince platformdan in (↓) |
| Sol tık | dövüş kombosu (Q) |
| Shift | Faz Atılımı (E) |
| Sağ tık | Ark Mermisi (W); K2'den sonra fareye doğru |
| C / V | Lora Topacı (R) / Kan Hasadı (A) |
| E | Lora'yı al / fırlat / kanala gönder (S) |
| Q | Lora'yı çek / kancaya çekil / kanalda vazgeç (Boşluk) |
| Enter | değişmez |
- Kanalda Lora A / D ile sürünür. Tarayıcının sağ tık menüsü oyun alanında kapatılır.
- Ekranda tuş adı geçen bütün metinler (ipuçları, eğitim, yükseltme kartları, L1 etiketleri, ölüm/duraklatma ekranı) tuş adını şemadan alır; cümlelerin kendisi değişmez, yalnız tuş adı değişir. Kalıcı test: iki şemada da hiçbir metinde yanlış tuş adı yok.
- Başlık ekranında şema seçimi: `Kontroller: Fare + WASD` / `Klasik`; varsayılan yeni şema. Seçim oturum boyunca kalır.
- Testler iç kodlarla çalışmaya devam eder; ek test: yeni şemada her fiziksel girdi doğru iç eylemi tetikliyor, Klasik şema eskisiyle birebir.

**K2. Fare nişanı (görsel) ve kamera.**
- Kamera: fare ekran merkezinden uzaklaştıkça görüş o yöne yumuşakça kayar (en çok ~60 px yatay, ~35 px dikey; sabitler ayarlanabilir). Kanal modu ve ara sahnelerde kapalı. Fare oyun alanı dışındaysa etki sıfıra döner.
- Kol ve kılıç: Liam'ın silah kolu boştayken ve yürürken fareye doğru döner (yalnız çizim). Saldırı animasyonları kendi hareketini korur.
- Yön: sol tıkla saldırırken Liam farenin olduğu tarafa döner (yalnız yeni şemada). Hasar, menzil ve süreler değişmez.

**K3. İPTAL (ekip, 13 Aralık 02:00 civarı): ağır saldırı yapılmaz.** Onun yerine: **sağ tık = ateş (Ark Mermisi), farenin olduğu yere doğru.**
- K1'de: sağ tık Ark Mermisi'ni tetikler (iç eylem eski W); yetenek açılmadan önce bir şey yapmaz. Yetenek tuşları buna göre: C = Lora Topacı (R), V = Kan Hasadı (A); B boş.
- K2'de: yeni şemada mermi Liam'dan fareye doğru çıkar (serbest açı). Hasar, hız, bekleme süresi, enerji kazancı kuralı ve delme/çarpma davranışı değişmez; yalnız yön. Liam atış anında farenin tarafına döner. Klasik şemada mermi eskisi gibi yatay gider.
- Ölçülecek: yukarı/aşağı atış duvar ve zeminde doğru sönüyor; arena kapısı/duvar ardındaki düşmana vurmuyor; boss dövüşlerinde önce/sonra (nişanlı atış uçan/yüksekteki hedefleri kolaylaştırır; belirgin kolaylaşma varsa raporlanır, sayıya dokunulmaz).

**K4. Hafif kombo çeşitleri.** Mevcut dört vuruşluk zincirin 2-3 görsel çeşidi (kesik yönleri/sırası); zincir başında rastgele seçilir. Hasar, süre ve "kusursuz" zamanlaması her çeşitte aynı. En son yapılır; yetişmezse bırakılır.

Yetişmeyen adım dalında kalır. K1 ve K2 girmeden K3/K4'e başlanmaz.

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
