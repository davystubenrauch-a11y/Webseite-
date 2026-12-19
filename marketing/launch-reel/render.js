// node render.js <outdir> [fps] [times...]
const { chromium } = require('playwright');
const [,, out, fpsArg, ...ts] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--disable-web-security', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(process.env.DSF || 2) });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + __dirname + '/film.html');
  await p.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  const fps = +fpsArg || 30, DUR = await p.evaluate(() => window.DUR);
  const times = ts.length ? ts.map(Number) : [...Array(Math.round(DUR * fps)).keys()].map(i => i / fps);
  const FROM = +(process.env.FROM || 0), TO = +(process.env.TO || 1e9); let i = 0;
  for (const t of times) { if (i < FROM || i >= TO) { i++; continue; }
    await p.evaluate(async t => { await render(t); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
    await p.screenshot({ path: `${out}/${ts.length ? 't' + t.toFixed(2) : 'f' + String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); i++; }
  console.log('frames', i, errs.slice(0, 5)); await b.close();
})();
