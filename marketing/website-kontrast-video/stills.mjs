// node stills.mjs <out-dir> <sekunden...>  (Sprachzeit + Vorlauf = Videozeit)
// DEBUG=1 zeigt das Safe-Zone-Overlay, SCALE=1 volle Größe, PNG=1 als PNG, COMP=<id> andere Komposition
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
const [out, ...secs] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const inputProps = { debug: process.env.DEBUG === '1' };
const scale = +(process.env.SCALE ?? 0.5);
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? 'WebsiteKontrast', browserExecutable, inputProps });
for (const s of secs) {
  const frame = Math.round(+s * 60);
  await renderStill({ composition, serveUrl, frame, output: path.join(out, `s${(+s).toFixed(2)}.${process.env.PNG === '1' ? 'png' : 'jpg'}`), imageFormat: process.env.PNG === '1' ? 'png' : 'jpeg', scale, browserExecutable, inputProps });
}
console.log('ok');
