// G-071b testi: ölüm ekranı düğmesinin metni, restart() sonrası gidilen dalla tutarlı olmalı.
// Üç durum, beş bölümün her birinde:
//   baş   : bölüm başından (S.ck) sürülecek  -> 'Bölümden devam et', restart yeni bölüm yükler
//   orta  : arena bitince yazılan bölüm ortası kontrol noktası (S.bck.mid, G-055) -> 'Kontrol noktasından devam et',
//           restart aynı dünyada arena çıkışından sürer
//   boss  : boss dövüşünde ölüm (S.bck, mid yok) -> 'Boss dövüşünü tekrar dene', restart dövüşü sıfırlar
// Ayrıca boss öldükten sonra (arena kaydı boss kaydıyla ezilmiş) ölüm: 'Bölümden devam et'.
// Ölüm doğal yoldan: enerji 0'a çekilir, updPlayer gameOver'ı çağırır. Oyuncu ışınlanır, düşmanlar tek vuruşta ölür.
// Çalıştırma: node araclar/test/ckdugme.mjs [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined);
const M = { bas: 'Bölümden devam et', orta: 'Kontrol noktasından devam et', boss: 'Boss dövüşünü tekrar dene' };
let kaldi = 0;
const dogrula = (ad, kosul, bilgi) => { if (!kosul) kaldi++; console.log(`${kosul ? 'GEÇTİ' : 'KALDI'} ${ad}: ${bilgi}`); };
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
const tekVurus = (W, e) => W.hurtEnemy(e, 99999, { type: 'q', dir: 1, x: e.x, kb: 0 });
function isinla(W, x, y) { const { P, Kr } = W; P.x = x; P.y = y - P.h - 2; P.vx = P.vy = 0; Kr.x = x - 60; Kr.y = y - Kr.h - 2; Kr.vx = Kr.vy = 0; }
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); } return kosul() ? sinir : -1; }

function arenaBitir(W, a) {
  W.E.length = 0; isinla(W, a.x0 + 200, a.y);
  if (bekle(W, () => a.started, 120, () => doldur(W)) < 0) throw new Error('arena başlamadı');
  if (bekle(W, () => a.done, 60 * 30, () => { doldur(W); for (const e of W.E) if (e.arena && e.alive) tekVurus(W, e); }) < 0) throw new Error('arena bitmedi');
  adim(W, 10);
}
function bossBaslat(W) {
  const a = W.L.bossA; W.E.length = 0; isinla(W, a.x0 + 200, a.y);
  if (bekle(W, () => W.inBossFight() && W.S.boss, 120, () => doldur(W)) < 0) throw new Error('boss tetiklenmedi');
  bekle(W, () => false, 120, () => doldur(W));
}
// doğal ölüm: enerjiyi sıfırla, bir adım at; ölüm ekranı 900 ms sonra (setTimeout sahte) açılır, düğme metni gameOver'da yazılır
function ol(W) { for (let k = 0; k < 20 && W.S.mode !== 'dead'; k++) { W.P.inv = 0; W.P.en = 0; adim(W, 1); } /* G-074: Lora'nın enerji darbesi (16 karede bir +3,65) ölüm karesine denk gelirse en>0 kalır; enerji 20 kareye kadar 0'da tutulur */ if (W.S.mode !== 'dead') throw new Error('ölüm olmadı (mod ' + W.S.mode + ')'); adim(W, 30); W.draw(); }

function senaryo(s, durum) {
  const ad = `bölüm ${s} ${durum}`;
  const { W, hatalar, sb } = oyunuYukle({ dosya: DOSYA, tohum: 70 + s, ses: false });
  const btn = () => sb.document.querySelector('#againBtn').textContent;
  bolumBaslat(W, s); W.S.cardT = 0;
  const a = W.L.arenas[0];
  if (durum === 'orta' && !a) { console.log(`  ${ad}: bölümde arena yok, atlandı`); return; }
  if ((durum === 'orta' || durum === 'boss-sonrası') && a) arenaBitir(W, a);
  if (durum === 'boss' || durum === 'boss-sonrası') bossBaslat(W);
  if (durum === 'boss-sonrası') { tekVurus(W, W.S.boss); if (bekle(W, () => W.L.bossA.dead && W.S.boss === null, 300, () => doldur(W)) < 0) throw new Error('boss ölmedi'); adim(W, 30); }
  const L0 = W.L;
  ol(W);
  const metin = btn(), bek = durum === 'orta' ? M.orta : durum === 'boss' ? M.boss : M.bas;
  dogrula(`${ad} metin`, metin === bek, `düğme="${metin}" (beklenen "${bek}")`);
  W.restart();
  let dal;
  if (W.L !== L0) dal = 'bas';
  else if (a && W.S.bck && W.S.bck.mid === a && Math.abs(W.P.x - (a.x1 - 70)) < 1) dal = 'orta';
  else if (W.S.boss === null && !W.L.bossA.started && !W.L.bossA.dead) dal = 'boss';
  else dal = 'diğer';
  const bekDal = durum === 'boss-sonrası' ? 'bas' : durum;
  dogrula(`${ad} dal`, dal === bekDal, `restart dalı=${dal} (beklenen ${bekDal})`);
  dogrula(`${ad} mod`, W.S.mode === 'play', `restart sonrası mod=${W.S.mode}`);
  adim(W, 60);
  const d = durumDenetle(W);
  dogrula(`${ad} durum`, !d.length && !hatalar.length, d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz');
}

for (let s = 1; s <= 5; s++) for (const durum of ['bas', 'orta', 'boss', 'boss-sonrası']) {
  try { senaryo(s, durum); } catch (e) { dogrula(`bölüm ${s} ${durum}`, false, `hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
}
console.log(kaldi ? `SONUÇ: ${kaldi} denetim KALDI` : 'SONUÇ: bütün denetimler GEÇTİ');
process.exit(kaldi ? 1 : 0);
