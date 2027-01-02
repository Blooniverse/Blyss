# Glossary

The terms of the website in each of its languages. Add a column for each further language of `site.languages`.

| English | Deutsch | Note |
| --- | --- | --- |
| page | Seite | A Markdown file in `pages/` |
| post | Beitrag | A Markdown file in `posts/`, dated |
| doc | Dokument | A Markdown file in a book, such as `books/blyss/` |
| book | Buch | A directory of docs in `_content/<language>/books/` |
| draft | Entwurf | `draft: true` |
| contribution | Beitrag im Wechsel | A turn of a human or an agent, `{contribution}` |
| AI agent | KI-Agent | The label of an agent's contribution |
| turn | Wechsel | One `{contribution}` of a human or an agent |
| brief | Briefing | A task for an agent in `_authoring/briefs/` |
| tag | Schlagwort | A `tags` entry of a page, a post or a doc |
| subtitle | Untertitel | The line below a title, `subtitle` |
| details | Details | The button below a title that opens the dates, the authors and the tags |
| directive | Direktive | A block that names its kind in braces, such as `{figure}`, `{card}` or `{contribution}` |
| role | Rolle | A word in braces before a code span, such as `{ref}` |
| callout | Hinweisbox | `{note}`, `{tip}` and the other kinds |
| figure | Abbildung | `{figure}` |
| formula | Formel | LaTeX in `$…$` or `$$…$$` |
| reference | Verweis | `{ref}`, `{numref}`, `{eq}` |
| citation | Quellenangabe | `{cite}`, `{cite:p}`, `{cite:t}` |
| source, of a text | Quelle | An entry in a `.bib` file, which a citation names by its key |
| list of sources | Quellenverzeichnis | What Blyss lists below a text with citations, under the label `references` |
| component | Komponente | A native Markdown component of Blyss, a directory in `components/` |
| component block, block | Komponentenblock, Block | A directive that shows a component, such as `{componentSlider}` |
| data file | Datendatei | `<name>.data.js` of a component, which the build runs |
| widget | Widget | A module of Javascript in `widgets/` that `{anywidget}` shows |
| source, of a widget | Quelle | A file in `widgets/` of which Blyss makes a module, such as `counter.jsx` or `counter/counter.jsx` |
| helper, of widgets | Hilfsdatei | A source that only other sources import, such as `_shared/format.ts` |
| 3D model, model | 3D-Modell, Modell | A file of GLTF, `.glb`, which the widget `model` shows |
| plugin | Plugin | The general word; in Blyss, a component is one |
| extension | Erweiterung | The general word, as for Sphinx; Blyss has no term of its own for it |
| module | Modul | A file of Javascript that exports something, such as a widget; in Drupal, a package |
| island | Insel | Astro's word for a part of a page that loads Javascript on its own |
| player | Player | The video, the audio and the media player: `componentVideoPlayer` and the others |
| playlist | Wiedergabeliste | The list of what a player plays, in its block |
| item | Element | One entry of a playlist |
| subtitles | Untertitel | A Webvtt file (`.vtt`) with the spoken text of an item |
| controls | Bedienelemente | The buttons and sliders of a player, simple or full: `controls` |
| settings menu | Einstellungsmenü | The menu that the gear among a player's controls opens (subtitles, speed and more). It is not the settings of a block |
| card | Karte | `{card}`, a box with a title and a text, which a `{grid}` sets in columns |
| grid | Raster | `{grid}`, which sets cards in columns |
| fragment | Fragment | A Markdown file directly in `_content/<language>/`, such as `footer.md`, which a template shows |
| template | Vorlage | An HTML file in `templates/` or of a component |
| theme | Theme | The templates, stylesheets, fonts, images and components of a website |
| region | Bereich | The hero or the overlay, whose file is `hero.md` or `overlay.md` |
| content after the hero | Inhalt nach dem Hero | `heroAfter.md`, which the starter's `hero.html` shows below the hero |
| language switcher | Sprachwechsler | The language menu of the top bar |
| live preview | Live-Vorschau | `npm run dev` |
