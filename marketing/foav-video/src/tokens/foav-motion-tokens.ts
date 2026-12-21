/**
 * FOAV Motion Tokens – Remotion (1080×1920, 60 fps)
 * Einmal importieren, nirgends Werte hart codieren.
 *   import {CANVAS, SAFE, COLOR, EASE, SPRING, DUR, TYPE, TRANSITIONS, CAMERA} from './foav-motion-tokens';
 */
import {Easing, interpolate, spring} from 'remotion';
import type {SpringConfig} from 'remotion';

/* ───────────── Canvas ───────────── */
export const CANVAS = {width: 1080, height: 1920, fps: 60} as const;

/* ─────────────────────────────────────────────────────────────
 * Safe-Zones (Schnittmenge Instagram Reels + TikTok, jeweils die
 * strengere Kante). Typo und Logos NUR in TYPE_SAFE.
 * Bildmotive dürfen bis GRAPHIC_SAFE gehen, Plates immer full-bleed.
 * ───────────────────────────────────────────────────────────── */
export const SAFE = {
  // Abstand von der Kante in px
  top: 270, // Reels-Header / TikTok-Tabs
  bottom: 672, // Caption, Handle, Audio-Zeile (IG ist hier am strengsten)
  left: 65,
  right: 140, // Like/Kommentar/Share/Save-Leiste
  // Grafik (keine Schrift) darf tiefer gehen:
  graphicBottom: 420,
  // Profilraster-Crop (Cover 3:4 → schneidet oben/unten je 240 px ab)
  coverCrop: 240,
} as const;

export const TYPE_SAFE = {
  x: SAFE.left,
  y: SAFE.top,
  width: CANVAS.width - SAFE.left - SAFE.right, // 875
  height: CANVAS.height - SAFE.top - SAFE.bottom, // 978
} as const;

export const GRAPHIC_SAFE = {
  x: SAFE.left,
  y: SAFE.top,
  width: CANVAS.width - SAFE.left - SAFE.right,
  height: CANVAS.height - SAFE.top - SAFE.graphicBottom, // 1230
} as const;

/* ───────────── Farben (100 % monochrom, fest) ───────────── */
export const COLOR = {
  studioWhite: '#FAFAFA',
  surfaceGray: '#F3F3F5',
  mutedGray: '#6E6E73',
  graphiteCard: '#141416',
  obsidian: '#0A0B0E',
  textOnDark: '#F4F5F7',
} as const;

/* ───────────── Easing (cubic-bezier) ───────────── */
export const EASE = {
  /** Ankunft: Expo-Out. Standard für ALLES, was ins Bild kommt. */
  out: Easing.bezier(0.16, 1, 0.3, 1),
  /** Abgang: kurzes, entschlossenes Ease-In. */
  in: Easing.bezier(0.7, 0, 0.84, 0),
  /** Kamera / Übergänge zwischen zwei Ruhezuständen. */
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  /** Sehr weicher Drift (Plates, Hintergrund-Parallax). */
  drift: Easing.bezier(0.33, 0, 0.67, 1),
  /** Speed-Ramp-Kurve (für Zeitremapping). */
  ramp: Easing.bezier(0.83, 0, 0.17, 1),
} as const;

/** CSS-Pendants (für Web/Figma-Abgleich) */
export const EASE_CSS = {
  out: 'cubic-bezier(0.16, 1, 0.3, 1)',
  in: 'cubic-bezier(0.7, 0, 0.84, 0)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  drift: 'cubic-bezier(0.33, 0, 0.67, 1)',
  ramp: 'cubic-bezier(0.83, 0, 0.17, 1)',
} as const;

/* ───────────── Springs ─────────────
 * Hohe Dämpfung = kein Wippen. Bounce ist verboten.
 * overshootClamping: true bei Typo, damit nichts über das Ziel schießt.
 */
export const SPRING: Record<'text' | 'card' | 'camera' | 'device' | 'micro', Partial<SpringConfig>> = {
  /** Wörter/Zeilen: schnell, präzise, null Überschwingen (~18 Frames). */
  text: {damping: 200, stiffness: 220, mass: 0.6, overshootClamping: true},
  /** Karten, Screens, Fotos: physisch, minimales Settling (~30 Frames). */
  card: {damping: 28, stiffness: 140, mass: 1, overshootClamping: false},
  /** Virtuelle Kamera: schwer und ruhig (~50 Frames). */
  camera: {damping: 40, stiffness: 60, mass: 1.6, overshootClamping: true},
  /** Device-Mock-Ankunft mit Rotation (~40 Frames). */
  device: {damping: 32, stiffness: 90, mass: 1.2, overshootClamping: false},
  /** Mikro-Feedback (Tap, Haptik-Puls), ~10 Frames. */
  micro: {damping: 18, stiffness: 400, mass: 0.4, overshootClamping: true},
};

/* ───────────── Dauern (Frames @ 60 fps) ───────────── */
export const DUR = {
  textIn: 18,
  textOut: 12,
  wordStagger: 6,
  lineStagger: 8,
  maskReveal: 24,
  wipe: 14,
  cutHook: 24, // 0,4 s
  shotShort: 48, // 0,8 s
  shotBreath: 120, // 2 s
  shotHero: 210, // 3,5 s
  maxStill: 12, // nie länger komplett stillstehen
  silence: 8, // Mindest-Stille-Pause
} as const;

/* ───────────── Typografie ───────────── */
export const TYPE = {
  // FOAV-Hausschrift Geist (public/fonts/geist-latin.woff2, dieselbe Schrift wie auf foav.de).
  family: 'Geist, "Inter Tight", system-ui, sans-serif',
  hook: {fontSize: 88, lineHeight: 1.02, letterSpacing: '-0.035em', fontWeight: 600},
  line: {fontSize: 64, lineHeight: 1.08, letterSpacing: '-0.025em', fontWeight: 500},
  label: {fontSize: 30, lineHeight: 1.2, letterSpacing: '0.02em', fontWeight: 500},
  /** Tracking-Animation: von +0.04em auf Zielwert */
  trackingFrom: 0.04,
  maxWordsHook: 6,
} as const;

/* ───────────── Helfer ───────────── */

/** Zeilen-Masken-Reveal: Container overflow:hidden, Kind translateY 110% → 0 */
export const maskReveal = (frame: number, start: number, dur = DUR.textIn) =>
  interpolate(frame, [start, start + dur], [110, 0], {
    easing: EASE.out,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }); // → `transform: translateY(${v}%)`

/** Tracking von +0.04em auf 0 */
export const trackIn = (frame: number, start: number, dur = DUR.textIn + 12) =>
  interpolate(frame, [start, start + dur], [TYPE.trackingFrom, 0], {
    easing: EASE.out,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }); // → `letter-spacing: ${v}em`

/** Spring-Fortschritt 0→1 mit Token */
export const springIn = (frame: number, start: number, kind: keyof typeof SPRING) =>
  spring({frame: frame - start, fps: CANVAS.fps, config: SPRING[kind]});

/* ───────────── Übergänge (technisch) ───────────── */
export const TRANSITIONS = {
  /** Mittellinien-Reveal: clipPath inset von 50 % oben/unten auf 0. */
  centerSplit: (p: number) => `inset(${50 * (1 - p)}% 0 ${50 * (1 - p)}% 0)`,

  /** Diagonaler Polygon-Wipe (links unten → rechts oben), p = 0…1. */
  diagonalWipe: (p: number) => {
    const x = -40 + p * 180; // Kante wandert über das Bild hinaus
    return `polygon(0% 0%, ${x}% 0%, ${x - 40}% 100%, 0% 100%)`;
  },

  /** Iris aus einem Punkt (z. B. NFC-Tap-Punkt), Koordinaten in %. */
  iris: (p: number, cx = 50, cy = 50) => `circle(${p * 150}% at ${cx}% ${cy}%)`,

  /** Vertikaler Vorhang (Bild wird von unten aufgedeckt). */
  curtainUp: (p: number) => `inset(${100 * (1 - p)}% 0 0 0)`,
} as const;

/* ───────────── Virtuelle Kamera / Parallax ───────────── */
export const CAMERA = {
  /** perspective auf dem Eltern-Container */
  perspective: 1400, // px
  /** Z-Ebenen für 2,5D-Parallax (translateZ in px) */
  layers: {background: -400, mid: -120, subject: 0, foreground: 160},
  /** Mindest-Scale-Änderung pro Shot gegen "Standbild-Look" */
  minDrift: 0.03,
  /** Motion Blur (@remotion/motion-blur <CameraMotionBlur>) */
  blur: {samples: 10, shutterAngle: 180},
} as const;

/** Push-in über einen Shot, nie unter CAMERA.minDrift */
export const pushIn = (frame: number, start: number, end: number, amount = 0.04) =>
  interpolate(frame, [start, end], [1, 1 + Math.max(amount, CAMERA.minDrift)], {
    easing: EASE.drift,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/* ───────────── Textur ───────────── */
export const TEXTURE = {
  grainOpacity: 0.03, // 2–3 %, animiertes Korn (Seed pro Frame wechseln)
  vignette: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.18) 100%)',
} as const;

/* ─────────────────────────────────────────────────────────────
 * Ergänzt beim Setup (21.12.). Die Werte stehen wörtlich in
 * prompts/0-setup.md und prompts/1-stakkato.md; hier liegen sie,
 * damit keine Zahl im Komponenten-Code steht. Die Werte oberhalb
 * dieser Linie sind unverändert.
 * ───────────────────────────────────────────────────────────── */

/** Hausschrift (variabel, Gewichte 100–900). */
export const FONT = {
  family: 'Geist',
  file: 'fonts/geist-latin.woff2',
  weightRange: '100 900',
} as const;

/** WordBeat: ein Wort pro Bild. */
export const BEAT = {
  arriveFrames: 5,
  blurFrom: 14, // px
  scaleFrom: 1.04,
  maxFontSize: 168,
  maxWidth: 875, // = TYPE_SAFE.width
  fontWeight: 700,
  letterSpacing: '-0.035em',
  lineHeight: 0.98,
  /** Schutz vor Flackern: kein Wort kürzer als 12 Frames. */
  minFrames: 12,
  /** Kleine Zeile über dem Wort (gestapelter Satz, wie im Referenzvideo): Schriftgröße und Abstand in px. */
  aboveFontSize: 84,
  aboveGap: 10,
} as const;

/** Watermark "foav.de". */
export const WATERMARK = {text: 'foav.de', opacity: 0.6} as const;

/** Wortmarke im Schlussbild. */
export const WORDMARK = {text: 'FOAV', fontSize: 148, fontWeight: 700, letterSpacing: '-0.035em', maxFrames: 90} as const;

/** Handy-Rahmen (DeviceMock). Maße in px bei scale 1. */
export const DEVICE = {
  width: 470,
  aspect: 2532 / 1170, // Bildschirm-Seitenverhältnis (Höhe / Breite)
  bezel: 13,
  radius: 74,
  screenRadius: 62,
  edgeOpacity: 0.1, // feine helle Kante, damit der Rahmen auf Obsidian sichtbar bleibt
  island: {width: 0.29, height: 30, top: 14},
} as const;

/** Stage: Lichtfleck. Positionen in % der Fläche. */
export const STAGE = {
  spotFrom: {x: 28, y: 20},
  spotTo: {x: 72, y: 74},
  spotRadius: 78, // % der längeren Kante
} as const;

/** Korn: feTurbulence. */
export const GRAIN = {baseFrequency: 0.85, octaves: 2, contrast: 2.6} as const;

/** SafeGuides: Deckkraft der gesperrten Zonen. */
export const GUIDES = {opacity: 0.5, line: 2} as const;

/** Render-Vorgabe für npm run final. */
export const RENDER = {
  codec: 'h264',
  crf: 16,
  pixelFormat: 'yuv420p',
  audioCodec: 'aac',
  audioBitrate: '320k',
} as const;

/** Label: kurze Beschriftung mit 1-px-Linie zu einem Zielpunkt. */
export const LABEL = {radius: 10, paddingX: 18, paddingY: 9, line: 1, dot: 7, scaleFrom: 0.9} as const;

/** Titelbild: Der Titel steht immer in diesem Bereich (Profilraster schneidet sonst ab). */
export const COVER = {titleTop: 480, titleBottom: 1440, titleSize: 128, lineSize: 46} as const;

/** Hex-Farbe mit Deckkraft (für Linien und Verläufe in Markenfarben). */
export const withAlpha = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

/* ─────────────────────────────────────────────────────────────
 * Ergänzt für Video 1 "Stakkato" (21.12.). Werte wörtlich aus
 * prompts/1-stakkato.md.
 * ───────────────────────────────────────────────────────────── */

/** Stakkato: Hervorhebung, Drift und Ton. */
export const STAKKATO = {
  /** Scale-Drift pro Wort (1.00 → 1.015). */
  wordDrift: 0.015,
  /** Wort 5: größere Schrift und Punch-in der ganzen Stage (1.00 → 1.03, SPRING.micro). */
  accentFontSize: 300,
  punch: 0.03,
  /** Leere Stage am Ende: Der Lichtfleck läuft dieses Stück seines Wegs zurück zum Startpunkt. */
  loopSpotShare: 0.04,
  /**
   * Alle Wörter sitzen so viele Pixel über der Mitte von TYPE_SAFE. Grund: Das große "flyer." und
   * "erster eindruck" reichen sonst unten rechts in den Bereich der TikTok-Knöpfe (x 780–960, ab y 840).
   */
  lift: 92,
  /** Leere Stage zwischen Abgang und Loop (Frame 580–600). */
  emptyFrames: 20,
  volume: {riserFrom: 0.35, riserTo: 1, hit: 1, tick: 0.5, voice: 1},
  /** Die Stimme der Hook-Zeile startet auf diesem Frame. */
  voiceStart: 4,
} as const;

/** Getippter Text mit Cursor-Strich. */
export const TYPING = {
  framesPerChar: 4,
  blinkOn: 10,
  blinkOff: 10,
  blinks: 2,
  cursorWidth: 0.05, // em
  cursorHeight: 0.78, // em
  cursorGap: 0.04, // em
} as const;

/** Laptop (LaptopMock): Deckel frontal, Handauflage im Raum gekippt. Maße bei Deckelbreite `width`. */
export const LAPTOP = {
  width: 920,
  /** Bildschirm 16:10 (Höhe / Breite), passend zur Aufnahme 1920×1200. */
  screenAspect: 1200 / 1920,
  bezel: 11,
  bezelTop: 15,
  bezelBottom: 13,
  lidRadius: 22,
  lidRadiusBottom: 5,
  screenRadius: 5,
  rim: 1.5,
  camera: 6,
  cameraEdge: 0.14,
  /** Schimmer auf dem Glas (Deckkraft von Text-auf-Dunkel). */
  sheen: 0.05,
  /** Handauflage: Tiefe als Anteil der Deckelhöhe, Neigung zum Betrachter in Grad. */
  deckDepth: 1,
  deckAngle: 74,
  /** Zugeklappt liegt der Deckel so viele Grad über der Handauflage. */
  closedGap: 2,
  /** Blickpunkt: Abstand (px bei width) und Höhe als Anteil der Deckelhöhe. */
  perspective: 6000,
  eyeY: 0.4,
  /** Metall: Anteil Muted-Gray in der Mischung mit Surface-Gray (hell) und Obsidian (Schatten). */
  silver: 62,
  silverDark: 74,
  /** Vorderkante und Griffmulde. */
  lip: 11,
  scoop: 0.15,
  scoopShade: 0.35,
  /** Lichtschein des Bildschirms auf der Tastatur. */
  glow: 0.22,
  hinge: {x: 0.14, w: 0.72, h: 0.028},
  keyboard: {x: 0.09, y: 0.075, w: 0.82, h: 0.5, rows: 6, cols: 14, gap: 0.006, keyRadius: 0.12, keyEdge: 0.07, spaceFrom: 4, spaceCols: 5},
  trackpad: {x: 0.31, y: 0.63, w: 0.38, h: 0.33, radius: 0.012, fill: 0.05, edge: 0.22},
} as const;

/* ─────────────────────────────────────────────────────────────
 * Video 3a "Bildschirmfilm". Bis 21.12. Querformat 1920×1200 (Website im Vollbild, sollte auf einem
 * Laptop laufen und abgefilmt werden). Seit dem 21.12. auf Wunsch der Gründer Hochformat 1080×1920:
 * Die Website läuft im Bild auf einem Laptop. Ablauf weiter nach prompts/3a-bildschirmfilm.md.
 * ───────────────────────────────────────────────────────────── */
export const SCREENFILM = {
  /** Größe der Website im Bildschirm des Laptops (px der Aufnahme, scripts/capture-site.mjs). */
  width: 1920,
  height: 1200,
  /** Textzeilen über dem Laptop: Block mittig, Zeilen stehen unten im Block. */
  text: {top: 352, width: 820, fontSize: 84, lineHeight: 1.1, lines: 2, letterSpacing: '-0.03em', fontWeight: 600},
  /** Laptop: Breite des Deckels und Oberkante des Deckels, sobald die Seite offen ist. */
  laptopWidth: 920,
  laptopTop: 520,
  /** Solange der Text steht, ist der Laptop kleiner und sitzt tiefer (SPRING.camera beim Öffnen der Seite). */
  introScale: 0.94,
  introDrop: 100,
  /** Der Deckel klappt ab diesem Frame auf (EASE.inOut über lidFrames); negativ, damit Bild 0 schon in Bewegung ist. */
  lidStart: -8,
  lidFrames: 60,
  /** Die erste Zeile kommt ab diesem Frame, damit die Frage in Bild 0 schon lesbar ist. */
  firstLineStart: -8,
  /** Halt zwischen den Etappen und Push-in im Halt. */
  haltFrames: 60,
  push: 0.02,
  /** Rahmen um das wichtigste Element (Strich in px des fertigen Bildes). */
  frameStroke: 3,
  frameRadius: 14,
  frameDelay: 6,
  /** Schluss: Der Laptop wird kleiner und rückt nach rechts oben (SPRING.device), davor das Handy. */
  endScale: 0.84,
  endShiftX: 46,
  endShiftY: -30,
  /** Währenddessen fährt die Seite zurück zum Anfang. */
  rewindFrames: 72,
  deviceWidth: 300,
  deviceLeft: 64,
  deviceTop: 850,
  deviceTilt: -8,
  deviceRise: 90, // px, von unten
  musicVolume: 0.8,
} as const;
