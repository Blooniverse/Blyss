// The core of the video, the audio and the media player: a custom element that plays the items of its playlist one
// after another, with the controls that its template has. Each control is a button or a range with data-action,
// and the core uses those that it finds, so that each player has the controls of its own:
// - play, previous and next: previous starts the item anew after its first seconds;
// - seek and the time, mute and volume, speed, subtitles, fullscreen and picture-in-picture;
// - shuffle, repeat (off, all, one) and playlist, which shows and hides the playlist: hidden at the start where
//   data-show-playlist is false;
// - settings, which opens a menu, a popover, of some of the others, and more, which shows those that a row too
//   narrow for all folds away (see #fit).
// With data-controls="simple", the stylesheet hides some of them (see mediaPlayer.css).
// Files play in the browser's own <video> or <audio> element, HLS streams there too where the browser plays them
// itself and with hls.js elsewhere, DASH streams with dash.js: the browser loads these libraries from the URLs of
// data-library-hls and data-library-dash once an item needs one. A video on Youtube or on Vimeo plays in their
// player, which the page loads only after a visitor has agreed to it with a click, for each of the two on a page.
// Images and texts show for the milliseconds of data-image-duration and data-text-duration, like a video of that
// length. A player that starts pauses the others on the page.

const players = new Set();
const agreed = new Set(); // the hosts that a visitor has agreed to load on this page
const loaded = new Map(); // the libraries and the scripts by URL, each loaded once
const hosts = { youtube: "Youtube", vimeo: "Vimeo" };

// Loads a module, such as hls.js, once; one that failed to load loads anew the next time.
function library(url) {
  if (!loaded.has(url)) loaded.set(url, import(url).catch(error => {
    loaded.delete(url);
    throw error;
  }));
  return loaded.get(url);
}

// Loads a classic script, such as the API of Youtube's player, once; ready resolves with what it defines. One that
// failed to load loads anew the next time.
function script(url, ready) {
  if (!loaded.has(url)) {
    loaded.set(url, new Promise((resolve, reject) => {
      const element = Object.assign(document.createElement("script"), { src: url, async: true });
      element.addEventListener("load", () => ready(resolve), { once: true });
      element.addEventListener("error", error => {
        loaded.delete(url);
        element.remove();
        reject(error);
      }, { once: true });
      document.head.append(element);
    }));
  }
  return loaded.get(url);
}

const youTube = () => script("https://www.youtube.com/iframe_api", resolve => {
  if (window.YT?.Player) return resolve(window.YT);
  const before = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    before?.();
    resolve(window.YT);
  };
});
const vimeo = () => script("https://player.vimeo.com/api/player.js", resolve => resolve(window.Vimeo));

// A time in seconds as m:ss or h:mm:ss.
function clock(seconds) {
  const whole = Math.max(0, Math.floor(seconds || 0));
  const [hours, minutes, rest] = [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60];
  const two = number => String(number).padStart(2, "0");
  return hours ? `${hours}:${two(minutes)}:${two(rest)}` : `${minutes}:${two(rest)}`;
}

// A formula in one line, in the linear notation of UnicodeMath: x^2, (a+b)/c and √(x+1), where its text alone, x2,
// a+bc and x+1, would lose its meaning. A space ends a script, a fraction or a root, as in ∑_(i=1)^n i, unless a
// bracket or a separator follows; an accent follows its base, as in x‾. A table, such as a matrix, gives its rows one
// after another, separated by ";". What screen readers skip gives no words, but keeps its place among the parts.
function linearOf(node) {
  if (node.matches('[aria-hidden="true"], [hidden], mphantom')) return "";
  const parts = [...node.children].map(linearOf);
  const trimmed = parts.map(part => part.trim());
  const [base = "", first = "", second = ""] = trimmed.map((part, index) =>
    [...part].length < 2 || /^m(?:i|n|o|text)$/.test(node.children[index].localName) ? part : `(${part})`);
  const script = (mark, part) => part && mark + part;
  const joined = parts.join("").replace(/ (?=[)\]}⟩,;])/g, "");
  const accent = node.children[1]?.localName === "mo";
  switch (node.localName) {
    case "mfrac": return `${base}${parseFloat(node.getAttribute("linethickness")) === 0 ? "¦" : "/"}${first} `;
    case "msqrt": return `√${parts.length === 1 ? base : `(${joined.trim()})`} `;
    case "mroot": return `√(${trimmed[1] ?? ""}&${trimmed[0] ?? ""}) `;
    case "msup": return `${base}${script("^", first)} `;
    case "msub": return `${base}${script("_", first)} `;
    case "mover": return `${base}${accent ? first : script("^", first)} `;
    case "munder": return `${base}${accent ? first : script("_", first)} `;
    case "msubsup": case "munderover": return `${base}${script("_", first)}${script("^", second)} `;
    case "semantics": return parts[0] ?? "";
    case "mtable": return trimmed.join("; ");
    case "mtr": return trimmed.join(" ");
    default: return node.children.length ? joined : node.textContent;
  }
}

// The words of a text in one line, as screen readers read them: an image by its alt text, a formula linear, without
// what they skip, and with a space after each block, so that the paragraphs don't run together. The copy is inert: it
// loads no image.
function wordsOf(text) {
  const template = document.createElement("template");
  template.innerHTML = text.innerHTML;
  const copy = template.content;
  for (const formula of copy.querySelectorAll("math")) formula.replaceWith(linearOf(formula).trim());
  for (const skipped of copy.querySelectorAll('[aria-hidden="true"], [hidden], script, style')) skipped.remove();
  for (const image of copy.querySelectorAll("img")) image.replaceWith(` ${image.getAttribute("alt") ?? ""} `);
  for (const block of copy.querySelectorAll("p, li, dt, dd, h1, h2, h3, h4, h5, h6, blockquote, pre, figcaption, td, th, div, br")) {
    block.after(" ");
  }
  return copy.textContent.replace(/\s+/g, " ").trim();
}

// A button with an icon, the path of an SVG, and a label for those who do not see it.
function button(className, label, path) {
  const element = Object.assign(document.createElement("button"), { type: "button", className });
  element.setAttribute("aria-label", label);
  element.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  return element;
}

// A source of an item that the player's own <video> or <audio> element plays: a file or a stream. A stream, whose
// library may come from another website, and a file on another website are loaded only once a visitor plays them.
class Native {
  constructor(player, media, item, stream) {
    // tracks are the item's subtitles, and showing is the index of those that show, or -1.
    Object.assign(this, { player, media, item, stream, tracks: [], showing: -1 });
  }

  load() {
    const { media, item } = this;
    this.src = item.querySelector(".title").href;
    this.tracks = [...item.querySelectorAll(".track")].map(link =>
      ({ src: link.href, label: link.textContent, language: link.hreflang || document.documentElement.lang }));
    // Subtitles from another website load only with CORS, for which the element asks then, for its media too.
    if (this.tracks.some(({ src }) => new URL(src).origin !== location.origin)) media.crossOrigin = "anonymous";
    const poster = item.querySelector(".poster");
    if (poster && "poster" in media) media.poster = poster.currentSrc || poster.src;
    this.deferred = Boolean(this.stream) || new URL(this.src).origin !== location.origin;
    if (!this.deferred) this.attach();
  }

  // Gives the element its source, through hls.js or dash.js where the browser does not play the stream itself: a
  // promise then, which the libraries resolve.
  attach() {
    const { media, src, player } = this;
    if (this.stream === "hls" && !media.canPlayType("application/vnd.apple.mpegurl")) {
      return library(player.dataset.libraryHls).then(({ default: Hls }) => {
        if (this.gone) return;
        if (!Hls.isSupported()) throw new Error("HLS");
        this.engine = new Hls();
        this.engine.on(Hls.Events.ERROR, (event, data) => data.fatal && player.failed());
        this.engine.loadSource(src);
        this.engine.attachMedia(media);
      });
    }
    if (this.stream === "dash") {
      return library(player.dataset.libraryDash).then(({ MediaPlayer }) => {
        if (this.gone) return;
        this.engine = MediaPlayer().create();
        this.engine.initialize(media, src, false);
        this.engine.on("error", () => player.failed());
      });
    }
    media.src = src;
  }

  // wanted keeps a pause while a library for a stream loads, before the stream can play or pause itself; until then,
  // the source counts as playing if it is wanted, and a second play waits for the same library.
  play() {
    this.wanted = true;
    if (this.attaching) {
      this.player.changed("play");
      return this.attaching;
    }
    if (!this.deferred) return this.media.play();
    this.deferred = false;
    const attached = this.attach();
    if (!attached) return this.media.play();
    this.attaching = attached.then(() => {
      this.attaching = undefined;
      if (this.gone) return;
      if (this.wanted) return this.media.play();
      this.player.changed("pause");
    }, () => {
      this.attaching = undefined;
      if (!this.gone) this.player.failed();
    });
    this.player.changed("play");
    return this.attaching;
  }

  pause() {
    this.wanted = false;
    this.media.pause();
    if (this.attaching) this.player.changed("pause");
  }

  get paused() {
    return this.attaching ? !this.wanted : this.media.paused;
  }

  get time() {
    return this.media.currentTime;
  }

  get duration() {
    return this.media.duration;
  }

  seek(time) {
    this.media.currentTime = time;
  }

  set volume(volume) {
    this.media.volume = volume;
  }

  set muted(muted) {
    this.media.muted = muted;
  }

  set rate(rate) {
    // The default rate too, which a new source restores
    this.media.defaultPlaybackRate = rate;
    this.media.playbackRate = rate;
  }

  // Shows the subtitles that a visitor has chosen, as the player's #set describes them: in another item, the first
  // in their language, or else its first. Only the subtitles that show get a <track> element, as Chromium and Webkit
  // turn on a track that a script has left disabled while another one shows, and a hidden track loads its file.
  set subtitles(chosen) {
    const { tracks, media } = this;
    const index = !chosen || !tracks.length ? -1
      : tracks[chosen.index]?.language === chosen.language ? chosen.index
        : Math.max(0, tracks.findIndex(({ language }) => language === chosen.language));
    if (index === this.showing) return;
    this.showing = index;
    media.querySelector("track")?.remove();
    if (index < 0) return;
    const { src, label, language } = tracks[index];
    const track = Object.assign(document.createElement("track"), { kind: "subtitles", src, label, srclang: language });
    media.append(track);
    track.track.mode = "showing";
  }

  destroy() {
    this.gone = true;
    (this.engine?.destroy ?? this.engine?.reset)?.call(this.engine);
    const { media } = this;
    media.pause();
    media.querySelectorAll("track").forEach(track => track.remove());
    media.removeAttribute("src");
    media.removeAttribute("poster");
    media.removeAttribute("crossorigin");
    media.load();
  }
}

// An image or a text, shown for a time as a video of that length would be.
class Timed {
  constructor(player, screen, item, duration) {
    Object.assign(this, { player, screen, item, length: duration / 1000, elapsed: 0, speed: 1, paused: true });
  }

  load() {
    const { item } = this;
    // An image shows what its title links to, its poster being the image itself or a picture of it.
    const shown = item.dataset.kind === "image"
      ? Object.assign(document.createElement("img"), { src: item.querySelector(".title").href, alt: item.querySelector(".poster")?.alt || item.querySelector(".title").textContent })
      : Object.assign(document.createElement("div"), { className: "text", innerHTML: item.querySelector(".text").innerHTML });
    this.shown = shown;
    this.screen.append(shown);
  }

  play() {
    this.wanted = true;
    if (!this.paused) return Promise.resolve();
    if (this.elapsed >= this.length) this.elapsed = 0;
    this.paused = false;
    this.since = performance.now();
    this.timer = setInterval(() => this.tick(), 200);
    this.player.changed("play");
    return Promise.resolve();
  }

  pause() {
    this.wanted = false;
    if (this.paused) return;
    this.elapsed = this.time;
    this.paused = true;
    clearInterval(this.timer);
    this.player.changed("pause");
  }

  tick() {
    this.player.changed("timeupdate");
    if (this.time < this.length) return;
    this.pause();
    this.elapsed = this.length;
    this.player.ended();
  }

  get time() {
    return Math.min(this.length, this.paused ? this.elapsed : this.elapsed + (performance.now() - this.since) / 1000 * this.speed);
  }

  get duration() {
    return this.length;
  }

  seek(time) {
    this.elapsed = time;
    this.since = performance.now();
    this.player.changed("timeupdate");
  }

  set rate(rate) {
    this.elapsed = this.time;
    this.since = performance.now();
    this.speed = rate;
  }

  destroy() {
    clearInterval(this.timer);
    this.shown?.remove();
  }
}

// A video on Youtube or on Vimeo in their player. Vimeo's player tells its time whenever it changes, Youtube's only
// when asked: the core asks while it plays. Until the player is ready, or if it never gets so, it ignores the
// controls, but keeps whether it is to play then; until it tells whether it plays, it counts as playing if so. One
// that has gone while the script of their player loaded creates no player.
class Embedded {
  constructor(player, screen, item) {
    Object.assign(this, { player, screen, item, kind: item.dataset.kind, id: item.dataset.id, time: 0, duration: 0 });
  }

  async load() {
    const target = this.screen.appendChild(document.createElement("div"));
    target.className = "embed";
    this.shown = target;
    if (this.kind === "youtube") {
      const YT = await youTube();
      if (this.gone) return;
      await new Promise(resolve => {
        this.api = new YT.Player(target.appendChild(document.createElement("div")), {
          host: "https://www.youtube-nocookie.com", videoId: this.id, width: "100%", height: "100%",
          playerVars: { playsinline: 1, rel: 0 },
          events: {
            onReady: resolve,
            onStateChange: ({ data }) => {
              if (data === YT.PlayerState.PLAYING) this.state(false);
              else if (data === YT.PlayerState.PAUSED) this.state(true);
              else if (data === YT.PlayerState.ENDED) this.over();
            },
            onAutoplayBlocked: () => !this.gone && this.state(true),
            onError: () => !this.gone && this.player.failed()
          }
        });
      });
    } else {
      const Vimeo = await vimeo();
      if (this.gone) return;
      const [id, hash] = this.id.split("/");
      const options = hash ? { url: `https://vimeo.com/${id}/${hash}` } : { id: Number(id) };
      this.api = new Vimeo.Player(target, { ...options, dnt: true, responsive: false, width: 640 });
      this.api.on("play", () => this.state(false));
      this.api.on("pause", () => this.state(true));
      this.api.on("ended", () => this.over());
      this.api.on("timeupdate", ({ seconds, duration }) => {
        Object.assign(this, { time: seconds, duration });
        this.player.changed("timeupdate");
      });
      this.api.on("error", () => !this.gone && this.player.failed());
      await this.api.ready();
    }
    this.ready = true;
  }

  get paused() {
    return this.still ?? !this.wanted;
  }

  state(paused) {
    this.still = paused;
    clearInterval(this.timer);
    if (!paused && this.kind === "youtube") this.timer = setInterval(() => this.ask(), 250);
    this.player.changed(paused ? "pause" : "play");
  }

  over() {
    this.state(true);
    this.player.ended();
  }

  ask() {
    if (!this.ready) return;
    Object.assign(this, { time: this.api.getCurrentTime(), duration: this.api.getDuration() });
    this.player.changed("timeupdate");
  }

  play() {
    this.wanted = true;
    this.player.changed("play");
    if (!this.ready) return Promise.resolve();
    // A play that the browser refuses, as before a visitor has clicked into the page, leaves the player paused:
    // Youtube's reports it with onAutoplayBlocked, Vimeo's rejects the promise.
    return this.kind === "youtube" ? Promise.resolve(this.api.playVideo()) : this.api.play().catch(() => this.state(true));
  }

  pause() {
    this.wanted = false;
    this.player.changed("pause");
    if (!this.ready) return;
    if (this.kind === "youtube") this.api.pauseVideo();
    else this.api.pause().catch(() => {});
  }

  seek(time) {
    if (!this.ready) return;
    this.time = time;
    if (this.kind === "youtube") this.api.seekTo(time, true);
    else this.api.setCurrentTime(time).catch(() => {});
    this.player.changed("timeupdate");
  }

  set volume(volume) {
    if (!this.ready) return;
    if (this.kind === "youtube") this.api.setVolume(volume * 100);
    else this.api.setVolume(volume).catch(() => {});
  }

  set muted(muted) {
    if (!this.ready) return;
    if (this.kind === "youtube") this.api[muted ? "mute" : "unMute"]();
    else this.api.setMuted(muted).catch(() => {});
  }

  set rate(rate) {
    if (!this.ready) return;
    if (this.kind === "youtube") this.api.setPlaybackRate(rate);
    else this.api.setPlaybackRate(rate).catch(() => {});
  }

  destroy() {
    this.gone = true;
    clearInterval(this.timer);
    Promise.resolve(this.api?.destroy?.()).catch(() => {});
    this.shown?.remove();
  }
}

export class MediaPlayer extends HTMLElement {
  static element = "video"; // the element that plays files: video or audio

  #items = [];
  #order = []; // the indexes of the items in the order of playing
  #index = -1;
  #source;
  #loading = 0; // counts the items that have started to load, so that a late one gives way
  #media;
  #screen;
  #notice;
  #now;
  #controls = {};
  #widths; // what changes the width of the controls, as #fit last measured them
  #consent; // the question whether to load the player of Youtube or of Vimeo
  #dialog; // the overlay of a player in the mode modal
  #stage; // what of the overlay shows full screen, as a <dialog> itself cannot
  #state = { volume: 1, muted: false, rate: 1, subtitles: false };

  connectedCallback() {
    if (this.#media) return;
    this.#items = [...this.querySelectorAll(":scope > .playlist > li")];
    this.#screen = this.querySelector(".screen");
    this.#notice = this.querySelector(".notice");
    this.#now = this.querySelector(".now");
    this.#media = document.createElement(this.constructor.element);
    this.#media.preload = "metadata";
    this.#media.playsInline = true;
    (this.#screen ?? this).append(this.#media);
    if (!this.#items.length) return;
    for (const control of this.querySelectorAll("[data-action]")) this.#controls[control.dataset.action] = control;
    if (this.dataset.mode === "modal") this.#modal();
    // Closing a popover around the player, such as the overlay of the website, pauses it, as closing its own does.
    this.closest("[popover]")?.addEventListener("toggle", event => {
      if (event.newState === "closed") this.pause();
    });
    this.#wire();
    if (this.dataset.showPlaylist === "false") this.#showPlaylist(false);
    this.#order = this.#items.map((item, index) => index);
    if (this.dataset.shuffle === "true") this.#shuffle(true);
    this.#repeat(this.dataset.repeat);
    players.add(this);
    this.#select(this.#order[0], false);
  }

  disconnectedCallback() {
    players.delete(this);
  }

  // In the mode modal, the player plays in an overlay, a <dialog>, that a button in its place in the page opens: the
  // button shows the first poster or image of the playlist, if it has one. Closing the overlay pauses the player.
  #modal() {
    const dialog = this.#dialog = Object.assign(document.createElement("dialog"), { className: "modal" });
    const poster = this.querySelector(".playlist .poster");
    const title = this.querySelector(":scope > h3");
    if (title?.textContent.trim()) dialog.setAttribute("aria-labelledby", title.id);
    else dialog.setAttribute("aria-label", this.dataset.labelOpen);
    const close = button("close", this.dataset.labelClose, "M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z");
    close.addEventListener("click", () => dialog.close());
    const stage = this.#stage = Object.assign(document.createElement("div"), { className: "stage" });
    stage.append(close, ...this.querySelectorAll(":scope > :is(.screen, .notice, .now, .controls, .playlist)"));
    dialog.append(stage);
    const launch = button("launch", this.dataset.labelOpen, "M8 5v14l11-7z");
    launch.setAttribute("aria-haspopup", "dialog");
    launch.append(Object.assign(document.createElement("span"), { className: "label", textContent: this.dataset.labelOpen }));
    if (poster) launch.prepend(Object.assign(poster.cloneNode(), { alt: "", loading: "lazy" }));
    launch.addEventListener("click", () => {
      dialog.showModal();
      if (!this.#playing) this.play();
    });
    dialog.addEventListener("close", () => {
      if (document.fullscreenElement === stage) document.exitFullscreen().catch(() => {});
      this.pause();
    });
    this.append(launch, dialog);
  }

  #wire() {
    const { play, previous, next, seek, mute, volume, speed, subtitles, fullscreen, pictureInPicture, shuffle, repeat, playlist, more } = this.#controls;
    play?.addEventListener("click", () => (this.#playing ? this.pause() : this.play()));
    previous?.addEventListener("click", () => this.previous());
    next?.addEventListener("click", () => this.next());
    seek?.addEventListener("input", () => {
      const { duration } = this.#source ?? {};
      if (Number.isFinite(duration)) this.#source.seek(seek.value / 1000 * duration);
    });
    mute?.addEventListener("click", () => this.#set({ muted: !this.#state.muted }));
    volume?.addEventListener("input", () => this.#set({ volume: Number(volume.value), muted: false }));
    speed?.addEventListener("change", () => this.#set({ rate: Number(speed.value) }));
    subtitles?.addEventListener("click", () => this.#nextSubtitles());
    fullscreen?.addEventListener("click", () => this.#fullscreen());
    pictureInPicture?.addEventListener("click", () => (document.pictureInPictureElement
      ? document.exitPictureInPicture() : this.#media.requestPictureInPicture()).catch(() => {}));
    shuffle?.addEventListener("click", () => {
      this.#shuffle(shuffle.getAttribute("aria-pressed") !== "true");
      this.#show();
    });
    repeat?.addEventListener("click", () => {
      this.#repeat({ off: "all", all: "one", one: "off" }[this.dataset.repeat]);
      this.#show();
    });
    playlist?.addEventListener("click", () => this.#showPlaylist(this.querySelector(".playlist").hidden));
    more?.addEventListener("click", () => {
      const open = more.getAttribute("aria-expanded") !== "true";
      this.#fold(open ? "open" : "closed");
      // The controls that open come before "more", where the next Tab would skip them: the focus goes to the first.
      if (open && document.activeElement === more) {
        [...more.parentElement.querySelectorAll(".more :is(button, input, select)")]
          .find(control => !control.disabled && control.checkVisibility())?.focus();
      }
    });
    // The row folds or unfolds as its width changes, as when the window turns or the player goes full screen.
    if (more) new ResizeObserver(() => this.#fit()).observe(more.parentElement);
    this.querySelector(".playlist").addEventListener("click", event => {
      const title = event.target.closest(".title");
      if (!title) return;
      event.preventDefault();
      this.#select(this.#items.indexOf(title.closest("li")), true);
    });
    for (const type of ["play", "pause", "timeupdate", "durationchange", "loadedmetadata", "ended", "error", "volumechange"]) {
      this.#media.addEventListener(type, () => {
        if (!(this.#source instanceof Native)) return;
        if (type === "ended") this.ended();
        else if (type === "error") this.#media.currentSrc && this.failed(); // not the error of a source that has gone
        else this.changed(type);
      });
    }
    document.addEventListener("fullscreenchange", () => this.#show());
    // In an overlay, keys act only while it is open: the launch button sits outside the dialog
    if (this.dataset.keys === "true") (this.#dialog ?? this).addEventListener("keydown", event => this.#key(event));
  }

  get #playing() {
    return this.#source && !this.#source.unplayable && !this.#source.paused;
  }

  // Shows an item, index in the playlist, and plays it if start is true.
  async #select(index, start) {
    const item = this.#items[index];
    const loading = ++this.#loading;
    this.#source?.destroy();
    this.#consent?.remove();
    this.#consent = undefined;
    this.#index = index;
    this.#items.forEach(other => other === item ? other.setAttribute("aria-current", "true") : other.removeAttribute("aria-current"));
    this.#notice && (this.#notice.hidden = true);
    if (this.#now) {
      const title = Object.assign(document.createElement("strong"), { innerHTML: item.querySelector(".title").innerHTML });
      this.#now.replaceChildren(title);
      // The title of a text holds only its first words, so screen readers announce the whole text instead.
      const text = item.dataset.kind === "text" && item.querySelector(".text");
      if (text) {
        title.setAttribute("aria-hidden", "true");
        this.#now.append(Object.assign(document.createElement("span"), { className: "spoken", textContent: wordsOf(text) }));
      }
      const caption = item.querySelector(".caption");
      if (caption) this.#now.append(caption.cloneNode(true));
    }
    const { kind } = item.dataset;
    this.toggleAttribute("data-native", !["image", "text", "youtube", "vimeo"].includes(kind));
    this.dataset.kind = kind;
    if (kind in hosts && !agreed.has(kind)) {
      this.#source = undefined;
      this.#show();
      this.#ask(kind, start);
      return;
    }
    const source = kind === "image" || kind === "text"
      ? new Timed(this, this.#screen, item, Number(this.dataset[`${kind}Duration`]))
      : kind in hosts ? new Embedded(this, this.#screen, item)
        : new Native(this, this.#media, item, ["hls", "dash"].includes(kind) && kind);
    this.#source = source;
    source.wanted = start; // a pause while the item loads, as by closing an overlay, clears it
    this.#show();
    try {
      await source.load();
    } catch {
      if (loading === this.#loading) this.failed();
      return;
    }
    if (loading !== this.#loading) return;
    this.#set({});
    if (source.wanted) this.play();
    this.#show();
  }

  // Asks a visitor whether to load the player of Youtube or of Vimeo, and loads it on a click, as for every video of
  // that host on the page from then on.
  #ask(kind, start) {
    const poster = this.#items[this.#index].querySelector(".poster");
    const notice = this.#screen.appendChild(document.createElement("div"));
    notice.className = "consent";
    if (poster) notice.style.backgroundImage = `url("${CSS.escape(poster.currentSrc || poster.src)}")`;
    const text = Object.assign(document.createElement("p"), { textContent: this.dataset.labelConsent.replaceAll("{host}", hosts[kind]) });
    const button = Object.assign(document.createElement("button"), { type: "button", textContent: this.dataset.labelLoad });
    button.addEventListener("click", () => {
      agreed.add(kind);
      for (const player of players) player.#agreed(kind, player === this);
    });
    notice.append(text, button);
    this.#consent = notice;
    if (start) button.focus({ preventScroll: true });
  }

  #agreed(kind, start) {
    if (!this.#consent || this.#items[this.#index].dataset.kind !== kind) return;
    this.#consent.remove();
    this.#consent = undefined;
    this.#select(this.#index, start);
  }

  // Plays the item, or loads it anew if it could not play, as after a library or the script of a player that failed
  // to load.
  play() {
    if (!this.#source) {
      this.#consent?.querySelector("button").focus();
      return;
    }
    if (this.#source.unplayable) {
      this.#select(this.#index, true);
      return;
    }
    for (const player of players) if (player !== this) player.pause();
    this.#source.play()?.catch?.(() => this.#show());
  }

  pause() {
    this.#source?.pause();
  }

  // The item before or after the current one in the order of playing, if there is one; repeat "all" goes round.
  #step(step) {
    const position = this.#order.indexOf(this.#index) + step;
    if (position >= 0 && position < this.#order.length) return this.#order[position];
    return this.dataset.repeat === "all" ? this.#order.at(position % this.#order.length) : undefined;
  }

  previous() {
    if (this.#source?.time > 3 || this.#step(-1) === undefined) this.#source?.seek(0);
    else this.#select(this.#step(-1), this.#playing);
  }

  next() {
    const next = this.#step(1);
    if (next !== undefined) this.#select(next, this.#playing);
  }

  // Called by a source once its item has ended.
  ended() {
    if (this.dataset.repeat === "one") {
      this.#source.seek(0);
      this.play();
    } else if (this.dataset.autoplayNext === "true" && this.#step(1) !== undefined) {
      this.#select(this.#step(1), true);
    }
    this.#show();
  }

  // Called by a source that cannot play its item: it pauses, and counts as paused until a visitor plays it anew.
  failed() {
    if (this.#source) {
      this.#source.unplayable = true;
      this.#source.pause();
    }
    if (this.#notice) {
      this.#notice.textContent = this.dataset.labelUnplayable;
      this.#notice.hidden = false;
    }
    this.#show();
  }

  // Called by a source whose state has changed: type is that of the event of a <video> element.
  changed(type) {
    if (type === "play") {
      for (const player of players) if (player !== this) player.pause();
      this.#session();
    }
    this.#show();
  }

  // subtitles is false or the subtitles that a visitor has chosen, their index and their language.
  #set(change) {
    Object.assign(this.#state, change);
    const source = this.#source;
    if (!source) return this.#show();
    const { volume, muted, rate, subtitles } = this.#state;
    Object.assign(source, { volume, muted, rate });
    if (source instanceof Native) source.subtitles = subtitles;
    this.#show();
  }

  // Shows the item's next subtitles, from none to its first, and none after its last.
  #nextSubtitles() {
    if (!(this.#source instanceof Native)) return;
    const { tracks, showing } = this.#source;
    const index = showing + 1;
    this.#set({ subtitles: index < tracks.length && { index, language: tracks[index].language } });
  }

  #shuffle(on) {
    const rest = this.#items.map((item, index) => index).filter(index => index !== this.#index);
    if (on) {
      for (let i = rest.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rest[i], rest[j]] = [rest[j], rest[i]];
      }
      this.#order = this.#index < 0 ? rest : [this.#index, ...rest];
    } else this.#order = this.#items.map((item, index) => index);
    this.#controls.shuffle?.setAttribute("aria-pressed", String(on));
  }

  #showPlaylist(shown) {
    this.querySelector(".playlist").hidden = !shown;
    this.#controls.playlist?.setAttribute("aria-pressed", String(shown));
  }

  #repeat(mode = "off") {
    this.dataset.repeat = mode;
    const { repeat } = this.#controls;
    if (!repeat) return;
    repeat.dataset.mode = mode;
    repeat.setAttribute("aria-pressed", String(mode !== "off"));
    repeat.setAttribute("aria-label", repeat.dataset[`label${mode[0].toUpperCase()}${mode.slice(1)}`]);
  }

  #fullscreen() {
    const target = this.#stage ?? this;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (target.requestFullscreen) {
      // Full screen hides the intro, the playlist and its button, and the button that closes the overlay: the focus
      // leaves them first, so that the keys still reach the player.
      const { fullscreen, play } = this.#controls;
      const focused = document.activeElement;
      const hidden = this.contains(focused) && focused.closest(".intro, .playlist, .close, [data-action=playlist]");
      if (hidden) (fullscreen ?? play)?.focus();
      target.requestFullscreen().catch(() => {});
    } else this.#media.webkitEnterFullscreen?.();
  }

  // Shows the controls of .more in the row with the others, with state undefined, or folds them behind the button
  // "more": "closed" hides them, "open" shows them in place of the others.
  #fold(state) {
    const { more } = this.#controls;
    if (state) more.parentElement.dataset.fold = state;
    else delete more.parentElement.dataset.fold;
    more.setAttribute("aria-expanded", String(state === "open"));
  }

  // Keeps the controls in one row: where they don't fit, those of .more fold, open or closed as before. A row out of
  // sight, as in a closed overlay, has no width to measure. The focus stays on "more", which measuring hides for a
  // moment, or moves to it from a control that folds away.
  #fit() {
    const { more, play } = this.#controls;
    const row = more?.parentElement;
    if (!row?.clientWidth) return;
    const state = row.dataset.fold;
    const focused = document.activeElement;
    this.#fold();
    if (row.scrollWidth <= row.clientWidth) {
      if (focused === more) play?.focus();
      return;
    }
    this.#fold(state ?? "closed");
    if (focused === more || (row.dataset.fold === "closed" && row.querySelector(".more")?.contains(focused))) more.focus();
  }

  // Keys while the focus is in the player, unless in a control that takes them itself: space and k play and pause,
  // the arrows to the left and right go back and forward five seconds, those up and down turn the volume, m mutes,
  // f is fullscreen, c the subtitles, n and p the next and the previous item.
  #key(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("input, select, textarea, .consent")) return;
    const onButton = event.target.closest("button, a");
    const source = this.#source;
    const actions = {
      " ": () => (this.#playing ? this.pause() : this.play()),
      k: () => (this.#playing ? this.pause() : this.play()),
      ArrowLeft: () => source?.seek(Math.max(0, source.time - 5)),
      ArrowRight: () => source && Number.isFinite(source.duration) && source.seek(Math.min(source.duration, source.time + 5)),
      ArrowUp: () => this.#set({ volume: Math.min(1, this.#state.volume + .1), muted: false }),
      ArrowDown: () => this.#set({ volume: Math.max(0, this.#state.volume - .1) }),
      m: () => this.#set({ muted: !this.#state.muted }),
      f: () => this.#fullscreen(),
      c: () => this.#controls.subtitles && !this.#controls.subtitles.hidden && this.#nextSubtitles(),
      n: () => this.next(),
      p: () => this.previous()
    };
    const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!action || (onButton && [" ", "Enter"].includes(event.key))) return;
    event.preventDefault();
    action();
  }

  // Lets the system's media keys and its lock screen control the player that plays.
  #session() {
    if (!("mediaSession" in navigator)) return;
    const item = this.#items[this.#index];
    const poster = item.querySelector(".poster");
    navigator.mediaSession.metadata = new MediaMetadata({
      title: item.querySelector(".title").textContent, album: this.querySelector("h3")?.textContent ?? "",
      artwork: poster ? [{ src: poster.currentSrc || poster.src }] : []
    });
    const handlers = {
      play: () => this.play(), pause: () => this.pause(), previoustrack: () => this.previous(), nexttrack: () => this.next(),
      seekto: ({ seekTime }) => this.#source?.seek(seekTime)
    };
    for (const [action, handler] of Object.entries(handlers)) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // The browser does not know this action.
      }
    }
  }

  // Brings the controls up to date with the player.
  #show() {
    const { play, previous, next, seek, mute, volume, speed, subtitles, fullscreen, pictureInPicture, settings } = this.#controls;
    const source = this.#source;
    const playing = Boolean(this.#playing);
    this.toggleAttribute("data-playing", playing);
    if (play) play.setAttribute("aria-label", playing ? play.dataset.labelPause : play.dataset.labelPlay);
    if (previous) previous.disabled = this.#step(-1) === undefined && !(source?.time > 0);
    if (next) next.disabled = this.#step(1) === undefined;
    const { time = 0, duration = 0 } = source ?? {};
    const live = duration === Infinity;
    if (seek) {
      seek.disabled = !source || live || !duration;
      if (!seek.matches(":active")) seek.value = duration && !live ? Math.round(time / duration * 1000) : 0;
      seek.setAttribute("aria-valuetext", live ? this.dataset.labelLive : `${clock(time)} / ${clock(duration)}`);
    }
    const shownTime = this.querySelector(".time");
    if (shownTime) shownTime.textContent = live ? this.dataset.labelLive : `${clock(time)} / ${clock(duration)}`;
    const native = source instanceof Native;
    const silent = this.#state.muted || this.#state.volume === 0;
    if (mute) {
      mute.setAttribute("aria-pressed", String(silent));
      mute.disabled = source instanceof Timed;
    }
    if (volume) {
      volume.value = this.#state.muted ? 0 : this.#state.volume;
      volume.disabled = source instanceof Timed;
    }
    if (speed) speed.value = String(this.#state.rate);
    if (subtitles) {
      const tracks = native ? source.tracks : [];
      const shown = native ? tracks[source.showing] : undefined;
      subtitles.hidden = !tracks.length;
      subtitles.setAttribute("aria-pressed", String(Boolean(shown)));
      // Of subtitles in several languages, the label names those that show.
      subtitles.setAttribute("aria-label", shown && tracks.length > 1
        ? `${subtitles.dataset.label}: ${shown.label || shown.language}` : subtitles.dataset.label);
    }
    if (fullscreen) fullscreen.setAttribute("aria-pressed", String(document.fullscreenElement === (this.#stage ?? this)));
    if (pictureInPicture) {
      pictureInPicture.hidden = !document.pictureInPictureEnabled || !native || this.#media.tagName !== "VIDEO" ||
        !this.#media.videoWidth;
    }
    // With simple controls, the settings button comes and goes with the subtitles, and a longer time takes more room.
    const widths = `${subtitles?.hidden} ${shownTime?.textContent.length}`;
    if (widths !== this.#widths) {
      this.#widths = widths;
      this.#fit();
    }
    const menu = settings?.popoverTargetElement;
    if (menu?.matches(":popover-open") && !settings.checkVisibility()) menu.hidePopover();
  }
}
