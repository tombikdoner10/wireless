// Şema kapısı (G-056, M6 K1, K-025): kontrol şeması (Fare + WASD / Klasik) ve ekrandaki tuş adları.
// Sınananlar:
//  1. Döküm: ekranda tuş adı geçen bütün metinler (eğitim kartları, duraklatma, HUD, beceri çubuğu, uçan yazılar, L1 etiketleri,
//     Lora replikleri, oda ipuçları ve afişleri, yetenek açılış ekranı, yükseltme kartları) iki şemada üretilir.
//     Klasik döküm, K1 öncesi kodun (--taban, varsayılan 3aac1f5) dökümüyle bayt bayt aynı; yalnız EK_DIZGI listesindeki (ekip isteğiyle sonradan eklenen) bölümler çıkarılır.
//     Yeni şema dökümü satır satır Klasik'le eşlenir: tuş adları çıkarılınca kalan metin aynı, tuş adlarının iç kod dizisi aynı
//     (eski tuş adı yanlış anlamda kalmamış; yer tutucu kalmamış).
//     Tek istisna YENI_KATLAMA (G-068): yeni şemada kombo satırlarındaki "ad ×N" katlaması yalnız listedeki bölümlerde beklenir ve karşılaştırmadan önce açılır.
//  2. Yeni şemada her fiziksel girdi (klavye e.code, fare düğmesi) doğru iç kodu tetikler; R ve B hiçbir şey yapmaz;
//     Klasik şemada mapKey eskisiyle birebir (harfler e.key ile), fare bir şey yapmaz.
//  3. W + Boşluk birlikte: biri bırakılınca keys.ArrowUp true kalır; oyunda değişken zıplama kesilmez.
//  4. Ara sahne ve eşya ekranında fiziksel Boşluk ilerletir (yeni şema); çift tık yeni şemada oynanışta tam ekran yapmaz.
//  5. Sağ tık menüsü canvas'ta engelli; duraklatmada ve oynanış dışında fare tıkı pressed'e girmez. Başlıkta şema düğmesi.
//  6. Mutasyon: kod bozulunca (sayaç, Boşluk ilerletme, menü engeli, bir metinde çevirici, Klasik eşleme) kapı kalır.
// Çalıştırma: node araclar/test/sema.mjs [--dosya yol] [--taban commit] [--dokum] [--mutasyonsuz]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html')), TABAN = arg('taban', '3aac1f5');
const DOKUM = process.argv.includes('--dokum'), MUTASYON = !process.argv.includes('--mutasyonsuz');
const TS = 16, ZEMIN = 17 * TS;
const t0 = Date.now();

// ---------- yükleme ve çizim kaydı ----------
function yukle(dosya, sema, tohum = 1) {
  const y = oyunuYukle({ dosya, tohum, ses: false }), log = [];
  const ctx = y.sb.document.querySelector('#c').getContext('2d');
  ctx.fillText = s => { log.push(String(s)); };
  if (sema !== undefined && y.W.K1) y.W.K1.ctlSet(sema);
  // bir kare çiz; ht gölge + yazı olarak iki kez yazar: ardışık yinelenenler tek sayılır
  y.kare = () => { log.length = 0; y.W.draw(); return log.filter((v, i) => v !== log[i - 1]); };
  y.oge = s => y.sb.document.querySelector(s);
  return y;
}
const sozler = W => [W.S.say && W.S.say.text, ...(W.S.sayQ || []).map(q => typeof q === 'string' ? q : q && q.text)].filter(Boolean);
const ortaDurum = W => { const S = W.S; S.say = null; S.sayQ = []; S.cardT = 0; S.lowT = -99; S.huntT = -99; S.lastKill = -99; S.khitT = -99; S.banner = null; for (const a of W.L.arenas) a.done = true; };
function yerlestir(W, px, face = 1, kdx = -2) {
  const { P, Kr } = W;
  P.x = px; P.y = ZEMIN - P.h - .01; P.vx = P.vy = 0; P.face = face; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null; P.pull = null; P.atk = null; P.hurtT = 0;
  Kr.x = px + kdx; Kr.y = ZEMIN - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.stuck = 0;
  P.carry = false; W.S.hitstop = 0; W.S.slow = 0; for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false;
  for (const h of W.L.hooks) h.cd = 0;
  adim(W, 3);
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; W.P.inv = 1; };

// ---------- 1. döküm ----------
// her bölüm: [ad, dizgi listesi]. Aynı tohum ve aynı adımlar iki şemada ve taban kodda aynı oyun durumunu üretir.
function dokum(dosya, sema) {
  const D = [], ekle = (ad, l) => D.push([ad, l.map(String)]);
  // eğitim kartları
  {
    const y = yukle(dosya, sema), W = y.W;
    for (const id of ['tut', 'tut1', 'tut2', 'tut3', 'tut4']) {
      W.playCine(id, () => {});
      W.CINE[id].forEach((_, i) => { W.CI.i = i; W.CI.t = 6; ekle(`eğitim ${id}/${i + 1}`, y.kare()); });
    }
  }
  // HUD, beceri çubuğu, duraklatma, uçan yazılar (5. bölüm: bütün yetenekler açık)
  {
    const y = yukle(dosya, sema), W = y.W; bolumBaslat(W, 5); W.E.length = 0; ortaDurum(W); yerlestir(W, 6 * TS);
    ekle('HUD (yetenekler açık)', y.kare());
    W.Kr.ten = 30; W.Kr.pull = null; ekle('HUD (kablo gerildi)', y.kare()); W.Kr.ten = 0;
    W.P.carry = true; W.Kr.carried = true; adim(W, 2); ekle('HUD (Lora sırtta)', y.kare());
    W.pressed.KeyQ = true; adim(W); ekle('uçan yazı (sırtta Q)', y.kare().filter(s => s.includes('LORA SIRTTA')));
    adim(W, 60); W.pressed.Space = true; adim(W); ekle('uçan yazı (sırtta Boşluk)', y.kare().filter(s => s.includes('LORA SIRTTA')));
    adim(W, 60); doldur(W); W.pressed.KeyR = true; adim(W); ekle('uçan yazı (sırtta R)', y.kare().filter(s => s.includes('LORA SIRTTA')));
    W.P.carry = false; W.Kr.carried = false; adim(W, 60);
    W.S.paused = true; ekle('duraklatma (kombolar açık)', y.kare()); W.S.paused = false;
    for (let st = 1; st <= 4; st++) { W.S.stage = st; W.S.mode = 'pickup'; W.S.pk = { t: 3, applied: true }; ekle(`yetenek ekranı ${st}`, y.kare()); }
  }
  {
    const y = yukle(dosya, sema), W = y.W; bolumBaslat(W, 1); W.E.length = 0; ortaDurum(W); yerlestir(W, 6 * TS);
    ekle('HUD (1. bölüm, kilitli)', y.kare());
    W.S.paused = true; ekle('duraklatma (kombolar kilitli)', y.kare()); W.S.paused = false;
    // Lora'yı sırta alma repliği
    W.pressed.KeyS = true; adim(W); for (let i = 0; i < 3 && !W.P.carry; i++) { W.pressed.KeyS = true; adim(W); }
    ekle('replik (sırta alma)', sozler(W));
  }
  // giriş replikleri
  { const y = yukle(dosya, sema), W = y.W; W.newGame(); W.S.bootT = 3.39; adim(W, 2); ekle('replik (giriş)', sozler(W)); }
  // bölüm başı replikleri (yetenek açıldı) ve oda ipuçları / afişleri
  {
    const ip = new Map();
    for (const t of [1, 2, 3]) for (let st = 1; st <= 5; st++) {
      const y = yukle(dosya, sema, t), W = y.W; bolumBaslat(W, st);
      if (t === 1) ekle(`replik (${st}. bölüm başı)`, sozler(W));
      for (const h of W.L.hints) { const id = h.id.replace(/^acid\d+$/, 'acid'); /* G-074: asit ipucu kimliği oda konumunu taşır; rastgele dövüş odaları eklenince konum tohuma göre değişir, metin aynı */ if (!ip.has(id)) ip.set(id, [h.msg, h.ban].filter(Boolean)); }
    }
    for (const id of [...ip.keys()].sort()) ekle(`ipucu ${id}`, ip.get(id));
  }
  // L1 tuş etiketleri (2. bölüm: vitrin kancası ve kanal)
  {
    const y = yukle(dosya, sema), W = y.W; bolumBaslat(W, 2); W.E.length = 0; ortaDurum(W); for (const h of W.L.hints) W.S.said[h.id] = 1;
    const et = l => l.filter(s => /fırlat|çekil|gönder|sürün|vazgeç|^← →$|^A \/ D$/.test(s) && !s.startsWith('LORA'));
    const hk = W.L.hooks[0];
    if (hk) {
      let f = []; for (let dx = -100; dx <= 0 && !f.length; dx += 4) { yerlestir(W, hk.x + dx); W.P.carry = W.Kr.carried = true; adim(W, 8); f = et(y.kare()); }
      ekle('etiket (kanca, sırtta)', f);
      let tut = false;
      for (let dx = -60; dx <= 0 && !tut; dx += 4) {
        yerlestir(W, hk.x + dx); W.P.carry = W.Kr.carried = true; adim(W, 8); W.pressed.KeyS = true; adim(W);
        for (let i = 0; i < 160 && !W.Kr.anchor && W.Kr.thrown; i++) { doldur(W); adim(W); }
        if (W.Kr.anchor) { adim(W, 10); tut = true; }
      }
      ekle('etiket (Lora kancada)', tut ? et(y.kare()) : ['(kurulamadı)']);
    } else ekle('etiket (kanca)', ['(kanca yok)']);
    const m = W.L.m3;
    if (m) {
      W.S.lc = null; W.E.length = 0; yerlestir(W, m.mx - 20 - W.P.w / 2, 1); W.P.carry = W.Kr.carried = true; adim(W, 8);
      ekle('etiket (kanal ağzı)', et(y.kare()));
      W.pressed.KeyS = true; adim(W); adim(W, 5); ekle('etiket (kanal modu)', W.S.lc ? et(y.kare()) : ['(mod açılmadı)']);
    } else ekle('etiket (kanal)', ['(kanal yok)']);
    // G-063 (ekip isteği): tırmanış odasında Lora yerde ve alınabilir uzaklıkta: alma etiketi
    const g = W.L.cg;
    if (g) { W.S.lc = null; W.E.length = 0; yerlestir(W, g.x0 + 40); ekle("etiket (Lora'yı al)", y.kare().filter(s => /Lora'yı al/.test(s))); } // taban kodda tırmanış odası yok: bölüm yalnız burada
  }
  // yükseltme kartları: her yükseltmenin kart etiketi (k) ve adı
  {
    const y = yukle(dosya, sema), W = y.W; bolumBaslat(W, 5); const gor = new Map();
    for (let i = 0; i < 400 && gor.size < W.UPS.length - 1; i++) {
      W.openUpgrades(); W.S.mode = 'play';
      for (const m of y.oge('#cards').innerHTML.matchAll(/<span class="k">(.*?)<\/span><span class="n">\d+\. (.*?)<\/span>/g)) gor.set(m[2], m[1]);
      gor.delete('Delici Ark'); // G-081
    }
    ekle('yükseltme kartları', W.UPS.filter(u => u.id !== 'w_pierce').map(u => `${gor.has(u.n) ? gor.get(u.n) : '(görülmedi)'} · ${u.n}`));
  }
  return D;
}
const dokumMetni = D => D.map(([ad, l]) => `## ${ad}\n${l.map(s => '  ' + s).join('\n')}`).join('\n');

// tuş adları (ekrandaki biçimleriyle) -> iç kod. Uzun olan önce eşlenir; tek harfler yalnız tek başına bir sözcükse.
// '→' tek başına tuş sayılmaz: duraklatma kombo listesinde ok işareti olarak geçer; ok tuşları eğitimde '← →' ve '↑' '↓' olarak geçer.
const AD_KLASIK = [['← →', 'ArrowLeft ArrowRight'], ["Boşluk'a", 'Space'], ['BOŞLUK', 'Space'], ['Boşluk', 'Space'], ['␣', 'Space'], ["S'ye", 'KeyS'], ["Q'ya", 'KeyQ'],
  ['Q', 'KeyQ'], ['W', 'KeyW'], ['E', 'KeyE'], ['R', 'KeyR'], ['A', 'KeyA'], ['S', 'KeyS'], ['↑', 'ArrowUp'], ['↓', 'ArrowDown']];
// yeni şemada çok kelimeli adlar bölünmez boşlukla (U+00A0) yazılır; normal boşluklu hâli ad sayılmaz (eğitim kartında satır sonunda bölünürdü)
const AD_YENI = [['A / D', 'ArrowLeft ArrowRight'], ['A D', 'ArrowLeft ArrowRight'], ['sol\u00a0tıka', 'KeyQ'], ['Sol\u00a0tıka', 'KeyQ'], ['SOL\u00a0TIK', 'KeyQ'], ['sol\u00a0tık', 'KeyQ'], ['Sol\u00a0tık', 'KeyQ'], ['SAĞ\u00a0TIK', 'KeyW'], ['sağ\u00a0tık', 'KeyW'], ['Sağ\u00a0tık', 'KeyW'],
  ['Sol', 'KeyQ'], ['Sağ', 'KeyW'], ['SHIFT', 'KeyE'], ['Shift', 'KeyE'], ["Q'ya", 'Space'], ["E'ye", 'KeyS'],
  ['C', 'KeyR'], ['V', 'KeyA'], ['E', 'KeyS'], ['Q', 'Space'], ['A', 'ArrowLeft'], ['D', 'ArrowRight'], ['W', 'ArrowUp'], ['S', 'ArrowDown']];
const HARF = /[A-Za-zÇĞİÖŞÜçğıöşü]/;
function cozumle(s, adlar) {
  let iskelet = '', kod = [];
  for (let i = 0; i < s.length;) {
    const a = adlar.find(([n]) => s.startsWith(n, i) && !(HARF.test(n[0]) && HARF.test(s[i - 1] || '')) && !(HARF.test(n[n.length - 1]) && HARF.test(s[i + n.length] || '')));
    if (a) { iskelet += a[1].split(' ').map(() => '□').join(' '); kod.push(a[1]); i += a[0].length; } else { iskelet += s[i]; i++; }
  }
  return { iskelet, kod: kod.join(' ') };
}
// iki dökümü bölüm bölüm eşle; sorun listesi döndür. Eğitim kartlarında satırlar sözcükten kırıldığı ve tuş adının
// uzunluğu kırılma yerini değiştirdiği için bölümün dizgileri boşlukla birleştirilip karşılaştırılır (wrapT boşluktan böler).
function eslestir(DK, DY) {
  const o = []; let n = 0, tus = 0;
  if (DK.length !== DY.length) return [`bölüm sayısı farklı: Klasik ${DK.length}, yeni ${DY.length}`];
  DK.forEach(([ad, lk], b) => {
    const [ady, ly] = DY[b];
    if (ad !== ady) { o.push(`bölüm adı farklı: ${ad} / ${ady}`); return; }
    n += ly.length;
    const k = lk.join(' '); let y = ly.join(' ');
    // G-068: yeni şemada beklenen ×N katlamaları açılır (yalnız listedeki bölüm ve dizgi); bulunmazsa sorun
    for (const [re, kat, acik] of YENI_KATLAMA) if (re.test(ad)) { if (!y.includes(kat)) o.push(`${ad}: yeni şemada beklenen katlama yok: "${kat}"`); else y = y.replace(kat, acik); }
    if (/\{\w+[\^+.]?\}/.test(y) || /\{\w+[\^+.]?\}/.test(k)) { o.push(`${ad}: yer tutucu kaldı`); return; }
    const a = cozumle(k, AD_KLASIK), c = cozumle(y, AD_YENI);
    tus += a.kod ? a.kod.split(' ').length : 0;
    if (a.iskelet !== c.iskelet || a.kod !== c.kod) {
      const i = [...a.iskelet].findIndex((ch, j) => ch !== [...c.iskelet][j]);
      o.push(`${ad}: iskelet ${a.iskelet === c.iskelet ? 'aynı' : `farklı (konum ${i}: "${[...a.iskelet].slice(Math.max(0, i - 30), i + 30).join('')}" / "${[...c.iskelet].slice(Math.max(0, i - 30), i + 30).join('')}")`}; Klasik [${a.kod}], yeni [${c.kod}]`);
    }
  });
  return { o, n, tus };
}

// ---------- 2-5. girdi ----------
function olay(y, tur, e) { for (const f of y.dinleyiciler[tur] || []) f(e); }
const tusE = (code, key = 'x', ek = {}) => ({ code, key, repeat: false, preventDefault() { this.pd = true; }, ...ek });
const fareE = (y, button, ek = {}) => ({ button, target: y.oge('#c'), preventDefault() { this.pd = true; }, ...ek });
const temizle = W => { for (const k in W.keys) delete W.keys[k]; for (const k in W.pressed) delete W.pressed[k]; if (W.K1) for (const k in W.K1.held) delete W.K1.held[k]; };
const dolu = o => Object.keys(o).filter(k => o[k]).sort().join(',');
// K1 öncesi mapKey (Klasik şema bununla birebir olmalı)
const ESKI_MAPKEY = e => { const k = (e.key || '').toLowerCase(); if (k.length === 1 && 'qwersa'.includes(k)) return 'Key' + k.toUpperCase(); if (k === ' ') return 'Space'; return e.code; };

function girdi(dosya) {
  const o = [], bilgi = [];
  const y = yukle(dosya, 1), W = y.W;
  if (!W.K1) return { o: ['K1 kancası yok (ctlSet/KS bulunamadı): şema katmanı yok'], bilgi };
  bolumBaslat(W, 5); W.E.length = 0; ortaDurum(W); yerlestir(W, 6 * TS);
  const doc = y.sb.document;
  // 2. yeni şema: fiziksel girdi -> iç kod
  const BEK = { KeyA: 'ArrowLeft', KeyD: 'ArrowRight', KeyW: 'ArrowUp', Space: 'ArrowUp', KeyS: 'ArrowDown', ShiftLeft: 'KeyE', ShiftRight: 'KeyE', KeyC: 'KeyR', KeyV: 'KeyA', KeyE: 'KeyS', KeyQ: 'Space',
    ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', Enter: 'Enter', Escape: 'Escape', KeyP: 'KeyP', KeyM: 'KeyM', KeyF: 'KeyF', Digit1: 'Digit1', Minus: 'Minus', Equal: 'Equal' };
  const AZERTY = { KeyA: 'q', KeyQ: 'a', KeyW: 'z', KeyE: 'e', KeyS: 's', KeyD: 'd', KeyC: 'c', KeyV: 'v', Space: ' ' };
  for (const [code, ic] of Object.entries(BEK)) for (const key of ['x', AZERTY[code] || 'x']) {
    if (code === 'KeyP' || code === 'Escape') continue; // duraklatır; aşağıda ayrıca
    temizle(W); W.S.paused = false; W.S.mode = 'play';
    const e = tusE(code, key); olay(y, 'keydown', e);
    if (dolu(W.keys) !== ic || dolu(W.pressed) !== ic) o.push(`yeni: ${code} (key '${key}') -> keys [${dolu(W.keys)}] pressed [${dolu(W.pressed)}], beklenen ${ic}`);
    olay(y, 'keyup', tusE(code, key)); if (dolu(W.keys)) o.push(`yeni: ${code} bırakılınca keys [${dolu(W.keys)}]`);
  }
  for (const code of ['KeyP', 'Escape']) { temizle(W); W.S.paused = false; W.S.mode = 'play'; olay(y, 'keydown', tusE(code)); if (!W.keys[code] || !W.S.paused) o.push(`yeni: ${code} duraklatmadı`); olay(y, 'keyup', tusE(code)); W.S.paused = false; }
  for (const code of ['KeyR', 'KeyB']) for (const key of ['r', 'b', 'x']) {
    temizle(W); W.S.paused = false; W.S.mode = 'play'; const ad0 = JSON.stringify([W.S.paused, W.S.mode]);
    olay(y, 'keydown', tusE(code, key)); adim(W);
    if (dolu(W.keys) || dolu(W.pressed) || JSON.stringify([W.S.paused, W.S.mode]) !== ad0) o.push(`yeni: ${code} (key '${key}') bir şey yaptı: keys [${dolu(W.keys)}]`);
    olay(y, 'keyup', tusE(code, key));
  }
  bilgi.push(`yeni şema: ${Object.keys(BEK).length} fiziksel tuş (e.code, iki key değeriyle), R ve B boş`);
  // fare: yalnız oynanışta, duraklatmada değil
  for (const [b, ic] of [[0, 'KeyQ'], [2, 'KeyW'], [1, '']]) {
    temizle(W); W.S.paused = false; W.S.mode = 'play';
    olay(y, 'mousedown', fareE(y, b));
    if (dolu(W.keys) !== ic || dolu(W.pressed) !== ic) o.push(`yeni: fare ${b} -> keys [${dolu(W.keys)}] pressed [${dolu(W.pressed)}], beklenen ${ic || 'yok'}`);
    olay(y, 'mouseup', fareE(y, b)); if (dolu(W.keys)) o.push(`yeni: fare ${b} bırakılınca keys [${dolu(W.keys)}]`);
  }
  // iki düğme birlikte (sol basılıyken sağ)
  temizle(W); olay(y, 'mousedown', fareE(y, 0)); olay(y, 'mousedown', fareE(y, 2));
  if (dolu(W.keys) !== 'KeyQ,KeyW') o.push(`yeni: sol basılıyken sağ tık -> keys [${dolu(W.keys)}]`);
  olay(y, 'mouseup', fareE(y, 0)); olay(y, 'mouseup', fareE(y, 2));
  for (const [ad, kur] of [['duraklatma', () => { W.S.paused = true; }], ['başlık', () => { W.S.mode = 'title'; }], ['ara sahne', () => { W.S.mode = 'cine'; }], ['ölüm', () => { W.S.mode = 'dead'; }], ['yükseltme', () => { W.S.mode = 'upgrade'; }]]) {
    temizle(W); W.S.paused = false; W.S.mode = 'play'; kur();
    olay(y, 'mousedown', fareE(y, 0)); olay(y, 'mousedown', fareE(y, 2));
    if (dolu(W.keys) || dolu(W.pressed)) o.push(`yeni: ${ad} sırasında fare tıkı girdi: keys [${dolu(W.keys)}] pressed [${dolu(W.pressed)}]`);
    olay(y, 'mouseup', fareE(y, 0)); olay(y, 'mouseup', fareE(y, 2));
  }
  W.S.paused = false; W.S.mode = 'play';
  temizle(W); olay(y, 'mousedown', fareE(y, 0, { target: doc.querySelector('#title') })); if (dolu(W.keys)) o.push('yeni: canvas dışı tık girdi');
  // 5. sağ tık menüsü
  { const e = fareE(y, 2); olay(y, 'contextmenu', e); if (!e.pd) o.push('yeni: canvas üstünde sağ tık menüsü engellenmedi'); }
  { const e = fareE(y, 2, { target: doc.querySelector('#upg') }); olay(y, 'contextmenu', e); if (e.pd) o.push('yeni: kaplama üstünde sağ tık menüsü engellendi'); }
  // 3. W + Boşluk aynı iç koda (ArrowUp): biri bırakılınca basılı kalır
  for (const [a, b] of [['KeyW', 'Space'], ['Space', 'KeyW'], ['KeyW', 'ArrowUp'], ['ShiftLeft', 'ShiftRight']]) {
    const ic = BEK[a]; temizle(W);
    olay(y, 'keydown', tusE(a)); for (const k in W.pressed) delete W.pressed[k];
    olay(y, 'keydown', tusE(b)); if (W.pressed[ic]) o.push(`yeni: ${a} basılıyken ${b} yeniden pressed üretti`);
    olay(y, 'keyup', tusE(a)); if (!W.keys[ic]) o.push(`yeni: ${a}+${b}: ${a} bırakılınca keys.${ic} false oldu`);
    olay(y, 'keyup', tusE(b)); if (W.keys[ic]) o.push(`yeni: ${a}+${b}: ikisi bırakılınca keys.${ic} true kaldı`);
  }
  // oyunda: W ile zıpla, havada Boşluk'a da bas, W'yi bırak: zıplama yüksekliği W basılı tutulmuşla aynı, W erken bırakılmışla değil
  const zipla = kip => {
    const z = yukle(dosya, 1), V = z.W; bolumBaslat(V, 1); V.E.length = 0; ortaDurum(V); yerlestir(V, 6 * TS); adim(V, 10);
    const y0 = V.P.y; let min = y0;
    olay(z, 'keydown', tusE('KeyW'));
    for (let k = 0; k < 70; k++) {
      if (k === 4 && kip !== 'tut') olay(z, 'keydown', tusE('Space'));
      if (k === 6 && kip !== 'tut') olay(z, 'keyup', tusE(kip === 'birak' ? 'Space' : 'KeyW'));
      if (k === 6 && kip === 'birak') olay(z, 'keyup', tusE('KeyW'));
      adim(V); min = Math.min(min, V.P.y);
    }
    return Math.round(y0 - min);
  };
  { const tut = zipla('tut'), iki = zipla('iki'), birak = zipla('birak');
    if (iki !== tut || !(birak < tut)) o.push(`yeni: zıplama yüksekliği W basılı ${tut}, W+Boşluk sonra W bırak ${iki}, ikisi bırak ${birak} (ilk ikisi eşit, üçüncüsü küçük olmalı)`);
    bilgi.push(`zıplama yüksekliği (px): W basılı ${tut}, W+Boşluk ve W bırakıldı ${iki}, 6. karede ikisi bırakıldı ${birak}`); }
  // 4. ara sahne ve eşya ekranında fiziksel Boşluk ilerletir; Q (iç Space) de
  for (const code of ['Space', 'KeyQ', 'Enter']) {
    W.playCine('tut', () => {}); W.CI.t = 6; const i0 = W.CI.i; olay(y, 'keydown', tusE(code, code === 'Space' ? ' ' : 'x')); olay(y, 'keyup', tusE(code));
    if (!W.CI || W.CI.i !== i0 + 1) o.push(`yeni: ara sahnede ${code} ilerletmedi`);
    W.S.mode = 'pickup'; W.S.pk = { t: 3, applied: true }; olay(y, 'keydown', tusE(code, code === 'Space' ? ' ' : 'x')); olay(y, 'keyup', tusE(code));
    if (W.S.pk.t !== 5.6) o.push(`yeni: eşya ekranında ${code} ilerletmedi`);
    W.S.mode = 'play'; W.S.pk = null;
  }
  // çift tık: yeni şemada oynanışta tam ekran yok; oynanış dışında ve duraklatmada var; Klasik'te her zaman
  let tam = 0; doc.documentElement.requestFullscreen = () => { tam++; return Promise.resolve(); };
  const cift = () => { const n = tam; olay(y, 'dblclick', { target: y.oge('#c') }); return tam > n; };
  W.S.mode = 'play'; W.S.paused = false; if (cift()) o.push('yeni: oynanışta çift tık tam ekran yaptı');
  W.S.paused = true; if (!cift()) o.push('yeni: duraklatmada çift tık tam ekran yapmadı'); W.S.paused = false;
  W.S.mode = 'title'; if (!cift()) o.push('yeni: başlıkta çift tık tam ekran yapmadı'); W.S.mode = 'play';
  // başlık düğmesi: etiket, odakta Enter oyunu başlatmaz
  const btn = y.oge('#ctlBtn');
  if (btn.textContent !== 'Kontroller: Fare + WASD') o.push(`başlık düğmesi (yeni): "${btn.textContent}"`);
  W.K1.ctlSet(0); if (btn.textContent !== 'Kontroller: Klasik' || W.K1.KS !== 0) o.push(`başlık düğmesi (Klasik): "${btn.textContent}"`);
  // Enter'da tarayıcı odaktaki düğmeye tık gönderir (detail 0); sahte DOM bunu yapmadığı için burada taklit edilir
  btn.blur = () => { if (doc.activeElement === btn) doc.activeElement = null; };
  const enter = () => { const odak = doc.activeElement === btn; olay(y, 'keydown', tusE('Enter')); if (odak) W.K1.ctlClick({ detail: 0, currentTarget: btn }); olay(y, 'keyup', tusE('Enter')); };
  // klavye: Tab ile odak + Enter -> şema değişir, oyun başlamaz, odak kalır
  W.S.mode = 'title'; doc.activeElement = btn; { const ks = W.K1.KS; enter();
    if (W.S.mode !== 'title') o.push('başlık: Tab ile odaklanan şema düğmesinde Enter oyunu başlattı');
    if (W.K1.KS === ks) o.push('başlık: Tab ile odaklanan şema düğmesinde Enter şemayı değiştirmedi'); }
  // fare: düğmeye tıkla (odak alır, detail 1) + Enter -> oyun başlar, seçilen şema korunur
  for (const once of [0, 1]) {
    const z = yukle(dosya, once), Z = z.W, zd = z.sb.document, zb = z.oge('#ctlBtn');
    zb.blur = () => { if (zd.activeElement === zb) zd.activeElement = null; };
    zd.activeElement = zb; Z.K1.ctlClick({ detail: 1, currentTarget: zb }); const secilen = Z.K1.KS;
    const odak = zd.activeElement === zb; olay(z, 'keydown', tusE('Enter')); if (odak) Z.K1.ctlClick({ detail: 0, currentTarget: zb });
    if (Z.S.mode === 'title') o.push(`başlık: fareyle şema seçildikten sonra Enter oyunu başlatmadı (${once ? 'yeni' : 'Klasik'}tan)`);
    if (Z.K1.KS !== secilen || secilen === once) o.push(`başlık: fareyle seçilen şema Enter'dan sonra korunmadı (seçilen ${secilen}, şimdi ${Z.K1.KS})`);
  }
  doc.activeElement = null; W.K1.ctlSet(0); // aşağıdaki denetimler Klasik şemada
  W.S.mode = 'play'; W.S.paused = false;
  if (!cift()) o.push('Klasik: oynanışta çift tık tam ekran yapmadı');
  // 2. Klasik: mapKey eskisiyle birebir; keydown/keyup eski yolla; fare bir şey yapmaz; sağ tık menüsü serbest
  const harfler = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const kodlar = [...harfler.map(h => 'Key' + h.toUpperCase()), 'Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'NumpadEnter', 'Escape', 'ShiftLeft', 'ShiftRight', 'Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Minus', 'Equal', 'NumpadAdd', 'Tab'];
  const anahtarlar = [...harfler, ...harfler.map(h => h.toUpperCase()), ' ', 'Enter', 'Escape', 'Shift', 'ArrowUp', '1', 'ı', 'İ', 'ş', '', undefined];
  let n = 0;
  for (const code of kodlar) for (const key of anahtarlar) {
    const e = { code, key }; n++;
    if (W.K1.mapKey(e) !== ESKI_MAPKEY(e)) { o.push(`Klasik: mapKey(${code}, '${key}') = ${W.K1.mapKey(e)}, eski ${ESKI_MAPKEY(e)}`); break; }
  }
  for (const [code, key] of [['KeyQ', 'a'], ['KeyA', 'q'], ['KeyW', 'z'], ['KeyZ', 'w'], ['Space', ' '], ['KeyS', 's'], ['KeyD', 'd']]) {
    temizle(W); W.S.mode = 'play'; W.S.paused = false; const ic = ESKI_MAPKEY({ code, key });
    olay(y, 'keydown', tusE(code, key)); if (dolu(W.keys) !== ic) o.push(`Klasik: keydown ${code}/'${key}' -> [${dolu(W.keys)}], beklenen ${ic}`);
    W.keys[code] = true; olay(y, 'keyup', tusE(code, key)); if (dolu(W.keys)) o.push(`Klasik: keyup ${code}/'${key}' sonrası [${dolu(W.keys)}] (eski keyup hem mapKey'i hem e.code'u sıfırlar)`);
  }
  temizle(W); olay(y, 'mousedown', fareE(y, 0)); olay(y, 'mousedown', fareE(y, 2)); if (dolu(W.keys) || dolu(W.pressed)) o.push(`Klasik: fare tıkı girdi [${dolu(W.keys)}]`);
  olay(y, 'mouseup', fareE(y, 0)); olay(y, 'mouseup', fareE(y, 2));
  { const e = fareE(y, 2); olay(y, 'contextmenu', e); if (e.pd) o.push('Klasik: sağ tık menüsü engellendi (Klasik eskisi gibi olmalı)'); }
  bilgi.push(`Klasik: mapKey ${n} (e.code, e.key) çifti eskisiyle karşılaştırıldı`);
  if (y.hatalar.length) o.push(`console.error: ${y.hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  return { o, bilgi };
}

// ---------- koşu ----------
function tabanDosyasi() {
  const t = path.join(os.tmpdir(), `sema_taban_${TABAN}.html`);
  if (!fs.existsSync(t)) fs.writeFileSync(t, execFileSync('git', ['-C', KOK, 'show', `${TABAN}:index.html`], { maxBuffer: 64 << 20 }));
  return t;
}
function kos(dosya, { dokumYaz = false } = {}) {
  const o = [], bilgi = [];
  let DK, DY, DT;
  try { DK = dokum(dosya, 0); DY = dokum(dosya, 1); } catch (e) { return { o: [`döküm hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`], bilgi }; }
  const mK = dokumMetni(DK), mY = dokumMetni(DY);
  DT = TABAN_DOKUM || (TABAN_DOKUM = dokum(tabanDosyasi()));
  const mT = dokumMetni(DT);
  // beklenen ekler (EK_DIZGI) Klasik dökümde tam bu hâliyle bulunmalı; çıkarılınca kalan döküm tabanla bayt bayt aynı olmalı
  const kA = mK.split('\n');
  for (const blok of EK_DIZGI) {
    const i = kA.findIndex((_, j) => blok.every((l, k) => kA[j + k] === l) && (j + blok.length === kA.length || kA[j + blok.length].startsWith('## ')));
    if (i < 0) o.push(`beklenen ek dizgi Klasik dökümde yok ya da farklı: ${blok.join(' | ')}`); else kA.splice(i, blok.length);
  }
  // değişen satırlar (DEGISEN): yalnız listedeki bölümde, yalnız tam yeni hâli bulunursa taban hâline geri çevrilir; başka fark yine kalır
  for (const [bas, eski, yeni] of DEGISEN) {
    const b = kA.indexOf(bas); let i = -1;
    if (b >= 0) for (let j = b + 1; j < kA.length && !kA[j].startsWith('## '); j++) if (kA[j] === yeni) { i = j; break; }
    if (i < 0) o.push(`beklenen değişen satır Klasik dökümde yok ya da farklı: ${bas} | ${yeni}`); else kA[i] = eski;
  }
  for (let i; (i = kA.indexOf('  Güçlendirmeler')) >= 0;) { let j = i; while (j < kA.length && !kA[j].startsWith('## ')) j++; kA.splice(i, j - i); } // G-082: duraklatma ekranı listesi (taban sonrası ek); bölüm sonuna kadar
  const mKt = kA.join('\n');
  if (!Buffer.from(mKt).equals(Buffer.from(mT))) {
    const a = mKt.split('\n'), b = mT.split('\n'), fark = [];
    for (let j = 0; j < Math.max(a.length, b.length) && fark.length < 5; j++) if (a[j] !== b[j]) fark.push(`satır ${j + 1}: "${a[j] ?? '(yok)'}" / taban "${b[j] ?? '(yok)'}"`);
    o.push(`Klasik döküm (beklenen ekler çıkarılınca) taban (${TABAN}) dökümünden farklı (Klasik ${a.length} satır, taban ${b.length}); ilk farklar: ${fark.join('; ')}. Metin bilerek değiştiyse --taban <commit> ile güncelle (varsayılanı sema.mjs'te TABAN).`);
  }
  const e = eslestir(DK, DY);
  if (Array.isArray(e)) o.push(...e); else { o.push(...e.o.slice(0, 15)); if (e.o.length > 15) o.push(`... toplam ${e.o.length}`); bilgi.push(`döküm: ${DK.length} bölüm, yeni şemada ${e.n} dizgi, ${e.tus} tuş adı; Klasik = taban ${mK.length} karakter`); }
  if (mY === mK) o.push('yeni şema dökümü Klasik ile aynı (şema metinlere işlemiyor)');
  if (dokumYaz) { const d = path.join(os.tmpdir(), 'sema_dokum'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'klasik.txt'), mK); fs.writeFileSync(path.join(d, 'yeni.txt'), mY); fs.writeFileSync(path.join(d, 'taban.txt'), mT); bilgi.push(`döküm dosyaları: ${d}`); }
  const g = girdi(dosya); o.push(...g.o); bilgi.push(...g.bilgi);
  return { o, bilgi };
}
let TABAN_DOKUM = null;
// G-068 (ekip isteği): yeni şemada kombo satırlarında art arda yinelenen tuş adı "ad ×N" yazılır. Yalnız bu bölümlerde ve tam bu
// biçimde beklenir; eslestir karşılaştırmadan önce açar (Klasik metin değişmez, taban karşılaştırması etkilenmez).
const YENI_KATLAMA = [
  [/^eğitim tut\/4$/, 'sol\u00a0tık\u00a0×3', 'sol\u00a0tık sol\u00a0tık sol\u00a0tık'],
  [/^duraklatma \(kombolar (açık|kilitli)\)$/, 'Sol\u00a0tık\u00a0×3', 'Sol\u00a0tık sol\u00a0tık sol\u00a0tık'],
];
// Taban (K1 öncesi) koddan sonra ekip isteğiyle eklenen dizgiler: Klasik döküm satırları, bölüm başlığıyla birlikte, bölümün tamamı.
// Yalnız bunlar tabanla karşılaştırmadan önce çıkarılır; liste dışındaki her fark yine kapıda kalır. Yeni şemadaki hâlleri eslestir ile sınanır.
const EK_DIZGI = [
  ['## ipucu showclimb', '  Kapı kilitli. Beni şu kancaya fırlat (S); kapıyı ben açarım.'], // G-063
  ["## etiket (Lora'yı al)", "  S Lora'yı al"], // G-063
];
// Tabandan sonra ekip isteğiyle metni değişen satırlar: [bölüm başlığı, taban satırı, yeni satır] (Klasik döküm biçiminde).
// Yalnız bu satırlar, yalnız tam yeni hâlleriyle tabana eşlenir; başka satırda ya da başka biçimde değişiklik kapıda kalır.
const DEGISEN = [
  // G-086 (ekip isteği): vitrin kanca ipucuna kancadan sonra havada zıplama eklendi
  ['## ipucu showhook', '  Kancayı görüyor musun? Beni ona fırlat (S), sonra Boşluk ile kendini bana çek.', '  Kancayı görüyor musun? Beni ona fırlat (S), sonra Boşluk ile kendini bana çek ve havada zıpla.'],
];

const ana = kos(DOSYA, { dokumYaz: DOKUM });
const sorunlar = [...ana.o];

// ---------- 6. mutasyon: bozulan kod kapıda kalmalı ----------
if (MUTASYON && !sorunlar.length) {
  const kod = fs.readFileSync(DOSYA, 'utf8');
  const MUT = [
    ['sayaç yok (keyup iç kodu sıfırlar)', "keys[c]=Object.values(held).includes(c);return}", 'keys[c]=false;return}'],
    ['ara sahnede fiziksel Boşluk ilerletmez', "c==='KeyQ'||KS&&e&&e.code==='Space'){", "c==='KeyQ'){"],
    ['sağ tık menüsü engellenmez', "if(KS&&e.target===cv)e.preventDefault()", 'if(0)e.preventDefault()'],
    ['duraklatmada fare tıkı girer', "S.mode!=='play'||S.paused||!c)return;", "!c)return;"],
    ['HUD sırt yazısında çevirici yok', "ht(kt('LORA SIRTINDA · sadece {KeyW} ve {KeyE} · {KeyS}: fırlat')", "ht(('LORA SIRTINDA · sadece W ve E · S: fırlat')"],
    ['yeni şemada eski tuş adı (Ark Mermisi W)', "KeyW:['W','sağ\\u00a0tık',0,'Sağ']", "KeyW:['W','W',0,'W']"],
    ['şema düğmesi fareyle tıklanınca odağı bırakmaz', "ctlSet(!KS);if(e.detail)e.currentTarget.blur()}", "ctlSet(!KS)}"],
    ['çok kelimeli adda normal boşluk', "KeyQ:['Q','sol\\u00a0tık',0,'Sol']", "KeyQ:['Q','sol tık',0,'Sol']"],
    ['Klasik eşlemede harf e.code ile', "const mapKey=e=>KS?(e.code in MAPN?MAPN[e.code]:e.code):mapOld(e);", "const mapKey=e=>KS?(e.code in MAPN?MAPN[e.code]:e.code):e.code==='Space'?'Space':e.code;"],
    ['R yeni şemada Topaç (boş değil)', "KeyR:'',KeyB:''", "KeyR:'KeyR',KeyB:''"],
    ['oynanışta çift tık tam ekran', "if(e.target===cv&&!(KS&&S.mode==='play'&&!S.paused))goFull()", 'if(e.target===cv)goFull()'],
    ['G-063 ipucunda sabit tuş adı', "fırlat ({KeyS}); kapıyı ben", 'fırlat (S); kapıyı ben'],
    ['G-063 alma etiketinde sabit tuş adı', `keyTag(KEYN.s+" Lora'yı al"`, `keyTag("S Lora'yı al"`],
    ['G-063 ipucu metni listedekinden farklı', "kapıyı ben açarım.'", "kapıyı ben açarım!'"],
    ['G-063 alma etiketi çizilmez', `keyTag(KEYN.s+" Lora'yı al"`, `0&&keyTag(KEYN.s+" Lora'yı al"`],
    ['G-068 Klasik şemada da ×N', "(KS?s.replace(/\\{(\\w+)\\}(?: \\{\\1\\})+/g", "(1?s.replace(/\\{(\\w+)\\}(?: \\{\\1\\})+/g"],
    ['G-068 yeni şemada ×N yok', "(KS?s.replace(/\\{(\\w+)\\}(?: \\{\\1\\})+/g", "(0?s.replace(/\\{(\\w+)\\}(?: \\{\\1\\})+/g"],
    ['G-068 ×N önünde normal boşluk', "'}\\u00a0×'+m.split", "'} ×'+m.split"],
    ['G-068 sayı yanlış', "'}\\u00a0×'+m.split(' ').length", "'}\\u00a0×'+(m.split(' ').length+1)"],
    ['liste dışı metin farkı (vitrin kanca ipucu)', 'Kancayı görüyor musun?', 'Kancayı görüyor musun!'],
    ['G-086 değişen satır listedekinden farklı', 'kendini bana çek ve havada zıpla.', 'kendini bana çek ve havada zıpla!'],
    ['G-086 değişen satır eski hâline döndü', 'kendini bana çek ve havada zıpla.', 'kendini bana çek.'],
    ['G-086 istisna başka satıra izin vermez (çatal ipucu)', 'Yukarısı sessiz ama kan yok.', 'Yukarısı sessiz ama kan yok!'],
  ];
  const sonuc = [];
  for (const [ad, a, b] of MUT) {
    if (!kod.includes(a)) { sorunlar.push(`mutasyon kalıbı bulunamadı: ${ad}; testi güncelle`); continue; }
    const f = path.join(os.tmpdir(), `sema_mut_${sonuc.length}.html`); fs.writeFileSync(f, kod.replace(a, b));
    const r = kos(f); sonuc.push(`${ad}: ${r.o.length ? 'kaldı' : 'GEÇTİ'}`);
    if (!r.o.length) sorunlar.push(`mutasyon "${ad}" kapıdan geçti (test bunu yakalamıyor)`);
    else ana.bilgi.push(`mutasyon "${ad}": kaldı (${r.o[0].slice(0, 110)})`);
    fs.unlinkSync(f);
  }
}

const sure = ((Date.now() - t0) / 1000).toFixed(1);
if (sorunlar.length) {
  console.log(`ŞEMA: KALDI (${sure} sn)`);
  for (const s of sorunlar) console.log('  - ' + s);
  for (const s of ana.bilgi) console.log('  · ' + s);
  process.exit(1);
}
for (const s of ana.bilgi) console.log('  · ' + s);
console.log(`ŞEMA: GEÇTİ (döküm iki şemada ve taban ${TABAN} ile, girdi eşlemesi, fare, W+Boşluk sayacı, ara sahne Boşluk, çift tık, sağ tık menüsü, başlık düğmesi; ${MUTASYON ? 'mutasyonlar kaldı; ' : ''}${sure} sn)`);
