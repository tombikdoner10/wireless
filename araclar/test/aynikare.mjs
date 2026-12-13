// G-019 testi: boss ile oyuncu (Liam ya da Lora) aynı step'te ölünce ölüm ekranındaki düğme metni
// restart() sonrası gidilen dalla tutarlı olmalı ve oyun kilitlenmemeli.
// Aynı kare doğal yoldan kurulur: updProj sırasıyla önce düşman mermisi kurbana, sonra Ark Mermisi boss'a çarpar
// (ya da ters sıra). Boss canı 1, kurbanın canı/enerjisi 1.
// Çalıştırma: node araclar/test/aynikare.mjs [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined);
const BOSS_METIN = 'Boss dövüşünü tekrar dene';
let kaldi = 0;
const dogrula = (ad, kosul, bilgi) => { if (!kosul) kaldi++; console.log(`${kosul ? 'GEÇTİ' : 'KALDI'} ${ad}: ${bilgi}`); };
const cen = o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 });

function bekle(W, kosul, sinir, her) {
  for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); }
  return kosul() ? sinir : -1;
}
const koru = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; W.P.inv = 99; };

// Boss dövüşünü başlatır (akis.mjs ile aynı yol: oyuncu arenaya ışınlanır, spawnBoss kendiliğinden çalışır).
function dovusBaslat(W) {
  const a = W.L.bossA;
  W.E.length = 0;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.P.vx = W.P.vy = 0;
  W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2; W.Kr.vx = W.Kr.vy = 0;
  const n = bekle(W, () => W.inBossFight() && W.S.boss, 120, () => koru(W));
  if (n < 0) throw new Error('boss tetiklenmedi');
  bekle(W, () => false, 120, () => koru(W)); // giriş/iniş bitsin
}

// kurban: 'liam' | 'lora'; sira: 'olum-once' (kurban mermisi önce) | 'boss-once'
function senaryo(s, kurban, sira) {
  const ad = `bölüm ${s} ${kurban} ${sira}`;
  const { W, hatalar, sb } = oyunuYukle({ dosya: DOSYA, tohum: 40 + s, ses: false });
  const btn = () => sb.document.querySelector('#againBtn').textContent;
  bolumBaslat(W, s);
  dovusBaslat(W);
  const a = W.L.bossA, b = W.S.boss, L0 = W.L;
  if (!b || !b.alive) { dogrula(ad, false, 'boss canlı değil'); return; }
  W.E.splice(0, W.E.length, b); W.proj.length = 0;
  W.S.hitstop = 0; W.S.hsAcc = 0; W.S.slow = 0;
  W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp;
  b.hp = 1;
  const hedef = kurban === 'liam' ? W.P : W.Kr;
  if (kurban === 'liam') { W.P.inv = 0; W.P.dashT = 0; W.P.en = 1; }
  else { W.P.inv = 99; W.Kr.inv = 0; W.Kr.hp = 1; W.Kr.pull = W.Kr.thrown = W.Kr.spin = null; W.Kr.carried = false; }
  const hc = cen(hedef), bc = cen(b);
  const dusman = { k: 'glob', x: hc.x, y: hc.y, vx: 0, vy: 0, life: 1, dmg: 500, en: true };
  const ark = { k: 'bolt', x: bc.x, y: bc.y, vx: 0, vy: 0, life: 1, dmg: 999, hit: new Set(), f: 1 };
  if (sira === 'olum-once') W.proj.push(dusman, ark); else W.proj.push(ark, dusman);
  adim(W, 1);
  const mod = W.S.mode, metin = btn(), bossOlu = !!a.dead;
  console.log(`  ${ad}: kare sonu mod=${mod} boss ölü=${bossOlu} düğme="${metin}"`);
  if (sira === 'boss-once') {
    // boss önce ölünce bossDead Liam'ı (P.inv 2.5, en>=45) ve Lora'yı (Kr.inv 2.5, G-071a) korur: ölüm olmamalı
    dogrula(ad, mod === 'play' && bossOlu, `mod=${mod}, boss ölü=${bossOlu} (beklenen: play, boss ölü)`);
    if (kurban === 'lora') { // G-071a: boss ölümünden hemen sonra (1 sn içinde) Lora'ya ölümcül hasar
      adim(W, 30); W.hurtLora(9999, cen(W.Kr).x);
      dogrula(`${ad} sonrası Lora'ya ölümcül hasar (G-071a)`, W.S.mode === 'play' && W.Kr.hp > 0, `mod=${W.S.mode}, Lora canı ${W.Kr.hp}`);
    }
    return;
  }
  if (mod !== 'dead') { dogrula(ad, false, `ölüm ekranına geçilmedi (mod ${mod})`); return; }
  adim(W, 60); W.draw();
  const bossDugme = metin === BOSS_METIN;
  W.restart();
  const dal = W.L !== L0 ? 'bölüm başı' : (!a.started && !a.dead && W.S.boss === null && W.E.length === 0) ? 'boss' : 'diğer';
  dogrula(`${ad} tutarlılık`, bossDugme === (dal === 'boss'), `düğme="${metin}", restart dalı=${dal}`);
  dogrula(`${ad} mod`, W.S.mode === 'play', `restart sonrası mod=${W.S.mode}`);
  const d = durumDenetle(W);
  dogrula(`${ad} durum`, !d.length && !hatalar.length, d.concat(hatalar.map(h => h.split('\n')[0])).join('; ') || 'temiz');
  // kilit yok: boss dövüşü yeniden başlatılıp bitirilebilmeli
  const a2 = W.L.bossA;
  try { dovusBaslat(W); } catch (e) { dogrula(`${ad} yeniden dövüş`, false, e.message); return; }
  const b2 = W.S.boss;
  W.hurtEnemy(b2, 99999, { type: 'q', dir: 1, x: b2.x, kb: 0 });
  const n = bekle(W, () => a2.dead && W.S.boss === null && W.S.mode === 'play', 300, () => koru(W));
  dogrula(`${ad} yeniden dövüş`, n >= 0, `boss ölü=${a2.dead}, mod=${W.S.mode}`);
}

for (let s = 1; s <= 5; s++) for (const kurban of ['liam', 'lora']) for (const sira of ['olum-once', 'boss-once']) {
  try { senaryo(s, kurban, sira); } catch (e) { dogrula(`bölüm ${s} ${kurban} ${sira}`, false, `hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
}
console.log(kaldi ? `SONUÇ: ${kaldi} denetim KALDI` : 'SONUÇ: bütün denetimler GEÇTİ');
process.exit(kaldi ? 1 : 0);
