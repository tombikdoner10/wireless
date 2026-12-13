// G-050 testi (K-019, M4): Alfa Şişkin (4. bölüm) imza saldırısı, gaz halkası. imza.mjs'ten ayrı dosya (paralel yazar G-049 imza_kalkan.mjs).
// Denetimler (brif G-050 ölçütleri):
//  1. eşitlik: SIG.off=1 iken 4. bölüm boss dövüşü taban dosyayla (varsayılan c7c94ca, kararli-39) kare kare aynı (2400 kare = 40 sn;
//     Liam, Lora, boss x/y/can, düşman sayısı, mod). Yöntem imza.mjs'teki eşitlikle aynı.
//  2. kaçış: hazırlık başladıktan 0,25 sn sonra tepki veren bot. Tepki: yerinde durur, halkanın Liam'a doğru gelen ucu Liam'ın yakın kenarına
//     30 px kalınca zıplar (zıplama tuşu 8 kare basılı; atılma kullanılmaz). Açık zeminde ve köşede (sol/sağ kapı bitişik ve +24 px) >= 18/20 hasarsız.
//     Halkanın kapıya çarpınca ne yaptığı (o yanın sönmesi) bilgi olarak yazılır.
//  3. habersiz hareketli dövüş botu (imza.mjs'teki dövüş botu + her 97 karede bir zıplama): imza saldırılarının %25-70'inde vurulur (akıl sağlığı bandı, lider kararı).
//  4. tepkisiz bot (yerinde duran) 20/20 vurulur (açık zemin ve dört köşe).
//  5. bir saldırının hasarı (birikmiş) <= alfanın normal vuruşu (patlama: ZT.bloater.dmg * dm); halka hedef başına en çok bir kez vurur
//     (Liam halkanın ucunda yerinde tutulsa bile).
//  6. boss ölümü (hazırlıkta ve halka yayılırken), Liam ölümü + restart, ana menüye dönüş (goTitle) sonrası halka kalmaz, durum temiz,
//     yeni dövüşte zamanlayıcı baştan.
//  7. halkanın uçları her karede < 900 px/sn ilerler, arena içinde kalır, katı karoya girmez.
//  8. dövüş toplam hasarı ve ölüm oranı (bilgi; 12 tohum, en az 20 imza saldırısı denetlenir).
//  9. Lora: halka Lora'ya mevcut patlama kuralıyla (hurtLora × BAL.boom.lora) vurur; Lora ölmez (yan yana tepkisiz denemede ve dövüşte).
// Çalıştırma: node araclar/test/imza_siskin.mjs [--dosya yol] [--taban yol] [--sig JSON]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { oyunuYukle, adim, bolumBaslat, durumDenetle, KOK } from './kosum.mjs';
import { g074Uygula } from './g074.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html'));
const SIGEK = arg('sig', null) ? JSON.parse(arg('sig')) : null;
const ST = 4, TS = 16, H = 1 / 60, VMAX = 900, TABAN = 'c7c94ca';
const T0 = Date.now();
let kaldi = 0;
const dogrula = (ad, kosul, bilgi) => { if (!kosul) kaldi++; console.log(`${kosul ? 'GEÇTİ' : 'KALDI'} ${ad}: ${bilgi}`); };
const bilgi = s => console.log('  bilgi: ' + s);
const cen = o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 });
const GECICI = fs.mkdtempSync(path.join(os.tmpdir(), 'siskin-'));

// goTitle kodun içinde kapalı: test kopyasına kanca eklenir (menu.mjs gibi); teslim edilen dosya değişmez
function kancali(dosya) {
  const h = fs.readFileSync(dosya, 'utf8'), a = h.indexOf('<script>'), b = h.lastIndexOf('</script>');
  const kod = h.slice(a + 8, b), son = kod.lastIndexOf('}');
  const f = path.join(GECICI, 'k.html');
  fs.writeFileSync(f, h.slice(0, a + 8) + kod.slice(0, son) + ';globalThis.__GT=goTitle;' + kod.slice(son) + h.slice(b));
  return f;
}
const DOSYAK = kancali(DOSYA);
const yukle = o => { const r = oyunuYukle({ ses: false, ...o, dosya: o.dosya || DOSYAK }); if (SIGEK && r.W.SIG) for (const k in SIGEK) Object.assign(r.W.SIG[k], SIGEK[k]); return r; };

function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); } return kosul() ? sinir : -1; }
const koru = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; W.P.inv = 99; W.Kr.inv = 99; };
function dovusBaslat(W) {
  const a = W.L.bossA;
  W.E.length = 0;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.P.vx = W.P.vy = 0;
  W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2; W.Kr.vx = W.Kr.vy = 0;
  if (bekle(W, () => W.inBossFight() && W.S.boss, 120, () => koru(W)) < 0) throw new Error('boss tetiklenmedi');
  bekle(W, () => false, 90, () => koru(W));
  return W.S.boss;
}
const sigDurum = s => s === 'sigw' || s === 'sigr';

// 7. halka izci: her karede uçların hızı, arena sınırı, katı karo; kapıya/duvara çarpan uçlar sayılır
const solV = v => v === 1 || v === 4 || v === 5 || v === 6;
function halkaIzci(W) {
  const ihlal = []; let onceki = null, kare = 0, enHiz = 0, kapi = 0, menzil = 0;
  return {
    ihlal, get kare() { return kare; }, get enHiz() { return enHiz; }, get kapi() { return kapi; }, get menzil() { return menzil; },
    bak() {
      const b = W.S.boss, g = b && b.sigG, a = W.L.bossA, lo = (a.gx0 + 1) * TS, hi = a.gx1 * TS;
      if (onceki && (!g || g !== onceki.g)) { const s = W.SIG.bloater; for (const k of ['l', 'r']) { const x = onceki.g[k]; if (x <= lo + .5 || x >= hi - .5) kapi++; else if (Math.abs(x - onceki.g.x) >= s.rmax - .5) menzil++; } }
      if (!g) { onceki = null; return; }
      kare++;
      for (const k of ['l', 'r']) {
        const x = g[k];
        if (onceki && onceki.g === g) { const v = Math.abs(x - onceki[k]) / H; enHiz = Math.max(enHiz, v); if (v >= VMAX) ihlal.push(`halka hızı ${v.toFixed(0)} px/sn`); }
        if (x < lo - .01 || x > hi + .01) ihlal.push(`halka arena dışında (${x.toFixed(1)})`);
        if (solV(W.L.t[Math.floor((g.y - 4) / TS) * W.L.cols + Math.floor(Math.min(Math.max(x, lo), hi - .01) / TS)])) ihlal.push(`halka katı karoda (${x.toFixed(0)})`);
      }
      onceki = { g, l: g.l, r: g.r };
    },
  };
}

// 1. eşitlik
function iz(dosya, sigKapat) {
  const { W, hatalar } = oyunuYukle({ dosya, tohum: 900 + ST, ses: false });
  if (sigKapat) { if (!W.SIG) throw new Error('SIG tablosu yok'); W.SIG.off = 1; }
  bolumBaslat(W, ST);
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
      if (f % 240 >= 160) { if (Math.abs(d) < 200) W.keys[d > 0 ? 'ArrowLeft' : 'ArrowRight'] = true; }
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
function esitlik() {
  let taban = arg('taban', null), gecici = false;
  if (!taban) {
    try {
      const metin = execFileSync('git', ['show', TABAN + ':index.html'], { cwd: KOK, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
      taban = path.join(GECICI, 'taban.html'); fs.writeFileSync(taban, g074Uygula(metin)); gecici = true; /* G-074: tabana bölüm uzunluğu değişikliği uygulanır */
    } catch { bilgi(`eşitlik: taban ${TABAN} okunamadı; ATLANDI`); return; }
  }
  try {
    const y = iz(DOSYA, true), t = iz(taban, false);
    let fark = -1;
    for (let i = 0; i < y.satir.length; i++) if (y.satir[i] !== t.satir[i]) { fark = i; break; }
    dogrula(`eşitlik bölüm ${ST} (SIG.off, taban ${arg('taban', TABAN)})`, fark < 0 && !y.hatalar.length, fark < 0 ? '2400 kare aynı' : `ilk fark kare ${fark}: yeni [${y.satir[fark]}] taban [${t.satir[fark]}]`);
  } catch (e) { dogrula(`eşitlik bölüm ${ST}`, false, `hata: ${e.message}`); }
}

// 2/4/5. kaçış: alfa ve Liam yerleştirilir, imza saldırısı zorla başlatılır (sigT 0, cd 0); başladıktan sonra normal patlama susturulur
function rastgele(t) { let a = t | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function yerlestir(W, b, px, bx) {
  const a = W.L.bossA, zemin = a.y;
  Object.assign(b, { x: bx - b.w / 2, y: zemin - b.h, vx: 0, vy: 0, kb: 0, state: 'walk', cd: 0, sigT: 0, sigG: null, stun: 0, stag: 0, tele: 0, roarCd: 0, hitC: 0, alertT: 0, jx: 0, onGround: true, t: 0 });
  Object.assign(W.P, { x: px - W.P.w / 2, y: zemin - W.P.h, vx: 0, vy: 0, en: W.P.maxEn, inv: 0, hurtT: 0, dashT: 0, atk: null, onGround: true });
}
// tepki: 'zipla' | 'yok' (yerinde durur) | 'sabit' (Liam yerinde tutulur, birikme denetimi)
function deneme(W, tepki, px, bx, izc) {
  const b = W.S.boss;
  W.E.splice(0, W.E.length, b); W.proj.length = 0;
  for (const k in W.keys) W.keys[k] = false;
  yerlestir(W, b, px, bx);
  W.Kr.x = W.P.x - Math.sign(bx - px) * 30; W.Kr.y = W.P.y + W.P.h - W.Kr.h; W.Kr.vx = W.Kr.vy = 0; W.Kr.inv = 99;
  const x0 = W.P.x;
  let hazir = 0, basladi = false, hasar = 0, vuruldu = false, zipla = 0, dash = false, gordu = false;
  for (let f = 0; f < 400; f++) {
    W.Kr.inv = 99; W.Kr.hp = W.Kr.maxHp;
    if (tepki === 'sabit') { W.P.x = x0; W.P.vx = 0; }
    if (b.state === 'sigw') { basladi = true; hazir++; }
    if (basladi && !sigDurum(b.state)) b.cd = 9; // normal patlama susturulur
    if (basladi) b.cd = Math.max(b.cd, 2);
    for (const k in W.keys) W.keys[k] = false;
    if (tepki === 'zipla' && basladi && hazir >= 15) {
      const g = b.sigG, pc = cen(W.P).x;
      if (g && zipla === 0) {
        const uc = pc > g.x ? (g.dr ? null : g.r) : (g.dl ? null : g.l), yakin = pc > g.x ? W.P.x : W.P.x + W.P.w;
        if (uc !== null && Math.abs(yakin - uc) <= 30 && W.P.onGround) zipla = 8;
      }
      if (zipla > 0) { if (zipla === 8) W.pressed.ArrowUp = true; W.keys.ArrowUp = true; zipla--; if (zipla === 0) zipla = -1; }
    }
    const en0 = W.P.en;
    adim(W); izc.bak();
    if (b.sigG) gordu = true;
    if (W.P.dashT > 0) dash = true;
    if (b.state === 'sigw' && hazir === 10 || b.sigG && f % 15 === 0) W.draw();
    if (W.P.en < en0 - 1) { vuruldu = true; hasar += en0 - W.P.en; }
    if (basladi && gordu && !b.sigG) break;
    if (!basladi && f > 10) throw new Error(`saldırı başlamadı (durum ${b.state}, sigT ${b.sigT})`);
  }
  for (const k in W.keys) W.keys[k] = false;
  if (dash) throw new Error('bot atılma kullandı');
  return { vuruldu, hasar };
}
function kacis(izcler) {
  const { W, hatalar } = yukle({ tohum: 70 + ST });
  bolumBaslat(W, ST); dovusBaslat(W);
  const izc = halkaIzci(W); izcler.push(izc);
  const a = W.L.bossA, lo = (a.gx0 + 1) * TS, hi = a.gx1 * TS, s = W.SIG.bloater, normal = W.ZT.bloater.dmg * W.S.boss.dm;
  const dmin = s.rmin + 10, dmax = Math.min(s.rng, s.rmax) - 20; // tepkisiz botun menzil içinde kalması için
  const r = rastgele(1234);
  const acik = () => { for (;;) { const yon = r() < .5 ? -1 : 1, d = dmin + r() * (dmax - dmin), px = lo + 60 + r() * (hi - lo - 120), bx = px - yon * d; if (bx - 20 > lo && bx + 20 < hi) return [px, bx]; } };
  let tepkili = 0, tepkisiz = 0, enHasar = 0;
  for (let i = 0; i < 20; i++) { const [px, bx] = acik(); const z = deneme(W, 'zipla', px, bx, izc); if (z.vuruldu) tepkili++; }
  for (let i = 0; i < 20; i++) { const [px, bx] = acik(); const z = deneme(W, 'yok', px, bx, izc); if (z.vuruldu) tepkisiz++; enHasar = Math.max(enHasar, z.hasar); }
  for (let i = 0; i < 10; i++) { const [px, bx] = acik(); const z = deneme(W, 'sabit', px, bx, izc); enHasar = Math.max(enHasar, z.hasar); }
  dogrula('kaçış açık zemin (0,25 sn tepki, zıplayan bot, atılmasız)', tepkili <= 2, `${20 - tepkili}/20 hasarsız`);
  dogrula('tepkisiz açık zemin', tepkisiz === 20, `${tepkisiz}/20 vuruldu`);
  // köşe: Liam kapıya bitişik ya da 24 px uzakta, alfa açık tarafta
  const kr = rastgele(4321);
  for (const aralik of [0, 24]) for (const taraf of [-1, 1]) {
    const ad = `${taraf < 0 ? 'sol' : 'sağ'} kapı${aralik ? ` +${aralik} px` : ' bitişik'}`;
    const yer = () => { const px = taraf < 0 ? lo + .5 + aralik + W.P.w / 2 : hi - .5 - aralik - W.P.w / 2, d = dmin + kr() * (dmax - dmin); return [px, px - taraf * d]; };
    let t1 = 0, t2 = 0;
    for (let i = 0; i < 20; i++) { const [px, bx] = yer(); if (deneme(W, 'zipla', px, bx, izc).vuruldu) t1++; }
    for (let i = 0; i < 20; i++) { const [px, bx] = yer(); const z = deneme(W, 'yok', px, bx, izc); if (z.vuruldu) t2++; enHasar = Math.max(enHasar, z.hasar); }
    dogrula(`kaçış köşe ${ad} (0,25 sn tepki, zıplayan bot)`, t1 <= 2, `${20 - t1}/20 hasarsız`);
    dogrula(`tepkisiz köşe ${ad}`, t2 === 20, `${t2}/20 vuruldu`);
  }
  dogrula('bir saldırının toplam hasarı <= normal vuruş (patlama)', enHasar > 0 && enHasar <= Math.round(normal), `en çok ${enHasar.toFixed(1)} (yerinde tutulan dahil), normal ${normal.toFixed(1)}`);
  bilgi(`halka kapıya/duvara çarpınca o yanı söner (uç durur, iz kalmaz): kapıda biten uç ${izc.kapi}, menzilde (rmax ${s.rmax} px) biten uç ${izc.menzil}`);
  dogrula('hata kaçış', !hatalar.length, hatalar.map(h => h.split('\n')[0]).join('; ') || 'yok');
}

// 3/8. dövüş botu (imzadan habersiz, kaçmaz): imza.mjs'teki dövüş botu (240 karelik döngü: ilk 120 karede yaklaşıp Q, kalan 120 karede enerji
// 50 ve üstündeyse alfadan 150-250 px uzakta durur; enerji 25'in altında uzaklaşır) ve "hareketli" olsun diye her 97 karede bir zıplar.
function dovus(tohum, sigKapat, izcler) {
  const { W, hatalar } = yukle({ tohum });
  W.SIG.off = sigKapat ? 1 : 0;
  bolumBaslat(W, ST); const b = dovusBaslat(W); const izc = halkaIzci(W); izcler.push(izc);
  W.P.inv = 0; W.Kr.inv = 0; W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp;
  let hasar = 0, f = 0, olum = 0, loraOlum = 0, loraV = 0, sigN = 0, sigV = 0, enBirikim = 0, enAzLora = W.Kr.hp, onceki = '';
  let gAkt = null, gHasar = 0, gV = false;
  const kapat = () => { if (gAkt) { if (gV) sigV++; enBirikim = Math.max(enBirikim, gHasar); } gAkt = null; gHasar = 0; gV = false; };
  for (; f < 7200; f++) {
    for (const k in W.keys) W.keys[k] = false;
    if (!b.alive || W.S.boss !== b) break;
    if (W.S.mode === 'dead') { olum = 1; if (W.Kr.hp <= 0) loraOlum = 1; break; }
    const d = cen(b).x - cen(W.P).x, ad = Math.abs(d), yon = d > 0 ? 'ArrowRight' : 'ArrowLeft', geri = d > 0 ? 'ArrowLeft' : 'ArrowRight';
    const uzak = f % 240 >= 120;
    if (W.P.en < 25 && ad < 160) W.keys[geri] = true;
    else if (uzak) { if (ad < 150) W.keys[geri] = true; else if (ad > 250) W.keys[yon] = true; }
    else if (ad > 34) W.keys[yon] = true;
    else if (Math.sign(d) !== W.P.face) W.keys[yon] = true;
    if (ad < 60 && f % 10 === 0) W.pressed.KeyQ = true;
    if (f % 97 === 0) W.pressed.ArrowUp = true;
    W.Kr.hp = W.Kr.maxHp; // Lora korunur: botun Lora'yı koruma davranışı yok, normal patlama onu SIG kapalıyken de ~22 sn'de öldürüyor (bilgi satırı)
    const en0 = W.P.en, g0 = b.sigG, hP0 = g0 ? g0.hP : 0, hK0 = g0 ? g0.hK : 0, k0 = W.Kr.hp;
    adim(W); izc.bak();
    if (g0 && g0.hK && !hK0) { loraV++; enAzLora = Math.min(enAzLora, W.Kr.maxHp - (k0 - W.Kr.hp)); }
    if (W.P.en < en0) hasar += en0 - W.P.en;
    if (g0 && g0.hP && !hP0) { gV = true; gHasar += Math.max(0, en0 - W.P.en); }
    if (b.state === 'sigw' && onceki !== 'sigw') { kapat(); sigN++; gAkt = true; }
    onceki = b.state;
  }
  // dövüş bittiği için yarım kalan son saldırı sayılmaz
  if (gAkt && (b.state === 'sigw' || b.sigG && !gV)) { sigN--; gAkt = null; } else kapat();
  return { sure: f / 60, hasar, olum, loraOlum, loraV, bitti: !b.alive, sigN, sigV, enBirikim, enAzLora, hata: hatalar.length };
}
function dovusOlcum(izcler, normal) {
  const on = [], off = [];
  for (let t = 1; t <= 12; t++) { on.push(dovus(500 + t, false, izcler)); off.push(dovus(500 + t, true, izcler)); }
  const oz = l => ({ olum: l.reduce((s, x) => s + x.olum, 0), lora: l.reduce((s, x) => s + x.loraOlum, 0), sure: l.reduce((s, x) => s + x.sure, 0) / l.length, hasar: l.reduce((s, x) => s + x.hasar, 0) / l.length, bitti: l.filter(x => x.bitti).length, sig: l.reduce((s, x) => s + x.sigN, 0), sigV: l.reduce((s, x) => s + x.sigV, 0), bir: Math.max(...l.map(x => x.enBirikim)), lmin: Math.min(...l.map(x => x.enAzLora)), lv: l.reduce((s, x) => s + x.loraV, 0), hata: l.reduce((s, x) => s + x.hata, 0) });
  const A = oz(on), K = oz(off);
  const satir = (ad, o) => `${ad}: ölüm ${o.olum}/12 (Lora'dan ${o.lora}), boss ölen ${o.bitti}/12, ort. süre ${o.sure.toFixed(1)} sn, ort. toplam hasar ${o.hasar.toFixed(1)}, imza saldırı ${o.sig} (Liam'ı vuran ${o.sigV}), halkanın Lora'yı vurduğu ${o.lv}, Lora tam candan bir halkayla en çok ${o.lmin.toFixed(0)}'e iner (Lora her karede korunur)`;
  bilgi(`dövüş ${satir('SIG kapalı', K)}`);
  bilgi(`dövüş ${satir('SIG açık  ', A)}`);
  bilgi(`dövüş tohum başına (açık/kapalı süre, hasar): ${on.map((x, i) => `${x.sure.toFixed(0)}/${off[i].sure.toFixed(0)} ${x.hasar.toFixed(0)}/${off[i].hasar.toFixed(0)}${x.olum ? ' Ö' : ''}${off[i].olum ? ' ö' : ''}`).join(' · ')}`);
  const oran = A.sig ? A.sigV / A.sig : 0;
  dogrula('dövüş: imza saldırı yalnız SIG açıkken', A.sig > 0 && K.sig === 0, `açık ${A.sig}, kapalı ${K.sig}`);
  dogrula('dövüş: en az 20 imza saldırı', A.sig >= 20, `${A.sig}`);
  dogrula("dövüş: habersiz hareketli bot saldırıların %25-70'inde vurulur", oran >= .25 && oran <= .7, `${A.sigV}/${A.sig} (%${(oran * 100).toFixed(0)})`); /* lider kararı (G-074): bant RNG akışına duyarlı; ölçülen %44/%38/%53, akış değişince %52/%61 oldu. 0,25-0,70 akıl sağlığı bandı */
  dogrula('dövüş: bir saldırının birikmiş hasarı <= normal vuruş', A.bir <= Math.round(normal), `en çok ${A.bir.toFixed(1)}, normal ${normal.toFixed(1)}`);
  dogrula("dövüş: tek halka Lora'yı öldürmez", A.lmin > 0, `${A.lv} halka vuruşu, tam candan en düşük ${A.lmin.toFixed(0)}`);
  dogrula('dövüş hata', !A.hata && !K.hata, `${A.hata + K.hata}`);
}

// 9. Lora: Liam'ın yanında, tepkisiz; Liam dokunulmaz
function lora(izcler) {
  const { W, hatalar } = yukle({ tohum: 80 + ST });
  bolumBaslat(W, ST); const b = dovusBaslat(W); const izc = halkaIzci(W); izcler.push(izc);
  W.E.splice(0, W.E.length, b);
  const a = W.L.bossA; yerlestir(W, b, a.x0 + 200, a.x0 + 360);
  W.P.inv = 99; W.Kr.x = W.P.x - 20; W.Kr.y = W.P.y + W.P.h - W.Kr.h; W.Kr.vx = W.Kr.vy = 0; W.Kr.inv = 0; W.Kr.hp = W.Kr.maxHp;
  const hp0 = W.Kr.hp; let enAz = hp0, gordu = false;
  for (let f = 0; f < 400; f++) { W.P.inv = 99; adim(W); izc.bak(); enAz = Math.min(enAz, W.Kr.hp); if (b.sigG) gordu = true; if (gordu && !b.sigG) break; if (!sigDurum(b.state) && f > 5) b.cd = 9; }
  const s = W.SIG.bloater, tek = W.ZT.bloater.dmg * b.dm * s.dmg * W.BAL.boom.lora * W.Kr.armor;
  dogrula('Lora: halka mevcut patlama kuralıyla vurur, ölmez', gordu && enAz < hp0 && enAz > 0 && W.S.mode === 'play' && tek < W.Kr.maxHp,
    `Lora canı ${hp0} → ${enAz.toFixed(1)} (vuruş ${(hp0 - enAz).toFixed(1)}, kural ${tek.toFixed(1)}); Lora en çok bir kez vurulur`);
  dogrula('Lora hata', !hatalar.length, hatalar.map(h => h.split('\n')[0]).join('; ') || 'yok');
}

// 6. temizlik
const izYok = W => !W.E.some(e => e.sigG) && !(W.S.boss && (W.S.boss.sigG || sigDurum(W.S.boss.state)));
function sigeKadar(W, b, kosul) { return bekle(W, kosul, 200, () => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; if (!sigDurum(b.state)) b.cd = Math.max(b.cd, 0); }); }
function temizlik() {
  const durumlar = [['hazırlık', b => b.state === 'sigw'], ['halka yayılırken', b => !!b.sigG && Math.abs(b.sigG.r - b.sigG.x) > 60]];
  for (const [ad, kosul] of durumlar) {
    // boss ölümü
    {
      const { W, hatalar } = yukle({ tohum: 81 + ST });
      bolumBaslat(W, ST); const b = dovusBaslat(W);
      W.E.splice(0, W.E.length, b); const a = W.L.bossA; yerlestir(W, b, a.x0 + 200, a.x0 + 360); W.P.inv = 99;
      if (sigeKadar(W, b, () => kosul(b)) < 0) { dogrula(`boss ölümü (${ad})`, false, 'duruma gelinmedi'); continue; }
      W.hurtEnemy(b, 99999, { type: 'q', dir: 1, x: b.x, kb: 0 });
      const iz1 = izYok(W);
      for (let f = 0; f < 150; f++) { W.P.inv = 99; adim(W); if (f % 30 === 0) W.draw(); }
      const kapi = c => { let k = 0; for (let y = 0; y < 17; y++) if (W.L.t[y * W.L.cols + c] === 4) k++; return k; };
      const d = durumDenetle(W);
      dogrula(`boss ${ad} sırasında ölür: halka kalmaz, kapılar açılır`, iz1 && izYok(W) && a.dead && W.S.boss === null && !b.alive && !b.sigG && !kapi(a.gx0) && !kapi(a.gx1) && !d.length && !hatalar.length,
        `ölünce iz ${iz1 ? 'yok' : 'kaldı'}, b.sigG=${b.sigG ? 'var' : 'yok'}, S.boss=${W.S.boss ? 'var' : 'yok'}, kapı ${kapi(a.gx0)}/${kapi(a.gx1)}, ${d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz'}`);
    }
    // Liam ölümü + restart; ana menüye dönüş
    for (const cikis of ['restart', 'goTitle']) {
      const { W, hatalar, sb } = yukle({ tohum: 82 + ST });
      bolumBaslat(W, ST); const b = dovusBaslat(W);
      W.E.splice(0, W.E.length, b); const a = W.L.bossA; yerlestir(W, b, a.x0 + 200, a.x0 + 360);
      if (sigeKadar(W, b, () => kosul(b)) < 0) { dogrula(`${cikis} (${ad})`, false, 'duruma gelinmedi'); continue; }
      let olu = true, temiz1;
      if (cikis === 'restart') { W.P.inv = 0; W.P.dashT = 0; W.P.en = 1; W.hurtPlayer(50, cen(b).x); olu = W.S.mode === 'dead'; adim(W, 60); W.draw(); W.restart(); temiz1 = W.S.boss === null && izYok(W) && W.S.mode === 'play'; }
      else { sb.__GT(); temiz1 = W.S.boss === null && izYok(W) && W.S.mode === 'title' && !W.E.includes(b); adim(W, 5); W.draw(); bolumBaslat(W, ST); }
      let b2 = null;
      try { b2 = dovusBaslat(W); } catch (e) { dogrula(`${cikis} (${ad})`, false, e.message); continue; }
      const sg = W.SIG.bloater, taze = b2 !== b && !sigDurum(b2.state) && !b2.sigG && b2.sigT > sg.cd - 3;
      adim(W, 30); W.draw();
      const d = durumDenetle(W);
      dogrula(`${cikis === 'restart' ? 'Liam ölür + restart' : 'ana menüye dönüş (goTitle)'} (${ad})`, olu && temiz1 && taze && !d.length && !hatalar.length,
        `ölüm=${olu}, sonrası temiz=${temiz1}, yeni alfa durum=${b2.state} sigT=${(+b2.sigT).toFixed(2)} (cd ${sg.cd}), ${d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz'}`);
    }
  }
}

// yapı
{
  const { W } = yukle({ tohum: 1 });
  const s = W.SIG && W.SIG.bloater;
  dogrula('SIG.bloater', !!s && s.tel >= .6 && s.dmg > 0 && s.dmg <= 1 && s.cd >= 5 && s.cd <= 7 && s.v < VMAX, s ? JSON.stringify(s) : 'yok');
  if (!s) { console.log(`İMZA ŞİŞKİN: KALDI (${((Date.now() - T0) / 1000).toFixed(1)} sn)`); process.exit(1); }
}
esitlik();
const izcler = [];
const normal = (() => { const { W } = yukle({ tohum: 2 }); bolumBaslat(W, ST); return W.ZT.bloater.dmg * dovusBaslat(W).dm; })();
const koru_ = (ad, f) => { try { f(); } catch (e) { dogrula(ad, false, `hata: ${e.message}`); } };
koru_('kaçış', () => kacis(izcler));
koru_('Lora', () => lora(izcler));
koru_('temizlik', () => temizlik());
koru_('dövüş', () => dovusOlcum(izcler, normal));
{
  const ihlal = izcler.flatMap(z => z.ihlal), kare = izcler.reduce((s, z) => s + z.kare, 0), enHiz = Math.max(...izcler.map(z => z.enHiz));
  dogrula('kare kare halka (hız < 900, arena içi, katı karo yok)', kare > 0 && !ihlal.length, `${kare} halka karesi, en yüksek uç hızı ${enHiz.toFixed(0)} px/sn; ${ihlal.length ? ihlal.slice(0, 5).join('; ') : 'temiz'}`);
}
try { fs.rmSync(GECICI, { recursive: true, force: true }); } catch {}
const sure = ((Date.now() - T0) / 1000).toFixed(1);
console.log(kaldi ? `İMZA ŞİŞKİN: KALDI (${kaldi} denetim, ${sure} sn)` : `İMZA ŞİŞKİN: GEÇTİ (${sure} sn)`);
process.exit(kaldi ? 1 : 0);
