// npm run cover -- <CompositionId>
// Rendert das Titelbild der Serie (Still "<CompositionId>-Cover") nach out/final/<CompositionId>-cover.png.
import {renderStill} from '@remotion/renderer';
import path from 'node:path';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id, flags} = parseArgs('npm run cover -- <CompositionId> [--guides]');
const inputProps = flags.guides ? {showGuides: true} : {};
const {serveUrl, browser, composition, close} = await prepare(`${id}-Cover`, inputProps);
const output = path.join(ensureDir(path.join(ROOT, 'out/final')), `${id}-cover.png`);
await renderStill({composition, serveUrl, output, inputProps, imageFormat: 'png', puppeteerInstance: browser, browserExecutable, chromiumOptions, overwrite: true, logLevel: 'error'});
await close();
console.log(path.relative(ROOT, output));
