// İpucu kapısı (G-039): oda ipuçları (L.hints: vitrin afişli ipuçları, asit, M1 kanca, M2 çatal, M3 kanal) Lora'nın anlık
// replikleriyle (sayNow: Lora hasar, düşük enerji, av çağrısı, topaç...) kesilmez ve kuyruktan silinmez; replik ipucundan sonra gelir.
// Sınananlar:
//  1. M3 kanal ipucu: 8 tohum × giriş enerjisi 35 / 50 × geride düşman yok / var; Liam arenadan Lora sırtta yürüyerek girer,
//     ağızda S ile moda geçer, sürünür. İpucu ekranda sonuna kadar kalır.
//  2. M2 çatal ipucu dövüşte: 8 tohum, oda düşmanları canlı, Liam vurarak alt yoldan ilerler; ipucu sonuna kadar kalır.
//  3. Bütün bölümlerin bütün oda ipuçları (1-5. bölüm, 4 tohum): ipucu ekrandayken Lora hasar alır ve enerji düşük eşiğe iner;
//     ipucu sonuna kadar kalır, iki replik de sonra ekrana gelir (kaybolmaz); gecikme ve sonradan kesilme bilgi satırında.
//  4. 1. bölümde ipucu zamanlaması: aynı tohumla eski yol (sayNow her şeyi keser) ile yeni yol kare kare karşılaştırılır.
//     Eski yol, yüklenen index.html'deki üç parça eski haline çevrilerek kurulur (ya da --ref ile verilen dosya).
//     İpuçlarının başladığı kareler aynı olmalı; eski yolda bir ipucu kesilene kadar bütün replik akışı aynı olmalı.
// Kritik replik gecikmeleri (istekten ekrana) bilgi satırıdır. Hız için ses kapalı yüklenir (replik akışı sese bağlı değil).
// Çalıştırma: node araclar/test/ipucu.mjs [--dosya yol] [--ref eski_index.html]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined), REF = arg('ref', undefined);
const TS = 16, ZEMIN = 17 * TS;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0; const sureler = [];
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const tusBirak = W => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false; };

function senaryo(ad, f) {
  senaryoSayisi++; const t0 = Date.now();
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
  sureler.push(`${ad.split(":")[0]} ${((Date.now() - t0) / 1000).toFixed(1)} sn`);
}

// Replik izi: her adımdan sonra ekrandaki replik (S.say) izlenir. Her replik için başladığı ve bittiği kare, sonuna kadar
// gösterilip gösterilmediği (son görülen t süreye iki kare kalaya kadar ulaştıysa tam; kayan nokta payı). İstekler: S.khitT, S.lowT, S.huntT değişimi.
function iz(W) {
  const o = { f: 0, kayit: [], istek: [] };
  let cur = null, curO = null, sonT = 0, kh = W.S.khitT, lw = W.S.lowT, hu = W.S.huntT;
  const kapat = () => { if (cur) { cur.son = o.f; cur.tam = sonT >= cur.dur - 2 / 60; } };
  o.adim = () => {
    adim(W); o.f++;
    if (W.S.khitT !== kh) { kh = W.S.khitT; o.istek.push({ tur: 'Lora hasar', f: o.f, set: W.LINES.khit }); }
    if (W.S.lowT !== lw) { lw = W.S.lowT; o.istek.push({ tur: 'düşük enerji', f: o.f, set: W.LINES.low }); }
    if (W.S.huntT !== hu) { hu = W.S.huntT; o.istek.push({ tur: 'av çağrısı', f: o.f, set: W.LINES.hunt }); }
    const s = W.S.say;
    if (s !== curO) { kapat(); curO = s; cur = s ? { text: s.text, bas: o.f, dur: s.dur, son: -1, tam: false } : null; if (cur) o.kayit.push(cur); }
    if (s) sonT = s.t;
  };
  // ipucunun izi: ilk gösterimi ve tam gösterilip gösterilmediği
  o.ipucu = msg => o.kayit.filter(k => k.text === msg);
  // her istek için: istekten sonra o kümeden ilk başlayan replik; gecikme (sn), tam mı; yoksa kayıp
  o.istekler = () => o.istek.map(r => { const k = o.kayit.find(k => k.bas >= r.f && r.set.includes(k.text)); return { tur: r.tur, f: r.f, gec: k ? (k.bas - r.f) / 60 : null, tam: k ? k.tam : false, bitmedi: k ? k.son < 0 : false }; });
  return o;
}
const ozet = o => o.kayit.map(k => `${k.bas}:${k.text.slice(0, 18)}${k.tam ? '' : (k.son < 0 ? '…' : '✂')}`).join(' | ');
const gecikmeler = {};
const gecikmeEkle = (o, yer) => { for (const r of o.istekler()) { const g = (gecikmeler[r.tur] ||= { n: 0, max: 0, yer: '', kayip: 0, kesik: 0 }); g.n++; if (r.gec === null) { g.kayip++; continue; } if (r.gec > g.max) { g.max = r.gec; g.yer = yer; } if (!r.tam && !r.bitmedi) g.kesik++; } };

// yerleştirme: Liam zeminde px'te, Lora onun kdx ötesinde, ikisi de durgun; kablo iki uç arasına dizilir
function yerlestir(W, px, kdx = -6) {
  const { P, Kr } = W;
  P.x = px; P.y = ZEMIN - P.h - .01; P.vx = P.vy = 0; P.face = 1; P.hpull = null; P.pull = null; P.atk = null; P.hurtT = 0;
  Kr.x = px + kdx; Kr.y = ZEMIN - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.stuck = 0;
  P.carry = false; W.S.hitstop = 0; tusBirak(W);
  if (W.rope) W.rope.forEach((p, i, r) => { const t = i / (r.length - 1); p.x = p.px = cen(Kr).x + (cen(P).x - cen(Kr).x) * t; p.y = p.py = cen(Kr).y + (cen(P).y - cen(Kr).y) * t; });
}
// bölüm ortasındaki durumu taklit eder: bölüm başı replikleri bitmiş, son öldürme ve son uyarılar çok önce
function ortaDurum(W) { const S = W.S; S.say = null; S.sayQ = []; S.cardT = 0; S.lowT = -99; S.huntT = -99; S.lastKill = -99; S.khitT = -99; for (const a of W.L.arenas) a.done = true; }

// ---------- 1. M3 kanal ipucu ----------
senaryo('M3 kanal ipucu: 8 tohum × giriş 35/50 × geride düşman yok/var; yürüyerek giriş, ağızda S, sürünme; ipucu sonuna kadar gösterilir', () => {
  const o = [], say = {}, hatalar = [];
  for (const en0 of [35, 50]) for (const geri of [false, true]) {
    const ad = `${en0} enerji${geri ? ', geride düşman' : ''}`; say[ad] = 0;
    for (let t = 1; t <= 8; t++) {
      const y = oyunuYukle({ dosya: DOSYA, tohum: t, ses: false }), W = y.W;
      bolumBaslat(W, 2); const P = W.P;
      const hn = W.L.hints.find(h => h.id === 'showduct'), m = W.L.m3;
      if (!hn || !m) { o.push(`tohum ${t}: kanal odası yok`); continue; }
      W.E.length = 0; ortaDurum(W);
      yerlestir(W, hn.x - 200); adim(W, 3);
      for (let i = 0; i < 4 && !P.carry; i++) { W.pressed.KeyS = true; adim(W); }
      if (!P.carry) { o.push(`tohum ${t}: kurulum: Lora sırta alınamadı`); continue; }
      if (geri) { for (const dx of [-220, -300]) { const e = W.mkEnemy('walker', P.x + dx, ZEMIN); e.awake = true; W.E.push(e); } }
      P.en = en0;
      const z = iz(W);
      let n = 0, mod = false;
      for (; n < 600 && cen(P).x < m.mx - 16 && W.S.mode === 'play'; n++) { W.keys.ArrowRight = true; z.adim(); }
      tusBirak(W);
      for (let i = 0; i < 30 && Math.abs(P.vx) > 1; i++) z.adim();
      W.pressed.KeyS = true; z.adim(); mod = !!W.S.lc;
      // vanadan sonra Liam durur; gerçek oyuncu dövüşüp kan arar. Burada yalnız gösterim sınandığı için vanadan sonra Liam hasar almaz ve enerjisi 5'in altına inmez
      let vana = -1;
      for (n = 0; n < 20 * 60 && W.S.mode === 'play' && !(vana >= 0 && !W.S.say && !W.S.sayQ.length); n++) { W.keys.ArrowRight = !!W.S.lc; if (!W.S.lc && vana < 0) vana = n; if (vana >= 0) { P.en = Math.max(P.en, 5); P.inv = 1; } z.adim(); }
      if (W.S.mode !== 'play') bilgi.push(`M3 ${ad}, tohum ${t}: Liam öldü (mod ${W.S.mode}, vana ${vana < 0 ? 'yok' : 'açık'})`);
      tusBirak(W);
      const k = z.ipucu(hn.msg);
      if (!k.length) o.push(`${ad}, tohum ${t}: ipucu hiç gösterilmedi (${ozet(z)})`);
      else if (!k[0].tam) o.push(`${ad}, tohum ${t}: ipucu kesildi (${(k[0].son - k[0].bas) / 60} sn / ${k[0].dur.toFixed(2)} sn; ${ozet(z)})`);
      else say[ad]++;
      if (!mod) bilgi.push(`M3 ${ad}, tohum ${t}: moda girilmedi (kurulum)`);
      gecikmeEkle(z, `M3 ${ad} t${t}`);
      hatalar.push(...y.hatalar);
    }
  }
  bilgi.push(`M3 kanal ipucu tam gösterilen: ${Object.entries(say).map(([a, v]) => `${a} ${v}/8`).join(', ')}`);
  return { hatalar, sorun: o };
});

// ---------- 2. M2 çatal ipucu dövüşte ----------
senaryo('M2 çatal ipucu dövüşte: 8 tohum, oda düşmanları canlı, Liam vurarak ilerler; ipucu sonuna kadar gösterilir', () => {
  const o = [], hatalar = []; let tam = 0;
  for (let t = 1; t <= 8; t++) {
    const y = oyunuYukle({ dosya: DOSYA, tohum: t, ses: false }), W = y.W;
    bolumBaslat(W, 2); const P = W.P;
    const hn = W.L.hints.find(h => h.id === 'showfork');
    if (!hn) { o.push(`tohum ${t}: çatal odası yok`); continue; }
    const x0 = hn.x, x1 = x0 + 44 * TS, dus = W.E.filter(e => e.x >= x0 && e.x < x1);
    W.E.length = 0; W.E.push(...dus); ortaDurum(W);
    yerlestir(W, x0 - 80, -20); adim(W, 3);
    const z = iz(W);
    for (let k = 0; k < 14 * 60 && W.S.mode === 'play'; k++) {
      W.keys.ArrowRight = true;
      if (k % 10 === 0 && W.E.some(e => e.alive && Math.abs(cen(e).y - cen(P).y) < 40 && cen(e).x - cen(P).x > -8 && cen(e).x - cen(P).x < 40)) W.pressed.KeyQ = true;
      if (k % 50 === 25) W.pressed.ArrowUp = true;
      if (k % 131 === 60) W.pressed.Space = true;
      z.adim();
    }
    tusBirak(W);
    const k = z.ipucu(hn.msg);
    if (!k.length) o.push(`tohum ${t}: ipucu hiç gösterilmedi (${ozet(z)})`);
    else if (!k[0].tam) o.push(`tohum ${t}: ipucu kesildi (${ozet(z)})`);
    else tam++;
    gecikmeEkle(z, `M2 t${t}`);
    hatalar.push(...y.hatalar);
  }
  bilgi.push(`M2 çatal ipucu dövüşte tam gösterilen: ${tam}/8`);
  return { hatalar, sorun: o };
});

// ---------- 3. bütün oda ipuçları, zorla araya giren iki kritik replik ----------
senaryo('bütün oda ipuçları (1-5. bölüm, 4 tohum): ipucu ekrandayken Lora hasar + düşük enerji; ipucu tam, iki replik de sonra gösterilir (kaybolmaz)', () => {
  const o = [], hatalar = [], gorulen = new Set(); let n = 0;
  for (let t = 1; t <= 4; t++) for (let st = 1; st <= 5; st++) {
    const y0 = oyunuYukle({ dosya: DOSYA, tohum: t, ses: false }); bolumBaslat(y0.W, st);
    const ids = y0.W.L.hints.map(h => h.id);
    for (const id of ids) {
      const y = oyunuYukle({ dosya: DOSYA, tohum: t, ses: false }), W = y.W;
      bolumBaslat(W, st); const P = W.P, Kr = W.Kr;
      const hn = W.L.hints.find(h => h.id === id);
      W.E.length = 0; ortaDurum(W);
      // ipucunun tetiklendiği konumdan biraz önce; aynı odadaki önceki ipucu (vitrin + asit) söylenmiş sayılır
      for (const h of W.L.hints) if (h.x < hn.x) W.S.said[h.id] = 1;
      yerlestir(W, hn.x - 80, -16); adim(W, 2);
      const z = iz(W);
      let b = -1;
      for (let k = 0; k < 120 && b < 0; k++) { W.keys.ArrowRight = true; z.adim(); const r = z.ipucu(hn.msg); if (r.length) b = k; }
      tusBirak(W);
      if (b < 0) { o.push(`tohum ${t} bölüm ${st} ${id}: ipucu 2 sn içinde başlamadı (${ozet(z)})`); continue; }
      const kilit = () => { P.en = Math.min(P.en, P.maxEn * .2); P.en = Math.max(P.en, P.maxEn * .2); Kr.hp = Kr.maxHp; P.vx = 0; };
      for (let k = 0; k < 40; k++) { P.en = P.maxEn; z.adim(); }
      Kr.inv = 0; W.hurtLora(1, Kr.x);
      for (let k = 0; k < 30; k++) { P.en = P.maxEn; z.adim(); }
      W.S.lowT = -99; P.en = P.maxEn * .2;
      for (let k = 0; k < 16 * 60 && W.S.mode === 'play' && !(k > 2 && !W.S.say && !W.S.sayQ.length); k++) { kilit(); z.adim(); }
      const r = z.ipucu(hn.msg), ist = z.istekler();
      if (!r[0].tam) o.push(`tohum ${t} bölüm ${st} ${id}: ipucu kesildi (${ozet(z)})`);
      for (const tur of ['Lora hasar', 'düşük enerji']) { const q = ist.find(q => q.tur === tur); if (!q) o.push(`tohum ${t} bölüm ${st} ${id}: ${tur} isteği oluşmadı (kurulum)`); else if (q.gec === null) o.push(`tohum ${t} bölüm ${st} ${id}: ${tur} repliği kayboldu (${ozet(z)})`); }
      gecikmeEkle(z, `bölüm ${st} ${id} t${t}`);
      gorulen.add(id.replace(/\d+$/, '')); n++;
      hatalar.push(...y.hatalar);
    }
    hatalar.push(...y0.hatalar);
  }
  bilgi.push(`zorlanan ipucu: ${n} oda ipucu (${[...gorulen].join(', ')})`);
  if (!['showhook', 'showfork', 'showduct', 'showgallery', 'acid'].every(k => gorulen.has(k))) o.push(`beklenen ipucu türleri görülmedi: ${[...gorulen].join(', ')}`);
  return { hatalar, sorun: o };
});

// ---------- 4. 1. bölüm: eski yol ile yeni yol kare kare ----------
// eski yol: ipucu bayrağı yok, sayNow kuyruğu siler; yeni yolun üç parçası geri çevrilir
const ESKI = [
  ['function sayNow(text){S.sayQ=[];S.say={text,t:0,dur:2.2+text.length*.045}}', /function sayNow\(text,h\)\{[^\n]*?\}\}(?=\nfunction updSay)/],
  ['function updSay(h){if(S.say){S.say.t+=h;if(S.say.t>S.say.dur)S.say=null}if(!S.say&&S.sayQ.length){const t=S.sayQ.shift();S.say={text:t,t:0,dur:2.2+t.length*.045}}}', /function updSay\(h\)\{[^\n]*\}\}\}/],
  ['if(hn.ban)sayNow(hn.msg);else sayOnce(hn.id,hn.msg);S.said[hn.id]=1}', /if\(hn\.ban\)sayNow\(hn\.msg,1\);else [^;]*;S\.said\[hn\.id\]=1\}/],
];
function eskiYol() {
  if (REF) return REF;
  let html = fs.readFileSync(DOSYA || path.join(KOK, 'index.html'), 'utf8');
  for (const [eski, yeni] of ESKI) { if (!yeni.test(html)) throw new Error(`eski yol kurulamadı: yeni parça bulunamadı (${yeni})`); html = html.replace(yeni, () => eski); }
  const f = path.join(os.tmpdir(), `wireless_ipucu_eski_${process.pid}.html`); fs.writeFileSync(f, html); return f;
}
// 1. bölüm, açılış (boot → giriş replikleri) ve duman botu; enerji ve Lora canı dolu tutulmaz (gerçek uyarılar oluşsun)
function bolum1(dosya, t) {
  const y = oyunuYukle({ dosya, tohum: t, ses: false }), W = y.W;
  bolumBaslat(W, 1); W.S.mode = 'boot'; W.S.bootT = 0;
  const z = iz(W), ipuclari = W.L.hints.map(h => h.msg), kuyruk = [], dizi = [];
  for (let k = 0; k < 40 * 60 && (W.S.mode === 'play' || W.S.mode === 'boot'); k++) {
    W.keys.ArrowRight = true;
    if (k % 14 === 0) W.pressed.KeyQ = true; if (k % 47 === 0) W.pressed.ArrowUp = true; if (k % 131 === 0) W.pressed.Space = true;
    if (k % 173 === 0) W.pressed.KeyW = true; if (k % 211 === 0) W.pressed.KeyE = true;
    if (W.P.en < W.P.maxEn * .3) W.P.en = W.P.maxEn * .3;
    z.adim();
    kuyruk.push((W.S.sayQ || []).map(s => typeof s === 'string' ? s : s.text));
    dizi.push(W.S.sayQ);
  }
  // eski yolda bir ipucunun kesildiği ya da kuyruktan silindiği ilk kare
  let bozuk = Infinity;
  for (const k of z.kayit) if (ipuclari.includes(k.text) && !k.tam && k.son >= 0) bozuk = Math.min(bozuk, k.son);
  for (let f = 1; f < kuyruk.length; f++) for (const m of ipuclari) if (kuyruk[f - 1].includes(m) && (!kuyruk[f].includes(m)||dizi[f]!==dizi[f-1]) && !(z.kayit.some(k => k.text === m && k.bas === f + 1))) bozuk = Math.min(bozuk, f + 1);
  return { z, ipuclari, bozuk, hatalar: y.hatalar };
}
senaryo('1. bölüm: ipuçları ve replik akışı eski yolla aynı (8 tohum, açılış replikleri, bot 40 sn)', () => {
  const o = [], hatalar = [], ref = eskiYol(); let ipucluTohum = 0, ayni = 0, fark = 0;
  try {
    // 1. bölümde oda ipucu (asit) yalnız havuzdan adalar/kanyon odası çıkınca var: ipuçlu tohumları da kapsamak için ilk 4 ipuçlu tohum + 1..4
    const tohumlar = [1, 2, 3, 4];
    for (let t = 5, n = 0; n < 4 && t < 400; t++) { const y = oyunuYukle({ dosya: DOSYA, tohum: t, ses: false }); bolumBaslat(y.W, 1); if (y.W.L.hints.length) { tohumlar.push(t); n++; } }
    for (const t of tohumlar) {
      const a = bolum1(ref, t), b = bolum1(DOSYA, t);
      hatalar.push(...b.hatalar);
      if (b.ipuclari.length) ipucluTohum++;
      // ipuçlarının başladığı kareler aynı (eski yolda hiç gösterilmediyse karşılaştırılamaz)
      for (const m of b.ipuclari) {
        const ka = a.z.ipucu(m)[0], kb = b.z.ipucu(m)[0];
        if (!kb) o.push(`tohum ${t}: yeni yolda ipucu gösterilmedi: "${m}"`);
        else if (ka && ka.bas < a.bozuk && ka.bas !== kb.bas) o.push(`tohum ${t}: ipucu başlangıcı farklı (eski kare ${ka.bas}, yeni ${kb.bas})`);
        else if (!kb.tam && kb.son >= 0) o.push(`tohum ${t}: yeni yolda ipucu kesildi`);
      }
      // eski yolda ipucu bozulana kadar replik akışı kare kare aynı
      const sinir = a.bozuk, ka = a.z.kayit.filter(k => k.bas < sinir), kb = b.z.kayit.filter(k => k.bas < sinir);
      const s1 = ka.map(k => `${k.bas}:${k.text}`).join('|'), s2 = kb.map(k => `${k.bas}:${k.text}`).join('|');
      if (s1 !== s2) o.push(`tohum ${t}: replik akışı ${sinir === Infinity ? 'baştan sona' : `kare ${sinir}'e kadar`} farklı\n   eski: ${ozet({ kayit: ka })}\n   yeni: ${ozet({ kayit: kb })}`);
      if (sinir === Infinity && a.z.kayit.length === b.z.kayit.length && s1 === s2) ayni++; else fark++;
      if (sinir !== Infinity) bilgi.push(`1. bölüm tohum ${t}: eski yolda ipucu kare ${sinir}'de kesildi; o kareye kadar akış aynı; yeni: ${ozet(b.z)}`);
    }
    bilgi.push(`1. bölüm: ${tohumlar.length} tohum (${ipucluTohum} tanesinde oda ipucu var); baştan sona aynı akış ${ayni}, eski yolda ipucu kesildiği için sonrası farklı ${fark}`);
  } finally { if (!REF) try { fs.unlinkSync(ref); } catch {} }
  return { hatalar, sorun: o };
});

const g = Object.entries(gecikmeler);
bilgi.push(`kritik replik gecikmesi (istekten ekrana, bütün senaryolar): ${g.map(([k, v]) => `${k}: ${v.n} istek, en çok ${v.max.toFixed(2)} sn (${v.yer}), kayıp ${v.kayip}, sonradan kesilen ${v.kesik}`).join('; ') || 'istek yok'}`);
bilgi.push(`süre: ${sureler.join(', ')}`);
for (const b of bilgi) console.log('  bilgi: ' + b);
if (sorunlar.length) { console.error(`İPUCU: KALDI (${sorunlar.length} sorun / ${senaryoSayisi} senaryo)`); for (const s of sorunlar) console.error(' - ' + s); process.exit(1); }
console.log(`İPUCU: GEÇTİ (${senaryoSayisi} senaryo: M3 kanal ipucu 35/50 enerji ve geride düşman, M2 çatal ipucu dövüşte, bütün oda ipuçları zorla araya giren replikle, 1. bölüm eski yolla kare kare)`);
process.exit(0);
