// Step 1: takes the full Jolt build from npm, keeps only the calls listed in names.txt, and drops the code nothing uses.
// npm install jolt-physics@1.1.2 binaryen, then: node shrink.mjs && node pack.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import binaryen from 'binaryen';

const from = 'node_modules/jolt-physics/dist/jolt-physics.wasm';
const loader = readFileSync(from + '.js', 'utf8');
const keys = {};
for (const m of loader.matchAll(/((?:Module\._[A-Za-z0-9_]+\s*=\s*)+)c\s*\.\s*([A-Za-z0-9_$]+)/g)) for (const n of m[1].matchAll(/Module\._([A-Za-z0-9_]+)\s*=/g)) keys[n[1]] = m[2];

const keep = {};
for (const name of readFileSync('names.txt', 'utf8').split(/\s+/).filter(Boolean)) {
  const key = keys[(name.startsWith('enum_') ? 'emscripten_' : 'emscripten_bind_') + name];
  if (!key) throw new Error('Not in this version of Jolt: ' + name);
  keep[name] = key;
}
const wanted = new Set([...Object.values(keep), 'o', 'p']); // o: memory, p: start-up
const module = binaryen.readBinary(readFileSync(from + '.wasm'));
const all = Array.from({ length: module.getNumExports() }, (_, i) => binaryen.getExportInfo(module.getExportByIndex(i)).name);
for (const name of all) if (!wanted.has(name)) module.removeExport(name);
writeFileSync('cut.wasm', module.emitBinary());

const features = ['--enable-bulk-memory', '--enable-sign-ext', '--enable-nontrapping-float-to-int', '--enable-mutable-globals'];
const run = (tool, ...args) => execFileSync('node_modules/.bin/' + tool, [...args, ...features], { stdio: 'inherit' });
run('wasm-opt', 'cut.wasm', '-o', 'cut.wasm', '--remove-unused-module-elements', '--directize', '--converge', '-Oz', '--strip-debug', '--strip-producers');
// 32 MB of memory is plenty for a boat full of passengers; the full build asks for 128 MB
run('wasm-dis', 'cut.wasm', '-o', 'cut.wat');
writeFileSync('cut.wat', readFileSync('cut.wat', 'utf8').replace(/\(memory (\$\w+) 2048 2048\)/, '(memory $1 512 512)'));
run('wasm-as', 'cut.wat', '-o', 'small.wasm');
writeFileSync('names.json', JSON.stringify(keep));
console.log(`${wanted.size} of ${all.length} exports kept`);
