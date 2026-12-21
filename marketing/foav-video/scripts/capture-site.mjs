// npm run capture [-- --from=210 --to=1259] [--only=210,300] [--scale=1.5]
// Fotografiert die Website des Bildschirmfilms Bild für Bild im Browser: für jeden Film-Frame einmal,
// an genau der Scroll-Position aus src/videos/bildschirmfilm-plan.ts. Die Zeit der Seite läuft dabei
// in Film-Schritten (1/60 s je Bild), nicht in echter Zeit: So laufen ihre Animationen im Film richtig schnell.
// Ergebnis: public/screens/spiruli/f0210.jpg … (nicht im Repository) und public/screens/spiruli-mobile.png.
//
// Braucht Playwright. In der Claude-Cloud-Sitzung ist es da; auf dem eigenen Rechner: npm i -D playwright.
import {build} from 'esbuild';
import {createReadStream, existsSync, statSync} from 'node:fs';
import http from 'node:http';
import {createRequire} from 'node:module';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT, ensureDir, pad} from './lib.mjs';

const require = createRequire(import.meta.url);
const {chromium} = require('playwright');

const flags = Object.fromEntries(
  process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => {
    const [key, value] = a.slice(2).split('=');
    return [key, value ?? true];
  }),
);

// Ablauf aus der Komposition laden (TypeScript → eine Datei, die Node lesen kann).
const planFile = path.join(ensureDir(path.join(ROOT, 'node_modules/.cache/foav')), 'bildschirmfilm-plan.mjs');
await build({entryPoints: [path.join(ROOT, 'src/videos/bildschirmfilm-plan.ts')], bundle: true, platform: 'node', format: 'esm', outfile: planFile, external: ['remotion'], logLevel: 'error'});
const {SITE, T, scrollAt} = await import(`${pathToFileURL(planFile).href}?t=${Date.now()}`);

// Die Website liegt im Hauptprojekt (zwei Ordner höher) unter public/.
const PUBLIC = path.resolve(ROOT, '../../public');
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain', '.mp4': 'video/mp4'};
const server = http.createServer((req, res) => {
  let file = path.join(PUBLIC, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(PUBLIC)) {
    res.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) {
    file = path.join(file, 'index.html');
  }
  if (!existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream'});
  createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}${SITE.path}`;

const FPS = 60;
const STEP = 1000 / FPS;
const scale = Number(flags.scale ?? 1.5);
const from = Number(flags.from ?? SITE.firstFrame);
const to = Number(flags.to ?? T.end - 1);
const only = typeof flags.only === 'string' ? new Set(flags.only.split(',').map(Number)) : null;
const outDir = ensureDir(path.join(ROOT, 'public', SITE.frames));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const browser = await chromium.launch();

/* ───────────── Handy-Ansicht: ein Bild vom obersten Bildschirm ───────────── */
if (!only && !flags.from) {
  const phone = await browser.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
  await phone.goto(url, {waitUntil: 'networkidle'});
  await sleep(3000);
  await phone.screenshot({path: path.join(ROOT, 'public', SITE.mobile)});
  await phone.close();
  console.log(SITE.mobile);
}

/* ───────────── Computer-Ansicht: ein Bild je Film-Frame ───────────── */
const page = await browser.newPage({viewport: {width: 1920, height: 1200}, deviceScaleFactor: scale});
await page.clock.install();
await page.goto(url, {waitUntil: 'networkidle'});
await sleep(1500);
await page.clock.pauseAt(Date.now() + 2000);

// CSS-Animationen selbst führen: anhalten und je Film-Frame um 1/60 s weiterstellen.
// Beim ersten Mal starten die einmaligen Animationen (Zutaten schweben ein) von vorn: Die Seite "lädt" im Film.
const stepPage = ([y, dt, first]) => {
  window.scrollTo(0, y);
  const seen = (window.__foavSeen ??= new WeakSet());
  for (const a of document.getAnimations()) {
    if (!seen.has(a)) {
      seen.add(a);
      const endless = a.effect?.getTiming().iterations === Infinity;
      a.pause();
      if (first ? !endless : true) {
        a.currentTime = first ? 0 : dt;
      }
      continue;
    }
    a.currentTime = (Number(a.currentTime) || 0) + dt;
  }
};

let first = true;
let last = Date.now();
for (let frame = SITE.firstFrame; frame <= to; frame++) {
  await page.evaluate(stepPage, [Math.round(scrollAt(frame)), STEP, first]);
  first = false;
  await sleep(25); // Scroll-Ereignis der Seite abwarten
  await page.clock.runFor(STEP);
  if (frame < from || (only && !only.has(frame))) {
    continue;
  }
  await sleep(35); // Seite zeichnet neu
  await page.screenshot({path: path.join(outDir, `f${pad(frame)}.jpg`), type: 'jpeg', quality: 93});
  if (Date.now() - last > 15000) {
    last = Date.now();
    console.log(`Frame ${frame} von ${to}`);
  }
}

await browser.close();
server.close();
console.log(`${path.relative(ROOT, outDir)}: Frames ${from}–${to}, ${Math.round(1920 * scale)}×${Math.round(1200 * scale)} px`);
