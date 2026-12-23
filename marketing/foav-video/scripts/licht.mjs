// node scripts/licht.mjs <Id> [--teile=4] [--neu=von-bis,von-bis|alles]: rechnet Licht-Filme in getrennten Browsern (einer nutzt nur gut einen Kern) nach out/licht/<Id>/ und baut out/final/<Id>.mp4.
// Fertige Bilder bleiben liegen: Ein Neustart setzt fort. Nach Änderungen --neu=von-bis (oder --neu=alles). Danach `python3 scripts/ton.py <Id> ""`.
import {renderFrames, selectComposition, openBrowser} from '@remotion/renderer';
import {execFileSync, spawn} from 'node:child_process';
import {existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id, flags} = parseArgs('node scripts/licht.mjs <Id> [--teile=4]');
const ziel = ensureDir(path.join(ROOT, 'out/licht', id));
const datei = (f) => path.join(ziel, `${String(f).padStart(5, '0')}.jpeg`);
const n = Number(flags.teile ?? 4);
// --neu=480-482,510-512 oder alles: diese Bilder werden neu gerechnet und überschrieben
const bereiche = !flags.neu ? [] : flags.neu === 'alles' ? [[0, 1e9]] : String(flags.neu).split(',').map((r) => { const [a, b] = r.split('-').map(Number); return [a, b ?? a]; });
const fertig = (f) => existsSync(datei(f)) && !bereiche.some(([a, b]) => f >= a && f <= b);

if (flags.kind !== undefined) {
  const serveUrl = flags.url; const k = Number(flags.kind);
  const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions, logLevel: 'error'});
  const composition = await selectComposition({serveUrl, id, inputProps: {}, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error'});
  // Blöcke zu 15 Bildern: Wer frei ist, nimmt den nächsten (Ordner = belegt)
  for (let a = 0; a < composition.durationInFrames; a += 15) {
    try { mkdirSync(path.join(ziel, `belegt-${a}`)); } catch { continue; }
    const b = Math.min(a + 14, composition.durationInFrames - 1); let von = a;
    while (von <= b && fertig(von)) von++;
    const ok = () => writeFileSync(path.join(ziel, `belegt-${a}`, 'ok'), '');
    if (von > b) { ok(); continue; }
    const tmp = path.join(ziel, `teil-${k}`); rmSync(tmp, {recursive: true, force: true});
    await renderFrames({composition, serveUrl, outputDir: ensureDir(tmp), inputProps: {}, imageFormat: 'jpeg', jpegQuality: 97, frameRange: [von, b], concurrency: 1, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error', onStart: () => undefined, onFrameUpdate: () => undefined});
    for (const f of readdirSync(tmp)) renameSync(path.join(tmp, f), datei(Number(f.match(/(\d+)\.jpeg$/)[1])));
    rmSync(tmp, {recursive: true, force: true}); ok();
  }
  await browser.close({silent: true}); process.exit(0);
}
const {serveUrl, composition, close} = await prepare(id); await close();
for (const f of readdirSync(ziel)) if (/^(belegt|teil)-/.test(f)) rmSync(path.join(ziel, f), {recursive: true, force: true});
const start = Date.now();
// Stürzt ein Prozess ab (Zeitüberschreitung unter Last), wird sein Block wieder frei und bis zu dreimal nachgeholt
let codes = [];
for (let versuch = 0; versuch < 4; versuch++) {
  codes = await Promise.all(Array.from({length: n}, (_, k) => new Promise((ok) => spawn(process.execPath, [process.argv[1], id, `--kind=${k}`, `--teile=${n}`, `--url=${serveUrl}`, ...(flags.neu ? [`--neu=${flags.neu}`] : [])], {stdio: 'inherit'}).on('exit', ok))));
  const offen = readdirSync(ziel).filter((f) => f.startsWith('belegt-') && !existsSync(path.join(ziel, f, 'ok')));
  if (!offen.length && !codes.every(Boolean)) { codes = []; break; }
  for (const f of offen) rmSync(path.join(ziel, f), {recursive: true, force: true});
  console.log(`Nachholen: ${offen.join(', ')}`);
}
rmSync(serveUrl, {recursive: true, force: true});
const da = readdirSync(ziel).filter((f) => /^\d+\.jpeg$/.test(f)).length;
console.log(`${da}/${composition.durationInFrames} Bilder, ${Math.round((Date.now() - start) / 1000)} s`);
if (codes.some(Boolean) || da < composition.durationInFrames) process.exit(1);
const aus = path.join(ensureDir(path.join(ROOT, 'out/final')), `${id}.mp4`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(ziel, '%05d.jpeg'), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', aus]);
console.log(path.relative(ROOT, aus));
