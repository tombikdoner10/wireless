// Kanca kapısı: M1 (K-009, ajan/TASARIM_YENI_MEKANIK.md). Fırlatılan Lora işaretli kancaya tutunur, Boşluk ile Liam ona çekilir.
// Sınananlar: normal ve topaç fırlatmayla tutunma; taşınan, çekilen, savrulan, topaçtaki Lora'nın tutunmaması; çekiliş (varış, hız,
// havada zıplama hakkı, bekleme, hasar vermeme); dört bırakma yolu; bırakınca yeniden tutunma beklemesi; kontrol noktası ve restart'ın
// iki yolunda Kr.anchor'ın temiz olması; 2. bölümdeki vitrin odasının çıkıntısına kancayla çıkılması, Q'suz zıplama ve çift zıplamayla (maxAir 1) çıkılamaması (Q ve maxAir 2 yalnız bilgi satırı); duman botu.
// Çalıştırma: node araclar/test/kanca.mjs [--tohum 1] [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUM = +arg('tohum', 1), DOSYA = arg('dosya', undefined);
const TS = 16, ZEMIN = 17 * TS, sol = v => v === 1 || v === 4 || v === 5;
const sorunlar = [], bilgi = [];
let senaryoSayisi = 0;

const T = (W, tx, ty) => { const L = W.L; if (tx < 0 || tx >= L.cols) return 1; if (ty < 0) return L.bi.ceil ? 1 : 0; if (ty >= L.rows) return 1; return L.t[ty * L.cols + tx]; };
const gom = (W, b) => { let n = 0; for (let ty = Math.floor(b.y / TS); ty <= Math.floor((b.y + b.h - .01) / TS); ty++) for (let tx = Math.floor(b.x / TS); tx <= Math.floor((b.x + b.w - .01) / TS); tx++) if (sol(T(W, tx, ty))) n++; return n; };
const cen = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const tusBirak = W => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) W.keys[k] = false; };

function senaryo(ad, f) {
  senaryoSayisi++;
  try {
    const { hatalar, sorun } = f();
    if (sorun && sorun.length) sorunlar.push(`[${ad}] ${[].concat(sorun).join('; ')}`);
    if (hatalar && hatalar.length) sorunlar.push(`[${ad}] console.error: ${hatalar.map(h => h.split('\n')[0]).join(' || ')}`);
  } catch (e) { sorunlar.push(`[${ad}] hata: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
}

// 2. bölüm, vitrin odası: kanca, oda başı (ipucu kaydı), çıkıntı (tek yönlü platform satırı ve sütunları)
function yeni(tohum = TOHUM, gercek = false) {
  const y = oyunuYukle({ dosya: DOSYA, tohum });
  const W = y.W;
  bolumBaslat(W, 2); W.E.length = 0;
  const hk = W.L.hooks && W.L.hooks[0];
  if (!hk) throw new Error('2. bölümde kanca yok (L.hooks boş ya da tanımsız)');
  const hn = W.L.hints.find(h => h.id === 'showhook');
  if (!hn) throw new Error('vitrin odasının ipucu kaydı yok');
  // G-087: vitrin kancası çıkıntının üstüne taşındı ve nişan yardımı aldı (havuz.mjs sınar); genel kanca mekaniği burada kancanın eski yerinde (oda 5. sütun, 10. satır) ve yardımsız sınanır. gercek: odanın kendi düzeni
  if (!gercek) { hk.x = hn.x + 5 * TS + 8; hk.y = 10 * TS + 8; W.L.vh = null; }
  const c0 = hn.x / TS, ck = { satir: -1, s0: 1e9, s1: -1 };
  for (let r = 3; r < 17; r++) for (let c = c0; c < c0 + 36; c++) if (T(W, c, r) === 2) { if (ck.satir < 0) ck.satir = r; if (r === ck.satir) { ck.s0 = Math.min(ck.s0, c); ck.s1 = Math.max(ck.s1, c); } }
  if (ck.satir < 0) throw new Error('vitrin odasında çıkıntı (tek yönlü platform) yok');
  ck.y = ck.satir * TS; ck.x0 = ck.s0 * TS; ck.x1 = (ck.s1 + 1) * TS;
  return { ...y, hk, c0, ck, asil: { x: hk.x, y: null } };
}
// Lora'nın kancada asılı ortası, oyunda tutunma yarıçapı bu noktaya göre ölçülür; testte ilk tutunmadan öğrenilir
const asili = (W) => cen(W.Kr);
function yerlestir(W, px, face = 1, kdx = -2) {
  const { P, Kr } = W;
  P.x = px; P.y = ZEMIN - P.h - .01; P.vx = P.vy = 0; P.face = face; P.cd = [0, 0, 0, 0, 0, 0, 0]; P.airJumps = 0; P.hpull = null;
  Kr.x = px + kdx; Kr.y = ZEMIN - Kr.h - .01; Kr.vx = Kr.vy = 0; Kr.pull = Kr.thrown = Kr.spin = null; Kr.carried = false; Kr.yank = 0; Kr.anchor = null;
  P.carry = false; tusBirak(W); adim(W, 3);
}
const doldur = W => { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; };
function bekle(W, kosul, sinir, her) { for (let n = 0; n < sinir; n++) { if (kosul()) return n; if (her) her(n); doldur(W); adim(W); } return kosul() ? sinir : -1; }

// yerde sırtla ve fırlat; kancaya tutunursa tutunma karesini, tutunmazsa -1 döndürür
function yerdeFirlat(W, hk, dx) {
  yerlestir(W, hk.x + dx, 1);
  W.pressed.KeyS = true; adim(W);
  if (!W.P.carry) throw new Error('kurulum: Lora sırta alınamadı');
  adim(W, 10); W.pressed.KeyS = true;
  return bekle(W, () => !!W.Kr.anchor, 120);
}
// standart kurulum: Liam kancanın 40 px solunda, yerden fırlatır; Lora tutunur
function tutunmus(y) {
  const n = yerdeFirlat(y.W, y.hk, -40);
  if (n < 0) throw new Error('kurulum: yerden fırlatılan Lora kancaya tutunmadı (Liam kanca x-40)');
  adim(y.W, 30); // Lora asılı, Liam yerde
  if (!y.W.Kr.anchor || !y.W.P.onGround) throw new Error('kurulum: Lora asılı değil ya da Liam yerde değil');
  y.asil = asili(y.W);
  return y;
}
const kancaUzak = (y, b) => Math.hypot(cen(b).x - y.asil.x, cen(b).y - y.asil.y);

// ---------- tutunma ----------
senaryo('normal fırlatma: Lora kancaya tutunur ve asılı kalır', () => {
  const y = tutunmus(yeni()), W = y.W, o = [];
  if (W.Kr.anchor !== y.hk) o.push('Kr.anchor kancanın kendisi değil');
  if (gom(W, W.Kr)) o.push('asılı Lora katı karoya gömülü');
  if (Math.abs(cen(W.Kr).x - y.hk.x) > 1) o.push(`Lora kancanın altında değil (x farkı ${(cen(W.Kr).x - y.hk.x).toFixed(1)})`);
  if (!(W.Kr.y > y.hk.y)) o.push('Lora halkanın altında asılı değil');
  const k0 = [W.Kr.x, W.Kr.y];
  for (let i = 0; i < 90; i++) { W.keys.ArrowRight = i < 20; doldur(W); adim(W); if (W.Kr.x !== k0[0] || W.Kr.y !== k0[1]) { o.push(`asılı Lora yerinden oynadı (kare ${i})`); break; } }
  tusBirak(W);
  if (!W.Kr.anchor) o.push('Liam yakınında yürürken Lora kancayı bıraktı');
  W.draw();
  return { hatalar: y.hatalar, sorun: o };
});
senaryo('topaç fırlatma: Lora kancaya tutunur', () => {
  const y = yeni(), W = y.W; let tut = null;
  for (let dx = -120; dx <= 40 && tut === null; dx += 4) {
    yerlestir(W, y.hk.x + dx, 1, -22); W.P.unl[3] = 1;
    W.pressed.KeyR = true; adim(W);
    if (!W.Kr.spin) throw new Error('kurulum: topaç başlamadı');
    adim(W, 12); W.keys.ArrowRight = true; W.pressed.KeyS = true; adim(W); W.keys.ArrowRight = false;
    if (W.Kr.spin || !W.Kr.thrown && !W.Kr.anchor) throw new Error('kurulum: topaç fırlatılmadı');
    if (bekle(W, () => !!W.Kr.anchor, 120) >= 0) tut = dx;
  }
  if (tut === null) return { hatalar: y.hatalar, sorun: 'hiçbir konumdan (kanca x-120..x+40) topaç fırlatması kancaya tutunmadı' };
  bilgi.push(`topaç fırlatmasıyla tutunma: Liam kanca x${tut >= 0 ? '+' : ''}${tut}`);
  return { hatalar: y.hatalar, sorun: gom(W, W.Kr) ? 'asılı Lora gömülü' : null };
});

// ---------- tutunmayanlar: Lora kancanın tutunma noktasından geçer ama fırlatılmış değildir ----------
function gecis(ad, kur, her, kare = 90) {
  senaryo(ad, () => {
    const y = yeni(), ref = tutunmus(yeni()).asil, W = y.W; y.asil = ref;
    yerlestir(W, y.hk.x - 60, 1);
    kur(W, y);
    let enYakin = 1e9, tutundu = -1;
    for (let i = 0; i < kare; i++) { if (her) her(W, y, i); doldur(W); adim(W); enYakin = Math.min(enYakin, kancaUzak(y, W.Kr)); if (W.Kr.anchor && tutundu < 0) tutundu = i; }
    tusBirak(W);
    const o = [];
    if (tutundu >= 0) o.push(`Lora kancaya tutundu (kare ${tutundu})`);
    if (enYakin > 10) o.push(`kurulum: Lora tutunma noktasına yeterince yaklaşmadı (en yakın ${enYakin.toFixed(1)} px), sınama anlamsız`);
    return { hatalar: y.hatalar, sorun: o };
  });
}
// çekilen Lora: tutunma noktasında havada, Liam yerden Boşluk ile çeker
gecis('Boşluk ile çekilen Lora tutunmaz', (W, y) => { W.Kr.x = y.asil.x - W.Kr.w / 2; W.Kr.y = y.asil.y - W.Kr.h / 2; W.P.x = y.hk.x - 70; W.pressed.Space = true; },
  (W, y, i) => { if (i === 15 && !W.Kr.pull) throw new Error('kurulum: çekiş başlamadı'); });
// savrulan (kablo çekişi, yank) Lora: tutunma noktasından geçecek hızla atılır
gecis('kablo çekişiyle savrulan Lora tutunmaz', (W, y) => { W.Kr.x = y.asil.x - W.Kr.w / 2 - 30; W.Kr.y = y.asil.y - W.Kr.h / 2 + 4; W.Kr.vx = 330; W.Kr.vy = -60; W.Kr.yank = .5; W.Kr.onGround = false; }, null, 40);
// sırttaki Lora: Liam kancanın altında zıplar
gecis('sırtta taşınan Lora tutunmaz', (W, y) => { W.P.x = y.hk.x - 5; W.Kr.x = W.P.x - 2; adim(W, 2); W.pressed.KeyS = true; adim(W); if (!W.P.carry) throw new Error('kurulum: sırta alınamadı'); },
  (W, y, i) => { W.keys.ArrowUp = true; if (i === 2 || i === 24) W.pressed.ArrowUp = true; });
// topaçtaki Lora: Liam havada sabit, Lora'nın yörüngesi tutunma noktasından geçer
gecis('topaçta dönen Lora tutunmaz', (W, y) => { W.P.unl[3] = 1; W.P.x = y.hk.x - 38 - W.P.w / 2; W.P.y = y.asil.y + 2 - W.P.h / 2; W.P.onGround = false; W.Kr.x = W.P.x - 20; W.Kr.y = W.P.y; W.pressed.KeyR = true; },
  (W, y) => { W.P.vy = 0; W.P.y = y.asil.y + 2 - W.P.h / 2; }, 55);

// ---------- Liam'ın çekilişi ----------
senaryo('Boşluk: Liam kancaya çekilir, hızını korur, havada zıplama hakkı yenilenir, bekleme pullCd', () => {
  const y = tutunmus(yeni()), W = y.W, o = [];
  // yoluna sersemlemiş bir zombi koy: çekiliş hasar vermemeli
  const P = W.P, e = W.mkEnemy('walker', (P.x + y.hk.x) / 2, ZEMIN - 40, false);
  const ey = (P.y + y.asil.y) / 2 - e.h / 2; e.y = ey; e.stun = 99; e.vy = 0; W.E.push(e); const hp0 = e.hp;
  W.keys.ArrowUp = true; W.pressed.Space = true; doldur(W); adim(W);
  if (!P.hpull) { tusBirak(W); return { hatalar: y.hatalar, sorun: 'Boşluk ile çekiliş başlamadı (P.hpull yok)' }; }
  let kare = 1, son = null, sp = 0;
  while (P.hpull && kare < 120) { sp = P.hpull.sp; e.y = ey; e.vy = 0; doldur(W); adim(W); kare++; }
  if (P.hpull) o.push('çekiliş 2 sn içinde bitmedi');
  const v = Math.hypot(P.vx, P.vy), d = Math.hypot(cen(P).x - cen(W.Kr).x, cen(P).y - cen(W.Kr).y);
  if (kare > Math.ceil(.6 * 60) + 2) o.push(`çekiliş ${kare} kare sürdü (süre sınırı aşıldı)`);
  if (!(d < 14 + sp / 60 + 1)) o.push(`çekiliş bittiğinde Liam Lora'ya varmamıştı (uzaklık ${d.toFixed(1)} px, ${kare} kare)`);
  const spSon = Math.min(470 * P.pullSp, sp + 1500 / 60 * P.pullSp); // son karede çekiş hızı bir kez daha artar
  if (Math.abs(v - spSon) > 1e-6) o.push(`çekiliş sonunda hız korunmadı (|v| ${v.toFixed(1)}, çekiş hızı ${spSon.toFixed(1)})`);
  if (!(P.vy < -150)) o.push(`çekiliş Liam'ı yukarı fırlatmadı (vy ${P.vy.toFixed(1)})`);
  if (P.airJumps !== 0) o.push(`havada zıplama hakkı yenilenmedi (airJumps ${P.airJumps})`);
  if (Math.abs(P.cd[4] - P.pullCd) > 1e-9) o.push(`Boşluk beklemesi pullCd değil (${P.cd[4]} / ${P.pullCd})`);
  if (!W.Kr.anchor) o.push('çekiliş sonunda Lora kancayı bıraktı');
  const vx0 = P.vx, vy0 = P.vy; doldur(W); adim(W);
  if (Math.abs(P.vy - (vy0 + 1100 / 60)) > .5) o.push(`çekilişten sonraki karede düşey hız yalnız yerçekimiyle değişmedi (${vy0.toFixed(1)} → ${P.vy.toFixed(1)})`);
  if (Math.abs(P.vx - vx0) > 950 / 60 + .5) o.push(`çekilişten sonraki karede yatay hız sıçradı (${vx0.toFixed(1)} → ${P.vx.toFixed(1)})`);
  if (!e.alive || e.hp !== hp0) o.push(`çekiliş yolundaki zombi hasar aldı (hp ${hp0} → ${e.hp}, canlı ${e.alive})`);
  // havada zıplama: yeni hakla bir kez daha zıplanır
  W.pressed.ArrowUp = true; adim(W);
  if (P.airJumps !== 1 || !(P.vy < -300)) o.push(`çekilişten sonra havada zıplanamadı (airJumps ${P.airJumps}, vy ${P.vy.toFixed(1)})`);
  // bekleme: hemen yeniden Boşluk çekiliş başlatmaz
  W.pressed.Space = true; adim(W);
  if (P.hpull) o.push('bekleme dolmadan ikinci çekiliş başladı');
  tusBirak(W);
  return { hatalar: y.hatalar, sorun: o };
});
senaryo('Boşluk havada: çift zıplamadan sonra çekiliş zıplama hakkını geri verir', () => {
  const y = tutunmus(yeni()), W = y.W, P = W.P, o = [];
  W.keys.ArrowUp = true; W.pressed.ArrowUp = true; adim(W, 12); W.pressed.ArrowUp = true; adim(W, 2);
  if (P.airJumps !== 1 || P.onGround) { tusBirak(W); throw new Error(`kurulum: çift zıplama yapılmadı (airJumps ${P.airJumps})`); }
  W.pressed.Space = true; adim(W);
  if (!P.hpull) { tusBirak(W); return { hatalar: y.hatalar, sorun: 'havada Boşluk çekiliş başlatmadı' }; }
  bekle(W, () => !P.hpull, 60);
  if (P.airJumps !== 0) o.push(`çekiliş bitince airJumps ${P.airJumps}`);
  W.pressed.ArrowUp = true; adim(W);
  if (P.airJumps !== 1) o.push('çekilişten sonra havada zıplanamadı');
  tusBirak(W);
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- bırakma ----------
function birak(ad, f) {
  senaryo(`bırakma: ${ad}`, () => {
    const y = tutunmus(yeni()), W = y.W, o = [];
    const r = f(W, y, o);
    if (W.Kr.anchor) o.push('Lora kancayı bırakmadı');
    if (r !== 'yükleme') {
      const k = W.Kr.y; doldur(W); W.Kr.inv = 99; adim(W, 20);
      if (r === 'sıçrama' ? !(W.Kr.y < k - 20) : !(W.Kr.y > k || W.Kr.yank > 0 || W.Kr.carried)) o.push(r === 'sıçrama' ? 'bıraktıktan sonra Lora sıçramadı' : 'bıraktıktan sonra Lora düşmedi ve çekilmedi');
      if (gom(W, W.Kr)) o.push('bıraktıktan sonra Lora gömülü');
    }
    W.draw();
    return { hatalar: y.hatalar, sorun: o };
  });
}
birak('S tuşu', (W, y, o) => { W.pressed.KeyS = true; adim(W); if (W.P.carry || W.Kr.carried) o.push('S Lora\'yı bırakacağına sırta aldı'); });
birak('kablo gerilince (Liam zıplayıp uzaklaşır)', (W, y, o) => {
  let yank = false;
  const n = bekle(W, () => !W.Kr.anchor, 150, i => { W.keys.ArrowLeft = true; W.keys.ArrowUp = true; if (i % 30 === 0) W.pressed.ArrowUp = true; });
  yank = W.Kr.yank > 0; tusBirak(W);
  if (n < 0) o.push('Liam uzaklaşırken 2,5 sn içinde bırakmadı');
  else if (!yank) o.push('kablo bırakması mevcut çekişle (yank) olmadı');
});
// yol b'nin yerde hâli: Liam zıplamadan yürüyerek uzaklaşır; mevcut takılma sıçraması (updCable, ex>70 iken 1,2 sn) Lora'yı kancadan koparır
birak('kablo gerilince, yerde yürüyerek (takılma sıçraması)', (W, y, o) => {
  let havada = -1, sure = -1;
  for (let i = 0; i < 8 * 60; i++) { W.keys.ArrowLeft = true; doldur(W); adim(W); if (!W.P.onGround && havada < 0) havada = i; if (!W.Kr.anchor) { sure = i + 1; break; } }
  const yank = W.Kr.yank > 0; tusBirak(W);
  if (havada >= 0) o.push(`kurulum: Liam ${havada}. karede havalandı, yerde yürüme sınanamadı`);
  if (sure < 0) o.push('Liam yerde 8 sn uzaklaşmaya çalıştı, Lora kancayı bırakmadı');
  else { bilgi.push(`yerde yürüyerek kopma: ${sure} kare (${(sure / 60).toFixed(2)} sn)`); if (yank) o.push('yerde kopma yank ile oldu, takılma sıçramasıyla değil'); }
  return 'sıçrama';
});
birak('Lora hasar alınca', (W, y, o) => { W.Kr.inv = 0; const hp = W.Kr.hp; W.hurtLora(5, W.Kr.x); if (!(W.Kr.hp < hp)) o.push('asılı Lora hasar almadı'); });
birak('bölüm yeniden yüklenince', (W, y, o) => { W.loadStage(); if (W.L.hooks[0] === y.hk) o.push('kanca nesnesi yenilenmedi'); if (W.P.hpull) o.push('P.hpull kaldı'); return 'yükleme'; });
birak('çekiliş sırasında S (çekiliş de biter)', (W, y, o) => { W.pressed.Space = true; adim(W); if (!W.P.hpull) o.push('kurulum: çekiliş başlamadı'); adim(W, 3); W.pressed.KeyS = true; adim(W); if (W.P.hpull) o.push('Lora bırakıldı ama çekiliş sürüyor'); });

// çekiliş sırasında kablo kuralı askıda: Liam kablo boyunun ötesinden çekilince havalanır; kural çalışsa gerilme çekişi Lora'yı koparırdı
senaryo('çekiliş sırasında kablo kuralı askıda: kablo boyunun ötesinden çekiliş Lora\'ya varır', () => {
  const y = tutunmus(yeni()), W = y.W, P = W.P, o = [];
  P.x = y.hk.x - 115; P.vx = P.vy = 0; doldur(W); adim(W);
  const uz = Math.hypot(cen(P).x - cen(W.Kr).x, cen(P).y - cen(W.Kr).y);
  if (!W.Kr.anchor || !P.onGround) return { hatalar: y.hatalar, sorun: 'kurulum: Lora asılı değil ya da Liam yerde değil' };
  if (!(uz > P.cableLen + 10)) return { hatalar: y.hatalar, sorun: `kurulum: Liam kablo boyunun ötesinde değil (${uz.toFixed(1)} px)` };
  W.pressed.Space = true; doldur(W); adim(W);
  if (!P.hpull) return { hatalar: y.hatalar, sorun: W.Kr.anchor ? 'çekiliş başlamadı' : `çekilişin ilk karesinde Lora kancadan koptu, çekiliş bitti (Kr.yank ${W.Kr.yank.toFixed(2)})` };
  let kopma = -1, kare = 0;
  for (; P.hpull && kare < 60; kare++) { doldur(W); adim(W); if (!W.Kr.anchor && kopma < 0) kopma = kare; }
  const d = Math.hypot(cen(P).x - cen(W.Kr).x, cen(P).y - cen(W.Kr).y);
  if (kopma >= 0) o.push(`çekiliş sırasında Lora kancadan koptu (kare ${kopma}, Kr.yank ${W.Kr.yank.toFixed(2)})`);
  if (!(d < 14 + 470 * P.pullSp / 60 + 1)) o.push(`çekiliş Lora'ya varmadan bitti (uzaklık ${d.toFixed(1)} px, ${kare} kare)`);
  bilgi.push(`kablo boyunun ötesinden (${uz.toFixed(0)} px) çekiliş: ${kare + 1} kare`);
  return { hatalar: y.hatalar, sorun: o };
});
senaryo('bırakınca aynı kancaya hemen yeniden tutunmaz, bir süre sonra tutunur', () => {
  const y = tutunmus(yeni()), W = y.W, o = [];
  const kx = W.Kr.x, ky = W.Kr.y;
  W.pressed.KeyS = true; adim(W);
  if (W.Kr.anchor) return { hatalar: y.hatalar, sorun: 'kurulum: S ile bırakmadı' };
  let n = -1;
  for (let i = 0; i < 120; i++) { W.Kr.x = kx; W.Kr.y = ky; W.Kr.vx = W.Kr.vy = 0; W.Kr.thrown = { hit: new Set(), t: 0 }; doldur(W); adim(W); if (W.Kr.anchor) { n = i + 1; break; } }
  if (n < 0) o.push('2 sn boyunca yeniden tutunmadı');
  else { bilgi.push(`yeniden tutunma beklemesi ölçümü: ${n} kare (${(n / 60).toFixed(2)} sn)`); if (n < 10) o.push(`bırakınca hemen (${n} kare) yeniden tutundu`); }
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- kontrol noktası ve restart ----------
senaryo('kontrol noktası: anchor ve hpull kaydedilmez; restart (kontrol noktası yolu) sonrası temiz', () => {
  const y = tutunmus(yeni()), W = y.W, o = [];
  W.pressed.Space = true; adim(W);
  if (!W.P.hpull) o.push('kurulum: çekiliş başlamadı');
  W.saveCk();
  const K = JSON.parse(W.S.ck.K), P = JSON.parse(W.S.ck.P);
  if (K.anchor) o.push('kontrol noktası Kr.anchor\'ı kaydetti');
  if (P.hpull) o.push('kontrol noktası P.hpull\'u kaydetti');
  W.gameOver('test', 'test');
  if (W.S.mode !== 'dead') return { hatalar: y.hatalar, sorun: [...o, 'ölüm ekranına geçmedi'] };
  W.restart();
  if (W.S.mode !== 'play') o.push(`restart sonrası mod ${W.S.mode}`);
  if (W.Kr.anchor) o.push('restart sonrası Kr.anchor dolu');
  if (W.P.hpull) o.push('restart sonrası P.hpull dolu');
  adim(W, 30);
  if (!W.Kr.onGround) o.push('dönüşte Lora yerde değil');
  return { hatalar: y.hatalar, sorun: o };
});
// Boss alanında kanca yok; boss dövüşü Lora alanın içindeyken başlar (Kr.x > x0+24), asılı Lora ile başlayamaz.
// Kaydın anchor'ı dışarıda bıraktığını görmek için yapay durum: Lora ve Liam alanın içinde, Kr.anchor elle kancaya bağlı.
senaryo('restart (boss dövüşü yolu): anchor boss kaydına girmez, dönüşte temiz (yapay durum)', () => {
  const y = tutunmus(yeni()), W = y.W, o = [], a = W.L.bossA;
  W.P.x = a.x0 + 200; W.P.y = a.y - W.P.h - .01; W.P.vx = W.P.vy = 0; W.Kr.x = a.x0 + 160; W.Kr.y = a.y - 60; W.Kr.anchor = y.hk;
  const n = bekle(W, () => W.inBossFight(), 60);
  if (n < 0) return { hatalar: y.hatalar, sorun: 'kurulum: boss dövüşü 1 sn içinde başlamadı' };
  if (!W.Kr.anchor) return { hatalar: y.hatalar, sorun: 'kurulum: boss dövüşü başladığında Lora artık asılı değildi, sınama anlamsız' };
  if (JSON.parse(W.S.bck.K).anchor) o.push('boss kaydı Kr.anchor\'ı içeriyor');
  W.Kr.inv = 0; W.Kr.hp = 1; W.hurtLora(9999, W.Kr.x);
  if (bekle(W, () => W.S.mode === 'dead', 120) < 0) return { hatalar: y.hatalar, sorun: [...o, 'ölüm ekranına geçmedi'] };
  if (!W.inBossFight()) return { hatalar: y.hatalar, sorun: [...o, 'kurulum: ölümde inBossFight false'] };
  adim(W, 30); W.restart();
  if (W.S.mode !== 'play') o.push(`restart sonrası mod ${W.S.mode}`);
  if (W.Kr.anchor) o.push('boss restart sonrası Kr.anchor dolu');
  if (W.P.hpull) o.push('boss restart sonrası P.hpull dolu');
  adim(W, 30); W.draw();
  const d = durumDenetle(W); if (d.length) o.push(d.join('; '));
  return { hatalar: y.hatalar, sorun: o };
});

// ---------- vitrin odası ----------
const ustte = (W, ck) => W.P.onGround && Math.abs(W.P.y + W.P.h - ck.y) < 1 && W.P.x + W.P.w > ck.x0 && W.P.x < ck.x1;
senaryo('vitrin: kancayla çıkıntıya çıkılır', () => {
  const y = tutunmus(yeni(TOHUM, true)), W = y.W, P = W.P;
  W.keys.ArrowUp = true; W.pressed.Space = true; adim(W);
  if (!P.hpull) { tusBirak(W); return { hatalar: y.hatalar, sorun: 'çekiliş başlamadı' }; }
  const n = bekle(W, () => ustte(W, y.ck), 240, () => { W.keys.ArrowRight = true; W.keys.ArrowUp = true; if (!P.hpull && P.vy > -60 && P.airJumps === 0 && !P.onGround) W.pressed.ArrowUp = true; });
  tusBirak(W);
  return { hatalar: y.hatalar, sorun: n < 0 ? `4 sn içinde çıkıntıya çıkılamadı (Liam x ${P.x.toFixed(0)} ayak ${(P.y + P.h).toFixed(0)}, çıkıntı y ${y.ck.y} x ${y.ck.x0}..${y.ck.x1})` : null };
});
// Kapsam: Q'suz yürüme, zıplama, çift zıplama (her zamanlama), sağa/sola/yerinde, maxAir 1; duvar sekmesi için çevrede duvar olmadığı denetlenir.
// Kapsam dışı (aşağıda yalnız bilgi satırı): havada Q (saldırıda yerçekimi azalır) ve maxAir 2 (Sıçrama İticileri yükseltmesi); ikisiyle de çıkılabiliyor.
senaryo('vitrin: Q\'suz zıplama, çift zıplama ve duvar sekmesiyle çıkılamaz (maxAir 1)', () => {
  const y = yeni(), W = y.W, P = W.P, o = [], ck = y.ck;
  if (P.maxAir !== 1) throw new Error(`kurulum: maxAir ${P.maxAir}, 1 bekleniyordu`);
  let enYuksek = 1e9, cikti = null, deneme = 0;
  const bas = [[ck.x0 - 40, 1], [(ck.x0 + ck.x1) / 2, 1], [(ck.x0 + ck.x1) / 2, -1], [ck.x1 + 30, -1]];
  for (const [px, yon] of bas) for (const ok of [0, 1]) for (let d = 0; d <= 46; d += (d < 30 ? 1 : 4)) {
    deneme++; yerlestir(W, px, yon, 30 * -yon);
    for (let i = 0; i < 110; i++) {
      W.keys.ArrowUp = true; if (ok) W.keys[yon > 0 ? 'ArrowRight' : 'ArrowLeft'] = true;
      if (i === 0 || (d && i === d)) W.pressed.ArrowUp = true;
      doldur(W); adim(W);
      enYuksek = Math.min(enYuksek, P.y + P.h);
      if (ustte(W, ck) && !cikti) cikti = `x ${px.toFixed(0)} yön ${yon} ok ${ok} çift zıplama karesi ${d}`;
    }
    tusBirak(W);
  }
  // komşu odaların (solda galeri, sağda çatal odası) zemin üstündeki durulabilen yüzeylerinden çıkıntıya doğru zıplayıp çift zıplama
  const komsu = [];
  for (const [k0, k1] of [[y.c0 - 36, y.c0 - 1], [y.c0 + 36, y.c0 + 71]]) for (let r = 3; r < 17; r++) { let b = -1; for (let c = k0; c <= k1 + 1; c++) { const v = c <= k1 ? T(W, c, r) : 0, ok = c <= k1 && (v === 1 || v === 2 || v === 5) && T(W, c, r - 1) === 0; if (ok && b < 0) b = c; if (!ok && b >= 0) { komsu.push({ r, s0: b, s1: c - 1 }); b = -1; } } }
  if (!komsu.length) o.push('kurulum: komşu odalarda zemin üstü platform bulunamadı');
  for (const u of komsu) { const yon = u.s0 > y.c0 ? -1 : 1; for (const ax of yon < 0 ? [u.s0 * TS, u.s0 * TS + 2 * TS] : [(u.s1 + 1) * TS - P.w - 1, (u.s1 - 1) * TS]) for (let d = 1; d <= 46; d++) {
    deneme++; yerlestir(W, ax, yon, -20 * yon); P.y = u.r * TS - P.h - .01; P.onGround = false; W.Kr.x = ax - 20 * yon; W.Kr.y = u.r * TS - W.Kr.h - .01; adim(W, 3);
    if (!P.onGround) continue;
    for (let i = 0; i < 120; i++) { W.keys.ArrowUp = true; W.keys[yon < 0 ? 'ArrowLeft' : 'ArrowRight'] = true; if (i === 0 || i === d) W.pressed.ArrowUp = true; doldur(W); adim(W); if (ustte(W, ck) && !cikti) cikti = `komşu platformdan (satır ${u.r}, sütun ${u.s0}..${u.s1}) x ${ax} çift zıplama karesi ${d}`; }
    tusBirak(W);
  } }
  bilgi.push(`vitrin komşu platformları: ${komsu.map(u => `satır ${u.r} sütun ${u.s0 - y.c0}..${u.s1 - y.c0}`).join(', ')} (vitrine göre)`);
  if (cikti) o.push(`Q'suz zıplama/çift zıplamayla (maxAir 1) çıkıntıya çıkıldı: ${cikti}`);
  if (!(enYuksek > ck.y)) o.push(`Q'suz zıplama/çift zıplamayla (maxAir 1) ayak çıkıntı hizasına ulaştı (en yüksek ayak y ${enYuksek.toFixed(1)}, çıkıntı y ${ck.y})`);
  // duvar sekmesi: çıkıntının yatayda 14 karo çevresinde, çıkıntı satırının 3 üstünden zemine kadar katı karo (duvar) yok
  for (let c = ck.s0 - 14; c <= ck.s1 + 14; c++) for (let r = ck.satir - 3; r < 17; r++) if (sol(T(W, c, r))) { o.push(`çıkıntı yakınında duvar sekmesine yarayan katı karo var (sütun ${c}, satır ${r})`); c = 1e9; break; }
  bilgi.push(`kancasız, Q'suz, maxAir 1: ${deneme} deneme, en yüksek ayak y ${enYuksek.toFixed(1)}, çıkıntı y ${ck.y} (pay ${(enYuksek - ck.y).toFixed(1)} px)`);
  return { hatalar: y.hatalar, sorun: o };
});
// Kapsam dışı ölçüm (geçme/kalma koşulu değil): havada Q zinciriyle çift zıplama ve maxAir 2 ile üçlü zıplama çıkıntıya çıkarıyor mu?
senaryo('vitrin bilgi: Q zinciri ve maxAir 2 ile kancasız deneme (ölçüm)', () => {
  const y = yeni(), W = y.W, P = W.P, ck = y.ck, orta = (ck.x0 + ck.x1) / 2;
  const kos = (px, maxAir, plan) => { yerlestir(W, px, 1, -30); P.maxAir = maxAir; let en = 1e9, ust = false;
    for (let i = 0; i < 130; i++) { W.keys.ArrowUp = true; plan(i); doldur(W); adim(W); en = Math.min(en, P.y + P.h); if (ustte(W, ck)) ust = true; }
    tusBirak(W); P.maxAir = 1; return { en, ust }; };
  let q = { en: 1e9, ust: false, ad: '' };
  for (const [px, sag] of [[ck.x0 - 30, 1], [orta, 0]]) for (const q0 of [2, 3]) for (let d = 20; d <= 42; d += 2) {
    const r = kos(px, 1, i => { if (i === 0 || i === d) W.pressed.ArrowUp = true; if (i >= q0 && (i - q0) % 9 === 0 && (i - q0) / 9 < 6) W.pressed.KeyQ = true; if (sag && i > 6) W.keys.ArrowRight = true; });
    if (r.ust && !q.ust || (r.ust === q.ust && r.en < q.en)) q = { ...r, ad: `x ${px.toFixed(0)}, Q ${q0}. kareden 9 karede bir, çift zıplama ${d}. kare${sag ? ', 6. kareden sonra sağ' : ''}` };
  }
  let m = { en: 1e9, ust: false, ad: '' };
  for (let d1 = 18; d1 <= 26; d1 += 2) for (let d2 = d1 + 14; d2 <= d1 + 26; d2 += 2) {
    const r = kos(orta, 2, i => { if (i === 0 || i === d1 || i === d2) W.pressed.ArrowUp = true; });
    if (r.ust && !m.ust || (r.ust === m.ust && r.en < m.en)) m = { ...r, ad: `zıplama kareleri 0/${d1}/${d2}` };
  }
  bilgi.push(`kapsam dışı, havada Q + çift zıplama (maxAir 1): en yüksek ayak y ${q.en.toFixed(1)}, çıkıntıya ${q.ust ? 'ÇIKILDI' : 'çıkılmadı'} (${q.ad})`);
  bilgi.push(`kapsam dışı, maxAir 2 (Sıçrama İticileri), Q'suz: en yüksek ayak y ${m.en.toFixed(1)}, çıkıntıya ${m.ust ? 'ÇIKILDI' : 'çıkılmadı'} (${m.ad})`);
  return { hatalar: y.hatalar, sorun: null };
});
// duman botu vitrin odasının başından bırakılır: hata yok; havuzu geçemezse (G-076, kanca zorunlu) kancayla geçilir
senaryo('vitrin: duman botu odadan geçer', () => {
  const o = [];
  for (const tohum of [1, 2]) {
    const y = yeni(tohum, true), W = y.W;
    yerlestir(W, y.c0 * TS + 8, 1, -20);
    const bitis = (y.c0 + 36) * TS;
    let k = 0;
    for (; k < 30 * 60 && W.P.x < bitis; k++) {
      W.keys.ArrowRight = true;
      if (k % 14 === 0) W.pressed.KeyQ = true;
      if (k % 47 === 0) W.pressed.ArrowUp = true;
      if (k % 131 === 0) W.pressed.Space = true;
      if (k % 173 === 0) W.pressed.KeyW = true;
      if (k % 211 === 0) W.pressed.KeyE = true;
      if (k % 307 === 0) W.pressed.KeyR = true;
      if (k % 401 === 0) W.pressed.KeyA = true;
      doldur(W); adim(W); if (k % 6 === 0) W.draw();
    }
    tusBirak(W);
    // G-076: odada kanca zorunlu (çıkıntının altında asit havuzu). Rastgele bot havuzu geçemezse kancayla geçiş denenir:
    // Lora kancaya fırlatılır, Boşluk ile çekilir, çift zıplamayla çıkıntıya çıkılır, Liam çıkıntıdan sağa yürür
    if (W.P.x < bitis) {
      tutunmus(y); W.keys.ArrowUp = true; W.pressed.Space = true; adim(W);
      bekle(W, () => ustte(W, y.ck), 240, () => { W.keys.ArrowRight = true; W.keys.ArrowUp = true; if (!W.P.hpull && W.P.vy > -60 && W.P.airJumps === 0 && !W.P.onGround) W.pressed.ArrowUp = true; }); tusBirak(W);
      for (k = 0; k < 15 * 60 && W.P.x < bitis; k++) { W.keys.ArrowRight = true; doldur(W); adim(W); if (k % 6 === 0) W.draw(); }
      tusBirak(W);
    }
    if (W.P.x < bitis) o.push(`tohum ${tohum}: bot odayı geçemedi, kancayla da geçilemedi (x ${W.P.x.toFixed(0)} / ${bitis})`);
    const d = durumDenetle(W); if (d.length) o.push(`tohum ${tohum}: ${d.join('; ')}`);
    if (y.hatalar.length) o.push(`tohum ${tohum}: console.error ${y.hatalar[0].split('\n')[0]}`);
  }
  return { hatalar: [], sorun: o };
});

if (sorunlar.length) {
  console.log(`KANCA: KALDI (${sorunlar.length}/${senaryoSayisi} senaryo)`);
  for (const s of sorunlar) console.log('  - ' + s);
  for (const b of bilgi) console.log('  bilgi: ' + b);
  process.exit(1);
}
for (const b of bilgi) console.log('  bilgi: ' + b);
console.log(`KANCA: GEÇTİ (${senaryoSayisi} senaryo: tutunma, tutunmayanlar, çekiliş ve kablo askısı, dört bırakma yolu (b: havada ve yerde), yeniden tutunma beklemesi, kontrol noktası ve restart, vitrin odası, duman botu)`);
