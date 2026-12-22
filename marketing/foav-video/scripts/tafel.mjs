// node scripts/tafel.mjs <Tafel-Laptop|Tafel-Handy> --von=480 --bis=640 --ziel=/ordner: Bilder eines Bereichs als JPEG, jedes zweite Frame, mit --alle jedes.
import {renderFrames} from '@remotion/renderer';
import {renameSync, readdirSync} from 'node:fs';
import path from 'node:path';
import {browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';
const {id, flags} = parseArgs('node scripts/tafel.mjs <Id> --von --bis --ziel');
const {serveUrl, browser, composition, close} = await prepare(id);
const ordner = ensureDir(path.join(String(flags.ziel), id));
await renderFrames({composition, serveUrl, outputDir: ordner, inputProps: composition.props ?? {}, imageFormat: 'jpeg', jpegQuality: 96, frameRange: [Number(flags.von), Number(flags.bis)], everyNthFrame: flags.alle ? 1 : 2, concurrency: 2, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error', onStart: () => undefined, onFrameUpdate: () => undefined});
// Remotion zählt ab dem ersten Bild oder nennt den Frame, je nach Schrittweite: einheitlich vierstellig nach Frame benennen.
const schritt = flags.alle ? 1 : 2;
readdirSync(ordner).filter((n) => n.startsWith('element-')).sort((a, b) => a.match(/\d+/)[0] - b.match(/\d+/)[0]).forEach((n, i) => renameSync(path.join(ordner, n), path.join(ordner, `${String(Number(flags.von) + i * schritt).padStart(4, '0')}.jpeg`)));
await close();
console.log(readdirSync(ordner).slice(0, 3), readdirSync(ordner).length);
