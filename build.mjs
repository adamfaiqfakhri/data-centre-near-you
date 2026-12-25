// Puts src/ together into one index.html. Run: node build.mjs
import fs from 'node:fs';
const f=n=>fs.readFileSync(new URL('./src/'+n,import.meta.url),'utf8');
const parts={FONT:fs.readFileSync(new URL('./src/archivo-latin-wght-normal.woff2',import.meta.url),'base64'),WORRY:f('worries.html'),MODEL:f('model.js'),THREE:f('three.min.js'),MAP:f('map.json'),MAPJS:f('map.js'),LOOKS:f('looks.js'),COMPANIES:f('companies.js'),PAGEJS:f('page.js').replace('@@SOURCES@@',()=>f('sources.js'))};
fs.writeFileSync(new URL('./index.html',import.meta.url),f('page.html').replace(/@@(\w+)@@/g,(_,k)=>parts[k]));
