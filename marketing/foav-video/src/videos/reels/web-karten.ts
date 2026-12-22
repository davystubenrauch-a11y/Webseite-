import {REEL} from '../../tokens/foav-motion-tokens';
import type {Schild} from './schilder';

/** Karten des Website-Reels. Eigene Datei, damit auch `scripts/bahnen.mjs` (Blender) sie lesen kann. */
const T = REEL.web.t;
/** Was der Gast auf dem Weg zum Tisch erlebt. Nur die letzte Karte leuchtet: Dort klappt es, nebenan. */
export const STURM: readonly Schild[] = [
  {kopf: 'Speisekarte.pdf', zeile: 'Wird heruntergeladen', knopf: 'Öffnen', hell: false, ort: [-0.38, 0.92, 0.34], dreh: 0.05, at: T.sturm},
  {kopf: 'Café Morgenduft', zeile: 'Keine Antwort', knopf: 'Erneut anrufen', hell: true, ort: [0.36, 0.34, 0.62], dreh: -0.05, at: T.sturm + 11},
  {kopf: 'Café nebenan', zeile: 'Tisch frei um 19:00', knopf: 'Jetzt reservieren', hell: true, ort: [-0.14, -0.34, 1.0], dreh: 0.03, breite: 1.4, at: T.sturm + 24, bunt: true},
];
/** Karten, die nach dem Tipp aus dem Handy kommen. */
export const BUCHUNG: readonly Schild[] = [
  {kopf: 'Tisch für zwei', zeile: 'Heute, 19:00', hell: true, ort: [-0.66, 0.62, 0.5], dreh: 0.04, breite: 1.1, at: T.tap + 26, bunt: true},
  {kopf: 'Bestätigt', zeile: 'Café Morgenduft', hell: false, ort: [0.5, 0.12, 0.62], dreh: -0.04, breite: 1.1, at: T.tap + 36, bunt: true},
];

/** Die Meldung vom Sperrbildschirm kommt groß nach vorn: Am Handy selbst wäre sie zu klein zum Lesen. */
export const MELDUNG: readonly Schild[] = [{kopf: 'Tisch reserviert', zeile: 'Café nebenan · Heute, 19:00', hell: true, ort: [0, 0.17, 0.5], dreh: -0.02, breite: 1.95, at: T.meldungGross, bunt: true}];

/** Alle Karten mit Ende und Abflug, wie in `FoavWebsite`. */
export const WEB_KARTEN = [
  ...MELDUNG.map((s) => ({s, bis: T.meldungBis as number, flucht: 0})),
  ...STURM.map((s) => ({s, bis: T.spotsOut - 10, flucht: 2.2})),
  ...BUCHUNG.map((s) => ({s, bis: T.worteOut - 14, flucht: 0})),
];
