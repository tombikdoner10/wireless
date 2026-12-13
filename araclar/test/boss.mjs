// G-026 testi: Kuluçka giriş animasyonu (intro) sırasında can %60 ya da %30 eşiğinin altına inerse
// faz geçişi intro'yu kesmez; intro bitince boss zemine oturur ve faz geçişi gerçekleşir.
// Intro dışındaki faz davranışı eski kodla aynı kalır (iz özeti aynı olmalı).
// Çalıştırma: node araclar/test/boss.mjs [--dosya yol]
import { createHash } from 'node:crypto';
import { oyunuYukle, adim, bolumBaslat } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined);
const INTRO_SURE = 1.6;
let kaldi = 0;
const dogrula = (ad, kosul, bilgi) => { if (!kosul) kaldi++; console.log(`${kosul ? 'GEÇTİ' : 'KALDI'} ${ad}: ${bilgi}`); };

// Bölüm 5'te Kuluçka'yı spawnBoss ile aynı başlangıçla kurar; diğer düşmanlar çıkarılır.
function kur(durum) {
  const { W } = oyunuYukle({ dosya: DOSYA, tohum: 7, ses: false });
  bolumBaslat(W, 5);
  const a = W.L.bossA;
  if (!a) throw new Error('bölüm 5 için bossA yok');
  W.E.splice(0);
  const b = W.mkEnemy('boss', a.x1 - 150, a.y, false);
  b.awake = true; b.face = -1; b.hp = b.max = W.ZT.boss.hp; b.t = 0;
  b.state = durum.state; b.cd = durum.cd;
  if (durum.state === 'intro') b.y += b.h;
  W.E.push(b); W.S.boss = b;
  return { W, b, zemin: a.y - b.h };
}

// Giriş sırasında hasar: intro 20. karede kesilmeden hp düşürülür, 240 kare izlenir.
function girisSenaryosu(oran, ad) {
  const { W, b, zemin } = kur({ state: 'intro', cd: 1 });
  let ilkWalk = null, ph2 = null, ph3 = null;
  for (let f = 1; f <= 240; f++) {
    W.P.inv = 99;
    if (f === 20) b.hp = Math.round(b.max * oran);
    adim(W, 1);
    if (ilkWalk === null && b.state === 'walk') ilkWalk = { f, t: b.t };
    if (ph2 === null && b.ph2s) ph2 = f;
    if (ph3 === null && b.ph3s) ph3 = f;
  }
  const dy = b.y - zemin;
  dogrula(`${ad} intro tamamlandı`, ilkWalk && ilkWalk.t >= INTRO_SURE - 0.02, `intro'nun walk'a geçtiği an t=${ilkWalk ? ilkWalk.t.toFixed(3) : 'yok'} s (beklenen >= ${INTRO_SURE})`);
  dogrula(`${ad} faz geçişi`, ph2 !== null && (oran >= 0.3 || ph3 !== null), `ph2 kare=${ph2}, ph3 kare=${ph3}`);
  dogrula(`${ad} zemin`, Math.abs(dy) <= 1, `son y - zemin = ${dy.toFixed(1)} px (h=${b.h})`);
}

// Intro dışında (walk) faz geçişi: tek karede ph2s, cd 0.4 civarı; sonra 600 karelik iz özeti.
function walkSenaryosu() {
  const { W, b } = kur({ state: 'walk', cd: 5 });
  b.hp = Math.round(b.max * 0.5);
  W.P.inv = 99;
  adim(W, 1);
  dogrula('walk faz geçişi kare 1', b.ph2s === 1 && b.state === 'walk' && b.cd > 0.3 && b.cd <= 0.4, `ph2s=${b.ph2s} state=${b.state} cd=${b.cd.toFixed(3)}`);
  const h = createHash('sha1');
  for (let f = 2; f <= 600; f++) {
    W.P.inv = 99;
    if (f === 200) b.hp = Math.round(b.max * 0.2);
    adim(W, 1);
    h.update(`${f},${b.state},${b.x.toFixed(2)},${b.y.toFixed(2)},${b.hp.toFixed(2)},${b.cd.toFixed(4)},${b.ph2s || 0},${b.ph3s || 0};`);
  }
  console.log(`İZ ${h.digest('hex')}`);
}

girisSenaryosu(0.5, 'giriş %50');
girisSenaryosu(0.2, 'giriş %20');
walkSenaryosu();
console.log(kaldi ? `SONUÇ: ${kaldi} denetim KALDI` : 'SONUÇ: bütün denetimler GEÇTİ');
process.exit(kaldi ? 1 : 0);
