---
title: Veröffentlichung
description: SEO, Datenschutz und statisches Hosting einschließlich Azure vorbereiten.
order: 7
translationKey: blyss-deployment
---

## Vor der Veröffentlichung

Vor der Veröffentlichung:

- Setzen Sie `site.baseUrl`, Publisher-Daten und Sprachbeschreibungen in `blyss.config.js` auf die tatsächlichen Werte; ersetzen Sie auch die `Sitemap:`-URL in `static/robots.txt`.
- Tauschen Sie das Platzhalterlogo, das Favicon und die Galeriebilder samt Beschreibungen in den sprachabhängigen Galerietexten aus.
- Prüfen Sie, ob externe Abrufe von Google Fonts und Jsdelivr für Ihre Website zulässig sind, oder hosten Sie [Schriften](/de/books/blyss/vorlagen/) und [Diagrammbibliotheken](/de/books/blyss/komponenten/) selbst.

Für Suchmaschinen enthält die Website:

- Canonical- und `hreflang`-Links in den Vorlagen. Die Alternative `x-default` einer Seite ist ihre Übersetzung in der Standardsprache.
- Schema.org-JSON-LD mit einem `@graph` in den Vorlagen. Beiträge haben darin den Typ `BlogPosting` und Dokumente den Typ `TechArticle`, jeweils mit ihrer Überschrift, ihren Daten und als `author` dem Publisher der Website oder den Namen, die ein Beitrag in `author` nennt. Ein Dokument ist Teil (`isPartOf`) der Startseite seines Abschnitts, die Teil der Startseite darüber ist, bis hin zur Startseite seines Buchs, die Teil der Website ist. Eine `BreadcrumbList` führt wie die Navigation des Buchs von seiner Startseite zu einem Dokument, vom Archiv zu einem Beitrag und von den Schlagwörtern zur Seite eines Schlagworts; eine weitere Seite einer Liste folgt auf ihre erste Seite. Das Archiv, die Schlagwörter und die Seite eines Schlagworts sind jeweils eine `CollectionPage`, deren Hauptgegenstand (`mainEntity`) eine `ItemList` der Beiträge oder Schlagwörter ist, die die Seite zeigt, jeweils mit ihrer URL; die Beiträge sind über alle Seiten einer Liste hinweg durchnummeriert.
- `sitemap.xml` mit den erzeugten Seiten, ihren Übersetzungslinks und `lastmod` aus `dateModified` oder `datePublished`, aber ohne 404-Seiten.

Für Feedreader schreibt Blyss RSS-2.0-Feeds für jede Sprache: `/<sprache>/feed.xml` mit ihren Beiträgen und einen für jedes Buch mit seinen Dokumenten, `feed.xml` unter der URL seiner Startseite, etwa `/<sprache>/books/blyss/feed.xml`. Seiten stehen in keinem Feed. Jeder Eintrag hat den Titel, die URL und die `description` seiner Seite, die Schlagwörter eines Beitrags sind seine Kategorien, und sein Datum ist sein `datePublished`, ohne dieses sein `dateModified`. Die neuesten Einträge stehen vorne, undatierte am Ende; eine spätere Änderung rückt eine Seite nicht nach vorne, damit Dienste, die die neuen Einträge eines Feeds teilen, etwa Bridgy Fed, sie nicht erneut teilen. `{{feedLinks}}` in `templates/document.html` verlinkt jede Seite zuerst mit dem Feed der Beiträge und ein Dokument danach mit dem seines Buchs. `feeds` in `blyss.config.js` legt die Zahl der Einträge jedes Feeds fest, `maxItems`, standardmäßig 20, oder schaltet die Feeds mit `enabled: false` ab. Eine Datei in `static/` am Pfad eines Feeds bricht den Build ab.

Kontrollieren Sie URLs und strukturierte Daten nach dem Build.

## Statisches Hosting

`npm run build` erstellt `public/` neu. Veröffentlichen Sie dessen Inhalt, ändern Sie dort aber nichts dauerhaft: Quelldateien liegen in `_content/`, `components/`, `templates/`, `static/` und `blyss.config.js`. Blyss erzeugt kein `public/index.html`. Konfigurieren Sie den Host deshalb wie den lokalen Server:

- `/` leitet mit HTTP 302 zur Standardsprache weiter.
- Unbekannte URLs geben `/404.html` mit Status 404 aus.

Komponenten liegen unter `/components/`.

### Dateien der Hosts

`hosting` in `blyss.config.js` nennt die Hosts, für die der Build eine Konfigurationsdatei schreibt. Jede Datei leitet `/` weiter und beantwortet unbekannte URLs wie oben beschrieben; sie folgt dabei von selbst `site.defaultLanguage` und dem Pfad von `site.baseUrl`:

| Wert | Datei in `public/` | Host |
|---|---|---|
| `"azureStaticWebApps"` | `staticwebapp.config.json` | Azure Static Web Apps |
| `"apache"` | `.htaccess` | Apache, wie ihn das meiste Shared Webhosting betreibt |
| `"netlify"` | `_redirects` | Netlify |
| `"cloudflarePages"` | `_redirects` | Cloudflare Pages |

```js
hosting: ["azureStaticWebApps", "apache"],
```

Der Starter nennt `"azureStaticWebApps"`. Eine gleichnamige Datei oder Verknüpfung in `static/` stoppt den Build, damit keine Datei unbemerkt die andere ersetzt: Löschen Sie sie, oder entfernen Sie ihren Host aus `hosting`.

Andere Hosts halten diese Einstellungen außerhalb der Website, wo Blyss sie nicht schreiben kann. Auf einem eigenen Server mit nginx etwa:

```nginx
location = / { return 302 /en/; }
error_page 404 /404.html;
```

Firebase Hosting nimmt einen Eintrag `redirects` in seiner `firebase.json` und liefert `404.html` von selbst aus; AWS Amplify nimmt eine Weiterleitung in seiner Konsole, Amazon Cloudfront eine Cloudfront Function für `/`.

### Unterhalb eines Pfads

Eine Website kann unterhalb eines Pfads ihrer Domain liegen, wie eine Github-Pages-Projektseite unter `https://user.github.io/repository/`. Setzen Sie `site.baseUrl` auf diese URL samt Pfad:

```js
baseUrl: "https://user.github.io/repository",
```

Inhalte, Vorlagen und Komponenten bleiben, wie sie sind: Schreiben Sie Links und Dateien von der Wurzel der Website aus, etwa `/de/posts/` und `/assets/css/main.css`.

- Der Build setzt den Pfad vor jedes `href`, `src`, `poster` und `action`, das mit einem einzelnen `/` beginnt.
- `blyss serve` liefert die Website unterhalb des Pfads aus, unter `http://localhost:3000/repository/`.
- Steht eine URL an anderer Stelle, etwa in einem Inline-Skript oder einem `data-`-Attribut, schreiben Sie in einer Vorlage oder in der Vorlage einer Komponente `{{basePath}}` davor: Das ist der Pfad, hier `/repository`, und leer bei einer Website an der Wurzel ihrer Domain.
- Ein Stylesheet verweist mit relativen URLs auf seine Dateien, etwa `url(../img/logo.svg)`.
- Die Diagramme des Starters ergänzen den Pfad ihrer Bibliotheken in `static/` selbst.
- Für Apache laden Sie `public/` in das Verzeichnis des Pfads hoch; `.htaccess` prüft den Pfad. Azure Static Web Apps, Netlify und Cloudflare Pages liefern `public/` an der Wurzel einer eigenen Domain aus, hinter einem Proxy, der den Pfad ergänzt: Ihre Dateien prüfen `/` und `/404.html` ohne ihn und leiten den Browser auf den Pfad weiter.

### Github Pages

Github Pages zeigt `404.html` für unbekannte URLs, kann `/` aber nicht weiterleiten. Erstellen Sie die Website in Github Actions und ergänzen Sie eine Seite, die Besuchende zur Standardsprache schickt. Setzen Sie für eine Projektseite `site.baseUrl` wie für eine Website [unterhalb eines Pfads](#unterhalb-eines-pfads), und wählen Sie in den Einstellungen des Repositorys "Github Actions" als Quelle von Pages:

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

Der Starter enthält einen auf diesem Beispiel basierenden Workflow als `.github/workflows/cd-prod-deploy-azure-swa.yml.disabled`, zusätzlich mit einer Vorschauumgebung für jeden Pull Request aus demselben Repository: Entfernen Sie `.disabled` aus seinem Namen, um ihn zu aktivieren, und löschen Sie einen Workflow, den Azure für die App eingecheckt hat. Er erstellt und deployed in getrennten Jobs, damit der Build nicht auf das Deployment-Token zugreifen kann; er deployed nur die statische Website, keine Azure Functions. Pull Requests aus Forks werden übersprungen, da ihnen Deployment-Secrets und Schreibrechte fehlen. Eine Vorschau zeigt den neuesten Commit ihres Pull Requests so, wie er gepusht wurde, nicht mit `main` zusammengeführt. Seine Läufe kommen nacheinander an die Reihe, und ein Lauf deployed nur, solange sein Commit noch der neueste von `main` oder seines offenen Pull Requests ist: Ein Lauf, den Github verspätet startet, oder ein älterer Lauf, den Sie erneut ausführen, deployed nichts, damit er die Website weder auf eine ältere Version zurücksetzt noch die Vorschau eines geschlossenen Pull Requests wiederherstellt. Um eine frühere Version wiederherzustellen, machen Sie die späteren Commits auf `main` rückgängig.

### Shared Webhosting

Das meiste Shared Webhosting betreibt Apache: Ergänzen Sie `"apache"` in [`hosting`](#dateien-der-hosts), damit der Build `.htaccess` schreibt, und laden Sie den Inhalt von `public/` samt seinen versteckten Dateien hoch. Der Starter enthält einen Workflow, der die Website erstellt und `public/` per SSH mit rsync kopiert, als `.github/workflows/cd-prod-deploy-shared-hosting.yml.disabled`: Hinterlegen Sie die darin genannten Secrets im Repository, und entfernen Sie `.disabled` aus seinem Namen, um ihn zu aktivieren. Sein `rsync --delete` löscht die Dateien im Zielverzeichnis, die in `public/` fehlen; geben Sie der Website daher ein eigenes Verzeichnis. Wie beim Workflow für Azure kommen seine Läufe nacheinander an die Reihe, und er deployed nur den neuesten Commit von `main`.
