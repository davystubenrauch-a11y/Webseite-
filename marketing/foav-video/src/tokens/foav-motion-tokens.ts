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
/**
 * Farbspiel der Reels (Gründer 22.12.: „basic, ohne konkrete Farbe für alles, aber in Effekten immer wieder Farben einbauen, wie bei der Referenz“).
 * Räume und Schrift sind neutral. Diese Farben laufen nur durch Licht, Wörter in Bewegung und Buchungen und gehen dann wieder.
 */
export const SPIEL = ['#1FA79B', '#3F74D9', '#86A9E6', '#F29A66'] as const;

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

/* ─────────────────────────────────────────────────────────────
 * Ergänzt für Video 3a "Bildschirmfilm" (21.12.). Querformat
 * 1920×1200, läuft später im Vollbild auf einem Laptop.
 * Werte wörtlich aus prompts/3a-bildschirmfilm.md.
 * ───────────────────────────────────────────────────────────── */
export const SCREENFILM = {
  width: 1920,
  height: 1200,
  /** Sicherheitsabstand rundum (TYPE_SAFE gilt im Querformat nicht). */
  margin: 96,
  /** Seite öffnet sich: Scale 1.06 → 1 (SPRING.camera). */
  openScale: 1.06,
  /** Halt zwischen den Etappen und Push-in im Halt. */
  haltFrames: 60,
  push: 0.02,
  /** Rahmen um das wichtigste Element. */
  frameStroke: 1.5,
  frameRadius: 14,
  frameDelay: 6,
  /** Schluss: Seite schrumpft und kippt (SPRING.device), daneben das Handy. */
  pageScale: 0.6,
  tiltX: 10,
  tiltY: -8,
  pageRadius: 22,
  pageCenterX: 690,
  deviceCenterX: 1610,
  /** Während des Schrumpfens fährt die Seite zurück zum Anfang. */
  rewindFrames: 72,
  deviceWidth: 330,
  deviceRise: 90, // px, von unten
  musicVolume: 0.8,
} as const;

/* ─────────────────────────────────────────────────────────────
 * Video 3c "Gefilmter Bildschirm" ohne Dreh (21.12.): Foto eines echten Laptops
 * (public/plates/laptop-front.jpg), der Bildschirmfilm sitzt auf der Anzeige.
 * Zeiten und Textfeld wörtlich aus prompts/3c-gefilmter-bildschirm.md.
 * Alle Orte im Foto in px bei 1080 Breite.
 * ───────────────────────────────────────────────────────────── */
export const FILMED = {
  /**
   * 19,5 s. Die drei Textzeilen des Bildschirmfilms entfallen hier (die Frage steht schon im Feld oben),
   * deshalb 270 Frames kürzer als im Prompt: Die Website ist nach einer Sekunde zu sehen.
   */
  frames: 1170,
  /** Ab hier geht der Bildschirm an: Der Bildschirmfilm beginnt dort mit dem Öffnen der Seite. */
  filmStart: 60,
  plate: 'plates/laptop-front.jpg',
  /** Anzeige im Foto (16:10). Der schwarze Rand darum ist der Rahmen des Laptops. */
  screen: {x: 189.5, y: 721, width: 703, radius: 5},
  /**
   * Kamera: Der Punkt `focus` im Foto liegt im Bild auf `at`, das Foto ist um `scale` vergrößert.
   * Eine einzige Fahrt auf den Bildschirm: erst zügig (der ganze Laptop ist in Bild 0 zu sehen),
   * dann sehr langsam weiter bis zum Schluss.
   * Nie größer als 1,4: Die Beschriftung der Tasten hält keiner Nahaufnahme stand.
   */
  camera: {
    start: {focus: {x: 540, y: 1010}, at: {x: 540, y: 960}, scale: 1},
    wide: {focus: {x: 540, y: 955}, at: {x: 540, y: 940}, scale: 1.1},
    close: {focus: {x: 540, y: 955}, at: {x: 540, y: 940}, scale: 1.3},
    arriveFrames: 78,
  },
  /** Textzeile oben: weißes Feld, steht ab Frame 0. */
  hook: {top: 290, maxWidth: 875, radius: 18, padY: 22, padX: 30, fontSize: 46, lineHeight: 1.2, fontWeight: 600, letterSpacing: '-0.02em'},
  /** Überstrahlen der hellen Anzeige in der Kamera: weichgezeichnete Kopie, sehr leise. */
  bloom: {blur: 34, opacity: 0.16, grow: 1.02},
  /**
   * Licht des Bildschirms auf der Tastatur: gespiegelte, gestauchte, weiche Kopie direkt unter dem Scharnier.
   * `top` = Oberkante der Tastaturfläche im Foto, `depth` = wie weit das Licht nach vorn reicht,
   * `side` = wie weit es seitlich über die Anzeige hinaus ausläuft.
   */
  spill: {top: 1214, depth: 150, side: 70, blur: 22, opacity: 0.2},
  /** Schimmer auf dem Glas. */
  sheen: 0.05,
  /** Schluss: Foto dunkelt ab, danach die Wortmarke an der Stelle, an der die Frage stand. */
  darkenStart: 1080,
  darkenEnd: 1110,
  darkTo: 0.35,
  wordmarkStart: 1110,
  wordmarkY: 367,
  /** Titelbild: dieses Bild des Films (Startansicht der Seite, ohne den Preis-Knopf des Kunden), die Textzeile sitzt in der Titelzone. */
  coverFrame: 150,
} as const;

/* ─────────────────────────────────────────────────────────────
 * Motion-Film "FoavMotionFilm" (21.12.): Querformat 1920×1200,
 * läuft später im Vollbild auf einem Laptop und wird abgefilmt.
 * Zeiten wörtlich aus dem Auftrag der Gründer. Takt: 90 BPM,
 * ein Schlag = 40 Frames, jeder Szenenwechsel liegt auf einem Schlag.
 * ───────────────────────────────────────────────────────────── */

/** Handy mit Tiefe (Phone3D). Maße in px bei DEVICE.width, Bildschirminhalt in logischen px. */
export const PHONE3D = {
  width: 400,
  /** Der Inhalt wird in dieser Größe gebaut (wie ein echtes Handy) und in den Bildschirm skaliert. */
  logical: {width: 390, height: 844},
  /** Dicke des Gehäuses und Zahl der Schichten, aus denen die runden Ecken der Kante bestehen. */
  depth: 22,
  layers: 8,
  /** Helle Linie an der Kante, Schimmer auf dem Glas. */
  rim: 0.28,
  sheen: 0.06,
  /** Schatten: unscharfe dunkle Ellipse unter dem Gerät. Anteile der Gerätebreite. */
  shadow: {width: 0.9, height: 0.12, gap: 0.045, blur: 34, light: 0.26, dark: 0.55},
} as const;

/** Motion-Film: Format, Takt und alle Zeiten (Frames). */
export const MOTIONFILM = {
  width: 1920,
  height: 1200,
  frames: 1200,
  /** Sicherheitsabstand rundum (TYPE_SAFE gilt im Querformat nicht). */
  margin: 96,
  /** 90 BPM bei 60 fps. */
  beat: 40,
  /** Wörter kommen einzeln: Unschärfe → scharf, Deckkraft 0 → 1, Abstand zwischen den Wörtern. */
  word: {arrive: 5, blur: 14, stagger: 6},
  /** Langsamer Drift jeder Einstellung (kein Bild steht still). */
  drift: 0.03,
  type: {
    /** Große Zeile in der Bildmitte. */
    line: {fontSize: 132, lineHeight: 1.04, letterSpacing: '-0.035em', fontWeight: 600},
    /** Kleine Zeile über der großen (erste Hälfte der Frage). */
    above: {scale: 0.46, lift: 118, opacity: 0.62},
    wordGap: 0.26, // em
  },
  t: {
    /** Teil 1, dunkel. */
    empty: 20,
    guest: 20,
    searches: 60,
    openingOut: 92,
    phoneIn: 100,
    zoomIn: 160,
    scrim: {from: 150, to: 172},
    listStart: 160,
    listStep: 24,
    tiltAway: 280,
    question: 320,
    stack: {from: 362, to: 380},
    question2: 380,
    questionOut: 430,
    logoDark: 440,
    wordDark: 452,
    /** Teil 2, hell: harter Schnitt. */
    cut: 480,
    typing: 500,
    typingPerChar: 3,
    button: 596,
    hours: 606,
    flight: 640,
    flightDown: 680,
    sink: 720,
    sinkDone: 772,
    card: 762,
    cardZoom: 776,
    mark: 840,
    flip: 900,
    flipMid: 930,
    flipDone: 960,
    stars: 970,
    starStep: 20,
    cards: 944,
    cardStep: 15,
    cardTravel: 82,
    leave: 1100,
    end: 1130,
    wordEnd: 1142,
    servicesEnd: 1152,
    servicesStagger: 4,
  },
  /** Teil 1: Handy steigt auf, Kamera fährt in den Bildschirm, Handy kippt weg. */
  rise: {fromY: 0.7, toY: 0.08, fromRotateX: 28, toRotateX: 10, driftRotateY: -6},
  zoom: {scale: 1.9, focusLogicalY: 500, atY: 0.47},
  away: {rotateY: 25, blur: 12, shiftX: 140},
  /** Diagnose-Liste im Bildschirm. */
  list: {rowHeight: 58, gap: 8, bottom: 664, side: 18, radius: 14, scrim: 0.56, fromY: 36},
  /** Teil 2. */
  arrive: {scale: 0.7, rotateX: 8, rotateY: -14},
  flight: {rotateX: 74, cameraScale: 3.3, glide: 150, rotateZ: -5, shift: 0.5, atY: 0.56, tiltBlur: 10, tiltBand: 0.34},
  sink: {y: 0.4, rotateX: 22, rotateXTo: 17},
  infoCard: {width: 312, radius: 20, behind: -8, slot: 14, cameraScale: 2.2, atY: 0.47, titleHeight: 66, rowHeight: 58, padX: 22, shadow: 0.1, retract: 20},
  review: {scale: 1.55, y: 0.165, rotateXDrift: -3},
  leaveY: 1.25,
  /** Vorbeifliegende Karten auf zwei Tiefenebenen. */
  cards: {
    width: 300,
    photoAspect: 1.18,
    radius: 20,
    back: {z: -300, x: 0.19, blur: 0},
    front: {z: 120, x: 0.115, blur: 8},
    fromY: 1.32,
    toY: -0.42,
    tilt: 5,
  },
  /** Logo: Ring mit Punkt (Maße wie das echte FOAV-Zeichen, viewBox 64) plus "foav". */
  logo: {
    size: 150,
    viewBox: 64,
    ring: 19,
    stroke: 7.5,
    dot: 6,
    wordSize: 1.06, // × size
    wordWeight: 600,
    wordSpacing: '-0.045em',
    gap: 0.11, // × size
    /** Versatz-Flackern: alle 2 Frames ein Schritt (Versatz in px, Deckkraft). */
    flickerStep: 2,
    flicker: [
      {x: -14, opacity: 0.45},
      {x: 10, opacity: 1},
      {x: -6, opacity: 0.55},
      {x: 3, opacity: 1},
    ],
    blur: 12,
    servicesGap: 44,
  },
} as const;

/** Maße der drei Handy-Bildschirme (logische px, Bildschirm 390×844). */
export const SCREENS = {
  top: 58, // unter der Kamera-Insel
  side: 24,
  old: {fontSize: 9, lineHeight: 1.14, navSize: 8, titleSize: 13, bannerTop: 318, bannerFont: 8.6, photo: {width: 132, height: 96}},
  fresh: {
    photoHeight: 440,
    eyebrow: 14,
    headline: {fontSize: 43, lineHeight: 1.08, letterSpacing: '-0.035em', fontWeight: 600},
    /** Mitte der Überschrift: Drehpunkt für den Flug über das Handy. */
    headlineCenter: 536,
    button: {height: 54, padX: 28, fontSize: 16, fontWeight: 600},
    hours: 15,
  },
  review: {titleTop: 150, title: 33, star: 54, starGap: 9, stroke: 1.7, starsTop: 236, scaleFrom: 0.72},
} as const;

/* Effekte der Raum-Videos und des Handyfoto-Videos. Die Farbe kommt immer aus eigenen, weichgezeichneten Fotos. */
export const EFFEKT = {
  leak: {frames: 34, angle: 112},
  dust: {count: 46, size: 30},
  flash: 20,
  headline: {top: 326, width: 850, max: 128},
  detail: {whip: 16, push: 0.07, wipe: {from: 9, to: 26}, word: 158},
  duell: {into: 26, grow: 22, left: 8, win: 66, text: 12, width: 492, height: 875, leftX: 272, right: 797, top: 636, radius: 40, perspective: 1500},
  /** Schlusskarte: Kippung in Grad und leichte Vergrößerung. */
  karte: {y: 7, x: 2},
  /** Aussetzer der alten Röhren: Start nach dem Schild, Länge, Stärke. */
  flicker: [[2, 3, 0.4], [15, 5, 0.5]],
} as const;

/* ─────────────────────────────────────────────────────────────
 * "FoavWohnung" (Serie "Gleicher Ort.", Modus Raum, Auftrag 21.12. abends).
 * Zeiten wörtlich aus dem Auftrag. Orte: `card` in Bildpunkten des Videos,
 * `target` in Bildpunkten des Fotos (1080×1920), damit der Punkt an derselben
 * Stelle des Raums bleibt, während die Kamera fährt.
 * ───────────────────────────────────────────────────────────── */
export const WOHNUNG = {
  frames: 1040,
  photos: {before: 'photos/wohnung-vorher.png', after: 'photos/wohnung-nachher.png'},
  video: 'plates/wohnung-verwandlung-60.mp4',
  /**
   * Das Video ist etwas weiter gefasst als die Fotos. Diese Matrix (CSS matrix(a, b, c, d, e, f),
   * Ursprung oben links) legt es deckungsgleich auf wohnung-nachher.png: gemessen am letzten
   * Videobild, damit der Schnitt auf Frame 622 nicht springt.
   */
  videoFit: [1.03157, -0.000353, -0.000286, 1.014466, -0.068, 4.069],
  /** So viele Bilder vor dem Dateiende hört das Video auf (die letzten sind Wiederholungen des Endbilds). */
  videoTail: 4,
  t: {
    hookLine1: 6,
    hookLine2: 48,
    hookOut: 76,
    push: 90,
    labels: [100, 135, 170],
    labelsOut: 198,
    question: 210,
    white: 250,
    video: 262,
    labelsAfter: [500, 535, 570],
    labelsAfterOut: 610,
    after: 622,
    /** Zusatz (Gründer: "etwas länger, mehr Motion, mehr Effekte"): drei Nahaufnahmen, dann das 3D-Duell. */
    /** Farbige Lichtlecks während der Verwandlung. */
    leaks: [268, 392, 482],
    details: 622,
    detailStep: 40,
    duell: 742,
    duellEnd: 882,
    endLine1: 898,
    endLine2: 908,
    credit: 920,
    loop: 980,
    wipeFrames: 40,
  },
  /**
   * Kamera (Fassung 2, "richtig viel Motion"): Jede Station ist ein Scale um einen Punkt des Fotos (x, y).
   * Damit bleibt das Bild immer randlos. `at` = Frame, auf dem die Fahrt zur Station beginnt.
   */
  camera: {
    hook: {from: {s: 1.2, x: 540, y: 1180}, to: {s: 1.04, x: 540, y: 960}},
    before: [
      {at: 92, s: 1.17, x: 540, y: 1760},
      {at: 127, s: 1.24, x: 60, y: 980},
      {at: 162, s: 1.32, x: 580, y: 840},
      {at: 194, s: 1.12, x: 550, y: 900},
    ],
    /** Sturz auf das Weiß zu (Frame 212–250). */
    dive: {from: 212, s: 1.0, blur: 16, x: 545, y: 860},
    start: {s: 1.34, x: 540, y: 1300},
    /** Folgt den Möbeln: Teppich, Sofa, Tisch, Sessel, Vorhang, dann ganz auf. */
    during: [
      {at: 264, s: 1.2, x: 540, y: 1380},
      {at: 330, s: 1.27, x: 90, y: 1290},
      {at: 370, s: 1.27, x: 560, y: 1290},
      {at: 404, s: 1.3, x: 980, y: 1180},
      {at: 438, s: 1.24, x: 540, y: 760},
      {at: 474, s: 1.05, x: 540, y: 960},
    ],
    /** Auflösung: Das Bild wird zur Karte (Ausschnitt in Bildpunkten), darüber steht der Text auf Weiß. */
    card: {s: 0.92, ty: 162, top: 640, side: 84, radius: 48, from: 882, to: 912, back: 52, push: 0.02, pushY: 1100},
  },
  /** Linien im Raum (Bildpunkte des Fotos): Bodenraster, Maß an der Wand, Fensterrahmen. */
  lines: {width: 3, draw: 26, floor: {vanish: {x: 545, y: 800}, back: 1165, front: 1860}, wall: {x: 150, top: 610, bottom: 1215}, windows: [{x: 318, y: 700, w: 188, h: 328}, {x: 571, y: 700, w: 188, h: 328}]},
  callout: {fontSize: 40, radius: 14, padX: 24, padY: 13},
  question: {fontSize: 132},
  answer: {top: 326, maxWidth: 850, maxSize: 112},
  /** Verlauf unten: transparent bei `from`, volle Stärke ab `to` (Anteil der Bildhöhe). */
  gradient: {from: 0.33, to: 0.53, alpha: 0.55, rest: 0.45, settleFrames: 30},
  /** Abdunkeln für die Frage in der Mitte. */
  scrim: {alpha: 0.55, frames: 24},
  /** Unterhalb von y 840 steht keine Schrift rechts von x 780 (offene Frage 2 in CLAUDE.md). */
  hook: {maxWidth: 715, gap: 22},
  /** Auflösung: oben auf der hellen Decke, Obsidian. */
  end: {creditGap: 26},
  edge: 2,
  /** `on`: Grund unter der Linie je Phase. Auf dunklem Grund ist die Linie hell, auf hellem Obsidian. */
  labels: [
    {before: 'Wirkt klein.', after: 'Wirkt groß.', card: {x: 664, y: 1136}, side: 'right', target: {x: 652, y: 1470}, on: {before: 'dark', after: 'light'}},
    {before: 'Kein Maßstab.', after: 'Hat Maßstab.', card: {x: 65, y: 752}, side: 'left', target: {x: 132, y: 946}, on: {before: 'light', after: 'light'}},
    {before: 'Kalt.', after: 'Warm.', card: {x: 752, y: 792}, side: 'left', target: {x: 648, y: 884}, on: {before: 'light', after: 'light'}},
  ],
  audio: {riser: 'audio/gleicher-ort/riser.wav', hit: 'audio/gleicher-ort/hit.wav', tick: 'audio/gleicher-ort/tick.wav'},
  volume: {riserFrom: 0.35, riserTo: 1, hit: 1, tick: 0.5},
  /** Farblicht: `after` nach der Verwandlung, `before` davor. */
  glow: {before: 'alt', after: 'wohnung', leak: 'cafe'},
  flicker: false,
  ecken: [
    {word: 'Ankommen.', s: 1.95, x: 90, y: 1330},
    {word: 'Lesen.', s: 2.0, x: 210, y: 960},
    {word: 'Bleiben.', s: 1.9, x: 980, y: 1130},
  ],
} as const;

/**
 * Serie "Gleicher Ort.": das Café vor und nach dem Umbau (Auftrag 21.12. nachts). Gleicher Baustein wie die
 * Wohnung, aber kürzere Verwandlung (300 Frames).
 */
export const CAFE = {
  ...WOHNUNG,
  frames: 980,
  photos: {before: 'photos/cafe-vorher.png', after: 'photos/cafe-nachher.png'},
  video: 'plates/cafe-verwandlung-60.mp4',
  /** Gemessen am letzten Videobild gegen cafe-nachher.png (OpenCV, wie bei der Wohnung). */
  videoFit: [1.031012, -0.000364, -0.000176, 1.013121, 0.434, 5.018],
  t: {...WOHNUNG.t, labelsAfter: [440, 475, 510], labelsAfterOut: 550, after: 562, leaks: [268, 350, 424], details: 562, duell: 682, duellEnd: 822, endLine1: 838, endLine2: 848, credit: 860, loop: 920},
  camera: {
    hook: {from: {s: 1.2, x: 540, y: 1000}, to: {s: 1.04, x: 540, y: 960}},
    before: [
      {at: 92, s: 1.2, x: 420, y: 40},
      {at: 127, s: 1.42, x: 640, y: 330},
      {at: 162, s: 1.28, x: 180, y: 1180},
      {at: 194, s: 1.1, x: 540, y: 900},
    ],
    dive: {from: 212, s: 1.0, blur: 16, x: 600, y: 800},
    start: {s: 1.3, x: 540, y: 300},
    /** Folgt dem Umbau: Decke, Lampen, Boden, Möbel, dann ganz auf. */
    during: [
      {at: 264, s: 1.24, x: 540, y: 120},
      {at: 306, s: 1.3, x: 760, y: 560},
      {at: 350, s: 1.28, x: 700, y: 1660},
      {at: 392, s: 1.24, x: 180, y: 1300},
      {at: 420, s: 1.05, x: 540, y: 960},
    ],
    card: {...WOHNUNG.camera.card, from: 822, to: 852},
  },
  /** Linien im Raum (Bildpunkte des Fotos): Raster der Decke, Umriss der Röhren, Umriss der Tische. */
  lines: {
    width: 3,
    draw: 28,
    figures: [
      {
        paths: ['M223 0L350 552', 'M594 5L472 573', 'M1008 0L626 584', 'M127 255L1080 340', 'M228 454L881 490', 'M281 545L743 568', 'M10 0L239 497L303 605H727L1080 382'],
        light: true,
      },
      {paths: ['M698 204L740 222L862 0H772Z', 'M540 540L566 552L630 416H602Z', 'M402 586L639 593V612L402 605Z'], light: true},
      {paths: ['M170 1109H419L424 1205L117 1212Z', 'M766 1125L1038 1115V1237L865 1240L766 1152Z', 'M637 998L934 995L924 1028L642 1032Z', 'M255 995H414V1030L246 1032Z'], light: true},
    ],
  },
  labels: [
    {before: 'Dunkel.', after: 'Hell.', card: {x: 65, y: 372}, side: 'left', target: {x: 380, y: 330}, targetAfter: {x: 420, y: 300}, on: {before: 'dark', after: 'light'}},
    {before: 'Kaltes Licht.', after: 'Warmes Licht.', card: {x: 612, y: 640}, side: 'left', target: {x: 588, y: 478}, targetAfter: {x: 824, y: 722}, on: {before: 'dark', after: 'light'}},
    {before: 'Abgewohnt.', after: 'Einladend.', card: {x: 420, y: 1010}, side: 'left', target: {x: 290, y: 1150}, targetAfter: {x: 250, y: 1200}, on: {before: 'dark', after: 'light'}},
  ],
  glow: {before: 'alt', after: 'cafe', leak: 'cafe'},
  /** Die alten Röhren flackern beim Schild "Kaltes Licht.". */
  flicker: true,
  ecken: [
    {word: 'Ankommen.', s: 1.9, x: 60, y: 1230},
    {word: 'Bestellen.', s: 1.95, x: 440, y: 880},
    {word: 'Bleiben.', s: 1.85, x: 1010, y: 1180},
  ],
} as const;

/* ─────────────────────────────────────────────────────────────
 * Motion-Film, zweite Fassung (21.12. nachts). Die erste war den
 * Gründern "zu schlicht, zu wenig Motion, zu wenig Inhalt, nicht
 * klar, was beschrieben wird". Jetzt: ein Café, vier Kapitel
 * (Website, Werbevideo, Rendering, NFC-Platte), großes Gerät,
 * echte Clips, Farblicht aus den Fotos, Leiste mit dem Kapitel.
 * Takt wie bisher: 90 BPM, ein Schlag = 40 Frames.
 * ───────────────────────────────────────────────────────────── */
export const FILM2 = {
  width: 1920,
  height: 1200,
  frames: 1200,
  margin: 96,
  perspective: 1900,
  drift: 0.035,
  /** Teil 1, dunkel. */
  t: {
    hook: 20,
    search: 24,
    typing: 32,
    typingPerChar: 3,
    hookOut: 90,
    morph: {from: 104, to: 128},
    oldText: 128,
    rows: [148, 172, 196, 220, 244],
    oldOut: 284,
    question: 300,
    stack: {from: 332, to: 348},
    question2: 342,
    iris: {from: 382, to: 412},
    /** Teil 2, hell: vier Kapitel je vier Schläge (160 Frames). */
    chapters: [400, 560, 720, 880],
    wall: 1040,
    wallIn: 34,
    collapse: {from: 1092, to: 1114},
    logo: 1110,
    word: 1122,
    services: 1134,
    servicesStagger: 6,
  },
  /** Frames ab Kapitelstart. */
  web: {start: -14, land: 44, typing: 4, typingPerChar: 2, button: 62, cursor: {from: 58, to: 84}, click: 86, note: 90, noteOut: 124, scroll: {from: 118, to: 150}},
  video: {grow: 30, cuts: [40, 60, 80, 100], timeline: 34, out: 150},
  render: {grow: 26, wipe1: {from: 38, to: 74}, wipe2: {from: 88, to: 126}},
  nfc: {shrink: 26, swap: 12, phone: 14, tap: 54, pulseStep: 9, pulses: 3, lift: {from: 64, to: 98}, stars: 100, starStep: 9},
  type: {
    hero: {fontSize: 140, lineHeight: 1.04, letterSpacing: '-0.04em', fontWeight: 600},
    above: {scale: 0.46, lift: 124, opacity: 0.62},
    title: {fontSize: 124, lineHeight: 1.0, letterSpacing: '-0.045em', fontWeight: 600},
    sub: {fontSize: 46, lineHeight: 1.16, letterSpacing: '-0.025em', fontWeight: 500},
    row: {fontSize: 52, lineHeight: 1, letterSpacing: '-0.03em', fontWeight: 600},
    chip: {fontSize: 25, lineHeight: 1.2, letterSpacing: '-0.005em', fontWeight: 500},
    bar: {fontSize: 23, lineHeight: 1, letterSpacing: '0em', fontWeight: 500},
    services: {fontSize: 40, lineHeight: 1.2, letterSpacing: '-0.02em', fontWeight: 500},
  },
  letter: {stagger: 1.1, frames: 20, rise: 0.62, blur: 16, rotate: 38},
  /** Anteil des Wegs pro Frame, der als Bewegungsunschärfe verwischt. */
  shutter: 0.3,
  glow: {blur: 70, light: 1, dark: 0.75, saturate: 1.7, lift: 1.5},
  search: {width: 1080, height: 128, y: 690},
  phone: {width: 470, x: 1372, y: 543},
  bar: {left: 430, top: 1080, height: 52, gap: 12, radius: 14, rulerGap: 15, rulerHeight: 9, tick: 13},
  text: {top: 400, width: 760},
  panel: {
    video: {x: 884, y: 84, w: 940, h: 914, r: 34},
    full: {x: 0, y: 0, w: 1920, h: 1200, r: 0},
    nfc: {x: 884, y: 70, w: 940, h: 934, r: 34},
  },
  wall: {gap: 90, scale: 0.34, rotateX: 34, rotateZ: -16, drift: 150},
} as const;

/* ─────────────────────────────────────────────────────────────
 * FoavHandyfoto (Auftrag 21.12. nachts): Aus einem Handyfoto wird
 * ein Werbevideo. 1080×1920, 840 Frames, Loop.
 * ───────────────────────────────────────────────────────────── */
export const HANDYFOTO = {
  frames: 840,
  photo: 'photos/handyfoto.png',
  coverCrop: {scale: 1.32, origin: '18% 100%'},
  clips: {
    lebt: 'plates/foto-lebt-60.mp4',
    fahrt: 'plates/foto-fahrt-60.mp4',
    makro: 'plates/foto-makro-60.mp4',
    zeitlupe: 'plates/foto-makro-zeitlupe-60.mp4',
    milch: 'plates/foto-milch-60.mp4',
    /** foto-fahrt rückwärts gespeichert, weil der Player nicht rückwärts abspielt. */
    rueck: 'plates/foto-fahrt-rueck-60.mp4',
  },
  /** Gemessen gegen handyfoto.png, damit die Schnitte zwischen Foto und Clip nicht springen. */
  fit: {
    lebt: [0.993027, -0.000134, -0.000047, 1.000139, 3.813, 0.043],
    fahrt: [1.007836, -0.000327, -0.000024, 1.00146, -2.962, -1.379],
  },
  t: {hook: 6, focus: 24, alive: 60, hookOut: 126, full: 150, words: [186, 272, 358], wordsOut: [262, 348, 434], makro: 450, slowIn: 490, slowOut: 560, noShoot: 470, noShootOut: 588, milch: 600, noStudio: 620, noStudioOut: 706, back: 720, same: 730, credit: 760, print: 800, end: 804},
  /** Der Abzug: 8 % Rand auf jeder Seite, leicht schief. */
  print: {scale: 0.84, tilt: -1.5, drift: 0.015, radius: 18, border: 10, swing: 15, grow: 26, back: 60},
  src: {fahrt: 299, makroFrom: 100, makroTo: 161, milchFrom: 60, milchRate: 1.7},
  /** Punkt, auf den die Kamera am Ende der Fahrt stürzt (Croissant), und die Kraft des Einschlags. */
  dive: {from: 428, scale: 0.9, x: 500, y: 960, blur: 26},
  impact: {scale: 0.3, frames: 34, shake: 16},
  push: 0.12,
  whip: {from: 592, to: 614},
  zoomOut: {from: 706, scale: 0.6, blur: 22},
  /** Autofokus-Rahmen um Croissant und Tasse (Bildpunkte des Fotos). */
  focus: [
    {x: 40, y: 780, w: 660, h: 570, at: 24},
    {x: 570, y: 480, w: 470, h: 420, at: 40},
  ],
  scrim: 0.62,
  /** Schrift auf dem Abzug: mit Abstand zum Rand des Fotos. */
  onPrint: {x: 136, width: 740},
  /** Das Farblicht läuft zum Rand hin in Obsidian aus. */
  halo: 'radial-gradient(ellipse 96% 84% at 50% 54%, black 40%, transparent 100%)',
  size: {hook: 124, word: 172, end: 132},
  audio: {riser: 'audio/handyfoto/riser.wav', hit: 'audio/handyfoto/hit.wav'},
} as const;

/* ─────────────────────────────────────────────────────────────
 * Reels FoavWebsite und FoavNfc (22.12.): 1080×1920, 90 BPM
 * (ein Schlag = 40 Frames), Stille 308–320, Einschlag auf 320, Loop.
 * ───────────────────────────────────────────────────────────── */
export const REEL = {
  /** Klarer Produktfilm-Stil (22.12., nach ref1/ref2): ein Akzent, viel Weiß, weicher Dunst. Ersetzt Signalfarben und Splitter. */
  klar: {
    weight: 550,
    spur: '-0.038em',
    zeile: 1.14,
    akzent: SPIEL[1],
    akzentDunkel: SPIEL[2],
    nacht: '#08090C',
    /** Dunst am Rand in den vier Farben des Farbspiels, für Weiß aufgehellt, für Dunkel abgesenkt. */
    dunst: {hell: ['#A3C0F2', '#FACBAD', '#A2DBD5'], dunkel: ['#1F4290', '#0F5F58', '#8A4B28']},
    sperrbild: ['#1F3F86', '#0A1322', '#12544F'],
  },
  /** Kreisblende zurück zum ersten Bild. */
  iris: 40,
  phone: {width: 620, top: 566, perspective: 1700},
  label: 40,
  website: {
    frames: 720,
    t: {hook1: 6, hook2: 46, hookOut: 74, spots: [80, 120, 160], away: 200, question: 222, white: 308, land: 320, look: 330, lookOut: 390, typing: 338, typeStep: 1.6, button: 372, tapWord: 398, tapOut: 466, push: 396, tap: 432, note: 442, pull: 462, photo: 478, table: 486, tableOut: 552, card: 500, end: 560, end1: 576, end2: 590, credit: 606, endOut: 676, loop: 680},
  },
  /** Fassung 5 (22.12.): klarer Produktfilm, Platte, Handy und Sterne als echte 3D-Szene. */
  nfc: {
    frames: 960,
    text: 116,
    t: {hook1: [-32, -24, 12, 22], dot1: 84, hook2: [112, 119, 130, 138], hook2Out: 186, phone: 182, steps: [214, 254, 294, 330, 368], down: 412, question: [420, 427, 436, 443], dot2: 486, so: [532, 540], soOut: 578, dran: [588, 598], dranOut: 650, turn: 572, tap: 630, direkt: [664, 671, 679], stars: 690, starStep: 7, direktOut: 738, durch: 740, flips: [770, 800, 830], logo: [772, 779, 788], logoOut: 848, held: 846, end1: [862, 869], end2: [882, 888, 895], endOut: 912},
    /** 3D-Szene: Plattenradius = 1, Platte liegt bei y = 0. */
    drei: {
      dicke: 0.1,
      woelbung: 0.035,
      belichtung: 1,
      schatten: 0.17,
      stern: '#F9B208',
      platte: {hell: '#F2F2F0', dunkel: '#16171A', glanz: 0.42},
      handy: {
        titan: '#A9A49B',
        ruecken: '#B4AFA6',
        spiegel: 0.07,
        pos: [[572, [4.4, 2.8, 0.8]], [622, [0.7, 1.05, 0.45]], [648, [0.7, 1.05, 0.45]], [690, [0, 2.3, 0.2]], [740, [0, 2.3, 0.2]], [776, [0.4, 9.5, -2]]],
        rot: [[572, [-0.9, 3.3, 0.5]], [622, [-1.08, 0.2, 0.22]], [648, [-1.08, 0.2, 0.22]], [690, [-0.1, 0, 0]], [740, [-0.1, 0, 0]], [776, [0.5, 0.9, 0.2]]],
      },
      studio: {raum: '#3B404B', boden: '#22252C', dreh: 0.006},
      kamera: {
        pos: [[486, [0.9, 0.5, 1.5]], [566, [0.3, 4.7, 7.6]], [622, [-1.1, 5.2, 9.6]], [650, [-1.1, 5.2, 9.6]], [692, [0, 3.4, 10.6]], [740, [0, 3.4, 10.6]], [776, [0, 5.4, 8.6]], [846, [0, 5.2, 8.6]], [900, [0, 2.4, 9.2]], [960, [0.25, 2.3, 8.8]]],
        ziel: [[486, [0, 0.1, 0]], [566, [0, 0.62, 0]], [622, [0.2, 1.75, 0]], [650, [0.2, 1.75, 0]], [692, [0, 3.0, 0]], [740, [0, 3.0, 0]], [776, [0, 0.55, 0]], [846, [0, 0.6, 0]], [900, [0, 1.75, 0]], [960, [0, 1.75, 0]]],
        fov: [[486, 34], [566, 26], [960, 26]],
      },
      /** Dunkler Teil: je Schritt [Größe, Punkt im Gerät 0…1, Kippen x, Drehen y, Neigen z]. */
      weg: {abstand: 10.4, versatz: 0.062, blick: [[0.95, 0.46, -0.2, -0.3, 0.05], [1.25, 0.34, -0.32, 0.26, -0.05], [1.08, 0.4, -0.16, -0.3, 0.04], [0.9, 0.5, -0.36, 0.34, -0.06], [1.1, 0.46, -0.12, -0.18, 0.02]]},
      platteDreh: [[486, -1.3], [566, -0.14], [760, 0.1], [846, 0], [960, 0.12]],
      wurf: 30,
      wurfHoehe: 0.7,
      heldKipp: 0.62,
    },
  },
  /** Geräte-Reels (22.12. abends): realistisches Handy und Laptop im Studio. Einheit 1 = 10 cm. */
  geraete: {schatten: 0.17, handy: 0.49, laptop: {alu: '#E3E4E8', taste: '#0B0C0E', feld: '#0D0E10', winkel: 1.92, spiegel: 0.06}},
  /** Farben der zwei eigenen Stile: Website im schwarzen Studio, Rendering in warmem Licht. */
  stil: {nacht: '#050506', creme: '#F4F1EA', sand: '#E7DFD2', leise: '#8B8B90', warm: '#C98F5A', glanz: '#EBC79E', luecke: '#8A3DFF', kaffee: '#2A150B', butter: '#FBEBD3', ofen: '#E9B982'},
  /**
   * Farblicht der Reels (22.12. nachmittags, Gründer: „mehr Farbe, es muss knallen wie bei der Referenz“). Gilt nur in den Videos.
   * Website: `kalt` (alte Seite) → harter Umschnitt → `glut` (neue Seite). Rendering: `blass` (leer) → `flut` (eingerichtet).
   */
  farbe: {
    graphit: {
      grund: '#141417',
      lichter: [
        {farbe: '#6B6B73', x: 50, y: 40, rx: 70, ry: 26, kraft: 0.8, weg: 7, runden: 2, phase: 0},
        {farbe: '#3A3A41', x: 50, y: 52, rx: 125, ry: 50, kraft: 0.85, weg: 5, runden: 1, phase: 1},
        {farbe: '#08080A', x: 50, y: 0, rx: 130, ry: 28, kraft: 0.9, weg: 3, runden: 1, phase: 0},
        {farbe: SPIEL[1], x: 8, y: 98, rx: 80, ry: 26, kraft: 0.34, weg: 14, runden: 2, phase: 2},
        {farbe: SPIEL[0], x: 96, y: 90, rx: 74, ry: 24, kraft: 0.34, weg: 14, runden: 2, phase: 0.5},
      ],
    },
    hell: {
      grund: '#F4F4F6',
      lichter: [
        {farbe: '#FFFFFF', x: 50, y: 26, rx: 100, ry: 34, kraft: 1, weg: 5, runden: 1, phase: 0},
        {farbe: SPIEL[1], x: 6, y: 92, rx: 78, ry: 26, kraft: 0.42, weg: 14, runden: 2, phase: 2.2},
        {farbe: SPIEL[3], x: 98, y: 84, rx: 72, ry: 24, kraft: 0.42, weg: 14, runden: 2, phase: 0.6},
        {farbe: SPIEL[0], x: 50, y: 108, rx: 90, ry: 22, kraft: 0.36, weg: 16, runden: 3, phase: 1},
      ],
    },
    /** Licht, das bei einem Ereignis aufleuchtet und wieder geht, jedes Mal in anderen Farben. */
    kuehl: {
      grund: 'transparent',
      lichter: [
        {farbe: SPIEL[0], x: 26, y: 52, rx: 74, ry: 27, kraft: 0.85, weg: 12, runden: 4, phase: 0},
        {farbe: SPIEL[1], x: 80, y: 62, rx: 74, ry: 27, kraft: 0.8, weg: 12, runden: 4, phase: 2},
      ],
    },
    warm: {
      grund: 'transparent',
      lichter: [
        {farbe: SPIEL[2], x: 22, y: 60, rx: 72, ry: 26, kraft: 0.8, weg: 12, runden: 4, phase: 1},
        {farbe: SPIEL[3], x: 82, y: 54, rx: 72, ry: 26, kraft: 0.85, weg: 12, runden: 4, phase: 3},
      ],
    },
    alle: {
      grund: 'transparent',
      lichter: [
        {farbe: SPIEL[0], x: 8, y: 46, rx: 66, ry: 23, kraft: 0.8, weg: 14, runden: 5, phase: 0},
        {farbe: SPIEL[3], x: 94, y: 46, rx: 66, ry: 23, kraft: 0.8, weg: 14, runden: 5, phase: 2},
        {farbe: SPIEL[1], x: 18, y: 80, rx: 74, ry: 25, kraft: 0.75, weg: 14, runden: 4, phase: 1},
        {farbe: SPIEL[2], x: 84, y: 82, rx: 74, ry: 25, kraft: 0.75, weg: 14, runden: 4, phase: 3},
      ],
    },
    blass: {
      grund: '#D9DADF',
      lichter: [
        {farbe: '#FAFAFB', x: 50, y: 34, rx: 110, ry: 42, kraft: 1, weg: 5, runden: 1, phase: 0},
        {farbe: '#AEB1BB', x: 10, y: 100, rx: 110, ry: 34, kraft: 0.7, weg: 6, runden: 1, phase: 1},
      ],
    },
    /** Rendering-Reel nach der Lichtlinie: weißer Raum, am Rand ziehen alle vier Farben vorbei. */
    flut: {
      grund: '#F7F7F9',
      lichter: [
        {farbe: '#FFFFFF', x: 50, y: 30, rx: 84, ry: 26, kraft: 1, weg: 6, runden: 1, phase: 0},
        {farbe: SPIEL[1], x: -4, y: 78, rx: 82, ry: 30, kraft: 0.62, weg: 14, runden: 3, phase: 2.2},
        {farbe: SPIEL[3], x: 104, y: 60, rx: 72, ry: 28, kraft: 0.6, weg: 14, runden: 3, phase: 0.6},
        {farbe: SPIEL[2], x: 60, y: 108, rx: 90, ry: 26, kraft: 0.55, weg: 14, runden: 2, phase: 1},
        {farbe: SPIEL[0], x: 0, y: -4, rx: 74, ry: 20, kraft: 0.36, weg: 12, runden: 2, phase: 3},
      ],
    },
    /** Nacht in der Neubau-Szene des Rendering-Reels. */
    abend: {
      grund: '#121216',
      lichter: [
        {farbe: SPIEL[3], x: 50, y: 62, rx: 96, ry: 22, kraft: 0.7, weg: 9, runden: 3, phase: 0},
        {farbe: SPIEL[1], x: 6, y: 84, rx: 90, ry: 32, kraft: 0.62, weg: 12, runden: 2, phase: 2},
        {farbe: SPIEL[0], x: 96, y: 28, rx: 90, ry: 30, kraft: 0.5, weg: 10, runden: 2, phase: 1},
        {farbe: '#08080A', x: 50, y: 0, rx: 140, ry: 26, kraft: 0.9, weg: 3, runden: 1, phase: 0},
      ],
    },
    /** Farbiges Kantenlicht an den Geräten: links, rechts. */
    kante: {neutral: ['#A9DAD5', '#B4C6F2', '#4A4A52'], hell: ['#BFE3DF', '#FFCDB0', '#E6E6EA'], flut: ['#7FA0E8', '#F5A67C', '#EBE8EA']},
    /** Zweitfarbe der Schrift und Farbwelle auf Wörtern. */
    schrift: {linie: SPIEL[1], leise: '#9A9AA2', blass: '#77777F'},
  },
  /** Bewegte Schrift (`reels/schrift.tsx`): Ankunft, Abgang (Frames), Anlauf (Vielfaches der Schriftgröße), Unschärfe je px Tempo. */
  schrift: {ankunft: 26, abgang: 16, anlauf: 2.4, weit: 620, unschaerfe: 0.42, unschaerfeMax: 34, sperrung: 0.16, farbe: {ab: 10, bis: 40}, kante: {stufe: 0.9, dauer: 24, neigung: 9}, gewicht: {stufe: 0.8, dauer: 16, welle: 1.5, wellenDauer: 26}},
  /**
   * Website-Reel, Stil „Nachtstudio“ (22.12., Fassung 2 nach „noch ein paar Fehler, Hook nicht überzeugend“): Der Gast wischt die alte Seite
   * weg, sie fliegt aus dem Handy. Harte Schnitte im Takt (ein Schlag = 40 Frames), Fenster-Sturm, dann Laptop und Handy im Licht der neuen Seite.
   */
  web: {
    frames: 1160,
    t: {hookA: [-50, -44, -38, -32, -24, -16], hookAOut: 72, glanz: 10, wisch: 50, weg: 72, hookB: [84, 91, 98, 108], meldung: 128, meldungGross: 138, meldungBis: 172, hookBOut: 184, spots: [320, 360, 400], spotY: [0, 700, 788], sturm: 414, du: [202, 222, 232, 240], duWende: [186, 226], duWelle: 252, duOut: 304, spotsOut: 468, schnitt: 480, so: [506], soOut: 548, wie: [572, 580, 588, 596], wieOut: 630, zurueck: [1072, 1112], worte: [640, 700, 780], tap: 740, worteOut: 830, sofortWende: [836, 880], sofort: [868, 876, 888, 896], buchung: 896, sofortOut: 948, end: [972, 980, 996], endGlanz: 1020, marke: 1002, endOut: 1070, wechsel: 1106},
    wegflug: {dauer: 40, ziel: [1.9, 3.6, 2.6], dreh: [-0.7, 1.5, -0.5], mass: 0.86},
    gross: [230, 230, 128],
    /** Beispielseite „Morgenduft“ am Laptop: draußen, Flug durch die Scheibe (`tief`), Raum-Clip ab `raumAb`, gewählter Platz, zurück nach draußen. */
    /** Tiefenschärfe des Laptops in px: weich, solange das Handy vorn steht. */
    schaerfe: [[694, 0], [728, 7], [948, 9], [984, 0]],
    /** Nahaufnahme: ab hier nach oben und unten weich (Anteil der Bildhöhe). */
    nah: {von: 480, bis: 560, staerke: 9},
    /** Aufleuchtendes Raumlicht: welches Farbspiel wann wie stark ist. */
    licht: {
      kuehl: [[66, 0], [92, 0.5], [120, 0.3], [138, 0.75], [176, 0.6], [200, 0], [744, 0], [768, 0.8], [830, 0]],
      warm: [[312, 0], [322, 0.5], [350, 0], [392, 0], [402, 0.4], [430, 0.2], [446, 0.8], [479, 0.7], [480, 0], [884, 0], [906, 0.85], [962, 0.2], [980, 0]],
      alle: [[560, 0], [590, 0.7], [650, 0.25], [700, 0], [996, 0], [1036, 0.95], [1084, 0]],
    },
    seite: {an: 592, tief: [648, 684], raumAb: 660, platz: [752, 788], heim: [960, 1000]},
    hell: {
      start: 0,
      ende: 1160,
      nacht: true,
      ruhe: [0, 1160],
      kamera: {
        pos: [[0, [0, 1.25, 5.7]], [72, [0, 1.25, 5.35]], [190, [0, 1.25, 5.0]], [250, [0.16, 1.3, 4.7]], [319, [0.1, 1.3, 4.3]], [320, [-0.5, 1.5, 3.5]], [359, [-0.4, 1.45, 3.0]], [360, [0.6, 1.2, 3.7]], [399, [0.5, 1.2, 3.2]], [400, [0, 1.15, 4.7]], [479, [0, 1.15, 4.3]], [480, [-2.9, 1.35, 3.5]], [559, [-1.7, 1.95, 4.3]], [560, [0.95, 3.0, 15.8]], [640, [0.85, 2.8, 15.0]], [690, [0.3, 2.2, 12.7]], [724, [0.95, 1.5, 7.3]], [830, [1.05, 1.5, 7.0]], [884, [1.1, 1.45, 6.5]], [948, [1.0, 1.45, 6.2]], [988, [0.4, 2.6, 13.6]], [1072, [0.55, 2.5, 13.8]], [1132, [0, 1.25, 5.7]], [1160, [0, 1.25, 5.7]]],
        ziel: [[0, [0, 1.38, 0]], [190, [0, 1.3, 0]], [250, [0, 1.3, 0]], [319, [0, 1.26, 0]], [320, [0, 1.55, 0]], [359, [0, 1.55, 0]], [360, [0, 1.3, 0]], [399, [0, 1.3, 0]], [400, [0, 1.25, 0]], [479, [0, 1.25, 0]], [480, [-0.3, 0.3, 0.1]], [559, [-0.1, 0.66, -0.2]], [560, [0.14, 1.75, 0]], [640, [0.14, 1.75, 0]], [690, [0.16, 1.7, 0]], [724, [0.9, 1.52, 1.8]], [948, [0.9, 1.52, 1.8]], [988, [0.3, 1.5, 0.2]], [1072, [0.3, 1.5, 0.2]], [1132, [0, 1.38, 0]], [1160, [0, 1.38, 0]]],
        fov: [[0, 26], [1160, 26]],
      },
      laptop: {
        pos: [[0, [0, 0, 0]], [1076, [0, 0, 0]], [1112, [-9, 0, -2]], [1160, [-9, 0, -2]]],
        rot: [[480, [0, 0.12, 0]], [559, [0, -0.06, 0]], [560, [0, -0.6, 0]], [640, [0, -0.32, 0]], [690, [0, -0.1, 0]], [724, [0, -0.45, 0]], [988, [0, -0.38, 0]], [1100, [0, -0.3, 0]]],
        auf: [[480, 0.3], [548, 0.94], [559, 0.94], [560, 0.62], [606, 1], [1062, 1], [1098, 0]],
        hell: [[480, 0.15], [522, 1], [1068, 1], [1086, 0]],
        mass: [[479, 0], [480, 1], [1112, 1], [1113, 0]],
      },
      handy: {
        pos: [[0, [0, 0.78, 0]], [460, [0, 0.78, 0]], [479, [0, 0.78, 0]], [686, [4, 1.6, 3]], [722, [0.9, 0.95, 1.8]], [948, [0.9, 0.95, 1.8]], [988, [1.12, 0.78, 2.3]], [1064, [1.12, 0.78, 2.3]], [1128, [0, 0.78, 0]], [1160, [0, 0.78, 0]]],
        rot: [[0, [-0.12, 0.3, 0.02]], [50, [-0.12, 0.02, 0.02]], [70, [-0.26, 0.04, 0.02]], [100, [-0.1, -0.14, 0]], [186, [-0.1, -0.2, 0]], [226, [-0.08, -6.18, 0.02]], [319, [-0.08, -6.42, 0.02]], [320, [-0.15, 0.38, 0.05]], [359, [-0.15, 0.3, 0.05]], [360, [-0.1, -0.42, -0.04]], [399, [-0.1, -0.34, -0.04]], [400, [-0.16, 0.2, 0.03]], [479, [-0.16, -0.12, 0]], [686, [0.2, -2.4, 0.3]], [722, [-0.06, -0.12, 0]], [836, [-0.06, -0.12, 0]], [880, [-0.06, -6.42, 0]], [948, [-0.06, -6.34, 0]], [988, [-0.1, -6.7832, 0]], [1064, [-0.1, -6.7832, 0]], [1128, [-0.12, -12.2664, 0.02]], [1160, [-0.12, -12.2664, 0.02]]],
        mass: [[0, 1], [479, 1], [480, 0], [686, 0], [706, 1], [1160, 1]],
      },
    },
  },
  /**
   * Rendering-Reel, Stil „Tageslicht“ (22.12., Fassung 2): Das Foto füllt das Bild, Lamellen drehen sich und zeigen den leeren Raum,
   * die Kamera fährt zurück (es ist ein Handy), eine Lichtlinie richtet ein, das Handy wird zum Ring aus Bildern, der Ring zum Laptop,
   * und das Foto löst sich aus dem Inserat und füllt wieder das Bild.
   */
  render: {
    frames: 1160,
    t: {hook: [-46, -40, -32, -25, -18], hookOut: 122, glanz: 4, lamellen: 24, lamelleStufe: 6, lamelleDauer: 34, back: 134, a: [172, 180, 188, 196], aOut: 236, b: [246, 253, 262, 270], bOut: 316, wipe2: 332, wipeLen: 50, linien: 342, linienOut: 410, ring: 418, auch: [436, 442], sorten: [446, 490, 534], ringOut: 578, neu: 584, haus: 652, abend: 708, nacht: 740, neuA: [616, 623, 630], neuAOut: 658, neuB: [672, 680, 688], neuBOut: 790, neuOut: 806, laptop: 826, e: [864, 871, 878], eOut: 934, end: [952, 960, 972, 980], treffen: 944, treffenBis: 1030, endOut: 1038, heim: 1042, heimBis: 1152},
    lamellen: 9,
    /** Schlussbild: Plätze der Bilder um den Laptop (Nummer in KARTEN, Ort, Drehung, Größe). */
    treffen: {
      stufe: 5,
      dauer: 40,
      plaetze: [
        {bild: 3, ort: [-1.12, 2.27, -2.7], dreh: [0.04, 0.24, 0.07], mass: 0.84},
        {bild: 5, ort: [0.06, 2.42, -2.4], dreh: [0.03, 0, -0.02], mass: 1.12},
        {bild: 2, ort: [1.2, 2.34, -2.7], dreh: [0.04, -0.24, -0.06], mass: 0.84},
        {bild: 6, ort: [-0.66, 0.42, 4], dreh: [-0.1, 0.22, 0.05], mass: 0.74},
        {bild: 1, ort: [0.5, 0.36, 4.3], dreh: [-0.1, -0.2, -0.04], mass: 0.74},
      ],
    },
    ring: {mitte: [0, 1.5, 0], rx: 0.58, ry: 0.92, mass: 0.4, tempo: 0.013, schwung: 2.6},
    kamera: {
      pos: [[0, [0, 1, 2.42]], [134, [0, 1, 2.12]], [200, [0, 1.15, 5.7]], [246, [0, 1.15, 5.45]], [326, [0.05, 1.22, 4.35]], [416, [0.15, 1.15, 5.3]], [460, [0, 1.4, 5.4]], [578, [0, 1.4, 5.0]], [640, [0.5, 1.5, 7.2]], [716, [-0.3, 1.42, 6.5]], [806, [-0.75, 1.36, 5.9]], [876, [0.1, 2.7, 13.6]], [1038, [-0.4, 2.6, 13]], [1152, [0, 1, 2.42]], [1160, [0, 1, 2.42]]],
      ziel: [[0, [0, 1, 0]], [134, [0, 1, 0]], [200, [0, 1.38, 0]], [246, [0, 1.38, 0]], [326, [0, 1.42, 0]], [416, [0, 1.38, 0]], [460, [0, 1.38, 0]], [578, [0, 1.38, 0]], [640, [0, 1.56, 0]], [806, [0, 1.56, 0]], [876, [0, 1.7, 0]], [1038, [0, 1.7, 0]], [1152, [0, 1, 0]], [1160, [0, 1, 0]]],
    },
    handy: {rot: [[134, [0, 0, 0]], [200, [-0.06, 0.42, 0.02]], [246, [-0.05, 0.3, 0.02]], [326, [-0.03, -0.26, -0.015]], [386, [-0.05, -0.36, -0.02]], [446, [0.1, -1.6, 0]]], mass: [[416, 1], [434, 0]]},
    laptop: {rot: [[826, [0, 0.9, 0]], [880, [0, -0.3, 0]], [1038, [0, -0.16, 0]]], auf: [[828, 0], [880, 1]], hell: [[846, 0], [882, 1]], mass: [[822, 0], [848, 1], [1120, 1], [1121, 0]]},
  },
  card: {top: 640, side: 84, radius: 48, swing: 7},
} as const;

/** Kurzvideos (22.12., Gründer: „ganz viele Videos mithilfe der Vorlagen“). Je Video ein Effekt, Zeiten in Frames bei 60 fps. */
export const KURZ = {
  /** Text sitzt in TYPE_SAFE, Mitte bei x 502. */
  text: {size: 118, y: 470, mitte: 760, max: 800, gewicht: 650, x: 502},
  marke: {size: 52, y: 1130},
  fenster: {frames: 560, wort1: 96, wort2: 178, zoom: [232, 290], ruhe: 300, zurueck: [430, 486], faktor: 70, size: 400},
  strich: {frames: 640, paar: 180, start: 66, dauer: 58, ende: 540, breite: 5},
  riese: {frames: 500, raus: [0, 46], faktor: 15, website: 112, buch: 250, ende: 362, film: [664, 850]},
  platte: {frames: 640, laeufe: [78, 186, 294], dauer: 58, ankunft: 346, radius: 2.0, weit: 4.6, abstand: 10.4, y: 0.45, abgang: 550},
  wand: {frames: 526, frage: 8, eben: 150, fahrt: [204, 268], dreh: [236, 290], voll: [262, 330], tempo: 0.48, ende: 440, karte: {w: 300, h: 650, abstand: 34}},
} as const;

/**
 * Großer Motion-Film (Gründer 22.12.: „ein richtig perfektes Motion-Video wie in den Referenzen“, „es muss viel mehr passieren“).
 * 32 s, alle Zeiten in Frames, Raster 20 = Achtel bei 90 BPM.
 */
export const GROSS = {
  frames: 1920,
  hook: {fotos: [0, 40, 80], klein: [116, 150]},
  wand: {von: 116, bild: 176, weg: [150, 260], satz: [168, 214], rein: [300, 330]},
  linien: {von: 330, zu: [330, 360], auf: [416, 440]},
  website: {von: 416, reihen: 440, tor: [484, 510], makro: 490, laptop: 550, handy: 640, buchung: 724, karte: [790, 818]},
  raum: {hoch: [822, 844], wort: 818, flug: [864, 902], klip: [900, 992], streifen: 988, dreh: 1030, weg: [1098, 1122], bau: 1096, karten: [1108, 1146, 1176, 1206], voll: [1236, 1262]},
  film: {von: 1254, foto: [1258, 1284], knips: 1306, auf: [1314, 1338], baender: 1396, ring: 1440, ende: 1530},
  gast: {rollt: [1516, 1560], kommt: [1590, 1634], tipp: 1676, karte: 1684, sterne: 1698, weg: [1744, 1766]},
  ende: {sog: [1744, 1800], satz: 1794, marke: 1850, flug: [1888, 1920]},
} as const;

/**
 * Motion-Reihe (Gründer 22.12. nachts: „ein eigenes Video für Webseiten, Rendering …, in diesem richtig krassen Motion Design mit den Vorlagen“).
 * Je Angebot ein Film mit eigener Farbwelt. Zeiten in Frames, Raster 20 = Achtel bei 90 BPM. mx = Mitte der sicheren Textfläche.
 */
export const MOTION = {mx: 502, textMax: 850, blau: '#0E1B3D', papier: '#F6F2EA', wein: '#5A1F2B', wald: '#1D3B2E', schatten: 'rgba(8, 14, 34, 0.32)', glasHell: 'rgba(255,255,255,0.62)', glasDunkel: 'rgba(22,28,46,0.62)'} as const;
export const MWEB = {
  frames: 1800,
  suche: {tippen: [-6, 60], zeiger: [56, 92], klick: 98, weg: [112, 140]},
  treffer: {von: 112, satz: 150, zoom: [178, 222], nichts: 200, weg: [262, 292]},
  worte: {von: 288, a: 292, b: 326, riesig: [360, 452]},
  bau: {von: 440, linie: [448, 496], leiste: 486, titel: 500, bild: [528, 566], farben: [604, 636, 668], schrift: 700, kipp: [736, 790], flug: [776, 872]},
  kreis: {von: 868, satz: 896, drehen: [868, 1080], sog: [1056, 1096]},
  geraete: {laptop: 1090, handy: 1176, ende: 1262},
  pille: {von: 1258, auf: [1266, 1296], stapel: [1316, 1346, 1372], satz: 1280, weg: [1424, 1446]},
  ringe: {von: 1440, worte: [1456, 1500, 1544], weg: [1580, 1600]},
  ende: {von: 1590, satz: 1604, marke: 1690, zurueck: [1752, 1800]},
} as const;
/** Motion-Reihe 2: Rendering. Creme, Terrakotta, Waldgrün. */
export const MREND = {
  frames: 1680,
  creme: '#F4EBDD', ton: '#C9673F', sand: '#E3C9A4', holz: '#B98A5A',
  stapel: {wisch: [46, 82, 114], satz: 40, weg: [128, 156]},
  plan: {von: 140, linie: [150, 214], hoch: [214, 270], moebel: 250, satz1: 152, satz2: 232, tauch: [306, 350]},
  raum: {von: 336, klip: [372, 510], marken: [420, 446, 474], satz1: 352, satz2: 470, weg: [548, 576]},
  regler: {von: 560, skizze: [574, 626], satz1: 580, satz2: 636, zug: [[632, 680], [698, 730], [740, 790]], satz3: 740, weg: [812, 840]},
  haus: {von: 826, bau: [874, 914], satz: 838, sonne: [[930, 966], [992, 1028]], worte: [872, 934, 996], weg: [1046, 1076]},
  gang: {von: 1056, flug: [1056, 1300], satz1: 1086, satz2: 1180, riese: [1240, 1330]},
  ende: {von: 1306, foto: [1316, 1360], satz1: 1330, satz2: 1416, marke: 1520, zurueck: [1600, 1650]},
} as const;
/** Kamerafahrt-Probe: dunkles Studio, ein Licht, eine Kamera. */
export const FAHRT = {
  frames: 660, nacht: '#08090C', licht: '#C9D6EA', rauch: '#1A1E26', blick: 1800,
  tippen: [-78, 86], enter: 126, auf: [128, 186], schichten: [186, 236, 340, 408], satz: [214, 372], wand: [430, 520], satz2: [494, 588], marke: 606,
} as const;
/** `Punkt`: ein Punkt verwandelt sich durch den ganzen Film. 120 BPM, ein Schlag = 30 Frames. */
export const PUNKT = {
  /** Kamera schiebt in Haltestellen weiter heran: [von, bis, um wie viel]. */
  schub: [[2, 44, 0.05], [106, 164, 0.09], [190, 262, 0.06], [286, 356, 0.1], [372, 430, 0.1], [444, 480, 0.09], [660, 738, 0.08], [752, 836, 0.07], [848, 884, 0.05], [893, 929, 0.05], [938, 974, 0.05], [983, 1018, 0.05], [1034, 1100, 0.12], [1112, 1186, 0.12]],
  huepfen: [800, 818], frames: 1260, tag: '#F5F4F1', nacht: '#0B1020', mond: '#E8EDF7', grau: '#C9CCD2', dunst: '#FBD9C2',
  schalter: 45, nachtAb: 76, mondAb: 84, schlaf: [106, 158], faellt: 162, feld: 180, nicht: [170, 262], tippen: [190, 246], druck: 260, seite: 270,
  tipp: 350, uhr: 360, dreh: [366, 410], tipp2: 424, fertig: 435, stapel: [480, 510, 540, 570, 585], sammeln: 612, sonne: 636, morgen: [656, 720], klein: 740, nie: [735, 826], landen: 784,
  /** Fünf Schläge, fünf Welten: Betrieb, Seite (Nummer in SEITEN), Raumfarbe, Schriftfarbe. */
  welten: [840, 885, 930, 975], berufe: ['Bäcker.', 'Handwerker.', 'Architekten.', 'Cafés.'], seiten: [2, 3, 1, 7], raum: ['#5A1F2B', '#0D4642', '#C8B493', '#13265C'], dich: 1020, dichEnde: 1090,
  marke: 1104, zurueck: 1190, wieder: 1206,
} as const;
/** Licht-Filme (src/licht). 120 BPM, ein Schlag = 30 Frames. */
export const LSCHALTER = {
  frames: 1050, druck: 22, um: 32, nacht: [34, 82], los: 84, mond: [90, 122], schlaf: [110, 160], faellt: 166, leiste: 180, nicht: [174, 258], tippen: [196, 246], senden: 260,
  seite: 270, tipp: 348, rad: 360, dreh: [368, 414], ok: 430, stapel: [480, 510, 540, 570, 585], sammeln: 612, sonne: 638, morgen: [654, 716], punkt: 732, nie: [726, 822], landen: 778, marke: 840, zurueck: 960, schiene: 974,
} as const;
/** Rendering-Film „Linse“: Glas zeigt, was noch nicht da ist. */
export const LLINSE = {
  frames: 1230, linse: 18, text: 132, auf1: 218, regler: [292, 336, 408, 462], satz2: 420, lupe: [510, 570, 630], fall: 690, wiese: 716, haus: 804, auf2: 876, leiste: 912, abend: 960, nacht: 1020, zu: 1074, marke: 1086, los: 1182,
} as const;
/** NFC-Film „Platte“: fast schwarz, Licht zeichnet, die Platte ist ein echter 3D-Körper. */
export const LPLATTE = {
  frames: 1110, frage2: 28, aus: [96, 132], ring: [120, 190], dreh: 176, tipp1: 196, wellen: [270, 300, 330], handy: 340, kontakt: 390, sterne: [444, 456, 468, 480, 492], senden: 540, danke: 552, reihe: 636, wahl: [636, 726, 816], marke: 912, los: 1044,
} as const;
/** Werbevideo-Film „Laeuft“: Ein Foto wird weggewischt, ein Glasknopf holt es zurück und lässt es laufen. */
export const LLAEUFT = {
  frames: 1020, wisch: [30, 48, 64], zurueck: 106, knopf: 138, druck: 180, leiste: 196, spul: [270, 336, 390], karte: 468, gross: [516, 636], klein: [606, 726], foto: 744, marke: 864, los: 954,
} as const;
/** FOAV-Film „Fokus“: Schärfe wie beim Optiker, die Kamera fährt durch die Tiefe an allen vier Angeboten vorbei. */
export const LFOKUS = {
  frames: 1080, so: 66, scharf: 126, halt: [210, 324, 438, 552], alle: 672, sinn: 786, marke: 888, los: 1002,
} as const;
/** Website-Film „Suche“: schwarzer Raum, vier Farben laufen um eine Suchleiste aus Glas, eine Lupe findet die Lücke. */
export const LSUCHE = {
  frames: 1020, tippen: [16, 70], senden: 86, liste: 96, scroll: 196, luecke: 262, licht: 350, voll: 390, tipp: 468, seite: 480, schau: 570, buch: 660, ok: 684, marke: 780, los: 930,
} as const;

/** Umgebaute Filme (23.12.): echte Geräte aus dem Studio, Bewegungen der Vorlagen. */
export const LNEU = {
  schalter: {frames: 1050, zu: [30, 54], nicht: [100, 204], handy: 104, reihen: 212, tipp: 268, wann: 274, dreh: [288, 332], ok: 346, post: [378, 402, 426, 450, 474], kopf: [382, 418, 454], sog: 506, laptop: 508, auf: [530, 582], morgen: [566, 664], voll: [668, 712], wand: 706, nie: [796, 884], runter: [884, 906], marke: 908, hoch: [966, 1008]},
  linse: {frames: 1080, linien: [40, 92], weg: 84, handy: [84, 132], leer: 126, klick: 196, buch: 210, durch: [282, 330], satz: [336, 398], um: [392, 452], teile: [474, 520, 566], wiese: 612, plan: [640, 700], bau: [704, 744], dein: 726, zeit: [782, 816, 850], ring: 884, marke: 984, zurueck: 1032},
  platte: {frames: 1050, blasen: [6, 20, 34, 48, 62, 76], still: 100, platte: 164, tipp: 170, handy: 262, kontakt: 316, sterne: [352, 366, 380, 394, 408], senden: 436, danke: 450, sorten: [516, 586, 656], feld: 730, tisch: [764, 838], marke: 860, zurueck: 960},
  laeuft: {frames: 1014, wisch: [22, 74, 118], weg: 122, frage: 176, play: 252, los: 262, gross: [292, 330], schnitte: [356, 390, 424, 458, 492], spur: 528, kopf: [544, 624], stapel: 634, karte: [644, 684, 724], handys: 766, satz: [782, 850], marke: 866, zurueck: 960},
  fokus: {frames: 1110, frage: [0, 92], kreis: 96, liste: 126, punkte: [150, 330, 520, 700], familie: 880, marke: 960, zurueck: 1062},
  suche: {frames: 1034, tipp: [14, 62], los: 92, liste: 98, luecke: 196, nur: 206, neu: 300, voll: [330, 372], fund: 420, klick: 476, seite: 484, wand: 590, wort: [608, 650, 692, 734], macbook: 778, satz: [802, 876], marke: 890, zurueck: 974},
} as const;

/** Vorführ-Filme (23.12., zweiter Umbau): ruhige Fläche, ein kleines Ding, das sich immer weiter verwandelt. */
export const LVOR = {
  klar: {frames: 1500, punkt: 6, leiste: 30, tippt: 46, auf: 120, fehler: [180, 210, 240], satz2: 252, dreh: 330, neu: 338, raus: 450, satz3: 480, liste: [510, 590, 700], bilder: 600, karten: 620, handy: 780, satz5: 800, roll3: 850, zeiger: 910, tipp: 960, meldung: 990, satz4: 1000, beide: 1080, zahl: 1100, zu: 1260, marke: 1290, zurueck: 1462},
  eins: {frames: 300, tipp1: 0, tipp1Ende: 54, satz2: 78, zeiger: 96, klick: 132, fenster: 139, banner: 138, nah: 162, markiert: 186, loescht: 210, tipp2: 216, foto: 252},
  satz: {frames: 1158, zu: 60, foto: 64, pille: 74, karte: 124, minute: 172, dunkel: 198, tippt: 209, nah: 246, schwenk: 284, treffer: [296, 308], leer: 326, fehlst: 336, puls: 352, hell: 396, punkt: 426, pille2: 458, fenster: 496, scroll: 562, nah2: 632, zeiger: 634, klick: 658, rad: 659, rastet: 664, haken: 708, blase: 730, blase2: 754, dunkel2: 796, stapel: [826, 848], schlaf: 866, faellt: 942, hell2: 956, claim: 1000, pille3: 1030},
  kreis: {frames: 840, wort1: 6, unter1: 44, dunkel: 130, wort2: 140, unter2: 186, fuellt: 296, waechst: 304, farbe: 344, wort3: 350, pille: 392, tippt: 400, treffer: 452, zurueck: 560, logo: 572, claim: 622, pille2: 690},
  zeig: {frames: 2160, s2: 150, s3: 290, s4: 450, s5: 520, s6: 660, s7: 760, s8: 900, schritt: 150, s9: 1500, s11: 1640, s12: 1800, s14: 1900, s16: 1990},
  raum: {frames: 993, wort: 46, rein: 74, da: 132, klick: 202, fertig: 460, reihe: 523, schritt: 100, handy: 830, ende: 891},
  zimmer: {frames: 1140, wahl: 96, dreh: 168, halt: 214, foto: 292, tief: 330, rein: 500, drin: 572, voll: 850, raus: 866, flach: 1010},
  stopp: {frames: 1200, stopp: 90, warum: 150, bew: 210, gross: 330, foto: 390, klick: 480, film: 630, format: 720, k2: 765, k3: 825, voll: 900, punkt: 1020, marke: 1050, wisch: 1186},
  gedreht: {frames: 1200, q1: 90, q2: 135, q3: 180, nein: 225, karte: 250, rueck: 276, foto: 420, linse: 468, gross: 552, film: 612, vergleich: 900, dein: 1008, marke: 1080, wisch: 1168},
  linien: {frames: 1200, linien: 96, satz: 0, voll: 236, nach: 268, gebaut: 384, raus: 486, satz3: 520, zu: 640, gang: 664, r1: 700, r2: 804, r3: 908, sog: 1010, marke: 1030, zurueck: 1112},
  tippen: {frames: 1190, handy: 118, kontakt: 196, sterne: [266, 279, 292, 305, 318], los: 344, gross: 396, satz2: 408, platten: 510, sorten: [530, 618, 706], feld: 798, satz3: 836, sog: 984, marke: 1004, zurueck: 1086},
  spiel: {frames: 1190, druck: 88, satz2: 124, milch: 262, makro: 372, band: 476, satz3: 520, handy: 770, satz4: 812, sog: 984, marke: 1004, zurueck: 1086},
  sonne: {frames: 1272, fall: 104, land: 128, deine: 134, nicht: 166, auf: 246, haus: 254, wort: 268, zeiger: 300, griff: 338, abend: 420, dunkel: 505, licht: [548, 562, 573, 583, 592, 600], nah: 640, weit: 716, raus: 756, teile: 786, satz: 806, zu: 900, geraete: 930, mac: 984, sog: 1112, marke: 1132, zurueck: 1204},
  entsteht: {frames: 1200, klein: 84, name: 92, leiste: 146, klick: 196, seite: 200, foto: 228, titel: 246, knopf: 268, schrift: [334, 362, 390], farbe: [432, 466, 500], nah: 540, tipp: 580, wahl: 584, dreh: [606, 656], ok: 676, nacht: 700, handy: 716, flug: [752, 780], roll: [806, 850], laptop: 872, breit: [900, 1000], sog: 1010, marke: 1032, zurueck: 1104},
} as const;
