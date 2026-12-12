// Çatal kapısı: M2 (K-009, K-012, ajan/TASARIM_YENI_MEKANIK.md). 2. bölümde, vitrin odasından sonra gelen çatal odası:
// üst yol tek yönlü platformlar ve kancalar, alt yol zeminde kalabalık düşman, oda sonunda iki yol birleşir.
// Sınananlar: odanın yeri, aynalanmaması ve ipucu; alt yolun kancasız geçilmesi; üst yolun kancalarla, zemine inmeden geçilmesi
// (düşmanlar uyanıkken, Liam ve Lora hasar almadan); kanca toleransları (çekiliş + yalnız ilerleme yönü, çekiliş + geç zıplama);
// üst yola Q'suz zıplama, çift zıplama ve duvar sekmesi denemeleriyle (maxAir 1) çıkılamaması; üst yoldan düşenin alt yola inip
// ilerlemesi, kancada kalan Lora'nın geri gelmesi; düşman sayıları ve türleri, asılı Lora'nın düşman menzili dışında kalması; duman botu.
// Yalnız bilgi satırı (kalma koşulu değil, K-012): Q zinciri ve maxAir 2 (Q'suz ve Q'lu) ile kancasız çıkış denemeleri.
// Çalıştırma: node araclar/test/catal.mjs [--tohum 1] [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUM = +arg('tohum', 1), DOSYA = arg('dosya', undefined);
const TS = 16, ZEMIN = 17 * TS, GEN = 44, sol = v => v === 1 || v === 4 || v === 5;
const METIN = 'Yukarısı sessiz ama kan yok. Aşağısı kalabalık.';
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const tusBirak = W => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false; };

function senaryo(ad, f) {
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}

// ayakta durulabilen yüzey dizileri (satır, ilk ve son sütun); tur karo türünü seçer
function diziler(W, c0, c1, tur) {
  const o = [];
  for (let r = 3; r < 17; r++) { let b = -1; for (let c = c0; c <= c1 + 1; c++) { const ok = c <= c1 && tur(T(W, c, r)) && !sol(T(W, c, r - 1)) && T(W, c, r - 1) !== 2; if (ok && b < 0) b = c; if (!ok && b >= 0) { o.push({ r, y: r * TS, s0: b, s1: c - 1, x0: b * TS, x1: c * TS }); b = -1; } } }
  return o.sort((a, b) => a.x0 - b.x0);
}

// 2. bölüm, çatal odası. dusman: oda düşmanları kalsın mı (öbür düşmanlar her zaman silinir)
function yeni(tohum = TOHUM, dusman = false) {
  const y = oyunuYukle({ dosya: DOSYA, tohum });
  const W = y.W;
  bolumBaslat(W, 2);
  const hn = W.L.hints.find(h => h.id === 'showfork');
  if (!hn) throw new Error('2. bölümde çatal odası yok (showfork ipucu kaydı yok)');
  const c0 = hn.x / TS, x0 = c0 * TS, x1 = (c0 + GEN) * TS;
  const dus = W.E.filter(e => e.x >= x0 && e.x < x1);
  W.E.length = 0; if (dusman) W.E.push(...dus);
  // arenanın kapıları sınamalar arasında kapanıp duvar olarak kalmasın: arena bitmiş sayılır (kapılar açık, platformları yerinde)
  for (const a of W.L.arenas) a.done = true;
  const hks = W.L.hooks.filter(h => h.x >= x0 && h.x < x1).sort((a, b) => a.x - b.x);
  if (hks.length < 2) throw new Error(`çatal odasında ${hks.length} kanca var, en az 2 bekleniyordu`);
  const ust = diziler(W, c0, c0 + GEN - 1, v => v === 2);
  if (ust.length < 2) throw new Error(`çatal odasında ${ust.length} tek yönlü platform dizisi var, en az 2 bekleniyordu`);
  return { ...y, c0, x0, x1, hks, H1: hks[0], H2: hks[1], ust, son: ust[ust.length - 1], dus, hn };
}
const ustte = (W, ust) => { const P = W.P; if (!P.onGround) return -1; for (let i = 0; i < ust.length; i++) { const u = ust[i]; if (Math.abs(P.y + P.h - u.y) < 1 && P.x + P.w > u.x0 && P.x < u.x1) return i; } return -1; };
const yerde = W => W.P.onGround && W.P.y + W.P.h > ZEMIN - 1;

function yerlestir(W, px, ayak = ZEMIN, face = 1, kdx = -2) {
  const { P, Kr } = W;
  P.x = px; P.y = ayak - P.h - .01; P.vx = P.vy = 0; P.face = face; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null; P.pull = null; P.pullBuf = 0; P.atk = null; P.combo = 0; P.comboT = 0; P.hurtT = 0; P.wallLock = 0; P.jumpBuf = 0;
  Kr.x = px + kdx; Kr.y = ayak - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.stuck = 0;
  for (const h of W.L.hooks) h.cd = 0;
  P.carry = false; W.S.hitstop = 0; tusBirak(W); adim(W, 3); W.S.hitstop = 0;
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
// izci: verilirse her adimD karesinden sonra çağrılır (üst yolun fırlatma kısmında vuruş saymak için)
let izci = null;
const adimD = (W, n = 1) => { for (let i = 0; i < n; i++) { doldur(W); adim(W); if (izci) izci(); } };
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); doldur(W); adim(W); } return kosul() ? sinir : -1; }

function sirtla(W) { for (let i = 0; i < 4 && !W.P.carry; i++) { W.pressed.KeyS = true; adimD(W); } return W.P.carry; }
// H1: Liam zeminde, kancanın dx solunda; zıplar (Up hold kare tutulur), t. karede fırlatır. Tutunur ve Liam inince Lora hâlâ asılıysa true
function zipFirlat(y, hk, dx, hold, t) {
  const W = y.W; yerlestir(W, hk.x + dx);
  if (!sirtla(W)) throw new Error('kurulum: Lora sırta alınamadı');
  adimD(W, 8); W.pressed.ArrowUp = true; let tut = false;
  for (let i = 0; i < 100; i++) { W.keys.ArrowUp = i < hold; if (i === t) W.pressed.KeyS = true; adimD(W); if (W.Kr.anchor === hk) tut = true; if (i > t && W.P.onGround && (tut || !W.Kr.thrown)) break; }
  tusBirak(W); if (!tut) return false; adimD(W, 6); return W.Kr.anchor === hk;
}
// durduğu yerden (platformda) fırlatır; tutunursa true
function durFirlat(y, hk) {
  const W = y.W; if (!sirtla(W)) throw new Error('kurulum: Lora sırta alınamadı');
  adimD(W, 10); W.pressed.KeyS = true;
  if (bekle(W, () => W.Kr.anchor === hk, 90) < 0) return false;
  adimD(W, 15); return W.Kr.anchor === hk;
}
// Boşluk ile çekiliş, ilerleme yönü (sağ) basılı. kip 'yon': başka tuş yok; 'gec': çekiliş bittikten k kare sonra zıplama (20 kare basılı).
// Zıplama çekiliş bittikten sonra basılır (çekiliş sırasında jumpBuf'un donması G-036'dır, burada sınanmaz).
// her: her kareden sonra çağrılır (izleme için)
function cekil(y, kip, k = 0, her) {
  const W = y.W, P = W.P; W.pressed.Space = true; W.keys.ArrowRight = true; let son = -1;
  for (let i = 0; i < 200; i++) {
    if (her) { P.en = P.maxEn; adim(W); her(); } else adimD(W);
    if (i === 0 && !P.hpull) { tusBirak(W); return { s: 'başlamadı', u: -1 }; }
    if (!P.hpull && son < 0) son = i;
    if (kip === 'gec' && son >= 0) { if (i === son + k) W.pressed.ArrowUp = true; W.keys.ArrowUp = i >= son + k && i < son + k + 20; }
    if (P.onGround && son >= 0) { tusBirak(W); const u = ustte(W, y.ust); return { s: u >= 0 ? 'üst' : yerde(W) ? 'zemin' : 'başka', u, x: P.x }; }
  }
  tusBirak(W); return { s: 'havada', u: -1 };
}
// Lora Liam'ın yanında ve serbest
const yaninda = W => Math.hypot(cen(W.Kr).x - cen(W.P).x, cen(W.Kr).y - cen(W.P).y) <= 34 && !W.Kr.anchor && !W.Kr.thrown;
const sut = (y, x) => ((x - y.x0) / TS).toFixed(1);

// ---------- oda ----------
senaryo('oda: vitrinden sonra, aynalanmaz, ipucu belgedeki metin, afişsiz; ardından arena', () => {
  const o = [];
  for (const t of [1, 2, 3]) {
    const y = yeni(t), W = y.W, vh = W.L.hints.find(h => h.id === 'showhook');
    if (!vh || !(vh.x < y.hn.x)) o.push(`tohum ${t}: çatal odası vitrin odasından sonra değil`);
    if (y.hn.msg !== METIN) o.push(`tohum ${t}: ipucu metni farklı: "${y.hn.msg}"`);
    if (y.hn.ban) o.push(`tohum ${t}: ipucunda afiş var`);
    if (!(y.H1.x - y.x0 < GEN * TS / 2 && y.ust[0].x0 > y.H1.x)) o.push(`tohum ${t}: oda aynalanmış görünüyor (H1 sütun ${sut(y, y.H1.x)}, ilk platform ${y.ust[0].s0 - y.c0})`);
    if (!W.L.arenas[0] || W.L.arenas[0].x0 !== y.x1) o.push(`tohum ${t}: çatal odasından hemen sonra arena gelmiyor (oda genişliği ${GEN} varsayımı)`);
    if (t === 1) bilgi.push(`oda: sütun ${y.c0}..${y.c0 + GEN - 1}; kancalar ${y.hks.map(h => `sütun ${(h.x - 8) / TS - y.c0} satır ${(h.y - 8) / TS}`).join(', ')}; üst platformlar ${y.ust.map(u => `satır ${u.r} sütun ${u.s0 - y.c0}..${u.s1 - y.c0} (zeminden ${ZEMIN - u.y} px)`).join(', ')}`);
  }
  const y = yeni(), W = y.W; yerlestir(W, y.x0 - 80); W.S.cardT = 0; bekle(W, () => W.P.x > y.x0 + 10, 240, () => { W.keys.ArrowRight = true; }); tusBirak(W);
  if (!W.S.said.showfork) o.push('odaya girince ipucu söylenmedi');
  const q = [W.S.say && W.S.say.text, ...(W.S.sayQ || []).map(s => s && (s.text || s))];
  if (!q.some(s => s === METIN)) o.push('söylenen ya da sıradaki metinlerde ipucu yok');
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 1. alt yol ----------
senaryo('alt yol: kanca kullanmadan zeminden oda sonuna varılır (düşmanlar canlı)', () => {
  const o = [];
  for (const t of [1, 2]) {
    const y = yeni(t, true), W = y.W, P = W.P;
    yerlestir(W, y.x0 + 8, ZEMIN, 1, -20);
    let k = 0, kanca = false, ust = false, hasar = 0, h0 = 0;
    for (; k < 40 * 60 && P.x < y.x1 + 4; k++) {
      W.keys.ArrowRight = true;
      // önündeki 40 px içinde düşman varsa vur, yoksa yürü
      if (k % 10 === 0 && W.E.some(e => e.alive && Math.abs(cen(e).y - cen(P).y) < 40 && cen(e).x - cen(P).x > -8 && cen(e).x - cen(P).x < 40)) W.pressed.KeyQ = true;
      if (k % 50 === 25) W.pressed.ArrowUp = true;
      doldur(W); adim(W);
      if (P.hpull || W.Kr.anchor) kanca = true;
      if (ustte(W, y.ust) >= 0) ust = true;
      if (P.hurtT > .2 && h0 <= 0) hasar++; h0 = P.hurtT;
    }
    tusBirak(W);
    const olen = y.dus.filter(e => !e.alive).length;
    if (P.x < y.x1) o.push(`tohum ${t}: 40 sn içinde oda sonuna varılmadı (sütun ${sut(y, P.x)} / ${GEN})`);
    if (kanca) o.push(`tohum ${t}: kanca kullanıldı (kurulum hatası)`);
    if (ust) o.push(`tohum ${t}: bot üst platforma çıktı (kurulum hatası)`);
    bilgi.push(`alt yol, tohum ${t}: ${(k / 60).toFixed(1)} sn, ${y.dus.length} düşmandan ${olen} öldü, ${y.dus.length - olen} canlı kaldı (yanından geçildi); Liam ${hasar} kez vuruldu (enerji her karede dolduruldu)`);
    const d = durumDenetle(W); if (d.length) o.push(`tohum ${t}: ${d.join('; ')}`);
    if (y.hatalar.length) o.push(`tohum ${t}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o };
});

// ---------- 2. üst yol ----------
// H1: zıplayıp fırlatma + çekiliş + geç zıplama; ilk platformda yürü, Lora gelsin; H2: durarak fırlatma + çekiliş (yalnız sağ); son platformun sonuna yürü; in
// bekleSn: Liam önce H1'in fırlatma yerinde (kancanın 40 px solu) bu kadar bekler (enerji doldurulur, Lora'nın canı doldurulmaz)
function ustYol(y, bekleSn = 0) {
  const W = y.W, P = W.P, K = W.Kr, o = [], adimlar = [];
  let tut = false, onPh = 0, onLh = 0;
  if (bekleSn) {
    yerlestir(W, y.H1.x - 40); let ph = 0, kh = K.hp;
    for (let i = 0; i < bekleSn * 60; i++) { P.en = P.maxEn; adim(W); if (P.hurtT > .2 && ph <= 0) onPh++; ph = P.hurtT; if (K.hp < kh) onLh++; kh = K.hp; }
    adimlar.push(`H1 fırlatma yerinde ${bekleSn} sn beklendi`);
  }
  // fırlatma denemeleri sırasında: Liam vuruldu mu, Lora hasar aldı mı (adimD Lora'nın canını adımdan önce doldurur)
  let ph1 = 0; izci = () => { if (P.hurtT > .2 && ph1 <= 0) onPh++; ph1 = P.hurtT; if (K.hp < K.maxHp) onLh++; };
  try { for (const [dx, hold, t] of [[-40, 30, 10], [-30, 30, 12], [-50, 30, 10], [-40, 6, 10]]) if (zipFirlat(y, y.H1, dx, hold, t)) { tut = true; adimlar.push(`H1 tutundu (Liam kancanın ${-dx} px solunda, zıplamanın ${t}. karesinde S)`); break; } } finally { izci = null; }
  if (!tut) return { o: ['H1: zıplayıp fırlatmayla Lora kancaya tutunmadı'], adimlar, iz: { lhit: onLh, phit: onPh } };
  const iz = { zemin: false, lhit: onLh, phit: onPh, kh: K.hp, ph: 0 };
  const izle = () => { if (yerde(W)) iz.zemin = true; if (K.hp < iz.kh) iz.lhit++; iz.kh = K.hp; if (P.hurtT > .2 && iz.ph <= 0) iz.phit++; iz.ph = P.hurtT; };
  const adimI = n => { for (let i = 0; i < n; i++) { P.en = P.maxEn; adim(W); izle(); } };
  iz.kh = K.hp;
  const r1 = cekil(y, 'gec', 8, izle);
  if (r1.u !== 0) { o.push(`H1 çekilişi + geç zıplama ilk üst platforma indirmedi (${r1.s}, ayak ${(P.y + P.h).toFixed(0)}, sütun ${sut(y, P.x)})`); return { o, adimlar, iz }; }
  iz.zemin = false;
  adimlar.push('H1 çekiliş + geç zıplama: ilk üst platform');
  const hedef = Math.min(y.H2.x - 120, y.ust[0].x1 - P.w - 2);
  for (let i = 0; i < 600 && P.x < hedef; i++) { W.keys.ArrowRight = true; adimI(1); if (!P.onGround) break; }
  tusBirak(W); adimI(4);
  if (ustte(W, y.ust) !== 0) { o.push('ilk üst platformda yürürken düştü'); return { o, adimlar, iz }; }
  // Lora hâlâ H1'deyse (Liam kablo boyunda tutulur, yerde kopmaz) Liam yerinde bir kez zıplar: havada gerilme çekişi Lora'yı koparıp getirir
  if (K.anchor) { W.pressed.ArrowUp = true; W.keys.ArrowUp = true; adimI(10); W.keys.ArrowUp = false; adimlar.push('Lora hâlâ H1\'deydi, Liam yerinde zıpladı'); }
  else adimlar.push('Lora çekiliş sırasında H1\'den koptu (gerilme çekişi)');
  let n = -1; for (let i = 0; i < 6 * 60; i++) { if (!K.anchor && !K.thrown && !(K.yank > 0) && K.onGround) { n = i; break; } adimI(1); }
  if (n < 0) { o.push(`Lora 6 sn içinde yere inmedi (asılı ${!!K.anchor}, Lora orta ${cen(K).x.toFixed(0)},${cen(K).y.toFixed(0)})`); return { o, adimlar, iz }; }
  if (Math.abs(K.y + K.h - y.ust[0].y) > 1) { o.push(`Lora ilk platforma değil başka yere indi (alt kenar y ${(K.y + K.h).toFixed(0)}, sütun ${sut(y, K.x)})`); return { o, adimlar, iz }; }
  // Lora'nın yanına yürü (en çok 3 sn)
  for (let i = 0; i < 180 && !yaninda(W); i++) { const d = cen(K).x - cen(P).x; W.keys.ArrowRight = d > 4; W.keys.ArrowLeft = d < -4; adimI(1); }
  tusBirak(W);
  if (!yaninda(W)) { o.push('ilk platformda Lora\'nın yanına varılamadı'); return { o, adimlar, iz }; }
  adimlar.push(`Lora ilk platformda (sütun ${sut(y, K.x)}), yanına yüründü`);
  if (ustte(W, y.ust) !== 0) { o.push('Lora\'ya yürürken Liam ilk platformdan düştü'); return { o, adimlar, iz }; }
  for (let i = 0; i < 4 && !P.carry; i++) { W.pressed.KeyS = true; adimI(1); }
  if (!P.carry) { o.push('ilk platformda Lora sırta alınamadı'); return { o, adimlar, iz }; }
  // sırtta, H2'nin fırlatma yerine yürü
  for (let i = 0; i < 300 && Math.abs(P.x - hedef) > 2; i++) { W.keys.ArrowRight = P.x < hedef; W.keys.ArrowLeft = P.x > hedef; adimI(1); if (!P.onGround) break; }
  tusBirak(W);
  if (ustte(W, y.ust) !== 0) { o.push('Lora sırtta, fırlatma yerine yürürken düştü'); return { o, adimlar, iz }; }
  adimI(10); W.pressed.KeyS = true; let m = -1; for (let i = 0; i < 90; i++) { adimI(1); if (K.anchor === y.H2) { m = i; break; } }
  if (m < 0) { o.push(`ilk platformdan (sütun ${sut(y, P.x)}) durarak fırlatılan Lora H2'ye tutunmadı`); return { o, adimlar, iz }; }
  adimI(15);
  const r2 = cekil(y, 'yon', 0, izle);
  if (r2.u < 1) { o.push(`H2 çekilişi (yalnız sağ) sonraki üst platforma indirmedi (${r2.s}, ayak ${(P.y + P.h).toFixed(0)}, sütun ${sut(y, P.x)})`); return { o, adimlar, iz }; }
  adimlar.push(`H2 çekiliş, yalnız sağ: ${r2.u + 1}. üst platform`);
  for (let i = 0; i < 600 && P.x + P.w < y.son.x1 - 2; i++) { W.keys.ArrowRight = true; adimI(1); if (!P.onGround) break; }
  tusBirak(W);
  if (!(P.x + P.w >= y.son.x1 - 2 && ustte(W, y.ust) === y.ust.length - 1)) { o.push(`üst yolun sonuna varılmadı (sütun ${sut(y, P.x)})`); return { o, adimlar, iz }; }
  adimlar.push('üst yolun sonu');
  iz.sonda = iz.zemin;
  for (let i = 0; i < 600 && P.x < y.x1 + 4; i++) { W.keys.ArrowRight = true; adimI(1); }
  tusBirak(W);
  if (P.x < y.x1) o.push('üst yolun sonundan oda sonuna inilmedi'); else adimlar.push('inip oda sonunda alt yolla birleşti');
  return { o, adimlar, iz };
}
senaryo('üst yol: kancalarla zemine inmeden sonuna varılır; düşmanlar uyanık, Liam ve Lora hasar almaz', () => {
  const o = [];
  for (const t of [1, 2, 3]) {
    const y = yeni(t, true), r = ustYol(y);
    o.push(...r.o.map(s => `tohum ${t}: ${s}`));
    if (r.iz) {
      if (r.iz.sonda) o.push(`tohum ${t}: üst yolun sonundan önce zemine inildi`);
      if (r.iz.lhit) o.push(`tohum ${t}: üst yolda Lora ${r.iz.lhit} kez hasar aldı`);
      if (r.iz.phit) o.push(`tohum ${t}: üst yolda Liam ${r.iz.phit} kez vuruldu`);
    }
    if (t === 1) bilgi.push(`üst yol, tohum 1: ${r.adimlar.join(' → ')}`);
    if (y.hatalar.length) o.push(`tohum ${t}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o };
});
// Oyuncu önce yerden fırlatmayı dener, başarısız olup zıplamaya geçer (K-013): bu sürede alt yolun düşmanları fırlatma yerine gelmemeli
senaryo('üst yol, gecikmeli: Liam H1 fırlatma yerinde 3, 5, 8 sn bekledikten sonra da üst yol geçilir; düşmanlar gelmez, Liam ve Lora hasar almaz', () => {
  const o = [], sat = [];
  for (const sn of [3, 5, 8]) {
    let ok = 0;
    for (const t of [1, 2, 3]) {
      const y = yeni(t, true), r = ustYol(y, sn), so = [...r.o];
      if (r.iz) { if (r.iz.sonda) so.push('üst yolun sonundan önce zemine inildi'); if (r.iz.lhit) so.push(`Lora ${r.iz.lhit} kez hasar aldı`); if (r.iz.phit) so.push(`Liam ${r.iz.phit} kez vuruldu`); }
      if (!r.adimlar.includes('üst yolun sonu')) so.push('üst yolun sonuna varılmadı');
      if (so.length) o.push(`${sn} sn, tohum ${t}: ${so.join('; ')}`); else ok++;
      if (y.hatalar.length) o.push(`${sn} sn, tohum ${t}: console.error ${y.hatalar[0].split('\n')[0]}`);
    }
    sat.push(`${sn} sn ${ok}/3`);
  }
  bilgi.push(`gecikmeli üst yol (düşmanlar canlı, hasarsız ve sona varan): ${sat.join(', ')}`);
  return { hatalar: [], sorun: o };
});

// ---------- kanca toleransları (çekilişten sonra doğal iniş) ----------
senaryo('kanca toleransı: H1 (zıplayıp fırlatma; çekiliş + geç zıplama) ve H2 (durarak fırlatma; çekiliş + yalnız ilerleme yönü)', () => {
  const y = yeni(), W = y.W, o = [];
  const tut = []; let top = 0;
  for (let dx = -120; dx <= 20; dx += 20) for (const hold of [6, 30]) for (let t = 2; t <= 30; t += 4) { top++; if (zipFirlat(y, y.H1, dx, hold, t)) tut.push([dx, hold, t]); }
  if (tut.length < 8) return { hatalar: y.hatalar, sorun: `H1: ${top} zıplayıp fırlatmadan yalnız ${tut.length} tanesi tutundu` };
  const ks = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28], say = { yon: 0 };
  for (const [dx, hold, t] of tut) { if (!zipFirlat(y, y.H1, dx, hold, t)) throw new Error('kurulum: aynı fırlatma ikinci kez tutunmadı'); if (cekil(y, 'yon').u === 0) say.yon++; }
  for (const k of ks) { say[k] = 0; for (const [dx, hold, t] of tut) { zipFirlat(y, y.H1, dx, hold, t); if (cekil(y, 'gec', k).u === 0) say[k]++; } }
  const tam = ks.filter(k => say[k] === tut.length);
  bilgi.push(`H1 tutunma: ${top} zıplayıp fırlatmanın ${tut.length}'i tuttu (Liam kancanın ${-Math.max(...tut.map(a => a[0]))}..${-Math.min(...tut.map(a => a[0]))} px solunda; zıplamanın ${Math.min(...tut.map(a => a[2]))}..${Math.max(...tut.map(a => a[2]))}. karesinde S). Zıplamadan yerden fırlatma bu kancaya yetişmez.`);
  bilgi.push(`H1 çekiliş + yalnız sağ: ${say.yon}/${tut.length} ilk platforma. Çekiliş + geç zıplama (çekiliş bittikten k kare sonra): ${ks.map(k => `k${k} ${say[k]}`).join(', ')} (/${tut.length}); hepsi başarılı: k ${tam.length ? `${tam[0]}..${tam[tam.length - 1]}` : 'yok'}${tam.length ? ` (${tam[tam.length - 1] - tam[0] + 1} kare, ${((tam[tam.length - 1] - tam[0] + 1) / 60).toFixed(2)} sn pencere)` : ''}`);
  for (const k of [4, 6, 8, 10, 12, 14]) if (say[k] < tut.length) o.push(`H1: geç zıplama k=${k} ile ${tut.length} tutunmanın ${tut.length - say[k]}'inde ilk platforma inilmedi`);
  // H2: ilk platformun her yerinden durarak fırlatma, 4 px arayla
  const u1 = y.ust[0], sat = [];
  for (let px = u1.x0; px <= u1.x1 - W.P.w; px += 4) {
    yerlestir(W, px, u1.y);
    if (!durFirlat(y, y.H2)) { sat.push({ px, t: false }); continue; }
    const r = { px, t: true, yon: cekil(y, 'yon').u >= 1 };
    for (const k of [0, 6, 12, 18]) { yerlestir(W, px, u1.y); durFirlat(y, y.H2); r['g' + k] = cekil(y, 'gec', k).u >= 1; }
    sat.push(r);
  }
  const ar = f => { const s = sat.filter(f); return s.length ? `sütun ${sut(y, s[0].px)}..${sut(y, s[s.length - 1].px)} (${s.length} nokta, ${(s[s.length - 1].px - s[0].px)} px)` : 'yok'; };
  const tutan = sat.filter(r => r.t), yonOk = tutan.filter(r => r.yon);
  bilgi.push(`H2 tutunma (ilk platformda durarak fırlatma): ${ar(r => r.t)}; çekiliş + yalnız sağ: ${ar(r => r.t && r.yon)}; çekiliş + geç zıplama k0/6/12/18: ${[0, 6, 12, 18].map(k => tutan.filter(r => r['g' + k]).length).join('/')} (/${tutan.length})`);
  if (yonOk.length < 12) o.push(`H2: çekiliş + yalnız sağ ile sonraki platforma inilen fırlatma noktası ${yonOk.length} (< 12, yani 48 px'ten dar)`);
  const kacan = tutan.filter(r => !r.yon);
  if (kacan.length) o.push(`H2: ${kacan.length} tutunan fırlatmada çekiliş + yalnız sağ sonraki platforma indirmedi (sütun ${kacan.map(r => sut(y, r.px)).join(',')})`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 3. kancasız çıkış ----------
// başlangıç konumları: oda girişi (önceki odanın son 8 sütunu dahil), alt yolun her yeri, komşu odaların zemin üstü platformları
function baslangiclar(y, ara = 8) {
  const W = y.W, b = [];
  for (let x = y.x0 - 8 * TS; x <= y.x1 - 12; x += ara) b.push({ x, ayak: ZEMIN, ad: `zemin sütun ${sut(y, x)}` });
  const durulur = v => v === 1 || v === 2 || v === 5;
  const komsu = [...diziler(W, y.c0 - 36, y.c0 - 1, durulur), ...diziler(W, y.c0 + GEN, y.c0 + GEN + 33, durulur)];
  for (const u of komsu) for (const x of [u.x0, (u.x0 + u.x1) / 2 - 5, u.x1 - 10]) b.push({ x, ayak: u.y, ad: `komşu platform (satır ${u.r}, sütun ${u.s0 - y.c0}..${u.s1 - y.c0}) x sütun ${sut(y, x)}` });
  return { b, komsu };
}
// tek deneme: plan(i, P) tuş basar; üst platforma çıkarsa ok; yere inince ya da kare sınırında biter. kos: başta koşu hızıyla
function deneme(y, bas, yon, kos, maxAir, plan, sinir = 140) {
  const W = y.W, P = W.P; yerlestir(W, bas.x, bas.ayak, yon || 1, (yon || 1) * -16);
  if (!P.onGround) return { ok: false, en: 1e9, gecersiz: true, sekme: 0 };
  P.maxAir = maxAir; if (kos) P.vx = yon * P.speed;
  let en = 1e9, ok = false, kalkti = false, sekme = 0;
  for (let i = 0; i < sinir; i++) {
    W.keys.ArrowUp = true; if (yon) W.keys[yon > 0 ? 'ArrowRight' : 'ArrowLeft'] = true;
    plan(i, P);
    const wl0 = P.wallLock; doldur(W); adim(W);
    if (P.wallLock > .14 && wl0 <= .14) sekme++;
    en = Math.min(en, P.y + P.h);
    if (ustte(W, y.ust) >= 0) { ok = true; break; }
    if (!P.onGround) kalkti = true; else if (kalkti && i > 4) break;
  }
  tusBirak(W); P.maxAir = 1;
  return { ok, en, sekme };
}
// duvar sekmesi denemesi: havadayken iki yanından birinde katı karo varsa zıpla (oyun dokunulan duvarın tersine sektirir)
const duvarSek = (W, P) => { if (P.onGround) return; for (const d of [-1, 1]) { const tx = Math.floor((d > 0 ? P.x + P.w + 1.5 : P.x - 1.5) / TS); for (let ty = Math.floor((P.y + 3) / TS); ty <= Math.floor((P.y + P.h - 4) / TS); ty++) if (sol(T(W, tx, ty))) { W.pressed.ArrowUp = true; return; } } };
senaryo('kancasız: Q\'suz zıplama, çift zıplama ve duvar sekmesi denemeleriyle (maxAir 1) üst yola çıkılamaz (her başlangıç konumu)', () => {
  const y = yeni(), W = y.W, P = W.P, o = [];
  if (P.maxAir !== 1) throw new Error(`kurulum: maxAir ${P.maxAir}, 1 bekleniyordu`);
  const { b, komsu } = baslangiclar(y);
  let n = 0, enYuksek = 1e9, cikti = null, sekme = 0, gecersiz = 0;
  for (const bas of b) for (const yon of [-1, 0, 1]) for (const kos of yon ? [0, 1] : [0]) for (const d of [null, ...Array.from({ length: 23 }, (_, i) => 2 + 2 * i)]) for (const sek of [0, 1]) {
    if (sek && d !== null && d !== 22) continue;
    n++;
    const r = deneme(y, bas, yon, kos, 1, (i, P) => { if (i === 0 || (d !== null && i === d)) W.pressed.ArrowUp = true; if (sek && i > 2) duvarSek(W, P); });
    if (r.gecersiz) { gecersiz++; continue; }
    sekme += r.sekme;
    if (r.ok && !cikti) cikti = `${bas.ad}, yön ${yon}${kos ? ' koşarak' : ''}, çift zıplama ${d === null ? 'yok' : d + '. kare'}${sek ? ', duvar sekmesi denemesi' : ''}`;
    if (bas.ayak === ZEMIN) enYuksek = Math.min(enYuksek, r.en);
  }
  const ustY = Math.max(...y.ust.map(u => u.y));
  if (cikti) o.push(`kancasız (Q'suz, maxAir 1) üst platforma çıkıldı: ${cikti}`);
  if (gecersiz) o.push(`kurulum: ${gecersiz} denemede Liam başlangıçta yere basmadı`);
  // sekilecek duvar: üst platformların yatayda 6 karo çevresinde, platform satırından zemine kadar katı karo yok
  for (const u of y.ust) for (let c = u.s0 - 6; c <= u.s1 + 6; c++) for (let r = u.r; r < 17; r++) if (sol(T(W, c, r))) { o.push(`üst platform yakınında katı karo (duvar) var (sütun ${c - y.c0}, satır ${r})`); c = 1e9; break; }
  bilgi.push(`kancasız, Q'suz, maxAir 1: ${b.length} başlangıç konumu (${komsu.length} komşu platform dizisi), ${n} deneme, duvar sekmesi denemelerinde ${sekme} sekme gerçekleşti (odada sekilecek duvar yok); zeminden en yüksek ayak y ${enYuksek.toFixed(1)}, en alçak üst platform y ${ustY} (pay ${(enYuksek - ustY).toFixed(1)} px)`);
  return { hatalar: y.hatalar, sorun: o };
});
// Yalnız ölçüm (K-012): Q zinciri (saldırıda yerçekimi .45; zıpla, 2-3. karede Q, 9 karede bir tekrar, 14-46. karede çift zıplama, yön tuşları) ve maxAir 2 (Sıçrama İticileri), Q'suz ve Q'lu
senaryo('kancasız bilgi: Q zinciri ve maxAir 2 (Q\'suz ve Q\'lu) denemeleri (ölçüm, kalma koşulu değil)', () => {
  const y = yeni(), W = y.W;
  const { b } = baslangiclar(y, 48);
  const sonuc = {};
  const kaydet = (ad, r, s) => { const k = sonuc[ad] ||= { n: 0, ok: 0, en: 1e9, ilk: null }; k.n++; if (r.gecersiz) return; if (r.ok) { k.ok++; if (!k.ilk) k.ilk = s; } k.en = Math.min(k.en, r.en); };
  for (const bas of b) for (const yon of [-1, 0, 1]) {
    for (const q0 of [2, 3]) for (let d = 14; d <= 46; d += 8) {
      kaydet('Q zinciri, maxAir 1', deneme(y, bas, yon, 0, 1, i => { if (i === 0 || i === d) W.pressed.ArrowUp = true; if (i >= q0 && (i - q0) % 9 === 0) W.pressed.KeyQ = true; }, 170), `${bas.ad}, yön ${yon}, Q ${q0}. kareden 9 karede bir, çift zıplama ${d}. kare`);
      for (const d2 of [d + 14, d + 24]) kaydet('Q zinciri, maxAir 2', deneme(y, bas, yon, 0, 2, i => { if (i === 0 || i === d || i === d2) W.pressed.ArrowUp = true; if (i >= q0 && (i - q0) % 9 === 0) W.pressed.KeyQ = true; }, 200), `${bas.ad}, yön ${yon}, Q ${q0}. kareden 9 karede bir, zıplama 0/${d}/${d2}`);
    }
    for (const kos of yon ? [0, 1] : [0]) for (let d1 = 14; d1 <= 30; d1 += 8) for (let d2 = d1 + 12; d2 <= d1 + 28; d2 += 8)
      kaydet('maxAir 2, Q\'suz', deneme(y, bas, yon, kos, 2, i => { if (i === 0 || i === d1 || i === d2) W.pressed.ArrowUp = true; }, 170), `${bas.ad}, yön ${yon}${kos ? ' koşarak' : ''}, zıplama 0/${d1}/${d2}`);
  }
  for (const [ad, k] of Object.entries(sonuc)) bilgi.push(`kapsam dışı (K-012), ${ad}: ${k.n} deneme, üst yola ${k.ok ? `${k.ok} kez ÇIKILDI (ilk: ${k.ilk})` : 'çıkılmadı'}; en yüksek ayak y ${k.en.toFixed(1)}`);
  return { hatalar: y.hatalar, sorun: null };
});

// ---------- 4. düşme, sıkışma, kancada kalan Lora ----------
function sonaYuru(W, y, sinir = 20 * 60) { let k = 0; for (; k < sinir && W.P.x < y.x1 + 4; k++) { W.keys.ArrowRight = true; if (k % 60 === 30) W.pressed.ArrowUp = true; doldur(W); adim(W); } tusBirak(W); return W.P.x >= y.x1 ? k : -1; }
senaryo('düşme: üst platformların her yerinden (aşağı ok ile ya da kenardan yürüyerek) alt yola inilir ve oda sonuna varılır', () => {
  const y = yeni(), W = y.W, P = W.P, o = []; let n = 0;
  for (const u of y.ust) for (let px = u.x0; px <= u.x1 - P.w; px += 16) for (const kip of ['aşağı', 'sol', 'sağ']) {
    yerlestir(W, px, u.y);
    if (ustte(W, y.ust) < 0) { o.push(`kurulum: Liam platformda durmuyor (sütun ${sut(y, px)})`); continue; }
    if (kip === 'aşağı') { W.pressed.ArrowDown = true; adimD(W); }
    const k = bekle(W, () => yerde(W), 6 * 60, () => { if (kip !== 'aşağı') W.keys[kip === 'sol' ? 'ArrowLeft' : 'ArrowRight'] = true; }); tusBirak(W);
    n++;
    if (k < 0) { o.push(`platform satır ${u.r} sütun ${sut(y, px)} (${kip}): 6 sn içinde zemine inilmedi (ayak ${(P.y + P.h).toFixed(0)})`); continue; }
    if (sonaYuru(W, y) < 0) o.push(`platform satır ${u.r} sütun ${sut(y, px)} (${kip}): indikten sonra oda sonuna varılmadı (sütun ${sut(y, P.x)})`);
  }
  for (let x = y.x0; x < y.x1 - 12; x += 32) { yerlestir(W, x); n++; if (sonaYuru(W, y) < 0) o.push(`zemin sütun ${sut(y, x)}: oda sonuna varılmadı`); }
  bilgi.push(`düşme ve ilerleme: ${n} başlangıç (üst platformlardan aşağı ok/sola/sağa, zeminden), ${o.length ? 'sorun var' : 'hepsinde zemine inilip oda sonuna yüründü'}`);
  return { hatalar: y.hatalar, sorun: o.slice(0, 8) };
});
// Lora kancada, Liam alt yolda sağa yürür: mevcut kablo kuralları (havada gerilme çekişi, yerde takılma sıçraması) Lora'yı getiriyor mu
function loraKancadaKalir(y, hk, kur, asagi) {
  const W = y.W, P = W.P, K = W.Kr;
  kur();
  if (K.anchor !== hk) throw new Error('kurulum: Lora kancada değil');
  let kopma = -1, nasil = '', k = 0;
  for (; k < 25 * 60; k++) {
    W.keys.ArrowRight = P.x < y.x1 + 40; if (k % 60 === 30) W.pressed.ArrowUp = true; if (asagi && k === 0) { W.keys.ArrowRight = false; W.pressed.ArrowDown = true; }
    const a = K.anchor; doldur(W); adim(W);
    if (a && !K.anchor && kopma < 0) { kopma = k; nasil = K.yank > 0 ? 'gerilme çekişi (yank)' : 'takılma sıçraması'; }
    if (P.x >= y.x1 + 4 && kopma >= 0 && !K.anchor && K.onGround && Math.hypot(cen(K).x - cen(P).x, cen(K).y - cen(P).y) <= P.cableLen + 20) break;
  }
  tusBirak(W);
  const d = Math.hypot(cen(K).x - cen(P).x, cen(K).y - cen(P).y);
  return { kopma, nasil, k, d, vardi: P.x >= y.x1 };
}
senaryo('kancada kalan Lora: Liam alt yolda oda sonuna yürüyünce Lora kancadan kopar ve kabloyla onu izler', () => {
  const o = [];
  const durum = [
    ['H1, Liam çekilmeden zeminde sağa yürür', 'H1', y => { if (!zipFirlat(y, y.H1, -40, 30, 10)) throw new Error('kurulum: H1 tutunmadı'); }],
    ['H2, Liam ilk platformdan aşağı ok ile düşer', 'H2', y => { yerlestir(y.W, y.H2.x - 120, y.ust[0].y); if (!durFirlat(y, y.H2)) throw new Error('kurulum: H2 tutunmadı'); }, true],
    ['H2, Liam çekilmeden ilk platformun kenarından boşluğa yürür', 'H2', y => { yerlestir(y.W, y.H2.x - 120, y.ust[0].y); if (!durFirlat(y, y.H2)) throw new Error('kurulum: H2 tutunmadı'); }],
  ];
  for (const [ad, hkAd, kur, asagi] of durum) {
    const y = yeni(), r = loraKancadaKalir(y, y[hkAd], () => kur(y), asagi);
    if (r.kopma < 0) o.push(`${ad}: Lora kancadan kopmadı`);
    else if (!r.vardi) o.push(`${ad}: Liam oda sonuna varmadı`);
    else if (r.d > y.W.P.cableLen + 20) o.push(`${ad}: oda sonunda Lora Liam'ı izlemiyor (uzaklık ${r.d.toFixed(0)} px, kablo ${y.W.P.cableLen})`);
    bilgi.push(`Lora ${ad}: ${r.kopma < 0 ? 'kopmadı' : `${(r.kopma / 60).toFixed(2)} sn'de ${r.nasil} ile koptu`}; oda sonunda uzaklık ${r.d.toFixed(0)} px (${(r.k / 60).toFixed(1)} sn)`);
    if (y.hatalar.length) o.push(`${ad}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o };
});

// ---------- 5. düşmanlar ----------
senaryo('düşmanlar: üst yolda yok, alt yolda kalabalık, türler 2. bölümde izinli; asılı Lora düşmanlara uzak, hasar almaz', () => {
  const o = [];
  for (const t of [1, 2, 3, 4]) {
    const y = yeni(t, true), W = y.W;
    const izin = k => k === 'screamer' || ['walker', 'runner', 'spitter', 'brute', 'bloater'].indexOf(k) < W.S.stage;
    const tur = {}; for (const e of y.dus) tur[e.type] = (tur[e.type] || 0) + 1;
    const ust = y.dus.filter(e => e.y + e.h < ZEMIN - 4);
    if (ust.length) o.push(`tohum ${t}: ${ust.length} düşman zeminde değil`);
    if (y.dus.length < 8) o.push(`tohum ${t}: alt yolda ${y.dus.length} düşman (< 8)`);
    for (const k in tur) if (!izin(k)) o.push(`tohum ${t}: 2. bölümde izinsiz tür ${k}`);
    if (t === 1) bilgi.push(`düşmanlar, tohum 1: ${y.dus.length} (${Object.entries(tur).map(([k, v]) => `${k} ${v}`).join(', ')}), hepsi zeminde, sütun ${Math.min(...y.dus.map(e => Math.floor(e.x / TS) - y.c0))}..${Math.max(...y.dus.map(e => Math.floor(e.x / TS) - y.c0))}; üst yolda 0`);
  }
  // Lora H1'de ve H2'de asılı, Liam kancanın yanındaki üst platformda 12 sn bekler; düşmanlar uyanık ve onun altına toplanır
  for (const [hkAd, u] of [['H1', 0], ['H2', 1]]) {
    const y = yeni(1, true), W = y.W, P = W.P, K = W.Kr, hk = y[hkAd], uu = y.ust[u];
    yerlestir(W, Math.max(uu.x0, Math.min(uu.x1 - P.w, hk.x - 20)), uu.y);
    // Lora'yı kancaya as (tutunma yolu öbür senaryolarda sınandı)
    K.x = hk.x - K.w / 2; K.y = hk.y + 17; K.vx = K.vy = 0; K.anchor = hk; K.carried = false; K.inv = 0;
    let hit = 0, kh = K.hp, enYakin = 1e9, enYuksek = 1e9;
    for (let i = 0; i < 12 * 60; i++) { P.en = P.maxEn; adim(W); if (K.hp < kh) hit++; kh = K.hp; for (const e of W.E) if (e.alive) { enYakin = Math.min(enYakin, Math.hypot(cen(e).x - cen(K).x, cen(e).y - cen(K).y)); enYuksek = Math.min(enYuksek, e.y); } }
    if (hit) o.push(`${hkAd}: Lora asılıyken 12 sn'de ${hit} kez hasar aldı`);
    if (!K.anchor) o.push(`${hkAd}: Lora 12 sn içinde kancadan düştü`);
    bilgi.push(`${hkAd}: Lora asılı (alt kenarı y ${(K.y + K.h).toFixed(0)}), Liam üst platformda 12 sn; düşmanların en yüksek tepesi y ${enYuksek.toFixed(0)}, Lora'ya en yakın orta-orta uzaklık ${enYakin.toFixed(0)} px; Lora ${hit} kez hasar aldı`);
    if (y.hatalar.length) o.push(`console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o };
});

// ---------- duman ----------
senaryo('çatal: duman botu odadan geçer (düşmanlar canlı)', () => {
  const o = [];
  for (const tohum of [1, 2]) {
    const y = yeni(tohum, true), W = y.W;
    yerlestir(W, y.x0 + 8, ZEMIN, 1, -20);
    let k = 0;
    for (; k < 40 * 60 && W.P.x < y.x1; k++) {
      W.keys.ArrowRight = true;
      if (k % 14 === 0) W.pressed.KeyQ = true;
      if (k % 47 === 0) W.pressed.ArrowUp = true;
      if (k % 131 === 0) W.pressed.Space = true;
      if (k % 173 === 0) W.pressed.KeyW = true;
      if (k % 211 === 0) W.pressed.KeyS = true;
      doldur(W); adim(W); if (k % 6 === 0) W.draw();
    }
    tusBirak(W);
    if (W.P.x < y.x1) o.push(`tohum ${tohum}: bot 40 sn içinde odayı geçemedi (sütun ${sut(y, W.P.x)})`);
    const d = durumDenetle(W); if (d.length) o.push(`tohum ${tohum}: ${d.join('; ')}`);
    if (y.hatalar.length) o.push(`tohum ${tohum}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o };
});

if (sorunlar.length) {
  console.log(`ÇATAL: KALDI (${sorunlar.length}/${senaryoSayisi} senaryo)`);
  for (const s of sorunlar) console.log('  - ' + s);
  for (const b of bilgi) console.log('  bilgi: ' + b);
  process.exit(1);
}
for (const b of bilgi) console.log('  bilgi: ' + b);
console.log(`ÇATAL: GEÇTİ (${senaryoSayisi} senaryo: oda ve ipucu, alt yol kancasız, üst yol kancalarla (hemen ve 3/5/8 sn bekleyip), kanca toleransları, kancasız çıkış (Q'suz, maxAir 1; Q zinciri ve maxAir 2 ölçüm), düşme ve kancada kalan Lora, düşmanlar ve asılı Lora, duman botu)`);
