import React from 'react';
import {COLOR, MOTION, SPIEL, TYPE, withAlpha} from '../../tokens/foav-motion-tokens';
import {Foto} from './bausteine';

/** Startseiten erfundener Betriebe, jede mit eigener Gestaltung (1200 × 860, unskaliert). Fotos sind unser Material. */
export const SEITE = {w: 1200, h: 860} as const;
const SERIF = 'Instrument Serif';
const Blatt: React.FC<{readonly grund: string; readonly farbe: string; readonly children: React.ReactNode}> = ({grund, farbe, children}) => (
  <div style={{position: 'relative', width: SEITE.w, height: SEITE.h, overflow: 'hidden', backgroundColor: grund, color: farbe, fontFamily: TYPE.family, letterSpacing: '-0.03em'}}>{children}</div>
);
const Kopf: React.FC<{readonly name: string; readonly serif?: boolean; readonly knopf: string; readonly grund: string; readonly schrift: string; readonly punkte: readonly string[]}> = ({name, serif, knopf, grund, schrift, punkte}) => (
  <div style={{position: 'absolute', left: 56, right: 56, top: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 24, fontWeight: 500}}>
    <span style={{fontFamily: serif ? SERIF : TYPE.family, fontSize: serif ? 44 : 32, fontWeight: serif ? 400 : 700}}>{name}</span>
    <span style={{display: 'flex', gap: 44, opacity: 0.85}}>{punkte.map((p) => <span key={p}>{p}</span>)}</span>
    <span style={{backgroundColor: grund, color: schrift, borderRadius: 60, padding: '16px 30px', fontWeight: 600}}>{knopf}</span>
  </div>
);
const riesig = (size: number, x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, fontSize: size, lineHeight: 0.94, fontWeight: 700, letterSpacing: '-0.055em', whiteSpace: 'pre', ...extra});
const box = (l: number, t: number, w: number, h: number, r = 0): React.CSSProperties => ({position: 'absolute', left: l, top: t, width: w, height: h, borderRadius: r, overflow: 'hidden'});
const D = COLOR.obsidian;
const L = COLOR.studioWhite;

export const Morgenduft: React.FC = () => (
  <Blatt grund={D} farbe={L}>
    <Foto src="screens/morgenduft/platz-12.jpg" ort="50% 62%" />
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${withAlpha(D, 0.72)}, ${withAlpha(D, 0.1)} 70%)`}} />
    <Kopf name="Morgenduft" serif knopf="Platz wählen" grund={L} schrift={D} punkte={['Karte', 'Räume', 'Kontakt']} />
    <div style={riesig(178, 50, 300, {fontFamily: SERIF, fontWeight: 400, letterSpacing: '-0.03em'})}>{'Draußen Regen.\nDrinnen Kuchen.'}</div>
    <div style={{position: 'absolute', left: 58, bottom: 60, fontSize: 30, opacity: 0.85}}>Heute bis 18 Uhr geöffnet</div>
  </Blatt>
);
export const Hanghaus: React.FC = () => (
  <Blatt grund={MOTION.papier} farbe={D}>
    <Kopf name="Hanghaus" knopf="Projekt anfragen" grund={D} schrift={L} punkte={['Häuser', 'Büro', 'Ablauf']} />
    <div style={riesig(196, 44, 128)}>{'Wohnen\nam Hang.'}</div>
    <div style={box(56, 520, 1088, 340, 28)}><Foto src="photos/neubau/tag.jpg" ort="50% 60%" /></div>
  </Blatt>
);
export const Kruste: React.FC = () => (
  <Blatt grund={SPIEL[3]} farbe={D}>
    <div style={box(610, 0, 590, 860)}><Foto src="photos/clip-makro.jpg" /></div>
    <Kopf name="Kruste" knopf="Vorbestellen" grund={D} schrift={L} punkte={[]} />
    <div style={riesig(250, 40, 250)}>{'Noch\nwarm.'}</div>
    <div style={{position: 'absolute', left: 56, bottom: 60, fontSize: 32, fontWeight: 500}}>Bäckerei seit heute früh um vier</div>
  </Blatt>
);
export const Wasserwerk: React.FC = () => (
  <Blatt grund={SPIEL[0]} farbe={L}>
    <Kopf name="Wasserwerk" knopf="Termin" grund={L} schrift={D} punkte={['Bäder', 'Notdienst', 'Team']} />
    <div style={box(700, 150, 444, 654, 230)}><Foto src="photos/ring/bad.jpg" /></div>
    <div style={riesig(186, 46, 250)}>{'Dein Bad.\nNeu.'}</div>
    <div style={{position: 'absolute', left: 56, bottom: 62, fontSize: 32}}>Bäder und Heizung aus einer Hand</div>
  </Blatt>
);
export const Altbau: React.FC = () => (
  <Blatt grund={L} farbe={D}>
    <Kopf name="Altbau 12" knopf="Besichtigen" grund={SPIEL[1]} schrift={L} punkte={['Wohnungen', 'Lage']} />
    <div style={box(56, 140, 520, 664, 24)}><Foto src="photos/wohnung-nachher-licht.jpg" /></div>
    <div style={riesig(170, 624, 300, {fontFamily: SERIF, fontWeight: 400, letterSpacing: '-0.03em'})}>{'Hell.\nHoch.\nDaheim.'}</div>
  </Blatt>
);
export const Abendkarte: React.FC = () => (
  <Blatt grund={MOTION.wein} farbe={MOTION.papier}>
    <div style={box(0, 0, 1200, 860)}><Foto src="photos/werbevideo-1.jpg" ort="50% 55%" style={{opacity: 0.55}} /></div>
    <Kopf name="Lindenhof" serif knopf="Tisch buchen" grund={MOTION.papier} schrift={MOTION.wein} punkte={['Abend', 'Wein']} />
    <div style={{...riesig(230, 0, 320, {fontFamily: SERIF, fontWeight: 400, letterSpacing: '-0.03em'}), width: 1200, textAlign: 'center'}}>{'Bleib\nnoch.'}</div>
  </Blatt>
);
export const Gruenraum: React.FC = () => (
  <Blatt grund={MOTION.wald} farbe={MOTION.papier}>
    <div style={box(400, 140, 744, 664, 28)}><Foto src="photos/ring/cafe-2.jpg" /></div>
    <Kopf name="Grünraum" knopf="Hallo sagen" grund={SPIEL[3]} schrift={D} punkte={['Frühstück', 'Mittag']} />
    <div style={riesig(210, 44, 380)}>{'Atme\nerst mal.'}</div>
  </Blatt>
);
export const Roesterei: React.FC = () => (
  <Blatt grund={SPIEL[2]} farbe={D}>
    <Kopf name="Rösterei Nord" knopf="Bohnen" grund={D} schrift={L} punkte={['Kaffee', 'Kurse']} />
    <div style={box(56, 420, 1088, 384, 28)}><Foto src="photos/clip-milch.jpg" /></div>
    <div style={riesig(200, 44, 150)}>Guten Morgen.</div>
  </Blatt>
);
export const SEITEN = [Morgenduft, Hanghaus, Kruste, Wasserwerk, Altbau, Abendkarte, Gruenraum, Roesterei] as const;
