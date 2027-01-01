---
title: Installation und Einstieg
description: Eine Website sicher anlegen, erstellen und lokal ansehen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: blyss-installation
tags: [blyss, cli, local-first]
---

## Eine Website anlegen

Blyss benötigt Node.js 24 oder neuer und npm. So legen Sie eine Website aus dem mitgelieferten Lean-Starter an:

```bash
npx blyss-ssg init meine-website
cd meine-website
npm install
npm run build
npm run start
```

`npx` lädt die neueste Version von Blyss, außer Blyss ist im aktuellen Projekt oder global installiert. In diesem Fall führt es die installierte Version aus; `npx blyss-ssg@latest init meine-website` lädt die neueste.

Öffnen Sie `http://localhost:3000/`, um sie zu sehen.

### Was jeder Schritt tut

Stellen Sie sich eine Küche vor:

![Eine Kiste mit Zutaten für init, ein Ofen für npm install und eine Webseite auf einem Teller für npm run build](/assets/img/blyss/books/blyss/first-steps.svg)

| Schritt | Gibt Ihnen | Was Sie dann tun können |
| --- | --- | --- |
| 1. `npx blyss-ssg init meine-website` | die Zutaten: einen Ordner mit Ihren Dateien | alles schreiben und ändern, aber noch nicht ansehen |
| 2. `npm install` in diesem Ordner | den Ofen: das Programm Blyss | die Website erstellen, prüfen und in der Vorschau ansehen |
| 3. `npm run build` | das Gericht: die fertige Website in `public/` | sie mit `npm run start` ansehen und [veröffentlichen](/de/books/blyss/bereitstellung/) |
| Nur bei Bedarf: [esbuild](/de/books/blyss/komponenten/widgets-mit-paketen/) | ein zusätzliches Gerät | Widgets in JSX oder Typescript oder mit Paketen wie React verwenden |

- **Wie oft**: Schritt 1 einmal für jede Website und Schritt 2 einmal für jede Kopie davon. Schritt 3 folgt auf jede Änderung; `npm run dev` wiederholt Schritt 3 von selbst, während Sie schreiben.
- **Was Sie ändern können**: alles im Ordner, wie der [Aufbau](#aufbau) der Website zeigt: Texte, Bilder, Gestaltung, Einstellungen, Komponenten und Widgets. Nur `node_modules/`, das Blyss enthält, und `public/` sind nicht zum Bearbeiten da.

### Häufige Missverständnisse

| Man könnte meinen | Tatsächlich |
| --- | --- |
| `init` installiert Blyss | Es kopiert nur Dateien. Vor `npm install` schlägt `npm run build` fehl, weil es den Befehl `blyss` nicht findet. |
| `npm install blyss-ssg` legt eine Website an | Es fügt nur das Programm hinzu, einen Ofen ohne Zutaten. Beginnen Sie mit `init`, in einem neuen Ordner. |
| Jede neue Seite, jede Komponente und jedes Widget braucht ein weiteres `init` | Ein `init` genügt für eine Website. Fügen Sie ihrem Ordner Dateien hinzu, oder legen Sie eine Seite mit `npx blyss new page --lang de "Ein Titel"` an. |
| Ein Widget braucht React oder esbuild | Ein [Widget in einfachem Javascript](/de/books/blyss/komponenten/#ein-widget-schreiben) ist eine Datei in `widgets/` und braucht keines von beiden, ebenso wenig eine [eigene Komponente](/de/books/blyss/komponenten/). |
| Eine Kopie aus Git ist sofort einsatzbereit | Git lässt `node_modules/` und `public/` weg: Führen Sie in jeder neuen Kopie `npm install` und `npm run build` aus. |
| Besuchende oder der Webhost brauchen Blyss | Nur der Computer, der die Website erstellt, braucht es. `public/` enthält fertige Dateien für jeden Browser. Der Webhost muss nur `/` zur Standardsprache leiten: siehe [Statisches Hosting](/de/books/blyss/bereitstellung/#statisches-hosting). |

`npm install blyss-ssg` ist für einen Ordner gedacht, der schon eine Website von Blyss enthält – aber eine, deren `package.json` Blyss noch nicht nennt.

### So arbeitet init

`blyss init [verzeichnis]` kopiert den Starter in ein neues oder leeres Verzeichnis, ohne Angabe in das aktuelle:

- Ein fehlendes Verzeichnis legt es an. Ein Verzeichnis, das nur `.git` enthält, gilt als leer, sodass `git init` vorausgehen darf.
- Jedes andere nicht leere Verzeichnis weist es zurück, und es überschreibt nie vorhandene Dateien; ein `--force` gibt es nicht.
- Scheitert das Kopieren, entfernt es nur, was es selbst angelegt hat.
- Es installiert keine Pakete, initialisiert kein Git, erstellt oder startet die Website nicht und verwendet selbst kein Netzwerk. `npx` und `npm install` können hingegen Pakete herunterladen.
- `--starter <name>` kopiert einen anderen mit Blyss gebündelten Starter; derzeit gibt es nur `lean`, den Standard. `--starter <pfad>` (etwa `./meine-website`) kopiert ein eigenes Verzeichnis mit einer `blyss.config.js`. Ein Beispiel ist eine Website mit [eigenem Theme](/de/books/blyss/vorlagen/#eigenes-theme). Aus dem Verzeichnis bleiben `.git/`, `node_modules/`, `public/` und Verknüpfungen zurück. Enthält es keine `package.json`, erhält die neue Website die des Lean-Starters. Die neue Website muss außerhalb des kopierten Verzeichnisses liegen.
- Die erzeugte `package.json` trägt den Namen des Verzeichnisses und hängt von der ausgeführten Blyss-Version ab. Sie bietet `npm run build`, `npm run build:drafts`, `npm run check`, `npm run dev` und `npm run start`.

## Befehle

```bash
npx blyss-ssg init [verzeichnis]                  # den Starter kopieren
npm run build                                     # blyss build: directories.public erzeugen
npm run build:drafts                              # blyss build --drafts: mit den Entwürfen erzeugen
npm run start                                     # blyss serve: auf 127.0.0.1, Port 3000 ausliefern
npm run dev                                       # blyss serve --watch --drafts: bei jeder Änderung neu erstellen und laden
npm run check                                     # blyss check: alles prüfen, ohne zu schreiben
npx blyss new post --lang de "Ein Titel"          # einen Entwurf anlegen: Seite, Beitrag oder Dokument
```

Führen Sie diese Befehle im Wurzelverzeichnis der Website aus, in dem `blyss.config.js` liegt. Die Befehle rufen das Blyss auf, das `npm install` in die Website gelegt hat. Schreiben Sie für `init` den Namen des Pakets, `npx blyss-ssg`: Außerhalb einer solchen Website lädt `npx blyss` ein fremdes npm-Paket namens `blyss`.

Die Befehle nehmen diese Argumente entgegen:

- `blyss new <page|post|doc> "<titel>"` legt einen [Entwurf](/de/books/blyss/verfassen/seiten-und-beitraege/#entwürfe) in der Standardsprache an, mit einem Front Matter, das der Build annimmt. Der Befehl ersetzt nie eine Datei. `--lang <schlüssel>` wählt eine andere Sprache und `--slug <slug>` einen anderen Dateinamen. `--key <translationKey>` macht den Entwurf zur Übersetzung einer Seite in einer anderen Sprache. Ohne diese Option weist der Befehl einen translationKey zurück, den schon eine andere Datei trägt. `--book <name>` legt ein Dokument in einem der anderen [Bücher](/de/books/blyss/verfassen/buecher/#mehrere-bücher) an; zusammen mit `--slug index` beginnt es ein neues Buch mit seiner Startseite. Ohne diese Option kommt ein Dokument ins erste Buch. Beiträge tragen ihr Datum im Namen, etwa `261126-ein-titel.md`.
- `blyss check` erstellt alles samt Entwürfen, ohne zu schreiben: Es meldet jede fehlerhafte Datei auf einmal, dann die Seiten ohne `translationKey` oder ohne Übersetzung. Danach folgen die `#`-Überschriften im Text einer Seite, eines Beitrags oder eines Dokuments. Der Grund ist, dass die Vorlagen schon den Titel als Überschrift zeigen. Der Bericht nennt auch jedes Feld eines Front Matters, das Blyss nicht kennt, und ein `order` oder einen `slug` ohne Wirkung. Zuletzt kommen die [Optionen aus Myst](/de/books/blyss/verfassen/markdown-wuerze/), die Blyss ignoriert. `--json` gibt den Bericht für ein Skript oder einen KI-Agenten aus. Der Befehl endet mit dem Exit-Code 1, wenn ein Build scheitern würde.
- `blyss build --drafts` erstellt auch die [Entwürfe](/de/books/blyss/verfassen/seiten-und-beitraege/#entwürfe), die jeder andere Build auslässt.
- `blyss --help` listet die Befehle auf, und `blyss --version` zeigt die Version von Blyss.
- `blyss serve --hostbind <adresse> --port <zahl>` liefert auf einer anderen Adresse oder einem anderen Port aus.
- `blyss serve --watch` erstellt die Website. Bei jeder Änderung ihrer Quellen erstellt es sie erneut und lädt die geöffneten Seiten neu. Die Quellen sind die Inhalte, Vorlagen, Komponenten, Widgets, statischen Dateien und `blyss.config.js`. Dazu zählt auch jedes Modul, das diese Datei oder die Datendatei einer Komponente importiert. Ein gescheiterter Build zeigt seine Meldung auf der Seite. `--drafts` erstellt auch die Entwürfe. `--poll` sieht jede halbe Sekunde nach Änderungen, statt auf eine Nachricht von ihnen zu warten; siehe [den Server in einem Container](#adresse-und-port-des-servers). Eine geänderte Konfiguration gilt ab dem nächsten gelungenen Build, auch für die Verzeichnisse, die der Server überwacht und ausliefert. Nur Adresse und Port verlangen einen Neustart des Servers.
- Jedes andere Argument beendet einen Befehl mit einer Meldung.

Ohne `blyss.config.js` brechen `build` und `serve` ab und empfehlen `init`. `serve` erstellt die Website nicht: Fehlt `public/`, meldet der Server das und beantwortet jede Anfrage mit "404 Not Found". Der abhängigkeitsfreie Server beantwortet `GET`- und `HEAD`-Anfragen:

- Er leitet `/` mit HTTP 302 zur eingestellten Standardsprache weiter.
- Er leitet ein Verzeichnis ohne abschließenden Schrägstrich, etwa `/de`, zu `/de/` weiter.
- Für fehlende Routen liefert er die 404-Seite der Standardsprache.

## Adresse und Port des Servers

`blyss serve` lauscht auf `127.0.0.1`, sodass nur dieser Computer ihn erreicht. Er nimmt jeweils die erste gesetzte Angabe:

| | Adresse | Port |
| --- | --- | --- |
| Befehlszeile | `--hostbind <adresse>` | `--port <zahl>` |
| Umgebungsvariable | `BLYSS_HOSTBIND` | `PORT` |
| `blyss.config.js` | `server.hostBind` | `server.fallbackPort` |
| Standard | `127.0.0.1` | `3000` |

Eine leere Umgebungsvariable gilt als nicht gesetzt. `0.0.0.0` lauscht in allen Netzen, sodass auch andere Geräte den Server erreichen.

In einem Container (etwa von Docker oder Podman) ist `127.0.0.1` der Container selbst: Anfragen des Hosts bleiben dann ohne Antwort ("Empty reply from server"). Setzen Sie im Container `BLYSS_HOSTBIND=0.0.0.0` und überlassen Sie es der Portzuordnung, wer sich verbindet; `127.0.0.1:3000:3000` in `compose.yaml` lässt nur den Host zu:

```yaml
services:
  dev:
    environment:
      - BLYSS_HOSTBIND=0.0.0.0
      - BLYSS_POLL=1
    ports:
      - "127.0.0.1:3000:3000"
```

Unter Macos und Windows läuft ein Container von Docker oder Podman in einer virtuellen Maschine. Diese teilt den Ordner der Website mit dem Host. Speichert ein Editor auf dem Host dort eine Änderung, erreicht sie die Dateien des Containers. Dessen System teilt sie `blyss serve --watch` jedoch nicht mit, sodass die Website nicht neu erstellt wird. `BLYSS_POLL=1` oder `--poll` auf der Befehlszeile lässt den Server stattdessen jede halbe Sekunde nach den Dateien sehen. Jeder Wert außer einem leeren, `0` oder `false` schaltet das ein.

## Aufbau

| Pfad | Zweck |
| --- | --- |
| `_content/<Sprache>/` | Markdown für `pages/`, `posts/`, `books/`, Komponententexte und Fragmente |
| `components/` | Komponenten mit Vorlagen und gegebenenfalls Skripten und Stylesheets |
| `widgets/` | Module, Quellen und Stylesheets von [Widgets](/de/books/blyss/komponenten/#widgets) (veröffentlicht unter `/widgets/`) |
| `templates/` | HTML-Vorlagen der Website |
| `static/` | Unverändert kopierte Dateien, etwa Bilder, CSS und `robots.txt` |
| `blyss.config.js` | Einstellungen der Website |
| `public/` | Generierte Ausgabe, die der Starter aus Git ausschließt: nicht von Hand bearbeiten |

Eine Website ohne `components/`, `widgets/` oder `static/` hat keine Komponenten oder keine solchen Dateien.

Blyss übergeht die Dateien, die Betriebssysteme selbst in die angezeigten Ordner schreiben: `.DS_Store` und `._<Name>` von Macos, `Thumbs.db` und `desktop.ini` von Windows. Es veröffentlicht sie nicht und erstellt die Website ihretwegen nicht neu.

Jeder Build löscht `public/` und erzeugt es neu: Bearbeiten Sie die Quelldateien, nicht `public/`. Blyss weigert sich, in die Wurzel der Website zu erstellen. Das gilt auch für ein Verzeichnis, das ein Quellverzeichnis enthält oder in einem liegt. Der mitgelieferte Starter bleibt unverändert, wenn `init` ihn kopiert; die neue Website gehört Ihnen. Weiter geht es mit der [Konfiguration](/de/books/blyss/konfiguration/).
