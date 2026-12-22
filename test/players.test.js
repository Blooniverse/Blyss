import assert from "node:assert/strict";
import { test } from "node:test";
import { playlistOf } from "../starters/lean/components/_shared/media.js";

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
    '<a href="https://img.youtube.com/vi/aqz-KE-bpKQ/0.jpg">A picture</a>'
  ]) {
    assert.throws(() => playlist(item), /^Error: playlist: https:\/\/[^ ]+ is not an image from elsewhere than Youtube or Vimeo/, item);
  }
  assert.match(playlist('<a href="https://www.youtube.com/watch?v=aqz-KE-bpKQ">Video</a> <img src="/assets/img/video.jpg" alt="">'),
    /<img class="poster" loading="lazy" src="\/assets\/img\/video.jpg"/);
});
