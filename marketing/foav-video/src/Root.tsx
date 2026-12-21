import React from 'react';
import {Composition, Folder, Still, staticFile} from 'remotion';
import {Cover} from './components/Cover';
import {CANVAS, FILM2, FILMED, MOTIONFILM, SCREENFILM, WOHNUNG} from './tokens/foav-motion-tokens';
import {BildschirmFilm, calculateBildschirmFilmMetadata} from './videos/BildschirmFilm';
import {T as BILDSCHIRMFILM_T} from './videos/bildschirmfilm-plan';
import {Demo} from './videos/Demo';
import {GefilmterBildschirm, GefilmterBildschirmCover} from './videos/GefilmterBildschirm';
import {STAKKATO_FRAMES, Stakkato, calculateStakkatoMetadata} from './videos/Stakkato';
import type {HookVariant} from './videos/Stakkato';
import {FoavMotionFilm} from './videos/FoavMotionFilm';
import {FoavMotionFilm2} from './videos/FoavMotionFilm2';
import {FoavWohnung, calculateWohnungMetadata} from './videos/FoavWohnung';
import type {WohnungHook} from './videos/FoavWohnung';
import {BAUSTEINE_FRAMES, Bausteine} from './videos/motionfilm/Bausteine';

const BILDSCHIRMFILM_FRAMES = BILDSCHIRMFILM_T.end;

/** Serie "Ein Satz.": drei Hook-Varianten, je mit Titelbild. */
const STAKKATO_VARIANTS: readonly {readonly id: string; readonly hookVariant: HookVariant}[] = [
  {id: 'Stakkato-Neugier', hookVariant: 'neugier'},
  {id: 'Stakkato-These', hookVariant: 'these'},
];

/** Serie "Gleicher Ort.": die Wohnung, drei Hook-Varianten (Frame 6–90), ein Titelbild. */
const WOHNUNG_VARIANTS: readonly {readonly id: string; readonly hookVariant: WohnungHook}[] = [
  {id: 'FoavWohnung', hookVariant: 'neugier'},
  {id: 'FoavWohnung-These', hookVariant: 'these'},
  {id: 'FoavWohnung-Frage', hookVariant: 'frage'},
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
              defaultProps={{serie: 'ein-satz', title: ['website?']}}
            />
          </React.Fragment>
        ))}
      </Folder>
      <Folder name="Gleicher-Ort">
        {WOHNUNG_VARIANTS.map(({id, hookVariant}) => (
          <Composition
            key={id}
            id={id}
            component={FoavWohnung}
            durationInFrames={WOHNUNG.frames}
            fps={CANVAS.fps}
            width={CANVAS.width}
            height={CANVAS.height}
            defaultProps={{hookVariant}}
            calculateMetadata={calculateWohnungMetadata}
          />
        ))}
        <Still
          id="FoavWohnung-Cover"
          component={Cover}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{serie: 'gleicher-ort', title: ['Gleiche Wohnung.', 'Nichts umgebaut.'], photo: staticFile(WOHNUNG.photos.before)}}
        />
      </Folder>
      <Folder name="Was-waere-wenn">
        <Composition
          id="BildschirmFilm"
          component={BildschirmFilm}
          durationInFrames={BILDSCHIRMFILM_FRAMES}
          fps={CANVAS.fps}
          width={SCREENFILM.width}
          height={SCREENFILM.height}
          defaultProps={{}}
          calculateMetadata={calculateBildschirmFilmMetadata}
        />
        <Composition
          id="GefilmterBildschirm-Neugier"
          component={GefilmterBildschirm}
          durationInFrames={FILMED.frames}
          fps={CANVAS.fps}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{hookVariant: 'neugier' as const}}
        />
        {/* Kein <Still>: Dort endet die Zeitleiste bei Bild 0, und <Freeze> im Titelbild käme nie bei seinem Bild an. */}
        <Composition
          id="GefilmterBildschirm-Neugier-Cover"
          component={GefilmterBildschirmCover}
          durationInFrames={FILMED.frames}
          fps={CANVAS.fps}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{hookVariant: 'neugier' as const}}
        />
      </Folder>
      <Folder name="Motion-Film">
        <Composition id="FoavMotionFilm2" component={FoavMotionFilm2} durationInFrames={FILM2.frames} fps={CANVAS.fps} width={FILM2.width} height={FILM2.height} />
        <Composition id="FoavMotionFilm" component={FoavMotionFilm} durationInFrames={MOTIONFILM.frames} fps={CANVAS.fps} width={MOTIONFILM.width} height={MOTIONFILM.height} />
        <Composition
          id="FoavMotionFilm-Bausteine"
          component={Bausteine}
          durationInFrames={BAUSTEINE_FRAMES}
          fps={CANVAS.fps}
          width={MOTIONFILM.width}
          height={MOTIONFILM.height}
        />
      </Folder>
    </>
  );
};
