/**
 * Gilt für `npx remotion studio` und `npx remotion render`.
 * Die Skripte in scripts/ nutzen die Node-API und setzen dieselben Werte selbst (scripts/lib.mjs).
 */
import {Config} from '@remotion/cli/config';
import {existsSync} from 'node:fs';

Config.setRspack(true);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Render-Vorgabe: H.264, CRF 16, yuv420p, AAC 320 kbit/s.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setAudioCodec('aac');
Config.setAudioBitrate('320k');

// In der Claude-Cloud-Sitzung darf Remotion seinen Browser nicht laden (Host gesperrt).
// Dort liegt ein passender Browser unter diesem Pfad. Auf dem eigenen Rechner gibt es
// den Pfad nicht, dann lädt Remotion seinen Browser wie gewohnt selbst.
const CLOUD_BROWSER =
  process.env.FOAV_BROWSER ??
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (existsSync(CLOUD_BROWSER)) {
  Config.setBrowserExecutable(CLOUD_BROWSER);
  Config.setChromiumOpenGlRenderer('swangle');
}
