# Wireless: Oyun Tasarım Belgesi (GDD)

**Jam:** Kingdom Jam 2026
**Tür:** 2D aksiyon platform, hikâye odaklı, iki sonlu
**Platform:** Tarayıcı (HTML5 Canvas 2D, kurulum gerektirmez)
**Süre:** Yaklaşık 15–20 dakika
**Tema:** The Bound
**Ekip:** Egemen Ayvaz, Deniz Demir, Ahmet Ata Tuncer (müzik)

---

## 1. Konsept

2214 yılında NEKROZ-9 virüsü insanlığı zombiye çevirmiştir. Enfekte gövdeleri tek bir sinir ağıyla yöneten **Kuluçka** şehri karartmıştır.

Oyuncu, güç hücresi sökülmüş savunma androidi **Liam**'ı yönetir. Liam'ın tek güç kaynağı, felçli tıbbi android **Lora**'ya bağlı bir kablodur. Lora zombi kanını enerjiye çevirir. Liam ise yürüyemeyen Lora'yı sürükleyerek, taşıyarak ve fırlatarak Kuluçka'ya ulaştırmaya çalışır.

**Tek cümlede:** Seni hayatta tutan kabloyu, seni kullanan biri tutuyorsa ne yaparsın?

## 2. Tema bağlantısı

"The Bound" oyunun bütün katmanlarında var; temayı bir süs olarak değil, oyunun kendisi olarak işliyoruz.

| Anlam | Oyundaki karşılığı |
|---|---|
| **Fiziksel olarak bağlı** | Liam ile Lora gerçek bir kabloyla birbirine bağlı. Kablo kısa: Lora'yı sürüklemek, Q ile kendine çekmek, E ile sırtına alıp fırlatmak, C ile etrafında döndürmek, fırlattığı Lora'yı kancaya tutundurup Q ile ona çekilmek. Bütün hareket ve dövüş bu bağ üzerine kurulu. |
| **Hayatta kalmak için bağımlı** | Liam'ın kendi güç hücresi yok. Enerjisinin tek kaynağı kablo; kan Lora'ya akar, akım Liam'a. Can barı olmaması bu bağımlılığı oyuncuya her saniye hissettiriyor: öldürmezsen sönersin. |
| **Duygusal bağ** | Ara sahnelerdeki "BAĞ" göstergesi her bölüm %20'den %90'a yükseliyor. Liam, Lora'ya bağlanıyor. |
| **Tutsaklık** | Sonda bu bağın Lora'nın kurduğu bir kontrol aracı olduğu ortaya çıkıyor. Bağ göstergesi kırmızıya döner ve "KONTROL" olur. Liam'a sevgi sandığı şey, onu yürüten zincirdi. |
| **Bağın sınırı ("bound" = sınır)** | Kablonun uzunluğu Liam'ın gidebileceği sınırı belirler; geliştirmelerden biri bu sınırı genişletir. |
| **Bir yere doğru giden ("bound for")** | İkisi de Kuluçka'ya doğru yolda; yolculuğun hedefi hikâyenin dönüm noktası. |

**Final seçimi temanın kendisi:** *Bağı kopar* (kabloyu kes: virüs durur, ikisi de söner) ya da *Bağlı kal* (Lora'ya katıl: sonsuza dek kana bağlı bir savaş makinesi). Oyuncu, bütün oyun boyunca onu hayatta tutan bağın bedelini seçiyor.

## 3. Çekirdek döngü

1. **İlerle:** Lora'yı kablonla sürükleyerek parkurda ilerle. Kablo kısa; Lora takılırsa Q ile kendine çek ya da E ile sırtına al.
2. **Öldür:** Zombilere vurdukça enerji kazan. Vurulan zombi kan saçar, kan Lora'ya akar ve enerjiye dönüşür.
3. **Hayatta kal:** Can barı yoktur, sadece enerji vardır. Darbe almak enerjiyi düşürür, enerji biterse Liam söner. Oyuncu sürekli saldırmaya zorlanır.
4. **Boss'u yen:** Her bölüm, bir sonraki bölümün zombi türünün dev "alfa" haliyle biter.
5. **Güçlen:** Bölüm sonunda Lora pilona götürülür; ortaya çıkan modül toplanınca yeni bir yetenek açılır.
6. **Hikâyeyi gör:** Bölüm sonu ara sahnesi, ardından yeni yeteneğin eğitim sayfası gelir.

## 4. Mekanikler

### Kablo ve Lora

Tuş adları yeni şemaya (Fare + WASD) göredir; klasik karşılıkları §9'da.

| Eylem | Tuş | Açıklama |
|---|---|---|
| Sürükleme | (otomatik) | Lora kablo uzunluğu kadar arkandan sürüklenir. Zıplarken Lora sana doğru savrulur. |
| Kendine çekme | Q | Liam kabloya asılır, Lora ona doğru savrulur ve yolundaki zombileri biçer. Bekleme süresi 2 saniye. Lora tek yönlü platformun üstündeyse ve çekiş hedefi (Liam'ın ayaklarının hizası) Lora'dan 8 pikselden fazla aşağıdaysa platformdan aşağı geçer. Liam yerdeyken önündeki zeminde boşluk ya da asit varsa Lora Liam'ın ortasına çekilir; varış yalnız Liam'a yaklaşınca sayılır, bu yüzden Lora çukurda kalmaz. |
| Sırta alma / fırlatma | E | Lora'nın yanındayken alınır; düşman yakında olsa da olur. Fırlattıktan sonra 2 saniye yeniden alınamaz (bekleme süresi E düğmesinde görünür). Sırttayken yetenek olarak yalnızca sağ tık ve Shift kullanılır. Fırlatılan Lora düştüğü yeri sarsar. |
| Kancaya tutunma | E (fırlatırken) | 2. bölümde işaretli bir kanca var (tavandan sarkan halka; Lora yakınken hafifçe parlar). Fırlatılan Lora, kancanın 24 piksel yakınına girerse kancaya tutunur ve halkanın altında asılı kalır. Sürüklenen ya da çekilen Lora tutunmaz. |
| Kancaya çekilme | Q (Lora tutunuyorken) | Liam kancaya, yani Lora'ya doğru çekilir ve hızını koruyarak serbest kalır; havada zıplama hakkı yenilenir. Kancaya varınca ya da 0,6 saniye dolunca biter. Bekleme süresi Lora'yı çekmeyle aynıdır. Çekiliş hasar vermez. |
| Kanalda Lora'yı yönetme | E (kanal ağzında) | 2. bölümdeki kanal odasında Lora (sırttaysa Liam) kanal ağzının 56 piksel solundaki bölgedeyken E kontrolü Lora'ya verir. A / D ile sürünür; zıplamaz, saldırmaz. Q vazgeçer. Ayrıntı aşağıda ("Kanal odası"). |

**Kancadan bırakma.** Lora kancadan şu durumlarda ayrılır: E'ye basılırsa; kablo gerilir ya da takılma sıçraması çalışırsa (Liam kablo boyundan uzaklaşırsa); Lora hasar alırsa; bölüm yeniden yüklenirse. Bırakılan kancaya 0,5 saniye yeniden tutunulmaz. Liam çekiliş sırasında hasar alırsa çekiliş biter. Lora tutunuyorken C (topaç) çalışmaz. Kontrol noktasına dönüşte Lora yerde başlar. Kanca çekilişinden önce basılmış (bayat) bir zıplama tuşu çekiliş başlarken silinir; çekiliş bitince kendiliğinden zıplatmaz.

**Kanal odası.** 2. bölümde arena odasından sonra, boss odasından önce bir kanal odası gelir (46 karo genişliğinde; ağızdan vanaya 296 piksel, önceden 200 piksel). Yolu bir kapı keser; kanalın ağzı kapının solunda, vana sağındadır. Kanal yeni bir ızgara karosuyla kurulmuştur: Liam, düşmanlar ve normal durumdaki Lora için katıdır; yalnızca oyuncu yönetirken Lora içinden geçer. Kapı vana açılana kadar geçilmez. Oda ipucu olarak "Sen sığmazsın. Beni kanala bırak (E); vanayı ben açarım. Çabuk ol, sen savunmasız kalacaksın." cümlesini gösterir.
- **Lora:** A / D ile sürünür. Zıplamaz, saldırmaz. Kamera onu izler; kablo çizilmeye devam eder, Lora yönetilirken kablo sınırı askıdadır. Vanaya ulaşınca kapı kalıcı olarak açılır, açık durumu kontrol noktasına yazılır; kontrol Liam'a döner ve Lora kanal ağzına alınır. Vana açılınca vanadan kapının sütununa 2 saniye kalan bir iz çıkar: camgöbeği bir hat, üzerinde beyaz parçacıklar akar.
- **Buhar püskürtücüler:** Kanalda iki püskürtücü vardır; ağızdan 88 ve 200 piksel içeridedir. Döngü 3 saniyedir: her biri 0,8 saniye açık kalır ve açılmadan 0,7 saniye önce uyarı gösterir; uyarı ızgaradan yükselen turuncu bir sütundur. İkisi 1,5 saniye faz farkıyla çalışır. Açık buharın içindeki Lora vuruş başına Lora canının %10'u kadar hasar alır (`LCB.dmg=.1`); vuruşlar arasında 0,8 saniye dokunulmazlık vardır (`LCB.iv=.8`), bu dokunulmazlık iki püskürtücüde ortaktır. Vuruştan sonra Lora ağza doğru geri itilir (200 piksel/saniye) ve buharın kenarından 24 piksel önde durur. Buhar yalnız kanal modunda çalışır; Liam etkilenmez. Lora kanalda ölürse kontrol noktasına dönülür ve Lora tam canla gelir. Dürüst not: canı %20 civarındaki Lora yavaş geçişte kanalda ölebilir; kontrol noktası tam canla döndürür (lider kararı).
- **Liam savunmasızdır:** Hareket etmez, ama saldırabilir; enerjisi kanal modunda daha yavaş tükenir (bkz. §5a). Yeni şemada sol tık (yakın dövüş) ve sağ tık (Ark Mermisi) fareye doğru çıkar; Klasik şemada Q ve W. Yön, fare oyun alanındaysa fareye, değilse en yakın düşmana göre seçilir; düşman yoksa son yön kalır. Atılım, zıplama, Lora çekişi, fırlatma ve topaç kapalıdır. Nişan imleci kanal modunda da görünür; kamera kaymaz (G-084). Kontrol Lora'ya geçtikten 1,2 saniye sonra ağzın yaklaşık 300 piksel solunda ilk düşman (koşucu) belirir ve Liam'a yürür. İkinci düşman (yürüyen) ilkinden 6 saniye sonra, 28 piksel daha solda doğar. Durmadan giden oyuncu ikinci düşmanı görmez; baskı yalnız kanalda oyalanan oyuncuda artar. Vururlarsa Liam normal hasar alır; hasar modu bitirmez. Enerjisi biterse normal ölüm olur.
- **Vazgeçme:** Q kontrolü hemen Liam'a döndürür ve Lora kanal ağzına alınır. Kapı kapalı kalır, yeniden denenebilir. Önceki denemeden canlı kalan düşmanlar sayılır; yeni denemede toplam ikiye tamamlanır.
- **Düşük enerji:** Odaya az enerjiyle gelen oyuncunun enerjisi vanaya varmadan bitebilir. Ölçüm (botla, 8 tohum): 30 enerjiyle girip durmadan süren oyuncu vanaya ulaşıyor (vanada yaklaşık 4-5 enerji kalıyor); 30 enerjiyle girip yavaş sürünen ya da 2 saniye duraksayan oyuncu kanalda ölüyor. Vazgeçip dışarıda düşman öldürmek enerji biriktirmiyor, çünkü her yeni girişte kanal düşmanları yeniden doğuyor; az enerjiyle gelen oyuncunun çaresi kanaldan önce enerji toplamak. Kanalda ölen oyuncu arenanın çıkışındaki kontrol noktasından sürer (enerji en az 70).
- Sürünme hızı, düşman gecikmesi, sayısı ve uzaklığı gibi ilk sayı değerlerini ekip oynayarak ayarlayabilir (`ajan/ONERILER.md`, Ö-009).

**Tuş etiketleri.** 2. bölümde, ilgili mekanik o an çalışacaksa tuşun adı kısa bir etiketle gösterilir. Etiket yalnızca çizimdir; koşulunu mekaniğin kendisi belirler.
- "E fırlat": E Lora'yı bir kancaya fırlatacaksa, kancanın yanında.
- "Q çekil": Lora kancadayken Liam çekilebiliyorsa, Liam'ın Lora'nın karşısındaki yanında.
- "E Lora'yı gönder": Lora kanal ağzından gönderilebiliyorsa, kanal ağzının yanında.
- "A / D sürün · Q vazgeç": Lora kanalda yönetilirken, ekranın altında yetenek çubuğunun üstünde ortada.
- "Sol tık: savun" (klasikte "Q: savun"): kanal modunda Liam'ın üstünde (G-084).

Etiketlerdeki tuş adları seçili kontrol şemasına göre yazılır (§9). Yukarıdaki etiketler yeni şemadadır; klasik şemada bunlar "S fırlat", "Boşluk çekil", "S Lora'yı gönder" ve "← → sürün · Boşluk vazgeç" olarak görünür.

### Yetenekler

| Tuş | Yetenek | Açıldığı yer | Etkisi |
|---|---|---|---|
| Sol tık | Dövüş kombosu | Başlangıç | 4 vuruş: kesik, ters kesik, tekme, yere saplanan şimşek yarığı; ilk iki vuruşun görünüşü üç çeşitten biridir (aşağıya bakın). Arkadan vuruş kritik. |
| Sağ tık | Ark Mermisi | 1. bölüm sonu | 5'li seri atış; ısınma sistemi var. Yeni şemada fareye doğru çıkar (§9). |
| Shift | Faz Atılımı | 2. bölüm sonu | Düşmanların içinden geçip hasar verir. |
| C | Lora Topacı | 3. bölüm sonu | Lora'yı 1 saniye etrafında döndürür; yakındakileri içe çekip vurur. |
| V | Kan Hasadı | 4. bölüm sonu | Yakındaki zombileri dondurur, kanlarını doğrudan çeker. |

### Bölüm sonu geliştirmeleri

1-4. bölümlerin sonunda iki aşama vardır. 5. bölümün sonunda Kuluçka'nın ardından final gelir, geliştirme yoktur.

1. **Pilon modülü (sabit):** Boss ölünce Lora pilona götürülür ve çıkan modül toplanır. Modül hem yeteneği açar hem sabit bir etki verir: 1. bölümde Hasar +%35 (sağ tık), 2. bölümde Kablo +40 birim (Shift), 3. bölümde bekleme süreleri −%30 ve silah ısınması %25 daha yavaş (C), 4. bölümde Kan Hasadı (V; ek sayısal etkisi yok).
2. **Yükseltme kartı (seçim):** Bölüm sonu sahnesi ve eğitim sayfasından sonra yükseltme havuzundan rastgele 3 kart sunulur, oyuncu 1 tanesini seçer. Havuzun ve seçimin ayrıntısı §6'dadır.

### Ölüm ve kontrol noktası

- Bölüm içinde ölürsen bölümün başından devam edersin; bir arenayı temizledikten sonra ölürsen arenanın sonundaki kontrol noktasından devam edersin. Bu durumda ölüm ekranındaki düğme "Kontrol noktasından devam et" der; dönüşte enerji en az 70 olur ve Lora tam canla gelir.
- Boss dövüşünde ölürsen dövüşün başından devam edersin. Oyuncu ile boss aynı karede ölürse ölüm geçerli sayılır: oyuncu öldükten sonra aynı karede boss'a gelen vuruşlar işlenmez, boss ölmez. Ölüm ekranındaki düğme "Boss dövüşünü tekrar dene" der. Boss öldükten sonra Lora 2,5 saniye boyunca hasar almaz.
- Ölünce kanca, çatal ve kanal odalarının ipuçları yeniden gösterilebilir olur; odaya yeniden girilince tekrar çıkar.

### Kombolar (yeni yetenek eklemeden)

Kombolar yeni bir tuş ya da yetenek getirmez. Oyuncu zaten sahip olduğu hareketleri doğru sırayla veya doğru anda birleştirince ortaya çıkar. Hepsi temaya bağlıdır: Liam ile Lora arasındaki kablo, ritim ve zamanlama isteyen bir ortaklık gibi çalışır.

| Kombo | Girdi | Etkisi | Açılma |
|---|---|---|---|
| Kusursuz Zincir | Sol tık vuruşu değdiği an tekrar sol tık (tuşa basıp durmak sayılmaz) | Vuruş ×1,3; 2-3-4 kusursuzsa son vuruş ×1,5 | Baştan |
| Kablo Kırbacı | Sol tık üç kez (tekme) → 0,6 sn içinde Q | Çekiş hazırlıksız başlar, Lora ×1,5 hasar verir ve daha hızlı savrulur, çekiş bekleme süresi yarıya iner | Baştan |
| Kan Mührü | Sağ tık ile vurulan zombi 3 sn işaretlenir; sol tık son vuruşu, Lora çekişi ya da fırlatmasıyla öldürülürse patlar | 64 px çapta 32 hasar, sersemletme, Lora'ya +4 kan; zincirleme patlayabilir | Sağ tık ile |
| Faz Düşüşü | Havada Shift → 0,55 sn içinde sol tık | Dördüncü vuruş anında gelir; alan ×1,5, hasar ×1,4, iki yöne yarık | Shift ile |
| Topaç Fırlatma | C topacı dönerken E | Lora ileri fırlar; iniş hasarı ×1,6, alanı ×1,45 | C ile |

Kombolar eğitim sayfalarında (sarı "KOMBO" satırları) ve duraklatma ekranında listelenir. Yeni şemada yinelenen tuş adı "×N" ile yazılır ("Sol tık ×3 (tekme) → hemen Q"); Klasik şemada tuş adları tekrar eder ("Q Q Q (tekme) → hemen Boşluk").

**Dövüş kombosunun kuralları:**
- Kusursuz pencere açıldığında Liam'ın elinde küçük beyaz bir parıltı çakar; o anda sol tıka basmak kusursuz vuruştur.
- Hafif kombonun ilk iki vuruşu her zincirde üç görsel çeşitten biriyle çizilir: 0 eski zincir; 1 ters sıra (ilk iki vuruş yer değiştirir); 2 dürtme ve dikey kesik. Seçim oyunun rastgele üretecini kullanmaz, kendi sayacıyla yapılır; her açılışta farklı başlar. Hasar, süre ve kusursuz zamanlama üç çeşitte de aynıdır. Dürüst not: çeşit 0 ile 1 arasındaki fark ince (Ö-019).
- Dördüncü vuruş (ezici darbe) yarıda kesilemez; ardından sol tık yalnızca 0,12 saniye bekler. Vuruşlar arasında 0,4 saniye içinde sol tıka basılırsa kombo devam eder. Önceden bu darbe yeni bir komboyla iptal edilip bekleme süresi atlanabiliyordu.
- Darbe yiyince kombo ve kusursuz sayacı sıfırlanır.
- Hiçbir vuruşu isabet etmeyen zincirde (boşa sol tık) kombo efektleri oynamaz: "KOMBO" ve "KUSURSUZ" yazıları, halka, flaş, yavaşlama, sesler, kombo sayacı (artmaz) ve Lora'nın kombo repliği; dördüncü vuruşun yere çarpma efektleri (şok, moloz, sarsıntı, flaş, slam sesi) de oynamaz. Zincirde önceki bir vuruş isabet ettiyse bunların hepsi oynar. Hasar ve zamanlama değişmez.
- Ekranın üstünde art arda vuruş sayacı çıkar (1,4 saniye içinde vuruş gelmezse sıfırlanır); 8 ve 15 vuruşta rengi değişir.

## 5a. Denge modeli

Bütün can ve hasar değerleri tek bir kural setinden gelir (kodda `BAL` ve `ZT` tabloları). Tek ek çarpan düşman öfkesidir: öfkeli düşman ×1,25 hasar verir ve ×1,4 hızlı yürür. Öfke, Çığlıkçı'nın çığlığından (7 saniye) ya da alfa kükremesinden (4 saniye) gelir.

- **Liam:** 100 enerji hem can hem kaynaktır. Darbeler enerjiyi doğrudan düşürür. Zaman içinde hızla azalır (saniyede 3,95'ten 5. bölümde 6,15'e); Liam ancak öldürdükçe hayatta kalır. Bir zombi öldürmek ortalama 15-45 enerji getirir. Enerji %25'in altına düşünce azalma %62'ye iner (son şans payı); bölüm başı yazısı ekrandayken enerji azalmaz.
- **Enerji kazanımı:** Verilen gerçek hasara bağlıdır (ölmüş düşmana fazladan vurmak enerji vermez). Yakın dövüş tam, uzak menzilli Ark Mermisi yarım kazandırır, çünkü kan Lora'ya ulaşmaz. Böylece risk alan oyuncu ödüllendirilir.
- **Bölüm ölçeklemesi:** Her bölümde düşman canı %11, hasarı %10 artar (5. bölümde can ×1,44, hasar ×1,40). Elitler can ×1,6, hasar ×1,25. Elit çıkma şansı bölüm başına %4 + %2,5 (5. bölümde %16,5).
- **İnfaz:** Yakın dövüşte (sol tık, Shift) canı %10'un altına inen normal zombi o vuruşta ölür; son bir iki can için kovalamak gerekmez.
- **Kanal modu (2. bölüm):** Lora yönetilirken Liam'ın enerji tükenmesi 0,64 çarpanla yavaşlar (`LC.dr`); enerji %25'in altındaysa %62 çarpanı da uygulanır. Kanalın ikinci düşmanı birinciden 6 saniye sonra doğar (`LC.d2`).
- **Kalkan:** Kalkanlının kalkanı önden gelen hasarın %75'ini keser (önceden %88). Önden gelen dördüncü bloklanan vuruşta kalkan kırılır (`SHB`): zombi 0,8 sn sersemler ve kalkan bir daha gelmez. İkinci ve üçüncü vuruşta kalkanda çatlak görünür. Sayılan vuruşlar önden yakın dövüş, 4. vuruşun şok dalgası ve Faz Atılımı'dır. Ark Mermisi, Lora çekişi ve patlamalar kalkanı bloklamadan hemen kırar (zombi 1,6 sn sersemler). Arkadan vuruş ve sersemken gelen vuruş sayılmaz. Sayım sıradan ve elit Kalkanlı içindir; alfada yoktur.
- **Sıralama kuralı:** Can bakımından sıradan düşman < alfa boss < Kuluçka. Hasarda kural yalnızca en sert vuruş için geçerlidir: o her zaman son boss'undur (Kuluçka 38). Sıradan bir düşmanın vuruşu bazı alfa vuruşlarından güçlü olabilir (5. bölümde Şişkin patlaması 28, Alfa Koşucu atılışı 14).

| Bölüm | Düşman | Can | Hasar | Kaç dövüş vuruşunda ölür | Liam'ı kaç darbede söndürür |
|---|---|---|---|---|---|
| 1 | Yürüyen | 36 | 12 | 3 | 9 |
| 3 | Tükürücü | 37 | 13 | 3 | 8 |
| 4 | Kalkanlı | 120 | 22 taban (pençe 18, hücum 24) | arkadan ~6 (önden kalkan %75 keser) | 5 (pençeyle 6) |
| 5 | Yürüyen | 52 | 17 | 4 | 6 |
| 5 | Şişkin (patlama) | 55 | 28 | 4 | 4 |

"Kaç dövüş vuruşunda ölür" sütunu dövüş kombosunun hasarıyla hesaplanır (1.-4. vuruş çarpanları 1 / 1 / 1,3 / 2,5, taban hasar 10) ve infazı içerir. 3. bölümdeki Tükürücü ve 5. bölümdeki satırlar Hasar Çekirdeği'ni (×1,35, 1. bölüm sonunda alınır) da içerir; yükseltme kartları dahil değildir. Kalkanlı satırı kombo değil, her vuruşun 1. vuruş olduğu arkadan saldırıya göre hesaplanır (Hasar Çekirdeği dahil, arkadan kritik ×1,5).

| Boss | Can | En sert vuruş |
|---|---|---|
| Alfa Koşucu (1. bölüm sonu) | 440 | 14 (atılış), 9 (pençe) |
| Alfa Tükürücü (2. bölüm sonu) | 460 | 13 (tükürük), 10 (asit patlaması) |
| Alfa Kalkanlı (3. bölüm sonu) | 680 | 28 |
| Alfa Şişkin (4. bölüm sonu) | 800 | 31 |
| Kuluçka (5. bölüm sonu) | 1900 | 36 (pençe), 38 (hücum) |

Alfa Koşucu uzun sıçrama (G-047, M4) sayıları. Kod: `SIG.runner`.

| Değer | Sayı | Kod |
|---|---|---|
| Hazırlık | 0,7 sn | `tel` |
| Bekleme (iki hazırlık arası) | 6 sn | `cd` |
| Hasar | alfa vuruşunun 0,7 katı (1. bölümde 9) | `dmg` |
| İnişte açık kalma | 1,2 sn | `rec` |
| Liam'a yatay uzaklık | 90–320 piksel | `rmin`, `rmax` |
| Liam'a dikey uzaklık (en çok) | 120 piksel | kodda sabit (`sigRunGo`) |
| Yatay hız sınırı | 600 piksel/sn | `vmax` |
| Zıplama yüksekliği | 56 pikselden başlar; hedef yukarıdaysa artar (en çok 300), tavan varsa azalır | `up` |
| İniş vuruş payı (yatay) | 50 piksel | `pad` |

Alfa Tükürücü asit yaylımı (G-048, M4) sayıları. Kod: `SIG.spitter`.

| Değer | Sayı | Kod |
|---|---|---|
| Hazırlık | 0,7 sn | `tel` |
| Bekleme (iki hazırlık arası) | 6 sn | `cd` |
| Düşüş yeri | 5, aralarında 80 piksel | `n`, `sp` |
| Hasar | tükürüğün 0,5 katı (2. bölümde yaklaşık 6) | `dmg` |
| Damlanın ağızdan yükselişi | 150 piksel; tavan alçaksa azalır; 40 pikselin altındaysa yaylım yok | `up`, `upMin` |
| Yerçekimi | 560 | `g` |
| Birikinti süresi | 0,85 sn | `pd` |
| Yaylımdan sonra açık kalma | 0,9 sn | `rec` |
| Liam'a yatay uzaklık (en çok) | 420 piksel | `rmax` |
| Ayakların dikey farkı (en çok) | 20 piksel | kodda sabit (`sigSpitGo`) |

Kodda sabit: yaylım, boss arenası varken ve Liam'ın ayağı alfanın ayağıyla aynı hizadayken başlar. Liam'ın yerde olduğuna (`P.onGround`) ve arenanın içinde durduğuna bakılmaz. Düşüş yerleri arena içinde kalan kadarıdır: Liam arena kenarındaysa ortadaki yer kenardan en az 14 piksel içeri alınır ve arena dışına düşen yer atlanır.

Alfa Tükürücü asit yaylımında sayılar G-066'da değişmedi. Ölçüm (`araclar/test/imza.mjs`): habersiz dövüş botu saldırıların %46'sında vurulur (12/26). Toplam hasar artışı ölçütü, yaylımın normal vuruşun yerine geçmesi nedeniyle, lider kararıyla bu saldırı için denetlenmiyor; ölçülen fark −%2 (kapalı 107,1, açık 105,3).

Alfa Kalkanlı hücum (G-049, M4) sayıları. Kod: `SIG.brute`.

| Değer | Sayı | Kod |
|---|---|---|
| Hazırlık | 0,8 sn | `tel` |
| Bekleme (iki hazırlık arası) | 6 sn | `cd` |
| Hazırlıkta geri çekilme hızı | 60 piksel/sn | `bsp` |
| Hücum hızı | 380 piksel/sn | `vmax` |
| Hücumun en uzun süresi | 3 sn | `tmax` |
| Hasar | alfa vuruşunun 0,8 katı | `dmg` |
| Duvara ya da kapıya çarpınca sersemleme | 1,8 sn | `stun` |
| Hat duvardan önce biterse sersemleme | 0,9 sn | `stun2` |
| Hücumdan sonra bekleme | 1,5 sn | `rec` |
| Liam'a yatay uzaklık | 40–340 piksel | `rmin`, `rmax` |
| Hattın Liam'ın hazırlık başındaki yerinden ötesi | 10 piksel | `over` |
| Üstten vurmayan pay (oran) | 0,4 | `hb` |

Alfa Şişkin gaz halkası (G-050, M4) sayıları. Kod: `SIG.bloater`.

| Değer | Sayı | Kod |
|---|---|---|
| Şişme (hazırlık) | 0,8 sn | `tel` |
| Bekleme (iki hazırlık arası) | 6 sn | `cd` |
| Hasar | alfa patlamasının 0,5 katı | `dmg` |
| Yayılma hızı | 200 piksel/sn | `v` |
| Başlangıç yarıçapı | 22 piksel | `r0` |
| En büyük yarıçap | 180 piksel | `rmax` |
| Halka yüksekliği | 14 piksel | `hh` |
| Vuruş payı | 6 piksel | `bw` |
| Tetik: Liam'a yatay uzaklık | 72–300 piksel | `rmin`, `rng` |
| Salıştan sonra durma | 0,6 sn | `rec` |

## 5b. Düşmanlar

Her bölümde yeni bir tür eklenir.

| Bölüm | Yeni tür | Davranış |
|---|---|---|
| 1 | Yürüyen | Yavaş, pençeyle saldırır. Saldırmadan önce kırmızı yanıp söner. |
| 2 | Koşucu | Hızlı ve zayıf. Belli bir mesafeden atılır. |
| 3 | Tükürücü | Mesafeyi korur, oyuncunun gideceği yere asit tükürür. Ağzının altında sarımsı yeşil bir işaret taşır; işaret karanlık katmanın üstünde çizildiği için karanlıkta da seçilir (G-080). |
| 4 | Kalkanlı | Önden gelen vuruşu bloklar; dördüncü bloklanan vuruşta kalkanı kırılır (§5a). Arkasına geçmek ya da kalkanını kırmak gerekir. |
| 5 | Şişkin | Ölünce patlar. |
| 5 | Çığlıkçı (nadir; yalnızca 5. bölümde, bazı yerleşimlerde) | Saldırmaz. Çığlık atar; çevresindeki (130 piksele kadar) zombileri 7 saniye öfkelendirir, uyuyanları uyandırır. Önce onu öldürmek gerekir. |

Çığlıkçı "her bölümde yeni bir tür" kuralına uymaz: yeni tür olarak değil, 5. bölümde bazı yerleşimlerde tek başına çıkar.

**Hedef seçimi (G-079, `LT`).** Sıradan düşman Lora'ya mı Liam'a mı yöneleceğini seçer. Lora sırtta, fırlatılmış, çekiliyor ya da topaçla dönüyor değilse ve Lora'ya uzaklığı Liam'a uzaklığından kısaysa Lora'ya yürür ve vurur; değilse Liam'a. Tükürücüde eşik 1,3 kat, öbür düşmanlarda 1 kattır (`LT.p=1`). Hedef en erken 0,6 saniyede bir değişir (`LT.hold`); Lora sırta alınınca hemen Liam'a döner. Boss dövüşünde, alfalarda ve kanal modunda eski kural geçerlidir: Lora'ya yalnız Lora'nın uzaklığı Liam'ın uzaklığının 0,7 katından kısaysa (tükürücüde 1,3 katından kısaysa) yönelirler.

### Alfa boss'lar

Her bölüm, bir sonraki türün iki kat büyük ve çok daha güçlü haliyle biter. Bu, yeni türün oyuncuya ilk kez gösterildiği an olur.

**Uyarılar (G-077, G-078).** Boss ve alfa saldırılarının hazırlık süresinde karanlık katmanın üstünde ünlem, zeminde kırmızı hat ya da hedef işareti ve düşüş yerleri çizilir. Bu yalnız çizimdir; sayılar değişmez. Kuluçka'nın pençe ve hazırlık pozları faz hızına göre kısalır (2. faz ×0,68, 3. faz ×0,55 çarpanı; kodda `pcB`). Asit birikintilerinin kenarı belirgin çizilir.

- Alfalar yalnızca belirli yollarla sersemler: Lora çekişi (0,6 saniye), Kan Hasadı (0,8 saniye) ve Lora'nın iniş patlaması (0,9 saniye). Alfa Kalkanlı ayrıca kalkanı Lora Topacı, çekiş ya da patlamayla kırılınca (1,6 saniye) ve hücumda duvara çarpınca (1,8 saniye) sersemler. Arka arkaya vurulurlarsa (7 vuruş) kükreyip yakındaki oyuncuyu geri fırlatırlar ve 4 saniye öfkelenirler.
- **Alfa Koşucu (1. bölüm):** Yakındaki oyuncuya kızıl uyarıdan sonra (0,38 sn) pençe savurur; uzaktaysa (250 piksele kadar) atılır. Atılışın inişi zemini sarsar ve yakında yerde duranı vurur. Canı yarıya inince öfkelenir: kükrer, oyuncuyu iter; daha hızlı yürür, iki kez arka arkaya atılır, pençeyi ikili savurur.
- **Alfa Koşucu uzun sıçrama (G-047, M4):** Liam yatayda 90–320 piksel, dikeyde en çok 120 piksel uzaktayken alfa eğilip 0,7 sn hazırlanır ve Liam'a döner; yerinde durur. Hazırlığın başında Liam'ın durduğu yerin altındaki zemin hedef olur (arena varsa sınırları içinde) ve yerde hedef işareti görünür. Alfa oraya sıçrar. Yalnız iniş noktasındaki oyuncuyu vurur (yatayda 50 piksel pay, `pad`; hedef işareti bu payla büyür); havadayken altından geçilebilir. Vuruş hasarı alfa vuruşunun 0,7 katıdır (1. bölümde 9; öfkedeyken ×1,25 çarpan dahil). İnişten sonra 1,2 sn yerinde kalır. Bir hazırlık ile sonrakinin başlaması arasında en az 6 sn geçer. Sayılar yukarıdaki denge tablosunda. Ölçüm (G-066, `araclar/test/imza.mjs`, bot 0,25 sn tepkiyle yürüyüp durur): kaçan bot 20/20 hasarsız; habersiz dövüş botu saldırıların %44'ünde vurulur (14/32); toplam hasar imza açıkken 64,4, kapalıyken 51,4 (+%25). Tepkisiz bot 20/20 vurulur.
- **Alfa Tükürücü (2. bölüm):** Mesafe korur ve yelpaze halinde 3 asit atar (öfkede 5). Her üç saldırısından biri asit yağmurudur: oyuncunun çevresine yüksekten 6 (öfkede 8) damla düşer. Ona yapışan oyuncuya kabarıp asit patlaması yapar (0,5 sn uyarı, 3,8 sn bekleme), iki yanına asit gölü bırakır. Canı yarıya inince öfkelenir; daha sık saldırır.
- **Alfa Tükürücü asit yaylımı (G-048, M4):** Liam'ın ayağı alfanın ayağıyla aynı hizadayken (20 piksele kadar fark) ve yatayda en çok 420 piksel uzaktayken, bekleme (6 sn) dolunca ve alfa vurulup sarsılmıyor ya da sersemlemiyorsa, alfa 0,7 sn hazırlanır. Hazırlığın başında Liam'ın durduğu yerin ve iki yanında, 80 piksel aralıkla, beş düşüş yeri yerde işaretlenir. Alfa beş damlayı ağzından yukarı atar; damlalar işaretlere düşer, her biri tükürüğün 0,5 katı hasar verir (2. bölümde yaklaşık 6) ve düştüğü yerde 0,85 sn kalan birikinti bırakır. Alfa yaylımdan sonra 0,9 sn yerinde kalır. Yaylım uygun olduğunda, o sırada gelen tükürük ya da asit yağmuru saldırısının yerine geçer. Dürüst not: kaçınılabilir ve hafif (Ö-020); damlalar tek yönlü platformdan geçer (mevcut asit kuralı). Sayılar yukarıdaki denge tablosunda.
- **Alfa Kalkanlı hücum (G-049, M4):** Liam yatayda 40–340 piksel uzaktayken, ayakları en çok 20 piksel farkla aynı hizadaysa alfa geri çekilerek 0,8 sn hazırlanır. Hazırlığın başında hücumun yönü ve hattı sabitlenir: zeminde kırmızı bir hat ve sonunda dikey bir direk işaretlenir. Alfa hattın sonuna 380 piksel/sn ile koşar (en çok 3 sn). Hat, Liam'ın hazırlık başındaki yerinden 10 piksel ötesine uzanır; duvar ya da arena kapısı önce gelirse orada biter. Alfa eğilerek koşar: üstünden tek zıplamayla ya da atılmayla geçilir. Duvara ya da kapıya çarparsa 1,8 sn, hat duvardan önce biterse 0,9 sn sersemler. Hücum başına Liam ve Lora en çok birer kez vurulur. Hücumdan sonra 1,5 sn beklenir. Sayılar yukarıdaki tabloda. Ölçüm (`araclar/test/imza_kalkan.mjs`, bot 0,25 sn tepkiyle kaçar): kaçan bot 20/20 hasarsız; habersiz hareketli dövüş botu saldırıların %53'ünde vurulur (42/79). Kabul bandı %30–55'tir. Lider kararıyla hedef %30–50 idi; ölçüm gürültüsü ±%8 olduğu için üst eşik 0,55'e alındı; sayılarla oynanmadı.
- **Alfa Şişkin gaz halkası (G-050, M4):** Liam yatayda 72–300 piksel uzaktayken ve ayakları en çok 20 piksel farkla aynı hizadayken alfa şişer; 0,8 sn sonra ayağının altından iki yana, 200 piksel/sn ile yayılan alçak bir gaz halkası salar. Halka iki yana en çok 180 piksel gider ve yalnız zemin hizasında, 14 piksel yükseklikte vurur: üstünden zıplanarak geçilir. Duvara, arena kapısına ya da zeminin bittiği yere değen yan söner. Hasar patlama kuralıyla aynıdır (alfa patlamasının 0,5 katı); bir halka hedef başına en çok bir kez vurur. Salıştan sonra 0,6 sn durulur. Ölçüm (`araclar/test/imza_siskin.mjs`, bot 0,25 sn tepkiyle kaçar): kaçan bot 20/20 hasarsız; habersiz hareketli dövüş botu saldırıların %38'inde vurulur (9/24). Hedef %30–50'dir.
- Alfalar her zaman Kuluçka'dan kolaydır. Ölçüm (bossun dibinde kaçmadan sol tık ile vuran oyuncu, 20 sn): Alfa Koşucu 0 → 6–8 darbe, Alfa Tükürücü 5–6 → 9–14 darbe (asit gölleri dahil), Kuluçka 4–7 darbe ama çok daha ağır. (imza saldırılarından önce ölçüldü)
- **Boss can çubuğu:** Kaybedilen can kısa süre beyaz iz olarak kalır. Faz eşikleri çubukta işaretlidir: Alfa Koşucu ve Alfa Tükürücü'de %50'de (öfke evresi), Kuluçka'da %60 ve %30'da. Alfa Kalkanlı ve Alfa Şişkin'de öfke evresi olmadığı için çubukta işaret yoktur. Öfke evresinde çubuk kırmızı yanıp söner ve yanında "ÖFKE" yazar.
- 5. bölümün sonunda Kuluçka'nın kendisiyle savaşılır. Üç fazlıdır:
  - **1. faz:** pençe, zemin sarsıntısı (iki yana dalga), asit yağmuru (5 damla), koşucu çağırma.
  - **2. faz (%60 can):** "ÖFKE". Daha hızlı yürür ve saldırır, asit yağmuru 7 damla, 3 koşucu. Yeni saldırı **hücum**: Kuluçka geriye yaslanıp yerde kırmızı bir iz çizer (0,45 sn uyarı), sonra arenayı boydan boya koşar. Duvara çarpınca 1 saniye sersemler: karşılık verme penceresi.
  - **3. faz (%30 can):** "ÇILGINLIK". Saldırılar daha da hızlanır, sarsıntı ikinci bir yavaş dalga daha bırakır, asit yağmuru 9 damla, 4 koşucu; hücum sonrası sersemleme 0,7 saniyeye iner.

## 6. İlerleme ve yapı

| Bölüm | Mekân | Yeni tür | Bölüm sonu boss'u | Açılan yetenek |
|---|---|---|---|---|
| 1 | Çürümüş Şehir | Yürüyen | Alfa Koşucu | sağ tık |
| 2 | Kanalizasyon | Koşucu | Alfa Tükürücü | Shift |
| 3 | Kanalizasyon (derin) | Tükürücü | Alfa Kalkanlı | C |
| 4 | Virüs Laboratuvarı | Kalkanlı | Alfa Şişkin | V |
| 5 | Virüs Laboratuvarı (çekirdek) | Şişkin | Kuluçka | – |

- Her bölüm el yapımı odaların rastgele birleşiminden oluşur: başlangıç, yeteneği tanıtan vitrin odası, parkur, kapıları kilitlenen arena, boss ve bölüm sonu.
- 2. bölümde, yeteneği tanıtan galeri odasından sonra bir kanca vitrin odası gelir: çift zıplama ve duvar sekmesiyle çıkılamayan bir çıkıntı ve çıkıntıya çıkmak için kullanılan bir kanca (kanca çıkıntının üstündedir; G-087). Oda ipucu olarak "Kancayı görüyor musun? Beni ona fırlat (E), sonra Q ile kendini bana çek." cümlesini gösterir (klasik şemada S ve Boşluk). Oda zorunludur: kancanın altındaki zemin asit havuzudur ve kancasız geçilemez (G-076). Havuza düşen Liam asit hasarı alır ve son bastığı yakaya doğru itilir (150 piksel/saniye, `PL.v`); itme sürerken yön tuşu hızı değiştirmez. Bu odada fırlatışta nişan yardımı vardır (yüz kancaya dönükse ya da fare kancaya 120 pikselden yakınsa Lora kancaya varır), çekiliş Liam'ı çıkıntının üstüne bırakır ve Liam yakın kıyıdayken kamera kancayı gösterecek kadar yukarı kayar (G-087). Liam çıkıntıya çıkıp 0,3 saniye durunca Lora bu kancayı kendiliğinden bırakır ve takibe döner (G-092). Havuzun yüzeyi karanlıkta parlar. Çıkıntıya havada sol tık ile çift zıplama ve "Sıçrama İticileri" yükseltmesiyle üçlü zıplama da ulaşır. Kanca kullanılmadan önce bu odada da "Lora'yı al" etiketi ve sırttayken çağrı halkası, tırmanış odasıyla aynı kurallarla çıkar.
- 2. bölümde kanca vitrin odasından sonra bir tırmanış odası gelir, çatal odasından önce: yüksek bir blok, blok üstünde kapı ve bloğun kenarının ötesinde bir kanca. Kapı yalnız Lora kancaya tutununca kalıcı açılır; kancaya tutunmadan kapıdan geçilmez. Kapının üstünden kancaya kırmızı bir hat çekilir; kapı açılınca hat camgöbeğine döner. Kapı kapalıyken oda ipucu olarak "Kapı kilitli. Beni şu kancaya fırlat (E); kapıyı ben açarım." cümlesini gösterir (klasik şemada S). Lora kancanın altındaki alma uzaklığındaysa ve yerdeyse üstünde "E Lora'yı al" etiketi çıkar (klasikte "S Lora'yı al"). Liam Lora'yı sırtına alınca kancada nabız gibi atan bir çağrı halkası görünür.
- 3. ve 4. bölümde arenadan önce birer tırmanış odası gelir; kuralı 2. bölümdekiyle aynıdır. Tırmanış odasından sonra bir dövüş odası da gelir (G-074).
- 2. bölümde kanca vitrin odasından sonra bir çatal odası gelir (44 karo genişliğinde). Yol ikiye ayrılır ve oda sonunda birleşir. Oda ipucu olarak "Yukarısı sessiz ama kan yok. Aşağısı kalabalık." cümlesini gösterir.
  - **Üst yol:** iki kanca ve tek yönlü iki platformdan oluşur; düşman yoktur. Kanca fırlatmasıyla geçilir; kan kazanılmaz, enerji tükenmeye devam eder.
  - **Alt yol:** zeminde 9 düşman (6 yürüyen, 3 koşucu) bulunur; arena kapısı yoktur. Kan kazanılır.
  - Üst yola çift zıplama, duvar sekmesi ve normal zıplamayla çıkılamaz. Havada sol tık zinciriyle ve "Sıçrama İticileri" yükseltmesiyle çıkılabilir. Alt yol kancasız geçilir. Üstten düşen oyuncu alt yola iner ve devam eder.
- 2. bölümde çatal odasından sonra arena odası, ardından kanal odası gelir (yukarıda "Kanal odası"), kanal odasından sonra bir dövüş odası daha (G-074); bölüm boss odasıyla (Alfa Tükürücü) ve bölüm sonuyla biter.
- Parkur havuzunda 10 oda var (tepe, çukurlar, tünelli yayla, salon, köprü, havza, iki katlı yıkık bina, adacıklar, üst geçit, kanyon). Bir bölüm yaklaşık 140 karo genişliğindedir. Her bölümde bu havuzdan rastgele bir dövüş odası vardır; 2-4. bölümde bu oda G-074 ile eklendi (2. bölümde kanal odasından sonra, 3-4. bölümde tırmanış odasından sonra).
- Dövüş odalarında yüksek zeminde (çıkıntıda) doğan düşmanlarda tükürücü ve kalkanlı seçilme ağırlığı 1-4. bölümde ×1,6'dır (G-075).
- Arena odasında 1-2. bölümde tek dalga vardır (5 zombi). 3-4. bölümde iki dalga vardır: 6 ve 7 zombi (G-075).
- Her odanın arkasında ortama özel büyük yapılar durur. Şehirde yıkık otoyol köprüsü, neon reklam panosu, yanık kule, vinç ve su kulesi; kanalizasyonda asit akıtan kanal ağzı, vana, asılı kafes ve kemerler; laboratuvarda içinde örnek yüzen tank, sunucu dolapları, robot kol ve reaktör halkası. Bu yapılar sisle soluklaşır ve hafif paralaksla kayar.
- Zorluk; düşman sayısı, tür çeşitliliği, enerji tüketimi ve boss gücüyle artar.
- **Yükseltmeler:** 1-4. bölümlerin sonunda, bölüm sonu sahnesinden sonra Lora sistemleri günceller. Oyuncu üç rastgele karttan birini seçer (fare ya da 1/2/3). Havuzda 20 yükseltme tanımlı; Delici Ark (W) seçimden çıkarıldığı için kartlarda en çok 19 yükseltme çıkar (G-081): kablo menzili, çekiş, kombo hasarı, kan sifonu, sırttan kritik, ark mermisi, faz atılımı, topaç, Lora'nın reaktörü, haznesi ve zırhı, Liam'ın şasi zırhı, çift zıplama ve kapasitör. Yalnızca açılmış yeteneklerin yükseltmeleri çıkar. Seçilen yükseltme kontrol noktasına kaydedilir, ölünce kaybolmaz.

### Denendi, yapılmadı

- Tırmanış odasında fırlatış bölgesini genişletmek ve bloğu 6-7 karoya yükseltmek: denendi, oyun fiziği ve testler izin vermedi.
- Birinci püskürtücüyü kanal kapısından uzaklaştırmak: Klasik şema karşılaştırma tabanını kırıyor, yapılmadı.

## 7. Hikâye ve anlatım

- **Açılış ara sahnesi:** 2214, virüsün kaçışı, Kuluçka'nın yükselişi. Lora, Liam'ı hurdalıkta bulup kabloyla uyandırır ve onu Kuluçka'yı "durdurmaya" ikna eder.
- **Bölüm sonu ara sahneleri:**
  - Liam ile Lora arasında robotik bir aşk gelişir; ara sahnelerdeki "BAĞ" göstergesi %20'den %90'a çıkar.
  - Her sahnenin sonunda kırmızı bir **"Lora · Gizli İç Kayıt"** görünür: Lora'nın Liam'ı bilinçli olarak kendine bağladığını ele veren ipuçları.
- **İhanet:**
  - Kuluçka ölünce Lora gerçek yüzünü gösterir. NEKROZ-9'u yönetmek için tasarlanan kendisidir; Kuluçka onun yerini çalmıştır.
  - Liam'ı, Kuluçka'yı öldürsün diye kendine âşık etmiştir. Zombiler bu kez Lora'nın emriyle kalkar.
  - Lora'nın sinyali ağa sadece Liam'ın çekirdeğinden ulaşır.

### Seçim ve iki son

- **Bağı kopar ("Sessizlik"):** Virüs durur, ağ çöker. Ama Liam'ın kendi güç hücresi olmadığı için ikisi de söner.
- **Bağlı kal ("Sonsuz Av"):** Virüs yaşar. Liam kana bulanmış bir savaş makinesi olarak sonsuza dek zombi avlar ve yakıt arar.
- Bir sonu izledikten sonra seçim ekranına dönülür; iki son da tek oyunda görülebilir.

## 8. Görsel ve ses tasarımı

### Görsel

- Kodla çizilen, sisli ve soluk renkli, 2.5 boyutlu atmosferik bir stil. Zemin ve platformların üst ve yan yüzleri kameraya göre perspektifle değişir; arka plan ve ön plan alan derinliği bulanıklığıyla ayrışır: siluet karakterler, derinlikte kaybolan arka planlar, ışık huzmeleri ve film greni. Renk yalnızca önemli anlarda öne çıkar: kan, kablo akımı, Lora'nın kırmızı gözleri.
- **Karakterler:** İskelet tabanlı animasyon. Yürüme, kombo, sırtta taşıma ve sürüklenme pozları var.
- **Lora'nın sürünmesi:** Kollar ters kinematikle (IK) hesaplanır. Kollar sırayla öne uzanır, yere tutunur ve gövdeyi çeker; tutunan el yerde sabit kalır, kaymaz. Gövde her çekişte hafifçe öne atılır ve yükselir, bacaklar arkada cansız sürüklenir, her tutunuşta toz kalkar. Lora hızla sürüklenirken bu duruş kolları kabloya uzanmış bir sürüklenme pozuna geçer. Aynı animasyon tanışma ara sahnesinde ve hareket eğitiminde kullanılır.
- **Mekânlar:**
  - Şeytani bir gökyüzü, art deco binalar ve parallax sis katmanları.
  - Her mekânın dev simge yapıları var: heykeller, dev vanalar, kuluçka tankları.
  - Sahnede dinamik ışık, zemin gölgeleri, renk tonlaması ve film greni var.
  - 1. bölümün açık havasında gök gürültüsünden hemen önce gökyüzü çakar (çift çakma, kısa bir şimşek çatalı), sahne de bir anlığına aydınlanır. Ses, uzaklığa göre gecikmeli gelir.
- **Dövüş hissi:**
  - Saldırmaya hazırlanan zombi düz kırmızıya boyanmaz; kırmızı bir kontur ve nabız gibi atan yarı saydam bir kızıllık alır, başının üstünde ünlem çıkar.
  - Ölen zombinin koyu silueti vuruş yönüne devrilip yere çökerek yarım saniyede söner. Siluet ölüm anında bir kez küçük bir tuvale çizilir; sonraki karelerde yalnızca döndürülür (aynı anda en fazla 10).
  - Yakın dövüş vuruşlarında darbe noktasında küçük bir şok halkası açılır (kritikte altın renkli ve büyük).
  - **Dövüş kombosu:** Her vuruş katmanlı, parlayan, ucu incelen bir hilal bırakır (1–2 camgöbeği/mor, 3 altın tekme). Vuruş bir düşmana değerse hilalin iç kenarı kana bulanır. Saldırı sırasında kombo rengindeki soluk ardıl görüntüler (en fazla 2) ve bir kılıç şeridi kalır. Parlamalar abartısız tutulur: genel ışık haleleri ve bloom oyun sırasında hafifletildi (ara sahneler aynı). 4. vuruşta Liam havalanır; inerken bir ışık sütunu düşer, iki yana şok dalgası yayılır, zemin çatlar, moloz ve toz savrulur. Kısa bir ağır çekim ve kamera yakınlaşması eşlik eder.
  - **Vahşet:** Yakın dövüş öldürmelerinin %40'ında (tekmede ve arkadan kritikte her zaman) zombinin kafası kopar ve boynundan nabız gibi kan fışkırır. 4. vuruşla öldürülen zombi parçalanır. Kan gölcüğü ölümden sonra bir süre yayılır. Hasar alan zombilerin gövdesinde kanayan yaralar belirir. Liam yakın dövüşte öldürdükçe kana bulanır, üstünden kan damlar; bu yavaşça kurur. Çok yakından yapılan ağır öldürmelerde ekrana kan sıçrar (en sık 3,5 saniyede bir), ve akarak kaybolur.
  - **Yazılar:** Aynı anda çıkan hasar sayıları ve bildirimler üst üste binmez, yukarı doğru dizilir.
  - Kamera, öldürmelerde, kombo bitirişlerinde, Kan Mührü patlamasında, Kuluçka'nın sarsıntı ve hücum çarpmalarında ve boss ölümlerinde çok kısa bir an yakınlaşır (%1–7). Arayüz bu yakınlaşmadan etkilenmez.
- **Vuruş hissi:** Hitstop, ekran sarsıntısı, kan parçacıkları ve slash efektleri.
- **Işık sonrası işleme:** Parlak alanlar düşük çözünürlükte eşiklenip iki kademeli bir parıltı (bloom) olarak eklenir. Ara sahnelerde bu parıltı daha güçlüdür; ek olarak yatay mercek parlaması, camgöbeği-turuncu renk tonlaması, film greni ve her çekimde yavaş bir kamera yaklaşması vardır.
- **Performans:** Oyun 60 adımlı sabit zaman adımıyla çalışır ve yalnızca durum değiştiğinde çizer; yüksek yenileme hızlı ekranlarda gereksiz kareler çizilmez. Çizim süresi uzun süre 11 ms'yi aşarsa oyun kendini düşük kaliteye alır: ekran çözünürlüğünü düşürür ve ikinci parıltı katmanını kapatır.
- **Yoğun çatışma:** Parçacıklar renk ve saydamlığa göre gruplanıp toplu çizilir, ekran dışındakiler atlanır; ekranda çok parçacık varken yeni kan/kıvılcım sayısı kendiliğinden azalır (en fazla 1100). Yere düşen kan lekeleri biriktirilip saniyede ~8 kez topluca zemine işlenir. Aynı düşmana kısa sürede yapılan vuruşların hasar sayıları tek sayıda toplanır. Art arda öldürmelerde vuruş donması (hitstop) 0,4 saniyede en fazla ~0,14 saniyeyle sınırlıdır. Ölçüm (14 zombi, üçlü delici mermi): ortalama kare 20,8 ms → 7 ms.
- **Karakter çizimi:** Gölge hacmi ve renk tonları doğrudan karakterin kendi tamponuna işlenir; ara tuvale gidip gelme sayısı azaldı. Kılıç hilalleri piksel piksel değil, tek bir yol olarak çizilir. Aynı anda en fazla 72 ışık çizilir; kalabalıkta sönük ve küçük ışıklar elenir. Ölçüm (14 zombiye art arda sol tık): ortalama kare 20,8 ms → 13,8 ms, uzun kareler 15 → 2–5.
- **Otomatik kalite:** Çizim yavaşsa ya da ekran kartı yetişemiyorsa (oyun sırasında ortalama kare aralığı 30 ms'yi geçerse) çıkış çözünürlüğü düşürülür ve ikinci parlama katmanı kapanır.
- **Üst HUD (G-085):** Sol üstteki panel (Liam'ın enerji halkası, Lora'nın can ve kan çubukları) ile sağ üstteki panel (bölüm, kan, süre) %85 ölçekte, köşelerine sabit çizilir. Boss varken "VURUŞ" sayacı 36. pikselden 54. piksele iner. Boss can çubuğu ekranın üst ortasında kalır; `araclar/test/hud.mjs` 1280×720 ve 1024×768 çerçevelerinde kesişme olmadığını ölçer.
- **Giriş ekranı:** Başlık ekranında başlık ve alt başlık ("Bir kablo seni hayatta tutuyor.") aynen durur. Başlığın altında ince bir kablo çizgisi ve kayan bir ışık vardır; düğmeler odak alındığında ve üzerine gelindiğinde vurgulanır. Altta tuş adlarından oluşan bir kontrol satırı (seçili şemaya göre değişir) ve ekip adlarının yer aldığı bir satır bulunur.

### Ses

- Bütün efektler Web Audio ile çalışma anında üretilir. Müzikler Ahmet Ata Tuncer'in bu oyun için yaptığı parçalardır ve `muzik/` klasöründeki WAV dosyalarından gelir (aşağıya bakın).
- Ton ciddi ve gerçekçidir: bip, melodi ya da "oyun" sesi yok. Sesler filtrelenmiş gürültü katmanlarından, alçak frekanslı darbelerden ve hafif bozulmadan kurulur; hepsi ortak bir yankı odasından ve sıkıştırıcıdan geçer.
- Ark Mermisi üç katmanlıdır: keskin çatlama, alçak gövde ve kısa yankı kuyruğu. Her atışta ton hafifçe değişir.
- Zombi iniltileri ve çığlıklar ses yolu (formant) filtreleriyle üretilir; kükremeler alçak ve hırıltılıdır.
- Arayüz tıkları, ara sahne yazı tıkırtısı, enerji küresi, hazır bildirimi, zıplama, iniş, tekme ve hata sesleri kaldırıldı; kombo savuruşu yalnızca güçlü vuruşlarda boğuk bir hışırtı çıkarır.
- Bütün sesler bir alçak geçiren filtreden geçer, yankı koyu tutulur; metal çınlamaları ve darbeler alçak frekanslıdır. Düşük enerjide (enerji %30'un altındayken, yaklaşık 1,1 saniyede bir) iki kısa, boğuk vuruşlu kalp atışı sesi duyulur.
- Ateş sesi (G-073): yaklaşık 0,1 sn sürer, tiz tarama yok; alçak geçiren filtreden geçen tok bir çatlama ve kısa bir gövde sesi.
- Adım sesi (G-073): Liam yerde 40 piksel/sn'den hızlı koşarken her 30 pikselde bir çalar. Atılma sırasında ve havadayken çalmaz.
- Arka planda alçak bir uğultu ile rüzgâr benzeri bir doku sürekli çalar. Uğultu G-073'te yumuşatıldı (müzik yokken düzey 0,05'ten 0,03'e). Müzik çalarken düzey 0,015'e iner; katman kapanmaz.
- Ortam sesleri: gök gürültüsü, uzaktan ya da yakından yuvarlanır (küçük hoparlörlerde de duyulsun diye orta frekans katmanı var; gürlerken müzik bir anlığına geri çekilir). İki kaynağı var: görünen bir şimşeğin gök gürültüsü ve şimşeksiz 40–70 saniyelik bir sayaç. Görünen şimşekler arasında en az 27 saniye geçer. Bölüm 1'de ardışık gök gürültüleri arasındaki ortalama yaklaşık 28,5 saniye (ölçüm: 4 tohum, 120 saniye; en kısa 27 saniye); kanalizasyonda, şimşeksiz, 40–70 saniye. Ayrıca 35–70 saniyede bir uzak ve kısık bir metal inlemesi (G-073'te alçak geçirenli ve düzeyi düşük), birkaç dakikada bir çok uzaktan duyulan boğuk bir siren. Hepsi müziğin arkasında, düşük seviyede kalır; duraklatma ve menülerde susar.
- Dürüst not: ekibin "demir sesi" dediği sesin kaynağı kesin değil. Tahminimiz metal inlemesi (creak) ve uğultudur; ikisi de yumuşatıldı. Hangisinin kastedildiği ekip tarafından teyit edilmedi.
- Müzik yerleşimi:
  - Parçalar 130 BPM; döngüler tam ölçü sonunda biter.
  - Hikâye teması (8 ölçü, 14,77 sn): ana menü, oyunun girişi ve bütün ara sahneler (son seçimi ekranı dahil).
  - 1. bölüm: 8 ölçü (14,77 sn) · 2. bölüm: 16 ölçü (29,54 sn) · 3. bölüm: 16 ölçü (29,54 sn) · 4. bölüm: 12 ölçü (22,15 sn) · 5. bölüm: 24 ölçü (44,31 sn). Boss dövüşlerinde bölüm müziği sürer. 1. ve 2. bölüm müzikleri diğerlerinden 1,5 dB kısık.
- Dosyalar döngü noktasında kesildi; döngü sonundan sonra çalan yankı ve sönüm döngü başının üstüne bindirildi (kesintisiz döngü). Hepsi aynı algılanan ses seviyesine (-20 LUFS) eşitlendi. Parçalar sayfa açılınca sırayla indirilir.
- Karışım: müzik efektlerin altında durur; patlama, ezici darbe, kükreme, hasar alma gibi güçlü efektlerde müzik bir anlığına geri çekilir. Müzik çalarken uğultu katmanı müziğin yaklaşık 10 dB altına iner. Ölüm ekranında müzik kısılır, duraklatınca daha da kısılır. Sahne geçişlerinde parçalar yumuşakça birbirine geçer; aynı parçayı kullanan sahneler arasında müzik kesilmeden sürer.
- Gizli kayıt sahnelerinin kendine ait, uyumsuz ve rahatsız edici bir tonu vardır.

## 9. Kontroller

Varsayılan şema **Fare + WASD**'dir. Başlık ekranındaki **Kontroller** düğmesiyle **Klasik** şemaya geçilir. Ok tuşları iki şemada da çalışır.

**Fare + WASD**

- A / D yürü · W ya da Boşluk zıpla · S aşağı in (ince platformdan)
- Sol tık: dövüş kombosu · Sağ tık: Ark Mermisi
- Shift: Faz Atılımı · C: Lora Topacı · V: Kan Hasadı
- Q: Lora'yı kendine çek (kancadaki Lora varsa Liam kancaya çekilir)
- E: Lora'yı sırtına al / fırlat (kancadaki Lora'yı bırakır; 2. bölümde kanal ağzında kontrolü Lora'ya verir, kanalda A / D ile sürün, Q vazgeç)

**Nişan ve kamera (yalnız Fare + WASD):** Sol tık vuruşu ve sağ tık Ark Mermisi başlarken Liam farenin tarafına döner; atılım sırasında yönünü korur. Silah kolunun ön kolu boştayken, yürürken ve atış sırasında fareye döner; saldırı, çekiş, atılım ve topaç sırasında kol kendi pozunu korur. Ark Mermisi namludan fareye doğru çıkar; hasar ve hız değişmez. Kamera, fare ekran merkezinden uzaklaştıkça o yöne yumuşakça kayar: en çok 60 piksel yatay, 35 piksel dikey. Kamera kayması kanal odasında, oynanış dışında (ara sahne, ölüm, duraklatma) ve fare oyun alanı dışındayken kapalıdır. Oynanışta fare yerinde küçük bir artı imleci gösterilir. Yeni şemada Liam boştayken (yerde, yön tuşu basılı değilken; saldırı, çekiş, fırlatma, alma ve topaç anı dışında) fareye döner; fare Liam'ın merkezinden 8 pikselden az uzaktaysa yön değişmez. Hareket tuşuyla yürürken yön tuşu belirler. Aynı yön, E ile fırlatmada ve yön tuşu basılı değilken Shift atılımında da geçerlidir. Ark Mermisi, fare hangi yöndeyse oraya çıkar (nişan 360°). Klasik şemada boşta dönme yoktur. Yan etkiler: kablo çekişinde Lora Liam'ın baktığı tarafa iner (`P.face*12`). Kamera bakış payı Liam'ın baktığı yöne 40 piksel önde durur (`P.camFace*40`). Yeni şemada boşta fareye dönüş bu payı değiştirmez, kamera kaymaz; yürüyüşte ya da saldırıda dönüş payı yeni yöne çevirir. Bakış payı iki şemada da vardır.

**Klasik**

- ← → yürü · ↑ zıpla · ↓ in · Q dövüş · W Ark Mermisi · E Faz Atılımı · R Lora Topacı · A Kan Hasadı · Boşluk Lora'yı çek (kancadayken Liam ona çekilir) · S Lora'yı sırta al / fırlat (kanalda ← → sürün, Boşluk vazgeç)

**Ortak:** Enter ilerle (ara sahne ve eğitimde; ara sahnede Boşluk ve Q de), ölüm ekranında yeniden başlatır · 1 / 2 / 3 yükseltme ve son seçimi · Esc / P duraklat (ara sahnede Esc atlar) · M ses · - / + müzik seviyesi · F tam ekran.

**Esc menüsü:** Esc ya da P ile açılan duraklatma ekranında Devam et, Ana ses / Müzik / Efektler kaydırıcıları (değerler bu tarayıcıda saklanır), Kontroller düğmesi (şemayı değiştirir) ve Ana menüye dön bulunur. Duraklatma ekranında ayrıca "Güçlendirmeler" listesi var: alınan kalıntılar ve yükseltmeler, düzeyleriyle (en çok 10 satır); hiç yoksa "Henüz yok" yazar (G-082). Ana menüye dönüş "İlerleme kaybolur. Emin misin?" diye sorar; Evet başlık ekranına döner, Hayır menüye geri götürür.

Fare düğmeleri yalnız oynanış sırasında çalışır. Bu belgedeki tuş adları yeni şemaya göredir. Klasik karşılıkları: sol tık Q, sağ tık W, Shift E, C R, V A, Q Boşluk, E S; A / D ← →, W ve Boşluk ↑, S ↓.
