// Tırmanış kapısı: M5 L2 (K-020, K-027, ajan/TASARIM_YENI_MEKANIK.md). 2., 3. ve 4. bölümde arenadan önce bir tırmanış odası:
// yüksek blok, blok kenarının ötesinde kanca, blok üstünde kapı (L.cg). Kapı yalnız Lora odanın kancasına tutununca kalıcı açılır.
// Sınananlar: odanın yeri ve yapısı; kancaya tutunmadan kapıdan geçilememesi (rastgele botlar, her bölümde 2.000 deneme; Liam ve Lora
// katı karoda kalmaz); tutununca kapının açık kalması (dört bırakma yolu); kilit olmaması (Lora/Liam üstte/altta/ötede, kapı açık ve
// kapalı başlangıç); özensiz botla tutunma (en geç 3 deneme) ve ek tuşsuz üst zemine iniş (20'de en az 19); vitrin ve çatal kancalarının
// kapıyı açmaması; kontrol noktası (ölüm, boss yolu, bölüm geçişi, yeni oyun); 1. ve 5. bölümün değişmemesi.
// Çalıştırma: node araclar/test/tirmanis.mjs [--tam] [--tohum 1] [--dosya yol] [--deneme N] [--sadece ad-parçası]
// Kapı koşusu bölüm başına 300 rastgele deneme yapar; --tam 2.000 deneme (tam ölçüm).
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUM = +arg('tohum', 1), DOSYA = arg('dosya', undefined), TAM = process.argv.includes('--tam'), DENEME = +arg('deneme', TAM ? 2000 : 300), SADECE = arg('sadece', '');
const TS = 16, ZEMIN = 17 * TS, sol = v => v === 1 || v === 4 || v === 5;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
// katı karoda kalma. Motorun çarpışma payı sayılmaz (moveBody): yatay çarpışma gövdenin üst/alt 1 px'ini, düşey çarpışma sol/sağ 0,5 px'ini
// yok sayar; ör. tavan basamağının altından yatay atılma başı 1 px'ten az tavana sokar (mevcut davranış, bu odaya özgü değil).
const gom = (W, b) => { let n = 0; for (let ty = Math.floor((b.y + 1) / TS); ty <= Math.floor((b.y + b.h - 1) / TS); ty++) for (let tx = Math.floor((b.x + .5) / TS); tx <= Math.floor((b.x + b.w - .5) / TS); tx++) if (sol(T(W, tx, ty))) n++; return n; };
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const TUSLAR = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
const tusBirak = W => { for (const k of TUSLAR) W.keys[k] = false; for (const k in W.pressed) delete W.pressed[k]; };
// belirlenimci rastgele (bot kararları; oyunun Math.random'ını tüketmez)
function rastgele(t) { let a = t | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

function senaryo(ad, f) {
  if (SADECE && !ad.includes(SADECE)) return;
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}

// odanın ölçüleri: blok (B0..B1, üst yüzey satırı rf), kapı sütunu gc, kanca, basamak (kapının ötesinde, geri dönüş için)
function oda(W) {
  const L = W.L, g = L.cg;
  if (!g) throw new Error(`${W.S.stage}. bölümde tırmanış odası yok (L.cg boş)`);
  if (!g.hk) throw new Error('tırmanış odasının kancası yok (L.cg.hk)');
  const c0 = g.x0 / TS, gc = g.gc;
  let rf = 3; while (rf < 17 && T(W, gc, rf) !== 1) rf++;
  let B0 = c0; while (B0 < c0 + 36 && T(W, B0, rf) !== 1) B0++;
  let B1 = B0; while (T(W, B1 + 1, rf) === 1) B1++;
  let D0 = B0; while (T(W, D0 - 1, rf) === 2) D0--;
  const kolon = []; for (let r = 0; r < 17; r++) kolon.push(L.t[r * L.cols + gc]);
  return { g, hk: g.hk, c0, x0: g.x0, x1: g.x0 + 36 * TS, gc, rf, fy: rf * TS, B0, B1, D0, dudak: D0 * TS, duvar: B0 * TS, bsag: (B1 + 1) * TS, k0: gc * TS, k1: (gc + 1) * TS, kolon };
}
const kapiSay = (W, o) => { let n = 0; for (let r = 0; r < 17; r++) if (W.L.t[r * W.L.cols + o.gc] === 4) n++; return n; };
const kapiKapat = (W, o) => { for (let r = 0; r < 17; r++) W.L.t[r * W.L.cols + o.gc] = o.kolon[r]; o.g.open = false; };
const ote = (o, b) => cen(b).x > o.k1;

function yeni(st, tohum = TOHUM) {
  const y = oyunuYukle({ dosya: DOSYA, tohum, ses: false });
  const W = y.W, log = [];
  // ekrana yazılan metinler: y.fırlatEtiketi() bir kare çizer, `S fırlat` etiketi çizildi mi döndürür
  const ctx = y.sb.document.querySelector('#c').getContext('2d'); ctx.fillText = t => { log.push(String(t)); };
  y.firlatEtiketi = () => { log.length = 0; W.draw(); return log.some(t => /^\S+ fırlat$/.test(t)); };
  bolumBaslat(W, st); W.E.length = 0;
  for (const a of W.L.arenas) a.done = true;
  for (let s = 1; s <= 6; s++) W.P.unl[s] = 1;
  const o = oda(W); o.yer = yerBolge(st, tohum);
  return { ...y, o };
}
// yerden (zıplamadan) fırlatışla kancaya tutunulan duruş bölgesi: Liam'ın ortasının kancaya göre dx aralığı (2 px adım).
// Ayrı bir yüklemede ölçülür, bölüm başına önbellekte. Her konumda S etiketi (fillText) ve ek tuşsuz çekilişin sonucu da yazılır.
const YER = new Map();
function yerBolge(st, tohum = TOHUM) {
  const an = st + '/' + tohum; if (YER.has(an)) return YER.get(an);
  const y = oyunuYukle({ dosya: DOSYA, tohum, ses: false }), W = y.W, log = [];
  const ctx = y.sb.document.querySelector('#c').getContext('2d'); ctx.fillText = t => { log.push(String(t)); };
  bolumBaslat(W, st); W.E.length = 0; for (const a of W.L.arenas) a.done = true; W.S.say = null; W.S.sayQ = []; W.S.cardT = 0;
  const o = oda(W), P = W.P, K = W.Kr, sat = [];
  for (let dx = -200; dx <= 0; dx += 2) {
    const px = o.hk.x + dx - P.w / 2; if (px + P.w > o.duvar - 1) break;
    yerlestir(W, px, ZEMIN); W.pressed.KeyS = true; adimD(W, 2); if (!P.carry) continue;
    W.S.say = null; W.S.sayQ = []; log.length = 0; W.draw(); const etiket = log.some(t => /^\S+ fırlat$/.test(t));
    W.pressed.KeyS = true; let tut = false;
    for (let i = 0; i < 90; i++) { adimD(W); if (K.anchor === o.hk) { tut = true; break; } if (!K.thrown) break; }
    let ust = null;
    if (tut) { adimD(W, 8); if (K.anchor) { W.pressed.Space = true; adimD(W); bekle(W, () => !P.hpull && P.onGround, 180); ust = ustte(W, o); } }
    sat.push({ dx, etiket, tut, ust });
  }
  const t = sat.filter(r => r.tut), r = { sat, min: t.length ? t[0].dx : null, max: t.length ? t[t.length - 1].dx : null };
  r.orta = t.length ? Math.round((r.min + r.max) / 4) * 2 : -56;
  r.surekli = t.length && t.length === (r.max - r.min) / 2 + 1;
  YER.set(an, r); return r;
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
function yerlestir(W, px, ayak, kx, kayak) {
  const { P, Kr } = W;
  P.x = px; P.y = ayak - P.h - .01; P.vx = P.vy = 0; P.face = 1; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null; P.pull = null; P.pullBuf = 0; P.atk = null; P.combo = 0; P.comboT = 0; P.hurtT = 0; P.wallLock = 0; P.jumpBuf = 0; P.qBuf = 0; P.dashT = 0; P.spinT = 0; P.harvT = 0; P.beamT = 0; P.inv = 1;
  Kr.x = kx === undefined ? px - 2 : kx; Kr.y = (kayak === undefined ? ayak : kayak) - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.stuck = 0; Kr.inv = 1;
  for (const h of W.L.hooks) h.cd = 0;
  P.carry = false; W.S.hitstop = 0; W.S.lc = null; tusBirak(W); doldur(W); adim(W, 3); W.S.hitstop = 0;
}
const adimD = (W, n = 1) => { for (let i = 0; i < n; i++) { doldur(W); adim(W); } };
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); doldur(W); adim(W); } return kosul() ? sinir : -1; }
// üst zemin: blok üstü ve kancanın altındaki tek yönlü dudak (blokla aynı yükseklikte)
const ustte = (W, o) => W.P.onGround && Math.abs(W.P.y + W.P.h - o.fy) < 1 && W.P.x + W.P.w > o.dudak && W.P.x < o.bsag;
const altta = (W, o) => W.P.onGround && W.P.y + W.P.h > ZEMIN - 1 && W.P.x + W.P.w <= o.duvar + 1 && W.P.x > o.x0 - 4 * TS;

// ---------- oyuncu botu: kancaya tırmanma ----------
// Liam blok solunda zeminde, Lora sırtta. Kancanın dx soluna yürür; jt < 0 ise yerden (zıplamadan) fırlatır, değilse zıplar ve jt. karede
// fırlatır; fırlatmadan bek kare sonra Boşluk'a basar
// (Lora henüz tutunmadıysa oyun basışı 0,4 sn saklar: pullBuf). tus: Boşluk'tan sonra basılı yön tuşları ([] = ek tuşsuz). Dönen: {tut, cek, ust}
function kancaTirman(W, o, dx = o.yer.orta, jt = -1, bek = 12, tus = ['ArrowRight']) {
  const P = W.P, K = W.Kr, hk = o.hk, hedef = hk.x + dx, f = Math.max(jt, 0);
  bekle(W, () => Math.abs(cen(P).x - hedef) < 3, 240, () => { W.keys.ArrowRight = cen(P).x < hedef; W.keys.ArrowLeft = cen(P).x > hedef; });
  W.keys.ArrowRight = W.keys.ArrowLeft = false; adimD(W, 4);
  bekle(W, () => P.cd[4] <= 0, 400); // Boşluk beklemesi dolsun
  if (P.face < 0) { W.keys.ArrowRight = true; adimD(W); W.keys.ArrowRight = false; adimD(W, 2); }
  if (!P.carry) return { tut: false, cek: false, ust: false, neden: 'sırtta değil' };
  if (jt >= 0) W.pressed.ArrowUp = true; let tut = false, cek = false;
  for (let i = 0; i < 200; i++) {
    W.keys.ArrowUp = jt >= 0 && i < 30;
    if (i === f) W.pressed.KeyS = true;
    if (i === f + bek) { W.pressed.Space = true; for (const k of tus) W.keys[k] = true; }
    adimD(W);
    if (K.anchor === hk) tut = true;
    if (P.hpull) cek = true;
    if (cek && !P.hpull && P.onGround) break;
    if (!cek && i > f + bek + 30 && P.onGround) break;
  }
  for (const k of tus) W.keys[k] = false; W.keys.ArrowUp = false;
  bekle(W, () => P.onGround, 90);
  return { tut, cek, ust: ustte(W, o), neden: tut ? (cek ? '' : 'Boşluk öncesi koptu') : '' };
}
// Lora'yı yanına alıp sırtlar (Boşluk ile çekiş; yetişmezse ona yürür)
function lorayiAl(W, yuru = true) {
  const P = W.P, K = W.Kr;
  for (let d = 0; d < 6 && !P.carry; d++) {
    const uz = Math.hypot(cen(K).x - cen(P).x, cen(K).y - cen(P).y);
    if (uz > 34 && P.onGround && !K.anchor) { W.pressed.Space = true; adimD(W); bekle(W, () => !K.pull && !P.pull, 200); adimD(W, 4); }
    else if (K.anchor) { W.pressed.KeyS = true; adimD(W); bekle(W, () => K.onGround, 120); }
    const uz2 = Math.hypot(cen(K).x - cen(P).x, cen(K).y - cen(P).y);
    if (uz2 > 34 && yuru) { bekle(W, () => Math.hypot(cen(K).x - cen(P).x, cen(K).y - cen(P).y) <= 30 || !P.onGround, 120, () => { const r = cen(K).x > cen(P).x; W.keys.ArrowRight = r; W.keys.ArrowLeft = !r; }); W.keys.ArrowRight = W.keys.ArrowLeft = false; bekle(W, () => P.onGround, 90); }
    if (P.cd[5] > 0) adimD(W, Math.ceil(P.cd[5] * 60) + 1);
    W.pressed.KeyS = true; adimD(W, 2);
  }
  return P.carry;
}
// kapının ötesinde zeminde: bloğun sağ yüzüne yürüyüp üstüne zıplar (blok tek zıplamayla aşılır)
function ottenDon(W, o) {
  const P = W.P, hx = o.bsag + 28;
  bekle(W, () => Math.abs(cen(P).x - hx) < 3, 300, () => { W.keys.ArrowRight = cen(P).x < hx; W.keys.ArrowLeft = cen(P).x > hx; });
  W.keys.ArrowRight = W.keys.ArrowLeft = false; adimD(W, 4);
  W.pressed.ArrowUp = true;
  for (let i = 0; i < 90; i++) { W.keys.ArrowUp = i < 30; W.keys.ArrowLeft = i > 2 && !(P.onGround && i > 10); adimD(W); if (i > 10 && P.onGround) break; }
  tusBirak(W); bekle(W, () => P.onGround, 60);
  return ustte(W, o);
}
// iki karakteri kapının ötesine geçirmeye çalışır; başarıda geçen kare, yoksa -1
function oyuncuGecir(W, o, sinir = 40 * 60, iz = []) {
  const P = W.P, K = W.Kr, bas = W.S.time;
  const sure = () => (W.S.time - bas) * 60;
  for (let tur = 0; tur < 40 && sure() < sinir; tur++) {
    if (process.env.TIR_IZ) iz.push(`[${Math.round(sure())} P ${cen(P).x.toFixed(0)},${(P.y + P.h).toFixed(0)} K ${cen(K).x.toFixed(0)},${(K.y + K.h).toFixed(0)}${P.carry ? ' sırt' : ''}${K.anchor ? ' asılı' : ''} açık ${o.g.open}]`);
    if (ote(o, P) && ote(o, K)) return Math.round(sure());
    if (altta(W, o)) {
      iz.push('alt');
      if (!P.carry && !lorayiAl(W)) { iz.push('Lora alınamadı'); adimD(W, 10); continue; }
      const r = kancaTirman(W, o); iz.push(r.ust ? 'tırmandı' : `tırmanamadı(${r.neden || (r.tut ? (r.cek ? 'iniş' : 'çekmedi') : 'tutmadı')} x${(cen(P).x - o.hk.x).toFixed(0)})`);
    } else if (ustte(W, o) && cen(P).x < o.k0) {
      iz.push('üst');
      if (!o.g.open) { bekle(W, () => altta(W, o), 240, () => { W.keys.ArrowLeft = true; }); W.keys.ArrowLeft = false; bekle(W, () => P.onGround, 60); continue; }
      // Lora kancada asılıysa yürüyüp kabloyla kopar; değilse çekip sırtla (bloktan inmeden)
      if (K.anchor) { bekle(W, () => !K.anchor, 240, () => { W.keys.ArrowRight = cen(P).x < o.k0 - 8; }); W.keys.ArrowRight = false; bekle(W, () => K.onGround || K.carried, 120); }
      if (!P.carry && !ote(o, K) && !lorayiAl(W, false)) { iz.push('Lora alınamadı'); if (!lorayiAl(W)) adimD(W, 10); continue; }
      bekle(W, () => cen(P).x > o.k1 + 40, 300, () => { W.keys.ArrowRight = true; }); W.keys.ArrowRight = false; bekle(W, () => P.onGround, 120);
    } else if (ote(o, P)) {
      iz.push('öte');
      if (ote(o, K)) continue;
      if (ustte(W, o)) { bekle(W, () => cen(P).x < o.k0 - 20, 240, () => { W.keys.ArrowLeft = true; }); W.keys.ArrowLeft = false; adimD(W, 4); continue; }
      // önce yerinden çek; olmazsa bloğun üstüne dön
      if (P.onGround && !P.carry) { W.pressed.Space = true; adimD(W); bekle(W, () => !K.pull && !P.pull, 200); adimD(W, 4); if (Math.hypot(cen(K).x - cen(P).x, cen(K).y - cen(P).y) <= 34) { W.pressed.KeyS = true; adimD(W, 2); continue; } }
      if (!ottenDon(W, o)) { iz.push('bloğa dönülemedi'); adimD(W, 10); }
    } else {
      // arada (havada, blok solunda yüksekte vb.): yere inmesini bekle; olmazsa sola yürü
      iz.push('ara');
      if (bekle(W, () => P.onGround, 120) < 0) { tusBirak(W); }
      if (!altta(W, o) && !ustte(W, o) && !ote(o, P)) bekle(W, () => altta(W, o) || ustte(W, o), 240, () => { W.keys.ArrowLeft = true; });
      W.keys.ArrowLeft = false;
    }
  }
  return ote(o, P) && ote(o, K) ? Math.round(sure()) : -1;
}

// ---------- 0. oda ----------
senaryo('oda: 2. bölümde vitrin ile çatal arasında, 3. ve 4. bölümde arenadan önce; yapı, düşman yok, tehlike yok', () => {
  const o_ = [];
  for (const st of [2, 3, 4]) for (const t of [1, 2, 3]) {
    const y = yeni(st, t), W = y.W, o = y.o, L = W.L, p = `bölüm ${st} tohum ${t}`;
    const a = L.arenas[0];
    if (!a || !(o.x1 <= a.x0)) o_.push(`${p}: oda arenadan önce değil`);
    if (st === 2) {
      const v = L.hints.find(h => h.id === 'showhook'), f = L.hints.find(h => h.id === 'showfork');
      if (!v || !f || !(v.x + 48 * TS === o.x0 && o.x1 === f.x)) /* G-076: vitrin odası 48 karo */ o_.push(`${p}: oda vitrin ile çatal arasında değil`);
      if (L.hooks.indexOf(o.hk) !== 1) o_.push(`${p}: tırmanış kancası kanca dizisinde 2. değil (vitrin kancası önce gelmeli)`);
    }
    if (o.kolon.slice(3, o.rf).some(v => v !== 4) || o.kolon.slice(0, 3).some(v => v !== 1)) o_.push(`${p}: kapı sütunu beklenen değil (${o.kolon.join('')})`);
    if (!(o.gc > o.B0 && o.gc < o.B1)) o_.push(`${p}: kapı blok üstünde değil`);
    for (let r = o.rf; r < 17; r++) for (let c = o.B0; c <= o.B1; c++) if (T(W, c, r) !== 1) o_.push(`${p}: blokta boşluk (sütun ${c - o.c0}, satır ${r})`);
    if (!(o.hk.x < o.duvar && o.hk.y < o.fy)) o_.push(`${p}: kanca blok kenarının ötesinde ve üst zeminin üstünde değil`);
    if (!(o.dudak <= o.hk.x - 8 && o.D0 < o.B0)) o_.push(`${p}: kancanın altında dudak (tek yönlü platform) yok`);
    const kh = (ZEMIN - o.hk.y) / TS;
    if (L.spawns.some(s => s.x >= o.x0 && s.x < o.x1)) o_.push(`${p}: odada düşman doğuyor`);
    for (let r = 0; r < L.rows; r++) for (let c = o.c0; c < o.c0 + 36; c++) if (T(W, c, r) === 3 || T(W, c, r) === 6) { o_.push(`${p}: odada asit/ızgara karosu`); r = 99; break; }
    if (L.hooks.filter(h => h.x >= o.x0 && h.x < o.x1).length !== 1) o_.push(`${p}: odada tek kanca yok`);
    // G-063 (ekip isteği): odada yalnız tırmanış ipucu (showclimb) var
    { const ih = L.hints.filter(h => h.x >= o.x0 && h.x < o.x1); if (ih.length !== 1 || ih[0].id !== 'showclimb' || ih[0].x !== o.x0) o_.push(`${p}: odada ipucu ${ih.map(h => h.id).join(',') || 'yok'} (yalnız showclimb, oda başında bekleniyordu)`); }
    if (L.lamps.filter(l => l.x >= o.x0 && l.x < o.x1).length < 2) o_.push(`${p}: odada lamba yok`);
    if (o.g.open || kapiSay(W, o) !== o.rf - 3) o_.push(`${p}: kapı başta açık`);
    if (st === 2 && t === 1) bilgi.push(`oda (bölüm 2): sütun ${o.c0}..${o.c0 + 35}; blok sütun ${o.B0 - o.c0}..${o.B1 - o.c0}, dudak sütun ${o.D0 - o.c0}..${o.B0 - 1 - o.c0}, üst zemin satır ${o.rf} (zeminden ${ZEMIN - o.fy} px); kapı sütun ${o.gc - o.c0} satır 3..${o.rf - 1}; kanca sütun ${(o.hk.x - 8) / TS - o.c0} satır ${(o.hk.y - 8) / TS} (zeminden ${kh} karo, blok kenarından ${o.duvar - o.hk.x} px solda); lamba ${L.lamps.filter(l => l.x >= o.x0 && l.x < o.x1).length}`);
    if (t === 1) bilgi.push(`bölüm ${st}: oda x ${o.x0}..${o.x1} (sütun ${o.c0}..${o.c0 + 35}), arena x ${a.x0}`);
    if (y.hatalar.length) o_.push(`${p}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o_ };
});
senaryo('1. ve 5. bölüm: tırmanış odası yok, bölüm genişliği değişmedi', () => {
  const o_ = [];
  for (const [st, gen] of [[1, 142], [5, 170]]) for (const t of [1, 2]) {
    const y = oyunuYukle({ dosya: DOSYA, tohum: t, ses: false }); bolumBaslat(y.W, st);
    if (y.W.L.cg) o_.push(`bölüm ${st}: L.cg dolu`);
    if (y.W.L.cols !== gen) o_.push(`bölüm ${st}: genişlik ${y.W.L.cols} (${gen} bekleniyordu)`);
  }
  return { hatalar: [], sorun: o_ };
});

// ---------- yerden tutunma (düzeltme turu a) ----------
// Bloğun önünde zeminde duran Liam zıplamadan S ile fırlatır: tutunulan konumlar en az 3 karo (48 px) genişlikte kesintisiz bir bölge;
// bölgenin her konumunda `S fırlat` etiketi çizilir (bölge dışında çizilmez); her tutunmada ek tuşsuz çekiliş üst zeminde biter.
senaryo('yerden tutunma: duruş bölgesi en az 3 karo, etiket görünür, ek tuşsuz çekiliş üst zeminde biter (bölüm 2, 3, 4)', () => {
  const o_ = [];
  for (const st of [2, 3, 4]) {
    const r = yerBolge(st), t = r.sat.filter(x => x.tut);
    if (!t.length) { o_.push(`bölüm ${st}: yerden hiçbir konumdan tutunulmadı`); continue; }
    const gen = r.max - r.min + 2;
    if (!r.surekli) o_.push(`bölüm ${st}: duruş bölgesi kesintili`);
    if (gen < 48) o_.push(`bölüm ${st}: duruş bölgesi ${gen} px (< 48)`);
    const etiketsiz = t.filter(x => !x.etiket).map(x => x.dx), yanlis = r.sat.filter(x => !x.tut && x.etiket).map(x => x.dx);
    if (etiketsiz.length) o_.push(`bölüm ${st}: tutunulan ${etiketsiz.length} konumda S fırlat etiketi yok (dx ${etiketsiz.join(',')})`);
    if (yanlis.length) o_.push(`bölüm ${st}: tutunulmayan ${yanlis.length} konumda etiket çizildi (dx ${yanlis.join(',')})`);
    const dus = t.filter(x => x.ust === false).map(x => x.dx), kop = t.filter(x => x.ust === null).length;
    if (dus.length) o_.push(`bölüm ${st}: ek tuşsuz çekiliş ${dus.length} konumda üst zeminde bitmedi (dx ${dus.join(',')})`);
    bilgi.push(`bölüm ${st}: yerden duruş bölgesi dx ${r.min}..${r.max} (${gen} px, ${(gen / TS).toFixed(1)} karo), etiket ${t.length - etiketsiz.length}/${t.length}, ek tuşsuz iniş ${t.length - dus.length - kop}/${t.length - kop}${kop ? `, Boşluk öncesi kopma ${kop}` : ''}`);
  }
  return { hatalar: [], sorun: o_ };
});

// ---------- 1. kancaya tutunmadan geçiş yok ----------
// Rastgele bot: blok üstünde (Q zinciri ya da duvar zıplamasıyla çıkmış sayılır) ya da altta başlar; Lora yanında, sırtında, altta ya da
// üstte. Her karede rastgele yön, zıplama, Q, atılma, topaç, mermi, hasat, S (al/fırlat), Boşluk; bazen maxAir 2. Bütün yetenekler açık.
// Lora tırmanış kancasına tutunursa (kapı açılır) deneme "tutundu" sayılır ve kapı yeniden kapatılır. Geçiş: kapı kapalıyken Liam ya da
// Lora'nın ortası kapı sütununun ötesinde. K-016: her karede Liam ve Lora katı karoda mı bakılır (taşınan Lora sırttadır, sayılmaz).
for (const st of [2, 3, 4]) senaryo(`bölüm ${st}: kancaya tutunmadan kapıdan geçilmez (${DENEME} rastgele deneme)`, () => {
  const y = yeni(st), W = y.W, o = y.o, P = W.P, K = W.Kr, r = rastgele(TOHUM * 977 + st), o_ = [];
  const say = { tut: 0, gecis: 0, gom: 0, kur: {} };
  const ustX = () => o.duvar + r() * (o.k0 - o.duvar - P.w - 2), altX = () => o.x0 + 8 + r() * (o.duvar - o.x0 - P.w - 16);
  for (let d = 0; d < DENEME; d++) {
    kapiKapat(W, o);
    const kur = Math.floor(r() * 6); say.kur[kur] = (say.kur[kur] || 0) + 1;
    if (kur === 0) { const x = altX(); yerlestir(W, x, ZEMIN); }
    else if (kur === 1) { const x = ustX(); yerlestir(W, x, o.fy); }
    else if (kur === 2) { const x = ustX(); yerlestir(W, x, o.fy, o.duvar - 20 - r() * 60, ZEMIN); }
    else if (kur === 3) { const x = altX(); yerlestir(W, x, ZEMIN, ustX(), o.fy); }
    else if (kur === 4) { const x = ustX(); yerlestir(W, x, o.fy); W.pressed.KeyS = true; adimD(W, 2); }
    else { const x = o.k0 - P.w - 1 - r() * 24; yerlestir(W, x, o.fy, x - 4, o.fy); }
    P.maxAir = r() < .3 ? 2 : 1;
    const h = { L: r() < .3, R: r() < .6, U: false };
    let bitti = false;
    for (let i = 0; i < 180 && !bitti; i++) {
      if (r() < .08) h.L = r() < .35; if (r() < .08) h.R = r() < .65; if (r() < .1) h.U = r() < .5;
      W.keys.ArrowLeft = h.L; W.keys.ArrowRight = h.R; W.keys.ArrowUp = h.U;
      if (r() < .07) W.pressed.ArrowUp = true; if (r() < .08) W.pressed.KeyQ = true; if (r() < .025) W.pressed.KeyE = true;
      if (r() < .02) W.pressed.KeyR = true; if (r() < .02) W.pressed.KeyW = true; if (r() < .04) W.pressed.KeyS = true;
      if (r() < .035) W.pressed.Space = true; if (r() < .01) W.pressed.KeyA = true; if (r() < .01) W.pressed.ArrowDown = true;
      doldur(W); W.E.length = 0; adim(W);
      if (o.g.open || K.anchor === o.hk) { say.tut++; bitti = true; break; }
      if (ote(o, P) || ote(o, K)) { say.gecis++; if (say.gecis <= 3) o_.push(`deneme ${d} (kurulum ${kur}) kare ${i}: ${ote(o, P) ? 'Liam' : 'Lora'} kapı kapalıyken ötesine geçti (Liam x ${P.x.toFixed(0)}, Lora x ${K.x.toFixed(0)}, kapı ${o.k0}..${o.k1})`); bitti = true; break; }
      if (gom(W, P) || gom(W, K) && !K.carried) { say.gom++; bitti = true; if (say.gom <= 12) o_.push(`deneme ${d} kare ${i}: ${gom(W, P) ? 'Liam' : 'Lora'} katı karoda (Liam ${P.x.toFixed(1)},${P.y.toFixed(1)}; Lora ${K.x.toFixed(1)},${K.y.toFixed(1)} karo ${(() => { const b = gom(W, P) ? P : K, l = []; for (let ty = Math.floor((b.y + 1) / TS); ty <= Math.floor((b.y + b.h - 1) / TS); ty++) for (let tx = Math.floor((b.x + .5) / TS); tx <= Math.floor((b.x + b.w - .5) / TS); tx++) if (sol(T(W, tx, ty))) l.push(`${tx - o.c0}/${ty}=${T(W, tx, ty)}`); return l.join(' '); })()} durum ${['carried', 'pull', 'thrown', 'spin', 'anchor'].filter(k => K[k]).join(',') || '-'}${K.yank > 0 ? ' yank' : ''}${P.spinT > 0 ? ' P.spin' : ''}${P.hpull ? ' P.hpull' : ''})`); }
    }
    tusBirak(W); P.maxAir = 1;
    if (W.S.mode !== 'play') { o_.push(`deneme ${d}: mod ${W.S.mode}`); break; }
  }
  const dd = durumDenetle(W); if (dd.length) o_.push(dd.join('; '));
  bilgi.push(`bölüm ${st}: ${DENEME} rastgele deneme (kurulumlar ${Object.values(say.kur).join('/')}), geçiş ${say.gecis}, kancaya tutunup kapıyı açan ${say.tut}, katı karoda kalma ${say.gom}`);
  return { hatalar: y.hatalar, sorun: o_ };
});
// hedefli yollar: Lora'yı kapıya fırlatmak, topaçla savurmak, kapının dibinden Boşluk ile çekmek, duvar zıplamasıyla kapının üstünü denemek
senaryo('hedefli yollar: fırlatma, topaç, çekiş, kapıya yapışık zıplama kapıyı geçmez', () => {
  const y = yeni(2), W = y.W, o = y.o, P = W.P, K = W.Kr, o_ = [], kayit = [];
  const izle = (ad, n) => { for (let i = 0; i < n; i++) { doldur(W); adim(W); if (o.g.open) { kayit.push(`${ad}: kapı açıldı (tutundu)`); return; } if (ote(o, P) || ote(o, K)) { o_.push(`${ad}: ${ote(o, P) ? 'Liam' : 'Lora'} kapıyı geçti`); return; } if (gom(W, P) || gom(W, K)) { o_.push(`${ad}: katı karoda kalma`); return; } } };
  for (let dx = 0; dx < 80; dx += 8) { kapiKapat(W, o); yerlestir(W, o.k0 - P.w - 1 - dx, o.fy); W.pressed.KeyS = true; adimD(W, 12); W.pressed.KeyS = true; izle(`sırttan kapıya fırlatma (kapıya ${dx} px)`, 120); tusBirak(W); }
  for (let dx = 0; dx < 80; dx += 8) { kapiKapat(W, o); yerlestir(W, o.k0 - P.w - 1 - dx, o.fy); W.pressed.KeyS = true; adimD(W, 8); W.pressed.ArrowUp = true; W.keys.ArrowUp = true; adimD(W, 10); W.pressed.KeyS = true; izle(`zıplayıp kapıya fırlatma (kapıya ${dx} px)`, 120); tusBirak(W); }
  for (let f = 6; f < 40; f += 4) { kapiKapat(W, o); yerlestir(W, o.k0 - P.w - 20, o.fy, o.k0 - P.w - 40); W.pressed.KeyR = true; adimD(W, f); W.keys.ArrowRight = true; W.pressed.KeyS = true; izle(`topaç ${f}. kare fırlatma`, 120); tusBirak(W); }
  for (let f = 0; f < 60; f += 6) { kapiKapat(W, o); yerlestir(W, o.k0 - P.w - 2, o.fy, o.k0 - K.w - 1); W.keys.ArrowRight = true; W.pressed.ArrowUp = true; W.keys.ArrowUp = true; for (let i = 0; i < 160; i++) { if (i % 18 === f % 18) W.pressed.ArrowUp = true; if (i % 9 === 0) W.pressed.KeyQ = true; doldur(W); adim(W); if (ote(o, P) || ote(o, K)) { o_.push('kapıya yapışık zıplama/Q zinciri kapıyı geçti'); break; } } tusBirak(W); }
  for (const kx of [o.duvar - 40, o.x0 + 40]) { kapiKapat(W, o); yerlestir(W, o.k0 - P.w - 2, o.fy, kx, ZEMIN); W.keys.ArrowRight = true; adimD(W, 30); W.pressed.Space = true; izle(`Lora altta (x ${kx}), Liam kapıda sağa basarken çekiş`, 200); tusBirak(W); }
  bilgi.push(`hedefli yollar: ${kayit.length ? kayit.join('; ') : 'hiçbiri kancaya tutunmadı'}`);
  return { hatalar: y.hatalar, sorun: o_ };
});

// ---------- 2. tutununca kapı açık kalır ----------
function tutunmusKur(st, tohum) {
  const y = yeni(st, tohum), W = y.W, o = y.o;
  yerlestir(W, o.hk.x + o.yer.orta - W.P.w / 2, ZEMIN); W.pressed.KeyS = true; adimD(W, 2);
  if (!W.P.carry) throw new Error('kurulum: Lora sırta alınamadı');
  let tut = false; W.pressed.KeyS = true;
  for (let i = 0; i < 110; i++) { adimD(W); if (W.Kr.anchor === o.hk) { tut = true; break; } }
  tusBirak(W);
  if (!tut) throw new Error('kurulum: Lora tırmanış kancasına tutunmadı');
  return y;
}
for (const st of [2, 3, 4]) senaryo(`bölüm ${st}: Lora tutununca kapı açılır ve açık kalır (S, kablo, Boşluk ile çekiliş, hasar)`, () => {
  const o_ = [];
  const yollar = [
    ['S ile bırakma', W => { W.pressed.KeyS = true; adimD(W); }],
    ['kablo gerilmesi (Liam zıplayıp uzaklaşır)', W => { bekle(W, () => !W.Kr.anchor, 200, i => { W.keys.ArrowLeft = true; W.keys.ArrowUp = true; if (i % 30 === 0) W.pressed.ArrowUp = true; }); tusBirak(W); }],
    ['Boşluk ile çekiliş, sonra S', W => { bekle(W, () => W.P.onGround, 90); W.pressed.Space = true; adimD(W); bekle(W, () => !W.P.hpull, 90); adimD(W, 20); W.pressed.KeyS = true; adimD(W); }],
    ['Lora hasar alır', W => { W.Kr.inv = 0; W.hurtLora(5, W.Kr.x); }],
  ];
  for (const [ad, f] of yollar) {
    const y = tutunmusKur(st), W = y.W, o = y.o, P = W.P;
    if (!o.g.open) o_.push(`${ad}: tutununca L.cg.open false`);
    if (kapiSay(W, o)) o_.push(`${ad}: tutununca kapı karosu kaldı (${kapiSay(W, o)})`);
    f(W);
    if (W.Kr.anchor) o_.push(`${ad}: kurulum: Lora bırakmadı`);
    adimD(W, 180);
    if (!o.g.open || kapiSay(W, o)) o_.push(`${ad}: bıraktıktan 3 sn sonra kapı kapalı (open ${o.g.open}, karo ${kapiSay(W, o)})`);
    // açık kapıdan yürüyerek geçilir
    yerlestir(W, o.k0 - P.w - 30, o.fy);
    if (bekle(W, () => cen(P).x > o.k1 + 20, 180, () => { W.keys.ArrowRight = true; }) < 0) o_.push(`${ad}: açık kapıdan yürüyerek geçilemedi`);
    tusBirak(W);
    if (y.hatalar.length) o_.push(`${ad}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o_ };
});

// ---------- 3. kilit yok ----------
// Kapı açık ya da kapalı başlar; Lora ve Liam şu yerlerde: alt (blok solu, zemin), üst (blok üstü, kapının berisi), asılı (Lora kancada),
// öte (kapının ötesi, zemin). Oyuncu botu Lora'yı çekip sırtlar, kancayla tırmanır, gerekirse basamaktan bloğa döner.
senaryo('kilit yok: Lora ve Liam her birleşimde kapının ötesine geçer (bölüm 2, 3, 4)', () => {
  const o_ = [], ozet = [];
  const yerler = { alt: o => [o.x0 + 6 * TS, ZEMIN], uzakAlt: o => [o.x0 + 2 * TS, ZEMIN], ust: o => [o.duvar + 2 * TS, o.fy], kapida: o => [o.k0 - 14 - 2, o.fy], ote: o => [o.bsag + 3 * TS, ZEMIN], oteUst: o => [o.k1 + 2 * TS, o.fy] };
  const durumlar = [];
  for (const acik of [0, 1]) for (const li of ['alt', 'ust', 'kapida']) for (const lo of ['alt', 'uzakAlt', 'ust', 'asili']) durumlar.push({ acik, li, lo });
  for (const lo of ['alt', 'uzakAlt', 'ust', 'asili']) durumlar.push({ acik: 1, li: 'ote', lo }, { acik: 1, li: 'oteUst', lo });
  for (const st of [2, 3, 4]) {
    let n = 0, ok = 0;
    for (const d of durumlar) {
      n++;
      const y = d.acik || d.lo === 'asili' ? tutunmusKur(st) : yeni(st), W = y.W, o = y.o, P = W.P, K = W.Kr;
      if (!d.acik) kapiKapat(W, o);
      const [px, pa] = yerler[d.li](o);
      if (d.lo === 'asili') { const kx = K.x, ky = K.y; yerlestir(W, px, pa); K.x = kx; K.y = ky; K.anchor = o.hk; adimD(W, 2); if (!d.acik) kapiKapat(W, o); }
      else { const [kx, ka] = yerler[d.lo](o); yerlestir(W, px, pa, kx, ka); }
      if (d.lo === 'asili' && !K.anchor) { o_.push(`bölüm ${st} ${JSON.stringify(d)}: kurulum: Lora asılı değil`); continue; }
      const iz = [], n0 = oyuncuGecir(W, o, 40 * 60, iz);
      if (n0 < 0) o_.push(`bölüm ${st} kapı ${d.acik ? 'açık' : 'kapalı'}, Liam ${d.li}, Lora ${d.lo}: 40 sn içinde ikisi kapının ötesine geçemedi (Liam x ${P.x.toFixed(0)} ayak ${(P.y + P.h).toFixed(0)}, Lora x ${K.x.toFixed(0)} y ${K.y.toFixed(0)}; iz ${iz.slice(-8).join('>')})`);
      else ok++;
      if (gom(W, P) || gom(W, K)) o_.push(`bölüm ${st} ${JSON.stringify(d)}: sonunda katı karoda kalma`);
      if (y.hatalar.length) o_.push(`bölüm ${st} ${JSON.stringify(d)}: console.error ${y.hatalar[0].split('\n')[0]}`);
    }
    ozet.push(`bölüm ${st} ${ok}/${n}`);
  }
  bilgi.push(`kilit: ${ozet.join(', ')} birleşimde ikisi de kapının ötesinde`);
  return { hatalar: [], sorun: o_ };
});

// ---------- 4. özensiz bot ----------
// Yerden fırlatış: Liam Lora sırtta soldan yürüyerek gelir; `S fırlat` etiketi göründükten 0..0,3 sn (0..18 kare) sonra, yürürken S'ye basar
// ve durur; fırlatmadan 12 kare (±9 kare) sonra Boşluk'a basar, çekiliş boyunca hiçbir tuşa basmaz. 20 deneme.
// Ölçüt: 20/20 tutunma; çekilişlerin 20'de en az 19'u üst zeminde biter; inişten sonra açık kapıdan yürüyerek geçilir.
// Boşluk'tan önce kopan denemeler ayrı sayılır; ölçüt kopmalar dahil (payda 20) de yazılır.
for (const st of [2, 3, 4]) senaryo(`bölüm ${st}: özensiz bot yerden fırlatışla 20/20 tutunur, çekiliş ek tuşsuz üst zeminde biter`, () => {
  const y = yeni(st), W = y.W, o = y.o, P = W.P, K = W.Kr, r = rastgele(TOHUM * 131 + st), o_ = [];
  let tut = 0, cek = 0, ust = 0, gec = 0, kop = 0, sagCek = 0, sagUst = 0;
  const dusen = [], kacan = [];
  const dene = (tus) => {
    kapiKapat(W, o);
    const gec = Math.floor(r() * 19), bek = 12 + Math.round((r() * 2 - 1) * 9);
    yerlestir(W, o.hk.x + o.yer.min - 120 - P.w / 2, ZEMIN); W.pressed.KeyS = true; adimD(W, 2);
    if (!P.carry) throw new Error('kurulum: Lora sırta alınamadı');
    if (bekle(W, () => y.firlatEtiketi(), 300, () => { W.keys.ArrowRight = true; }) < 0) throw new Error('kurulum: yürürken S fırlat etiketi görünmedi');
    W.keys.ArrowRight = true; adimD(W, gec); const sx = Math.round(cen(P).x - o.hk.x);
    W.pressed.KeyS = true; adimD(W); W.keys.ArrowRight = false;
    let t = false, c = false;
    for (let i = 1; i < 200; i++) {
      if (i === bek) { W.pressed.Space = true; for (const k of tus) W.keys[k] = true; }
      adimD(W); if (K.anchor === o.hk) t = true; if (P.hpull) c = true;
      if (c && !P.hpull && P.onGround) break; if (!c && i > bek + 30 && P.onGround) break;
    }
    for (const k of tus) W.keys[k] = false;
    return { t, c, u: ustte(W, o), ad: `etiketten ${gec} kare sonra dx ${sx} bek ${bek}` };
  };
  for (let n = 0; n < 20; n++) {
    const s = dene([]);
    if (!s.t) { kacan.push(s.ad); continue; }
    tut++; if (!o.g.open) o_.push(`deneme ${n}: tutundu ama kapı açılmadı`);
    if (!s.c) { kop++; continue; }
    cek++; if (s.u) ust++; else dusen.push(s.ad);
    if (s.u && bekle(W, () => cen(P).x > o.k1 + 20, 240, () => { W.keys.ArrowRight = true; }) >= 0) gec++;
    tusBirak(W);
  }
  for (let i = 0; i < 20; i++) { const s = dene(['ArrowRight']); if (s.c) { sagCek++; if (s.u) sagUst++; } tusBirak(W); }
  if (tut < 20) o_.push(`${20 - tut}/20 yerden fırlatış tutunmadı (${kacan.join(', ')})`);
  if (cek < 10) o_.push(`yalnız ${cek}/20 çekiliş oldu (Lora ${kop} kez Boşluk'tan önce koptu), ölçüm anlamsız`);
  if (ust * 20 < cek * 19) o_.push(`ek tuşsuz çekilişlerin ${ust}/${cek} kadarı üst zeminde bitti (20'de 19 bekleniyordu; düşenler ${dusen.join(', ')})`);
  if (gec < ust) o_.push(`üst zemine inen ${ust} çekilişin ${gec} kadarında açık kapıdan geçildi`);
  bilgi.push(`bölüm ${st}: özensiz bot (yerden, etiketten 0-0,3 sn sonra yürürken S) tutunma ${tut}/20; Boşluk'tan önce kopma ${kop}; ek tuşsuz iniş ${ust}/${cek} çekiliş (kopmalar dahil ${ust}/20)${dusen.length ? ' (düşen: ' + dusen.join(', ') + ')' : ''}; kapıdan geçiş ${gec}; → basılı ${sagUst}/${sagCek}`);
  return { hatalar: y.hatalar, sorun: o_ };
});

// ---------- 5. öbür kancalar kapıyı açmaz ----------
senaryo('vitrin ve çatal kancaları tırmanış kapısını açmaz', () => {
  const o_ = [];
  const y = yeni(2), W = y.W, o = y.o, K = W.Kr;
  const diger = W.L.hooks.filter(h => h !== o.hk);
  if (diger.length < 3) o_.push(`kurulum: 2. bölümde ${diger.length} başka kanca (vitrin + çatal 2 bekleniyordu)`);
  // vitrin: gerçek fırlatma (yerden, kanca x-40)
  const v = diger[0]; yerlestir(W, v.x - 40, ZEMIN); W.pressed.KeyS = true; adimD(W, 11); W.pressed.KeyS = true;
  if (bekle(W, () => K.anchor === v, 120) < 0) o_.push('kurulum: vitrin kancasına tutunulmadı');
  else if (o.g.open || kapiSay(W, o) !== o.rf - 3) o_.push('vitrin kancası tırmanış kapısını açtı');
  // her kanca: Lora tutunma noktasında fırlatılmış hâlde
  for (const h of diger) {
    yerlestir(W, h.x - 60, ZEMIN); K.x = h.x - K.w / 2; K.y = h.y + 17; K.thrown = { hit: new Set(), t: 0 }; adimD(W);
    if (K.anchor !== h) o_.push(`kurulum: kanca x ${h.x} tutunmadı`);
    adimD(W, 30);
    if (o.g.open || kapiSay(W, o) !== o.rf - 3) o_.push(`kanca x ${h.x} tırmanış kapısını açtı`);
    W.pressed.KeyS = true; adimD(W);
  }
  // M3 kapısı kanca tutunmasından etkilenmez
  if (W.L.m3.open) o_.push('kanca tutunması M3 kapısını açtı');
  return { hatalar: y.hatalar, sorun: o_ };
});

// ---------- 6. kontrol noktası ----------
senaryo('kontrol noktası: açıldıktan sonra ölüm → kapı açık; açılmadan ölüm → kapalı; boss yolu; bölüm geçişi ve yeni oyunda sızma yok', () => {
  const o_ = [];
  const ol = W => { W.gameOver('t', 't'); if (W.S.mode !== 'dead') throw new Error('ölüm ekranına geçmedi'); adim(W, 20); W.restart(); if (W.S.mode !== 'play') throw new Error(`restart sonrası mod ${W.S.mode}`); };
  for (const st of [2, 3, 4]) {
    { const y = tutunmusKur(st), W = y.W, L0 = W.L; adimD(W, 30); ol(W);
      const o = oda(W);
      if (W.L === L0) o_.push(`bölüm ${st}: restart bölümü yeniden üretmedi (sınama anlamsız)`);
      if (!o.g.open || kapiSay(W, o)) o_.push(`bölüm ${st}: kapı açıldıktan sonra ölüm → bölüm başında kapı kapalı`);
      if (!W.S.ck.cg) o_.push(`bölüm ${st}: S.ck.cg yazılmadı`);
      // ikinci ölüm: hâlâ açık
      ol(W); const o2 = oda(W); if (!o2.g.open || kapiSay(W, o2)) o_.push(`bölüm ${st}: ikinci ölümde kapı kapandı`);
      if (y.hatalar.length) o_.push(`bölüm ${st}: console.error ${y.hatalar[0].split('\n')[0]}`); }
    { const y = yeni(st), W = y.W; adimD(W, 30); ol(W); const o = oda(W);
      if (o.g.open || kapiSay(W, o) !== o.rf - 3) o_.push(`bölüm ${st}: kapı açılmadan ölüm → kapı açık`);
      if (W.S.ck.cg) o_.push(`bölüm ${st}: açılmadan S.ck.cg dolu`); }
    { const y = tutunmusKur(st), W = y.W; W.nextStage(); adimD(W, 10);
      if (W.S.ck.cg) o_.push(`bölüm ${st}: nextStage sonrası S.ck.cg sızdı`);
      if (W.L.cg && (W.L.cg.open || kapiSay(W, oda(W)) === 0)) o_.push(`bölüm ${st}: nextStage sonrası ${W.S.stage}. bölümün kapısı açık`);
      if (W.L.cg) { ol(W); if (W.L.cg.open) o_.push(`bölüm ${st}: nextStage + ölüm sonrası ${W.S.stage}. bölümün kapısı açık`); } }
  }
  { const y = tutunmusKur(2), W = y.W; W.newGame(); W.S.mode = 'play';
    if (W.S.ck.cg) o_.push('newGame sonrası S.ck.cg sızdı');
    bolumBaslat(W, 2); const o = oda(W); if (o.g.open || kapiSay(W, o) !== o.rf - 3) o_.push('newGame + 2. bölüm: kapı açık başladı'); }
  // boss yolu: canlı L korunur, kapı açık kalır
  { const y = tutunmusKur(2), W = y.W, o = oda(W), L0 = W.L, a = W.L.bossA; W.pressed.KeyS = true; adimD(W, 30); W.E.length = 0;
    W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - .01; W.P.vx = W.P.vy = 0; W.Kr.x = a.x0 + 180; W.Kr.y = a.y - W.Kr.h - .01; W.Kr.anchor = null; W.Kr.vx = W.Kr.vy = 0;
    if (bekle(W, () => W.inBossFight(), 120) < 0) o_.push('kurulum: boss dövüşü başlamadı');
    else { W.Kr.inv = 0; W.Kr.hp = 1; W.hurtLora(9999, W.Kr.x); if (bekle(W, () => W.S.mode === 'dead', 120) < 0) o_.push('kurulum: boss dövüşünde ölünmedi');
      else { adim(W, 20); W.restart(); if (W.L !== L0) o_.push('boss restart bölümü yeniden üretti'); if (!W.L.cg.open || kapiSay(W, o)) o_.push('boss restart sonrası tırmanış kapısı kapalı'); } }
    if (y.hatalar.length) o_.push(`boss yolu: console.error ${y.hatalar[0].split('\n')[0]}`); }
  return { hatalar: [], sorun: o_ };
});

// ---------- duman ----------
senaryo('duman botu tırmanış odasında hata üretmez, çizim kodu çalışır', () => {
  const o_ = [];
  for (const st of [2, 3, 4]) {
    const y = yeni(st), W = y.W, o = y.o;
    yerlestir(W, o.x0 + 8, ZEMIN);
    for (let k = 0; k < 20 * 60; k++) {
      W.keys.ArrowRight = true;
      if (k % 14 === 0) W.pressed.KeyQ = true; if (k % 47 === 0) W.pressed.ArrowUp = true; if (k % 131 === 0) W.pressed.Space = true;
      if (k % 173 === 0) W.pressed.KeyW = true; if (k % 211 === 0) W.pressed.KeyE = true; if (k % 307 === 0) W.pressed.KeyR = true;
      doldur(W); adim(W); if (k % 6 === 0) W.draw();
      if (k === 600) { const t = tutunmusKur(st); t.W.draw(); adimD(t.W, 60); t.W.draw(); if (t.hatalar.length) o_.push(`bölüm ${st} (açık kapı çizimi): ${t.hatalar[0].split('\n')[0]}`); }
    }
    tusBirak(W);
    const d = durumDenetle(W); if (d.length) o_.push(`bölüm ${st}: ${d.join('; ')}`);
    if (y.hatalar.length) o_.push(`bölüm ${st}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o_ };
});

if (sorunlar.length) {
  console.log(`TIRMANIŞ: KALDI (${sorunlar.length}/${senaryoSayisi} senaryo)`);
  for (const s of sorunlar) console.log('  - ' + s);
  for (const b of bilgi) console.log('  bilgi: ' + b);
  process.exit(1);
}
for (const b of bilgi) console.log('  bilgi: ' + b);
console.log(`TIRMANIŞ: GEÇTİ (${senaryoSayisi} senaryo: oda yeri ve yapısı, 1. ve 5. bölüm, kancasız geçiş yok (bölüm 2-4, rastgele + hedefli), kapı açık kalır, kilit yok, özensiz bot, öbür kancalar, kontrol noktası, duman)`);
