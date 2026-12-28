import React from 'react';
import {Leinwand, type Plan} from './Stopp';
import {plan as Kurz} from './nacht/kurz';
import {plan as Naeher} from './nacht/naeher';
import {plan as Offen} from './nacht/offen';
import {plan as Leise} from './nacht/leise';
import {plan as Welche} from './nacht/welche';
import {plan as NochNicht} from './nacht/nochnicht';
import {plan as Quadrat} from './nacht/quadrat';
import {plan as BewegDich} from './nacht/bewegdich';
import {plan as SchwarzWeiss} from './nacht/schwarzweiss';
import {plan as EinTipp} from './nacht/eintipp';

/** Zehn Motion-Filme (28.12.), Drehbuch in ZEHN-FILME.md. */
const PLAENE: Record<string, Plan> = {Kurz, Naeher, Offen, Leise, Welche, NochNicht, Quadrat, BewegDich, SchwarzWeiss, EinTipp};
export const NACHT = Object.entries(PLAENE).map(([id, plan]) => { const C: React.FC = () => <Leinwand plan={plan} />; C.displayName = id; return {id: `M-${id}`, C, frames: plan.frames ?? 840}; });
