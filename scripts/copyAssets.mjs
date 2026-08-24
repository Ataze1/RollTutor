// Copy lessons/ and samples/ into dist/ so GitHub Pages serves them alongside index.html
import { cp, mkdir, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = resolve(root, 'dist');

const copyDir = async (srcRel, dstRel) => {
  const src = resolve(root, srcRel);
  const dst = resolve(dist, dstRel);
  if (!existsSync(src)) {
    console.log(`[copyAssets] ${srcRel}/ not found, skipping`);
    return;
  }
  await mkdir(dst, { recursive: true });
  const entries = await readdir(src);
  for (const name of entries) {
    await cp(resolve(src, name), resolve(dst, name), { recursive: true });
    console.log(`[copyAssets] ${srcRel}/${name} -> dist/${dstRel}/${name}`);
  }
};

await copyDir('lessons', 'lessons');
await copyDir('samples', 'samples');
console.log('[copyAssets] done');
