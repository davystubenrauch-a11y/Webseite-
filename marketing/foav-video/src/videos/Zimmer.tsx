import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, getInputProps, staticFile, useCurrentFrame, useDelayRender} from 'remotion';
import * as THREE from 'three';
import {fontReady} from '../components/font';
import {CANVAS} from '../tokens/foav-motion-tokens';
import {FEST, Film, bilderFuer} from './zimmer/film';

/** „Zimmer“ (Renderings): Zwei Fotos, eine Wohnung. Das flache Handyfoto wird ein echter Raum, die Kamera fliegt hinein, er richtet sich ein, und er wird wieder zum Foto (Loop). */
const schnell = Boolean((getInputProps() as {schnell?: boolean}).schnell);
const lager = new Map<string, THREE.Texture>();
const lade = async (p: string) => {
  if (lager.has(p)) return;
  const b = await createImageBitmap(await (await fetch(staticFile(p))).blob(), {imageOrientation: 'flipY'});
  const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = !p.startsWith('studio'); t.minFilter = t.generateMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; lager.set(p, t);
  const clips = [...lager.keys()].filter((k) => k.startsWith('studio'));
  if (clips.length > 14) { const k = clips.find((c) => !/355|096/.test(c))!; lager.get(k)!.dispose(); lager.delete(k); }
};

export const Zimmer: React.FC = () => {
  const f = useCurrentFrame(); const {delayRender, continueRender, cancelRender} = useDelayRender();
  const ref = useRef<HTMLCanvasElement>(null); const film = useRef<Film | null>(null); const [bereit, setBereit] = useState(false); const [halt] = useState(() => delayRender('Material'));
  useEffect(() => { Promise.all([fontReady, ...FEST.map(lade)]).then(() => { setBereit(true); continueRender(halt); }).catch(cancelRender); }, [halt, continueRender, cancelRender]);
  useLayoutEffect(() => {
    if (!bereit || !ref.current) return; const h = delayRender(`Zimmer ${f}`, {timeoutInMilliseconds: 240000}); let gilt = true;
    (async () => { try {
      await Promise.all([...new Set([-0.5, -0.25, 0, 0.25, 0.5].flatMap((d) => bilderFuer(f + d)))].map(lade)); if (!gilt) return;
      film.current ??= new Film(ref.current!, (p) => { const t = lager.get(p); if (!t) throw new Error(`fehlt: ${p}`); return t; }); film.current.zeichne(f, schnell ? 2 : 8); continueRender(h);
    } catch (e) { cancelRender(e as Error); } })();
    return () => { gilt = false; continueRender(h); };
  }, [f, bereit, delayRender, continueRender, cancelRender]);
  return <AbsoluteFill><canvas ref={ref} width={CANVAS.width} height={CANVAS.height} style={{width: '100%', height: '100%'}} /></AbsoluteFill>;
};
