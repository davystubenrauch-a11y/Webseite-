"use client";

import { useEffect, useMemo, useState } from "react";
import { products, shipping, euro } from "@/lib/shop";
import { site } from "@/lib/site";

// Rechnung für Kleinunternehmer (§ 19 UStG, § 34a UStDV): Name und Anschrift beider Seiten, Steuernummer,
// Datum, fortlaufende Nummer, Leistung und Leistungsdatum, Betrag, Hinweis auf § 19 UStG.
// Bank- und Steuerdaten bleiben nur in diesem Browser (localStorage), nie im Code.
// Vorbefüllen per Link aus der Bestell-Mail: /rechnung#d=<base64url JSON> (Hash geht nicht an den Server).

type Line = { t: string; q: number; p: number }; // text, qty, price in cents
type Me = { tax: string; owner: string; iban: string; bic: string; bank: string; prefix: string; next: number };
type Doc = { no: string; date: string; served: string; order: string; name: string; company: string; address: string; email: string; lines: Line[]; days: number };

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const de = (iso: string) => (iso ? iso.split("-").reverse().join(".") : "");
const plusDays = (iso: string, n: number) => { const [y, m, d] = iso.split("-").map(Number); const x = new Date(y, m - 1, d + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const load = <T,>(k: string, f: T): T => { try { const v = localStorage.getItem(k); return v ? { ...f, ...JSON.parse(v) } : f; } catch { return f; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const year = () => new Date().getFullYear();
const fmtNo = (me: Me) => `${me.prefix ? me.prefix + "-" : ""}${year()}-${String(me.next).padStart(3, "0")}`;
const toCents = (s: string) => Math.round(parseFloat(s.replace(/\./g, "").replace(",", ".")) * 100) || 0;
const fromCents = (c: number) => (c / 100).toFixed(2).replace(".", ",");

const presets = [...products.map((p) => ({ t: p.name, p: p.price })), { t: shipping.label, p: shipping.price }];
const blankMe: Me = { tax: "", owner: "", iban: "", bic: "", bank: "", prefix: "", next: 1 };

const css = `
.rv{--ink:var(--obsidian);--mut:var(--muted);--line:var(--border-solid);background:var(--surface);min-height:100vh;color:var(--ink);font:15px/1.5 Inter,system-ui,sans-serif;padding:24px max(4vw,16px) 64px}
.rv *{box-sizing:border-box;min-width:0}
.rv-grid{display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:28px;max-width:1320px;margin:0 auto;align-items:start}
.rv-panel{display:grid;gap:18px}
.rv-box{background:var(--studio);border-radius:20px;padding:20px;box-shadow:0 0 0 1px var(--line)}
.rv-box h2{margin:0 0 12px;font:600 17px/1.2 Inter,sans-serif}
.rv-box p{margin:0 0 12px;color:var(--mut);font-size:13.5px}
.rv label{display:block;font-size:13px;font-weight:500;margin:10px 0 4px}
.rv input,.rv textarea,.rv select{width:100%;font:16px/1.3 Inter,sans-serif;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink)}
.rv textarea{min-height:84px}
.rv-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.rv-line{display:grid;grid-template-columns:minmax(0,1fr) 64px 96px 36px;gap:6px;align-items:center;margin-bottom:6px}
.rv-line input{padding:8px 10px}
.rv-x{width:36px;height:36px;border-radius:10px;border:0;background:var(--surface);cursor:pointer;font-size:18px}
.rv-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 20px;border-radius:999px;border:0;background:var(--obsidian);color:var(--on-dark);font:600 15px Inter,sans-serif;cursor:pointer}
.rv-btn--l{background:var(--studio);color:var(--obsidian);box-shadow:inset 0 0 0 1px var(--border-solid)}
.rv-acts{display:flex;flex-wrap:wrap;gap:10px}
.rv-ok{font-size:13px;font-weight:600;color:var(--obsidian);margin-top:8px}
.rv-warn{background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--obsidian);color:var(--obsidian);font-weight:500;border-radius:12px;padding:10px 12px;font-size:13.5px;margin-bottom:12px}
.sheet{background:#fff;width:100%;max-width:794px;aspect-ratio:210/297;margin:0 auto;padding:7% 8%;box-shadow:0 20px 60px -30px rgba(10,11,14,.35);font:10.5pt/1.45 Inter,Arial,sans-serif;color:#111;display:flex;flex-direction:column;overflow:hidden}
.sh-top{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}
.sh-top img{width:120px}
.sh-from{font-size:8pt;color:#555;text-align:right;line-height:1.5}
.sh-snd{font-size:7pt;color:#777;text-decoration:underline;margin-top:34px}
.sh-addr{display:flex;justify-content:space-between;gap:24px;margin-top:6px}
.sh-to{white-space:pre-line;min-height:80px}
.sh-meta{font-size:9pt;display:grid;grid-template-columns:auto auto;gap:2px 12px;align-content:start}
.sh-meta span:nth-child(odd){color:#666}
.sheet h1{font:700 18pt/1.1 Inter,Arial,sans-serif;margin:34px 0 14px;letter-spacing:-.01em}
.sheet table{width:100%;border-collapse:collapse;font-size:9.5pt}
.sheet th{text-align:left;font-weight:600;border-bottom:1.5px solid #111;padding:6px 4px}
.sheet td{border-bottom:1px solid #ddd;padding:7px 4px;vertical-align:top}
.sheet .r{text-align:right;white-space:nowrap}
.sh-sum td{border:0;font-weight:700;font-size:11pt;padding-top:10px}
.sh-note{margin-top:16px;font-size:9.5pt}
.sh-pay{margin-top:14px;font-size:9.5pt;background:#f6f6f7;border-radius:6px;padding:10px 12px}
.sh-foot{margin-top:auto;padding-top:14px;border-top:1px solid #ddd;font-size:7.5pt;color:#666;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media(max-width:960px){.rv-grid{grid-template-columns:minmax(0,1fr)}.sheet{font-size:8pt}}
@media print{@page{size:A4;margin:0}html,body{background:#fff!important}.rv{padding:0;background:#fff}.rv-panel{display:none}.rv-grid{display:block}.sheet{box-shadow:none;max-width:none;width:210mm;height:297mm;aspect-ratio:auto;padding:18mm 20mm;font-size:10.5pt}}
`;

export default function Invoice() {
  const [me, setMe] = useState<Me>(blankMe);
  const [doc, setDoc] = useState<Doc>({ no: "", date: "", served: "", order: "", name: "", company: "", address: "", email: "", lines: [{ t: "", q: 1, p: 0 }], days: 7 });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const m = load("foav-rechnung-me", blankMe);
    setMe(m);
    let d: Partial<Doc> = {};
    const h = /#d=([\w-]+)/.exec(location.hash)?.[1];
    if (h) {
      try {
        const j = JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g, "+").replace(/_/g, "/")))));
        d = { order: j.o ?? "", name: j.n ?? "", company: j.c ?? "", address: j.a ?? "", email: j.e ?? "", lines: Array.isArray(j.i) ? j.i.map((x: [string, number, number]) => ({ t: String(x[0]), q: Number(x[1]) || 1, p: Number(x[2]) || 0 })) : undefined };
        if (!d.lines?.length) delete d.lines;
      } catch { setMsg("Der Link aus der Bestell-Mail konnte nicht gelesen werden. Bitte von Hand ausfüllen."); }
    }
    setDoc((x) => ({ ...x, ...d, no: fmtNo(m), date: today(), served: today() }));
  }, []);

  const total = useMemo(() => doc.lines.reduce((n, l) => n + l.q * l.p, 0), [doc.lines]);
  const upMe = (k: keyof Me) => (e: React.ChangeEvent<HTMLInputElement>) => { const v = k === "next" ? Number(e.target.value) || 1 : e.target.value; const n = { ...me, [k]: v }; setMe(n); save("foav-rechnung-me", n); if (k === "prefix" || k === "next") setDoc((d) => ({ ...d, no: fmtNo(n) })); };
  const up = (k: keyof Doc) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDoc((d) => ({ ...d, [k]: k === "days" ? Number(e.target.value) || 0 : e.target.value }));
  const upLine = (i: number, k: keyof Line, v: string) => setDoc((d) => ({ ...d, lines: d.lines.map((l, j) => (j === i ? { ...l, [k]: k === "t" ? v : k === "q" ? Math.max(1, Number(v) || 1) : toCents(v) } : l)) }));
  const addPreset = (v: string) => { const p = presets[Number(v)]; if (p) setDoc((d) => ({ ...d, lines: [...d.lines.filter((l) => l.t || l.p), { t: p.t, q: 1, p: p.p }] })); };
  const missing = [!me.tax && "Steuernummer", !me.iban && "IBAN", !me.owner && "Kontoinhaber", !doc.name && "Name des Kunden", !doc.address && "Anschrift des Kunden", !total && "Betrag"].filter(Boolean) as string[];

  function print() {
    if (missing.length) { setMsg(`Bitte noch ausfüllen: ${missing.join(", ")}.`); return; }
    setMsg("");
    window.print();
  }
  function done() {
    const n = { ...me, next: me.next + 1 };
    setMe(n); save("foav-rechnung-me", n);
    setDoc((d) => ({ ...d, no: fmtNo(n) }));
    setMsg(`Rechnung ${doc.no} als geschrieben gespeichert. Die nächste Nummer ist ${fmtNo(n)}.`);
  }

  const due = doc.date ? de(plusDays(doc.date, doc.days)) : "";

  return (
    <main className="rv">
      <style>{css}</style>
      <div className="rv-grid">
        <div className="rv-panel">
          <div className="rv-box">
            <h2>Rechnung schreiben</h2>
            <p>Nur für FOAV intern. Alles bleibt in diesem Browser, nichts wird gesendet. Kommt der Kunde aus dem Shop, öffnen Sie den Link „Rechnung erstellen“ in der Bestell-Mail, dann ist alles schon ausgefüllt.</p>
            {msg && <div className="rv-warn" role="status">{msg}</div>}
            <div className="rv-acts">
              <button className="rv-btn" type="button" onClick={print}>Als PDF speichern / drucken</button>
              <button className="rv-btn rv-btn--l" type="button" onClick={done}>Fertig, nächste Nummer</button>
            </div>
            <p style={{ marginTop: 12 }}>Im Druckfenster „Als PDF sichern“ wählen, PDF an den Kunden mailen. Danach „Fertig, nächste Nummer“ drücken.</p>
          </div>

          <div className="rv-box">
            <h2>Kunde</h2>
            <label htmlFor="r-name">Name</label><input id="r-name" value={doc.name} onChange={up("name")} />
            <label htmlFor="r-company">Firma (optional)</label><input id="r-company" value={doc.company} onChange={up("company")} />
            <label htmlFor="r-address">Anschrift</label><textarea id="r-address" value={doc.address} onChange={up("address")} placeholder={"Straße und Hausnummer\nPLZ und Ort"} />
            <label htmlFor="r-order">Bestellnummer (optional)</label><input id="r-order" value={doc.order} onChange={up("order")} />
          </div>

          <div className="rv-box">
            <h2>Leistungen</h2>
            {doc.lines.map((l, i) => (
              <div className="rv-line" key={i}>
                <input aria-label="Leistung" value={l.t} onChange={(e) => upLine(i, "t", e.target.value)} placeholder="Leistung" />
                <input aria-label="Menge" inputMode="numeric" value={l.q} onChange={(e) => upLine(i, "q", e.target.value)} />
                <input aria-label="Einzelpreis in Euro" inputMode="decimal" defaultValue={fromCents(l.p)} key={`${i}-${l.p}`} onBlur={(e) => upLine(i, "p", e.target.value)} />
                <button className="rv-x" type="button" aria-label="Zeile löschen" onClick={() => setDoc((d) => ({ ...d, lines: d.lines.length > 1 ? d.lines.filter((_, j) => j !== i) : [{ t: "", q: 1, p: 0 }] }))}>×</button>
              </div>
            ))}
            <div className="rv-two" style={{ marginTop: 8 }}>
              <select aria-label="Paket hinzufügen" value="" onChange={(e) => addPreset(e.target.value)}>
                <option value="">+ Paket aus dem Shop</option>
                {presets.map((p, i) => <option key={p.t} value={i}>{p.t} ({euro(p.p)})</option>)}
              </select>
              <button className="rv-btn rv-btn--l" type="button" onClick={() => setDoc((d) => ({ ...d, lines: [...d.lines, { t: "", q: 1, p: 0 }] }))}>+ Freie Zeile</button>
            </div>
            <div className="rv-two">
              <div><label htmlFor="r-date">Rechnungsdatum</label><input id="r-date" type="date" value={doc.date} onChange={up("date")} /></div>
              <div><label htmlFor="r-served">Leistungsdatum</label><input id="r-served" type="date" value={doc.served} onChange={up("served")} /></div>
            </div>
            <div className="rv-two">
              <div><label htmlFor="r-no">Rechnungsnummer</label><input id="r-no" value={doc.no} onChange={up("no")} /></div>
              <div><label htmlFor="r-days">Zahlungsziel (Tage)</label><input id="r-days" inputMode="numeric" value={doc.days} onChange={up("days")} /></div>
            </div>
          </div>

          <div className="rv-box">
            <h2>Ihre Daten (einmal eintragen)</h2>
            <p>Bleiben in diesem Browser gespeichert. Jeder von Ihnen nutzt am besten ein eigenes Kürzel, dann gibt es keine doppelten Nummern (z. B. FD und DS).</p>
            <label htmlFor="m-tax">Steuernummer (vom Finanzamt)</label><input id="m-tax" value={me.tax} onChange={upMe("tax")} />
            <label htmlFor="m-owner">Kontoinhaber</label><input id="m-owner" value={me.owner} onChange={upMe("owner")} />
            <label htmlFor="m-iban">IBAN</label><input id="m-iban" value={me.iban} onChange={upMe("iban")} />
            <div className="rv-two">
              <div><label htmlFor="m-bic">BIC</label><input id="m-bic" value={me.bic} onChange={upMe("bic")} /></div>
              <div><label htmlFor="m-bank">Bank</label><input id="m-bank" value={me.bank} onChange={upMe("bank")} /></div>
            </div>
            <div className="rv-two">
              <div><label htmlFor="m-prefix">Kürzel für Nummern</label><input id="m-prefix" value={me.prefix} onChange={upMe("prefix")} placeholder="z. B. DS" /></div>
              <div><label htmlFor="m-next">Nächste laufende Nr.</label><input id="m-next" inputMode="numeric" value={me.next} onChange={upMe("next")} /></div>
            </div>
          </div>
        </div>

        <article className="sheet" aria-label="Vorschau der Rechnung">
          <div className="sh-top">
            <img src="/media/logo-foav.svg" alt="FOAV" />
            <div className="sh-from">{site.address.map((l) => <div key={l}>{l}</div>)}<div>{site.email} · www.foav.de</div></div>
          </div>
          <div className="sh-snd">FOAV GbR · {site.address.slice(1).join(" · ")}</div>
          <div className="sh-addr">
            <div className="sh-to">{[doc.company, doc.name, doc.address].filter(Boolean).join("\n") || "Name und Anschrift des Kunden"}</div>
            <div className="sh-meta">
              <span>Rechnungsnr.</span><b>{doc.no}</b>
              <span>Rechnungsdatum</span><span>{de(doc.date)}</span>
              <span>Leistungsdatum</span><span>{de(doc.served)}</span>
              {doc.order && <><span>Bestellnr.</span><span>{doc.order}</span></>}
              <span>Steuernr.</span><span>{me.tax || "–"}</span>
            </div>
          </div>
          <h1>Rechnung</h1>
          <table>
            <thead><tr><th>Leistung</th><th className="r">Menge</th><th className="r">Einzelpreis</th><th className="r">Betrag</th></tr></thead>
            <tbody>
              {doc.lines.filter((l) => l.t || l.p).map((l, i) => <tr key={i}><td>{l.t}</td><td className="r">{l.q}</td><td className="r">{euro(l.p)}</td><td className="r">{euro(l.q * l.p)}</td></tr>)}
              <tr className="sh-sum"><td colSpan={3}>Gesamtbetrag</td><td className="r">{euro(total)}</td></tr>
            </tbody>
          </table>
          <p className="sh-note">Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmer).</p>
          <div className="sh-pay">
            Bitte überweisen Sie {euro(total)} bis zum <b>{due}</b> unter Angabe der Rechnungsnummer <b>{doc.no}</b>.<br />
            Kontoinhaber: {me.owner || "–"} · IBAN: {me.iban || "–"}{me.bic ? ` · BIC: ${me.bic}` : ""}{me.bank ? ` · ${me.bank}` : ""}
          </div>
          <p className="sh-note">Vielen Dank für Ihren Auftrag. Mit der Arbeit beginnen wir nach Zahlungseingang.</p>
          <div className="sh-foot">
            <div>{site.legalName}<br />{site.address.slice(1).join(", ")}</div>
            <div>Gesellschafter: {site.founders.map((f) => f.name).join(", ")}<br />Steuernr.: {me.tax || "–"}</div>
            <div>{site.email}<br />www.foav.de</div>
          </div>
        </article>
      </div>
    </main>
  );
}
