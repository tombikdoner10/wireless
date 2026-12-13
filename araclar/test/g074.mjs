// G-074/G-075 (bölüm uzunluğu, zombi sayısı): sabit taban kullanan eşitlik testleri için taban metne aynı değişikliği uygular.
// Değişiklik G074_ONCE (main, kararli-47) -> G074_SONRA (G-074 son hali) arasındaki index.html satır farkıdır (4 satır: oda listesi, stagePick, ek doğuş, arena dalgaları).
// Taban bu değişikliği zaten içeriyorsa (yeni satırların hepsi var) metin olduğu gibi döner; eski satır tek değilse hata fırlatır.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const G074_ONCE = '4f326a3', G074_SONRA = '70ba1ee';
let cifler = null;
export function g074Uygula(metin) {
  if (!cifler) {
    const al = c => execFileSync('git', ['show', c + ':index.html'], { cwd: KOK, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).split('\n');
    const a = al(G074_ONCE), b = al(G074_SONRA);
    if (a.length !== b.length) throw new Error('g074: satır sayısı farklı');
    cifler = a.map((s, i) => [s, b[i]]).filter(([s, t]) => s !== t);
  }
  if (cifler.every(([, t]) => metin.includes(t))) return metin;
  for (const [s, t] of cifler) {
    const i = metin.indexOf(s);
    if (i < 0 || metin.indexOf(s, i + 1) >= 0) throw new Error('g074: taban metinde eski satır tek değil: ' + s.slice(0, 60));
    metin = metin.slice(0, i) + t + metin.slice(i + s.length);
  }
  return metin;
}
