// BLYSS SSG
// WEBSITE CONFIGURATION
//
// Values marked "CHANGE BEFORE PRODUCTION" are neutral placeholders.
// =========================================================================
//
// The settings, in the order of this file:
//
// Website
//   1. site                    the name, the URL, the publisher and the languages
//
// Content
//   2. mainNavigation          the links of the top bar
//   3. books                   the books of the documentation
//   4. pagination              the length of the lists of posts
//   5. tags                    the order of the tags of a text
//
// Appearance
//   6. layout                  the margin, the paddings and the alignments
//   7. overlay                 the pages of the overlay
//   8. synchroniseHeroOverlay  the overlay as a copy of the hero
//   9. components              the settings of each component
//
// Published files
//  10. feeds                   the RSS feeds of the posts and of the books
//  11. exports                 the Markdown, /llms.txt and the JSON-LD for AI agents and programs
//  12. search                  the index of the search field
//  13. hosting                 the hosts that the build writes configuration files for
//
// Technical settings
//  14. markdown                what reads the Markdown
//  15. directories             the directories of the website
//  16. server                  the address and port of the local server
//
export default {
  // ▀ 1. SITE
  site: {
    name: "My Website", // CHANGE BEFORE PRODUCTION

    // Base URL: The canonical, hreflang and JSON-LD URLs use it. With a path, as in
    // "https://example.com/docs", the website lies below that path.
    baseUrl: "https://example.com", // CHANGE BEFORE PRODUCTION

    // Publisher: A node of its own in the RDF graph, which the pages hold as JSON-LD.
    publisher: {
      type: "Organization", // or "Person"
      name: "Example Publisher", // CHANGE BEFORE PRODUCTION
      url: "https://example.com" // CHANGE BEFORE PRODUCTION
    },

    // Authors (optional): Authors whom a text names by their id, as in "authors: ada", their
    // institutions, and the licence of all texts without one of their own.
    // See _content/en/books/blyss/authoring/pages-and-posts.md.
    //     authors: [{ id: "ada", name: "Ada Lovelace", orcid: "0000-0002-1825-0097", affiliations: ["examples"] }],
    //     affiliations: [{ id: "examples", name: "University of Examples", url: "https://example.com" }],
    //     license: "CC-BY-4.0", // or the URL of a licence
    //
    // RDF vocabularies (optional): The prefixes of further vocabularies for the JSON-LD, and
    // statements about the website, as nodes in JSON-LD.
    // See _content/en/books/blyss/authoring/pages-and-posts.md.
    //     vocabularies: { dcterms: "http://purl.org/dc/terms/" },
    //     statements: [{ "@id": "#publisher", "dcterms:subject": { "@id": "https://example.com/topics/computing" } }],
    //
    // RDF provenance (optional): true describes each turn of a human or an AI agent in the JSON-LD,
    // with its author and its date. It uses PROV-O, a vocabulary for provenance.
    // See _content/en/books/blyss/agentic-co-authoring.md.
    //     provenance: true,

    // Default language: The language of / and /404.html, one of the languages below (the first, if
    // omitted).
    defaultLanguage: "en",

    // Language switcher: false hides it in the top bar; the hreflang alternates remain.
    languageSwitcher: true,

    // Languages: The languages, in the order of the language switcher. A key such as "en" names the
    // language's directory in _content/ and starts its URLs. Every language needs a label, a locale
    // and the same labels. See _content/en/books/blyss/configuration.md on how to add one.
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

          // Archive; readMore and undated also on the tag pages
          newerPosts: "Newer posts",
          olderPosts: "Older posts",
          readMore: "Read more",
          allPosts: "All posts",
          undated: "Undated",
          loadingPosts: "Loading older posts…",

          // Tag pages, which list pages and docs too
          allTexts: "All texts",
          newerTexts: "Newer texts",
          olderTexts: "Older texts",
          loadingTexts: "Loading older texts…",

          // Texts and books
          updated: "updated", // before the dateModified of a text, as in "2026-11-10 (updated 2026-11-12)"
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

          // Sources: the list of the sources of {cite}, with the words of its references
          references: "References",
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

          // Callouts: the titles of their kinds, such as ```{note}
          attention: "Attention",
          caution: "Caution",
          danger: "Danger",
          error: "Error",
          hint: "Hint",
          important: "Important",
          note: "Note",
          seealso: "See also",
          tip: "Tip",
          warning: "Warning",

          // Contributions: the kinds of the authors of a {contribution}
          contributionHuman: "Human",
          contributionAgent: "AI agent",

          // Regions and search
          overlay: "Overlay",
          hero: "Highlights",
          close: "Close",
          search: "Search",
          searchResults: "Results", // before their number, as in "Results: 3"
          searchNothing: "Nothing found.",
          searchFailed: "The search could not be loaded."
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
          loadingPosts: "Ältere Beiträge werden geladen …",
          allTexts: "Alle Texte",
          newerTexts: "Neuere Texte",
          olderTexts: "Ältere Texte",
          loadingTexts: "Ältere Texte werden geladen …",
          updated: "aktualisiert am",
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
          search: "Suchen",
          searchResults: "Ergebnisse",
          searchNothing: "Nichts gefunden.",
          searchFailed: "Die Suche konnte nicht geladen werden."
        }
      }
    }
  },

  // ▀ 2. MAIN NAVIGATION: The links of the top bar, in this order, which templates/document.html
  // shows by the placeholder mainNavigation.
  //
  // - translationKey links the page, the post, the doc or the list of that key in the language of
  //   each page; a language without it lacks the link. "blyss:posts" and "blyss:tags" are the keys
  //   of the archive and of the tags. "blyss:books" links the start page of the book; with several
  //   books, it is a menu of their start pages, with label as its button.
  // - href links another website, with a label: { href: "https://…", label: "…" }.
  // - label names one of the labels of site.languages as the text of the link, which is the title
  //   of the page without it.
  // - icon, the path of an image in static/, shows that image instead of the text, which becomes
  //   its alternative text.
  mainNavigation: [
    { translationKey: "home", label: "home" },
    { translationKey: "blyss:posts", label: "posts" },
    { translationKey: "blyss:tags", label: "tags" },
    { translationKey: "blyss:books", label: "books" },
    { translationKey: "about", label: "about" },
    // CHANGE BEFORE PRODUCTION: your repository, or remove the link
    { href: "https://github.com/Blooniverse/Blyss", label: "github", icon: "/assets/img/blyss/github.svg" }
  ],

  // ▀ 3. BOOKS: The order of the books, in the menu of the link "blyss:books" above and for blyss
  // new doc, which puts a doc into the first book unless --book names another. The books named here
  // come first; the others follow by name.
  //
  // Each directory of _content/<language>/books/ is a book, its name the start of its URLs, as
  // "blyss" is in /en/books/blyss/. Each book has its own start page, index.md, its own navigation
  // and its own links to the previous and the next doc.
  // See _content/en/books/blyss/authoring/books/index.md.
  books: ["blyss", "demo", "myst"],

  // ▀ 4. PAGINATION: The number of texts per archive and tag page, shown as cards. post-stream.js
  // continues them while one scrolls; later pages are at <list>/page/<n>/.
  pagination: { pageSize: 10 },

  // ▀ 5. TAGS: The order in which a text shows its tags. "author" keeps that of its front matter;
  // "frequency" puts the tags first that most texts of the same language have; "alphabetical"
  // sorts them from A to Z. The build never changes the front matter, so you can switch back at
  // any time.
  tags: { order: "alphabetical" },

  // ▀ 6. LAYOUT: Each length is a CSS length in px, rem, vw, vh, vmin or vmax. The alignments:
  //
  // - "left" aligns everything on the left, "center" centers everything.
  // - "centerLeft" centers the content but keeps its text left-aligned (alignOther only).
  // - "centerExtra" centers everything apart from the cards, whose texts stay left-aligned
  //   (alignHero and alignOverlay only).
  layout: {
    margin: "2vmin", // the space between the frame and the content

    // Home pages: all their content, "left" or "center".
    alignHome: "center",

    // Other pages: all content of the pages, posts, docs, lists and not-found pages, "left",
    // "center" or "centerLeft". The footer starts on the left on every page.
    alignOther: "centerLeft",

    // Hero: the space above and below it, and its alignment, "left", "center" or "centerExtra".
    // Both apply to what follows the hero (heroAfter.md) as well.
    paddingHero: "1rem",
    alignHero: "centerExtra",

    // Overlay: the space above and below the content of the opened overlay, and its alignment,
    // "left", "center" or "centerExtra".
    paddingOverlay: "1rem",
    alignOverlay: "centerExtra"
  },

  // ▀ 7. OVERLAY: The bar at the bottom of the window whose button opens a panel
  // (templates/overlay.html). It shows _content/<language>/overlay.md in its order: text, cards and
  // components, each component with its settings and its text. A language without content there has
  // no overlay.
  //
  // The hero, the region below the content of the home pages (templates/hero.html), shows
  // _content/<language>/hero.md in the same way and has no settings here.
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

  // ▀ 8. SYNCHRONISATION: true makes the overlay a copy of the hero. The overlay then shows
  // hero.md, whatever overlay.md says, and overlay.showOn still applies.
  synchroniseHeroOverlay: false,

  // ▀ 9. COMPONENTS: The default settings of the components in components/<name>/, whose texts are
  // in _content/<language>/components/<name>.md. Every instance of a component, in a template or in
  // the Markdown of a page, starts from them. A block overrides any of them, and the text, for that
  // one instance alone, as those of hero.md and of overlay.md do for the hero and the overlay. Each
  // duration is a time in ms or s.
  components: {
    // Slider: It runs through the whole numbers from start to end. Each step marks a value on the
    // way and has a description in every language; change, add or remove steps as you like. In a
    // block, which belongs to one language, a description can be a text alone.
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

    // Gallery: It shows the images that its text lists, side by side, and enlarges the image in its
    // centre, which a click or a touch expands further. The text that follows an image in its list
    // item stands below the gallery while that image is in the centre, and below the expanded
    // image.
    componentGallery: {
      heightOverall: "8rem", // the height of the images: a CSS length in px, rem, vw, vh, vmin or vmax
      heightCenter: "140%", // the image in the centre: a percentage of heightOverall, from 100% up
      heightExpanded: "70%", // the expanded image: a percentage of the screen's height, up to 100%
      animationSpeedScrolling: "400ms", // the time an arrow takes to bring the next image to the centre
      animationSpeedImgEnlargement: "300ms", // the time the centre image takes to grow and expand
      fontSizeText: "80%" // the texts of the images: a percentage of the default text size
    },

    // Flower: It loses a petal at each click or touch: the petal twirls, falls to the ground and
    // fades there, while its text appears. The texts of the petals are those of its text file: the
    // first for the first petal, and so on.
    componentFlower: {
      petals: 4, // the number of petals, from 3 to 24

      // Colours: those of the petals, the centre and the stem, derived from the hue of the petals,
      // an angle on the HSL colour wheel from 0 to 360.
      colourSystem: "triadic", // or "complementary"
      colourBaseHue: 202,

      animationSpeedFalling: "3s", // the time a petal takes from the click or the touch to the ground
      animationSpeedText: "3s", // the time the text of a fallen petal takes to appear
      animationSpeedFading: "4s", // the time a fallen petal takes to fade
      opacityFallen: "20%", // what remains visible of a fallen petal, from 1% to 100%
      fontSizeText: "60%" // the texts of the petals: a percentage of the default text size
    },

    // Players: They play the items of the list of their text one after another: video and audio
    // files, in static/ or on other websites, HLS streams (.m3u8) and DASH streams (.mpd), and
    // videos on Youtube and Vimeo, whose player the page loads only once a visitor has agreed to it
    // with a click. The media player also shows images and texts, each for a time.
    //
    // The browser loads hls.js or dash.js from the URLs below when a playlist holds such a stream.
    // They name jsDelivr by default, or your copy, such as "/assets/hls/hls.min.mjs".
    componentVideoPlayer: {
      mode: "inline", // or "modal": a button in the page opens the player in an overlay

      // Controls: "full" adds the speed, shuffle, repeat and picture in picture to the settings
      // menu, and the playlist button.
      controls: "simple", // or "full"

      // Playlist: false starts with the playlist hidden. The playlist button shows it, with simple
      // controls too.
      showPlaylist: true,

      width: "auto", // of the player or its overlay, such as "40rem" or "80%"; "auto" fills its place
      height: "auto", // the height of the screen, such as "20rem"; "auto" follows aspectRatio
      aspectRatio: "16/9", // the width and the height of the screen
      repeat: "off", // or "all", which starts the playlist anew, or "one", which repeats each item
      shuffle: false, // whether the items play in a random order, which the shuffle button changes
      autoplayNext: true, // whether the next item plays once one has ended
      libraryHls: "https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.mjs",
      libraryDash: "https://cdn.jsdelivr.net/npm/dashjs@5.3.0/dist/modern/esm/dash.mediaplayer.min.js"
    },
    componentAudioPlayer: {
      mode: "inline",
      controls: "simple", // "full" adds the speed, shuffle and repeat, and the playlist button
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

      // Text style: "statement" centers a text, in letters that grow with the screen, on the
      // theme's gradient.
      textStyle: "plain", // or "statement"

      libraryHls: "https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.mjs",
      libraryDash: "https://cdn.jsdelivr.net/npm/dashjs@5.3.0/dist/modern/esm/dash.mediaplayer.min.js"
    },

    // Diagrams: They show the fenced code blocks in their languages: mermaid, flowchart or flow,
    // and vega-lite. The browser draws them with the libraries below, which it loads from these
    // URLs when a page shows such a diagram. By default they come from the content delivery network
    // jsDelivr.
    // See _content/en/books/blyss/components/index.md on how to host them yourself.
    componentMermaid: {
      // Library: this URL, or your copy, such as "/assets/mermaid/mermaid.esm.min.mjs".
      library: "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs",
      theme: "neutral" // or "default", "dark", "forest" or "base": Mermaid's themes
    },
    componentFlowchart: {
      // Libraries: Raphaël, which flowchart.js draws with, and flowchart.js.
      libraryRaphael: "https://cdn.jsdelivr.net/npm/raphael@2.3.0/raphael.min.js",
      libraryFlowchart: "https://cdn.jsdelivr.net/gh/adrai/flowchart.js@v1.18.1/release/flowchart.min.js",
      lineWidth: 2 // the width of the lines, from above 0 to 10
    },
    componentVegaLite: {
      // Libraries: Vega, which Vega-Lite draws with, and Vega-Lite.
      libraryVega: "https://cdn.jsdelivr.net/npm/vega@6.4.0/build/vega.min.js",
      libraryVegaLite: "https://cdn.jsdelivr.net/npm/vega-lite@6.5.0/build/vega-lite.min.js",
      renderer: "svg" // or "canvas"
    },

    // Live demo: It shows the Markdown of its examples beside what Blyss makes of it, and lets
    // visitors edit it. Its examples and its texts are in
    // _content/<language>/components/componentLiveDemo.md. What a visitor writes stays in the
    // browser, which reads it with the renderer of Blyss: the build publishes it with the website.
    componentLiveDemo: {
      rows: 7, // the lines of the editor that are visible at once, from 2 to 40; a text can be longer

      // Diagrams: the library that draws them, loaded once a text holds one, or your copy, as for
      // componentMermaid. The theme "dark" suits the dark demo.
      libraryMermaid: "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs",
      themeMermaid: "dark" // or "default", "neutral", "forest" or "base": Mermaid's themes
    }
  },

  // ▀ 10. FEEDS: The RSS feeds that the build writes for each language: /<language>/feed.xml of its
  // posts, and one of the docs of each book, feed.xml at the URL of its start page, such as
  // /<language>/books/blyss/feed.xml. Pages are in no feed.
  //
  // Each item has the title, the URL, the description and the date (or dateModified) of its page,
  // and the tags of a post; undated items follow the dated ones. {{feedLinks}} in
  // templates/document.html links each page to the feed of the posts, and a doc to that of its book
  // as well.
  feeds: {
    enabled: true, // or false, which writes no feeds
    maxItems: 20 // the newest items of each feed, from 1 up
  },

  // ▀ 11. EXPORTS: The files that the build writes beside the pages for programs that read no HTML,
  // such as AI agents.
  exports: {
    // Markdown: index.md beside the index.html of each page, post and doc, and /llms.txt, which
    // lists them. false writes neither and hides the button Copy Markdown. A file static/llms.txt
    // of your own takes the place of that list.
    markdown: true,

    // RDF graph: /<language>/graph.jsonld, the JSON-LD of all pages of a language as one RDF graph.
    // false does not write it.
    graph: true
  },

  // ▀ 12. SEARCH: The index that the search field of the top bar searches in the browser of a
  // visitor, /<language>/search.json. false does not write it and hides the field.
  // See _content/en/books/blyss/deployment.md.
  search: true,

  // ▀ 13. HOSTING: The hosts for which the build writes files into public/. The files make a host
  // redirect / to the default language with HTTP 302 and answer a missing route with /404.html and
  // HTTP 404, as blyss serve does. They follow site.defaultLanguage and the path of site.baseUrl by
  // themselves. List any of these hosts, or none:
  //
  // - "azureStaticWebApps" writes staticwebapp.config.json.
  // - "apache" writes .htaccess, as most shared web hosting reads.
  // - "netlify" and "cloudflarePages" write _redirects.
  //
  // See _content/en/books/blyss/deployment.md on how to configure other hosts.
  hosting: ["azureStaticWebApps"],

  // ▀ 14. MARKDOWN: The parser of the texts. "marked" is the default; "myst" names myst-parser, an
  // experimental option, once the website has installed its packages.
  // See _content/en/books/blyss/markdown-and-more.md.
  markdown: "marked", // or "myst"

  // ▀ 15. DIRECTORIES: The directories of the website, relative to its root.
  directories: {
    components: "components",
    content: "_content",

    // Public: The generated output. Every build deletes and recreates it, so keep it a separate
    // subdirectory.
    public: "public",

    static: "static",
    templates: "templates",

    // Widgets: The modules and stylesheets of the widgets that {anywidget} shows, published at
    // /widgets/: .mjs and .js as they are, and .jsx, .tsx and .ts as the modules that esbuild makes
    // of them.
    widgets: "widgets"
  },

  // ▀ 16. SERVER
  server: {
    // Address: blyss serve listens on it. 127.0.0.1 is only for this computer, 0.0.0.0 for every
    // network, as a container needs. --hostbind and the environment variable BLYSS_HOSTBIND come
    // first.
    hostBind: "127.0.0.1",

    // Port: blyss serve uses it, unless --port or the environment variable PORT names another.
    fallbackPort: 3000
  }
};
