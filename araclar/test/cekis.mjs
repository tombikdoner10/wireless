// Çekiş kapısı: Boşluk ile Lora'nın Liam'a çekilmesi (G-040, G-028, K-022).
// Sınananlar: tek yönlü platformdaki Lora, altındaki Liam'a iner (G-040); dar asit çukurundaki Lora, kenardaki Liam'a çıkar
// ve asitte kalmaz (G-028). Regresyon: düz zeminde çekiş varışla biter, kancadaki Lora'ya Liam çekilir, duvar arkasındaki
// Lora'nın çekişi stall ile biter ve Lora duvarın ardında kalır.
// Çalıştırma: node araclar/test/cekis.mjs [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined);
const TS = 16, ZEMIN = 17 * TS, sol = v => v === 1 || v === 4 || v === 5;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const tusBirak = W => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false; };

function senaryo(ad, f) {
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}
function yeni(bolum, tohum, ses = true) {
  const y = oyunuYukle({ dosya: DOSYA, tohum, ses });
  bolumBaslat(y.W, bolum); y.W.E.length = 0;
  return y;
}
// Liam (sol üst x, ayak y) ve Lora (sol üst x, ayak y) yerleşimi; çekiş beklemesi sıfır
function yerlestir(W, px, pAyak, face, kx, kAyak) {
  const { P, Kr } = W;
  P.x = px; P.y = pAyak - P.h - .01; P.vx = P.vy = 0; P.face = face; P.onGround = true; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.hpull = null; P.pull = null; P.carry = false; P.inv = 99;
  Kr.x = kx; Kr.y = kAyak - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null;
  tusBirak(W);
}
// Boşluğa bir kez basar; çekiş bitene kadar (P.pull ve Kr.pull boş) koşar. Liam yerinde tutulur.
// Döner: başladı mı, bitiş karesi (basıştan itibaren), bitişte Lora-Liam orta uzaklığı
function cek(W, sinir = 240) {
  const px = W.P.x; let basladi = false;
  W.pressed.Space = true;
  for (let n = 0; n < sinir; n++) {
    adim(W); W.P.x = px; W.P.vx = 0;
    if (W.P.pull) basladi = true;
    if (basladi && !W.P.pull && !W.Kr.pull) { const a = cen(W.Kr), b = cen(W.P); return { basladi, kare: n + 1, uzak: Math.hypot(a.x - b.x, a.y - b.y) }; }
  }
  return { basladi, kare: -1, uzak: NaN };
}
const durum = W => { const d = durumDenetle(W); return d.length ? ['durum bozuk: ' + d.join(', ')] : []; };

// G-040: tek yönlü platform (karo 2) satırı ve altında boş sütun, zemin 17
function platformBul(W) {
  for (let x = 4; x < W.L.cols - 4; x++) for (let y = 4; y < 15; y++) {
    if (T(W, x, y) !== 2 || T(W, x, y - 1) !== 0 || T(W, x, y - 2) !== 0) continue;
    let bos = true; for (let yy = y + 1; yy < 17; yy++) if (T(W, x, yy) !== 0) bos = false;
    if (bos && sol(T(W, x, 17))) return { x, y };
  }
  return null;
}
senaryo('G-040 tek yönlü platformdaki Lora, altındaki Liam\'a iner', () => {
  const { W, hatalar } = yeni(1, 1); const pl = platformBul(W);
  if (!pl) throw new Error('kurulum: 1. bölümde altı boş tek yönlü platform yok');
  yerlestir(W, pl.x * TS + 3, ZEMIN, 1, pl.x * TS + 1, pl.y * TS); adim(W, 3);
  const r = cek(W); adim(W, 30);
  const s = [];
  if (!r.basladi) s.push('çekiş başlamadı');
  if (r.kare < 0) s.push('çekiş 4 sn içinde bitmedi');
  else if (r.uzak > 25) s.push(`çekiş varışsız bitti (Lora-Liam ${r.uzak.toFixed(1)} px, kare ${r.kare})`);
  const ayak = W.Kr.y + W.Kr.h;
  if (Math.abs(ayak - ZEMIN) > 1) s.push(`Lora zemine inmedi (ayak y=${ayak.toFixed(1)}, zemin ${ZEMIN}, platform ${pl.y * TS})`);
  bilgi.push(`G-040: platform sütun ${pl.x} satır ${pl.y}; çekiş ${r.kare} karede bitti, Lora ayak y=${ayak.toFixed(1)}`);
  return { hatalar, sorun: s.concat(durum(W)) };
});

// G-028: 5. bölüm, tohum 6, sessiz yükleme: asit çukuru sütun 60-63 (satır 17-18 boş, 19 asit)
function cukurKos(px, kx, face, sure = 480) {
  const { W, hatalar } = yeni(5, 6, false);
  for (let c = 60; c <= 63; c++) if (T(W, c, 19) !== 3 || T(W, c, 17) !== 0) throw new Error('kurulum: 5. bölüm tohum 6\'da sütun 60-63 asit çukuru değil');
  yerlestir(W, px * TS, ZEMIN, face, kx * TS, 19 * TS + 2); W.Kr.inv = 0; W.Kr.hp = W.Kr.maxHp;
  adim(W, 1);
  const hp0 = W.Kr.hp, r = cek(W);
  for (let n = 0; n < sure; n++) { adim(W); W.P.x = px * TS; W.P.vx = 0; }
  return { W, hatalar, r, hp0 };
}
senaryo('G-028 asit çukurundaki Lora, kenardaki Liam\'a çıkar', () => {
  const s = [], hatalarT = [];
  for (const [px, kx, face] of [[64.2, 62.5, -1], [64, 61.2, -1], [59.3, 60.6, 1], [58.8, 61.5, 1]]) {
    const { W, hatalar, r, hp0 } = cukurKos(px, kx, face);
    hatalarT.push(...hatalar);
    const ayak = W.Kr.y + W.Kr.h, ad = `Liam sütun ${px}, Lora sütun ${kx}`;
    if (!r.basladi) s.push(`${ad}: çekiş başlamadı`);
    if (ayak > ZEMIN + .5) s.push(`${ad}: Lora çukurda kaldı (ayak y=${ayak.toFixed(1)}, hp ${hp0.toFixed(0)}->${W.Kr.hp.toFixed(0)})`);
    else if (W.Kr.hp < hp0) s.push(`${ad}: Lora çekişten sonra asitten hasar aldı (hp ${hp0.toFixed(0)}->${W.Kr.hp.toFixed(0)})`);
    s.push(...durum(W).map(x => `${ad}: ${x}`));
    bilgi.push(`G-028 ${ad}: çekiş ${r.kare} karede bitti, 8 sn sonra hp ${hp0.toFixed(0)}->${W.Kr.hp.toFixed(0)}, Lora ayak y=${ayak.toFixed(1)}`);
  }
  return { hatalar: hatalarT, sorun: s };
});

// düz zemin: 1. bölümde zemin 17'de en az 10 sütun düz, üstünde 8 satır boş bir yer
function duzBul(W, en = 10) {
  for (let x = 4; x < W.L.cols - en - 4; x++) {
    let ok = true;
    for (let c = x; c < x + en && ok; c++) { if (!sol(T(W, c, 17))) ok = false; for (let y = 9; y < 17; y++) if (T(W, c, y) !== 0) ok = false; }
    if (ok) return x;
  }
  return -1;
}
senaryo('regresyon: düz zeminde çekiş varışla biter', () => {
  const { W, hatalar } = yeni(1, 1); const x = duzBul(W);
  if (x < 0) throw new Error('kurulum: düz zemin yok');
  const s = [];
  for (const kdx of [60, -60, 120]) {
    const px = (x + 5) * TS;
    yerlestir(W, px, ZEMIN, kdx > 0 ? 1 : -1, px + kdx, ZEMIN); adim(W, 3);
    const r = cek(W);
    if (!r.basladi || r.kare < 0) s.push(`Lora ${kdx} px: çekiş başlamadı ya da bitmedi`);
    else if (r.uzak > 25) s.push(`Lora ${kdx} px: varışsız bitti (${r.uzak.toFixed(1)} px)`);
    bilgi.push(`düz zemin, Lora ${kdx} px: ${r.kare} kare, bitişte uzaklık ${r.uzak.toFixed(1)}`);
  }
  return { hatalar, sorun: s.concat(durum(W)) };
});
senaryo('regresyon: kancadaki Lora\'ya Liam çekilir', () => {
  const { W, hatalar } = yeni(2, 1); const hk = W.L.hooks && W.L.hooks[0];
  if (!hk) throw new Error('kurulum: 2. bölümde kanca yok');
  yerlestir(W, hk.x - 60, ZEMIN, 1, hk.x - W.Kr.w / 2, ZEMIN); W.Kr.y = hk.y + 17; W.Kr.anchor = hk; adim(W, 2);
  if (!W.Kr.anchor) throw new Error('kurulum: Lora kancada değil');
  W.pressed.Space = true; let bas = false, son = -1;
  for (let n = 0; n < 120; n++) { adim(W); if (W.P.hpull) bas = true; if (bas && !W.P.hpull) { son = n + 1; break; } }
  const s = [];
  if (!bas) s.push('kanca çekişi başlamadı');
  else if (son < 0) s.push('kanca çekişi 2 sn içinde bitmedi');
  const d = Math.hypot(cen(W.P).x - cen(W.Kr).x, cen(W.P).y - cen(W.Kr).y);
  if (bas && d > 40) s.push(`Liam kancaya varmadı (Liam-Lora ${d.toFixed(1)} px)`);
  bilgi.push(`kanca: çekiş ${son} karede bitti, Liam-Lora ${d.toFixed(1)} px`);
  return { hatalar, sorun: s.concat(durum(W)) };
});
senaryo('regresyon: duvar arkasındaki Lora\'nın çekişi stall ile biter', () => {
  const { W, hatalar } = yeni(1, 1); const x = duzBul(W);
  if (x < 0) throw new Error('kurulum: düz zemin yok');
  const wc = x + 5; for (let y = 2; y < 17; y++) W.L.t[y * W.L.cols + wc] = 1;
  const px = (wc - 3) * TS, kx = (wc + 2) * TS;
  yerlestir(W, px, ZEMIN, 1, kx, ZEMIN); adim(W, 3);
  const r = cek(W);
  const s = [];
  if (!r.basladi) s.push('çekiş başlamadı');
  else if (r.kare < 0) s.push('çekiş 4 sn içinde bitmedi');
  else if (r.kare > 60) s.push(`stall geç bitti (${r.kare} kare)`);
  if (W.Kr.x < (wc + 1) * TS - .5) s.push(`Lora duvarın berisine geçti (x=${W.Kr.x.toFixed(1)}, duvar ${wc * TS}-${(wc + 1) * TS})`);
  bilgi.push(`duvar arkası: çekiş ${r.kare} karede bitti, Lora x=${W.Kr.x.toFixed(1)}`);
  return { hatalar, sorun: s.concat(durum(W)) };
});

for (const b of bilgi) console.log('  ' + b);
if (sorunlar.length) { console.log(`ÇEKİŞ: KALDI (${sorunlar.length} sorun / ${senaryoSayisi} senaryo)`); for (const s of sorunlar) console.log('  - ' + s); process.exit(1); }
console.log(`ÇEKİŞ: GEÇTİ (${senaryoSayisi} senaryo)`);
