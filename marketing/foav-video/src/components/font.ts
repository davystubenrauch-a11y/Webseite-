import {loadFont} from '@remotion/fonts';
import {useEffect, useState} from 'react';
import {staticFile, useDelayRender} from 'remotion';
import {FONT} from '../tokens/foav-motion-tokens';

/** Lädt die Hausschrift einmal. @remotion/fonts hält den Render an, bis sie da ist. */
export const fontReady: Promise<void> = Promise.all([
  loadFont({family: FONT.family, url: staticFile(FONT.file), weight: FONT.weightRange}),
  // Schrift der erfundenen Marke „Morgenduft“ (nur auf den Bildschirmen der Geräte, nie für FOAV selbst).
  loadFont({family: 'Instrument Serif', url: staticFile('fonts/instrument-serif.woff2')}),
]).then(() => undefined);

/**
 * true, sobald die Schrift geladen ist. Nötig für alles, was Text misst
 * (fitText): Vorher gemessene Breiten wären die der Ersatzschrift.
 */
export const useFontReady = (): boolean => {
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('FOAV-Hausschrift laden'));

  useEffect(() => {
    let alive = true;
    fontReady
      .then(() => {
        if (alive) setReady(true);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
    return () => {
      alive = false;
    };
  }, [handle, continueRender, cancelRender]);

  return ready;
};
