// Ölçüm (kapı değil): bölüm süresi, bot ölüm sayısı, can/enerji, en yoğun sahnede kare süresi.
// Bot "yalnız kılıç": sağa yürür, Q ile vurur, zıplar; arkasında yakın düşman varsa döner. Enerji/can doldurulmaz.
// Bulmaca kapıları (tırmanış, kanal) bot yapamadığı için kapıya gelince test kısayoluyla açılır.
// Çalıştırma: node araclar/test/uzunluk_olcum.mjs [--tohum 1,2,3,4,5,6] [--bolum 1,2,3,4,5] [--saniye 600] [--dosya yol]
import { oyunuYukle, adim, bolumBaslat } from './kosum.mjs';

const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : vars; };
const TOHUMLAR = String(arg('tohum', '1,2,3,4,5,6')).split(',').map(Number), BOLUMLER = String(arg('bolum', '1,2,3,4,5')).split(',').map(Number);
const SANIYE = +arg('saniye', 600), DOSYA = arg('dosya', undefined);
const DOLU = process.argv.includes('--dolu'); /* süre ölçümü: enerji ve Lora canı her karede doldurulur (duman botu gibi) */
const AYRINTI = process.argv.includes('--ayrinti');
const TUS = { preventDefault() {}, repeat: false };
const sonuc = {};
for (const b of BOLUMLER) sonuc[b] = { sure: [], olum: [], bitti: 0, hpOrt: [], enOrt: [], hpMin: [], zombi: [], oda: [], kare: [], kurtar: [] };
for (const tohum of TOHUMLAR) for (const bolum of BOLUMLER) {
  const { W } = oyunuYukle({ dosya: DOSYA, tohum: tohum * 101 + bolum, ses: false });
  bolumBaslat(W, bolum);
  const r = sonuc[bolum];
  r.zombi.push(W.L.spawns.length);
  let enX = W.P.x, enK = 0, enK2 = 0, kurtar = 0, sonX = 0, dur = 0, olum = 0, k = 0, hpT = 0, enT = 0, n = 0, hpMin = 1e9, bitti = false, enY = 0;
  const hedef = W.L.station.x - 30;
  for (; k < SANIYE * 60; k++) {
    const P = W.P;
    if (W.S.mode === 'play') {
      if (P.x >= hedef || W.S.stDone) { bitti = true; break; }
      // en yakın erişilebilir düşmana yürü, yakınsa vur; yoksa sağa git. Önünde çukur/duvar varsa zıpla.
      let hd = null, hdx = 1e9;
      for (const e of W.E) { if (!(e.hp > 0)) continue; const dx = e.x - P.x, dy = e.y - P.y; if (Math.abs(dx) < 200 && dy > -70 && dy < 60 && Math.abs(dx) < Math.abs(hdx)) { hd = e; hdx = dx; } }
      let yon = 1;
      if (hd) yon = Math.abs(hdx) < 18 ? 0 : Math.sign(hdx);
      if (hd && Math.abs(hdx) < 18) { W.keys.ArrowRight = false; W.keys.ArrowLeft = false; if (k % 8 === 0) { if (Math.sign(hdx || 1) !== P.face) (hdx > 0 ? (W.keys.ArrowRight = true) : (W.keys.ArrowLeft = true)); } }
      else { W.keys.ArrowRight = yon > 0; W.keys.ArrowLeft = yon < 0; }
      if (hd && Math.abs(hdx) < 46 && k % 9 === 0) W.pressed.KeyQ = true;
      const C = W.L.cols, T = W.L.t, fx = Math.floor((P.x + (yon || 1) * 26) / 16), fy = Math.floor((P.y + 2) / 16), tt = (x, y) => (x < 0 || x >= C || y < 0 || y >= W.L.rows) ? 1 : T[y * C + x];
      const kat = v => v === 1 || v === 2 || v === 5 || v === 4;
      if (P.onGround && yon && (!kat(tt(fx, fy)) || kat(tt(fx, fy - 1)) || kat(tt(fx, fy - 2)))) W.pressed.ArrowUp = true;
      if (Math.abs(P.x - sonX) < 1) dur++; else dur = 0; sonX = P.x;
      if (dur > 40 && k % 20 === 0) W.pressed.ArrowUp = true;
      if (!P.onGround && P.vy > 0 && k % 6 === 0 && dur > 20) W.pressed.ArrowUp = true;
      if (!P.onGround && P.vy > 40 && yon) { const gx = Math.floor((P.x + yon * 20) / 16); let yer = false; for (let d = 0; d < 5; d++) if (kat(tt(gx, fy + d))) yer = true; if (!yer) W.pressed.ArrowUp = true; }
      if (W.L.cg && dur > 30 && P.x > W.L.cg.x0 + 8 * 16 && P.x < W.L.cg.x0 + 14 * 16) { P.x = W.L.cg.x0 + 15 * 16; P.y = 13 * 16 - P.h - 1; P.vx = P.vy = 0; } /* çıkıntıya kancasız çıkılamaz (tirmanis.mjs); oyuncu Lora'yla çıkar, bot ışınlanır */
      if (W.L.cg && !W.L.cg.open && P.x > W.L.cg.gc * 16 - 320) W.cgOpen(1);
      if (W.L.m3 && !W.L.m3.open && P.x > W.L.m3.gc * 16 - 200) { const m = W.L.m3; m.open = true; for (let y = 0; y < 17; y++) { const i = y * W.L.cols + m.gc; if (W.L.t[i] === 4) W.L.t[i] = 0; } } /* m3Open kancada yok; sessiz eşdeğeri */
      if (P.x > enX + 8) { enX = P.x; enK = k; enK2 = k; }
      if (W.E.some(e => e.hp > 0 && Math.abs(e.x - P.x) < 250 && Math.abs(e.y - P.y) < 160)) { if (k - enK2 < 1200) enK = Math.max(enK, k - 300); } /* dövüşteyken ışınlama yok (20 sn'ye kadar; erişilemeyen düşmana takılırsa yine ışınla) */
      if (k - enK > 360) { if (AYRINTI) console.log(`  ışınla t${tohum} b${bolum} ${(k / 60) | 0}s x ${(P.x / 16) | 0},${(P.y / 16) | 0} yakın ${W.E.filter(e => e.hp > 0 && Math.abs(e.x - P.x) < 200).map(e => e.type + "@" + ((e.x / 16) | 0) + "," + ((e.y / 16) | 0)).join(" ")}`); { const tx = Math.floor((P.x + 80) / 16); let ry = 3; while (ry < W.L.rows - 1 && !(kat(tt(tx, ry)) && !kat(tt(tx, ry - 1)) && !kat(tt(tx, ry - 2)))) ry++; P.x = tx * 16 + 3; P.y = ry * 16 - P.h - 1; P.vx = P.vy = 0; } enK = k; enK2 = k; kurtar++; } /* 6 sn ilerleme yoksa (çukur, çıkıntı) ileri-yukarı ışınla; süre cezası olarak kalır */
      if (DOLU) { P.en = P.maxEn; W.Kr.hp = W.Kr.maxHp; }
      hpT += W.Kr.hp / W.Kr.maxHp; enT += P.en / P.maxEn; n++; if (W.Kr.hp < hpMin) hpMin = W.Kr.hp;
    } else { W.keys.ArrowRight = W.keys.ArrowLeft = false; }
    if (['clear', 'choice', 'upgrade'].includes(W.S.mode)) { bitti = true; break; }
    if (W.S.mode === 'dead' && k % 30 === 0) { olum++; if (AYRINTI) console.log(`  t${tohum} b${bolum} ölüm ${(k / 60) | 0}s x ${(W.P.x / 16) | 0}/${(hedef / 16) | 0} en ${W.P.en | 0} lora ${W.Kr.hp | 0} E ${W.E.length}`); W.restart(); }
    if ((W.S.mode === 'cine' || W.S.mode === 'pickup') && k % 20 === 0) W.onKey('Enter', TUS);
    const ne = W.E.filter(e => e.hp > 0).length;
    if (k % 3 === 0) { const t0 = process.hrtime.bigint(); adim(W); W.draw(); r.kare.push([ne, Number(process.hrtime.bigint() - t0) / 1e6]); }
    else adim(W);
  }
  if (AYRINTI && !bitti) console.log(`  t${tohum} b${bolum} bitmedi: x ${(W.P.x / 16) | 0},${(W.P.y / 16) | 0} hedef ${(hedef / 16) | 0} mod ${W.S.mode} düşman ${W.E.filter(e => e.hp > 0).map(e => e.type + '@' + ((e.x / 16) | 0) + ',' + ((e.y / 16) | 0)).join(' ')} arena ${JSON.stringify(W.L.arenas.map(a => [a.gx0, a.started, a.done, a.wave]))} boss ${W.L.bossA && [W.L.bossA.gx0, W.L.bossA.started, W.L.bossA.dead]}`);
  r.kurtar.push(kurtar);
  r.sure.push(k / 60); r.olum.push(olum); if (bitti) r.bitti++;
  r.hpOrt.push(hpT / Math.max(1, n)); r.enOrt.push(enT / Math.max(1, n)); r.hpMin.push(hpMin);
  r.oda.push(W.L.cols);
}
const ort = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
console.log('bölüm | ort süre sn | bitiren | ölüm/koşu | ölen koşu % | ort Lora canı % | ort enerji % | min Lora canı ort | doğuş | sütun | ışınlama/koşu | yoğun sahne: canlı düşman / kare ms ort, en kötü (adım+çizim, düşman >= en çok-2 olan kareler)');
const kareOzet = a => { const m = Math.max(...a.map(x => x[0])), s = a.filter(x => x[0] >= m - 2).map(x => x[1]).sort((x, y) => x - y); return `${m} / ${ort(s).toFixed(2)}, ${s[s.length - 1].toFixed(1)} (${s.length} kare)`; };
let top = 0;
for (const b of BOLUMLER) {
  const r = sonuc[b]; const s = ort(r.sure); if (b <= 4) top += s;
  console.log(`${b} | ${s.toFixed(1)} | ${r.bitti}/${r.sure.length} | ${ort(r.olum).toFixed(2)} | ${Math.round(100 * r.olum.filter(x => x > 0).length / r.olum.length)} | ${Math.round(100 * ort(r.hpOrt))} | ${Math.round(100 * ort(r.enOrt))} | ${ort(r.hpMin).toFixed(0)} | ${ort(r.zombi).toFixed(1)} | ${ort(r.oda).toFixed(0)} | ${ort(r.kurtar).toFixed(1)} | ${kareOzet(r.kare)}`);
}
console.log(`1-4 toplam ort süre: ${top.toFixed(1)} sn`);
