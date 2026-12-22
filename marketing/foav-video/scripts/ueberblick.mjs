// node scripts/ueberblick.mjs <Id> [--jedes=20] [--von=0] [--bis=…] : kleine Bilder in festem Abstand nach out/ueberblick/<Id>/, zum Durchsehen ganzer Filme.
import {renderFrames} from '@remotion/renderer';
import {rmSync} from 'node:fs';
import path from 'node:path';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id, flags} = parseArgs('node scripts/ueberblick.mjs <Id> [--jedes=20]');
const {serveUrl, browser, composition, close} = await prepare(id);
const ordner = path.join(ROOT, 'out/ueberblick', id);
rmSync(ordner, {recursive: true, force: true});
await renderFrames({composition, serveUrl, outputDir: ensureDir(ordner), inputProps: {schnell: true}, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.2, everyNthFrame: Number(flags.jedes ?? 20), frameRange: [Number(flags.von ?? 0), Number(flags.bis ?? composition.durationInFrames - 1)], concurrency: 4, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error', onStart: () => undefined, onFrameUpdate: () => undefined});
await close();
rmSync(serveUrl, {recursive: true, force: true});
