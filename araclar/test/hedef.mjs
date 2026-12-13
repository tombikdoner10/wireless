// G-079 sıradan düşmanın hedefi (Lora daha yakınsa Lora). Kapı değil; kapilar.mjs'e bağlı değil.
// Denetimler: Lora yerde ve daha yakınken yürüyücü Lora'ya döner; Lora sırttayken değişmez (Liam); alfa ve boss eski kuralda;
// kanal modunda eski kural; hedef en erken LT.hold (0,6) sn'de bir değişir.
// Ölçüm (--olcum): duman benzeri bot (sağa yürü, saldır, ara sıra yetenek, ~4 sn'de bir S ile sırta al/fırlat), Liam enerjisi dolu tutulur,
// Lora'nın canı doldurulmaz. Bölüm başına Lora'nın aldığı hasar, en düşük canı, ölüm oranı, sırtta süre payı, Liam'ın aldığı hasar.
// --sirt: bot S'ye yalnız Lora'nın canı yarının altındayken basar (sırta alır, bir daha fırlatmaz; dikkatli oyuncu).
// Çalıştırma: node araclar/test/hedef.mjs [--olcum] [--sirt] [--dosya yol] [--p 0..1] [--tohum 1-20] [--saniye 60]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html')), OLCUM = process.argv.includes('--olcum');
const tr = String(arg('tohum', '1-20')), TOHUM = tr.includes('-') ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))(tr.split('-').map(Number)) : tr.split(',').map(Number);
const SANIYE = +arg('saniye', 60), PAY = arg('p', null), SIRT = process.argv.includes('--sirt');

// test kancası: LT'yi açar, Liam ve Lora'nın aldığı hasarı sayar (oyun dosyası değişmez; geçici kopya yazılır)
const EK = `;globalThis.__LT={get LT(){return typeof LT==='undefined'?null:LT}};globalThis.__LD={liam:0,lora:0};
{const _p=hurtPlayer,_l=hurtLora;hurtPlayer=function(d,x){const a=P.en;_p(d,x);globalThis.__LD.liam+=Math.max(0,a-P.en)};hurtLora=function(d,x){const a=Kr.hp;_l(d,x);globalThis.__LD.lora+=Math.max(0,a-Kr.hp)}}`;
const html = fs.readFileSync(DOSYA, 'utf8'), b = html.lastIndexOf('</script>'), k = html.lastIndexOf('}', b);
const GECICI = path.join(os.tmpdir(), `hedef_${process.pid}.html`);
fs.writeFileSync(GECICI, html.slice(0, k) + EK + html.slice(k));
process.on('exit', () => { try { fs.unlinkSync(GECICI); } catch {} });

function yukle(tohum) {
  const y = oyunuYukle({ dosya: GECICI, tohum, ses: false }), W = y.W;
  const LT = y.sb.__LT.LT; if (LT && PAY !== null) LT.p = +PAY;
  return { y, W, LT, LD: y.sb.__LD };
}

let kalan = 0;
const sinav = (ad, ok, ek = '') => { console.log(`  ${ok ? 'GEÇTİ' : 'KALDI'}: ${ad}${ek ? ' (' + ek + ')' : ''}`); if (!ok) kalan++; };

// düz zemin üstünde tek bir uyanık düşman; Liam ve Lora her karede verilen yerlere konur
function sahne(tur, dev, bolum = 1) {
  const { y, W, LT } = yukle(1);
  bolumBaslat(W, bolum); W.E.length = 0; for (const a of W.L.arenas) a.done = true; W.S.cardT = 0;
  W.L.hints.forEach(h => { W.S.said[h.id] = 1; });
  adim(W, 30);
  const P = W.P, ayak = P.y + P.h, ex = P.x + 40;
  const e = W.mkEnemy(tur, ex, ayak, false); e.awake = true; e.state = 'walk'; e.alertT = 0; e.hp = e.max = 1e6; e.cd = 99;
  if (dev) { e.giant = true; e.cd2 = 99; e.sigT = 99; }
  W.E.push(e);
  const koy = (px, kx, sirt) => {
    const P = W.P, K = W.Kr, ec = e.x + e.w / 2;
    P.x = ec + px - P.w / 2; P.y = ayak - P.h; P.vx = P.vy = 0; P.inv = 9; P.en = P.maxEn;
    P.carry = !!sirt; K.carried = !!sirt; K.pull = K.thrown = K.spin = K.anchor = null; K.hp = K.maxHp; K.inv = 9;
    if (!sirt) { K.x = ec + kx - K.w / 2; K.y = ayak - K.h; K.vx = K.vy = 0; }
    e.y = ayak - e.h; e.vy = 0; e.cd = 99; if (dev) { e.cd2 = 99; e.sigT = 99; }
  };
  const kare = (px, kx, sirt) => { koy(px, kx, sirt); adim(W, 1); return e; };
  return { W, e, kare, LT, y };
}

function denetimler() {
  console.log(`hedef.mjs denetimleri (${path.relative(KOK, DOSYA) || DOSYA})`);
  // 1) Lora yerde, Liam'dan biraz daha yakın (oran ~0,9): yürüyücü Lora'ya döner
  {
    const s = sahne('walker'); if (!s.LT) { sinav('LT tanımlı', false); return; }
    let f = 0; for (let i = 0; i < 20; i++) f = s.kare(50, -45, false).face;
    sinav('Lora yerde ve daha yakın: yürüyücü Lora\'ya döner', f === -1, `yüz ${f}`);
    // Lora daha uzak: Liam
    for (let i = 0; i < 60; i++) f = s.kare(50, -70, false).face;
    sinav('Lora daha uzak: yürüyücü Liam\'a döner', f === 1, `yüz ${f}`);
  }
  // 2) Lora sırtta: hep Liam (Lora Liam'la aynı yerde; Liam sağda)
  {
    const s = sahne('walker'); let f = 0, ltK = null;
    for (let i = 0; i < 40; i++) { const e = s.kare(50, -45, true); f = e.face; ltK = e.ltK; }
    sinav('Lora sırtta: hedef Liam', f === 1 && ltK === false, `yüz ${f}, ltK ${ltK}`);
    // Lora yere iner, yakında; sonra sırta alınır: hemen Liam (bekleme yok)
    for (let i = 0; i < 60; i++) s.kare(50, -45, false);
    const once = s.e.ltK; s.kare(50, -45, true);
    sinav('Lora sırta alınınca hedef hemen Liam', once === true && s.e.ltK === false, `önce ${once}, sonra ${s.e.ltK}`);
  }
  // 3) alfa koşucu: eski kural (oran 0,9 > 0,7, Liam); ltK hiç atanmaz
  {
    const s = sahne('runner', true); let f = 0;
    for (let i = 0; i < 20; i++) f = s.kare(50, -45, false).face;
    sinav('alfa (dev koşucu) eski kuralda: Liam', f === 1 && s.e.ltK === undefined, `yüz ${f}, ltK ${s.e.ltK}`);
  }
  // 4) boss: updBoss'a gider, hedef seçimi hiç çalışmaz
  {
    const s = sahne('walker'); const W = s.W;
    const b = W.mkEnemy('boss', s.e.x + 100, s.e.y + s.e.h, false); b.awake = true; W.E.push(b);
    for (let i = 0; i < 20; i++) s.kare(50, -45, false);
    sinav('boss hedef seçimine girmez', b.ltK === undefined, `ltK ${b.ltK}`);
  }
  // 4b) boss/alfa dövüşü sürerken (inBossFight) arenadaki sıradan düşman eski kuralda (oran ~0,9 > 0,7: Liam), ltK atanmaz
  for (const bolum of [1, 4]) {
    const { W } = yukle(1);
    bolumBaslat(W, bolum); W.E.length = 0; for (const a of W.L.arenas) a.done = true; W.S.cardT = 0; W.L.hints.forEach(h => { W.S.said[h.id] = 1; });
    const a = W.L.bossA, P = W.P, K = W.Kr;
    P.x = a.x0 + 200; P.y = a.y - P.h - 2; P.vx = P.vy = 0; K.x = a.x0 + 140; K.y = a.y - K.h - 2; K.vx = K.vy = 0;
    for (let n = 0; n < 240 && !W.inBossFight(); n++) { P.inv = 9; adim(W, 1); }
    const savas = W.inBossFight(), ayak = a.y, e = W.mkEnemy('walker', a.x0 + 160, ayak, false);
    e.awake = true; e.state = 'walk'; e.alertT = 0; e.hp = e.max = 1e6; W.E.push(e);
    let f = 0, hep = true;
    for (let i = 0; i < 20; i++) {
      const ec = e.x + e.w / 2; P.x = ec + 50 - P.w / 2; P.y = ayak - P.h; P.vx = P.vy = 0; P.inv = 9; P.en = P.maxEn; P.carry = false;
      K.carried = false; K.pull = K.thrown = K.spin = K.anchor = null; K.x = ec - 45 - K.w / 2; K.y = ayak - K.h; K.vx = K.vy = 0; K.hp = K.maxHp; K.inv = 9;
      e.y = ayak - e.h; e.vy = 0; e.cd = 99; adim(W, 1); f = e.face; if (!W.inBossFight()) hep = false;
    }
    sinav(`bölüm ${bolum} boss dövüşünde sıradan düşman eski kuralda: Liam`, savas && hep && f === 1 && e.ltK === undefined, `dövüş ${savas && hep}, yüz ${f}, ltK ${e.ltK}`);
  }
  // 5) kanal modu (S.lc, 2. bölüm): eski kural, ltK atanmaz
  {
    const s = sahne('walker', false, 2); const W = s.W; let ltK;
    for (let i = 0; i < 20; i++) { W.S.lc = { t: 0, sp: 0 }; s.kare(50, -45, false); if (s.e.ltK !== undefined) ltK = s.e.ltK; }
    W.S.lc = null;
    sinav('kanal modunda yeni kural çalışmaz', ltK === undefined, `ltK ${ltK}`);
  }
  // 6) histerezis: Lora 3 karede bir yakın/uzak değişir; hedef değişimleri arasında en az LT.hold
  {
    const s = sahne('walker'); const deg = []; let onceki = null;
    for (let i = 0; i < 600; i++) { const yakin = Math.floor(i / 3) % 2 === 0; const e = s.kare(50, yakin ? -45 : -70, false); if (onceki !== null && e.ltK !== onceki) deg.push(i); onceki = e.ltK; }
    let enAz = Infinity; for (let i = 1; i < deg.length; i++) enAz = Math.min(enAz, (deg[i] - deg[i - 1]) / 60);
    sinav(`histerezis: değişimler arası en az ${s.LT.hold} sn`, deg.length >= 2 && enAz >= s.LT.hold - 1e-9, `${deg.length} değişim, en kısa ${enAz.toFixed(3)} sn`);
  }
  // 7) tükürücü atışı hedefi kullanır: Lora yerde ve yakınken tükürük Lora'ya doğru (sola) gider
  {
    const s = sahne('spitter'); const W = s.W; let vx = null;
    for (let i = 0; i < 20; i++) s.kare(55, -40, false);
    s.e.cd = 0; s.e.state = 'walk';
    for (let i = 0; i < 120 && vx === null; i++) { const P = W.P, K = W.Kr, ec = s.e.x + s.e.w / 2; P.x = ec + 55 - P.w / 2; K.x = ec - 40 - K.w / 2; P.inv = 9; K.inv = 9; adim(W, 1); const g = W.proj.find(p => p.k === 'glob'); if (g) vx = g.vx; }
    sinav('tükürücü atışı Lora\'ya', vx !== null && vx < 0, `vx ${vx}`);
  }
  console.log(kalan ? `hedef: ${kalan} denetim KALDI` : 'hedef: bütün denetimler GEÇTİ');
}

function kos(bolum, tohum) {
  const { y, W, LD } = yukle(tohum);
  bolumBaslat(W, bolum);
  if (W.L.cg && W.cgOpen) W.cgOpen(1);
  const K = W.Kr, P = W.P; let enAz = K.hp, sirt = 0, kare = 0, olum = null, hn = 0, hk = 0;
  for (let i = 0; i < SANIYE * 60; i++) {
    W.keys.ArrowRight = true;
    if (i % 14 === 0) W.pressed.KeyQ = true;
    if (i % 47 === 0) W.pressed.ArrowUp = true;
    if (i % 131 === 0) W.pressed.Space = true;
    if (i % 173 === 0) W.pressed.KeyW = true;
    if (i % 211 === 0) W.pressed.KeyE = true;
    if (SIRT ? !K.carried && K.hp < K.maxHp * .5 && i % 20 === 0 : i % 241 === 0) W.pressed.KeyS = true;
    if (W.S.mode === 'play') P.en = P.maxEn;
    adim(W, 1);
    if (W.S.mode === 'cine' || W.S.mode === 'pickup') W.onKey('Enter', { preventDefault() {}, repeat: false });
    if (W.S.mode === 'upgrade') { W.S.upT = -1e9; W.chooseUp(0); }
    if (W.S.mode === 'dead') { olum = K.hp <= 0 ? 'lora' : 'liam'; break; }
    kare++; if (K.carried) sirt++; enAz = Math.min(enAz, K.hp);
    // Lora yerdeyken hedeflenme: uyanık sıradan düşman-kare çiftlerinde hedefin Lora olma payı (yeni dosyada e.ltK, eskide eski kural)
    if (!K.pull && !K.carried && !K.thrown && !K.spin && !W.S.lc) { const c = o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 }), pc = c(P), kc = c(K);
      for (const e of W.E) if (e.alive && e.awake && !e.giant && e.type !== 'boss' && !(e.alertT > 0)) { const ec = c(e), dP = Math.hypot(pc.x - ec.x, pc.y - ec.y), dK = Math.hypot(kc.x - ec.x, kc.y - ec.y); if (Math.min(dP, dK) > 300) continue; hn++; if (e.ltK !== undefined ? e.ltK : dK < dP * (e.type === 'spitter' ? 1.3 : .7)) hk++; } }
  }
  return { lora: LD.lora, liam: LD.liam, enAz: enAz / K.maxHp, sirt: sirt / Math.max(1, kare), hedef: hk / Math.max(1, hn), olum, hata: y.hatalar[0] };
}

function olcum() {
  console.log(`ölçüm${SIRT ? ' (sırt botu)' : ''}: ${path.relative(KOK, DOSYA) || DOSYA}, LT.p ${PAY ?? 'dosyadaki'}, tohum ${TOHUM[0]}..${TOHUM[TOHUM.length - 1]} (${TOHUM.length}), ${SANIYE} sn`);
  console.log('| bölüm | Lora hasarı (ort.) | Lora en düşük can (ort. / en kötü) | Lora yerdeyken hedeflenme | Lora ölümü | Liam ölümü | sırtta pay | Liam hasarı (ort.) |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (let bolum = 1; bolum <= 5; bolum++) {
    const r = TOHUM.map(t => kos(bolum, t)), n = r.length, ort = f => r.reduce((a, x) => a + f(x), 0) / n;
    const h = r.map(x => x.hata).filter(Boolean)[0];
    console.log(`| ${bolum} | ${ort(x => x.lora).toFixed(0)} | %${(ort(x => x.enAz) * 100).toFixed(0)} / %${(Math.min(...r.map(x => x.enAz)) * 100).toFixed(0)} | %${(ort(x => x.hedef) * 100).toFixed(0)} | ${r.filter(x => x.olum === 'lora').length}/${n} | ${r.filter(x => x.olum === 'liam').length}/${n} | %${(ort(x => x.sirt) * 100).toFixed(0)} | ${ort(x => x.liam).toFixed(0)} |${h ? ' HATA ' + h.split('\n')[0] : ''}`);
  }
}

if (OLCUM) olcum(); else { denetimler(); process.exit(kalan ? 1 : 0); }
