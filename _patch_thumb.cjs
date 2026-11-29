const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'src', 'main.mjs');
const s = fs.readFileSync(file, 'utf8');

// The thumbPath fallback returns the raw QQ thumb path, bypassing __oqqFix.
// Route it through __oqqFix as well so Emoji/emoji-recv thumbs resolve to Ori.
const old = 'for(let[,r]of t)if(Se(r))return r}';
const neu = 'for(let[,r]of t)if(Se(r))return __oqqFix(r)}';

const count = s.split(old).length - 1;
console.log('anchor occurrences=' + count);
if (count !== 1) { console.log('!! anchor not unique, abort'); process.exit(1); }

const out = s.replace(old, neu);
if (!fs.existsSync(file + '.pre-thumbfix')) {
  fs.writeFileSync(file + '.pre-thumbfix', s, 'utf8');
  console.log('backup written: main.mjs.pre-thumbfix');
}
fs.writeFileSync(file, out, 'utf8');
console.log('patched, bytes=' + Buffer.byteLength(out));
