// Cuts the @fontsource files down to what this site sets: Latin letters, figures and marks, and
// only the parts of each variable axis the styles use: Fraunces as display black, with its soft
// axis for the hover swell, and as a semibold cut for title sizes. Writes src/fonts, which
// styles/global.css loads. Run after changing a font package or a weight:  npm run fonts
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';

const FROM = new URL('../node_modules/@fontsource-variable/', import.meta.url);
const TO = new URL('../src/fonts/', import.meta.url);
const ascii = String.fromCodePoint(...Array.from({ length: 95 }, (_, i) => 32 + i));
// Add a character here when the content starts to use it: until then it falls back to another font.
const text = `${ascii}\u00a0éÉèüöñçōλ©·×–—‘’“”…•−≈≤≥→←↑↓€₹°`;

const fonts = [
  ['fraunces/files/fraunces-latin-full-normal.woff2', 'fraunces-black.woff2', { wght: 900, opsz: 144, SOFT: { min: 0, max: 100 }, WONK: 0 }],
  ['fraunces/files/fraunces-latin-full-normal.woff2', 'fraunces-title.woff2', { wght: 600, opsz: 30, SOFT: 0, WONK: 0 }],
  ['inter-tight/files/inter-tight-latin-wght-normal.woff2', 'inter-tight.woff2', { wght: { min: 400, max: 700 } }],
  ['jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', 'jetbrains-mono.woff2', { wght: 400 }],
];

await mkdir(TO, { recursive: true });
for (const [from, to, variationAxes] of fonts) {
  const source = new URL(from, FROM);
  const cut = await subsetFont(await readFile(source), text, { targetFormat: 'woff2', variationAxes });
  await writeFile(new URL(to, TO), cut);
  console.log(`${to}: ${((await stat(source)).size / 1024).toFixed(0)} KB to ${(cut.length / 1024).toFixed(0)} KB`);
}
