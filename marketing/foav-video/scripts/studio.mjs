// node scripts/studio.mjs <Id> [--bis=90 zum Testen]
// Studio-Render: 1. alle Bilder, 2. nur in schnellen Stellen drei Zwischenbilder je Bild (`<Id>-Zwischen`),
// 3. scripts/studio.py mischt daraus echte Bewegungsunschärfe, Lichthof und Korn und schreibt out/final/<Id>.mp4 (stumm).
import {renderFrames, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {readFileSync, rmSync} from 'node:fs';
import path from 'node:path';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id, flags} = parseArgs('node scripts/studio.mjs <Id> [--bis=90]');
const {serveUrl, browser, composition, close} = await prepare(id);
const basis = path.join(ROOT, 'out/studio', id);
rmSync(basis, {recursive: true, force: true});
const rendere = (comp, ordner, frameRange) =>
  renderFrames({composition: comp, serveUrl, outputDir: ensureDir(path.join(basis, ordner)), inputProps: comp.props ?? {}, imageFormat: 'jpeg', jpegQuality: 97, frameRange, concurrency: 2, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error', onStart: () => undefined, onFrameUpdate: () => undefined});
await rendere(composition, 'bild', flags.bis ? [0, Number(flags.bis)] : null);
console.log('Bilder fertig');
execFileSync('python3', ['scripts/studio.py', 'waehlen', id], {cwd: ROOT, stdio: 'inherit'});
const bereiche = JSON.parse(readFileSync(path.join(basis, 'bereiche.json'), 'utf8'));
const zwischen = await selectComposition({serveUrl, id: `${id}-Zwischen`, inputProps: {}, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error'});
for (const [a, b] of bereiche) {
  await rendere(zwischen, `z-${a}`, [a * 3, b * 3 + 2]);
}
await close();
console.log('Zwischenbilder fertig');
execFileSync('python3', ['scripts/studio.py', 'mischen', id], {cwd: ROOT, stdio: 'inherit'});
