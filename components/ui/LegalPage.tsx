import { site } from "@/lib/site";

// Same look as the main site (public/site): porcelain page, ink text, Sora headings, FOAV wordmark.
const css = `
/* Farben: nur die FOAV-Tokens aus design/tokens.css (über app/globals.css geladen) */
@font-face { font-family: "Inter"; font-weight: 400 700; font-display: swap; src: url(/site/fonts/inter-latin.woff2) format("woff2"); }
.lp { min-height: 100vh; background: var(--studio); color: var(--obsidian); font: 400 17px/1.65 "Inter", -apple-system, "Segoe UI", Roboto, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
.lp a { color: var(--obsidian); }
.lp-wrap { max-width: 1320px; margin: 0 auto; padding: 0 clamp(20px, 4vw, 48px); }
.lp-head { border-bottom: 1px solid var(--border); }
.lp-head .lp-wrap { height: 80px; display: flex; align-items: center; justify-content: space-between; }
.lp-head img { height: 27px; width: auto; display: block; }
.lp-back { display: inline-flex; align-items: center; min-height: 44px; padding: 0 20px; border-radius: 999px; background: var(--studio); box-shadow: inset 0 0 0 1px var(--border-solid); font-weight: 600; text-decoration: none; }
.lp-back:hover { background: var(--surface); }
.lp-main { padding: clamp(64px, 9vw, 120px) 0; }
.lp h1 { font: 500 clamp(30px, 7.6vw, 64px)/1.04 "Inter", sans-serif; letter-spacing: -.035em; color: var(--obsidian); hyphens: auto; overflow-wrap: break-word; }
.lp-body { max-width: 68ch; margin-top: 48px; }
.lp-body h2 { margin-top: 40px; font: 600 1.25rem/1.3 "Inter", sans-serif; letter-spacing: -.02em; color: var(--obsidian); }
.lp-body p, .lp-body ul { margin-top: 12px; }
.lp-body .block { display: block; }
.lp-body p a, .lp-body li a { text-decoration: underline; text-underline-offset: 2px; }
.lp-body .note { margin-top: 40px; font-size: .9375rem; color: var(--muted); }
.lp-foot { padding: 32px 0 40px; border-top: 1px solid var(--border); font-size: .9375rem; color: var(--muted); }
.lp-foot .lp-wrap { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: space-between; }
.lp-foot nav { display: flex; gap: 22px; } .lp-foot a { color: var(--muted); } .lp-foot a:hover { color: var(--obsidian); }
.lp :focus-visible { outline: 3px solid var(--obsidian); outline-offset: 3px; border-radius: 6px; }
`;

/** Shared shell for Impressum and Datenschutz. */
export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="lp">
      <style>{css}</style>
      <header className="lp-head">
        <div className="lp-wrap">
          <a href="/" aria-label={`${site.name} – zur Startseite`}>
            <img src="/media/logo-foav.svg" alt={site.name} width={98} height={27} />
          </a>
          <a href="/" className="lp-back">Zur Startseite</a>
        </div>
      </header>
      <main className="lp-main">
        <div className="lp-wrap">
          <h1>{title}</h1>
          <div className="lp-body">{children}</div>
        </div>
      </main>
      <footer className="lp-foot">
        <div className="lp-wrap">
          <span>© {new Date().getFullYear()} {site.name}, {site.city}</span>
          <nav aria-label="Rechtliches">
            <a href="/impressum">Impressum</a>
            <a href="/agb">AGB</a>
            <a href="/widerruf">Widerruf</a>
            <a href="/datenschutz">Datenschutz</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
