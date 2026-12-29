// Puts the whole game in one file that opens without internet: dist/Kampong Ayer in 3D.html
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const at = (p) => new URL('../' + p, import.meta.url);
let page = await readFile(at('index.html'), 'utf8');
const life = [...page.matchAll(/<script src="(life\/[\w-]+\.js)"><\/script>/g)].map((m) => m[1]);
for (const file of ['three.min.js', 'map-data.js', ...life, 'app.js']) {
  const tag = `<script src="${file}"></script>`;
  const code = await readFile(at(file), 'utf8');
  if (page.split(tag).length !== 2) throw new Error(`Expected one tag for ${file}`);
  if (code.includes('</script')) throw new Error(`${file} contains a closing script tag`);
  page = page.replace(tag, () => `<script>${code}</script>`);
}
// the two helpers that the page normally fetches later on
const head = page.lastIndexOf('<script>');
const safe = (code, file) => {
  if (code.includes('</script')) throw new Error(`${file} contains a closing script tag`);
  return code;
};
const meshopt = safe(await readFile(at('meshopt.js'), 'utf8'), 'meshopt.js');
const jolt = safe(await readFile(at('jolt.js'), 'utf8'), 'jolt.js');
page = page.slice(0, head) + `<script type="text/plain" id="meshopt">${meshopt}</script><script>${jolt}</script>` + page.slice(head);
// the lettering and the two loading pictures
page = page.replace('<link rel="stylesheet" href="fonts.css">', () => '');
const css = await readFile(at('fonts.css'), 'utf8');
page = page.replace('<style>', () => `<style>${css}`);
const own = '<link rel="stylesheet" href="life/life.css">';
if (page.split(own).length !== 2) throw new Error('Expected one link to life.css');
page = page.replace(own, '');
const lifeCss = await readFile(at('life/life.css'), 'utf8');
page = page.replace('</style>', () => `${lifeCss}</style>`);
for (const pic of ['title-wide.jpg', 'title-tall.jpg']) {
  if (page.split(`url(${pic})`).length !== 2) throw new Error(`Expected one use of ${pic}`);
  page = page.replace(`url(${pic})`, `url(data:image/jpeg;base64,${(await readFile(at(pic))).toString('base64')})`);
}
// one file has no icons or app description beside it
page = page.replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n/g, '');
await mkdir(at('dist/'), { recursive: true });
await writeFile(at('dist/Kampong Ayer in 3D.html'), page);
console.log(`dist/Kampong Ayer in 3D.html (${(page.length / 1e6).toFixed(2)} MB)`);
