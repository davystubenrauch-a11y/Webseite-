import React from 'react';
import {Composition, Folder, Still, staticFile} from 'remotion';
import {Cover} from './components/Cover';
import {CAFE, CANVAS, FILM2, HANDYFOTO, FILMED, MOTIONFILM, REEL, SCREENFILM, WOHNUNG} from './tokens/foav-motion-tokens';
import {BildschirmFilm, calculateBildschirmFilmMetadata} from './videos/BildschirmFilm';
import {T as BILDSCHIRMFILM_T} from './videos/bildschirmfilm-plan';
import {Demo} from './videos/Demo';
import {GefilmterBildschirm, GefilmterBildschirmCover} from './videos/GefilmterBildschirm';
import {STAKKATO_FRAMES, Stakkato, calculateStakkatoMetadata} from './videos/Stakkato';
import type {HookVariant} from './videos/Stakkato';
import {FoavMotionFilm} from './videos/FoavMotionFilm';
import {FoavMotionFilm2} from './videos/FoavMotionFilm2';
import {Cafe} from './videos/FoavCafe';
import type {CafeHook} from './videos/FoavCafe';
import {FoavHandyfoto, calculateHandyfotoMetadata} from './videos/FoavHandyfoto';
import type {HandyfotoHook} from './videos/FoavHandyfoto';
import {FoavNfc} from './videos/FoavNfc';
import type {NfcHook} from './videos/FoavNfc';
import {FoavWebsite} from './videos/FoavWebsite';
import type {WebsiteHook} from './videos/FoavWebsite';
import {Wohnung} from './videos/FoavWohnung';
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

/** Aus einem Handyfoto wird ein Werbevideo. */
const WEBSITE_VARIANTS: readonly {readonly id: string; readonly hookVariant: WebsiteHook}[] = [
  {id: 'FoavWebsite', hookVariant: 'neugier'},
  {id: 'FoavWebsite-These', hookVariant: 'these'},
  {id: 'FoavWebsite-Frage', hookVariant: 'frage'},
];

const NFC_VARIANTS: readonly {readonly id: string; readonly hookVariant: NfcHook}[] = [
  {id: 'FoavNfc', hookVariant: 'neugier'},
  {id: 'FoavNfc-These', hookVariant: 'these'},
  {id: 'FoavNfc-Frage', hookVariant: 'frage'},
];

const HANDYFOTO_VARIANTS: readonly {readonly id: string; readonly hookVariant: HandyfotoHook}[] = [
  {id: 'FoavHandyfoto', hookVariant: 'neugier'},
  {id: 'FoavHandyfoto-These', hookVariant: 'these'},
  {id: 'FoavHandyfoto-Ehrlich', hookVariant: 'ehrlich'},
];

/** Serie "Gleicher Ort.": das Café vor und nach dem Umbau. */
const CAFE_VARIANTS: readonly {readonly id: string; readonly hookVariant: CafeHook}[] = [
  {id: 'FoavCafe', hookVariant: 'neugier'},
  {id: 'FoavCafe-These', hookVariant: 'these'},
  {id: 'FoavCafe-Erst', hookVariant: 'erst'},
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
            component={Wohnung.Komposition}
            durationInFrames={WOHNUNG.frames}
            fps={CANVAS.fps}
            width={CANVAS.width}
            height={CANVAS.height}
            defaultProps={{hookVariant}}
            calculateMetadata={Wohnung.calculateMetadata}
          />
        ))}
        <Still
          id="FoavWohnung-Cover"
          component={Cover}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{serie: 'gleicher-ort', title: ['Gleiche Wohnung.', 'Nichts umgebaut.'], photo: staticFile(WOHNUNG.photos.before)}}
        />
        {WEBSITE_VARIANTS.map(({id, hookVariant}) => (
          <Composition key={id} id={id} component={FoavWebsite} durationInFrames={REEL.website.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} defaultProps={{hookVariant}} />
        ))}
        {NFC_VARIANTS.map(({id, hookVariant}) => (
          <Composition key={id} id={id} component={FoavNfc} durationInFrames={REEL.nfc.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} defaultProps={{hookVariant}} />
        ))}
        <Still id="FoavWebsite-Cover" component={Cover} width={CANVAS.width} height={CANVAS.height} defaultProps={{serie: 'gleicher-ort', title: ['Dein Gast', 'war da.'], photo: staticFile('photos/cafe-nachher.png')}} />
        <Still id="FoavNfc-Cover" component={Cover} width={CANVAS.width} height={CANVAS.height} defaultProps={{serie: 'gleicher-ort', title: ['Google weiß', 'nichts davon.'], photo: staticFile('photos/nfc-1-gross.jpg')}} />
        {HANDYFOTO_VARIANTS.map(({id, hookVariant}) => (
          <Composition
            key={id}
            id={id}
            component={FoavHandyfoto}
            durationInFrames={HANDYFOTO.frames}
            fps={CANVAS.fps}
            width={CANVAS.width}
            height={CANVAS.height}
            defaultProps={{hookVariant}}
            calculateMetadata={calculateHandyfotoMetadata}
          />
        ))}
        <Still
          id="FoavHandyfoto-Cover"
          component={Cover}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{serie: 'gleicher-ort', title: ['Was wird aus', 'einem Handyfoto?'], photo: staticFile(HANDYFOTO.photo), crop: HANDYFOTO.coverCrop}}
        />
        {CAFE_VARIANTS.map(({id, hookVariant}) => (
          <Composition
            key={id}
            id={id}
            component={Cafe.Komposition}
            durationInFrames={CAFE.frames}
            fps={CANVAS.fps}
            width={CANVAS.width}
            height={CANVAS.height}
            defaultProps={{hookVariant}}
            calculateMetadata={Cafe.calculateMetadata}
          />
        ))}
        <Still
          id="FoavCafe-Cover"
          component={Cover}
          width={CANVAS.width}
          height={CANVAS.height}
          defaultProps={{serie: 'gleicher-ort', title: ['Gleiches Café.', 'Neu gedacht.'], photo: staticFile(CAFE.photos.before)}}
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
