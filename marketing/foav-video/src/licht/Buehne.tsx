import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame, useDelayRender} from 'remotion';
import {fontReady} from '../components/font';
import {CANVAS} from '../tokens/foav-motion-tokens';
import {Motor} from './motor';

export type Bilder = (pfad: string) => ImageBitmap;
export type LichtFilm = {
  readonly zeichne: (m: Motor, f: number, bild: Bilder) => void;
  /** Zweite Ebene ohne Kippen der Kamera (Schrift über gekippten Flächen). */
  readonly oben?: (m: Motor, f: number, bild: Bilder) => void;
  /** Bilder, die in Frame f gebraucht werden (Pfade unter public/). */
  readonly bilder?: (f: number) => readonly string[];
  /** Teilbelichtungen in schnellen Stellen. 1 schaltet die Bewegungsunschärfe aus. */
  readonly teile?: number;
};
/** Vorschau (ueberblick.mjs): ohne Bewegungsunschärfe. */
const schnell = Boolean((getInputProps() as {schnell?: boolean}).schnell);
const lager = new Map<string, ImageBitmap>();
const lade = async (p: string) => {
  if (lager.has(p)) return;
  const b = await createImageBitmap(await (await fetch(staticFile(schnell ? p.replace('studio/pose/', 'studio/pose-entwurf/') : p))).blob());
  lager.set(p, b);
  if (lager.size > 110) { const [k, alt] = lager.entries().next().value!; lager.delete(k); alt.close(); }
};
const hol: Bilder = (p) => {
  const b = lager.get(p);
  if (!b) throw new Error(`Bild nicht geladen: ${p}`);
  return b;
};

/** Zeichnet einen Licht-Film. Misst selbst, wie schnell sich das Bild bewegt, und belichtet schnelle Stellen mehrfach. */
export const Buehne: React.FC<{readonly film: LichtFilm}> = ({film}) => {
  const f = useCurrentFrame();
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const ref = useRef<HTMLCanvasElement>(null);
  const motor = useRef<Motor | null>(null);
  const [bereit, setBereit] = useState(false);
  const [halt] = useState(() => delayRender('Schrift'));
  useEffect(() => { fontReady.then(() => { setBereit(true); continueRender(halt); }).catch(cancelRender); }, [halt, continueRender, cancelRender]);
  useLayoutEffect(() => {
    if (!bereit || !ref.current) return;
    const h = delayRender(`Licht ${f}`, {timeoutInMilliseconds: 240000});
    let gilt = true;
    (async () => {
      try {
        // auch alle Zwischenzeiten: Beim schnellen Spulen liegen zwischen zwei Frames mehrere Clip-Bilder
        const zeiten = [Math.max(0, f - 1), f + 1, ...Array.from({length: 49}, (_, i) => Math.max(0, f - 0.6 + i / 40))];
        const pfade = [...new Set(zeiten.flatMap((t) => [...(film.bilder?.(t) ?? [])]))];
        for (const p of pfade) if (lager.has(p)) { const b = lager.get(p)!; lager.delete(p); lager.set(p, b); }
        await Promise.all(pfade.map(lade));
        if (!gilt) return;
        const m = (motor.current ??= new Motor(ref.current!));
        const z = (mm: Motor, t: number) => film.zeichne(mm, t, hol);
        m.oben = film.oben ? (mm, t) => film.oben!(mm, t, hol) : undefined;
        let teile = 1;
        if (!schnell && (film.teile ?? 10) > 1) {
          const a = m.probe(z, f - 0.3); const b = m.probe(z, f + 0.3); let s = 0; let n = 0;
          for (let i = 0; i < a.length; i += 4) { const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); s = Math.max(s, d); if (d > 0.02) n++; }
          teile = s < 0.02 ? 1 : s < 0.06 ? 4 : s < 0.2 ? 7 : film.teile ?? (n > a.length / 40 ? 14 : 10);
        }
        m.aufnahme(z, f, teile);
      } catch (e) { cancelRender(e); }
    })().finally(() => continueRender(h));
    return () => { gilt = false; };
  }, [f, bereit, film, delayRender, continueRender, cancelRender]);
  return <AbsoluteFill style={{backgroundColor: 'black'}}><canvas ref={ref} width={CANVAS.width} height={CANVAS.height} style={{width: CANVAS.width, height: CANVAS.height}} /></AbsoluteFill>;
};
