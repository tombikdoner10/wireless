// Etiket kapısı (G-051, M5 L1, K-020): bağlama duyarlı tuş etiketleri, M1/M2/M3 ipuçlarının ölümden sonra yinelenmesi, vana izi.
// Sınananlar:
//  1. Dört etiket metni ajan/TASARIM_YENI_MEKANIK.md M5'teki metinlerle bayt bayt aynı; oyunun ekrana yazdığı (fillText) dizgi bu metinle aynı.
//  2. `S fırlat`: 2. bölüm vitrin kancası, Lora sırtta; yerde (Liam kancanın -160..+40 px'inde, iki yöne) ve zıplarken (1-31. kare):
//     etiket çizildiyse S'ye basınca Lora kancaya tutunur ve Liam yere inene kadar asılı kalır, çizilmediyse kalmaz.
//  3. `Boşluk çekil`: Lora kancada; etiket çizildiyse Boşluk çekişi başlatır; bekleme, sendeleme ve çekiş sırasında çizilmez, çekmez.
//  4. `S Lora'yı gönder`: 2. bölüm kanal ağzı; Lora sırtta ya da yerde, Liam ağzın -120..+20 px'inde: etiket ⇔ S modu açar.
//     Modda `← → sürün · Boşluk vazgeç` ekranın altında çizilir, ağız etiketi çizilmez; kapı açıkken ağız etiketi yok.
//  5. Duraklatma, ara sahne, ölüm ekranında etiket çizilmez; etiketsiz yerde (1. bölüm başı) çizilmez; çizim P/Kr durumunu değiştirmez.
//  6. İpuçları: showhook/showfork/showduct aynı canda bir kez, ölüp yeniden girince bir kez daha; öbür ipuçları (1-2. bölüm) ölümden sonra yinelenmez.
//     Yinelenen ipucu ekrandayken Lora hasarı ve düşük enerji: iki replik de sonra gösterilir; gecikme bilgi satırında.
//  7. Vana izi: vana açılınca vanadan kapı sütununa giden parçacıklar (k 'suck', hedef kapı) oluşur ve kapıya yaklaşır; açılmadan önce yok.
//  8. G-063 (ekip isteği): tırmanış ve vitrin kanca odasında `{KeyS} Lora'yı al` etiketi ⇔ S ile alma; sırtta fırlat etiketi yokken kancada çağrı işareti; kanca kullanılınca hiçbiri; iki şema. showclimb da ölümden sonra yinelenir.
// Çalıştırma: node araclar/test/etiket.mjs [--dosya yol] [--tohum 1,2]
import fs from 'node:fs';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined), TOHUMLAR = String(arg('tohum', '1,2')).split(',').map(Number);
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
  sureler.push(`${ad.split(':')[0]} ${((Date.now() - t0) / 1000).toFixed(1)} sn`);
}

// ---------- 1. metinler ----------
const md = fs.readFileSync(path.join(KOK, 'ajan', 'TASARIM_YENI_MEKANIK.md'), 'utf8');
const m5 = md.slice(md.indexOf('**L1.', md.indexOf('## M5')), md.indexOf('**L2.'));
const ETIKET = [...m5.matchAll(/`([^`]+)`/g)].map(m => m[1]);
const [FIRLAT, CEKIL, GONDER, SURUN] = ETIKET;
senaryo('metinler: dört etiket M5 ile bayt bayt aynı', () => {
  const o = [];
  const bek = ['S fırlat', 'Boşluk çekil', "S Lora'yı gönder", '← → sürün · Boşluk vazgeç'];
  if (ETIKET.length !== 4) o.push(`M5'te 4 etiket bekleniyordu, ${ETIKET.length} bulundu: ${ETIKET.join(' | ')}`);
  bek.forEach((b, i) => { if (!ETIKET[i] || !Buffer.from(ETIKET[i]).equals(Buffer.from(b))) o.push(`M5 metni beklenenden farklı: ${ETIKET[i]}`); });
  bilgi.push(`metinler (UTF-8 bayt): ${ETIKET.map(e => `"${e}" ${Buffer.byteLength(e)}`).join(', ')}`);
  return { sorun: o };
});

// çizilen etiketler (fillText'e bayt bayt M5 metniyle aynı giden)
const CIZILEN = new Set();
// HUD tuvaline yazılan metinler; etiket(W) bir kare çizer, çizilen etiketleri döndürür
function yukle(t, ses = false) {
  const y = oyunuYukle({ dosya: DOSYA, tohum: t, ses }), log = [];
  if (y.W.K1) y.W.K1.ctlSet(0); // M5 metinleri Klasik şemanın metinleri (K-025); yeni şemadaki hâlleri sema.mjs sınar
  const ctx = y.sb.document.querySelector('#c').getContext('2d');
  ctx.fillText = s => { log.push(String(s)); };
  // etiket parçalı yazılabilir (ok tuşları ayrı puntoyla): ardışık yinelenmeyen iki dizginin birleşimi de sayılır
  y.etiket = () => { log.length = 0; y.W.draw(); const t = log.filter((v, i) => v !== log[i - 1]), hep = new Set(t); for (let i = 1; i < t.length; i++) hep.add(t[i - 1] + t[i]); const r = ETIKET.filter(e => hep.has(e)); for (const e of r) CIZILEN.add(e); return r; };
  return y;
}
function yerlestir(W, px, face = 1, kdx = -2) {
  const { P, Kr } = W;
  P.x = px; P.y = ZEMIN - P.h - .01; P.vx = P.vy = 0; P.face = face; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null; P.pull = null; P.atk = null; P.hurtT = 0;
  Kr.x = px + kdx; Kr.y = ZEMIN - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.stuck = 0;
  P.carry = false; W.S.hitstop = 0; W.S.slow = 0; tusBirak(W);
  for (const h of W.L.hooks) h.cd = 0;
  adim(W, 3);
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; W.P.inv = 1; };
// kanal ağzında S Lora'yı gönderdiği için orada sırtlama doğrudan kurulur
function sirtDogrudan(W) { W.P.carry = true; W.Kr.carried = true; adim(W); }
function sirtla(W) { for (let i = 0; i < 4 && !W.P.carry; i++) { W.pressed.KeyS = true; adim(W); } if (!W.P.carry) throw new Error('kurulum: Lora sırta alınamadı'); }
const ortaDurum = W => { const S = W.S; S.say = null; S.sayQ = []; S.cardT = 0; S.lowT = -99; S.huntT = -99; S.lastKill = -99; S.khitT = -99; for (const a of W.L.arenas) a.done = true; };
// çizim durumu değiştirmemeli
const anlik = W => JSON.stringify([W.P.x, W.P.y, W.P.vx, W.P.vy, W.P.carry, W.Kr.x, W.Kr.y, W.Kr.vx, W.Kr.vy, !!W.Kr.anchor, !!W.Kr.thrown, !!W.S.lc]);
let cizimBozdu = 0;
function etiketBak(y) { const a = anlik(y.W), e = y.etiket(); if (anlik(y.W) !== a) cizimBozdu++; return e; }

// ---------- 2. S fırlat ----------
senaryo('S fırlat: etiket ⇔ S ile kancaya tutunma (yerde iki yön, zıplarken)', () => {
  const o = [], hatalar = []; let n = 0, evet = 0, hayir = 0, havaN = 0, havaEvet = 0;
  for (const t of TOHUMLAR) {
    const y = yukle(t), W = y.W; bolumBaslat(W, 2); W.E.length = 0; ortaDurum(W);
    const hk = W.L.hooks[0]; if (!hk) { o.push(`tohum ${t}: kanca yok`); continue; }
    const dene = (dx, face, ziplaKare) => {
      yerlestir(W, hk.x + dx, face); sirtla(W); adim(W, 8); doldur(W);
      if (ziplaKare) { W.pressed.ArrowUp = true; for (let i = 0; i < ziplaKare; i++) { W.keys.ArrowUp = true; adim(W); } }
      const e = etiketBak(y), lbl = e.includes(FIRLAT);
      if (e.some(x => x !== FIRLAT)) o.push(`tohum ${t} dx ${dx}: beklenmeyen etiket ${e.join(',')}`);
      W.pressed.KeyS = true; adim(W);
      let tut = false; for (let i = 0; i < 160 && (W.Kr.thrown || W.Kr.anchor); i++) { if (W.Kr.anchor) { tut = true; break; } doldur(W); adim(W); }
      // havadaki Liam'ın kablosu gerilirse (updCable) Lora kancadan kopar: tutunma, Liam yere inene kadar sürerse sayılır
      for (let i = 0; i < 160 && tut && !W.P.onGround; i++) { doldur(W); adim(W); if (!W.Kr.anchor) tut = false; }
      W.keys.ArrowUp = false;
      return { lbl, tut };
    };
    for (const face of [1, -1]) for (let dx = -160; dx <= 40; dx += 4) {
      const r = dene(face > 0 ? dx : -dx - 20, face, 0); n++;
      if (r.lbl !== r.tut) o.push(`tohum ${t} yerde dx ${dx} yön ${face}: etiket ${r.lbl ? 'var' : 'yok'}, tutunma ${r.tut ? 'oldu' : 'olmadı'}`);
      if (r.lbl) evet++; else hayir++;
    }
    for (let dx = -130; dx <= 10; dx += 10) for (let j = 1; j <= 31; j += 3) {
      const r = dene(dx, 1, j); havaN++; if (r.lbl) havaEvet++;
      if (r.lbl !== r.tut) o.push(`tohum ${t} zıplarken dx ${dx} kare ${j}: etiket ${r.lbl ? 'var' : 'yok'}, tutunma ${r.tut ? 'oldu' : 'olmadı'}`);
    }
    hatalar.push(...y.hatalar);
  }
  if (!evet || !hayir) o.push(`yerde iki durum da görülmeli (etiketli ${evet}, etiketsiz ${hayir})`);
  if (!havaEvet) o.push('zıplarken etiketli durum görülmedi');
  bilgi.push(`S fırlat: yerde ${n} durum (etiketli ${evet}), zıplarken ${havaN} durum (etiketli ${havaEvet}); etiket ile tutunma uyuşmayan ${o.filter(s => s.includes('tutunma')).length}`);
  return { hatalar, sorun: o.slice(0, 12).concat(o.length > 12 ? [`... toplam ${o.length}`] : []) };
});

// kancaya tutun (yerden), Liam yerde kalır
function tutun(y, hk) {
  const W = y.W;
  for (let dx = -60; dx <= 0; dx += 4) {
    yerlestir(W, hk.x + dx); sirtla(W); adim(W, 8); W.pressed.KeyS = true; adim(W);
    for (let i = 0; i < 160 && !W.Kr.anchor && W.Kr.thrown; i++) { doldur(W); adim(W); }
    if (W.Kr.anchor) { adim(W, 10); return true; }
  }
  return false;
}

// ---------- 3. Boşluk çekil ----------
senaryo('Boşluk çekil: etiket ⇔ Boşluk çekişi başlatır; bekleme/sendeleme/çekişte yok', () => {
  const o = [], hatalar = []; let n = 0;
  for (const t of TOHUMLAR) {
    const y = yukle(t), W = y.W; bolumBaslat(W, 2); const P = W.P; W.E.length = 0; ortaDurum(W);
    const hk = W.L.hooks[0];
    for (const [ad, boz, cekmeli] of [['serbest', () => {}, true], ['bekleme', () => { P.cd[4] = 1; }, false], ['sendeleme', () => { P.hurtT = .2; }, false], ['atılma', () => { P.dashT = .1; }, false]]) {
      if (!tutun(y, hk)) { o.push(`tohum ${t}: kurulum: kancaya tutunulamadı`); break; }
      boz();
      const e = etiketBak(y), lbl = e.includes(CEKIL); n++;
      if (e.some(x => x !== CEKIL)) o.push(`tohum ${t} ${ad}: beklenmeyen etiket ${e.join(',')}`);
      if (lbl !== cekmeli) o.push(`tohum ${t} ${ad}: etiket ${lbl ? 'var' : 'yok'} (beklenen ${cekmeli ? 'var' : 'yok'})`);
      W.pressed.Space = true; adim(W);
      const cekti = !!P.hpull;
      if (cekti !== lbl) o.push(`tohum ${t} ${ad}: etiket ${lbl ? 'var' : 'yok'}, Boşluk ${cekti ? 'çekti' : 'çekmedi'}`);
      if (cekti && etiketBak(y).includes(CEKIL)) o.push(`tohum ${t}: çekiş sırasında etiket çizildi`);
      P.pullBuf = 0; P.hpull = null;
    }
    // Lora sırtta ya da yerdeyken etiket yok
    yerlestir(W, hk.x - 40); if (etiketBak(y).includes(CEKIL)) o.push(`tohum ${t}: Lora yerdeyken Boşluk çekil çizildi`);
    hatalar.push(...y.hatalar);
  }
  bilgi.push(`Boşluk çekil: ${n} durum`);
  return { hatalar, sorun: o };
});

// ---------- 4. S Lora'yı gönder ve mod etiketi ----------
senaryo("S Lora'yı gönder: etiket ⇔ S modu açar (sırtta / yerde); modda alt etiket; kapı açıkken yok", () => {
  const o = [], hatalar = []; let n = 0, evet = 0, modN = 0;
  for (const t of TOHUMLAR) {
    const y = yukle(t), W = y.W; bolumBaslat(W, 2); const P = W.P; W.E.length = 0; ortaDurum(W);
    const m = W.L.m3; if (!m) { o.push(`tohum ${t}: kanal yok`); continue; }
    for (const sirtta of [true, false]) for (let dx = -120; dx <= 20; dx += 4) {
      W.S.lc = null; W.E.length = 0;
      yerlestir(W, m.mx + dx - P.w / 2, 1, sirtta ? -2 : 4);
      if (sirtta) { sirtDogrudan(W); adim(W, 8); }
      const e = etiketBak(y), lbl = e.includes(GONDER); n++; if (lbl) evet++;
      if (e.some(x => x !== GONDER)) o.push(`tohum ${t} dx ${dx}: beklenmeyen etiket ${e.join(',')}`);
      W.pressed.KeyS = true; adim(W);
      const mod = !!W.S.lc;
      if (mod !== lbl) o.push(`tohum ${t} ${sirtta ? 'sırtta' : 'yerde'} dx ${dx}: etiket ${lbl ? 'var' : 'yok'}, mod ${mod ? 'açıldı' : 'açılmadı'}`);
      if (mod) {
        modN++; adim(W, 5); const e2 = etiketBak(y);
        if (!e2.includes(SURUN) || e2.length !== 1) o.push(`tohum ${t} dx ${dx}: modda etiketler ${e2.join(',') || 'yok'}`);
        W.pressed.Space = true; adim(W, 2);
        if (W.S.lc) o.push(`tohum ${t}: Boşluk modu bitirmedi`);
        else if (etiketBak(y).includes(SURUN)) o.push(`tohum ${t}: mod bitince alt etiket kaldı`);
      }
    }
    // kapı açıkken ağız etiketi yok
    W.S.lc = null; m.open = true; yerlestir(W, m.mx - 20, 1); sirtDogrudan(W); adim(W, 4);
    if (etiketBak(y).includes(GONDER)) o.push(`tohum ${t}: kapı açıkken S Lora'yı gönder çizildi`);
    m.open = false;
    hatalar.push(...y.hatalar);
  }
  if (!evet || evet === n) o.push(`iki durum da görülmeli (etiketli ${evet}/${n})`);
  bilgi.push(`S Lora'yı gönder: ${n} durum (etiketli ${evet}), modda alt etiket ${modN} kez`);
  return { hatalar, sorun: o.slice(0, 12).concat(o.length > 12 ? [`... toplam ${o.length}`] : []) };
});

// ---------- 5. çizilmeyen ekranlar ----------
senaryo('duraklatma, ara sahne, ölüm, etiketsiz yer: etiket yok; çizim durumu değiştirmez', () => {
  const o = [], hatalar = [];
  const y = yukle(TOHUMLAR[0]), W = y.W; bolumBaslat(W, 2); W.E.length = 0; ortaDurum(W);
  const m = W.L.m3; yerlestir(W, m.mx - 20); sirtDogrudan(W); adim(W, 4);
  if (!etiketBak(y).includes(GONDER)) o.push('kurulum: ağızda etiket yok');
  W.S.paused = true; if (etiketBak(y).length) o.push('duraklatmada etiket çizildi'); W.S.paused = false;
  W.S.mode = 'dead'; if (etiketBak(y).length) o.push('ölüm ekranında etiket çizildi'); W.S.mode = 'play';
  W.playCine(Object.keys(W.CINE)[0], () => {}); adim(W, 5); if (etiketBak(y).length) o.push('ara sahnede etiket çizildi');
  const y1 = yukle(TOHUMLAR[0]); bolumBaslat(y1.W, 1); y1.W.E.length = 0; ortaDurum(y1.W); adim(y1.W, 30);
  if (etiketBak(y1).length) o.push(`1. bölüm başında etiket: ${etiketBak(y1).join(',')}`);
  if (cizimBozdu) o.push(`çizim ${cizimBozdu} kez P/Kr durumunu değiştirdi`);
  hatalar.push(...y.hatalar, ...y1.hatalar);
  return { hatalar, sorun: o };
});

// ---------- 6. ipuçlarının ölümden sonra yinelenmesi ----------
const UC = ['showhook', 'showfork', 'showduct', 'showclimb']; // showclimb: G-063, ekip isteği
function gosterimSay(W, msg, kare, her) {
  let n = 0, son = W.S.say;
  for (let k = 0; k < kare; k++) { if (her) her(k); adim(W); const s = W.S.say; if (s !== son) { if (s && s.text === msg && !(son && son.text === msg)) n++; son = s; } }
  return n;
}
// ipucunun odasına gir (oda başının 80 px solundan sağa 2 sn yürü), sonra ipucu ve kuyruk bitene kadar bekle
function odayaGir(W, id) {
  const hn = W.L.hints.find(h => h.id === id); if (!hn) return null;
  W.E.length = 0; yerlestir(W, hn.x - 80, 1, -16);
  let n = gosterimSay(W, hn.msg, 120, () => { W.keys.ArrowRight = true; doldur(W); });
  tusBirak(W);
  n += gosterimSay(W, hn.msg, 15 * 60, () => { doldur(W); W.P.vx = 0; });
  return n;
}
function olYenidenBasla(W) { W.gameOver('test', 'test'); adim(W, 5); W.restart(); W.E.length = 0; ortaDurum(W); adim(W, 2); }
senaryo('ipuçları: M1/M2/M3 aynı canda bir kez, ölümden sonra yeniden; öbürleri yinelenmez', () => {
  const o = [], hatalar = [], ob = new Set(); let uc = 0;
  for (const t of TOHUMLAR) for (const st of [1, 2]) {
    const y0 = yukle(t); bolumBaslat(y0.W, st); const ids = y0.W.L.hints.map(h => h.id);
    for (const id of ids) {
      const y = yukle(t), W = y.W; bolumBaslat(W, st); W.E.length = 0; ortaDurum(W);
      for (const h of W.L.hints) if (h.id !== id) W.S.said[h.id] = 1;
      const a = odayaGir(W, id), b = odayaGir(W, id);
      olYenidenBasla(W); for (const h of W.L.hints) if (h.id !== id && !UC.includes(h.id)) W.S.said[h.id] = 1; else if (h.id !== id) W.S.said[h.id] = 1;
      const yok = UC.includes(id) ? null : 0; /* G-074: arenadan önce ölünce bölüm yeniden üretilir; rastgele dövüş odasının asit ipucu yeni bölümde olmayabilir (gösterilmedi = 0) */
      const c = odayaGir(W, id) ?? yok, d = odayaGir(W, id) ?? yok;
      const yin = UC.includes(id), bek = [1, 0, yin ? 1 : 0, 0], got = [a, b, c, d];
      // öbür ipuçlarında ilk girişte metin başka yoldan da söylenebilir (ör. asit uyarısı); orada yalnız 'en az bir' aranır
      if (got.some((v, i) => (!yin && i === 0) ? v < 1 : v !== bek[i])) o.push(`tohum ${t} bölüm ${st} ${id}: gösterim (ilk giriş, aynı canda tekrar, ölümden sonra, yine aynı canda) ${got.join('/')}, beklenen ${bek.join('/')}`);
      if (yin) uc++; else ob.add(id.replace(/\d+$/, ''));
      hatalar.push(...y.hatalar);
    }
  }
  if (uc < 3 * TOHUMLAR.length) o.push(`üç ipucunun hepsi sınanmadı (${uc})`);
  if (!ob.size) o.push('öbür ipuçlarından hiçbiri sınanmadı');
  bilgi.push(`ipuçları: üç ipucu ${uc} kez, öbürleri (${[...ob].join(', ')}) ölümden sonra yinelenmedi`);
  return { hatalar, sorun: o };
});

// yinelenen ipucu ekrandayken kritik replikler (G-039 kuyruğu): ikisi de sonra gösterilir; gecikme
senaryo('yinelenen ipucu + kritik replikler: Lora hasar ve düşük enerji replikleri kaybolmaz; gecikme', () => {
  const o = [], hatalar = []; let enCok = 0, yer = '';
  for (const t of TOHUMLAR) for (const id of UC) {
    const y = yukle(t), W = y.W; bolumBaslat(W, 2); W.E.length = 0; ortaDurum(W);
    for (const h of W.L.hints) W.S.said[h.id] = 1;
    olYenidenBasla(W); const P = W.P, Kr = W.Kr; // restart P ve Kr'yi yeniden kurar
    for (const h of W.L.hints) if (h.id !== id) W.S.said[h.id] = 1;
    const hn = W.L.hints.find(h => h.id === id);
    yerlestir(W, hn.x - 80, 1, -16);
    let bas = -1;
    for (let k = 0; k < 240 && bas < 0; k++) { W.keys.ArrowRight = true; doldur(W); adim(W); if (W.S.say && W.S.say.text === hn.msg) bas = k; }
    tusBirak(W);
    if (bas < 0) { o.push(`tohum ${t} ${id}: ölümden sonra ipucu başlamadı`); continue; }
    for (let k = 0; k < 40; k++) { P.en = P.maxEn; adim(W); }
    Kr.inv = 0; const f0 = { khit: W.S.khitT }; W.hurtLora(1, Kr.x);
    for (let k = 0; k < 30; k++) { P.en = P.maxEn; adim(W); }
    W.S.lowT = -99; P.en = P.maxEn * .2;
    const istek = [{ tur: 'Lora hasar', set: W.LINES.khit, f: -70 }, { tur: 'düşük enerji', set: W.LINES.low, f: 0 }];
    let son = W.S.say, ipucuTam = true; const goster = [];
    for (let k = 1; k < 16 * 60; k++) {
      P.en = Math.max(P.maxEn * .2, Math.min(P.en, P.maxEn * .2)); Kr.hp = Kr.maxHp; P.vx = 0; adim(W);
      const s = W.S.say; if (s !== son) { if (son && son.text === hn.msg && son.t < son.dur - 2 / 60) ipucuTam = false; son = s; if (s) goster.push({ f: k, text: s.text }); }
      if (k > 2 && !W.S.say && !W.S.sayQ.length) break;
    }
    if (!ipucuTam) o.push(`tohum ${t} ${id}: yinelenen ipucu kesildi`);
    for (const r of istek) {
      const g = goster.find(q => r.set.includes(q.text));
      if (!g) o.push(`tohum ${t} ${id}: ${r.tur} repliği kayboldu`);
      else { const sn = (g.f - r.f) / 60; if (sn > enCok) { enCok = sn; yer = `${id} t${t} ${r.tur}`; } }
    }
    void f0; hatalar.push(...y.hatalar);
  }
  bilgi.push(`yinelenen ipucunda kritik replik gecikmesi (istekten ekrana) en çok ${enCok.toFixed(2)} sn (${yer})`);
  return { hatalar, sorun: o };
});

// ---------- 7. vana izi ----------
senaryo('vana izi: vana açılınca vanadan kapıya parçacık izi', () => {
  const o = [], hatalar = [];
  for (const t of TOHUMLAR) {
    const y = yukle(t), W = y.W; bolumBaslat(W, 2); const P = W.P; W.E.length = 0; ortaDurum(W);
    const m = W.L.m3, gx = m.gc * TS + TS / 2, iz = () => W.parts.filter(p => p.k === 'suck' && p.tx === gx);
    yerlestir(W, m.mx - 20); sirtDogrudan(W); adim(W, 4); W.pressed.KeyS = true; adim(W);
    if (!W.S.lc) { o.push(`tohum ${t}: kurulum: mod açılmadı`); continue; }
    let k = 0; for (; k < 20 * 60 && W.S.lc; k++) { W.keys.ArrowRight = true; doldur(W); if (iz().length) break; adim(W); }
    tusBirak(W);
    if (iz().length && W.S.lc) { o.push(`tohum ${t}: vana açılmadan iz var`); continue; }
    if (!m.open) { o.push(`tohum ${t}: vana açılmadı (${k} kare)`); continue; }
    const p0 = iz(); if (p0.length < 16) o.push(`tohum ${t}: iz parçacığı az (${p0.length})`);
    const ort = ps => ps.reduce((a, p) => a + Math.abs(p.x - gx), 0) / Math.max(1, ps.length), d0 = ort(p0);
    adim(W, 15); const p1 = iz(), d1 = ort(p1);
    if (p1.length && d1 >= d0) o.push(`tohum ${t}: iz kapıya yaklaşmıyor (${d0.toFixed(0)} → ${d1.toFixed(0)} px)`);
    adim(W, 125); if (iz().length) o.push(`tohum ${t}: iz 2,3 sn sonra hâlâ var (${iz().length})`);
    bilgi.push(`vana izi tohum ${t}: ${p0.length} parçacık, kapıya ortalama uzaklık ${d0.toFixed(0)} → ${d1.toFixed(0)} px (0,25 sn)`);
    hatalar.push(...y.hatalar);
  }
  return { hatalar, sorun: o };
});

// ---------- 8. G-063 (ekip isteği): tırmanış ve vitrin kanca odasında yönlendirme ----------
// `{KeyS} Lora'yı al`: odada (kapı kapalı / kanca kullanılmamış), Lora yerde; etiket ⇔ S Lora'yı sırta alır (alma uzaklığı); uzakta yok; odanın dışında yok.
// Çağrı işareti (metinsiz; arc 7, 6, 6..22 px aynı merkezde): Lora sırtta ve fırlat etiketi yokken var, fırlat etiketi varken yok.
// Lora kancaya tutunup kapı açılınca / kanca kullanılınca etiket de işaret de yok. İki şemada tuş adı ve ipucu metni şemadan.
const ALIP = { 0: "S Lora'yı al", 1: "E Lora'yı al" }, FIRLAT_Y = { 0: 'S fırlat', 1: 'E fırlat' };
const IPUCU_CLIMB = { 0: 'Kapı kilitli. Beni şu kancaya fırlat (S); kapıyı ben açarım.', 1: 'Kapı kilitli. Beni şu kancaya fırlat (E); kapıyı ben açarım.' };
function yukleY(t, sema) {
  const y = oyunuYukle({ dosya: DOSYA, tohum: t, ses: false }), log = [], arcs = [];
  if (y.W.K1) y.W.K1.ctlSet(sema);
  const ctx = y.sb.document.querySelector('#c').getContext('2d');
  ctx.fillText = s => { log.push(String(s)); }; ctx.arc = (...a) => { arcs.push(a); };
  y.bak = () => {
    log.length = 0; arcs.length = 0; const a0 = anlik(y.W); y.W.draw(); if (anlik(y.W) !== a0) cizimBozdu++;
    let cagri = false;
    for (let i = 0; i + 2 < arcs.length; i++) { const [p, q, r] = [arcs[i], arcs[i + 1], arcs[i + 2]]; if (p[2] === 7 && q[2] === 6 && r[2] >= 6 && r[2] <= 22 && p[0] === q[0] && q[0] === r[0] && p[1] === q[1] && q[1] === r[1]) cagri = true; }
    return { al: log.includes(ALIP[sema]), yanlisAl: log.includes(ALIP[1 - sema]), firlat: log.includes(FIRLAT_Y[sema]), cagri }; // tam eşleşme: replik kutusu metni harf harf yazar ('... beni fırlat' ara hâli etiket değil)
  };
  return y;
}
function odalar(W) { const r = []; if (W.L.cg) r.push(['tırmanış', W.L.cg.x0, W.L.cg.hk]); if (W.L.vh) r.push(['vitrin kanca', W.L.vh.x0, W.L.vh.hk]); return r; }
senaryo("G-063: Lora'yı al etiketi alma uzaklığında, çağrı işareti fırlat bölgesi dışında, kapı/kanca kullanılınca hiçbiri; iki şema", () => {
  const o = [], hatalar = [], say = { al: 0, alYok: 0, cagri: 0, firlat: 0 };
  for (const sema of [0, 1]) for (const st of [2, 3, 4]) {
    const y = yukleY(1, sema), W = y.W; bolumBaslat(W, st); W.E.length = 0; ortaDurum(W); for (const h of W.L.hints) W.S.said[h.id] = 1;
    const ip = W.L.hints.find(h => h.id === 'showclimb');
    if (!ip || ip.msg !== IPUCU_CLIMB[sema]) o.push(`şema ${sema} bölüm ${st}: tırmanış ipucu "${ip && ip.msg}"`);
    const rs = odalar(W); if (rs.length !== 2) o.push(`şema ${sema} bölüm ${st}: oda sayısı ${rs.length}`); /* G-074: kanca odası 2-4. bölümün hepsinde */
    for (const [ad, x0, hk] of rs) {
      const p = `şema ${sema} bölüm ${st} ${ad}`;
      // alma etiketi: Lora yerde, Liam'a göre -80..80 px; etiket ⇔ S ile sırta alma
      let evet = 0, hayir = 0;
      for (let kdx = -80; kdx <= 80; kdx += 4) {
        yerlestir(W, x0 + 100, 1, kdx); doldur(W); const b = y.bak();
        if (b.yanlisAl) o.push(`${p} kdx ${kdx}: öbür şemanın tuş adı çizildi`);
        if (b.cagri || b.firlat) o.push(`${p} kdx ${kdx}: Lora yerdeyken çağrı/fırlat`);
        W.pressed.KeyS = true; adim(W); const aldi = W.P.carry;
        if (b.al !== aldi) o.push(`${p} kdx ${kdx}: etiket ${b.al ? 'var' : 'yok'}, S ${aldi ? 'aldı' : 'almadı'}`);
        if (b.al) { evet++; say.al++; } else { hayir++; say.alYok++; }
      }
      if (!evet || !hayir) o.push(`${p}: alma etiketi iki durumda da görülmeli (var ${evet}, yok ${hayir})`);
      // Lora sırtta, oda boyunca (iki yöne bakış): çağrı ⇔ fırlat etiketi yok
      let c = 0, f = 0;
      for (const face of [1, -1]) for (let dx = 0; dx < 36 * TS - 20; dx += 8) {
        yerlestir(W, x0 + dx, face); sirtDogrudan(W); const b = y.bak();
        if (b.al) o.push(`${p} dx ${dx}: Lora sırttayken alma etiketi`);
        if (b.cagri === b.firlat) o.push(`${p} dx ${dx} yön ${face}: çağrı ${b.cagri ? 'var' : 'yok'}, fırlat ${b.firlat ? 'var' : 'yok'} (biri olmalı)`);
        if (b.cagri) c++; if (b.firlat) f++;
      }
      say.cagri += c; say.firlat += f;
      if (!c || !f) o.push(`${p}: sırtta çağrı ${c}, fırlat ${f} konum (ikisi de görülmeli)`);
    }
    // odaların dışında (bölüm başı): Lora yanında da sırtta da hiçbiri
    yerlestir(W, 6 * TS, 1, -2); { const b = y.bak(); if (b.al || b.cagri) o.push(`şema ${sema} bölüm ${st}: oda dışında alma/çağrı`); }
    sirtDogrudan(W); { const b = y.bak(); if (b.cagri) o.push(`şema ${sema} bölüm ${st}: oda dışında sırtta çağrı`); }
    // kanca kullanılınca / kapı açılınca hiçbiri
    for (const [ad, x0, hk] of rs) {
      if (!tutun(y, hk)) { o.push(`şema ${sema} bölüm ${st} ${ad}: kurulum: kancaya tutunulamadı`); continue; }
      if (ad === 'tırmanış' && !W.L.cg.open) o.push(`bölüm ${st}: tutununca kapı açılmadı`);
      for (const kdx of [-2, 12]) { yerlestir(W, x0 + 100, 1, kdx); const b = y.bak(); if (b.al || b.cagri) o.push(`şema ${sema} bölüm ${st} ${ad}: kullanıldıktan sonra Lora yerde: alma ${b.al}, çağrı ${b.cagri}`); }
      for (let dx = 0; dx < 36 * TS - 20; dx += 16) { yerlestir(W, x0 + dx, 1); sirtDogrudan(W); if (y.bak().cagri) { o.push(`şema ${sema} bölüm ${st} ${ad}: kullanıldıktan sonra sırtta çağrı (dx ${dx})`); break; } }
    }
    hatalar.push(...y.hatalar);
  }
  bilgi.push(`G-063: alma etiketi ${say.al} konumda (S ile aldı), ${say.alYok} konumda yok (almadı); sırtta çağrı ${say.cagri}, fırlat ${say.firlat} konum; iki şema, bölüm 2-4`);
  return { hatalar, sorun: o.slice(0, 12).concat(o.length > 12 ? [`... toplam ${o.length}`] : []) };
});

if (CIZILEN.size !== 4) sorunlar.push(`[metinler] dört etiketin hepsi M5 metniyle aynı çizilmedi; çizilen: ${[...CIZILEN].join(' | ')}`);
bilgi.push(`süre: ${sureler.join(', ')}`);
for (const b of bilgi) console.log('  bilgi: ' + b);
if (sorunlar.length) { console.error(`ETİKET: KALDI (${sorunlar.length} sorun / ${senaryoSayisi} senaryo)`); for (const s of sorunlar) console.error(' - ' + s); process.exit(1); }
console.log(`ETİKET: GEÇTİ (${senaryoSayisi} senaryo: metinler, S fırlat, Boşluk çekil, S Lora'yı gönder ve mod etiketi, çizilmeyen ekranlar, ipucu yinelemesi, kritik replik gecikmesi, vana izi)`);
process.exit(0);
