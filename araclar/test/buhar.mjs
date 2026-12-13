// Buhar kapısı: G-053 (K-020 M5 L3, ajan/TASARIM_YENI_MEKANIK.md). 2. bölüm kanalı ~1,5 kat uzun; içinde iki zamanlamalı
// buhar püskürtücü (L.m3.st, LCB). Döngü: sessiz → uyarı (ızgara titrer, ışık, damla) → açık (sfx.steam). Açık buhara giren
// yönetilen Lora püskürtücünün gerisine (ağız yönüne) itilir ve (G-065) azami canının LCB.dmg oranında hasar alır; vuruşlar
// arası LCB.iv sn dokunulmazlık (bir açık pencerede en çok bir vuruş). Liam etkilenmez (yalnız kanal modu).
// Sınananlar:
//  1. Yapı: kanal uzunluğu eskinin (200 px) 1,4-1,6 katı; iki püskürtücü ağız ile vana arasında, aralarında Lora sığar;
//     fazlar farklı; uyarı tam hızda bir geçiş süresinden uzun (uyarı görülünce girmeyen hiç itilmez); geçiş penceresi var.
//  2. Her püskürtücüde itme: buhar açılınca Lora (sağ basılı da olsa) gerisine itilir, zeminde kalır, tam bir vuruş alır, katı karoya
//     girmez, ağzın soluna geçmez (G-041); her açılışta sfx.steam; her açılıştan önce uyarı en az LCB.w sürer.
//  2b. Dokunulmazlık (G-065): LCB.iv içinde ikinci temas iter ama hasar vermez; LCB.iv sonra yeni pencerede yine vurur.
//  3. Liam etkilenmez: modda buhar açılırken yerinden oynamaz, hasar almaz; mod dışında püskürtücüler çalışmaz (faz -1, ses yok).
//  4. Kilit yok: ağızda 0..T sn bekleyip sağa basan oyuncu (tam, yarı, üçte iki hız) her zaman vanaya varır; en çok 3 itme;
//     uyarıyı gözeten dikkatli bot hiç itilmez. Her iki püskürtücü de en az bir kez iter.
//  5. Vazgeç her an: sürünmenin her evresinde (itilirken dahil) Boşluk (Klasik) ve Q (Fare + WASD) modu o kare bitirir,
//     Lora ağızda, katı karoda değil, kapı kapalı; yeniden girişte buhar durumu sıfırdan.
//  6. Ölüm: kanal ortasında (itilirken) ölüm → kontrol noktası (arena çıkışı) ve bölüm başı dönüşü: S.lc yok, kapı kapalı,
//     püskürtücü fazı -1; yeniden girilince kanal geçilir. G-065: Lora buhar vuruşuyla ölür → kontrol noktası, Lora tam can, geçilir.
//  7. Enerji (K-018 yeniden, LİDER EKİ): gerçekçi akış (oda başından Lora sırtta yürü, ağızda S). Kalma koşulu: 80 enerjiyle
//     aceleci ve dikkatli, 70 enerjiyle dikkatli ölmez (8 tohum); kontrol noktası dönüşünden (enerji max(kayıt,70)) dikkatli ve
//     aceleci kanalı geçer, ölmez. Vanaya varış enerjisi dağılımı bilgi satırı (yavaş botlar dahil; 50 + %50 yavaş kanal.mjs'te).
//     G-065: yarı canla (K-018 kurulumu) giren Lora hiçbir botla buhardan ölmez; dikkatli botlar 0 vuruş alır.
//  8. Çizim (G-067): uyarı evresinde her püskürtücünün ızgarasından yükselen turuncu sütun, karanlık katmandan ve vinyetten
//     (X.drawImage(vig)) SONRA çizilir, ızgaranın üstünde en az 2 karo yükselir; sessiz evrede ve mod dışında çizilmez.
//  9. Vana izi (G-067): vana açılınca vanadan kapıya parlak hat vinyetten sonra çizilir, 2 sn sürer (1,9 sn'de var, 2,05 sn'de yok);
//     kontrol noktasından açık yüklenen kapıda (sessiz açılış) çizilmez.
// Çalıştırma: node araclar/test/buhar.mjs [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const DOSYA = arg('dosya', undefined);
const TS = 16, ZEMIN = 17 * TS, ESKI = 200;
const katiK = v => v === 1 || v === 4 || v === 5 || v === 6;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const kutuKati = (W, b, e = .02) => { for (let ty = Math.floor((b.y + e) / TS); ty <= Math.floor((b.y + b.h - e) / TS); ty++) for (let tx = Math.floor((b.x + e) / TS); tx <= Math.floor((b.x + b.w - e) / TS); tx++) if (katiK(T(W, tx, ty))) return true; return false; };
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const tusBirak = W => { for (const k in W.keys) W.keys[k] = false; for (const k in W.pressed) delete W.pressed[k]; };
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
const kapiKapali = (W, m) => { for (let y = 3; y < 15; y++) if (T(W, m.gc, y) !== 4) return false; return true; };
const agizX = (W, m) => m.mx - W.Kr.w - .5;
const kapiSifirla = (W, m) => { if (!m.open) return; m.open = false; for (let r = 3; r < 17; r++) { const i = r * W.L.cols + m.gc; if (W.L.t[i] === 0) W.L.t[i] = 4; } };
const agizda = (W, m) => Math.abs(W.Kr.x - agizX(W, m)) < .01 && Math.abs(W.Kr.y + W.Kr.h - ZEMIN) < .01;
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); adim(W); } return kosul() ? sinir : -1; }
function senaryo(ad, f) {
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}

// 2. bölüm kanal odası; arenalar bitmiş sayılır (kontrol noktası yazılmaz), düşmanlar silinir. dusmansiz: kanal düşmanı gelmez
function yeni(tohum = 1, dusmansiz = false, arena = false, cizim = null) {
  const y = oyunuYukle({ dosya: DOSYA, tohum, cizim });
  const W = y.W;
  if (W.K1) W.K1.ctlSet(0);
  bolumBaslat(W, 2);
  const m = W.L.m3, M3 = W.M3 || {};
  if (!m) throw new Error('L.m3 yok');
  if (!M3.LCB || !M3.lcPh || !Array.isArray(m.st)) throw new Error('buhar püskürtücü yok (LCB / lcPh / L.m3.st bulunamadı)');
  W.E.length = 0; if (!arena) for (const a of W.L.arenas) a.done = true; W.S.cardT = 0;
  if (dusmansiz) M3.LC.n = 0;
  const hn = W.L.hints.find(h => h.id === 'showduct');
  return { ...y, m, B: M3.LCB, LC: M3.LC, ph: M3.lcPh, x0: hn.x };
}
function yerlestir(W, px, kx) {
  const { P, Kr } = W;
  P.x = px; P.y = ZEMIN - P.h - .01; P.vx = P.vy = 0; P.face = 1; P.atk = null; P.cd = P.cd.map(() => 0); P.pullBuf = P.jumpBuf = P.qBuf = P.wBuf = 0; P.hurtT = 0; P.pull = P.hpull = null; P.carry = false; P.inv = 0; P.dashT = P.spinT = P.harvT = 0;
  Kr.x = kx; Kr.y = ZEMIN - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = Kr.anchor = null; Kr.carried = false; Kr.yank = 0; Kr.stuck = 0;
  if (W.rope) W.rope.forEach((p, i, r) => { const t = i / (r.length - 1); p.x = p.px = cen(Kr).x + (cen(P).x - cen(Kr).x) * t; p.y = p.py = cen(Kr).y + (cen(P).y - cen(Kr).y) * t; });
  tusBirak(W); adim(W, 2); W.S.hitstop = 0;
}
// Lora ağızda yerde, Liam yanında; S ile moda
function moda(y) {
  const W = y.W, m = y.m;
  yerlestir(W, m.mx - 30, m.mx - W.Kr.w - 2);
  W.pressed.KeyS = true; adim(W);
  if (!W.S.lc) throw new Error('kurulum: mod açılmadı');
  return W;
}
const zon = (y, i) => { const z0 = y.m.st[i] - y.B.z / 2; return [z0, z0 + y.B.z]; };
const icinde = (y, i) => { const K = y.W.Kr, [a, b] = zon(y, i); return K.x + K.w > a && K.x < b; };
const acik = (y, i) => { const p = y.ph(i); return p >= 0 && p < y.B.o; };
const uyari = (y, i) => y.ph(i) >= y.B.T - y.B.w;
// dikkatli bot: önündeki püskürtücü açıksa ya da geçiş bitmeden açılacaksa, buharın hemen önünde bekler
function dikkatli(y, v) {
  const K = y.W.Kr, B = y.B;
  for (let i = 0; i < y.m.st.length; i++) {
    const [a] = zon(y, i), d = a - (K.x + K.w);
    if (d < -.01 || d > 4) continue;
    const p = y.ph(i), kalan = p < B.o ? 0 : B.T - p, gecis = (B.z + K.w + d) / v + .12;
    if (kalan < gecis) return false;
  }
  return true;
}
// sürünme; kip(n) sağ basılı mı; dönüş: kare sayısı (vanaya varılmadıysa -1), itme sayısı, itme yapan püskürtücüler
function surun(y, kip, sinir = 40 * 60, her) {
  const W = y.W; let n = 0, it = 0, kb = false, vur = 0; const kim = new Set();
  for (; n < sinir && W.S.lc && W.S.mode === 'play'; n++) {
    if (her) her(n);
    const hp0 = W.Kr.hp; W.keys.ArrowRight = kip(n); adim(W); if (W.Kr.hp < hp0 - 1e-9) vur++;
    const b = !!(W.S.lc && W.S.lc.kb != null);
    if (b && !kb) { it++; for (let i = 0; i < y.m.st.length; i++) if (W.Kr.x + W.Kr.w > zon(y, i)[0] - 40 && W.Kr.x < zon(y, i)[1]) kim.add(i); }
    kb = b;
  }
  W.keys.ArrowRight = false;
  return { n: W.S.lc || W.S.mode !== 'play' ? -1 : n, it, kim, vur };
}

// ---------- 1. yapı ----------
senaryo('yapı: kanal ~1,5 kat; iki püskürtücü ağız ile vana arasında; fazlar farklı; uyarı bir geçişten uzun; geçiş penceresi var', () => {
  const y = yeni(), W = y.W, m = y.m, B = y.B, o = [], K = W.Kr;
  const uz = m.vx - m.mx;
  if (!(uz >= 1.4 * ESKI && uz <= 1.6 * ESKI)) o.push(`ağızdan vanaya ${uz} px (eski ${ESKI}; 1,4-1,6 katı bekleniyordu)`);
  if (m.st.length !== 2) o.push(`püskürtücü sayısı ${m.st.length} (2 bekleniyordu)`);
  else {
    const [a0, b0] = zon(y, 0), [a1, b1] = zon(y, 1);
    if (!(a0 > m.mx + K.w && b1 < m.vx - K.w)) o.push(`püskürtücüler ağız ile vana arasında değil (${m.st}, ağız ${m.mx}, vana ${m.vx})`);
    if (!(a1 - b0 > K.w + 2 * B.g)) o.push(`iki buhar arası ${a1 - b0} px: itilen Lora öbür buhara girebilir`);
    for (let i = 0; i < 2; i++) { const c = Math.floor(m.st[i] / TS); if (T(W, c, 15) !== 6 || T(W, c, 16) !== 6) o.push(`püskürtücü ${i} kanal içinde değil (sütun ${c})`); }
    const df = Math.abs(((B.f[0] - B.f[1]) % B.T + B.T) % B.T);
    if (Math.min(df, B.T - df) < .3) o.push(`fazlar aynı sayılır (fark ${df.toFixed(2)} sn)`);
  }
  const gecis = (B.z + K.w) / y.LC.sp;
  if (!(B.w >= gecis)) o.push(`uyarı ${B.w} sn, tam hızda geçiş ${gecis.toFixed(2)} sn: uyarıyı görüp giren oyuncu içerideyken açılabilir`);
  if (!(B.T - B.o - 2 * gecis > 0)) o.push(`yarı hızda geçiş penceresi yok (döngü ${B.T}, açık ${B.o}, geçiş ${(2 * gecis).toFixed(2)} sn)`);
  if (!(B.w > 0 && B.o > 0 && B.T > B.o + B.w)) o.push(`döngü sayıları tutarsız (T ${B.T}, o ${B.o}, w ${B.w})`);
  bilgi.push(`yapı: ağızdan vanaya ${uz} px (eski ${ESKI}, ${(uz / ESKI).toFixed(2)} kat); püskürtücüler ağızdan ${m.st.map(s => s - m.mx).join(', ')} px; LCB ${JSON.stringify(B)}; tam hızda geçiş ${gecis.toFixed(2)} sn`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 2. itme, uyarı, ses ----------
for (const sag of [false, true]) senaryo(`itme: her iki püskürtücü Lora'yı gerisine iter${sag ? ' (sağ basılıyken)' : ''}; tam bir vuruş (LCB.dmg × azami can), zeminde, gömülme yok; uyarı ve ses`, () => {
  const o = [], hat = [];
  for (let i = 0; i < 2; i++) {
    const y = yeni(1, true), W = moda(y), K = W.Kr, B = y.B, m = y.m, ses = y.ses.sfxSay;
    const [a, b] = zon(y, i);
    // sessiz evrede Lora'yı buharın ortasına koy, açılmasını bekle
    // sağ basılı değil: sessiz evrede Lora buharın ortasında, açılmasını bekler; sağ basılı: açık buhara soldan sürünerek girer
    if (!sag) { bekle(W, () => !acik(y, i) && !uyari(y, i), 400); K.x = m.st[i] - K.w / 2; }
    else { bekle(W, () => uyari(y, i), 400); K.x = a - K.w - 1; bekle(W, () => acik(y, i), 120); }
    K.vx = 0; adim(W);
    const hp0 = K.hp, s0 = ses.steam || 0; let uy = 0, uyEn = 0, acildi = -1, yer = [], gom = 0, sol = 1e9;
    for (let n = 0; n < 6 * 60 && W.S.lc; n++) {
      if (uyari(y, i)) uy++; else if (!acik(y, i)) uy = 0;
      W.keys.ArrowRight = sag;
      const once = acik(y, i); adim(W);
      if (acildi < 0 && (sag ? W.S.lc && W.S.lc.kb != null : !once && acik(y, i))) { acildi = n; uyEn = uy; }
      if (Math.abs(K.y + K.h - ZEMIN) > .5) yer.push(K.y.toFixed(1));
      if (kutuKati(W, K) && !(W.S.lc)) gom++;
      sol = Math.min(sol, K.x);
      if (acildi >= 0 && n > acildi + 60) break;
    }
    const hedef = Math.max(a - K.w - B.g, agizX(W, m));
    if (acildi < 0) { o.push(`püskürtücü ${i}: 6 sn içinde açılmadı`); continue; }
    if (!(sol <= hedef + 1 && sol >= hedef - 6)) o.push(`püskürtücü ${i}: Lora gerisine itilmedi (en sol x ${sol.toFixed(1)}, beklenen ~${hedef.toFixed(1)}; buhar ${a}-${b})`);
    if (!sag && icinde(y, i)) o.push(`püskürtücü ${i}: itmeden sonra Lora hâlâ buharda`);
    const vb = B.dmg * K.maxHp * K.armor;
    if (!(vb > 0)) o.push(`püskürtücü ${i}: beklenen vuruş ${vb} (LCB.dmg ${B.dmg})`);
    if (Math.abs(hp0 - K.hp - vb) > 1e-6) o.push(`püskürtücü ${i}: Lora ${(hp0 - K.hp).toFixed(2)} hasar aldı (tam bir vuruş, ${vb.toFixed(2)} bekleniyordu)`);
    if (yer.length) o.push(`püskürtücü ${i}: itilirken Lora zeminden ayrıldı (${yer.length} kare, y ${yer[0]})`);
    if (gom) o.push(`püskürtücü ${i}: mod dışında Lora katı karoda (${gom} kare)`);
    if (sol < agizX(W, m) - .01) o.push(`püskürtücü ${i}: Lora ağzın soluna geçti (G-041)`);
    if (!sag && !((ses.steam || 0) > s0)) o.push(`püskürtücü ${i}: açılınca sfx.steam çalmadı`);
    if (!sag && uyEn < Math.round(B.w * 60) - 1) o.push(`püskürtücü ${i}: açılmadan önce uyarı ${uyEn} kare (en az ${Math.round(B.w * 60) - 1})`);
    if (!W.S.lc) o.push(`püskürtücü ${i}: mod kapandı`);
    // çizim her evrede hatasız
    for (let n = 0; n < Math.ceil(B.T * 60) && W.S.lc; n += 7) { adim(W, 7); W.draw(); }
    if (!sag) bilgi.push(`itme, püskürtücü ${i}: uyarı ${(uyEn / 60).toFixed(2)} sn, Lora buharın ortasından ${(m.st[i] - K.w / 2 - sol).toFixed(0)} px geri itildi, hasar ${(hp0 - K.hp).toFixed(1)} (azami can ${K.maxHp})`);
    hat.push(...y.hatalar);
  }
  return { hatalar: hat, sorun: o };
});

// ---------- 2b. dokunulmazlık (G-065) ----------
senaryo('dokunulmazlık (G-065): LCB.iv içinde ikinci temas iter, hasar vermez; LCB.iv sonra yeni pencerede yine vurur', () => {
  const y = yeni(1, true), W = moda(y), K = W.Kr, B = y.B, m = y.m, o = [], i = 0;
  if (!(B.iv > 0)) o.push(`LCB.iv ${B.iv} (0'dan büyük bekleniyordu)`);
  const vb = B.dmg * K.maxHp * K.armor, ort = () => { K.x = m.st[i] - K.w / 2; K.vx = 0; };
  bekle(W, () => !acik(y, i) && !uyari(y, i), 400); ort();
  if (bekle(W, () => W.S.lc.kb != null, 400) < 0) return { hatalar: y.hatalar, sorun: ['kurulum: ilk itme olmadı'] };
  const hp1 = K.hp, t1 = W.S.lc.t;
  // itme biter bitmez (buhar hâlâ açıkken, iv dolmadan) Lora'yı yine buharın ortasına koy
  bekle(W, () => W.S.lc.kb == null, 120);
  if (!acik(y, i)) o.push('kurulum: ikinci temas için buhar kapandı');
  K.inv = 0; ort(); adim(W);
  const t2 = W.S.lc.t;
  if (W.S.lc.kb == null && !(K.x < m.st[i] - K.w / 2 - 1)) o.push('ikinci temasta itme olmadı');
  if (t2 - t1 >= B.iv) o.push(`kurulum: ikinci temas iv içinde değil (${(t2 - t1).toFixed(2)} sn)`);
  if (K.hp < hp1 - 1e-9) o.push(`iv içinde ikinci vuruş (${(hp1 - K.hp).toFixed(2)} hasar, ${(t2 - t1).toFixed(2)} sn sonra)`);
  // sonraki açık pencere: yine tam bir vuruş
  bekle(W, () => W.S.lc.kb == null, 120); bekle(W, () => !acik(y, i) && !uyari(y, i), 400); ort();
  const hp2 = K.hp;
  if (bekle(W, () => W.S.lc.kb != null, 400) < 0) o.push('kurulum: sonraki pencerede itme olmadı');
  else if (Math.abs(hp2 - K.hp - vb) > 1e-6) o.push(`sonraki pencerede vuruş ${(hp2 - K.hp).toFixed(2)} (${vb.toFixed(2)} bekleniyordu)`);
  bilgi.push(`dokunulmazlık: ilk vuruş ${vb.toFixed(1)}, ${(t2 - t1).toFixed(2)} sn sonra ikinci temas hasar ${(hp1 - Math.min(hp1, hp2)).toFixed(1)}; sonraki pencerede ${(hp2 - K.hp).toFixed(1)}`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 3. Liam etkilenmez ----------
senaryo('Liam etkilenmez: modda buhar açılırken yerinde, hasar almaz (Lora vurulur); mod dışında püskürtücüler çalışmaz (faz -1, ses yok)', () => {
  const y = yeni(1, true), W = moda(y), P = W.P, o = [], ses = y.ses.sfxSay;
  const x0 = P.x, y0 = P.y; let ac = 0, ph = 0;
  const r = surun(y, () => true, 30 * 60, () => { if (P.hurtT > 0) ph++; for (let i = 0; i < 2; i++) if (acik(y, i)) ac++; });
  if (P.hurtT > 0) ph++;
  if (!r.vur) o.push('kurulum: Lora hiç vurulmadı');
  if (ph) o.push(`modda Liam hasar aldı (${ph} kare hurtT > 0)`);
  if (r.n < 0) o.push('kurulum: vanaya varılmadı');
  if (!ac) o.push('kurulum: modda buhar hiç açılmadı');
  if (Math.abs(P.x - x0) > .01 || Math.abs(P.y - y0) > .01) o.push(`modda Liam oynadı (${(P.x - x0).toFixed(2)}, ${(P.y - y0).toFixed(2)})`);
  // mod dışında: Liam borunun üstünde püskürtücünün tam üstünde, Lora yanında; 4 sn
  const y2 = yeni(1, true), W2 = y2.W, m = y2.m, s0 = y2.ses.sfxSay.steam || 0;
  yerlestir(W2, m.st[0] - W2.P.w / 2, m.mx - 40);
  W2.P.y = 15 * TS - W2.P.h - .01; W2.Kr.x = W2.P.x - 16; W2.Kr.y = 15 * TS - W2.Kr.h - .01; adim(W2, 5);
  const px = W2.P.x, kx = W2.Kr.x; let fz = 0;
  for (let n = 0; n < 240; n++) { doldur(W2); adim(W2); for (let i = 0; i < 2; i++) if (y2.ph(i) !== -1) fz++; if (n % 20 === 0) W2.draw(); }
  if (fz) o.push(`mod dışında püskürtücü fazı -1 değil (${fz} kare)`);
  if (Math.abs(W2.P.x - px) > .01 || Math.abs(W2.Kr.x - kx) > 6) o.push(`mod dışında Liam/Lora oynadı (Liam ${(W2.P.x - px).toFixed(2)}, Lora ${(W2.Kr.x - kx).toFixed(2)})`);
  if ((y2.ses.sfxSay.steam || 0) !== s0) o.push('mod dışında sfx.steam çaldı');
  void ses;
  return { hatalar: [...y.hatalar, ...y2.hatalar], sorun: o };
});

// ---------- 3b. enerji tükenme çarpanı (K-029) ----------
// LC.dr yalnız kanal modunda Liam'ın tükenmesine uygulanır; mod dışında tükenme BAL.drain ile birebir aynı
senaryo('tükenme çarpanı (K-029): modda BAL.drain × LC.dr, mod dışında BAL.drain (çarpansız)', () => {
  const y = yeni(1, true), W = y.W, m = y.m, P = W.P, o = [], dr = y.LC.dr, h = 1 / 60;
  if (!(dr > 0 && dr < 1)) o.push(`LC.dr ${dr} (0 ile 1 arasında bekleniyordu)`);
  const bek = (en, c) => W.BAL.drain(W.S.stage) * (en < P.maxEn * .25 ? .62 : 1) * c * h;
  const olc = (ad, c) => { let enKotu = 0; for (let n = 0; n < 120; n++) { if (P.en < 60) P.en = 90; const e0 = P.en; W.S.hitstop = 0; adim(W); const d = e0 - P.en; if (P.hurtT > 0) continue; enKotu = Math.max(enKotu, Math.abs(d - bek(e0, c))); } if (enKotu > 1e-9) o.push(`${ad}: kare başına tükenme beklenenden ${enKotu.toExponential(2)} farklı`); };
  // Lora'nın kan haznesi ve yoldaki kan atımları enerji verir; ölçümden önce boşaltılır
  const bosalt = () => { W.Kr.blood = 0; W.Kr.buf = 0; W.orbs.length = 0; adim(W, 90); W.Kr.blood = 0; W.Kr.buf = 0; };
  yerlestir(W, m.mx - 120, m.mx - 140); bosalt(); olc('mod dışında', 1);
  moda(y); W.S.lc.sp = 1; W.Kr.blood = 0; W.Kr.buf = 0; adim(W, 30); olc('modda', dr);
  if (!W.S.lc) o.push('kurulum: mod kapandı');
  bilgi.push(`tükenme çarpanı: LC.dr ${dr}; modda kare başı ${bek(90, dr).toFixed(4)}, mod dışında ${bek(90, 1).toFixed(4)} (2. bölüm, enerji 90)`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 3c. kademeli doğuş (K-029) ----------
// ilk kanal düşmanı LC.dl'de, ikincisi LC.d2 sn sonra doğar; S.lc.sp: 0 → .5 → 1
senaryo('kademeli doğuş (K-029): ilk düşman LC.dl\'de, ikincisi LC.d2 sn sonra; sp=1 iken yeni doğuş yok', () => {
  const y = yeni(1), W = y.W, LC = y.LC, o = [];
  if (!(LC.d2 > 0)) o.push(`LC.d2 ${LC.d2} (0'dan büyük bekleniyordu)`);
  moda(y);
  const say = () => W.E.filter(e => e.m3).length; let t1 = -1, t2 = -1;
  for (let n = 0; n < 15 * 60 && W.S.lc; n++) { W.P.en = W.P.maxEn; W.P.inv = 99; W.Kr.hp = W.Kr.maxHp; adim(W); const t = W.S.lc ? W.S.lc.t : -1; if (t1 < 0 && say() >= 1) t1 = t; if (t2 < 0 && say() >= 2) t2 = t; if (t2 >= 0) break; }
  const h = 1.5 / 60;
  if (Math.abs(t1 - LC.dl) > h) o.push(`ilk düşman ${t1.toFixed(3)} sn'de doğdu (beklenen ${LC.dl})`);
  if (Math.abs(t2 - (LC.dl + LC.d2)) > h) o.push(`ikinci düşman ${t2.toFixed(3)} sn'de doğdu (beklenen ${LC.dl + LC.d2})`);
  if (W.S.lc && W.S.lc.sp !== 1) o.push(`ikinci doğuştan sonra sp ${W.S.lc.sp} (1 bekleniyordu)`);
  // testlerin kullandığı sp=1: hiç doğuş olmaz
  const y2 = yeni(2), W2 = y2.W; moda(y2); W2.S.lc.sp = 1;
  for (let n = 0; n < 10 * 60 && W2.S.lc; n++) { W2.P.en = W2.P.maxEn; adim(W2); }
  if (W2.E.some(e => e.m3)) o.push('sp=1 iken kanal düşmanı doğdu');
  bilgi.push(`kademeli doğuş: ilk ${t1.toFixed(2)} sn, ikinci ${t2.toFixed(2)} sn (LC.dl ${LC.dl}, LC.d2 ${LC.d2})`);
  return { hatalar: [...y.hatalar, ...y2.hatalar], sorun: o };
});

// ilk düşman ikinci doğuştan önce öldürülürse dl+d2'de yalnız ikinci (yürüyen) doğar; öldürülen geri gelmez
senaryo('kademeli doğuş: sp=.5 iken ilk düşman öldürülürse dl+d2\'de yalnız bir düşman (yürüyen) doğar', () => {
  const y = yeni(1), W = y.W, LC = y.LC, o = [];
  moda(y);
  const m3 = () => W.E.filter(e => e.m3);
  if (bekle(W, () => m3().length >= 1, 5 * 60, () => { W.P.en = W.P.maxEn; W.P.inv = 99; }) < 0) return { hatalar: y.hatalar, sorun: ['kurulum: ilk düşman doğmadı'] };
  if (W.S.lc.sp !== .5) o.push(`ilk doğuştan sonra sp ${W.S.lc.sp} (.5 bekleniyordu)`);
  const ilk = m3()[0]; W.hurtEnemy(ilk, 99999, { type: 'q', dir: 1, x: ilk.x, kb: 0 });
  if (ilk.alive) o.push('kurulum: ilk düşman ölmedi');
  const t0 = W.S.lc.t, eski = new Set(W.E); // ölü düşman E'den silinebilir; yeniler kimlikle ayrılır
  bekle(W, () => !W.S.lc || W.S.lc.t > LC.dl + LC.d2 + .5, 10 * 60, () => { W.P.en = W.P.maxEn; W.P.inv = 99; });
  const yeniler = m3().filter(e => !eski.has(e));
  if (yeniler.length !== 1) o.push(`dl+d2'de ${yeniler.length} düşman doğdu (${yeniler.map(e => e.type).join(', ')}; 1 bekleniyordu)`);
  else if (yeniler[0].type !== 'walker') o.push(`doğan düşman ${yeniler[0].type} (yürüyen bekleniyordu)`);
  if (W.S.lc && W.S.lc.sp !== 1) o.push(`sp ${W.S.lc.sp} (1 bekleniyordu)`);
  bilgi.push(`kademeli doğuş, ilk düşman ${t0.toFixed(2)} sn'de öldürüldü: dl+d2'de doğan ${yeniler.map(e => e.type).join(', ') || 'yok'}`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 4. kilit yok ----------
senaryo('kilit yok: ağızda 0..T sn bekleyip sağa basan (tam / yarı / üçte iki hız) her zaman vanaya varır; dikkatli bot hiç itilmez', () => {
  const o = [], kim = new Set(), hat = [];
  const y = yeni(1, true), W = y.W, m = y.m, B = y.B;
  for (const [ad, kip, v] of [['tam', () => true, 1], ['yarı', n => n % 2 === 0, .5], ['üçte iki', n => n % 3 !== 0, 2 / 3], ['dikkatli', null, 1], ['dikkatli yarı', null, .5]]) {
    let enCok = 0, enUzun = 0, kilit = 0, top = 0, say = 0, vTop = 0, vEn = 0;
    for (let bk = 0; bk < Math.ceil(B.T * 60); bk += 3) {
      kapiSifirla(W, m);
      moda(y);
      for (let i = 0; i < bk; i++) { doldur(W); adim(W); }
      const k = kip || (n => (v === 1 || n % 2 === 0) && dikkatli(y, y.LC.sp * v));
      const r = surun(y, k, 40 * 60, () => doldur(W));
      say++; top += r.it; enCok = Math.max(enCok, r.it); vTop += r.vur; vEn = Math.max(vEn, r.vur); for (const i of r.kim) kim.add(i);
      if (r.n < 0) { kilit++; if (W.S.lc) { W.pressed.Space = true; adim(W); } } else enUzun = Math.max(enUzun, r.n);
    }
    if (kilit) o.push(`${ad}: ${kilit}/${say} bekleme süresinde 40 sn içinde vanaya varılmadı (kilit)`);
    if (!kip && enCok) o.push(`${ad}: dikkatli bot ${enCok} kez itildi`);
    if (!kip && vEn) o.push(`${ad}: dikkatli bot ${vEn} buhar vuruşu aldı`);
    if (vEn > enCok) o.push(`${ad}: vuruş (${vEn}) itmeden (${enCok}) çok`);
    if (kip && enCok > 3) o.push(`${ad}: bir geçişte ${enCok} itme (en çok 3 bekleniyordu)`);
    bilgi.push(`kilit yok, ${ad}: ${say} bekleme süresi, kilit ${kilit}, itme ort ${(top / say).toFixed(2)} en çok ${enCok}, buhar vuruşu ort ${(vTop / say).toFixed(2)} en çok ${vEn}, en uzun geçiş ${(enUzun / 60).toFixed(2)} sn`);
  }
  for (let i = 0; i < 2; i++) if (!kim.has(i)) o.push(`püskürtücü ${i} hiçbir zamanlamada itmedi`);
  hat.push(...y.hatalar);
  return { hatalar: hat, sorun: o };
});

// ---------- 5. vazgeç her an ----------
for (const sema of [0, 1]) senaryo(`vazgeç her an (${sema ? 'Fare + WASD, Q' : 'Klasik, Boşluk'}): mod o kare biter, Lora ağızda, gömülme yok; yeniden girişte buhar sıfırdan`, () => {
  const y = yeni(1, true), W = y.W, m = y.m, o = [];
  if (sema && !W.K1) return { hatalar: y.hatalar, sorun: ['K1 kancası yok'] };
  if (sema) W.K1.ctlSet(1);
  const bas = () => { if (sema) { const e = { code: 'KeyQ', key: 'q', repeat: false, preventDefault() {} }; for (const f of y.dinleyiciler.keydown || []) f(e); for (const f of y.dinleyiciler.keyup || []) f(e); } else W.pressed.Space = true; };
  let itilirken = 0, deneme = 0;
  for (let f = 0; f < 12 * 60; f += 5) {
    if (W.S.lc) { W.pressed.Space = true; adim(W); }
    kapiSifirla(W, m); moda(y); deneme++;
    if (W.S.lc.t > .02 || W.S.lc.kb != null || (W.S.lc.so && W.S.lc.so.some(Boolean) && y.ph(1) >= y.B.o)) o.push(`f ${f}: yeni girişte buhar durumu sıfırdan değil (t ${W.S.lc.t}, kb ${W.S.lc.kb})`);
    let n = 0; for (; n < f && W.S.lc; n++) { doldur(W); W.keys.ArrowRight = true; adim(W); }
    W.keys.ArrowRight = false;
    if (!W.S.lc) continue; // vanaya varıldı
    if (W.S.lc.kb != null) itilirken++;
    bas(); adim(W);
    const sor = [];
    if (W.S.lc) sor.push('mod bitmedi');
    if (!agizda(W, m)) sor.push(`Lora ağızda değil (x ${W.Kr.x.toFixed(1)})`);
    if (kutuKati(W, W.Kr)) sor.push('Lora katı karoda');
    if (m.open || !kapiKapali(W, m)) sor.push('kapı açıldı');
    if (sor.length) { o.push(`kare ${f}: ${sor.join(', ')}`); break; }
    adim(W, 2); if (kutuKati(W, W.Kr)) { o.push(`kare ${f}: vazgeçtikten sonra Lora katı karoda`); break; }
  }
  if (!itilirken) o.push('kurulum: itilirken vazgeçme hiç denenmedi');
  bilgi.push(`vazgeç (${sema ? 'Q' : 'Boşluk'}): ${deneme} deneme, ${itilirken} tanesi itilirken`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 6. ölüm ----------
function arenaBitir(W, a) {
  W.E.length = 0; const { P, Kr } = W; P.x = a.x0 + 200; P.y = a.y - P.h - 2; Kr.x = P.x - 60; Kr.y = a.y - Kr.h - 2; P.vx = P.vy = Kr.vx = Kr.vy = 0;
  if (bekle(W, () => a.started, 120, () => doldur(W)) < 0) throw new Error('kurulum: arena başlamadı');
  const n = bekle(W, () => a.done, 60 * 40, () => { doldur(W); for (const e of W.E) if (e.arena && e.alive) W.hurtEnemy(e, 99999, { type: 'q', dir: 1, x: e.x, kb: 0 }); });
  if (n < 0) throw new Error('kurulum: arena bitmedi');
}
function itilirkenOl(y, o, yer) {
  const W = y.W, m = y.m;
  moda(y);
  const r = bekle(W, () => W.S.lc && W.S.lc.kb != null, 30 * 60, () => { W.P.en = Math.max(W.P.en, 60); W.keys.ArrowRight = true; });
  W.keys.ArrowRight = false;
  if (r < 0) { o.push(`${yer}: kurulum: itme olmadı`); return false; }
  W.P.en = 0; W.P.inv = 0; adim(W, 2);
  if (W.S.mode !== 'dead') { o.push(`${yer}: enerji 0 iken ölmedi`); return false; }
  if (W.S.lc) o.push(`${yer}: ölünce mod kapanmadı`);
  if (!agizda(W, m)) o.push(`${yer}: ölünce Lora ağızda değil`);
  if (kutuKati(W, W.Kr)) o.push(`${yer}: ölünce Lora katı karoda`);
  adim(W, 10); W.restart(); adim(W, 1);
  const m2 = W.L.m3;
  if (W.S.mode !== 'play') o.push(`${yer}: dönüşte mod ${W.S.mode}`);
  if (W.S.lc) o.push(`${yer}: dönüşte S.lc kaldı`);
  if (!m2 || m2.open || !kapiKapali(W, m2)) o.push(`${yer}: dönüşte kapı kapalı değil`);
  for (let i = 0; i < 2; i++) if (y.ph(i) !== -1) o.push(`${yer}: dönüşte püskürtücü ${i} fazı -1 değil`);
  if (kutuKati(W, W.Kr)) o.push(`${yer}: dönüşte Lora katı karoda`);
  return true;
}
senaryo('ölüm itilirken → kontrol noktası (arena çıkışı): kanal sıfır, yeniden girilince geçilir', () => {
  const y = yeni(3, true, true), W = y.W, o = [], a = W.L.arenas[0];
  arenaBitir(W, a);
  if (!(W.S.bck && W.S.bck.mid)) return { hatalar: y.hatalar, sorun: ['kurulum: kontrol noktası yazılmadı'] };
  const L0 = W.L; W.E.length = 0;
  if (itilirkenOl(y, o, 'kontrol noktası')) {
    if (W.L !== L0) o.push('dönüş kontrol noktasından değil (bölüm yeniden kuruldu)');
    if (Math.abs(W.P.x - (a.x1 - 70)) > 4) o.push(`Liam arena çıkışında değil (x ${W.P.x.toFixed(0)}, beklenen ${a.x1 - 70})`);
    W.E.length = 0; y.m = W.L.m3; moda(y);
    const r = surun(y, n => dikkatli(y, y.LC.sp), 40 * 60, () => doldur(W));
    if (r.n < 0 || !W.L.m3.open) o.push('kontrol noktası dönüşünden sonra kanal geçilmedi');
  }
  return { hatalar: y.hatalar, sorun: o };
});
senaryo('ölüm itilirken → bölüm başı (kontrol noktası yok): yeni bölüm, kanal sıfır, geçilir', () => {
  const y = yeni(4, true), W = y.W, o = [];
  W.S.bck = null; const L0 = W.L;
  if (itilirkenOl(y, o, 'bölüm başı')) {
    if (W.L === L0) o.push('bölüm yeniden kurulmadı');
    if (!W.L.m3 || W.P.x > W.L.m3.mx - 400) o.push('Liam bölüm başında değil');
    W.E.length = 0; for (const a of W.L.arenas) a.done = true; y.m = W.L.m3; W.M3.LC.n = 0; moda(y);
    const r = surun(y, () => true, 40 * 60, () => doldur(W));
    if (r.n < 0 || !W.L.m3.open) o.push('bölüm başı dönüşünden sonra kanal geçilmedi');
  }
  return { hatalar: y.hatalar, sorun: o };
});

senaryo('Lora buhar vuruşuyla ölür (G-065) → kontrol noktası: Lora tam can, kanal sıfır, yeniden girilince geçilir', () => {
  const y = yeni(3, true, true), W = y.W, o = [], a = W.L.arenas[0];
  arenaBitir(W, a);
  if (!(W.S.bck && W.S.bck.mid)) return { hatalar: y.hatalar, sorun: ['kurulum: kontrol noktası yazılmadı'] };
  const L0 = W.L; W.E.length = 0; y.m = W.L.m3; moda(y);
  W.Kr.hp = 1; W.Kr.inv = 0;
  const r = bekle(W, () => W.S.mode !== 'play', 30 * 60, () => { W.P.en = W.P.maxEn; W.keys.ArrowRight = true; });
  W.keys.ArrowRight = false;
  if (r < 0) return { hatalar: y.hatalar, sorun: ['1 canlı Lora buharda ölmedi'] };
  if (W.S.mode !== 'dead') o.push(`ölümde mod ${W.S.mode}`);
  if (W.S.lc) o.push('ölünce mod kapanmadı');
  if (kutuKati(W, W.Kr)) o.push('ölünce Lora katı karoda');
  adim(W, 10); W.restart(); adim(W, 1);
  if (W.S.mode !== 'play') o.push(`dönüşte mod ${W.S.mode}`);
  if (W.L !== L0) o.push('dönüş kontrol noktasından değil');
  if (W.S.lc) o.push('dönüşte S.lc kaldı');
  if (W.Kr.hp !== W.Kr.maxHp) o.push(`dönüşte Lora canı ${W.Kr.hp} (azami ${W.Kr.maxHp})`);
  for (let i = 0; i < 2; i++) if (y.ph(i) !== -1) o.push(`dönüşte püskürtücü ${i} fazı -1 değil`);
  W.E.length = 0; y.m = W.L.m3; moda(y);
  const s = surun(y, () => true, 40 * 60, () => { W.P.en = W.P.maxEn; });
  if (s.n < 0 || !W.L.m3.open) o.push(`dönüşten sonra aceleci kanalı geçemedi (mod ${W.S.mode})`);
  bilgi.push(`Lora buharda ölümü: kontrol noktası dönüşü, Lora ${W.Kr.hp.toFixed(0)}/${W.Kr.maxHp}; aceleci yeniden geçişte ${s.vur} vuruş`);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- 7. enerji (K-018 yeniden) ----------
const BOT = {
  dikkatli: y => n => dikkatli(y, y.LC.sp),
  aceleci: () => () => true,
  yavaş: () => n => n % 2 === 0,
  'dikkatli yavaş': y => n => n % 2 === 0 && dikkatli(y, y.LC.sp / 2),
};
function akis(t, en0, bot) {
  const y = yeni(t), W = y.W, m = y.m, P = W.P, K = W.Kr;
  yerlestir(W, y.x0 + 16, y.x0 + 10); W.pressed.KeyS = true; adim(W);
  if (!P.carry) throw new Error(`kurulum: sırta alınamadı (tohum ${t})`);
  P.en = en0; K.hp = K.maxHp / 2;
  bekle(W, () => cen(P).x >= m.mx - 16, 600, () => { W.keys.ArrowRight = true; }); tusBirak(W); bekle(W, () => Math.abs(P.vx) < 1, 30);
  const enG = P.en; W.pressed.KeyS = true; adim(W);
  if (!W.S.lc) throw new Error(`kurulum: mod açılmadı (tohum ${t})`);
  const r = surun(y, BOT[bot](y));
  return { ol: W.S.mode === 'dead', en: P.en, enG, sn: r.n / 60, it: r.it, vur: r.vur, kh: K.hp, km: K.maxHp, kol: K.hp <= 0, hatalar: y.hatalar, d: durumDenetle(W) };
}
senaryo('enerji (K-018 yeniden): 80 aceleci/dikkatli ve 70 dikkatli ölmez (8 tohum); vanaya varış dağılımı (bilgi)', () => {
  const o = [], hat = [];
  for (const en0 of [50, 70, 80]) for (const bot of Object.keys(BOT)) {
    const r = []; for (let t = 1; t <= 8; t++) r.push(akis(t, en0, bot));
    const ol = r.filter(x => x.ol).length, ys = r.filter(x => !x.ol).map(x => x.en).sort((a, b) => a - b);
    const kosul = (en0 === 80 && (bot === 'aceleci' || bot === 'dikkatli')) || (en0 === 70 && bot === 'dikkatli');
    if (kosul && ol) o.push(`giriş ${en0}, ${bot}: ${ol}/8 ölüm`);
    const kol = r.filter(x => x.kol).length, vEn = Math.max(...r.map(x => x.vur)), khEn = Math.min(...r.map(x => x.kh));
    if (kol) o.push(`giriş ${en0}, ${bot}: yarı canlı Lora ${kol}/8 buharda öldü`);
    if (bot.startsWith('dikkatli') && vEn) o.push(`giriş ${en0}, ${bot}: dikkatli bot ${vEn} buhar vuruşu aldı`);
    for (const x of r) { hat.push(...x.hatalar); if (x.d.length) o.push(x.d.join('; ')); }
    bilgi.push(`enerji, giriş ${en0}, ${bot}: ölüm ${ol}/8; vanada enerji ${ys.length ? `en az ${ys[0].toFixed(0)}, ortanca ${ys[ys.length >> 1].toFixed(0)}, en çok ${ys[ys.length - 1].toFixed(0)}` : '-'}; ağızda ${(r.reduce((s, x) => s + x.enG, 0) / r.length).toFixed(0)}; süre ${ys.length ? Math.min(...r.filter(x => !x.ol).map(x => x.sn)).toFixed(2) + '-' + Math.max(...r.filter(x => !x.ol).map(x => x.sn)).toFixed(2) + ' sn' : '-'}; itme ort ${(r.reduce((s, x) => s + x.it, 0) / r.length).toFixed(1)}; buhar vuruşu en çok ${vEn}, Lora canı ${(r[0].km / 2).toFixed(0)} → en az ${khEn.toFixed(0)}${kosul ? ' [kalma koşulu]' : ''}`);
  }
  return { hatalar: hat, sorun: o };
});
// LİDER EKİ: kontrol noktası dönüşü (enerji max(kayıt,70)) → oyuncu Lora'yı alır, ağıza yürür, kanalı geçer
senaryo('kontrol noktası dönüşünden kanal: kayıt enerjisi 20 → dönüş 70; dikkatli ve aceleci ölmez (4 tohum)', () => {
  const o = [], hat = [];
  for (const bot of ['dikkatli', 'aceleci']) {
    const satir = [];
    for (let t = 1; t <= 4; t++) {
      const y = yeni(t, false, true), W = y.W, a = W.L.arenas[0];
      arenaBitir(W, a);
      if (!(W.S.bck && W.S.bck.mid)) { o.push(`tohum ${t}: kurulum: kontrol noktası yok`); continue; }
      adim(W, 300); // arenanın kan atımları (pulses) Liam'a varsın; gerçek akışta ölüm çok sonra olur
      const k = JSON.parse(W.S.bck.P); k.en = 20; W.S.bck.P = JSON.stringify(k); const kk = JSON.parse(W.S.bck.K); kk.blood = 0; kk.buf = 0; W.S.bck.K = JSON.stringify(kk); // en kötü durum: Lora'da biriken kan yok
      W.E.length = 0; W.orbs.length = 0; // en kötü durum: arenanın kan damlaları emilmiş, enerji tam 70 ile dönülür
      W.gameOver('t', 't'); adim(W, 10); W.orbs.length = 0; W.restart();
      const P = W.P; // restart P'yi yeniden kurar
      if (Math.abs(P.en - 70) > .01) o.push(`tohum ${t}: dönüş enerjisi ${P.en.toFixed(1)} (70 bekleniyordu)`);
      const m = W.L.m3; y.m = m;
      // Lora'yı al (Lora Liam'ın 40 px solunda), ağıza yürü, S
      let n = 0; for (; n < 120 && !P.carry; n++) { W.keys.ArrowLeft = !P.carry && Math.abs(cen(P).x - cen(W.Kr).x) > 12; if (n % 4 === 0) W.pressed.KeyS = true; adim(W); }
      tusBirak(W);
      if (!P.carry) { o.push(`tohum ${t}: kurulum: Lora sırta alınamadı`); continue; }
      bekle(W, () => cen(P).x >= m.mx - 16, 900, () => { W.keys.ArrowRight = true; }); tusBirak(W); bekle(W, () => Math.abs(P.vx) < 1, 30);
      const enG = P.en; W.pressed.KeyS = true; adim(W);
      if (!W.S.lc) { o.push(`tohum ${t}: kurulum: mod açılmadı (Liam ağıza ${(cen(P).x - m.mx).toFixed(0)} px)`); continue; }
      const r = surun(y, BOT[bot](y));
      const ol = W.S.mode === 'dead';
      if (ol) o.push(`${bot}, tohum ${t}: kontrol noktasından giren oyuncu kanalda öldü`);
      else if (r.n < 0) o.push(`${bot}, tohum ${t}: vanaya varılmadı`);
      satir.push(`t${t} ağızda ${enG.toFixed(0)} → ${ol ? 'ÖLDÜ' : P.en.toFixed(0)} (Lora ${W.Kr.hp.toFixed(0)}/${W.Kr.maxHp}, ${r.vur} vuruş)`);
      hat.push(...y.hatalar);
    }
    bilgi.push(`kontrol noktası dönüşü, ${bot}: ${satir.join(', ')}`);
  }
  return { hatalar: hat, sorun: o };
});

// ---------- 8. çizim (G-067): katman sırası ----------
// bir kare çizer; dönüş: çağrılar ve vinyet (son 3 argümanlı tam ekran drawImage) sırası. Kırmızı vinyet çizilmesin diye enerji tam, hasar yok.
function kare(y, log) {
  const W = y.W; W.P.en = W.P.maxEn; W.S.hurt = 0; log.length = 0; W.draw();
  let v = -1, n = 0; for (let i = 0; i < log.length; i++) { const [p, a] = log[i]; if (p === 'drawImage' && a.length === 3 && a[0] && a[0].width === 480 && a[0].height === 270) { v = i; n++; } }
  return { v, n };
}
const sutun = (y, log, v, i) => log.slice(v + 1).filter(([p, a]) => p === 'fillRect' && Math.abs(a[0] + a[2] / 2 - y.m.st[i]) < 12 && a[1] < 15 * TS && a[1] > 15 * TS - 100);
senaryo('çizim: uyarı sütunu karanlık ve vinyetten sonra; ızgaradan en az 2 karo yükselir; sessiz evrede ve mod dışında yok', () => {
  const o = [], log = [], y = yeni(1, true, false, (p, a) => log.push([p, a])), W = y.W, B = y.B;
  let r = kare(y, log);
  if (r.n < 2) o.push(`vinyet çizimi bulunamadı (tam ekran drawImage ${r.n})`);
  for (let i = 0; i < 2; i++) if (sutun(y, log, r.v, i).length) o.push(`mod dışında püskürtücü ${i} sütunu çizildi`);
  moda(y);
  for (let i = 0; i < 2; i++) {
    bekle(W, () => y.ph(i) >= B.T - B.w + .4 * B.w, 400); r = kare(y, log);
    const s = sutun(y, log, r.v, i), ust = Math.min(...s.map(([, a]) => a[1]));
    if (s.length < 10) o.push(`püskürtücü ${i}: uyarıda vinyetten sonra ${s.length} sütun dikdörtgeni (en az 10 bekleniyordu)`);
    else if (!(ust <= 15 * TS - 2 * TS)) o.push(`püskürtücü ${i}: sütun ızgaradan ${15 * TS - ust} px yükseliyor (en az ${2 * TS})`);
    bekle(W, () => y.ph(i) > B.o + .05 && y.ph(i) < B.T - B.w - .05, 400); r = kare(y, log);
    if (sutun(y, log, r.v, i).length) o.push(`püskürtücü ${i}: sessiz evrede sütun çizildi`);
  }
  return { hatalar: y.hatalar, sorun: o };
});

senaryo('çizim: vana izi vinyetten sonra, açılıştan sonra 2 sn; sessiz açılışta yok', () => {
  const o = [], log = [], y = yeni(1, true, false, (p, a) => log.push([p, a])), W = y.W, m = y.m, gx = m.gc * TS + 8;
  const hat = r => log.slice(r.v + 1).filter(([p, a]) => p === 'moveTo' && (a[0] === m.vx || a[0] === gx) && a[1] === 15 * TS - 8).length;
  moda(y); W.Kr.x = m.vx - W.Kr.w / 2 - 2;
  const n = bekle(W, () => m.open, 120, () => { W.keys.ArrowRight = true; }); tusBirak(W);
  if (n < 0) return { hatalar: y.hatalar, sorun: ['kurulum: vana açılmadı'] };
  const t0 = W.S.time, olc = [];
  for (const [e, var_] of [[.05, true], [1, true], [1.9, true], [2.05, false], [3, false]]) {
    bekle(W, () => W.S.time - t0 >= e, 400); const r = kare(y, log), k = hat(r);
    olc.push(`${e} sn: ${k}`);
    if (var_ && k < 2) o.push(`açılıştan ${(W.S.time - t0).toFixed(2)} sn sonra vinyetten sonra ${k} iz çizgisi (en az 2: vana → kapı, kapı sütunu)`);
    if (!var_ && k) o.push(`açılıştan ${(W.S.time - t0).toFixed(2)} sn sonra iz hâlâ çiziliyor (${k})`);
  }
  // sessiz açılış: ölüp dönünce kapı kayıttan açık yüklenir (m3Open(1)); iz çizilmez
  W.gameOver('t', 't'); adim(W, 10); W.restart(); adim(W, 2);
  if (!W.L.m3 || !W.L.m3.open) o.push('kurulum: dönüşte kapı açık yüklenmedi');
  else { const m2 = W.L.m3, r = kare(y, log), k = log.slice(r.v + 1).filter(([p, a]) => p === 'moveTo' && (a[0] === m2.vx || a[0] === m2.gc * TS + 8) && a[1] === 15 * TS - 8).length; if (k) o.push(`dönüşte (sessiz açılış) iz çizildi (${k})`); }
  bilgi.push(`vana izi: vinyetten sonraki iz çizgisi sayısı ${olc.join(', ')}`);
  return { hatalar: y.hatalar, sorun: o };
});

for (const b of bilgi) console.log('  bilgi: ' + b);
if (sorunlar.length) { console.error(`BUHAR: KALDI (${sorunlar.length} sorun / ${senaryoSayisi} senaryo)`); for (const s of sorunlar) console.error(' - ' + s); process.exit(1); }
console.log(`BUHAR: GEÇTİ (${senaryoSayisi} senaryo: yapı, itme (iki püskürtücü, sağ basılı/değil), Liam etkilenmez, kilit yok, vazgeç (Boşluk/Q), ölüm (kontrol noktası/bölüm başı), enerji dağılımı, kontrol noktası dönüşü, çizim katmanı)`);
process.exit(0);
