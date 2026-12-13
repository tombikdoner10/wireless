// Kombo çeşidi kapısı (G-059, M6 K4, K-025): hafif kombonun görsel çeşitleri yalnız çizimi değiştirir.
// Sınananlar:
//  a. Her çeşit (QV.f ile zorlanır) çeşitsiz yolla (seçim satırı QV.v=0'a çevrilmiş aynı dosya) kare kare aynı: Liam (konum, hız, yön,
//     enerji, kombo, saldırı durumu ve süreleri, namlu P.muz), düşman (can, konum, hız), S efektleri, parçacık/efekt/mermi sayısı ve
//     mermilerin konum/hızı, sfx sayaçları, ekrana yazılanlar, Math.random çağrı sayısı. İki zamanlama (kusursuz, ezme), üç düşman
//     uzaklığı (isabet kutusunun kenarı dahil), 3. vuruştan sonra düşmanı kaldırıp boşa 4. vuruş, zincir ortasında Ark Mermisi;
//     Klasik ve "Fare + WASD" şemasında (yeni şemada sol tık ve sağ tık gerçek fare olaylarıyla, fare iki yanda).
//  b. Doğal seçimle art arda zincirler çeşitsiz yolla kare kare aynı (Math.random çağrı sayısı dahil) ve en az iki farklı çeşit çıkıyor.
//  c. Çeşitler farklı çiziliyor: 1. ve 2. vuruşun kesik biçimi (fx.s) çeşitten çeşide farklı ve çizim çağrıları özeti farklı.
//  d. Mutasyonlar: bir çeşitte süre ya da hasar farklı, seçim Math.random kullanıyor, namlu çeşit pozundan hesaplanıyor: kapı kalmalı.
// Çalıştırma: node araclar/test/cesit.mjs [--dosya yol] [--mutasyonsuz]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html')), MUTASYON = !process.argv.includes('--mutasyonsuz');
const KANCA = ['const QV={', 'const QV=globalThis.__QV={'], SECIM = 'QV.v=qvSel()';
const geciciler = [];
function yaz(html, ad) { const f = path.join(os.tmpdir(), `wireless_cesit_${process.pid}_${ad}.html`); fs.writeFileSync(f, html); geciciler.push(f); return f; }
function hazirla(html, ad) {
  if (!html.includes(KANCA[0])) throw new Error('QV tablosu bulunamadı');
  if (!html.includes(SECIM)) throw new Error('çeşit seçim satırı bulunamadı');
  const h = html.replace(KANCA[0], KANCA[1]);
  return { yeni: yaz(h, ad + '_yeni'), ref: yaz(h.replace(SECIM, 'QV.v=0'), ad + '_ref') };
}

function yukle(dosya, sema, cizim) {
  const y = oyunuYukle({ dosya, tohum: 7, ses: true, cizim });
  vm.runInContext('{const r=Math.random;globalThis.__rn=0;Math.random=()=>{globalThis.__rn++;return r()}}', y.sb);
  y.cv = y.sb.document.querySelector('#c');
  y.olay = (tur, e) => { for (const f of y.dinleyiciler[tur] || []) f(e); };
  y.fare = (sx, sy) => y.olay('mousemove', { target: y.cv, clientX: sx * 2, clientY: sy * 2 });
  y.dugme = (b, bas) => y.olay(bas ? 'mousedown' : 'mouseup', { target: y.cv, button: b, preventDefault() {} });
  const yazi = [], ctx = y.cv.getContext('2d'), ft = ctx.fillText;
  ctx.fillText = (s, ...a) => { yazi.push(String(s)); if (ft) return ft.call(ctx, s, ...a); };
  y.yazi = yazi;
  if (y.W.K1) y.W.K1.ctlSet(sema);
  return y;
}
const r6 = v => v == null ? null : Math.round(v * 1e6) / 1e6;
function ozet(y) {
  const W = y.W, P = W.P, S = W.S, a = P.atk;
  return JSON.stringify([P.x, P.y, P.vx, P.vy, P.face, P.en, P.combo, P.comboT, P.perfN, P.qHitN, P.cd[0], P.cd[1], P.heat,
    a && [a.c, a.t, a.dur, a.hit, a.m, a.kb, a.lunge, a.blade, a.done, a.wait, a.perf, a.chain, a.phase],
    P.muz && [r6(P.muz.x), r6(P.muz.y)], W.E.map(e => [e.hp, e.x, e.y, e.vx, e.vy, e.alive, e.stun]),
    S.shake, S.flash, S.slow, S.combos, S.hitstop, S.zk, W.parts.length, W.fx.length,
    W.proj.map(p => [p.k, p.x, p.y, p.vx, p.vy, p.life]), Object.values(y.ses.sfxSay).join(','), y.sb.__rn, y.yazi.join('|')]);
}

// senaryo: q = basış planı ('kusursuz' | 'ezme'), d = düşman uzaklığı (px, Liam'ın önü), kaldir = 3. vuruştan sonra düşman yok,
// ates = 2. vuruşun ortasında Ark Mermisi, sema = 0 Klasik / 1 Fare + WASD (fare yön: fy = -1 sol, 1 sağ)
function kos(dosya, sc, cesit, zincirN = 1, cizim = null) {
  const y = yukle(dosya, sc.sema, cizim), W = y.W;
  if (cesit != null) y.sb.__QV.f = cesit;
  bolumBaslat(W, 1);
  W.E.length = 0; W.S.say = null; W.S.sayQ = []; W.S.cardT = 0; W.L.hints.forEach(h => { W.S.said[h.id] = 1; });
  adim(W, 40);
  const P = W.P; P.en = P.maxEn; P.face = 1; P.vx = 0; P.unl[1] = 1; P.inv = 99;
  const fy = sc.fy || 1;
  if (sc.sema) y.fare(fy > 0 ? 470 : 10, 140);
  if (sc.d != null) { const e = W.mkEnemy('walker', fy > 0 ? P.x + P.w + sc.d : P.x - sc.d - 12, P.y + P.h); e.hp = e.max = 99999; e.awake = false; W.E.push(e); }
  W.S.shake = 0; W.S.flash = 0; W.S.slow = 0; W.S.combos = 0; W.S.hitstop = 0;
  for (const k in y.ses.sfxSay) y.ses.sfxSay[k] = 0;
  y.yazi.length = 0;
  const kare = [], bicim = [], gor = new Set();
  const bas = () => { if (sc.sema) { y.dugme(0, true); y.birak = 1; } else W.pressed.KeyQ = true; };
  for (let z = 0; z < zincirN; z++) {
    let vurus = 0, sonC = 0, atildi = false;
    for (let k = 0; k < 170; k++) {
      if (sc.q === 'ezme') { if (vurus < 4) bas(); }
      else if (k === 0 || (P.atk && P.atk.done && !P.atk.wait && P.atk.t - P.atk.hit >= .06 && P.atk.c < 4 && P.atk.c === sonC && !(P.qBuf > 0))) bas();
      if (sc.ates && !atildi && P.atk && P.atk.c === 2 && P.atk.t > .05) { atildi = true; if (sc.sema) { y.dugme(2, true); y.birak2 = 1; } else W.pressed.KeyW = true; }
      adim(W);
      if (y.birak) { y.dugme(0, false); y.birak = 0; }
      if (y.birak2) { y.dugme(2, false); y.birak2 = 0; }
      if (P.atk && P.atk.c !== sonC) { sonC = P.atk.c; vurus++; }
      if (sc.kaldir && P.atk && P.atk.c === 3 && P.atk.done) W.E.length = 0;
      y.yazi.length = 0; W.draw();
      for (const f of W.fx) if (f.k === 'slash' && !gor.has(f)) { gor.add(f); bicim.push(f.c + ':' + f.s); }
      kare.push(ozet(y));
      if (vurus >= 4 && !P.atk && k > 60) break;
      if (sc.ates && atildi && !P.atk && vurus < 4 && k > 40) break;
    }
    for (let k = 0; k < 120 && (P.atk || P.comboT > 0 || P.cd[0] > 0); k++) { adim(W); y.yazi.length = 0; W.draw(); kare.push(ozet(y)); }
    adim(W, 3); kare.push(ozet(y));
  }
  return { kare, bicim, hatalar: y.hatalar, y };
}
const ilkFark = (a, b) => { const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i; return -1; };

const SENARYO = [];
for (const sema of [0, 1]) for (const q of ['kusursuz', 'ezme']) for (const d of q === 'ezme' ? [4] : [4, 22, 27]) SENARYO.push({ sema, q, d, fy: sema && d === 22 ? -1 : 1 });
for (const sema of [0, 1]) { SENARYO.push({ sema, q: 'kusursuz', d: 4, kaldir: 1 }); SENARYO.push({ sema, q: 'kusursuz', d: 4, ates: 1, fy: sema ? -1 : 1 }); SENARYO.push({ sema, q: 'ezme', d: null }); }
const ad = sc => `${sc.sema ? 'fare' : 'klasik'}/${sc.q}/${sc.d == null ? 'düşmansız' : 'd' + sc.d}${sc.fy < 0 ? '/sol' : ''}${sc.kaldir ? '/boşa4' : ''}${sc.ates ? '/ateş' : ''}`;

// (a) + (b) + (c) bir dosya üzerinde; sorunları döndürür
function denetle(html, etiket, ayrinti, hizli) {
  const o = [], { yeni, ref } = hazirla(html, etiket), N = hizli ? 4 : 6;
  let ayni = 0, top = 0, isabet = 0;
  for (const sc of hizli ? SENARYO.filter(s => s.q === 'kusursuz' && s.d === 4 && (s.sema ? s.ates : !s.kaldir && !s.ates)) : SENARYO) {
    const r = kos(ref, sc, null);
    if (r.hatalar.length) o.push(`[${ad(sc)}] console.error (çeşitsiz): ${r.hatalar[0].split('\n')[0]}`);
    if (sc.d === 4 && !sc.kaldir && !(r.y.W.E[0] && r.y.W.E[0].hp < 99999)) o.push(`[${ad(sc)}] kurulum: düşmana vurulmadı`);
    if (sc.d === 4) isabet++;
    for (const v of [0, 1, 2]) {
      top++;
      const b = kos(yeni, sc, v), f = ilkFark(r.kare, b.kare);
      if (b.hatalar.length) o.push(`[${ad(sc)}, çeşit ${v}] console.error: ${b.hatalar[0].split('\n')[0]}`);
      if (f >= 0) o.push(`[${ad(sc)}, çeşit ${v}] kare ${f}'de çeşitsiz yoldan farklı\n   çeşitsiz: ${r.kare[f]}\n   çeşit ${v}: ${b.kare[f]}`); else ayni++;
    }
  }
  if (ayrinti) ayrinti.push(`a: ${ayni}/${top} çeşit×senaryo çeşitsiz yolla kare kare aynı (${SENARYO.length} senaryo, 3 çeşit; isabetli kurulum ${isabet})`);
  // (b) doğal seçim: 6 zincir art arda
  for (const sema of [0, 1]) {
    const sc = { sema, q: 'kusursuz', d: 4 }, r = kos(ref, sc, null, N), b = kos(yeni, sc, null, N), f = ilkFark(r.kare, b.kare);
    if (f >= 0) o.push(`[doğal seçim, ${sema ? 'fare' : 'klasik'}] kare ${f}'de çeşitsiz yoldan farklı\n   çeşitsiz: ${r.kare[f]}\n   doğal: ${b.kare[f]}`);
    const cs = new Set(b.bicim.filter(s => s.startsWith('1:')));
    if (cs.size < 2) o.push(`[doğal seçim, ${sema ? 'fare' : 'klasik'}] ${N} zincirde tek çeşit çıktı (${[...cs]})`);
    if (ayrinti && f < 0) ayrinti.push(`b: doğal seçim (${sema ? 'fare' : 'klasik'}), 6 zincir: çeşitsiz yolla kare kare aynı (Math.random sayısı dahil); 1. vuruş biçimleri ${[...cs].join(' ')}`);
  }
  if (hizli) return o;
  // (c) çizim farkı
  const iz = [];
  for (const v of [0, 1, 2]) {
    const h = crypto.createHash('sha1');
    const b = kos(yeni, { sema: 0, q: 'kusursuz', d: 4 }, v, 1, (p, a) => { h.update(p + ':' + a.map(x => typeof x === 'number' ? Math.round(x * 100) : typeof x === 'string' ? x : '').join(',') + ';'); });
    iz.push({ v, bicim: b.bicim.join(' '), ozet: h.digest('hex').slice(0, 10) });
  }
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
    const b1 = iz[i].bicim.split(' ').slice(0, 2).join(' '), b2 = iz[j].bicim.split(' ').slice(0, 2).join(' ');
    if (b1 === b2) o.push(`[çizim] çeşit ${i} ile ${j} ilk iki kesikte aynı biçim (${b1})`);
    if (iz[i].ozet === iz[j].ozet) o.push(`[çizim] çeşit ${i} ile ${j} çizim çağrıları aynı`);
  }
  if (ayrinti) ayrinti.push(`c: kesik biçimleri (vuruş:biçim) ${iz.map(z => `çeşit ${z.v}: ${z.bicim}`).join('; ')}; çizim özetleri ${iz.map(z => z.ozet).join(' ')}`);
  return o;
}

const sorunlar = [], bilgi = [], t0 = Date.now();
try {
  const html = fs.readFileSync(DOSYA, 'utf8');
  sorunlar.push(...denetle(html, 'asil', bilgi));
  if (MUTASYON) {
    const MUT = [
      ['çeşit 1 süresi uzun', 's:QV.m[QV.v][c-1]}', 's:QV.m[QV.v][c-1],...(QV.v===1?{dur:QM[c].dur+.02}:{})}'],
      ['çeşit 2 hasarı yüksek', 's:QV.m[QV.v][c-1]}', 's:QV.m[QV.v][c-1],...(QV.v===2?{m:QM[c].m*1.1}:{})}'],
      ['seçim Math.random', 'return QV.r%QV.m.length}', 'return Math.floor(Math.random()*QV.m.length)}'],
      ['namlu çeşit pozundan', 'const bp=a&&a.s!==a.c?playerPose(p,1):null', 'const bp=null'],
    ];
    for (const [mad, eski, yeniP] of MUT) {
      if (!html.includes(eski)) { sorunlar.push(`[mutasyon ${mad}] parça bulunamadı: ${eski}`); continue; }
      const m = denetle(html.replace(eski, () => yeniP), 'mut', null, true);
      if (m.length) bilgi.push(`d: mutasyon "${mad}" yakalandı (${m.length} sorun; ilk: ${m[0].split('\n')[0]})`);
      else sorunlar.push(`[mutasyon ${mad}] kapı kalmadı`);
    }
  }
} catch (e) { sorunlar.push(`hata: ${e.stack.split('\n').slice(0, 4).join(' | ')}`); }
finally { for (const f of geciciler) try { fs.unlinkSync(f); } catch {} }

for (const b of bilgi) console.log('  bilgi: ' + b);
if (sorunlar.length) { console.error(`ÇEŞİT: KALDI (${sorunlar.length} sorun)`); for (const s of sorunlar.slice(0, 20)) console.error(' - ' + s); process.exit(1); }
console.log(`ÇEŞİT: GEÇTİ (3 kombo çeşidi oynanışta çeşitsiz yolla kare kare aynı, seçim Math.random kullanmıyor, çizim farklı; ${((Date.now() - t0) / 1000).toFixed(0)} sn)`);
process.exit(0);
