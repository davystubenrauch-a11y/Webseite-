import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {Cover} from './components/Cover';
import {CANVAS} from './tokens/foav-motion-tokens';
import {Demo} from './videos/Demo';
import {STAKKATO_FRAMES, Stakkato, calculateStakkatoMetadata} from './videos/Stakkato';
import type {HookVariant} from './videos/Stakkato';

/** Serie "Ein Satz.": drei Hook-Varianten, je mit Titelbild. */
const STAKKATO_VARIANTS: readonly {readonly id: string; readonly hookVariant: HookVariant}[] = [
  {id: 'Stakkato-These', hookVariant: 'these'},
  {id: 'Stakkato-Neugier', hookVariant: 'neugier'},
  {id: 'Stakkato-Ehrlich', hookVariant: 'ehrlich'},
];

/**
 * Jede Komposition: 1080×1920, 60 fps. Titelbilder heißen "<Id>-Cover",
 * damit `npm run cover -- <Id>` sie findet.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Setup">
        <Composition
          id="Demo"
          component={Demo}
          durationInFrames={300}
          fps={CANVAS.fps}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{showGuides: false}}
        />
        <Still
          id="Demo-Cover"
          component={Cover}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{serie: 'ein-satz', title: ['bausteine']}}
        />
      </Folder>
      <Folder name="Ein-Satz">
        {STAKKATO_VARIANTS.map(({id, hookVariant}) => (
          <React.Fragment key={id}>
            <Composition
              id={id}
              component={Stakkato}
              durationInFrames={STAKKATO_FRAMES}
              fps={CANVAS.fps}
              width={CANVAS.width}
              height={CANVAS.height}
              defaultProps={{hookVariant}}
              calculateMetadata={calculateStakkatoMetadata}
            />
            <Still
              id={`${id}-Cover`}
              component={Cover}
              width={CANVAS.width}
              height={CANVAS.height}
              defaultProps={{serie: 'ein-satz', title: ['flyer.']}}
            />
          </React.Fragment>
        ))}
      </Folder>
    </>
  );
};
