// node scripts/licht.mjs <Id> [--teile=4] [--neu=von-bis]: rechnet Licht-Filme in getrennten Browsern (einer nutzt nur gut einen Kern) nach out/licht/<Id>/ und baut out/final/<Id>.mp4.
// Fertige Bilder bleiben liegen: Ein Neustart setzt fort. Nach Änderungen --neu=von-bis (oder --neu=alles). Danach `python3 scripts/ton.py <Id> ""`.
import {renderFrames, selectComposition, openBrowser} from '@remotion/renderer';
import {execFileSync, spawn} from 'node:child_process';
import {existsSync, readdirSync, renameSync, rmSync} from 'node:fs';
import path from 'node:path';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id, flags} = parseArgs('node scripts/licht.mjs <Id> [--teile=4]');
const ziel = ensureDir(path.join(ROOT, 'out/licht', id));
const datei = (f) => path.join(ziel, `${String(f).padStart(5, '0')}.jpeg`);
const n = Number(flags.teile ?? 4);

if (flags.kind !== undefined) {
  const serveUrl = flags.url; const k = Number(flags.kind);
  const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions, logLevel: 'error'});
  const composition = await selectComposition({serveUrl, id, inputProps: {}, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error'});
  // Blöcke zu 30 Bildern reihum, damit alle Teile gleich lang brauchen
  for (let a = k * 30; a < composition.durationInFrames; a += 30 * n) {
    const b = Math.min(a + 29, composition.durationInFrames - 1); let von = a;
    while (von <= b && existsSync(datei(von))) von++;
    if (von > b) continue;
    const tmp = path.join(ziel, `teil-${k}`); rmSync(tmp, {recursive: true, force: true});
    await renderFrames({composition, serveUrl, outputDir: ensureDir(tmp), inputProps: {}, imageFormat: 'jpeg', jpegQuality: 97, frameRange: [von, b], concurrency: 1, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error', onStart: () => undefined, onFrameUpdate: () => undefined});
    for (const f of readdirSync(tmp)) renameSync(path.join(tmp, f), datei(Number(f.match(/(\d+)\.jpeg$/)[1])));
    rmSync(tmp, {recursive: true, force: true});
  }
  await browser.close({silent: true}); process.exit(0);
}
if (flags.neu) { const [a, b] = flags.neu === 'alles' ? [0, 1e9] : String(flags.neu).split('-').map(Number); for (const f of readdirSync(ziel)) { const m = f.match(/^(\d+)\.jpeg$/); if (m && Number(m[1]) >= a && Number(m[1]) <= b) rmSync(path.join(ziel, f)); } }
const {serveUrl, composition, close} = await prepare(id); await close();
const start = Date.now();
const codes = await Promise.all(Array.from({length: n}, (_, k) => new Promise((ok) => spawn(process.execPath, [process.argv[1], id, `--kind=${k}`, `--teile=${n}`, `--url=${serveUrl}`], {stdio: 'inherit'}).on('exit', ok))));
rmSync(serveUrl, {recursive: true, force: true});
const da = readdirSync(ziel).filter((f) => /^\d+\.jpeg$/.test(f)).length;
console.log(`${da}/${composition.durationInFrames} Bilder, ${Math.round((Date.now() - start) / 1000)} s`);
if (codes.some(Boolean) || da < composition.durationInFrames) process.exit(1);
const aus = path.join(ensureDir(path.join(ROOT, 'out/final')), `${id}.mp4`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(ziel, '%05d.jpeg'), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', aus]);
console.log(path.relative(ROOT, aus));
