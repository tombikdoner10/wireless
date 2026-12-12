// Oyunu tarayıcı olmadan Node içinde yükler. Canvas, DOM ve ses sahte nesnelerle karşılanır;
// oyun mantığı (step) ve çizim kodu (draw) gerçekten çalışır, yalnızca ekrana bir şey çıkmaz.
// Kullanım: import {oyunuYukle} from './kosum.mjs'; const {W,hatalar}=oyunuYukle();
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

export const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// Oyun kodu tek bir { ... } bloğunda kapalı. Kapanış parantezinden hemen önce eklenen bu satır
// iç durumu dışarı açar. Teslim edilen index.html değişmez; kanca yalnızca test sırasında eklenir.
export const KANCA = `
;globalThis.__W={get S(){return S},get P(){return P},get Kr(){return Kr},get L(){return L},get E(){return E},
get proj(){return proj},get CI(){return CI},get parts(){return parts},get fx(){return fx},get orbs(){return orbs},
keys,pressed,ups,cam,BAL,ZT,UPS,SK,RELIC,CINE,LINES,BIOMES,
step,draw,newGame,loadStage,safeLoad,saveCk,nextStage,restart,start,gameOver,onKey,playCine,pickEnd,openUpgrades,chooseUp,
mkEnemy,hurtEnemy,hurtPlayer,hurtLora,inBossFight};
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

function sahteCtx(canvas) {
  const grad = { addColorStop() {} };
  const taban = {
    canvas, filter: 'none', globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000',
    lineWidth: 1, font: '10px sans-serif', imageSmoothingEnabled: true,
    measureText: t => ({ width: String(t).length * 5 }),
    createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => grad,
    getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
  };
  const bos = () => undefined;
  return new Proxy(taban, { get: (t, p) => (p in t ? t[p] : bos), set: (t, p, v) => { t[p] = v; return true; } });
}

function sahteOge(etiket) {
  const o = {
    tagName: etiket, width: 960, height: 540, style: {}, dataset: {}, textContent: '', innerHTML: '',
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener() {}, removeEventListener() {}, focus() {}, blur() {}, click() {},
    closest: () => null, querySelector: () => null, appendChild() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  };
  let ctx = null;
  o.getContext = () => (ctx ||= sahteCtx(o));
  return o;
}

// tohum verilirse Math.random belirlenimci olur; aynı tohum aynı bölümü ve aynı dövüşü üretir.
export function oyunuYukle({ dosya = path.join(KOK, 'index.html'), tohum = null } = {}) {
  const html = fs.readFileSync(dosya, 'utf8');
  const { kod, satir } = betigiAyikla(html);
  const hatalar = [], uyarilar = [], ogeler = {}, dinleyiciler = {};
  const sb = {
    console: { log() {}, info() {}, debug() {}, warn: (...a) => uyarilar.push(a.map(String).join(' ')),
      error: (...a) => hatalar.push(a.map(x => (x && x.stack) || String(x)).join(' ')) },
    document: {
      querySelector: s => (ogeler[s] ||= sahteOge(s)), createElement: t => sahteOge(t),
      fullscreenElement: null, activeElement: null,
      documentElement: { requestFullscreen: () => Promise.resolve() }, exitFullscreen: () => Promise.resolve(),
    },
    addEventListener: (t, f) => { (dinleyiciler[t] ||= []).push(f); }, removeEventListener() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    performance: { now: () => performance.now() },
    ResizeObserver: class { observe() {} disconnect() {} },
    Audio: class { play() { return Promise.resolve(); } pause() {} },
    devicePixelRatio: 1, location: { protocol: 'file:', search: '', hash: '', href: 'file:///index.html' },
    fetch: () => Promise.reject(new Error('test: ağ yok')),
  };
  sb.window = sb; sb.globalThis = sb; sb.self = sb;
  vm.createContext(sb);
  if (tohum !== null) {
    vm.runInContext(`{let a=${tohum | 0};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}`, sb);
  }
  new vm.Script(kancaEkle(kod), { filename: 'index.html', lineOffset: satir }).runInContext(sb);
  return { W: sb.__W, hatalar, uyarilar, dinleyiciler, sb };
}

// Ana döngünün yaptığı gibi bir adım at: adımdan sonra "pressed" temizlenir.
export function adim(W, n = 1) {
  for (let i = 0; i < n; i++) {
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
