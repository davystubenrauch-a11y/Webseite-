// node render.js preview|full <outdir> [fps]
const { chromium } = require('playwright');
const [,, mode, out, fpsArg] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/ad.html');
  await p.evaluate(async () => { const ps = []; for (let i = 1; i <= 121; i++) { const im = new Image(); im.src = 'cam/c' + String(i).padStart(3, '0') + '.jpg'; ps.push(im.decode().catch(() => {})); } for (const s of ['img/voll-d.jpg', 'img/leer-d.jpg', 'img/voll-q.jpg']) { const im = new Image(); im.src = s; ps.push(im.decode().catch(() => {})); } await Promise.all(ps); await document.fonts.ready; });
  await p.waitForTimeout(500);
  const DUR = await p.evaluate(() => window.DUR), fps = +fpsArg || 60;
  console.log(JSON.stringify(await p.evaluate(() => window.M)));
  const times = mode === 'preview' ? [0, .6, 2.2, 3.6, 5.0, 6.3, 7.6, 8.9, 10.0, 11.2, 12.2, 13.5, 15.5, 16.9, 17.8, 18.6, 19.6, 20.4, 21.6, 22.8, 24.2, 25.5, 27.0, 28.2] : [...Array(Math.round(DUR * fps)).keys()].map(i => i / fps);
  let i = 0; const FROM = +(process.env.FROM || 0);
  for (const t of times) { if (i < FROM) { i++; continue; } await p.evaluate(async (t) => { render(t); await document.getElementById('dimg').decode().catch(() => {}); }, t); await p.screenshot({ path: `${out}/f${String(i++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: mode === 'preview' ? 70 : 92 }); }
  console.log('frames', i, errs); await b.close();
})();
