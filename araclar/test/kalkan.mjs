// Kalkan kapısı (G-072, ekip isteği): sıradan Kalkanlı'nın kalkanı SHB.n. bloklanan Liam vuruşunda kırılır.
// Sınananlar:
//  1. Önden yakın dövüş (q), atılma (e) ve atış (w): 3 bloklanan vuruşta kalkan durur, 4.'de kırılır; kırılan vuruş da bloklanır (%75 kesik).
//  2. Kırılınca zombi SHB.st (0,8) sn sersemler; sersemleme bitince önden tam hasar geçer, kalkan geri gelmez.
//  3. Sayaç zamanla sıfırlanmaz: iki vuruş, 10 sn oyun, iki vuruş daha -> kırılır.
//  4. Alfa (giant) Kalkanlı 12 bloklanan vuruşta kırılmaz.
//  5. Lora yolları (r topaç, pull çekiş, boom patlama) sıradan ve alfada kalkanı hemen kırar, 1,6 sn sersemletir; sayaç 2'deyken de.
//  6. Gerçek Q tuşuyla bot, iki şemada (Klasik ve Fare + WASD): önden vuran bot kalkanı kırar ve öldürür; arkadan vuruş sayısı ölçülür.
//  7. Mutasyonlar (--mutasyonsuz ile atlanır): kırılma yok; sayaç zaman aşımıyla sıfırlanıyor; alfa da kırılıyor. Her biri kapıyı kaldırmalı.
// Çalıştırma: node araclar/test/kalkan.mjs [--dosya yol] [--olc] [--mutasyonsuz]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html'));
const OLC = process.argv.includes('--olc'), MUTASYON = !process.argv.includes('--mutasyonsuz');
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const yakin = (a, b) => Math.abs(a - b) < 1e-6;

function kur(dosya, bolum = 3, tohum = 1) {
  const y = oyunuYukle({ dosya, tohum, ses: false }), W = y.W;
  bolumBaslat(W, bolum);
  W.E.length = 0; W.S.say = null; W.S.sayQ = []; W.S.cardT = 0;
  adim(W, 40);
  W.P.inv = 99; W.P.face = 1; W.P.vx = 0;
  return y;
}
function kalkanli(W, giant = false) {
  const P = W.P, e = W.mkEnemy('brute', P.x + P.w + 40, P.y + P.h, false);
  e.hp = e.max = 99999; e.awake = true; e.face = -1; e.stun = 0;
  if (giant) e.giant = true;
  W.E.push(e); return e;
}
// önden (kalkan tarafı) ya da arkadan vuruş
function vur(W, e, tip, dmg = 10, arka = false) {
  const c = cen(e), yon = arka ? -e.face : e.face;
  const once = e.hp;
  W.hurtEnemy(e, dmg, { x: c.x + yon * 30, dir: -yon, kb: 60, type: tip });
  return once - e.hp;
}

function sina(dosya) {
  const s = [];
  const bek = (ad, kos) => { if (!kos) s.push(ad); };
  // 1-2
  for (const tip of ['q', 'e', 'w']) {
    const { W } = kur(dosya), e = kalkanli(W), m = W.P.dmgM;
    for (let i = 1; i <= 3; i++) { e.stun = 0; const h = vur(W, e, tip); bek(`${tip}: ${i}. vuruşta kalkan durmalı`, e.shield === true); bek(`${tip}: ${i}. vuruş %25 geçmeli (${h})`, yakin(h, 10 * m * .25)); }
    e.stun = 0; const h4 = vur(W, e, tip);
    bek(`${tip}: 4. vuruşta kalkan kırılmalı`, e.shield === false);
    bek(`${tip}: kırılan vuruş da bloklanmalı (${h4})`, yakin(h4, 10 * m * .25));
    bek(`${tip}: sersemleme 0,8 olmalı (${e.stun})`, yakin(e.stun, .8));
    adim(W, 30);
    bek(`${tip}: 0,5 sn sonra sersem sürmeli (${e.stun.toFixed(3)})`, e.stun > 0 && e.stun < .4);
    adim(W, 30);
    bek(`${tip}: 1 sn sonra sersemleme bitmeli (${e.stun})`, e.stun <= 0);
    e.face = P_yonu(W, e);
    const h5 = vur(W, e, tip);
    bek(`${tip}: kırıldıktan sonra önden tam hasar (${h5} / ${10 * m})`, yakin(h5, 10 * m) && e.shield === false);
  }
  // 3
  {
    const { W } = kur(dosya), e = kalkanli(W);
    vur(W, e, 'q'); vur(W, e, 'q');
    for (let i = 0; i < 600; i++) { adim(W); e.hp = 99999; W.P.inv = 99; }
    bek('10 sn sonra kalkan hâlâ durmalı', e.shield === true);
    e.stun = 0; vur(W, e, 'q'); bek('10 sn sonra 3. vuruşta kalkan durmalı', e.shield === true);
    e.stun = 0; vur(W, e, 'q'); bek('sayaç zamanla sıfırlanmamalı: 10 sn arayla 2+2 vuruşta kırılmalı', e.shield === false);
  }
  // 4
  {
    const { W } = kur(dosya), e = kalkanli(W, true);
    for (let i = 0; i < 12; i++) { e.stun = 0; e.hitC = 0; e.roarCd = 99; vur(W, e, i % 3 ? 'q' : 'w'); }
    bek('alfa Kalkanlı 12 bloklanan vuruşta kırılmamalı', e.shield === true);
  }
  // 5
  for (const giant of [false, true]) for (const tip of ['r', 'pull', 'boom']) for (const once of [0, 2]) {
    const { W } = kur(dosya), e = kalkanli(W, giant);
    for (let i = 0; i < once; i++) { e.stun = 0; vur(W, e, 'q'); }
    e.stun = 0; e.hitC = 0; e.roarCd = 99; vur(W, e, tip);
    const ad = `${giant ? 'alfa' : 'sıradan'} ${tip} (önce ${once} blok)`;
    bek(`${ad}: kalkan kırılmalı`, e.shield === false);
    bek(`${ad}: sersemleme 1,6 olmalı (${e.stun})`, yakin(e.stun, 1.6));
  }
  // 6
  for (const sema of [0, 1]) {
    const r = bot(dosya, false, sema);
    bek(`bot (${sema ? 'Fare + WASD' : 'Klasik'}) önden: kalkan kırılmalı`, r.kirildi);
    bek(`bot (${sema ? 'Fare + WASD' : 'Klasik'}) önden: öldürmeli`, r.vurus > 0);
    bek(`bot (${sema ? 'Fare + WASD' : 'Klasik'}) önden: kırılma 4. bloklanan vuruşta (${r.kirilmaVurus})`, r.kirilmaVurus === 4);
  }
  return s;
}
function P_yonu(W, e) { return Math.sign(cen(W.P).x - cen(e).x) || -1; }

// Bot: Kalkanlı Liam'ın önünde yerinde tutulur; bot saldırı tuşuna basar. Vuruş = can düşüşü.
// arka: zombi Liam'a sırtını döner. sema: 0 Klasik, 1 Fare + WASD (saldırı iç kodu mapKey / MAPN.M0 ile)
function bot(dosya, arka, sema = 1, bolum = 3) {
  const { W } = kur(dosya, bolum), P = W.P, Kr = W.Kr;
  if (W.K1) W.K1.ctlSet(sema);
  const kod = W.K1 ? (sema ? 'KeyQ' : W.K1.mapKey({ key: 'q', code: 'KeyQ' })) : 'KeyQ';
  const e = W.mkEnemy('brute', P.x + P.w + 6, P.y + P.h, false); e.awake = true; W.E.push(e);
  const ex = e.x, kx = Kr.x - 400;
  let vurus = 0, blok = 0, kirildi = false, kirilmaVurus = -1, son = e.hp;
  for (let k = 0; k < 6000 && e.alive; k++) {
    if (k % 5 === 0) W.pressed[kod] = true;
    e.x = ex; e.face = arka ? 1 : -1; e.cd = 9; e.state = 'idle'; e.vx = 0; e.kb = 0;
    P.inv = 99; P.face = 1; P.vx = 0; Kr.x = kx; Kr.vx = 0;
    const kalkanVardi = e.shield, sersem = e.stun > 0;
    adim(W);
    if (e.hp < son || !e.alive) { vurus++; if (kalkanVardi && !sersem && !arka) blok++; if (kalkanVardi && !e.shield) { kirildi = true; kirilmaVurus = blok; } }
    son = e.hp;
  }
  return { vurus: e.alive ? -1 : vurus, blok, kirildi, kirilmaVurus, can: e.max };
}

function mutasyon(ad, eski, yeni) {
  const html = fs.readFileSync(DOSYA, 'utf8');
  if (!html.includes(eski)) return `mutasyon "${ad}": kaynak parçası bulunamadı`;
  const yol = path.join(os.tmpdir(), `kalkan_mut_${process.pid}_${ad.replace(/\W+/g, '_')}.html`);
  fs.writeFileSync(yol, html.replace(eski, yeni));
  try { const s = sina(yol); return s.length ? null : `mutasyon "${ad}" yakalanmadı`; }
  finally { fs.unlinkSync(yol); }
}

const t0 = Date.now(), sorunlar = sina(DOSYA);
if (OLC) {
  for (const b of [3, 4, 5]) {
    const o = bot(DOSYA, false, 1, b), a = bot(DOSYA, true, 1, b);
    console.log(`ölçüm ${b}. bölüm (can ${o.can}): önden ${o.vurus} vuruş (blok ${o.blok}), arkadan ${a.vurus} vuruş`);
  }
}
if (MUTASYON) {
  const K = "(blocked&&!e.giant&&(e.shBk=(e.shBk||0)+1)>=SHB.n)";
  for (const [ad, eski, yeni] of [
    ['kırılma yok', K, 'false'],
    ['sayaç zaman aşımıyla sıfırlanıyor', K, "(blocked&&!e.giant&&(e.shBk=(S.time-(e.shT||-99)<3?(e.shBk||0):0)+1,e.shT=S.time,e.shBk)>=SHB.n)"],
    ['alfa da kırılıyor', K, "(blocked&&(e.shBk=(e.shBk||0)+1)>=SHB.n)"],
  ]) { const m = mutasyon(ad, eski, yeni); if (m) sorunlar.push(m); }
}
const sn = ((Date.now() - t0) / 1000).toFixed(1);
if (sorunlar.length) { console.log(`KALKAN KALDI (${sorunlar.length}) ${sn} sn`); for (const s of sorunlar) console.log(' - ' + s); process.exit(1); }
console.log(`KALKAN GEÇTİ: 4. bloklanan vuruşta kırılma, 0,8 sn sersemleme, tam hasar, zaman aşımı yok, alfa ve Lora yolları, iki şemada bot${MUTASYON ? ', 3 mutasyon yakalandı' : ''} (${sn} sn)`);
