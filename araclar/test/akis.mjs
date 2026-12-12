// Kapı 4: akış testi. Boss, arena, pilon, bölüm zinciri (1→5), iki son ve boss dövüşünde ölüm akışları
// Node içinde sınanır. Oyuncu ışınlanır ve düşmanlar tek vuruşta öldürülür; gerçek zorluk sınanmaz.
// Bir iddia tutmazsa, hata fırlatılırsa, console.error yazılırsa ya da sayısal durum bozulursa kalır.
// Ses açık koşar (sahte AudioContext; ses hataları console.error sayılır). 'sonlar' müziği <audio> öğesiyle, diğerleri AudioBuffer ile çalar.
// Çalıştırma: node araclar/test/akis.mjs [--tohum 1,2,3] [--dosya yol]
import { oyunuYukle as yukle1, adim as adim1, bolumBaslat, durumDenetle, sesOzeti } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUMLAR = String(arg('tohum', '1,2,3')).split(',').map(Number), DOSYA = arg('dosya', undefined);
const TUS = { preventDefault() {}, repeat: false };
const sorunlar = [];
let iddiaSayisi = 0, adimSayisi = 0;
const adim = (W, n = 1) => { adimSayisi += n; adim1(W, n); };
const sesler = [];
const oyunuYukle = o => { const y = yukle1(o); sesler.push(y.ses); iddia(y.ses && y.W.AC, '[yükleme] sahte ses kurulmadı'); return y; };

class Durdur extends Error {}
// iddia tutmazsa kaydeder ve o senaryoyu durdurur (sonraki adımlar zaten anlamsız olur)
const iddia = (kosul, ileti) => { iddiaSayisi++; if (!kosul) { sorunlar.push(ileti); throw new Durdur(ileti); } };
function senaryo(ad, f) {
  try { f(); } catch (e) { if (!(e instanceof Durdur)) sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : e}`); }
}
// her adımın sonunda: console.error yok, sayısal durum sağlam
function temiz(W, hatalar, yer) {
  iddia(!hatalar.length, `[${yer}] console.error: ${hatalar.splice(0).map(h => h.split('\n').slice(0, 2).join(' | ')).join(' || ')}`);
  const d = durumDenetle(W); iddia(!d.length, `[${yer}] durum bozuk: ${d.join('; ')}`);
}
// kapı sütunundaki kapı karosu (4) sayısı; 0 ise kapı açık
const kapi = (W, c) => { let n = 0; for (let y = 0; y < 17; y++) if (W.L.t[y * W.L.cols + c] === 4) n++; return n; };
const kapilar = (W, a) => [kapi(W, a.gx0), kapi(W, a.gx1)];
const kapali = (W, a) => kapilar(W, a).every(n => n > 0);
const acik = (W, a) => kapilar(W, a).every(n => n === 0);
// oyuncuyu ve Lora'yı verilen zemin hizasına ışınla
function isinla(W, x, y, loraX = x - 60) {
  const { P, Kr } = W;
  P.x = x; P.y = y - P.h - 2; P.vx = P.vy = 0;
  Kr.x = loraX; Kr.y = y - Kr.h - 2; Kr.vx = Kr.vy = 0;
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
const tekVurus = (W, e) => W.hurtEnemy(e, 99999, { type: 'q', dir: 1, x: e.x, kb: 0 });
// koşul sağlanana dek adım at (üst sınırlı); kaç adım sürdüğünü döndürür, sınır aşılırsa -1
function bekle(W, kosul, sinir, her) {
  for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); }
  return kosul() ? sinir : -1;
}

// Boss: tetikle, kapıların kapandığını gör, öldür, kapıların açıldığını gör
// isinlama=false: oyuncu restart() ile dövüşün başladığı yere döndüyse ışınlamadan bekle
function bossTetikle(W, hatalar, yer, isinlama = true) {
  const a = W.L.bossA;
  iddia(a && !a.dead, `[${yer}] bölümde boss alanı yok ya da baştan ölü`);
  if (isinlama) { W.E.length = 0; isinla(W, a.x0 + 200, a.y); }
  const n = bekle(W, () => W.inBossFight() && W.S.boss, 120, () => doldur(W));
  iddia(n >= 0, `[${yer}] boss 2 sn içinde tetiklenmedi (started=${a.started}, S.boss=${!!W.S.boss})`);
  iddia(W.S.boss.alive, `[${yer}] tetiklenen boss canlı değil`);
  iddia(kapali(W, a), `[${yer}] boss dövüşünde kapılar kapanmadı (kapı karosu ${kapilar(W, a).join('/')})`);
  temiz(W, hatalar, yer + ' boss tetik');
}
function bossOldur(W, hatalar, yer) {
  const a = W.L.bossA, b = W.S.boss;
  tekVurus(W, b);
  const n = bekle(W, () => a.dead && W.S.boss === null && !W.inBossFight() && acik(W, a), 300, () => doldur(W));
  iddia(n >= 0, `[${yer}] boss öldürüldükten 5 sn sonra akış kapanmadı (dead=${a.dead}, S.boss=${W.S.boss && W.S.boss.type}, inBossFight=${W.inBossFight()}, kapı=${kapilar(W, a).join('/')})`);
  adim(W, 30);
  temiz(W, hatalar, yer + ' boss ölüm');
}

// Arena: başlat, dalgaları temizle, kapıların açıldığını gör
function arenaGec(W, hatalar, yer) {
  iddia(W.L.arenas && W.L.arenas.length > 0, `[${yer}] bölümde arena yok`);
  W.L.arenas.forEach((ar, i) => {
    const y2 = `${yer} arena#${i}`;
    W.E.length = 0; isinla(W, ar.x0 + 200, ar.y);
    let n = bekle(W, () => ar.started, 120, () => doldur(W));
    iddia(n >= 0, `[${y2}] arena 2 sn içinde başlamadı`);
    iddia(kapali(W, ar), `[${y2}] arena başladı ama kapılar kapanmadı (${kapilar(W, ar).join('/')})`);
    n = bekle(W, () => ar.done, 60 * 30, () => { doldur(W); for (const e of W.E) if (e.arena && e.alive) tekVurus(W, e); });
    iddia(n >= 0, `[${y2}] arena dalgaları 30 sn içinde bitmedi (dalga ${ar.wave}/${ar.waves && ar.waves.length})`);
    iddia(acik(W, ar), `[${y2}] arena bitti ama kapılar açılmadı (${kapilar(W, ar).join('/')})`);
    adim(W, 30);
    temiz(W, hatalar, y2);
  });
}

// Pilon: Lora'yı pilona getir; 1-4'te relic çıkar ve alınır, 5'te S.win
function pilonGec(W, hatalar, yer, s) {
  const st = W.L.station;
  W.E.length = 0; isinla(W, st.x - 40, st.y, st.x - 10);
  let n = bekle(W, () => W.S.stDone, 600, () => doldur(W));
  iddia(n >= 0, `[${yer}] pilon 10 sn içinde etkinleşmedi`);
  if (s >= 5) {
    iddia(W.S.win === true, `[${yer}] 5. bölüm pilonu sonrası S.win true değil`);
    iddia(W.S.mode === 'clear', `[${yer}] 5. bölüm pilonu sonrası mod clear değil: ${W.S.mode}`);
    temiz(W, hatalar, yer + ' pilon');
    return;
  }
  const r = W.S.relic, sk = W.RELIC[s].sk;
  iddia(r && !r.taken, `[${yer}] pilon relic çıkarmadı`);
  iddia(!W.P.unl[sk], `[${yer}] relic alınmadan yetenek ${sk} zaten açık`);
  n = bekle(W, () => W.S.mode !== 'play', 60 * 15, () => {
    doldur(W); const dx = r.x - (W.P.x + W.P.w / 2); W.keys.ArrowRight = dx > 6; W.keys.ArrowLeft = dx < -6;
  });
  W.keys.ArrowRight = W.keys.ArrowLeft = false;
  iddia(n >= 0 && W.S.mode === 'pickup', `[${yer}] relic'e yürününce pickup başlamadı (mod ${W.S.mode})`);
  n = bekle(W, () => W.S.mode !== 'pickup', 60 * 15);
  iddia(n >= 0, `[${yer}] pickup 15 sn içinde bitmedi`);
  iddia(W.P.unl[sk], `[${yer}] relic alındı ama P.unl[${sk}] açılmadı (unl=${JSON.stringify(W.P.unl)})`);
  iddia(r.taken, `[${yer}] relic alındı ama taken false`);
  temiz(W, hatalar, yer + ' relic');
}

// Bölüm sonu: clear → ara sahne(ler) → (1-4) yükseltme ekranı / (5) son seçimi
function bolumSonu(W, hatalar, yer, s) {
  const modlar = new Set([W.S.mode]), hedef = s >= 5 ? 'choice' : 'upgrade';
  const n = bekle(W, () => W.S.mode === hedef, 60 * 300, k => { modlar.add(W.S.mode); if (W.S.mode === 'cine' && k % 12 === 0) W.onKey('Enter', TUS); });
  iddia(n >= 0, `[${yer}] bölüm sonu 300 sn içinde ${hedef} moduna varmadı (mod ${W.S.mode}, görülen: ${[...modlar].join(',')})`);
  iddia(modlar.has('clear') && modlar.has('cine'), `[${yer}] bölüm sonunda clear ve ara sahne görülmedi (görülen: ${[...modlar].join(',')})`);
  temiz(W, hatalar, yer + ' bölüm sonu');
  if (s >= 5) return;
  iddia(W.S.offer && W.S.offer.length > 0, `[${yer}] yükseltme ekranında teklif yok`);
  W.S.upT = -1e9; W.chooseUp(0);
  iddia(W.S.stage === s + 1, `[${yer}] chooseUp sonrası bölüm ${s + 1} bekleniyordu, ${W.S.stage} geldi`);
  iddia(W.S.mode === 'play', `[${yer}] chooseUp sonrası mod play değil: ${W.S.mode}`);
  iddia(W.L.bossA && !W.L.bossA.started && !W.L.bossA.dead && W.L.station, `[${yer}] yeni bölüm temiz yüklenmedi`);
  adim(W, 60);
  temiz(W, hatalar, yer + ' geçiş');
}

// her tohumda üç senaryo da koşar
for (const TOHUM of TOHUMLAR) {
// İddia 1-4: tek oturumda 1→5 zinciri
senaryo('zincir', () => {
  const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum: TOHUM });
  bolumBaslat(W, 1);
  for (let s = 1; s <= 5; s++) {
    const yer = `zincir tohum=${TOHUM} bölüm ${s}`;
    iddia(W.S.stage === s, `[${yer}] S.stage ${s} bekleniyordu, ${W.S.stage} geldi`);
    if (s <= 4) arenaGec(W, hatalar, yer);
    bossTetikle(W, hatalar, yer);
    bossOldur(W, hatalar, yer);
    pilonGec(W, hatalar, yer, s);
    bolumSonu(W, hatalar, yer, s);
  }
  iddia(W.S.mode === 'choice', `[zincir] sonunda mod choice değil: ${W.S.mode}`);
});

// İddia 5: iki son, ikisi de choice'a döner; sonra start() oyunu 1. bölümden başlatır
senaryo('sonlar', () => {
  const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum: TOHUM + 6, muzik: 'oge' });
  bolumBaslat(W, 5);
  const yer = `sonlar tohum=${TOHUM + 6}`;
  bossTetikle(W, hatalar, yer); bossOldur(W, hatalar, yer);
  pilonGec(W, hatalar, yer, 5); bolumSonu(W, hatalar, yer, 5);
  for (const k of ['A', 'B']) {
    W.pickEnd(k);
    iddia(W.S.mode === 'cine', `[${yer}] pickEnd('${k}') ara sahne açmadı (mod ${W.S.mode})`);
    const n = bekle(W, () => W.S.mode !== 'cine', 60 * 300, i => { if (i % 12 === 0) W.onKey('Enter', TUS); if (i % 6 === 0) W.draw(); });
    iddia(n >= 0, `[${yer}] son ${k} 300 sn içinde bitmedi`);
    iddia(W.S.mode === 'choice', `[${yer}] son ${k} sonrası mod choice değil: ${W.S.mode}`);
    iddia(W.S.seen && W.S.seen[k], `[${yer}] son ${k} sonrası S.seen içinde yok (${JSON.stringify(W.S.seen)})`);
    adim(W, 60); W.draw();
    temiz(W, hatalar, `${yer} son ${k}`);
  }
  iddia(W.S.seen.A && W.S.seen.B, `[${yer}] S.seen iki sonu içermiyor: ${JSON.stringify(W.S.seen)}`);
  W.start();
  iddia(W.S.stage === 1, `[${yer}] start() sonrası bölüm 1 değil: ${W.S.stage}`);
  const n = bekle(W, () => W.S.mode === 'play', 60 * 180, i => { if (W.S.mode === 'cine' && i % 12 === 0) W.onKey('Enter', TUS); });
  iddia(n >= 0, `[${yer}] start() sonrası 180 sn içinde play moduna varılmadı (mod ${W.S.mode})`);
  iddia(W.S.stage === 1 && !W.S.win && !W.L.bossA.started, `[${yer}] start() sonrası oyun 1. bölümün başında değil (stage ${W.S.stage}, win ${W.S.win})`);
  adim(W, 120); W.draw();
  temiz(W, hatalar, `${yer} start`);
});

// İddia 6: her bölümde boss dövüşünde üç ölüm yolu; restart() dövüşü sıfırlar, boss yeniden tetiklenir ve öldürülür
senaryo('ölüm', () => {
  for (let s = 1; s <= 5; s++) {
    const tohum = TOHUM + 10 + s, yer = `ölüm tohum=${tohum} bölüm ${s}`;
    const { W, hatalar } = oyunuYukle({ dosya: DOSYA, tohum });
    bolumBaslat(W, s);
    const a = W.L.bossA;
    bossTetikle(W, hatalar, yer);
    adim(W, 60);
    for (const [ad, oldur] of [
      ['enerji bitti (hurtPlayer)', () => { W.P.inv = 0; W.P.dashT = 0; W.P.en = 1; W.hurtPlayer(50, W.P.x - 10); }],
      ['Lora öldü (hurtLora)', () => { W.Kr.inv = 0; W.Kr.hp = 1; W.hurtLora(9999, W.Kr.x); }],
      ['enerji sıfır', () => { W.P.inv = 0; W.P.en = 0; }],
    ]) {
      const y2 = `${yer} ${ad}`;
      iddia(W.inBossFight(), `[${y2}] ölümden önce boss dövüşünde değil`);
      oldur();
      const n = bekle(W, () => W.S.mode === 'dead', 120);
      iddia(n >= 0, `[${y2}] 2 sn içinde ölüm ekranına geçilmedi (mod ${W.S.mode})`);
      iddia(W.inBossFight(), `[${y2}] ölüm ekranında inBossFight false (boss dövüşünden dönüş yapılamaz)`);
      adim(W, 30); W.draw();
      W.restart();
      iddia(W.S.mode === 'play', `[${y2}] restart() sonrası mod play değil: ${W.S.mode}`);
      iddia(acik(W, a), `[${y2}] restart() sonrası kapılar açık değil (${kapilar(W, a).join('/')})`);
      iddia(W.E.length === 0 && W.proj.length === 0, `[${y2}] restart() sonrası E (${W.E.length}) ya da proj (${W.proj.length}) boş değil`);
      iddia(W.S.boss === null && !a.started && !a.dead, `[${y2}] restart() sonrası boss sıfırlanmadı`);
      temiz(W, hatalar, y2 + ' restart');
      bossTetikle(W, hatalar, y2 + ' yeniden', false);
      adim(W, 30);
    }
    bossOldur(W, hatalar, yer);
  }
});
}

const so = sesOzeti(sesler);
console.log('  ' + so.metin);
if (so.cagrilan.length < 10 || so.baslat < 100) sorunlar.push(`ses yolu az çalıştı: ${so.cagrilan.length} sfx fonksiyonu, ${so.baslat} start`);
const sure = (performance.now() / 1000).toFixed(1);
if (sorunlar.length) { for (const s of sorunlar.slice(0, 40)) console.log(' - ' + s); console.log(`KALDI akış: ${sorunlar.length} sorun (${iddiaSayisi} iddia denetlendi, ${sure} sn)`); process.exit(1); }
console.log(`GEÇTİ akış: tohum ${TOHUMLAR.join(',')}, ${iddiaSayisi} iddia (tohum başına: zincir 1→5, iki son, 5 bölümde 3'er boss ölümü), ${adimSayisi} adım, ${sure} sn`);
process.exit(0);
