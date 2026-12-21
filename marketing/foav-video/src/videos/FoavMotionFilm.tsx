import {CameraMotionBlur} from '@remotion/motion-blur';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../components/Grain';
import {Phone3D, phoneScreen, phoneSize} from '../components/Phone3D';
import {Stage} from '../components/Stage';
import {useFontReady} from '../components/font';
import {CAMERA, COLOR, EASE, MOTIONFILM, SCREENS, TYPE, springIn} from '../tokens/foav-motion-tokens';
import {DiagnoseListe, FlyingCards, FoavLogo, INFO_CARD_HEIGHT, InfoCard, Words, ramp, wordsFrom} from './motionfilm/parts';
import {AlteSeite, BewertungsScreen, HEADLINE_CHARS, NeueSeite} from './motionfilm/screens';

/**
 * FoavMotionFilm: Motion-Film im Stil eines Produkt-Launch-Videos, 1920×1200, 60 fps, 1200 Frames.
 * Läuft später im Vollbild auf einem Laptop und wird abgefilmt. Alle Zeiten: MOTIONFILM.t (Vorgabe der Gründer).
 * Teil 1 dunkel (0–480), harter Schnitt, Teil 2 hell (480–1200). Innerhalb der Teile gibt es keinen Schnitt:
 * Jede Szene geht durch eine Bewegung des Handys in die nächste über.
 */

const M = MOTIONFILM;
const T = M.t;
const W = M.width;
const H = M.height;
const SIZE = phoneSize();
const SCREEN = phoneScreen();
const LEFT = (W - SIZE.width) / 2;
const TOP = (H - SIZE.height) / 2;

/** Stelle im Bildschirm (logische px von oben) als px im Gerät. */
const inPhone = (logicalY: number) => SCREEN.inset + logicalY * SCREEN.factor;

type Point = {readonly x: number; readonly y: number};

/** Kamera als 2D-Fahrt über das fertige Bild: Der Punkt `focus` landet bei `at`, alles wächst um `scale`. */
const cameraStyle = (focus: Point, at: Point, scale: number): React.CSSProperties => ({
  transformOrigin: '0 0',
  transform: `translate(${at.x - scale * focus.x}px, ${at.y - scale * focus.y}px) scale(${scale})`,
});

const lineStyle: React.CSSProperties = {fontFamily: TYPE.family, ...M.type.line, textAlign: 'center'};

/** 20–104: "Dein Gast sucht dich." */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = ramp(frame, T.guest, T.phoneIn, 1, 1 + M.drift, EASE.drift);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', scale: drift}}>
      <Words words={[...wordsFrom('Dein Gast', T.guest), ...wordsFrom('sucht dich.', T.searches)]} out={T.openingOut} style={{...lineStyle, color: COLOR.textOnDark}} />
    </AbsoluteFill>
  );
};

/** 100–320: Das Handy steigt auf, die Kamera fährt in den Bildschirm, die Liste läuft hoch, das Handy kippt weg. */
const AltesHandy: React.FC = () => {
  const frame = useCurrentFrame();
  const rise = springIn(frame, T.phoneIn, 'device');
  const zoom = springIn(frame, T.zoomIn, 'camera');
  const away = ramp(frame, T.tiltAway, T.question, 0, 1, EASE.in);
  const idle = ramp(frame, T.phoneIn, T.tiltAway, 0, 1, EASE.drift);

  const y = H * (M.rise.fromY + (M.rise.toY - M.rise.fromY) * rise);
  const rotateX = M.rise.fromRotateX + (M.rise.toRotateX - M.rise.fromRotateX) * rise;
  const rotateY = M.rise.driftRotateY * (1 - idle) + M.away.rotateY * away;

  const scale = 1 + (M.zoom.scale - 1) * zoom + M.drift * idle;
  const focus = {x: W / 2, y: TOP + y + inPhone(M.zoom.focusLogicalY)};
  const at = {x: W / 2, y: focus.y + (H * M.zoom.atY - focus.y) * zoom};

  return (
    <AbsoluteFill style={cameraStyle(focus, at, scale)}>
      <AbsoluteFill style={{perspective: CAMERA.perspective}}>
        <Phone3D
          stage="dark"
          rotateX={rotateX}
          rotateY={rotateY}
          translate={{x: M.away.shiftX * away, y}}
          blur={M.away.blur * away}
          opacity={1 - away}
          shadow={1 - zoom}
          style={{left: LEFT, top: TOP}}
        >
          <AlteSeite />
          <DiagnoseListe />
        </Phone3D>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 320–442: Frage in zwei Schritten. Die erste Hälfte rückt klein nach oben, die zweite kommt an ihre Stelle. */
const Frage: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = ramp(frame, T.question, T.logoDark, 1, 1 + M.drift, EASE.drift);
  const stack = ramp(frame, T.stack.from, T.stack.to, 0, 1, EASE.inOut);
  const above = M.type.above;
  return (
    <AbsoluteFill style={{scale: drift, color: COLOR.textOnDark}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', translate: `0px ${-above.lift * stack}px`, scale: 1 + (above.scale - 1) * stack, opacity: 1 + (above.opacity - 1) * stack}}>
        <Words words={wordsFrom('Was wäre, wenn', T.question)} out={T.questionOut} style={lineStyle} />
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', translate: `0px ${above.lift * 0.32}px`}}>
        <Words words={wordsFrom('der erste Blick stimmt?', T.question2)} out={T.questionOut} style={lineStyle} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 440–480: Logo auf Dunkel. */
const LogoDunkel: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = ramp(frame, T.logoDark, T.cut, 1, 1 + M.drift, EASE.drift);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', scale: drift}}>
      <FoavLogo start={T.logoDark} wordStart={T.wordDark} color={COLOR.textOnDark} />
    </AbsoluteFill>
  );
};

const F = M.flight;
const IC = M.infoCard;
/** Drehpunkt des Handys in Teil 2: die Überschrift der neuen Seite. */
const ORIGIN_Y = inPhone(SCREENS.fresh.headlineCenter);

/** Wo die Oberkante des Handys im Bild liegt (px von oben), für die Karte, die sich dort herausschiebt. */
const topEdge = (rotateX: number, translateY: number, scale: number) => {
  const centerY = TOP + SIZE.height / 2 + translateY;
  const originY = centerY + (ORIGIN_Y - SIZE.height / 2) * scale;
  const rad = (rotateX * Math.PI) / 180;
  const y = -ORIGIN_Y * scale * Math.cos(rad);
  const z = -ORIGIN_Y * scale * Math.sin(rad);
  const f = CAMERA.perspective / (CAMERA.perspective - z);
  return H / 2 + (originY + y - H / 2) * f;
};

/** 480–1130: ein Handy, eine durchgehende Bewegung. */
const HellerTeil: React.FC = () => {
  const frame = useCurrentFrame();

  const arrive = springIn(frame, T.cut, 'device');
  const idle = ramp(frame, T.cut, T.flight, 0, 1, EASE.drift);
  const toFlight = ramp(frame, T.flight, T.flightDown, 0, 1, EASE.inOut);
  const fromFlight = ramp(frame, T.sink, T.sinkDone, 0, 1, EASE.inOut);
  const flight = toFlight * (1 - fromFlight);
  const glide = ramp(frame, T.flight, T.sinkDone, -1, 1, EASE.drift);
  const sinkDrift = ramp(frame, T.sinkDone, T.flip, 0, 1, EASE.drift);
  const flipIn = ramp(frame, T.flip, T.flipMid, 0, 1, EASE.in);
  const flipOut = ramp(frame, T.flipMid, T.flipDone, 0, 1, EASE.out);
  const toReview = ramp(frame, T.flip, T.flipDone, 0, 1, EASE.inOut);
  const reviewDrift = ramp(frame, T.flipDone, T.leave, 0, 1, EASE.drift);
  const leave = ramp(frame, T.leave, T.end, 0, 1, EASE.in);

  // Handy
  const rotateX =
    M.arrive.rotateX * (1 - arrive) +
    F.rotateX * toFlight -
    (F.rotateX - M.sink.rotateX) * fromFlight -
    (M.sink.rotateX - M.sink.rotateXTo) * sinkDrift -
    M.sink.rotateXTo * toReview +
    M.review.rotateXDrift * reviewDrift;
  // Über die Kante: bis 90° weg, auf dem Bild der Kante wechselt der Inhalt, von der anderen Seite zurück.
  const flip = frame < T.flipMid ? 90 * flipIn : -90 * (1 - flipOut);
  const rotateY = M.arrive.rotateY * (1 - arrive) + 5 * idle * (1 - toFlight) + flip + 3 * reviewDrift;
  const rotateZ = F.rotateZ * flight;
  const scale = M.arrive.scale + (1 - M.arrive.scale) * arrive + (M.review.scale - 1) * toReview;
  const translateY = H * (M.sink.y * fromFlight + (M.review.y - M.sink.y) * toReview + M.leaveY * leave);

  // Karte aus der Oberkante
  const edge = topEdge(rotateX, translateY, scale);
  const cardIn = springIn(frame, T.card, 'card');
  const cardBack = ramp(frame, T.flip, T.flip + IC.retract, 0, 1, EASE.in);
  const cardOut = cardIn * (1 - cardBack);
  const slot = edge + IC.slot;
  const cardTop = slot + IC.behind - cardOut * INFO_CARD_HEIGHT;

  // Kamera
  const cardZoom = springIn(frame, T.cardZoom, 'camera') * (1 - ramp(frame, T.flip, T.flipMid, 0, 1, EASE.inOut));
  const camScale = 1 + M.drift * idle * (1 - toFlight) + (F.cameraScale - 1) * flight + (IC.cameraScale - 1) * cardZoom + M.drift * reviewDrift;
  const headlineY = TOP + ORIGIN_Y + translateY;
  const cardCenter = edge + IC.slot + IC.behind - INFO_CARD_HEIGHT / 2;
  const focus = {
    x: W / 2 + F.glide * glide * flight,
    y: H / 2 + (headlineY - H / 2) * flight + (cardCenter - H / 2) * cardZoom,
  };
  const at = {
    x: W / 2,
    y: H / 2 + (H * F.atY - H / 2) * flight + (H * IC.atY - H / 2) * cardZoom,
  };

  // Bildschirminhalt
  const chars = Math.max(0, Math.min(HEADLINE_CHARS, Math.floor((frame - T.typing) / T.typingPerChar)));
  const reviewing = frame >= T.flipMid;

  const scene = (
    <AbsoluteFill style={cameraStyle(focus, at, camScale)}>
      <FlyingCards plane="back" />
      {cardOut > 0 ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: slot, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: (W - IC.width) / 2, top: cardTop}}>
            <InfoCard />
          </div>
        </div>
      ) : null}
      <AbsoluteFill style={{perspective: CAMERA.perspective}}>
        <Phone3D
          stage="light"
          rotateX={rotateX}
          rotateY={rotateY}
          rotateZ={rotateZ}
          scale={scale}
          translate={{x: 0, y: translateY}}
          origin={`50% ${ORIGIN_Y}px`}
          shadow={(1 - flight) * (1 - toReview)}
          style={{left: LEFT, top: TOP}}
        >
          {reviewing ? (
            <BewertungsScreen stars={[0, 1, 2, 3, 4].map((i) => springIn(frame, T.stars + i * T.starStep, 'micro'))} />
          ) : (
            <NeueSeite chars={chars} caret={frame >= T.typing - 8 && frame < T.button + 10} button={springIn(frame, T.button, 'card')} hours={springIn(frame, T.hours, 'card')} />
          )}
        </Phone3D>
      </AbsoluteFill>
      <FlyingCards plane="front" />
    </AbsoluteFill>
  );

  const blurred = (frame >= T.flight && frame < T.sinkDone) || (frame >= T.flip && frame < T.flipDone);
  // Tiefe im Flug: Oben und unten liegt eine unscharfe Kopie des Bildes, zur Mitte hin läuft sie aus.
  // (Kein backdrop-filter: Der spiegelt in Chrome Bildteile von außerhalb des Streifens herein.)
  const band = F.tiltBand * 100;
  const mask = `linear-gradient(to bottom, black 0%, transparent ${band}%, transparent ${100 - band}%, black 100%)`;
  const picture = (
    <>
      {scene}
      {flight > 0 ? (
        <AbsoluteFill style={{opacity: flight, maskImage: mask, WebkitMaskImage: mask}}>
          <AbsoluteFill style={{filter: `blur(${F.tiltBlur}px)`}}>{scene}</AbsoluteFill>
        </AbsoluteFill>
      ) : null}
    </>
  );

  return blurred ? (
    <CameraMotionBlur samples={CAMERA.blur.samples} shutterAngle={CAMERA.blur.shutterAngle}>
      {picture}
    </CameraMotionBlur>
  ) : (
    picture
  );
};

/** 1130–1200: Logo, Name und Leistungen. Steht bis zum Ende. */
const Schluss: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = ramp(frame, T.end, M.frames, 1, 1 + M.drift, EASE.drift);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', scale: drift}}>
      <FoavLogo start={T.end} wordStart={T.wordEnd} color={COLOR.obsidian} />
      <Words
        words={wordsFrom('Websites · Werbevideos · Renderings · NFC-Platten', T.servicesEnd, T.servicesStagger)}
        style={{fontFamily: TYPE.family, ...TYPE.label, color: COLOR.mutedGray, marginTop: M.logo.servicesGap}}
      />
    </AbsoluteFill>
  );
};

export const FoavMotionFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const dark = frame < T.cut;
  // Frame 0–20 ist leeres Obsidian (dort steht der Film pausiert). Danach kommt der Lichtfleck der Bühne dazu.
  const stageIn = ramp(frame, T.empty, T.searches, 0, 1, EASE.out);

  return (
    <AbsoluteFill style={{backgroundColor: dark ? COLOR.obsidian : COLOR.studioWhite}}>
      {dark ? (
        <AbsoluteFill style={{opacity: stageIn}}>
          <Stage variant="dark" travelFrames={T.cut} />
        </AbsoluteFill>
      ) : (
        <Stage variant="light" travelStart={T.cut} travelFrames={M.frames - T.cut} />
      )}
      {ready ? (
        <>
          {frame >= T.guest && frame < T.phoneIn + 4 ? <Opening /> : null}
          {frame >= T.phoneIn && frame < T.question ? <AltesHandy /> : null}
          {frame >= T.question && frame < T.logoDark + 2 ? <Frage /> : null}
          {frame >= T.logoDark && frame < T.cut ? <LogoDunkel /> : null}
          {frame >= T.cut && frame < T.end ? <HellerTeil /> : null}
          {frame >= T.end ? <Schluss /> : null}
          {frame >= T.empty ? (
            <div style={{position: 'absolute', left: M.margin, bottom: M.margin, fontFamily: TYPE.family, ...TYPE.label, color: COLOR.mutedGray}}>{M.labelText}</div>
          ) : null}
        </>
      ) : null}
      <Grain />
    </AbsoluteFill>
  );
};
