import React from 'react';
import {Img, staticFile} from 'remotion';
import {COLOR, PHONE3D, SCREENS, TYPE, withAlpha} from '../../tokens/foav-motion-tokens';

/**
 * Die drei Handy-Bildschirme des Motion-Films, alle für das erfundene "Café Morgenduft".
 * Echte React-Oberflächen in logischen px (390×844), monochrom; Farbe kommt nur aus den Fotos.
 * Die Komponenten lesen keine Zeit: Was sich bewegt, kommt als Prop von der Szene.
 */

const fill: React.CSSProperties = {
  position: 'absolute',
  left: 0,
  top: 0,
  width: PHONE3D.logical.width,
  height: PHONE3D.logical.height,
  fontFamily: TYPE.family,
  overflow: 'hidden',
};

const OLD = SCREENS.old;

const Box: React.FC<{readonly checked?: boolean}> = ({checked}) => (
  <span
    style={{
      display: 'inline-block',
      width: 8,
      height: 8,
      marginRight: 4,
      verticalAlign: '-1px',
      border: `1px solid ${COLOR.textOnDark}`,
      backgroundColor: checked ? COLOR.textOnDark : 'transparent',
    }}
  />
);

/** a) Die alte Seite: winzige Schrift, enge Zeilen, Link auf ein PDF, Cookie-Banner über dem halben Bildschirm. */
export const AlteSeite: React.FC = () => {
  const text: React.CSSProperties = {fontSize: OLD.fontSize, lineHeight: OLD.lineHeight, color: COLOR.obsidian, margin: '0 0 5px'};
  const link: React.CSSProperties = {textDecoration: 'underline'};
  return (
    <div style={{...fill, backgroundColor: COLOR.studioWhite}}>
      <div style={{position: 'absolute', left: 14, right: 14, top: SCREENS.top}}>
        <div style={{fontSize: OLD.titleSize, fontWeight: 700, color: COLOR.obsidian, letterSpacing: '0.01em'}}>Café Morgenduft</div>
        <div style={{fontSize: OLD.navSize, color: COLOR.obsidian, margin: '3px 0 6px', paddingBottom: 4, borderBottom: `1px solid ${COLOR.mutedGray}`}}>
          <span style={link}>Startseite</span> | <span style={link}>Über uns</span> | <span style={link}>Speisekarte</span> | <span style={link}>Galerie</span> |{' '}
          <span style={link}>Gästebuch</span> | <span style={link}>Anfahrt</span> | <span style={link}>Kontakt</span> | <span style={link}>Impressum</span>
        </div>
        <Img
          src={staticFile('photos/cafe-vorher.png')}
          style={{float: 'left', width: OLD.photo.width, height: OLD.photo.height, objectFit: 'cover', objectPosition: '50% 58%', margin: '2px 8px 4px 0', border: `1px solid ${COLOR.mutedGray}`}}
        />
        <p style={text}>
          Herzlich willkommen auf der Internetseite vom Café Morgenduft! Wir freuen uns sehr, dass Sie den Weg zu uns gefunden haben. Auf den folgenden Seiten möchten wir Ihnen unser Café
          etwas näher vorstellen und wünschen Ihnen viel Spaß beim Stöbern.
        </p>
        <p style={text}>
          Bei uns bekommen Sie Kaffee, Kuchen, belegte Semmeln und vieles mehr. Unsere aktuelle Speisekarte können Sie sich hier herunterladen: <span style={link}>Speisekarte.pdf</span>
        </p>
        <p style={text}>
          Für Reservierungen rufen Sie uns bitte während der Geschäftszeiten an. Bitte beachten Sie, dass an Feiertagen geänderte Zeiten gelten können. Diese entnehmen Sie bitte dem Aushang
          an unserer Eingangstür.
        </p>
        <p style={text}>
          <b>Aktuelles:</b> Diese Seite wird zurzeit überarbeitet. Wir bitten um Ihr Verständnis. Die Bilder in der Galerie werden in Kürze ergänzt.
        </p>
        <p style={{...text, color: COLOR.mutedGray}}>Diese Seite ist für eine Auflösung von 1024 × 768 optimiert.</p>
      </div>

      {/* Cookie-Banner */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: OLD.bannerTop,
          bottom: 0,
          boxSizing: 'border-box',
          padding: '16px 16px 0',
          backgroundColor: COLOR.graphiteCard,
          color: COLOR.textOnDark,
          fontSize: OLD.bannerFont,
          lineHeight: 1.22,
        }}
      >
        <div style={{fontSize: 13, fontWeight: 700, marginBottom: 7}}>Wir verwenden Cookies</div>
        <p style={{margin: '0 0 6px'}}>
          Wir nutzen Cookies und ähnliche Technologien, um Ihnen die bestmögliche Nutzung unserer Internetseite zu ermöglichen. Dazu zählen notwendige Cookies, die für den Betrieb der Seite
          erforderlich sind, sowie solche, die lediglich zu anonymen Statistikzwecken, für Komforteinstellungen oder zur Anzeige externer Inhalte genutzt werden.
        </p>
        <p style={{margin: '0 0 6px'}}>
          Sie können selbst entscheiden, welche Kategorien Sie zulassen möchten. Bitte beachten Sie, dass auf Basis Ihrer Einstellungen womöglich nicht mehr alle Funktionen der Seite zur
          Verfügung stehen. Weitere Informationen finden Sie in unserer <span style={link}>Datenschutzerklärung</span> und im <span style={link}>Impressum</span>.
        </p>
        <div style={{margin: '9px 0', lineHeight: 1.9}}>
          <div>
            <Box checked />
            Notwendig
          </div>
          <div>
            <Box />
            Statistik
          </div>
          <div>
            <Box />
            Komfort
          </div>
          <div>
            <Box />
            Externe Medien
          </div>
        </div>
        {['Alle akzeptieren', 'Auswahl speichern', 'Nur notwendige Cookies', 'Individuelle Einstellungen'].map((label, i) => (
          <div
            key={label}
            style={{
              boxSizing: 'border-box',
              height: 34,
              marginBottom: 7,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 600,
              border: `1px solid ${withAlpha(COLOR.textOnDark, 0.5)}`,
              backgroundColor: i === 0 ? COLOR.textOnDark : 'transparent',
              color: i === 0 ? COLOR.obsidian : COLOR.textOnDark,
            }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
};

const FRESH = SCREENS.fresh;

/** Text der Überschrift, zwei feste Zeilen. */
export const HEADLINE: readonly string[] = ['Frisch gebacken.', 'Jeden Morgen.'];
export const HEADLINE_CHARS = HEADLINE.join('').length;

/**
 * b) Die neue Seite: großes Foto, Überschrift, Knopf, Öffnungszeit.
 * `chars`: so viele Zeichen der Überschrift sind getippt (Standard: alle). Der Platz der Zeilen ist von Anfang an da.
 * `button` und `hours`: Fortschritt 0…1 der Ankunft.
 */
export const NeueSeite: React.FC<{readonly chars?: number; readonly caret?: boolean; readonly button?: number; readonly hours?: number}> = ({
  chars = HEADLINE_CHARS,
  caret = false,
  button = 1,
  hours = 1,
}) => {
  let before = 0;
  return (
    <div style={{...fill, backgroundColor: COLOR.studioWhite}}>
      <Img src={staticFile('photos/cafe-nachher.png')} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: FRESH.photoHeight, objectFit: 'cover', objectPosition: '50% 66%'}} />
      <div style={{position: 'absolute', left: SCREENS.side, right: SCREENS.side, top: FRESH.photoHeight + 24}}>
        <div style={{fontSize: FRESH.eyebrow, fontWeight: 500, color: COLOR.mutedGray, letterSpacing: '0.01em', marginBottom: 8}}>Café Morgenduft</div>
        <div style={{...FRESH.headline, color: COLOR.obsidian}}>
          {HEADLINE.map((line, index) => {
            const start = before;
            before += line.length;
            const shown = Math.max(0, Math.min(line.length, chars - start));
            // Der Strich steht in der Zeile, in der gerade getippt wird; am Ende hinter dem letzten Zeichen.
            const active = caret && (chars >= HEADLINE_CHARS ? index === HEADLINE.length - 1 : chars >= start && chars < start + line.length);
            return (
              <div key={line} style={{whiteSpace: 'nowrap'}}>
                <span style={{position: 'relative'}}>
                  {line.slice(0, shown)}
                  {active ? (
                    <span style={{position: 'absolute', left: '100%', marginLeft: 2, top: '12%', width: 2.5, height: '78%', backgroundColor: COLOR.obsidian}} />
                  ) : null}
                </span>
                <span style={{opacity: 0}}>{line.slice(shown) || '\u200b'}</span>
              </div>
            );
          })}
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            height: FRESH.button.height,
            padding: `0 ${FRESH.button.padX}px`,
            marginTop: 24,
            borderRadius: FRESH.button.height / 2,
            backgroundColor: COLOR.obsidian,
            color: COLOR.textOnDark,
            fontSize: FRESH.button.fontSize,
            fontWeight: FRESH.button.fontWeight,
            opacity: Math.min(1, button),
            transformOrigin: '0% 50%',
            scale: 0.92 + 0.08 * button,
            translate: `0px ${(1 - button) * 14}px`,
          }}
        >
          Tisch reservieren
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 9, marginTop: 20, fontSize: FRESH.hours, color: COLOR.mutedGray, opacity: Math.min(1, hours), translate: `0px ${(1 - hours) * 10}px`}}>
          <span style={{width: 9, height: 9, boxSizing: 'border-box', borderRadius: '50%', border: `2.5px solid ${COLOR.obsidian}`}} />
          Heute geöffnet bis 18:00
        </div>
      </div>
      <div style={{position: 'absolute', left: '32%', right: '32%', bottom: 9, height: 5, borderRadius: 3, backgroundColor: COLOR.obsidian}} />
    </div>
  );
};

const REVIEW = SCREENS.review;

/** Fünfzackiger Stern mit leicht runden Ecken, viewBox 0 0 24 24. */
const STAR = 'M12 2.6l2.83 5.9 6.47.86-4.73 4.5 1.2 6.42L12 17.16 6.23 20.28l1.2-6.42-4.73-4.5 6.47-.86z';

/**
 * Bewertungs-Bildschirm: neutrale Oberfläche ohne fremdes Logo.
 * `stars`: Füllung der fünf Sterne, je 0…1.
 */
export const BewertungsScreen: React.FC<{readonly stars?: readonly number[]}> = ({stars = [1, 1, 1, 1, 1]}) => {
  return (
    <div style={{...fill, backgroundColor: COLOR.studioWhite, textAlign: 'center'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: REVIEW.titleTop - 46, fontSize: 15, fontWeight: 500, color: COLOR.mutedGray}}>Café Morgenduft</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: REVIEW.titleTop, fontSize: REVIEW.title, fontWeight: 600, letterSpacing: '-0.03em', color: COLOR.obsidian}}>
        Wie war es bei uns?
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: REVIEW.starsTop, display: 'flex', justifyContent: 'center', gap: REVIEW.starGap}}>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = stars[i] ?? 0;
          return (
            <svg key={i} width={REVIEW.star} height={REVIEW.star} viewBox="0 0 24 24" style={{overflow: 'visible'}}>
              <path d={STAR} fill="none" stroke={COLOR.obsidian} strokeWidth={(REVIEW.stroke * 24) / REVIEW.star} strokeLinejoin="round" opacity={0.28} />
              <g style={{transformOrigin: '12px 12px', scale: REVIEW.scaleFrom + (1 - REVIEW.scaleFrom) * p, opacity: Math.min(1, p * 2)}}>
                <path d={STAR} fill={COLOR.obsidian} stroke={COLOR.obsidian} strokeWidth={(REVIEW.stroke * 24) / REVIEW.star} strokeLinejoin="round" />
              </g>
            </svg>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: REVIEW.starsTop + REVIEW.star + 22, fontSize: 15, color: COLOR.mutedGray}}>Ein Tipp genügt.</div>
      <div
        style={{
          position: 'absolute',
          left: SCREENS.side,
          right: SCREENS.side,
          top: REVIEW.starsTop + REVIEW.star + 74,
          height: 132,
          boxSizing: 'border-box',
          padding: '16px 18px',
          borderRadius: 18,
          backgroundColor: COLOR.surfaceGray,
          textAlign: 'left',
          fontSize: 15,
          color: COLOR.mutedGray,
        }}
      >
        Möchten Sie uns noch etwas sagen?
      </div>
      <div
        style={{
          position: 'absolute',
          left: SCREENS.side,
          right: SCREENS.side,
          top: REVIEW.starsTop + REVIEW.star + 226,
          height: 54,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 27,
          backgroundColor: COLOR.obsidian,
          color: COLOR.textOnDark,
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        Absenden
      </div>
    </div>
  );
};
