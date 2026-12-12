// Kapı 1: index.html içindeki betiğin sözdizimi geçerli mi?
// Çalıştırma: node araclar/test/sozdizimi.mjs [dosya]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { KOK, betigiAyikla } from './kosum.mjs';

const dosya = process.argv[2] || path.join(KOK, 'index.html');
const { kod, satir } = betigiAyikla(fs.readFileSync(dosya, 'utf8'));
try {
  new vm.Script(kod, { filename: 'index.html', lineOffset: satir });
  console.log(`GEÇTİ sözdizimi: ${kod.length} karakter`);
} catch (e) {
  console.error('KALDI sözdizimi: ' + (e.stack || e.message).split('\n').slice(0, 6).join('\n'));
  process.exit(1);
}
