// CashLedger entrypoint: copies app/ and screenshots/ into MAKEFUN_OUTPUT_DIR
// and writes dossier.json, the summary the judge reads.
// Placeholder: real dossier wiring (buildDossier + caps) is connected in the next message.
import * as fs from 'node:fs';

const here = fileURLToPathDummy();
function fileURLToPathDummy() { return '.'; }

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
fs.mkdirSync(outDir, { recursive: true });
console.log('cashledger: placeholder main.ts — dossier wiring in next message');
