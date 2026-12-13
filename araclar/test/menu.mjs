// G-069 testi: Esc menüsü (duraklatma ekranının altındaki HTML paneli).
// Kapsam: aç/kapa (Esc, P, Devam et), ara sahnede ve ölüm ekranında Esc'nin eski davranışı; kaydırıcı -> kazanç
// (master kazancı ve müzik öğesinin sesi); localStorage'da saklama (sahte depo, erişimi hata veren depo, yazması hata veren depo,
// bozuk kayıt, depo yok); ana menüye dönüş (iki adımlı onay) sonrası durum özeti = taze yüklemedeki başlık durumu,
// 5 bölümün her birinden, kanal modundan ve boss dövüşünden; dönüşten sonra yeni oyun 10 sn hatasız.
// Sonda yerleşik mutasyonlar: her biri en az bir denetimi kaldırmalı.
// Tuşlar oyunun gerçek keydown dinleyicisinden geçer. Sahte DOM'da kare döngüsü yok; döngünün her kare çağırdığı pmSync elle çağrılır.
// Test kancası (__MN) ve sahte localStorage geçici bir kopyaya eklenir; index.html değişmez.
// Çalıştırma: node araclar/test/menu.mjs [--dosya yol] [--mutasyonsuz]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { oyunuYukle, adim, bolumBaslat, durumDenetle, KOK } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', path.join(KOK, 'index.html'));
const MUTASYONSUZ = process.argv.includes('--mutasyonsuz');
const T0 = Date.now();
const GECICI = fs.mkdtempSync(path.join(os.tmpdir(), 'menu-'));
const KANCA = ';globalThis.__MN={PM,VOL,pmSync,goTitle,volSet,MS,held,get master(){return master},get KS(){return KS}};';
const DEPO = 'wireless.ses';

// ls: null (depo yok) | {veri:{...}} bellekte depo | 'erisim' (localStorage okununca hata) | 'yaz' (setItem hata) | 'oku' (getItem hata)
function kopya(src, ls) {
  let h = src;
  const a = h.indexOf('<script>'), b = h.lastIndexOf('</script>');
  const kod = h.slice(a + 8, b), son = kod.lastIndexOf('}'), ilk = kod.indexOf('{');
  let on = '';
  if (ls === 'erisim') on = "Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('SecurityError (test)')}});";
  else if (ls === 'yaz') on = "globalThis.localStorage={getItem:()=>null,setItem(){throw new Error('QuotaExceededError (test)')}};";
  else if (ls === 'oku') on = "globalThis.localStorage={getItem(){throw new Error('SecurityError (test)')},setItem(){throw new Error('SecurityError (test)')}};";
  else if (ls && ls.veri) on = `{const m=new Map(Object.entries(${JSON.stringify(ls.veri)}));globalThis.__LSM=m;globalThis.localStorage={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>{m.delete(k)}}}`;
  const yeni = kod.slice(0, ilk + 1) + on + kod.slice(ilk + 1, son) + KANCA + kod.slice(son);
  h = h.slice(0, a + 8) + yeni + h.slice(b);
  const f = path.join(GECICI, `k${kopya.n = (kopya.n || 0) + 1}.html`);
  fs.writeFileSync(f, h);
  return f;
}

// sahte DOM'un classList'i işlevsiz; menüyle ilgili katmanlara gerçek bir sınıf kümesi tak
function siniflar(sb) {
  for (const [id, ilk] of [['#title', ['ov', 'on']], ['#dead', ['ov']], ['#upg', ['ov']], ['#choice', ['ov']], ['#pmenu', []]]) {
    const o = sb.document.querySelector(id), s = new Set(ilk);
    o.classList = { add: c => s.add(c), remove: c => s.delete(c), toggle: (c, v) => ((v ?? !s.has(c)) ? s.add(c) : s.delete(c)), contains: c => s.has(c) };
  }
}
function yukle(src, { ls = null, tohum = 5, muzik = 'tampon' } = {}) {
  const y = oyunuYukle({ dosya: kopya(src, ls), tohum, muzik });
  siniflar(y.sb);
  y.MN = y.sb.__MN;
  return y;
}
const TUSAD = { Escape: 'Escape', Enter: 'Enter', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', Tab: 'Tab', KeyP: 'p' };
function tus(y, code, o = {}) {
  const e = { code, key: TUSAD[code] || code, repeat: false, shiftKey: !!o.shift, preventDefault() { e.dp = true; } };
  for (const f of y.dinleyiciler.keydown || []) f(e);
  y.MN.pmSync();
  return e;
}
const muzikTik = (y, sn) => { for (let i = 0; i < sn * 60; i++) { y.ses.ilerle(1 / 60); y.W.musTick(1 / 60); } };

// durum özeti: başlık ekranında anlamlı olan her şey (bölümün rastgele içeriği hariç)
function ozet(y) {
  const { W, sb, MN } = y, S = W.S, P = W.P, K = W.Kr, on = id => sb.document.querySelector(id).classList.contains('on');
  return {
    mode: S.mode, paused: !!S.paused, lc: S.lc ?? null, stage: S.stage, boss: S.boss ?? null, bck: S.bck ?? null, ck: S.ck === undefined ? 'yok' : 'var',
    kills: S.kills, time: S.time, blood: S.blood, win: !!S.win, relic: S.relic ?? null, pk: S.pk ?? null,
    slow: S.slow, hitstop: S.hitstop, cardT: S.cardT, shake: S.shake, flash: S.flash, hurt: S.hurt, fade: S.fade, banner: S.banner ?? null,
    say: S.say ?? null, sayQ: S.sayQ.length, said: Object.keys(S.said).length, ups: Object.keys(W.ups).length,
    P: { x: P.x, y: P.y, en: P.en, maxEn: P.maxEn, unl: JSON.stringify(P.unl), carry: !!P.carry, atk: P.atk ?? null, cd: P.cd.join(',') },
    Kr: { x: K.x, y: K.y, hp: K.hp, maxHp: K.maxHp, carried: !!K.carried, pull: K.pull ?? null },
    keys: Object.keys(W.keys).filter(k => W.keys[k]).join(','), pressed: Object.keys(W.pressed).join(','), held: Object.keys(MN.held).join(','), ms: !!MN.MS.on,
    menu: MN.PM.on, onay: MN.PM.ask, title: on('#title'), dead: on('#dead'), upg: on('#upg'), choice: on('#choice'), pmenu: on('#pmenu'),
  };
}
function fark(a, b, on = '') {
  const o = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], z = b[k];
    if (x && z && typeof x === 'object' && typeof z === 'object' && !Array.isArray(x)) o.push(...fark(x, z, on + k + '.'));
    else if (JSON.stringify(x) !== JSON.stringify(z)) o.push(`${on}${k}: taze ${JSON.stringify(x)} / dönüş ${JSON.stringify(z)}`);
  }
  return o;
}

// ---------- denetimler: her biri sorun listesi döndürür ----------
function acKapa(src) {
  const o = [], y = yukle(src), { W, MN } = y;
  bolumBaslat(W, 1); adim(W, 30); MN.pmSync();
  if (MN.PM.on) o.push('oynanışta menü kendiliğinden açık');
  tus(y, 'Escape');
  if (!W.S.paused || !MN.PM.on) o.push(`Esc açmadı (paused ${W.S.paused}, menü ${MN.PM.on})`);
  if (MN.PM.i !== 3) o.push(`açılışta odak Devam et değil (i ${MN.PM.i})`);
  const x0 = W.P.x; adim(W, 30); if (W.P.x !== x0 || W.S.mode !== 'play') o.push('menü açıkken oyun ilerledi');
  tus(y, 'Escape');
  if (W.S.paused || MN.PM.on) o.push(`Esc kapatmadı (paused ${W.S.paused}, menü ${MN.PM.on})`);
  tus(y, 'KeyP'); if (!MN.PM.on) o.push('P açmadı'); tus(y, 'KeyP'); if (MN.PM.on) o.push('P kapatmadı');
  // Devam et: Enter
  tus(y, 'Escape'); tus(y, 'Enter');
  if (W.S.paused || MN.PM.on) o.push('Devam et (Enter) kapatmadı');
  // onay ekranında Esc menüyü kapatır, yeniden açınca onay sıfırlanmış olur
  tus(y, 'Escape'); tus(y, 'ArrowRight'); tus(y, 'ArrowRight'); tus(y, 'Enter');
  if (!MN.PM.ask || MN.PM.i !== 1) o.push(`Ana menüye dön onay açmadı ya da odak Hayır'da değil (ask ${MN.PM.ask}, i ${MN.PM.i})`);
  tus(y, 'Enter'); if (MN.PM.ask || MN.PM.i !== 5 || W.S.mode !== 'play') o.push(`Hayır geri dönmedi (ask ${MN.PM.ask}, i ${MN.PM.i}, mod ${W.S.mode})`);
  tus(y, 'Enter'); tus(y, 'Escape');
  if (W.S.paused || MN.PM.on || W.S.mode !== 'play') o.push('onay ekranında Esc menüyü kapatmadı');
  tus(y, 'Escape'); if (MN.PM.ask) o.push('yeniden açınca onay ekranı kaldı'); tus(y, 'Escape');
  // gezinme: Tab / Shift+Tab / oklar sarar
  tus(y, 'Escape'); tus(y, 'Tab'); if (MN.PM.i !== 4) o.push(`Tab ilerlemedi (i ${MN.PM.i})`);
  tus(y, 'Tab', { shift: true }); tus(y, 'Tab', { shift: true }); if (MN.PM.i !== 2) o.push(`Shift+Tab geri gitmedi (i ${MN.PM.i})`);
  tus(y, 'ArrowDown'); tus(y, 'ArrowDown'); tus(y, 'ArrowDown'); tus(y, 'ArrowDown'); if (MN.PM.i !== 0) o.push(`aşağı ok sarmadı (i ${MN.PM.i})`);
  tus(y, 'ArrowUp'); if (MN.PM.i !== 5) o.push(`yukarı ok sarmadı (i ${MN.PM.i})`);
  const e = tus(y, 'ArrowUp'); if (!e.dp) o.push('menüde ok tuşunun varsayılanı engellenmedi');
  // Kontroller düğmesi: başlıktaki ile aynı işlev (şemayı çevirir, iki düğmenin metni aynı)
  const ks = MN.KS; if (MN.PM.i !== 4) o.push(`odak Kontroller'de değil (i ${MN.PM.i})`); tus(y, 'Enter');
  const b1 = y.sb.document.querySelector('#ctlBtn').textContent, b2 = y.sb.document.querySelector('#pmCtl').textContent;
  if (MN.KS === ks || b1 !== b2 || b1 !== 'Kontroller: ' + (MN.KS ? 'Fare + WASD' : 'Klasik')) o.push(`Kontroller düğmesi şemayı çevirmedi (KS ${ks}->${MN.KS}, "${b1}" / "${b2}")`);
  tus(y, 'Enter'); if (MN.KS !== ks) o.push('Kontroller ikinci basışta geri dönmedi');
  // G-070 başlık kontrol satırı şemaya göre (tuş adları KN tablosundan)
  const th = () => y.sb.document.querySelector('#tHint').textContent, TH = ['Enter: başla  ·  ← →: yürü  ·  ↑: zıpla', 'Enter: başla  ·  A / D: yürü  ·  W: zıpla'];
  if (th() !== TH[MN.KS]) o.push(`başlık kontrol satırı "${th()}" (beklenen "${TH[MN.KS]}")`);
  y.W.K1.ctlSet(!MN.KS); if (th() !== TH[MN.KS]) o.push(`şema değişince başlık satırı "${th()}"`); y.W.K1.ctlSet(ks);
  tus(y, 'Escape');
  // ara sahne: Esc ara sahneyi atlar (menü açılmaz)
  W.start(); MN.pmSync();
  if (W.S.mode !== 'cine') o.push(`start sonrası ara sahne yok (mod ${W.S.mode})`);
  else { const ci = W.CI; tus(y, 'Escape'); if (W.S.paused || MN.PM.on || (W.S.mode === 'cine' && W.CI === ci)) o.push(`ara sahnede Esc değişti (mod ${W.S.mode}, paused ${W.S.paused}, menü ${MN.PM.on})`); }
  // ölüm ekranı: Esc bir şey yapmaz
  bolumBaslat(W, 1); adim(W, 5); W.P.inv = 0; W.P.en = 0; adim(W, 1);
  if (W.S.mode !== 'dead') o.push('ölüm kurulamadı');
  else { tus(y, 'Escape'); if (W.S.mode !== 'dead' || W.S.paused || MN.PM.on) o.push(`ölüm ekranında Esc değişti (mod ${W.S.mode}, paused ${W.S.paused}, menü ${MN.PM.on})`); }
  if (y.hatalar.length) o.push('console.error: ' + y.hatalar.map(h => h.split('\n')[0]).join(' || '));
  return o;
}

function kaydirici(src) {
  const o = [], y = yukle(src, { muzik: 'oge' }), { W, MN } = y, yak = (a, b) => Math.abs(a - b) < 1e-9;
  if (!yak(MN.master.gain.value, .6)) o.push(`varsayılan master ${MN.master.gain.value} (beklenen .6)`);
  bolumBaslat(W, 1); adim(W, 10); tus(y, 'Escape');
  tus(y, 'ArrowUp'); tus(y, 'ArrowUp'); tus(y, 'ArrowUp'); // Ana ses
  for (let i = 0; i < 4; i++) tus(y, 'ArrowLeft');
  const vA = y.sb.document.querySelector('#vA');
  if (!yak(MN.VOL.a, .8) || String(vA.value) !== '80') o.push(`Ana ses ←×4: VOL.a ${MN.VOL.a}, kaydırıcı ${vA.value} (beklenen .8 / 80)`);
  if (!yak(MN.master.gain.value, .6 * .8)) o.push(`Ana ses 80 -> master ${MN.master.gain.value} (beklenen ${.6 * .8})`);
  tus(y, 'ArrowDown'); tus(y, 'ArrowDown'); for (let i = 0; i < 10; i++) tus(y, 'ArrowLeft'); // Efektler 50
  if (!yak(MN.master.gain.value, .6 * .8 * .5)) o.push(`Efektler 50 -> master ${MN.master.gain.value} (beklenen ${.6 * .8 * .5})`);
  for (let i = 0; i < 30; i++) tus(y, 'ArrowRight'); if (!yak(MN.VOL.e, 1)) o.push(`Efektler 100'ü aştı ya da ulaşmadı (${MN.VOL.e})`);
  for (let i = 0; i < 30; i++) tus(y, 'ArrowLeft'); if (!yak(MN.VOL.e, 0) || MN.master.gain.value !== 0) o.push(`Efektler 0: VOL.e ${MN.VOL.e}, master ${MN.master.gain.value}`);
  tus(y, 'ArrowUp'); tus(y, 'ArrowRight'); // Müzik 85
  if (!yak(W.MUS.vol, .85)) o.push(`Müzik →: MUS.vol ${W.MUS.vol} (beklenen .85)`);
  // fareyle: input olayı (sahte öğede dinleyici yok; aynı işlevi doğrudan çağır)
  MN.volSet('e', 37); if (!yak(MN.master.gain.value, .6 * .8 * .37)) o.push(`volSet e 37 -> master ${MN.master.gain.value}`);
  MN.volSet('a', 'x'); if (MN.VOL.a !== 0) o.push(`geçersiz değer 0'a inmedi (${MN.VOL.a})`);
  MN.volSet('a', 250); if (MN.VOL.a !== 1) o.push(`250 100'e kırpılmadı (${MN.VOL.a})`);
  // müzik: başlıkta (kısma yok) parça sesi = 1 · MUS.vol · VOL.a · MUS.base
  tus(y, 'Escape');
  const y2 = yukle(src, { muzik: 'oge' }), W2 = y2.W;
  y2.MN.volSet('a', 50); y2.MN.volSet('m', 60); muzikTik(y2, 4);
  const el = W2.MUS.key === 'title' && (W2.MUS.buf[W2.MUS.src] || {}).el, bek = 1 * .6 * .5 * W2.MUS.base;
  if (!el || Math.abs(el.volume - bek) > 1e-6) o.push(`başlık müziği sesi ${el && el.volume} (beklenen ${bek})`);
  y2.MN.volSet('a', 0); muzikTik(y2, .2); if (!el || el.volume !== 0) o.push(`Ana ses 0 -> müzik ${el && el.volume}`);
  for (const yy of [y, y2]) if (yy.hatalar.length) o.push('console.error: ' + yy.hatalar.map(h => h.split('\n')[0]).join(' || '));
  return o;
}

function saklama(src) {
  const o = [];
  // 1) bellekte depo: kayıt okunur, değişiklik yazılır, yeni yükleme onu okur
  const y = yukle(src, { ls: { veri: { [DEPO]: JSON.stringify({ a: 30, m: 40, e: 50 }) } } }), MN = y.MN, m = y.sb.__LSM;
  if (MN.VOL.a !== .3 || y.W.MUS.vol !== .4 || MN.VOL.e !== .5) o.push(`kayıt okunmadı (a ${MN.VOL.a}, m ${y.W.MUS.vol}, e ${MN.VOL.e})`);
  if (Math.abs(MN.master.gain.value - .6 * .3 * .5) > 1e-9) o.push(`kayıttan master ${MN.master.gain.value}`);
  MN.volSet('e', 70);
  const k = m.get(DEPO);
  if (k !== JSON.stringify({ a: 30, m: 40, e: 70 })) o.push(`yazılan kayıt ${k}`);
  y.W.onKey('Equal', { preventDefault() {} });
  if (JSON.parse(m.get(DEPO) || '{}').m !== 50) o.push(`+ tuşu müzik ayarını saklamadı (${m.get(DEPO)})`);
  const y2 = yukle(src, { ls: { veri: Object.fromEntries(m) } });
  if (y2.MN.VOL.e !== .7 || y2.W.MUS.vol !== .5) o.push(`yeniden yüklemede okunmadı (e ${y2.MN.VOL.e}, m ${y2.W.MUS.vol})`);
  // 2) bozuk kayıt ve aralık dışı değerler: varsayılana / sınıra döner, hata yok
  const y3 = yukle(src, { ls: { veri: { [DEPO]: '{bozuk' } } });
  if (y3.MN.VOL.a !== 1 || y3.W.MUS.vol !== .8) o.push('bozuk kayıtta varsayılan değil');
  const y4 = yukle(src, { ls: { veri: { [DEPO]: JSON.stringify({ a: 900, m: -4, e: 'x' }) } } });
  if (y4.MN.VOL.a !== 1 || y4.W.MUS.vol !== 0 || y4.MN.VOL.e !== 1) o.push(`aralık dışı kayıt (a ${y4.MN.VOL.a}, m ${y4.W.MUS.vol}, e ${y4.MN.VOL.e})`);
  // 3) hata veren depolar ve depo yok: yükleme hatasız, ayar bellekte değişir
  for (const ls of ['erisim', 'yaz', 'oku', null]) {
    const z = yukle(src, { ls });
    z.MN.volSet('e', 20); z.MN.volSet('a', 40);
    if (z.MN.VOL.e !== .2 || Math.abs(z.MN.master.gain.value - .6 * .4 * .2) > 1e-9) o.push(`depo ${ls}: ayar bellekte değişmedi (e ${z.MN.VOL.e}, master ${z.MN.master.gain.value})`);
    bolumBaslat(z.W, 1); adim(z.W, 20); tus(z, 'Escape'); tus(z, 'ArrowUp'); tus(z, 'ArrowRight'); tus(z, 'Escape'); adim(z.W, 20);
    for (const yy of [y, y2, y3, y4, z]) if (yy.hatalar.length) o.push(`depo ${ls}: console.error: ${yy.hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  }
  return o;
}

// G-086: kontrol şeması localStorage'da ('wireless.kontrol', '0' Klasik / '1' Fare + WASD); kayıt yoksa ya da bozuksa varsayılan (Fare + WASD); depo hatası yutulur
function semaSaklama(src) {
  const o = [], SK = 'wireless.kontrol', btn = yy => yy.sb.document.querySelector('#ctlBtn').textContent;
  const y = yukle(src, { ls: { veri: {} } }), m = y.sb.__LSM;
  if (y.MN.KS !== 1) o.push(`kayıt yokken varsayılan değil (KS ${y.MN.KS})`); // düğme yazısı HTML'de; sahte DOM HTML'i okumaz
  if (m.has(SK)) o.push(`kayıt yokken yüklemede kayıt yazıldı (${m.get(SK)})`);
  y.W.K1.ctlSet(0);
  if (m.get(SK) !== '0') o.push(`Klasik seçilince yazılan kayıt ${m.get(SK)}`);
  const y2 = yukle(src, { ls: { veri: Object.fromEntries(m) } });
  if (y2.MN.KS !== 0 || btn(y2) !== 'Kontroller: Klasik') o.push(`yeniden yüklemede Klasik geri gelmedi (KS ${y2.MN.KS}, "${btn(y2)}")`);
  if (!/: yürü/.test(y2.sb.document.querySelector('#tHint').textContent) || y2.sb.document.querySelector('#tHint').textContent.includes('A / D')) o.push(`yeniden yüklemede başlık satırı şemaya uymuyor: "${y2.sb.document.querySelector('#tHint').textContent}"`);
  y2.W.K1.ctlSet(1);
  const y3 = yukle(src, { ls: { veri: Object.fromEntries(y2.sb.__LSM) } });
  if (y3.MN.KS !== 1) o.push(`Fare + WASD'ye dönüş saklanmadı (KS ${y3.MN.KS})`);
  for (const v of ['x', '2', '']) { const z = yukle(src, { ls: { veri: { [SK]: v } } }); if (z.MN.KS !== 1) o.push(`bozuk kayıt "${v}": varsayılan değil (KS ${z.MN.KS})`); }
  for (const ls of ['erisim', 'yaz', 'oku', null]) {
    let z; try { z = yukle(src, { ls }); } catch (e) { o.push(`depo ${ls}: yükleme çöktü: ${e.message}`); continue; }
    if (z.MN.KS !== 1) o.push(`depo ${ls}: varsayılan değil`);
    try { z.W.K1.ctlSet(0); } catch (e) { o.push(`depo ${ls}: şema değişince hata: ${e.message}`); continue; }
    if (z.MN.KS !== 0) o.push(`depo ${ls}: şema bellekte değişmedi`);
    if (z.hatalar.length) o.push(`depo ${ls}: console.error: ${z.hatalar[0].split('\n')[0]}`);
  }
  return o;
}

// ana menüye dönüş: kur() oyunu bir duruma getirir; dönüş iki adımlı onayla klavyeden yapılır
function donus(src, ad, kur, { tohum = 5, yeniOyun = true } = {}) {
  const o = [], y = yukle(src, { tohum }), { W, MN } = y;
  const taze = ozet(y);
  y.sb.document.querySelector('#title').classList.remove('on'); // start() gibi: bolumBaslat başlık katmanını kapatmaz
  kur(W, y);
  if (W.S.mode !== 'play') return [`${ad}: kurulum oynanışta bitmedi (mod ${W.S.mode})`];
  // kirli girdi: basılı tuşlar, fare, kaynak sayaçları
  W.keys.ArrowRight = true; W.pressed.KeyQ = true; MN.held.KeyD = 'ArrowRight'; MN.MS.on = true;
  tus(y, 'Escape');
  if (!MN.PM.on) return [`${ad}: menü açılmadı`];
  tus(y, 'ArrowRight'); tus(y, 'ArrowRight'); tus(y, 'Enter'); // Ana menüye dön -> onay (odak Hayır)
  if (!MN.PM.ask || W.S.mode !== 'play') o.push(`${ad}: onaysız döndü ya da onay açılmadı (ask ${MN.PM.ask}, mod ${W.S.mode})`);
  tus(y, 'ArrowLeft'); tus(y, 'Enter'); // Evet
  const d = fark(taze, ozet(y));
  if (d.length) o.push(`${ad}: dönüş sonrası özet tazeden farklı: ${d.join('; ')}`);
  muzikTik(y, 3);
  if (W.MUS.key !== 'title') o.push(`${ad}: başlıkta müzik başlık parçası değil (${W.MUS.key})`);
  if (W.MUS.tr.length !== 1) o.push(`${ad}: başlıkta ${W.MUS.tr.length} müzik izi çalıyor (beklenen 1)`);
  if (yeniOyun) {
    W.start(); MN.pmSync();
    for (let i = 0; i < 400 && W.S.mode === 'cine'; i++) { tus(y, 'Escape'); adim(W, 2); }
    if (W.S.mode !== 'boot' && W.S.mode !== 'play') o.push(`${ad}: yeni oyunda ara sahneler geçilemedi (mod ${W.S.mode})`);
    if (W.S.stage !== 1 || W.S.lc || W.S.boss || W.S.time > 1) o.push(`${ad}: yeni oyun temiz değil (bölüm ${W.S.stage}, lc ${!!W.S.lc}, boss ${!!W.S.boss}, süre ${W.S.time})`);
    for (let i = 0; i < 600; i++) { adim(W); const s = durumDenetle(W); if (s.length) { o.push(`${ad}: yeni oyun ${i}. kare: ${s.join('; ')}`); break; } }
    if (W.S.mode !== 'play' && W.S.mode !== 'dead') o.push(`${ad}: 10 sn sonra mod ${W.S.mode}`);
    if (!(W.S.time > 5)) o.push(`${ad}: yeni oyun ilerlemedi (oyun süresi ${W.S.time}; 600 karenin ilki açılış ekranı)`);
  }
  if (y.hatalar.length) o.push(`${ad}: console.error: ${y.hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  return o;
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); } return kosul() ? sinir : -1; }
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const bolumKur = s => W => { bolumBaslat(W, s); adim(W, 90); };
function bossKur(W) {
  bolumBaslat(W, 1); const a = W.L.bossA; W.E.length = 0;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - 2; W.P.vx = W.P.vy = 0; W.Kr.x = a.x0 + 140; W.Kr.y = a.y - W.Kr.h - 2; W.Kr.vx = W.Kr.vy = 0;
  if (bekle(W, () => W.inBossFight() && W.S.boss, 120, () => doldur(W)) < 0) throw new Error('boss tetiklenmedi');
  bekle(W, () => false, 150, () => doldur(W));
  if (!W.S.boss) throw new Error('boss yok');
}
// kanal modu (kanal.mjs ile aynı kurulum): 2. bölüm, Lora sırtta, kanal ağzında S
function kanalKur(W) {
  bolumBaslat(W, 2); const m = W.L.m3; if (!m) throw new Error('L.m3 yok');
  W.E.length = 0; for (const a of W.L.arenas) a.done = true; W.S.cardT = 0;
  const P = W.P, K = W.Kr, Z = 17 * 16;
  P.x = m.mx - 100; P.y = Z - P.h - .01; P.vx = P.vy = 0; P.face = 1; P.inv = 0; K.x = P.x - 6; K.y = Z - K.h - .01; K.vx = K.vy = 0; K.pull = K.thrown = K.spin = null; K.carried = false;
  if (W.rope) W.rope.forEach((p, i, r) => { const t = i / (r.length - 1); p.x = p.px = cen(K).x + (cen(P).x - cen(K).x) * t; p.y = p.py = cen(K).y + (cen(P).y - cen(K).y) * t; });
  adim(W, 3);
  for (let i = 0; i < 4 && !P.carry; i++) { W.pressed.KeyS = true; adim(W); }
  if (!P.carry) throw new Error('Lora sırta alınamadı');
  bekle(W, () => cen(W.P).x >= m.mx - 16, 120, () => { W.keys.ArrowRight = true; }); W.keys.ArrowRight = false;
  bekle(W, () => Math.abs(W.P.vx) < 1, 30);
  W.pressed.KeyS = true; adim(W);
  if (!W.S.lc) throw new Error('kanal moduna girilmedi');
  adim(W, 20); if (!W.S.lc) throw new Error('kanal modu kapandı');
}

function donuslar(src, tam) {
  const o = [], dene = (ad, f, opt) => { try { o.push(...donus(src, ad, f, opt)); } catch (e) { o.push(`${ad}: hata ${e.stack.split('\n').slice(0, 2).join(' | ')}`); } };
  for (let s = 1; s <= (tam ? 5 : 1); s++) dene(`bölüm ${s}`, bolumKur(s), { yeniOyun: tam || s === 1 });
  dene('kanal modu', kanalKur, { yeniOyun: tam });
  dene('boss dövüşü', bossKur, { yeniOyun: tam });
  return o;
}

// G-082: Esc menüsünde "Güçlendirmeler" listesi (alınan kalıntılar ve yükseltmeler; boşken "Henüz yok"); en kötü dolulukta 1024x768 ve 1280x720'de taşma.
// G-086: en kötü doluluk = 19 yükseltmenin hepsi en üst düzeyde + 4 kalıntı (23 girdi); hepsi görünmeli (kesilme yok).
// Metin ölçüsü Node'da yok: harf başına 4,8 px (8 px yazı için üst sınır) varsayılır. Esc panelinin yüksekliği CSS'ten kestirilir (~7,6 em).
// Sınır: liste başlığı son kombo satırının altında; liste altı Esc paneli üstünün ve yetenek çubuğunun (y = LH-36) üstünde; hücreler komşuya ve kenara taşmaz.
function guclendirmeler(src) {
  const o = [], f = path.join(GECICI, 'g' + (guclendirmeler.n = (guclendirmeler.n || 0) + 1) + '.html'); fs.writeFileSync(f, src);
  const cek = (W, kur) => {
    const t = []; let acik = false;
    const y = oyunuYukle({ dosya: f, tohum: 5, cizim: (p, a) => { if (acik && p === 'fillText') t.push([String(a[0]), a[1], a[2]]); } });
    const W2 = y.W; bolumBaslat(W2, W); kur(W2); W2.S.paused = true; acik = true; W2.draw();
    // ht gölgeyi (+0,6 px) yazıdan hemen önce yazar: gölge kayıtlarını at
    return t.filter((q, i) => !(t[i + 1] && t[i + 1][0] === q[0] && Math.abs(q[1] - .6 - t[i + 1][1]) < 1e-6 && Math.abs(q[2] - .6 - t[i + 1][2]) < 1e-6));
  };
  const HARF = 4.8, ilk = (l, s) => l.find(q => q[0] === s);
  const bos = cek(1, () => {});
  if (!bos.some(q => q[0] === 'Güçlendirmeler')) o.push('boş: başlık yok');
  if (!bos.some(q => q[0] === 'Henüz yok')) o.push('boş: "Henüz yok" yok');
  if (!bos.some(q => q[0] === 'KOMBOLAR')) o.push('boş: kombo listesi bozuldu');
  const ad = [];
  const dolu = cek(5, W => {
    for (const u of W.UPS) if (u.id !== 'w_pierce') { W.ups[u.id] = u.max; ad.push([u.n, u.max + '/' + u.max]); }
    for (const r of W.RELIC) if (r && W.P.unl[r.sk]) ad.push([r.n, '1/1']);
  });
  if (ad.length !== 23) o.push(`dolu: kurulum ${ad.length} girdi (beklenen 23: 19 yükseltme + 4 kalıntı)`);
  if (dolu.some(q => q[0] === 'Henüz yok')) o.push('dolu: "Henüz yok" görünüyor');
  const bas = ilk(dolu, 'Güçlendirmeler');
  if (!bas) { o.push('dolu: başlık yok'); return o; }
  // aynı ad iki kez geçebilir (Uzun Kablo: yükseltme ve kalıntı): ad + hemen ardından düzey çifti olarak eşle, kullanılanı düş
  const hucre = [], kullan = new Set();
  for (const [n, v] of ad) {
    const k = dolu.findIndex((z, i) => !kullan.has(i) && z[0] === n && z[2] > bas[2] && dolu[i + 1] && dolu[i + 1][0] === v && dolu[i + 1][2] === z[2] && dolu[i + 1][1] > z[1]);
    if (k < 0) { o.push(`dolu: "${n} ${v}" listede yok`); continue; }
    kullan.add(k); const q = dolu[k];
    hucre.push({ n, x: q[1], y: q[2], w: (n.length + v.length) * HARF + 4 });
  }
  for (const h of hucre) {
    if (h.x < 2) o.push(`dolu: "${h.n}" soldan taşıyor (x ${h.x})`);
    const kom = Math.min(478, ...hucre.filter(z => Math.abs(z.y - h.y) < 1 && z.x > h.x).map(z => z.x));
    if (h.x + h.w > kom - 2) o.push(`dolu: "${h.n}" hücresi ${kom === 478 ? 'sağdan' : 'komşuya'} taşıyor (x ${h.x}, genişlik ~${h.w.toFixed(0)}, sınır ${kom})`);
    if (hucre.some(z => z !== h && Math.abs(z.x - h.x) < 1 && Math.abs(z.y - h.y) < 9)) o.push(`dolu: "${h.n}" satırı üstteki/alttakine değiyor (satır aralığı < 9)`);
  }
  const kombo = dolu.filter(q => q[2] > (ilk(dolu, 'KOMBOLAR') || [0, 0, 1e9])[2] && q[2] < bas[2]);
  if (!kombo.length) o.push('dolu: kombo listesi çizilmedi');
  else { const sk = Math.max(...kombo.map(q => q[2])); if (bas[2] - 7 < sk + 3) o.push(`dolu: başlık (y ${bas[2]}) son kombo satırına (y ${sk}) değiyor`); }
  if (!hucre.length) return o;
  const alt = Math.max(...hucre.map(z => z.y));
  if (Math.min(...hucre.map(z => z.y)) - 7 < bas[2] + 2) o.push('dolu: liste başlığa değiyor');
  if (alt + 2 > 270 - 36 - 2) o.push(`dolu: liste alt ${alt} yetenek çubuğuna (y ${270 - 36}) değiyor`);
  for (const [vw, vh] of [[1024, 768], [1280, 720]]) {
    const em = Math.min(.013 * vw, .023 * vh), fw = Math.min(vw, vh * 16 / 9), fh = fw * 9 / 16, ust = 270 * (1 - 7.6 * em / fh);
    if (alt + 2 > ust - 2) o.push(`${vw}x${vh}: liste alt ${alt}+2 > Esc paneli üstü ${ust.toFixed(1)}`);
  }
  return o;
}

const DENETIM = { 'aç/kapa': acKapa, 'kaydırıcı': kaydirici, 'saklama': saklama, 'şema saklama': semaSaklama, 'dönüş': src => donuslar(src, true), 'güçlendirmeler': guclendirmeler };
const src = fs.readFileSync(DOSYA, 'utf8');
let kaldi = 0;
for (const [ad, f] of Object.entries(DENETIM)) {
  let o; try { o = f(src); } catch (e) { o = [`hata: ${e.stack.split('\n').slice(0, 3).join(' | ')}`]; }
  if (o.length) kaldi++;
  console.log(`${o.length ? 'KALDI' : 'GEÇTİ'} ${ad}${o.length ? ':\n    ' + o.join('\n    ') : ''}`);
}

// ---------- mutasyonlar: her biri en az bir denetimi kaldırmalı ----------
const MUT = [
  ['müzikte ana ses çarpanı yok', 'mv=muted?0:MUS.vol*VOL.a*duck*MUS.dk;', 'mv=muted?0:MUS.vol*duck*MUS.dk;', ['kaydırıcı']],
  ['master efekt çarpanı yok', 'function volApply(){if(master)master.gain.value=.6*VOL.a*VOL.e}', 'function volApply(){if(master)master.gain.value=.6*VOL.a}', ['kaydırıcı']],
  ['ayar yazılmıyor', 'try{localStorage.setItem(VOLK,', 'try{0&&localStorage.setItem(VOLK,', ['saklama']],
  ['yazma hatası yakalanmıyor', 'function volSave(){try{localStorage.setItem(VOLK,JSON.stringify({a:Math.round(VOL.a*100),m:Math.round(MUS.vol*100),e:Math.round(VOL.e*100)}))}catch(e){}}', 'function volSave(){localStorage.setItem(VOLK,JSON.stringify({a:Math.round(VOL.a*100),m:Math.round(MUS.vol*100),e:Math.round(VOL.e*100)}))}', ['saklama']],
  ['kanal modu sıfırlanmıyor (goTitle ve loadStage)', ['S.paused=false;S.lc=null;', 'S.paused=false;'], ["S.sayQ=[];S.say=null;S.lc=null;if(L.m3", "S.sayQ=[];S.say=null;if(L.m3"], ['dönüş']],
  ['basılı tuşlar sıfırlanmıyor', 'for(const k in keys)delete keys[k];for(const k in pressed)', 'for(const k in pressed)', ['dönüş']],
  ['fare durumu sıfırlanmıyor', "MS.on=false;for(const i of['#upg'", "for(const i of['#upg'", ['dönüş']],
  ['duraklatma sıfırlanmıyor', 'function goTitle(){pmShow(false);S.paused=false;', 'function goTitle(){pmShow(false);', ['dönüş']],
  ['onaysız dönüş', "else if(id==='#pmHome')pmAsk(true)", "else if(id==='#pmHome')goTitle()", ['aç/kapa', 'dönüş']],
  ['Esc menüyü kapatmıyor', 'if(!sl)pmAct();return true}return false}', 'if(!sl)pmAct();return true}return true}', ['aç/kapa']],
  ['menü açılmıyor', 'if(v!==PM.on)pmShow(v)}', 'if(v!==PM.on&&!v)pmShow(v)}', ['aç/kapa']],
  ['başlık satırı şemayla güncellenmiyor', "'Kontroller: '+(KS?'Fare + WASD':'Klasik');ttlHint();", "'Kontroller: '+(KS?'Fare + WASD':'Klasik');", ['aç/kapa']],
  ['G-086 şema yazılmıyor', 'try{localStorage.setItem(CTLK,', 'try{0&&localStorage.setItem(CTLK,', ['şema saklama']],
  ['G-086 şema okunmuyor', 'const v=localStorage.getItem(CTLK);', 'const v=null;', ['şema saklama']],
  ['G-086 şema yazma hatası yakalanmıyor', 'try{localStorage.setItem(CTLK,String(KS))}catch(e){}', 'localStorage.setItem(CTLK,String(KS))', ['şema saklama']],
  ['G-086 bozuk şema kaydı kabul ediliyor', "if(v==='0'||v==='1')ctlSet(+v)", 'if(v!==null)ctlSet(+v)', ['şema saklama']],
  ['güçlendirmeler listesi çizilmiyor', "ht('Güçlendirmeler',LW/2,155,8,'#5ff6ff','center');", "", ['güçlendirmeler']],
  ['G-086 liste 10 girdiyle kesiliyor', 'PU.slice(0,24).forEach', 'PU.slice(0,10).forEach', ['güçlendirmeler']],
  ['G-086 liste Esc panelinin altına iniyor', 'y=167+(i%pr)*10;', 'y=187+(i%pr)*10;', ['güçlendirmeler']],
  ['G-086 satırlar sıkışık', 'y=167+(i%pr)*10;', 'y=167+(i%pr)*7;', ['güçlendirmeler']],
  ['G-086 sütunlar dar', 'x=px+Math.floor(i/pr)*116', 'x=px+Math.floor(i/pr)*80', ['güçlendirmeler']],
  ['G-086 başlık kombolara değiyor', "ht('Güçlendirmeler',LW/2,155,8,", "ht('Güçlendirmeler',LW/2,148,8,", ['güçlendirmeler']],
  ['başlık katmanı açılmıyor', "$('#title').classList.add('on');$('#startBtn').focus()}", "$('#startBtn').focus()}", ['dönüş']],
];
if (!MUTASYONSUZ) {
  for (const satir of MUT) {
    const ad = satir[0], denetimler = satir[satir.length - 1], ciftler = Array.isArray(satir[1]) ? satir.slice(1, -1) : [[satir[1], satir[2]]];
    let m = src, eksik = '';
    for (const [a, b] of ciftler) { const n = m.split(a).length - 1; if (n !== 1) eksik = `kalıp ${n} kez bulundu (1 olmalı): ${a.slice(0, 60)}`; else m = m.replace(a, b); }
    if (eksik) { kaldi++; console.log(`KALDI mutasyon "${ad}": ${eksik}`); continue; }
    const sonuc = denetimler.map(d => { try { const o = d === 'dönüş' ? donuslar(m, false) : DENETIM[d](m); return o[0]; } catch (e) { return 'hata: ' + e.message; } }).filter(Boolean);
    if (!sonuc.length) { kaldi++; console.log(`KALDI mutasyon "${ad}": hiçbir denetim kalmadı`); }
    else console.log(`  · mutasyon "${ad}": kaldı (${sonuc[0].slice(0, 140)})`);
  }
}
fs.rmSync(GECICI, { recursive: true, force: true });
console.log(kaldi ? `MENÜ: ${kaldi} denetim KALDI` : `MENÜ: GEÇTİ (aç/kapa, ara sahne/ölüm Esc, kaydırıcı -> kazanç, saklama (bellek, hata veren, bozuk, yok), 5 bölüm + kanal + boss'tan dönüş, yeni oyun 10 sn${MUTASYONSUZ ? '' : '; mutasyonlar kaldı'}; ${((Date.now() - T0) / 1000).toFixed(1)} sn)`);
process.exit(kaldi ? 1 : 0);
