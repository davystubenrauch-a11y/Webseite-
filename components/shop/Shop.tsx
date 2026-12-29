"use client";

import { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/forms/Briefing";
import { site } from "@/lib/site";
import { euro, isService, products, shipping, totals, vatNote, type Cart, type ProductId } from "@/lib/shop";

// Shop: NFC plates (Classic and Custom Brand Edition), KI-Werbevideos and websites, cart with the shipping rule, then Stripe Checkout
// (or, without online payment, the order is delivered to us and we send an invoice: Überweisung).
// Cart persists in localStorage ("foav-cart").

const css = `
.sh-grid { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: clamp(24px, 4vw, 56px); align-items: start; padding-bottom: 96px; }
.sh-list { display: grid; gap: 16px; }
.sh-item { display: grid; grid-template-columns: 180px 1fr auto; gap: 24px; align-items: center; padding: 18px; border-radius: 26px; background: var(--surface); box-shadow: 0 0 0 1px var(--line); }
.sh-pic { display: grid; place-items: center; aspect-ratio: 1; border-radius: 18px; background: var(--studio); overflow: hidden; }
.sh-pic img { width: 100%; height: 100%; object-fit: cover; }
.sh-pic .disc-img { width: 74%; height: auto; border-radius: 50%; filter: drop-shadow(0 16px 18px rgba(10,11,14,.22)); transform: perspective(500px) rotateX(28deg); }
.sh-pic .plate { width: 70%; aspect-ratio: 1; border-radius: 50%; box-shadow: 0 18px 30px -14px rgba(0,0,0,.35), inset 0 0 0 1px rgba(0,0,0,.06); display: grid; place-items: center; font: 700 15px/1 "Inter", sans-serif; letter-spacing: -.02em; }
.sh-pic .plate--w { background: radial-gradient(circle at 50% 50%, #fff 55%, transparent 56%), conic-gradient(#ea4335 0 25%, #fbbc05 0 50%, #34a853 0 75%, #4285f4 0); color: #4285f4; }
.sh-pic .plate--b { background: radial-gradient(circle at 50% 50%, #161618 55%, transparent 56%), conic-gradient(#ea4335 0 25%, #fbbc05 0 50%, #34a853 0 75%, #4285f4 0); color: #fff; }
.sh-pic .plate--c { position: relative; background: #111113; color: #fff; display: grid; place-items: center; align-content: center; gap: 6%; box-shadow: 0 18px 30px -14px rgba(0,0,0,.45), inset 0 0 0 3px #2a2a2e; }
.sh-pic .plate--c img { width: 58%; height: auto; object-fit: contain; }
.sh-pic .plate--c small { font: 600 8px/1.2 "Inter", sans-serif; letter-spacing: .02em; opacity: .75; text-align: center; max-width: 70%; }
.sh-item h2 { margin: 0; font: 600 22px/1.2 "Inter", sans-serif; letter-spacing: -.025em; color: var(--ink); }
.sh-item p { margin: 6px 0 0; font-size: 15px; color: var(--muted); }
.sh-price { margin-top: 12px !important; font: 600 22px/1 "Inter", sans-serif !important; color: var(--ink) !important; font-variant-numeric: tabular-nums; }
.sh-qty { display: inline-flex; align-items: center; border-radius: 999px; background: var(--studio); box-shadow: inset 0 0 0 1px var(--border-solid); }
.sh-qty button { width: 44px; height: 44px; border: 0; border-radius: 999px; background: none; font: 500 20px/1 "Inter", sans-serif; color: var(--ink); cursor: pointer; }
.sh-qty button:hover:not([disabled]) { background: var(--bg2); } .sh-qty button[disabled] { color: var(--border-strong); cursor: default; }
.sh-qty output { min-width: 34px; text-align: center; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--ink); }
.sh-note { margin-top: 18px; padding: 14px 18px; border-radius: 16px; background: var(--studio); box-shadow: inset 0 0 0 1px var(--line); font-size: 15px; }
.sh-cart { position: sticky; top: 84px; padding: 26px; border-radius: 26px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 30px 60px -40px rgba(10,11,14,.25); }
.sh-cart input, .sh-cart textarea { background: var(--studio) !important; }
.sh-cart h2 { margin: 0 0 14px; font: 600 20px/1.2 "Inter", sans-serif; color: var(--ink); }
.sh-row { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; font-size: 15px; font-variant-numeric: tabular-nums; }
.sh-row b { color: var(--ink); font-weight: 500; }
.sh-total { margin-top: 8px; padding-top: 14px; border-top: 1px solid var(--line); font-size: 18px; }
.sh-total b { font-weight: 700; }
.sh-hint { margin: 4px 0 0; font-size: 13px; color: var(--muted); }
.sh-free { margin: 10px 0 0; padding: 10px 12px; border-radius: 12px; background: var(--studio); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink); font-size: 14px; font-weight: 600; }
.sh-form { display: grid; gap: 14px; margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--line); }
.sh-form label { display: block; margin-bottom: 6px; font-size: 14px; font-weight: 500; color: var(--ink); }
.sh-form textarea { min-height: 76px; }
.sh-form .bf-btn { width: 100%; margin-top: 6px; }
.sh-form .bf-consent { display: flex; gap: 12px; align-items: flex-start; font-size: 14px; line-height: 1.5; }
.sh-form .bf-consent input { flex: none; width: 22px; height: 22px; margin: 1px 0 0; }
.sh-empty { color: var(--muted); font-size: 15px; }
@media (max-width: 960px) { .sh-grid { grid-template-columns: 1fr; } .sh-cart { position: static; } }
@media (max-width: 600px) { .sh-item { grid-template-columns: 96px 1fr; } .sh-item .sh-qty { grid-column: 1 / -1; justify-self: start; } }
`;

function Pic({ id }: { id: ProductId }) {
  if (id.startsWith("web-")) return <div className="sh-pic"><img src="/media/ref-spiruli-desk-top.jpg?v=2" alt="" style={{ objectPosition: "left top" }} /></div>;
  if (id.startsWith("shots-")) return <div className="sh-pic"><img src={id === "shots-starter" ? "/images/ki-videos/spot-1.jpg" : "/images/ki-videos/wohnung-voll.jpg"} alt="" /></div>;
  if (id.startsWith("render-")) return <div className="sh-pic"><img src={id === "render-film" ? "/images/ki-videos/wohnung-voll.webp" : "/images/renderings/haus-nachher.jpg"} alt="" /></div>;
  if (id === "nfc-custom") return <div className="sh-pic"><img className="disc-img" src="/images/ki-shots/nfc-logo-plate.webp" alt="" /></div>;
  return <div className="sh-pic"><img className="disc-img" src="/media/disc-weiss.svg" alt="" /></div>;
}

export default function Shop({ online = false }: { online?: boolean }) {
  const [cart, setCart] = useState<Cart>({});
  const [f, setF] = useState({ name: "", email: "", phone: "", company: "", business: "", glink: "", address: "", consent: false, early: false, website: "" });
  const [ref, setRef] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  // The cart lives in localStorage, so it survives the questionnaire and a page reload.
  // Links add to it, e.g. /shop?weiss=10, /shop?shots=Pro&ref=FOAV-…, /shop?custom=5&ref=FOAV-… or /shop?web=Business&ref=FOAV-…
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    // read the link only once (React may run this twice in development)
    if (loaded.current) return;
    loaded.current = true;
    const q = new URLSearchParams(location.search);
    let c: Cart = {}, refs: string[] = [];
    try { const saved = JSON.parse(localStorage.getItem("foav-cart") ?? "{}"); c = saved.cart ?? {}; refs = saved.refs ?? []; } catch {}
    // drop products that no longer exist (e.g. old roomtour items in a saved cart)
    for (const k of Object.keys(c)) if (!products.some((p) => p.id === k)) delete c[k as ProductId];
    const num = (k: string) => Math.max(0, Math.min(50, Math.floor(+(q.get(k) ?? 0)) || 0));
    const w = num("weiss"), cu = num("custom");
    const web = (q.get("web") ?? "").toLowerCase(), shots = (q.get("shots") ?? "").toLowerCase(), render = (q.get("render") ?? "").toLowerCase();
    if (w) c["nfc-weiss"] = w; if (cu) c["nfc-custom"] = cu;
    if (shots === "starter" || shots === "pro" || shots === "brand") { delete c["shots-starter"]; delete c["shots-pro"]; delete c["shots-brand"]; c[`shots-${shots}` as ProductId] = 1; }
    if (render === "1" || render === "3" || render === "film") { delete c["render-1"]; delete c["render-3"]; delete c["render-film"]; c[`render-${render}` as ProductId] = 1; }
    if (web === "basis" || web === "business" || web === "premium") { delete c["web-basis"]; delete c["web-business"]; delete c["web-premium"]; c[`web-${web}` as ProductId] = 1; }
    const nr = (q.get("ref") ?? "").replace(/[^A-Z0-9-]/gi, "").slice(0, 20);
    if (nr && !refs.includes(nr)) refs.push(nr);
    setCart(c);
    setRef(refs.slice(-3).join(", "));
    if (q.toString()) history.replaceState(null, "", location.pathname);
    // contact details from the questionnaire, so nobody types them twice
    try {
      const saved = JSON.parse(sessionStorage.getItem("foav-contact") ?? "{}");
      setF((o) => ({ ...o, name: saved.name ?? o.name, email: saved.email ?? o.email, phone: saved.phone ?? o.phone }));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("foav-cart", JSON.stringify({ cart, refs: ref ? ref.split(", ") : [] })); } catch {}
  }, [cart, ref, ready]);

  const t = totals(cart);
  const hasService = t.lines.some((l) => isService(l.id));
  // Custom plates need the logo from the NFC questionnaire, so they only appear after it (or when already in the cart).
  const shown = products.filter((p) => (p.physical && p.id !== "nfc-custom") || (cart[p.id] ?? 0) > 0);
  const setQty = (id: ProductId, q: number) => setCart((c) => ({ ...c, [id]: Math.max(0, Math.min(q, products.find((p) => p.id === id)!.max)) }));
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((o) => ({ ...o, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  async function order(e: React.FormEvent) {
    e.preventDefault();
    setState("sending"); setErrors({});
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart, ref, ...f }) });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.url) { location.href = j.url; return; }
      if (res.ok && j.ok) { try { localStorage.removeItem("foav-cart"); } catch {} setState("sent"); scrollTo({ top: 0 }); return; }
      if (res.status === 422 && j.errors) { setErrors(j.errors); setState("idle"); return; }
      throw new Error(j.error);
    } catch (err) {
      setErrors({ form: (err instanceof Error && err.message) || "Das hat nicht geklappt. Bitte versuchen Sie es in einer Minute noch einmal oder rufen Sie uns an." });
      setState("idle");
    }
  }

  const done = state === "sent" ? (
    <div className="bf-done" role="status">
      <h1>Danke für Ihre Bestellung.</h1>
      <p className="bf-lead">Ihre Bestellung ist bei uns. Innerhalb eines Werktags bekommen Sie die Rechnung per E-Mail und bezahlen bequem per Überweisung. Sobald das Geld da ist, legen wir los.</p>
      <a className="bf-btn" href="/">Zur Startseite</a>
    </div>
  ) : undefined;

  return (
    <Shell
      title={hasService ? (online ? "Letzter Schritt: bezahlen." : "Letzter Schritt: bestellen.") : "Direkt bestellen."}
      lead={hasService ? (online ? "Ihre Angaben sind bei uns. Nach der Zahlung legen wir sofort los." : "Ihre Angaben sind bei uns. Sie zahlen bequem auf Rechnung, nach Zahlungseingang legen wir los.") : "Normale NFC-Platten (Weiß, Google-Design) bestellen Sie hier direkt. Websites, KI-Werbevideos und Platten mit Ihrem Logo starten mit einem kurzen Fragebogen, danach landen Sie wieder hier."}
      steps={[
        ["Paket wählen", "Der Preis steht vorher fest."],
        ["Fragebogen", "Websites, KI-Werbevideos, Renderings und Logo-Platten: Angaben und Fotos senden."],
        ["Bezahlen", online ? "Sicher per Karte, Apple Pay oder Google Pay." : "Auf Rechnung: Sie bekommen die Rechnung per E-Mail und überweisen."],
        ["Ergebnis erhalten", "NFC-Platten in 3 bis 7 Werktagen per Post, KI-Werbevideos in 48 bis 72 Stunden, Renderings in 48 Stunden (Rundgang-Film 72 Stunden), Website in 5 bis 7 Tagen."],
      ]}
      done={done}
    >
      <style>{css}</style>
      <div className="sh-grid">
        <div>
          <div className="sh-list">
            {shown.map((p) => (
              <article className="sh-item" key={p.id}>
                <Pic id={p.id} />
                <div>
                  <h2>{p.name}</h2>
                  <p>{p.short}</p>
                  <p className="sh-price">{euro(p.price)}</p>
                </div>
                <div className="sh-qty" role="group" aria-label={`Anzahl ${p.name}`}>
                  <button type="button" aria-label="Weniger" disabled={!cart[p.id]} onClick={() => setQty(p.id, (cart[p.id] ?? 0) - 1)}>−</button>
                  <output aria-live="polite">{cart[p.id] ?? 0}</output>
                  <button type="button" aria-label="Mehr" disabled={(cart[p.id] ?? 0) >= p.max} onClick={() => setQty(p.id, (cart[p.id] ?? 0) + 1)}>+</button>
                </div>
              </article>
            ))}
          </div>
          <p className="sh-note">Normale Platte (Weiß): ab 5 Stück 13,90 €, ab 10 Stück 12,90 € pro Platte. Ab {shipping.freeFrom} Platten ist der Versand kostenlos, darunter kostet er {euro(shipping.price)}. Lieferzeit 3 bis 7 Werktage.</p>
          {!cart["nfc-custom"] && <p className="sh-note">Platten mit Ihrem Logo (ab 29,90 €)? Dafür brauchen wir Ihr Logo: <a href="/anfrage/nfc">kurzer Fragebogen mit Logo-Upload</a>, danach landen Sie wieder hier.</p>}
          {!hasService && <p className="sh-note">Eine Website, ein KI-Werbevideo oder Renderings? Wählen Sie Ihr Paket auf der Seite <a href="/websites#pakete">Websites</a>, <a href="/ki-shots#pakete">KI-Werbevideos</a> oder <a href="/renderings#pakete">Renderings</a>. Nach dem kurzen Fragebogen kommen Sie hierher zurück und bezahlen.</p>}
        </div>

        <aside className="sh-cart" aria-label="Warenkorb">
          <h2>Ihre Bestellung</h2>
          {t.lines.length === 0 ? <p className="sh-empty">Noch nichts ausgewählt.</p> : (
            <>
              {t.lines.map((l) => <div className="sh-row" key={l.id}><span>{l.qty} × {l.name}</span><b>{euro(l.qty * l.price)}</b></div>)}
              {t.saved > 0 && <div className="sh-row"><span>Darin gespart (Mengenpreis)</span><b>−{euro(t.saved)}</b></div>}
              {t.plates > 0 && <div className="sh-row"><span>Versand</span><b>{t.ship ? euro(t.ship) : "kostenlos"}</b></div>}
              <div className="sh-row sh-total"><span>Summe</span><b>{euro(t.total)}</b></div>
              {ref && <p className="sh-hint">Zu Ihrem Fragebogen {ref}</p>}
              <p className="sh-hint">{vatNote}</p>
              {t.plates > 0 && t.plates < shipping.freeFrom && <p className="sh-free">Noch {shipping.freeFrom - t.plates} {shipping.freeFrom - t.plates === 1 ? "Platte" : "Platten"}, dann ist der Versand kostenlos{t.custom === 0 ? " und Sie zahlen nur 13,90 € pro Platte" : ""}.</p>}
              {t.classic >= shipping.freeFrom && t.classic < 10 && <p className="sh-free">Noch {10 - t.classic} {10 - t.classic === 1 ? "Platte" : "Platten"}, dann zahlen Sie nur 12,90 € pro Platte.</p>}
            </>
          )}
          <form className="sh-form" onSubmit={order} noValidate>
            <div><label htmlFor="o-name">Name</label><input id="o-name" type="text" autoComplete="name" value={f.name} onChange={up("name")} />{errors.name && <p className="bf-err">{errors.name}</p>}</div>
            <div><label htmlFor="o-email">E-Mail</label><input id="o-email" type="email" autoComplete="email" value={f.email} onChange={up("email")} />{errors.email && <p className="bf-err">{errors.email}</p>}</div>
            <div><label htmlFor="o-phone">Telefon (optional)</label><input id="o-phone" type="tel" autoComplete="tel" value={f.phone} onChange={up("phone")} /></div>
            <div><label htmlFor="o-company">Firma (optional, für die Rechnung)</label><input id="o-company" type="text" autoComplete="organization" value={f.company} onChange={up("company")} /></div>
            {t.plates > 0 && <div><label htmlFor="o-biz">Ihr Betrieb, wie er bei Google heißt</label><input id="o-biz" type="text" value={f.business} onChange={up("business")} placeholder="z. B. Café Sonne, Hauptstraße 5, München" />{errors.business && <p className="bf-err">{errors.business}</p>}<p className="bf-hint" style={{ margin: "6px 0 0" }}>Wir suchen Ihren Eintrag bei Google Maps, hinterlegen den Link zur Bewertungsseite auf jeder Platte und testen jede Platte vor dem Versand. Sie müssen nichts einrichten.</p></div>}
            {t.plates > 0 && <div><label htmlFor="o-glink">Link zu Ihrem Google-Profil (optional)</label><input id="o-glink" type="url" inputMode="url" value={f.glink} onChange={up("glink")} placeholder="https://g.page/r/… oder maps.app.goo.gl/…" /><p className="bf-hint" style={{ margin: "6px 0 0" }}>Nur nötig, wenn es Ihren Namen mehrfach gibt. So finden Sie ihn: Google Maps öffnen, Ihren Betrieb antippen, „Teilen“, Link kopieren.</p></div>}
            {!online && (<div><label htmlFor="o-addr">{t.plates > 0 ? "Rechnungs- und Lieferadresse" : "Rechnungsadresse"}</label><textarea id="o-addr" autoComplete="street-address" value={f.address} onChange={up("address")} placeholder="Straße und Hausnummer, PLZ und Ort" />{errors.address && <p className="bf-err">{errors.address}</p>}</div>)}
            {/* checkbox: browsers autofill text fields, never checkboxes */}
            <input className="bf-hp" type="checkbox" tabIndex={-1} aria-hidden="true" checked={!!f.website} onChange={(e) => { const on = e.currentTarget.checked; setF((o) => ({ ...o, website: on ? "1" : "" })); }} />
            <label className="bf-consent" style={{ fontWeight: 400 }}>
              <input type="checkbox" checked={f.consent} onChange={up("consent")} />
              <span>Ich habe die <a href="/agb" target="_blank">AGB</a> und die <a href="/widerruf" target="_blank">Widerrufsbelehrung</a> gelesen. Meine Angaben werden laut <a href="/datenschutz" target="_blank">Datenschutzerklärung</a> verarbeitet.</span>
            </label>
            {errors.consent && <p className="bf-err">{errors.consent}</p>}
            {hasService && (
              <label className="bf-consent" style={{ fontWeight: 400 }}>
                <input type="checkbox" checked={f.early} onChange={up("early")} />
                <span>Ich verlange ausdrücklich, dass FOAV vor Ablauf der Widerrufsfrist mit der Arbeit beginnt. Mir ist bekannt, dass mein Widerrufsrecht erlischt, sobald die Leistung vollständig erbracht ist, und dass ich bei einem früheren Widerruf die bis dahin erbrachte Arbeit anteilig bezahle.</span>
              </label>
            )}
            {errors.early && <p className="bf-err">{errors.early}</p>}
            {errors.cart && <p className="bf-err">{errors.cart}</p>}
            <button className="bf-btn" type="submit" disabled={state === "sending" || !t.lines.length}>{state === "sending" ? "Wird vorbereitet …" : `Zahlungspflichtig bestellen für ${euro(t.total)}`}</button>
            {!online && <p className="bf-hint">Sie zahlen per Überweisung. Die Rechnung mit unserer Bankverbindung kommt innerhalb eines Werktags per E-Mail.</p>}
            {online && <p className="bf-hint">Rechnungs{t.plates > 0 ? "- und Liefer" : ""}adresse geben Sie im nächsten Schritt bei Stripe ein. Ihre Rechnung kommt nach der Zahlung per E-Mail.</p>}
            {errors.form && <p className="bf-err" role="alert">{errors.form}</p>}
            {errors.form && <p className="bf-hint">Telefon: {site.founders.map((p, i) => <span key={p.phone}>{i ? " oder " : ""}<a href={`tel:${p.phone.replace(/\s/g, "")}`}>{p.phone}</a></span>)}</p>}
          </form>
        </aside>
      </div>
    </Shell>
  );
}
