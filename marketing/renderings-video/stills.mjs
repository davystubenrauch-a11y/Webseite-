// node stills.mjs <out-dir> <sekunden...>  (Sprachzeit + Vorlauf = Videozeit)
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
const [out, ...secs] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({ serveUrl, id: 'RenderingsReel', browserExecutable });
for (const s of secs) {
  const frame = Math.round(+s * 60);
  await renderStill({ composition, serveUrl, frame, output: path.join(out, `s${(+s).toFixed(2)}.jpg`), imageFormat: 'jpeg', scale: 0.5, browserExecutable });
}
console.log('ok');
