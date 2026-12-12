// index.html'den tarayıcıda açılacak test.html üretir: aynı oyun, artı window.__W kancası.
// Tarayıcıda gerçek çizimi, sesi ve kare süresini ölçmek için kullanılır. test.html depoya girmez (.gitignore).
// Çalıştırma: node araclar/test/test_derle.mjs
import fs from 'node:fs';
import path from 'node:path';
import { KOK, betigiAyikla, kancaEkle } from './kosum.mjs';

const html = fs.readFileSync(path.join(KOK, 'index.html'), 'utf8');
const { kod } = betigiAyikla(html);
const a = html.indexOf('<script>') + 8, b = html.lastIndexOf('</script>');
fs.writeFileSync(path.join(KOK, 'test.html'), html.slice(0, a) + kancaEkle(kod) + html.slice(b));
console.log('test.html yazıldı; tarayıcıda window.__W ile iç duruma erişilir');
