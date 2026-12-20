// Echte Bildschirmaufnahmen der SPIRULI-Seite, Bild für Bild mit gesteuerter Uhr (60 Bilder/s, keine Ruckler).
// node capture.cjs <outdir>   (Seite läuft auf http://localhost:3200, siehe README)
//   desk/ 210 Bilder: Abschnitt „Alles drin“, die Dose zerlegt sich beim Scrollen in ihre Zutaten
//   mob/  120 Bilder: Handy-Ansicht, ruhige Fahrt vom Seitenanfang
const { chromium } = require('playwright'); const fs = require('node:fs');
const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
const STEP = 1000 / 60;
(async () => {
  const out = process.argv[2]; const b = await chromium.launch();
  for (const d of ['desk', 'mob']) fs.mkdirSync(`${out}/${d}`, { recursive: true });
  async function open(vp, extra = {}) {
    const ctx = await b.newContext({ viewport: vp, ...extra }); const p = await ctx.newPage();
    await p.clock.install({ time: new Date('2026-12-20T10:00:00') });
    await p.goto('http://localhost:3200/', { waitUntil: 'domcontentloaded' });
    const now = await p.evaluate(() => Date.now()); await p.clock.pauseAt(now + 2000);
    for (let i = 0; i < 420; i++) await p.clock.runFor(STEP);        // Lade-Intro vorbei
    return p;
  }
  const run = async (p, dir, n, Y, pre) => {
    for (let y = 0; y <= pre; y += 40) { await p.evaluate(v => window.scrollTo(0, v), y); await p.clock.runFor(STEP); }   // hinscrollen, damit alles geladen und eingeschwungen ist
    for (let i = 0; i < 90; i++) { await p.evaluate(v => window.scrollTo(0, v), pre); await p.clock.runFor(STEP); }
    for (let i = 0; i < n; i++) { await p.evaluate(v => window.scrollTo(0, v), Y(i)); await p.clock.runFor(STEP); await p.screenshot({ path: `${out}/${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); }
    console.log(dir, 'ok');
  };
  let p = await open({ width: 1440, height: 900 });
  const A = +(process.env.DESK_FROM || 1560), B = +(process.env.DESK_TO || 2460);
  await run(p, 'desk', 210, i => A + (B - A) * ease((i - 15) / 175), A); await p.context().close();
  p = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await run(p, 'mob', 120, i => 820 * ease((i - 10) / 105), 0);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
