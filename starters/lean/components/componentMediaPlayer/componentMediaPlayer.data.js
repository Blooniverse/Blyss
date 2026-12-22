// Checks the settings of the media player, those of a block or of components.componentMediaPlayer in
// blyss.config.js, and turns the list of its text into its playlist: what the video player plays, and images and
// texts, each shown for imageDuration or textDuration (see ../_shared/media.js).
import { aspectRatioOf, durationOf, layoutOf, playerSettings, playlistOf } from "../_shared/media.js";

export default function ({ settings, content, escapeHtml, refuse, basePath }) {
  const { shuffle = false } = settings;
  if (typeof shuffle !== "boolean") throw refuse("shuffle", shuffle, "true or false");
  return {
    ...playerSettings(settings, { escapeHtml, refuse, basePath }),
    ...layoutOf(settings, refuse),
    shuffle,
    aspectRatio: aspectRatioOf(settings, refuse),
    imageDuration: durationOf(settings, "imageDuration", "6s", refuse),
    textDuration: durationOf(settings, "textDuration", "10s", refuse),
    ...playlistOf(content, { kinds: ["video", "audio", "hls", "dash", "youtube", "vimeo", "image", "text"], fallback: "video", refuse,
      component: "componentMediaPlayer" })
  };
}
