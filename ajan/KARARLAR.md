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

## K-001: Kalp atışı yöntemi
- Durum: KARAR VERİLDİ
- Soran: lider, kurulum
- Soru: Döngü durursa sistemi ne yeniden başlatacak?
- Liderin kararı: Lider oturumunda oturum içi zamanlayıcı (`CronCreate`, yaklaşık 20 dakikada bir). Zamanlanmış görev yerine bu seçildi, çünkü zamanlanmış görev her seferinde hafızasız yeni bir oturum açar; oturum içi zamanlayıcı ise aynı lider oturumunu uyandırır. Zayıflığı: uygulama kapanırsa kaybolur.
