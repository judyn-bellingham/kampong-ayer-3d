// Step 2: puts small.wasm, the list of names and glue.js together as ../../jolt.js
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const names = {};
for (const [name, key] of Object.entries(JSON.parse(readFileSync('names.json', 'utf8')))) names[name.startsWith('enum_') ? name.split('_').slice(2).join('_') : name] = key;
const wasm = gzipSync(readFileSync('small.wasm'), { level: 9 }).toString('base64');
const glue = readFileSync('glue.js', 'utf8').replace('JOLT_NAMES', 'NAMES').replaceAll('JOLT_NAMES', 'NAMES').replace('JOLT_WASM', 'WASM');
const at = glue.indexOf('window.JoltLite');
writeFileSync('../../jolt.js', `${glue.slice(0, at)}(() => {\nconst NAMES = ${JSON.stringify(names)};\nconst WASM =\n  '${wasm}';\n${glue.slice(at)}})();\n`);
console.log('jolt.js written');
