// Gobble Run — a make.fun turkey-run-game-01 entry (Node 22, stdlib only).
//
// The game is plain static files under game/ (index.html plus its ES
// modules; no libraries, no network, all art drawn on canvas, all sound
// synthesized in the browser). This program is the hand-in: it copies
// game/ and screenshots/ next to this file into /output and writes
// /output/dossier.json with the vendored make.fun game library — the
// summary the judge reads. The gate rebuilds that dossier from the same
// files with its own copy of the library and expects identical bytes.
//
// Play it locally first:
//   node serve.ts            (then open http://localhost:8080)
// Build the hand-in output locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });

const shotsDir = join(outDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), shotsDir, { recursive: true });
}

// Caps straight from the bounty gate: the dossier text is capped at
// 160 KiB; the rest refuse anything the sealed scorer would refuse —
// more than 4 screenshots, a screenshot over 256 KiB, more than 993
// files or 48 MiB under game/, or a game/ path over 1000 bytes.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Gobble Run handed in: ${outDir} (dossier ${dossier.length} bytes)`);
