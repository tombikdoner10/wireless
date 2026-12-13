// Kablo kapısı (G-089). İki hata:
// (1) Lora duvarın dibinde ilerleyemezken Liam yerde yürüyerek sınırsız uzaklaşabiliyordu
//     (updCable'daki "kablo gergin, Liam ilerleyemez" kuralı hızı kesiyor ama ivme her kare küçük bir adım bırakıyordu).
// (2) Çizim kablosu (rope) asılı bloğun üstüne takılınca, uçlar arası görüş açılsa da orada kalıyordu.
// Senaryolar: sıkışma, normal takip, fırlatış, dolanma. Düzeltme kapatılmış kopya (mutasyon) da koşulur:
// düzeltmeli dosyada sıkışma ve dolanma geçmeli, kapatılmış kopyada kalmalı; normal takip ve fırlatış iki dosyada aynı olmalı.
// Çalıştırma: node araclar/test/kablo.mjs [--dosya yol]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, durumDenetle, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html'));
const TS = 16, sorunlar = [];

// düzeltmeyi kapatan kopya
const MUT = [['if(ex>40){const v0', 'if(false){const v0'], ['&&!(los&&p.y<top))', ')']];
const kaynak = fs.readFileSync(DOSYA, 'utf8');
let mutKod = kaynak;
for (const [a, b] of MUT) { if (!mutKod.includes(a)) sorunlar.push(`mutasyon: "${a}" bulunamadı (düzeltme değişmiş, testi güncelle)`); mutKod = mutKod.replace(a, b); }
const MUTDOSYA = path.join(os.tmpdir(), `kablo_mut_${process.pid}.html`);
fs.writeFileSync(MUTDOSYA, mutKod);

// 4. bölümde düz bir alan açar: zemin, isteğe bağlı duvar sütunu ve asılı blok
function kur(dosya, { duvar = 0, blok = null } = {}) {
  const { W, hatalar } = oyunuYukle({ dosya, tohum: 1 });
  bolumBaslat(W, 4); W.E.length = 0;
  const L = W.L, g = L.rows - 3, x0 = 10, x1 = 120;
  for (let tx = x0; tx < x1; tx++) for (let ty = 0; ty < L.rows; ty++) L.t[ty * L.cols + tx] = ty >= g ? 1 : 0;
  if (duvar) for (let ty = Math.max(0, g - duvar); ty < g; ty++) L.t[ty * L.cols + 30] = 1;
  if (blok) for (let tx = blok.x0; tx < blok.x1; tx++) L.t[(g - blok.yuk) * L.cols + tx] = 1;
  L.hooks = (L.hooks || []).filter(h => h.x < x0 * TS || h.x > x1 * TS);
  return { W, hatalar, ay: g * TS };
}
function yerlestir(W, ay, px, kx) {
  const { P, Kr } = W;
  P.x = px * TS; P.y = ay - P.h - .01; P.vx = P.vy = 0; P.face = 1; P.onGround = true;
  Kr.x = kx * TS; Kr.y = ay - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null;
}
const doldur = W => { const { P, Kr } = W; P.inv = 99; Kr.inv = 99; P.hp = P.maxHp; P.en = P.maxEn; Kr.hp = Kr.maxHp; };
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const uzak = W => { const a = cen(W.Kr), b = cen(W.P); return Math.hypot(a.x - b.x, a.y - b.y); };
const gomulu = (W, b) => { for (let ty = Math.floor(b.y / TS); ty <= Math.floor((b.y + b.h - .01) / TS); ty++) for (let tx = Math.floor(b.x / TS); tx <= Math.floor((b.x + b.w - .01) / TS); tx++) { const v = W.L.t[ty * W.L.cols + tx]; if (v === 1 || v === 4 || v === 5) return true; } return false; };

// (1) sıkışma: Lora tam boy duvarın solunda, Liam sağa yürür 10 sn. Merkezler arası uzaklık 1,5 kablo boyunu 1 sn'den uzun aşmamalı.
function sikisma(dosya) {
  const { W, hatalar, ay } = kur(dosya, { duvar: 99 });
  yerlestir(W, ay, 32, 28);
  let asim = 0, enUzun = 0, gom = 0, hasar = 0, enUzak = 0;
  for (let i = 0; i < 600; i++) {
    doldur(W); W.Kr.inv = 0; const hp0 = W.Kr.hp; W.keys.ArrowRight = true; adim(W);
    if (W.Kr.hp < hp0) hasar++;
    if (gomulu(W, W.Kr)) gom++;
    const d = uzak(W); enUzak = Math.max(enUzak, d);
    if (d > W.P.cableLen * 1.5) { asim++; enUzun = Math.max(enUzun, asim); } else asim = 0;
    const s = durumDenetle(W); if (s.length) { sorunlar.push('sıkışma: ' + s.join('; ')); break; }
  }
  W.keys.ArrowRight = false;
  return { enUzun, gom, hasar, enUzak: enUzak / W.P.cableLen, hatalar };
}
// (2) normal takip: engelsiz alanda Liam sağa koşar, zıplar, geri döner. İzler iki dosyada aynı olmalı.
function takip(dosya) {
  const { W, ay } = kur(dosya);
  yerlestir(W, ay, 40, 37);
  const iz = [];
  for (let i = 0; i < 480; i++) {
    doldur(W); W.keys.ArrowRight = i < 240; W.keys.ArrowLeft = i >= 300 && i < 400;
    if (i % 90 === 45) W.pressed.ArrowUp = true;
    adim(W);
    iz.push([W.P.x, W.P.y, W.Kr.x, W.Kr.y].map(v => v.toFixed(3)).join(','), W.rope.map(p => p.x.toFixed(2) + ':' + p.y.toFixed(2)).join(' '));
  }
  return iz;
}
// (3) fırlatış: Lora sırttan atılır (carryKey'in ilk hızıyla), Liam yürür. İzler iki dosyada aynı olmalı.
function firlatis(dosya) {
  const { W, ay } = kur(dosya);
  yerlestir(W, ay, 40, 39);
  const { P, Kr } = W;
  Kr.x = P.x + P.w / 2 - Kr.w / 2; Kr.y = P.y - 4; Kr.vx = P.cableLen * 2.1; Kr.vy = -300; Kr.thrown = { hit: new Set(), t: 0 };
  const iz = [];
  for (let i = 0; i < 300; i++) { doldur(W); W.keys.ArrowRight = i > 60 && i < 200; adim(W); iz.push([P.x, P.y, Kr.x, Kr.y].map(v => v.toFixed(3)).join(','), W.rope.map(p => p.x.toFixed(2) + ':' + p.y.toFixed(2)).join(' ')); }
  return iz;
}
// (4) dolanma: ikisi yerde, 4 karo arada, üstlerinde 3 karo yukarıda asılı blok; kablo düğümleri bloğun üstüne serilmiş başlar.
// Görüş açık; 15 kare içinde bloğun üst yüzeyinde (iki ucun üstünde) düğüm kalmamalı.
function dolanma(dosya) {
  const { W, ay } = kur(dosya, { blok: { x0: 36, x1: 46, yuk: 3 } });
  yerlestir(W, ay, 43, 39);
  adim(W);
  const ust = ay - 3 * TS, RN = W.rope.length - 1;
  for (let i = 1; i < RN; i++) { const p = W.rope[i]; p.x = p.px = 37 * TS + i * (8 * TS / RN); p.y = p.py = ust - 1; }
  const say = () => { let n = 0; for (let i = 1; i < RN; i++) if (W.rope[i].y <= ust) n++; return n; };
  const bas = say();
  let kare = -1;
  for (let i = 0; i < 60; i++) { doldur(W); adim(W); if (say() === 0) { kare = i + 1; break; } }
  return { bas, kare, kalan: say() };
}

const sk = sikisma(DOSYA), skM = sikisma(MUTDOSYA);
console.log(`kablo: sıkışma: 1,5x aşım en uzun ${sk.enUzun} kare, en uzak ${sk.enUzak.toFixed(2)}x kablo, Lora gömülme ${sk.gom} kare, hasar ${sk.hasar} (kapalı düzeltme: ${skM.enUzun} kare, ${skM.enUzak.toFixed(2)}x)`);
if (sk.enUzun > 60) sorunlar.push(`sıkışma: uzaklık 1,5 kablo boyunu ${sk.enUzun} kare aştı (sınır 60)`);
if (sk.gom) sorunlar.push(`sıkışma: Lora ${sk.gom} kare duvara gömülü`);
if (sk.hasar) sorunlar.push(`sıkışma: Lora ${sk.hasar} kare hasar aldı`);
if (sk.hatalar.length) sorunlar.push('sıkışma hataları: ' + sk.hatalar.slice(0, 3).join(' | '));
if (skM.enUzun <= 60) sorunlar.push('mutasyon: düzeltme kapalıyken sıkışma testi kalmadı (test hatayı yakalamıyor)');

const t1 = takip(DOSYA), t2 = takip(MUTDOSYA);
const tFark = t1.findIndex((v, i) => v !== t2[i]);
console.log(`kablo: normal takip: ${tFark < 0 ? 'iki dosyada aynı' : 'FARKLI, ilk fark iz ' + tFark}`);
if (tFark >= 0) sorunlar.push(`normal takip: düzeltme davranışı değiştiriyor (iz ${tFark}: ${t1[tFark].slice(0, 80)} / ${t2[tFark].slice(0, 80)})`);

const f1 = firlatis(DOSYA), f2 = firlatis(MUTDOSYA);
const fFark = f1.findIndex((v, i) => v !== f2[i]);
console.log(`kablo: fırlatış: ${fFark < 0 ? 'iki dosyada aynı' : 'FARKLI, ilk fark iz ' + fFark}`);
if (fFark >= 0) sorunlar.push(`fırlatış: düzeltme davranışı değiştiriyor (iz ${fFark})`);

const dl = dolanma(DOSYA), dlM = dolanma(MUTDOSYA);
console.log(`kablo: dolanma: başta ${dl.bas} düğüm bloğun üstünde, ${dl.kare > 0 ? dl.kare + ' karede 0' : '60 karede çözülmedi, kalan ' + dl.kalan} (kapalı düzeltme: kalan ${dlM.kalan})`);
if (dl.bas === 0) sorunlar.push('dolanma: senaryo kurulamadı (başta düğüm yok)');
if (dl.kare < 0 || dl.kare > 15) sorunlar.push(`dolanma: kablo bloğun üstünden 15 karede inmedi (${dl.kare})`);
if (dlM.kalan === 0) sorunlar.push('mutasyon: düzeltme kapalıyken dolanma testi kalmadı');

fs.rmSync(MUTDOSYA, { force: true });
if (sorunlar.length) { console.log('kablo: KALDI'); for (const s of sorunlar) console.log('  - ' + s); process.exit(1); }
console.log('kablo: GEÇTİ');
