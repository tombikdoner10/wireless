# Müzik işleme betikleri

Bu betikler `kaynak/muzik_orijinal/` içindeki ham müzikleri oyunun kullandığı `muzik/*.wav` dosyalarına çevirmek için yazıldı. Betikleri Claude (yapay zekâ) yazdı; müziklerin kendisi Ahmet Ata Tuncer'e ait.

| Dosya | Ne yapar |
|---|---|
| `muzik_hazirla.py` | Asıl betik. Her parçayı 130 BPM'e göre ölçü başına hizalı döngü uzunluğunda keser. Döngü sonundan taşan yankıyı döngünün başına bindirerek ek yerini kesintisiz yapar. Sesi yaklaşık -20 LUFS'a eşitler ve 16 bit WAV olarak `muzik/` klasörüne yazar. |
| `analiz_loop.py` | 1. ve 2. bölüm parçalarında müziğin nerede bittiğini ve ölçü uzunluğunu bulur (döngü boşluğu sorununu teşhis etmek için). |
| `analiz_seviye.py` | Bütün parçaların süresini, temposunu ve müziğin bittiği yeri yazdırır. |

## Döngü uzunlukları

| Çıktı | Kaynak | Döngü |
|---|---|---|
| `hikaye.wav` | ana menü ve hikaye müziği.wav | 32 vuruş (14,77 sn) |
| `bolum1.wav` | 1. chapter.wav | 32 vuruş (14,77 sn) |
| `bolum2.wav` | 2. chapter.wav | 64 vuruş (29,54 sn) |
| `bolum3.wav` | 3. chapter.mp3 | 64 vuruş (29,54 sn) |
| `bolum4.wav` | 4. chapter.wav | 48 vuruş (22,15 sn) |
| `bolum5.wav` | final chapter müziği.mp3 | 96 vuruş (44,31 sn) |

## Çalıştırma

Python 3 ile `numpy` ve `miniaudio` paketleri gerekir.

```powershell
pip install numpy miniaudio
```

```powershell
python araclar\muzik_isleme\muzik_hazirla.py
```

Çıktı varsayılan olarak `muzik/` klasörüne yazılır ve oradaki dosyaların üzerine yazar. Başka bir klasöre yazmak için yolu argüman olarak ver. Seviye eşitlemede küçük rastgele bir gürültü (dither) eklendiği için dosyalar bit bit aynı çıkmaz ama kulakta aynıdır.
