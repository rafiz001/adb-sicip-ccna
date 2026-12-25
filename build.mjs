import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = './assets';
mkdirSync(resolve(OUT, 'fonts'), { recursive: true });

// 1. Bundle React + app JSX (no runtime Babel/CDN needed)
await build({
  entryPoints: ['src/app.jsx'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2018'],
  jsx: 'transform',
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: resolve(OUT, 'app.js'),
});

// 2. Copy local Inter woff2 font files
const weights = [400, 500, 600, 700, 800];
for (const w of weights) {
  copyFileSync(
    `node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff2`,
    resolve(OUT, `fonts/inter-latin-${w}-normal.woff2`)
  );
}

// 3. Compose CSS (local @font-face + custom styles + Tailwind)
const fontFaces = weights.map(w => `@font-face{font-family:Inter;font-style:normal;font-display:swap;font-weight:${w};src:url('./fonts/inter-latin-${w}-normal.woff2') format('woff2');}`).join('\n');
const custom = readFileSync('src/custom.css', 'utf8');
const input = `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n${fontFaces}\n${custom}\n`;
writeFileSync('src/input.css', input);

// 4. Compile Tailwind CSS
execFileSync('./node_modules/.bin/tailwindcss', ['-c', 'tailwind.config.cjs', '-i', 'src/input.css', '-o', resolve(OUT, 'app.css'), '--minify'], { stdio: 'inherit' });
console.log('Build complete');
