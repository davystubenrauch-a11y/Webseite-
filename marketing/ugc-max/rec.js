const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
 for (const m of ['alt','neu']) { await p.goto('file://' + __dirname + '/screen.html?m=' + m); await p.waitForTimeout(400);
  const D = await p.evaluate(() => window.DUR); const fs = require('fs'); fs.mkdirSync(__dirname + '/' + m, { recursive: true });
  for (let i = 0; i < Math.round(D * 30); i++) { await p.evaluate(t => render(t), i / 30); await p.screenshot({ path: `${__dirname}/${m}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); } }
 await b.close(); })();
