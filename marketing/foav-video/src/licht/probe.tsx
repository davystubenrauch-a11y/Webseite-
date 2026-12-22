import React from 'react';
import {Buehne, LichtFilm} from './Buehne';
/** Prüfstand für Material: Schalter, Suchleiste, Tropfen. */
const film: LichtFilm = {
  bilder: () => ['photos/clip-milch.jpg'],
  zeichne: (m, f, bild) => {
    m.stil({licht: -1.95});
    m.grund('#EDEEF1');
    m.malen((c) => {
      const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#F6F6F8'); g.addColorStop(1, '#D9DCE3'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
      c.drawImage(bild('photos/clip-milch.jpg'), 0, 1180, 1080, 1920);
      c.fillStyle = '#0B0C10'; c.font = '600 150px Geist'; c.textAlign = 'center'; c.letterSpacing = '-6px'; c.fillText('Glas', 540, 1130);
    });
    // Schalter
    m.glas({formen: [{x: 540, y: 330, w: 600, h: 290}], farbe: '#27C267', deckt: 1, mulde: 1, rand: 26, hoch: 26, schatten: 0.42, glanz: 0.7});
    m.glas({formen: [{x: 640, y: 330, w: 400, h: 300}], rand: 74, dicke: 120, deckt: 0.05, saum: 0.5, hoch: 46, schatten: 0.34});
    m.glas({formen: [{x: 260, y: 700, w: 250, h: 250}], farbe: '#FFFFFF', deckt: 1, rand: 60, hoch: 40, schatten: 0.3});
    m.glas({formen: [{x: 640, y: 690, w: 200, h: 200}, {x: 810, y: 720, w: 150, h: 150}], fluss: 90, rand: 60, dicke: 110, saum: 0.5, hoch: 40});
    // Leiste über Text und Foto
    m.glas({formen: [{x: 540, y: 1100, w: 900, h: 190}], rand: 44, dicke: 90, matt: 3, saum: 0.4, hoch: 50, farbe: '#FFFFFF', deckt: 0.12});
    m.glas({formen: [{x: 540, y: 1500, w: 900, h: 190}], rand: 44, dicke: 110, matt: 14, saum: 0.4, hoch: 50, farbe: '#FFFFFF', deckt: 0.18});
    m.glas({formen: [{x: 540, y: 1750, w: 700, h: 190}], rand: 44, dicke: 110, matt: 0, saum: 0.5, hoch: 50, kante: '#7FB2FF', kantenlicht: 6, kantenwinkel: f / 20, kantenlaenge: 0.4});
  },
};
export const LichtProbe: React.FC = () => <Buehne film={film} />;
