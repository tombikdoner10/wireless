// G-085: boss can çubuğu ile üst HUD öğelerinin kesişimi. Boss dövüşünde HUD çizimi sahte canvas üzerinde kaydedilir;
// her çizim çağrısının (dikdörtgen, yol, yazı) ekrandaki kutusu dönüşüm yığını izlenerek hesaplanır.
// Boss çubuğu: boss varken ve yokken çizilen iki karenin ortak baş ve son kısmı atılınca kalan çağrılar.
// Üst HUD: geri kalan çağrılardan ekranın üst yarısındakiler (sol üst Liam/Lora paneli, sağ üst bölüm paneli, üst orta
// gösterge ve vuruş sayacı). Oyun mantıksal 480×270'te çizer ve çerçeve hep 16:9'dur; 1280×720'de çerçeve 1280×720,
// 1024×768'de 1024×576 (üst/alt boşluklu). Kutular her çözünürlüğün piksel uzayına dışa yuvarlanarak taşınır.
// Kalma koşulu: iki çözünürlükte de boss çubuğu ile üst HUD arasında kesişen çağrı çifti 0.
// Mutasyonlar (--dosya verilmezse): eski panel ölçeği (1) ve vuruş sayacının eski yeri (y 36) ile kapı kalmalı.
// Çalıştırma: node araclar/test/hud.mjs [--dosya yol]
import { oyunuYukle, adim, bolumBaslat } from './kosum.mjs';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined);
const LW = 480, LH = 270;
const COZ = [['1280×720', 1280, 720], ['1024×768', 1024, 768]];
const sorunlar = [], bilgi = [];

// ---------- dönüşüm izleyen kayıt ----------
let kayit = null, M = [1, 0, 0, 1, 0, 0], yigin = [], yol = null, ctx = null, oncekiResim = null;
const carp = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const nokta = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
function kutu(pts, pay = 0) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { const [a, b] = nokta(x, y); x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
  const s = Math.hypot(M[0], M[1]) * pay; return { x0: x0 - s, y0: y0 - s, x1: x1 + s, y1: y1 + s };
}
function ekle(ad, k, ek) { if (kayit && ctx.globalAlpha > .01 && isFinite(k.x0)) kayit.push({ ad, k, ...ek }); }
function cizim(ad, a) {
  if (!ctx || (!kayit && ad !== 'setTransform' && ad !== 'drawImage')) return; // HUD penceresi dışında yalnız pencere başlangıcı aranır
  switch (ad) {
    case 'save': yigin.push(M.slice()); return;
    case 'restore': if (yigin.length) M = yigin.pop(); return;
    case 'setTransform': {
      M = typeof a[0] === 'object' ? [a[0].a, a[0].b, a[0].c, a[0].d, a[0].e, a[0].f] : a.slice(0, 6);
      // HUD penceresi: lo tamponu tuvale tam boy basıldıktan sonra X0.setTransform(SC,...) ile başlar
      if (oncekiResim && kayit === null && bekleyen) { kayit = []; bekleyen = false; }
      oncekiResim = null; return;
    }
    case 'resetTransform': M = [1, 0, 0, 1, 0, 0]; return;
    case 'translate': M = carp(M, [1, 0, 0, 1, a[0], a[1]]); return;
    case 'scale': M = carp(M, [a[0], 0, 0, a[1], 0, 0]); return;
    case 'rotate': { const c = Math.cos(a[0]), s = Math.sin(a[0]); M = carp(M, [c, s, -s, c, 0, 0]); return; }
    case 'transform': M = carp(M, a.slice(0, 6)); return;
    case 'beginPath': yol = []; return;
    case 'moveTo': case 'lineTo': (yol ||= []).push([a[0], a[1]]); return;
    case 'quadraticCurveTo': (yol ||= []).push([a[0], a[1]], [a[2], a[3]]); return;
    case 'bezierCurveTo': (yol ||= []).push([a[0], a[1]], [a[2], a[3]], [a[4], a[5]]); return;
    case 'rect': (yol ||= []).push([a[0], a[1]], [a[0] + a[2], a[1] + a[3]]); return;
    case 'arc': case 'ellipse': { const rx = a[2], ry = ad === 'ellipse' ? a[3] : a[2]; (yol ||= []).push([a[0] - rx, a[1] - ry], [a[0] + rx, a[1] + ry]); return; }
    case 'fill': if (yol && yol.length) ekle('yol', kutu(yol)); return;
    case 'stroke': if (yol && yol.length) ekle('yol', kutu(yol, (ctx.lineWidth || 1) / 2)); return;
    case 'fillRect': ekle('dikdörtgen', kutu([[a[0], a[1]], [a[0] + a[2], a[1] + a[3]]])); return;
    case 'strokeRect': ekle('dikdörtgen', kutu([[a[0], a[1]], [a[0] + a[2], a[1] + a[3]]], (ctx.lineWidth || 1) / 2)); return;
    case 'fillText': case 'strokeText': {
      const s = String(a[0]), m = /(\d+(?:\.\d+)?)px/.exec(ctx.font || ''), z = m ? +m[1] : 10, w = s.length * z * .6, al = ctx.textAlign;
      const x0 = al === 'center' ? a[1] - w / 2 : al === 'right' || al === 'end' ? a[1] - w : a[1];
      ekle('yazı', kutu([[x0, a[2] - z * .8], [x0 + w, a[2] + z * .25]]), { s }); return;
    }
    case 'drawImage': {
      // tam ekran tampon/vizör katmanı öğe sayılmaz; lo tamponunun tuvale basılışı HUD penceresini başlatır
      const n = a.length, dw = n >= 9 ? a[7] : a[3], dh = n >= 9 ? a[8] : a[4];
      if (ctx && n >= 5 && dw === ctx.canvas.width && dh === ctx.canvas.height) { oncekiResim = true; return; }
      if (n >= 5 && dw >= LW - 1 && dh >= LH - 1) return;
      if (n >= 5) { const dx = n >= 9 ? a[5] : a[1], dy = n >= 9 ? a[6] : a[2]; ekle('resim', kutu([[dx, dy], [dx + dw, dy + dh]])); }
      return;
    }
  }
}
let bekleyen = false;
function kare(W) { kayit = null; bekleyen = true; oncekiResim = null; M = [1, 0, 0, 1, 0, 0]; yigin = []; W.draw(); const r = kayit || []; kayit = null; bekleyen = false; return r; }

// ---------- kurulum: 1. bölüm boss dövüşü ----------
const y = oyunuYukle({ dosya: DOSYA, tohum: 3, ses: false, cizim });
const W = y.W;
ctx = y.sb.document.querySelector('#c').getContext('2d');
if (W.K1) W.K1.ctlSet(0);
bolumBaslat(W, 1);
const a = W.L.bossA;
W.E.length = 0; W.S.cardT = 0;
W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2;
for (let n = 0; n < 120 && !(W.S.boss && W.S.boss.alive); n++) { W.P.en = W.P.maxEn; adim(W); }
if (!(W.S.boss && W.S.boss.alive)) { console.error('HUD: KALDI (kurulum: 1. bölümde boss tetiklenmedi)'); process.exit(1); }
for (let n = 0; n < 240 && W.S.boss.state === 'intro'; n++) { W.P.en = W.P.maxEn; adim(W); }
W.S.say = null; W.S.sayQ.length = 0; W.S.banner = null; W.S.hitN = 0;
const b = W.S.boss;

// ---------- ölçüm ----------
const dikey = s => s.slice(0, 60);
function olc() {
  kare(W);
  const A = kare(W); W.S.boss = null; const B = kare(W); W.S.boss = b;
  const imza = c => c.ad + (c.s || '') + Object.values(c.k).map(v => v.toFixed(1)).join(',');
  let i = 0; while (i < A.length && i < B.length && imza(A[i]) === imza(B[i])) i++;
  let j = 0; while (j < A.length - i && j < B.length - i && imza(A[A.length - 1 - j]) === imza(B[B.length - 1 - j])) j++;
  const boss = A.slice(i, A.length - j), hud = [...A.slice(0, i), ...A.slice(A.length - j)];
  // vuruş sayacı (üst orta): boss varken 12 vuruş
  W.S.hitN = 12; W.S.hitT = W.S.time; const C = kare(W); W.S.hitN = 0;
  for (const c of C) if (c.ad === 'yazı' && / VURUŞ$/.test(c.s)) hud.push({ ...c, sayac: 1 });
  return { boss, hud, A, B, C };
}
const { boss, hud, A, B, C } = olc();
const SCm = ctx.canvas.width / LW; // HUD SC ile ölçekli çizilir; mantıksala bölünür
const mant = k => ({ x0: k.x0 / SCm, y0: k.y0 / SCm, x1: k.x1 / SCm, y1: k.y1 / SCm });
if (!boss.length) sorunlar.push('boss çubuğu çağrıları bulunamadı (boss varken ve yokken kareler aynı)');
const adYazi = boss.find(c => c.ad === 'yazı' && c.s === (b.bossName || 'KULUÇKA'));
if (!adYazi) sorunlar.push(`boss çubuğu bloğunda boss adı yazısı yok (${boss.length} çağrı: ${dikey(boss.map(c => c.ad + (c.s ? ':' + c.s : '')).join(' '))})`);
const bl = boss.map(c => mant(c.k)), hu = hud.map(c => ({ c, k: mant(c.k) })).filter(o => o.k.y0 < LH / 2 && o.k.x1 - o.k.x0 < LW - 2);
const birlesik = ks => ks.reduce((u, k) => ({ x0: Math.min(u.x0, k.x0), y0: Math.min(u.y0, k.y0), x1: Math.max(u.x1, k.x1), y1: Math.max(u.y1, k.y1) }), { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
const grup = o => o.c.sayac ? 'vuruş sayacı' : (o.k.x0 + o.k.x1) / 2 < LW / 3 ? 'sol panel' : (o.k.x0 + o.k.x1) / 2 > LW * 2 / 3 ? 'sağ panel' : 'üst orta';
const yaz = k => `${k.x0.toFixed(1)}..${k.x1.toFixed(1)} × ${k.y0.toFixed(1)}..${k.y1.toFixed(1)}`;
bilgi.push(`kurulum: 1. bölüm, Kuluçka (tohum 3), boss girişi bitmiş; boss çubuğu (mantıksal) ${yaz(birlesik(bl))}`);
for (const g of ['sol panel', 'sağ panel', 'üst orta', 'vuruş sayacı']) { const ks = hu.filter(o => grup(o) === g).map(o => o.k); if (ks.length) bilgi.push(`${g} (mantıksal): ${yaz(birlesik(ks))}`); }
for (const [ad, gw, gh] of COZ) {
  const f = gw / LW, oy = (gh - LH * f) / 2;
  const px = k => ({ x0: Math.floor(k.x0 * f), y0: Math.floor(k.y0 * f + oy), x1: Math.ceil(k.x1 * f), y1: Math.ceil(k.y1 * f + oy) });
  const kes = (p, q) => p.x0 < q.x1 && q.x0 < p.x1 && p.y0 < q.y1 && q.y0 < p.y1;
  const say = {}; let top = 0;
  for (const o of hu) { const q = px(o.k); for (const k of bl) if (kes(px(k), q)) { const g = grup(o); say[g] = (say[g] || 0) + 1; top++; } }
  bilgi.push(`${ad}: kesişen çağrı çifti ${top}${top ? ' (' + Object.entries(say).map(([g, n]) => g + ' ' + n).join(', ') + ')' : ''}`);
  if (top) sorunlar.push(`${ad}: boss çubuğu üst HUD ile kesişiyor: ${Object.entries(say).map(([g, n]) => g + ' ' + n).join(', ')}`);
}
// ekran içi: üst yarıdaki her HUD kutusu 0..LW × 0..LH içinde (1 mantıksal px pay: çizgi kalınlığı, eğim); boss varken, yokken ve 3. bölümün olağan oynanışında
function ekranIci(calls, ad) {
  let n = 0, ilk = null, sag = null;
  for (const c of calls) { const k = mant(c.k); if (k.y0 >= LH / 2 || k.x1 - k.x0 >= LW - 2) continue; if ((k.x0 + k.x1) / 2 > LW * 2 / 3) sag = sag ? birlesik([sag, k]) : k; if (k.x0 < -1 || k.y0 < -1 || k.x1 > LW + 1 || k.y1 > LH + 1) { n++; ilk ||= `${c.ad}${c.s ? ' "' + c.s + '"' : ''} ${yaz(k)}`; } }
  bilgi.push(`ekran içi, ${ad}: dışarı taşan kutu ${n}${sag ? '; sağ üst (mantıksal) ' + yaz(sag) : ''}`);
  if (n) sorunlar.push(`ekran içi, ${ad}: ${n} kutu ekran dışına taşıyor (ilki ${ilk})`);
  if (!sag || sag.x1 - sag.x0 < 60) sorunlar.push(`ekran içi, ${ad}: sağ üst panel bulunamadı ya da çok dar`);
}
ekranIci(A, 'boss var'); ekranIci(B, 'boss yok (aynı oda)'); ekranIci(C, 'boss var, vuruş sayacı');
{ W.S.boss = null; bolumBaslat(W, 3); W.E.length = 0; W.S.cardT = 0; for (let n = 0; n < 30; n++) { W.P.en = W.P.maxEn; adim(W); } W.S.say = null; W.S.sayQ.length = 0; W.S.banner = null; kare(W); ekranIci(kare(W), '3. bölüm olağan oynanış'); }
if (y.hatalar.length) sorunlar.push('console.error: ' + y.hatalar[0].split('\n')[0]);

if (!DOSYA) {
  const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), kod = fs.readFileSync(path.join(KOK, 'index.html'), 'utf8');
  for (const [ad, a, b2] of [['eski panel ölçeği (1)', 'const HUDS=.85;', 'const HUDS=1;'], ['vuruş sayacı eski yerinde (y 36)', "LW/2,S.boss&&S.boss.alive?54:36,", 'LW/2,36,']]) {
    if (!kod.includes(a)) { sorunlar.push(`mutasyon "${ad}": kaynakta "${a}" yok`); continue; }
    const t = path.join(os.tmpdir(), `hud_mut_${process.pid}.html`); fs.writeFileSync(t, kod.replace(a, b2));
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--dosya', t], { encoding: 'utf8' }); fs.rmSync(t, { force: true });
    if (r.status === 1 && /HUD: KALDI/.test(r.stderr) && /kesişiyor/.test(r.stderr)) bilgi.push(`mutasyon "${ad}": kapı kaldı (doğru)`); else sorunlar.push(`mutasyon "${ad}": kapı kalmadı (çıkış ${r.status})`);
  }
}
for (const s of bilgi) console.log('  bilgi: ' + s);
if (sorunlar.length) { console.error(`HUD: KALDI (${sorunlar.length} sorun)`); for (const s of sorunlar) console.error(' - ' + s); process.exit(1); }
console.log('HUD: GEÇTİ (boss çubuğu ile sol panel, sağ panel, üst orta gösterge ve vuruş sayacı kesişmez; 1280×720 ve 1024×768)');
process.exit(0);
