// Checks the settings of the media player, those of a block or of components.componentMediaPlayer in
// blyss.config.js, and turns the list of its text into its playlist: what the video player plays, and images and
// texts, each shown for imageDuration or textDuration (see ../_shared/media.js). Its controls are "full" unless a
// setting asks for "simple" ones. textStyle shows the texts "plain" or as a "statement" (see
// ../shared/mediaPlayer.css). The playlist names the type of each item before its title, as the labels of the
// player's text name them.
import { aspectRatioOf, durationOf, layoutOf, playerSettings, playlistOf } from "../_shared/media.js";
import { headingOf } from "../_shared/title.js";

// The labels of the types of the items, and their texts where the player's text leaves them out.
const types = { labelVideo: "Video", labelAudio: "Audio", labelStream: "Stream", labelImage: "Image", labelText: "Text" };

export default function ({ settings, content, frontMatter, escapeHtml, refuse, basePath }) {
  const { textStyle = "plain" } = settings;
  if (!["plain", "statement"].includes(textStyle)) throw refuse("textStyle", textStyle, '"plain" or "statement"');
  const type = label => escapeHtml(frontMatter[label] || types[label]);
  const [video, stream] = [type("labelVideo"), type("labelStream")];
  return {
    ...headingOf({ settings, frontMatter, escapeHtml }, "Media player"),
    ...playerSettings({ controls: "full", ...settings }, { escapeHtml, refuse, basePath }),
    ...layoutOf(settings, refuse),
    textStyle,
    aspectRatio: aspectRatioOf(settings, refuse),
    imageDuration: durationOf(settings, "imageDuration", "6s", refuse),
    textDuration: durationOf(settings, "textDuration", "10s", refuse),
    ...playlistOf(content, { kinds: ["video", "audio", "hls", "dash", "youtube", "vimeo", "image", "text"], fallback: "video", refuse,
      component: "componentMediaPlayer", types: { video, youtube: video, vimeo: video, audio: type("labelAudio"), hls: stream,
        dash: stream, image: type("labelImage"), text: type("labelText") } })
  };
}
