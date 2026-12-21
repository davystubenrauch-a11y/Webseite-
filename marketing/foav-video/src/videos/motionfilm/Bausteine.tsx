import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../../components/Grain';
import {Phone3D, phoneSize} from '../../components/Phone3D';
import {Stage} from '../../components/Stage';
import {useFontReady} from '../../components/font';
import {CAMERA, COLOR, MOTIONFILM, TYPE} from '../../tokens/foav-motion-tokens';
import {AlteSeite, BewertungsScreen, NeueSeite} from './screens';

/**
 * Abnahme Schritt 1: das Handy mit je einem der drei Bildschirme.
 * Frame 0 alte Seite, 1 neue Seite, 2 Bewertung, 3 Gerät von der Seite (Dicke der Kante).
 */
const VIEWS = [
  {name: 'AlteSeite', stage: 'dark', rotateX: 8, rotateY: -20},
  {name: 'NeueSeite', stage: 'light', rotateX: 6, rotateY: 18},
  {name: 'Bewertungs-Bildschirm', stage: 'light', rotateX: 6, rotateY: -18},
  {name: 'Phone3D von der Seite', stage: 'light', rotateX: 12, rotateY: 62},
] as const;

export const BAUSTEINE_FRAMES = VIEWS.length;

export const Bausteine: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const view = VIEWS[Math.min(VIEWS.length - 1, frame)];
  const size = phoneSize();
  const scale = 1.24;

  return (
    <Stage variant={view.stage} spot={{x: 50, y: 40}}>
      {ready ? (
        <AbsoluteFill style={{perspective: CAMERA.perspective}}>
          <Phone3D
            stage={view.stage}
            rotateX={view.rotateX}
            rotateY={view.rotateY}
            scale={scale}
            style={{left: (MOTIONFILM.width - size.width) / 2, top: (MOTIONFILM.height - size.height) / 2 - 20}}
          >
            {frame === 0 ? <AlteSeite /> : null}
            {frame === 1 || frame >= 3 ? <NeueSeite /> : null}
            {frame === 2 ? <BewertungsScreen stars={[1, 1, 1, 0, 0]} /> : null}
          </Phone3D>
        </AbsoluteFill>
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: MOTIONFILM.margin,
          bottom: MOTIONFILM.margin,
          fontFamily: TYPE.family,
          ...TYPE.label,
          color: view.stage === 'dark' ? COLOR.mutedGray : COLOR.mutedGray,
        }}
      >
        {view.name}
      </div>
      <Grain />
    </Stage>
  );
};
