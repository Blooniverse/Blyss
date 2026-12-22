// Checks the settings of the audio player, those of a block or of components.componentAudioPlayer in
// blyss.config.js, and turns the list of its text into its playlist: audio files, the sound of video files, and HLS
// and DASH streams (see ../_shared/media.js).
import { layoutOf, playerSettings, playlistOf } from "../_shared/media.js";

export default function ({ settings, content, escapeHtml, refuse, basePath }) {
  return {
    ...playerSettings(settings, { escapeHtml, refuse, basePath }),
    ...layoutOf(settings, refuse, { screen: false }),
    ...playlistOf(content, { kinds: ["audio", "video", "hls", "dash"], fallback: "audio", refuse, component: "componentAudioPlayer" })
  };
}
