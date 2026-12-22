// Writes each page's first screen into its built HTML (src/prerender.tsx), after `vite build`.
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const DIST = new URL('../dist/', import.meta.url);
const EMPTY = '<div id="root"></div>';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { shells } = await vite.ssrLoadModule('/src/prerender.tsx');
  for (const [file, markup] of Object.entries(shells)) {
    const url = new URL(file, DIST);
    const html = await readFile(url, 'utf8');
    if (!html.includes(EMPTY)) throw new Error(`${file}: no empty #root to fill`);
    await writeFile(url, html.replace(EMPTY, () => `<div id="root">${markup}</div>`));
  }
  console.log(`Prerendered the first screen of ${Object.keys(shells).length} pages`);
} finally {
  await vite.close();
}
