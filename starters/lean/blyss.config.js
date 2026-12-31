// Blyss website configuration.
// Values marked "CHANGE BEFORE PRODUCTION" are neutral placeholders.
//
// The settings, in the order of this file:
//   1. site                    the name, the URL, the publisher and the languages
//   2. pagination              the length of the lists of posts
//   3. books                   the books of the documentation
//   4. mainNavigation          the links of the top bar
//   5. layout                  the margin, the paddings and the alignments
//   6. overlay                 the pages of the overlay
//   7. synchroniseHeroOverlay  the overlay as a copy of the hero
//   8. components              the settings of each component
//   9. directories             the directories of the website
//  10. server                  the address and port of the local server
//  11. hosting                 the hosts that the build writes configuration files for
//  12. feeds                   the RSS feeds of the posts and of the books
//  13. exports                 the Markdown of each page, /llms.txt and the JSON-LD of each language, for AI agents and other programs
//  14. markdown                what reads the Markdown
export default {
  // 1. Site
  site: {
    name: "My Website", // CHANGE BEFORE PRODUCTION
    baseUrl: "https://example.com", // CHANGE BEFORE PRODUCTION: canonical, hreflang and JSON-LD URLs use it; with a path, as in "https://example.com/docs", the website lies below that path
    defaultLanguage: "en", // the language of / and /404.html, one of the languages below (the first, if omitted); see _content/en/books/blyss/configuration.md
    languageSwitcher: true, // or false, which hides the language switcher of the top bar; the hreflang alternates remain
    // Dedicated RDF graph nodes (serialised as JSON-LD):
    publisher: {
      type: "Organization", // or "Person"
      name: "Example Publisher", // CHANGE BEFORE PRODUCTION
      url: "https://example.com" // CHANGE BEFORE PRODUCTION
    },
    // Optional: authors whom a text names by their id, as in "authors: ada", their institutions, and the licence of all
    // texts without one of their own; _content/en/books/blyss/authoring/pages-and-posts.md tells more.
    // authors: [{ id: "ada", name: "Ada Lovelace", orcid: "0000-0002-1825-0097", affiliations: ["examples"] }],
    // affiliations: [{ id: "examples", name: "University of Examples", url: "https://example.com" }],
    // license: "CC-BY-4.0", // or the URL of a licence
    // Optional: the prefixes of further vocabularies for the JSON-LD, and statements about the website, as nodes in JSON-LD;
    // the same file tells more.
    // vocabularies: { dcterms: "http://purl.org/dc/terms/" },
    // statements: [{ "@id": "#publisher", "dcterms:subject": { "@id": "https://example.com/topics/computing" } }],
    // Optional: true describes the turns of humans and AI agents in the JSON-LD with PROV-O, a vocabulary for provenance;
    // _content/en/books/blyss/agentic-co-authoring.md tells more.
    // provenance: true,
    // The languages, in the order of the language switcher. A key such as "en" names the language's directory in _content/
    // and starts its URLs; every language needs a label, a locale and the same labels.
    // _content/en/books/blyss/configuration.md tells how to add one.
    languages: {
      en: {
        label: "English",
        locale: "en",
        description: "A bilingual website built with Blyss.", // CHANGE BEFORE PRODUCTION
        labels: {
          mainNavigation: "Main navigation",
          home: "Home",
          about: "About",
          github: "Blyss on Github",
          language: "Language",
          recentPosts: "Recent posts",
          posts: "Posts",
          tags: "Tags",
          tag: "Tag",
          page: "Page",
          pagination: "Pagination",
          newerPosts: "Newer posts",
          olderPosts: "Older posts",
          readMore: "Read more", // the cards of the archive and the tag pages; the labels below, down to loadingPosts, are those of the archive
          allPosts: "All posts",
          undated: "Undated",
          updated: "updated", // before the dateModified of a text, as in "2026-11-10 (updated 2026-11-12)"
          loadingPosts: "Loading older posts…",
          allTexts: "All texts", // the tag pages, which list pages and docs too, down to loadingTexts
          newerTexts: "Newer texts",
          olderTexts: "Older texts",
          loadingTexts: "Loading older texts…",
          details: "Details", // the button above the dates, the authors and the tags of a text
          book: "Documentation",
          books: "Books", // the button of the menu of the books in the top bar
          onThisPage: "On this page",
          copyMarkdown: "Copy Markdown",
          markdownCopied: "Markdown copied.",
          markdownCopyFailed: "Could not copy Markdown.",
          markdownCopyUnavailable: "Copying Markdown is unavailable in this browser or context.",
          previous: "Previous",
          next: "Next",
          footnotes: "Footnotes",
          backToText: "Back to the text",
          references: "References", // the list of the sources of {cite}, with the words of its references, down to citationPages
          citationUndated: "n.d.",
          citationIn: "In",
          citationEditor: "Ed.",
          citationEditors: "Eds.",
          citationVolume: "Vol.",
          citationNumber: "No.",
          citationEdition: "ed.",
          citationOrdinals: "st nd rd th", // the endings of 1st, 2nd, 3rd and 4th, or one for all numbers
          citationPage: "p.",
          citationPages: "pp.",
          figure: "Figure", // before the number of a figure, as in "Figure 1"
          attention: "Attention", // the titles of the callouts, such as ```{note}, by their kinds, down to warning
          caution: "Caution",
          danger: "Danger",
          error: "Error",
          hint: "Hint",
          important: "Important",
          note: "Note",
          seealso: "See also",
          tip: "Tip",
          warning: "Warning",
          contributionHuman: "Human", // the kinds of the authors of a {contribution}
          contributionAgent: "AI agent",
          overlay: "Overlay",
          hero: "Highlights",
          close: "Close",
          search: "Search"
        }
      },
      de: {
        label: "Deutsch",
        locale: "de",
        description: "Eine zweisprachige Website, erstellt mit Blyss.", // CHANGE BEFORE PRODUCTION
        labels: {
          mainNavigation: "Hauptnavigation",
          home: "Startseite",
          about: "Über uns",
          github: "Blyss auf Github",
          language: "Sprache",
          recentPosts: "Neueste Beiträge",
          posts: "Beiträge",
          tags: "Schlagwörter",
          tag: "Schlagwort",
          page: "Seite",
          pagination: "Seitennavigation",
          newerPosts: "Neuere Beiträge",
          olderPosts: "Ältere Beiträge",
          readMore: "Weiterlesen",
          allPosts: "Alle Beiträge",
          undated: "Ohne Datum",
          updated: "aktualisiert am",
          loadingPosts: "Ältere Beiträge werden geladen …",
          allTexts: "Alle Texte",
          newerTexts: "Neuere Texte",
          olderTexts: "Ältere Texte",
          loadingTexts: "Ältere Texte werden geladen …",
          details: "Details",
          book: "Dokumentation",
          books: "Bücher",
          onThisPage: "Auf dieser Seite",
          copyMarkdown: "Markdown kopieren",
          markdownCopied: "Markdown kopiert.",
          markdownCopyFailed: "Markdown konnte nicht kopiert werden.",
          markdownCopyUnavailable: "Markdown kann in diesem Browser oder Kontext nicht kopiert werden.",
          previous: "Zurück",
          next: "Weiter",
          footnotes: "Fußnoten",
          backToText: "Zurück zum Text",
          references: "Quellen",
          citationUndated: "o. J.",
          citationIn: "In",
          citationEditor: "Hrsg.",
          citationEditors: "Hrsg.",
          citationVolume: "Bd.",
          citationNumber: "Nr.",
          citationEdition: "Aufl.",
          citationOrdinals: ".",
          citationPage: "S.",
          citationPages: "S.",
          figure: "Abbildung",
          attention: "Achtung",
          caution: "Vorsicht",
          danger: "Gefahr",
          error: "Fehler",
          hint: "Hinweis",
          important: "Wichtig",
          note: "Anmerkung",
          seealso: "Siehe auch",
          tip: "Tipp",
          warning: "Warnung",
          contributionHuman: "Mensch",
          contributionAgent: "KI-Agent",
          overlay: "Overlay",
          hero: "Highlights",
          close: "Schließen",
          search: "Suchen"
        }
      }
    }
  },

  // 2. Pagination
  pagination: { pageSize: 10 }, // texts per archive and tag page, shown as cards, which post-stream.js continues while one scrolls; later pages are at <list>/page/<n>/

  // 3. Books: each directory of _content/<language>/books/ is a book, its name the start of its URLs, as "blyss" is in
  // /en/books/blyss/. Each book has its own start page, index.md, its own navigation and its own links to the previous
  // and the next doc. books orders them, in the menu of the link "blyss:books" of mainNavigation and for blyss new doc,
  // which puts a doc into the first book unless --book names another: the books it names come first, in its order, the
  // others follow by name. _content/en/books/blyss/authoring/books/index.md tells more.
  books: ["blyss", "demo", "myst"],

  // 4. Main navigation: the links of the top bar, in this order, which templates/document.html shows by the
  // placeholder mainNavigation. A translationKey links the page, the post, the doc or the list of that key in the
  // language of each page; a language without it lacks the link. "blyss:posts" and "blyss:tags" are the keys of the
  // archive and of the tags; "blyss:books" links the start page of the book, or, with several books, is a menu of their start
  // pages, with label as its button. label names one of the labels of site.languages as the text of the link, which is the
  // title of the page without it. An href links another website, with a label: { href: "https://…", label: "…" }.
  // An icon, the path of an image in static/, shows that image instead of the text, which becomes its alternative text.
  mainNavigation: [
    { translationKey: "home", label: "home" },
    { translationKey: "blyss:posts", label: "posts" },
    { translationKey: "blyss:tags", label: "tags" },
    { translationKey: "blyss:books", label: "books" },
    { translationKey: "about", label: "about" },
    { href: "https://github.com/Blooniverse/Blyss", label: "github", icon: "/assets/img/blyss/github.svg" } // CHANGE BEFORE PRODUCTION: your repository, or remove the link
  ],

  // 5. Layout: each length is a CSS length in px, rem, vw, vh, vmin or vmax.
  layout: {
    margin: "2vmin", // the space between the frame and the content
    alignHome: "center", // or "left", which aligns all content of the home pages (only the home pages)
    alignOther: "centerLeft", // or "left" or "center" ("centerLeft" centers the content but keeps its text left-aligned), which aligns all content of the other pages (pages, posts, docs, lists and not-found pages); the footer starts on the left on every page
    paddingHero: "1rem", // the space above and below the content of the hero and of what follows it (heroAfter.md)
    alignHero: "centerExtra", // or "left" or "center" ("centerExtra" centers everything apart from the cards, whose texts stay left-aligned), which aligns the content of the hero and what follows it (heroAfter.md)
    paddingOverlay: "1rem", // the space above and below the content of the opened overlay
    alignOverlay: "centerExtra" // or "left" or "center" (as above), which aligns the content of the overlay
  },

  // 6. Overlay: the bar at the bottom of the window whose button opens a panel (templates/overlay.html). It shows
  // _content/<language>/overlay.md in its order: text, cards and components, each component with its settings and
  // its text; a language without content there has no overlay. The hero, the region below the content of the home
  // pages (templates/hero.html), shows _content/<language>/hero.md in the same way and has no settings here.
  overlay: {
    showOn: { // the kinds of pages that have the overlay: the three content types, then the other kinds
      page: true, // the pages in _content/<language>/pages/
      post: true, // the posts in _content/<language>/posts/
      book: true, // the docs of every book, in _content/<language>/books/
      home: false, // the home pages, which have the hero
      list: true, // the archive and the tag pages
      "not-found": true // the "not found" pages
    }
  },

  // 7. Synchronisation: true makes the overlay a copy of the hero. The overlay then shows hero.md, whatever
  // overlay.md says, and overlay.showOn still applies.
  synchroniseHeroOverlay: false,

  // 8. Components: the default settings of the components in components/<name>/, whose texts are in
  // _content/<language>/components/<name>.md. Every instance of a component, in a template or in the Markdown of a
  // page, starts from them; a block overrides any of them, and the text, for that one instance alone, as those of
  // hero.md and of overlay.md do for the hero and the overlay. Each duration is a time in ms or s. The diagrams and the live demo
  // follow below.
  components: {
    // The slider runs through the whole numbers from start to end. Each step marks a value on the way and has a
    // description in every language; change, add or remove steps as you like. In a block, which belongs to one
    // language, a description can be a text alone.
    componentSlider: {
      start: 1,
      end: 10000,
      steps: [
        { value:     1, description: { en: "A Start", de: "Ein Anfang" } },
        { value:  2500, description: { en: "A Quarter", de: "Ein Viertel" } },
        { value:  5000, description: { en: "A Half", de: "Die Hälfte" } },
        { value:  7500, description: { en: "Three Quarters", de: "Drei Viertel" } },
        { value: 10000, description: { en: "And Full", de: "Und Voll" } }
      ]
    },
    // The gallery shows the images that its text lists, side by side, and enlarges the image in its centre, which a
    // click or a touch expands further. The text that follows an image in its list item stands below the gallery
    // while that image is in the centre, and below the expanded image.
    componentGallery: {
      heightOverall: "8rem", // the height of the images: a CSS length in px, rem, vw, vh, vmin or vmax
      heightCenter: "140%", // the height of the image in the centre: a percentage of heightOverall, from 100% up
      heightExpanded: "70%", // the height of the image in the centre after a click or a touch: a percentage of the height of the screen, up to 100%
      animationSpeedScrolling: "400ms", // the time an arrow takes to bring the next image to the centre
      animationSpeedImgEnlargement: "300ms", // the time the image in the centre takes to grow and to expand
      fontSizeText: "80%" // the size of the texts of the images: a percentage of the default text size
    },
    // The flower loses a petal at each click or touch: the petal twirls, falls to the ground and fades there, while
    // its text appears. The texts of the petals are those of its text file: the first for the first petal, and so on.
    componentFlower: {
      petals: 4, // the number of petals, from 3 to 24
      colourSystem: "triadic", // or "complementary": the colours of the petals, the centre and the stem, derived from colourBaseHue
      colourBaseHue: 202, // the hue of the base colour, that of the petals: an angle on the HSL colour wheel, from 0 to 360
      animationSpeedFalling: "3s", // the time a petal takes from the click or the touch to the ground
      animationSpeedText: "3s", // the time the text of a fallen petal takes to appear
      animationSpeedFading: "4s", // the time a fallen petal takes to fade
      opacityFallen: "20%", // what remains visible of a fallen petal: a percentage from 1% to 100%
      fontSizeText: "60%" // the size of the texts of the petals: a percentage of the default text size
    },
    // The players play the items of the list of their text one after another: video and audio files, in static/ or
    // on other websites, HLS streams (.m3u8) and DASH streams (.mpd), and videos on Youtube and Vimeo, whose player
    // the page loads only once a visitor has agreed to it with a click. The media player also shows images and texts,
    // each for a time. The browser loads hls.js or dash.js from these URLs when a playlist holds such a stream, from
    // jsDelivr by default, as the libraries of the diagrams below.
    componentVideoPlayer: {
      mode: "inline", // or "modal": a button in the page opens the player in an overlay
      controls: "simple", // or "full", which adds the speed, shuffle, repeat and picture in picture to the settings menu, and the playlist button
      showPlaylist: true, // or false: the playlist starts hidden, and the playlist button shows it, with simple controls too
      width: "auto", // of the player or its overlay, such as "40rem" or "80%"; "auto" fills its place in the page
      height: "auto", // the height of the screen, such as "20rem"; "auto" follows aspectRatio
      aspectRatio: "16/9", // the width and the height of the screen
      repeat: "off", // or "all", which starts the playlist anew after its last item, or "one", which repeats each item
      shuffle: false, // whether the items play in a random order, which the shuffle button changes
      autoplayNext: true, // whether the next item plays once one has ended
      libraryHls: "https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.mjs", // or your copy, such as "/assets/hls/hls.min.mjs"
      libraryDash: "https://cdn.jsdelivr.net/npm/dashjs@5.3.0/dist/modern/esm/dash.mediaplayer.min.js" // or your copy
    },
    componentAudioPlayer: {
      mode: "inline",
      controls: "simple", // "full" adds the speed, shuffle and repeat to the settings menu, and the playlist button
      showPlaylist: true,
      width: "auto",
      repeat: "off",
      shuffle: false,
      autoplayNext: true,
      libraryHls: "https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.mjs",
      libraryDash: "https://cdn.jsdelivr.net/npm/dashjs@5.3.0/dist/modern/esm/dash.mediaplayer.min.js"
    },
    componentMediaPlayer: {
      mode: "inline",
      controls: "full", // or "simple", which the video and the audio player show by default
      showPlaylist: true,
      width: "auto",
      height: "auto",
      aspectRatio: "16/9",
      repeat: "off", // the repeat button changes it while the media player plays
      shuffle: false,
      autoplayNext: true,
      imageDuration: "6s", // the time an image shows
      textDuration: "10s", // the time a text shows
      textStyle: "plain", // or "statement": a text centred, in letters that grow with the screen, on the theme's gradient
      libraryHls: "https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.mjs",
      libraryDash: "https://cdn.jsdelivr.net/npm/dashjs@5.3.0/dist/modern/esm/dash.mediaplayer.min.js"
    },
    // The diagrams show the fenced code blocks in their languages: mermaid, flowchart or flow, and vega-lite. The
    // browser draws them with the libraries below, which it loads from these URLs when a page shows such a diagram.
    // By default they come from the content delivery network jsDelivr; _content/en/books/blyss/components/index.md tells how to
    // host them yourself.
    componentMermaid: {
      library: "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs", // or your copy, such as "/assets/mermaid/mermaid.esm.min.mjs"
      theme: "neutral" // or "default", "dark", "forest" or "base": Mermaid's themes
    },
    componentFlowchart: {
      libraryRaphael: "https://cdn.jsdelivr.net/npm/raphael@2.3.0/raphael.min.js", // Raphaël, which flowchart.js draws with
      libraryFlowchart: "https://cdn.jsdelivr.net/gh/adrai/flowchart.js@v1.18.1/release/flowchart.min.js",
      lineWidth: 2 // the width of the lines, from above 0 to 10
    },
    componentVegaLite: {
      libraryVega: "https://cdn.jsdelivr.net/npm/vega@6.4.0/build/vega.min.js", // Vega, which Vega-Lite draws with
      libraryVegaLite: "https://cdn.jsdelivr.net/npm/vega-lite@6.5.0/build/vega-lite.min.js",
      renderer: "svg" // or "canvas"
    },
    // The live demo shows the Markdown of its examples beside what Blyss makes of it, and lets visitors edit it. Its
    // examples and its texts are in _content/<language>/components/componentLiveDemo.md. What a visitor writes stays
    // in the browser, which reads it with the renderer of Blyss: the build publishes it with the website.
    componentLiveDemo: {
      rows: 7, // the lines of the editor that are visible at once, from 2 to 40; a text can be longer
      libraryMermaid: "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs", // draws the diagrams, loaded once a text holds one; or your copy, as for componentMermaid
      themeMermaid: "dark" // which suits the dark demo; or "default", "neutral", "forest" or "base": Mermaid's themes
    }
  },

  // 9. Directories
  directories: {
    components: "components",
    content: "_content",
    public: "public", // generated output: deleted and recreated by every build, so keep it a separate subdirectory
    static: "static",
    templates: "templates",
    widgets: "widgets" // published at /widgets/: the modules and stylesheets of the widgets that {anywidget} shows, .mjs and .js as they are, and .jsx, .tsx and .ts as the modules that esbuild makes of them
  },

  // 10. Server
  server: {
    // The address that blyss serve listens on: 127.0.0.1 only for this computer, 0.0.0.0 for every network, as a
    // container needs. --hostbind and the environment variable BLYSS_HOSTBIND come first.
    hostBind: "127.0.0.1",
    // The port, unless --port or the environment variable PORT names another.
    fallbackPort: 3000
  },

  // 11. Hosting: the build writes into public/ the files that make a host redirect / to the default language with
  // HTTP 302 and answer a missing route with /404.html and HTTP 404, as blyss serve does. They follow
  // site.defaultLanguage and the path of site.baseUrl by themselves. "azureStaticWebApps" writes
  // staticwebapp.config.json, "apache" .htaccess, as most shared web hosting reads, "netlify" and "cloudflarePages"
  // _redirects; list any of them, or none. _content/en/books/blyss/deployment.md tells how to configure other hosts.
  hosting: ["azureStaticWebApps"],

  // 12. Feeds: the RSS feeds that the build writes for each language: /<language>/feed.xml of its posts, and one of
  // the docs of each book, feed.xml at the URL of its start page, such as /<language>/books/blyss/feed.xml. Each item
  // has the title, the URL, the description and the date (or dateModified) of its page, and the tags of a post;
  // undated items follow the dated ones.
  // Pages are in no feed. {{feedLinks}} in templates/document.html links each page to the feed of the posts, and a doc
  // to that of its book as well.
  feeds: {
    enabled: true, // or false, which writes no feeds
    maxItems: 20 // the newest items of each feed, from 1 up
  },

  // 13. Exports: the files that the build writes beside the pages for programs that read no HTML, such as AI agents.
  exports: {
    markdown: true, // or false, which writes neither index.md beside the index.html of each page, post and doc nor /llms.txt, which lists them, and hides the button Copy Markdown; a file static/llms.txt of your own takes the place of that list
    graph: true // or false, which does not write /<language>/graph.jsonld, the JSON-LD of all pages of a language as one RDF graph
  },

  // 14. Markdown: marked reads it, unless "myst" names myst-parser, an experimental option, once the website has installed
  // its packages; _content/en/books/blyss/markdown-and-more.md tells more.
  markdown: "marked" // or "myst"
};
