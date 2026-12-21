import {interpolate} from 'remotion';
import {EASE, SCREENFILM} from '../tokens/foav-motion-tokens';

/*
 * Ablauf des Bildschirmfilms (prompts/3a-bildschirmfilm.md) ohne Bild: Zeiten, Halte und Scroll-Position.
 * Die Halte-Rahmen (STOPS) sind in px der Website bei 1920×1200 angegeben, egal wie groß der Laptop im Bild ist.
 * Diese Datei lesen zwei Stellen: die Komposition (src/videos/BildschirmFilm.tsx) und das Aufnahme-Skript
 * (scripts/capture-site.mjs), das die Website Bild für Bild im Browser fotografiert. So passen Film und
 * Aufnahme immer zusammen. Nach jeder Änderung hier: `npm run capture` neu laufen lassen.
 */

/**
 * Der Prompt setzt die drei Textzeilen auf Frame 30, 84 und 114 und den Film auf 1200 Frames. So stand
 * die dritte Zeile nur rund 15 Frames ruhig. Hier bekommt der Textteil 60 Frames mehr (Zeilen ab 30, 96
 * und 138), alles danach rückt um 60 Frames: Der Film ist 1260 Frames lang (21 s).
 */
export const T = {textOut: 198, open: 210, openEnd: 270, shrink: 1020, hold: 1140, end: 1260} as const;

/**
 * Start der drei Textzeilen. Seit der Film ein Reel im Hochformat ist (21.12.), steht die erste Zeile
 * schon in Bild 0 (Regel "Erste 3 Sekunden": Frage spätestens ab Frame 12 lesbar). Die Pause auf reinem
 * Obsidian aus dem Prompt (0–30) war für den Player auf dem Laptop gedacht und entfällt.
 */
export const LINE_STARTS = [SCREENFILM.firstLineStart, 96, 138] as const;

/** Dauer der vier Etappen. Mit fünf Halten zu je 60 Frames ergibt das 270 → 1020. */
export const MOVES = [113, 112, 113, 112] as const;

/**
 * Die gezeigte Website: SPIRULI, eine echte Kunden-Website von FOAV. Sie liegt im Hauptprojekt unter
 * public/demo/spiruli. Die erste Fassung zeigte die Beispielseite "Villa Scogliera"; die Gründer fanden
 * sie unklar, unscharf und die Fotos sichtbar KI (21.12.).
 */
export const SITE = {
  /** Pfad der Seite im Ordner public/ des Hauptprojekts. */
  path: '/demo/spiruli/',
  /** Bildfolge der Aufnahme in public/ dieses Projekts: f0210.jpg … f1259.jpg (nicht im Repository). */
  frames: 'screens/spiruli',
  /** Handy-Ansicht derselben Seite (oberster Bildschirm). */
  mobile: 'screens/spiruli-mobile.png',
  /** Erster aufgenommener Frame: Ab hier ist die Seite im Film zu sehen. */
  firstFrame: T.open,
} as const;

export type Box = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  /** Element liegt auf dunklem Grund (Rahmen hell). */
  readonly dark: boolean;
  /** Element klebt am Bildschirm (Abschnitt "Alles drin"): Der Rahmen wandert nicht mit der Seite. */
  readonly pinned?: boolean;
};

/**
 * Fünf Halte: Scroll-Position (px bei 1920 Breite) und das wichtigste Element, in Bildschirm-Koordinaten
 * zum Zeitpunkt des Halts. Per Auge an der Aufnahme gesetzt. Die Seite: Start 0–1200, Getränk 1200–2154,
 * "Alles drin" klebt von 2154 bis 4794 (die fünf Zutaten kommen beim Scrollen dazu).
 */
export const STOPS: readonly {readonly scroll: number; readonly box: Box}[] = [
  {scroll: 0, box: {x: 296, y: 316, w: 1348, h: 486, dark: false}}, // Überschrift "Grüne Balance"
  {scroll: 1077, box: {x: 268, y: 464, w: 412, h: 168, dark: false}}, // Name des Getränks
  {scroll: 2154, box: {x: 264, y: 96, w: 450, h: 140, dark: true, pinned: true}}, // "Alles drin."
  {scroll: 3474, box: {x: 182, y: 754, w: 296, h: 304, dark: true, pinned: true}}, // zweite Zutat (Holunder)
  {scroll: 4794, box: {x: 1490, y: 100, w: 170, h: 100, dark: true, pinned: true}}, // Zähler 5/5
];

export const plan = (() => {
  const halts: number[] = [];
  const moves: {start: number; end: number}[] = [];
  let t: number = T.openEnd;
  STOPS.forEach((_, i) => {
    halts.push(t);
    t += SCREENFILM.haltFrames;
    if (i < MOVES.length) {
      moves.push({start: t, end: t + MOVES[i]});
      t += MOVES[i];
    }
  });
  if (t !== T.shrink) {
    throw new Error(`BildschirmFilm: Etappen enden auf Frame ${t}, erwartet ${T.shrink}.`);
  }
  return {halts, moves};
})();

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Scroll-Position der Seite zu einem Frame: vier Etappen nach unten, im Schlussteil zurück nach oben. */
export const scrollAt = (frame: number) => {
  let scroll: number = STOPS[0].scroll;
  STOPS.forEach((stop, i) => {
    if (frame >= plan.halts[i]) {
      scroll = stop.scroll;
    }
    const move = plan.moves[i];
    if (move && frame >= move.start) {
      scroll = stop.scroll + (STOPS[i + 1].scroll - stop.scroll) * interpolate(frame, [move.start, move.end], [0, 1], {easing: EASE.inOut, ...clamp});
    }
  });
  if (frame >= T.shrink) {
    // Während die Seite schrumpft, fährt sie zurück zum Anfang: Am Ende zeigen Laptop und Handy dieselbe Stelle.
    scroll = interpolate(frame, [T.shrink, T.shrink + SCREENFILM.rewindFrames], [STOPS[STOPS.length - 1].scroll, STOPS[0].scroll], {easing: EASE.inOut, ...clamp});
  }
  return scroll;
};
