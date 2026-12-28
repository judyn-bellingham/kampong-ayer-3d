/*
 Jolt Physics for browsers, from https://github.com/jrouwe/JoltPhysics.js (version 1.1.2).
 Changed for this game: cut down to the calls it makes, from 2.03 MB to 1.26 MB of WebAssembly, and gzipped inside this
 file. Made by tools/jolt.

 MIT License

 Copyright (c) 2022-2024 Jorrit Rouwe

 Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
 rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
 persons to whom the Software is furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
 Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
 WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
 OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
// JoltLite() gives an object of plain functions. Every Jolt object is a number: its address in memory, read through J.f32.
window.JoltLite = async () => {
  const text = atob(JOLT_WASM), zip = Uint8Array.from(text, (c) => c.charCodeAt(0));
  const bytes = await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  let mem;
  const stop = (why) => { throw new Error('Jolt stopped: ' + why); }, none = () => 0;
  const a = {
    i: () => stop('abort'), h: () => stop('out of memory'), m: none, c: none, a: none, n: none, j: () => mem.buffer.byteLength, b: () => performance.now(),
    k: none, l: (n, size) => { new Uint32Array(mem.buffer)[n >> 2] = 0; new Uint32Array(mem.buffer)[size >> 2] = 0; return 0; }, e: () => 52, f: () => 52, g: () => 70,
    d: (fd, list, count, out) => { const u = new Uint32Array(mem.buffer); let n = 0; for (let i = 0; i < count; i++) n += u[(list >> 2) + i * 2 + 1]; u[out >> 2] = n; return 0; },
  };
  const x = (await WebAssembly.instantiate(bytes, { a })).instance.exports;
  mem = x.o;
  x.p();
  const J = { f32: new Float32Array(mem.buffer), memory: mem };
  for (const name in JOLT_NAMES) J[name] = x[JOLT_NAMES[name]];
  return J;
};
