const { chromium } = require('playwright');
const out = process.argv[2];
const hide = () => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const s = new Set();
  while ((n = w.nextNode())) if (/€/.test(n.nodeValue)) s.add(n.parentElement);
  s.forEach(e => { let x = e; for (let i = 0; i < 2 && x.parentElement && x.parentElement.textContent.trim().length < 60; i++) x = x.parentElement; x.style.visibility = 'hidden'; }); };
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
async function seq(p, url, name, n, to, wait = 2500) {
  await p.goto('https://www.foav.de' + url, { waitUntil: 'networkidle' }); await p.waitForTimeout(wait);
  for (let i = 0; i < n; i++) { await p.evaluate(y => window.scrollTo(0, y), Math.round(ease(i / (n - 1)) * to)); await p.waitForTimeout(70); await p.evaluate(hide);
    await p.screenshot({ path: `${out}/${name}${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88 }); }
}
(async () => {
  const b = await chromium.launch();
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await seq(m, '/', 'mh', 75, 1500);
  await seq(m, '/websites', 'mw', 60, 900);
  await seq(m, '/ki-shots', 'mk', 75, 1800);
  await seq(m, '/renderings', 'mr', 90, 2200);
  await seq(m, '/nfc-platten', 'mn', 60, 700);
  const d = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  await seq(d, '/', 'dh', 90, 1600);
  await b.close(); console.log('ok');
})();
