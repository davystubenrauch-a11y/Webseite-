import {ALL_FORMATS, Input, UrlSource} from 'mediabunny';
import {staticFile} from 'remotion';
import {CANVAS} from '../tokens/foav-motion-tokens';

/**
 * Länge einer Tondatei aus public/ in Frames. null, wenn die Datei fehlt:
 * Dann wird das Video an dieser Stelle stumm gebaut.
 */
export const audioFrames = async (file: string): Promise<number | null> => {
  const src = staticFile(file);
  try {
    const head = await fetch(src, {method: 'HEAD'});
    const type = head.headers.get('content-type') ?? '';
    if (!head.ok || !(type.startsWith('audio') || type.startsWith('video'))) {
      return null;
    }
    const input = new Input({formats: ALL_FORMATS, source: new UrlSource(src)});
    const seconds = await input.computeDuration();
    return Math.round(seconds * CANVAS.fps);
  } catch {
    return null;
  }
};
