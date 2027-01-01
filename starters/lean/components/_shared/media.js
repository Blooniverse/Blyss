// What the data files of the three players share: they read the playlist of their text and check their settings. The
// build runs this module; the browser gets the playlist that it writes, and the script in components/shared/.
//
// The playlist is the first list of the text, one item each, and the text before it introduces the player:
// - a link plays its target, the title of the item being the link's text: a video or an audio file, an HLS stream
//   (.m3u8), a DASH stream (.mpd), or a video on Youtube or Vimeo;
// - an image shows itself, with its alt text as the title, and a text without a link or an image shows itself, with
//   its first words as the title, in at most 40 characters: in the media player alone, each for a time;
// - in what follows the link, an image is the poster of the item and a link to a Webvtt file (.vtt) its subtitles,
//   with the link's text as their name and the name of the file their language, if it ends in one, as dawn.de.vtt
//   does; the rest is the caption of the item, below the player while it plays.
// No image of an item may come from Youtube or Vimeo. Without the script, the playlist is a list of links to the media.

const extensions = {
  video: ["mp4", "m4v", "webm", "ogv", "mov"],
  audio: ["mp3", "m4a", "aac", "oga", "ogg", "opus", "wav", "flac", "weba"],
  hls: ["m3u8"],
  dash: ["mpd"],
  image: ["png", "jpg", "jpeg", "gif", "webp", "avif", "svg"]
};

const url = /^(?:https:\/\/|\/(?!\/))\S+$/;
const duration = /^\d*\.?\d+m?s$/;
const ratio = /^\d*\.?\d+\s*\/\s*\d*\.?\d+$/;
const length = /^\d*\.?\d+(?:px|rem|em|vw|vh|vmin|vmax|%)$/;

const unescape = text => text.replace(/&(?:amp|quot|#39|lt|gt);/g, entity =>
  ({ "&amp;": "&", "&quot;": '"', "&#39;": "'", "&lt;": "<", "&gt;": ">" })[entity]);

// A tag of HTML that the author may have written: its name in any case, and a > in the quotes of its attributes.
const tagOf = names => `<(?:${names})(?=[\\s/>])(?:[^>"']|"[^"]*"|'[^']*')*>`;
const imageTag = new RegExp(tagOf("img"), "i");
const firstImageTag = new RegExp(`^\\s*(${tagOf("img")})`, "i");
const imageTags = new RegExp(tagOf("img|source"), "gi");

// The value of an attribute of a tag, its name in any case: in double quotes, in single quotes or without quotes.
function attribute(tag, name) {
  for (const [, key, double, single, bare] of tag.matchAll(/\s([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    if (key.toLowerCase() === name) return double ?? single ?? bare ?? "";
  }
  return "";
}

// The id of a video on Youtube, from the forms of its links: youtu.be/<id>, /watch?v=<id>, /embed/<id>, /shorts/<id>
// and /live/<id>.
function youTubeOf(link) {
  const id = link.hostname === "youtu.be" ? link.pathname.slice(1)
    : link.searchParams.get("v") ?? /^\/(?:embed|shorts|live)\/([^/]+)/.exec(link.pathname)?.[1];
  return /^[\w-]{11}$/.test(id ?? "") ? id : "";
}

// The id of a video on Vimeo, with the hash of an unlisted one: vimeo.com/<id>, vimeo.com/<id>/<hash> and
// player.vimeo.com/video/<id>?h=<hash>.
function vimeoOf(link) {
  const [, id, hash = link.searchParams.get("h") ?? ""] = /^\/(?:video\/)?(\d+)(?:\/([\da-f]+))?\/?$/.exec(link.pathname) ?? [];
  return id ? (hash ? `${id}/${hash}` : id) : "";
}

// Whether a URL leads to Youtube or Vimeo, whose images, such as their pictures of a video, would reach them before
// a visitor agrees to load their player.
const providers = /(?:^|\.)(?:youtube\.com|youtube-nocookie\.com|youtu\.be|ytimg\.com|ggpht\.com|vimeo\.com|vimeocdn\.com)$/;
function isProvider(href) {
  try {
    return providers.test(new URL(unescape(href), "https://localhost/").hostname);
  } catch {
    return false;
  }
}

// The URLs of the images in html, which the page loads with it: those of src and of each candidate of srcset.
const imagesOf = html => [...html.matchAll(imageTags)].flatMap(([tag]) =>
  [attribute(tag, "src"), ...attribute(tag, "srcset").split(",").map(candidate => candidate.trim().split(/\s+/)[0])]);

// The language of subtitles from the name of their file, such as de in dawn.de.vtt.
function languageOf(href) {
  try {
    return /\.([a-z]{2,3}(?:-[a-z\d]{2,8})*)\.vtt$/i.exec(new URL(unescape(href), "https://localhost/").pathname)?.[1] ?? "";
  } catch {
    return "";
  }
}

// The kind of what a link leads to, with the id of a video on Youtube or Vimeo; a file of unknown kind is played as
// fallback says, "video" or "audio".
export function kindOf(href, fallback = "video") {
  let link;
  try {
    link = new URL(unescape(href), "https://localhost/");
  } catch {
    return { kind: fallback };
  }
  const host = link.hostname.replace(/^(?:www|m|music)\./, "");
  if (["youtube.com", "youtube-nocookie.com", "youtu.be"].includes(host)) return { kind: "youtube", id: youTubeOf(link) };
  if (["vimeo.com", "player.vimeo.com"].includes(host)) return { kind: "vimeo", id: vimeoOf(link) };
  const extension = /\.(\w+)$/.exec(link.pathname)?.[1].toLowerCase();
  return { kind: Object.keys(extensions).find(kind => extensions[kind].includes(extension)) ?? fallback };
}

// The items of the first list of html at its top level, and the HTML before that list: a list within an item stays
// part of it.
function itemsOf(html) {
  const items = [];
  let depth = 0;
  let start;
  let listStart;
  for (const match of html.matchAll(/<(\/?)(ul|ol|li)\b[^>]*>/g)) {
    const [tag, closing, name] = match;
    if (name !== "li") {
      if (!closing && depth++ === 0) listStart = match.index;
      if (closing && --depth === 0) break;
      continue;
    }
    if (depth !== 1) continue;
    if (!closing) start = match.index + tag.length;
    else if (start !== undefined) {
      items.push(html.slice(start, match.index));
      start = undefined;
    }
  }
  return { intro: listStart === undefined ? html : html.slice(0, listStart), items };
}

// A text without its tags, in at most length characters: a longer one ends after its last whole word that fits, with
// " …", or within a word, with "…", where whole words would keep less than half of it, as before a long compound.
// A character reference, such as &#39; for an apostrophe, counts as the one character it shows, and a cut never splits
// it or a character such as an emoji.
function plain(html, length = 80) {
  const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const charactersOf = string => string.match(/&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);|[\s\S]/giu) ?? [];
  const characters = charactersOf(text);
  if (characters.length <= length) return text;
  const start = characters.slice(0, length - 1).join("");
  const words = start.replace(/\s+\S*$/, "");
  return words !== start && charactersOf(words).length >= length / 2 ? `${words} …` : `${start}…`;
}

// What an item is, and the HTML that describes it: its poster, its subtitles and its caption.
function entryOf(item, fallback, refuse) {
  // The first paragraph of an item holds its link or its image, followed by what describes it.
  const [, first = item, rest = ""] = /^\s*<p>([\s\S]*?)<\/p>([\s\S]*)$/.exec(item) ?? [];
  const link = /^\s*<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/.exec(first);
  const image = link ? undefined : firstImageTag.exec(first);
  let entry;
  if (link) {
    const { kind, id } = kindOf(link[1], fallback);
    if (["youtube", "vimeo"].includes(kind) && !id) {
      throw refuse("playlist", unescape(link[1]), kind === "youtube"
        ? 'a link to a video on Youtube, such as "https://www.youtube.com/watch?v=aqz-KE-bpKQ"'
        : 'a link to a video on Vimeo, such as "https://vimeo.com/76979871"');
    }
    entry = { kind, id, href: link[1], title: link[2] || link[1] };
  } else if (image) {
    entry = { kind: "image", href: attribute(image[1], "src"), title: attribute(image[1], "alt") || attribute(image[1], "src"), image: image[1] };
  } else entry = { kind: "text", title: plain(item, 40), text: item };
  // The page loads every image of the item with the playlist, in its title, its poster or its caption, and shows the
  // image that an item links to once it plays.
  for (const url of [...imagesOf(item), entry.kind === "image" && entry.href]) {
    if (url && isProvider(url)) {
      throw refuse("playlist", unescape(url), "an image from elsewhere than Youtube or Vimeo, which the page would " +
        "contact before a visitor agrees to load their player: a copy on your website, for instance");
    }
  }
  if (entry.kind === "text") return entry;
  // A link to a Webvtt file is a track of subtitles, in the language that the name of its file may give, and an image
  // the poster of the item.
  const tracks = [];
  let after = `${first.slice((link ?? image)[0].length)}${rest}`.replace(/<a href="([^"]*\.vtt(?:[?#][^"]*)?)"[^>]*>([\s\S]*?)<\/a>/gi,
    (whole, href, label) => {
      const language = languageOf(href);
      tracks.push(`<a class="track" href="${href}"${language ? ` hreflang="${language}"` : ""}>${label}</a>`);
      return "";
    });
  const poster = entry.image ?? imageTag.exec(after)?.[0];
  if (poster && !entry.image) after = after.replace(poster, "");
  after = after.replace(/<p>\s*<\/p>/g, "").trim();
  entry.extra = [poster ? poster.replace(/^<img/i, '<img class="poster" loading="lazy"') : "", ...tracks,
    after ? `<div class="caption">${after}</div>` : ""].join("");
  return entry;
}

// The playlist as the HTML of the player, which plays the kinds that kinds names and files of fallback's kind, those
// of unknown kind among them. An item of another kind is refused with refuse, as is a link to Youtube or Vimeo
// without the id of a video. types, if given, names the type of each kind in HTML, which precedes the item's title.
export function playlistOf(content, { kinds, fallback, refuse, component, types = {} }) {
  const { intro, items } = itemsOf(content);
  const list = items.map(item => {
    const entry = entryOf(item, fallback, refuse);
    if (!kinds.includes(entry.kind) && entry.kind !== fallback) {
      const what = { image: "an image", text: "a text", youtube: "a video on Youtube", vimeo: "a video on Vimeo" }[entry.kind] ??
        `a file of the kind ${entry.kind}`;
      throw refuse("playlist", plain(entry.href ? unescape(entry.href) : entry.text), `an item that ${component} plays, ` +
        `which ${what} is not; componentMediaPlayer plays every kind`);
    }
    const { kind, id, href, title, text, extra } = entry;
    const type = types[kind] ? `<span class="type">${types[kind]}</span> ` : "";
    return kind === "text"
      ? `<li data-kind="text">${type}<button type="button" class="title">${title}</button><div class="text">${text}</div></li>`
      : `<li data-kind="${kind}"${id ? ` data-id="${id}"` : ""}>${type}<a class="title" href="${href}">${title}</a>${extra}</li>`;
  });
  return {
    intro: intro.trim() ? `<div class="intro">${intro.trim()}</div>` : "",
    playlist: `<ol class="playlist">\n${list.join("\n")}\n</ol>`
  };
}

// The heading of a player, if its block, its text or blyss.config.js has a title, and its name for screen readers: the
// title or, without one, labelPlayer of its text.
export function headingOf({ settings, frontMatter, escapeHtml }, fallback) {
  const title = frontMatter.title ?? settings.title;
  return {
    heading: title === undefined ? "" : `  <h3>${escapeHtml(title)}</h3>`,
    name: escapeHtml(title || frontMatter.labelPlayer || fallback)
  };
}

// The settings of every player: its controls, "simple" or "full" (see ../shared/mediaPlayer.css), whether its
// playlist shows at the start, shuffle, repeat, autoplayNext and the libraries for the streams, which the browser
// loads from a URL that starts with https:// or, for a copy in static/, with /, below the path of a website that is
// hosted below one.
export function playerSettings(settings, { escapeHtml, refuse, basePath = "" }) {
  const { controls = "simple", showPlaylist = true, shuffle = false, repeat = "off", autoplayNext = true,
    libraryHls = "https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.mjs",
    libraryDash = "https://cdn.jsdelivr.net/npm/dashjs@5.3.0/dist/modern/esm/dash.mediaplayer.min.js" } = settings;
  if (!["simple", "full"].includes(controls)) throw refuse("controls", controls, '"simple" or "full"');
  if (!["off", "all", "one"].includes(repeat)) throw refuse("repeat", repeat, '"off", "all" or "one"');
  for (const [name, value] of Object.entries({ showPlaylist, shuffle, autoplayNext })) {
    if (typeof value !== "boolean") throw refuse(name, value, "true or false");
  }
  for (const [name, value] of Object.entries({ libraryHls, libraryDash })) {
    if (typeof value !== "string" || !url.test(value)) {
      throw refuse(name, value, 'a URL that starts with https:// or with /, such as "/assets/hls/hls.min.mjs"');
    }
  }
  const located = library => escapeHtml(library.startsWith("/") ? basePath + library : library);
  return { controls, showPlaylist, shuffle, repeat, autoplayNext, libraryHls: located(libraryHls), libraryDash: located(libraryDash) };
}

// The proportions of a player's screen, such as "16/9", for its CSS.
export function aspectRatioOf(settings, refuse) {
  const { aspectRatio = "16/9" } = settings;
  if (typeof aspectRatio !== "string" || !ratio.test(aspectRatio) || !aspectRatio.split("/").every(side => parseFloat(side))) {
    throw refuse("aspectRatio", aspectRatio, 'the width and the height of the screen, such as "16/9" or "4/3"');
  }
  return aspectRatio.replace(/\s+/g, "");
}

// Where a player plays, mode: "inline" in the page, or "modal" in an overlay that a button opens. width is that of
// the player in the page, or of the overlay, which takes it from the screen; height, that of the screen, which the
// audio player lacks. A size that is left out is "auto": the width of the element around it in the page, a width
// that suits most screens in the overlay, and a height that the aspect ratio gives. The result becomes the style of
// the player: custom properties of its CSS (see ../shared/mediaPlayer.css).
export function layoutOf(settings, refuse, { screen = true } = {}) {
  const { mode = "inline", width = "auto", height = "auto" } = settings;
  if (!["inline", "modal"].includes(mode)) throw refuse("mode", mode, '"inline" or "modal"');
  if (width !== "auto" && (typeof width !== "string" || !length.test(width) || !parseFloat(width))) {
    throw refuse("width", width, '"auto" or a CSS length above 0 in px, rem, em, %, vw, vh, vmin or vmax, such as "40rem"');
  }
  if (screen && height !== "auto" && (typeof height !== "string" || !length.test(height) || height.endsWith("%") || !parseFloat(height))) {
    throw refuse("height", height, '"auto" or a CSS length above 0 in px, rem, em, vw, vh, vmin or vmax, such as "20rem"');
  }
  const style = [width !== "auto" && `--player-width: ${width};`, screen && height !== "auto" && `--player-height: ${height}; --screen-ratio: auto;`];
  return { mode, size: style.filter(Boolean).map(rule => ` ${rule}`).join("") };
}

// A time of a setting, such as "6s", in milliseconds.
export function durationOf(settings, name, fallback, refuse) {
  const value = settings[name] ?? fallback;
  if (typeof value !== "string" || !duration.test(value) || !parseFloat(value)) {
    throw refuse(name, value, `a duration above 0 in ms or s, such as "${fallback}"`);
  }
  return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}
