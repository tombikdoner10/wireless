# Sürüm Geçmişi: Wireless

Oyun, ekibin tarifleri ve oyun testleriyle Claude (yapay zekâ) tarafından adım adım geliştirildi. Her sürüm claude.ai üzerinde yayınlandı.

Aşağıda v31–v38 ayrıntılı anlatılıyor. Daha eski sürümlerin ayrıntılı notları tutulmadı; bunların bir kısmının dosyaları `eski_surumler/` klasöründe duruyor.

## v38 sonrası: 12-13 Aralık (otonom ajan sistemi)
- **Kanca (M1):** 2. bölümde işaretli kancalar ve yeni bir vitrin odası. Fırlatılan Lora kancaya tutunur; Lora tutunuyorken Boşluk ile Liam ona çekilir. Yeni tuş yok. Jüri geri bildirimi üzerine ekibin onayladığı bir mekanik; ayrıntı `GDD.md`'de, tasarım kaydı `ajan/TASARIM_YENI_MEKANIK.md`'de.
- **Çatallanan yol (M2):** 2. bölümde kanca vitrin odasından sonra yeni bir çatal odası. Üst yol iki kanca ve tek yönlü platformlardan oluşur, düşman yoktur; alt yol zeminde 9 düşmanla kalabalıktır, arena kapısı yoktur. İki yol oda sonunda birleşir. Yeni tuş yok. Ekibin onayladığı bir mekanik; ayrıntı `GDD.md`'de, tasarım kaydı `ajan/TASARIM_YENI_MEKANIK.md`'de.
- **Kanal odası (M3):** 2. bölümde arena odasından sonra, boss odasından önce yeni bir oda. Kanal ağzında S ile kontrol Lora'ya geçer; Lora ← → ile sürünerek kanalın sonundaki vanaya gider ve kapıyı kalıcı açar, Boşluk vazgeçirir. Lora yönetilirken Liam savunmasızdır: hareket etmez, saldırmaz, enerjisi tükenir ve kısa süre sonra düşman gelir. Kanal yeni bir ızgara karosuyla kurulmuştur. Yeni tuş yok. Ekibin onayladığı bir mekanik; ayrıntı `GDD.md`'de, tasarım kaydı `ajan/TASARIM_YENI_MEKANIK.md`'de.
- **Bayat tuş düzeltmesi:** Kanca çekilişinden önce basılmış zıplama tuşu artık çekiliş bitince kendiliğinden zıplatmıyor (çekiliş başlarken silinir). Hata düzeltmesi.
- **Giriş ekranı:** Başlık ortalandı; alt başlık eklendi: "Bir kablo seni hayatta tutuyor." Ekip isteği. Metin, ekibin itch açıklamasındaki ilk cümle; ekip seçti.
- **Oda ipuçları (G-039):** M2 çatal, M3 kanal ve öbür oda ipuçları, Lora'nın araya giren replikleriyle artık kesilmiyor; replik ipucundan sonra gösteriliyor. Hata düzeltmesi.
- **kararli-19 (G-054c):** Düşük enerji uyarısının iki alçak vuruşu kısaldı ve yumuşadı (adım sesi gibi algılanıyordu; kalp atışına benzetildi). Ekip isteği.
- **kararli-20 (G-040, G-028):** Lora çekişi, hedef Lora'dan 8 pikselden fazla aşağıdaysa tek yönlü platformdan aşağı iner. Liam yerdeyken önünde asit ya da boşluk varsa Lora çekişle Liam'ın üstüne gelir; varış yalnız Liam'a yaklaşınca sayılır, Lora çukurda kalmaz.
- **kararli-21 (G-026):** Kuluçka giriş animasyonu sürerken can eşiğinin altına inilirse faz geçişi ertelenir. Giriş bozulmaz, boss zemine gömülü kalmaz.
- **kararli-22 (G-051, G-044):** M5 L1. Mekanik o an çalışacaksa tuş etiketleri çıkar: "S fırlat", "Boşluk çekil", "S Lora'yı gönder", "← → sürün · Boşluk vazgeç". Kanca, çatal ve kanal ipuçları ölümden sonra odaya yeniden girilince tekrar gösterilir. Vana açılınca vanadan kapıya ışık izi çıkar. G-044: hiçbir vuruşu isabet etmeyen Q zinciri kombo efekti oynatmaz; zincirde önceki bir vuruş isabet ettiyse kombo efektleri ve 4. vuruşun slam efektleri oynar. Ekip isteği.
- **kararli-23 (G-055):** Arena bitince bölüm ortasında kontrol noktası oluşur; ölünce bu noktadan devam edilir (K-024).
- **kararli-24 (G-060):** Kablo yayından sonra Lora'nın hızı kare başına bir karodan az tutulur; hızlanan Lora duvardan geçmez (K-028).
- **kararli-25 (G-056, M6, K1):** Varsayılan kontrol şeması Fare + WASD. Başlık ekranındaki Kontroller düğmesiyle Klasik şema seçilebilir. Sol tık dövüş kombosu, sağ tık Ark Mermisi; Faz Atılımı Shift'e, Topaç C'ye, Kan Hasadı V'ye, Lora'yı çekme Q'ya, Lora'yı sırta alma E'ye atandı. Ekrandaki tuş adları seçili şemaya göre değişir. Ok tuşları iki şemada da çalışır (K-025).
- **kararli-26 (G-052):** 2., 3. ve 4. bölümlerde tırmanış odası: yüksek blok, blok üstünde kapı ve kenarın ötesinde kanca. Kapı yalnız Lora kancaya tutununca kalıcı açılır; kancasız geçiş yoktur. 2. bölümde vitrin kanca odasından sonra, çataldan önce; 3. ve 4. bölümde arenadan önce (K-027).
- **kararli-27 (G-057, M6, K2):** Yalnız Fare + WASD şemasında fare ile nişan. Kamera fareye doğru yumuşakça kayar (en çok 60 piksel yatay, 35 piksel dikey); kanal odasında ve duraklatmada kapalı. Silah kolu fareye döner. Sol tıkta Liam farenin tarafına döner; atılımda dönmez. Sağ tık Ark Mermisi fareye doğru çıkar; hasar ve hız aynı. Oyun içinde nişan imleci görünür. Klasik şema değişmedi (K-025).
- **kararli-28 (K2 eki):** Yalnız Fare + WASD şemasında, nişanlı Ark Mermisi atışta namlu parlaması atış yönüne döner.
- **kararli-29 (G-019):** Oyuncu ile boss aynı karede ölürse ölüm geçerli sayılır; boss ölmez ve dövüş başından sürer. Ölüm ekranındaki düğme "Boss dövüşünü tekrar dene" der.
- **kararli-30 (G-053, L3):** 2. bölümün kanal odası uzadı (ağızdan vanaya 200'den 296 piksele) ve kanala iki buhar püskürtücü eklendi. Açık buhar Lora'yı geri iter, hasar vermez. Kanal modunda Liam'ın enerjisi daha yavaş tükenir; ikinci düşman ilkinden 6 saniye sonra gelir. Kanalda ölen ilk düşman ikinci doğuşta yeniden doğmaz.
- **kararli-31 (G-047, M4):** Alfa Koşucu (1. bölüm boss'u) yeni bir saldırı kazandı: uzun sıçrama. Alfa eğilip hazırlanır. Hazırlığın başında Liam'ın durduğu yeri hedefler; hedef yerde işaret olarak görünür. Oraya sıçrar. Yalnız indiği yeri vurur; havadayken altından geçilebilir. İnince kısa süre açık kalır.
- **kararli-32 (G-059, M6, K4):** Hafif kombonun ilk iki vuruşu artık her zincirde üç görsel çeşitten biriyle çizilir: eski zincir; ters sıra; dürtme + dikey kesik. Hasar, süre ve kusursuz zamanlama aynı; yalnız görünüş değişir.
- **kararli-33 (G-048, M4):** Alfa Tükürücü (2. bölüm boss'u) yeni bir saldırı kazandı: asit yaylımı. Alfa önce hazırlanır. Hazırlığın başında Liam'ın durduğu yerin ve iki yanının beş noktası yerde işaretlenir. Damlalar oraya düşer ve kısa süren birikinti bırakır. İşaretlerin arasında durmak yeter.
- **kararli-34 (G-065):** Kanaldaki buhar artık Lora'ya da hasar veriyor: vuruş başına Lora canının %10'u; vuruşlar arasında 0,8 sn dokunulmazlık. İtme aynı kalıyor. Lora kanalda ölürse kontrol noktasına dönülür ve Lora tam canla gelir.
- **kararli-35 (G-063, G-064):** Tırmanış odasında Lora ipucu veriyor. Lora'yı alabilecek uzaklıkta "Lora'yı al" etiketi çıkıyor. Lora sırttayken kancada nabız gibi atan bir çağrı işareti var. Yeni şemada boşta duran Liam fareye dönüyor; nişan 360°.
- **kararli-36 (G-066, G-071a):** Alfa Koşucu'nun uzun sıçraması sertleşti: iniş alanı daha geniş (hedef işareti de büyüdü), inişten sonraki duruş daha kısa. Boss öldükten sonra Lora da 2,5 saniye boyunca ölmez.
- **kararli-37 (G-067):** Kanalda buhar uyarısı belirgin, turuncu bir sütun oldu. Vana açılınca vanadan kapıya 2 saniye kalan bir iz çıkıyor.
- **kararli-38 (G-068, G-069, G-070, G-071b):**
  - Esc menüsü: devam, ses kaydırıcıları (Ana ses, Müzik, Efektler; ayar saklanır), kontrol şeması, onaylı ana menüye dönüş.
  - Ölüm ekranında bölüm ortası kontrol noktası için "Kontrol noktasından devam et" düğmesi.
  - Giriş ekranı cilası: kablo çizgisi, düğme odağı, kontrol satırı, ekip satırı.
  - Yeni şemada boşta fareye dönüş artık kamerayı kaydırmıyor.
  - Yeni şemada kombo satırında "Sol tık ×3".
- **kararli-39:** Giriş ekranındaki kontrol satırı daha okunur oldu (daha büyük ve açık renk; arka plandaki lamba parlamasında soluk kalıyordu).
- **kararli-40 (G-072):** Sıradan Kalkanlı'nın kalkanı önden 4 bloklanan vuruşta kırılır. Zombi kısa süre sersemler, kalkan kalıcı gider. 2. ve 3. vuruşta kalkanda çatlak görünür. Lora ile kırma yolları aynı. Ekip isteği.
- **kararli-41 (G-050):** Alfa Şişkin'in imza saldırısı: gaz halkası. Alfa şişer, yerden iki yana genişleyen alçak bir halka çıkarır; üstünden zıplanarak geçilir.
- **kararli-42 (G-049):** Alfa Kalkanlı'nın imza saldırısı: hücum. Zeminde hücum hattı ve bitiş direği işaretlenir; duvara çarparsa sersemler. Üstünden zıplanır ya da atılmayla geçilir.
- **kararli-43 (G-073):** Sesler. Ateş sesi kısa ve tok oldu. Adım sesi eklendi. Gök gürültüsü ve şimşek seyrekleşti (ortalama ~29 sn). Arka plandaki metalik inleme ve uğultu yumuşadı. Ekip isteği.
- **kararli-44 (G-077, G-078):** Boss saldırılarının hazırlığında uyarı çizilir (ünlem, yer hattı, düşüş yeri). Kuluçka birikintileri belirgin; Kuluçka pençe pozu faz hızına uydu. Ekip isteği.
- **kararli-45 (G-080..G-083):** Tükürücüde sarımsı yeşil bir işaret. Delici Ark yükseltme seçiminden çıktı. Esc (duraklatma) ekranında "Güçlendirmeler" listesi. Müzik döngüsü başı ve sonu mekanizması; parçaların dosyalarında boşluk ölçülmedi, dosyalara dokunulmadı. Ekip isteği.
- **kararli-46 (G-079):** Sıradan düşmanlar Lora sırtta değilse ve Liam'dan daha yakınsa Lora'yı hedefler; hedef en erken 0,6 sn'de değişir. Boss dövüşü, alfalar ve kanal modu eski kuralda. Ekip isteği.
- **kararli-47 (G-076):** 2. bölümün vitrin kanca odasında kanca zorunlu: kancanın altında asit havuzu. Havuza düşen Liam yakaya itilir. Ekip isteği.
- **kararli-48 (G-074, G-075):** 2-4. bölümlere birer dövüş odası eklendi (2. bölümde kanal odasından sonra). 3. bölümden itibaren arena dalgalarında birer zombi fazla (6 ve 7). Çıkıntıda doğan tükürücü ve kalkanlı payı arttı. Ekip isteği.
- **kararli-49 (G-084, G-085):** Kanal modunda Liam yerinde durur ama saldırabilir: yeni şemada sol ve sağ tık fareye doğru, Klasik şemada Q ve W. Üst HUD panelleri %85 ölçeğe küçüldü; boss can çubuğuyla çakışmıyor. Ekip isteği.
- **kararli-50 (G-086):** Havuzlu kanca odasının ipucuna "ve havada zıpla" eklendi. Esc menüsündeki Güçlendirmeler listesi dört sütuna yayıldı, bütün girdiler görünüyor. Kalkan çatlağı ve Alfa Şişkin'in gaz duvarı daha belirgin çiziliyor (sayılar aynı). Kontrol şeması seçimi tarayıcıda saklanıyor. Ekip isteği. Kısa boss hazırlık sürelerinin uzatılması denendi, bırakıldı (K-031).
- **kararli-51 (G-087, G-090):** Ekip oynarken buldu: havuzlu kanca odası insan elinde geçilmiyordu (fırlatış fareyi kullanmıyor, kanca yerden ulaşılmıyordu). Kanca çıkıntının üstüne taşındı, çekiliş Liam'ı çıkıntıya bırakıyor, fırlatışta nişan yardımı var, kamera bu odada kancayı gösteriyor. İpucu eski metnine döndü (havada zıplamak gerekmiyor). Kuluçka: gövdeye temas hasarında görünür efekt; pençe ve ezme pozu hasar karesine hizalandı (önce 11-20 kare gerideydi). Hasar sayıları aynı.
- **kararli-52 (G-091):** Tünel bitince Lora çizimde Liam'ın yanına kayarak geliyor (0,35 sn, yalnız görüntü; oyun durumu aynı). Ekip isteği.
- **kararli-53 (G-089):** Ekip oynarken buldu: Lora duvar dibinde sıkışınca Liam sürünerek sınırsız uzaklaşabiliyordu (ilk sürümden beri). Lora en az 0,4 sn kıpırdayamıyor ve kablo boyu belirgin aşılmışsa Liam'ın dışa doğru adımı geri alınıyor. Bilinen ve kalan: kablo çizimi asılı blokların üstünden dolanabiliyor (yalnız görüntü); Liam havadayken kural işlemiyor.
- **kararli-54 (G-092):** Ekip oynarken istedi: havuzlu kanca odasında Liam çıkıntıya çıkıp 0,3 sn durunca Lora kancayı kendiliğinden bırakır ve yanına gelir (önce taşıma tuşuyla almak gerekiyordu). Tırmanış odası ve çatal aynı.

## v38: Alfa bosslar yeniden
- **Ekip geri bildirimi:** 1. ve 2. boss çok kolay, neredeyse hiç vurmuyorlar.
- **Alfa Koşucu:**
  - Yakındaki oyuncuya pençe savurur, uzaktakine atılır.
  - Atılışın inişi zemini sarsar.
  - Yarı canda öfkelenir: çift atılış ve ikili pençe.
- **Alfa Tükürücü:**
  - Yelpaze halinde asit atar.
  - Üç saldırısından biri asit yağmurudur.
  - Ona yapışana asit patlaması yapar.
  - Yarı canda öfkelenir.
- **Boss can çubuğu:** Kaybedilen can beyaz iz olarak kalır, faz eşikleri işaretlidir, öfkede yanıp söner.
- **Ölçüm** (bossun dibinde kaçmadan vuran oyuncu, 20 sn; alfalar Kuluçka'dan kolay kalır):

  | Boss | Önce | Sonra |
  |---|---|---|
  | Alfa Koşucu | 0 darbe | 6–8 darbe |
  | Alfa Tükürücü | 5–6 darbe | 9–14 darbe |

## v37: S kuralı, parıltı, düşman dengesi
- **S tuşu:** Lora yalnızca yanındayken sırta alınır. Fırlattıktan sonra 2 saniye bekleme var.
- **Parıltı:** Genel ışık haleleri, bloom, kılıç izleri ve ardıl görüntüler kısıldı.
- **Düşman dengesi:**
  - Bölüm başına can artışı %18'den %11'e indi.
  - Elit canı ×2,2'den ×1,6'ya indi; elit çıkma şansı azaldı.
  - Yürüyen, Kalkanlı ve Şişkin'in canı düştü.
  - Kalkan önden gelen hasarın %88'i yerine %75'ini keser.
- **İnfaz:** Yakın dövüşte canı %10'un altına inen normal zombi o vuruşta ölür.

## v36: Epik Q, vahşet, optimizasyon
- **Q kombosu:**
  - Parlak, katmanlı kılıç hilalleri, vuruşta kana bulanır.
  - Ardıl görüntüler.
  - 4. vuruşta ışık sütunu, şok dalgası ve zemin çatlağı.
- **Vahşet:**
  - Kafa kopması ve fışkıran kan.
  - 4. vuruşla parçalanma.
  - Yayılan kan gölcükleri.
  - Zombilerde yaralar, Liam'ın kana bulanması.
  - Ekrana sıçrayan kan.
- **Enerji:** Yaklaşık %35 daha hızlı tükenir.
- **Yazılar:** Üst üste binmez.
- **Optimizasyon:**
  - Karakter çiziminde ara tuval geçişleri azaltıldı.
  - Işık sayısı sınırlandı.
  - Ekran kartı yetişemezse otomatik düşük kaliteye geçilir.
  - Ölçüm (14 zombiye art arda Q): ortalama kare 20,8 ms'den 13,8 ms'ye indi.

## v35: Dövüş efektleri ve şimşek
- Yarı saydam kırmızı saldırı uyarısı.
- Ölüm silueti.
- Vuruş şok halkası.
- Kısa kamera yakınlaşmaları.
- 1. bölümde gökyüzü çakması.

## v34: Boss dengesi ve büyük optimizasyon
- **Bosslar:**
  - 2. boss kolaylaştırıldı.
  - Kuluçka zorlaştırıldı: 1900 can, üç evre, hücum saldırısı.
- **Delici mermiyle art arda atışta yaşanan takılma giderildi:**
  - Parçacıklar toplu çiziliyor.
  - Kan lekeleri biriktirilip toplu işleniyor.
  - Hasar sayıları birleştiriliyor.
  - Vuruş donması sınırlandı.
  - Ölçüm: ortalama kare 20,8 ms'den 7 ms'ye indi.

## v33: Ses ayarları
- 1. ve 2. bölüm müziği kısıldı; döngü ek yerindeki boşluk giderildi.
- Efektler daha duyulur hale geldi.
- Gök gürültüsü daha sık.
- Q bekleme süresi 0,12 sn, Boşluk bekleme süresi 2 sn.

## v32: Müzikler eklendi
- Ahmet Ata Tuncer'in altı parçası menü, ara sahneler ve 1–5. bölümlere yerleştirildi.
- Döngüler 130 BPM'e göre ölçü başına hizalandı, ek yerleri yumuşatıldı, seviyeler eşitlendi.
- `araclar/muzik_isleme/` klasöründeki betiklerle yapıldı.

## v31: Ortam sesleri
- Uğultular korunarak ara sıra gelen gök gürültüsü, metal gıcırtısı ve uzak siren eklendi.
- Müzik sistemi hazırlandı.
