// Havuz testi (G-076): kancası seçmeli olan odaya atlanamayan asit havuzu konunca kanca zorunlu olur.
// Kapsam: havuzlu bütün odalar (L.pools; şu an 2. bölüm vitrin kanca odası `hook`).
// Sınananlar:
//  1. yapı: havuz kaydı, genişlik, kanca havuzdan önce, çıkıntı havuzun üstünde ve öbür yakaya uzanır;
//  2. kancasız geçiş 0: yürüme, zıplama, çift zıplama, atılım, topaç, duvar sekmesi bileşimleri (maxAir 1, havada Q yok);
//     havada Q ve maxAir 2 (Sıçrama İticileri) yalnız bilgi satırı (kanca.mjs vitrin kuralıyla aynı);
//  3. G-087 insan gibi tutunma: kıyıdan 1-6 karo geriden (11 konum), Klasik şemada kancaya dönük, yeni şemada fare kancanın ±80 px çevresinde (25 nokta): hepsi tutunur;
//     zıplarken fırlatış bilgi satırı;
//  4. G-087 çekiliş: yalnız çekme tuşu (±15 kare gecikme) çıkıntının üstünde biter; çekilişin her karesinde zıplama basan da çıkıntıda;
//     çıkıntıdan zıplamadan yürüyerek öbür yakaya inilir; Lora da öbür yakaya gelir;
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
  ad = ODA.ad + ad; if (process.env.SADECE && !ad.includes(process.env.SADECE)) return; // ara koşu: yalnız adı eşleşen senaryo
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
  const hk = L.vh ? L.vh.hk : null; /* G-087: vitrin kancası çıkıntının üstünde */
  if (!hk) throw new Error('vitrin kancası yok (L.vh)');
  if (MUTASYON) L.hooks.length = 0;
  const c0 = Math.floor(q.x0 / TS), c1 = Math.floor(q.x1 / TS);
  const ck = { satir: -1, s0: 1e9, s1: -1 };
  for (let r = 3; r < 17 && ck.satir < 0; r++) for (let c = c0; c < c1; c++) if (T(W, c, r) === 2) { ck.satir = r; break; }
  if (ck.satir >= 0) { let c = c0; while (T(W, c - 1, ck.satir) === 2) c--; ck.s0 = c; c = c0; while (T(W, c + 1, ck.satir) === 2) c++; ck.s1 = c; ck.y = ck.satir * TS; ck.x0 = ck.s0 * TS; ck.x1 = (ck.s1 + 1) * TS; }
  y.cv = y.sb.document.querySelector('#c');
  y.fare = (wx, wy) => { for (const f of y.dinleyiciler.mousemove || []) f({ target: y.cv, clientX: (wx - W.cam.x - W.cam.kx) * 2, clientY: (wy - W.cam.y - W.cam.ky) * 2 }); }; // dünya koordinatı -> sahte canvas 960x540
  y.sema = v => W.K1.ctlSet(v);
  return { ...y, q, hk, ck };
}
function yerlestir(W, px, face = 1, kdx = -4) {
  const { P, Kr } = W;
  P.x = px; P.y = ZEMIN - P.h - .01; P.vx = P.vy = 0; P.face = face; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null; P.pull = null; P.inv = 0; P.hurtT = 0; P.poolD = 0; P.lgx = px + P.w / 2; P.maxAir = 1;
  Kr.x = px + kdx; Kr.y = ZEMIN - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.inAcidT = 0;
  P.carry = false; P.spinT = 0; tusBirak(W); adim(W, 3);
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); doldur(W); adim(W); } return kosul() ? sinir : -1; }
const otede = (y, b) => b.x >= y.q.x1 && b.y + b.h <= ZEMIN + 1; // öbür yakada (havuzun sağında, zemin hizasında ya da üstünde)
const ustte = (W, ck) => W.P.onGround && Math.abs(W.P.y + W.P.h - ck.y) < 1 && W.P.x + W.P.w > ck.x0 && W.P.x < ck.x1;
const gomKontrol = (W, say) => { if (gom(W, W.P)) say.gom++; if (!W.Kr.carried && gom(W, W.Kr)) say.gom++; };

// Lora'yı sırta al, fırlat; tutunursa kareyi döndürür
function sirtla(W) { W.pressed.KeyS = true; adim(W); if (!W.P.carry) throw new Error(`kurulum: Lora sırta alınamadı (mod ${W.S.mode} hpull ${!!W.P.hpull} anchor ${!!W.Kr.anchor} uzak ${Math.hypot(W.Kr.x-W.P.x,W.Kr.y-W.P.y).toFixed(0)} pull ${!!W.P.pull} atk ${!!W.P.atk} spin ${W.P.spinT})`); adim(W, 8); }
function tutun(W, hk, sinir = 120) { return bekle(W, () => W.Kr.anchor === hk, sinir); }

// havuzlu odalar: her bölüm yüklenir, L.pools sayılır (odalar bölüm listesinde sabit)
const ODALAR = [];
for (let st = 1; st <= 5; st++) { const y = oyunuYukle({ dosya: DOSYA, tohum: TOHUM, ses: false }); bolumBaslat(y.W, st); (y.W.L.pools || []).forEach((q, i) => ODALAR.push({ st, i, ad: `[bölüm ${st} havuz ${i + 1}] ` })); }
if (!ODALAR.length) { console.log('HAVUZ: KALDI (hiçbir bölümde havuz yok)'); process.exit(1); }
for (ODA of ODALAR) {
// ---------- 1. yapı ----------
senaryo('yapı: havuz kaydı, genişlik, kanca çıkıntının üstünde, çıkıntı havuzun üstünde', () => {
  const y = yeni(), W = y.W, o = [];
  const gen = (y.q.x1 - y.q.x0) / TS;
  for (let x = y.q.x0; x < y.q.x1; x += TS) if (T(W, x / TS, y.q.y / TS) !== 3) { o.push(`havuz yüzey satırında asit olmayan karo (sütun ${x / TS})`); break; }
  if (gen < 19) o.push(`havuz ${gen} karo, en az 19 bekleniyordu (maxAir 1 düz zeminde 17 karo geçiliyor)`);
  if (y.ck.satir < 0) o.push('havuzun üstünde çıkıntı yok');
  else if (y.ck.x1 < y.q.x1 - 3 * TS) o.push(`çıkıntı öbür yakaya yeterince uzanmıyor (çıkıntı sonu ${y.ck.x1}, havuz sonu ${y.q.x1})`);
  if (y.ck.satir >= 0 && !(y.hk.y < y.ck.y && y.hk.x > y.ck.x0 && y.hk.x < y.ck.x1)) o.push(`kanca çıkıntının üstünde değil (kanca x ${y.hk.x} y ${y.hk.y})`);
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

// ---------- 3. tutunma (G-087, insan gibi) ----------
// konumlar: Liam'ın sağ kenarı kıyıdan k karo geride, k = 1, 1.5, ..., 6 (11 konum)
const KONUM = Array.from({ length: 11 }, (_, i) => 1 + i / 2);
const kpx = (y, k) => y.q.x0 - k * TS - y.W.P.w;
// fırlat: Klasik (sema 0) yüz kancaya dönük; yeni şema (1) fare kancaya göre (fx, fy) kaymış; tutunursa tutunduğu kare, yoksa -1
function firlat(y, k, sema, fx = 0, fy = 0, kac = 120) {
  const W = y.W; y.sema(sema); yerlestir(W, kpx(y, k), sema ? -1 : 1); /* yeni şemada yüz ters başlar: fareye dönmesi sınanır */
  const fare = () => { if (sema) y.fare(y.hk.x + fx, y.hk.y + fy); };
  for (let i = 0; i < 6; i++) { fare(); adim(W); }
  fare(); W.pressed.KeyS = true; adim(W); if (!W.P.carry) throw new Error('kurulum: Lora sırta alınamadı');
  for (let i = 0; i < 8; i++) { fare(); adim(W); }
  fare(); W.pressed.KeyS = true;
  return bekle(W, () => W.Kr.anchor === y.hk, kac, fare);
}
senaryo('insan gibi tutunma: kıyıdan 1-6 karo, Klasik yüz dönük ve yeni şema fare ±80 px: hepsi tutunur', () => {
  const y = yeni(), W = y.W, o = []; let kl = 0, yn = 0, ynN = 0;
  for (const k of KONUM) { if (firlat(y, k, 0) >= 0) kl++; else o.push(`Klasik k ${k}: tutunmadı`); }
  for (const k of KONUM) for (const fx of [-80, -40, 0, 40, 80]) for (const fy of [-80, -40, 0, 40, 80]) { ynN++; if (firlat(y, k, 1, fx, fy) >= 0) yn++; else if (o.length < 12) o.push(`yeni şema k ${k} fare (${fx},${fy}): tutunmadı`); }
  // bilgi: zıplarken fırlatış (zıplamadan 8 kare sonra S), Klasik
  let zp = 0;
  for (const k of KONUM) { y.sema(0); yerlestir(W, kpx(y, k), 1); sirtla(W); W.pressed.ArrowUp = true; W.keys.ArrowUp = true; adim(W, 8); W.keys.ArrowUp = false; W.pressed.KeyS = true; if (tutun(W, y.hk) >= 0) zp++; }
  y.sema(1);
  if (kl < KONUM.length) o.push(`Klasik tutunma ${kl}/${KONUM.length}`);
  if (yn < ynN) o.push(`yeni şema tutunma ${yn}/${ynN}`);
  bilgi.push(ODA.ad + `insan gibi tutunma: Klasik ${kl}/${KONUM.length}, yeni şema (fare ±80 px) ${yn}/${ynN}; zıplarken fırlatış (bilgi) ${zp}/${KONUM.length}`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 4. çekiliş (G-087) ----------
// d: Lora'nın tutunduğu kareye göre çekme tuşu gecikmesi (eksi: tutunmadan önce basılır); zip: çekiliş boyunca her karede zıplama
function cek(y, k, d, zip, say) {
  const W = y.W, P = W.P; y.dbg = ''; y.sema(0); yerlestir(W, kpx(y, k), 1); sirtla(W); W.pressed.KeyS = true;
  let i = 0, an = -1, asit = false, bas = false, cekti = false;
  for (; i < 400; i++) {
    if (an < 0 && W.Kr.anchor === y.hk) an = i;
    if (an >= 0 && !W.Kr.anchor && !cekti && !y.dbg) y.dbg = `kayıp kare ${i} Pg ${P.onGround} Pvy ${P.vy.toFixed(0)} Py ${P.y.toFixed(0)} Px ${P.x.toFixed(0)} acid ${W.Kr.inAcidT} bas ${bas} hurt ${P.hurtT}`;
    if (!bas && i >= Math.max(0, kTut + d) && (d < 0 || an >= 0)) { W.pressed.Space = true; bas = true; } /* fırlatıştan kTut + d kare sonra (kTut: ölçülen tutunma süresi) */
    if (zip && (P.hpull || (bas && !P.onGround))) { W.pressed.ArrowUp = true; W.keys.ArrowUp = true; } else W.keys.ArrowUp = false;
    doldur(W); adim(W); gomKontrol(W, say);
    if (P.y + P.h > ZEMIN + 2) asit = true;
    if (P.hpull) cekti = true;
    if (cekti && !P.hpull && P.onGround) break;
  }
  tusBirak(W);
  return { ust: !asit && ustte(W, y.ck), asit, yer: ustte(W, y.ck) ? 'çıkıntı' : asit ? 'asit' : !cekti ? `çekiliş olmadı (tutunma ${an}, anchor ${!!W.Kr.anchor}, ${y.dbg})` : P.onGround && P.x < y.q.x0 ? 'yakın yaka' : 'diğer' };
}
let kTut = 30; // tutunma süresi (kare), ilk ölçümde güncellenir
senaryo('çekiliş: yalnız çekme tuşu (±15 kare) çıkıntıda; her karede zıplayan da çıkıntıda; zıplamadan öbür yakaya, Lora da gelir', () => {
  const y = yeni(), W = y.W, P = W.P, K = W.Kr, o = [], say = { gom: 0 };
  { const t = firlat(y, 3.5, 0); if (t > 0) kTut = t; }
  let tus = 0, tusN = 0, zp = 0, zpN = 0, ote = 0, lora = 0, oteN = 0; const nerede = {};
  for (const k of KONUM) for (let d = -15; d <= 15; d += 3) {
    tusN++; const r = cek(y, k, d, false, say); nerede[r.yer] = (nerede[r.yer] || 0) + 1;
    if (r.ust) tus++; else if (o.length < 12) o.push(`yalnız çekme k ${k} gecikme ${d}: ${r.yer}`);
  }
  for (const k of KONUM) for (const d of [-15, 0, 15]) {
    zpN++; const r = cek(y, k, d, true, say);
    if (r.ust) zp++; else if (o.length < 12) o.push(`her karede zıplama k ${k} gecikme ${d}: ${r.yer}`);
  }
  // çıkıntıdan zıplamadan sağa yürü: öbür yakaya iner, Lora da gelir
  for (const k of [1, 3.5, 6]) {
    oteN++; const r = cek(y, k, 0, false, say); if (!r.ust) continue;
    if (bekle(W, () => otede(y, P) && P.onGround, 600, () => { gomKontrol(W, say); W.keys.ArrowRight = true; }) >= 0) ote++; else o.push(`k ${k}: çıkıntıdan öbür yakaya inilemedi (x ${P.x.toFixed(0)})`);
    tusBirak(W);
    if (bekle(W, () => K.x >= y.q.x1 && !K.anchor && K.onGround, 420, () => gomKontrol(W, say)) >= 0) lora++; else o.push(`k ${k}: Lora 7 sn içinde öbür yakaya gelmedi (x ${K.x.toFixed(0)}, anchor ${!!K.anchor})`);
    if (W.S.mode !== 'play') { o.push(`k ${k}: mod ${W.S.mode}`); break; }
  }
  y.sema(1);
  if (tus < tusN) o.push(`yalnız çekme tuşuyla çıkıntı ${tus}/${tusN}`);
  if (zp < zpN) o.push(`her karede zıplamayla çıkıntı ${zp}/${zpN}`);
  if (ote < oteN) o.push(`zıplamadan öbür yaka ${ote}/${oteN}`);
  if (lora < ote) o.push(`Lora öbür yakada ${lora}/${ote}`);
  if (say.gom) o.push(`gömülme ${say.gom}`);
  bilgi.push(ODA.ad + `çekiliş: yalnız çekme tuşu (gecikme -15..15, 11 konum) çıkıntıda ${tus}/${tusN} (${Object.entries(nerede).map(([a, b]) => `${a} ${b}`).join(', ')}); her karede zıplama ${zp}/${zpN}; zıplamadan öbür yaka ${ote}/${oteN}, Lora ${lora}/${ote}; tutunma süresi ${kTut} kare`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 4b. çekilişten sonra bırakma (G-092) ----------
senaryo('çekilişten sonra Lora kendiliğinden bırakır: fırlat, çek, başka tuş yok -> 2 sn içinde kancada değil, Liam yanında, canı tam', () => {
  const y = yeni(), W = y.W, P = W.P, K = W.Kr, o = [], say = { gom: 0 }; let iyi = 0, n = 0, enGec = 0;
  for (let j = 0; j < 20; j++) {
    const k = 1 + j * .25; n++; y.hk.cd = 0; /* önceki denemedeki bırakmanın kanca beklemesi */ const r = cek(y, k, 0, false, say);
    if (!r.ust) { o.push(`k ${k}: çekiliş çıkıntıda bitmedi (${r.yer})`); continue; }
    K.hp = K.maxHp; let hmin = K.hp;
    const t = bekle(W, () => !K.anchor && K.onGround && Math.hypot(cen(K).x - cen(P).x, cen(K).y - cen(P).y) < 60, 120, () => { hmin = Math.min(hmin, K.hp); gomKontrol(W, say); });
    hmin = Math.min(hmin, K.hp);
    if (t < 0) { if (o.length < 8) o.push(`k ${k}: 2 sn içinde bırakmadı (anchor ${!!K.anchor}, Lora x ${K.x.toFixed(0)} y ${K.y.toFixed(0)})`); continue; }
    if (hmin < K.maxHp) { o.push(`k ${k}: Lora can kaybetti (${hmin}/${K.maxHp})`); continue; }
    if (!ustte(W, y.ck) || Math.abs(K.y + K.h - y.ck.y) > 1) { o.push(`k ${k}: Liam ya da Lora çıkıntıda değil`); continue; }
    iyi++; enGec = Math.max(enGec, t);
  }
  if (iyi < n) o.push(`bırakma ${iyi}/${n}`);
  if (say.gom) o.push(`gömülme ${say.gom}`);
  bilgi.push(ODA.ad + `çekilişten sonra bırakma: ${iyi}/${n}; en geç ${enGec} kare (çekiliş bitip Liam yere bastıktan sonra)`);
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

// ---------- 8b. kamera (G-087) ----------
// yakın kıyıda kamera oturunca kanca üst kenardan en az 30 px içeride, Liam ve havuz yüzeyi ekranda; çekilişte ve çıkıntıda kanca ekranda
senaryo('kamera: yakın kıyıda kanca, Liam ve havuz yüzeyi ekranda; çekilişte ve çıkıntıda kanca ekranda', () => {
  const y = yeni(), W = y.W, P = W.P, o = [], LH = 270; let n = 0, enKotu = 1e9;
  const gor = (ad) => { const c = W.cam.y; enKotu = Math.min(enKotu, y.hk.y - c); if (c + 30 > y.hk.y) o.push(`${ad}: kanca üst kenara ${(y.hk.y - c).toFixed(1)} px (cam.y ${c.toFixed(1)})`); };
  for (const k of KONUM) {
    y.sema(0); yerlestir(W, kpx(y, k), 1); W.cam.y = 120; for (let i = 0; i < 180; i++) { doldur(W); adim(W); } n++;
    gor(`yakın kıyı k ${k}`); const c = W.cam.y;
    if (P.y + P.h > c + LH || P.y < c) o.push(`yakın kıyı k ${k}: Liam ekran dışında`);
    if (y.q.y + 3 > c + LH) o.push(`yakın kıyı k ${k}: havuz yüzeyi ekran dışında (y ${y.q.y}, cam.y ${c.toFixed(1)})`);
  }
  for (const k of [1, 3.5, 6]) {
    y.sema(0); yerlestir(W, kpx(y, k), 1); sirtla(W); W.pressed.KeyS = true; if (tutun(W, y.hk) < 0) { o.push(`k ${k}: tutunmadı`); continue; }
    W.pressed.Space = true; adim(W); let i = 0; for (; i < 120 && P.hpull; i++) { adim(W); if (P.hpull) gor(`çekiliş k ${k} kare ${i}`); }
    for (let j = 0; j < 120; j++) { doldur(W); adim(W); } if (ustte(W, y.ck)) gor(`çıkıntı k ${k}`); else o.push(`k ${k}: çıkıntıda değil`);
  }
  y.sema(1);
  bilgi.push(ODA.ad + `kamera: ${n} yakın kıyı konumu + 3 çekiliş/çıkıntı; kancanın üst kenara en kısa uzaklığı ${enKotu.toFixed(1)} px`);
  return { hatalar: y.hatalar, sorun: o.slice(0, 8) };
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
