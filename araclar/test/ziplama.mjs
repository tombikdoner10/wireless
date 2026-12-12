// Zıplama kapısı: kanca çekilişi ve zıplama tamponu (G-036, K-014'ün bayat tuş kısmı).
// Kural (uygulanan): çekilişten önce basılmış bayat zıplama tuşu çekiliş başlarken silinir (hookPull'da jumpBuf=0); çekiliş bitince
// kendiliğinden zıplama olmaz. Yerdeki, havadaki, duvar sekmesindeki, coyote ve Lora çekişindeki (p.pull) zıplama değişmez.
// K-014'ün "çekiliş sırasında basılan zıplama yutulmaz, bitişte tamponla çalışır" kısmı uygulanmadı: bitişte hemen yapılan hava zıplaması
// çıkış hızını (vy -405/-440) -375'e indiriyor ve M1/M2 penceresini daraltıyor (G-036 raporu). Bu yüzden 1 ve 3 yalnız ölçümdür.
// Sınananlar: 1) çekilişin her karesinde basılan tek zıplamanın sonucu (ölçüm); 2) çekilişten 1..8 kare önce basılan bayat tuş;
// 3) M1 vitrin çıkıntısı ve M2 çatal odası ilk üst platformu için çıkış penceresi, iki basış biçimiyle (ölçüm; --karsi ile daralma denetimi);
// 4) çekiliş boyunca basılı tutulan zıplama; 5) değişmeyenler (sabit değerlerle). --karsi yol verilirse 3'teki pencereler ve 5'teki
// senaryolar o dosyayla karşılaştırılır (5'te kare kare P konum/hız); bir pencere karesi kaybolursa ya da 5'te bir kare farklıysa kalır.
// Çalıştırma: node araclar/test/ziplama.mjs [--tohum 1] [--dosya yol] [--karsi yol]
import { oyunuYukle, adim, bolumBaslat } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUM = +arg('tohum', 1), DOSYA = arg('dosya', undefined), KARSI = arg('karsi', undefined);
const TS = 16, ZEMIN = 17 * TS, GEN = 44;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const tusBirak = W => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false; };
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
const adimD = (W, n = 1) => { for (let i = 0; i < n; i++) { doldur(W); adim(W); } };
const f1 = v => v.toFixed(1);

function senaryo(ad, f) {
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}

// zıplama sayacı: sfx.jump her zıplamada (yer, duvar, hava) bir kez çağrılır
function yukle(dosya = DOSYA) {
  const y = oyunuYukle({ dosya, tohum: TOHUM });
  const W = y.W, j = W.sfx.jump; W.__zip = 0; W.sfx.jump = (...a) => { W.__zip++; return j(...a); };
  bolumBaslat(W, 2); W.E.length = 0;
  for (const a of W.L.arenas) a.done = true;
  return y;
}
function yerlestir(W, px, ayak = ZEMIN, face = 1, kdx = -2) {
  const { P, Kr } = W;
  P.x = px; P.y = ayak - P.h - .01; P.vx = P.vy = 0; P.face = face; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null; P.pull = null; P.pullBuf = 0; P.atk = null; P.hurtT = 0; P.wallLock = 0; P.jumpBuf = 0; P.inv = 99;
  Kr.x = px + kdx; Kr.y = ayak - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.stuck = 0;
  for (const h of W.L.hooks) h.cd = 0;
  P.carry = false; W.S.hitstop = 0; tusBirak(W); adim(W, 3); W.S.hitstop = 0;
}
function sirtla(W) { for (let i = 0; i < 4 && !W.P.carry; i++) { W.pressed.KeyS = true; adimD(W); } return W.P.carry; }

// ---------- iki kanca kurulumu ----------
// M1: vitrin odası, Liam kancanın 40 px solunda yerden fırlatır; hedef çıkıntı (tek yönlü platform satırı)
function m1(dosya = DOSYA) {
  const y = yukle(dosya), W = y.W, hk = W.L.hooks[0], hn = W.L.hints.find(h => h.id === 'showhook');
  if (!hk || !hn) throw new Error('kurulum: vitrin odası ya da kancası yok');
  const c0 = hn.x / TS, ck = { satir: -1, s0: 1e9, s1: -1 };
  for (let r = 3; r < 17; r++) for (let c = c0; c < c0 + 36; c++) if (T(W, c, r) === 2) { if (ck.satir < 0) ck.satir = r; if (r === ck.satir) { ck.s0 = Math.min(ck.s0, c); ck.s1 = Math.max(ck.s1, c); } }
  const hedef = { y: ck.satir * TS, x0: ck.s0 * TS, x1: (ck.s1 + 1) * TS };
  const kur = () => {
    yerlestir(W, hk.x - 40); if (!sirtla(W)) throw new Error('kurulum: Lora sırta alınamadı');
    adimD(W, 10); W.pressed.KeyS = true;
    let n = 0; while (!W.Kr.anchor && n++ < 120) adimD(W);
    if (!W.Kr.anchor) throw new Error('kurulum: M1 kancasına tutunulmadı');
    adimD(W, 30); if (!W.P.onGround) throw new Error('kurulum: Liam yerde değil');
  };
  return { ad: 'M1 vitrin çıkıntısı', y, W, kur, hedef };
}
// M2: çatal odası H1, Liam kancanın 40 px solundan zıplar, zıplamanın 10. karesinde fırlatır (çatal kapısının ilk kurulumu); hedef ilk üst platform
function m2(dosya = DOSYA) {
  const y = yukle(dosya), W = y.W, hn = W.L.hints.find(h => h.id === 'showfork');
  if (!hn) throw new Error('kurulum: çatal odası yok');
  const c0 = hn.x / TS, x0 = c0 * TS, x1 = (c0 + GEN) * TS;
  const H1 = W.L.hooks.filter(h => h.x >= x0 && h.x < x1).sort((a, b) => a.x - b.x)[0];
  let u = null;
  for (let r = 3; r < 17 && !u; r++) for (let c = c0; c < c0 + GEN; c++) if (T(W, c, r) === 2) { let e = c; while (T(W, e + 1, r) === 2) e++; u = { y: r * TS, x0: c * TS, x1: (e + 1) * TS }; break; }
  if (!H1 || !u) throw new Error('kurulum: çatal odasında kanca ya da üst platform yok');
  const kur = () => {
    yerlestir(W, H1.x - 40); if (!sirtla(W)) throw new Error('kurulum: Lora sırta alınamadı');
    adimD(W, 8); W.pressed.ArrowUp = true; let tut = false;
    for (let i = 0; i < 100; i++) { W.keys.ArrowUp = i < 30; if (i === 10) W.pressed.KeyS = true; adimD(W); if (W.Kr.anchor === H1) tut = true; if (i > 10 && W.P.onGround && tut) break; }
    tusBirak(W); adimD(W, 6);
    if (W.Kr.anchor !== H1 || !W.P.onGround) throw new Error('kurulum: M2 H1 kancasına tutunulmadı');
  };
  return { ad: 'M2 çatal ilk üst platform', y, W, kur, hedef: u };
}
const ustte = (W, u) => W.P.onGround && Math.abs(W.P.y + W.P.h - u.y) < 1 && W.P.x + W.P.w > u.x0 && W.P.x < u.x1;

// Çekiliş: 0. karede Boşluk, sağ ok hep basılı. j: zıplamanın basıldığı kare (0 = Boşluk karesi; null = zıplama yok); Up basıştan
// itibaren, çekiliş bitişinden sonraki kareyle basış karesinin geç olanından tut kare sonrasına dek basılı kalır (oyuncu zıplamayı tutar).
// kip 'bb': Up Boşlukla aynı karede de basılır ve tutulur, j-1. karede bırakılıp j. karede yeniden basılır (j >= 2).
// Döndürür: çekilişin son karesi (E), zıplama kareleri, çekiliş biter bitmez ve zıplamadan hemen sonraki hız, hedefe çıkıldı mı.
function cekilis(k, j, tut = 20, kip = 'bt') {
  const W = k.W, P = W.P; k.kur(); W.__zip = 0;
  const r = { E: -1, zip: [], cikis: null, zipHiz: null, ust: false };
  for (let i = 0; i < 300; i++) {
    W.keys.ArrowRight = true;
    if (j !== null && i === j) W.pressed.ArrowUp = true;
    W.keys.ArrowUp = j !== null && (i >= j || (kip === 'bb' && i < j - 1)) && (r.E < 0 || i < Math.max(j, r.E + 1) + tut);
    if (kip === 'bb' && i === 0) W.pressed.ArrowUp = true;
    if (i === 0) W.pressed.Space = true;
    const z0 = W.__zip; adimD(W);
    if (i === 0 && !P.hpull) throw new Error(`kurulum (${k.ad}): çekiliş başlamadı`);
    if (W.__zip > z0) { r.zip.push(i); if (!r.zipHiz) r.zipHiz = { vx: P.vx, vy: P.vy, ag: P.airJumps }; }
    if (r.E < 0 && !P.hpull) { r.E = i; r.cikis = { vx: P.vx, vy: P.vy }; }
    if (ustte(W, k.hedef)) { r.ust = true; break; }
    if (r.E >= 0 && P.onGround) break;
  }
  tusBirak(W); return r;
}
const araliklar = a => { const o = []; for (const v of a) { const s = o[o.length - 1]; if (s && v === s[1] + 1) s[1] = v; else o.push([v, v]); } return o.map(([a, b]) => a === b ? `${a}` : `${a}..${b}`).join(', ') || 'yok'; };

const K = [m1(), m2()];

// ---------- 1. çekilişin her karesinde basılan tek zıplama ----------
for (const k of K) senaryo(`1. ${k.ad}: çekilişin her karesinde basılan zıplamanın sonucu (ölçüm)`, () => {
  const o = [], r0 = cekilis(k, null), E = r0.E;
  if (E < 0) return { hatalar: k.y.hatalar, sorun: 'çekiliş bitmedi' };
  if (r0.zip.length) o.push(`zıplama basılmadan zıpladı (kare ${r0.zip.join(',')})`);
  const satir = [];
  for (let j = 0; j <= E; j++) {
    const r = cekilis(k, j);
    satir.push(`j${j}:${r.zip.length ? `z${r.zip[0]} vy ${f1(r.zipHiz.vy)}` : '-'}`);
    if (r.E !== E) o.push(`j=${j}: çekiliş süresi değişti (${r.E} / ${E})`);
  }
  bilgi.push(`1. ${k.ad}: çekiliş kare 0..${E} (${E + 1} kare), çıkış hızı vx ${f1(r0.cikis.vx)} vy ${f1(r0.cikis.vy)}; basış karesi → zıplama karesi ve sonraki vy: ${satir.join(' ')}`);
  return { hatalar: k.y.hatalar, sorun: o };
});

// ---------- 2. bayat tuş ----------
// Liam çift zıplamadan sonra havada (zıplama hakkı yok); zıplamaya basar, n kare sonra Boşluk. Çekiliş bitince kendiliğinden zıplamamalı.
senaryo('2. bayat tuş: çekilişten 1..8 kare önce basılan zıplama çekiliş bitince zıplatmaz', () => {
  const k = K[0], W = k.W, P = W.P, o = [], satir = [];
  for (let n = 1; n <= 8; n++) {
    k.kur(); W.keys.ArrowUp = true; W.pressed.ArrowUp = true; adimD(W, 12); W.pressed.ArrowUp = true; adimD(W, 6);
    if (P.airJumps !== P.maxAir || P.onGround || !W.Kr.anchor) throw new Error(`kurulum: çift zıplama yapılmadı (airJumps ${P.airJumps})`);
    W.keys.ArrowUp = false; W.pressed.ArrowUp = true; adimD(W, n); W.__zip = 0;
    W.pressed.Space = true; adimD(W);
    if (!P.hpull) throw new Error(`kurulum: n=${n} çekiliş başlamadı`);
    let E = 0; while (P.hpull && E < 60) { adimD(W); E++; }
    const vy = P.vy; adimD(W, 15);
    satir.push(`n${n}: ${W.__zip ? `ZIPLADI (${W.__zip})` : 'zıplamadı'}`);
    if (W.__zip) o.push(`${n} kare önce basılan zıplama çekiliş bitince zıplattı (çıkış vy ${f1(vy)})`);
    tusBirak(W);
  }
  bilgi.push(`2. bayat tuş (M1, havada, zıplama hakkı yok): ${satir.join(', ')}`);
  return { hatalar: k.y.hatalar, sorun: o };
});

// ---------- 3. çıkış penceresi ----------
// Pencere: hedefe çıkılan zıplama basış kareleri (0 = Boşluk karesi), 0..E+40, iki basış biçimiyle: 'bt' (tek basış, tutulur) ve
// 'bb' (Boşlukla birlikte basıp tutma, sonra j'de yeniden basma). --karsi verilirse o dosyada çıkılan her kare burada da çıkılmalı.
function pencere(k, kip) { const r0 = cekilis(k, null), E = r0.E, ok = []; for (let j = kip === 'bb' ? 2 : 0; j <= E + 40; j++) if (cekilis(k, j, 20, kip).ust) ok.push(j); return { E, ok, ust0: r0.ust }; }
const pencereMetin = (p) => `zıplamasız ${p.ust0 ? 'ÇIKILDI' : 'çıkılmadı'}; çekiliş 0..${p.E}; çıkılan basış kareleri ${araliklar(p.ok)} (toplam ${p.ok.length}; çekiliş sırasında ${p.ok.filter(j => j <= p.E).length}, sonra ${p.ok.filter(j => j > p.E).length})`;
for (const [ki, k] of K.entries()) senaryo(`3. ${k.ad}: çekiliş + zıplama ile çıkış penceresi`, () => {
  const o = [], kk = KARSI ? [m1, m2][ki](KARSI) : null;
  for (const kip of ['bt', 'bb']) {
    const p = pencere(k, kip);
    bilgi.push(`3. ${k.ad} [${kip}]: ${pencereMetin(p)}`);
    // 'bt' ile M1'e çıkılamıyor: çıkıntı, Up çekiliş boyunca tutulmazsa (değişken zıplama yerçekimi çıkış hızını keser) erişilmiyor
    if (!p.ok.length && kip === 'bb') o.push(`[${kip}] hiçbir zıplama karesiyle hedefe çıkılmadı`);
    if (kk) {
      const q = pencere(kk, kip), eks = q.ok.filter(j => !p.ok.includes(j));
      bilgi.push(`3. ${k.ad} [${kip}], --karsi: ${pencereMetin(q)}`);
      if (eks.length) o.push(`[${kip}] --karsi dosyasında çıkılan ${eks.length} basış karesinde artık çıkılmıyor (${araliklar(eks)})`);
    }
  }
  return { hatalar: k.y.hatalar, sorun: o };
});

// ---------- 4. çekiliş boyunca basılı tutulan zıplama ----------
senaryo('4. çekiliş boyunca basılı tutulan zıplama', () => {
  const o = [], satir = [];
  for (const k of K) {
    const W = k.W, P = W.P;
    // a) Boşluk karesinde basılır ve inişe dek tutulur: çekiliş sırasında ve bitişte zıplama olmaz (tuş çekilişin içinde kalır)
    const r = cekilis(k, 0, 200);
    satir.push(`${k.ad}: Boşlukla birlikte basılıp tutulunca zıplama kareleri ${r.zip.join(',') || 'yok'} (çekiliş 0..${r.E}), hedefe ${r.ust ? 'çıkıldı' : 'çıkılmadı'}`);
    if (r.zip.length) o.push(`${k.ad}: Boşlukla basılıp tutulan zıplama zıplattı (kare ${r.zip.join(',')}, E ${r.E})`);
    // b) çekilişten önce basılıp (havada, hak yok) çekiliş boyunca tutulur: bayat sayılır, bitişte zıplamaz; bırakıp yeniden basınca zıplar
    k.kur(); W.keys.ArrowUp = true; W.pressed.ArrowUp = true; adimD(W, 12); W.pressed.ArrowUp = true; adimD(W, 6);
    W.pressed.ArrowUp = true; adimD(W, 2); W.__zip = 0; W.pressed.Space = true; adimD(W);
    if (!P.hpull) throw new Error(`kurulum (${k.ad}): çekiliş başlamadı`);
    let E = 0; while (P.hpull && E < 60) { adimD(W); E++; }
    adimD(W, 8); const z = W.__zip;
    W.keys.ArrowUp = false; adimD(W); W.keys.ArrowUp = true; W.pressed.ArrowUp = true; adimD(W); const z2 = W.__zip - z; tusBirak(W);
    satir.push(`${k.ad}: önceden basılıp tutulunca bitişte ${z ? 'ZIPLADI' : 'zıplamadı'}, yeniden basınca ${z2 ? 'zıpladı' : 'ZIPLAMADI'}`);
    if (z) o.push(`${k.ad}: çekilişten önce basılıp tutulan zıplama bitişte zıplattı`);
    if (z2 !== 1) o.push(`${k.ad}: çekilişten sonra yeniden basılan zıplama zıplatmadı`);
  }
  bilgi.push(`4. ${satir.join('; ')}`);
  return { hatalar: K[0].y.hatalar, sorun: o };
});

// ---------- 5. değişmeyenler ----------
// Her senaryo: kurulum + kare kare tuş planı; P'nin konum ve hızı kaydedilir. Sabit değer denetimleri her koşuda, --karsi ile kare kare karşılaştırma.
const SEN5 = {
  'yerde zıplama': W => { yerlestir(W, W.__d.x0 + 8); return i => { if (i === 2) W.pressed.ArrowUp = true; W.keys.ArrowUp = i >= 2 && i < 12; }; },
  'yere inmeden 4 kare önce basılan zıplama (tampon)': W => { yerlestir(W, W.__d.x0 + 8); W.P.y -= 40; W.P.onGround = false; W.P.airJumps = W.P.maxAir; return null; },
  'havada çift zıplama': W => { yerlestir(W, W.__d.x0 + 8); return i => { if (i === 0 || i === 14) W.pressed.ArrowUp = true; W.keys.ArrowUp = i < 30; W.keys.ArrowRight = true; }; },
  'coyote: kenardan düştükten 3 kare sonra zıplama': W => { const u = W.__u; yerlestir(W, u.x1 - W.P.w - 2, u.y); return null; },
  'duvar sekmesi': W => { const d = W.__d; yerlestir(W, d.x - W.P.w - 1, ZEMIN); W.P.y -= 60; W.P.onGround = false; W.P.airJumps = W.P.maxAir; return i => { W.keys.ArrowRight = i < 30; if (i === 6) W.pressed.ArrowUp = true; W.keys.ArrowUp = i >= 6 && i < 20; }; },
  'Lora çekişi (p.pull) sırasında ve sonrasında zıplama': W => { yerlestir(W, W.__d.x0 + 8, ZEMIN, 1, 80); return i => { if (i === 0) W.pressed.Space = true; if (i === 6 || i === 20 || i === 120) W.pressed.ArrowUp = true; W.keys.ArrowUp = i === 6 || i === 20 || (i >= 120 && i < 130); }; },
};
// coyote ve tamponun planı kurulumdan sonra anlaşılır; burada genel plan
function sen5Kos(dosya) {
  const y = yukle(dosya), W = y.W, out = {};
  // coyote için tek yönlü üst platform (çatal odası ilk platformu), duvar için zeminde katı bir sütun bul
  W.__u = m2Platform(W); W.__d = duvarBul(W);
  for (const [ad, kur] of Object.entries(SEN5)) {
    let plan = kur(W);
    if (ad.startsWith('yere inmeden')) { let n = 0; while (!W.P.onGround && n < 120) { const vy = W.P.vy, kalan = ZEMIN - (W.P.y + W.P.h); if (kalan < vy / 60 * 4 + 1 && vy > 0) break; adimD(W); n++; } plan = i => { if (i === 0) W.pressed.ArrowUp = true; W.keys.ArrowUp = i < 10; }; }
    if (ad.startsWith('coyote')) { let kenar = -1; plan = i => { W.keys.ArrowRight = kenar < 0 || i < kenar + 3; if (kenar < 0 && !W.P.onGround) kenar = i; if (kenar >= 0 && i === kenar + 3) W.pressed.ArrowUp = true; W.keys.ArrowUp = kenar >= 0 && i >= kenar + 3 && i < kenar + 13; }; }
    const iz = [], zip = []; W.__zip = 0;
    for (let i = 0; i < 160; i++) { plan(i); const z0 = W.__zip; adimD(W); const P = W.P; iz.push([P.x, P.y, P.vx, P.vy]); if (W.__zip > z0) zip.push({ i, vx: P.vx, vy: P.vy, pull: !!P.pull, ag: P.airJumps }); }
    tusBirak(W);
    out[ad] = { iz, zip };
  }
  return { y, out };
}
function m2Platform(W) {
  const hn = W.L.hints.find(h => h.id === 'showfork'), c0 = hn.x / TS;
  for (let r = 3; r < 17; r++) for (let c = c0; c < c0 + GEN; c++) if (T(W, c, r) === 2) { let e = c; while (T(W, e + 1, r) === 2) e++; return { y: r * TS, x0: c * TS, x1: (e + 1) * TS }; }
  throw new Error('kurulum: platform yok');
}
// 2. bölümde zeminden yükselen duvar yok: 16 sütunluk boş düz bir alan bulunur, sağ ucuna yapay bir duvar (8 karo) konur.
// Yerde, tampon ve çift zıplama senaryoları bu alanın solunda koşar. Aynı tohumda iki dosyada aynı alan seçilir.
function duvarBul(W) {
  const sol = v => v === 1 || v === 4 || v === 5;
  for (let c = 12; c < W.L.cols - 20; c++) { let ok = true; for (let x = c; x < c + 16 && ok; x++) { if (!sol(T(W, x, 17))) ok = false; for (let r = 4; r < 17; r++) if (T(W, x, r) !== 0) { ok = false; break; } } if (ok) { const d = c + 15; for (let r = 9; r < 17; r++) W.L.t[r * W.L.cols + d] = 1; return { x: d * TS, x0: c * TS }; } }
  throw new Error('kurulum: duvar sekmesi için boş düz alan bulunamadı');
}
senaryo('5. değişmeyenler: yerde, tampon, çift zıplama, coyote, duvar sekmesi, Lora çekişi', () => {
  const o = [], { y, out } = sen5Kos(DOSYA), satir = [];
  const z = ad => out[ad].zip;
  const bek = (ad, n, f, ne) => { const a = z(ad); if (a.length !== n || !a.every(f)) o.push(`${ad}: ${ne} bekleniyordu (${a.map(q => `kare ${q.i} vx ${f1(q.vx)} vy ${f1(q.vy)}`).join('; ') || 'zıplama yok'})`); };
  bek('yerde zıplama', 1, q => q.i === 2 && q.vy > -420 - 1 && q.vy < -420 + 20, 'kare 2\'de vy -420 civarı tek zıplama');
  bek('yere inmeden 4 kare önce basılan zıplama (tampon)', 1, q => q.vy < -380, 'inişte tek yer zıplaması');
  bek('havada çift zıplama', 2, (q, i) => true, 'iki zıplama');
  if (z('havada çift zıplama').length === 2 && !(z('havada çift zıplama')[1].i === 14 && z('havada çift zıplama')[1].ag === 1)) o.push('çift zıplama 14. karede hava zıplaması değil');
  bek('coyote: kenardan düştükten 3 kare sonra zıplama', 1, q => q.vy < -380, 'kenardan düştükten sonra tek zıplama (coyote)');
  bek('duvar sekmesi', 1, q => q.i === 6 && q.vx < -150 && q.ag === 0, 'kare 6\'da sola duvar sekmesi');
  const lp = z('Lora çekişi (p.pull) sırasında ve sonrasında zıplama');
  if (lp.some(q => q.pull)) o.push('Lora çekişi sırasında zıplandı');
  if (!lp.some(q => q.i >= 120)) o.push('Lora çekişinden sonra zıplanamadı');
  for (const [ad, v] of Object.entries(out)) satir.push(`${ad}: ${v.zip.map(q => `k${q.i} vy ${f1(q.vy)}`).join(' ') || 'yok'}`);
  bilgi.push(`5. zıplamalar: ${satir.join('; ')}`);
  if (KARSI) {
    const k = sen5Kos(KARSI).out, fark = [];
    for (const ad of Object.keys(out)) { const a = out[ad].iz, b = k[ad].iz; let ilk = -1; for (let i = 0; i < a.length; i++) if (a[i].some((v, j) => v !== b[i][j])) { ilk = i; break; } fark.push(`${ad}: ${ilk < 0 ? `${a.length} kare aynı` : `kare ${ilk}'de FARKLI`}`); if (ilk >= 0) o.push(`--karsi: ${ad} kare ${ilk}'de farklı`); }
    bilgi.push(`5. --karsi ${KARSI}: ${fark.join('; ')}`);
  }
  return { hatalar: y.hatalar, sorun: o };
});

for (const k of K) if (k.y.hatalar.length) sorunlar.push(`[${k.ad}] console.error: ${k.y.hatalar[0].split('\n')[0]}`);
if (sorunlar.length) {
  console.log(`ZIPLAMA: KALDI (${sorunlar.length}/${senaryoSayisi} senaryo)`);
  for (const s of sorunlar) console.log('  - ' + s);
  for (const b of bilgi) console.log('  bilgi: ' + b);
  process.exit(1);
}
for (const b of bilgi) console.log('  bilgi: ' + b);
console.log(`ZIPLAMA: GEÇTİ (${senaryoSayisi} senaryo: çekilişin her karesinde zıplama (ölçüm), bayat tuş, M1/M2 çıkış penceresi, basılı tutulan zıplama, değişmeyenler${KARSI ? ', --karsi karşılaştırması' : ''})`);
