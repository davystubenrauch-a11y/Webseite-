import React from 'react';
import {Freeze, useCurrentFrame} from 'remotion';
import {FoavNfc} from '../FoavNfc';
import {FoavRendering} from '../FoavRendering';
import {Punkt} from '../Punkt';
import {Kamerafahrt} from '../Kamerafahrt';
import {MotionRendering} from '../MotionRendering';
import {MotionWebsite} from '../MotionWebsite';
import {GrosserFilm} from '../GrosserFilm';
import {FoavWebsite} from '../FoavWebsite';

/** Frame n zeigt Bild floor(n / 3) plus 1/8, 2/8 oder 3/8 Bild: eine Blende von 180 Grad in vier Schritten (der erste ist das Bild selbst). */
const Zwischen: React.FC<{readonly children: React.ReactNode}> = ({children}) => {
  const n = useCurrentFrame();
  return <Freeze frame={Math.floor(n / 3) + ((n % 3) + 1) / 8}>{children}</Freeze>;
};
export const WebsiteZwischen: React.FC = () => (
  <Zwischen>
    <FoavWebsite hookVariant="neugier" />
  </Zwischen>
);
export const RenderingZwischen: React.FC = () => (
  <Zwischen>
    <FoavRendering hookVariant="neugier" />
  </Zwischen>
);
export const NfcZwischen: React.FC = () => (
  <Zwischen>
    <FoavNfc hookVariant="neugier" />
  </Zwischen>
);
export const GrossZwischen: React.FC = () => (
  <Zwischen>
    <GrosserFilm />
  </Zwischen>
);
export const MotionWebsiteZwischen: React.FC = () => (
  <Zwischen>
    <MotionWebsite />
  </Zwischen>
);
export const MotionRenderingZwischen: React.FC = () => (
  <Zwischen>
    <MotionRendering />
  </Zwischen>
);
export const KamerafahrtZwischen: React.FC = () => (
  <Zwischen>
    <Kamerafahrt />
  </Zwischen>
);
export const PunktZwischen: React.FC = () => (
  <Zwischen>
    <Punkt />
  </Zwischen>
);
