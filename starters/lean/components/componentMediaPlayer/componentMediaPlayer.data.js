// Checks the settings of the media player, those of a block or of components.componentMediaPlayer in
// blyss.config.js, and turns the list of its text into its playlist: what the video player plays, and images and
// texts, each shown for imageDuration or textDuration (see ../_shared/media.js). The playlist names the type of each
// item before its title, as the labels of the player's text name them.
import { aspectRatioOf, durationOf, layoutOf, playerSettings, playlistOf } from "../_shared/media.js";

// The labels of the types of the items, and their texts where the player's text leaves them out.
const types = { labelVideo: "Video", labelAudio: "Audio", labelStream: "Stream", labelImage: "Image", labelText: "Text" };

export default function ({ settings, content, frontMatter, escapeHtml, refuse, basePath }) {
  const { shuffle = false } = settings;
  if (typeof shuffle !== "boolean") throw refuse("shuffle", shuffle, "true or false");
  const type = label => escapeHtml(frontMatter[label] || types[label]);
  const [video, stream] = [type("labelVideo"), type("labelStream")];
  return {
    ...playerSettings(settings, { escapeHtml, refuse, basePath }),
    ...layoutOf(settings, refuse),
    shuffle,
    aspectRatio: aspectRatioOf(settings, refuse),
    imageDuration: durationOf(settings, "imageDuration", "6s", refuse),
    textDuration: durationOf(settings, "textDuration", "10s", refuse),
    ...playlistOf(content, { kinds: ["video", "audio", "hls", "dash", "youtube", "vimeo", "image", "text"], fallback: "video", refuse,
      component: "componentMediaPlayer", types: { video, youtube: video, vimeo: video, audio: type("labelAudio"), hls: stream,
        dash: stream, image: type("labelImage"), text: type("labelText") } })
  };
}
