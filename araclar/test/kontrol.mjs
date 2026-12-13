// G-055 testi: arena sonrası kontrol noktası (K-022, K-024 Plan A).
// Arena bitince S.bck={stage,mid:a,P,K}; arenadan sonra ölünce canlı dünya korunur, Liam arena çıkışında (a.x1-70),
// Lora a.x1-110'da zeminde; arena bitmiş, kapılar açık, Lora canı tam, enerji max(kayıtlı,70), kanal düşmanı (m3), mermi, S.lc yok.
// Arenadan önce ölüm ve boss dövüşünde ölüm eski davranışta kalır; 5. bölümde arena yok, kontrol noktası yok.
// --karsi <dosya>: 2, 3 ve 7. senaryolar aynı tohum ve aynı girdiyle iki dosyada koşar, kare kare karşılaştırılır
// (kapılarda kullanılmaz; eski sürümle bir kerelik karşılaştırma için).
// Çalıştırma: node araclar/test/kontrol.mjs [--dosya yol] [--karsi yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined), KARSI = arg('karsi', undefined);
const TS = 16, katiK = v => v === 1 || v === 4 || v === 5 || v === 6;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const kutuKati = (W, b, e = .02) => { for (let ty = Math.floor((b.y + e) / TS); ty <= Math.floor((b.y + b.h - e) / TS); ty++) for (let tx = Math.floor((b.x + e) / TS); tx <= Math.floor((b.x + b.w - e) / TS); tx++) if (katiK(T(W, tx, ty))) return true; return false; };
const kapi = (W, c) => { let n = 0; for (let y = 0; y < 17; y++) if (W.L.t[y * W.L.cols + c] === 4) n++; return n; };
const acik = (W, a) => kapi(W, a.gx0) === 0 && kapi(W, a.gx1) === 0;
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
const tekVurus = (W, e) => W.hurtEnemy(e, 99999, { type: 'q', dir: 1, x: e.x, kb: 0 });
const tusBirak = W => { for (const k in W.keys) W.keys[k] = false; for (const k in W.pressed) delete W.pressed[k]; };
function isinla(W, x, y, loraX = x - 60) { const { P, Kr } = W; P.x = x; P.y = y - P.h - 2; P.vx = P.vy = 0; Kr.x = loraX; Kr.y = y - Kr.h - 2; Kr.vx = Kr.vy = 0; }
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); } return kosul() ? sinir : -1; }
function senaryo(ad, f) {
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}
function yukle(bolum, tohum = 1, dosya = DOSYA) { const y = oyunuYukle({ dosya, tohum }); bolumBaslat(y.W, bolum); y.W.S.cardT = 0; return y; }

// arenayı oyunun kendi akışıyla bitirir (updArenas); dusuk: son dalga temizlenince enerji 40, Lora canı 40 bırakılır
function arenaBitir(W, a, dusuk = false) {
  W.E.length = 0; isinla(W, a.x0 + 200, a.y);
  if (bekle(W, () => a.started, 120, () => doldur(W)) < 0) throw new Error('kurulum: arena başlamadı');
  let son = false;
  const n = bekle(W, () => a.done, 60 * 40, () => {
    const canli = W.E.some(e => e.arena && e.alive);
    if (dusuk && !canli && a.wave >= a.waves.length) { if (!son) { son = true; W.P.en = 40; W.Kr.hp = 40; } return; }
    doldur(W); for (const e of W.E) if (e.arena && e.alive) tekVurus(W, e);
  });
  if (n < 0) throw new Error('kurulum: arena bitmedi');
}
function ol(W, ad = 'test') { if (W.S.mode === 'play') W.gameOver(ad, ad); adim(W, 10); W.restart(); }

// kontrol noktası dönüşünün denetimi (restart'tan hemen sonra, adım atılmadan)
function noktaDenetle(W, a, kayit, Lonce, o, yer) {
  const { P, Kr } = W, z = a.y;
  if (W.S.mode !== 'play') o.push(`${yer}: mod ${W.S.mode}`);
  if (W.L !== Lonce) o.push(`${yer}: bölüm yeniden kuruldu (canlı dünya korunmadı)`);
  if (Math.abs(P.x - (a.x1 - 70)) > .01 || Math.abs(P.y + P.h - z) > .01) o.push(`${yer}: Liam arena çıkışında değil (x ${P.x.toFixed(1)}, beklenen ${a.x1 - 70}; ayak ${(P.y + P.h).toFixed(1)})`);
  if (Math.abs(Kr.x - (a.x1 - 110)) > .01 || Math.abs(Kr.y + Kr.h - z) > .01) o.push(`${yer}: Lora a.x1-110 zeminde değil (x ${Kr.x.toFixed(1)})`);
  if (P.vx || P.vy || Kr.vx || Kr.vy) o.push(`${yer}: hız sıfır değil`);
  if (Kr.anchor || Kr.thrown || Kr.pull || Kr.spin || Kr.carried || P.carry || P.pull) o.push(`${yer}: Lora/Liam durumu temizlenmedi`);
  if (!a.done || !acik(W, a)) o.push(`${yer}: arena bitmiş değil ya da kapı kapalı (done ${a.done}, kapı ${kapi(W, a.gx0)}/${kapi(W, a.gx1)})`);
  if (Kr.hp !== Kr.maxHp) o.push(`${yer}: Lora canı tam değil (${Kr.hp}/${Kr.maxHp})`);
  const ke = JSON.parse(kayit.P).en, be = Math.max(ke, 70);
  if (Math.abs(P.en - be) > 1e-9) o.push(`${yer}: enerji ${P.en}, beklenen max(${ke.toFixed(1)},70)`);
  if (W.E.some(e => e.m3)) o.push(`${yer}: E'de m3 düşmanı kaldı`);
  if (W.proj.length) o.push(`${yer}: ${W.proj.length} mermi kaldı`);
  if (W.S.lc) o.push(`${yer}: S.lc kaldı`);
  if (kutuKati(W, P) || kutuKati(W, Kr)) o.push(`${yer}: Liam ya da Lora katı karoda`);
  if (!W.S.bck || W.S.bck.mid !== a) o.push(`${yer}: kayıt (S.bck.mid) kayboldu`);
  const d = durumDenetle(W); if (d.length) o.push(`${yer}: durum bozuk: ${d.join('; ')}`);
}
// ölmeden önce bir mermi bırak (temizlendiği görülsün)
const mermiBirak = W => W.proj.push({ k: 'glob', en: true, x: W.P.x, y: W.P.y - 40, vx: 0, vy: 0, g: 0, life: 3, dmg: 1, big: true });

// ---------- 1. arena sonrası ölüm, 1-4. bölüm ----------
for (let st = 1; st <= 4; st++) senaryo(`1: ${st}. bölüm arena sonrası ölüm → arena çıkışı`, () => {
  const y = yukle(st, st), W = y.W, o = [];
  const a = W.L.arenas[0];
  if (!a || W.L.arenas.length !== 1) o.push(`arena sayısı ${W.L.arenas.length}`);
  arenaBitir(W, a, st % 2 === 0);
  const k = W.S.bck;
  if (!k || k.mid !== a || k.stage !== st) return { hatalar: y.hatalar, sorun: ['arena bitince S.bck.mid yazılmadı'] };
  if (st % 2 === 0 && !(JSON.parse(k.P).en < 70)) o.push('kurulum: düşük enerjili kayıt alınamadı');
  // tek bölümlerde kayıt havadayken alınmış gibi: dönüş yine zeminde olmalı
  if (st % 2 === 1) for (const ad of ['P', 'K']) { const v = JSON.parse(k[ad]); v.y = a.y - 150; v.vy = -200; k[ad] = JSON.stringify(v); }
  adim(W, 30); W.keys.ArrowRight = true; adim(W, 60); W.keys.ArrowRight = false;
  const L0 = W.L; mermiBirak(W); W.Kr.hp = 30;
  ol(W); noktaDenetle(W, a, k, L0, o, 'dönüş');
  adim(W, 60); if (W.S.mode !== 'play') o.push(`dönüşten 1 sn sonra mod ${W.S.mode}`);
  if (kutuKati(W, W.Kr)) o.push('1 sn sonra Lora katı karoda');
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- izler (2, 3, 7): aynı girdiyle kare kare durum ----------
function rastgele(t) { let a = t | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const BAS = ['KeyQ', 'KeyW', 'KeyS', 'KeyE', 'KeyR', 'KeyA', 'Space', 'ArrowUp'], TUT = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
function girdi(W, r) { if (r() < .08) { const k = TUT[Math.floor(r() * TUT.length)]; W.keys[k] = !W.keys[k]; } if (r() < .06) W.pressed[BAS[Math.floor(r() * BAS.length)]] = true; if (W.keys.ArrowLeft && W.keys.ArrowRight && r() < .5) W.keys.ArrowLeft = false; }
const yv = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
const anlik = W => JSON.stringify([W.S.mode, W.S.stage, yv(W.P.x), yv(W.P.y), yv(W.P.en), yv(W.Kr.x), yv(W.Kr.y), yv(W.Kr.hp), W.E.length, yv(W.E.reduce((s, e) => s + e.x + e.y, 0)), W.proj.length, W.L.arenas.map(a => [a.started, a.done]), W.L.bossA && [W.L.bossA.started, W.L.bossA.dead], W.L.t.reduce((s, v, i) => s + v * (i % 97), 0)]);
// rastgele girdiyle n kare; her `olum` karede bir (oynanıyorsa) öldürür; ölüm modunda 10 kare sonra restart
function rastgeleKos(W, r, n, olum, iz, her) {
  let dt = 0;
  for (let i = 0; i < n; i++) {
    if (W.S.mode === 'play') { girdi(W, r); if (olum && i % olum === olum - 1) W.gameOver('test', 'test'); }
    else if (W.S.mode === 'dead') { if (++dt >= 10) { dt = 0; tusBirak(W); W.restart(); if (her) her('restart'); } }
    else if (W.S.mode === 'cine' && i % 12 === 0) W.onKey('Enter', { preventDefault() {}, repeat: false });
    adim(W); if (iz) iz.push(anlik(W)); if (her) her('kare');
  }
}
function izOnce(dosya, tohum, st) { // 2: arenadan önce ölüm (yolda ve başlamış arenanın içinde)
  const y = yukle(st, tohum, dosya), W = y.W, a = W.L.arenas[0], iz = [];
  const L0 = W.L; isinla(W, a.x0 - 300, a.y); adim(W, 20); ol(W); adim(W, 2);
  const r1 = { yeni: W.L !== L0, px: W.P.x, bck: W.S.bck };
  iz.push(anlik(W)); rastgeleKos(W, rastgele(tohum * 7), 300, 0, iz);
  if (W.S.mode === 'dead') { adim(W, 10); W.restart(); }
  W.E.length = 0; const a2 = W.L.arenas[0]; isinla(W, a2.x0 + 200, a2.y);
  bekle(W, () => a2.started, 120, () => doldur(W)); adim(W, 90);
  const L1 = W.L; const basladi = a2.started && !a2.done; ol(W); adim(W, 2);
  const r2 = { basladi, yeni: W.L !== L1, px: W.P.x, a: W.L.arenas[0] };
  iz.push(anlik(W)); rastgeleKos(W, rastgele(tohum * 11), 300, 0, iz);
  return { y, W, iz, r1, r2 };
}
function izBoss(dosya, tohum, st) { // 3: arenayı bitir, boss dövüşünde öl
  const y = yukle(st, tohum, dosya), W = y.W, a = W.L.arenas[0], b = W.L.bossA, iz = [];
  arenaBitir(W, a);
  W.E.length = 0; isinla(W, b.x0 + 200, b.y);
  if (bekle(W, () => W.inBossFight() && W.S.boss, 120, () => doldur(W)) < 0) throw new Error('kurulum: boss tetiklenmedi');
  const kayit = W.S.bck; adim(W, 60); iz.push(anlik(W));
  const L0 = W.L; ol(W);
  const r = { L: W.L === L0, mode: W.S.mode, px: W.P.x, kx: JSON.parse(kayit.P).x, E: W.E.length, started: b.started, mid: !!(W.S.bck && W.S.bck.mid) };
  iz.push(anlik(W)); rastgeleKos(W, rastgele(tohum * 13), 400, 150, iz);
  return { y, W, iz, r };
}
function iz5(dosya, tohum) { // 7: 5. bölüm, rastgele girdi ve ölüm
  const y = yukle(5, tohum, dosya), W = y.W, iz = [], o = [];
  let mid = false;
  rastgeleKos(W, rastgele(tohum * 17), 1500, 300, iz, () => { if (W.S.bck && W.S.bck.mid) mid = true; });
  return { y, W, iz, mid, arena: W.L.arenas.length };
}
function karsilastir(ad, f) {
  if (!KARSI) return;
  senaryo(`${ad} (karşılaştırma: ${KARSI})`, () => {
    const A = f(DOSYA), B = f(KARSI), o = [];
    const n = Math.max(A.iz.length, B.iz.length);
    for (let i = 0; i < n; i++) if (A.iz[i] !== B.iz[i]) { o.push(`kare ${i} farklı:\n  bu   ${A.iz[i]}\n  eski ${B.iz[i]}`); break; }
    bilgi.push(`${ad}: ${n} kare karşılaştırıldı, ${o.length ? 'FARKLI' : 'birebir aynı'}`);
    return { hatalar: [...A.y.hatalar, ...B.y.hatalar], sorun: o };
  });
}

// ---------- 2. arenadan önce ölüm → bölüm başı ----------
for (const st of [1, 2, 3, 4]) {
  senaryo(`2: ${st}. bölüm arenadan önce ölüm → bölüm başı`, () => {
    const R = izOnce(DOSYA, st, st), o = [];
    if (!R.r1.yeni) o.push('yolda ölüm: bölüm yeniden kurulmadı');
    if (R.r1.bck) o.push('yolda ölüm: S.bck dolu');
    if (!R.r2.basladi) o.push('kurulum: arena başlamadı');
    if (!R.r2.yeni) o.push('arena içinde ölüm: bölüm yeniden kurulmadı');
    if (R.r2.a.started || R.r2.a.done) o.push('arena içinde ölüm: yeni bölümde arena başlamış/bitmiş');
    if (!(R.r1.px < R.r2.a.x0 && R.r2.px < R.r2.a.x0)) o.push(`dönüş arenanın önünde değil (x ${R.r1.px.toFixed(0)} / ${R.r2.px.toFixed(0)})`);
    return { hatalar: R.y.hatalar, sorun: o };
  });
  karsilastir(`2: ${st}. bölüm arenadan önce ölüm izi`, d => izOnce(d, st, st));
}

// ---------- 3. boss dövüşünde ölüm → eski S.bck yolu ----------
for (const st of [1, 2, 3, 4]) {
  senaryo(`3: ${st}. bölüm boss dövüşünde ölüm → boss kaydı`, () => {
    const R = izBoss(DOSYA, st, st), o = [];
    if (!R.r.L) o.push('bölüm yeniden kuruldu');
    if (R.r.mode !== 'play') o.push(`mod ${R.r.mode}`);
    if (Math.abs(R.r.px - R.r.kx) > .01) o.push(`Liam boss kaydındaki yerde değil (${R.r.px.toFixed(1)} / ${R.r.kx.toFixed(1)})`);
    if (R.r.E) o.push(`E boşaltılmadı (${R.r.E})`);
    if (R.r.started) o.push('boss alanı sıfırlanmadı');
    if (R.r.mid) o.push('boss kaydı mid taşıyor');
    return { hatalar: R.y.hatalar, sorun: o };
  });
  karsilastir(`3: ${st}. bölüm boss ölümü izi`, d => izBoss(d, st, st));
}

senaryo('3: boss öldükten sonra eski mid kaydı kullanılmaz (bölüm başı)', () => {
  const y = yukle(1, 9), W = y.W, a = W.L.arenas[0], b = W.L.bossA, o = [];
  arenaBitir(W, a); const k = W.S.bck;
  W.E.length = 0; isinla(W, b.x0 + 200, b.y);
  if (bekle(W, () => W.inBossFight() && W.S.boss, 120, () => doldur(W)) < 0) throw new Error('kurulum: boss tetiklenmedi');
  tekVurus(W, W.S.boss); bekle(W, () => b.dead, 300, () => doldur(W));
  if (!b.dead) return { hatalar: y.hatalar, sorun: ['kurulum: boss ölmedi'] };
  W.S.bck = k; const L0 = W.L; adim(W, 5); ol(W);
  if (W.L === L0) o.push('boss alanı başlamış/ölmüşken mid kaydına dönüldü');
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 4. 2. bölüm kanal odası, vana kapalı ve açık ----------
function moda(W, m) {
  isinla(W, m.mx - 100, 17 * TS, m.mx - 106); W.P.face = 1; tusBirak(W); adim(W, 3);
  for (let i = 0; i < 4 && !W.P.carry; i++) { W.pressed.KeyS = true; adim(W); }
  if (!W.P.carry) throw new Error('kurulum: Lora sırta alınamadı');
  bekle(W, () => W.P.x + W.P.w / 2 >= m.mx - 16, 120, () => { doldur(W); W.keys.ArrowRight = true; }); tusBirak(W);
  bekle(W, () => Math.abs(W.P.vx) < 1, 30);
  W.pressed.KeyS = true; adim(W);
  if (!W.S.lc) throw new Error('kurulum: moda geçilmedi');
}
senaryo('4: 2. bölüm kanalda ölüm (vana kapalı, sonra açık) → arena çıkışı, kapı durumu doğru', () => {
  const y = yukle(2, 3), W = y.W, o = [], m = W.L.m3, a = W.L.arenas[0];
  if (!m) return { hatalar: y.hatalar, sorun: ['L.m3 yok'] };
  if (!(a.x1 <= m.mx)) o.push('kanal odası arenadan sonra değil');
  arenaBitir(W, a); const k = W.S.bck; W.E.length = 0;
  const kapiKapali = () => { for (let r = 3; r < 15; r++) if (T(W, m.gc, r) !== 4) return false; return true; };
  const kapiAcik = () => { for (let r = 3; r < 15; r++) if (T(W, m.gc, r) !== 0) return false; return true; };
  moda(W, m);
  if (bekle(W, () => W.E.some(e => e.m3 && e.alive), 300, () => doldur(W)) < 0) o.push('kurulum: m3 düşmanı doğmadı');
  let L0 = W.L; ol(W); noktaDenetle(W, a, k, L0, o, 'vana kapalı');
  if (m.open || !kapiKapali()) o.push('vana kapalıyken dönüşte kapı açık');
  adim(W, 30);
  W.E.length = 0; moda(W, m);
  for (let n = 0; n < 900 && W.S.lc; n++) { doldur(W); W.keys.ArrowRight = true; adim(W); } W.keys.ArrowRight = false;
  if (!m.open) return { hatalar: y.hatalar, sorun: [...o, 'kurulum: vana açılmadı'] };
  L0 = W.L; mermiBirak(W); ol(W); noktaDenetle(W, a, k, L0, o, 'vana açık');
  if (!m.open || !kapiAcik()) o.push('vana açıkken dönüşte kapı kapalı');
  W.gameOver('t', 't'); adim(W, 10); W.restart();
  if (!W.L.m3.open || !kapiAcik()) o.push('ikinci dönüşte kapı kapalı');
  // modda ölüm: Liam'ın enerjisi biter
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 5. art arda 5 ölüm; arenaya geri yürüme ----------
for (const st of [1, 3]) senaryo(`5: ${st}. bölüm art arda 5 ölüm, arenaya geri yürüme`, () => {
  const y = yukle(st, 20 + st), W = y.W, o = [], a = W.L.arenas[0];
  arenaBitir(W, a); const k = W.S.bck, L0 = W.L, dalga = a.wave;
  for (let i = 0; i < 5; i++) {
    const yer = `ölüm ${i + 1}`;
    if (i === 1) { W.P.inv = 0; W.P.en = .5; if (bekle(W, () => W.S.mode === 'dead', 900) < 0) { o.push(`${yer}: enerji bitince ölmedi`); W.gameOver('t', 't'); } adim(W, 10); W.restart(); }
    else if (i === 2) { W.Kr.inv = 0; W.hurtLora(W.Kr.hp + 10, W.Kr.x); if (W.S.mode !== 'dead') o.push(`${yer}: Lora ölünce oyun bitmedi`); adim(W, 10); W.restart(); }
    else ol(W);
    noktaDenetle(W, a, k, L0, o, yer);
    // arenaya geri yürü, ortasında dur, geri dön
    const en0 = W.E.filter(e => e.alive).length;
    bekle(W, () => W.P.x < (a.x0 + a.x1) / 2, 600, () => { doldur(W); W.keys.ArrowLeft = true; }); tusBirak(W);
    bekle(W, () => false, 120, () => doldur(W));
    if (!(W.P.x < (a.x0 + a.x1) / 2 + 40)) o.push(`${yer}: arenaya geri yürünemedi (x ${W.P.x.toFixed(0)})`);
    if (!a.done || !acik(W, a)) o.push(`${yer}: geri yürüyünce arena yeniden kapandı`);
    if (a.wave !== dalga || W.E.some(e => e.arena && e.alive)) o.push(`${yer}: geri yürüyünce arena düşmanı doğdu`);
    if (W.E.filter(e => e.alive).length > en0) o.push(`${yer}: geri yürüyünce düşman sayısı arttı (${en0} → ${W.E.filter(e => e.alive).length})`);
    bekle(W, () => W.P.x > a.x1 + 40, 900, () => { doldur(W); W.keys.ArrowRight = true; }); tusBirak(W);
    if (!(W.P.x > a.x1 + 40)) o.push(`${yer}: arenadan sağa çıkılamadı (x ${W.P.x.toFixed(0)})`);
  }
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 6. newGame ve nextStage eski kaydı taşımaz ----------
senaryo('6: newGame ve nextStage sonrası mid kaydı sızmıyor', () => {
  const y = yukle(1, 31), W = y.W, o = [];
  arenaBitir(W, W.L.arenas[0]);
  if (!W.S.bck || !W.S.bck.mid) return { hatalar: y.hatalar, sorun: ['kurulum: mid yazılmadı'] };
  W.newGame(); W.S.mode = 'play'; W.S.fade = 0;
  if (W.S.bck) o.push('newGame S.bck\'yi silmedi');
  let L0 = W.L; adim(W, 5); ol(W);
  if (W.L === L0 || W.P.x >= W.L.arenas[0].x0) o.push('newGame sonrası ölüm bölüm başına dönmedi');
  // nextStage
  const y2 = yukle(1, 32), W2 = y2.W; arenaBitir(W2, W2.L.arenas[0]); const eski = W2.S.bck;
  W2.nextStage(); W2.S.cardT = 0;
  if (W2.S.bck) o.push('nextStage S.bck\'yi silmedi');
  L0 = W2.L; adim(W2, 5); ol(W2);
  if (W2.L === L0 || W2.S.stage !== 2 || W2.P.x >= W2.L.arenas[0].x0) o.push('nextStage sonrası ölüm bölüm başına dönmedi');
  // elle konmuş eski bölümün kaydı (aynı numara, başka L) kullanılmaz
  W2.S.bck = { ...eski, stage: 2 }; L0 = W2.L; adim(W2, 5); ol(W2);
  if (W2.L === L0 || W2.P.x >= W2.L.arenas[0].x0) o.push('başka L\'ye ait mid kaydı kullanıldı');
  // bölüm başı dönüşünden sonra eski L'nin kaydı kullanılmaz
  const y3 = yukle(1, 33), W3 = y3.W; arenaBitir(W3, W3.L.arenas[0]); W3.loadStage(); W3.S.cardT = 0; W3.S.fade = 0;
  L0 = W3.L; adim(W3, 5); ol(W3);
  if (W3.L === L0) o.push('loadStage sonrası eski L\'nin mid kaydı kullanıldı');
  return { hatalar: [...y.hatalar, ...y2.hatalar, ...y3.hatalar], sorun: o };
});

// ---------- 7. 5. bölüm ----------
senaryo('7: 5. bölümde arena yok, mid kaydı oluşmuyor', () => {
  const R = iz5(DOSYA, 41), o = [];
  if (R.arena) o.push(`5. bölümde ${R.arena} arena var`);
  if (R.mid) o.push('5. bölümde mid kaydı oluştu');
  return { hatalar: R.y.hatalar, sorun: o };
});
karsilastir('7: 5. bölüm izi', d => iz5(d, 41));

// ---------- 8. rastgele girdi + ölüm döngüsü, 5 tohum ----------
for (const t of [1, 2, 3, 4, 5]) senaryo(`8: rastgele girdi ve ölüm, tohum ${t}`, () => {
  const st = (t - 1) % 4 + 1, y = yukle(st, 50 + t), W = y.W, o = [], a = W.L.arenas[0];
  arenaBitir(W, a); adim(W, 30);
  let donus = 0, kare = 0, gom = null, bozuk = null, kilit = 0, ayni = 0;
  rastgeleKos(W, rastgele(t * 101), 2400, 240, null, ne => {
    if (ne === 'restart') {
      donus++;
      if (W.S.mode !== 'play') kilit++;
      if (W.S.bck && W.S.bck.mid === a && W.L.arenas.includes(a) && !(W.L.bossA && W.L.bossA.started)) { ayni++; if (Math.abs(W.P.x - (a.x1 - 70)) > .01 || kutuKati(W, W.P)) o.push(`dönüş ${donus}: Liam yanlış yerde ya da katı karoda`); }
      return;
    }
    kare++;
    if (!bozuk) { const d = durumDenetle(W); if (d.length) bozuk = `kare ${kare}: ${d.join('; ')}`; }
    if (!gom && W.S.mode === 'play' && !W.S.lc && !W.Kr.carried && kutuKati(W, W.Kr)) gom = `kare ${kare}: Lora katı karoda (x ${W.Kr.x.toFixed(1)}, y ${W.Kr.y.toFixed(1)})`;
  });
  if (bozuk) o.push(bozuk); if (gom) o.push(gom);
  if (kilit) o.push(`${kilit} dönüşte mod play değil`);
  if (donus < 5) o.push(`yalnız ${donus} ölüm/dönüş oldu`);
  if (!ayni) o.push('hiç kontrol noktası dönüşü olmadı');
  bilgi.push(`8: tohum ${t}, bölüm ${st}: ${donus} dönüş, ${ayni} kontrol noktasından`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 9. L1 ipucu yinelemesi kontrol noktası dönüşünde ----------
// hook/fork/duct ipuçları yalnız 2. bölümde; odanın ipucu görülmüşken arena sonrası ölüm → dönüşte kayıt silinmiş; odaya yeniden girince ipucu bir kez daha söylenir
const IPUCU = ['showhook', 'showfork', 'showduct'];
const soylendi = (W, hn) => (W.S.say && W.S.say.text === hn.msg) || (W.S.sayQ || []).some(q => q && (q.text || q) === hn.msg);
function odayaGir(W, hn) {
  W.E.length = 0; isinla(W, hn.x - 120, 17 * TS, hn.x - 150); tusBirak(W); W.S.say = null; W.S.sayQ = [];
  const n = bekle(W, () => W.S.said[hn.id], 240, () => { doldur(W); W.keys.ArrowRight = true; }); tusBirak(W); return n >= 0;
}
for (const t of [1, 2, 3]) senaryo(`9: 2. bölüm (tohum ${t}) ipucu yinelemesi kontrol noktası dönüşünde`, () => {
  const y = yukle(2, 60 + t), W = y.W, o = [], a = W.L.arenas[0];
  const hs = W.L.hints.filter(h => IPUCU.includes(h.id));
  if (!hs.length) return { hatalar: y.hatalar, sorun: ['kurulum: bölümde hook/fork/duct ipucu yok'] };
  arenaBitir(W, a); const k = W.S.bck; adim(W, 30);
  for (const hn of hs) {
    if (!odayaGir(W, hn) || !soylendi(W, hn)) { o.push(`${hn.id}: ilk girişte ipucu söylenmedi`); continue; }
    const L0 = W.L; ol(W); noktaDenetle(W, a, k, L0, o, hn.id + ' dönüş');
    if (W.S.said[hn.id]) o.push(`${hn.id}: dönüşte ipucu kaydı silinmedi`);
    if (!odayaGir(W, hn) || !soylendi(W, hn)) o.push(`${hn.id}: dönüşten sonra odaya girince ipucu yinelenmedi`);
  }
  bilgi.push(`9: tohum ${t} ipuçları: ${hs.map(h => h.id).join(', ')}`);
  return { hatalar: y.hatalar, sorun: o };
});

for (const b of bilgi) console.log('  bilgi: ' + b);
if (sorunlar.length) { for (const s of sorunlar) console.log('KALDI ' + s); console.log(`kontrol: ${senaryoSayisi} senaryo, ${sorunlar.length} sorun — KALDI`); process.exit(1); }
console.log(`kontrol: ${senaryoSayisi} senaryo — GEÇTİ`);
