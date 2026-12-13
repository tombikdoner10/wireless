// Ses kapısı (G-073, ekip isteği: müziksiz oyunda ateş, adım, arka plan ve gök gürültüsü).
// Ses dinlenemediği için sesler sahte AudioContext (sahteses.mjs) üzerinde ölçülür: her sfx çağrısının açtığı düğümlerin
// frekans, filtre, kazanç zarfı ve süresi kaydedilir.
// Sınananlar:
//  1. shot: süre <= 0,12 sn (son kazanç rampasının sonu); osilatör frekansı <= 400 Hz, filtre kesimi <= 1500 Hz; testere/kare dalga yok;
//     toplam tepe kazancı hit ve crit seslerinin altında; 0,22 sn aralıklı atışta sesler üst üste binmez (süre < 0,22).
//  2. adım: bölüm 1'de sağa koşarken 60 sn'de çalar (>= 60 kez); tepe kazancı hit sesinin altında; dururken çalmaz.
//  3b. kanalizasyonda (şimşeksiz) ortam gök gürültüsü aralığı her seferinde >= 35 sn.
//  3. gök gürültüsü: bölüm 1'de (şehir, şimşekli gökyüzü) 120 sn, her karede musTick + step + draw; birkaç tohumda
//     ardışık gök gürültüleri arasındaki ortalama aralık >= 25 sn.
//  4. oynanış RNG eşitliği: aynı tohum ve girdiyle (koşma, zıplama, ateş) taban kod ile kare kare aynı durum ve aynı Math.random
//     çağrı sayısı; ses kapalı, ses açık (yalnız step; musTick tarayıcıda kare hızına bağlı olduğu için dışarıda) ve ses kapalı + her karede draw
//     (şimşek draw içinde Math.random tüketir; bekleme sırasındaki şimşek görünmez çizilir, tüketim aynı kalmalı).
//  5. Mutasyonlar: eski ateş sesi, uzun shot, adım çağrısı yok, yüksek adım, eski AMB aralığı, şimşek beklemesi yok, bekleyen şimşeğin
//     RNG tüketmemesi, shot'a fazladan rv: kapı kalmalı.
// Taban (--taban, varsayılan aa0ee12: G-073 öncesi main). Oynanış RNG'sini değiştiren sonraki bir iş bu tabanı güncellemeli.
// Çalıştırma: node araclar/test/ses.mjs [--dosya yol] [--taban commit] [--mutasyonsuz] [--olc]
//   --olc: 60 sn sıklık ve 600 sn gök gürültüsü ölçümünü de yazar (rapor için).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';
import { g074Uygula, G074_SONRA } from './g074.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html')), TABAN = arg('taban', 'aeda48a');
const MUTASYON = !process.argv.includes('--mutasyonsuz'), OLC = process.argv.includes('--olc');
const t0 = Date.now();

function gitDosya(rev) {
  const t = path.join(os.tmpdir(), `ses_taban_${rev}_g074_${G074_SONRA}.html`); /* G-074: tabana bölüm uzunluğu değişikliği uygulanır (g074.mjs) */
  if (!fs.existsSync(t)) fs.writeFileSync(t, g074Uygula(execFileSync('git', ['-C', KOK, 'show', `${rev}:index.html`], { maxBuffer: 64 << 20, encoding: 'utf8' })));
  return t;
}

// AC'nin create* yöntemlerini sarar; kayıt açıkken açılan düğümlerin parametre olaylarını toplar.
function prob(W) {
  const ac = W.AC, durum = { acik: false, dugumler: [] };
  const paramSar = (d, ad) => {
    const p = d[ad], olay = [];
    for (const y of ['setValueAtTime', 'exponentialRampToValueAtTime', 'linearRampToValueAtTime']) {
      const o = p[y].bind(p); p[y] = (v, t) => { olay.push({ y, v, t }); return o(v, t); };
    }
    const tn = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(p), 'value');
    Object.defineProperty(p, 'value', { get: () => tn.get.call(p), set: v => { olay.push({ y: 'value', v }); tn.set.call(p, v); } });
    return olay;
  };
  for (const [m, params] of [['createOscillator', ['frequency']], ['createBiquadFilter', ['frequency', 'Q']], ['createGain', ['gain']], ['createBufferSource', []]]) {
    const o = ac[m].bind(ac);
    ac[m] = () => {
      const d = o();
      if (durum.acik) { const k = { tur: m.slice(6), d, p: {} }; for (const a of params) k.p[a] = paramSar(d, a); durum.dugumler.push(k); }
      return d;
    };
  }
  // fn sırasında açılan düğümlerin özeti
  durum.olc = fn => {
    durum.dugumler = []; durum.acik = true; const t = ac.currentTime;
    try { fn(); } finally { durum.acik = false; }
    const dg = durum.dugumler, oz = { osc: [], filtre: [], tepe: 0, sure: 0, dalga: new Set(), kaynak: 0 };
    for (const k of dg) {
      if (k.tur === 'Oscillator') { oz.dalga.add(k.d.type); for (const e of k.p.frequency) oz.osc.push(e.v); oz.kaynak++; }
      if (k.tur === 'BufferSource') oz.kaynak++;
      if (k.tur === 'BiquadFilter') { const f = k.p.frequency.map(e => e.v); oz.filtre.push({ tip: k.d.type, f: f.length ? f : [k.d.frequency.value], q: k.d.Q.value }); }
      if (k.tur === 'Gain') {
        const r = k.p.gain.filter(e => e.y === 'exponentialRampToValueAtTime');
        if (r.length) { oz.tepe += Math.max(...r.map(e => e.v)); oz.sure = Math.max(oz.sure, Math.max(...r.map(e => e.t)) - t); }
      }
    }
    oz.oscMax = oz.osc.length ? Math.max(...oz.osc) : 0;
    oz.filtreMax = oz.filtre.length ? Math.max(...oz.filtre.flatMap(f => f.f)) : 0;
    return oz;
  };
  return durum;
}

let kaldiSay = 0;
const sonuc = [];
function dogrula(ad, kosul, bilgi, sessiz) { if (!kosul) kaldiSay++; if (!sessiz) console.log(`  ${kosul ? 'GEÇTİ' : 'KALDI'} ${ad}: ${bilgi}`); return kosul; }

function koru(W) { W.P.inv = 99; W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; W.E.length = 0; }

// thunder()'ı düğüm deseninden tanı: son os() çağrısı f 36-46 Hz'den 28 Hz'e iner (yalnız gök gürültüsünde bu çift var)
function gokSayac(W) {
  const ac = W.AC, o = ac.createOscillator.bind(ac), zaman = [];
  ac.createOscillator = () => {
    const d = o(), p = d.frequency, s = p.setValueAtTime.bind(p), r = p.exponentialRampToValueAtTime.bind(p);
    let f0 = 0;
    p.setValueAtTime = (v, t) => { f0 = v; return s(v, t); };
    p.exponentialRampToValueAtTime = (v, t) => { if (v === 28 && f0 >= 36 && f0 <= 46.0001) zaman.push(ac.currentTime); return r(v, t); };
    return d;
  };
  return zaman;
}

function sesTesti(dosya, sessiz, parca = 'tek adim gok kanal') {
  const k0 = kaldiSay, out = {};
  // 1. tek ses ölçümleri
  if (parca.includes('tek')) {
    const { W } = oyunuYukle({ dosya, tohum: 3 });
    bolumBaslat(W, 1); adim(W, 5);
    const pr = prob(W);
    const shot = pr.olc(() => W.sfx.shot());
    adim(W, 10); const hit = pr.olc(() => W.sfx.hit());
    adim(W, 10); const crit = pr.olc(() => W.sfx.crit());
    adim(W, 10); const step = W.sfx.step ? pr.olc(() => W.sfx.step()) : null;
    Object.assign(out, { shot, hit, crit, step });
    dogrula('shot süresi', shot.sure <= 0.12 + 1e-9, `${shot.sure.toFixed(3)} sn (sınır 0,12; atış aralığı 0,22)`, sessiz);
    dogrula('shot frekansı', shot.oscMax <= 400 && shot.filtreMax <= 1500, `osilatör en çok ${shot.oscMax.toFixed(0)} Hz (sınır 400), filtre en çok ${shot.filtreMax.toFixed(0)} Hz (sınır 1500)`, sessiz);
    dogrula('shot dalga', !shot.dalga.has('sawtooth') && !shot.dalga.has('square'), `dalga: ${[...shot.dalga].join(', ') || '-'}`, sessiz);
    dogrula('shot düzeyi', shot.tepe < hit.tepe && shot.tepe < crit.tepe, `tepe toplamı shot ${shot.tepe.toFixed(3)} < hit ${hit.tepe.toFixed(3)}, crit ${crit.tepe.toFixed(3)}`, sessiz);
    dogrula('adım düzeyi', !!step && step.tepe > 0 && step.tepe < hit.tepe, step ? `adım ${step.tepe.toFixed(3)} < hit ${hit.tepe.toFixed(3)}, süre ${step.sure.toFixed(3)} sn` : 'sfx.step yok', sessiz);
  }
  // 2. adım sıklığı: 60 sn sağa koş, sonra 5 sn dur
  if (parca.includes('adim')) {
    const { W, ses } = oyunuYukle({ dosya, tohum: 5 });
    bolumBaslat(W, 1); adim(W, 5);
    // bölüm başındaki düz zeminde 2 sn koş, başa ışınlan (bot bölümü geçemez)
    let n0 = 0; const x0 = W.P.x, y0 = W.P.y;
    for (let i = 0; i < 3600; i++) {
      koru(W); W.keys.ArrowRight = true;
      if (i % 120 === 119) { W.P.x = x0; W.P.y = y0; W.P.vx = 0; W.P.vy = 0; }
      adim(W);
    }
    const kosu = ses.sfxSay.step || 0;
    W.keys.ArrowRight = false; W.keys.ArrowUp = false; adim(W, 60); n0 = ses.sfxSay.step || 0;
    adim(W, 300); const durus = (ses.sfxSay.step || 0) - n0;
    out.adim60 = kosu;
    dogrula('adım çalıyor', kosu >= 60, `60 sn koşuda ${kosu} adım`, sessiz);
    dogrula('dururken adım yok', durus === 0, `5 sn duruşta ${durus}`, sessiz);
  }
  // 3. gök gürültüsü: 120 sn, 4 tohum
  if (parca.includes('gok')) {
    const ar = [], say = [];
    for (const tohum of [11, 12, 13, 14]) {
      const { W } = oyunuYukle({ dosya, tohum });
      bolumBaslat(W, 1);
      const z = gokSayac(W);
      for (let i = 0; i < 7200; i++) { koru(W); adim(W); W.draw(); }
      say.push(z.length); for (let i = 1; i < z.length; i++) ar.push(z[i] - z[i - 1]);
    }
    const ort = ar.length ? ar.reduce((a, b) => a + b, 0) / ar.length : Infinity;
    out.gok = { say, ort, min: ar.length ? Math.min(...ar) : Infinity };
    dogrula('gök gürültüsü aralığı', ort >= 25, `120 sn'de ${say.join('/')} kez (4 tohum), ardışık aralık ortalaması ${ort.toFixed(1)} sn (sınır 25), en kısa ${out.gok.min.toFixed(1)} sn`, sessiz);
  }
  // 3b. kanalizasyonda (bölüm 2) şimşek yok; yalnız ortam zamanlayıcısı (AMB.t) çalar: 120 sn, 4 tohum, her aralık >= 35 sn
  if (parca.includes('kanal')) {
    const ar = [], say = [];
    for (const tohum of [15, 16, 17, 18]) {
      const { W } = oyunuYukle({ dosya, tohum });
      bolumBaslat(W, 2);
      const z = gokSayac(W);
      for (let i = 0; i < 7200; i++) { koru(W); adim(W); }
      say.push(z.length); for (let i = 1; i < z.length; i++) ar.push(z[i] - z[i - 1]);
    }
    const min = ar.length ? Math.min(...ar) : Infinity;
    out.kanal = { say, min };
    dogrula('ortam gök gürültüsü (kanal)', min >= 35, `120 sn'de ${say.join('/')} kez, en kısa aralık ${min.toFixed(1)} sn (sınır 35; eski rv(14,32))`, sessiz);
  }
  return { gecti: kaldiSay === k0, out };
}

// 4. RNG eşitliği
function rngIzi(dosya, ses, bolum, ciz) {
  const { W, sb } = oyunuYukle({ dosya, tohum: 21 + bolum, ses });
  let n = 0; const M = vm.runInContext('Math', sb), mr = M.random; M.random = () => { n++; return mr(); };
  bolumBaslat(W, bolum);
  const iz = [];
  for (let i = 0; i < 1500; i++) {
    W.P.en = W.P.maxEn; W.P.inv = 99;
    W.keys.ArrowRight = (i % 400) < 300; W.keys.ArrowLeft = (i % 400) >= 330;
    if (i % 50 === 7) { W.pressed.ArrowUp = true; W.keys.ArrowUp = true; } if (i % 50 === 20) W.keys.ArrowUp = false;
    if (i % 14 === 3) W.pressed.KeyW = true;
    W.__saat.ms += 1000 / 60; W.step(1 / 60); if (ciz) W.draw();
    for (const k in W.pressed) delete W.pressed[k];
    if (i % 10 === 0) iz.push([n, W.P.x.toFixed(2), W.P.y.toFixed(2), W.E.length, W.proj.length, W.E.map(e => e.x.toFixed(1) + ':' + e.hp.toFixed(1)).join(',')].join('|'));
  }
  return { iz, n, shot: W.__ses ? W.__ses.sfxSay.shot : null };
}
function rngTesti(dosya, taban, sessiz) {
  let ok = true; const bilgi = [];
  for (const [ses, b, ciz] of [[false, 1], [false, 3], [true, 1], [true, 3], [false, 1, true], [false, 3, true]]) {
    const a = rngIzi(taban, ses, b, ciz), c = rngIzi(dosya, ses, b, ciz);
    const i = a.iz.findIndex((s, k) => s !== c.iz[k]);
    if (i >= 0) ok = false;
    bilgi.push(`ses ${ses ? 'açık' : 'kapalı'}${ciz ? '+çizim' : ''} b${b}: ${i < 0 ? 'aynı' : 'ayrıştı (kare ' + i * 10 + ')'} (${c.n} çağrı${c.shot != null ? ', ' + c.shot + ' atış' : ''})`);
  }
  dogrula('oynanış RNG eşitliği', ok, `taban ${TABAN}: ${bilgi.join('; ')}`, sessiz);
  return ok;
}

// ---- ana koşu ----
const TABAN_DOSYA = gitDosya(TABAN);
console.log('ses kapısı:');
const ana = sesTesti(DOSYA, false);
rngTesti(DOSYA, TABAN_DOSYA, false);
const anaKaldi = kaldiSay;

if (OLC) {
  // 60 sn tipik oynanış (bölüm 1, koşu + ateş + zıplama, musTick + step + draw): sfx sayımı
  for (const d of [['taban', TABAN_DOSYA], ['yeni', DOSYA]]) {
    const { W, ses } = oyunuYukle({ dosya: d[1], tohum: 31 });
    bolumBaslat(W, 1); const z = gokSayac(W);
    for (let i = 0; i < 3600; i++) {
      koru(W); W.keys.ArrowRight = (i % 400) < 300; W.keys.ArrowLeft = (i % 400) >= 330;
      if (i % 50 === 7) { W.pressed.ArrowUp = true; W.keys.ArrowUp = true; } if (i % 50 === 20) W.keys.ArrowUp = false;
      if (i % 14 === 3) W.pressed.KeyW = true;
      adim(W); W.draw();
    }
    const s = ses.sfxSay;
    console.log(`  ölçüm ${d[0]} 60 sn: shot ${s.shot}, step ${s.step ?? '-'}, sfx.thunder (şimşek) ${s.thunder}, thunder() toplam ${z.length}, heart ${s.heart}`);
    let say = 0, ar = [];
    for (const t of [41, 42, 43, 44, 45]) {
      const y = oyunuYukle({ dosya: d[1], tohum: t }); bolumBaslat(y.W, 1); const zz = gokSayac(y.W);
      for (let i = 0; i < 36000; i++) { koru(y.W); adim(y.W); y.W.draw(); }
      say += zz.length; for (let i = 1; i < zz.length; i++) ar.push(zz[i] - zz[i - 1]);
    }
    console.log(`  ölçüm ${d[0]} 600 sn x5 (bölüm 1): thunder() ${say} kez, ortalama aralık ${(ar.reduce((a, b) => a + b, 0) / ar.length).toFixed(1)} sn, en kısa ${Math.min(...ar).toFixed(1)} sn`);
  }
}

if (MUTASYON) {
  const src = fs.readFileSync(DOSYA, 'utf8');
  const mutlar = [
    ['eski ateş sesi', s => s.replace(/shot:\(\)=>\{const p=rv\(\.94,1\.06\);[^\n]*?\}, \/\*[^\n]*?\*\//, "shot:()=>{const p=rv(.94,1.06);nz({d:.025,v:.12,f:3000*p,q:.6,hp:1500});os({f:1800*p,f1:300,d:.15,v:.14,type:'sawtooth',a:.002,lp:3500,wet:.1});os({f:900*p,f1:150,d:.12,v:.06,type:'square',a:.002,lp:2500,wet:.1})},"), 'ses', 'tek'],
    ['shot uzun (0,2 sn)', s => s.replace('os({f:220*p,f1:70,d:.1,', 'os({f:220*p,f1:70,d:.2,'), 'ses', 'tek'],
    ['adım çağrısı yok', s => s.replace('AMB.st=0;sfx.step()', 'AMB.st=0'), 'ses', 'adim'],
    ['adım yüksek', s => s.replace("os({f:110*p,f1:60,d:.06,v:.07,", "os({f:110*p,f1:60,d:.06,v:.7,"), 'ses', 'tek'],
    ['eski AMB aralığı', s => s.replace('AMB.t=rv(40,70)', 'AMB.t=rv(14,32)'), 'ses', 'kanal'],
    ['şimşek beklemesi yok', s => s.replace('S.boltV=!(S.boltW>0)', 'S.boltV=true'), 'ses', 'gok'],
    ['bekleyen şimşek RNG tüketmiyor', s => s.replace('S.boltV?sfx.thunder&&sfx.thunder():thunder(rv(.02,.2),1)', 'S.boltV&&sfx.thunder&&sfx.thunder()'), 'rng'],
    ['shot fazladan rv', s => s.replace('shot:()=>{const p=rv(.94,1.06);', 'shot:()=>{const p=rv(.94,1.06)+rv(0,0);'), 'rng'],
  ];
  const tmp = path.join(os.tmpdir(), `ses_mut_${process.pid}.html`);
  let mk = 0;
  for (const [ad, f, tur, parca] of mutlar) {
    const m = f(src);
    if (m === src) { console.log(`  MUTASYON UYGULANAMADI: ${ad}`); mk++; continue; }
    fs.writeFileSync(tmp, m);
    const k0 = kaldiSay;
    if (tur === 'ses') sesTesti(tmp, true, parca); else rngTesti(tmp, TABAN_DOSYA, true);
    const yakaladi = kaldiSay > k0; kaldiSay = k0;
    console.log(`  mutasyon "${ad}": ${yakaladi ? 'kapı kaldı (doğru)' : 'KAPI GEÇTİ (yanlış)'}`);
    if (!yakaladi) mk++;
  }
  fs.rmSync(tmp, { force: true });
  kaldiSay = anaKaldi + mk;
}

console.log(`SES: ${kaldiSay ? 'KALDI' : 'GEÇTİ'} (${((Date.now() - t0) / 1000).toFixed(1)} sn)`);
process.exit(kaldiSay ? 1 : 0);
