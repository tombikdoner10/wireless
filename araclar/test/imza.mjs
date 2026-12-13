// M4 testi (K-019): alfaların imza saldırıları. Şimdilik yalnız Alfa Koşucu (1. bölüm, uzun sıçrama).
// Yeni alfa eklenince ALFA tablosuna bir satır ve gerekirse kendi kaçış tepkisi eklenir; denetimler aynı kalır.
// Denetimler:
//  1. eşitlik: SIG.off=1 iken boss dövüşü taban dosyayla (varsayılan: imza saldırılarından önceki main, eea194c) aynı tohumda kare kare aynı
//     (Liam, Lora, boss x/y/can, düşman sayısı; 2400 kare = 40 sn)
//  2. kaçılabilirlik: hedef hazırlığın başında sabitlenir (belge M4). 0,35 sn sonra 0,33 sn yer değiştirip duran bot 20/20
//     hasarsız; tepkisiz bot >= 18/20 vurulur. Köşe: Liam sol/sağ arena kapısına bitişik, 0,25 sn sonra 0,5 sn yürüyüp duran bot
//     (atılma yok) >= 18/20 hasarsız
//  3. dövüş önce/sonra (bilgi + eşik): aynı basit dövüş botu 8 tohumda SIG açık ve kapalı; ölüm farkı <= 2,
//     ortalama süre ve alınan hasar artışı <= %25
//  4. Lora tek saldırıda ölmez; boss saldırı ortasında ölünce iz kalmaz; saldırı ortasında ölüp restart edince
//     yeni dövüşte saldırı yarıda değil, zamanlayıcı sıfır
//  Her imza saldırı karesinde: alfanın hızı < 900 px/sn (K-028), katı karoyla örtüşme yok, arena içinde, tavana çarpma yok.
// Çalıştırma: node araclar/test/imza.mjs [--dosya yol] [--taban yol]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { oyunuYukle, adim, bolumBaslat, durumDenetle, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html'));
const T0 = Date.now();
let kaldi = 0;
const dogrula = (ad, kosul, bilgi) => { if (!kosul) kaldi++; console.log(`${kosul ? 'GEÇTİ' : 'KALDI'} ${ad}: ${bilgi}`); };
const bilgi = s => console.log('  bilgi: ' + s);
const cen = o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 });
const TS = 16, H = 1 / 60, VMAX = 900;

// alfa tablosu: bölüm, SIG anahtarı, saldırı durumları (hazırlık, saldırı, açık kalma)
const ALFA = [
  { st: 1, k: 'runner', ad: 'Alfa Koşucu uzun sıçrama', hazir: 'sigw', saldiri: ['sigj'], son: 'sigr' },
];

function bekle(W, kosul, sinir, her) {
  for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); }
  return kosul() ? sinir : -1;
}
const koru = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; W.P.inv = 99; W.Kr.inv = 99; };
function dovusBaslat(W) {
  const a = W.L.bossA;
  W.E.length = 0;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.P.vx = W.P.vy = 0;
  W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2; W.Kr.vx = W.Kr.vy = 0;
  if (bekle(W, () => W.inBossFight() && W.S.boss, 120, () => koru(W)) < 0) throw new Error('boss tetiklenmedi');
  bekle(W, () => false, 90, () => koru(W)); // giriş ve uyarı bitsin
  return W.S.boss;
}

// kare kare denetim: alfa imza saldırısındayken
const solV = v => v === 1 || v === 4 || v === 5 || v === 6;
function karoOrtusme(W, e) {
  for (let ty = Math.floor(e.y / TS); ty <= Math.floor((e.y + e.h - .01) / TS); ty++)
    for (let tx = Math.floor(e.x / TS); tx <= Math.floor((e.x + e.w - .01) / TS); tx++)
      if (solV(W.L.t[ty * W.L.cols + tx])) return `${tx},${ty}`;
  return null;
}
function izci(W, al) {
  const ihlal = []; let onceki = null, kare = 0, enHiz = 0;
  const saldiriDurumu = s => s === al.hazir || al.saldiri.includes(s) || s === al.son;
  return {
    ihlal, get kare() { return kare; }, get enHiz() { return enHiz; },
    sifirla() { onceki = null; },
    bak() {
      const e = W.S.boss; if (!e || !e.alive) { onceki = null; return; }
      const a = W.L.bossA;
      if (saldiriDurumu(e.state)) {
        kare++;
        if (onceki && onceki.e === e) {
          const vx = Math.abs(e.x - onceki.x) / H, vy = Math.abs(e.y - onceki.y) / H;
          enHiz = Math.max(enHiz, vx, vy);
          if (vx >= VMAX || vy >= VMAX) ihlal.push(`hız ${vx.toFixed(0)}/${vy.toFixed(0)} px/sn`);
          if (al.saldiri.includes(e.state) && onceki.vy < 0 && e.vy === 0 && !e.onGround && W.S.hitstop <= 0) ihlal.push(`tavana çarptı (y ${e.y.toFixed(1)})`);
        }
        const k = karoOrtusme(W, e); if (k) ihlal.push(`katı karo ${k} ile örtüşme`);
        if (e.x < (a.gx0 + 1) * TS - .5 || e.x + e.w > a.gx1 * TS + .5) ihlal.push(`arena dışında (x ${e.x.toFixed(1)})`);
        onceki = { e, x: e.x, y: e.y, vy: e.vy };
      } else onceki = null;
    },
  };
}

// 1. eşitlik
function iz(dosya, st, sigKapat) {
  const { W, hatalar } = oyunuYukle({ dosya, tohum: 900 + st, ses: false });
  if (sigKapat) { if (!W.SIG) throw new Error('SIG tablosu yok'); W.SIG.off = 1; }
  bolumBaslat(W, st);
  const a = W.L.bossA;
  W.E.length = 0;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2;
  const satir = [];
  for (let f = 0; f < 2400; f++) {
    for (const k in W.keys) W.keys[k] = false;
    W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp;
    const b = W.S.boss;
    if (b && b.alive) {
      const d = cen(b).x - cen(W.P).x;
      if (f % 240 >= 160) { if (Math.abs(d) < 200) W.keys[d > 0 ? 'ArrowLeft' : 'ArrowRight'] = true; } /* uzaklaş: imza saldırı menzili */
      else if (Math.abs(d) > 30) W.keys[d > 0 ? 'ArrowRight' : 'ArrowLeft'] = true;
      if (f % 9 === 0) W.pressed.KeyQ = true;
      if (f % 97 === 0) W.pressed.ArrowUp = true;
      if (f % 211 === 0) W.pressed.KeyE = true;
    } else W.keys.ArrowRight = true;
    adim(W);
    const P = W.P, K = W.Kr;
    satir.push([P.x, P.y, K.x, K.y, b ? b.x : 0, b ? b.y : 0, b ? b.hp : 0, W.E.length, W.S.mode].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(','));
  }
  return { satir, hatalar };
}
function tabanDosya() {
  const t = arg('taban', null);
  if (t) return t;
  try {
    const metin = execFileSync('git', ['show', 'eea194c:index.html'] /* imza saldırıları eklenmeden önceki main (kararli-30 sonrası); sabit taban */, { cwd: KOK, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
    const yol = path.join(os.tmpdir(), `imza_taban_${process.pid}.html`);
    fs.writeFileSync(yol, metin);
    return yol;
  } catch { return null; }
}
function esitlik() {
  const taban = tabanDosya();
  if (!taban) { bilgi('eşitlik: taban dosya yok (git main okunamadı); ATLANDI'); return; }
  const ayni = fs.readFileSync(taban, 'utf8') === fs.readFileSync(DOSYA, 'utf8');
  for (const al of ALFA) {
    try {
      const y = iz(DOSYA, al.st, true), t = iz(taban, al.st, false);
      let fark = -1;
      for (let i = 0; i < y.satir.length; i++) if (y.satir[i] !== t.satir[i]) { fark = i; break; }
      dogrula(`eşitlik bölüm ${al.st} (SIG.off)`, fark < 0 && !y.hatalar.length,
        fark < 0 ? `2400 kare aynı${ayni ? ' (taban dosya bu dosyayla aynı: denetim anlamsız)' : ''}` : `ilk fark kare ${fark}: yeni [${y.satir[fark]}] taban [${t.satir[fark]}]`);
    } catch (e) { dogrula(`eşitlik bölüm ${al.st}`, false, `hata: ${e.message}`); }
  }
  if (!arg('taban', null)) try { fs.unlinkSync(taban); } catch {}
}

// 2. kaçılabilirlik. Her denemede alfa ve Liam yerleştirilir, imza saldırısı zorla başlatılır.
function rastgele(t) { let a = t | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function yerlestir(W, b, r) {
  const a = W.L.bossA, lo = (a.gx0 + 1) * TS + 4, hi = a.gx1 * TS - 4, zemin = a.y;
  for (let n = 0; n < 200; n++) {
    const d = 100 + r() * 200, yon = r() < .5 ? -1 : 1, px = lo + 20 + r() * (hi - lo - 40), bx = px - yon * d;
    const arka = yon > 0 ? hi - px : px - lo; // Liam'ın alfadan uzak yanındaki boşluk
    if (bx - b.w / 2 < lo || bx + b.w / 2 > hi || arka < 170) continue;
    Object.assign(b, { x: bx - b.w / 2, y: zemin - b.h, vx: 0, vy: 0, kb: 0, state: 'walk', cd: 0, sigT: 0, stun: 0, stag: 0, tele: 0, roarCd: 0, hitC: 0, alertT: 0, jx: 0, onGround: true, t: 0 });
    Object.assign(W.P, { x: px - W.P.w / 2, y: zemin - W.P.h, vx: 0, vy: 0, en: W.P.maxEn, inv: 0, hurtT: 0, dashT: 0, atk: null, onGround: true });
    return true;
  }
  return false;
}
function kacis(W, al, tepki, r, izc) {
  const b = W.S.boss;
  W.E.splice(0, W.E.length, b); W.proj.length = 0;
  for (const k in W.keys) W.keys[k] = false;
  if (!yerlestir(W, b, r)) throw new Error('yerleşim bulunamadı');
  W.Kr.x = W.P.x - 40; W.Kr.y = W.P.y + W.P.h - W.Kr.h; W.Kr.vx = W.Kr.vy = 0; W.Kr.inv = 99;
  izc.sifirla();
  let hazirKare = 0, bitti = 0, vuruldu = false, basladi = false, yon = 0, durX = 0, x0 = W.P.x;
  for (let f = 0; f < 300; f++) {
    W.Kr.inv = 99; W.Kr.hp = W.Kr.maxHp;
    const en0 = W.P.en;
    if (b.state === al.hazir) { basladi = true; hazirKare++; }
    if (tepki && basladi && hazirKare >= 21 && hazirKare < 41) { // 0,35 sn sonra 20 kare (0,33 sn) yer değiştirir, sonra durur
      if (!yon) yon = Math.sign(cen(W.P).x - cen(b).x) || 1;
      W.keys[yon > 0 ? 'ArrowRight' : 'ArrowLeft'] = true;
    } else if (tepki && basladi) { W.keys.ArrowRight = W.keys.ArrowLeft = false; if (!durX && hazirKare >= 41 && Math.abs(W.P.vx) < 1) durX = W.P.x; }
    adim(W); izc.bak();
    if (b.state === al.hazir && hazirKare === 10 || al.saldiri.includes(b.state) && f % 15 === 0) W.draw(); // işaret çizimi hatasız çalışmalı
    if (W.P.en < en0 - 2 || W.P.hurtT > .2) vuruldu = true;
    if (basladi && b.state === al.son) bitti++;
    if (bitti > 3 || (basladi && b.state === 'walk')) break;
    if (!basladi && f > 10) throw new Error(`saldırı başlamadı (durum ${b.state})`);
  }
  for (const k in W.keys) W.keys[k] = false;
  if (tepki) kacisIz.push({ yer: W.P.x - x0, durdu: !!durX, inisTe: b.state === al.son || b.state === 'walk' ? Math.abs(cen(b).x - cen(W.P).x) : null });
  return vuruldu;
}
const kacisIz = [];
function kacilabilirlik(al, izc0) {
  const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum: 70 + al.st, ses: false });
  bolumBaslat(W, al.st); dovusBaslat(W);
  const izc = izc0(W);
  const r = rastgele(1234 + al.st);
  let tepkili = 0, tepkisiz = 0;
  for (let i = 0; i < 20; i++) if (kacis(W, al, true, r, izc)) tepkili++;
  for (let i = 0; i < 20; i++) if (kacis(W, al, false, r, izc)) tepkisiz++;
  const iz = kacisIz.splice(0), yerler = iz.map(z => Math.abs(z.yer)), mesafe = iz.map(z => z.inisTe).filter(v => v !== null);
  dogrula(`kaçış ${al.ad} (0,35 sn sonra yer değiştirip duran bot)`, tepkili === 0 && iz.every(z => z.durdu), `${20 - tepkili}/20 hasarsız; durdu ${iz.filter(z => z.durdu).length}/20; yer değişimi ${Math.min(...yerler).toFixed(0)}-${Math.max(...yerler).toFixed(0)} px, inişte alfa-Liam uzaklığı ${Math.min(...mesafe).toFixed(0)}-${Math.max(...mesafe).toFixed(0)} px`);
  dogrula(`tepkisiz ${al.ad}`, tepkisiz >= 18, `${tepkisiz}/20 vuruldu`);
  dogrula(`hata ${al.ad} kaçış`, !hatalar.length, hatalar.map(h => h.split('\n')[0]).join('; ') || 'yok');
  return izc;
}

// köşe: Liam sol ya da sağ arena kapısına bitişik (aralık 0) ya da kapıdan 24 px uzakta; alfa açık tarafta 100-300 px.
// 1. bölümde atılma (dash) yok: bot yalnız yürür. Hazırlık başladıktan 0,25 sn sonra tepki verir:
//   0,5 sn alfaya doğru (duvardan uzağa, havadaki alfanın altından) yürür, sonra durur. Yalnız imza saldırısının vuruşu sayılır.
// Çare: yalnız iniş yeri vurur (havadaki gövde teması yok); kaldırılınca bitişik köşe kalır.
function kose(W, al, taraf, aralik, tepki, r, izc) {
  const b = W.S.boss, a = W.L.bossA, zemin = a.y;
  W.E.splice(0, W.E.length, b); W.proj.length = 0;
  for (const k in W.keys) W.keys[k] = false;
  const px = taraf < 0 ? (a.gx0 + 1) * TS + .5 + aralik : a.gx1 * TS - W.P.w - .5 - aralik, d = 100 + r() * 200, bx = px + W.P.w / 2 - taraf * d;
  Object.assign(b, { x: bx - b.w / 2, y: zemin - b.h, vx: 0, vy: 0, kb: 0, state: 'walk', cd: 0, sigT: 0, stun: 0, stag: 0, tele: 0, roarCd: 0, hitC: 0, alertT: 0, jx: 0, onGround: true, t: 0 });
  Object.assign(W.P, { x: px, y: zemin - W.P.h, vx: 0, vy: 0, en: W.P.maxEn, inv: 0, hurtT: 0, dashT: 0, atk: null, onGround: true });
  W.Kr.x = W.P.x - taraf * 20; W.Kr.y = zemin - W.Kr.h; W.Kr.vx = W.Kr.vy = 0; W.Kr.inv = 99;
  izc.sifirla();
  const sald = s => s === al.hazir || al.saldiri.includes(s) || s === al.son;
  const icYon = taraf < 0 ? 'ArrowRight' : 'ArrowLeft';
  let hazirKare = 0, bitti = 0, vuruldu = false, basladi = false, dash = false, f0 = -1; const x0 = W.P.x;
  for (let f = 0; f < 300; f++) {
    W.Kr.inv = 99; W.Kr.hp = W.Kr.maxHp;
    const en0 = W.P.en;
    if (b.state === al.hazir) { basladi = true; hazirKare++; }
    if (tepki && basladi && hazirKare >= 15) { if (f0 < 0) f0 = f; for (const k in W.keys) W.keys[k] = false; if (f - f0 < 30) W.keys[icYon] = true; }
    const s0 = b.state;
    adim(W); izc.bak();
    if (W.P.dashT > 0) dash = true;
    if ((sald(s0) || sald(b.state)) && (W.P.en < en0 - 2 || W.P.hurtT > .2 && W.P.en < en0)) vuruldu = true;
    if (basladi && b.state === al.son) bitti++;
    if (bitti > 3 || (basladi && b.state === 'walk')) break;
    if (!basladi && f >= 20) break;
  }
  for (const k in W.keys) W.keys[k] = false;
  if (dash) throw new Error('köşe: bot atılma kullandı');
  if (tepki) koseIz.push({ basladi, yer: Math.abs(W.P.x - x0), inis: Math.abs(cen(b).x - cen(W.P).x) });
  return vuruldu;
}
const koseIz = [];
function koseler(al, izc0) {
  const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum: 90 + al.st, ses: false });
  bolumBaslat(W, al.st); dovusBaslat(W);
  const izc = izc0(W);
  for (const aralik of [0, 24]) for (const taraf of [-1, 1]) {
    const ad = `${taraf < 0 ? 'sol' : 'sağ'} kapı${aralik ? ` +${aralik} px` : ' bitişik'}`, r = rastgele(4321 + al.st + taraf + aralik);
    let tepkili = 0, tepkisiz = 0;
    for (let i = 0; i < 20; i++) if (kose(W, al, taraf, aralik, true, r, izc)) tepkili++;
    const iz = koseIz.splice(0), bas = iz.filter(z => z.basladi);
    for (let i = 0; i < 20; i++) if (kose(W, al, taraf, aralik, false, r, izc)) tepkisiz++;
    koseIz.length = 0;
    const y = bas.map(z => z.yer), m = bas.map(z => z.inis);
    dogrula(`köşe ${ad} ${al.ad} (0,25 sn tepki, yürüyüp duran bot, atılmasız)`, tepkili <= 2,
      `${20 - tepkili}/20 hasarsız; saldırı başladı ${bas.length}/20${bas.length ? `; yer değişimi ${Math.min(...y).toFixed(0)}-${Math.max(...y).toFixed(0)} px, saldırı sonunda alfa-Liam ${Math.min(...m).toFixed(0)}-${Math.max(...m).toFixed(0)} px` : ''}`);
    bilgi(`köşe ${ad} ${al.ad}: tepkisiz bot ${tepkisiz}/20 vuruldu`);
  }
  dogrula(`hata ${al.ad} köşe`, !hatalar.length, hatalar.map(h => h.split('\n')[0]).join('; ') || 'yok');
}

// 3. dövüş botu: 240 karelik döngü; ilk 120 karede yaklaşıp Q'ya basar, kalan 120 karede enerjisi 50 ve üstündeyse alfadan
// 150-250 px uzakta durur (geri çekilirken kapıya dayanabilir) (imza saldırı menzili; 1. bölümde W kilitli olduğu için ateş etmez; uzakta enerji tükendiği için
// enerjisi 50'nin altındaysa yakında kalıp vurur). Enerji 25'in altındaysa uzaklaşır (kan toplamaz;
// boss vuruşu enerji verir). İmza saldırıdan habersiz, kaçmaz; açık ve kapalıda aynı bot.
function dovus(st, tohum, sigKapat, izcler, al) {
  const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum, ses: false });
  W.SIG.off = sigKapat ? 1 : 0;
  bolumBaslat(W, st); const b = dovusBaslat(W); const izc = izci(W, al); izcler.push(izc);
  W.P.inv = 0; W.Kr.inv = 0; W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp;
  let hasar = 0, f = 0, olum = 0, sigN = 0, oncekiDurum = '', sigHasar = 0, sigVurus = 0;
  for (; f < 7200; f++) {
    for (const k in W.keys) W.keys[k] = false;
    if (!b.alive || W.S.boss !== b) break;
    if (W.S.mode === 'dead') { olum = 1; break; }
    const d = cen(b).x - cen(W.P).x, ad = Math.abs(d), yon = d > 0 ? 'ArrowRight' : 'ArrowLeft', geri = d > 0 ? 'ArrowLeft' : 'ArrowRight';
    const uzak = f % 240 >= 120 && W.P.en >= 50;
    if (W.P.en < 25 && ad < 160) W.keys[geri] = true;
    else if (uzak) { if (ad < 150) W.keys[geri] = true; else if (ad > 250) W.keys[yon] = true; }
    else if (ad > 34) W.keys[yon] = true;
    else if (Math.sign(d) !== W.P.face) W.keys[yon] = true;
    if (ad < 60 && f % 10 === 0) W.pressed.KeyQ = true;
    const en0 = W.P.en;
    adim(W); izc.bak();
    if (W.P.hurtT > .2 && W.P.en < en0) { hasar += en0 - W.P.en; if (b.state === 'sigj' || b.state === 'sigr' && b.t < .05) { sigHasar += en0 - W.P.en; sigVurus++; } }
    if (b.state === 'sigw' && oncekiDurum !== 'sigw') sigN++;
    oncekiDurum = b.state;
  }
  return { sure: f / 60, hasar, olum, bitti: !b.alive, sigN, sigHasar, sigVurus, hata: hatalar.length };
}
function dovusOlcum(al, izcler) {
  const sonuc = { on: [], off: [] };
  for (let t = 1; t <= 8; t++) { sonuc.on.push(dovus(al.st, 500 + t, false, izcler, al)); sonuc.off.push(dovus(al.st, 500 + t, true, izcler, al)); }
  const ozet = l => ({ olum: l.reduce((s, x) => s + x.olum, 0), sure: l.reduce((s, x) => s + x.sure, 0) / l.length, hasar: l.reduce((s, x) => s + x.hasar, 0) / l.length, bitti: l.filter(x => x.bitti).length, sig: l.reduce((s, x) => s + x.sigN, 0), sigV: l.reduce((s, x) => s + x.sigVurus, 0), sigH: l.reduce((s, x) => s + x.sigHasar, 0) / l.length, hata: l.reduce((s, x) => s + x.hata, 0) });
  const A = ozet(sonuc.on), K = ozet(sonuc.off);
  const satir = (ad, o) => `${ad}: ölüm ${o.olum}/8, boss ölen ${o.bitti}/8, ort. süre ${o.sure.toFixed(1)} sn, ort. alınan hasar ${o.hasar.toFixed(1)}, imza saldırı ${o.sig} (Liam'a isabet ${o.sigV}, ort. imza hasarı ${o.sigH.toFixed(1)})`;
  bilgi(`dövüş ${al.ad} ${satir('SIG kapalı', K)}`);
  bilgi(`dövüş ${al.ad} ${satir('SIG açık  ', A)}`);
  bilgi(`dövüş ${al.ad} tohum başına (açık/kapalı süre, hasar): ${sonuc.on.map((x, i) => `${x.sure.toFixed(0)}/${sonuc.off[i].sure.toFixed(0)} ${x.hasar.toFixed(0)}/${sonuc.off[i].hasar.toFixed(0)}${x.olum ? ' Ö' : ''}${sonuc.off[i].olum ? ' ö' : ''}`).join(' · ')}`);
  dogrula(`dövüş ${al.ad} imza saldırı kullanıldı`, A.sig > 0 && K.sig === 0, `açık ${A.sig}, kapalı ${K.sig}`);
  dogrula(`dövüş ${al.ad} ölüm farkı <= 2`, A.olum - K.olum <= 2, `${A.olum} - ${K.olum}`);
  dogrula(`dövüş ${al.ad} süre artışı <= %25`, A.sure <= K.sure * 1.25, `${A.sure.toFixed(1)} / ${K.sure.toFixed(1)} sn (${((A.sure / K.sure - 1) * 100).toFixed(0)}%)`);
  dogrula(`dövüş ${al.ad} hasar artışı <= %25`, A.hasar <= Math.max(K.hasar * 1.25, K.hasar + 5), `${A.hasar.toFixed(1)} / ${K.hasar.toFixed(1)} (${K.hasar ? ((A.hasar / K.hasar - 1) * 100).toFixed(0) : '-'}%)`);
  dogrula(`dövüş ${al.ad} hata`, !A.hata && !K.hata, `${A.hata + K.hata}`);
}

// 4. Lora, boss ölümü, restart
function saldiriyaKadar(W, b, durum, sinir = 200) { return bekle(W, () => b.state === durum, sinir, () => { W.Kr.hp = Math.max(W.Kr.hp, 1); }); }
function guvenlik(al, izc0) {
  // Lora: Liam'ın hemen yanında, tepkisiz; Liam dokunulmaz
  {
    const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum: 80 + al.st, ses: false });
    bolumBaslat(W, al.st); const b = dovusBaslat(W); const izc = izc0(W);
    W.E.splice(0, W.E.length, b); yerlestir(W, b, rastgele(5));
    W.P.inv = 99; W.Kr.x = W.P.x + W.P.w / 2 - W.Kr.w / 2; W.Kr.y = W.P.y + W.P.h - W.Kr.h; W.Kr.vx = W.Kr.vy = 0; W.Kr.inv = 0; W.Kr.hp = W.Kr.maxHp;
    let enAz = W.Kr.hp; const hp0 = W.Kr.hp;
    for (let f = 0; f < 200; f++) { W.P.inv = 99; adim(W); izc.bak(); enAz = Math.min(enAz, W.Kr.hp); if (b.state === al.son) break; }
    const gm = W.ZT[al.k].dmg * b.dm * 1.25 * W.SIG[al.k].dmg;
    dogrula(`Lora ${al.ad}`, enAz > 0 && W.S.mode === 'play' && gm < W.Kr.maxHp, `Lora canı ${hp0} → ${enAz.toFixed(1)} (vuruş ${(hp0 - enAz).toFixed(1)}); öfkeli en çok ${gm.toFixed(1)} < ${W.Kr.maxHp}`);
    dogrula(`Lora ${al.ad} hata`, !hatalar.length, hatalar.map(h => h.split('\n')[0]).join('; ') || 'yok');
  }
  // alçak tavan: arenaya yapay tavan konur (zeminden 5 ve 6 karo yukarıda); saldırı tavana çarpmaz, karoya gömülmez
  for (const kat of [5, 6]) {
    const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum: 83 + al.st, ses: false });
    bolumBaslat(W, al.st); const b = dovusBaslat(W); const izc = izc0(W);
    const a = W.L.bossA, ty = a.y / TS - kat;
    for (let tx = a.gx0 + 1; tx < a.gx1; tx++) W.L.t[ty * W.L.cols + tx] = 1;
    const r = rastgele(8 + kat); let n = 0;
    for (let i = 0; i < 6; i++) { kacis(W, al, false, r, izc); n++; }
    const ih = izc.ihlal.length;
    dogrula(`alçak tavan ${kat} karo ${al.ad}`, !ih && !hatalar.length, `${n} saldırı, ${izc.kare} kare; ${ih ? izc.ihlal.slice(0, 3).join('; ') : 'tavan ve karo temiz'}${hatalar.length ? '; ' + hatalar[0].split('\n')[0] : ''}`);
  }
  // boss saldırı ortasında ölür: iz kalmaz, kapılar açılır, çizim çalışır
  for (const durum of [al.hazir, ...al.saldiri]) {
    const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum: 81 + al.st, ses: false });
    bolumBaslat(W, al.st); const b = dovusBaslat(W);
    W.E.splice(0, W.E.length, b); yerlestir(W, b, rastgele(6)); W.P.inv = 99;
    const n = saldiriyaKadar(W, b, durum);
    if (n < 0) { dogrula(`boss ölümü (${durum})`, false, 'duruma gelinmedi'); continue; }
    W.hurtEnemy(b, 99999, { type: 'q', dir: 1, x: b.x, kb: 0 });
    for (let f = 0; f < 150; f++) { W.P.inv = 99; adim(W); if (f % 30 === 0) W.draw(); }
    const a = W.L.bossA, kapi = c => { let k = 0; for (let y = 0; y < 17; y++) if (W.L.t[y * W.L.cols + c] === 4) k++; return k; };
    const d = durumDenetle(W);
    dogrula(`boss ${durum} sırasında ölür`, a.dead && W.S.boss === null && !b.alive && !kapi(a.gx0) && !kapi(a.gx1) && !W.E.some(e => e.alive && e.giant) && !d.length && !hatalar.length,
      `ölü=${a.dead}, S.boss=${W.S.boss ? 'var' : 'yok'}, kapı ${kapi(a.gx0)}/${kapi(a.gx1)}, ${d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz'}`);
  }
  // Liam saldırı ortasında ölür, restart: yeni dövüşte alfa saldırıda değil, zamanlayıcı sıfırdan
  for (const durum of [al.hazir, ...al.saldiri]) {
    const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum: 82 + al.st, ses: false });
    bolumBaslat(W, al.st); const b = dovusBaslat(W);
    W.E.splice(0, W.E.length, b); yerlestir(W, b, rastgele(7));
    const n = saldiriyaKadar(W, b, durum);
    if (n < 0) { dogrula(`restart (${durum})`, false, 'duruma gelinmedi'); continue; }
    W.P.inv = 0; W.P.dashT = 0; W.P.en = 1; W.hurtPlayer(50, cen(b).x);
    const olu = W.S.mode === 'dead';
    adim(W, 60); W.draw(); W.restart();
    const temiz1 = W.E.length === 0 && W.S.boss === null && W.S.mode === 'play';
    let b2 = null;
    try { b2 = dovusBaslat(W); } catch (e) { dogrula(`restart (${durum})`, false, e.message); continue; }
    const sg = W.SIG[al.k];
    const taze = b2 !== b && !(b2.state === al.hazir || al.saldiri.includes(b2.state) || b2.state === al.son) && b2.sigT > sg.cd - 3;
    adim(W, 30); W.draw();
    const d = durumDenetle(W);
    dogrula(`restart Liam ${durum} sırasında öldü`, olu && temiz1 && taze && !d.length && !hatalar.length,
      `ölüm=${olu}, restart sonrası temiz=${temiz1}, yeni alfa durum=${b2.state} sigT=${(+b2.sigT).toFixed(2)} (cd ${sg.cd}), ${d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz'}`);
  }
}

// yapı: SIG tablosu, hazırlık >= 0,6 sn, hasar çarpanı <= 1 (alfanın kendi vuruşunu geçmez)
{
  const { W } = oyunuYukle({ dosya: DOSYA, tohum: 1, ses: false });
  const S = W.SIG;
  dogrula('SIG tablosu', !!S && 'off' in S && ALFA.every(al => S[al.k]), S ? `anahtarlar: ${Object.keys(S).join(', ')}` : 'yok');
  if (!S) { console.log(`İMZA: KALDI (${((Date.now() - T0) / 1000).toFixed(1)} sn)`); process.exit(1); }
  for (const al of ALFA) {
    const s = S[al.k];
    dogrula(`SIG.${al.k}`, s.tel >= .6 && s.dmg > 0 && s.dmg <= 1 && s.cd >= 5 && s.cd <= 7, JSON.stringify(s));
  }
}
esitlik();
for (const al of ALFA) {
  const izcler = [];
  const izc0 = W => { const z = izci(W, al); izcler.push(z); return z; };
  kacilabilirlik(al, izc0);
  koseler(al, izc0);
  guvenlik(al, izc0);
  dovusOlcum(al, izcler);
  const ihlal = izcler.flatMap(z => z.ihlal), kare = izcler.reduce((s, z) => s + z.kare, 0), enHiz = Math.max(...izcler.map(z => z.enHiz));
  dogrula(`kare kare ${al.ad}`, kare > 0 && !ihlal.length, `${kare} saldırı karesi, en yüksek hız ${enHiz.toFixed(0)} px/sn; ${ihlal.length ? ihlal.slice(0, 5).join('; ') : 'hız, karo, arena, tavan temiz'}`);
}
const sure = ((Date.now() - T0) / 1000).toFixed(1);
console.log(kaldi ? `İMZA: KALDI (${kaldi} denetim, ${sure} sn)` : `İMZA: GEÇTİ (${ALFA.map(a => a.ad).join(', ')}; ${sure} sn)`);
process.exit(kaldi ? 1 : 0);
