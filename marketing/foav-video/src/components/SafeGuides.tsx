import React from 'react';
import {AbsoluteFill, getInputProps} from 'remotion';
import {CANVAS, COLOR, GUIDES, SAFE, TYPE, TYPE_SAFE, withAlpha} from '../tokens/foav-motion-tokens';

/**
 * Arbeits-Overlay: zeigt die gesperrten Zonen. Nur sichtbar mit showGuides.
 * Im fertigen Render ist es aus (Standard false).
 */
export const SafeGuides: React.FC<{readonly showGuides?: boolean}> = ({showGuides}) => {
  // `npm run stills -- <Id> --guides` schaltet die Hilfslinien für jede Komposition ein.
  const visible = showGuides ?? getInputProps().showGuides === true;
  if (!visible) {
    return null;
  }

  const blocked: React.CSSProperties = {
    position: 'absolute',
    backgroundColor: withAlpha(COLOR.mutedGray, GUIDES.opacity),
  };
  const line = `${GUIDES.line}px dashed ${COLOR.textOnDark}`;
  const label: React.CSSProperties = {
    position: 'absolute',
    fontFamily: TYPE.family,
    fontSize: TYPE.label.fontSize * 0.7,
    fontWeight: TYPE.label.fontWeight,
    color: COLOR.textOnDark,
    mixBlendMode: 'difference',
  };

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* Gesperrt für Schrift und Logos */}
      <div style={{...blocked, left: 0, top: 0, width: CANVAS.width, height: SAFE.top}} />
      <div style={{...blocked, left: 0, top: TYPE_SAFE.y + TYPE_SAFE.height, width: CANVAS.width, height: SAFE.bottom}} />
      <div style={{...blocked, left: 0, top: SAFE.top, width: SAFE.left, height: TYPE_SAFE.height}} />
      <div style={{...blocked, left: TYPE_SAFE.x + TYPE_SAFE.width, top: SAFE.top, width: SAFE.right, height: TYPE_SAFE.height}} />
      {/* Auch für Bildmotive gesperrt (unterste Zone) */}
      <div style={{...blocked, left: 0, top: CANVAS.height - SAFE.graphicBottom, width: CANVAS.width, height: SAFE.graphicBottom}} />
      {/* TYPE_SAFE */}
      <div
        style={{
          position: 'absolute',
          left: TYPE_SAFE.x,
          top: TYPE_SAFE.y,
          width: TYPE_SAFE.width,
          height: TYPE_SAFE.height,
          outline: line,
          mixBlendMode: 'difference',
        }}
      />
      {/* Titelbild-Ausschnitt im Profilraster (3:4) */}
      <div style={{position: 'absolute', left: 0, top: SAFE.coverCrop, width: CANVAS.width, borderTop: line, mixBlendMode: 'difference'}} />
      <div style={{position: 'absolute', left: 0, top: CANVAS.height - SAFE.coverCrop, width: CANVAS.width, borderTop: line, mixBlendMode: 'difference'}} />
      <div style={{...label, left: TYPE_SAFE.x + 12, top: TYPE_SAFE.y + 10}}>TYPE_SAFE</div>
      <div style={{...label, left: 12, top: SAFE.coverCrop + 8}}>Titelbild 3:4</div>
      <div style={{...label, left: 12, top: CANVAS.height - SAFE.graphicBottom + 8}}>kein Motiv</div>
    </AbsoluteFill>
  );
};
