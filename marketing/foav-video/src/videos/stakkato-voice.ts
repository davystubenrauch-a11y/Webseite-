import type {HookVariant} from './Stakkato';

/**
 * Wortanfänge aus der Sprachaufnahme der Hook-Zeile: die Frames (im Video),
 * an denen Wort 2, 3, 4 und 5 beginnen. Gemessen an public/audio/stakkato/vo-hook-<variante>.wav,
 * die auf Frame 4 startet. Ohne Eintrag gilt das Dauer-Array aus Stakkato.tsx.
 * Wort 5 steht immer bis Frame 200.
 */
export const VOICE_SWITCHES: Partial<Record<HookVariant, readonly [number, number, number, number]>> = {};
