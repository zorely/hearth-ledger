// Hearth & Ledger — the hand-in program for the best-household-budget-site
// bounty (Node 22, standard library only).
//
// The site itself is the static files in app/ next to this file: plain HTML,
// CSS and ES modules, no build step, nothing fetched over the network. This
// program copies app/ and screenshots/ into the output directory and writes
// /output/dossier.json with the kit's vendored library, exactly as the
// starter does. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The scorer's caps live here so a too-big entry fails loudly at build time
// instead of at the gate: at most 4 screenshots of at most 256 KiB each,
// app/ at most 993 files and directories and 16 MiB in all, and the dossier's
// own text capped at 160 KiB.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Count every file and directory under a folder (the gate counts both).
function countEntries(root) {
  let files = 0;
  let dirs = 0;
  let bytes = 0;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const s = statSync(path);
      if (s.isDirectory()) {
        dirs += 1;
        walk(path);
      } else if (s.isFile()) {
        files += 1;
        bytes += s.size;
      }
    }
  };
  walk(root);
  return { files, dirs, bytes };
}

const appRoot = join(here, 'app');
const shotsRoot = join(here, 'screenshots');

// The gate needs app/index.html as a regular file of at most 1 MiB, and it
// is the page the whole Load block is computed from, so refuse early if it is
// missing or oversized instead of handing in a dossier built on nothing.
const indexPath = join(appRoot, 'index.html');
const indexStat = statSync(indexPath, { throwIfNoEntry: false });
if (!indexStat || !indexStat.isFile()) {
  throw new Error('app/index.html is missing');
}
if (indexStat.size > 1024 * 1024) {
  throw new Error(`app/index.html is ${indexStat.size} bytes, over the 1 MiB cap`);
}

const appCount = countEntries(appRoot);
if (appCount.files + appCount.dirs > 993) {
  throw new Error(`app/ holds ${appCount.files + appCount.dirs} files and directories, over the 993 cap`);
}
if (appCount.bytes > 16 * 1024 * 1024) {
  throw new Error(`app/ holds ${appCount.bytes} bytes, over the 16 MiB cap`);
}

const shots = existsSync(shotsRoot) ? readdirSync(shotsRoot).filter((n) => !n.startsWith('.')) : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ holds ${shots.length} images, need 3 or 4`);
}
for (const name of shots) {
  const size = statSync(join(shotsRoot, name)).size;
  if (size > 256 * 1024) {
    throw new Error(`screenshots/${name} is ${size} bytes, over the 256 KiB cap`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(appRoot, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsRoot)) cpSync(shotsRoot, join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`handed in ${shots.length} screenshots and ${appCount.files} app files to ${out}`);
