// Kapı 2: duman testi. Oyun Node içinde yüklenir; her bölüm basit bir botla oynatılır, çizim kodu da çalıştırılır.
// Hata fırlatılırsa, console.error yazılırsa ya da sayısal durum bozulursa kalır.
// Ses açık koşar (sahte AudioContext): sahte ses hatası/uyarısı console.error gibi sayılır; ses yolu hiç çalışmadıysa da kalır.
// Tek sıradaki tohumlarda müzik AudioBuffer yolundan (http), çift sıradakilerde <audio> öğesi yolundan (file://) çalar.
// Çalıştırma: node araclar/test/duman.mjs [--saniye 40] [--tohum 1,2,3] [--dosya yol]
import { oyunuYukle, adim, bolumBaslat, durumDenetle, sesOzeti } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const SANIYE = +arg('saniye', 40), TOHUMLAR = String(arg('tohum', '1,2')).split(',').map(Number), DOSYA = arg('dosya', undefined);
// Bölüm 1-5 tabanları (indeks = bölüm-1). Ölçü: tohum 1,2, bölüm başına 40 sn, en düşük değerin yarısı.
// Öldürme en düşükleri 3,5,7,11,15; verilen hasar en düşükleri 148,248,448,758,1286 (main 291b161).
const TABAN_OLDURME = [1, 2, 3, 5, 7], TABAN_HASAR = [65, 124, 224, 379, 643]; /* G-079: düşman Lora'ya yöneldiği için bot daha az vuruyor; 74→65 (lider kararı) */
const TUS = { preventDefault() {}, repeat: false };
const sorunlar = [];
const kaydet = (nerede, e) => sorunlar.push(`[${nerede}] ${(e && e.stack) ? e.stack.split('\n').slice(0, 4).join(' | ') : e}`);

const sesler = [], oyundaCagrilan = new Set();
function dene(nerede, f) { try { return f(); } catch (e) { kaydet(nerede, e); return undefined; } }

for (const [ti, tohum] of TOHUMLAR.entries()) {
  const muzik = ti % 2 ? 'oge' : 'tampon';
  const y = dene(`yükleme tohum=${tohum}`, () => oyunuYukle({ dosya: DOSYA, tohum, muzik }));
  if (!y) continue;
  sesler.push(y.ses);
  const { W, hatalar } = y;
  const hataAl = nerede => { for (const h of hatalar.splice(0)) kaydet(nerede + ' console.error', h.split('\n').slice(0, 3).join(' | ')); };

  // başlık ekranı
  dene(`başlık çizimi tohum=${tohum}`, () => { W.S.mode = 'title'; W.draw(); });
  hataAl('başlık');

  for (let bolum = 1; bolum <= 5; bolum++) {
    const ad = `bölüm ${bolum} tohum=${tohum}`;
    if (dene(ad + ' başlatma', () => { bolumBaslat(W, bolum); return 1; }) === undefined) continue;
    if (!W.L || !W.L.station) { kaydet(ad, 'bölüm üretilemedi (L ya da pilon yok)'); continue; }
    // verilen hasar: düşman canındaki her adımdaki düşüş (öldürülüp silinen düşman da sayılır)
    let hasar = 0, onceki = new Map(W.E.map(e => [e, e.hp]));
    const hasarTara = () => { for (const [e, h] of onceki) if (typeof e.hp === 'number' && h > e.hp) hasar += h - e.hp; onceki = new Map(W.E.map(e => [e, e.hp])); };
    // L2 tırmanış kapısı (K-027) Lora'nın kancaya tutunmasını ister; bot bunu yapamaz. Kapıyı yalnız bu botta test kısayoluyla aç
    // (oyunun kendi cgOpen'ı, __W üzerinden); kapının mantığı tirmanis.mjs'de sınanır.
    let kisayol = '';
    if (W.L.cg && dene(ad + ' tırmanış kapısı kısayolu', () => { W.cgOpen(1); return 1; })) kisayol = ', tırmanış kapısı test kısayoluyla açıldı';
    let durdu = false, maxX = W.P.x, x0 = W.P.x;
    for (let k = 0; k < SANIYE * 60 && !durdu; k++) {
      // bot: sağa yürü, düzenli saldır ve zıpla, ara sıra yetenek ve çekiş kullan; enerji dolu tutulur (ölüm ayrı sınanır)
      W.keys.ArrowRight = true;
      if (k % 14 === 0) W.pressed.KeyQ = true;
      if (k % 47 === 0) W.pressed.ArrowUp = true;
      if (k % 131 === 0) W.pressed.Space = true;
      if (k % 173 === 0) W.pressed.KeyW = true;
      if (k % 211 === 0) W.pressed.KeyE = true;
      if (k % 307 === 0) W.pressed.KeyR = true;
      if (k % 401 === 0) W.pressed.KeyA = true;
      if (W.S.mode === 'play') { W.P.en = W.P.maxEn; W.Kr.hp = W.Kr.maxHp; }
      try { adim(W); if (k % 6 === 0) W.draw(); } catch (e) { kaydet(`${ad} adım ${k} mod=${W.S.mode}`, e); durdu = true; }
      if (k % 30 === 0) { const s = dene(ad + ' durum', () => durumDenetle(W)); if (s && s.length) { kaydet(`${ad} adım ${k}`, s.join('; ')); durdu = true; } }
      if (W.P && W.P.x > maxX) maxX = W.P.x;
      hasarTara();
      // ara sahne ya da yükseltme ekranı açıldıysa ilerlet
      if (W.S.mode === 'cine' && k % 20 === 0) W.onKey('Enter', TUS);
      if (W.S.mode === 'pickup' && k % 20 === 0) W.onKey('Enter', TUS);
      if (W.S.mode === 'upgrade') dene(ad + ' yükseltme', () => { W.S.upT = -1e9; W.chooseUp(0); });
    }
    W.keys.ArrowRight = false;
    hataAl(ad);
    if (!W.MUS.src || !W.MUS.tr.length) kaydet(ad, `müzik çalmıyor (müzik yolu ${muzik}, MUS.key=${W.MUS.key}, parça ${W.MUS.tr.length})`);
    console.log(`  ${ad}: ilerleme ${Math.round(maxX - x0)} px, öldürme ${W.S.kills}, mod ${W.S.mode}, düşman ${W.E.length}${kisayol}`);
    console.log(`    taban: öldürme ${W.S.kills} >= ${TABAN_OLDURME[bolum - 1]}, verilen hasar ${Math.round(hasar)} >= ${TABAN_HASAR[bolum - 1]}`);
    if (W.S.kills < TABAN_OLDURME[bolum - 1]) kaydet(ad, `öldürme ${W.S.kills} taban ${TABAN_OLDURME[bolum - 1]} altında`);
    if (hasar < TABAN_HASAR[bolum - 1]) kaydet(ad, `verilen hasar ${Math.round(hasar)} taban ${TABAN_HASAR[bolum - 1]} altında`);

    // ölüm ve kontrol noktasından dönüş
    dene(ad + ' ölüm', () => {
      bolumBaslat(W, bolum);
      adim(W, 30); W.gameOver('test', 'test');
      if (W.S.mode !== 'dead') throw new Error('gameOver sonrası mod dead değil: ' + W.S.mode);
      adim(W, 30); W.draw(); W.restart();
      if (W.S.mode !== 'play') throw new Error('restart sonrası mod play değil: ' + W.S.mode);
      adim(W, 60); W.draw();
      const s = durumDenetle(W); if (s.length) throw new Error(s.join('; '));
    });
    hataAl(ad + ' ölüm');
  }

  // ara sahneler: her birini Enter ile sonuna kadar ilerlet
  for (const id of Object.keys(W.CINE)) {
    dene(`ara sahne ${id} tohum=${tohum}`, () => {
      bolumBaslat(W, 1);
      let bitti = false; W.playCine(id, () => { bitti = true; });
      // ara sahneler tuş olayıyla ilerler (onKey); her çekim birkaç kare çizilir
      for (let k = 0; k < 60 * 120 && !bitti; k++) { if (k % 12 === 0) W.onKey('Enter', TUS); adim(W); if (k % 4 === 0) W.draw(); }
      if (!bitti) throw new Error('ara sahne 120 saniyede bitmedi (Enter ile ilerlemiyor)');
    });
    hataAl('ara sahne ' + id);
  }
  // oynanışta (tarama öncesi) çağrılan sfx fonksiyonları
  for (const [k, v] of Object.entries(y.ses.sfxSay)) if (v) oyundaCagrilan.add(k);

  // bot her sesi tetiklemez; her sfx fonksiyonunu argümansız ve birkaç argümanla bir kez doğrudan çalıştır
  for (const k of Object.keys(W.sfx)) for (const x of [undefined, 0, 1, 3, 4]) dene(`sfx.${k}(${x}) tohum=${tohum}`, () => W.sfx[k](x));
  hataAl('sfx taraması');
}

// ses yolu gerçekten çalıştı mı (sahte ses kurulmadıysa ya da sfx hiç çağrılmadıysa kapı anlamsız olur)
const so = sesOzeti(sesler);
console.log('  ' + so.metin);
if (sesler.length !== TOHUMLAR.length) kaydet('ses', `${TOHUMLAR.length} yüklemeden ${sesler.length} tanesinde sahte ses kuruldu`);
console.log(`  ses: oynanışta (doğrudan tarama öncesi) çağrılan sfx: ${oyundaCagrilan.size}/${so.cagrilan.length + so.cagrilmayan.length}`);
if (oyundaCagrilan.size < 15 || so.baslat < 100) kaydet('ses', `ses yolu az çalıştı: oynanışta ${oyundaCagrilan.size} sfx fonksiyonu, ${so.baslat} start`);
if (so.cagrilmayan.length) kaydet('ses', `doğrudan taramaya rağmen çağrılmayan sfx: ${so.cagrilmayan.join(' ')}`);
if (TOHUMLAR.length > 1 && !so.oynat) kaydet('ses', '<audio> öğesi yolunda müzik hiç play edilmedi');

if (sorunlar.length) { console.error(`KALDI duman: ${sorunlar.length} sorun`); for (const s of sorunlar.slice(0, 40)) console.error(' - ' + s); process.exit(1); }
console.log(`GEÇTİ duman: tohum ${TOHUMLAR.join(',')}, bölüm başına ${SANIYE} sn`);
process.exit(0);
