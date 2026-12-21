// Gemeinsame Grundlage der Skripte: Projekt bündeln, Browser öffnen, Komposition wählen.
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Render-Vorgabe (wie RENDER in src/tokens/foav-motion-tokens.ts und remotion.config.ts).
export const RENDER = {
  codec: 'h264',
  crf: 16,
  pixelFormat: 'yuv420p',
  colorSpace: 'bt709',
  audioCodec: 'aac',
  audioBitrate: '320k',
  imageFormat: 'jpeg',
  jpegQuality: 95,
};

// In der Claude-Cloud-Sitzung liegt der Browser hier; auf dem eigenen Rechner lädt Remotion ihn selbst.
const CLOUD_BROWSER =
  process.env.FOAV_BROWSER ??
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
export const browserExecutable = existsSync(CLOUD_BROWSER) ? CLOUD_BROWSER : null;
export const chromiumOptions = browserExecutable ? {gl: 'swangle'} : {};

/** Argumente: erstes freies Wort = Kompositions-Id, Rest = Zahlen (Frames) und --schalter[=wert]. */
export const parseArgs = (usage) => {
  const args = process.argv.slice(2);
  const flags = Object.fromEntries(
    args.filter((a) => a.startsWith('--')).map((a) => {
      const [key, value] = a.slice(2).split('=');
      return [key, value ?? true];
    }),
  );
  const rest = args.filter((a) => !a.startsWith('--'));
  const id = rest[0];
  if (!id) {
    console.error(`Aufruf: ${usage}`);
    process.exit(1);
  }
  return {id, numbers: rest.slice(1).map(Number).filter((n) => Number.isInteger(n) && n >= 0), flags};
};

export const ensureDir = (dir) => {
  mkdirSync(dir, {recursive: true});
  return dir;
};

/** Bündelt das Projekt und öffnet einen Browser. Am Ende close() aufrufen. */
export const prepare = async (id, inputProps = {}) => {
  const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
  const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions, logLevel: 'error'});
  const composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: 'error'});
  return {serveUrl, browser, composition, close: () => browser.close({silent: true})};
};

export const pad = (frame) => String(frame).padStart(4, '0');
