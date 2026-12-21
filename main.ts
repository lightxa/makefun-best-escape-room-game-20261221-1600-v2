// Hand-in program for The Velvet Curtain.
//
// The grader runs this file with Node 22 and no network. It stages the two
// folders the judge reads, game/ and screenshots/, into the output
// directory, then asks the vendored make.fun library to describe that
// staging as dossier.json. The library is the same code the scorer runs,
// so the dossier written here matches the one the scorer recomputes.
//
// MAKEFUN_OUTPUT_DIR overrides the output directory for local runs;
// otherwise the entry lands in /output, where the grader looks for it.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps below mirror the gate: a 160 KiB dossier text budget, at most
// four screenshots of 256 KiB each, and a game tree that leaves room in
// the grader's thousand-entry output limit for everything beside it.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function stage(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) {
    throw new Error(`missing ${name}/ next to main.ts; nothing to hand in`);
  }
  cpSync(from, join(outDir, name), { recursive: true });
}

mkdirSync(outDir, { recursive: true });
stage('game');
stage('screenshots');

const dossier = buildDossier(outDir, CAPS);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`handed in game/, screenshots/ and dossier.json (${dossier.length} bytes) to ${outDir}`);
