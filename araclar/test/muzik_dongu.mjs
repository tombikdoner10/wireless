// G-083 testi: müzik döngü başı/sonu (loopStart/loopEnd). Geçici kopyada başlık parçasına döngü noktası verilir; index.html değişmez.
// 1) <audio> yolu: ilk çalışta currentTime = baş; currentTime >= son olunca baş'a atlar; müzik çalmaya devam eder.
// 2) AudioBuffer yolu: kaynak start(0, baş) ile açılır, müzik çalar.
// 3) Döngü noktası tanımsız parçada (varsayılan) öğeye dokunulmaz.
// Çalıştırma: node araclar/test/muzik_dongu.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { oyunuYukle, KOK } from './kosum.mjs';

const html = fs.readFileSync(path.join(KOK, 'index.html'), 'utf8');
const ANA = "title:{src:'muzik/hikaye.wav'}";
if (!html.includes(ANA)) { console.error('muzik_dongu: MUSIC.title bulunamadı'); process.exit(1); }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdongu-'));
const dosya = path.join(dir, 'index.html');
fs.writeFileSync(dosya, html.replace(ANA, "title:{src:'muzik/hikaye.wav',loopStart:.5,loopEnd:3}"));
const o = [];
const tik = y => { y.ses.ilerle(1 / 60); y.W.musTick(1 / 60); };

{ // <audio> yolu
  const y = oyunuYukle({ dosya, muzik: 'oge', tohum: 1 });
  for (let i = 0; i < 30; i++) tik(y);
  const t = y.W.MUS.tr[0], el = t && t.el;
  if (!el) o.push('öğe yolu: iz ya da öğe yok (müzik çalmıyor)');
  else {
    if (el.currentTime !== .5) o.push(`öğe: ilk çalışta currentTime ${el.currentTime} (beklenen .5)`);
    if (el.paused) o.push('öğe: duraklamış');
    el.currentTime = 3.01; tik(y);
    if (el.currentTime !== .5) o.push(`öğe: son geçilince atlamadı (${el.currentTime})`);
    el.currentTime = 2; tik(y);
    if (el.currentTime !== 2) o.push(`öğe: sondan önce atladı (${el.currentTime})`);
    if (y.W.MUS.tr.length !== 1 || el.paused) o.push('öğe: atlamadan sonra müzik çalmıyor');
  }
}
{ // AudioBuffer yolu
  const y = oyunuYukle({ dosya, muzik: 'tampon', tohum: 2 });
  for (let i = 0; i < 30; i++) tik(y);
  if (!y.W.MUS.src || !y.W.MUS.tr.length) o.push('tampon yolu: müzik çalmıyor');
  if (y.hatalar.length) o.push('tampon yolu: ' + y.hatalar.join(' | '));
}
{ // döngü noktası yok: varsayılan oyun
  const y = oyunuYukle({ muzik: 'oge', tohum: 3 });
  for (let i = 0; i < 30; i++) tik(y);
  const t = y.W.MUS.tr[0];
  if (!t) o.push('varsayılan: müzik çalmıyor');
  else if (t.el || t.le) o.push('varsayılan: döngü noktası olmayan parça için atlama kuruldu');
}
fs.rmSync(dir, { recursive: true, force: true });
if (o.length) { console.error('muzik_dongu KALDI\n' + o.join('\n')); process.exit(1); }
console.log('muzik_dongu: geçti');
