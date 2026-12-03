// FOAV Reel-Renderer: HTML-Reel → MP4 (1080 × 1920, 30 Bilder/s).
// Jedes Reel ist eine HTML-Seite mit window.DURATION (Sekunden) und window.renderAt(t),
// die den Zustand zum Zeitpunkt t zeichnet. So ist jedes Bild exakt und nichts ruckelt.
// Aufruf:  node render.js reels/haus-tag-nacht            (fertiges Video in exports/)
//          node render.js reels/haus-tag-nacht --preview  (nur 4 Standbilder zum Prüfen)
// Optional Musik:  --audio pfad/zur/musik.mp3
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const dir = path.resolve(process.argv[2] || "");
if (!fs.existsSync(path.join(dir, "index.html"))) { console.error("Reel-Ordner mit index.html angeben"); process.exit(1); }
const preview = process.argv.includes("--preview");
const ai = process.argv.indexOf("--audio"), audio = ai > 0 ? path.resolve(process.argv[ai + 1]) : null;
const FPS = 30, name = path.basename(dir), out = path.join(__dirname, "exports", `${name}.mp4`);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto("file://" + path.join(dir, "index.html"));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  const dur = await page.evaluate(() => window.DURATION);
  if (preview) {
    for (const f of [0.08, 0.35, 0.65, 0.95]) {
      await page.evaluate((t) => window.renderAt(t), f * dur);
      await page.screenshot({ path: path.join(__dirname, "exports", `${name}-vorschau-${Math.round(f * 100)}.jpg`), type: "jpeg", quality: 85 });
    }
    await browser.close(); console.log("Vorschau in exports/"); return;
  }
  const args = ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-"];
  if (audio) args.push("-i", audio, "-shortest", "-c:a", "aac", "-b:a", "160k");
  args.push("-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out);
  const ff = spawn("ffmpeg", args, { stdio: ["pipe", "ignore", "inherit"] });
  const n = Math.round(dur * FPS);
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.renderAt(t), i / FPS);
    const buf = await page.screenshot({ type: "jpeg", quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await browser.close();
  console.log("fertig:", out);
})();
