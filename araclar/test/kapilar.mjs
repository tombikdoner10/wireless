// Otomatik kapıları sırayla koşar; biri kalırsa çıkış kodu 1 olur.
// Çalıştırma: node araclar/test/kapilar.mjs
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const d = path.dirname(fileURLToPath(import.meta.url));
let kaldi = 0;
for (const [ad, args] of [['sozdizimi.mjs', []], ['duman.mjs', []], ['denge.mjs', []], ['akis.mjs', []], ['lora.mjs', []], ['kanca.mjs', []], ['catal.mjs', []], ['ziplama.mjs', []], ['kanal.mjs', []], ['cekis.mjs', []], ['boss.mjs', []], ['ipucu.mjs', []], ['kombo.mjs', []], ['etiket.mjs', []], ['kontrol.mjs', []], ['tunel.mjs', []], ['sema.mjs', []], ['tirmanis.mjs', []], ['nisan.mjs', []], ['aynikare.mjs', []], ['buhar.mjs', []], ['imza.mjs', []], ['cesit.mjs', []], ['ckdugme.mjs', []], ['menu.mjs', []], ['kalkan.mjs', []], ['imza_siskin.mjs', []], ['imza_kalkan.mjs', []], ['ses.mjs', []], ['boss_uyari.mjs', []], ['muzik_dongu.mjs', []], ['hedef.mjs', []], ['havuz.mjs', []], ['hud.mjs', []], ['kablo.mjs', []]]) {
  const r = spawnSync(process.execPath, [path.join(d, ad), ...args], { stdio: 'inherit' });
  if (r.status !== 0) kaldi++;
}
console.log(kaldi ? `SONUÇ: ${kaldi} kapı KALDI` : 'SONUÇ: bütün kapılar GEÇTİ');
process.exit(kaldi ? 1 : 0);
