import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame, useDelayRender} from 'remotion';
import {fontReady} from '../components/font';
import {CANVAS} from '../tokens/foav-motion-tokens';
import {FEST as FEST_STOPP, Film, bilderFuer, feinheit} from './stopp/film';
import {GedrehtFilm, bilderGedreht, feinheitGedreht} from './stopp/gedreht';
import {Motor} from './stopp/motor';

/** „Stopp“ (KI-Werbevideos): Schrift-Film mit einem blauen Punkt, der alles auslöst. Ablauf in `stopp/film.ts`. */
const schnell = Boolean((getInputProps() as {schnell?: boolean}).schnell);
const roh = new Map<string, ImageBitmap>();
const hole = async (p: string) => { if (!roh.has(p)) roh.set(p, await createImageBitmap(await (await fetch(staticFile(p))).blob())); };

export type Plan = {art: typeof Film; bilder: (f: number) => string[]; fein: (f: number) => number; fest?: string[]; frames?: number};
export const Leinwand: React.FC<{plan: Plan}> = ({plan}) => {
  const FEST = plan.fest ?? FEST_STOPP;
  const f = useCurrentFrame(); const {delayRender, continueRender, cancelRender} = useDelayRender();
  const ref = useRef<HTMLCanvasElement>(null); const st = useRef<{motor: Motor; film: Film; tex: Map<string, {t: WebGLTexture; w: number; h: number}>; gl: WebGL2RenderingContext} | null>(null); const [bereit, setBereit] = useState(false); const [halt] = useState(() => delayRender('Material'));
  useEffect(() => { Promise.all([fontReady, ...FEST.map(hole)]).then(() => { setBereit(true); continueRender(halt); }).catch(cancelRender); }, [halt, continueRender, cancelRender, FEST]);
  useLayoutEffect(() => {
    if (!bereit || !ref.current) return; const h = delayRender(`Stopp ${f}`, {timeoutInMilliseconds: 240000}); let gilt = true;
    (async () => { try {
      const n = schnell ? 3 : plan.fein(f), zeiten = Array.from({length: n}, (_, i) => f + ((i + .5) / n - .5) * .62); const brauch = [...new Set([zeiten[0], f, zeiten[n - 1]].flatMap(plan.bilder))]; await Promise.all(brauch.map(hole)); if (!gilt) return;
      if (!st.current) { const tex = new Map<string, {t: WebGLTexture; w: number; h: number}>(); const gl = Motor.kontext(ref.current!); const motor: Motor = new Motor(ref.current!, (p) => { let t = tex.get(p); if (!t) { const b = roh.get(p); if (!b) throw new Error(`fehlt: ${p}`); t = {t: motor.textur(b, true), w: b.width, h: b.height}; tex.set(p, t); } return t; }); st.current = {motor, film: new plan.art(motor), tex, gl}; }
      const s = st.current; for (const [p, t] of s.tex) if (!FEST.includes(p) && !brauch.includes(p)) { s.gl.deleteTexture(t.t); s.tex.delete(p); roh.get(p)?.close(); roh.delete(p); }
      s.motor.bild(zeiten, (t) => s.film.zeichne(t), f); continueRender(h);
    } catch (e) { cancelRender(e as Error); } })();
    return () => { gilt = false; continueRender(h); };
  }, [f, bereit, plan, FEST, delayRender, continueRender, cancelRender]);
  return <AbsoluteFill><canvas ref={ref} width={CANVAS.width} height={CANVAS.height} style={{width: '100%', height: '100%'}} /></AbsoluteFill>;
};
const STOPP: Plan = {art: Film, bilder: bilderFuer, fein: feinheit}; const GEDREHT: Plan = {art: GedrehtFilm, bilder: bilderGedreht, fein: feinheitGedreht};
export const Stopp: React.FC = () => <Leinwand plan={STOPP} />;
/** „Wie wurde das gedreht?“: Ratespiel, Rücklauf bis zum Foto, Vorher und Nachher. */
export const Gedreht: React.FC = () => <Leinwand plan={GEDREHT} />;
