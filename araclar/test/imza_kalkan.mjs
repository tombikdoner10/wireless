// M4 testi (K-019, G-049): Alfa Kalkanlı (3. bölüm) imza saldırısı, hücum. imza.mjs'in yöntemleri bu alfaya uyarlandı.
// Hücum: alfa geri çekilerek hazırlanır (sigw), yönü ve duvara kadar hattı hazırlığın başında sabitlenir, düz hatta koşar (sigc);
// duvara ya da arena kapısına çarparsa sersemler. 3. bölümde Faz Atılımı (E) açık: kaçış botu alfanın içinden atılır.
// Denetimler:
//  1. eşitlik: SIG.off=1 iken 3. bölüm boss dövüşü c7c94ca ile kare kare aynı (2400 kare)
//  2. kaçış: hazırlıktan 0,25 sn sonra tepki veren bot (hücum sırasında alfa yakına gelince alfaya doğru atılır) açık zeminde ve
//     dört köşede (sol/sağ kapı bitişik ve +24 px) >= 18/20 hasarsız
//  3. habersiz hareketli dövüş botu saldırıların %25-70'inde vurulur (akıl sağlığı bandı, lider kararı; en az 12 tohum, en az 20 saldırı)
//     (lider kararı: hedef %30-50 idi; ölçülen %53, ölçüm gürültüsü ±%8, sayılarla oynanmadı, eşik 0,55'e alındı)
//  4. tepkisiz bot açık zeminde ve köşelerde 20/20 vurulur
//  5. bir saldırının hasarı (birikmiş) <= alfanın normal vuruşu (ZT.brute.dmg * alfa dm)
//  6. boss ölümü, Liam ölümü, restart, ana menüye dönüş (goTitle) sonrası iz yok, durum temiz
//  7. her saldırı karesinde hız < 900 px/sn, katı karoyla örtüşme yok, arena içinde
//  8. bilgi: dövüş toplam hasarı, süre, ölüm oranı (SIG açık ve kapalı)
// Çalıştırma: node araclar/test/imza_kalkan.mjs [--dosya yol] [--taban yol] [--sig JSON]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { oyunuYukle, adim, bolumBaslat, durumDenetle, KOK } from './kosum.mjs';
import { g074Uygula } from './g074.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html'));
const SIGEK = arg('sig', null) ? JSON.parse(arg('sig')) : null;
const T0 = Date.now();
let kaldi = 0;
const dogrula = (ad, kosul, bilgi) => { if (!kosul) kaldi++; console.log(`${kosul ? 'GEÇTİ' : 'KALDI'} ${ad}: ${bilgi}`); };
const bilgi = s => console.log('  bilgi: ' + s);
const cen = o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 });
const TS = 16, H = 1 / 60, VMAX = 900, ST = 3, K = 'brute';

// goTitle ve dikey hat çizgisi için kanca: dosyanın kopyasına goTitle'ı dışa açan bir satır eklenir (oyun kodu değişmez)
function kancaliDosya(dosya) {
  const html = fs.readFileSync(dosya, 'utf8'), b = html.lastIndexOf('</script>'), i = html.lastIndexOf('}', b);
  const yol = path.join(os.tmpdir(), `imza_kalkan_${process.pid}_${path.basename(path.dirname(dosya))}.html`);
  fs.writeFileSync(yol, html.slice(0, i) + ';globalThis.__goTitle=()=>goTitle();' + html.slice(i));
  return yol;
}
const KDOSYA = kancaliDosya(DOSYA);
let cizimSay = 0; // hücum hattının duvar çizgisi: fillRect(_, _, 2, 44)
const cizim = (p, a) => { if (p === 'fillRect' && a[2] === 2 && a[3] === 44) cizimSay++; };
const yukle = o => { const r = oyunuYukle({ dosya: KDOSYA, ses: false, cizim, ...o }); if (SIGEK && r.W.SIG) for (const k in SIGEK) Object.assign(r.W.SIG[k], SIGEK[k]); return r; };

function bekle(W, kosul, sinir, her) {
  for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); }
  return kosul() ? sinir : -1;
}
const koru = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; W.P.inv = 99; W.Kr.inv = 99; };
function dovusBaslat(W) {
  const a = W.L.bossA;
  W.E.length = 0;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.P.vx = W.P.vy = 0;
  W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2; W.Kr.vx = W.Kr.vy = 0;
  if (bekle(W, () => W.inBossFight() && W.S.boss, 120, () => koru(W)) < 0) throw new Error('boss tetiklenmedi');
  bekle(W, () => false, 90, () => koru(W));
  return W.S.boss;
}
const sald = s => s === 'sigw' || s === 'sigc';
const solV = v => v === 1 || v === 4 || v === 5 || v === 6;
function karoOrtusme(W, e) {
  for (let ty = Math.floor(e.y / TS); ty <= Math.floor((e.y + e.h - .01) / TS); ty++)
    for (let tx = Math.floor(e.x / TS); tx <= Math.floor((e.x + e.w - .01) / TS); tx++)
      if (solV(W.L.t[ty * W.L.cols + tx])) return `${tx},${ty}`;
  return null;
}
// 7. kare kare izci
const IZ = { ihlal: [], kare: 0, enHiz: 0 };
function izci(W) {
  let onceki = null;
  return {
    sifirla() { onceki = null; },
    bak() {
      const e = W.S.boss; if (!e || !e.alive || !sald(e.state)) { onceki = null; return; }
      const a = W.L.bossA; IZ.kare++;
      if (onceki && onceki.e === e) {
        const vx = Math.abs(e.x - onceki.x) / H, vy = Math.abs(e.y - onceki.y) / H;
        IZ.enHiz = Math.max(IZ.enHiz, vx, vy);
        if (vx >= VMAX || vy >= VMAX) IZ.ihlal.push(`hız ${vx.toFixed(0)}/${vy.toFixed(0)}`);
      }
      const k = karoOrtusme(W, e); if (k) IZ.ihlal.push(`katı karo ${k}`);
      if (e.x < (a.gx0 + 1) * TS - .5 || e.x + e.w > a.gx1 * TS + .5) IZ.ihlal.push(`arena dışında (x ${e.x.toFixed(1)})`);
      onceki = { e, x: e.x, y: e.y };
    },
  };
}

// 1. eşitlik (imza.mjs yöntemi; taban c7c94ca)
function iz(dosya, sigKapat) {
  const { W, hatalar } = oyunuYukle({ dosya, tohum: 900 + ST, ses: false });
  if (sigKapat) { if (!W.SIG) throw new Error('SIG tablosu yok'); W.SIG.off = 1; }
  bolumBaslat(W, ST);
  const a = W.L.bossA;
  W.E.length = 0;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2;
  const satir = [];
  for (let f = 0; f < 2400; f++) {
    for (const k in W.keys) W.keys[k] = false;
    W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp;
    const b = W.S.boss;
    if (b && b.alive) {
      const d = cen(b).x - cen(W.P).x;
      if (f % 240 >= 160) { if (Math.abs(d) < 200) W.keys[d > 0 ? 'ArrowLeft' : 'ArrowRight'] = true; }
      else if (Math.abs(d) > 30) W.keys[d > 0 ? 'ArrowRight' : 'ArrowLeft'] = true;
      if (f % 9 === 0) W.pressed.KeyQ = true;
      if (f % 97 === 0) W.pressed.ArrowUp = true;
      if (f % 211 === 0) W.pressed.KeyE = true;
    } else W.keys.ArrowRight = true;
    adim(W);
    const P = W.P, Kr = W.Kr;
    satir.push([P.x, P.y, Kr.x, Kr.y, b ? b.x : 0, b ? b.y : 0, b ? b.hp : 0, W.E.length, W.S.mode].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(','));
  }
  return { satir, hatalar };
}
function esitlik() {
  let taban = arg('taban', null), gecici = false;
  if (!taban) try {
    const metin = execFileSync('git', ['show', 'c7c94ca:index.html'], { cwd: KOK, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
    taban = path.join(os.tmpdir(), `imza_kalkan_taban_${process.pid}.html`); fs.writeFileSync(taban, g074Uygula(metin)); gecici = true; /* G-074: tabana bölüm uzunluğu değişikliği uygulanır */
  } catch { taban = null; }
  if (!taban) { dogrula('eşitlik bölüm 3 (SIG.off)', false, 'taban c7c94ca okunamadı'); return; }
  try {
    const y = iz(DOSYA, true), t = iz(taban, false);
    let fark = -1;
    for (let i = 0; i < y.satir.length; i++) if (y.satir[i] !== t.satir[i]) { fark = i; break; }
    dogrula('eşitlik bölüm 3 (SIG.off, taban c7c94ca)', fark < 0 && !y.hatalar.length, fark < 0 ? '2400 kare aynı' : `ilk fark kare ${fark}: yeni [${y.satir[fark]}] taban [${t.satir[fark]}]`);
  } catch (e) { dogrula('eşitlik bölüm 3', false, `hata: ${e.message}`); }
  if (gecici) try { fs.unlinkSync(taban); } catch {}
}

// 2, 4, 5. kaçış ve tepkisiz. Alfa ve Liam yerleştirilir, imza saldırısı sigT=0 ile hemen başlar.
function rastgele(t) { let a = t | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const ALFA0 = { vx: 0, vy: 0, kb: 0, state: 'walk', cd: 0, sigT: 0, stun: 0, stag: 0, tele: 0, roarCd: 0, hitC: 0, alertT: 0, jx: 0, onGround: true, t: 0 };
function yerAcik(W, b, r) {
  const a = W.L.bossA, lo = (a.gx0 + 1) * TS + 4, hi = a.gx1 * TS - 4;
  for (let n = 0; n < 200; n++) {
    const d = 130 + r() * 190, yon = r() < .5 ? -1 : 1, px = lo + 60 + r() * (hi - lo - 120), bx = px - yon * d;
    if (bx - b.w / 2 < lo + 70 || bx + b.w / 2 > hi - 70 || (yon > 0 ? hi - px : px - lo) < 60) continue;
    return { px, bx };
  }
  throw new Error('yerleşim bulunamadı');
}
function yerKose(W, b, r, taraf, aralik) {
  const a = W.L.bossA, px = taraf < 0 ? (a.gx0 + 1) * TS + .5 + aralik + W.P.w / 2 : a.gx1 * TS - W.P.w / 2 - .5 - aralik;
  return { px, bx: px - taraf * (130 + r() * 190) };
}
// tepki: hazırlık başladıktan 15 kare (0,25 sn) sonra bot karar verir; hücumda alfanın ön kenarı 40 px'e gelince alfaya doğru atılır (E)
function deneme(W, yer, tepki, izc) {
  const b = W.S.boss, a = W.L.bossA, zemin = a.y;
  W.E.splice(0, W.E.length, b); W.proj.length = 0;
  for (const k in W.keys) W.keys[k] = false;
  Object.assign(b, ALFA0, { x: yer.bx - b.w / 2, y: zemin - b.h });
  Object.assign(W.P, { x: yer.px - W.P.w / 2, y: zemin - W.P.h, vx: 0, vy: 0, en: W.P.maxEn, inv: 0, hurtT: 0, dashT: 0, atk: null, onGround: true });
  W.P.cd = W.P.cd.map(() => 0);
  W.Kr.x = W.P.x + (W.P.x < cen(b).x ? -30 : 30); W.Kr.y = zemin - W.Kr.h; W.Kr.vx = W.Kr.vy = 0;
  izc.sifirla();
  let hk = 0, basladi = false, vuruldu = false, hasar = 0, atildi = false;
  for (let f = 0; f < 400; f++) {
    W.Kr.inv = 99; W.Kr.hp = W.Kr.maxHp;
    if (b.state === 'sigw') { basladi = true; hk++; }
    if (basladi && !sald(b.state)) { b.cd = 9; }
    for (const k in W.keys) W.keys[k] = false;
    if (tepki && basladi && hk >= 15 && b.state === 'sigc' && !atildi) {
      const d = b.sigD, on = d > 0 ? b.x + b.w : b.x, bosluk = d > 0 ? W.P.x - on : on - (W.P.x + W.P.w);
      if (bosluk < 40 && bosluk > -b.w) { W.keys[d > 0 ? 'ArrowLeft' : 'ArrowRight'] = true; W.pressed.KeyE = true; atildi = true; }
    }
    const en0 = W.P.en;
    adim(W); izc.bak();
    if (basladi && sald(b.state) && (f % 20 === 0)) W.draw();
    if (W.P.hurtT > .2 && W.P.en < en0) { vuruldu = true; hasar += en0 - W.P.en; } // atılmanın enerji bedeli vuruş sayılmaz
    if (basladi && !sald(b.state)) break;
    if (!basladi && f > 10) break; // saldırı başlamadı: kaçış sayılmaz
  }
  for (const k in W.keys) W.keys[k] = false;
  return { vuruldu, hasar, basladi, sersem: b.stun > 0 };
}
let ENCOK = 0, NORMAL = 0;
function kacisTum() {
  const { W, hatalar } = yukle({ tohum: 70 + ST });
  bolumBaslat(W, ST); dovusBaslat(W); const izc = izci(W);
  NORMAL = W.ZT[K].dmg * W.S.boss.dm;
  dogrula('3. bölümde Faz Atılımı açık', W.P.unl[2] === 1, `P.unl=${JSON.stringify(W.P.unl)}`);
  const yerler = [['açık zemin', r => yerAcik(W, W.S.boss, r)]];
  for (const aralik of [0, 24]) for (const taraf of [-1, 1]) yerler.push([`${taraf < 0 ? 'sol' : 'sağ'} kapı${aralik ? ' +24 px' : ' bitişik'}`, r => yerKose(W, W.S.boss, r, taraf, aralik)]);
  let sersem = 0, toplam = 0;
  for (const [ad, yf] of yerler) {
    const r = rastgele(4321 + ad.length * 7 + ad.charCodeAt(0));
    let kac = 0, vur = 0;
    for (let i = 0; i < 20; i++) { const s = deneme(W, yf(r), true, izc); if (s.basladi && !s.vuruldu) kac++; ENCOK = Math.max(ENCOK, s.hasar); if (s.sersem) sersem++; toplam++; }
    for (let i = 0; i < 20; i++) { const s = deneme(W, yf(r), false, izc); if (s.vuruldu) vur++; ENCOK = Math.max(ENCOK, s.hasar); }
    dogrula(`kaçış ${ad} (0,25 sn tepki, atılma)`, kac >= 18, `${kac}/20 hasarsız`);
    dogrula(`tepkisiz ${ad}`, vur === 20, `${vur}/20 vuruldu`);
  }
  bilgi(`kaçış denemelerinde hücum sonunda sersemleyen alfa: ${sersem}/${toplam}`);
  dogrula('hata kaçış', !hatalar.length, hatalar.map(h => h.split('\n')[0]).join('; ') || 'yok');
}

// 3, 8. dövüş botu (imzadan habersiz, hareketli): 240 karelik döngü; ilk 120 karede yaklaşıp vurur (Q), kalan 120 karede enerjisi
// 50 ve üstündeyse alfadan 150-250 px uzakta durur; enerji 25'in altındaysa uzaklaşır. Bunlara ek olarak imza.mjs eşitlik botundaki gibi
// 97 karede bir zıplar, 211 karede bir alfaya doğru atılır (zamanlama saldırıdan bağımsız). SIG açık ve kapalıda aynı bot.
// Enerji yalnız hasarla düşer: ölüm = alınan hasar enerjiyi bitirdi (oyunun zamanla tükenme kuralı bu ölçümde kapalı).
// İsabet oranı ölçümünde (dolu) bot ölmesin diye enerjisi her karede doldurulur: dövüş 120 sn ya da boss ölene kadar sürer, en az 20 saldırı görülür.
function dovus(tohum, sigKapat, dolu) {
  const { W, hatalar } = yukle({ tohum });
  W.SIG.off = sigKapat ? 1 : 0;
  bolumBaslat(W, ST); const b = dovusBaslat(W); const izc = izci(W);
  W.P.inv = 0; W.Kr.inv = 0; W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp;
  let hasar = 0, f = 0, olum = 0, onceki = '';
  const vur = [], bir = [];
  for (; f < 7200; f++) {
    for (const k in W.keys) W.keys[k] = false;
    if (!b.alive || W.S.boss !== b) break;
    if (W.S.mode === 'dead') { olum = 1; break; }
    const d = cen(b).x - cen(W.P).x, ad = Math.abs(d), yon = d > 0 ? 'ArrowRight' : 'ArrowLeft', geri = d > 0 ? 'ArrowLeft' : 'ArrowRight';
    const uzak = f % 240 >= 120 && W.P.en >= 50;
    if (W.P.en < 25 && ad < 160) W.keys[geri] = true;
    else if (uzak) { if (ad < 150) W.keys[geri] = true; else if (ad > 250) W.keys[yon] = true; }
    else if (ad > 34) W.keys[yon] = true;
    else if (Math.sign(d) !== W.P.face) W.keys[yon] = true;
    if (ad < 60 && f % 10 === 0) W.pressed.KeyQ = true;
    if (f % 97 === 0) W.pressed.ArrowUp = true;
    if (f % 211 === 0) { W.keys[yon] = true; W.keys[geri] = false; W.pressed.KeyE = true; }
    if (dolu) W.P.en = W.P.maxEn;
    const en0 = W.P.en, s0 = b.state, hp0 = s0 === 'sigc' && b.sigHP; // yalnız alfanın hücum teması sayılır (dalga düşmanları değil)
    adim(W); izc.bak();
    if (!(W.P.hurtT > .2 && W.P.en < en0) && W.S.mode === 'play') W.P.en = Math.max(W.P.en, en0); // enerji yalnız hasarla düşer (zamanla tükenme ve atılma bedeli geri verilir); kalkan önden vuruşu kestiği için bot yoksa 13 sn'de söner
    if (W.P.hurtT > .2 && W.P.en < en0) { hasar += en0 - W.P.en; if ((s0 === 'sigc' || b.state === 'sigc') && b.sigHP && !hp0) { vur[vur.length - 1] = 1; bir[bir.length - 1] += en0 - W.P.en; } }
    if (b.state === 'sigw' && onceki !== 'sigw') { vur.push(0); bir.push(0); }
    onceki = b.state;
  }
  if (vur.length && sald(b.state) && !vur[vur.length - 1]) { vur.pop(); bir.pop(); } // dövüş sonunda yarım kalan saldırı
  return { sure: f / 60, hasar, olum, bitti: !b.alive, sigN: vur.length, sigS: vur.reduce((x, y) => x + y, 0), sigB: Math.max(0, ...bir), hata: hatalar.length };
}
function dovusOlcum() {
  const on = [], off = [];
  const dl = [];
  for (let t = 1; t <= 12; t++) { on.push(dovus(500 + t, false)); off.push(dovus(500 + t, true)); }
  for (let t = 1; t <= 24; t++) dl.push(dovus(500 + t, false, true)); // isabet ölçümü 24 tohum (12 tohumda saldırı sayısı ~35, oran gürültüsü ±8 puan)
  const oz = l => ({ olum: l.reduce((s, x) => s + x.olum, 0), sure: l.reduce((s, x) => s + x.sure, 0) / l.length, hasar: l.reduce((s, x) => s + x.hasar, 0) / l.length, top: l.reduce((s, x) => s + x.hasar, 0), bitti: l.filter(x => x.bitti).length, sig: l.reduce((s, x) => s + x.sigN, 0), sigS: l.reduce((s, x) => s + x.sigS, 0), sigB: Math.max(...l.map(x => x.sigB)), hata: l.reduce((s, x) => s + x.hata, 0) });
  const A = oz(on), Kp = oz(off);
  const satir = (ad, o) => `${ad}: ölüm ${o.olum}/12 (%${(o.olum / 12 * 100).toFixed(0)}), boss ölen ${o.bitti}/12, ort. süre ${o.sure.toFixed(1)} sn, toplam alınan hasar ${o.top.toFixed(0)} (ort. ${o.hasar.toFixed(1)}), imza saldırı ${o.sig} (Liam'ı vuran ${o.sigS})`;
  bilgi(`dövüş ${satir('SIG kapalı', Kp)}`);
  bilgi(`dövüş ${satir('SIG açık  ', A)}`);
  bilgi(`dövüş tohum başına (açık/kapalı süre, hasar): ${on.map((x, i) => `${x.sure.toFixed(0)}/${off[i].sure.toFixed(0)} ${x.hasar.toFixed(0)}/${off[i].hasar.toFixed(0)}${x.olum ? ' Ö' : ''}${off[i].olum ? ' ö' : ''}`).join(' · ')}`);
  const D = oz(dl), oran = D.sig ? D.sigS / D.sig : 0;
  bilgi(`dövüş (isabet ölçümü, enerji dolu) SIG açık: ort. süre ${D.sure.toFixed(1)} sn, toplam alınan hasar ${D.top.toFixed(0)}, imza saldırı ${D.sig} (Liam'ı vuran ${D.sigS})`);
  dogrula('dövüş: imza saldırı yalnız SIG açıkken', A.sig > 0 && Kp.sig === 0, `açık ${A.sig}, kapalı ${Kp.sig}`);
  dogrula('dövüş: en az 20 imza saldırısı (isabet ölçümü)', D.sig >= 20, `${D.sig}`);
  dogrula('dövüş: habersiz hareketli bot saldırıların %25-70\'inde vurulur', oran >= .25 && oran <= .7, `${D.sigS}/${D.sig} (%${(oran * 100).toFixed(0)})`); /* lider kararı (G-074): bant RNG akışına duyarlı; ölçülen %44/%38/%53, akış değişince %52/%61 oldu. 0,25-0,70 akıl sağlığı bandı */
  bilgi(`dövüşte bir hücum sırasında alınan en çok hasar ${Math.max(A.sigB, D.sigB).toFixed(1)} (aynı karelerde dalga düşmanlarının vuruşu da girebilir; ölçüt 5 yalın kaçış denemelerinden)`);
  dogrula('dövüş hata', !A.hata && !Kp.hata && !D.hata, `${A.hata + Kp.hata + D.hata}`);
}

// 6. temizlik
function temizlik() {
  // boss saldırı ortasında ölür
  for (const durum of ['sigw', 'sigc']) {
    const { W, hatalar } = yukle({ tohum: 81 + ST });
    bolumBaslat(W, ST); const b = dovusBaslat(W); const izc = izci(W);
    W.E.splice(0, W.E.length, b); const y = yerAcik(W, b, rastgele(6)); Object.assign(b, ALFA0, { x: y.bx - b.w / 2, y: W.L.bossA.y - b.h }); W.P.x = y.px - W.P.w / 2; W.P.inv = 99;
    if (bekle(W, () => b.state === durum, 200, () => { W.P.inv = 99; izc.bak(); }) < 0) { dogrula(`boss ölümü (${durum})`, false, 'duruma gelinmedi'); continue; }
    W.hurtEnemy(b, 99999, { type: 'q', dir: 1, x: b.x, kb: 0 });
    for (let f = 0; f < 150; f++) { W.P.inv = 99; adim(W); }
    cizimSay = 0; W.draw(); const hat = cizimSay;
    const a = W.L.bossA, kapi = c => { let k = 0; for (let yy = 0; yy < 17; yy++) if (W.L.t[yy * W.L.cols + c] === 4) k++; return k; };
    const d = durumDenetle(W);
    dogrula(`boss ${durum} sırasında ölür`, a.dead && W.S.boss === null && !b.alive && !kapi(a.gx0) && !kapi(a.gx1) && !hat && !d.length && !hatalar.length,
      `ölü=${a.dead}, S.boss=${W.S.boss ? 'var' : 'yok'}, kapı ${kapi(a.gx0)}/${kapi(a.gx1)}, hat çizimi ${hat}, ${d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz'}`);
  }
  // Liam saldırı ortasında ölür: ölüm ekranında hat yok; restart sonrası yeni alfa saldırıda değil, zamanlayıcı sıfırdan
  for (const durum of ['sigw', 'sigc']) {
    const { W, hatalar } = yukle({ tohum: 82 + ST });
    bolumBaslat(W, ST); const b = dovusBaslat(W);
    W.E.splice(0, W.E.length, b); const y = yerAcik(W, b, rastgele(7)); Object.assign(b, ALFA0, { x: y.bx - b.w / 2, y: W.L.bossA.y - b.h }); W.P.x = y.px - W.P.w / 2;
    if (bekle(W, () => b.state === durum, 200, () => { W.P.inv = 99; }) < 0) { dogrula(`Liam ölümü (${durum})`, false, 'duruma gelinmedi'); continue; }
    cizimSay = 0; W.draw(); const hatCanli = cizimSay;
    W.P.inv = 0; W.P.dashT = 0; W.P.en = 1; W.hurtPlayer(50, cen(b).x);
    const olu = W.S.mode === 'dead';
    adim(W, 60); cizimSay = 0; W.draw(); const hatOlu = cizimSay;
    W.restart();
    const temiz1 = W.E.length === 0 && W.S.boss === null && W.S.mode === 'play';
    let b2 = null;
    try { b2 = dovusBaslat(W); } catch (e) { dogrula(`restart (${durum})`, false, e.message); continue; }
    const sg = W.SIG[K], taze = b2 !== b && !sald(b2.state) && b2.sigT > sg.cd - 3;
    adim(W, 30); W.draw();
    const d = durumDenetle(W);
    dogrula(`Liam ${durum} sırasında öldü, restart`, olu && hatCanli > 0 && hatOlu === 0 && temiz1 && taze && !d.length && !hatalar.length,
      `ölüm=${olu}, hat çizimi canlıyken ${hatCanli} ölüm ekranında ${hatOlu}, restart sonrası temiz=${temiz1}, yeni alfa ${b2.state} sigT=${(+b2.sigT).toFixed(2)}, ${d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz'}`);
  }
  // ana menüye dönüş saldırı ortasında: menüde hat yok; yeni oyunda 3. bölüm dövüşü temiz başlar
  for (const durum of ['sigw', 'sigc']) {
    const { W, hatalar, sb } = yukle({ tohum: 84 + ST });
    bolumBaslat(W, ST); const b = dovusBaslat(W);
    W.E.splice(0, W.E.length, b); const y = yerAcik(W, b, rastgele(8)); Object.assign(b, ALFA0, { x: y.bx - b.w / 2, y: W.L.bossA.y - b.h }); W.P.x = y.px - W.P.w / 2;
    if (bekle(W, () => b.state === durum, 200, () => { W.P.inv = 99; }) < 0) { dogrula(`ana menü (${durum})`, false, 'duruma gelinmedi'); continue; }
    sb.__goTitle();
    cizimSay = 0; W.draw(); const hatMenu = cizimSay;
    const menu = W.S.mode === 'title' && !(W.S.boss && W.S.boss.alive && sald(W.S.boss.state)) && !W.E.some(e => e.giant);
    bolumBaslat(W, ST); let b2 = null;
    try { b2 = dovusBaslat(W); } catch (e) { dogrula(`ana menü (${durum})`, false, e.message); continue; }
    const sg = W.SIG[K], taze = b2 !== b && !sald(b2.state) && b2.sigT > sg.cd - 3;
    const d = durumDenetle(W);
    dogrula(`ana menüye dönüş ${durum} sırasında`, menu && hatMenu === 0 && taze && !d.length && !hatalar.length,
      `menü=${menu}, menüde hat çizimi ${hatMenu}, yeni alfa ${b2.state} sigT=${(+b2.sigT).toFixed(2)}, ${d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz'}`);
  }
}

{
  const { W } = yukle({ tohum: 1 });
  const s = W.SIG && W.SIG[K];
  dogrula('SIG.brute', !!s && s.tel >= .6 && s.dmg > 0 && s.dmg <= 1 && s.cd >= 5 && s.cd <= 7 && s.vmax < VMAX, s ? JSON.stringify(s) : 'yok');
  if (!s) { console.log(`İMZA KALKAN: KALDI`); process.exit(1); }
}
esitlik();
kacisTum();
temizlik();
dovusOlcum();
dogrula('bir saldırının hasarı (birikmiş) <= normal vuruş', ENCOK > 0 && ENCOK <= Math.round(NORMAL), `en çok ${ENCOK.toFixed(1)}, normal vuruş ${NORMAL.toFixed(1)}`);
dogrula('kare kare (hız < 900, karo, arena)', IZ.kare > 0 && !IZ.ihlal.length, `${IZ.kare} saldırı karesi, en yüksek hız ${IZ.enHiz.toFixed(0)} px/sn; ${IZ.ihlal.length ? IZ.ihlal.slice(0, 5).join('; ') : 'temiz'}`);
try { fs.unlinkSync(KDOSYA); } catch {}
const sure = ((Date.now() - T0) / 1000).toFixed(1);
console.log(kaldi ? `İMZA KALKAN: KALDI (${kaldi} denetim, ${sure} sn)` : `İMZA KALKAN: GEÇTİ (${sure} sn)`);
process.exit(kaldi ? 1 : 0);
