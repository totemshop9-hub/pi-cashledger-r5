// CashLedger entrypoint: copies app/ and screenshots/ beside this file into
// MAKEFUN_OUTPUT_DIR (or /output under the grader) and writes dossier.json,
// the summary the judge reads (screenshots, first-load files and bytes, source).
// CashLedger: every dollar gets a job — one envelope at a time.
// Node 22, standard library only; vendor/makefun-frontend.ts is copied verbatim
// from the kit because the scorer requires dossier.json byte-for-byte what it writes.
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const cashOutDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

fs.mkdirSync(cashOutDir, { recursive: true });
fs.cpSync(path.join(here, 'app'), path.join(cashOutDir, 'app'), { recursive: true });
fs.mkdirSync(path.join(cashOutDir, 'screenshots'), { recursive: true });
const cashShotsSrc = path.join(here, 'screenshots');
if (fs.existsSync(cashShotsSrc)) fs.cpSync(cashShotsSrc, path.join(cashOutDir, 'screenshots'), { recursive: true });

const cashCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};
try {
  fs.writeFileSync(path.join(cashOutDir, 'dossier.json'), buildDossier(cashOutDir, cashCaps));
  const written = fs.readdirSync(cashOutDir).sort();
  console.log(`cashledger: wrote ${written.join(', ')} into ${cashOutDir}`);
} catch (err) {
  console.error(`cashledger: no dossier.json written: ${(err as Error).message}`);
  process.exitCode = 1;
}
