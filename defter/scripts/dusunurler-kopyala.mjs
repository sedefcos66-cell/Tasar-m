// api/_dusunurler.js verisinden tarayıcı kopyasını (dusunurler.js) üretir.
import { writeFileSync } from 'node:fs';
import { DUSUNURLER } from '../api/_dusunurler.js';
const out = '// Bu dosya scripts/dusunurler-kopyala.mjs ile api/_dusunurler.js dosyasından üretilir. Elle düzenleme.\n' +
  'window.DUSUNURLER = ' + JSON.stringify(DUSUNURLER, null, 1) + ';\n';
writeFileSync(new URL('../dusunurler.js', import.meta.url), out);
console.log('dusunurler.js yazıldı:', DUSUNURLER.length, 'düşünür');
