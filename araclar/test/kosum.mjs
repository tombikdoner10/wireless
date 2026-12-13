// Oyunu tarayıcı olmadan Node içinde yükler. Canvas, DOM ve ses sahte nesnelerle karşılanır;
// oyun mantığı (step) ve çizim kodu (draw) gerçekten çalışır, yalnızca ekrana bir şey çıkmaz.
// Kullanım: import {oyunuYukle} from './kosum.mjs'; const {W,hatalar}=oyunuYukle();
// Ses varsayılan olarak açık (sahteses.mjs): tarayıcıda start() audioInit'i çağırır, bütün oynanış AC dolu iken geçer.
// Ses kodu Math.random da tükettiği için aynı tohum ses açıkken tarayıcıdakiyle aynı rastgele akışı izler.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {sahteSesKur} from './sahteses.mjs';

export const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// Oyun kodu tek bir { ... } bloğunda kapalı. Kapanış parantezinden hemen önce eklenen bu satır
// iç durumu dışarı açar. Teslim edilen index.html değişmez; kanca yalnızca test sırasında eklenir.
export const KANCA = `
;globalThis.__W={get S(){return S},get P(){return P},get Kr(){return Kr},get L(){return L},get E(){return E},
get proj(){return proj},get rope(){return rope},get CI(){return CI},get parts(){return parts},get fx(){return fx},get orbs(){return orbs},
keys,pressed,ups,cam,BAL,ZT,UPS,SK,RELIC,CINE,LINES,BIOMES,
step,draw,newGame,loadStage,safeLoad,saveCk,nextStage,restart,start,gameOver,onKey,playCine,pickEnd,openUpgrades,chooseUp,
mkEnemy,hurtEnemy,hurtPlayer,hurtLora,inBossFight,get cgOpen(){return typeof cgOpen==='function'?cgOpen:undefined},
get AC(){return AC},audioInit,musTick,sfx,MUS,get SIG(){return typeof SIG==='undefined'?undefined:SIG},
get K1(){return typeof ctlSet==='function'?{get KS(){return KS},ctlSet,ctlClick,kt,kn,mapKey,held}:null}};
globalThis.__W.M3={get LC(){return typeof LC!=='undefined'?LC:undefined},get LCB(){return typeof LCB!=='undefined'?LCB:undefined},get lcPh(){return typeof lcPh==='function'?lcPh:undefined},get lcOff(){return typeof lcOff==='function'?lcOff:undefined}};
`;

export function betigiAyikla(html) {
  const a = html.indexOf('<script>'), b = html.lastIndexOf('</script>');
  if (a < 0 || b < 0) throw new Error('index.html içinde <script> bulunamadı');
  return { kod: html.slice(a + 8, b), satir: html.slice(0, a).split('\n').length - 1 };
}

export function kancaEkle(kod) {
  const i = kod.lastIndexOf('}');
  if (i < 0) throw new Error('kapanış parantezi bulunamadı');
  return kod.slice(0, i) + KANCA + kod.slice(i);
}

function sahteCtx(canvas, cizim) {
  const grad = { addColorStop() {} };
  const taban = {
    canvas, filter: 'none', globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000',
    lineWidth: 1, font: '10px sans-serif', imageSmoothingEnabled: true,
    measureText: t => ({ width: String(t).length * 5 }),
    createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => grad,
    getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
  };
  const bos = () => undefined, kayitli = cizim ? new Map() : null;
  const al = p => { let f = kayitli.get(p); if (!f) kayitli.set(p, f = (...a) => { cizim(p, a); }); return f; };
  return new Proxy(taban, { get: (t, p) => (p in t ? t[p] : cizim ? al(p) : bos), set: (t, p, v) => { t[p] = v; return true; } });
}

function sahteOge(etiket, cizim) {
  const o = {
    tagName: etiket, width: 960, height: 540, style: {}, dataset: {}, textContent: '', innerHTML: '',
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener() {}, removeEventListener() {}, focus() {}, blur() {}, click() {},
    closest: () => null, querySelector: () => null, appendChild() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  };
  let ctx = null;
  o.getContext = () => (ctx ||= sahteCtx(o, cizim));
  return o;
}

// tohum verilirse Math.random belirlenimci olur; aynı tohum aynı bölümü ve aynı dövüşü üretir.
// ses: sahte AudioContext kurulur ve yüklemeden sonra audioInit() çağrılır; ses hataları ve uyarıları
//   "ses: ..." önekiyle hatalar listesine düşer. AC yine null kalırsa (audioInit hatayı yuttuysa) yükleme hata fırlatır.
// muzik: 'tampon' = müzik çözülmüş AudioBuffer gibi çalar (http/itch.io yolu; fetch+decode sonucu eşzamanlı taklit edilir),
//   'oge' = <audio> öğesiyle çalar (file:// yolu). Yalnızca ses açıkken anlamlı.
// cizim: verilirse her sahte çizim bağlamındaki her yöntem çağrısı cizim(ad, argümanlar) ile bildirilir (çizim karşılaştırması için).
export function oyunuYukle({ dosya = path.join(KOK, 'index.html'), tohum = null, ses = true, muzik = 'tampon', cizim = null } = {}) {
  const html = fs.readFileSync(dosya, 'utf8');
  const { kod, satir } = betigiAyikla(html);
  const hatalar = [], uyarilar = [], ogeler = {}, dinleyiciler = {};
  // oyunun gördüğü performance.now duvar saati değil adım saatidir (ms); her adim 1000/60 ms ilerletir.
  // Böylece lim() gibi saate bakan kod koşudan koşuya aynı davranır, aynı tohum aynı sonucu verir.
  // 1000'den başlar: tarayıcıda oynanış sırasında saat 0 olmaz (lim'de lastS[n]=0 "yok" sayılır).
  const saat = { ms: 1000 };
  const sahte = ses ? sahteSesKur((tur, m) => hatalar.push(`ses ${tur}: ${m}`)) : null;
  const sb = {
    console: { log() {}, info() {}, debug() {}, warn: (...a) => uyarilar.push(a.map(String).join(' ')),
      error: (...a) => hatalar.push(a.map(x => (x && x.stack) || String(x)).join(' ')) },
    document: {
      querySelector: s => (ogeler[s] ||= sahteOge(s, cizim)), createElement: t => sahteOge(t, cizim),
      fullscreenElement: null, activeElement: null,
      documentElement: { requestFullscreen: () => Promise.resolve() }, exitFullscreen: () => Promise.resolve(),
    },
    addEventListener: (t, f) => { (dinleyiciler[t] ||= []).push(f); }, removeEventListener() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    performance: { now: () => saat.ms },
    ResizeObserver: class { observe() {} disconnect() {} },
    Audio: class { play() { return Promise.resolve(); } pause() {} },
    devicePixelRatio: 1, location: { protocol: 'file:', search: '', hash: '', href: 'file:///index.html' },
    fetch: () => Promise.reject(new Error('test: ağ yok')),
  };
  if (sahte) { sb.AudioContext = sahte.AudioContext; sb.AudioBuffer = sahte.AudioBuffer; sb.Audio = sahte.Audio; }
  sb.window = sb; sb.globalThis = sb; sb.self = sb;
  vm.createContext(sb);
  if (tohum !== null) {
    vm.runInContext(`{let a=${tohum | 0};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}`, sb);
  }
  new vm.Script(kancaEkle(kod), { filename: 'index.html', lineOffset: satir }).runInContext(sb);
  const W = sb.__W;
  W.__saat = saat;
  if (sahte) sesBagla(W, sahte, muzik);
  return { W, hatalar, uyarilar, dinleyiciler, sb, ses: sahte && W.__ses };
}

function sesBagla(W, sahte, muzik) {
  W.audioInit();
  if (!W.AC) throw new Error(`ses: audioInit sonrası AC null (try/catch hatayı yuttu; sahte ses hataları: ${sahte.kayit.hatalar.join(' || ') || 'yok'})`);
  if (!W.MUS.g) throw new Error('ses: audioInit sonrası MUS.g yok (musInit çalışmadı)');
  if (muzik === 'tampon') for (const src in W.MUS.buf) {
    W.MUS.buf[src] = new sahte.AudioBuffer({ numberOfChannels: 2, length: 4800, sampleRate: W.AC.sampleRate }); sahte.kayit.muzikTampon++;
  }
  // her sfx fonksiyonunun kaç kez çağrıldığını say (davranış değişmez, yalnızca sayaç)
  const sfxSay = {};
  for (const k of Object.keys(W.sfx)) { const f = W.sfx[k]; sfxSay[k] = 0; W.sfx[k] = (...a) => { sfxSay[k]++; return f(...a); }; }
  W.__ses = { kayit: sahte.kayit, ilerle: sahte.ilerle, sfxSay, ac: W.AC };
}

// Ana döngünün yaptığı gibi bir adım at: adımdan sonra "pressed" temizlenir.
// Ses açıksa ana döngüdeki (frame) gibi önce musTick çalışır ve AudioContext saati 1/60 sn ilerler.
// Oyunun performance.now saati de her adımda 1/60 sn ilerler.
export function adim(W, n = 1) {
  const ses = W.__ses;
  for (let i = 0; i < n; i++) {
    W.__saat.ms += 1000 / 60;
    if (ses) { ses.ilerle(1 / 60); W.musTick(1 / 60); }
    W.step(1 / 60);
    if (!W.S.keepKeys) for (const k in W.pressed) delete W.pressed[k];
    W.S.keepKeys = 0;
  }
}

// Oyunu doğrudan verilen bölümde başlatır (ara sahneler atlanır, önceki bölümlerin yetenekleri açılır).
export function bolumBaslat(W, bolum) {
  W.newGame();
  for (let st = 1; st < bolum; st++) { W.RELIC[st].ap(); W.P.unl[W.RELIC[st].sk] = 1; }
  W.S.stage = bolum; W.safeLoad(); W.saveCk(); W.S.mode = 'play'; W.S.paused = false; W.S.fade = 0;
}

const sonlu = v => typeof v === 'number' && Number.isFinite(v);
// Sayısal durumun bozulup bozulmadığını denetler; sorun listesini döndürür.
export function durumDenetle(W) {
  const s = [], P = W.P, K = W.Kr;
  for (const [ad, v] of [['P.x', P.x], ['P.y', P.y], ['P.vx', P.vx], ['P.vy', P.vy], ['P.en', P.en], ['Kr.x', K.x], ['Kr.y', K.y], ['Kr.hp', K.hp], ['cam.x', W.cam.x], ['cam.y', W.cam.y]])
    if (!sonlu(v)) s.push(`${ad} sayı değil: ${v}`);
  W.E.forEach((e, i) => { for (const k of ['x', 'y', 'hp', 'vx', 'vy']) if (!sonlu(e[k])) s.push(`düşman[${i}] ${e.type}.${k} sayı değil: ${e[k]}`); });
  return s;
}

// Bir ya da daha çok yüklemenin ses sayaçlarını birleştirip tek satırlık özet döndürür.
export function sesOzeti(sesler) {
  sesler = sesler.filter(Boolean);
  const sfx = {}, dugum = {}, param = {};
  let baslat = 0, oynat = 0, tampon = 0, hata = 0, uyari = 0;
  for (const s of sesler) {
    for (const [k, v] of Object.entries(s.sfxSay)) sfx[k] = (sfx[k] || 0) + v;
    for (const [k, v] of Object.entries(s.kayit.dugum)) dugum[k] = (dugum[k] || 0) + v;
    for (const [k, v] of Object.entries(s.kayit.param)) param[k] = (param[k] || 0) + v;
    baslat += s.kayit.baslat; oynat += s.kayit.oynat; tampon += s.kayit.muzikTampon; hata += s.kayit.hatalar.length; uyari += s.kayit.uyarilar.length;
  }
  const cagrilan = Object.keys(sfx).filter(k => sfx[k] > 0), cagrilmayan = Object.keys(sfx).filter(k => !sfx[k]);
  const dugumToplam = Object.values(dugum).reduce((a, b) => a + b, 0);
  return {
    cagrilan, cagrilmayan, dugum, dugumToplam, param, baslat, oynat, hata, uyari,
    metin: `ses: ${sesler.length} yükleme, sfx ${cagrilan.length}/${Object.keys(sfx).length} fonksiyon (${Object.values(sfx).reduce((a, b) => a + b, 0)} çağrı), ` +
      `${dugumToplam} düğüm (${Object.entries(dugum).map(([k, v]) => k + ' ' + v).join(', ')}), ${baslat} start, ` +
      `param olayı ${Object.values(param).reduce((a, b) => a + b, 0)}, müzik: tampon ${tampon} / öğe play ${oynat}, sahte ses hatası ${hata}, uyarı ${uyari}` +
      (cagrilmayan.length ? `; çağrılmayan sfx: ${cagrilmayan.join(' ')}` : ''),
  };
}
