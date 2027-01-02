---
title: Seiten und Beiträge
description: Seiten und Beiträge schreiben, mit ihrem Front Matter, ihren URLs, ihren Schlagwörtern und ihren Listen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 1
translationKey: blyss-pages-and-posts
tags: [schreiben, markdown, front matter, json-ld, entwürfe]
---

## Front Matter und URLs

Eine Markdown-Datei beginnt mit Front Matter; der Text darunter beginnt unterhalb des Titels, nicht mit einer zweiten H1:

```markdown
---
title: Hallo Welt
description: Der erste Beitrag dieser Website.
date: 2026-11-10
dateModified: 2026-11-12
translationKey: 261110-init-hello-world
tags: [blyss, markdown]
---

Ein erster Absatz.
```

Für das Front Matter gilt:

- Jedes Feld steht als `key: value` in einer eigenen Zeile, mit seinem Wert in derselben Zeile. Ein Text über mehrere Zeilen (den YAML mit `>` oder `|` beginnt) stoppt den Build.
- Ein Feld ohne Wert enthält, was die Zeilen darunter enthalten: eine Liste oder eine Gruppe von Feldern. Die Einträge einer Liste beginnen mit `- `; die Felder einer Gruppe sind tiefer eingerückt als das Feld, zu dem sie gehören. Die [Einstellungen einer Komponente](/de/books/blyss/komponenten/#blöcke-pro-verwendung) nutzen dies, und `tags` kann eine solche Liste sein.
- Der Build stoppt bei einem Feld, das zweimal vorkommt, und bei einer Zeile, die weder Feld noch Listeneintrag ist. Eine Zeile, die mit `#` beginnt, ist ein Kommentar.
- Ein Wert darf in Anführungszeichen stehen, etwa `title: "Blyss: eine Einführung"`. In einer Liste verhindern sie, dass ein Text mit Doppelpunkt als Feld gelesen wird: `- "Blyss: eine Einführung"`.
- `date` ist der Tag der Veröffentlichung. Es ist ebenso wie `dateModified` ein Datum, etwa `2026-11-10` oder mit Uhrzeit `2026-11-10T09:30:00+01:00`; jeder andere Wert stoppt den Build. Die Seite zeigt ihr `dateModified` nach ihrem `date`, sofern es abweicht, wie in `2026-11-10 (aktualisiert am 2026-11-12)`. Ein Text ohne Veröffentlichungsdatum zeigt nur das Datum seiner Änderung, wie in `Aktualisiert am 2026-11-12`. Das JSON-LD nennt beide (das `date` als `datePublished`), die Sitemap das `dateModified`.
- `subtitle` ist eine Zeile unter dem Titel. Das JSON-LD nennt sie als `alternativeHeadline`.
- `translationKey` verknüpft eine Seite mit ihren [Übersetzungen](/de/books/blyss/verfassen/uebersetzungen/) in den anderen Sprachen.
- Ein Feld, das Blyss nicht kennt, ändert nichts. Das gilt etwa für ein falsch geschriebenes `titel` oder ein Feld, das nur Myst nutzt. Der Build und `blyss check` warnen vor solchen Feldern.
- Beide warnen auch vor zwei Feldern, wo diese nichts ändern: Nur Dokumente haben ein `order`. Die Startseite eines Verzeichnisses (`index.md`) und die Fehlerseite haben keinen `slug`.

Seiten, Beiträge und Dokumente teilen sich diese Felder, bis auf `order`. Der Starter zeigt sie überall gleich: den Untertitel unter dem Titel, dann den Button "Details" mit dem Datum. Ein Klick darauf öffnet die Daten, die Verfassenden und die [Schlagwörter](#beiträge-und-listen) über dem Text. Ein Text ohne diese Angaben hat keinen Button, ebenso wenig die Startseite.

Ihre Überschriften der zweiten und dritten Ebene bilden das Inhaltsverzeichnis "Auf dieser Seite". Wo es steht, erklärt [Überschriften](/de/books/blyss/verfassen/buecher/navigation/#überschriften). Die Startseite und die Fehlerseite haben keines.

Die Felder heißen wie in [Myst](https://mystmd.org/guide/frontmatter): `title`, `subtitle`, `description`, `date`, `authors` (auch `author` geschrieben), `affiliations`, `license`, `thumbnail` und `tags`. Blyss weicht von Myst ab, wo eine Website mehr braucht oder die Engine kleiner bleibt:

- `translationKey`, `dateModified` und `draft` sind eigene Felder von Blyss: Myst verknüpft keine Übersetzungen, datiert keine Änderungen und kennt keine Entwürfe.
- `slug` und `order` stehen auf der Seite. Myst nimmt dagegen die URL aus dem Namen der Datei und die Reihenfolge aus dem `toc` seiner `myst.yml`.
- `type` ist ebenfalls ein eigenes Feld: Es gibt einer Seite in ihrem JSON-LD einen anderen Typ von Schema.org, etwa `type: AboutPage`. Endet der Typ eines Beitrags oder Dokuments auf `Page`, beschreibt er die Seite. Jeder andere Typ beschreibt den Artikel, etwa `type: NewsArticle`.
- `by` kennzeichnet eine Organisation oder einen KI-Agenten unter den [Verfassenden](#verfassende), wofür Myst kein Feld hat.
- `statements` ergänzt das JSON-LD um [eigene Aussagen](#eigene-aussagen), für die Myst kein Feld hat.
- Ein `date` darf eine Uhrzeit haben, die Myst weglässt.
- Die Verfassenden in `blyss.config.js` gehören nur zu den Texten, die sie nennen. In Myst haben die aus `myst.yml` jede Seite ohne eigene Angabe verfasst.

Blyss veröffentlicht Inhalte nach ihrem Verzeichnis:

- Seiten in `_content/de/pages/` erscheinen unter `/de/pages/<slug>/`.
- Beiträge in `_content/de/posts/` erscheinen unter `/de/posts/<slug>/`.
- [Dokumente](/de/books/blyss/verfassen/buecher/dokumente/) in `_content/de/books/<Buch>/` erscheinen unter `/de/books/<Buch>/`, etwa die dieses Buchs in `_content/de/books/blyss/` unter `/de/books/blyss/`.
- `pages/index.md` wird zur Startseite `/de/`: Ihr Titel ist die Überschrift und ihr `subtitle` die Zeile darunter; ohne Untertitel steht dort ihre Beschreibung. Suchmaschinen und Linkvorschauen zeigen in jedem Fall die Beschreibung.
- `pages/404.md` ist eine besondere Seite, die [Fehlerseite](#fehlerseite).

Der *Slug* ist der Name der Datei ohne `.md`: `posts/261110-init-hallo-welt.md` erscheint unter `/de/posts/261110-init-hallo-welt/`; benennen Sie die Dateien jeder Sprache deshalb in dieser Sprache. Das Front Matter braucht einen `slug` nur für einen anderen, etwa `slug: mein-erster-beitrag`. Ein Slug ist ein einzelner Teil der URL, ohne `/`, `\`, `?` oder `#`.

Bilder und andere Dateien einer Seite liegen in `static/`, etwa in `static/assets/img/`. Eine Seite verlinkt sie von der Wurzel der Website aus, etwa mit `![Der Hafen](/assets/img/hafen.jpg)`. Eine [Abbildung](/de/books/blyss/verfassen/markdown-wuerze/#bilder-und-abbildungen) gibt einem Bild eine Bildunterschrift, eine Breite und eine Ausrichtung. Blyss veröffentlicht nur die Markdown-Dateien aus `_content/`, nicht die anderen Dateien daneben. Die `.bib`-Dateien dort liest es für die [Quellenangaben](/de/books/blyss/verfassen/markdown-wuerze/#quellenangaben).

### Ordner für Bilder und Medien

Der Starter hält seine eigenen Bilder in `static/assets/img/blyss/` und seine Audio- und Videodateien in `static/assets/media/blyss/`. Beide sind gleich aufgebaut:

| Ordner in `blyss/` | Enthält |
| --- | --- |
| der Ordner selbst | was die ganze Website verwendet, etwa `logo.svg` und `favicon.svg` |
| `books/<buch>/` | die Dateien eines Buchs |
| `pages/` | die Dateien der Seiten |
| `posts/<jahr>/` | die Dateien der Beiträge nach dem Jahr ihres `date`, etwa `posts/2026/` |

Einen Ordner gibt es erst, wenn er eine Datei enthält. `gallery/` enthält die Platzhalterbilder der Galerie.

Wie Sie Ihre eigenen Dateien ordnen, bleibt Ihnen überlassen: Blyss veröffentlicht jeden Ordner aus `static/` unverändert. Wir empfehlen dieselben Ordner neben `blyss/`, etwa `static/assets/img/posts/2026/hafen.jpg`. So bleiben Ihre Dateien von denen des Starters getrennt. Eine Datei in `blyss/` können Sie löschen, sobald kein Text, keine Vorlage, keine Komponente und keine Einstellung sie nennt.

## Verfassende, Lizenz und Bild

Jeder Text der Website kann seine Verfassenden und seine Lizenz nennen – und ein Bild, das für ihn steht. Die Felder heißen wie in Myst:

```markdown
---
title: Das erste Programm
authors:
  - name: Ada Lovelace
    orcid: 0000-0002-1825-0097
    url: https://example.com/ada
    github: ada
    affiliations: [University of Examples]
  - Grace Hopper
license: CC-BY-4.0
thumbnail: /assets/img/engine.jpg
---
```

Der Build schreibt sie in das JSON-LD der Seite, für Suchmaschinen und andere Programme. Der Starter zeigt nur die Namen der Verfassenden, hinter dem Button "Details". Alle diese Felder sind optional: Ein Feld ohne Wert zählt als fehlend.

### Verfassende

`authors` enthält eine Person oder eine Liste. Jede ist ein Name oder eine Gruppe von Feldern:

- `name` ist das einzige Feld, das nötig ist.
- `orcid` ist die Open Researcher and Contributor ID (ORCID) der Person: eine Nummer, die Forschende eindeutig bezeichnet. Sie steht allein oder als URL. Bei einem Tippfehler darin stoppt der Build.
- `url` ist die Website der Person und `github` der Name ihres Kontos auf Github.
- `affiliations` nennt die Institutionen: eine Liste oder ein Text mit Semikolons dazwischen. Eine Institution ist ein Name oder eine Gruppe mit `name` und `url`.
- `id` ist ein eigener kurzer Name für eine Person oder eine Institution. An anderer Stelle desselben Front Matters genügt diese `id`. Institutionen können auch in einem Feld `affiliations` der Seite stehen.
- `by` besagt, wer den Text verfasst hat: `human` (ein Mensch, der Standard), `organization` (eine Organisation) oder `agent` (ein KI-Agent). Nur ein Mensch hat eine `orcid` und `affiliations`.

Wer oft schreibt, wird einmal beschrieben, in `site` von `blyss.config.js`:

```js
authors: [
  { id: "ada", name: "Ada Lovelace", orcid: "0000-0002-1825-0097", affiliations: ["examples"] }
],
affiliations: [
  { id: "examples", name: "University of Examples", url: "https://example.com" }
],
license: "CC-BY-4.0",
```

Ein Text nennt diese Personen dann mit ihrer `id`, wie in `authors: ada` oder `authors: [ada, Grace Hopper]`. Ein Text ohne `authors` erhält sie nicht: Ein Beitrag oder ein Dokument stammt dann vom Publisher der Website, und eine Seite nennt niemanden. Ein Name, der `site.publisher.name` entspricht, ist ebenfalls der Publisher. Ist der Publisher eine `Person` und trägt jemand in `site.authors` denselben Namen, erhält der Publisher dessen Felder.

Im JSON-LD ist jeder dieser Menschen eine `Person`:

- Ihre `@id` ist die ORCID oder sonst eine URL aus der `id`, etwa `https://example.com/#person-ada`. Beschreibt nur ein Text eine `id`, gilt sie allein für dessen Seite.
- Ein Name allein erhält keine `@id`, da zwei Menschen denselben Namen tragen können.
- `github` wird zu `sameAs`, und `affiliations` wird zur `affiliation`: jeweils eine `Organization`.

Mit `by: organization` ist es eine `Organization`, ebenso mit `url` und `github`. Eine Organisation mit einer `id` hat eine `@id` wie `https://example.com/#organization-examples`.

Ein KI-Agent ist dort kein `author`, da Schema.org eine Person oder eine Organisation erwartet. Der Text nennt ihn in `prov:wasAttributedTo`, als `prov:SoftwareAgent`; siehe [Herkunft für Programme](/de/books/blyss/agentisches-co-authoring/#herkunft-für-programme). Nennt ein Beitrag oder ein Dokument sonst niemanden, ist der `author` der Publisher der Website.

Der Build warnt vor Feldern, die nur Myst nutzt, etwa `email` oder `roles`, und lässt sie weg. Eine E-Mail-Adresse gelangt deshalb nie in das JSON-LD.

### Lizenz

`license` ist die URL einer Lizenz oder eine dieser Kennungen von Creative Commons:

- `CC-BY-4.0`, `CC-BY-SA-4.0`, `CC-BY-NC-4.0`, `CC-BY-NC-SA-4.0`, `CC-BY-ND-4.0` und `CC-BY-NC-ND-4.0`. Auch die Versionen 2.0, 2.5 und 3.0 sind möglich.
- `CC0-1.0` für einen Text ohne vorbehaltene Rechte und `CC-PDM-1.0` für einen gemeinfreien Text.

Bei jedem anderen Text stoppt der Build: Nennen Sie eine solche Lizenz mit ihrer URL. `site.license` in `blyss.config.js` ist die Lizenz der Website. Sie gilt auch für jede Seite, jeden Beitrag und jedes Dokument ohne eigene Lizenz. Die [Fehlerseite](#fehlerseite) hat weder Verfassende noch eine Lizenz.

### Bild

`thumbnail` ist das Bild, das für den Text steht: ein Pfad oder eine URL mit `https://` am Anfang. Ein Pfad ist relativ zur Markdown-Datei oder beginnt mit `/`, etwa `/assets/img/engine.jpg`. Es wird zum `image` des JSON-LD, das Suchmaschinen neben einem Ergebnis zeigen können. Fehlt die Datei, stoppt der Build.

## Eigene Aussagen

Das JSON-LD beschreibt eine Website mit den Begriffen von [Schema.org](https://schema.org/). `statements` ergänzt, was Blyss nicht weiß, etwa das Thema eines Textes:

```markdown
---
title: Das erste Programm
statements:
  about: https://www.wikidata.org/wiki/Q7259
  dcterms:subject: [https://example.com/themen/informatik, Geschichte der Informatik]
---
```

Jedes Feld ist ein Begriff mit seinem Wert:

- Ein Begriff ohne Präfix stammt von Schema.org, etwa `about`.
- Ein Begriff mit Präfix stammt aus einem anderen Vokabular, etwa `dcterms:subject`. Das Präfix legt `blyss.config.js` fest.
- Eine Webadresse benennt etwas anderes (als `@id` im JSON-LD). Alles andere ist ein Text. Eine Liste gibt mehrere Werte an.

Bei einem Beitrag oder einem Dokument beschreiben die Aussagen den Artikel, bei jeder anderen Seite die Seite selbst.

`site` in `blyss.config.js` legt die Präfixe fest und kann Aussagen über die Website selbst machen:

```js
vocabularies: {
  dcterms: "http://purl.org/dc/terms/",
  skos: "http://www.w3.org/2004/02/skos/core#"
},
statements: [
  { "@id": "#publisher", sameAs: ["https://www.linkedin.com/company/example"] },
  { "@id": "#topics", "@type": "skos:ConceptScheme", "skos:prefLabel": "Unsere Themen" }
],
```

- `vocabularies` gibt jedem Präfix die URL, mit der seine Begriffe beginnen. Diese URL endet auf `/` oder `#`: Sonst verschmelzen die URL und der Begriff zu einem Wort. Der `@context` jeder Seite nennt die Präfixe dann nach Schema.org.
- `statements` ist eine Liste von Knoten in JSON-LD. Die `@id` sagt, was ein Knoten beschreibt: eine URL oder, mit `#` am Anfang, einen Teil der Website. Blyss selbst schreibt `#publisher` und `#website`.
- Ein Knoten kann andere enthalten, wie `about: { "@id": "#topics" }`. Für sie gelten dieselben Regeln.
- Diese Knoten stehen auf den Startseiten und im [Graphen jeder Sprache](/de/books/blyss/bereitstellung/#für-ki-agenten-und-andere-programme), nicht auf jeder Seite.

Aussagen ergänzen nur. Der Build stoppt, wenn eine von ihnen ein Feld setzt, das Blyss bereits schreibt, etwa `headline`. Er stoppt auch bei einem Präfix, das nicht festgelegt ist. Blyss prüft nicht, ob ein Vokabular einen Begriff kennt. Falsch geschriebene Begriffe von Schema.org findet der [Validator von Schema.org](https://validator.schema.org/).

Ohne diese Einstellungen nutzt das JSON-LD allein Schema.org. Die Ausnahme ist die [Provenance Ontology (PROV-O)](/de/books/blyss/agentisches-co-authoring/#herkunft-für-programme), für KI-Agenten und mit `site.provenance`.

## Entwürfe

`draft: true` im Front Matter macht eine Seite, einen Beitrag oder ein Dokument zu einem *Entwurf*:

```markdown
---
title: Noch nicht
draft: true
---
```

Der Build lässt einen Entwurf aus, als gäbe es seine Datei nicht. Ein Entwurf:

- hat keine eigene Seite;
- erscheint in keinem Archiv, auf keiner Schlagwortseite und in keiner Navigation;
- steht nicht unter den Übersetzungen einer anderen Seite;
- steht nicht in `sitemap.xml`.

Einen Entwurf, den Blyss auslässt, prüft es auch nicht: Ein Fehler in seinem Front Matter (etwa ein Datum, das noch keines ist) zeigt sich erst, wenn der Entwurf erstellt wird.

`npm run build:drafts` erstellt die Website mit ihren Entwürfen, zum Ansehen mit `npm run start`. Der Build kennzeichnet jeden Entwurf, den er erstellt, und nennt jeden, den er auslässt. Führen Sie vor dem Veröffentlichen von `public/` wieder `npm run build` aus.

Um einen Entwurf zu veröffentlichen, entfernen Sie das Feld oder setzen es auf `false`. Jeder andere Wert stoppt den Build, damit keine Seite erscheint, die ihre Autorin oder ihr Autor für einen Entwurf hält. Nur Seiten, Beiträge und Dokumente können Entwürfe sein; Fragmente und die Texte der Komponenten können es nicht.

## Beiträge und Listen

Seiten, Beiträge und Dokumente können Schlagwörter als `tags: [blyss, markdown]` oder als YAML-Liste erhalten. Wie in Myst ist ein Text wie `tags: blyss, markdown` keine Liste und stoppt den Build.

Ein Text kann in `authors` nennen, wer ihn [verfasst](#verfassende) hat: einen Namen (wie in `authors: Ada Lovelace`) oder mehrere (wie in `authors: [Ada Lovelace, Grace Hopper]` oder als YAML-Liste). Ein Name darf ein Komma enthalten, wie in `authors: "Doe, Jane"`, da nur eine Liste mehrere Namen nennt. Seine Seite zeigt sie unter seinen Daten. Sein JSON-LD nennt jeden als `Person`, und die RSS-Feeds der Beiträge und Dokumente nennen ihn als `dc:creator`. Ohne `authors` hat der Publisher der Website einen Beitrag oder ein Dokument verfasst; ein Name, der `site.publisher.name` entspricht, ist ebenfalls der Publisher.

Blyss listet die Beiträge im Archiv auf und alle Texte mit Schlagwörtern auf deren Seiten:

- Es erzeugt pro Sprache das Archiv `/de/posts/`, den Index `/de/tags/` und Seiten wie `/de/tags/markdown/`. Belegen Sie diese URLs nicht mit eigenen Inhalten: Kollisionen mit anderen Dateien oder generierten Seiten stoppen den Build.
- Tags erhalten ASCII-Slugs: `über blyss` wird `/de/tags/uber-blyss/`.
- Gleiche Slugs verbinden Tagseiten über Sprachen hinweg; angezeigt wird die Schreibweise des neuesten Textes.
- Ein Text zeigt seine Schlagwörter in der Reihenfolge seines Front Matters. Mit `tags: { order: "frequency" }` in `blyss.config.js` stehen die Schlagwörter vorn, die die meisten Texte der Sprache haben. Haben mehrere gleich viele Texte, behalten sie die Reihenfolge des Front Matters. Mit `"alphabetical"`, wie im Starter, stehen die Schlagwörter von A bis Z. Die Einstellung ändert nur die Ausgabe: Mit `"author"`, dem Standard, kehrt die Reihenfolge des Front Matters zurück.
- Der Index der Schlagwörter ist eine *Schlagwortwolke* über die ganze Breite der Seite: Die Schlagwörter stehen alphabetisch, jedes mit der Zahl seiner Texte. Je mehr Texte ein Schlagwort hat, desto größer ist es. Sein `data-weight` reicht in logarithmischen Stufen von `1` für das seltenste bis `9` für das häufigste Schlagwort. So bleiben auch die Unterschiede zwischen den selteneren sichtbar. Haben alle gleich viele Texte, erhalten alle `1`. Das Stylesheet des Starters richtet die Schriftgröße nach diesem Gewicht, und ein eigenes Theme kann es ebenso tun. Dieses Stylesheet zeichnet die Wolke außerdem zerzaust, getönt von Gelb zu Blau wie der Rahmen der Seite.
- Archiv und Tagseiten sind nach Datum absteigend sortiert und zeigen `pagination.pageSize` Texte pro Seite; weitere Seiten liegen etwa unter `/de/posts/page/2/` und `/de/tags/markdown/page/2/`. Links führen zu neueren und älteren Texten.
- Jede Seite einer solchen Liste zeigt ihre Texte als Karten: mit Titel, Datum, Anreißer (der `description`), Schlagwörtern und einem Link "Weiterlesen". Ein Text ohne Beschreibung erhält eine Karte ohne Anreißer.
- Neben den Karten listet ein Index alle Texte der Liste auf, nach Jahren eingeklappt. Jedes Jahr bleibt geschlossen, bis Leserinnen und Leser es öffnen. Der Index braucht keine eigene Seitennavigation.
- Mit `alignOther: "centerLeft"` steht die Überschrift einer Liste am Anfang der Textspalte, nicht der breiteren Liste. Dort steht auch die Überschrift jeder anderen Seite.
- `static/assets/js/post-stream.js` des Starters setzt die Karten beim Scrollen fort: Kommt die Seitennavigation in Sicht, fügt das Skript die Karten der nächsten Seite an. Das geschieht zweimal hintereinander; danach fügt jeder Klick auf "Ältere Beiträge" (bei einem Schlagwort "Ältere Texte") eine weitere Seite an. Ohne Javascript führt die Seitennavigation von Seite zu Seite. Die Labels `readMore`, `allPosts`, `undated` (die Gruppe der Texte ohne Datum) und `loadingPosts` übersetzen die Wörter der Listen. Die Seiten der Schlagwörter nutzen stattdessen `allTexts`, `newerTexts`, `olderTexts` und `loadingTexts`.

Die [Direktive](/de/books/blyss/verfassen/markdown-wuerze/#direktiven) `{recentPosts}` zeigt die drei neuesten Beiträge ihrer Sprache, geordnet nach `date`. Sie funktioniert in Seiten, Beiträgen und Dokumenten, in Fragmenten wie `footer.md` sowie im Hero und im Overlay. Lassen Sie sie leer, ohne Optionen und ohne Text:

````markdown
```{recentPosts}
```
````

Seiten und Dokumente gehören weder dazu noch ins Archiv.

## Fragmente und Komponenten

Markdown-Dateien direkt in `_content/<Sprache>/`, etwa `footer.md`, sind *Fragmente* ohne eigene Seite:

- `templates/document.html` kann deren Titel und Text mit `{{<name>Title}}` und `{{<name>Content}}` einfügen, etwa `{{footerTitle}}` und `{{footerContent}}`.
- `{{<name>Sections}}` zeigt den Text in Abschnitten, jeder ein `<div>` von einer `####`-Überschrift bis zur nächsten; Text vor der ersten `####`-Überschrift ist ein eigener Abschnitt. Der Starter zeigt so `footer.md` als die Spalten der Fußzeile, von links nach rechts.
- Der Dateiname muss mit einem lateinischen Buchstaben beginnen und darf nur lateinische Buchstaben und Ziffern enthalten.
- Fehlt die Datei in einer Sprache, sind ihre Platzhalter dort leer.
- `hero.md` und `overlay.md` daneben sind keine Fragmente: Sie enthalten alles, was [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay) zeigen; ihre Vorlagen zeigen es mit `{{content}}`.

Ein [Komponentenblock](/de/books/blyss/komponenten/#blöcke-pro-verwendung) zeigt eine Komponente in Seiten, Beiträgen und Dokumenten wie in Fragmenten. Er kann diesem Vorkommen eigene Texte und Einstellungen geben. In einem Fragment verbergen eine Zeile `<!--` und die nächste Zeile, die auf `-->` endet, was zwischen ihnen steht. Das gilt auch für einen Komponentenblock, was immer er enthält. Selbst die Pfeile innerhalb der Zeilen eines Diagramms beenden einen solchen Kommentar nicht. Wie in einer Seite bleiben die Blöcke über und unter einem Kommentar getrennt. Ein Kommentar ohne eine solche Schlusszeile stoppt den Build. Aufgabenlisten, Hinweisboxen, hervorgehobenen Code, Formeln, Abbildungen, Diagramme und Fußnoten zeigt [Markdown-Würze](/de/books/blyss/verfassen/markdown-wuerze/).

## Fehlerseite

`_content/<Sprache>/pages/404.md` ist die Fehlerseite ihrer Sprache:

- Sie wird unabhängig von ihrem Slug als `/<Sprache>/404.html` veröffentlicht.
- Die Fehlerseite der Standardsprache erscheint zusätzlich als `/404.html`; der lokale Server beantwortet unbekannte URLs mit ihr und dem Status 404.
- Verwenden Sie dort absolute Links wie `/de/`, da die Fehlerseite unter beliebigen URLs erscheinen kann.
- Fehlerseiten fehlen in der Sitemap. Außerdem bittet die Startervorlage Suchmaschinen, sie nicht zu indexieren.
