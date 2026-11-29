// best-household-budget-site entrypoint: copies app/ and screenshots/ beside this
// file into MAKEFUN_OUTPUT_DIR (or /output under the grader) and writes dossier.json,
// the summary the judge reads (screenshots, first-load files and bytes, source).
// Node 22, standard library only; vendor/makefun-frontend.ts is copied verbatim from
// the kit because the scorer requires dossier.json byte-for-byte what it writes.
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

fs.mkdirSync(outDir, { recursive: true });
fs.cpSync(path.join(here, 'app'), path.join(outDir, 'app'), { recursive: true });
fs.mkdirSync(path.join(outDir, 'screenshots'), { recursive: true });
const shotsSrc = path.join(here, 'screenshots');
if (fs.existsSync(shotsSrc)) fs.cpSync(shotsSrc, path.join(outDir, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};
try {
  fs.writeFileSync(path.join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  const written = fs.readdirSync(outDir).sort();
  console.log(`main.ts: wrote ${written.join(', ')} into ${outDir}`);
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${(err as Error).message}`);
  process.exitCode = 1;
}
