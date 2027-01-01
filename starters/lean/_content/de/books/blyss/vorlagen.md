---
title: Vorlagen und Gestaltung
description: HTML-Vorlagen, Layout, Hero, Overlay und Schriften anpassen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 5
translationKey: blyss-templates
tags: [design, vorlagen, navigation]
---

## Vorlagen

Blyss liefert keine eingebauten Standardvorlagen; bearbeiten Sie die Kopien in `templates/`. Zuerst wird der Inhalt einer Seite in einer Inhaltsvorlage gerendert, anschließend das Ergebnis in `document.html`. Der Starter enthält:

- `document.html`: das Dokument um jede Seite.
- `home.html`: die Inhaltsvorlage der Startseiten.
- `page.html`: die der Seiten und jedes anderen Seitentyps ohne eigene Vorlage.
- `post.html`: die der Beiträge.
- `book.html`: die der Dokumente.
- `list.html`: die der Listen (Archiv der Beiträge, Index der Schlagwörter und Seiten der einzelnen Schlagwörter). Eine Liste ist kein eigener Artikel; daher setzt `list.html` des Starters sie direkt in `<main>`, während jede Karte eines Textes ein `<article>` ist.
- `hero.html` und `overlay.html`: die Vorlagen der beiden Bereiche.

Ohne `home.html`, `book.html` beziehungsweise `list.html` dient `page.html` als Ersatz; ohne die Vorlage eines Bereichs entfällt dieser.

Die Inhaltsvorlagen kennen diese Platzhalter:

- `{{title}}` und `{{description}}`: Titel und Beschreibung der Seite.
- `{{subtitle}}`: ihr `subtitle` oder, ohne ihn, ihre Beschreibung; `home.html` zeigt ihn unter dem Titel.
- `{{subtitleBlock}}`: ihr `subtitle` als `<p class="subtitle">`, ohne ihn nichts; der Starter zeigt ihn unter dem Titel von Seiten, Beiträgen und Dokumenten.
- `{{detailsBlock}}`: ein `<details>` mit den nächsten drei Platzhaltern darin. Sein Button zeigt das Label `details` und das `date`. Auf der Startseite, der Fehlerseite und bei einem Text ohne alle drei ist er leer.
- `{{dateBlock}}`: ihr `date` (falls vorhanden) und danach ihr `dateModified`, sofern es abweicht, wie in `2026-11-10 (aktualisiert am 2026-11-12)`. Ohne `date` steht das Änderungsdatum allein, wie in `Aktualisiert am 2026-11-12`; das Label `updated` benennt es.
- `{{author}}`: die Namen in `authors` einer Seite, eines Beitrags oder eines Dokuments (falls vorhanden) als `<p class="author">`.
- `{{tags}}`: die Schlagwörter einer Seite, eines Beitrags oder eines Dokuments.
- `{{content}}`: ihr Text; in `list.html` die Liste, die Blyss erzeugt.
- `{{basePath}}`: der Pfad einer Website [unterhalb eines Pfads](/de/books/blyss/bereitstellung/#unterhalb-eines-pfads), sonst leer.
- Die Platzhalter der [Komponenten](/de/books/blyss/komponenten/).
- `{{bookToc}}`: das Inhaltsverzeichnis einer Seite, eines Beitrags oder eines Dokuments. Ohne Überschriften der zweiten oder dritten Ebene ist es leer. Die Startseite, die Fehlerseite und die Listen haben keines. Der Starter lädt direkt darunter `page-outline.js`.
- In `book.html` zusätzlich `{{bookNavigation}}` und `{{bookPager}}`: Navigation sowie vorheriges und nächstes Dokument. Außerhalb von Dokumenten sind sie leer. Mehr dazu unter [Navigation](/de/books/blyss/verfassen/buecher/navigation/).
- `{{copyMarkdownLabel}}`, `{{markdownCopiedLabel}}`, `{{markdownCopyFailedLabel}}` und `{{markdownCopyUnavailableLabel}}`: die Beschriftungen des Buttons Markdown kopieren.

`document.html` kennt diese Platzhalter:

- `{{content}}`: die ausgefüllte Inhaltsvorlage.
- `{{hero}}` und `{{overlay}}`: die beiden Bereiche.
- `{{pageTitle}}` und `{{description}}`: der Titel der Seite (gefolgt vom Namen der Website) und die Beschreibung der Seite.
- `{{robots}}`: bittet Suchmaschinen, eine Fehlerseite nicht zu indexieren. Auf allen anderen Seiten ist der Platzhalter leer.
- `{{locale}}` und `{{languageKey}}`: Locale und Schlüssel der Sprache der Seite.
- `{{canonicalUrl}}`, `{{alternateLinks}}` und `{{jsonLd}}`: die kanonische URL der Seite, die Links zu ihren Übersetzungen und ihr JSON-LD.
- `{{feedLinks}}`: die Links zu den [RSS-Feeds](/de/books/blyss/bereitstellung/). Der erste führt zum Feed der Beiträge in der Sprache der Seite; in einem Dokument folgt der seines Buchs. Der Platzhalter ist leer, wenn `feeds.enabled` `false` ist.
- `{{exportLinks}}`: die Links zum [Markdown der Seite und zum Graphen ihrer Sprache](/de/books/blyss/bereitstellung/#für-ki-agenten-und-andere-programme), für Programme. Der Button Markdown kopieren des Starters liest dort seinen Text und ist ohne den Link zum Markdown ausgeblendet. Listen verweisen nur auf den Graphen, die 404-Seiten auf keines von beiden. `exports` in `blyss.config.js` schaltet beides einzeln ab.
- `{{languageSwitcher}}`: der Sprachwechsler, sofern `site.languageSwitcher` ihn nicht ausblendet.
- `{{mainNavigation}}`: die Links der Kopfleiste, die `mainNavigation` in `blyss.config.js` aufzählt; siehe [Hauptnavigation](/de/books/blyss/konfiguration/#hauptnavigation).
- `{{kind}}`: `home`, `page`, `post`, `book`, `list` oder `not-found`.
- `{{basePath}}`: wie in den Inhaltsvorlagen.
- Die Layout-Platzhalter unten.
- Die Sprachlabels als `{{<key>Label}}`, etwa `{{postsLabel}}`, Fragmente als `{{<name>Title}}`, `{{<name>Content}}` und `{{<name>Sections}}` (siehe [Fragmente](/de/books/blyss/verfassen/seiten-und-beitraege/#fragmente-und-komponenten)) sowie die Platzhalter der Komponenten (ihre Namen in doppelten geschweiften Klammern).

Vorlageneigene Platzhalter haben Vorrang vor gleichnamigen Komponenten oder Fragmenten.

Die Layout-Platzhalter enthalten die `layout`-Einstellungen aus `blyss.config.js`, deren Kommentare die möglichen Abstände und Ausrichtungen nennen:

- `{{layoutMargin}}`, `{{layoutPaddingHero}}` und `{{layoutPaddingOverlay}}`: `margin`, `paddingHero` und `paddingOverlay`.
- `{{layoutAlign}}`: `alignHome` auf den Startseiten und `alignOther` auf allen anderen Seiten.
- `{{layoutAlignHero}}` und `{{layoutAlignOverlay}}`: `alignHero` und `alignOverlay`.

Die Startervorlage übergibt sie, wie `{{kind}}`, über `data-*`-Attribute und CSS-Variablen an `static/assets/css/main.css`.

Ein Platzhalter, den seine Vorlage nicht füllen kann (etwa ein falsch geschriebener), stoppt den Build. Die Meldung nennt die Vorlage. Fehlt ein Fragment in manchen Sprachen, ist es dort leer.

## Eigenes Theme

Blyss hat kein eigenes Theme. Das Lean-Theme sind die Dateien, die `blyss init` aus dem Starter in die Website kopiert hat: `templates/`, `components/` sowie die Stylesheets, Schriften und Bilder in `static/assets/`. Sie gehören der Website, und kein Update von Blyss ändert sie. Die Texte in `_content/` bleiben mit jedem Theme, wie sie sind.

- **Anpassen**: Ändern Sie diese Dateien.
- **Ersetzen**: Legen Sie eigene Vorlagen, Stylesheets und Komponenten an ihre Stelle. Verwenden Sie darin die Platzhalter oben.
- **Mehrere behalten**: Lassen Sie `directories.templates`, `directories.static` und `directories.components` in `blyss.config.js` auf die Verzeichnisse eines Themes zeigen (etwa `themes/dunkel/templates`). Wenn Sie die drei Pfade ändern, wechselt das Theme.
- **Davon ausgehen**: `blyss init --starter <pfad>` kopiert eine eigene Website samt Theme in eine neue Website, so wie `blyss init` den Lean-Starter kopiert. Siehe [Befehle](/de/books/blyss/installation/#befehle).

## Hero und Overlay

`{{hero}}` und `{{overlay}}` fügen die Vorlagen der beiden Bereiche (`hero.html` und `overlay.html`) in `document.html` ein:

- Der Hero begleitet die Startseiten.
- Das Overlay begleitet die in `overlay.showOn` gewählten Seitentypen. Im Starter öffnet ein Knopf das Overlay als Panel; Schließen, Escape oder ein Klick außerhalb schließen es über die Popover-API.

Im Starter schließt die Fußzeile (`footer.md`) jede Seite ab. Sie ist flach, bleibt nicht haften und beginnt links, was `alignHome` und `alignOther` auch sagen. Sie endet in einem Streifen, der so hoch wie die Leiste des Overlays ist. Am Ende der Seite liegt dieser Streifen hinter der Leiste. Ein flaches `footer.md` füllt den Streifen: entweder ein einziger Absatz ohne Überschrift oder, wie im Starter, Abschnitte. Jeder Abschnitt besteht aus einer `####`-Überschrift und einem Absatz danach. Kurze Texte ergeben eine Zeile, sodass die ganze Fußzeile hinter der Leiste liegt; längere brechen um, jeder Abschnitt in seiner Spalte. Eine längere Fußzeile ragt in der Tönung des Overlays über die Leiste hinaus. Während die Fußzeile ins Bild kommt, geht die Leiste in ihr auf und lässt nur ihren Knopf zurück. Die Links der Fußzeile bleiben durch die Leiste hindurch anklickbar.

`_content/<Sprache>/hero.md` und `overlay.md` enthalten alles, was die beiden Bereiche zeigen. Die Reihenfolge ist die der Datei. Beide enthalten Markdown wie eine Seite: Text, [Komponenten](/de/books/blyss/komponenten/#komponenten-in-hero-und-overlay) und [Direktiven](/de/books/blyss/verfassen/markdown-wuerze/#direktiven) wie ein [Raster aus Karten](/de/books/blyss/verfassen/markdown-wuerze/#raster-und-karten). Dazu gilt:

- `overlay.showOn` in `blyss.config.js` gilt für Seitentypen, nicht für einzelne Seiten; ein nicht aufgeführter Seitentyp hat ein Overlay.
- Mit `synchroniseHeroOverlay: true` zeigt das Overlay `hero.md` statt `overlay.md`; `overlay.showOn` und das Overlay-Layout gelten weiterhin.
- Ohne Vorlage entfällt der jeweilige Bereich, ebenso in einer Sprache ohne seine Datei. Das gilt auch, wenn die Datei nichts zeigt, etwa weil sie nur Kommentare enthält.
- Die Überschriften eines Bereichs erhalten keine Anker und kommen so denen der Seite nie in die Quere.

Die Vorlage eines Bereichs zeigt seine Datei mit `{{content}}` und kennt außerdem die Platzhalter von `document.html` außer `{{hero}}` und `{{overlay}}`. Eine Vorlage ohne `{{content}}` stoppt den Build, sobald eine Seite ihren Bereich zeigt.

Die Dateien des Starters beginnen jeden Teil eines Bereichs mit einer `###`-Überschrift, etwa "Warum Blyss" ganz oben im Hero. Im Overlay erscheint sie als Label. Im Hero und im Inhalt danach hat sie den Farbverlauf der `###`-Überschrift der Startseite, nur umgekehrt. Die Raster eines Bereichs haben kleinere Schrift, und `centerExtra` in `alignHero` und `alignOverlay` hält die Texte ihrer Karten linksbündig.

Die `hero.html` des Starters endet mit dem *Inhalt nach dem Hero*, einem Abschnitt unter dem Hero. Er zeigt das Fragment `_content/<Sprache>/heroAfter.md`: dessen Titel als Überschrift (`{{heroAfterTitle}}`) und dessen Inhalt darunter (`{{heroAfterContent}}`). Der Inhalt kann wie im Hero Direktiven und Komponenten enthalten. Im Starter zeigt der Abschnitt "Jetzt starten" mit drei Karten, die Links sind, und darunter den Medienplayer "Blyss in unter einer Minute". Er erscheint nur mit dem Hero, auf den Startseiten; in einer Sprache ohne die Datei blendet `main.css` den Abschnitt aus, ohne Titel die Überschrift. Hat keine Sprache die Datei mehr, entfernen Sie den Abschnitt auch aus `hero.html`: Der Build stoppt bei seinen Platzhaltern. Der Abschnitt übernimmt Abstand und Ausrichtung des Heros, nicht aber dessen Tönung.

Mit 1.0.0 erstellte Websites hielten die *Karten* eines Bereichs in `_content/<Sprache>/heroCards.md` und `overlayCards.md`. Sie schalteten die Karten mit `hero.cards` und `overlay.cards` und zeigten die Teile eines Bereichs mit `{{components}}`, `{{cardsTitle}}`, `{{cards}}` und `{{componentsBelow}}`. Frühere Websites nannten die Karten Texte. Der Build stoppt bei jedem dieser Namen und nennt, was stattdessen zu schreiben ist:

1. Verschieben Sie die Karten nach `hero.md` oder `overlay.md`. Schreiben Sie den Titel der alten Datei als `###`-Überschrift, dann ein `{grid}` mit einer `{card}` für jede `####`-Überschrift. Diese wird zum Titel der Karte. Löschen Sie dann die alte Datei.
2. Entfernen Sie den Abschnitt `hero` und `overlay.cards` aus `blyss.config.js`.
3. Ersetzen Sie in eigenen Bereichsvorlagen die alten Platzhalter durch ein einziges `{{content}}`.
4. Verschieben Sie jeden Block mit `regionPosition` an die Stelle, an der der Bereich ihn zeigen soll. Entfernen Sie dann die Einstellung.
5. Übernehmen Sie die Regeln von `:where(.hero-panel, .hero-after, #overlay)` und der Ausrichtungen von Hero und Overlay aus der `main.css` des Starters, anstelle derer von `.region-cards`.

Auf großen Bildschirmen gleitet der Hero beim Scrollen über die Seite. Er bleibt statisch:

- bei Tastaturfokus;
- bei reduzierter Bewegung;
- auf kleinen Bildschirmen;
- ohne passende Browserunterstützung.

Die `hero`-, `overlay`- und `close`-Labels unterstützen Beschriftung und Bedienung.

## Gestaltung und Schriften

Die Kopfleiste und die Farben des Starters passen Sie so an:

- Logo: Ersetzen Sie `static/assets/img/blyss/logo.svg` und passen Sie `alt`, `width` und `height` in `templates/document.html` an.
- Favicon: Der Kopf von `templates/document.html` verweist auf das Platzhalter-Favicon, das Zeichen des Logos. Ersetzen Sie `static/assets/img/blyss/favicon.svg` durch Ihr eigenes.
- Navigation: Ihre Links zählt `mainNavigation` in `blyss.config.js` auf.
- Suchfeld: Es [durchsucht die Website im Browser](/de/books/blyss/bereitstellung/#für-das-suchfeld). `{{searchIndex}}` ist die URL seines Index, leer bei `search: false`.
- Farben für hervorgehobenen Code: Sie stehen in `static/assets/css/main.css`; erhalten Sie mindestens 4,5:1 Kontrast zum Codehintergrund.

Der Kopf einer Tabelle im Text bleibt unter der Kopfleiste stehen, während ihre Zeilen durchlaufen. Das gelingt in Chrome und Edge ab Version 156. In Browsern, die es noch nicht unterstützen, läuft der Kopf mit seiner Tabelle weg.

Die Größe der Texte folgt dem Fenster: `main.css` setzt sie auf 3 % der kürzeren Seite, mindestens aber auf 16px. Eine größere Standardgröße im Browser hebt dieses Minimum an. Der Zoom eines Browsers verkleinert das Fenster im gleichen Maß und höbe sich so selbst auf. Deshalb teilt `static/assets/js/zoom.js` der `main.css` den Zoom mit:

- **Chrome, Edge und Safari**: Texte und Abstände wachsen und schrumpfen mit dem Zoom. In Safari gelingt das ab Version 26.4.
- **Wenig Platz**: Ein Fenster, das für seinen Text schmal geworden ist, zeigt die Navigation über dem Text. In einem niedrigen läuft die Kopfleiste mit der Seite weg.
- **Firefox**: Eine Seite kann dort den Zoom nicht von der Pixeldichte des Bildschirms unterscheiden. Texte wachsen nur bei starkem Zoom, etwa in einem Full-HD-Fenster ab rund 200 %. Leserinnen und Leser können in den Einstellungen von Firefox "Nur Text zoomen" einschalten, was bei jeder Stufe wirkt.

Der Starter lädt Fira Sans Condensed (für Text) und Fira Mono (für Code) von Google Fonts; dabei wird die IP-Adresse der Besuchenden an Google übermittelt. Für lokales Hosting:

1. Laden Sie die Schriften von Google Fonts: [Fira Sans Condensed](https://fonts.google.com/specimen/Fira+Sans+Condensed) und [Fira Mono](https://fonts.google.com/specimen/Fira+Mono).
2. Legen Sie die `.woff2`-Dateien unter `static/assets/fonts/` ab.
3. Deklarieren Sie sie per `@font-face` in `static/assets/css/main.css`.
4. Entfernen Sie die drei Google-Fonts-`link`-Elemente aus `document.html`.

Prüfen Sie die Datenschutzanforderungen Ihrer Website. Das Landgericht München I entschied am 20. Januar 2022 (3 O 17493/20) zu einer Einbindung ohne Einwilligung.

Formeln benötigen keinen externen Abruf: `static/assets/temml/Temml-Local.css` und `Temml.woff2` gehören zur von Blyss verwendeten Temml-Version.

- Das Stylesheet bevorzugt mathematische Systemschriften; die WOFF2-Datei enthält nur bestimmte Sonderzeichen.
- Für ein einheitliches Erscheinungsbild gibt es weitere Temml-Stylesheets und Schriften; siehe die [Temml-Installationsanleitung](https://temml.org/docs/en/administration.html).
- Nach einem Blyss-Update ersetzen Sie CSS und Font aus `node_modules/temml/dist/`, falls das Changelog es verlangt.
