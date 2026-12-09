// Cloudflare Pages Function: POST /api/anfrage
// Versendet Anfragen per E-Mail über Resend (https://resend.com), wenn in Cloudflare
// die Umgebungsvariablen RESEND_API_KEY (geheim) und MAIL_FROM (z. B. "Johannishof <anfrage@derjohannishof.de>")
// gesetzt sind. Ohne Schlüssel antwortet sie mit 503 – die Seite öffnet dann eine fertige E-Mail.
const TO = 'info@derjohannishof.de';
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const clean = (v, max = 2000) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: 'Ungültige Anfrage' }, 400); }
  if (d.website) return json({ ok: true }); // Spam-Falle: still annehmen
  const f = {
    vorname: clean(d.vorname, 80), nachname: clean(d.nachname, 80), email: clean(d.email, 160),
    telefon: clean(d.telefon, 60), anreise: clean(d.anreise, 10), abreise: clean(d.abreise, 10),
    gaeste: clean(d.gaeste, 4), weinkeller: d.weinkeller ? 'ja' : 'nein', nachricht: clean(d.nachricht, 4000),
  };
  if (!f.vorname || !f.nachname || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email) || !f.anreise || !f.abreise || !d.datenschutz) {
    return json({ ok: false, error: 'Pflichtangaben fehlen' }, 422);
  }
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return json({ ok: false, error: 'Versand nicht eingerichtet' }, 503);

  const text = [
    `Neue Anfrage über derjohannishof.de`, '',
    `Name: ${f.vorname} ${f.nachname}`, `E-Mail: ${f.email}`, `Telefon: ${f.telefon || '–'}`,
    `Anreise: ${f.anreise}`, `Abreise: ${f.abreise}`, `Gäste: ${f.gaeste}`, `Weinkeller: ${f.weinkeller}`, '',
    f.nachricht || '(keine Nachricht)',
  ].join('\n');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [env.MAIL_TO || TO], reply_to: f.email, subject: `Anfrage ${f.anreise} bis ${f.abreise} – ${f.vorname} ${f.nachname}`, text }),
  });
  if (!r.ok) return json({ ok: false, error: 'Versand fehlgeschlagen' }, 502);
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: 'Nur POST' }, 405);
