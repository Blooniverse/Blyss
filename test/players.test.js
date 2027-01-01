import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { escapeHtml } from "../src/build/html.js";
import { playlistOf } from "../starters/lean/components/_shared/media.js";
import audioPlayer from "../starters/lean/components/componentAudioPlayer/componentAudioPlayer.data.js";
import mediaPlayer from "../starters/lean/components/componentMediaPlayer/componentMediaPlayer.data.js";
import videoPlayer from "../starters/lean/components/componentVideoPlayer/componentVideoPlayer.data.js";

const options = {
  kinds: ["video", "hls", "dash", "youtube", "vimeo", "image", "text"], fallback: "video", component: "componentMediaPlayer",
  refuse: (setting, value, requirement) => new Error(`${setting}: ${value} is not ${requirement}`)
};
const playlist = item => playlistOf(`<ul>\n<li>${item}</li>\n</ul>`, options).playlist;

test("refuses an image from Youtube or Vimeo, which the page would load before a visitor agrees to their player", () => {
  for (const item of [
    '<a href="https://www.youtube.com/watch?v=aqz-KE-bpKQ">Video</a> <img src="https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg" alt="">',
    '<a href="https://vimeo.com/76979871">Video</a> <img src="https://i.vimeocdn.com/video/1.jpg" alt="">',
    '<img src="https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg" alt="A picture">',
    '<a href="https://img.youtube.com/vi/aqz-KE-bpKQ/0.jpg">A picture</a>',
    '<a href="https://www.youtube.com/watch?v=aqz-KE-bpKQ"><img src="https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg" alt="Video"></a>',
    '<a href="/video.mp4">Video</a> <img src="/poster.jpg" alt=""> A caption <img src="https://i.ytimg.com/vi/aqz-KE-bpKQ/0.jpg" alt="">',
    '<a href="/video.mp4">Video</a> <img src="/poster.jpg" srcset="/poster.jpg 1x, https://i.ytimg.com/vi/aqz-KE-bpKQ/0.jpg 2x" alt="">',
    'A text <img src="https://i.vimeocdn.com/video/1.jpg" alt="">',
    "<img src='https://i.ytimg.com/vi/aqz-KE-bpKQ/0.jpg' alt='A picture'>",
    '<a href="/video.mp4">Video</a> <IMG SRC=https://i.ytimg.com/vi/aqz-KE-bpKQ/0.jpg>',
    '<a href="/video.mp4">Video</a> <img alt="Dawn > dusk" src="https://i.ytimg.com/vi/aqz-KE-bpKQ/0.jpg">'
  ]) {
    assert.throws(() => playlist(item), /^Error: playlist: https:\/\/[^ ]+ is not an image from elsewhere than Youtube or Vimeo/, item);
  }
  assert.match(playlist('<a href="https://www.youtube.com/watch?v=aqz-KE-bpKQ">Video</a> <img src="/assets/img/video.jpg" alt="">'),
    /<img class="poster" loading="lazy" src="\/assets\/img\/video.jpg"/);
  assert.match(playlist("<a href=\"/video.mp4\">Video</a> <IMG SRC='/poster.jpg' ALT=''>"), /<img class="poster" loading="lazy" SRC='\/poster.jpg'/);
});

test("takes the language of subtitles from the name of their file", () => {
  const html = playlist('<a href="/video.mp4">Video</a> <a href="/subs/video.de.vtt">Deutsch</a> ' +
    '<a href="/subs/video.pt-BR.vtt?v=2">Português</a> <a href="/subs/video.vtt">Default</a>');
  assert.match(html, /<a class="track" href="\/subs\/video.de.vtt" hreflang="de">Deutsch<\/a>/);
  assert.match(html, /<a class="track" href="\/subs\/video.pt-BR.vtt\?v=2" hreflang="pt-BR">Português<\/a>/);
  assert.match(html, /<a class="track" href="\/subs\/video.vtt">Default<\/a>/);
});

test("names the type of each item before its title in the media player's playlist, in the labels of its text", () => {
  const content = '<ul>\n<li><a href="/dawn.mp4">Dawn</a></li>\n<li><a href="/live.m3u8">Live</a></li>\n' +
    '<li><img src="/noon.jpg" alt="Noon"></li>\n<li>Evening</li>\n</ul>';
  const values = { settings: {}, content, escapeHtml, refuse: options.refuse };
  const frontMatter = { labelVideo: "Film", labelStream: "Strom", labelImage: "Bild", labelText: "Text & Ton" };
  const { playlist } = mediaPlayer({ ...values, frontMatter });
  for (const [kind, type] of [["video", "Film"], ["hls", "Strom"], ["image", "Bild"], ["text", "Text &amp; Ton"]]) {
    assert.match(playlist, new RegExp(`<li data-kind="${kind}"><span class="type">${type}</span> <(?:a|button) [^>]*class="title"`));
  }
  assert.doesNotMatch(videoPlayer({ ...values, content: '<ul>\n<li><a href="/dawn.mp4">Dawn</a></li>\n</ul>', frontMatter }).playlist,
    /class="type"/);
});

test("titles a text of the media player with its first words, in at most 40 characters", () => {
  const title = item => /<button type="button" class="title">([^<]*)<\/button>/.exec(playlist(item))[1];
  for (const [text, expected] of [
    ["Markdown in. Website out.", "Markdown in. Website out."],
    ["<p><strong>Markdown</strong> in.\n   <em>Website</em> out.</p>", "Markdown in. Website out."],
    ["Forty characters fit in the title as is.", "Forty characters fit in the title as is."],
    ["Markdown in. Website out. Blyss builds fast websites.", "Markdown in. Website out. Blyss builds …"],
    ["The quick brown fox jumps over the lazy dog and runs away.", "The quick brown fox jumps over the …"],
    ["Ein Donaudampfschifffahrtsgesellschaftskapitän erzählt.", "Ein Donaudampfschifffahrtsgesellschafts…"],
    ["It&#39;s a lovely day at the lake, isn&#39;t it?", "It&#39;s a lovely day at the lake, isn&#39;t it?"],
    ["Donaudampfschifffahrtsgesellschafts&amp;Co&amp;Partner", "Donaudampfschifffahrtsgesellschafts&amp;Co&amp;…"],
    ["🎉".repeat(45), `${"🎉".repeat(39)}…`]
  ]) {
    assert.equal(title(text), expected, text);
  }
});

test("shows the media player's texts plain or as statements, and refuses any other text style", () => {
  const values = { settings: {}, content: "<ul>\n<li>A text</li>\n</ul>", frontMatter: {}, escapeHtml, refuse: options.refuse };
  assert.equal(mediaPlayer(values).textStyle, "plain");
  assert.equal(mediaPlayer({ ...values, settings: { textStyle: "statement" } }).textStyle, "statement");
  assert.throws(() => mediaPlayer({ ...values, settings: { textStyle: "bold" } }), /^Error: textStyle: bold is not "plain" or "statement"$/);
});

test("heads a player only with a title of its own, and names it for screen readers in any case", () => {
  const values = { settings: {}, content: '<ul>\n<li><a href="/chimes.mp3">Chimes</a></li>\n</ul>', escapeHtml, refuse: options.refuse };
  const labelPlayer = "Musik & Ton";
  for (const player of [videoPlayer, audioPlayer, mediaPlayer]) {
    const shown = frontMatter => {
      const { heading, name } = player({ ...values, frontMatter });
      return [heading.trim(), name];
    };
    assert.deepEqual(shown({ labelPlayer }), ["", "Musik &amp; Ton"]);
    assert.deepEqual(shown({ labelPlayer, title: "" }), ["<h3></h3>", "Musik &amp; Ton"]);
    assert.deepEqual(shown({ labelPlayer, title: "Dawn & dusk" }), ["<h3>Dawn &amp; dusk</h3>", "Dawn &amp; dusk"]);
    assert.match(shown({})[1], /^(?:Video|Audio|Media) player$/);
  }
});

test("shows simple or full controls in every player, with the playlist shown or hidden at the start", () => {
  const values = { settings: {}, content: '<ul>\n<li><a href="/chimes.mp3">Chimes</a></li>\n</ul>', frontMatter: {}, escapeHtml,
    refuse: options.refuse };
  const controls = ({ controls, showPlaylist, shuffle }) => ({ controls, showPlaylist, shuffle });
  assert.deepEqual(controls(videoPlayer(values)), { controls: "simple", showPlaylist: true, shuffle: false });
  assert.deepEqual(controls(audioPlayer(values)), { controls: "simple", showPlaylist: true, shuffle: false });
  assert.deepEqual(controls(mediaPlayer(values)), { controls: "full", showPlaylist: true, shuffle: false });
  const settings = { controls: "full", showPlaylist: false, shuffle: true };
  assert.deepEqual(controls(audioPlayer({ ...values, settings })), settings);
  assert.deepEqual(controls(mediaPlayer({ ...values, settings: { ...settings, controls: "simple" } })), { ...settings, controls: "simple" });
  for (const [setting, value, requirement] of [["controls", "minimal", '"simple" or "full"'], ["showPlaylist", "no", "true or false"],
    ["shuffle", 1, "true or false"]]) {
    for (const player of [videoPlayer, mediaPlayer]) {
      assert.throws(() => player({ ...values, settings: { [setting]: value } }), new RegExp(`^Error: ${setting}: ${value} is not ${requirement}$`));
    }
  }
});

test("ends the controls with the settings and full screen, and the settings menu with picture in picture", () => {
  const actions = html => [...html.matchAll(/data-action="(\w+)"/g)].map(([, action]) => action);
  for (const player of ["Media", "Video", "Audio"]) {
    const template = readFileSync(new URL(`../starters/lean/components/component${player}Player/component${player}Player.html`, import.meta.url),
      "utf8");
    const menu = /<div class="settings"[^>]*>([\s\S]*?)<\/div>/.exec(template)[1];
    const row = actions(template.replace(menu, ""));
    const audio = player === "Audio";
    assert.deepEqual(row.slice(row.indexOf("settings")), audio ? ["settings"] : ["settings", "fullscreen"], player);
    assert.deepEqual(actions(menu), audio ? ["repeat", "shuffle", "speed"] : ["subtitles", "repeat", "shuffle", "speed", "pictureInPicture"], player);
  }
});
