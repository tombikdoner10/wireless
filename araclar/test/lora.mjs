// Lora kapısı: Lora yerleşimi (G-027, K-007). Topaç ve fırlatmalarda Lora katı karoya gömülmemeli,
// kapalı arena/boss kapısının öbür yanına geçmemeli, seviye kenarında harita dışına girmemeli.
// Kapılar test için elle kapatılır (alan başlamış ve bitmiş sayılır, düşman doğmaz); oyuncu ve Lora ölümsüz tutulur.
// Çalıştırma: node araclar/test/lora.mjs [--tohum 1] [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUM = +arg('tohum', 1), DOSYA = arg('dosya', undefined);
const TS = 16, sol = v => v === 1 || v === 4 || v === 5;
const sorunlar = [];
let senaryoSayisi = 0;

// oyunun tAt kuralı: yanlar ve alt katı, üst yalnızca tavanlı biyomda katı
const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
// kutunun değdiği katı karo sayısı
const gom = (W, b) => { let n = 0; for (let ty = Math.floor(b.y / TS); ty <= Math.floor((b.y + b.h - .01) / TS); ty++) for (let tx = Math.floor(b.x / TS); tx <= Math.floor((b.x + b.w - .01) / TS); tx++) if (sol(T(W, tx, ty))) n++; return n; };
const doldur = W => { W.P.en = W.P.maxEn; W.P.hp = W.P.maxHp; W.Kr.hp = W.Kr.maxHp; W.P.inv = 99; W.Kr.inv = 99; };
const tusBirak = W => { W.keys.ArrowLeft = W.keys.ArrowRight = false; };

function yeni(st) {
  const y = oyunuYukle({ dosya: DOSYA, tohum: TOHUM });
  bolumBaslat(y.W, st); y.W.E.length = 0; y.W.P.unl[3] = 1;
  return y;
}
// alanı başlamış ve bitmiş say (tetik ve dalga çalışmaz), iki kapı sütununu kapı karosuyla doldur
function kapat(W, a) {
  a.started = true; if ('done' in a) a.done = true; else a.dead = true;
  for (const c of [a.gx0, a.gx1]) for (let y = 0; y < 17; y++) W.L.t[y * W.L.cols + c] = 4;
}
function yerlestir(W, px, ayak, face) {
  const { P, Kr } = W;
  P.x = px; P.y = ayak - P.h - .01; P.vx = P.vy = 0; P.face = face; P.onGround = true;
  Kr.x = px - face * 22; Kr.y = ayak - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0;
  doldur(W);
}
// alanın içi: iki kapı karosunun arası
const icinde = (W, a) => W.Kr.x >= a.x0 + TS - .01 && W.Kr.x + W.Kr.w <= a.x1 - TS + .01;
const konum = W => `Lora x=${W.Kr.x.toFixed(1)} y=${W.Kr.y.toFixed(1)}, Liam x=${W.P.x.toFixed(1)}`;

// gömülme türleri: kapı karosu (4), harita dışı (yan kenar ya da alt), diğer katı karo (zemin, duvar)
function gomTur(W, b) {
  const o = new Set();
  for (let ty = Math.floor(b.y / TS); ty <= Math.floor((b.y + b.h - .01) / TS); ty++) for (let tx = Math.floor(b.x / TS); tx <= Math.floor((b.x + b.w - .01) / TS); tx++) {
    const v = T(W, tx, ty); if (!sol(v)) continue;
    o.add(tx < 0 || tx >= W.L.cols || ty >= W.L.rows ? 'harita dışı' : v === 4 ? 'kapı karosu' : 'zemin/duvar');
  }
  return o;
}
// n kare koşar; her karede gömülme ve (alan verildiyse) alanın içinde kalma denetlenir; sorunları türüne göre sayar
function kos(W, n, a, her, say = {}) {
  for (let i = 0; i < n; i++) {
    if (her) her(i);
    doldur(W); adim(W);
    const ekle = (k, ilk) => { if (!say[k]) say[k] = { kare: 0, ilk }; say[k].kare++; };
    for (const k of gomTur(W, W.Kr)) ekle(`${k} gömülmesi`, konum(W));
    if (a && !icinde(W, a)) ekle('kapının dışında', konum(W));
    const d = durumDenetle(W); if (d.length) ekle('durum bozuk', d.join('; '));
  }
  return say;
}
const ozet = say => {
  const o = Object.entries(say).map(([k, v]) => `${k} ${v.kare} kare (ilk: ${v.ilk})`);
  return o.length ? o.join('; ') : null;
};
function senaryo(ad, f) {
  senaryoSayisi++;
  try {
    const { W, hatalar, sorun } = f();
    if (sorun) sorunlar.push(`[${ad}] ${sorun}`);
    if (hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}
function topacBaslat(W) { W.pressed.KeyR = true; adim(W); return !!W.Kr.spin; }

// kapıya yaslı Liam: yon 1 sağ kapı, -1 sol kapı; Liam kapıya bakar, Lora arkasında
function kapiyaYasla(st, tur, yon) {
  const y = yeni(st), W = y.W, a = tur === 'boss' ? W.L.bossA : W.L.arenas[0];
  if (!a) throw new Error(`bölüm ${st}: ${tur} alanı yok`);
  kapat(W, a);
  yerlestir(W, yon > 0 ? a.x1 - TS - W.P.w - .01 : a.x0 + TS + .01, a.y, yon);
  if (gom(W, W.P) || gom(W, W.Kr) || !icinde(W, a)) throw new Error(`kurulum: başlangıçta gömülü ya da dışarıda (${konum(W)})`);
  return { ...y, a };
}
const KAPILAR = [[1, 'boss'], [3, 'boss'], [5, 'boss'], [3, 'arena'], [4, 'arena']];

for (const [st, tur] of KAPILAR) for (const yon of [1, -1]) {
  const yer = `bölüm ${st} ${tur} kapısı ${yon > 0 ? 'sağ' : 'sol'}`;
  // topaç süresince ve sonrasında Lora içeride ve gömülmeden kalır; Liam odanın içine yürüyünce de içeride kalır
  senaryo(`${yer}: kapıya yaslı topaç`, () => {
    const y = kapiyaYasla(st, tur, yon), W = y.W;
    if (!topacBaslat(W)) return { ...y, sorun: 'topaç başlamadı' };
    const say = kos(W, 60 * 3, y.a);
    kos(W, 60 * 4, y.a, () => { W.keys[yon > 0 ? 'ArrowLeft' : 'ArrowRight'] = true; }, say);
    tusBirak(W);
    const son = icinde(W, y.a) ? '' : `; sonda Lora odanın dışında kaldı (${konum(W)})`;
    return { ...y, sorun: (ozet(say) || '') + son || null };
  });
  // topaç sırasında kapıya doğru fırlatma: Lora kapı karosuna gömülmez, öbür yana geçmez
  senaryo(`${yer}: kapıya doğru topaç fırlatma`, () => {
    const y = kapiyaYasla(st, tur, yon), W = y.W, ok = yon > 0 ? 'ArrowRight' : 'ArrowLeft';
    if (!topacBaslat(W)) return { ...y, sorun: 'topaç başlamadı' };
    const say = kos(W, 60 * 4, y.a, i => { if (i === 12) { W.keys[ok] = true; W.pressed.KeyS = true; } if (i === 13) tusBirak(W); });
    if (W.Kr.spin) return { ...y, sorun: 'topaç fırlatılmadı' };
    const son = gom(W, W.Kr) ? `; sonda Lora hâlâ gömülü (${konum(W)})` : '';
    return { ...y, sorun: (ozet(say) || '') + son || null };
  });
}

// seviye sol kenarında topaç: Lora harita dışına (x<0) girmez
senaryo('bölüm 1 sol kenar (x=0): topaç', () => {
  const y = yeni(1), W = y.W;
  yerlestir(W, 0, 272, -1); W.Kr.x = 22;
  if (gom(W, W.P) || gom(W, W.Kr)) throw new Error(`kurulum: başlangıçta gömülü (${konum(W)})`);
  if (!topacBaslat(W)) return { ...y, sorun: 'topaç başlamadı' };
  const say = kos(W, 60 * 3);
  kos(W, 60 * 2, null, null, say);
  const son = W.Kr.x < 0 ? `; sonda Lora harita dışında (${konum(W)})` : '';
  return { ...y, sorun: (ozet(say) || '') + son || null };
});
// açık zeminde topaç: yörüngenin alt yarısı zemine gömülmez
senaryo('bölüm 1 açık zemin: topaç', () => {
  const y = yeni(1), W = y.W;
  yerlestir(W, 20 * TS + 3, 272, 1);
  if (gom(W, W.P) || gom(W, W.Kr)) throw new Error(`kurulum: başlangıçta gömülü (${konum(W)})`);
  if (!topacBaslat(W)) return { ...y, sorun: 'topaç başlamadı' };
  return { ...y, sorun: ozet(kos(W, 60 * 3)) };
});

// açık havada topaç: Lora gerçekten Liam'ın çevresinde döner (yerleşim Lora'yı Liam'ın ortasına çekmiyor).
// Liam yerden ~100 px yukarıda tutulur, çevresinde katı karo yoktur. Yarıçap açıldıktan sonraki 1 sn'de
// Lora'nın ortası Liam'ın ortasına göre yatayda en az 2·38·0,9 px açılmalı ve iki yana da geçmeli.
senaryo('bölüm 1 açık hava: topaç yörüngesi', () => {
  const y = yeni(1), W = y.W, HAVA = 150;
  yerlestir(W, 300, 272, 1); W.P.y = HAVA; W.P.onGround = false; W.Kr.y = 140;
  const cx = W.P.x + W.P.w / 2, cy = W.P.y + W.P.h / 2;
  if (gom(W, { x: cx - 70, y: cy - 50, w: 140, h: 100 })) throw new Error('kurulum: Liam\'ın çevresinde katı karo var');
  if (!topacBaslat(W)) return { ...y, sorun: 'topaç başlamadı' };
  const say = {}; let min = Infinity, max = -Infinity, ymin = Infinity, ymax = -Infinity;
  for (let i = 0; i < 80; i++) {
    kos(W, 1, null, () => { W.P.vy = 0; W.P.y = HAVA; }, say);
    if (i < 20 || !W.Kr.spin) continue;
    const dx = W.Kr.x + W.Kr.w / 2 - (W.P.x + W.P.w / 2), dy = W.Kr.y + W.Kr.h / 2 - (W.P.y + W.P.h / 2);
    min = Math.min(min, dx); max = Math.max(max, dx); ymin = Math.min(ymin, dy); ymax = Math.max(ymax, dy);
  }
  const o = [];
  if (ozet(say)) o.push(ozet(say));
  if (!(max - min >= 2 * 38 * .9)) o.push(`yatay açıklık ${(max - min).toFixed(1)} px < ${(2 * 38 * .9).toFixed(1)} px`);
  if (!(min < -30 && max > 30)) o.push(`Lora Liam'ın iki yanına geçmedi (göreli x ${min.toFixed(1)}..${max.toFixed(1)})`);
  if (!(ymax - ymin >= 38 * .9)) o.push(`dikey açıklık ${(ymax - ymin).toFixed(1)} px < ${(38 * .9).toFixed(1)} px`);
  return { ...y, sorun: o.length ? o.join('; ') : null };
});
if (sorunlar.length) {
  console.log(`LORA: KALDI (${sorunlar.length}/${senaryoSayisi} senaryo)`);
  for (const s of sorunlar) console.log('  - ' + s);
  process.exit(1);
}
console.log(`LORA: GEÇTİ (${senaryoSayisi} senaryo: kapıya yaslı topaç, kapıya doğru topaç fırlatma, seviye kenarı, açık zemin, açık hava yörüngesi)`);
