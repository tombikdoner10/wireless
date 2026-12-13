// Kombo kapısı (G-044, K-021 (2)): boşa Q zinciri kombo efekti oynatmaz; isabetli zincir eskisiyle kare kare aynı.
// Sınananlar:
//  1. Düşmansız 4'lü Q zinciri, iki zamanlama (kusursuz pencere: her vuruştan 0,06 sn sonra Q; ezme: her karede Q), 4 tohum:
//     sarsıntı (S.shake), flaş (S.flash), yavaşlama (S.slow) en çoğu 0; S.combos 0; ekranda "KOMBO"/"KUSURSUZ" yazısı yok;
//     sfx.combo / sfx.slam / sfx.charge 0; Lora'nın kombo repliği (S.said 'cmb_') yok. Zincir gerçekten 4 vuruş sürer.
//  2. İlk vuruşu isabetli zincir (önde dayanıklı bir düşman), iki zamanlama, 4 tohum: eski yol (K-021 öncesi; yüklenen
//     index.html'deki değişiklikler geri çevrilerek ya da --ref ile) ile yeni yol kare kare aynı (konum, hız, efekt durumları,
//     parçacık/efekt sayısı, düşman canı, sfx sayaçları, ekrana yazılan metinler).
//  3. Önce isabetli, sonra boşa giden zincir: ikinci zincirde efekt yok (P.qHitN zincir başında sıfırlanır).
//  4. İlk üç vuruşu isabetli, 4. vuruşu boşa zincir (K-021 eki): slam efektleri eski yolla kare kare aynı.
// Çalıştırma: node araclar/test/kombo.mjs [--dosya yol] [--ref eski_index.html]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined), REF = arg('ref', undefined);
const sorunlar = [], bilgi = [];
const TOHUMLAR = [1, 2, 3, 4];

// ekrana yazılan metinleri yakala: HUD tuvali (#c) sahte bağlamının fillText'i kaydeder
function yaziYakala(y) {
  const ctx = y.sb.document.querySelector('#c').getContext('2d'), log = [];
  ctx.fillText = s => { log.push(String(s)); };
  return log;
}

function kur(dosya, t, dusman) {
  const y = oyunuYukle({ dosya, tohum: t }), W = y.W;
  bolumBaslat(W, 1);
  W.E.length = 0; W.S.say = null; W.S.sayQ = []; W.S.cardT = 0;
  adim(W, 40);
  const P = W.P; P.en = P.maxEn; P.face = 1; P.vx = 0;
  if (dusman) { const e = W.mkEnemy('walker', P.x + P.w + 6, P.y + P.h); e.hp = e.max = 99999; e.awake = false; W.E.push(e); }
  W.S.shake = 0; W.S.flash = 0; W.S.slow = 0; W.S.combos = 0; W.S.hitstop = 0;
  for (const k in y.ses.sfxSay) y.ses.sfxSay[k] = 0;
  for (const k in W.S.said) if (k.startsWith('cmb_')) delete W.S.said[k];
  return y;
}

// zincir: kusursuz = vuruştan .06 sn sonra Q (pencere .02-.16), ezme = her karede Q (basışlar arası < .11 sn, kusursuz olmaz)
function zincir(y, kip, gozle) {
  const W = y.W, P = W.P, yazi = yaziYakala(y);
  let enCok = 0, vurus = 0, sonC = 0;
  for (let k = 0; k < 150; k++) {
    if (kip === 'ezme') { if (vurus < 4) W.pressed.KeyQ = true; }
    else if (k === 0 || (P.atk && P.atk.done && !P.atk.wait && P.atk.t - P.atk.hit >= .06 && P.atk.c < 4 && P.atk.c === sonC && !(P.qBuf > 0))) W.pressed.KeyQ = true;
    adim(W);
    if (P.atk && P.atk.c !== sonC) { sonC = P.atk.c; vurus++; }
    W.draw();
    enCok = { shake: Math.max(enCok.shake || 0, W.S.shake), flash: Math.max(enCok.flash || 0, W.S.flash), slow: Math.max(enCok.slow || 0, W.S.slow || 0) };
    if (gozle) gozle(W, yazi.splice(0));
    if (vurus >= 4 && !P.atk && k > 60) break;
  }
  return { enCok, vurus, yazi };
}

// ---------- 1. düşmansız zincir ----------
for (const kip of ['kusursuz', 'ezme']) {
  let n = 0;
  for (const t of TOHUMLAR) {
    try {
      const y = kur(DOSYA, t, false), W = y.W, yazilar = [];
      const r = zincir(y, kip, (W, ys) => { for (const s of ys) if (/KOMBO|KUSURSUZ/.test(s)) yazilar.push(s); });
      const sf = y.ses.sfxSay, o = [];
      if (r.vurus < 4) o.push(`zincir ${r.vurus} vuruşta kaldı (kurulum)`);
      if (r.enCok.shake > 0) o.push(`S.shake ${r.enCok.shake.toFixed(2)}`);
      if (r.enCok.flash > 0) o.push(`S.flash ${r.enCok.flash.toFixed(2)}`);
      if (r.enCok.slow > 0) o.push(`S.slow ${r.enCok.slow.toFixed(2)}`);
      if (W.S.combos) o.push(`S.combos ${W.S.combos}`);
      for (const k of ['combo', 'slam', 'charge']) if (sf[k]) o.push(`sfx.${k} ${sf[k]}`);
      if (Object.keys(W.S.said).some(k => k.startsWith('cmb_'))) o.push('Lora kombo repliği');
      if (yazilar.length) o.push(`yazı: ${[...new Set(yazilar)].join(', ')}`);
      if (y.hatalar.length) o.push(`console.error: ${y.hatalar[0].split('\n')[0]}`);
      if (o.length) sorunlar.push(`[boşa zincir, ${kip}, tohum ${t}] ${o.join('; ')}`); else n++;
    } catch (e) { sorunlar.push(`[boşa zincir, ${kip}, tohum ${t}] hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
  }
  bilgi.push(`boşa zincir (${kip}): ${n}/${TOHUMLAR.length} tohumda efekt yok`);
}

// ---------- 1b. önce isabetli, sonra boşa giden zincir (P.qHitN zincir başında sıfırlanmalı) ----------
for (const kip of ['kusursuz', 'ezme']) {
  let n = 0;
  for (const t of TOHUMLAR) {
    try {
      const y = kur(DOSYA, t, true), W = y.W, P = W.P;
      const r1 = zincir(y, kip);
      W.E.length = 0;
      for (let k = 0; k < 240 && (P.atk || P.comboT > 0 || P.cd[0] > 0); k++) adim(W);
      adim(W, 10);
      W.S.shake = 0; W.S.flash = 0; W.S.slow = 0; const c0 = W.S.combos || 0;
      for (const k in y.ses.sfxSay) y.ses.sfxSay[k] = 0;
      for (const k in W.S.said) if (k.startsWith('cmb_')) delete W.S.said[k];
      const yazilar = [];
      const r = zincir(y, kip, (W, ys) => { for (const s of ys) if (/KOMBO|KUSURSUZ/.test(s)) yazilar.push(s); });
      const sf = y.ses.sfxSay, o = [];
      if (r1.vurus < 4 || r.vurus < 4) o.push(`zincir ${r1.vurus}/${r.vurus} vuruşta kaldı (kurulum)`);
      if (r.enCok.shake > 0) o.push(`S.shake ${r.enCok.shake.toFixed(2)}`);
      if (r.enCok.flash > 0) o.push(`S.flash ${r.enCok.flash.toFixed(2)}`);
      if (r.enCok.slow > 0) o.push(`S.slow ${r.enCok.slow.toFixed(2)}`);
      if ((W.S.combos || 0) !== c0) o.push(`S.combos ${c0} → ${W.S.combos}`);
      for (const k of ['combo', 'slam', 'charge']) if (sf[k]) o.push(`sfx.${k} ${sf[k]}`);
      if (Object.keys(W.S.said).some(k => k.startsWith('cmb_'))) o.push('Lora kombo repliği');
      if (yazilar.length) o.push(`yazı: ${[...new Set(yazilar)].join(', ')}`);
      if (o.length) sorunlar.push(`[isabetliden sonra boşa zincir, ${kip}, tohum ${t}] ${o.join('; ')}`); else n++;
    } catch (e) { sorunlar.push(`[isabetliden sonra boşa zincir, ${kip}, tohum ${t}] hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
  }
  bilgi.push(`isabetliden sonra boşa zincir (${kip}): ${n}/${TOHUMLAR.length} tohumda ikinci zincirde efekt yok`);
}

// ---------- 2. isabetli zincir: eski yol ile kare kare ----------
const ESKI = [
  ['let c=(P.atk||P.comboT>0)?P.combo%4+1:1,phase=false;', 'let c=(P.atk||P.comboT>0)?P.combo%4+1:1,phase=false,c0=c;'],
  ['if(c===1)P.perfN=0;if(c===1)QV.v=qvSel();if(perf)', 'if(c===1)P.perfN=0;if(c0===1){P.qHitN=0;QV.v=qvSel()}if(perf)'],
  ['const chain=perf&&c===4&&P.perfN>=3;', 'const chain=perf&&c===4&&P.perfN>=3,hq=phase||P.qHitN>0;'],
  ["else if(chain)comboFx('KUSURSUZ ZİNCİR','#ffffff');else if(perf){", "else if(chain&&hq)comboFx('KUSURSUZ ZİNCİR','#ffffff');else if(perf&&hq){"],
  ['if(c===4){P.vx=0;const hx=', 'if(c===4){P.vx=0;if(hq){const hx='],
  ['S.slow=Math.max(S.slow||0,.12)}\n}', 'S.slow=Math.max(S.slow||0,.12)}}\n}'],
  ['hit++}sf.hit=hit;', 'hit++}sf.hit=hit;if(hit)P.qHitN=(P.qHitN||0)+1;'],
  ['if(M.slam){slamFx(cx,P.y+P.h,f,hit);', 'if(M.slam){if(hit||P.qHitN>0){slamFx(cx,P.y+P.h,f,hit);'],
  ["g:800,k:'gib'});kick(0,1,4);\nif(P.qWave)", "g:800,k:'gib'});kick(0,1,4)}\nif(P.qWave)"],
];
function eskiYol() {
  if (REF) return REF;
  let html = fs.readFileSync(DOSYA || path.join(KOK, 'index.html'), 'utf8');
  for (const [eski, yeni] of ESKI) { if (!html.includes(yeni)) throw new Error(`eski yol kurulamadı: yeni parça yok: ${yeni.slice(0, 50)}`); html = html.replace(yeni, () => eski); }
  const f = path.join(os.tmpdir(), `wireless_kombo_eski_${process.pid}.html`); fs.writeFileSync(f, html); return f;
}
function iz(dosya, t, kip, kaldir) {
  const y = kur(dosya, t, true), kare = [];
  const r = zincir(y, kip, (W, ys) => {
    const P = W.P, S = W.S;
    // kaldir: 3. vuruş isabet ettikten sonra düşman kaldırılır, 4. vuruş boşa gider
    if (kaldir && P.atk && P.atk.c === 3 && P.atk.done) W.E.length = 0;
    const e = W.E[0];
    kare.push(JSON.stringify([P.x, P.y, P.vx, P.vy, P.combo, P.atk && P.atk.c, S.shake, S.flash, S.slow, S.combos, S.hitstop, W.parts.length, W.fx.length, e ? e.hp : null, e ? e.x : null, Object.values(y.ses.sfxSay).join(','), ys.join('|')]));
  });
  return { kare, r, hatalar: y.hatalar, W: y.W };
}
let ref = null;
try {
  ref = eskiYol();
  for (const kip of ['kusursuz', 'ezme']) {
    let ayni = 0, efekt = 0;
    for (const t of TOHUMLAR) {
      try {
        const a = iz(ref, t, kip), b = iz(DOSYA, t, kip);
        if (b.r.vurus < 4) { sorunlar.push(`[isabetli zincir, ${kip}, tohum ${t}] zincir ${b.r.vurus} vuruşta kaldı (kurulum)`); continue; }
        if (b.hatalar.length) sorunlar.push(`[isabetli zincir, ${kip}, tohum ${t}] console.error: ${b.hatalar[0].split('\n')[0]}`);
        const n = Math.max(a.kare.length, b.kare.length); let f = -1;
        for (let i = 0; i < n; i++) if (a.kare[i] !== b.kare[i]) { f = i; break; }
        if (f >= 0) sorunlar.push(`[isabetli zincir, ${kip}, tohum ${t}] kare ${f}'de farklı\n   eski: ${a.kare[f]}\n   yeni: ${b.kare[f]}`);
        else ayni++;
        if (b.r.enCok.shake > 0 && b.W.S.combos >= (kip === 'kusursuz' ? 1 : 0)) efekt++;
      } catch (e) { sorunlar.push(`[isabetli zincir, ${kip}, tohum ${t}] hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
    }
    bilgi.push(`isabetli zincir (${kip}): ${ayni}/${TOHUMLAR.length} tohumda eski yolla kare kare aynı; efekt oynadı ${efekt}/${TOHUMLAR.length}`);
    if (efekt < TOHUMLAR.length) sorunlar.push(`[isabetli zincir, ${kip}] efektler beklenen kadar oynamadı (${efekt}/${TOHUMLAR.length}); kurulum isabet etmiyor olabilir`);
  }
  // ilk üç vuruş isabetli, 4. vuruş boşa (düşman 3. vuruştan sonra kaldırılır): slam efektleri eski yolla (a12ca4c) kare kare aynı
  for (const kip of ['kusursuz', 'ezme']) {
    let ayni = 0, slam = 0;
    for (const t of TOHUMLAR) {
      try {
        const a = iz(ref, t, kip, true), b = iz(DOSYA, t, kip, true);
        if (b.r.vurus < 4) { sorunlar.push(`[3 isabet + boşa 4., ${kip}, tohum ${t}] zincir ${b.r.vurus} vuruşta kaldı (kurulum)`); continue; }
        const n = Math.max(a.kare.length, b.kare.length); let f = -1;
        for (let i = 0; i < n; i++) if (a.kare[i] !== b.kare[i]) { f = i; break; }
        if (f >= 0) sorunlar.push(`[3 isabet + boşa 4., ${kip}, tohum ${t}] kare ${f}'de farklı\n   eski: ${a.kare[f]}\n   yeni: ${b.kare[f]}`); else ayni++;
        if (b.W.__ses.sfxSay.slam > 0 && b.r.enCok.shake >= 9) slam++;
      } catch (e) { sorunlar.push(`[3 isabet + boşa 4., ${kip}, tohum ${t}] hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
    }
    bilgi.push(`3 isabet + boşa 4. vuruş (${kip}): ${ayni}/${TOHUMLAR.length} tohumda eski yolla kare kare aynı; slam efekti oynadı ${slam}/${TOHUMLAR.length}`);
    if (slam < TOHUMLAR.length) sorunlar.push(`[3 isabet + boşa 4., ${kip}] slam efekti beklenen kadar oynamadı (${slam}/${TOHUMLAR.length})`);
  }
} catch (e) { sorunlar.push(`[isabetli zincir] hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
finally { if (ref && !REF) try { fs.unlinkSync(ref); } catch {} }

for (const b of bilgi) console.log('  bilgi: ' + b);
if (sorunlar.length) { console.error(`KOMBO: KALDI (${sorunlar.length} sorun)`); for (const s of sorunlar) console.error(' - ' + s); process.exit(1); }
console.log('KOMBO: GEÇTİ (boşa 4\'lü zincir kusursuz/ezme efektsiz, isabetli zincir eski yolla kare kare aynı)');
process.exit(0);
