import React from 'react';
import {AbsoluteFill, getInputProps, useCurrentFrame} from 'remotion';
import {GRAIN, TEXTURE} from '../tokens/foav-motion-tokens';

/**
 * Animiertes Filmkorn. Liegt über allem. Jeder Frame bekommt einen neuen Seed
 * (= Frame-Nummer), das Bild bleibt trotzdem für jeden Frame reproduzierbar.
 * hard-light: helles Korn hellt auf, dunkles dunkelt ab, mittleres Grau ändert nichts.
 */
export const Grain: React.FC<{readonly opacity?: number}> = ({opacity = TEXTURE.grainOpacity}) => {
  const frame = useCurrentFrame();
  const id = 'foav-grain';
  // `npm run loopcheck` schaltet das Korn ab, damit nur die echte Abweichung gemessen wird.
  if (getInputProps().grain === false) {
    return null;
  }
  const slope = GRAIN.contrast;
  const intercept = (1 - slope) / 2;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'hard-light', opacity}}>
      <svg width="100%" height="100%" style={{display: 'block'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={GRAIN.baseFrequency}
            numOctaves={GRAIN.octaves}
            seed={frame}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope={slope} intercept={intercept} />
            <feFuncG type="linear" slope={slope} intercept={intercept} />
            <feFuncB type="linear" slope={slope} intercept={intercept} />
            <feFuncA type="discrete" tableValues="1" />
          </feComponentTransfer>
        </filter>
        <rect width="100%" height="100%" filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
  );
};
