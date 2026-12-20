// Echte Bildschirmaufnahmen der SPIRULI-Seite, Bild für Bild mit gesteuerter Uhr (60 Bilder/s, keine Ruckler).
// node sp_capture.cjs <outdir>   (Seite läuft auf http://localhost:3200)
const { chromium } = require('playwright'); const fs = require('node:fs');
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const STEP = 1000 / 60;
(async () => {
  const out = process.argv[2]; const b = await chromium.launch();
  async function open(vp, extra = {}) {
    const ctx = await b.newContext({ viewport: vp, ...extra }); const p = await ctx.newPage();
    await p.clock.install({ time: new Date('2026-12-20T10:00:00') });
    return p;
  }
  async function shot(p, dir, i) { await p.screenshot({ path: `${out}/${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); }
  for (const d of ['load', 'desk', 'mob']) fs.mkdirSync(`${out}/${d}`, { recursive: true });

  // 1) Ladevorgang (Computer): ab Seitenaufruf, 330 Bilder
  let p = await open({ width: 1440, height: 900 });
  await p.goto('http://localhost:3200/', { waitUntil: 'domcontentloaded' });
  await p.clock.pauseAt(new Date(Date.now() + 0)).catch(() => {});
  let now = await p.evaluate(() => Date.now()); await p.clock.pauseAt(now + 1);
  for (let i = 0; i < 330; i++) { await p.clock.runFor(STEP); await shot(p, 'load', i); }
  console.log('load ok');
  // 2) Computer: Start halten, dann scrollen (Reveal 222 Bilder), danach schneller Scroll (80 Bilder)
  for (let i = 0; i < 120; i++) await p.clock.runFor(STEP);          // Intro sicher vorbei
  const Y = f => f < 60 ? 0 : f < 222 ? 430 * ease((f - 60) / 162) : 430 + (2520 - 430) * ease((f - 222) / 80);
  for (let i = 0; i < 302; i++) { await p.evaluate(y => window.scrollTo(0, y), Y(i)); await p.clock.runFor(STEP); await shot(p, 'desk', i); }
  console.log('desk ok'); await p.context().close();
  // 3) Handy: 80 Bilder, Scroll 0 → 1500
  p = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await p.goto('http://localhost:3200/', { waitUntil: 'domcontentloaded' });
  now = await p.evaluate(() => Date.now()); await p.clock.pauseAt(now + 1);
  for (let i = 0; i < 420; i++) await p.clock.runFor(STEP);          // Intro vorbei
  for (let i = 0; i < 80; i++) { await p.evaluate(y => window.scrollTo(0, y), 1500 * ease(i / 80)); await p.clock.runFor(STEP); await shot(p, 'mob', i); }
  console.log('mob ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
