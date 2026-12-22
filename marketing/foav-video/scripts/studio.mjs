// node scripts/studio.mjs <Id> [--bis=90 zum Testen] [--neu=128-190,1000-1075 rechnet nur diese Bilder neu, der Rest bleibt]
// Studio-Render: 1. alle Bilder, 2. nur in schnellen Stellen drei Zwischenbilder je Bild (`<Id>-Zwischen`),
// 3. scripts/studio.py mischt daraus echte Bewegungsunschärfe, Lichthof und Korn und schreibt out/final/<Id>.mp4 (stumm).
import {renderFrames, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {readFileSync, readdirSync, renameSync, rmSync} from 'node:fs';
import path from 'node:path';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id, flags} = parseArgs('node scripts/studio.mjs <Id> [--bis=90]');
const {serveUrl, browser, composition, close} = await prepare(id);
const basis = path.join(ROOT, 'out/studio', id);
const neu = flags.neu ? String(flags.neu).split(',').map((s) => s.split('-').map(Number)) : null;
if (!neu) rmSync(basis, {recursive: true, force: true});
const rendere = (comp, ordner, frameRange) =>
  renderFrames({composition: comp, serveUrl, outputDir: ensureDir(path.join(basis, ordner)), inputProps: comp.props ?? {}, imageFormat: 'jpeg', jpegQuality: 97, frameRange, concurrency: 2, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error', onStart: () => undefined, onFrameUpdate: () => undefined});
if (neu) {
  // Die Nummern im Dateinamen haben je nach Bereich verschieden viele Stellen, deshalb über einen Hilfsordner einsortieren.
  for (const [a, b] of neu) {
    await rendere(composition, 'teil', [a, b]);
    for (const f of readdirSync(path.join(basis, 'teil'))) {
      renameSync(path.join(basis, 'teil', f), path.join(basis, 'bild', `element-${f.match(/(\d+)\./)[1].padStart(4, '0')}.jpeg`));
    }
  }
  rmSync(path.join(basis, 'teil'), {recursive: true, force: true});
} else {
  await rendere(composition, 'bild', flags.bis ? [0, Number(flags.bis)] : null);
}
console.log('Bilder fertig');
execFileSync('python3', ['scripts/studio.py', 'waehlen', id], {cwd: ROOT, stdio: 'inherit'});
const bereiche = JSON.parse(readFileSync(path.join(basis, 'bereiche.json'), 'utf8'));
const da = new Set();
if (neu) {
  for (const d of readdirSync(basis).filter((n) => n.startsWith('z-'))) {
    const a = Number(d.slice(2));
    const n = readdirSync(path.join(basis, d)).length;
    const bleibt = bereiche.some(([x, y]) => x === a && (y - x + 1) * 3 === n) && !neu.some(([x, y]) => a <= y && a + n / 3 - 1 >= x);
    if (bleibt) da.add(a);
    else rmSync(path.join(basis, d), {recursive: true, force: true});
  }
}
const zwischen = await selectComposition({serveUrl, id: `${id}-Zwischen`, inputProps: {}, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error'});
for (const [a, b] of bereiche.filter(([a]) => !da.has(a))) {
  await rendere(zwischen, `z-${a}`, [a * 3, b * 3 + 2]);
}
await close();
console.log('Zwischenbilder fertig');
execFileSync('python3', ['scripts/studio.py', 'mischen', id], {cwd: ROOT, stdio: 'inherit'});
