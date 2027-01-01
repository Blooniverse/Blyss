---
title: Veröffentlichung
description: SEO, Datenschutz und statisches Hosting einschließlich Azure vorbereiten.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 8
translationKey: blyss-deployment
tags: [publizieren, seo, hosting, github, json-ld, rss, sitemap]
---

## Vor der Veröffentlichung

Vor der Veröffentlichung:

- Setzen Sie `site.baseUrl`, Publisher-Daten und Sprachbeschreibungen in `blyss.config.js` auf die tatsächlichen Werte; ersetzen Sie auch die `Sitemap:`-URL in `static/robots.txt`.
- Tauschen Sie das Platzhalterlogo, das Favicon und die Galeriebilder samt Beschreibungen in den sprachabhängigen Galerietexten aus.
- Prüfen Sie, ob externe Abrufe von Google Fonts und Jsdelivr für Ihre Website zulässig sind. Alternativ hosten Sie [Schriften](/de/books/blyss/vorlagen/) und [Diagrammbibliotheken](/de/books/blyss/komponenten/) selbst.

Für Suchmaschinen enthält die Website:

- Canonical- und `hreflang`-Links in den Vorlagen. Die Alternative `x-default` einer Seite ist ihre Übersetzung in der Standardsprache.
- Schema.org-JSON-LD mit einem `@graph` in den Vorlagen. Beiträge haben darin den Typ `BlogPosting` und Dokumente den Typ `TechArticle`, jeweils mit ihrer Überschrift und ihren Daten. Als `author` steht dort der Publisher der Website oder die Menschen und Organisationen unter den [Verfassenden](/de/books/blyss/verfassen/seiten-und-beitraege/#verfassende-lizenz-und-bild), die der Text in `authors` nennt. KI-Agenten stehen stattdessen in `prov:wasAttributedTo`. Auch `license` und `image` eines Textes stammen aus seinem Front Matter, ebenso sein `subtitle` (`alternativeHeadline`) und seine Schlagwörter (`keywords`). Jedes Schlagwort ist ein `DefinedTerm` mit der URL seiner Seite. Die [Quellen](/de/books/blyss/verfassen/markdown-wuerze/#quellen), die ein Text nennt, stehen in `citation`. Die Seite eines Beitrags oder Dokuments ist eine eigene `WebPage`, deren `@id` auf `#webpage` endet; die des Artikels endet auf `#article`. Beide nennen einander in `mainEntity` und `mainEntityOfPage`. Jede andere Seite ist ein einziger Knoten. Die Seite eines Dokuments ist Teil (`isPartOf`) der Startseite seines Abschnitts, die Teil der Startseite darüber ist. Das setzt sich fort bis zur Startseite seines Buchs, die Teil der Website ist. Eine `BreadcrumbList` führt wie die Navigation des Buchs von seiner Startseite zu einem Dokument. Sie führt auch vom Archiv zu einem Beitrag und von den Schlagwörtern zur Seite eines Schlagworts. Eine weitere Seite einer Liste folgt auf ihre erste Seite. Das Archiv, die Schlagwörter und die Seite eines Schlagworts sind jeweils eine `CollectionPage`. Deren Hauptgegenstand (`mainEntity`) ist eine `ItemList` der Texte oder Schlagwörter, die die Seite zeigt, jeweils mit ihrer URL. Die Texte sind über alle Seiten einer Liste hinweg durchnummeriert. Jeder Text mit demselben `translationKey` in einer anderen Sprache nennt diese Übersetzung in `workTranslation`, anhand ihrer `@id`. Blyss weiß nicht, welcher Text das Original ist; die Übersetzungen nennen sich deshalb gegenseitig.
- Die Abschnitte einer Seite, eines Beitrags oder eines Dokuments im selben JSON-LD, als Teile des Textes (`hasPart`). Jede Überschrift mit `##` ist ein `WebPageElement` mit ihrem Text als `name`, der `url`, die zu ihr führt, und ihrer `position`. Die Überschriften mit `###` darunter sind wiederum Teile davon, wie im Inhaltsverzeichnis. Die `@id` endet auf `#section-` und die ID der Überschrift. Tiefere Überschriften und das Quellenverzeichnis sind keine Abschnitte. Die Startseiten haben keine, da ihre Überschriften keine Links haben.
- `sitemap.xml` mit den erzeugten Seiten, ihren Übersetzungslinks und `lastmod` aus `dateModified` oder `date`; die 404-Seiten fehlen darin.

Für Feedreader schreibt Blyss RSS-2.0-Feeds für jede Sprache. Die Beiträge einer Sprache stehen in `/<sprache>/feed.xml`. Jedes Buch hat einen Feed mit seinen Dokumenten: `feed.xml` unter der URL seiner Startseite, etwa `/<sprache>/books/blyss/feed.xml`. Seiten stehen in keinem Feed. Jeder Eintrag hat den Titel, die URL und die `description` seiner Seite. Die Schlagwörter eines Textes sind seine Kategorien. Das Datum eines Eintrags ist das `date` seiner Seite, ohne dieses ihr `dateModified`. Die neuesten Einträge stehen vorne, undatierte am Ende; eine spätere Änderung rückt eine Seite nicht nach vorne. Dienste, die neue Feed-Einträge teilen (etwa Bridgy Fed), teilen sie deshalb nicht erneut. `{{feedLinks}}` in `templates/document.html` verlinkt jede Seite zuerst mit dem Feed der Beiträge. In einem Dokument folgt der Link zum Feed seines Buchs. `feeds` in `blyss.config.js` legt die Zahl der Einträge jedes Feeds fest (`maxItems`, standardmäßig 20) oder schaltet die Feeds mit `enabled: false` ab. Eine Datei in `static/` am Pfad eines Feeds bricht den Build ab.

### Für KI-Agenten und andere Programme

Für Programme, die kein HTML lesen, schreibt Blyss das Markdown und das JSON-LD der Website neben ihre Seiten:

- `index.md` neben der `index.html` jeder Seite, jedes Beitrags und jedes Dokuments, etwa `/de/pages/about/index.md`. Das Front Matter enthält den Titel, den Untertitel, die Beschreibung, die vollständige URL, die Sprache, die Daten, die Namen der Verfassenden und die Schlagwörter. Darauf folgen der Titel als Überschrift, der Untertitel, ein kurzer Absatz mit der vollständigen URL und der Text, wie er geschrieben ist. Vor der URL nennt der Absatz die Verfassenden und die Daten, die im Front Matter des Textes stehen. Im Text fehlen nur HTML-Kommentare, die unter einer Leerzeile auf eigenen Zeilen stehen. Ein Kommentar vor einer Liste oder eingerücktem Text bleibt, da er zwei Listen trennen kann. Geheim sind die Kommentare nicht: Das HTML der Seite enthält sie. Der Button [Markdown kopieren](/de/books/demo/schreiben/markdown-kopieren/) des Starters kopiert diese Datei ohne ihr Front Matter.
- Bei einer Startseite folgt auf den Text der Hero: `hero.md` und jedes Fragment, das `templates/hero.html` zeigt, etwa `heroAfter.md`. Sie behalten die Reihenfolge der Vorlage.
- `/llms.txt`, eine Liste all dieser Dateien mit ihren Titeln und Beschreibungen. Sie hat je Sprache einen Abschnitt für die Seiten, die Beiträge und jedes Buch, wie [llmstxt.org](https://llmstxt.org/) es vorschlägt. Eine eigene Datei `static/llms.txt` tritt an ihre Stelle.
- `graph.jsonld` im Verzeichnis jeder Sprache, etwa `/de/graph.jsonld`. Die Datei vereint das JSON-LD aller Seiten der Sprache in einem RDF-Graphen, in dem jeder Knoten einmal steht. Ein Programm liest ihn so mit einer einzigen Anfrage, zum Beispiel in einen Triplestore. Die Seiten nennen den `@context` von Schema.org, den ein Programm herunterladen muss. Die Datei hat einen eigenen `@context` (`"@vocab": "http://schema.org/"`): Er bedeutet dasselbe und funktioniert auch offline. Die Graphen der Sprachen sind über die Übersetzungen ihrer Seiten miteinander verbunden (`workTranslation`).

Die Listen der Beiträge und Schlagwörter sowie die 404-Seiten haben kein Markdown; der Graph beschreibt auch die Listen. `{{exportLinks}}` in `templates/document.html` verknüpft jede Seite mit ihrem Markdown und mit dem Graphen ihrer Sprache.

Im Markdown weicht dreierlei von dem ab, was Besuchende sehen:

- Eine Komponente und jede andere Direktive stehen dort so, wie sie geschrieben sind. Ein Block wie `{componentSlider}` ohne eigenen Text sagt nichts darüber, was der Slider zeigt.
- Links bleiben, wie sie geschrieben sind. Bei einer Website [unterhalb eines Pfads](#unterhalb-eines-pfads) fehlt einem Link wie `/de/posts/` im Markdown der Pfad. Die URLs in `/llms.txt`, im Front Matter und unter dem Titel sind vollständig.
- Das Overlay fehlt, da es zur Website gehört und nicht zu einer einzelnen Seite.

Sollen das Markdown und `/llms.txt` fehlen, setzen Sie `exports.markdown` in `blyss.config.js` auf `false`. Der Button Markdown kopieren ist dann ausgeblendet, da es nichts zu kopieren gibt. Sollen die Graphen fehlen, setzen Sie `exports.graph` auf `false`.

### Für das Suchfeld

Das Suchfeld der oberen Leiste findet die Seiten, Beiträge und Dokumente der aktuellen Sprache. Es braucht weder einen Dienst noch einen Server:

- **Index**: Der Build schreibt `/<sprache>/search.json`, etwa `/de/search.json`, mit einem Eintrag für jede Seite, jede Überschrift und den Text darunter. Die Einträge haben die Form des Suchindex von Myst. Anders als Myst schreibt Blyss eine Datei pro Sprache: Besuchende laden so nur die Texte ihrer eigenen. Der Eintrag einer Seite hat zudem ihre `description` und ihre `tags`.
- **Suche**: `static/assets/js/search.js` des Starters lädt den Index, sobald jemand das Feld benutzt, und durchsucht ihn im Browser. Kein Wort der Suche verlässt die Seite.
- **Wörter**: Eine Seite muss jedes Wort der Suche enthalten, in beliebiger Reihenfolge. Der Anfang oder ein Teil eines Wortes genügt; Groß- und Kleinschreibung und Akzente zählen nicht. Auch "ue" findet "ü". Ein Wort, das in keinem Text steht, gilt als eines mit Tippfehler: Ein Buchstabe fehlt, ist falsch oder zu viel, oder zwei sind vertauscht. Das Wort braucht dafür 4 bis 32 Buchstaben; bei einem Buchstaben zu viel sind es mindestens 5.
- **Reihenfolge**: Wörter in einem Titel zählen am meisten, danach die in Überschriften, Schlagwörtern und Beschreibungen. Ein Treffer führt zum Abschnitt, der am besten passt.

Der Index enthält den ganzen Text einer Sprache: bei dieser Website rund 150 KB, komprimiert, wie Hosts ihn senden. Formeln, Entwürfe, Listen und die 404-Seiten stehen nicht darin. Auch der Hero und das Overlay fehlen. Sollen der Index und das Feld entfallen, setzen Sie `search` in `blyss.config.js` auf `false`. Ohne Javascript ist das Feld ebenfalls ausgeblendet.

Kontrollieren Sie URLs und strukturierte Daten nach dem Build.

## Statisches Hosting

`npm run build` erstellt `public/` neu. Veröffentlichen Sie dessen Inhalt, ändern Sie dort aber nichts dauerhaft: Quelldateien liegen in `_content/`, `components/`, `templates/`, `static/` und `blyss.config.js`. Blyss erzeugt kein `public/index.html`. Konfigurieren Sie den Host deshalb wie den lokalen Server:

- `/` leitet mit HTTP 302 zur Standardsprache weiter.
- Unbekannte URLs geben `/404.html` mit Status 404 aus.

Komponenten liegen unter `/components/`.

### Dateien der Hosts

`hosting` in `blyss.config.js` nennt die Hosts, für die der Build eine Konfigurationsdatei schreibt. Jede Datei leitet `/` weiter und beantwortet unbekannte URLs wie oben beschrieben; sie folgt dabei von selbst `site.defaultLanguage` und dem Pfad von `site.baseUrl`. Die Dateien von Azure Static Web Apps und Apache lassen den Host außerdem Markdown-Dateien als `text/markdown`, die Graphen als `application/ld+json` und Textdateien als UTF-8 senden:

| Wert | Datei in `public/` | Host |
|---|---|---|
| `"azureStaticWebApps"` | `staticwebapp.config.json` | Azure Static Web Apps |
| `"apache"` | `.htaccess` | Apache, wie ihn das meiste Shared Webhosting betreibt |
| `"netlify"` | `_redirects` | Netlify |
| `"cloudflarePages"` | `_redirects` | Cloudflare Pages |

```js
hosting: ["azureStaticWebApps", "apache"],
```

Der Starter nennt `"azureStaticWebApps"`. Eine gleichnamige Datei oder Verknüpfung in `static/` stoppt den Build, damit keine Datei unbemerkt die andere ersetzt: Löschen Sie diese Datei oder Verknüpfung, oder entfernen Sie ihren Host aus `hosting`.

Andere Hosts halten diese Einstellungen außerhalb der Website, wo Blyss sie nicht schreiben kann. Auf einem eigenen Server mit nginx etwa:

```nginx
location = / { return 302 /en/; }
error_page 404 /404.html;
```

Firebase Hosting nimmt einen Eintrag `redirects` in seiner `firebase.json` und liefert `404.html` von selbst aus. AWS Amplify nimmt eine Weiterleitung in seiner Konsole, Amazon Cloudfront eine Cloudfront Function für `/`.

### Unterhalb eines Pfads

Eine Website kann unterhalb eines Pfads ihrer Domain liegen, wie eine Github-Pages-Projektseite unter `https://user.github.io/repository/`. Setzen Sie `site.baseUrl` auf diese URL samt Pfad:

```js
baseUrl: "https://user.github.io/repository",
```

Inhalte, Vorlagen und Komponenten bleiben, wie sie sind: Schreiben Sie Links und Dateien von der Wurzel der Website aus, etwa `/de/posts/` und `/assets/css/main.css`.

- Der Build setzt den Pfad vor jedes `href`, `src`, `poster` und `action`, das mit einem einzelnen `/` beginnt.
- `blyss serve` liefert die Website unterhalb des Pfads aus, unter `http://localhost:3000/repository/`.
- Steht eine URL an anderer Stelle (etwa in einem Inline-Skript oder einem `data-`-Attribut), schreiben Sie `{{basePath}}` davor. Das geht in einer Vorlage und in der Vorlage einer Komponente. Der Platzhalter enthält den Pfad, hier `/repository`, und ist bei einer Website an der Wurzel ihrer Domain leer.
- Ein Stylesheet verweist mit relativen URLs auf seine Dateien, etwa `url(../img/blyss/logo.svg)`.
- Die Diagramme des Starters ergänzen den Pfad ihrer Bibliotheken in `static/` selbst.
- Für Apache laden Sie `public/` in das Verzeichnis des Pfads hoch; `.htaccess` prüft den Pfad. Azure Static Web Apps, Netlify und Cloudflare Pages liefern `public/` an der Wurzel einer eigenen Domain aus. Ein Proxy davor ergänzt den Pfad. Ihre Dateien prüfen deshalb `/` und `/404.html` ohne ihn und leiten den Browser auf den Pfad weiter.

### Github Pages

Github Pages zeigt `404.html` für unbekannte URLs, kann `/` aber nicht weiterleiten. Erstellen Sie die Website in Github Actions und ergänzen Sie eine Seite, die Besuchende zur Standardsprache schickt. Setzen Sie für eine Projektseite `site.baseUrl` wie für eine Website [unterhalb eines Pfads](#unterhalb-eines-pfads). Wählen Sie in den Einstellungen des Repositorys "Github Actions" als Quelle von Pages:

```yaml
name: Deploy
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/* # Node.js 24 oder neuer erforderlich
      - run: npm ci
      - run: npm run build
      # GitHub Pages kann / nicht zur Standardsprache weiterleiten: Diese Seite tut es, auch unterhalb eines Pfads.
      - run: echo '<!doctype html><title>Redirecting</title><meta http-equiv="refresh" content="0; url=en/">' > public/index.html
      - uses: actions/upload-pages-artifact@v5
        with:
          path: public
      - id: deployment
        uses: actions/deploy-pages@v5
```

### Azure Static Web Apps

Mit `"azureStaticWebApps"` in [`hosting`](#dateien-der-hosts) schreibt der Build `staticwebapp.config.json`, das die Weiterleitung zur Standardsprache und die 404-Antwort für [Azure Static Web Apps](https://learn.microsoft.com/azure/static-web-apps/configuration) einrichtet. Ändern Sie bei einer neuen Standardsprache auch das Ziel im folgenden Workflow.

Der Azure-Builddienst stellt möglicherweise kein Node.js 24 oder neuer bereit. Erstellen Sie die Website stattdessen in Github Actions und laden Sie `public/` mit `skip_app_build: true` hoch. Azure verlangt beim Upload eine `index.html`; der Workflow ergänzt dafür eine Datei, die die Weiterleitung auf `/` vor Besuchenden verbirgt:

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/* # Node.js 24 oder neuer erforderlich
      - run: npm ci
      - run: npm run build
      - run: echo '<!doctype html><title>Redirecting</title><meta http-equiv="refresh" content="0; url=/en/">' > public/index.html
      - uses: Azure/static-web-apps-deploy@v1
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
          action: upload
          app_location: public
          output_location: ""
          skip_app_build: true
```

Verwenden Sie den Namen des von Azure für Ihre App angelegten Token-Secrets. `npm ci` benötigt die durch `npm install` erzeugte und eingecheckte `package-lock.json`.

Der Starter enthält einen auf diesem Beispiel basierenden Workflow als `.github/workflows/cd-prod-deploy-azure-swa.yml.disabled`. Er hat zusätzlich eine Vorschauumgebung für jeden Pull Request aus demselben Repository. Um den Workflow zu aktivieren, entfernen Sie `.disabled` aus seinem Namen. Löschen Sie außerdem einen Workflow, den Azure für die App eingecheckt hat. Der Workflow des Starters erstellt und deployed in getrennten Jobs, damit der Build nicht auf das Deployment-Token zugreifen kann. Er deployed nur die statische Website, keine Azure Functions. Pull Requests aus Forks werden übersprungen, da ihnen Deployment-Secrets und Schreibrechte fehlen. Eine Vorschau zeigt den neuesten Commit ihres Pull Requests so, wie er gepusht wurde, nicht mit `main` zusammengeführt. Die Läufe des Workflows kommen nacheinander an die Reihe. Ein Lauf deployed nur, solange sein Commit noch der neueste von `main` oder seines offenen Pull Requests ist: Ein Lauf, den Github verspätet startet, deployed nichts, ebenso wenig ein älterer Lauf, den Sie erneut ausführen. Solche Läufe können daher weder die Website auf eine ältere Version zurücksetzen noch die Vorschau eines geschlossenen Pull Requests wiederherstellen. Um eine frühere Version wiederherzustellen, machen Sie die späteren Commits auf `main` rückgängig.

### Shared Webhosting

Das meiste Shared Webhosting betreibt Apache: Ergänzen Sie `"apache"` in [`hosting`](#dateien-der-hosts), damit der Build `.htaccess` schreibt. Laden Sie dann den Inhalt von `public/` samt seinen versteckten Dateien hoch. Der Starter enthält einen Workflow, der die Website erstellt und `public/` per SSH mit rsync kopiert: `.github/workflows/cd-prod-deploy-shared-hosting.yml.disabled`. Um ihn zu aktivieren, hinterlegen Sie die darin genannten Secrets im Repository und entfernen `.disabled` aus seinem Namen. Sein `rsync --delete` löscht die Dateien im Zielverzeichnis, die in `public/` fehlen; geben Sie der Website daher ein eigenes Verzeichnis. Wie beim Workflow für Azure kommen seine Läufe nacheinander an die Reihe, und er deployed nur den neuesten Commit von `main`.
