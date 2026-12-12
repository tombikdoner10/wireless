# Yapay Zekâ Kullanım Beyanı: Wireless

Kingdom Jam 2026 kuralları gereği, yapay zekâyı nerede ve ne ölçüde kullandığımızı açıkça belirtiyoruz.

**Ekip:** Egemen Ayvaz, Deniz Demir, Ahmet Ata Tuncer

## Kullanılan araç

- **Claude (Anthropic)**, Claude Code / Claude masaüstü uygulaması üzerinden.
- Sohbet tabanlı ve yinelemeli kullanıldı. Ekip ne istediğini tarif etti, oyunu oynayıp geri bildirim verdi; yapay zekâ bu tariflere göre kodu yazdı ve güncelledi.

## Ekibe ait olanlar

Oyunun bütün fikri, mekaniklerin fikirleri, diyalog seçimleri, müzikler ve sesler ekibe aittir.

- **Oyun fikri ve konsept:**
  - Bir kabloyla felçli bir yoldaşa bağlı robot.
  - Zombi kanının enerjiye dönüşmesi.
  - Hızlı, Dead Cells tarzı dövüş hissi.
- **Mekaniklerin fikirleri:**
  - Q / W / E / R / A yetenek seti ve dört vuruşluk kombo.
  - Yoldaşı kendine çekme, sırta alıp fırlatma ve "Lora Topacı".
  - Bölüm sonlarında yükseltme seçme.
  - Can yerine yalnızca enerji olması, vuruşla enerji kazanılması.
  - Her bölümün yeni zombisinin dev "alfa" haliyle boss olması, boss kontrol noktası.
- **Hikâye ve diyaloglar:**
  - Liam ve Lora karakterleri ve isimleri, 2214 yılı, NEKROZ-9 ve Kuluçka.
  - Lora'nın Liam'ı kandırdığı ihanet kurgusu.
  - Kabloyu kesme / bağlı kalma seçimiyle iki son; iki sonun da tek oyunda izlenebilmesi.
  - Diyalog seçimleri: hangi sahnede ne söyleneceği, karakterlerin tonu ve hangi repliklerin oyunda kalacağı ekibin kararıdır.
- **Müzik:** Oyundaki altı müzik parçasının tamamı (menü/hikâye teması ve 1–5. bölüm müzikleri) ekip üyesi **Ahmet Ata Tuncer** tarafından bu oyun için yapıldı. Hangi parçanın nerede çalacağı ve döngü noktaları da ekibin kararıdır.
- **Ses tasarımı:** Hangi seslerin olacağı (uğultular, gök gürültüsü, ortam sesleri, vuruş ve efekt sesleri), karakterleri ve seviyeleri ekibin tasarımı ve kararıdır.
- **Görsel yön:** Önce piksel art, sonra sisli, soluk renkli, siluet karakterli atmosferik bir stile geçiş kararı; şeytani ve epik arka plan, art deco binalar, kanlı ve vahşi görünüm, "gerçekçi" robotlar.
- **Oyun testi ve denge:**
  - Oyunu her sürümde oynayıp hata ve denge geri bildirimi verildi.
  - Örnekler: geçilemeyen parkur, tavanda kalan zombi, çok kolay ya da çok zor bosslar, çok hızlı ya da çok yavaş tükenen enerji, zor ölen düşmanlar, fazla parıltı, takılmalar.
- **Kapsam kararları:** Neyin ekleneceği, çıkarılacağı ya da değişeceğine dair bütün kararlar.

## Yapay zekânın yaptıkları

Yapay zekâ, ekibin fikirlerini ve tariflerini uygulayan araç olarak kullanıldı.

- **Kod:** Oyunun JavaScript, HTML ve CSS kodu ekibin tarifleri doğrultusunda yapay zekâ tarafından yazıldı: oyun döngüsü, fizik, düşman yapay zekâsı, bölüm üretimi, ara sahne motoru.
- **Görsellerin kodu:** Karakterler, zombiler, bosslar, arka planlar ve efektler kodla çiziliyor; bu çizim kodunu ekibin görsel yönüne göre yapay zekâ yazdı. Harici ya da yapay zekâyla üretilmiş görsel dosyası yok.
- **Seslerin kodu:** Ses efektleri ve ambiyans, dosya yerine Web Audio API ile çalışma anında üretiliyor. Ekibin tarif ettiği sesleri üreten bu kodu yapay zekâ yazdı.
- **Müziğin oyuna yerleştirilmesi:** Yapay zekâ müzik üretmedi. Ahmet Ata Tuncer'in parçalarını ekibin belirlediği döngü noktalarından kesen, ek yerlerini yumuşatan ve seviyelerini eşitleyen betikleri ve oyundaki müzik geçişleriyle ses karışımının kodunu yapay zekâ yazdı.
- **Metinlerin yazımı:** Ara sahne diyaloglarının, Lora'nın "gizli iç kayıtlarının", eğitim metinlerinin ve oyun içi repliklerin ilk taslaklarını ekibin hikâyesine ve yönlendirmesine göre yapay zekâ yazdı; hangilerinin kalacağını ekip seçti.
- **Hata ayıklama ve test:** Yapay zekâ, oyunu tarayıcıda otomatik senaryolarla test edip hataları düzeltti, performans ölçümleri yaptı.
- **Belgeler:** README, GDD, bu beyan ve itch.io metni yapay zekâyla hazırlandı; ekip tarafından kontrol edildi.

## Özet

| Alan | Ekip | Yapay zekâ |
|---|---|---|
| Oyun fikri ve konsept | Tamamı | – |
| Mekaniklerin fikirleri | Tamamı | Uygulama (kod) |
| Hikâye ve diyalog seçimleri | Tamamı | Metin taslakları |
| Müzik | Tamamı (Ahmet Ata Tuncer) | Döngü kesimi, seviye eşitleme, oyun içi karışım |
| Ses tasarımı | Tamamı | Sesleri üreten kod |
| Görsel yön | Tamamı | Çizim kodu |
| Kod | – | Tamamı |
| Test ve denge | Oyun testi ve bütün kararlar | Otomatik test ve düzeltme |
