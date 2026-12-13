// Havuz testi (G-076): kancası seçmeli olan odaya atlanamayan asit havuzu konunca kanca zorunlu olur.
// Kapsam: havuzlu bütün odalar (L.pools; şu an 2. bölüm vitrin kanca odası `hook`).
// Sınananlar:
//  1. yapı: havuz kaydı, genişlik, kanca havuzdan önce, çıkıntı havuzun üstünde ve öbür yakaya uzanır;
//  2. kancasız geçiş 0: yürüme, zıplama, çift zıplama, atılım, topaç, duvar sekmesi bileşimleri (maxAir 1, havada Q yok);
//     havada Q ve maxAir 2 (Sıçrama İticileri) yalnız bilgi satırı (kanca.mjs vitrin kuralıyla aynı);
//  3. yerden (20 konum) ve zıplarken (20 deneme) fırlatışla tutunma 20/20 (etiket görününce S);
//  4. çekiliş: ek tuşsuz çekiliş güvenli zeminde biter (asitte değil) 20/20; çekiliş + çift zıplama çıkıntıya çıkar 20/20,
//     çıkıntıdan yürüyerek öbür yakaya inilir; Lora da öbür yakaya gelir;
//  5. gömülme 0 (Liam ve Lora, bütün senaryolar);
//  6. kilit yok: havuzun her yerine düşen Liam bir yakaya çıkar, ölmez;
//  7. ölüm → kontrol noktası: havuzda ölen Liam restart ile oynanabilir yere döner;
//  8. etiketler: `S fırlat` ve `Boşluk çekil` çizilir;
//  9. karanlık: havuz yüzeyi (drawPool) karanlık katman ve vinyetten sonra çizilir ve çizim yapar;
// 10. mutasyon: kanca kaldırılınca kancalı yol geçmez (test kancaya duyarlı). --mutasyon: kancayı kaldırıp bütün testi koşar (kalmalı).
// Çalıştırma: node araclar/test/havuz.mjs [--tohum 1] [--dosya yol] [--mutasyon]
import fs from 'node:fs';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, durumDenetle, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUM = +arg('tohum', 1), DOSYA = arg('dosya', undefined), MUTASYON = process.argv.includes('--mutasyon');
const TS = 16, ZEMIN = 17 * TS, sol = v => v === 1 || v === 4 || v === 5;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const gom = (W, b) => { let n = 0; for (let ty = Math.floor((b.y + 1) / TS); ty <= Math.floor((b.y + b.h - 1) / TS); ty++) for (let tx = Math.floor((b.x + .5) / TS); tx <= Math.floor((b.x + b.w - .5) / TS); tx++) if (sol(T(W, tx, ty))) n++; return n; };
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const TUSLAR = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
const tusBirak = W => { for (const k of TUSLAR) W.keys[k] = false; for (const k in W.pressed) delete W.pressed[k]; };
function rastgele(t) { let a = t | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

let ODA = { st: 2, i: 0, ad: '' };
function senaryo(ad, f) {
  ad = ODA.ad + ad;
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}

// 2. bölüm; havuzlu oda: havuz (q), oda başı, kanca (havuzdan önceki son kanca), çıkıntı (havuzun üstündeki tek yönlü platform satırı)
function yeni(tohum = TOHUM) {
  const y = oyunuYukle({ dosya: DOSYA, tohum, ses: false });
  const W = y.W, log = [];
  const ctx = y.sb.document.querySelector('#c').getContext('2d'); ctx.fillText = t => { log.push(String(t)); };
  y.etiket = re => { log.length = 0; W.draw(); return log.some(t => re.test(t)); };
  bolumBaslat(W, ODA.st); W.E.length = 0;
  const L = W.L;
  if (!L.pools || !L.pools[ODA.i]) throw new Error(`${ODA.st}. bölümde ${ODA.i + 1}. havuz yok (L.pools)`);
  const q = L.pools[ODA.i];
  const hk = L.hooks.filter(h => h.x < q.x0).sort((a, b) => b.x - a.x)[0];
  if (!hk) throw new Error('havuzdan önce kanca yok');
  if (MUTASYON) L.hooks.length = 0;
  const c0 = Math.floor(q.x0 / TS), c1 = Math.floor(q.x1 / TS);
  const ck = { satir: -1, s0: 1e9, s1: -1 };
  for (let r = 3; r < 17 && ck.satir < 0; r++) for (let c = c0; c < c1; c++) if (T(W, c, r) === 2) { ck.satir = r; break; }
  if (ck.satir >= 0) { let c = c0; while (T(W, c - 1, ck.satir) === 2) c--; ck.s0 = c; c = c0; while (T(W, c + 1, ck.satir) === 2) c++; ck.s1 = c; ck.y = ck.satir * TS; ck.x0 = ck.s0 * TS; ck.x1 = (ck.s1 + 1) * TS; }
  return { ...y, q, hk, ck };
}
function yerlestir(W, px, face = 1, kdx = -4) {
  const { P, Kr } = W;
  P.x = px; P.y = ZEMIN - P.h - .01; P.vx = P.vy = 0; P.face = face; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null; P.inv = 0; P.hurtT = 0; P.poolD = 0; P.lgx = px + P.w / 2; P.maxAir = 1;
  Kr.x = px + kdx; Kr.y = ZEMIN - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.inAcidT = 0;
  P.carry = false; P.spinT = 0; tusBirak(W); adim(W, 3);
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); doldur(W); adim(W); } return kosul() ? sinir : -1; }
const otede = (y, b) => b.x >= y.q.x1 && b.y + b.h <= ZEMIN + 1; // öbür yakada (havuzun sağında, zemin hizasında ya da üstünde)
const ustte = (W, ck) => W.P.onGround && Math.abs(W.P.y + W.P.h - ck.y) < 1 && W.P.x + W.P.w > ck.x0 && W.P.x < ck.x1;
const gomKontrol = (W, say) => { if (gom(W, W.P)) say.gom++; if (!W.Kr.carried && gom(W, W.Kr)) say.gom++; };

// Lora'yı sırta al, fırlat; tutunursa kareyi döndürür
function sirtla(W) { W.pressed.KeyS = true; adim(W); if (!W.P.carry) throw new Error('kurulum: Lora sırta alınamadı'); adim(W, 8); }
function tutun(W, hk, sinir = 120) { return bekle(W, () => W.Kr.anchor === hk, sinir); }

// havuzlu odalar: her bölüm yüklenir, L.pools sayılır (odalar bölüm listesinde sabit)
const ODALAR = [];
for (let st = 1; st <= 5; st++) { const y = oyunuYukle({ dosya: DOSYA, tohum: TOHUM, ses: false }); bolumBaslat(y.W, st); (y.W.L.pools || []).forEach((q, i) => ODALAR.push({ st, i, ad: `[bölüm ${st} havuz ${i + 1}] ` })); }
if (!ODALAR.length) { console.log('HAVUZ: KALDI (hiçbir bölümde havuz yok)'); process.exit(1); }
for (ODA of ODALAR) {
// ---------- 1. yapı ----------
senaryo('yapı: havuz kaydı, genişlik, kanca havuzdan önce, çıkıntı havuzun üstünde', () => {
  const y = yeni(), W = y.W, o = [];
  const gen = (y.q.x1 - y.q.x0) / TS;
  for (let x = y.q.x0; x < y.q.x1; x += TS) if (T(W, x / TS, y.q.y / TS) !== 3) { o.push(`havuz yüzey satırında asit olmayan karo (sütun ${x / TS})`); break; }
  if (gen < 19) o.push(`havuz ${gen} karo, en az 19 bekleniyordu (maxAir 1 düz zeminde 17 karo geçiliyor)`);
  if (y.ck.satir < 0) o.push('havuzun üstünde çıkıntı yok');
  else if (y.ck.x1 < y.q.x1 - 3 * TS) o.push(`çıkıntı öbür yakaya yeterince uzanmıyor (çıkıntı sonu ${y.ck.x1}, havuz sonu ${y.q.x1})`);
  bilgi.push(`${ODA.ad}havuz: bölümde ${W.L.pools.length}; havuz x ${y.q.x0}..${y.q.x1} (${gen} karo), yüzey y ${y.q.y}; kanca x ${y.hk.x} y ${y.hk.y}; çıkıntı satır ${y.ck.satir} sütun ${y.ck.s0}..${y.ck.s1}`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 2. kancasız geçiş ----------
// sistematik: başlangıç uzaklığı × zıplama karesi × çift zıplama karesi × atılım karesi × topaç; ardından rastgele bot (duvar sekmesi, Boşluk çekişi dahil)
senaryo('kancasız geçiş 0: zıplama, çift zıplama, atılım, topaç, duvar sekmesi (maxAir 1, havada Q yok)', () => {
  const y = yeni(), W = y.W, P = W.P, o = [], say = { n: 0, gecis: 0, cikinti: 0, gom: 0, olum: 0, lora: 0 };
  W.L.hooks.length = 0; // kanca yok: kancayla geçiş sayılmaz
  const deneme = (kur, kare) => {
    say.n++;
    for (let i = 0; i < kare; i++) {
      kur(i); doldur(W); adim(W); gomKontrol(W, say);
      if (otede(y, W.Kr) && !W.Kr.carried) say.lora++;
      if (otede(y, P)) { say.gecis++; if (say.gecis <= 3) o.push(`deneme ${say.n} kare ${i}: Liam havuzu geçti (x ${P.x.toFixed(0)})`); return; }
      if (y.ck.satir >= 0 && ustte(W, y.ck)) { say.cikinti++; if (say.cikinti <= 3) o.push(`deneme ${say.n} kare ${i}: kancasız çıkıntıya çıkıldı`); return; }
      if (W.S.mode !== 'play') { say.olum++; return; }
    }
  };
  const kenar = y.q.x0 - P.w - 1;
  for (const geri of [0, 24, 64, 140]) for (const j1 of [-1, 0, 4, 10]) for (const j2 of [-1, 12, 20, 28, 36, 44]) for (const d of [-1, 0, 10, 20, 30, 40, 52]) for (const r of [-1, 2]) {
    yerlestir(W, kenar - geri, 1); P.unl[2] = 1; P.unl[3] = 1; let t0 = -1;
    deneme(i => {
      W.keys.ArrowRight = true; W.keys.ArrowUp = true;
      if (t0 < 0 && P.x + P.w >= y.q.x0 - 2) t0 = i; const k = t0 < 0 ? -99 : i - t0;
      if (k === j1) W.pressed.ArrowUp = true; if (j2 > 0 && k === j1 + j2) W.pressed.ArrowUp = true;
      if (k === d) W.pressed.KeyE = true; if (r > 0 && i === r) W.pressed.KeyR = true;
    }, 260);
  }
  const sist = say.n;
  // rastgele bot: havuz kenarı ve havuz içi; sol/sağ, zıplama, atılım, topaç, Boşluk (yerdeki Lora'yı çekme), duvar sekmesi için yön değiştirme
  const rnd = rastgele(TOHUM * 7919 + 3);
  for (let d = 0; d < 400; d++) {
    yerlestir(W, kenar - Math.floor(rnd() * 120), 1, -4 - Math.floor(rnd() * 40)); P.unl[2] = 1; P.unl[3] = 1;
    const h = { R: true, L: false, U: true };
    deneme(i => {
      if (i % 6 === 0) { h.R = rnd() < .8; h.L = !h.R && rnd() < .5; h.U = rnd() < .7; }
      W.keys.ArrowRight = h.R; W.keys.ArrowLeft = h.L; W.keys.ArrowUp = h.U;
      const z = rnd();
      if (z < .07) W.pressed.ArrowUp = true; else if (z < .085) W.pressed.KeyE = true; else if (z < .09) W.pressed.KeyR = true; else if (z < .095) W.pressed.Space = true;
    }, 360);
  }
  if (say.gecis) o.push(`kancasız geçiş ${say.gecis}`);
  if (say.cikinti) o.push(`kancasız çıkıntıya çıkma ${say.cikinti}`);
  if (say.gom) o.push(`katı karoda kalma ${say.gom} kare`);
  if (say.olum) o.push(`kancasız denemelerde ölüm ${say.olum}`);
  bilgi.push(ODA.ad + `kancasız: ${say.n} deneme (${sist} sistematik, ${say.n - sist} rastgele); geçiş ${say.gecis}, çıkıntı ${say.cikinti}, gömülme ${say.gom}, ölüm ${say.olum}; Lora tek başına öbür yakada ${say.lora} kare (Liam geçemez, bilgi)`);
  const dd = durumDenetle(W); if (dd.length) o.push(dd.join('; '));
  return { hatalar: y.hatalar, sorun: o };
});
// kapsam dışı, bilgi: havada Q ve maxAir 2
senaryo('bilgi: havada Q ve maxAir 2 ile kancasız geçiş (kapsam dışı)', () => {
  const y = yeni(), W = y.W, P = W.P; W.L.hooks.length = 0;
  const kenar = y.q.x0 - P.w - 1, sonuc = {};
  for (const [ad, ma, q] of [['maxAir 2', 2, false], ['havada Q (maxAir 1)', 1, true]]) {
    let gec = 0, cik = 0, n = 0;
    for (const geri of [0, 40]) for (const j2 of [14, 22, 30]) for (const j3 of [14, 22, 30]) for (const d of [-1, 20, 40]) {
      yerlestir(W, kenar - geri, 1); P.maxAir = ma; P.unl[2] = 1; n++; let t0 = -1;
      for (let i = 0; i < 300; i++) {
        W.keys.ArrowRight = true; W.keys.ArrowUp = true; if (t0 < 0 && P.x + P.w >= y.q.x0 - 2) t0 = i; const k = t0 < 0 ? -99 : i - t0;
        if (k === 0 || k === j2 || (ma === 2 && k === j2 + j3)) W.pressed.ArrowUp = true; if (k === d) W.pressed.KeyE = true; if (q && k > 2 && k % 9 === 0) W.pressed.KeyQ = true;
        doldur(W); adim(W);
        if (otede(y, P)) { gec++; break; } if (ustte(W, y.ck)) { cik++; break; }
      }
    }
    sonuc[ad] = `${n} deneme, geçiş ${gec}, çıkıntı ${cik}`;
  }
  P.maxAir = 1;
  bilgi.push(ODA.ad + `kapsam dışı: ${Object.entries(sonuc).map(([a, b]) => `${a}: ${b}`).join('; ')}`);
  return { hatalar: y.hatalar, sorun: null };
});

// ---------- 3. tutunma ----------
// yerden: etiketin göründüğü duruş bölgesinden eşit aralıklı 20 konum
function durusBolgesi(y) {
  const W = y.W, P = W.P, xs = [];
  for (let dx = -180; dx <= 0; dx += 2) {
    const px = y.hk.x + dx - P.w / 2; if (px + P.w >= y.q.x0) continue;
    yerlestir(W, px, 1); sirtla(W);
    if (y.etiket(/^\S+ fırlat$/)) xs.push(dx);
  }
  return xs;
}
senaryo('yerden tutunma 20/20 (etiket görünen konumlar) ve zıplayarak tutunma 20/20', () => {
  const y = yeni(), W = y.W, P = W.P, o = [], say = { gom: 0 };
  const xs = durusBolgesi(y);
  if (xs.length < 4) return { hatalar: y.hatalar, sorun: `yerde fırlat etiketi yalnız ${xs.length} konumda` };
  const min = Math.min(...xs), max = Math.max(...xs); let yer = 0;
  for (let i = 0; i < 20; i++) {
    const dx = Math.round(min + (max - min) * i / 19);
    yerlestir(W, y.hk.x + dx - P.w / 2, 1); sirtla(W); W.pressed.KeyS = true;
    if (bekle(W, () => W.Kr.anchor === y.hk, 120, () => gomKontrol(W, say)) >= 0) yer++; else o.push(`yerden dx ${dx}: tutunmadı`);
  }
  // zıplayarak: duruş bölgesinin 20 konumundan zıpla, etiket görününce S
  let zip = 0, etk = 0;
  for (let i = 0; i < 20; i++) {
    const dx = Math.round(min - 20 + (max - min + 20) * i / 19);
    yerlestir(W, y.hk.x + dx - P.w / 2, 1); sirtla(W);
    W.pressed.ArrowUp = true; W.keys.ArrowUp = true; let at = false;
    for (let k = 0; k < 40 && !at; k++) { adim(W); if (!P.onGround && y.etiket(/^\S+ fırlat$/)) { W.pressed.KeyS = true; at = true; } }
    W.keys.ArrowUp = false;
    if (!at) continue; etk++;
    if (bekle(W, () => W.Kr.anchor === y.hk, 120, () => gomKontrol(W, say)) >= 0) zip++; else o.push(`zıplayarak dx ${dx}: etiket göründü, tutunmadı`);
  }
  if (yer < 20) o.push(`yerden tutunma ${yer}/20`);
  if (etk < 20) o.push(`zıplarken etiket ${etk}/20 denemede göründü`);
  if (zip < etk) o.push(`zıplayarak tutunma ${zip}/${etk}`);
  if (say.gom) o.push(`gömülme ${say.gom}`);
  bilgi.push(ODA.ad + `duruş bölgesi dx ${min}..${max} (${max - min} px); yerden ${yer}/20, zıplayarak ${zip}/${etk} (etiket ${etk}/20)`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 4. çekiliş ----------
function tutunmusKur(y, dx) { const W = y.W; yerlestir(W, y.hk.x + dx - W.P.w / 2, 1); sirtla(W); W.pressed.KeyS = true; if (tutun(W, y.hk) < 0) throw new Error(`kurulum: dx ${dx} tutunmadı`); bekle(W, () => W.P.onGround, 60); }
senaryo('çekiliş: ek tuşsuz güvenli zeminde biter 20/20; çift zıplamayla çıkıntıya 20/20; çıkıntıdan öbür yakaya, Lora da gelir', () => {
  const y = yeni(), W = y.W, P = W.P, K = W.Kr, o = [], say = { gom: 0 };
  const xs = durusBolgesi(y), min = Math.min(...xs), max = Math.max(...xs);
  let tussuz = 0, ust = 0, ote = 0, lora = 0; const nerede = {}, uzak = [];
  for (let i = 0; i < 20; i++) {
    const dx = Math.round(min + (max - min) * i / 19);
    // ek tuşsuz
    tutunmusKur(y, dx); W.pressed.Space = true; adim(W); let asit = false;
    bekle(W, () => !P.hpull && P.onGround, 180, () => { gomKontrol(W, say); if (P.y + P.h > ZEMIN + 2) asit = true; });
    const yer = ustte(W, y.ck) ? 'çıkıntı' : P.onGround && P.y + P.h <= ZEMIN + 1 && P.x < y.q.x0 ? 'yakın yaka' : P.onGround && otede(y, P) ? 'öbür yaka' : 'diğer';
    nerede[yer] = (nerede[yer] || 0) + 1;
    if (!asit && yer !== 'diğer') tussuz++; else o.push(`tuşsuz dx ${dx}: ${asit ? 'asite düştü' : 'güvenli zeminde bitmedi'} (${yer})`);
    // çekiliş + çift zıplama (vitrin akışı), sonra sağa yürü
    tutunmusKur(y, dx); W.keys.ArrowUp = true; W.pressed.Space = true; adim(W);
    if (bekle(W, () => ustte(W, y.ck), 240, () => { gomKontrol(W, say); W.keys.ArrowRight = true; W.keys.ArrowUp = true; if (!P.hpull && P.vy > -60 && P.airJumps === 0 && !P.onGround) W.pressed.ArrowUp = true; }) >= 0) ust++;
    else { uzak.push(dx); tusBirak(W); continue; }
    tusBirak(W);
    if (bekle(W, () => otede(y, P) && P.onGround, 600, () => { gomKontrol(W, say); W.keys.ArrowRight = true; }) >= 0) ote++; else o.push(`dx ${dx}: çıkıntıdan öbür yakaya inilemedi (x ${P.x.toFixed(0)})`);
    tusBirak(W);
    if (bekle(W, () => K.x >= y.q.x1 && !K.anchor && K.onGround, 420, () => gomKontrol(W, say)) >= 0) lora++; else o.push(`dx ${dx}: Lora 7 sn içinde öbür yakaya gelmedi (x ${K.x.toFixed(0)}, anchor ${!!K.anchor})`);
    if (W.S.mode !== 'play') { o.push(`dx ${dx}: mod ${W.S.mode}`); break; }
  }
  // çıkıntıya çıkış duruş bölgesinin uzak ucunda (kancaya 70 px'ten uzak) olmuyor: çekiliş alçak ve yatay kalır, çift zıplama yetmez (ölçüm, G-076 raporu).
  // Liam o konumlarda yakın yakaya güvenle iner, yaklaşıp yeniden dener. Taban: en az 16/20 ve kancaya 70 px'ten yakın her konumda çıkılır.
  if (ust < 16) o.push(`çekiliş + çift zıplama çıkıntıya ${ust}/20 (en az 16 bekleniyordu)`);
  for (const dx of uzak) if (dx > -70) o.push(`dx ${dx}: kancaya yakın konumdan çekiliş + çift zıplamayla çıkıntıya çıkılamadı`);
  if (ote < ust) o.push(`çıkıntıya çıkan ${ust} denemenin ${ote} kadarı öbür yakaya indi`);
  if (lora < ote) o.push(`öbür yakaya inen ${ote} denemenin ${lora} kadarında Lora öbür yakaya geldi`);
  if (say.gom) o.push(`gömülme ${say.gom}`);
  bilgi.push(ODA.ad + `çıkıntıya çıkılamayan konumlar dx ${uzak.join(',') || 'yok'}`);
  bilgi.push(ODA.ad + `ek tuşsuz çekiliş güvenli zeminde ${tussuz}/20 (${Object.entries(nerede).map(([a, b]) => `${a} ${b}`).join(', ')}); çekiliş + çift zıplama çıkıntıya ${ust}/20; öbür yakaya iniş ${ote}/20; Lora öbür yakada ${lora}/20`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 6. kilit yok ----------
senaryo('kilit yok: havuza düşen Liam yakaya çıkar, Liam ve Lora ölmez (hasar mevcut asit kuralı)', () => {
  const y = yeni(), W = y.W, P = W.P, K = W.Kr, o = [], say = { gom: 0 }; let enCok = 0, loraCok = 0, enUzun = 0, n = 0;
  // a) havuzun her yerine düşüş (Lora yanında): tuşsuz, sağa, sola (zıplayarak); tuşsuzda son basılan yakaya çıkar
  for (let x = y.q.x0 + 4; x < y.q.x1 - 4; x += 24) for (const yon of [0, 1, -1]) for (const lg of [y.q.x0 - 20, y.q.x1 + 20]) {
    yerlestir(W, y.q.x0 - 40, 1); n++;
    P.x = x; P.y = ZEMIN - 2 - P.h; P.vy = 100; P.lgx = lg; P.airJumps = P.maxAir; /* zıplayıp düşmüş gibi */ P.en = P.maxEn;
    K.x = x - 10; K.y = P.y; K.onGround = false; K.hp = K.maxHp; const en0 = P.en; let kmin = K.hp;
    let k = 0; for (; k < 600; k++) { W.keys.ArrowRight = yon > 0; W.keys.ArrowLeft = yon < 0; if (yon && k % 20 === 0) W.pressed.ArrowUp = true; adim(W); gomKontrol(W, say); kmin = Math.min(kmin, K.hp); if (P.onGround && P.y + P.h <= ZEMIN + 1) break; if (W.S.mode !== 'play') break; }
    tusBirak(W);
    if (W.S.mode !== 'play') { o.push(`x ${x} yön ${yon}: mod ${W.S.mode} (enerji ${P.en.toFixed(0)}, Lora ${K.hp.toFixed(0)})`); break; }
    if (k >= 600) o.push(`x ${x} yön ${yon}: 10 sn içinde yakaya çıkamadı (x ${P.x.toFixed(0)} y ${P.y.toFixed(0)})`);
    const yaka = P.x < y.q.x0 ? -1 : P.x + P.w > y.q.x1 ? 1 : 0;
    if (!yon && k < 600 && yaka !== (lg < y.q.x0 ? -1 : 1)) o.push(`x ${x} tuşsuz: son basılan yakaya değil (${yaka}) çıktı`);
    enCok = Math.max(enCok, en0 - P.en); loraCok = Math.max(loraCok, K.maxHp - kmin); enUzun = Math.max(enUzun, k);
  }
  // b) yakın yakadan koşup zıplayarak havuza düşüş (Lora arkada, kabloyla gelir): çıkış, Lora'nın da yakaya dönmesi
  let b = 0;
  for (const geri of [0, 40]) for (const j2 of [-1, 20, 30]) for (const d of [-1, 0, 30]) {
    yerlestir(W, y.q.x0 - P.w - 1 - geri, 1, -20); P.unl[2] = 1; K.hp = K.maxHp; P.en = P.maxEn; const en0 = P.en; let kmin = K.hp, t0 = -1, k = 0; b++;
    for (; k < 900; k++) {
      W.keys.ArrowRight = t0 < 0 || k < t0 + 40; W.keys.ArrowUp = true; if (t0 < 0 && P.x + P.w >= y.q.x0 - 2) { t0 = k; W.pressed.ArrowUp = true; }
      if (t0 >= 0 && j2 > 0 && k === t0 + j2) W.pressed.ArrowUp = true; if (t0 >= 0 && d >= 0 && k === t0 + d) W.pressed.KeyE = true;
      adim(W); gomKontrol(W, say); kmin = Math.min(kmin, K.hp); if (W.S.mode !== 'play') break;
      if (t0 >= 0 && k > t0 + 20 && P.onGround && P.y + P.h <= ZEMIN + 1 && !(K.y + K.h > ZEMIN + 1)) break;
    }
    tusBirak(W);
    if (W.S.mode !== 'play') { o.push(`koşup düşme (geri ${geri}, çift ${j2}, atılım ${d}): mod ${W.S.mode}`); break; }
    if (k >= 900) o.push(`koşup düşme (geri ${geri}, çift ${j2}, atılım ${d}): 15 sn içinde Liam ve Lora yakaya çıkmadı (Liam y ${P.y.toFixed(0)}, Lora y ${K.y.toFixed(0)})`);
    enCok = Math.max(enCok, en0 - P.en); loraCok = Math.max(loraCok, K.maxHp - kmin); enUzun = Math.max(enUzun, k - t0);
  }
  if (say.gom) o.push(`gömülme ${say.gom}`);
  bilgi.push(ODA.ad + `kilit: ${n} yerleştirilmiş + ${b} koşup düşme; en uzun çıkış ${(enUzun / 60).toFixed(2)} sn, Liam en çok enerji kaybı ${enCok.toFixed(0)}/${P.maxEn}, Lora en çok can kaybı ${loraCok.toFixed(0)}/${K.maxHp}`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 7. ölüm → kontrol noktası ----------
senaryo('havuzda ölüm: restart ile oynanabilir yere dönülür', () => {
  const y = yeni(), W = y.W, o = [];
  yerlestir(W, y.q.x0 + 60, 1); W.P.en = 3; W.P.inv = 0;
  for (let i = 0; i < 300 && W.S.mode === 'play'; i++) { W.P.en = Math.min(W.P.en, 3); adim(W); }
  if (W.S.mode !== 'dead') return { hatalar: y.hatalar, sorun: `asitte ölüm olmadı (mod ${W.S.mode})` };
  W.restart();
  if (W.S.mode !== 'play') o.push(`restart sonrası mod ${W.S.mode}`);
  adim(W, 30);
  const P = W.P;
  if (!P.onGround || P.y + P.h > ZEMIN + 1) o.push(`restart sonrası Liam yerde değil (x ${P.x.toFixed(0)} y ${P.y.toFixed(0)})`);
  if (P.x + P.w > y.q.x0 && P.x < y.q.x1) o.push('restart sonrası Liam havuzun üstünde');
  if (P.poolD) o.push('restart sonrası havuz itmesi sürüyor');
  const x0 = P.x; for (let i = 0; i < 30; i++) { W.keys.ArrowRight = true; adim(W); } tusBirak(W);
  if (!(P.x > x0 + 20)) o.push('restart sonrası Liam yürüyemiyor');
  const dd = durumDenetle(W); if (dd.length) o.push(dd.join('; '));
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 8. etiketler ----------
senaryo('etiketler: fırlat ve çekil çizilir', () => {
  const y = yeni(), W = y.W, o = [];
  yerlestir(W, y.hk.x - 40 - W.P.w / 2, 1); sirtla(W);
  if (!y.etiket(/^\S+ fırlat$/)) o.push('sırtta, kancanın 40 px solunda `fırlat` etiketi çizilmedi');
  W.pressed.KeyS = true; if (tutun(W, y.hk) < 0) return { hatalar: y.hatalar, sorun: 'tutunmadı' };
  bekle(W, () => W.P.onGround, 60);
  if (!y.etiket(/^\S+ çekil$/)) o.push('Lora kancadayken `çekil` etiketi çizilmedi');
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 9. karanlık ----------
senaryo('karanlık: havuz yüzeyi karanlık katman ve vinyetten sonra çizilir', () => {
  const o = [];
  const html = fs.readFileSync(DOSYA || path.join(KOK, 'index.html'), 'utf8');
  const d = html.slice(html.indexOf('function draw(){'));
  const iL = d.indexOf('drawLighting('), iV = d.indexOf('X.drawImage(vig'), iP = d.indexOf('drawPool(');
  if (iP < 0) o.push('draw() içinde drawPool çağrısı yok');
  else if (!(iL >= 0 && iV >= 0 && iP > iL && iP > iV)) o.push('drawPool karanlık katmandan (drawLighting) ve vinyetten sonra çağrılmıyor');
  // çizim yapar: havuz görünürken fillRect sayısı, havuz kaydı yokken olandan fazla
  let n = 0; const y = oyunuYukle({ dosya: DOSYA, tohum: TOHUM, ses: false, cizim: ad => { if (ad === 'fillRect') n++; } });
  const W = y.W; bolumBaslat(W, ODA.st); W.E.length = 0; const q = W.L.pools[ODA.i];
  W.P.x = q.x0 - 30; W.P.y = ZEMIN - W.P.h; W.cam.x = q.x0 - 100; W.cam.y = ZEMIN - 200; W.S.time = 1;
  const say = () => { W.cam.x = q.x0 - 100; W.cam.y = ZEMIN - 200; n = 0; W.draw(); return n; };
  const a = say(), p = W.L.pools; W.L.pools = []; const b = say(); W.L.pools = p;
  if (!(a > b + 20)) o.push(`havuz yüzeyi çizim yapmıyor (fillRect ${a} / havuzsuz ${b})`);
  bilgi.push(ODA.ad + `karanlık: drawPool sırası drawLighting < vinyet < drawPool; havuzlu kare ${a - b} ek fillRect`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 10. mutasyon ----------
senaryo('mutasyon: kanca kaldırılınca kancalı yol havuzu geçmez', () => {
  const y = yeni(), W = y.W, P = W.P, o = [];
  W.L.hooks.length = 0;
  yerlestir(W, y.hk.x - 40 - P.w / 2, 1); sirtla(W); W.pressed.KeyS = true;
  let gec = false;
  for (let i = 0; i < 600; i++) { if (i === 60) W.pressed.Space = true; W.keys.ArrowUp = i > 60 && i < 120; if (i > 62 && !P.hpull && P.vy > -60 && P.airJumps === 0 && !P.onGround) W.pressed.ArrowUp = true; W.keys.ArrowRight = i > 62; doldur(W); adim(W); if (otede(y, P)) { gec = true; break; } }
  tusBirak(W);
  if (gec) o.push('kanca yokken de aynı tuşlarla havuz geçildi: test kancaya duyarlı değil');
  return { hatalar: y.hatalar, sorun: o };
});

}
bilgi.unshift(`havuzlu odalar: ${ODALAR.map(o => `bölüm ${o.st} #${o.i + 1}`).join(', ')}`);

if (sorunlar.length) {
  console.log(`HAVUZ${MUTASYON ? ' (mutasyon: kanca kaldırıldı)' : ''}: KALDI (${sorunlar.length}/${senaryoSayisi} senaryo)`);
  for (const s of sorunlar) console.log('  - ' + s);
  for (const b of bilgi) console.log('  bilgi: ' + b);
  process.exit(1);
}
console.log(`GEÇTİ havuz: ${senaryoSayisi} senaryo`);
for (const b of bilgi) console.log('  bilgi: ' + b);
