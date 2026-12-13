// Nişan kapısı (G-057, M6 K2, K-025): fare konumu, kamera kayması, kol nişanı, sol tıkta dönme, nişanlı Ark Mermisi.
// Sınananlar:
//  a. Klasik şema taban kodla (--taban, varsayılan 2269c3f: K2 öncesi, G-053 kanal/buhar ve K-029 son hali dahil anlık görüntü (önceden e603e0e, 231fa85, 0b8d98c); Klasik oynanışı ya da çizimi değiştiren sonraki bir iş bu tabanı güncellemeli) kare kare aynı: aynı tohum, aynı rastgele girdi (klavye, fare hareketi,
//     fare düğmeleri, canvas dışına çıkış); her karede S/P/Kr/E/proj/cam özeti ve iki karede bir bütün çizim çağrılarının özeti.
//  b. Yeni şemada mermi namludan farenin dünya noktasına doğru, hız büyüklüğü Klasik'tekiyle aynı (470); Liam farenin tarafına
//     döner, atılımda dönmez; fare yokken yatay; üçlü atışta üç mermi de aynı hızda, ortadaki fareye. Sol tık saldırısı fareye döner.
//  c. Aşağı/yukarı atış zeminde ve tavanda söner; duvar ve arena kapısı ardındaki düşmana vurmaz (duvarsız denetim vurur).
//  d. Kamera kayması en çok CAMAX/CAMAY; bölüm sınırı korunur; kanal modunda, fare yokken, açılışta (boot) ve boss girişinde sıfıra iner;
//     yeni bölüm yüklenince sıfırdan başlar.
//  e. Dünya-uzayı yazılar (L1 etiketi, uçan yazı) kamera kaymasıyla birlikte kayar, ekran-uzayı yazılar (HUD, replik) kaymaz.
//  g. G-064 (ekip isteği): yeni şemada boştaki (yerde, hareket girdisi yok) Liam fareye döner, hareketteyken ve havada dönmez, ±8 px ölü bölge, Klasik'te etkisiz.
//     G-068: bu dönüş kameranın bakış payını (face*40) değiştirmez; (d) fareli ikizin kamerası faresiz ikizinkinden yalnız kayma kadar ayrılır.
//     Hareketle ve sol tık saldırısıyla gelen dönüş bakış payını değiştirir (d sonunda sınanır).
//  f. Taban kodda (b) ve (d) kalır; mutasyonlarla (KS koruması, açı, sınır, kanal, sönme, çizim kayması) kapı kalır.
// Çalıştırma: node araclar/test/nisan.mjs [--dosya yol] [--taban commit] [--mutasyonsuz]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';
import { g074Uygula, G074_SONRA } from './g074.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html')), TABAN = arg('taban', '2269c3f');
const MUTASYON = !process.argv.includes('--mutasyonsuz');
const TS = 16, LW = 480, LH = 270, HIZ = 470;
const t0 = Date.now();

function tabanDosya() {
  const t = path.join(os.tmpdir(), `nisan_taban_${TABAN}_g074_${G074_SONRA}.html`); /* G-074: tabana bölüm uzunluğu değişikliği uygulanır (g074.mjs) */
  if (!fs.existsSync(t)) fs.writeFileSync(t, g074Uygula(execFileSync('git', ['-C', KOK, 'show', `${TABAN}:index.html`], { maxBuffer: 64 << 20, encoding: 'utf8' })));
  return t;
}

// ---------- yükleme ve girdi ----------
function yukle(dosya, sema, tohum = 1, cizim = null) {
  const y = oyunuYukle({ dosya, tohum, ses: false, cizim });
  y.cv = y.sb.document.querySelector('#c');
  y.olay = (tur, e) => { for (const f of y.dinleyiciler[tur] || []) f(e); };
  y.fare = (sx, sy, hedef = y.cv) => y.olay('mousemove', { target: hedef, clientX: sx * 2, clientY: sy * 2 }); // sahte canvas 960×540
  y.fareYok = () => y.olay('mouseout', { target: y.cv });
  y.dugme = (b, bas) => y.olay(bas ? 'mousedown' : 'mouseup', { target: y.cv, button: b, preventDefault() {} });
  if (y.W.K1) y.W.K1.ctlSet(sema);
  return y;
}
const TUSLAR = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyA', 'KeyS', 'KeyD', 'KeyC', 'KeyV', 'Space', 'ShiftLeft'];
const anahtar = c => c.startsWith('Key') ? c.slice(3).toLowerCase() : c === 'Space' ? ' ' : c === 'ShiftLeft' ? 'Shift' : c;
const tusOlay = (y, c, bas) => y.olay(bas ? 'keydown' : 'keyup', { code: c, key: anahtar(c), repeat: false, target: y.cv, preventDefault() {} });

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const kati = v => v === 1 || v === 4 || v === 5 || v === 6;
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; W.P.inv = 9; };
const sessiz = W => { const S = W.S; S.say = null; S.sayQ = []; S.cardT = 0; S.lowT = 1e9; S.huntT = 1e9; S.lastKill = 1e9; S.banner = null; };
function hazir(W, bolum, tum = true) {
  bolumBaslat(W, bolum); W.P.unl[1] = 1; W.E.length = 0; if (tum) for (const a of W.L.arenas) a.done = true; sessiz(W); doldur(W);
  W.L.hints.forEach(h => { W.S.said[h.id] = 1; });
}
function sakin(W) { const P = W.P; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.heat = 0; P.overheat = 0; P.atk = null; P.hurtT = 0; P.dashT = 0; P.shootT = 0; W.S.hitstop = 0; W.S.slow = 0; W.cam.kx = W.cam.ky = 0; W.S.shake = 0; }
// Liam'ı x'e koy ve zemine düşür
function koy(W, x, kdx = -20) {
  const { P, Kr } = W; let gy = null;
  for (let ty = 1; ty < W.L.rows; ty++) if (kati(T(W, Math.floor((x + P.w / 2) / TS), ty)) && !kati(T(W, Math.floor((x + P.w / 2) / TS), ty - 1))) { gy = ty; if (ty >= 10) break; }
  P.x = x; P.y = gy * TS - P.h - .01; P.vx = P.vy = 0; P.hpull = P.pull = null; P.carry = false; P.dashT = 0; P.atk = null; P.wBuf = 0; P.qBuf = 0;
  Kr.x = x + kdx; Kr.y = P.y + P.h - Kr.h; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = Kr.anchor = null; Kr.carried = false;
  if (W.rope) W.rope.forEach((p, i, r) => { const t = i / (r.length - 1); p.x = p.px = cen(Kr).x + (cen(P).x - cen(Kr).x) * t; p.y = p.py = cen(Kr).y + (cen(P).y - cen(Kr).y) * t; });
  for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false;
  adim(W, 20); sakin(W);
}
// ateş: yeni şemada sağ tık (gerçek olay yolu), Klasik'te iç KeyW; yeni mermi(ler)i döndürür (kökeni geri hesaplanmış)
function ates(y, sema) {
  const W = y.W, n0 = new Set(W.proj); sakin(W); W.P.en = W.P.maxEn;
  const cam0 = { x: W.cam.x, y: W.cam.y }, P0 = { x: W.P.x, w: W.P.w, face: W.P.face };
  if (sema) y.dugme(2, true); else W.pressed.KeyW = true;
  adim(W, 1); if (sema) y.dugme(2, false);
  const yeni = W.proj.filter(p => !n0.has(p) && p.k === 'bolt').map(p => ({ p, ox: p.x - p.vx / 60, oy: p.y - p.vy / 60 }));
  return { yeni, cam0, P0 };
}

// ---------- a. Klasik = taban ----------
function ozet(W) {
  const r = n => n === undefined || n === null ? null : n;
  const S = W.S, P = W.P, K = W.Kr;
  return JSON.stringify([S.mode, S.time, S.paused, S.hitstop, S.slow, S.shake, S.stage, !!S.lc, S.say && S.say.text,
    P.x, P.y, P.vx, P.vy, P.face, P.en, P.hp, P.atk && P.atk.c, P.atk && P.atk.t, P.shootT, P.dashT, P.heat, P.cd, P.combo, !!P.carry, !!P.hpull, !!P.pull, r(P.muz && P.muz.x), r(P.muz && P.muz.y),
    K.x, K.y, K.vx, K.vy, K.hp, !!K.carried, !!K.anchor,
    W.E.map(e => [e.type, e.x, e.y, e.hp, e.state]), W.proj.map(p => [p.k, p.x, p.y, p.vx, p.vy, p.f]),
    W.cam.x, W.cam.y, W.cam.kx, W.cam.ky]);
}
function klasikKos(dosya, bolum, kare) {
  let h = 2166136261 >>> 0, n = 0;
  const kat = s => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  const cizim = (ad, a) => { n++; kat(ad); for (const v of a) kat(typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' ? String(v) : 'o'); };
  // kombo çeşidi (G-059, K4) K2 ile ilgisiz; Klasik izde çeşit 0'a sabitlenir (cesit.mjs ayrıca sınıyor). Kodda QV yoksa (taban) dosya olduğu gibi kalır.
  const kod = fs.readFileSync(dosya, 'utf8'), qv = kod.includes('const QV={') ? path.join(os.tmpdir(), `nisan_qv_${process.pid}.html`) : null;
  if (qv) fs.writeFileSync(qv, kod.replace('const QV={', () => 'const QV=globalThis.__QV={'));
  const y = yukle(qv || dosya, 0, 7 + bolum, cizim), W = y.W, rnd = mulberry(1000 + bolum);
  if (qv) { fs.unlinkSync(qv); y.sb.__QV.f = 0; }
  hazir(W, bolum, false); for (let i = 1; i < 7; i++) W.P.unl[i] = 1;
  const kayit = [];
  for (let f = 0; f < kare; f++) {
    // rastgele girdi (ikisinde aynı): tuş bas/bırak, fare hareketi (bazen canvas dışı), fare düğmeleri, fare çıkışı
    const r = rnd();
    if (r < .16) tusOlay(y, TUSLAR[Math.floor(rnd() * TUSLAR.length)], rnd() < .55);
    else if (r < .30) y.fare(rnd() * LW, rnd() * LH, rnd() < .1 ? {} : y.cv);
    else if (r < .36) y.dugme(rnd() < .5 ? 0 : 2, rnd() < .6);
    else if (r < .37) y.fareYok();
    if (f % 90 === 0) { for (const c of TUSLAR) tusOlay(y, c, false); y.dugme(0, false); y.dugme(2, false); }
    doldur(W); W.S.paused = false;
    adim(W, 1);
    if (f % 2 === 0) { h = 2166136261 >>> 0; n = 0; W.draw(); }
    kayit.push(ozet(W) + '|' + (f % 2 === 0 ? h + ':' + n : ''));
  }
  return { kayit, hatalar: y.hatalar };
}
function testA(dosya, o, bilgi) {
  const taban = tabanDosya();
  let top = 0;
  for (const bolum of [1, 2, 3, 4, 5]) {
    const K = 360, a = klasikKos(dosya, bolum, K), b = klasikKos(taban, bolum, K);
    if (a.hatalar.length) o.push(`a: bölüm ${bolum} console.error: ${a.hatalar[0].split('\n')[0]}`);
    const i = a.kayit.findIndex((v, k) => v !== b.kayit[k]);
    if (i >= 0) { o.push(`a: bölüm ${bolum} Klasik şema taban ${TABAN} ile ${i}. karede ayrıştı: ${a.kayit[i].slice(0, 160)} ≠ ${b.kayit[i].slice(0, 160)}`); continue; }
    top += K;
  }
  if (!o.length) bilgi.push(`a: Klasik = taban ${TABAN}: 5 bölüm × 360 kare, rastgele klavye + fare girdisi, durum özeti her kare, çizim çağrıları 2 karede bir aynı (${top} kare)`);
}

// ---------- b. mermi yönü ----------
function testB(dosya, o, bilgi) {
  const yK = yukle(dosya, 0, 3), yY = yukle(dosya, 1, 3);
  for (const y of [yK, yY]) { hazir(y.W, 1); koy(y.W, y.W.P.x + 40); }
  const X0 = yY.W.P.x;
  const hK = ates(yK, 0).yeni;
  if (hK.length !== 1) { o.push(`b: Klasik atış ${hK.length} mermi`); return; }
  const vK = Math.hypot(hK[0].p.vx, hK[0].p.vy);
  if (hK[0].p.vy !== 0 || Math.abs(hK[0].p.vx) !== HIZ) o.push(`b: Klasik mermi yatay değil (vx ${hK[0].p.vx}, vy ${hK[0].p.vy})`);
  const W = yY.W; let say = 0, enBuyuk = 0;
  for (const [sx, sy] of [[460, 135], [20, 135], [250, 10], [250, 262], [450, 20], [30, 250], [120, 60], [360, 230], [300, 150]]) {
    yY.fare(sx, sy); adim(W, 1); koy(W, X0); yY.fare(sx, sy); if (say % 2 === 0) W.draw(); // çizilince namlu P.muz kolun nişanından gelir
    const { yeni, cam0, P0 } = ates(yY, 1); W.draw();
    if (yeni.length !== 1) { o.push(`b: fare (${sx},${sy}) atış ${yeni.length} mermi`); continue; }
    const { p, ox, oy } = yeni[0], mx = cam0.x + sx, my = cam0.y + sy, v = Math.hypot(p.vx, p.vy);
    const fark = Math.abs(Math.atan2(Math.sin(Math.atan2(p.vy, p.vx) - Math.atan2(my - oy, mx - ox)), Math.cos(Math.atan2(p.vy, p.vx) - Math.atan2(my - oy, mx - ox))));
    enBuyuk = Math.max(enBuyuk, fark);
    if (fark > 1e-6) o.push(`b: fare (${sx},${sy}) mermi fareye gitmiyor (açı farkı ${fark.toFixed(4)} rad)`);
    if (Math.abs(v - vK) > 1e-9) o.push(`b: fare (${sx},${sy}) hız büyüklüğü ${v} (Klasik ${vK})`);
    const d = mx - (P0.x + P0.w / 2);
    if (Math.abs(d) > 2 && W.P.face !== Math.sign(d)) o.push(`b: fare (${sx},${sy}) Liam farenin tarafına dönmedi (face ${W.P.face}, fare ${d.toFixed(0)} px)`);
    if (p.dmg !== W.P.wDmg || p.life > .7) o.push(`b: mermi hasarı/ömrü değişti`);
    say++;
  }
  // fare yok: yatay
  yY.fareYok(); koy(W, X0); W.P.face = -1;
  { const { yeni } = ates(yY, 1); if (yeni.length !== 1 || yeni[0].p.vy !== 0 || yeni[0].p.vx !== -HIZ) o.push(`b: fare yokken mermi yatay değil (${yeni.length && [yeni[0].p.vx, yeni[0].p.vy]})`); }
  // atılımda dönmez: atılım yönü korunur
  yY.fare(20, 135); koy(W, X0); W.P.face = 1;
  { sakin(W); W.P.dashT = .15; W.P.dashHit = new Set(); W.P.en = W.P.maxEn; yY.dugme(2, true); adim(W, 1); yY.dugme(2, false);
    const b = W.proj.filter(p => p.k === 'bolt').pop();
    if (W.P.face !== 1 || W.P.vx <= 0) o.push(`b: atılımda atış Liam'ı döndürdü (face ${W.P.face}, vx ${W.P.vx.toFixed(0)})`);
    if (!b || b.vx >= 0) o.push('b: atılımda geriye nişanlı atış geri gitmedi'); }
  // üçlü atış
  yY.fare(400, 60); koy(W, X0); W.P.wCount = 3;
  { const { yeni, cam0 } = ates(yY, 1); W.P.wCount = 1;
    if (yeni.length !== 3) o.push(`b: üçlü atış ${yeni.length} mermi (mod ${W.S.mode}, en ${W.P.en}, oh ${W.P.overheat}, cd ${W.P.cd[1]}, carry ${W.P.carry}, kilit ${W.P.unl[1]})`);
    else { const vs = yeni.map(q => Math.hypot(q.p.vx, q.p.vy)); if (vs.some(v => Math.abs(v - vK) > 1e-9)) o.push(`b: üçlü atışta hız ${vs}`);
      const m = yeni[1], a = Math.atan2(cam0.y + 60 - m.oy, cam0.x + 400 - m.ox); if (Math.abs(Math.atan2(m.p.vy, m.p.vx) - a) > 1e-6) o.push('b: üçlü atışta ortadaki mermi fareye gitmiyor'); } }
  // sol tık saldırısı fareye döner
  let qd = 0;
  for (const [sx, f] of [[30, -1], [450, 1]]) {
    yY.fare(sx, 135); koy(W, X0); W.P.face = -f; sakin(W); W.P.combo = 0; W.P.comboT = 0;
    yY.dugme(0, true); adim(W, 1); yY.dugme(0, false);
    if (!W.P.atk) o.push(`b: sol tık saldırı başlatmadı`); else if (W.P.face !== f) o.push(`b: sol tık saldırısında Liam farenin tarafına dönmedi (face ${W.P.face}, beklenen ${f})`); else qd++;
    adim(W, 40);
  }
  // namlu parlaması (K-025): nişanlı atışta muzzle fx'i atış açısına döner (çizimde rotate); Klasik'te dönme yok
  { const cz = [], cy = [];
    const yN = yukle(dosya, 1, 3, (ad, a) => { if (ad === 'rotate') cz.push(a[0]); }), yKl = yukle(dosya, 0, 3, (ad, a) => { if (ad === 'rotate') cy.push(a[0]); });
    hazir(yN.W, 1); koy(yN.W, yN.W.P.x + 40); hazir(yKl.W, 1); koy(yKl.W, yKl.W.P.x + 40);
    yN.fare(420, 60); const aN = ates(yN, 1); cz.length = 0; yN.W.draw();
    const aci = aN.yeni.length === 1 ? Math.atan2(aN.yeni[0].p.vy, aN.yeni[0].p.vx) : NaN, nN = cz.filter(v => Math.abs(v - aci) < 1e-6).length;
    if (nN < 2) o.push(`b: nişanlı atışta namlu parlaması atış açısına dönmedi (açıya eşit ${nN} rotate; en az 2 beklenir: mermi ve parlama)`);
    ates(yKl, 0); cy.length = 0; yKl.W.draw();
    if (cy.length) o.push(`b: Klasik atışta çizimde ${cy.length} rotate (beklenen 0)`);
    for (const y of [yN, yKl]) if (y.hatalar.length) o.push(`b: console.error: ${y.hatalar[0].split('\n')[0]}`); }
  for (const y of [yK, yY]) if (y.hatalar.length) o.push(`b: console.error: ${y.hatalar[0].split('\n')[0]}`);
  bilgi.push(`b: ${say} fare konumu: mermi fareye (en büyük açı farkı ${enBuyuk.toExponential(1)} rad), hız ${vK}; fare yokken yatay; atılımda dönmez; üçlü atış; sol tık ${qd}/2 yön`);
}

// ---------- c. duvar, zemin, tavan, kapı ----------
// mermiyi sönene dek izle; sönme nedeni: katı karo (ömür bitmeden) mi
function izle(W, p, sinir = 60) {
  let son = null;
  for (let n = 0; n < sinir; n++) { if (!W.proj.includes(p)) break; son = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, life: p.life }; adim(W, 1); }
  if (W.proj.includes(p)) return { durum: 'sönmedi' };
  const nx = son.x + son.vx / 60, ny = son.y + son.vy / 60;
  return { durum: kati(T(W, Math.floor(nx / TS), Math.floor(ny / TS))) && son.life > 1 / 60 ? 'karo' : son.life <= 1 / 60 + 1e-9 ? 'ömür' : 'başka', x: nx, y: ny };
}
function dusman(W, x, yer) { const e = W.mkEnemy('walker', x, yer - 30, false); e.x = x; e.y = yer - e.h; e.vx = e.vy = 0; e.awake = false; e.stun = 99; W.E.push(e); return e; }
function testC(dosya, o, bilgi) {
  const y = yukle(dosya, 1, 4), W = y.W; hazir(W, 1); koy(W, W.P.x + 40); const X0 = W.P.x;
  const sx = () => W.P.x + W.P.w / 2 - W.cam.x, ys = [];
  // zemin: dik aşağı
  y.fare(sx(), LH - 1); koy(W, X0); y.fare(sx(), LH - 1);
  { const { yeni } = ates(y, 1), r = izle(W, yeni[0].p); ys.push(`zemin ${r.durum}`); if (r.durum !== 'karo' || r.y < W.P.y + W.P.h) o.push(`c: aşağı atış zeminde sönmedi (${r.durum}, y ${r.y && r.y.toFixed(1)})`); }
  // tavan: Liam'ın 6 karo üstüne katı satır
  const tx0 = Math.floor(cen(W.P).x / TS), ty0 = Math.floor((W.P.y + W.P.h) / TS) - 6, eski = [];
  for (let tx = tx0 - 3; tx <= tx0 + 3; tx++) { const i = ty0 * W.L.cols + tx; eski.push([i, W.L.t[i]]); W.L.t[i] = 1; }
  const ust = dusman(W, cen(W.P).x - 10, ty0 * TS);
  y.fare(sx(), 1); y.fare(sx(), 1);
  { sakin(W); const hp = ust.hp, { yeni } = ates(y, 1), r = izle(W, yeni[0].p); ys.push(`tavan ${r.durum}`);
    if (r.durum !== 'karo' || Math.floor(r.y / TS) !== ty0) o.push(`c: yukarı atış tavanda sönmedi (${r.durum}, satır ${r.y && Math.floor(r.y / TS)}, tavan ${ty0})`);
    if (ust.hp !== hp) o.push('c: tavanın üstündeki düşmana vurdu'); }
  for (const [i, v] of eski) W.L.t[i] = v; W.E.length = 0;
  // duvar: 7 karo sağda tam boy sütun, ardında düşman; çeşitli açılardan; duvarsız denetim vurmalı
  koy(W, X0); const wc = Math.floor(cen(W.P).x / TS) + 7, yer = W.P.y + W.P.h, sakla = [];
  for (let r = 0; r < 17; r++) { const i = r * W.L.cols + wc; sakla.push([i, W.L.t[i]]); W.L.t[i] = 4; }
  const e = dusman(W, (wc + 1) * TS + .5, yer);
  let vurmadi = 0;
  for (const dy of [-30, -15, -4, 0, 6]) {
    const ex = e.x + e.w / 2 - W.cam.x, ey = e.y + e.h / 2 + dy - W.cam.y; y.fare(ex, ey); koy(W, X0); y.fare(ex, ey); e.x = (wc + 1) * TS + .5; e.y = yer - e.h; e.stun = 99;
    const hp = e.hp, { yeni } = ates(y, 1), r = izle(W, yeni[0].p);
    if (e.hp !== hp) o.push(`c: duvar ardındaki düşmana vurdu (dy ${dy})`); else if (r.durum !== 'karo') o.push(`c: duvara atış ${r.durum}`); else vurmadi++;
  }
  for (const [i, v] of sakla) W.L.t[i] = v;
  { const ex = e.x + e.w / 2 - W.cam.x, ey = e.y + e.h / 2 - W.cam.y; y.fare(ex, ey); koy(W, X0); y.fare(ex, ey); e.stun = 99; const hp = e.hp; ates(y, 1); adim(W, 20); if (e.hp === hp) o.push('c: duvarsız denetim: düşmana vurmadı (test geçersiz)'); }
  W.E.length = 0;
  // arena kapısı: 1. bölüm ilk arena; içeride başlat, dalga gelmesin; dışarıdaki düşmana nişan
  const y2 = yukle(dosya, 1, 5), W2 = y2.W; hazir(W2, 1, false);
  const ar = W2.L.arenas[0];
  if (!ar) o.push('c: 1. bölümde arena yok');
  else {
    koy(W2, ar.x0 + 200, -60);
    for (let n = 0; n < 60 && !ar.started; n++) { adim(W2, 1); doldur(W2); }
    if (!ar.started) o.push('c: arena başlamadı');
    else {
      ar.wt = 1e9; W2.E.length = 0; adim(W2, 2);
      const gx = ar.gx1, gyer = (() => { for (let ty = 5; ty < W2.L.rows; ty++) if (kati(T(W2, gx + 2, ty))) return ty * TS; return 17 * TS; })();
      if (!kati(T(W2, gx, 10))) o.push('c: arena kapısı kapalı değil');
      const e2 = dusman(W2, (gx + 1) * TS + 2, gyer); let say = 0;
      koy(W2, gx * TS - 90, -60); ar.wt = 1e9;
      for (const dy of [-40, -20, 0, 8]) {
        const ex = e2.x + e2.w / 2 - W2.cam.x, ey = e2.y + e2.h / 2 + dy - W2.cam.y; y2.fare(ex, ey); adim(W2, 1); y2.fare(ex, ey); e2.x = (gx + 1) * TS + 2; e2.y = gyer - e2.h; e2.stun = 99; ar.wt = 1e9; doldur(W2);
        const hp = e2.hp, { yeni } = ates(y2, 1); if (!yeni.length) { o.push('c: kapıda atış yok'); continue; } const r = izle(W2, yeni[0].p);
        if (e2.hp !== hp) o.push(`c: arena kapısı ardındaki düşmana vurdu (dy ${dy})`); else if (r.durum !== 'karo') o.push(`c: kapıya atış ${r.durum}`); else say++;
      }
      ys.push(`kapı ${say}/4`);
    }
  }
  for (const yy of [y, y2]) if (yy.hatalar.length) o.push(`c: console.error: ${yy.hatalar[0].split('\n')[0]}`);
  bilgi.push(`c: ${ys.join(', ')}, duvar ${vurmadi}/5 (duvarsız denetim vurdu)`);
}

// ---------- d. kamera ----------
function testD(dosya, o, bilgi) {
  const y = yukle(dosya, 1, 6), z = yukle(dosya, 1, 6), W = y.W, Z = z.W;
  for (const q of [y, z]) { hazir(q.W, 1); koy(q.W, q.W.L.cols * TS / 2); }
  const sinir = (Q, ad) => { const c = Q.cam; if (c.x < -1e-9 || c.x > Q.L.cols * TS - LW + 1e-9 || c.y < -1e-9 || c.y > Q.L.rows * TS - LH + 1e-9) o.push(`d: ${ad} kamera bölüm dışında (${c.x.toFixed(1)}, ${c.y.toFixed(1)})`); if (Math.abs(c.ax || 0) > 60 + 1e-9 || Math.abs(c.ay || 0) > 35 + 1e-9) o.push(`d: ${ad} kayma sınırı aşıldı (${(c.ax || 0).toFixed(1)}, ${(c.ay || 0).toFixed(1)})`); };
  const iki = n => { for (let i = 0; i < n; i++) { doldur(W); doldur(Z); adim(W, 1); adim(Z, 1); sinir(W, 'fareli'); } };
  const olcu = [];
  for (const [sx, sy, ex, ey] of [[LW, LH, 60, 35], [0, 0, -60, -35], [LW, 0, 60, -35], [LW / 2, LH / 2, 0, 0], [LW * .75, LH * .25, 30, -17.5]]) {
    y.fare(sx, sy); iki(240);
    // beklenen: faresiz hedef + kayma, bölüm sınırına kısılmış (yerdeyken kamera alt sınırda: aşağı kayma kısılır)
    const P = Z.P, K = Z.Kr, mx = Z.L.cols * TS - LW, my = Z.L.rows * TS - LH, cl = (v, a, b) => Math.min(b, Math.max(a, v));
    const tx = P.x + P.w / 2 + P.face * 40 - LW / 2 + (K.x - P.x) * .1, ty = P.y - LH * .55;
    // G-068: boştayken fareye dönüş (G-064) bakış payını değiştirmez; fareli ikizin hedefi faresizinkiyle aynı yüzle hesaplanır
    const bx = cl(tx + ex, 0, mx) - cl(tx, 0, mx), by = cl(ty + ey, 0, my) - cl(ty, 0, my);
    const dx = W.cam.x - Z.cam.x, dy = W.cam.y - Z.cam.y;
    olcu.push(`(${sx},${sy})→${dx.toFixed(1)}/${dy.toFixed(1)}`);
    if (Math.abs((W.cam.ax ?? NaN) - ex) > .5 || Math.abs((W.cam.ay ?? NaN) - ey) > .5) o.push(`d: fare (${sx},${sy}) kayma ${W.cam.ax}/${W.cam.ay}, beklenen ${ex}/${ey}`);
    if (Math.abs(dx - bx) > .6 || Math.abs(dy - by) > .6) o.push(`d: fare (${sx},${sy}) kamera farkı ${dx.toFixed(2)}/${dy.toFixed(2)}, beklenen ${bx.toFixed(2)}/${by.toFixed(2)}`);
    if (W.P.x !== Z.P.x || W.P.y !== Z.P.y) o.push('d: fare hareketi oynanışı değiştirdi');
  }
  const donus = bakisPayi(dosya, o);
  // fare yok: sıfıra iner
  y.fare(LW, LH); iki(200); y.fareYok(); iki(150);
  if (W.cam.ax !== 0 || W.cam.ay !== 0 || Math.abs(W.cam.x - Z.cam.x) > .5) o.push(`d: fare çıkınca kayma sıfıra inmedi (${W.cam.ax}, ${W.cam.ay})`);
  y.fare(0, LH); iki(200); y.fare(10, 10, {}); iki(150);
  if (W.cam.ax !== 0 || W.cam.ay !== 0) o.push(`d: fare canvas dışında, kayma sıfıra inmedi (${W.cam.ax}, ${W.cam.ay})`);
  // bölüm başı: sol kenar kısıtı
  koy(W, 40); koy(Z, 40); y.fare(0, LH / 2); iki(240);
  if (Math.abs(W.cam.x - Z.cam.x) > .5 && Z.cam.x < 1) o.push('d: bölüm başında kamera sol sınırı aşmaya çalıştı');
  // boot: kayma yok
  { const yb = yukle(dosya, 1, 6), B = yb.W; hazir(B, 1); B.S.mode = 'boot'; B.S.bootT = 0; yb.fare(LW, LH); let m = 0;
    for (let i = 0; i < 150 && B.S.mode === 'boot'; i++) { adim(B, 1); m = Math.max(m, Math.abs(B.cam.ax || 0)); }
    if (m !== 0) o.push(`d: açılışta (boot) kayma ${m}`); if (yb.hatalar.length) o.push(`d: console.error ${yb.hatalar[0]}`); }
  // yeni bölüm sıfırdan
  y.fare(LW, LH); iki(200); const once = W.cam.ax; W.S.stage = 1; W.nextStage();
  if (!(once > 50) || W.cam.ax !== 0 || W.cam.ay !== 0) o.push(`d: yeni bölümde kayma sıfırlanmadı (önce ${once}, sonra ${W.cam.ax})`);
  // boss girişi (5. bölüm): kayma söner
  { const yb = yukle(dosya, 1, 8), B = yb.W; hazir(B, 5); const a = B.L.bossA; yb.fare(LW, 0);
    koy(B, a.x0 + 60, -40); adim(B, 200); const k0 = B.cam.ax;
    B.P.x = a.x0 + 200; B.Kr.x = a.x0 + 140; let n = 0; while (!B.S.boss && n++ < 120) { adim(B, 1); doldur(B); }
    let son = B.cam.ax, art = 0, gk = 0; while (B.S.boss && B.S.boss.state === 'intro' && n++ < 400) { adim(B, 1); doldur(B); if (!B.S.boss || B.S.boss.state !== 'intro') break; if (B.cam.ax > son + 1e-9) art++; son = B.cam.ax; gk++; }
    if (!B.S.boss) o.push('d: 5. bölüm boss tetiklenmedi'); else if (!(k0 > 50) || art || Math.abs(son) > .1 * k0) o.push(`d: boss girişinde kayma sönmedi (önce ${k0.toFixed(1)}, giriş sonu ${son.toFixed(2)}, artan kare ${art})`);
    BOSS_D = `${k0.toFixed(1)} → ${son.toFixed(1)} (${gk} kare giriş)`;
    if (yb.hatalar.length) o.push(`d: console.error ${yb.hatalar[0]}`); }
  // kanal modu: kayma söner (ve e için L1 etiketi kaymayla birlikte kayar)
  const e = kanalKos(dosya, o);
  for (const q of [y, z]) if (q.hatalar.length) o.push(`d: console.error: ${q.hatalar[0].split('\n')[0]}`);
  bilgi.push(`d: kamera farkı ${olcu.join(' ')}; bakış payı ${donus}; fare çıkınca/dışında 0; bölüm başı sınırı; boot 0; yeni bölüm 0; boss girişi ${BOSS_D}; kanal ${e}`);
}

// ---------- e. dünya-uzayı / ekran-uzayı yazılar ----------
function yaziKaydi(y) { const ctx = y.cv.getContext('2d'), log = []; ctx.fillText = (s, x, yy) => { log.push([String(s), x, yy]); }; return () => { log.length = 0; y.W.S.shake = 0; y.W.draw(); return log.slice(); }; }
// iki ikiz (biri fareli) aynı kareyi çizer; her yazı ya aynı yerde (ekran-uzayı) ya da kamera farkı kadar kaymış (dünya-uzayı) olmalı
function yaziKarsilastir(yF, yN, beklenenDunya, ad, o) {
  const a = yF.kayit(), b = yN.kayit(), WF = yF.W, WN = yN.W;
  const cx = q => Math.round((q.cam.x + q.cam.kx) * 2) / 2, cy = q => Math.round((q.cam.y + q.cam.ky) * 2) / 2;
  const dx = cx(WF) - cx(WN), dy = cy(WF) - cy(WN);
  if (a.length !== b.length || a.some((v, i) => v[0] !== b[i][0])) { o.push(`e: ${ad}: iki ikizin yazıları farklı (${a.length}/${b.length})`); return null; }
  let dunya = 0, ekran = 0; const dunyaS = new Set();
  a.forEach((v, i) => {
    const ox = v[1] - b[i][1], oy = v[2] - b[i][2];
    if (Math.abs(ox) < 1e-9 && Math.abs(oy) < 1e-9) { ekran++; return; }
    if (Math.abs(ox + dx) <= 1 && Math.abs(oy + dy) <= 1) { dunya++; dunyaS.add(v[0]); return; }
    o.push(`e: ${ad}: "${v[0]}" ne yerinde ne kamerayla kaymış (fark ${ox.toFixed(1)}/${oy.toFixed(1)}, kamera ${dx}/${dy})`);
  });
  for (const s of beklenenDunya) if (![...dunyaS].some(t => t.includes(s))) o.push(`e: ${ad}: "${s}" kamerayla kaymadı (dünya yazıları: ${[...dunyaS].join(' | ') || 'yok'})`);
  if (!ekran) o.push(`e: ${ad}: hiç ekran-uzayı yazı yok (HUD)`);
  if (Math.abs(dx) < 20) o.push(`e: ${ad}: kamera farkı küçük (${dx}), sınama anlamsız`);
  return `${ad} dünya ${dunya}/ekran ${ekran} (kamera farkı ${dx}/${dy})`;
}
function kanalHazir(dosya, fareli) {
  const y = yukle(dosya, 1, 2), W = y.W; hazir(W, 2); y.kayit = yaziKaydi(y);
  if (fareli) y.fare(LW, LH * .8);
  const m = W.L.m3; if (!m) throw new Error('2. bölümde L.m3 yok');
  koy(W, m.mx - 100, -6);
  for (let i = 0; i < 4 && !W.P.carry; i++) { W.pressed.KeyS = true; adim(W, 1); }
  for (let n = 0; n < 120 && cen(W.P).x < m.mx - 16; n++) { W.keys.ArrowRight = true; adim(W, 1); doldur(W); }
  W.keys.ArrowRight = false; for (let n = 0; n < 40 && Math.abs(W.P.vx) > 1; n++) adim(W, 1);
  adim(W, 150); sessiz(W);
  return y;
}
let E_SONUC = [], BOSS_D = '?';
function kanalKos(dosya, o) {
  let yF, yN;
  try { yF = kanalHazir(dosya, true); yN = kanalHazir(dosya, false); } catch (e) { o.push(`d: kanal kurulumu: ${e.message}`); return '?'; }
  const WF = yF.W, WN = yN.W;
  if (!WF.P.carry || WF.S.lc) o.push('d: kanal ağzında Lora sırtta değil');
  const r = yaziKarsilastir(yF, yN, ['gönder'], 'kanal ağzı L1 etiketi', o); if (r) E_SONUC.push(r);
  const k0 = WF.cam.ax;
  for (const W of [WF, WN]) { W.pressed.KeyS = true; adim(W, 1); }
  if (!WF.S.lc) { o.push('d: kanal moduna girilmedi'); return '?'; }
  let n = 0; for (; n < 200 && (WF.cam.ax !== 0 || WF.cam.ay !== 0); n++) { adim(WF, 1); adim(WN, 1); }
  if (!(k0 > 50) || WF.cam.ax !== 0 || WF.cam.ay !== 0) o.push(`d: kanal modunda kayma sönmedi (önce ${k0.toFixed(1)}, sonra ${WF.cam.ax})`);
  if (Math.abs(WF.cam.x - WN.cam.x) > .5) o.push(`d: kanal modunda kamera fareli/faresiz farklı (${(WF.cam.x - WN.cam.x).toFixed(2)})`);
  for (const q of [yF, yN]) if (q.hatalar.length) o.push(`d: kanal console.error: ${q.hatalar[0].split('\n')[0]}`);
  return `${k0.toFixed(1)} → 0 (${n} kare)`;
}
function testE(dosya, o, bilgi) {
  // uçan yazı: enerji yetersizken ateş ("ENERJİ YETERSİZ", Liam'ın başında) ve Liam'ın konumu
  const mk = fareli => { const y = yukle(dosya, 1, 9), W = y.W; hazir(W, 1); y.kayit = yaziKaydi(y); koy(W, W.L.cols * TS / 2); if (fareli) y.fare(LW, LH); adim(W, 240); sessiz(W); doldur(W); return y; };
  const yF = mk(true), yN = mk(false);
  for (const y of [yF, yN]) { const W = y.W; sakin(W); W.P.en = 2; W.pressed.KeyW = true; adim(W, 1); }
  const r = yaziKarsilastir(yF, yN, ['ENERJİ YETERSİZ'], 'uçan yazı', o); if (r) E_SONUC.push(r);
  for (const q of [yF, yN]) if (q.hatalar.length) o.push(`e: console.error: ${q.hatalar[0].split('\n')[0]}`);
  bilgi.push(`e: ${E_SONUC.join('; ')}`);
}

// ---------- g. G-064 (ekip isteği): yeni şemada boştaki Liam fareye döner ----------
// Fare Liam'ın merkezine göre sabit dünya konumunda tutulur (kamera kaydıkça ekran konumu güncellenir).
// G-068: boşta fareye dönüş bakış payını (camFace) değiştirmez; hareket ve sol tık saldırısı değiştirir
function bakisPayi(dosya, o) {
  const y = yukle(dosya, 1, 9), W = y.W; hazir(W, 1); koy(W, W.L.cols * TS / 2); const P = W.P, s = [];
  const fare = dx => y.fare(P.x + P.w / 2 + dx - W.cam.x - (W.cam.kx || 0), P.y - 30 - W.cam.y - (W.cam.ky || 0));
  const bak = () => W.cam.x - (W.cam.ax || 0) - (P.x + P.w / 2 - LW / 2 + (W.Kr.x - P.x) * .1); // kameranın kaymasız hedefe göre bakış payı (oturunca ±40)
  const bekle = (dx, n, her) => { for (let i = 0; i < n; i++) { fare(dx); if (her) her(i); doldur(W); adim(W, 1); } };
  if (P.camFace === undefined) { o.push('d: P.camFace yok (bakış payı yüzden ayrı tutulmuyor)'); return '-'; }
  // sağa yürü, dur: bakış payı +1
  bekle(60, 20, () => { W.keys.ArrowRight = true; }); W.keys.ArrowRight = false; bekle(60, 150);
  if (P.face !== 1 || P.camFace !== 1) o.push(`d: kurulum: sağa yürüyünce yüz ${P.face}, bakış ${P.camFace}`);
  // boşta fare sola: yüz döner, bakış payı ve kamera kıpırdamaz
  const b0 = bak(); let oyn = 0; bekle(-60, 90, () => { if (P.camFace !== 1) oyn++; });
  if (P.face !== -1) o.push(`d: kurulum: boşta fare solda yüz ${P.face}`);
  if (oyn || Math.abs(bak() - b0) > 1) o.push(`d: boşta fareye dönüş bakış payını değiştirdi (${oyn} kare, kamera ${b0.toFixed(1)} → ${bak().toFixed(1)})`);
  s.push(`boşta dönüş ${b0.toFixed(0)}→${bak().toFixed(0)}`);
  // boşta fare sağ-sol gidip gelir: yine kıpırdamaz
  oyn = 0; for (let k = 0; k < 4; k++) bekle(k % 2 ? -60 : 60, 15, () => { if (P.camFace !== 1) oyn++; });
  if (oyn) o.push(`d: fare gidip gelirken bakış payı ${oyn} karede değişti`);
  // sol tık saldırısı (fare solda): bakış payı sola döner
  bekle(-60, 10); sakin(W); P.combo = 0; P.comboT = 0; y.dugme(0, true); bekle(-60, 1); y.dugme(0, false);
  if (!P.atk) o.push('d: kurulum: sol tık saldırı başlatmadı');
  bekle(-60, 60); if (P.camFace !== -1) o.push(`d: sol tık saldırısıyla dönüş bakış payını değiştirmedi (bakış ${P.camFace}, yüz ${P.face})`);
  s.push(`saldırı ${P.camFace}`);
  // boşta fare sağa: yüz döner, bakış payı -1 kalır; sağa yürüyünce +1
  bekle(60, 30); if (P.face !== 1 || P.camFace !== -1) o.push(`d: saldırıdan sonra boşta dönüş bakış payını değiştirdi (yüz ${P.face}, bakış ${P.camFace})`);
  bekle(-60, 5, () => { W.keys.ArrowRight = true; }); W.keys.ArrowRight = false;
  if (P.camFace !== 1) o.push(`d: sağa hareket bakış payını değiştirmedi (bakış ${P.camFace})`);
  // fare yönündeki hareket (yüz zaten o yöndeyken) de bakış payını eşitler
  bekle(-60, 30); bekle(-60, 5, () => { W.keys.ArrowLeft = true; }); W.keys.ArrowLeft = false;
  if (P.camFace !== -1) o.push(`d: yüzle aynı yöne hareket bakış payını eşitlemedi (bakış ${P.camFace})`);
  s.push(`hareket ${P.camFace}`);
  if (y.hatalar.length) o.push(`d: console.error ${y.hatalar[0].split('\n')[0]}`);
  return s.join(', ');
}

function testG(dosya, o, bilgi) {
  const y = yukle(dosya, 1, 7), W = y.W; hazir(W, 1); koy(W, W.L.cols * TS / 2); const P = W.P; // hazir P'yi yeniden kurar
  const tut = (dx, n, her) => { let deg = 0; for (let i = 0; i < n; i++) { const f0 = P.face; y.fare(P.x + P.w / 2 + dx - W.cam.x - (W.cam.kx || 0), P.y - 30 - W.cam.y - (W.cam.ky || 0)); if (her) her(i); doldur(W); adim(W, 1); if (P.face !== f0) deg++; } return deg; };
  const birak = () => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp']) W.keys[k] = false; };
  // 1. boşta: fare arkaya geçince döner (iki yöne)
  tut(60, 10); if (P.face !== 1) o.push(`g: fare sağdayken yüz ${P.face}`);
  tut(-60, 10); if (P.face !== -1) o.push(`g: boştayken fare arkada (sol), yüz ${P.face}, beklenen -1`);
  tut(60, 10); if (P.face !== 1) o.push(`g: boştayken fare arkada (sağ), yüz ${P.face}, beklenen 1`);
  // 2. hareket ederken yüz hareket yönünde kalır
  for (const [tus, yon] of [['ArrowRight', 1], ['ArrowLeft', -1]]) {
    let ters = 0; tut(-yon * 60, 30, () => { W.keys[tus] = true; if (P.face !== yon && P.vx * yon > 0) ters++; }); birak();
    if (ters || P.face !== yon) o.push(`g: ${tus} basılıyken fare arkada: ${ters} karede yüz fareye döndü (son yüz ${P.face})`);
    adim(W, 30);
  }
  koy(W, W.L.cols * TS / 2);
  // 3. ölü bölge ±8 px: içinde dönmez, titremez; dışında döner
  tut(60, 10); let d = tut(-6, 40) + tut(0, 40) + tut(6, 40); if (P.face !== 1 || d) o.push(`g: ölü bölgede (−6/0/+6 px) yüz değişti (${d} kez, son ${P.face})`);
  tut(-12, 5); if (P.face !== -1) o.push(`g: 12 px arkada dönmedi (yüz ${P.face})`);
  d = tut(6, 40) + tut(0, 40) + tut(-6, 40); if (P.face !== -1 || d) o.push(`g: ölü bölgede (+6/0/−6 px) yüz değişti (${d} kez, son ${P.face})`);
  tut(12, 5); if (P.face !== 1) o.push(`g: 12 px sağda dönmedi (yüz ${P.face})`);
  // 4. havada dönmez
  let hava = 0, havaKare = 0; tut(60, 5); tut(60, 2, () => { W.pressed.ArrowUp = true; W.keys.ArrowUp = true; }); tut(-60, 40, () => { if (!P.onGround) { havaKare++; if (P.face !== 1) hava++; } }); birak();
  if (!havaKare) o.push('g: kurulum: zıplama olmadı'); else if (hava) o.push(`g: havada ${hava}/${havaKare} karede fareye döndü`);
  // 5. Klasik şemada etkisiz
  const z = yukle(dosya, 0, 7), Z = z.W; hazir(Z, 1); koy(Z, Z.L.cols * TS / 2); Z.P.face = 1;
  for (let i = 0; i < 30; i++) { z.fare(Z.P.x + Z.P.w / 2 - 60 - Z.cam.x, Z.P.y - 30 - Z.cam.y); doldur(Z); adim(Z, 1); }
  if (Z.P.face !== 1) o.push(`g: Klasik şemada fare arkadayken döndü (yüz ${Z.P.face})`);
  for (const q of [y, z]) if (q.hatalar.length) o.push(`g: console.error: ${q.hatalar[0].split('\n')[0]}`);
  bilgi.push(`g: boşta fareye dönüş iki yöne; hareketteyken dönmez; ölü bölge ±8 px (6 px'te dönmez, 12 px'te döner, titreme yok); havada ${havaKare} kare dönmez; Klasik'te etkisiz`);
}

// ---------- koşu ----------
function kos(dosya, yalniz = null) {
  const o = [], bilgi = []; E_SONUC = [];
  const parca = [['a', testA], ['b', testB], ['c', testC], ['d', testD], ['e', testE], ['g', testG]].filter(([ad]) => !yalniz || ad === yalniz);
  for (const [ad, f] of parca) { try { f(dosya, o, bilgi); } catch (e) { o.push(`${ad}: hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); } }
  return { o, bilgi };
}

const ana = kos(DOSYA);
const sorunlar = [...ana.o];

if (MUTASYON && !sorunlar.length) {
  // taban kodda yeni şema denetimleri kalmalı
  { const t = tabanDosya(), r = { o: [] }; try { testB(t, r.o, []); } catch (e) { r.o.push(String(e)); } const r2 = []; try { testD(t, r2, []); } catch (e) { r2.push(String(e)); }
    if (!r.o.length) sorunlar.push(`taban ${TABAN}: b (mermi yönü) geçti; test eski kodu ayırmıyor`); else ana.bilgi.push(`taban ${TABAN}: b kaldı (${r.o[0].slice(0, 90)})`);
    if (!r2.length) sorunlar.push(`taban ${TABAN}: d (kamera) geçti; test eski kodu ayırmıyor`); else ana.bilgi.push(`taban ${TABAN}: d kaldı (${r2[0].slice(0, 90)})`); }
  const kod = fs.readFileSync(DOSYA, 'utf8');
  const MUT = [
    ['Klasik şemada fare konumu ve nişanlı mermi', [["addEventListener('mousemove',e=>{if(!KS)return;", "addEventListener('mousemove',e=>{"], ['const am=KS&&MS.on?aimShot():null', 'const am=MS.on?aimShot():null']], 'a'],
    ['Klasik şemada kamera kayması', [["addEventListener('mousemove',e=>{if(!KS)return;", "addEventListener('mousemove',e=>{"], ['function camUpd(h){if(KS)aimCam(h);', 'function camUpd(h){aimCam(h);']], 'a'],
    ['mermi açısı yatay', "a:Math.hypot(dx,dy)<4?(P.face>0?0:PI):Math.atan2(dy,dx)}}", "a:P.face>0?0:PI}}", 'b'],
    ['mermi hızı ölçeklenmiş', "const b=am.a+a,vx=Math.cos(b)*470;", "const b=am.a+a,vx=Math.cos(b)*520;", 'b'],
    ['sol tıkta fareye dönmez', "if(KS&&MS.on)faceMouse();else if(ix)P.face=ix;", "if(ix)P.face=ix;", 'b'],
    ['mermi duvarda sönmez', "if(sol(tv)||(p.k==='glob'&&tv===3)){p.dead=true;", "if(!p.aim&&sol(tv)||(p.k==='glob'&&tv===3)){p.dead=true;", 'c'],
    ['kayma sınırı büyük', 'const CAMAX=60,CAMAY=35', 'const CAMAX=90,CAMAY=35', 'd'],
    ['kanalda kayma sönmez', "S.mode==='play'&&!S.paused&&!S.lc&&", "S.mode==='play'&&!S.paused&&", 'd'],
    ['fare çıkınca kayma kalır', "addEventListener('mouseout',e=>{if(e.target===cv)MS.on=false});", "addEventListener('mouseout',e=>{});", 'd'],
    ['kayma yalnız çizimde (HUD kaymaz)', 'drawHUD(cx,cy);if(KS)drawAim()', 'drawHUD(cx-cam.ax,cy-cam.ay);if(KS)drawAim()', 'e'],
    ['G-064 boşta fareye dönmez', 'else if(KS&&MS.on&&!ix&&!lock&&p.onGround', 'else if(0&&KS&&MS.on&&!ix&&!lock&&p.onGround', 'g'],
    ['G-064 ölü bölge yok', 'if(Math.abs(d)>8)p.face=Math.sign(d);', 'if(Math.abs(d)>=1)p.face=Math.sign(d);', 'g'],
    ['G-064 hareketteyken de fareye döner', 'p.face=ix;else if(KS&&MS.on&&!ix&&!lock', 'p.face=ix;if(KS&&MS.on&&!lock', 'g'],
    ['G-068 boşta dönüş kamerayı kaydırır', 'P.x+P.w/2+P.camFace*40-LW/2', 'P.x+P.w/2+P.face*40-LW/2', 'd'],
    ['G-068 tutma bayrağı sıfırlanmaz (saldırı/hareket bakış payını değiştirmez)', 'p.cfH=0;if(p.wallLock<=0&&!p.pull){', 'if(p.wallLock<=0&&!p.pull){', 'd'],
    ['G-068 bakış payı hiç güncellenmez', 'if(!P.cfH||!P.camFace)P.camFace=P.face;', 'if(!P.camFace)P.camFace=P.face;', 'd'],
    ['G-064 havada da fareye döner', '!ix&&!lock&&p.onGround&&!p.hpull', '!ix&&!lock&&!p.hpull', 'g'],
  ];
  for (const m of MUT) {
    const ad = m[0], parca = m[m.length - 1], ciftler = Array.isArray(m[1]) ? m[1] : [[m[1], m[2]]];
    if (ciftler.some(([a]) => !kod.includes(a))) { sorunlar.push(`mutasyon kalıbı bulunamadı: ${ad}; testi güncelle`); continue; }
    const f = path.join(os.tmpdir(), `nisan_mut_${process.pid}.html`); fs.writeFileSync(f, ciftler.reduce((k, [a, b]) => k.replace(a, b), kod));
    const r = kos(f, parca); fs.unlinkSync(f); // yalnız mutasyonun hedeflediği bölüm koşar
    if (!r.o.length) sorunlar.push(`mutasyon "${ad}" kapıdan geçti (test bunu yakalamıyor)`);
    else ana.bilgi.push(`mutasyon "${ad}": kaldı (${r.o[0].slice(0, 100)})`);
  }
}

const sure = ((Date.now() - t0) / 1000).toFixed(1);
for (const s of ana.bilgi) console.log('  · ' + s);
if (sorunlar.length) {
  console.log(`NİŞAN: KALDI (${sure} sn)`);
  for (const s of sorunlar) console.log('  - ' + s);
  process.exit(1);
}
console.log(`NİŞAN: GEÇTİ (Klasik = taban ${TABAN}, mermi yönü/hızı, duvar/zemin/tavan/kapı, kamera sınırı ve sönme, yazı konumları; ${MUTASYON ? 'taban ve mutasyonlar kaldı; ' : ''}${sure} sn)`);
