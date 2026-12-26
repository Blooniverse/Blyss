---
title: Seiten und Beiträge
description: Seiten und Beiträge schreiben, mit ihrem Front Matter, ihren URLs, ihren Schlagwörtern und ihren Listen.
order: 1
translationKey: blyss-pages-and-posts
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
tags: [Blyss, Markdown]
---

Ein erster Absatz.
```

Für das Front Matter gilt:

- Jedes Feld steht als `key: value` in einer eigenen Zeile, und sein Wert in dieser Zeile: Ein Text über mehrere Zeilen, den YAML mit `>` oder `|` beginnt, stoppt den Build.
- Ein Feld ohne Wert enthält, was die Zeilen darunter enthalten: eine Liste, deren Einträge mit `- ` beginnen, oder eine Gruppe von Feldern, tiefer eingerückt als das Feld. Die [Einstellungen einer Komponente](/de/books/blyss/komponenten/#blöcke-pro-verwendung) nutzen dies, und `tags` kann eine solche Liste sein.
- Eine Zeile, die weder ein Feld noch ein Listeneintrag ist, stoppt den Build, ebenso ein Feld, das zweimal vorkommt; eine Zeile, die mit `#` beginnt, ist ein Kommentar.
- Ein Wert darf in Anführungszeichen stehen, etwa `title: "Blyss: eine Einführung"`. In einer Liste verhindern sie, dass ein Text mit Doppelpunkt als Feld gelesen wird: `- "Blyss: eine Einführung"`.
- `date`, der Tag der Veröffentlichung, und `dateModified` sind Daten wie `2026-11-10`, auch mit Uhrzeit wie `2026-11-10T09:30:00+01:00`; jeder andere Wert stoppt den Build. Ein Beitrag zeigt sein `dateModified` nach seinem `date`, sofern es abweicht, wie in `2026-11-10 (aktualisiert am 2026-11-12)`, und ohne dieses allein, wie in `Aktualisiert am 2026-11-12`; das JSON-LD nennt beide, das `date` als `datePublished`, die Sitemap das `dateModified`.
- `translationKey` verknüpft eine Seite mit ihren [Übersetzungen](/de/books/blyss/verfassen/uebersetzungen/) in den anderen Sprachen.
- Ein Feld, das Blyss nicht kennt, etwa ein falsch geschriebenes `titel` oder eines, das nur Myst nutzt, ändert nichts; der Build und `blyss check` warnen davor.

Die Felder heißen wie in [Myst](https://mystmd.org/guide/frontmatter): `title`, `subtitle`, `description`, `date`, `authors`, auch `author` geschrieben, und `tags`. Blyss weicht von Myst ab, wo eine Website mehr braucht oder die Engine kleiner bleibt:

- `translationKey`, `dateModified` und `draft` sind eigene Felder von Blyss, da Myst keine Übersetzungen verknüpft, keine Änderungen datiert und keine Entwürfe kennt.
- `slug` und `order` stehen auf der Seite, während Myst die URL aus dem Namen der Datei nimmt und die Reihenfolge aus dem `toc` seiner `myst.yml`.
- `type` ist ebenfalls ein eigenes Feld: Es gibt einer Seite in ihrem JSON-LD einen anderen Typ von Schema.org, etwa `type: AboutPage`.
- Ein `date` darf eine Uhrzeit haben, die Myst weglässt.
- Eine Autorin oder ein Autor ist ein Name, keine Gruppe von Feldern wie `orcid` und `affiliations`.

Blyss veröffentlicht Inhalte nach ihrem Verzeichnis:

- Seiten in `_content/de/pages/` erscheinen unter `/de/pages/<slug>/`.
- Beiträge in `_content/de/posts/` erscheinen unter `/de/posts/<slug>/`.
- [Dokumente](/de/books/blyss/verfassen/buecher/dokumente/) in `_content/de/books/<Buch>/` erscheinen unter `/de/books/<Buch>/`, etwa die dieses Buchs in `_content/de/books/blyss/` unter `/de/books/blyss/`.
- `pages/index.md` wird zur Startseite `/de/`: Ihr Titel ist die Überschrift und ihr `subtitle` die Zeile darunter, ohne Untertitel ihre Beschreibung. Die Beschreibung bleibt, was Suchmaschinen und Linkvorschauen zeigen.
- `pages/404.md` ist eine besondere Seite, die [Fehlerseite](#fehlerseite).

Der *Slug* ist der Name der Datei ohne `.md`: `posts/261110-init-hallo-welt.md` erscheint unter `/de/posts/261110-init-hallo-welt/`; benennen Sie die Dateien jeder Sprache deshalb in dieser Sprache. Das Front Matter braucht einen `slug` nur für einen anderen, etwa `slug: mein-erster-beitrag`. Ein Slug ist ein einzelner Teil der URL, ohne `/`, `\`, `?` oder `#`.

Bilder und andere Dateien einer Seite liegen in `static/`, etwa in `static/assets/img/`, und eine Seite verlinkt sie von der Wurzel der Website aus, etwa mit `![Der Hafen](/assets/img/hafen.jpg)`; eine [Abbildung](/de/books/blyss/verfassen/markdown-wuerze/#bilder-und-abbildungen) gibt einem Bild eine Bildunterschrift, eine Breite und eine Ausrichtung. Blyss veröffentlicht nur die Markdown-Dateien aus `_content/`, nicht die anderen Dateien daneben.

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
- erscheint in keiner Liste von Beiträgen, auf keiner Schlagwortseite und in keiner Navigation;
- steht nicht unter den Übersetzungen einer anderen Seite;
- steht nicht in `sitemap.xml`.

Einen Entwurf, den Blyss auslässt, prüft es auch nicht: Ein Fehler in seinem Front Matter, etwa ein Datum, das noch keines ist, zeigt sich erst, wenn der Entwurf erstellt wird.

`npm run build:drafts` erstellt die Website mit ihren Entwürfen, zum Ansehen mit `npm run start`. Der Build kennzeichnet jeden Entwurf, den er erstellt, und nennt jeden, den er auslässt. Führen Sie vor dem Veröffentlichen von `public/` wieder `npm run build` aus.

Um einen Entwurf zu veröffentlichen, entfernen Sie das Feld oder setzen es auf `false`. Jeder andere Wert stoppt den Build, damit keine Seite erscheint, die ihre Autorin oder ihr Autor für einen Entwurf hält. Nur Seiten, Beiträge und Dokumente können Entwürfe sein, nicht Fragmente oder die Texte der Komponenten.

## Beiträge und Listen

Beiträge können Tags als `tags: [Blyss, Markdown]` oder als YAML-Liste erhalten. Wie in Myst ist ein Text wie `tags: Blyss, Markdown` keine Liste und stoppt den Build.

Ein Beitrag kann in `authors` nennen, wer ihn verfasst hat: einen Namen wie in `authors: Ada Lovelace` oder mehrere wie in `authors: [Ada Lovelace, Grace Hopper]` oder als YAML-Liste. Ein Name darf ein Komma enthalten, wie in `authors: "Doe, Jane"`, da nur eine Liste mehrere Namen nennt. Der Beitrag zeigt sie neben seinem Datum, wie in `2026-12-19 | Ada Lovelace`, sein JSON-LD nennt jeden als `Person` und seine RSS-Feeds als `dc:creator`. Ohne `authors` hat der Publisher der Website den Beitrag verfasst; ein Name, der `site.publisher.name` entspricht, ist ebenfalls der Publisher.

Blyss listet die Beiträge von selbst auf:

- Es erzeugt pro Sprache das Archiv `/de/posts/`, den Index `/de/tags/` und Seiten wie `/de/tags/markdown/`. Belegen Sie diese URLs nicht mit eigenen Inhalten: Kollisionen mit anderen Dateien oder generierten Seiten stoppen den Build.
- Tags erhalten ASCII-Slugs: `Über Blyss` wird `/de/tags/uber-blyss/`.
- Gleiche Slugs verbinden Tagseiten über Sprachen hinweg; angezeigt wird die Schreibweise des neuesten Beitrags.
- Der Index der Schlagwörter ist eine *Schlagwortwolke* über die ganze Breite der Seite: die Schlagwörter alphabetisch, jedes mit der Zahl seiner Beiträge und umso größer, je mehr es sind. Sein `data-weight` reicht von `1` für das seltenste bis `9` für das häufigste Schlagwort, in logarithmischen Stufen, damit auch die Unterschiede zwischen den selteneren sichtbar bleiben; haben alle gleich viele Beiträge, erhalten alle `1`. Das Stylesheet des Starters setzt danach die Schriftgröße, ein eigenes Theme kann es ebenso tun; es zeichnet die Wolke zerzaust, getönt von Gelb zu Blau wie der Rahmen der Seite.
- Archiv und Tagseiten sind nach Datum absteigend sortiert und zeigen `pagination.pageSize` Beiträge pro Seite; weitere Seiten liegen etwa unter `/de/posts/page/2/` und `/de/tags/markdown/page/2/`, mit Links zu neueren und älteren Beiträgen.
- Jede Seite einer solchen Liste zeigt ihre Beiträge als Karten: den Titel, das Datum, die `description` als Anreißer, die Schlagwörter und einen Link "Weiterlesen". Ein Beitrag ohne Beschreibung erhält eine Karte ohne Anreißer.
- Neben den Karten listet ein Index alle Beiträge der Liste auf, nach Jahren eingeklappt, bis Leserinnen und Leser ein Jahr öffnen. Er braucht keine eigene Seitennavigation.
- Mit `alignOther: "centerLeft"` steht die Überschrift einer Liste dort, wo die jeder anderen Seite steht: am Anfang der Textspalte, nicht der breiteren Liste.
- `static/assets/js/post-stream.js` des Starters setzt die Karten beim Scrollen fort: Kommt die Seitennavigation in Sicht, fügt es die Karten der nächsten Seite an, zweimal hintereinander, danach eine weitere Seite bei jedem Klick auf "Ältere Beiträge". Ohne Javascript führt die Seitennavigation von Seite zu Seite. Die Labels `readMore`, `allPosts`, `undated` (die Gruppe der Beiträge ohne Datum) und `loadingPosts` übersetzen die Texte der Listen.

Die [Direktive](/de/books/blyss/verfassen/markdown-wuerze/#direktiven) `{recentPosts}` zeigt die drei neuesten Beiträge ihrer Sprache, geordnet nach `date`, in einer Seite, einem Beitrag oder einem Dokument ebenso wie in einem Fragment wie `footer.md`, im Hero und im Overlay. Sie bleibt leer, ohne Optionen und ohne Text:

````markdown
```{recentPosts}
```
````

Dokumente gehören weder dazu noch ins Archiv oder zu Tags.

## Fragmente und Komponenten

Markdown-Dateien direkt in `_content/<Sprache>/`, etwa `footer.md`, sind *Fragmente* ohne eigene Seite:

- `templates/document.html` kann deren Titel und Text mit `{{<name>Title}}` und `{{<name>Content}}` einfügen, etwa `{{footerTitle}}` und `{{footerContent}}`.
- `{{<name>Sections}}` zeigt den Text in Abschnitten, jeder ein `<div>` von einer `####`-Überschrift bis zur nächsten; Text vor der ersten `####`-Überschrift ist ein eigener Abschnitt. Der Starter zeigt so `footer.md` als die Spalten der Fußzeile, von links nach rechts.
- Der Dateiname muss mit einem lateinischen Buchstaben beginnen und darf nur lateinische Buchstaben und Ziffern enthalten.
- Fehlt die Datei in einer Sprache, sind ihre Platzhalter dort leer.
- `hero.md` und `overlay.md` daneben sind keine Fragmente: Sie enthalten alles, was [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay) zeigen, und ihre Vorlagen zeigen sie mit `{{content}}`.

Ein [Komponentenblock](/de/books/blyss/komponenten/#blöcke-pro-verwendung) zeigt eine Komponente, in Seiten, Beiträgen und Dokumenten wie in Fragmenten, und kann diesem Vorkommen eigene Texte und Einstellungen geben. In einem Fragment verbergen eine Zeile `<!--` und die nächste Zeile, die auf `-->` endet, was zwischen ihnen steht, auch einen Block, was immer er enthält: Die Pfeile innerhalb der Zeilen eines Diagramms beenden einen solchen Kommentar nicht. Wie in einer Seite bleiben die Blöcke über und unter einem Kommentar getrennt. Ein Kommentar ohne eine solche Zeile stoppt den Build. Aufgabenlisten, Hinweisboxen, hervorgehobenen Code, Formeln, Abbildungen, Diagramme und Fußnoten zeigt [Markdown-Würze](/de/books/blyss/verfassen/markdown-wuerze/).

## Fehlerseite

`_content/<Sprache>/pages/404.md` ist die Fehlerseite ihrer Sprache:

- Sie wird unabhängig von ihrem Slug als `/<Sprache>/404.html` veröffentlicht.
- Die Fehlerseite der Standardsprache erscheint zusätzlich als `/404.html`; der lokale Server beantwortet unbekannte URLs mit ihr und dem Status 404.
- Verwenden Sie dort absolute Links wie `/de/`, da die Fehlerseite unter beliebigen URLs erscheinen kann.
- Fehlerseiten fehlen in der Sitemap, und die Startervorlage bittet Suchmaschinen, sie nicht zu indexieren.
