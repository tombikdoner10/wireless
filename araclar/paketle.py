# itch.io paketi üretir: index.html + muzik/ -> dagitim/wireless.zip (index.html en üst seviyede).
# Çalıştırma: python araclar/paketle.py
import os, sys, zipfile

KOK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
CIKTI = os.path.join(KOK, "dagitim", "wireless.zip")
MUZIK = ["hikaye.wav", "bolum1.wav", "bolum2.wav", "bolum3.wav", "bolum4.wav", "bolum5.wav"]

eksik = [p for p in ["index.html"] + ["muzik/" + m for m in MUZIK] if not os.path.isfile(os.path.join(KOK, p))]
if eksik:
    sys.exit("eksik dosya: " + ", ".join(eksik))
os.makedirs(os.path.dirname(CIKTI), exist_ok=True)
with zipfile.ZipFile(CIKTI, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.write(os.path.join(KOK, "index.html"), "index.html")
    for m in MUZIK:
        z.write(os.path.join(KOK, "muzik", m), "muzik/" + m)
with zipfile.ZipFile(CIKTI) as z:
    adlar = z.namelist()
print(f"{CIKTI}: {os.path.getsize(CIKTI)/1e6:.1f} MB, {len(adlar)} dosya")
print("\n".join(" - " + a for a in adlar))
