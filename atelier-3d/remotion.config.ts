import { Config } from '@remotion/cli/config';

// GPU WebGL through ANGLE (Windows); lossless PNG frames so the final encode is the only lossy step.
Config.setChromiumOpenGlRenderer('angle');
Config.setVideoImageFormat('png');
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(14);
Config.setOverwriteOutput(true);

// Session en ligne : utiliser le navigateur déjà installé (il fait confiance au proxy, nécessaire pour les polices Google).
import { existsSync } from "node:fs";
if (existsSync("/opt/pw-browsers/chromium")) {
  Config.setBrowserExecutable("/opt/pw-browsers/chromium");
}
