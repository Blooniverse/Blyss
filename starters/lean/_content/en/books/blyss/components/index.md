---
title: Components
description: Use, configure and develop reusable components.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 4
translationKey: blyss-components
tags: [visualisation, data-visualisation, components, widgets, diagrams, media, templates, mermaid, vega-lite]
---

A *component* is a native Markdown component of Blyss: an element such as a gallery or a slider, which a text shows with a few lines of Markdown. [Widgets](#widgets) are not native. They are modules of Javascript that follow the specification of anywidget and can also run elsewhere, such as in Myst.

Where Myst has a directive of its own, write that one: `{anywidget}` for a widget and `{mermaid}` for a [diagram](#diagrams-and-code-blocks). Myst can then show it as well. Names such as `{componentSlider}` are for what only Blyss has.

## Components of the starter

The starter includes these components. Each doc of the [Demo Book](/en/books/demo/components/) shows one of them at work, with its code.

| Component | What it shows | Demo |
| --- | --- | --- |
| `componentMediaPlayer` | videos, sounds, images and texts in one playlist; see [Players](#players) | [Media player](/en/books/demo/components/media-player/) |
| `componentVideoPlayer` | a list of videos | [Video player](/en/books/demo/components/video-player/) |
| `componentAudioPlayer` | a compact player for sounds | [Audio player](/en/books/demo/components/audio-player/) |
| `componentGallery` | a strip of images with their captions, which visitors browse and enlarge | [Gallery](/en/books/demo/components/gallery/) |
| `componentSlider` | a range with marked steps, such as the stages of a project | [Slider](/en/books/demo/components/slider/) |
| `componentMermaid` | Mermaid diagrams; see [Diagrams and code blocks](#diagrams-and-code-blocks) | [Mermaid diagrams](/en/books/demo/components/mermaid-diagrams/) |
| `componentFlowchart` | flowcharts drawn by flowchart.js | [Flowcharts](/en/books/demo/components/flowcharts/) |
| `componentVegaLite` | Vega-Lite charts | [Vega-Lite charts](/en/books/demo/components/vega-lite-charts/) |
| `componentAnywidget` | widgets, small interactive programs of your own, which a text shows with `{anywidget}`; see [Widgets](#widgets) | [Widgets](/en/books/demo/widgets/) |
| `componentLiveDemo` | Markdown that visitors edit beside its result; see [Markdown in the browser](#markdown-in-the-browser) | [Live demo](/en/books/demo/components/live-demo/) |
| `componentFlower` | an experimental flower that loses a petal at each click | [Flower](/en/books/demo/components/flower/) |

## Files and usage

A component is a directory `components/<name>/`, named with Latin letters and digits starting with a letter. It holds:

- `<name>.html`: its template, the only required file. It can link to its own `<name>.css` and `<name>.js`.
- `<name>.data.js`: optional; it checks settings and prepares template values.
- Other files, which are published under `/components/<name>/`.

A name that starts with `.` or `_` is left out: such a file or directory of a component is not published, wherever it lies in the component's directory. Such a directory in `components/` is no component. Use these names for what the browser does not need: notes such as `_README.md` and a module that a data file imports. Place such a module beside the data file, as `_helpers.js`, or in `components/_shared/` for several components.

`components/shared/` is no component either: it holds the browser files that several components share, such as the script and the stylesheet of the players. The build publishes it under `/components/shared/` but leaves out names that start with `.` or `_`. A template links to the published files as to its own. A component of your own cannot be named `shared`.

A component gets its values and is shown as follows:

- `_content/<language>/components/<name>.md` supplies localised front matter and Markdown.
- `components.<name>` in `blyss.config.js` supplies the default settings, which a block overrides for one occurrence.
- A template can use `{{<name>}}`; in code, the placeholder stays text.
- A [block](#blocks) displays the component in a page, a post, a doc or a [fragment](/en/books/blyss/authoring/pages-and-posts/#fragments-and-components) and can give that occurrence values of its own.
- Components can appear several times on one page.

The starter's components keep their localised default texts in `_content/<language>/components/`; `blyss.config.js` explains their settings. Gallery images are in `static/assets/img/blyss/gallery/`. Each occurrence is an independent custom element.

## Components of the hero and the overlay

`_content/<language>/hero.md` and `overlay.md` show the components of the two [regions](/en/books/blyss/templates/#hero-and-overlay), as a page shows them:

- Every component of the website can stand there, the diagrams and the live demo as well.
- An empty [block](#blocks) shows a component as it is; options and a body give it settings and a text of its own.
- The text of a region's component stands in its block: `title` among the settings, the text itself below the second `---`. A block without a text shows that of `components/<name>.md`, like every other occurrence of the component. A block without a `title` shows none.
- The components appear where the file has them, among its text and its cards.
- A name in braces that is neither a component nor a directive stops the build here, eg a misspelt one. Elsewhere, its block stays code or text.
- A line `<!--` above a component and a line `-->` below it hide it, whatever it holds. Such a comment ends only at a line that ends in `-->`. The arrows within the lines of a diagram do not end it. A comment without such a line stops the build. The starter's `overlay.md` holds each of its components with its settings, most of them hidden in this way. The slider and the flower also have a text of their own there.
- Each language has its own files, so a region can differ between languages.

This example puts a slider at the end of the English overlay, with its own title and text:

````markdown
```{componentSlider}
---
title: Progress
start: 0
end: 10
steps:
  - value: 5
    description: Halfway
---

How far along are you?
```
````

A setting that a block leaves out comes from `components.componentSlider` in `blyss.config.js`; the starter's blocks leave the libraries of the diagrams to that file. The description of a step is a text here, since the file of the region belongs to one language. In `blyss.config.js`, the description is an object with a text for every language.

Websites made with 1.0.0 placed a block above or below the cards of its region with `regionPosition`. The build stops at the setting: move the block to where the region should show it, and remove the setting.

Earlier websites switched the components of a region on and off with `hero.components` and `overlay.components` and named them `<name>Hero` and `<name>Overlay`. The build stops at each of these and tells what to write instead:

1. Name each component of a region in a block in `hero.md` or `overlay.md`. The block takes the settings and the text of the component's former variant.
2. Rename the settings and the texts that pages still show to `components.<name>` and `components/<name>.md`. Name the component `<name>` instead of `<name>Hero` and `<name>Overlay`.
3. In region templates of your own, show the file of the region with `{{content}}`; [Hero and overlay](/en/books/blyss/templates/#hero-and-overlay) explains how.

## Blocks

A *block* is a [directive](/en/books/blyss/authoring/markdown-spice/#directives) with the name of a component of the website. Its options are the settings of that occurrence, and its body is the text:

````markdown
```{componentGallery}
---
title: Our trip
heightOverall: 12rem
---

- ![The harbour](/assets/img/trip/harbour.jpg) Arriving at dawn
- ![The lighthouse](/assets/img/trip/lighthouse.jpg)
```
````

The text after an image of the gallery in its list item belongs to that image, here "Arriving at dawn". The gallery shows it below its strip while the image is in the centre, and below the expanded image.

Options and body are optional:

- Options stand between two lines of `---` (as above) or as lines of `:key: value`, such as `:heightOverall: 12rem`.
- They merge with and override the component text's front matter; options matching settings also override the configuration.
- JSON values such as `5`, `true`, `"5"` and `[1, 2]` keep their types; other values are text.
- Between two lines of `---`, an option without a value holds the lines below it: a list or group of fields. The `steps` of the slider above are an example; see [front matter](/en/books/blyss/authoring/pages-and-posts/#front-matter-and-urls).
- `title` is the heading of the component, or the caption of a diagram. Without it, the component shows none. Screen readers then name it by `ariaLabel` from its text in `_content/<language>/components/`; a diagram has no such name.
- The block body replaces the component's body; without a body it keeps it.
- An empty block, only its two fences, shows the component as it is.
- A block has no argument: a text after the name in braces stops the build.
- Invalid settings stop the build with the source file named.

Blocks work wherever other directives do, also within a list, a quotation, a grid, a callout or a footnote:

````markdown
::::{grid} 1 1 2
:::{card} How spicy?
```{componentSlider}
```
:::
:::{card} Our trip
```{componentGallery}
```
:::
::::
````

There are two exceptions:

- A card with a URL is a link as a whole, which would cover the controls of a component. The build therefore stops there.
- The text of a component shows no other component: a block in it stays code.

Use a longer outer fence if the body contains fenced code. A component cannot have the name of a directive of Blyss, such as `card`.

Myst has no components of a website, but its plugins add directives in the same way. The syntax is therefore the same. A text that you take to Myst, however, needs a plugin with a directive of the component's name.

Websites made with 1.0.0 named a component in double braces, as the templates still do. In Markdown, the build stops at such a block and tells what to write instead.

## Component templates and data

Template placeholders are resolved in this order, with later values replacing earlier values of the same name:

1. `{{baseUrl}}`, the URL of the website (`site.baseUrl`), and `{{basePath}}`, the path of a website [below a path](/en/books/blyss/deployment/#below-a-path).
2. Language labels, `{{<key>Label}}`.
3. Scalar settings, `{{<setting>}}`.
4. Front-matter fields and `{{content}}`.
5. Values returned by the data file.
6. `{{id}}`, unique per occurrence, such as `componentSlider-1`.

Labels, settings and front matter are HTML-escaped; data-file values are inserted as returned, so the data file escapes them where needed. A placeholder without a value is empty, as for a field that a text lacks.

The optional data file exports a function, called for each language and block before the previous output is deleted:

```js
export default function ({ settings, languageKey, content, texts, source, frontMatter, escapeHtml, refuse }) {
  const { columns = 2 } = settings;
  if (!Number.isInteger(columns)) throw refuse("columns", columns, "a whole number");
  return { columns, language: `<p>${escapeHtml(languageKey)}</p>` };
}
```

The function receives, among others:

- `content`: the rendered HTML.
- `source`: the original text.
- `frontMatter`: the fields of the text.
- `texts`: the HTML texts started by `###` headings.
- `basePath`: the path of a website below a path, for a URL that the data file writes.
- `labels`: the labels of the language.
- `renderDocument`: a function that returns the HTML of a Markdown text. It reads this text like that of a page, a post or a doc; only a citation stays as it is written.
- `refuse`: creates a setting error naming the component.
- `urlOf`: an asynchronous function that returns the URL of the file that a setting names, as in `await urlOf("cover", cover)`. It finds the file as [widgets](#files-of-a-widget) find theirs and publishes it if need be. If the file is missing, the function stops the build. With `{ module: true }` as a third argument, it also refuses JSX and Typescript that no browser can run. With this argument, it also warns of a module that imports a package by its name.
- `block`: whether a block in a text shows the component. Otherwise the call concerns the component as it is, which each build prepares.

The data file receives block overrides in the same way as ordinary settings and text.

Beside this function, a data file can export:

- `code`: with `true`, the text of the component is code or data and no Markdown. The component gets it as it is written.
- `languages`: the languages of the [code blocks](#diagrams-and-code-blocks) that the component shows.
- `directives`: further directives that show the component, such as those of Myst. As in a plugin of Myst, each has a `name`. `arg` is the setting that the text after the name sets. `options` lists the settings that the directive can have. `ignores` lists those options of Myst that change nothing; the build warns of them. Any other option stops the build; without `options`, a directive can have any setting.
- `renderer`: see [Markdown in the browser](#markdown-in-the-browser).

This is how the starter's widgets do it:

```js
export const directives = [{ name: "anywidget", arg: "module", options: ["css", "class"] }];
export const code = true;
```

### Markdown in the browser

Blyss normally turns Markdown into HTML once, when it builds the website: visitors receive finished pages. A few components have to do this later, in the visitor's browser, because the Markdown only exists there. The live demo is one: it shows the result of a text while a visitor types it. For such a component, Blyss publishes its *renderer*: the part of Blyss that turns Markdown into HTML. A text in the browser therefore looks exactly like the same text on a page.

For authors, this means:

- You need to do nothing: the live demo works as it is.
- The renderer is about 1 MB of Javascript. Browsers load it only on a page with such a component, and only when the component needs it.
- A website without such a component does not publish the renderer. The starter's home pages show the live demo: remove the block `{componentLiveDemo}` from `pages/index.md` in each language to do without it.

For the developer of a component, one line in the component's data file asks for the renderer:

```js
export const renderer = true;
```

The build then publishes the modules with which it reads Markdown itself and the libraries that they use. Both are at `/components/blyss-renderer/`. A script of the component imports the renderer from there:

```js
const { renderDocument, withBasePath, withExternalLinks } = await import("../blyss-renderer/renderer.js");
const html = withBasePath(withExternalLinks(renderDocument(markdown, "this text", labels), baseUrl), basePath);
```

- `renderDocument(markdown, name, labels)` returns the same HTML as the function of that name in the data file. `name` names the text in an error message, and `labels` are those of a language.
- `withExternalLinks(html, baseUrl)` opens the links to other websites in a new tab, as the build does on every page.
- `withBasePath(html, basePath)` gives root-relative URLs the path of a website below a path.
- A text that cannot be read throws an error with the message of the build.

The renderer is large. Import it only when the script needs it, as the live demo does. It is published under Blyss's licence, the GPL-3.0. The licences of marked, Temml and highlight.js are published beside it.

## Players

The starter includes three players, which play a playlist, item after item:

- `componentVideoPlayer`: videos, from files, streams, Youtube and Vimeo.
- `componentAudioPlayer`: audio files and streams.
- `componentMediaPlayer`: all of these, images and texts.

The [demo](/en/books/demo/components/media-player/) shows each of them. A player's block holds its playlist: the first list of its text, one item per line. The text before the list introduces the player.

- A link plays its target, and its text is the item's title. The target is a video or an audio file, a stream, or a video on Youtube or Vimeo. A stream uses HTTP Live Streaming (HLS) or Dynamic Adaptive Streaming over HTTP (DASH). HLS files end in `.m3u8`, DASH files in `.mpd`.
- An image after the link is the item's poster, and a further link to a Webvtt file (`.vtt`) gives its subtitles. The text of that link is the name of the subtitles. The rest of the item is its caption. The name of the file can give the language of the subtitles, as `dawn.de.vtt` does; otherwise, they are in the page's language. With subtitles in several languages, the subtitles button switches from one to the next. Subtitles from another website need its permission for cross-origin resource sharing (CORS); the video then needs it as well.
- In the media player, an image shows itself, and its alt text is its title. An item without a link or an image is a text that shows itself. Its first words are its title, in at most 40 characters. A text may hold several paragraphs: indent each further one below its item, after a blank line. The media player's playlist shows each item's type before its title: video, audio, stream (HLS and DASH), image or text. Below its screen, the media player names the playing item with its caption. A text is the exception, as the screen shows it in full.

```markdown
- [Dawn](/assets/media/dawn.mp4) ![A lake at dawn](/assets/img/dawn.jpg) The sky turns blue [English](/assets/media/dawn.en.vtt) [German](/assets/media/dawn.de.vtt)
- [A live stream](https://example.com/live/index.m3u8)
- [A video on Youtube](https://www.youtube.com/watch?v=aqz-KE-bpKQ)
```

A player refuses an item that it cannot play and stops the build. The audio player, for instance, refuses a video on Youtube. Without Javascript, the playlist remains a list of links. A player loads a file from another website or a stream only when a visitor plays it.

Each player shows simple or full controls, always in one row. Simple controls play, pause, seek, mute, set the volume and skip to the next or the previous item. In the video and the media player, they also show subtitles and full screen. Full controls add the speed, shuffle, repeat, picture in picture and a button that shows and hides the playlist. The subtitles, repeat, shuffle, the speed and picture in picture sit in the settings menu. The button with the gear opens this menu; it stands at the right end of the row, before full screen. With simple controls, the gear shows only for an item with subtitles. Where the row is too narrow (as on a phone), the time, the sound and the playlist button fold away. A button with an arrow then shows them in place of the other controls.

These settings apply to one player in its block and to all of them in `blyss.config.js`:

| Setting | Values |
| --- | --- |
| `mode` | `inline` (the default) shows the player in the page; `modal` shows a button in its place, which opens the player in an overlay. If an item has a poster, the button shows the first one. |
| `controls` | `simple` (the default of the video and the audio player) or `full` (that of the media player) |
| `showPlaylist` | whether the playlist shows at the start. With `false`, it starts hidden; the playlist button shows it, with simple controls too. |
| `width` | `auto` (the default) or a CSS length, such as `40rem` or `80%`: the width of the player in the page, or of its overlay. |
| `height` | `auto` (the default) or a CSS length without `%`: the height of the screen in the page and in the overlay (not for the audio player). |
| `aspectRatio` | the width and the height of the screen, such as `16/9`, while `height` is `auto`; not for the audio player |
| `repeat` | `off`, `all` (start the playlist anew after its last item) or `one` (repeat each item) |
| `autoplayNext` | whether the next item plays once one has ended |
| `shuffle` | whether a player plays its items in random order |
| `imageDuration`, `textDuration` | how long the media player shows an image or a text, such as `6s` |
| `textStyle` | `plain` (the default) or `statement`: the latter makes the media player show centred text on the theme's gradient, in letters that grow with the screen. |
| `libraryHls`, `libraryDash` | the URLs of hls.js and dash.js |

With `width: auto`, a player fills its place in the page and its overlay suits the window. Visitors close the overlay with its button or Esc, which pauses the player. Closing the overlay of the website pauses the players in it as well. The media player has keyboard shortcuts while the focus is in it. Space or `k` plays and pauses, and `m` mutes. The left and right arrow keys go back and forward five seconds; the up and down ones change the volume. `f` shows full screen and `c` the subtitles, while `n` and `p` skip to the next and the previous item.

A video on Youtube or Vimeo shows a notice instead of its player: the page sends nothing to Youtube or Vimeo until a visitor agrees to load the video. An image from Youtube or Vimeo (such as their picture of a video) stops the build: use a copy on your website as the video's poster instead. Youtube's player comes from `youtube-nocookie.com`. Each player's texts (its labels and the notice among them) are in `_content/<language>/components/`.

Most browsers play these streams only with hls.js and dash.js, which a player loads when a stream plays. They come from Jsdelivr by default: see [Host diagram libraries yourself](#host-diagram-libraries-yourself) to host them yourself.

## Diagrams and code blocks

The starter includes three diagram components, each for the fenced code blocks of its languages:

- Mermaid: `mermaid`. The directive `{mermaid}` of Myst shows such a diagram too, and can have a `title` and a `theme`.
- flowchart.js: `flowchart` or `flow`.
- Vega-Lite: `vega-lite`.

See [Markdown spice](/en/books/blyss/authoring/markdown-spice/#diagrams) for examples. The browser loads each library only when a diagram comes near the window or its overlay opens. Code remains visible without Javascript or if drawing fails. Localised component files provide error messages and flowchart yes/no labels.

Each diagram's settings and library URLs are documented in `blyss.config.js`. A block such as `{mermaid}` or `{componentFlowchart}` supplies a title and settings for one diagram, followed by its code. Vega-Lite expects JSON and stops the build if it is invalid; `"width": "container"` makes a chart as wide as the text. Diagrams inherit the surrounding font; flowchart colour is set in `components/componentFlowchart/componentFlowchart.css`.

A component can claim fenced-code languages by exporting `languages`, for example `export const languages = ["mermaid"];` from its data file:

- Code is passed as-is as `source`, escaped as `{{content}}`, and `texts` is empty.
- The ordinary code fence uses the base component's settings and text; a named block supplies overrides.
- A language can belong to only one component, and `languages` must be a list of words.
- Such a fence also shows its component within a list, a quotation or a directive. In a card with a URL, however, the build stops.

### Host diagram libraries yourself

By default the libraries come from Jsdelivr, exposing the visitor's IP address to it. To avoid this, copy the following files into `static/assets/` and point the corresponding settings in `blyss.config.js` at their local `/assets/...` URLs:

| Setting | Source files | Example URL |
| --- | --- | --- |
| `componentMermaid.library` and `componentLiveDemo.libraryMermaid` | npm `mermaid@12.3.0`: `dist/mermaid.esm.min.mjs` and `dist/chunks/mermaid.esm.min/` | `/assets/mermaid/mermaid.esm.min.mjs` |
| `componentFlowchart.libraryRaphael` | npm `raphael@2.3.0`: `raphael.min.js` | `/assets/flowchart/raphael.min.js` |
| `componentFlowchart.libraryFlowchart` | [flowchart.js v1.18.1](https://github.com/adrai/flowchart.js/tree/v1.18.1/release): `release/flowchart.min.js` | `/assets/flowchart/flowchart.min.js` |
| `componentVegaLite.libraryVega` | npm `vega@6.4.0`: `build/vega.min.js` | `/assets/vega/vega.min.js` |
| `componentVegaLite.libraryVegaLite` | npm `vega-lite@6.5.0`: `build/vega-lite.min.js` | `/assets/vega/vega-lite.min.js` |
| `libraryHls` of the players | npm `hls.js@1.7.5`: `dist/hls.min.mjs` | `/assets/hls/hls.min.mjs` |
| `libraryDash` of the players | npm `dashjs@5.3.0`: `dist/modern/esm/dash.mediaplayer.min.js` | `/assets/dash/dash.mediaplayer.min.js` |

`npm pack mermaid@12.3.0` downloads an archive without installing it: unpack it, and copy the chunks of Mermaid with the same relative path. Keep the paired Vega/Vega-Lite and Raphaël/flowchart.js versions compatible when updating. Library URLs must start with `https://` or `/`. On a website below a path, the components put that path before a URL that starts with `/`.

## Widgets

A *widget* is a module of Javascript that fills its place on a page with something of its own. Examples are a form, a game or a calculator. A widget follows the [specification of anywidget](https://anywidget.dev/en/afm/), like widgets in [Myst](https://mystmd.org/guide/widgets), Jupyter Book 2 and Jupyter notebooks. One module can therefore serve them all, within the [limits of each](#what-a-widget-can-rely-on). The directive `{anywidget}` of Myst shows it:

````markdown
```{anywidget} /widgets/counter.mjs
:css: /widgets/counter.css

{ "label": "Guests", "value": 3 }
```
````

- The text after the name is the path of the module.
- `css` is the path of a stylesheet, and `class` names classes for the element that holds the widget.
- The text is the data of the widget, an object in JSON. Without it, the widget starts without data.

The starter's component `componentAnywidget` serves this directive. A block `{componentAnywidget}` with the path in its setting `module` shows the same widget. Write `{anywidget}` all the same: Myst knows only this name, and a misspelt option stops the build. The block would ignore it.

The browser loads the module when the widget comes near the window. If the widget cannot be shown, a message tells why. Without Javascript, a text takes its place. The message and the text are in `_content/<language>/components/componentAnywidget.md`. As with other components, a widget cannot stand in a card with a URL.

{cite}`manz2024anywidget` explain the idea behind such widgets in their paper on anywidget. The [source of anywidget is on Github](https://github.com/manzt/anywidget).

### Write a widget

This is the whole of `widgets/counter.mjs`:

```js
export default {
  render({ model, el, signal }) {
    const button = document.createElement("button");
    const show = () => { button.textContent = `${model.get("label")}: ${model.get("value")}`; };
    button.addEventListener("click", () => model.set("value", model.get("value") + 1), { signal });
    model.on("change:value", show);
    show();
    el.append(button);
  }
};
```

- `model` holds the data: `get` reads a value, and `set` changes it. `on` and `off` start and stop listening to its changes, as in `change:value`. A page keeps no change: it starts with the data of its text each time it loads. `save_changes` and `send` reach Python in a notebook but do nothing here.
- `el` is the element to fill. It stands in a *shadow root*: the styles of the widget do not reach the page. Those of the page do not reach the widget either, except for its font and its colours.
- `signal` tells that the widget has gone from the page, for what is to be cleaned up. Myst does not give it yet.
- A module can also export `initialize`, which runs before `render`. Alternatively, it exports one function that returns both.

A module in Javascript (`.mjs` or `.js`) is finished: Blyss publishes it as it is, as Myst does, and a browser runs it without further help. A widget can also be written in JSX or Typescript and use packages of npm, such as React. Blyss then makes the module of it: see [Widgets with packages and React](/en/books/blyss/components/widgets-with-packages/).

### What a widget can rely on

Blyss supports a named part of the [specification of anywidget](https://anywidget.dev/en/afm/) as of anywidget 0.11: all that one widget needs for itself. It does not support widgets that use other widgets, and therefore does not claim the whole specification. The theme of Myst supports a smaller part so far:

| Part of the specification | Blyss | Theme of Myst |
| --- | --- | --- |
| `render` with `model` and `el`, and the function for cleaning up that it returns | yes | yes |
| `get`, `set` and `on` with `change:<name>` | yes | yes |
| `initialize`, which ends before `render` starts | yes | yes |
| A function as the default export, which returns both | yes | no: the widget stays empty |
| `signal` | yes | no: it is missing |
| `off` | yes | no: it throws an error |
| `save_changes` and `send` | do nothing, as no Python listens | no: they throw an error |
| `host.getWidget` and `host.getModel`, for other widgets | no: they refuse with an error | no: `host` is missing |
| An object that `initialize` returns for other widgets | no: it is ignored | no: it causes an error once the widget goes |

The two also differ in details. Blyss calls a listener without an argument, as the specification asks, while Myst hands it an event. In Blyss, `set` with the same value is no change; in Myst, it is one.

A widget runs in both if it keeps to these rules:

- Export an object with `render`, not a function.
- Return nothing or a function from `initialize`, never an object.
- Read the new value in a listener with `model.get`, not from an argument.
- Return a function from `render` for what is to be cleaned up. If you use `signal`, write `signal?.addEventListener(…)`.
- Call `save_changes` only for Jupyter, and catch its error: `try { model.save_changes(); } catch {}`.
- Do without `off`: the listeners of a model go with its widget.

This table was tried, not only read: the same small widgets run in Blyss and in Myst (`mystmd` 1.15.0, 31 December 2026). They lie in [`test/widgets/`](https://github.com/Blooniverse/Blyss/tree/main/test/widgets) of the repository. A website that Myst has built loads each page anew, so its widgets clean up nothing there; those of its live server do.

### Files of a widget

Paths mean the same as in Myst:

| Path | File |
| --- | --- |
| `/widgets/counter.mjs` or `/widgets/counter.js` | in the folder of the website: here in `widgets/`, which is published at `/widgets/` |
| `/widgets/counter.js`, if `widgets/` holds `counter.jsx`, `.tsx` or `.ts` instead | the module that Blyss makes of this source |
| `./counter.mjs` or `counter.mjs` | beside the Markdown file |
| `https://example.org/counter.mjs` | on another website |

- A path that starts with `/` also finds a file in `static/`, as every link of Blyss does. This goes beyond Myst.
- Keep a widget of several files in `widgets/`. Myst copies only the module that the text names, so for both tools, a module is a single file. A file elsewhere (such as one beside the text) is published alone and under a name of its own. It therefore cannot load the files beside it.
- A widget can have a directory of its own: the text names `widgets/counter/counter.mjs` as `/widgets/counter/counter.mjs`. The starter keeps its widgets in `widgets/blyss/`, apart from yours. A source can have one too if it is named after it, such as [`widgets/counter/counter.jsx`](/en/books/blyss/components/widgets-with-packages/#which-files-do-what).
- `directories.widgets` in `blyss.config.js` names another directory than `widgets/`. In it, a name that starts with `.` or `_` is not published.
- In `blyss.config.js`, a relative path starts at the folder of the website.
- A missing file stops the build, and so does a file that both `widgets/` and `static/widgets/` hold.

Blyss differs from Myst in three points:

- **Data**: Myst also reads JSON5, such as data with comments. Blyss would need a further dependency for it, so any other text than JSON stops the build. Plain JSON works in both.
- **Other websites**: Myst copies a module from another website when it builds. With Blyss, the browser of a visitor loads it from there. This tells that website the visitor's IP address, and that website has to allow the loading. A copy in `widgets/` avoids both.
- **Sources**: Myst publishes finished modules only. Blyss also makes modules of [sources](/en/books/blyss/components/widgets-with-packages/), and tells how one widget serves both.
