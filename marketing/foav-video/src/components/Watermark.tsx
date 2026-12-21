import React from 'react';
import {CANVAS, COLOR, TYPE, TYPE_SAFE, WATERMARK} from '../tokens/foav-motion-tokens';

/**
 * "foav.de", immer an derselben Stelle: oben rechts in TYPE_SAFE, Muted-Gray, 60 %.
 * Für Layouts mit eigener Karte lässt sich die Position per style überschreiben.
 */
export const Watermark: React.FC<{
  readonly opacity?: number;
  readonly color?: string;
  readonly style?: React.CSSProperties;
}> = ({opacity = WATERMARK.opacity, color = COLOR.mutedGray, style}) => {
  return (
    <div
      style={{
        position: 'absolute',
        right: CANVAS.width - (TYPE_SAFE.x + TYPE_SAFE.width),
        top: TYPE_SAFE.y,
        fontFamily: TYPE.family,
        fontSize: TYPE.label.fontSize,
        lineHeight: TYPE.label.lineHeight,
        letterSpacing: TYPE.label.letterSpacing,
        fontWeight: TYPE.label.fontWeight,
        color,
        opacity,
        ...style,
      }}
    >
      {WATERMARK.text}
    </div>
  );
};
