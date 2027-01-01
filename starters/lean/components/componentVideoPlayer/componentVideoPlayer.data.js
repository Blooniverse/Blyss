// Checks the settings of the video player, those of a block or of components.componentVideoPlayer in
// blyss.config.js, and turns the list of its text into its playlist: videos and audio files, HLS and DASH streams, and
// videos on Youtube and Vimeo (see ../_shared/media.js).
import { aspectRatioOf, layoutOf, playerSettings, playlistOf } from "../_shared/media.js";
import { headingOf } from "../_shared/title.js";

export default function ({ settings, content, frontMatter, escapeHtml, refuse, basePath }) {
  return {
    ...headingOf({ settings, frontMatter, escapeHtml }, "Video player"),
    ...playerSettings(settings, { escapeHtml, refuse, basePath }),
    ...layoutOf(settings, refuse),
    aspectRatio: aspectRatioOf(settings, refuse),
    ...playlistOf(content, { kinds: ["video", "audio", "hls", "dash", "youtube", "vimeo"], fallback: "video", refuse,
      component: "componentVideoPlayer" })
  };
}
