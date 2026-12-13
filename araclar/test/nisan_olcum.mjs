// Ölçüm (kapı değil; G-057, K-025 K3 "Ölçülecek"): nişanlı Ark Mermisi boss dövüşlerini ne kadar kolaylaştırıyor.
// Aynı bot iki biçimde: Klasik şema (yatay atış, Liam boss'a döner) ve yeni şema (fare her karede boss'un ortasında, sağ tıkla atış).
// Bot yalnız Ark Mermisi atar (hazır olunca, aşırı ısınma kuralı geçerli); yürümez, dövüşmez. Liam ölümsüz ve enerjisi dolu tutulur
// (yalnız mermi ölçülsün diye); Lora sırtta tutulur (kendi saldırısı hasara karışmasın; sırtta ısınma ×1.3 iki biçimde de aynı).
// Ölçülen: atış, boss'a isabet eden mermi, isabet oranı, boss'un can kaybı / sn, öldürme süresi (en çok SINIR sn).
// Ek: yüksekteki durağan hedef (Liam'dan 150 px ötede, 3 karo yukarıda bir çıkıntıda): iki biçimde isabet.
// Çalıştırma: node araclar/test/nisan_olcum.mjs [--dosya yol] [--sinir sn] [--tohum n,n]
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html')), SINIR = +arg('sinir', 90), TOHUM = arg('tohum', '1,2,3').split(',').map(Number);
const TS = 16;
const kati = v => v === 1 || v === 4 || v === 5 || v === 6;

function kos(bolum, sema, tohum, uzak) {
  const y = oyunuYukle({ dosya: DOSYA, tohum, ses: false }), W = y.W, cv = y.sb.document.querySelector('#c');
  const olay = (t, e) => { for (const f of y.dinleyiciler[t] || []) f(e); };
  W.K1.ctlSet(sema);
  bolumBaslat(W, bolum); for (let i = 1; i < 7; i++) W.P.unl[i] = 1;
  W.E.length = 0; for (const a of W.L.arenas) a.done = true; W.S.cardT = 0; W.L.hints.forEach(h => { W.S.said[h.id] = 1; });
  const a = W.L.bossA, P = W.P, K = W.Kr;
  // arenaya ışınla: boss tetiklensin
  P.x = a.x0 + 200; P.y = a.y - P.h - 2; P.vx = P.vy = 0; K.x = a.x0 + 140; K.y = a.y - K.h - 2; K.vx = K.vy = 0;
  let n = 0; while (!a.started && n++ < 240) { adim(W, 1); P.en = P.maxEn; P.inv = 9; }
  const boss = () => W.E.find(e => e.alive && (e.type === 'boss' || e.giant));
  for (let i = 0; i < 30 && !boss(); i++) adim(W, 1);
  const b = boss(); if (!b) return { hata: 'boss yok' };
  // Liam arenanın sol yanında ya da (uzak) boss'tan en uzak köşede durur; Lora sırtta
  P.x = a.x0 + (uzak ? 40 : 90); P.carry = true; K.carried = true; K.pull = K.thrown = K.spin = K.anchor = null;
  // ışınlamadan sonra kamera yetişsin, alfa yere insin (fare ekran dışındaki hedefe tutulamaz): 1,5 sn atışsız bekle
  for (let i = 0; i < 90; i++) { P.en = P.maxEn; P.inv = 9; K.hp = K.maxHp; P.carry = true; K.carried = true; adim(W, 1); }
  const max0 = b.hp; let atis = 0, isabet = 0, hasar = 0, kare = 0, olum = null, havada = 0, havadaIsabet = 0;
  const izlenen = new Map();
  while (kare < SINIR * 60) {
    P.en = P.maxEn; P.inv = 9; K.hp = K.maxHp; P.carry = true; K.carried = true; W.S.say = null; W.S.sayQ = [];
    for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false;
    const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 }, hazir = P.cd[1] <= 0 && !(P.overheat > 0) && W.S.mode === 'play';
    if (sema) olay('mousemove', { target: cv, clientX: (bc.x - W.cam.x - W.cam.kx) * 2, clientY: (bc.y - W.cam.y - W.cam.ky) * 2 });
    const yerde = (() => { const tx = Math.floor(bc.x / TS), ty = Math.floor((b.y + b.h + 2) / TS); return kati(W.L.t[ty * W.L.cols + tx]); })();
    const once = new Set(W.proj);
    if (hazir) { if (sema) olay('mousedown', { target: cv, button: 2 }); else { P.face = Math.sign(bc.x - P.x - P.w / 2) || P.face; W.pressed.KeyW = true; } }
    const hp0 = b.hp;
    adim(W, 1); kare++;
    if (sema && hazir) olay('mouseup', { target: cv, button: 2 });
    for (const p of W.proj) if (p.k === 'bolt' && !once.has(p) && !izlenen.has(p)) { izlenen.set(p, !yerde); atis++; if (!yerde) havada++; }
        for (const [p, h] of izlenen) { if (p.hit.has(b)) { isabet++; if (h) havadaIsabet++; izlenen.delete(p); } else if (!W.proj.includes(p)) izlenen.delete(p); }
    if (!b.alive || b.hp <= 0) { olum = kare / 60; break; }
  }
  hasar = max0 - Math.max(0, b.hp); // Liam dövüşmez, Lora sırtta: boss'un can kaybı mermiden (1. bölümde hurtEnemy türüyle doğrulandı: yalnız 'w')
  return { atis, isabet, oran: atis ? isabet / atis : 0, dps: hasar / (kare / 60), olum, max0, kalan: Math.max(0, b.hp), havada, havadaIsabet, hata: y.hatalar[0] };
}

function yuksek(sema, dy) {
  const y = oyunuYukle({ dosya: DOSYA, tohum: 1, ses: false }), W = y.W, cv = y.sb.document.querySelector('#c');
  const olay = (t, e) => { for (const f of y.dinleyiciler[t] || []) f(e); };
  W.K1.ctlSet(sema); bolumBaslat(W, 1); W.P.unl[1] = 1; W.E.length = 0; for (const a of W.L.arenas) a.done = true; W.S.cardT = 0;
  const P = W.P; adim(W, 30); const zy = P.y + P.h, tx = Math.floor((P.x + 150) / TS), ty = Math.floor(zy / TS) - dy;
  for (let x = tx - 1; x <= tx + 2; x++) W.L.t[ty * W.L.cols + x] = 1;
  const e = W.mkEnemy('walker', tx * TS, ty * TS - 30, false); e.x = tx * TS; e.y = ty * TS - e.h; e.hp = e.max = 1e6; W.E.push(e);
  let atis = 0, isabet = 0; const iz = new Set();
  for (let k = 0; k < 60 * 30; k++) {
    P.en = P.maxEn; P.inv = 9; e.stun = 99; e.vx = 0; P.face = 1;
    const hz = P.cd[1] <= 0 && !(P.overheat > 0), once = new Set(W.proj);
    if (sema) olay('mousemove', { target: cv, clientX: (e.x + e.w / 2 - W.cam.x - W.cam.kx) * 2, clientY: (e.y + e.h / 2 - W.cam.y - W.cam.ky) * 2 });
    if (hz) { if (sema) olay('mousedown', { target: cv, button: 2 }); else W.pressed.KeyW = true; }
    adim(W, 1); if (sema && hz) olay('mouseup', { target: cv, button: 2 });
    for (const p of W.proj) if (p.k === 'bolt' && !once.has(p)) { iz.add(p); atis++; }
    for (const p of iz) { if (p.hit.has(e)) { isabet++; iz.delete(p); } else if (!W.proj.includes(p)) iz.delete(p); }
  }
  return `${isabet}/${atis}`;
}
const satir = [];
for (const uzak of [false, true]) for (let bolum = 1; bolum <= 5; bolum++) {
  const top = [0, 1].map(sema => { const r = TOHUM.map(t => kos(bolum, sema, t, uzak)); return r; });
  const ozet = r => {
    const s = (k) => r.reduce((a, x) => a + (x[k] || 0), 0);
    const olen = r.filter(x => x.olum !== null);
    return { atis: s('atis'), isabet: s('isabet'), oran: s('isabet') / Math.max(1, s('atis')), dps: s('dps') / r.length, olum: olen.length === r.length ? (olen.reduce((a, x) => a + x.olum, 0) / r.length).toFixed(1) : `${olen.length}/${r.length} öldü`, kalan: (r.reduce((a, x) => a + x.kalan / x.max0, 0) / r.length * 100).toFixed(0), havada: s('havada'), hi: s('havadaIsabet'), hata: r.map(x => x.hata).filter(Boolean)[0] };
  };
  const [k, n] = top.map(ozet);
  satir.push(`| ${bolum}${uzak ? ' (uzak)' : ''} | ${k.atis} / ${k.isabet} / %${(k.oran * 100).toFixed(0)} | ${n.atis} / ${n.isabet} / %${(n.oran * 100).toFixed(0)} | ${k.dps.toFixed(1)} → ${n.dps.toFixed(1)} | ${k.olum} → ${n.olum} | %${k.kalan} → %${n.kalan} | ${k.havada ? `${k.hi}/${k.havada}` : '-'} → ${n.havada ? `${n.hi}/${n.havada}` : '-'} |${k.hata || n.hata ? ' HATA ' + (k.hata || n.hata).split('\n')[0] : ''}`);
}
console.log(`tohum ${TOHUM.join(',')}, sınır ${SINIR} sn; Klasik → yeni şema (fare boss'ta)`);
console.log('| bölüm | Klasik atış / isabet / oran | Yeni atış / isabet / oran | mermi hasarı/sn | öldürme süresi (sn) | kalan can | boss havadayken isabet/atış |');
console.log('|---|---|---|---|---|---|---|');
for (const s of satir) console.log(s);
for (const dy of [3, 6]) console.log(`yüksek durağan hedef (150 px ötede, ${dy} karo yukarıda), 30 sn isabet/atış: Klasik ${yuksek(0, dy)}, yeni şema ${yuksek(1, dy)}`);
