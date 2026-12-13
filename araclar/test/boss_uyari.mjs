// G-077/G-078 testi: boss saldırı uyarıları (drawBossWarn) ve asit birikintisi kenarı.
// Denetimler:
//  1. sıra: drawBossWarn karanlık katmanından (drawLighting) ve vinyetten (drawImage(vig)) sonra çağrılır.
//  2. her saldırı durumunda (5 boss) uyarı en az bir dikdörtgen çizer, bütün sayılar sonludur; boştayken boss uyarısı çizilmez.
//  3. birikinti (fx puddle) varken çizim yapılır.
//  4. drawBossWarn Math.random tüketmez (RNG tabanı korunur).
//  5. G-090: Kuluçka pençesinde hasar karesi (swipe -> walk geçişi) ile pozun tepe karesi (ön elin en ileri olduğu kare) farkı <= 2 kare, üç fazda.
//  6. G-090: temas hasarı geri bildirimi temas anında çizilir, Math.random tüketmez, 0,25 sn sonra söner.
// Test kopyasına işaret satırları eklenir; teslim edilen index.html değişmez.
// Çalıştırma: node araclar/test/boss_uyari.mjs [--dosya yol]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html'));
let kaldi = 0;
const dogrula = (ad, kosul, bilgi) => { if (!kosul) kaldi++; console.log(`${kosul ? 'GEÇTİ' : 'KALDI'} ${ad}: ${bilgi}`); };

function isaretli() {
  let h = fs.readFileSync(DOSYA, 'utf8');
  const deg = (a, b) => { if (!h.includes(a)) throw new Error('işaret yeri yok: ' + a); h = h.replace(a, b); };
  deg('drawLighting(cx,cy);', "globalThis.__o('dark');drawLighting(cx,cy);");
  deg('X.drawImage(vig,0,0);drawSig(', "globalThis.__o('vig');X.drawImage(vig,0,0);drawSig(");
  deg('drawBossWarn(cx,cy);', "globalThis.__o('warn');{const __m=Math.random;Math.random=()=>{globalThis.__rc++;return __m()};try{drawBossWarn(cx,cy)}finally{Math.random=__m}}globalThis.__o('/warn');");
  deg('hand:(i,A)=>{const h=A[1];', 'hand:(i,A)=>{const h=A[1];if(i===1)globalThis.__hd=h[0];');
  const d = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bossuyari-')), 'k.html');
  fs.writeFileSync(d, h);
  return d;
}

const kopya = isaretli();
let ord = [], W, sb;
const hatalar = [];
function yukle(s) {
  const y = oyunuYukle({ dosya: kopya, tohum: 7 + s, ses: false, cizim: (p, a) => { if (p === 'fillRect' || p === 'drawImage') ord.push({ p, a }); } });
  W = y.W; sb = y.sb; sb.__o = m => ord.push({ m }); sb.__rc = 0; return y.hatalar;
}

// son karede warn ile /warn arasındaki çağrılar
function kare() {
  ord = []; W.draw();
  const i = ord.findIndex(o => o.m === 'warn'), j = ord.findIndex(o => o.m === '/warn');
  const iD = ord.findIndex(o => o.m === 'dark'), iV = ord.findIndex(o => o.m === 'vig');
  const ic = i >= 0 && j > i ? ord.slice(i + 1, j) : [];
  return { i, iD, iV, n: ic.filter(o => o.p === 'fillRect').length, bozuk: ic.some(o => o.a.some(v => typeof v === 'number' && !Number.isFinite(v))) };
}
function dovus(s) {
  const h = yukle(s);
  bolumBaslat(W, s);
  const a = W.L.bossA;
  W.E.length = 0;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.P.vx = W.P.vy = 0;
  W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2; W.Kr.vx = W.Kr.vy = 0;
  for (let n = 0; n < 400 && !(W.inBossFight() && W.S.boss); n++) { W.P.inv = 99; W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; adim(W); }
  for (let n = 0; n < 120; n++) { W.P.inv = 99; W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; adim(W); }
  const b = W.S.boss;
  if (!b) throw new Error(`bölüm ${s}: boss tetiklenmedi`);
  b.hp = b.max; hatalar.push(...h);
  W.E.splice(0, W.E.length, b); W.proj.length = 0; W.fx.length = 0;
  // Liam boss'un önünde, 60 px
  W.P.x = b.x + b.w / 2 - 60 - W.P.w / 2; W.P.y = b.y + b.h - W.P.h; b.face = -1;
  return b;
}

const SAL = {
  1: [['gsw', 'tele'], ['wind', 'tele']],
  2: [['spit', 'tele'], ['rain', 'tele'], ['burst', 'tele']],
  3: [['atk', 'tele'], ['wind', 'tele']],
  4: [['swell', 't']],
  5: [['swipe', 't'], ['slam', 't'], ['volley', 't'], ['summon', 't'], ['charge', 't']],
};
let sira = true, rc0 = 0;
for (const s of [1, 2, 3, 4, 5]) {
  const b = dovus(s);
  b.state = 'walk'; b.tele = 0; b.t = 0;
  let k = kare();
  if (k.iD < 0 || k.iV < 0 || k.i < 0 || !(k.i > k.iV && k.iV > k.iD)) sira = false;
  dogrula(`bölüm ${s} boşta`, k.n === 0, `boss uyarısı dikdörtgeni ${k.n}`);
  for (const [st, alan] of SAL[s]) {
    b.state = st; b.tele = 0; b.t = 0; if (alan === 'tele') b.tele = .2; else b.t = .1;
    rc0 = sb.__rc; k = kare();
    dogrula(`bölüm ${s} ${st}`, k.n > 0 && !k.bozuk && sb.__rc === rc0, `dikdörtgen ${k.n}, bozuk sayı ${k.bozuk}, Math.random ${sb.__rc - rc0}`);
  }
  // birikinti
  b.state = 'walk'; b.tele = 0;
  const p = { k: 'puddle', x: W.cam.x + 240, y: b.y + b.h, t: .3, dur: 2.2, tick: 0 };
  W.fx.push(p); k = kare();
  dogrula(`bölüm ${s} birikinti`, k.n > 0 && !k.bozuk, `dikdörtgen ${k.n}, birikinti x-cam ${(p.x - W.cam.x) | 0}`);
  W.fx.length = 0;
}
// 6. temas hasarı geri bildirimi (G-090): temas anından sonra uyarı katmanı çizer, Math.random tüketmez; 0,25 sn sonra çizmez
{
  const b = dovus(5); b.state = 'walk'; b.t = 0; b.cd = 9;
  W.P.x = b.x + b.w / 2 - 40 - W.P.w / 2;
  let k0 = kare(); b.tchT = W.S.time; b.tchX = b.x + 6; rc0 = sb.__rc; const k1 = kare(); const rc1 = sb.__rc - rc0; b.tchT = W.S.time - .3; const k2 = kare();
  dogrula('temas geri bildirimi', k1.n > k0.n && !k1.bozuk && rc1 === 0 && k2.n === k0.n, `önce ${k0.n}, temas anında ${k1.n} dikdörtgen (bozuk ${k1.bozuk}, Math.random ${rc1}), 0,3 sn sonra ${k2.n}`);
}
// 5. pençe pozu ile hasar karesi (G-090)
for (const [ad, oran] of [['1. faz', 1], ['2. faz', .5], ['3. faz', .2]]) {
  const b = dovus(5);
  b.hp = b.max * oran; b.ph2s = b.ph3s = 1; b.face = -1; b.state = b.lastA = 'swipe'; b.t = 0; b.cd = 9; /* oyunda saldırıya girerken lastA kurulur */
  const kay = []; let vur = -1;
  for (let n = 0; n < 60; n++) {
    W.P.inv = 99; W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp;
    W.P.x = b.x + b.w / 2 - 60 - W.P.w / 2; W.P.vx = 0;
    const st0 = b.state; adim(W); sb.__hd = null; W.draw(); kay.push(sb.__hd);
    if (vur < 0 && st0 === 'swipe' && b.state !== 'swipe') vur = n;
    if (vur >= 0 && n > vur + 15) break;
  }
  let tepe = -1, m = -1e9;
  kay.forEach((x, i) => { if (x !== null && x > m + 1e-6) { m = x; tepe = i; } });
  dogrula(`pençe ${ad}`, vur >= 0 && tepe >= 0 && Math.abs(tepe - vur) <= 2, `hasar karesi ${vur}, poz tepe karesi ${tepe}, fark ${tepe - vur}`);
}
dogrula('sıra', sira, 'karanlık < vinyet < drawBossWarn (her bölümde)');
dogrula('hata', !hatalar.length, hatalar.map(h => h.split('\n')[0]).join('; ') || 'yok');
console.log(kaldi ? `KALDI: ${kaldi}` : 'boss_uyari: hepsi geçti');
process.exit(kaldi ? 1 : 0);
