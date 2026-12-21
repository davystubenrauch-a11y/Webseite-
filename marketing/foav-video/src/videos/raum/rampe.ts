import {interpolate} from 'remotion';

/** Wert von a nach b zwischen zwei Frames, davor und danach steht er. */
export const ramp = (frame: number, from: number, to: number, a: number, b: number, easing: (t: number) => number) => interpolate(frame, [from, to], [a, b], {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
