// Kanal kapısı: M3 (K-009, K-016, ajan/TASARIM_YENI_MEKANIK.md). 2. bölümde kanal odası ('duct'): yolu kesen kapı (karo 4),
// Liam'ın sığmadığı ızgara kanal (karo 6), kanalın sonunda vana. Kanal ağzında S ile kontrol Lora'ya geçer (S.lc).
// Sınananlar: oda ve ipucu; ızgaranın yalnız bu odada olması; moda giriş (sırtta ve yerde), bölge dışında girmemesi; sürünme
// (hız, zıplamama, kamera); vana → kapı kalıcı açılır, kontrol noktasına yazılır, Liam geçer; vazgeçme ve yeniden deneme
// (düşmanlar birikmez); Liam'ın ölümü ve dönüş (kapı kapalı / açık); Lora'nın ölümü; duraklatma ve odak kaybı;
// restart iki yol (kontrol noktası, boss S.bck); modda Liam'ın saldırısı ve öbür tuşlarının etkisizliği (G-084); kapının modsuz geçilemezliği
// (Q zinciri + maxAir 2, duvar sekmesi, topaç, topaç fırlatma, S fırlatma, kablo savurması, düşman); düşman ve mermi ızgarada;
// modsuz vana açılmaz. Her senaryoda her kare: mod kapalıyken Lora katı karoda (ızgara dahil) değil (K-016).
// Yalnız bilgi satırı: denge ölçümü (durmadan, %50 yavaş, kanalda 2 sn duraksama), vazgeçip yeniden denemede düşman sayısı.
// Çalıştırma: node araclar/test/kanal.mjs [--dosya yol]
import vm from 'node:vm';
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined);
const TS = 16, ZEMIN = 17 * TS, GEN = 46; // G-053: oda 40 → 46 sütun (kanal ~1,5 kat)
const METIN = 'Sen sığmazsın. Beni kanala bırak (S); vanayı ben açarım. Çabuk ol, sen savunmasız kalacaksın.';
const katiK = v => v === 1 || v === 4 || v === 5 || v === 6;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const kutuKati = (W, b, e = .02) => { for (let ty = Math.floor((b.y + e) / TS); ty <= Math.floor((b.y + b.h - e) / TS); ty++) for (let tx = Math.floor((b.x + e) / TS); tx <= Math.floor((b.x + b.w - e) / TS); tx++) if (katiK(T(W, tx, ty))) return true; return false; };
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const tusBirak = W => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false; };
const kapiKapali = (W, m) => { for (let y = 3; y < 15; y++) if (T(W, m.gc, y) !== 4) return false; return true; };
const kapiAcik = (W, m) => { for (let y = 3; y < 15; y++) if (T(W, m.gc, y) !== 0) return false; return true; };

function senaryo(ad, f) {
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}

// her adımdan sonra K-016 denetimi: mod kapalı, Lora sırtta değilken katı karoya (ızgara dahil) değmez
let gomulme = null, ipTepe = 1e9;
function ad1(W) {
  adim(W);
  const K = W.Kr;
  if (W.L && W.L.m3 && !W.S.lc && !K.carried && W.S.mode !== 'title' && kutuKati(W, K) && gomulme) gomulme.push(`Lora katı karoda (x ${K.x.toFixed(1)}, y ${K.y.toFixed(1)}, mod ${W.S.mode})`);
  // modda Lora yalnız zeminde sürünür: zemin hizasından ayrılmaz, kablo gerilimi yok
  // modda kablo noktaları kapı karosuna girmez (ip çarpışması ızgarayı geçer, kablo borunun ve kapının üstüne çıkmaz)
  if (W.S.lc && gomulme && W.rope) { for (const p of W.rope) { if (T(W, Math.floor(p.x / TS), Math.floor(p.y / TS)) === 4) { gomulme.push(`modda kablo noktası kapı karosunda (x ${p.x.toFixed(0)}, y ${p.y.toFixed(0)})`); break; } } ipTepe = Math.min(ipTepe, ...W.rope.map(p => p.y)); }
  if (W.S.lc && gomulme && (Math.abs(K.y + K.h - ZEMIN) > .5 || K.ten > 0)) gomulme.push(`modda Lora zemin hizasında değil ya da kablo gerili (y ${K.y.toFixed(1)}, ten ${(K.ten || 0).toFixed(1)})`);
}
const adimK = (W, n = 1) => { for (let i = 0; i < n; i++) ad1(W); };
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); ad1(W); } return kosul() ? sinir : -1; }

// 2. bölüm, kanal odası; düşmanlar silinir, arenalar bitmiş sayılır (kapıları açık)
function yeni(tohum = 1) {
  const y = oyunuYukle({ dosya: DOSYA, tohum });
  const W = y.W;
  if (W.K1) W.K1.ctlSet(0); // belgedeki ipucu metni Klasik şemanın metni (K-025); yeni şemadaki hâlini sema.mjs sınar
  bolumBaslat(W, 2);
  const hn = W.L.hints.find(h => h.id === 'showduct');
  if (!hn) throw new Error('2. bölümde kanal odası yok (showduct ipucu kaydı yok)');
  const m = W.L.m3;
  if (!m) throw new Error('L.m3 yok');
  W.E.length = 0;
  for (const a of W.L.arenas) a.done = true;
  W.S.cardT = 0;
  gomulme = [];
  return { ...y, m, c0: hn.x / TS, x0: hn.x, x1: hn.x + GEN * TS, hn };
}
// Liam zeminde px'te, Lora onun dx ötesinde, ikisi de durgun
function yerlestir(W, px, kdx = -8, ayak = ZEMIN) {
  const { P, Kr } = W;
  P.x = px; P.y = ayak - P.h - .01; P.vx = P.vy = 0; P.face = 1; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null; P.pull = null; P.pullBuf = 0; P.atk = null; P.combo = 0; P.comboT = 0; P.hurtT = 0; P.wallLock = 0; P.jumpBuf = 0; P.qBuf = 0; P.wBuf = 0; P.dashT = 0; P.spinT = 0; P.harvT = 0; P.inv = 0;
  Kr.x = px + kdx; Kr.y = ayak - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null; Kr.stuck = 0;
  P.carry = false; W.S.hitstop = 0; tusBirak(W);
  // ışınlamadan sonra kablo noktalarını iki uç arasına diz (yoksa eski konumdan savrulur; ölçüm yanılır)
  if (W.rope) W.rope.forEach((p, i, r) => { const t = i / (r.length - 1); p.x = p.px = cen(Kr).x + (cen(P).x - cen(Kr).x) * t; p.y = p.py = cen(Kr).y + (cen(P).y - cen(Kr).y) * t; });
  adimK(W, 3); W.S.hitstop = 0;
}
// Lora sırtta, Liam kanal ağzının hemen solunda; S ile moda girer
function moda(y) {
  const W = y.W, m = y.m;
  yerlestir(W, m.mx - 100, -6); // ağız bölgesinin dışında sırta al, sonra ağza yürü
  for (let i = 0; i < 4 && !W.P.carry; i++) { W.pressed.KeyS = true; adimK(W); }
  if (!W.P.carry) throw new Error('kurulum: Lora sırta alınamadı');
  bekle(W, () => cen(W.P).x >= m.mx - 16, 120, () => { W.keys.ArrowRight = true; }); tusBirak(W);
  bekle(W, () => Math.abs(W.P.vx) < 1, 30);
  W.pressed.KeyS = true; adimK(W);
  if (!W.S.lc) throw new Error(`kurulum: S moda geçirmedi (Liam orta ${(cen(W.P).x - m.mx).toFixed(1)} px, ağız ${m.mx})`);
  return W;
}
// sağa sürün; vanaya varınca (mod kapanınca) ya da sınırda durur; kare sayısı
function surun(W, sinir = 900, her) {
  let n = 0;
  for (; n < sinir && W.S.lc; n++) { W.keys.ArrowRight = her ? her(n) : true; ad1(W); }
  W.keys.ArrowRight = false;
  return W.S.lc ? -1 : n;
}
const agizda = (W, m) => Math.abs(W.Kr.x - (m.mx - W.Kr.w - .5)) < .01 && Math.abs(W.Kr.y + W.Kr.h - ZEMIN) < .01;
const gomSonuc = () => gomulme.length ? [`${gomulme.length} karede ${gomulme[0]}`] : [];

// ---------- oda ----------
senaryo('oda: 2. bölümde, çatal ve arenadan sonra, aynalanmaz, ipucu belgedeki metin, afişsiz; kapı tavana kadar', () => {
  const o = [];
  for (const t of [1, 2, 3]) {
    const y = yeni(t), W = y.W, m = y.m, fk = W.L.hints.find(h => h.id === 'showfork');
    if (!fk || !(fk.x < y.x0)) o.push(`tohum ${t}: kanal odası çatal odasından sonra değil`);
    if (y.hn.msg !== METIN) o.push(`tohum ${t}: ipucu metni farklı: "${y.hn.msg}"`);
    if (y.hn.ban) o.push(`tohum ${t}: ipucunda afiş var`);
    if (!(m.mx > y.x0 && m.mx < m.vx && m.gc * TS > m.mx && m.gc * TS < m.vx && m.vx < y.x1)) o.push(`tohum ${t}: ağız/kapı/vana sırası beklenen değil (aynalanmış olabilir): ${JSON.stringify(m)}`);
    for (let r = 0; r < 17; r++) if (!katiK(T(W, m.gc, r))) o.push(`tohum ${t}: kapı sütununda satır ${r} boş (karo ${T(W, m.gc, r)})`);
    if (T(W, m.gc, -1) !== 1) o.push(`tohum ${t}: kapının üstü (satır -1) kapalı değil`);
    if (!kapiKapali(W, m)) o.push(`tohum ${t}: kapı (karo 4) kapalı yüklenmedi`);
    if (t === 1) bilgi.push(`oda: sütun ${y.c0}..${y.c0 + GEN - 1}; ağız sütun ${m.mx / TS - y.c0}, kapı sütun ${m.gc - y.c0}, vana sütun ${((m.vx - 8) / TS) - y.c0}; ağızdan vanaya ${m.vx - m.mx} px`);
  }
  const y = yeni(), W = y.W; yerlestir(W, y.x0 - 100); bekle(W, () => W.P.x > y.x0 + 10, 240, () => { W.keys.ArrowRight = true; }); tusBirak(W);
  if (!W.S.said.showduct) o.push('odaya girince ipucu söylenmedi');
  const q = [W.S.say && W.S.say.text, ...(W.S.sayQ || []).map(s => s && (s.text || s))];
  if (!q.some(s => s === METIN)) o.push('söylenen ya da sıradaki metinlerde ipucu yok');
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});

senaryo('ızgara (karo 6) yalnız 2. bölümün kanal odasında; 1, 3, 4, 5. bölümlerde L.m3 yok', () => {
  const o = [];
  for (const t of [1, 2]) {
    const y = oyunuYukle({ dosya: DOSYA, tohum: t }), W = y.W;
    for (let st = 1; st <= 5; st++) {
      bolumBaslat(W, st);
      const L = W.L, hn = L.hints.find(h => h.id === 'showduct');
      let n6 = 0, dis = 0;
      for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) if (L.t[r * L.cols + c] === 6) { n6++; if (!hn || c < hn.x / TS || c >= hn.x / TS + GEN) dis++; }
      if (st === 2 ? !(n6 > 0 && dis === 0 && L.m3) : (n6 || L.m3 || hn)) o.push(`tohum ${t} bölüm ${st}: ızgara ${n6} karo (${dis} oda dışında), L.m3 ${!!L.m3}`);
    }
    if (y.hatalar.length) o.push(`tohum ${t}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o };
});

// ---------- moda giriş ----------
senaryo('giriş: Lora sırtta, Liam ağızda S → mod; Lora ağızda, sırttan iner', () => {
  const y = yeni(), W = moda(y), o = [];
  if (W.P.carry || W.Kr.carried) o.push('mod açıldı ama Lora hâlâ sırtta');
  if (!agizda(W, y.m)) o.push(`Lora ağızda değil (x ${W.Kr.x.toFixed(1)}, ağız ${y.m.mx})`);
  if (W.Kr.thrown) o.push('S Lora\'yı fırlattı');
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});
senaryo('giriş: Lora yerde, ağız bölgesinde; Liam uzakta durur, S → mod', () => {
  const y = yeni(), W = y.W, m = y.m, o = [];
  yerlestir(W, m.mx - 90, 60); // Lora ağzın 30 px solunda, Liam 90 px geride
  W.pressed.KeyS = true; adimK(W);
  if (!W.S.lc) o.push(`mod açılmadı (Lora orta ${(cen(W.Kr).x - m.mx).toFixed(1)} px)`);
  if (W.P.carry) o.push('S Lora\'yı sırta aldı');
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});
senaryo('giriş yok: bölge dışında S normal çalışır (sırta alma, fırlatma); havadayken ve kapı açıkken mod yok', () => {
  const y = yeni(), W = y.W, m = y.m, o = [];
  yerlestir(W, m.mx - 140, 4);
  W.pressed.KeyS = true; adimK(W);
  if (W.S.lc) o.push('bölge dışında yerdeki Lora ile mod açıldı');
  if (!W.P.carry) o.push('bölge dışında S sırta almadı');
  adimK(W, 4); W.pressed.KeyS = true; adimK(W);
  if (W.S.lc) o.push('bölge dışında sırttan mod açıldı');
  if (!W.Kr.thrown) o.push('bölge dışında S fırlatmadı');
  // havada
  yerlestir(W, m.mx - 100, -6); W.pressed.KeyS = true; adimK(W);
  bekle(W, () => cen(W.P).x >= m.mx - 16, 120, () => { W.keys.ArrowRight = true; }); tusBirak(W);
  W.pressed.ArrowUp = true; adimK(W, 3); if (W.P.onGround) o.push('kurulum: Liam zıplamadı'); W.pressed.KeyS = true; adimK(W);
  if (W.S.lc) o.push('Liam havadayken mod açıldı (Lora sırtta)');
  yerlestir(W, m.mx - 90, 60); W.pressed.ArrowUp = true; adimK(W, 4); if (W.P.onGround) o.push('kurulum: Liam zıplamadı');
  W.pressed.KeyS = true; adimK(W);
  if (W.S.lc) o.push('Liam havadayken mod açıldı (Lora yerde, ağızda)');
  // Liam ızgara bloğunun üstünde durur, Lora ağızda yerde: S moda girmez
  yerlestir(W, m.mx + 20, 0, 15 * TS); W.Kr.x = m.mx - W.Kr.w - 2; W.Kr.y = ZEMIN - W.Kr.h - .01; adimK(W, 3);
  if (!(W.P.onGround && Math.abs(W.P.y + W.P.h - 15 * TS) < 1)) o.push('kurulum: Liam borunun üstünde durmuyor');
  W.pressed.KeyS = true; adimK(W);
  if (W.S.lc) o.push('Liam borunun üstündeyken (zeminde değil) mod açıldı');
  // kapı açıkken
  const y2 = yeni(), W2 = moda(y2); surun(W2);
  if (!y2.m.open) o.push('kurulum: vana açılmadı');
  yerlestir(W2, y2.m.mx - 20, -6); W2.pressed.KeyS = true; adimK(W2); adimK(W2, 4); W2.pressed.KeyS = true; adimK(W2);
  if (W2.S.lc) o.push('kapı açıkken yeniden mod açıldı');
  return { hatalar: [...y.hatalar, ...y2.hatalar], sorun: [...o, ...gomSonuc()] };
});

// ---------- sürünme ----------
senaryo('sürünme: ← → ile kanal boyunca, sürünme pozu hızında; ↑ zıplatmaz; kamera Lora\'yı izler; kablo askıda', () => {
  const y = yeni(), W = moda(y), m = y.m, K = W.Kr, P = W.P, o = [];
  W.S.lc.sp = 1; // bu senaryoda düşman gelmesin
  const px0 = P.x, x0 = K.x, ph0 = K.crawlPh || 0;
  W.keys.ArrowRight = true; adimK(W, 60); W.keys.ArrowRight = false;
  const v = (K.x - x0); // px/sn
  if (!(v > 20 && v < 55)) o.push(`1 sn'de ${v.toFixed(1)} px süründü (20-55 bekleniyordu; 55 üstü sürünme pozu değil)`);
  if (!((K.crawlPh || 0) > ph0)) o.push('sürünme evresi (crawlPh) ilerlemedi');
  if (!(K.x + K.w > m.mx + 4)) o.push('Lora kanala girmedi (ızgara geçilmedi)');
  const yk = K.y; W.pressed.ArrowUp = true; W.keys.ArrowUp = true; adimK(W, 20); W.keys.ArrowUp = false;
  if (Math.abs(K.y - yk) > .01) o.push(`↑ Lora'yı oynattı (y ${yk.toFixed(1)} → ${K.y.toFixed(1)})`);
  const xs = K.x; W.keys.ArrowLeft = true; adimK(W, 20); W.keys.ArrowLeft = false;
  if (!(K.x < xs - 5)) o.push('← ile geri sürünmedi');
  ipTepe = 1e9; W.keys.ArrowRight = true; adimK(W, 150); W.keys.ArrowRight = false;
  if (!W.rope) o.push('kurulum: kosum rope açmıyor');
  else if (ipTepe < 15 * TS - 8) o.push(`modda kablo borunun üstüne çıktı (en yüksek nokta y ${ipTepe.toFixed(0)}, boru üstü ${15 * TS})`);
  bilgi.push(`sürünme: modda kablonun en yüksek noktası y ${ipTepe.toFixed(0)} (boru üstü ${15 * TS}, zemin ${ZEMIN}); Lora ağızdan ${(K.x - (m.mx - K.w - .5)).toFixed(0)} px ötede`);
  const kc = cen(K).x, pc = cen(P).x, cc = W.cam.x + 240;
  if (!(cc > pc + (kc - pc) * .4 && cc < kc + 20)) o.push(`kamera Lora'yı izlemiyor (kamera ortası ${cc.toFixed(0)}, Liam ${pc.toFixed(0)}, Lora ${kc.toFixed(0)})`);
  if (!(kc - pc > W.P.cableLen + 10)) o.push(`kablo boyu askıda değil gibi: Lora Liam'dan ${(kc - pc).toFixed(0)} px ötede (kablo ${W.P.cableLen})`);
  if (Math.abs(P.x - px0) > .01 || W.Kr.yank > 0) o.push(`kablo Liam ya da Lora'yı çekti (Liam x farkı ${(P.x - px0).toFixed(2)}, yank ${W.Kr.yank})`);
  W.draw();
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});

// ---------- vana ----------
senaryo('vana: kapı kalıcı açılır, kontrol noktasına yazılır, mod kapanır, Lora ağızda; Liam kapıdan geçer', () => {
  const y = yeni(), W = moda(y), m = y.m, o = [];
  const ck0 = W.S.ck && W.S.ck.m3;
  const n = surun(W);
  if (n < 0) return { hatalar: y.hatalar, sorun: ['15 sn içinde vanaya varılmadı'] };
  if (ck0) o.push('kurulum: kontrol noktasında kapı baştan açık');
  if (!m.open || !kapiAcik(W, m)) o.push(`kapı açılmadı (open ${m.open})`);
  if (!(W.S.ck && W.S.ck.m3)) o.push('kontrol noktasına kapının açıldığı yazılmadı');
  if (!agizda(W, m)) o.push(`mod bitince Lora ağızda değil (x ${W.Kr.x.toFixed(1)})`);
  if (W.S.lc) o.push('mod kapanmadı');
  W.E.length = 0; for (let i = 0; i < 300; i++) { doldur(W); ad1(W); }
  if (!kapiAcik(W, m)) o.push('kapı 5 sn sonra yeniden kapandı');
  // Liam geçer: sağa yürü, zıpla (modda gelen düşmanlar silinir; geçiş sınanıyor)
  const P = W.P; let k = 0;
  for (; k < 10 * 60 && P.x < m.vx + 40; k++) { doldur(W); W.keys.ArrowRight = true; if (k % 30 === 0) W.pressed.ArrowUp = true; W.keys.ArrowUp = k % 30 < 15; ad1(W); }
  tusBirak(W);
  if (P.x < m.vx + 40) o.push(`Liam 10 sn içinde açık kapıdan geçemedi (x ${(P.x - m.mx).toFixed(0)} px, ağıza göre)`);
  else bilgi.push(`vana: ${(n / 60).toFixed(2)} sn sürünme; açık kapıdan geçiş ${(k / 60).toFixed(1)} sn`);
  W.draw();
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});
// G-091: kanal bitince Lora eski konumundan Liam'ın yanına çizimde kayar; yalnız çizim ofseti, 0,4 sn sonra 0; draw Math.random tüketmez
senaryo('G-091: kanal bitişinde çizim ofseti var, 0,4 sn sonra 0; kayış sırasında draw RNG tüketmez', () => {
  const y = yeni(), W = moda(y), o = [], lcOff = W.M3.lcOff;
  if (typeof lcOff !== 'function') return { hatalar: y.hatalar, sorun: ['lcOff yok'] };
  if (surun(W) < 0) return { hatalar: y.hatalar, sorun: ['15 sn içinde vanaya varılmadı'] };
  const o0 = lcOff();
  if (!o0 || !(Math.hypot(o0.x, o0.y) > 20)) o.push(`kanal bitişinde ofset yok (${o0 ? Math.hypot(o0.x, o0.y).toFixed(1) : 'null'} px)`);
  // oyunun öbür çizim kodu zaten Math.random tüketiyor; denetlenen: kayış efekti çağrı sayısını değiştirmez (aynı karede efektli ve efektsiz draw, sabit RNG ile)
  vm.runInContext('globalThis.__rn=0;globalThis.__rr=Math.random;Math.random=()=>{globalThis.__rn++;return .5}', y.sb);
  const say = () => { const n0 = vm.runInContext('__rn', y.sb); W.draw(); return vm.runInContext('__rn', y.sb) - n0; };
  W.draw(); W.draw(); // ilk çizimler önbellek dokuları üretir
  let fark = 0, kare = 0;
  for (let k = 0; k < 24; k++) { vm.runInContext('Math.random=globalThis.__rr', y.sb); ad1(W); vm.runInContext('Math.random=()=>{globalThis.__rn++;return .5}', y.sb); if (!lcOff()) continue; kare++; const fx = W.Kr._lcFx; const a = say(); W.Kr._lcFx = null; const b = say(); W.Kr._lcFx = fx; fark += a - b; }
  vm.runInContext('Math.random=globalThis.__rr', y.sb);
  if (!kare) o.push('kayış karesi yok');
  if (fark) o.push(`kayış efekti draw'da ${fark} ek Math.random çağrısı yaptı`);
  const o1 = lcOff();
  if (o1) o.push(`0,4 sn sonra ofset sürüyor (${Math.hypot(o1.x, o1.y).toFixed(1)} px)`);
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});
// G-041: modda ← Lora'yı ağızdaki başlangıç konumunun soluna geçirmez (önceden arena ve çatal odalarına kadar sürünüyordu)
senaryo('G-041: 10 sn ← basılı → Lora ağızda, hasar 0; sonra sağa sürünme ve vana süresi değişmez (7,12 sn; G-053 öncesi 4,43)', () => {
  const y = yeni(), W = moda(y), m = y.m, K = W.Kr, o = [], x0 = m.mx - K.w - .5, hp0 = K.hp;
  let enSol = 1e9;
  for (let k = 0; k < 600 && W.S.lc; k++) { W.P.en = W.P.maxEn; W.keys.ArrowLeft = true; ad1(W); enSol = Math.min(enSol, K.x); }
  W.keys.ArrowLeft = false;
  if (!W.S.lc) o.push(`10 sn içinde mod kapandı (mod ${W.S.mode})`);
  if (enSol < x0 - .01) o.push(`Lora ağzın soluna geçti (en sol x ${enSol.toFixed(1)}, ağız konumu ${x0.toFixed(1)}; ${(x0 - enSol).toFixed(0)} px)`);
  if (!agizda(W, m)) o.push(`10 sn ← sonunda Lora ağızda değil (x ${K.x.toFixed(1)})`);
  if (K.hp < hp0) o.push(`Lora ${(hp0 - K.hp).toFixed(1)} hasar aldı`);
  if (W.S.lc && Math.abs(K.vx) > .01) o.push(`ağızda kıstırılınca vx ${K.vx.toFixed(1)} (0 bekleniyordu)`);
  // sürünme süresi düşmansız karşılaştırılır (Liam'a gelen vuruşun hitstop'u kare sayısını değiştirir)
  if (W.S.lc) { W.S.lc.sp = 1; W.E.length = 0; }
  const n1 = W.S.lc ? surun(W) : -1;
  // G-053: buhar fazı mod süresine bağlı; karşılaştırma aynı fazdan başlasın diye ağızda aynı kare sayısı (600) beklenir
  const y3 = yeni(), W3 = moda(y3); W3.S.lc.sp = 1; for (let k = 0; k < 600 && W3.S.lc; k++) { W3.P.en = W3.P.maxEn; ad1(W3); } W3.E.length = 0; const nT = surun(W3);
  if (n1 !== nT) o.push(`← sonrası (düşmansız) vana süresi ${(n1 / 60).toFixed(3)} sn, doğrudan düşmansız ${(nT / 60).toFixed(3)} sn`);
  // doğrudan, düşmanlı (vana senaryosuyla aynı kurulum): 7,12 sn (G-053: uzun kanal ve buhar; önceden 4,43)
  const y2 = yeni(), W2 = moda(y2), n0 = surun(W2);
  if (n0 < 0 || Math.abs(n0 / 60 - 7.12) > .005) o.push(`vana süresi ${(n0 / 60).toFixed(3)} sn (7,12 bekleniyordu)`);
  bilgi.push(`G-041: 10 sn ←: Lora en sol x ağız konumunun ${(x0 - enSol).toFixed(1)} px solunda, hasar ${(hp0 - K.hp).toFixed(1)}; ardından düşmansız vana ${(n1 / 60).toFixed(2)} sn (doğrudan düşmansız ${(nT / 60).toFixed(2)}, düşmanlı ${(n0 / 60).toFixed(2)} sn)`);
  return { hatalar: [...y.hatalar, ...y2.hatalar, ...y3.hatalar], sorun: [...o, ...gomSonuc()] };
});
senaryo('modsuz vana açılmaz: Lora modsuz vananın üstüne konsa da kapı kapalı kalır', () => {
  const y = yeni(), W = y.W, m = y.m, o = [];
  yerlestir(W, m.mx - 20, -6);
  const K = W.Kr; K.x = m.vx - K.w / 2 + 2; K.y = 15 * TS - K.h - .01; K.vx = K.vy = 0; // vananın hizasında, borunun üstünde
  W.keys.ArrowRight = true; adimK(W, 60); W.keys.ArrowRight = false;
  if (m.open || !kapiKapali(W, m)) o.push('modsuz Lora vanayı açtı');
  if (W.S.ck.m3) o.push('kontrol noktasına yazıldı');
  return { hatalar: y.hatalar, sorun: o }; // Lora kapının ötesine elle kondu; gömülme denetimi bu senaryoda anlamsız
});

// ---------- vazgeçme ----------
senaryo('vazgeçme: Boşluk modu bitirir, Lora ağızda, kapı kapalı; yeniden denenir; düşmanlar birikmez', () => {
  const y = yeni(), W = moda(y), m = y.m, o = [];
  W.keys.ArrowRight = true; adimK(W, 100); W.keys.ArrowRight = false;
  const say = () => W.E.filter(e => e.alive && e.m3).length, s1 = say();
  if (!s1) o.push('kurulum: 1,7 sn içinde düşman gelmedi');
  W.pressed.Space = true; adimK(W);
  if (W.S.lc) o.push('Boşluk modu bitirmedi');
  if (!agizda(W, m)) o.push(`vazgeçince Lora ağızda değil (x ${W.Kr.x.toFixed(1)})`);
  if (m.open || !kapiKapali(W, m)) o.push('vazgeçince kapı açıldı');
  if (W.S.ck.m3) o.push('vazgeçince kontrol noktasına yazıldı');
  // yeniden: Liam ağızda, Lora yanında; düşmanlar canlı
  adimK(W, 10);
  W.P.x = m.mx - 20; W.P.vx = 0; W.Kr.x = m.mx - W.Kr.w - 2; adimK(W, 2);
  W.pressed.KeyS = true; adimK(W);
  if (!W.S.lc) o.push(`yeniden denemede mod açılmadı (carry ${W.P.carry})`);
  W.keys.ArrowRight = true; adimK(W, 100); const s2 = say();
  if (s2 > 2 || s2 < s1) o.push(`yeniden denemede düşman sayısı ${s1} → ${s2}`);
  bilgi.push(`vazgeçip yeniden deneme: ilk denemede ${s1} düşman, yeniden denemede canlı ${s2} (canlı kalanlar sayılır, yeni gelen ${Math.max(0, s2 - s1)})`);
  const n = surun(W);
  if (n < 0 || !m.open) o.push('yeniden denemede vanaya varılmadı');
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});

// ---------- modda Liam'ın tuşları ----------
// G-084: modda Liam yerinde durur ama saldırır (Q yakın, W ateş); atılım, zıplama ve Lora eylemleri kapalı. İki şema.
for (const sema of [0, 1]) senaryo(`modda Liam\'ın öbür tuşları (E, R, A, S, ↑, ↓) hiçbir şey yapmaz; ← → Liam\'ı oynatmaz (${sema ? 'yeni şema' : 'Klasik'})`, () => {
  const y = yeni(), W = moda(y), P = W.P, K = W.Kr, o = [];
  if (W.K1) W.K1.ctlSet(sema);
  W.S.lc.sp = 1; P.unl = [1, 1, 1, 1, 1, 1, 1];
  W.E.push(W.mkEnemy('walker', P.x + 60, ZEMIN, false)); W.E[0].awake = false; W.E[0].crouch = true; // A için hedef (Liam'ı görmesin diye uyuyor; uyanırsa da 60 px ötede)
  for (const tus of ['KeyE', 'KeyR', 'KeyA', 'KeyS', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft']) {
    const x0 = P.x, y0 = P.y, pr0 = W.proj.length, en0 = P.en, cd0 = P.cd.join(',');
    W.pressed[tus] = true; W.keys[tus] = true; adimK(W, 10); W.keys[tus] = false; adimK(W, 5);
    const yap = [];
    if (Math.abs(P.x - x0) > .01 || Math.abs(P.y - y0) > .01) yap.push(`Liam oynadı (${(P.x - x0).toFixed(2)}, ${(P.y - y0).toFixed(2)})`);
    if (P.atk || P.dashT > 0 || P.spinT > 0 || P.harvT > 0 || P.pull || P.hpull) yap.push('Liam saldırı/beceri başlattı');
    if (W.proj.length !== pr0) yap.push('mermi çıktı');
    if (P.carry || K.carried || K.thrown || K.spin) yap.push('Lora sırta alındı/fırlatıldı');
    if (en0 - P.en > 2) yap.push(`enerji ${(en0 - P.en).toFixed(1)} düştü (beceri maliyeti)`);
    if (P.cd.join(',') !== cd0 && P.cd.some(c => c > 0)) yap.push('bekleme süresi başladı');
    if (!W.S.lc) yap.push('mod kapandı');
    if (yap.length) o.push(`${tus}: ${yap.join(', ')}`);
    if (!W.S.lc) break;
  }
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});

// düşman Liam'ın arkasında (ağzın solu, Liam ağza bakar); Klasik ve faresiz yeni şemada yön en yakın düşman, faresi olan yeni şemada fare
for (const [sema, fare] of [[0, false], [1, false], [1, true]]) senaryo(`modda saldırı: Q vurur, W ateş eder, Liam arkasındaki düşmana döner (${sema ? (fare ? 'yeni şema, fare' : 'yeni şema, fare yok') : 'Klasik'})`, () => {
  const y = yeni(), W = moda(y), P = W.P, K = W.Kr, o = [];
  if (W.K1) W.K1.ctlSet(sema);
  W.S.lc.sp = 1; for (let i = W.E.length - 1; i >= 0; i--) W.E.splice(i, 1);
  const dus = dx => { const e = W.mkEnemy('walker', P.x + dx, ZEMIN, false); e.awake = false; e.crouch = true; W.E.push(e); return e; };
  const uzak = dus(160); void uzak; // sağda, daha uzak: yön en yakına (sola) gitmeli
  const nisan = e => { if (!fare) return; const cv = y.sb.document.querySelector('#c'); const sx = cen(e).x - W.cam.x - (W.cam.kx || 0), sy = cen(e).y - W.cam.y - (W.cam.ky || 0); for (const f of y.dinleyiciler.mousemove || []) f({ target: cv, clientX: sx * 2, clientY: sy * 2 }); };
  const y0 = P.y;
  // Q
  let e = dus(-22); P.face = 1; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.en = 100; let hp0 = e.hp;
  nisan(e); W.pressed.KeyQ = true; W.keys.KeyQ = true; adimK(W); W.keys.KeyQ = false;
  if (P.face !== -1) o.push(`Q: Liam düşmana dönmedi (yön ${P.face})`);
  adimK(W, 20);
  if (!(e.hp < hp0)) o.push(`Q: düşmana hasar yok (can ${hp0} → ${e.hp})`);
  // W
  W.E.splice(W.E.indexOf(e), 1); adimK(W, 30);
  e = dus(-60); P.face = 1; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.en = 100; P.heat = 0; P.overheat = 0; hp0 = e.hp;
  const pr0 = W.proj.length;
  nisan(e); W.pressed.KeyW = true; W.keys.KeyW = true; adimK(W); W.keys.KeyW = false;
  if (!(W.proj.length > pr0)) o.push('W: mermi çıkmadı');
  if (!(P.en < 100 - 2)) o.push(`W: enerji tüketilmedi (${P.en.toFixed(1)})`);
  if (P.face !== -1) o.push(`W: Liam düşmana dönmedi (yön ${P.face})`);
  adimK(W, 30);
  if (!(e.hp < hp0)) o.push(`W: mermi düşmana değmedi (can ${hp0} → ${e.hp})`);
  if (Math.abs(P.y - y0) > .01 || !P.onGround) o.push('Liam zıpladı');
  if (P.dashT > 0 || P.carry || K.carried || K.thrown || K.spin) o.push('atılım ya da Lora eylemi başladı');
  if (!W.S.lc) o.push('mod kapandı');
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});

senaryo('S ile aynı karede basılan tuşlar (Q, W, E, R, A, Boşluk, ↑) modda çalışmaz (sırttan ve yerden giriş)', () => {
  const o = [], hat = [];
  for (const yol of ['sırt', 'yer']) for (const tus of ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyA', 'Space', 'ArrowUp']) {
    const y = yeni(), W = y.W, m = y.m, P = W.P, K = W.Kr;
    if (yol === 'sırt') { yerlestir(W, m.mx - 100, -6); W.pressed.KeyS = true; adimK(W); if (!P.carry) { o.push(`${yol} ${tus}: kurulum: sırta alınamadı`); continue; } bekle(W, () => cen(P).x >= m.mx - 16, 120, () => { W.keys.ArrowRight = true; }); tusBirak(W); bekle(W, () => Math.abs(P.vx) < 1, 30); }
    else yerlestir(W, m.mx - 40, 24);
    P.unl = [1, 1, 1, 1, 1, 1, 1]; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.en = 100;
    const e = W.mkEnemy('walker', P.x - 40, ZEMIN, false); e.crouch = true; W.E.push(e); const hp0 = e.hp, x0 = P.x;
    W.pressed.KeyS = true; W.pressed[tus] = true; adimK(W);
    if (!W.S.lc) { o.push(`${yol} ${tus}: kurulum: mod açılmadı`); continue; }
    W.S.lc.sp = 1;
    const yap = new Set();
    for (let k = 0; k < 60; k++) { if (P.dashT > 0) yap.add('atılma'); if (K.spin || P.spinT > 0) yap.add('topaç'); if (P.harvT > 0) yap.add('hasat'); if (P.atk) yap.add('Q'); if (W.proj.length) yap.add('mermi'); if (P.pull || K.pull) yap.add('çekiş'); if (!P.onGround) yap.add('zıplama'); if (e.hp !== hp0) yap.add('düşmana hasar'); adimK(W); }
    if (Math.abs(P.x - x0) > 1) yap.add(`Liam ${(P.x - x0).toFixed(1)} px oynadı`);
    if (!W.S.lc) yap.add('mod kapandı');
    if (yap.size) o.push(`${yol} giriş + ${tus}: ${[...yap].join(', ')}`);
    hat.push(...y.hatalar); if (gomulme.length) o.push(...gomSonuc());
  }
  return { hatalar: hat, sorun: o };
});

// ---------- duraklatma, odak ----------
senaryo('duraklatma (Esc) ve odak kaybı: mod donar, sürdürülünce devam eder, bozulmaz', () => {
  const y = yeni(), W = moda(y), K = W.Kr, P = W.P, o = [], TUS = { preventDefault() {}, repeat: false };
  W.keys.ArrowRight = true; adimK(W, 30);
  W.onKey('Escape', TUS);
  if (!W.S.paused) o.push('Esc duraklatmadı');
  const x = K.x, t = W.S.lc && W.S.lc.t, en = P.en, cx = W.cam.x;
  adimK(W, 60);
  if (K.x !== x || (W.S.lc && W.S.lc.t) !== t || P.en !== en) o.push(`duraklatmada mod ilerledi (Lora ${(K.x - x).toFixed(2)} px, süre ${t} → ${W.S.lc && W.S.lc.t})`);
  if (!W.S.lc) o.push('duraklatmada mod kapandı');
  W.onKey('Escape', TUS); adimK(W, 30);
  if (!(K.x > x + 5)) o.push('sürdürülünce Lora ilerlemedi');
  // odak kaybı
  for (const f of y.dinleyiciler.blur || []) f();
  if (!W.S.paused) o.push('odak kaybı duraklatmadı');
  if (W.keys.ArrowRight) o.push('odak kaybında tuşlar bırakılmadı');
  if (!W.S.lc) o.push('odak kaybında mod bozuldu');
  W.onKey('Escape', TUS); const x2 = K.x; W.keys.ArrowRight = true; adimK(W, 30); W.keys.ArrowRight = false;
  if (!(K.x > x2 + 5) || !W.S.lc) o.push('odak kaybından sonra mod sürmedi');
  void cx;
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});

// ---------- ölüm, restart ----------
senaryo('Liam ölümü modda: mod kapanır, Lora ağızda; kontrol noktasından dönüşte bulmaca sıfırdan', () => {
  const y = yeni(), W = moda(y), m = y.m, o = [];
  W.keys.ArrowRight = true; adimK(W, 60); W.keys.ArrowRight = false;
  W.P.en = 3; W.P.inv = 0;
  const n = bekle(W, () => W.S.mode === 'dead', 600);
  if (n < 0) o.push('enerji 3 iken 10 sn içinde ölmedi');
  if (W.S.lc) o.push('ölünce mod kapanmadı');
  if (!agizda(W, m)) o.push(`ölünce Lora ağızda değil (x ${W.Kr.x.toFixed(1)})`);
  adimK(W, 30); W.draw(); W.restart(); adimK(W, 2);
  const m2 = W.L.m3;
  if (W.S.mode !== 'play') o.push(`restart sonrası mod ${W.S.mode}`);
  if (W.S.lc) o.push('restart sonrası S.lc kaldı');
  if (!m2 || m2.open || !kapiKapali(W, m2)) o.push('restart sonrası kapı kapalı değil');
  if (W.P.x > m2.mx - 400) o.push('restart Liam\'ı bölüm başına almadı');
  for (const s of [W.S.ck.P, W.S.ck.K]) if (/"lc"|"m3"/.test(s)) o.push('kontrol noktası P/K kaydında mod alanı var');
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});
senaryo('vana açıldıktan sonra ölüm: kontrol noktasından dönüşte kapı açık kalır', () => {
  const y = yeni(), W = moda(y), o = [];
  surun(W);
  if (!y.m.open) return { hatalar: y.hatalar, sorun: ['kurulum: vana açılmadı'] };
  W.gameOver('test', 'test'); adimK(W, 10); W.restart(); adimK(W, 2);
  const m2 = W.L.m3;
  if (!m2.open || !kapiAcik(W, m2)) o.push('restart sonrası kapı kapalı');
  if (W.S.lc) o.push('S.lc kaldı');
  // ikinci ölüm de açık tutar; bölüm geçişi kaydı siler
  W.gameOver('test', 'test'); W.restart(); adimK(W, 2);
  if (!W.L.m3.open) o.push('ikinci restart sonrası kapı kapalı');
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});
senaryo('Lora ölümü modda: mevcut kural (oyun biter), mod kapanır, Lora ağızda', () => {
  const y = yeni(), W = moda(y), m = y.m, o = [];
  W.keys.ArrowRight = true; adimK(W, 40); W.keys.ArrowRight = false;
  W.Kr.inv = 0; W.hurtLora(W.Kr.hp + 10, W.Kr.x);
  if (W.S.mode !== 'dead') o.push(`Lora'nın canı bitince oyun bitmedi (mod ${W.S.mode})`);
  if (W.S.lc) o.push('mod kapanmadı');
  if (!agizda(W, m)) o.push('Lora ağızda değil');
  adimK(W, 30); W.restart(); adimK(W, 2);
  if (W.S.lc || W.L.m3.open) o.push('restart sonrası bulmaca sıfırlanmadı');
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});
senaryo('restart boss yolu (S.bck): kapı açık kalır, mod kaydedilmez; loadStage ve bölüm geçişi modu temizler', () => {
  const y = yeni(), W = moda(y), o = [];
  surun(W);
  if (!y.m.open) return { hatalar: y.hatalar, sorun: ['kurulum: vana açılmadı'] };
  const a = W.L.bossA;
  W.E.length = 0; W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - .01; W.Kr.x = a.x0 + 180; W.Kr.y = a.y - W.Kr.h - .01; W.P.vx = W.P.vy = 0;
  const n = bekle(W, () => W.inBossFight() && W.S.boss, 120, () => doldur(W));
  if (n < 0) return { hatalar: y.hatalar, sorun: ['kurulum: boss tetiklenmedi'] };
  if (/"lc"/.test(W.S.bck.P + W.S.bck.K)) o.push('S.bck kaydında mod alanı var');
  W.gameOver('test', 'test'); adimK(W, 10); W.restart(); adimK(W, 2);
  if (W.S.mode !== 'play') o.push(`boss restart sonrası mod ${W.S.mode}`);
  if (!W.L.m3.open || !kapiAcik(W, W.L.m3)) o.push('boss restart sonrası kapı kapalı');
  if (W.S.lc) o.push('S.lc kaldı');
  // loadStage modu temizler, kontrol noktası kaydını izler
  const y2 = yeni(), W2 = moda(y2); W2.keys.ArrowRight = true; adimK(W2, 30); W2.keys.ArrowRight = false;
  W2.loadStage(); adimK(W2, 2);
  if (W2.S.lc) o.push('loadStage sonrası S.lc kaldı');
  if (W2.L.m3.open) o.push('loadStage sonrası kapı açık (kayıt yokken)');
  if (kutuKati(W2, W2.Kr)) o.push('loadStage sonrası Lora katı karoda');
  // bölüm geçişi: 3. bölümde mod ve kanal yok, kayıt yenilenir
  const y3 = yeni(), W3 = moda(y3); surun(W3); W3.nextStage(); adimK(W3, 2);
  if (W3.S.lc || W3.L.m3 || (W3.S.ck && W3.S.ck.m3)) o.push('bölüm geçişinden sonra mod/kanal/kayıt kaldı');
  return { hatalar: [...y.hatalar, ...y2.hatalar, ...y3.hatalar], sorun: [...o, ...gomSonuc()] };
});

// ---------- kapının modsuz geçilemezliği ----------
// her karede Liam ve (sırtta değilken) Lora kapı sütununun solunda kalmalı; kapı kapalı kalmalı
// gerek: senaryoda en az bir kez görülmesi gereken hareketler (görülmezse kurulum hatası)
const IZ = { spin: W => !!W.Kr.spin, boost: W => !!(W.Kr.thrown && W.Kr.thrown.boost), thrown: W => !!W.Kr.thrown, yank: W => W.Kr.yank > 0, pull: W => !!W.Kr.pull, air2: W => W.P.airJumps >= 2, wall: W => W.P.wallLock > .1, q: W => !!W.P.atk, atis: W => W.P.throwT > .2 };
function gecilmez(ad, kur, sure, tus, gerek) {
  senaryo(`kapı modsuz geçilmez: ${ad}`, () => {
    const y = yeni(), W = y.W, m = y.m, o = [], sinir = m.gc * TS;
    kur(W, m);
    let enP = -1e9, enK = -1e9, tepe = 1e9; const gor = {};
    for (let k = 0; k < sure; k++) {
      doldur(W); tus(W, k); ad1(W);
      for (const g in IZ) if (IZ[g](W)) gor[g] = (gor[g] || 0) + 1; tepe = Math.min(tepe, W.P.y);
      enP = Math.max(enP, W.P.x + W.P.w); if (!W.Kr.carried) enK = Math.max(enK, W.Kr.x + W.Kr.w);
      if (W.S.lc) { o.push('kurulum: mod açıldı'); break; }
    }
    tusBirak(W);
    if (enP > sinir + .01) o.push(`Liam kapıyı geçti (sağ kenar ${enP.toFixed(1)}, kapı ${sinir})`);
    if (enK > sinir + .01) o.push(`Lora kapıyı geçti (sağ kenar ${enK.toFixed(1)}, kapı ${sinir})`);
    if (m.open || !kapiKapali(W, m)) o.push('kapı açıldı');
    for (const g of gerek) if (!gor[g]) o.push(`kurulum: ${g} hiç görülmedi`);
    bilgi.push(`geçilmez, ${ad}: Liam sağ kenarı en çok kapının ${(sinir - enP).toFixed(1)} px solunda, Lora ${(sinir - enK).toFixed(1)} px; Liam'ın tepesi y ${tepe.toFixed(0)}; görülen (kare): ${Object.entries(gor).map(([a, b]) => a + ' ' + b).join(', ')}`);
    W.draw();
    return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
  });
}
const borudaKapida = (W, m, dx = 14) => yerlestir(W, m.gc * TS - dx, -30, 15 * TS);
gecilmez('Q zinciri + çift zıplama (maxAir 2), sağ basılı', (W, m) => { borudaKapida(W, m); W.P.maxAir = 2; }, 360, (W, k) => {
  W.keys.ArrowRight = true; W.keys.ArrowUp = k % 40 < 30; if (k % 40 === 0 || k % 40 === 12 || k % 40 === 24) W.pressed.ArrowUp = true; if (k % 6 === 3) W.pressed.KeyQ = true; }, ['air2', 'q']);
gecilmez('duvar sekmesi (kapıya ve boruya), maxAir 2', (W, m) => { yerlestir(W, m.mx - 40, -20); W.P.maxAir = 2; }, 420, (W, k) => {
  W.keys.ArrowRight = k % 50 < 40; W.keys.ArrowLeft = k % 50 >= 40; W.keys.ArrowUp = true; if (k % 9 === 0) W.pressed.ArrowUp = true; }, ['wall', 'air2']);
gecilmez('topaç (R) ve topaç fırlatma (S), kapıya doğru', (W, m) => { borudaKapida(W, m, 60); W.Kr.x = W.P.x - 10; W.Kr.y = W.P.y + W.P.h - W.Kr.h; W.P.unl[3] = 1; W.P.en = 100; }, 420, (W, k) => {
  W.keys.ArrowRight = true; const f = k % 140; if (f === 0) { W.P.cd[3] = 0; W.pressed.KeyR = true; } if (f === 30) W.pressed.KeyS = true; if (f === 100) W.pressed.Space = true; }, ['spin', 'atis']);
gecilmez('S fırlatma (sırttan, kapıya doğru; yerden ve zıplarken)', (W, m) => { borudaKapida(W, m, 60); W.Kr.x = W.P.x - 4; W.Kr.y = W.P.y + W.P.h - W.Kr.h; }, 480, (W, k) => {
  const f = k % 120; W.keys.ArrowRight = true; if (f === 0 || f === 4) { W.P.cd[5] = 0; if (!W.P.carry) W.pressed.KeyS = true; } if (f === 20) W.pressed.KeyS = true; if (f === 60 || f === 64) { W.P.cd[5] = 0; if (!W.P.carry) W.pressed.KeyS = true; } if (f === 75) W.pressed.ArrowUp = true; if (f === 82) W.pressed.KeyS = true; W.keys.ArrowUp = f >= 75 && f < 90; }, ['atis', 'thrown']);
gecilmez('kablo savurması ve Lora çekişi (Liam kapıda zıplar, Lora geride; Boşluk)', (W, m) => { borudaKapida(W, m); W.Kr.x = m.mx - 60; W.Kr.y = ZEMIN - W.Kr.h - .01; }, 480, (W, k) => {
  const f = k % 120; W.keys.ArrowRight = f < 60; W.keys.ArrowUp = f < 60 && f % 30 < 20; if (f < 60 && f % 30 === 0) W.pressed.ArrowUp = true; if (f === 80) { W.P.cd[4] = 0; W.pressed.Space = true; } }, ['yank', 'pull']);

senaryo('düşman ızgaradan ve kapıdan geçmez; W mermisi ızgarada söner (bilgi)', () => {
  const y = yeni(), W = y.W, m = y.m, o = [];
  // Liam kapının ötesinde (borunun sonundan sonra), yürüyenler ve koşucular ağzın solunda: Liam'a gitmek isterler
  W.P.x = m.vx + 60; W.P.y = ZEMIN - W.P.h - .01; W.Kr.x = W.P.x - 10; W.Kr.y = ZEMIN - W.Kr.h - .01;
  for (const [k, dx] of [['walker', -30], ['runner', -60], ['walker', -90]]) { const e = W.mkEnemy(k, m.mx + dx, ZEMIN, false); e.awake = true; e.state = 'walk'; W.E.push(e); }
  let en = -1e9, ic = 0;
  for (let k = 0; k < 8 * 60; k++) { doldur(W); ad1(W); for (const e of W.E) { if (!e.alive) continue; en = Math.max(en, e.x + e.w); if (kutuKati(W, e)) ic++; } }
  if (en > m.gc * TS + .01) o.push(`düşman kapıyı geçti (sağ kenar ${en.toFixed(1)})`);
  if (ic) o.push(`${ic} düşman-karede düşman katı karoda (ızgara dahil)`);
  // mermi: Liam ağızda, borunun alt satırına sağa ateş eder
  const y2 = yeni(), W2 = y2.W, m2 = y2.m; yerlestir(W2, m2.mx - 30, -10); W2.P.unl[1] = 1; W2.P.face = 1;
  W2.pressed.KeyW = true; ad1(W2);
  const b = W2.proj.find(p => p.k === 'bolt'); let enB = -1e9;
  for (let k = 0; k < 40 && b && !b.dead; k++) { enB = Math.max(enB, b.x); ad1(W2); }
  bilgi.push(`mermi: W mermisi ${b ? (b.dead || !W2.proj.includes(b) ? `ızgarada söndü (en sağ x ağzın ${(enB - m2.mx).toFixed(0)} px ötesi)` : 'ızgaradan geçti') : 'çıkmadı (kurulum)'}; düşmanların en sağ kenarı kapının ${(m.gc * TS - en).toFixed(1)} px solunda`);
  return { hatalar: [...y.hatalar, ...y2.hatalar], sorun: [...o, ...gomSonuc()] };
});

// ---------- denge ölçümü (bilgi; K-018) ----------
// Liam odanın başından Lora sırtta yürür (enerji yürüyüşün başında verilir), ağızda S; Lora'nın canı yarı.
// Sonuç vanaya varıştaki durum. Kalma koşulu: 70 enerji + durmadan sürünmede ölüm yok ve düşman Liam'a ulaşır (gerilim).
senaryo('denge ölçümü (bilgi): giriş enerjisi 30/50/70 × durmadan / %50 yavaş / 2 sn duraksama; 70 + durmadan: düşman Liam\'a ulaşır', () => {
  const o = [];
  for (const en0 of [30, 50, 70]) for (const [ad, kip] of [['durmadan', n => true], ['%50 yavaş', n => n % 2 === 0], ['2 sn duraksama', n => !(n >= 60 && n < 180)]]) {
    const satir = []; let olum = 0;
    for (const t of [1, 2, 3]) {
      const y = yeni(t), W = y.W, m = y.m, P = W.P, K = W.Kr;
      yerlestir(W, y.x0 + 16, -6); W.pressed.KeyS = true; adimK(W);
      if (!P.carry) { o.push(`kurulum: sırta alınamadı (tohum ${t})`); continue; }
      P.en = en0; K.hp = K.maxHp / 2;
      bekle(W, () => cen(P).x >= m.mx - 16, 600, () => { W.keys.ArrowRight = true; }); tusBirak(W); bekle(W, () => Math.abs(P.vx) < 1, 30);
      const enG = P.en; W.pressed.KeyS = true; adimK(W);
      if (!W.S.lc) { o.push(`kurulum: mod açılmadı (tohum ${t})`); continue; }
      let vur = 0, h0 = 0, n = 0, yak = 1e9;
      for (; n < 30 * 60 && W.S.lc && W.S.mode === 'play'; n++) {
        W.keys.ArrowRight = kip(n); ad1(W); if (P.hurtT > h0 + .1) vur++; h0 = P.hurtT;
        for (const e of W.E) if (e.alive && e.m3) yak = Math.min(yak, Math.abs(cen(e).x - cen(P).x));
      }
      W.keys.ArrowRight = false;
      const ol = W.S.mode === 'dead'; if (ol) olum++;
      satir.push(`t${t} ${ol ? 'ÖLDÜ' : P.en.toFixed(0)}`);
      if (en0 === 70 && ad === 'durmadan') {
        if (ol) o.push(`70 enerji, durmadan: Liam öldü (tohum ${t})`);
        if (!(yak <= 24)) o.push(`70 enerji, durmadan: düşman Liam'a ulaşmadı (en yakın ${yak.toFixed(0)} px, tohum ${t})`);
      }
      if (t === 1 && en0 === 70 && ad === 'durmadan') bilgi.push(`denge ayrıntı, 70 + durmadan, t1: ağızda enerji ${enG.toFixed(0)}, vanaya ${(n / 60).toFixed(2)} sn, ${vur} vuruş, düşmanın Liam'a en yakın orta-orta uzaklığı ${yak.toFixed(0)} px`);
      if (gomulme.length) o.push(...gomSonuc());
      if (y.hatalar.length) o.push(`console.error ${y.hatalar[0].split('\n')[0]}`);
    }
    bilgi.push(`denge, giriş ${en0}, ${ad}: ölüm ${olum}/3; vanada kalan enerji ${satir.join(', ')}`);
  }
  return { hatalar: [], sorun: o };
});

// K-018 denetimi (kalma koşulu): yukarıdaki kurulumla 8 tohum; odaya 50 enerjiyle gelen oyuncu %50 yavaş sürünse de,
// kanalda 2 sn duraksasa da ölmez. (LC.dx 210 iken 50 + %50 yavaşta 8'de 5 ölüm ölçülmüştü.)
senaryo('K-018: giriş 50 enerji, %50 yavaş → ölüm 0; giriş 50, 2 sn duraksama → ölüm 0 (8 tohum)', () => {
  const o = [];
  for (const [ad, kip] of [['%50 yavaş', n => n % 2 === 0], ['2 sn duraksama', n => !(n >= 60 && n < 180)]]) {
    const satir = []; let olum = 0;
    for (let t = 1; t <= 8; t++) {
      const y = yeni(t), W = y.W, m = y.m, P = W.P, K = W.Kr;
      yerlestir(W, y.x0 + 16, -6); W.pressed.KeyS = true; adimK(W);
      if (!P.carry) { o.push(`kurulum: sırta alınamadı (${ad}, tohum ${t})`); continue; }
      P.en = 50; K.hp = K.maxHp / 2;
      bekle(W, () => cen(P).x >= m.mx - 16, 600, () => { W.keys.ArrowRight = true; }); tusBirak(W); bekle(W, () => Math.abs(P.vx) < 1, 30);
      W.pressed.KeyS = true; adimK(W);
      if (!W.S.lc) { o.push(`kurulum: mod açılmadı (${ad}, tohum ${t})`); continue; }
      let n = 0;
      for (; n < 30 * 60 && W.S.lc && W.S.mode === 'play'; n++) { W.keys.ArrowRight = kip(n); ad1(W); }
      W.keys.ArrowRight = false;
      const ol = W.S.mode === 'dead'; if (ol) olum++;
      if (!ol && W.S.lc) o.push(`${ad}, tohum ${t}: 30 sn içinde vanaya varılmadı`);
      satir.push(`t${t} ${ol ? 'ÖLDÜ' : P.en.toFixed(0)}`);
      if (gomulme.length) o.push(...gomSonuc());
      if (y.hatalar.length) o.push(`console.error ${y.hatalar[0].split('\n')[0]}`);
    }
    if (olum) o.push(`giriş 50, ${ad}: ${olum}/8 ölüm (${satir.join(', ')})`);
    bilgi.push(`K-018, giriş 50, ${ad}: ölüm ${olum}/8; vanada kalan enerji ${satir.join(', ')}`);
  }
  return { hatalar: [], sorun: o };
});

// ---------- botlar ----------
senaryo('duman botu kanal odasında: hata ve bozuk sayı yok; kapı kapalıyken takılır (bilgi)', () => {
  const y = yeni(), W = y.W, m = y.m, o = [];
  yerlestir(W, y.x0 + 8, -20);
  let k = 0;
  for (; k < 15 * 60; k++) {
    W.keys.ArrowRight = true;
    if (k % 14 === 0) W.pressed.KeyQ = true; if (k % 47 === 0) W.pressed.ArrowUp = true; if (k % 131 === 0) W.pressed.Space = true;
    if (k % 173 === 0) W.pressed.KeyW = true; if (k % 211 === 0) W.pressed.KeyE = true;
    doldur(W); ad1(W); if (k % 6 === 0) W.draw();
  }
  tusBirak(W);
  const d = durumDenetle(W); if (d.length) o.push(d.join('; '));
  bilgi.push(`duman botu (S'ye basmaz): 15 sn sonra Liam ağza göre ${(W.P.x - m.mx).toFixed(0)} px, kapı ${m.open ? 'açık' : 'kapalı'}; akış kapısı ışınlandığı için kapıdan etkilenmez`);
  return { hatalar: y.hatalar, sorun: [...o, ...gomSonuc()] };
});

for (const b of bilgi) console.log('  bilgi: ' + b);
if (sorunlar.length) { console.error(`KANAL: KALDI (${sorunlar.length} sorun / ${senaryoSayisi} senaryo)`); for (const s of sorunlar) console.error(' - ' + s); process.exit(1); }
console.log(`KANAL: GEÇTİ (${senaryoSayisi} senaryo: oda ve ipucu, ızgaranın yeri, giriş (sırtta, yerde, bölge dışı), sürünme ve kamera, vana ve kalıcılık, modsuz vana, vazgeçme ve yeniden deneme, modda Liam tuşları (iki şema), modda saldırı (Klasik, yeni şema fareli/faresiz), S ile aynı karede tuşlar, duraklatma ve odak, ölüm ve dönüş (kapalı/açık), Lora ölümü, restart boss yolu / loadStage / bölüm geçişi, kapının modsuz geçilemezliği (5 yol), düşman ve mermi, denge ölçümü, duman botu)`);
process.exit(0);
