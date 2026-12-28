import {ALTSEITE, SchirmAlt, SchirmAltLang} from './videos/reels/altseite';
import React from 'react';
import {Composition, Folder, Still, staticFile} from 'remotion';
import {Cover} from './components/Cover';
import {CAFE, CANVAS, FILM2, HANDYFOTO, FILMED, GROSS, FAHRT, KURZ, LFOKUS, LLAEUFT, LLINSE, LPLATTE, LSCHALTER, LSUCHE, LNEU, LVOR, PUNKT, MREND, MWEB, MOTIONFILM, REEL, SCREENFILM} from './tokens/foav-motion-tokens';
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
import {FoavNfc, NfcCover} from './videos/FoavNfc';
import {InseratDesktop, LAPTOP, SchirmNeu, SeiteDesktop} from './videos/reels/seiten';
import type {NfcHook} from './videos/FoavNfc';
import {SEITE} from './videos/reels/morgenduft';
import {WEB_KARTEN} from './videos/reels/web-karten';
import {SCHIRM} from './videos/reels/schirme';
import {KARTE_MASS, TafelHandy, TafelKarten, TafelLaptop} from './videos/reels/tafel';
import {GrossZwischen, KamerafahrtZwischen, PunktZwischen, MotionRenderingZwischen, MotionWebsiteZwischen, NfcZwischen, RenderingZwischen, WebsiteZwischen} from './videos/reels/zwischen';
import {FoavWebsite, WebsiteCover} from './videos/FoavWebsite';
import type {WebsiteHook} from './videos/FoavWebsite';
import {FoavRendering, RenderingCover} from './videos/FoavRendering';
import type {WohnungHook} from './videos/FoavRendering';
import {Schalter} from './licht/Schalter';
import {Linse} from './licht/Linse';
import {Platte} from './licht/Platte';
import {Laeuft} from './licht/Laeuft';
import {Fokus} from './licht/Fokus';
import {Suche} from './licht/Suche';
import {Schalter2} from './licht/neu/Schalter2';
import {Laeuft2} from './licht/neu/Laeuft2';
import {Fokus2} from './licht/neu/Fokus2';
import {Suche2} from './licht/neu/Suche2';
import {Entsteht} from './licht/neu/Entsteht';
import {Sonne} from './licht/neu/Sonne';
import {Linien} from './licht/neu/Linien';
import {Klar} from './videos/Klar';
import {Eins} from './videos/Eins';
import {Satz} from './videos/Satz';
import {Kreis} from './videos/Kreis';
import {Zeig} from './videos/Zeig';
import {Raum} from './videos/Raum';
import {Zimmer} from './videos/Zimmer';
import {NACHT} from './videos/Nacht';
import {Gedreht, Stopp} from './videos/Stopp';
import {Tippen} from './licht/neu/Tippen';
import {Spiel} from './licht/neu/Spiel';
import {Linse2} from './licht/neu/Linse2';
import {Platte2} from './licht/neu/Platte2';
import {LichtProbe} from './licht/probe';
import {Punkt} from './videos/Punkt';
import {Kamerafahrt} from './videos/Kamerafahrt';
import {MotionRendering} from './videos/MotionRendering';
import {MotionWebsite} from './videos/MotionWebsite';
import {GrosserFilm} from './videos/GrosserFilm';
import {KurzFenster, KurzPlatte, KurzRuhetag, KurzStrich, KurzWand} from './videos/KurzReels';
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
      <Composition id="FoavGross" component={GrosserFilm} durationInFrames={GROSS.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
      <Composition id="FoavGross-Zwischen" component={GrossZwischen} durationInFrames={GROSS.frames * 3} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
      <Folder name="Motion">
        <Composition id="Linse" component={Linse} durationInFrames={LLINSE.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Platte" component={Platte} durationInFrames={LPLATTE.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Laeuft" component={Laeuft} durationInFrames={LLAEUFT.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Fokus" component={Fokus} durationInFrames={LFOKUS.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Suche" component={Suche} durationInFrames={LSUCHE.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Schalter2" component={Schalter2} durationInFrames={LNEU.schalter.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Laeuft2" component={Laeuft2} durationInFrames={LNEU.laeuft.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Fokus2" component={Fokus2} durationInFrames={LNEU.fokus.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Suche2" component={Suche2} durationInFrames={LNEU.suche.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Entsteht" component={Entsteht} durationInFrames={LVOR.entsteht.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Sonne" component={Sonne} durationInFrames={LVOR.sonne.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Raum" component={Raum} durationInFrames={LVOR.raum.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Zimmer" component={Zimmer} durationInFrames={LVOR.zimmer.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Stopp" component={Stopp} durationInFrames={LVOR.stopp.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Gedreht" component={Gedreht} durationInFrames={LVOR.gedreht.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        {NACHT.map(({id, C, frames}) => <Composition key={id} id={id} component={C} durationInFrames={frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />)}
        <Composition id="Zeig" component={Zeig} durationInFrames={LVOR.zeig.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Kreis" component={Kreis} durationInFrames={LVOR.kreis.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Satz" component={Satz} durationInFrames={LVOR.satz.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Eins" component={Eins} durationInFrames={LVOR.eins.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Klar" component={Klar} durationInFrames={LVOR.klar.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Linien" component={Linien} durationInFrames={LVOR.linien.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Tippen" component={Tippen} durationInFrames={LVOR.tippen.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Spiel" component={Spiel} durationInFrames={LVOR.spiel.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Linse2" component={Linse2} durationInFrames={LNEU.linse.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Platte2" component={Platte2} durationInFrames={LNEU.platte.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Schalter" component={Schalter} durationInFrames={LSCHALTER.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="LichtProbe" component={LichtProbe} durationInFrames={60} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Punkt" component={Punkt} durationInFrames={PUNKT.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Punkt-Zwischen" component={PunktZwischen} durationInFrames={PUNKT.frames * 3} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Kamerafahrt" component={Kamerafahrt} durationInFrames={FAHRT.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="Kamerafahrt-Zwischen" component={KamerafahrtZwischen} durationInFrames={FAHRT.frames * 3} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="MotionRendering" component={MotionRendering} durationInFrames={MREND.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="MotionRendering-Zwischen" component={MotionRenderingZwischen} durationInFrames={MREND.frames * 3} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="MotionWebsite" component={MotionWebsite} durationInFrames={MWEB.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="MotionWebsite-Zwischen" component={MotionWebsiteZwischen} durationInFrames={MWEB.frames * 3} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
      </Folder>
      <Folder name="Kurz">
        {(
          [
            ['Kurz-Fenster', KurzFenster, KURZ.fenster.frames],
            ['Kurz-Strich', KurzStrich, KURZ.strich.frames],
            ['Kurz-Ruhetag', KurzRuhetag, KURZ.riese.frames],
            ['Kurz-Platte', KurzPlatte, KURZ.platte.frames],
            ['Kurz-Wand', KurzWand, KURZ.wand.frames],
          ] as const
        ).map(([id, component, frames]) => (
          <Composition key={id} id={id} component={component} durationInFrames={frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        ))}
      </Folder>
      <Folder name="Gleicher-Ort">
        {WOHNUNG_VARIANTS.map(({id, hookVariant}) => (
          <Composition key={id} id={id} component={FoavRendering} durationInFrames={REEL.render.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} defaultProps={{hookVariant}} />
        ))}
        {/* Je Bild drei Zwischenbilder innerhalb der halben Belichtungszeit; `scripts/studio.mjs` rechnet daraus die Bewegungsunschärfe. */}
        <Composition id="FoavWohnung-Zwischen" component={RenderingZwischen} durationInFrames={REEL.render.frames * 3} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        {/* Geräte aus Blender: Bilder liegen in public/studio/web (nicht im Repository), erst mit studio/dreh.py rechnen. */}
        <Composition id="FoavWebsite-Gedreht" component={FoavWebsite} durationInFrames={REEL.web.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} defaultProps={{hookVariant: 'neugier' as const, gedreht: true}} />
        <Composition id="FoavWebsite-Zwischen" component={WebsiteZwischen} durationInFrames={REEL.web.frames * 3} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Composition id="FoavNfc-Zwischen" component={NfcZwischen} durationInFrames={REEL.nfc.frames * 3} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} />
        <Still id="FoavWohnung-Cover" component={RenderingCover} width={CANVAS.width} height={CANVAS.height} />
        {WEBSITE_VARIANTS.map(({id, hookVariant}) => (
          <Composition key={id} id={id} component={FoavWebsite} durationInFrames={REEL.web.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} defaultProps={{hookVariant}} />
        ))}
        {NFC_VARIANTS.map(({id, hookVariant}) => (
          <Composition key={id} id={id} component={FoavNfc} durationInFrames={REEL.nfc.frames} fps={CANVAS.fps} width={CANVAS.width} height={CANVAS.height} defaultProps={{hookVariant}} />
        ))}
        {/* Nur der Bildschirminhalt des Website-Reels, für die Geräte aus Blender. */}
        <Composition id="Tafel-Laptop" component={TafelLaptop} durationInFrames={REEL.web.frames} fps={CANVAS.fps} width={SEITE.w * SEITE.faktor} height={SEITE.h * SEITE.faktor} />
        <Composition id="Tafel-Karten" component={TafelKarten} durationInFrames={WEB_KARTEN.length} fps={CANVAS.fps} width={KARTE_MASS.w * KARTE_MASS.faktor} height={KARTE_MASS.h * KARTE_MASS.faktor} />
        <Composition id="Tafel-Handy" component={TafelHandy} durationInFrames={REEL.web.frames} fps={CANVAS.fps} width={SCHIRM.w * SCHIRM.faktor} height={SCHIRM.h * SCHIRM.faktor} />
        <Still id="Schirm-Alt" component={SchirmAlt} width={ALTSEITE.w} height={ALTSEITE.h} />
        <Still id="Schirm-AltLang" component={SchirmAltLang} width={ALTSEITE.w} height={ALTSEITE.lang} />
        <Still id="Schirm-Neu" component={SchirmNeu} width={390} height={844} />
        <Still id="Schirm-Desktop" component={SeiteDesktop} width={LAPTOP.w} height={LAPTOP.h} />
        <Still id="Schirm-Inserat" component={InseratDesktop} width={LAPTOP.w} height={LAPTOP.h} />
        <Still id="FoavWebsite-Cover" component={WebsiteCover} width={CANVAS.width} height={CANVAS.height} />
        <Still id="FoavNfc-Cover" component={NfcCover} width={CANVAS.width} height={CANVAS.height} />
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
