// Tünel kapısı (G-060, K-028): hızlı Lora tek karoluk kapıdan ya da bloktan geçmemeli, katı karoya gömülmemeli (K-016).
// moveBody bir karede yalnız öndeki sütuna baktığı için bir karede bir karodan uzun yol alan gövde duvarı atlayabilir;
// oyun Lora'nın hızını her kare (kablo yayından sonra) |v| <= (TS-1)*60 olacak biçimde kısar.
// 1) Doğrudan hız: Lora'ya vx (ya da vx+vy) 1000-1500 verilir. Hız dışarıdan konduğu için ilk karede kısılmadan yol alır;
//    bu yüzden Lora kapıdan en az 26 px uzakta başlar (ilk kare engele yetişemez), sonra her alt-karo aralığı (0,5 px) denenir.
//    Kablonun etkisi bu bölümde kapatılır (kablo boyu çok uzun): yalnız hareket ve kısma sınanır.
//    Yerler: (a) kapalı arena kapısı (karo 4), (b) 2. bölüm M3 kapısı (ızgaranın üstünde), (c) zemindeki tek karo genişliğinde blok,
//    (d) tırmanış kapısı (L.cg varsa; yoksa atlanır).
// 2) Doğal yol: kablo en uzunken (yükseltmeler, 224) Lora topaçla sola fırlatılır, Liam sağa koşar; Lora indikten sonra
//    aralarına kapalı bir kapı sütunu konur (Lora dışarıdayken kapanan kapı gibi). Kısma olmasa kablo yayı Lora'yı
//    1300 px/sn'ye çıkarır (ölçüldü); senaryo Lora'yı en az kısma sınırına (900) çıkarmalı. Lora kapıdan geçmemeli, gömülmemeli.
// Çalıştırma: node araclar/test/tunel.mjs [--tohum 1] [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUM = +arg('tohum', 1), DOSYA = arg('dosya', undefined);
const TS = 16, sol = v => v === 1 || v === 4 || v === 5 || v === 6;
const sorunlar = [], notlar = [];
let deneme = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const gom = (W, b) => { for (let ty = Math.floor(b.y / TS); ty <= Math.floor((b.y + b.h - .01) / TS); ty++) for (let tx = Math.floor(b.x / TS); tx <= Math.floor((b.x + b.w - .01) / TS); tx++) if (sol(T(W, tx, ty))) return `karo (${tx},${ty})=${T(W, tx, ty)}`; return null; };
const doldur = W => { W.P.en = W.P.maxEn; W.P.hp = W.P.maxHp; W.Kr.hp = W.Kr.maxHp; W.P.inv = 99; W.Kr.inv = 99; };
const tusBirak = W => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false; };
function loraSifirla(K) { K.pull = K.thrown = K.spin = null; K.carried = false; K.anchor = null; K.yank = 0; K.stuck = 0; K.hopCd = 0; K.inAcidT = 0; K.ten = 0; }

function yeni(st) {
  const y = oyunuYukle({ dosya: DOSYA, tohum: TOHUM, ses: false });
  bolumBaslat(y.W, st); y.W.E.length = 0; y.W.S.cardT = 0;
  for (const a of y.W.L.arenas) { a.started = true; a.done = true; }
  if (y.W.L.bossA) { y.W.L.bossA.started = true; y.W.L.bossA.dead = true; }
  return y;
}
// arena alanının iki kapı sütununu kapı karosuyla doldur (lora.mjs'teki gibi)
function kapat(W, a) { for (const c of [a.gx0, a.gx1]) for (let y = 0; y < 17; y++) W.L.t[y * W.L.cols + c] = 4; }

// Doğrudan hız denemesi: kapı sütunu c, Lora'nın ayak hizası ayak, yon +1 (soldan sağa) / -1.
// Lora sütuna g px uzakta başlar; hız (vx, vy) konur, 40 kare koşulur. Geçerse ya da gömülürse sorun döner.
function hizDene(W, c, ayak, yon, g, vx, vy) {
  const { P, Kr } = W;
  loraSifirla(Kr); W.S.lc = null; W.S.hitstop = 0; W.S.slow = 0;
  Kr.x = yon > 0 ? c * TS - Kr.w - g : (c + 1) * TS + g; Kr.y = ayak - Kr.h - 2; Kr.vx = yon * vx; Kr.vy = vy; Kr.onGround = false; Kr.hitWall = 0;
  P.cableLen = 1e5; P.x = Kr.x - yon * 40; P.y = ayak - P.h - .01; P.vx = P.vy = 0; P.onGround = true; P.carry = false; P.hpull = null; P.pull = null;
  doldur(W);
  const bas = gom(W, Kr); if (bas) return `kurulum: başlangıçta gömülü (${bas})`;
  for (let i = 0; i < 40; i++) {
    doldur(W); adim(W);
    const gec = yon > 0 ? Kr.x + Kr.w > (c + 1) * TS - .01 : Kr.x < c * TS + .01;
    if (gec) return `${i + 1}. karede kapının öbür yanına geçti (x ${Kr.x.toFixed(1)})`;
    const gm = gom(W, Kr); if (gm) return `${i + 1}. karede gömüldü (${gm}, x ${Kr.x.toFixed(1)} y ${Kr.y.toFixed(1)})`;
    const d = durumDenetle(W); if (d.length) return d.join('; ');
  }
  return null;
}
const HIZLAR = [[1000, 0], [1250, 0], [1500, 0], [866, -500], [1083, -625], [1299, -750]]; // |v| 1000/1250/1500: yatay ve 30° yukarı
function yerDene(ad, W, c, ayak, yonler) {
  let n = 0, k = 0; const ilk = {};
  for (const yon of yonler) for (const [vx, vy] of HIZLAR) for (let g = 26; g < 42; g += .5) {
    n++; deneme++;
    const s = hizDene(W, c, ayak, yon, g, vx, vy);
    if (s) { k++; const anah = `${yon > 0 ? 'sağa' : 'sola'} vx ${vx} vy ${vy}`; if (!ilk[anah]) ilk[anah] = `g ${g}: ${s}`; }
  }
  if (k) sorunlar.push(`[${ad}] ${k}/${n} denemede sorun; ${Object.entries(ilk).slice(0, 6).map(([a, b]) => `${a} (${b})`).join('; ')}`);
  return `${ad}: ${n - k}/${n}`;
}
const ozet = [];
function senaryo(ad, f) { try { const r = f(); if (r) ozet.push(r); } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); } }

// (a) kapalı arena kapısı: 3. bölüm ilk arena, iki kapı da içeriden
senaryo('arena kapısı', () => {
  const { W, hatalar } = yeni(3), a = W.L.arenas[0];
  if (!a) throw new Error('3. bölümde arena yok');
  kapat(W, a);
  const r = [yerDene('arena sağ kapı (içeriden)', W, a.gx1, a.y, [1]), yerDene('arena sol kapı (içeriden)', W, a.gx0, a.y, [-1])];
  if (hatalar.length) sorunlar.push(`[arena kapısı] console.error: ${hatalar[0].split('\n')[0]}`);
  return r.join(', ');
});
// (b) 2. bölüm M3 kapısı: kapı sütunu ızgaranın üstünde; Lora ızgaranın üstünde soldan sağa
senaryo('M3 kapısı', () => {
  const { W, hatalar } = yeni(2), m = W.L.m3;
  if (!m) throw new Error('2. bölümde L.m3 yok');
  if (T(W, m.gc, 14) !== 4) throw new Error(`M3 kapı sütunu beklenen yerde değil (karo ${T(W, m.gc, 14)})`);
  const r = yerDene('M3 kapısı', W, m.gc, 15 * TS, [1]);
  if (hatalar.length) sorunlar.push(`[M3 kapısı] console.error: ${hatalar[0].split('\n')[0]}`);
  return r;
});
// (c) tek karo genişliğinde katı blok (6 karo yüksek), 1. bölümün açık zemininde test için kurulur
senaryo('katı blok', () => {
  const { W, hatalar } = yeni(1);
  // iki yanında 6 sütun boyunca 11-16. satırları boş, 17. satırı katı olan ilk sütun
  const bos = x => { for (let y = 11; y < 17; y++) if (T(W, x, y) !== 0) return false; return sol(T(W, x, 17)); };
  let c = -1; for (let x = 8; x < W.L.cols - 8 && c < 0; x++) { let ok = true; for (let i = -6; i <= 6 && ok; i++) ok = bos(x + i); if (ok) c = x; }
  if (c < 0) throw new Error('1. bölümde blok için açık zemin bulunamadı');
  for (let y = 11; y < 17; y++) W.L.t[y * W.L.cols + c] = 1;
  const r = yerDene('katı blok', W, c, 17 * TS, [1, -1]);
  if (hatalar.length) sorunlar.push(`[katı blok] console.error: ${hatalar[0].split('\n')[0]}`);
  return r;
});
// (d) tırmanış kapısı (L2): L.cg varsa kapı sütununu bul, kapı karolarının en altına yatay hızla gönder
senaryo('tırmanış kapısı', () => {
  for (let st = 1; st <= 5; st++) {
    const { W } = yeni(st), cg = W.L.cg;
    if (!cg) continue;
    const adaylar = [typeof cg === 'number' ? cg : null, cg.gc, cg.c, cg.col, typeof cg.x === 'number' ? Math.floor(cg.x / TS) : null].filter(v => Number.isInteger(v));
    const c = adaylar.find(c => { for (let y = 0; y < W.L.rows; y++) if (T(W, c, y) === 4) return true; return false; });
    if (c === undefined) { notlar.push(`tırmanış kapısı: ${st}. bölümde L.cg var ama kapı sütunu bulunamadı, atlandı`); return null; }
    let alt = -1; for (let y = 0; y < W.L.rows; y++) if (T(W, c, y) === 4) alt = y;
    let ust = alt; while (ust > 0 && T(W, c, ust - 1) === 4) ust--;
    if ((alt - ust + 1) * TS < W.Kr.h + 4) { notlar.push(`tırmanış kapısı: kapı ${alt - ust + 1} karo, Lora sığmıyor, atlandı`); return null; }
    const yonler = [1, -1].filter(yon => { for (let y = ust; y <= alt; y++) for (let k = 1; k <= 3; k++) if (sol(T(W, c - yon * k, y))) return false; return true; });
    if (!yonler.length) { notlar.push('tırmanış kapısı: iki yanı da dolu, atlandı'); return null; }
    return yerDene(`tırmanış kapısı (${st}. bölüm)`, W, c, (alt + 1) * TS, yonler);
  }
  notlar.push('tırmanış kapısı: L.cg hiçbir bölümde yok, atlandı');
  return null;
});

// 2) doğal yol: kablo yayıyla hızlanma
senaryo('kablo yayı', () => {
  let n = 0, k = 0, vmaxEn = 0; const ilk = [];
  for (const d of [64, 96, 128]) {
    // önce kapısız: Lora'nın indiği ve hızlandığı yeri bul
    const yol = kos(d, null);
    if (!yol) { sorunlar.push(`[kablo yayı d ${d}] topaç fırlatılamadı`); continue; }
    vmaxEn = Math.max(vmaxEn, yol.vmax);
    // Lora'nın indiği yer ile Liam arası her sütuna kapı koy
    for (let c = Math.floor((yol.inis + yol.w) / TS) + 1; c < Math.floor(yol.liam / TS) - 1; c++) {
      n++; deneme++;
      const r = kos(d, c);
      if (r.sorun) { k++; if (ilk.length < 4) ilk.push(`d ${d} sütun ${c}: ${r.sorun}`); }
    }
  }
  if (vmaxEn < (TS - 1) * 60 - 1) sorunlar.push(`[kablo yayı] senaryo Lora'yı kısma sınırına ((TS-1)*60) çıkarmadı (en çok ${vmaxEn.toFixed(0)}); test anlamını yitirdi`);
  if (!n) sorunlar.push('[kablo yayı] hiç kapı denenmedi');
  if (k) sorunlar.push(`[kablo yayı] ${k}/${n} denemede sorun; ${ilk.join('; ')}`);
  return `kablo yayı: ${n - k}/${n} (kapısız koşuda en yüksek |v| ${vmaxEn.toFixed(0)} px/sn)`;
});
// d: Liam'ın sağ arena kapısına uzaklığı. kapi: null ise kapısız (yer bulma), sayıysa Lora inince o sütun kapanır.
function kos(d, kapi) {
  const { W, hatalar } = yeni(3), a = W.L.arenas[0];
  kapat(W, a);
  const { P, Kr } = W;
  P.cableLen = 224; P.unl[3] = 1;
  P.x = a.x1 - TS - P.w - .01 - d; P.y = a.y - P.h - .01; P.vx = P.vy = 0; P.face = -1; P.onGround = true;
  loraSifirla(Kr); Kr.x = P.x + 4; Kr.y = a.y - Kr.h - .01; Kr.vx = Kr.vy = 0; P.cd = [0, 0, 0, 0, 0, 0, 0];
  doldur(W); tusBirak(W);
  W.pressed.KeyR = true; adim(W);
  for (let i = 0; i < 60 && !(Kr.spin && Kr.spin.t > .15); i++) { doldur(W); adim(W); }
  W.keys.ArrowLeft = true; W.pressed.KeyS = true; doldur(W); adim(W); tusBirak(W);
  if (!Kr.thrown) return null;
  let vmax = 0, inis = null, liam = null, kapandi = false, sorun = null, onceki = Kr.x;
  for (let i = 0; i < 240 && !sorun; i++) {
    W.keys.ArrowRight = true; doldur(W); adim(W);
    if (inis === null && !Kr.thrown && Kr.onGround) { inis = Kr.x; liam = P.x; }
    if (kapi !== null && inis !== null && !kapandi) {
      kapandi = true;
      if (Kr.x + Kr.w > kapi * TS) return { sorun: 'kurulum: Lora kapı sütununun sağında' };
      for (let y = 0; y < 17; y++) W.L.t[y * W.L.cols + kapi] = 4;
    }
    vmax = Math.max(vmax, Math.hypot(Kr.vx, Kr.vy));
    if (kapandi) {
      if (Kr.x + Kr.w > (kapi + 1) * TS - .01) sorun = `${i + 1}. karede kapının öbür yanına geçti (x ${onceki.toFixed(1)} -> ${Kr.x.toFixed(1)}, |v| ${Math.hypot(Kr.vx, Kr.vy).toFixed(0)})`;
      const gm = gom(W, Kr); if (!sorun && gm) sorun = `${i + 1}. karede gömüldü (${gm})`;
    }
    const dd = durumDenetle(W); if (!sorun && dd.length) sorun = dd.join('; ');
    onceki = Kr.x;
  }
  tusBirak(W);
  if (!sorun && hatalar.length) sorun = `console.error: ${hatalar[0].split('\n')[0]}`;
  return { vmax, inis, w: Kr.w, liam, sorun };
}

for (const n of notlar) console.log('  not: ' + n);
console.log('  ' + ozet.join('\n  '));
if (sorunlar.length) {
  console.log(`TÜNEL: KALDI (${sorunlar.length} sorun, ${deneme} deneme)`);
  for (const s of sorunlar) console.log('  - ' + s);
  process.exit(1);
}
console.log(`TÜNEL: GEÇTİ (${deneme} deneme: arena kapısı, M3 kapısı, katı blok, tırmanış kapısı (varsa), kablo yayı)`);
