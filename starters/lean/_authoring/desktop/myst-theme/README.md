# Blyss theme for Myst and Jupyter Book 2

With this theme, [Myst](https://mystmd.org/) and [Jupyter Book 2](https://jupyterbook.org/) show the texts of this website in its own look. Its pages are plain HTML that can be read without Javascript.

What Myst calls a theme is more than colours and fonts: it is the program that makes the pages, the navigation, the lists and the search. This folder also holds a plugin, with which Myst reads the directives of Blyss.

Blyss itself neither needs nor publishes this folder: delete it if you don't use Myst.

Status: experimental, version 0.1.0. It was tested with `mystmd` 1.15.0 and Jupyter Book 2.2.0.

## What it adds

| Feature | Theme of Myst | This theme |
| --- | --- | --- |
| Several languages with a switcher and `hreflang` | no | yes |
| Posts, tag pages and a tag cloud | no | yes |
| RSS feeds and JSON-LD | no | yes |
| Media, video and audio player, gallery and slider | no | yes, with the plugin |
| Search, `{anywidget}`, citations, tabs, cards and proofs | yes | yes |
| Outputs of notebooks and running code | yes | no |
| Dark mode and previews of references | yes | no |

## Get started

1. Create `myst.yml` in the folder of the website:

   ```yaml
   version: 1
   project:
     title: My Website
     bibliography: [_content/bib/sources.bib]
     plugins:
       - _authoring/desktop/myst-theme/plugin/blyss.mjs
     toc:
       - file: _content/en/books/demo/index.md
       - pattern: _content/en/books/demo/**/*.md
       - pattern: _content/en/posts/*.md
       - file: _content/de/books/demo/index.md
       - pattern: _content/de/books/demo/**/*.md
       - pattern: _content/de/posts/*.md
   site:
     template: _authoring/desktop/myst-theme
     options:
       url: https://example.com
       folders: true
       languages: [en, de]
   ```

2. Let Myst find the images, on Linux and Macos:

   ```bash
   ln -s static/assets assets
   ```

3. Start or build the website of Myst:

   ```bash
   npx mystmd start          # or: jupyter book start
   npx mystmd build --html   # or: jupyter book build --html
   ```

   The result lies in `_build/html/`. Add the line `_build/` to `.gitignore`.

Without the option `url`, the website has no sitemap, feeds, JSON-LD or canonical links: all of them need its address. Set the environment variable `BASE_URL`, such as `/docs`, for a website below a path.

## Without a website of Blyss

Each release of Blyss from 2.0.0 on brings the theme and its plugin as two files, which Myst downloads by itself. `myst.yml` names them with the version that you want:

```yaml
version: 1
project:
  title: My Book
  plugins:
    - https://github.com/Blooniverse/Blyss/releases/download/v2.0.0/blyss-myst-plugin.mjs
site:
  template: https://github.com/Blooniverse/Blyss/releases/download/v2.0.0/blyss-myst-theme.zip
  options:
    url: https://example.com
    folders: true
```

Use the same version for both. Myst keeps what it has downloaded in `_build/`, so a new version in the address makes it download anew.

## How it arranges the texts

- **Languages**: the address of a page starts at the folder of its language, as in Blyss. `_content/en/books/demo/index.md` becomes `/en/books/demo/`. The first language of `languages` is the default. Leave the option out for a website with one language.
- **Translations**: texts with the same `translationKey` translate each other.
- **Drafts**: a text with `draft: true` shows in `start` and is left out of `build --html`, with its source and its images. As in Blyss, a value other than `true` or `false` stops the build. This needs the plugin, which reads the front matter between lines of `---` at the start of a file.
- **Posts**: a file in a folder named `posts` is a post. Posts appear at `/en/posts/` and in `/en/feed.xml`, newest first.
- **Tags**: the `tags` in the front matter make the tag cloud at `/en/tags/` and a page for each tag. A text shows its tags from A to Z. To show them in the order of its front matter, set the option `tag_order: author` in `myst.yml`; Myst does not read `tags.order` in `blyss.config.js`.
- **Directives**: the plugin adds `{componentMediaPlayer}`, `{componentVideoPlayer}`, `{componentAudioPlayer}`, `{componentGallery}`, `{componentSlider}`, `{contribution}` and `{recentPosts}`.

[`template.yml`](template.yml) lists all options, such as `publisher`, `logo`, `favicon`, `style`, `margin` and `hide_search`.

## Your own look

The theme holds copies of the stylesheet, the scripts, the components and the labels of the website. After a change to these, copy them again:

```bash
node _authoring/desktop/myst-theme/scripts/sync.js
```

This also brings the labels of a further language, if `blyss.config.js` has one. What only this theme adds to the look is in `assets/css/theme.css`.

## Limits

- **Notebooks**: their text and code show, but not their outputs. The build names each page that has some.
- **Other components**: the live demo, the flower, flowcharts, Vega-Lite charts, the hero and the overlay are not part of this theme. Myst reports them as unknown directives.
- **Blocks without a text**: a component shows what its block holds. It does not fall back to the texts in `_content/<language>/components/`.
- **Messages**: Myst reports `translationKey`, `dateModified` and `draft` as "extra key ignored". The plugin passes them on all the same.
- **File names**: Myst needs a letter from A to Z in the name of a file, such as `overview-概要.md`; a leading number does not count. The build names a page that it has to leave out.
- **Words by Myst**: Myst itself writes "Figure 1" in English. Change it with `numbering` in `myst.yml`.
- **Other servers**: the browser loads Mermaid from jsdelivr.net once a diagram comes into view. Streams in the players load their libraries from there too.
- **Sphinx**: the website has no `objects.inv`, so projects of Sphinx cannot refer to it. Projects of Myst can.
- **Young interface**: Myst may still change what a theme gets.

## How it works

- `src/render.js` writes the website for `build --html`, and `src/start.js` serves it for `start`. Neither needs a package, as Myst installs none when it builds.
- `src/tree.js` turns the syntax tree of Myst into HTML. It names each type of node that it does not know, rather than dropping it silently.
- `vendor/highlight.mjs` is highlight.js 11.13.0 with its common languages, under a [licence of its own](vendor/highlight.LICENSE.txt). All else is under the GNU General Public License v3.0, as Blyss is.
