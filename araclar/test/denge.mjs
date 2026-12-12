// Kapı 3: denge değişmezleri. GDD.md'deki "5a. Denge modeli" tablolarını okur ve koddaki değerlerle karşılaştırır.
// Can uyuşmazlığı kalır. Hasar uyuşmazlığı uyarıdır: bazı saldırıların kendi çarpanı olabilir, elle bakılmalı.
// Çalıştırma: node araclar/test/denge.mjs
import fs from 'node:fs';
import path from 'node:path';
import { KOK, oyunuYukle } from './kosum.mjs';

const { W } = oyunuYukle();
const gdd = fs.readFileSync(path.join(KOK, 'GDD.md'), 'utf8');
const adTur = {}; for (const k in W.ZT) adTur[W.ZT[k].name] = k;
const kalan = [], uyari = [];
let sayi = 0;

// | Bölüm | Düşman | Can | Hasar | ... |
for (const m of gdd.matchAll(/^\|\s*(\d)\s*\|\s*([^|(]+?)\s*(?:\([^|]*\))?\s*\|\s*(\d+)\s*\|\s*(\d+)[^|]*\|/gm)) {
  const st = +m[1], tur = adTur[m[2].trim()], can = +m[3], hasar = +m[4];
  if (!tur) continue;
  W.S.stage = st; const e = W.mkEnemy(tur, 0, 0, false); sayi++;
  const kCan = Math.round(e.hp), kHasar = Math.round(W.ZT[tur].dmg * e.dm);
  if (kCan !== can) kalan.push(`bölüm ${st} ${m[2].trim()}: GDD can ${can}, kod ${kCan}`);
  if (kHasar !== hasar) uyari.push(`bölüm ${st} ${m[2].trim()}: GDD hasar ${hasar}, kod taban hasarı ${kHasar}`);
}
// | Kuluçka (5. bölüm sonu) | 1900 | ... |
{ const m = gdd.match(/^\|\s*Kuluçka[^|]*\|\s*(\d+)\s*\|/m); if (m) { sayi++; if (+m[1] !== W.ZT.boss.hp) kalan.push(`Kuluçka: GDD can ${m[1]}, kod ${W.ZT.boss.hp}`); } }
// enerji tüketimi: "saniyede 3,95'ten 5. bölümde 6,15'e"
{ const m = gdd.match(/saniyede\s+([\d,]+)'ten\s+5\. bölümde\s+([\d,]+)/);
  if (m) { sayi++; const a = +m[1].replace(',', '.'), b = +m[2].replace(',', '.');
    if (Math.abs(W.BAL.drain(1) - a) > .006 || Math.abs(W.BAL.drain(5) - b) > .006) kalan.push(`enerji tüketimi: GDD ${a} → ${b}, kod ${W.BAL.drain(1)} → ${W.BAL.drain(5)}`); } }
// yükseltme sayısı: "Havuzda 20 yükseltme var"
{ const m = gdd.match(/Havuzda\s+(\d+)\s+yükseltme/); if (m) { sayi++; if (+m[1] !== W.UPS.length) kalan.push(`yükseltme havuzu: GDD ${m[1]}, kod ${W.UPS.length}`); } }

if (sayi < 5) kalan.push(`GDD tablosu okunamadı (yalnızca ${sayi} satır eşleşti); denetim betiği ya da GDD biçimi bozulmuş`);
for (const u of uyari) console.log('UYARI ' + u);
if (kalan.length) { console.error('KALDI denge:'); for (const k of kalan) console.error(' - ' + k); process.exit(1); }
console.log(`GEÇTİ denge: ${sayi} değer karşılaştırıldı, ${uyari.length} uyarı`);
process.exit(0);
