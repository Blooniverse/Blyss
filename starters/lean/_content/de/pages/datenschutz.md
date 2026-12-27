---
title: Datenschutz
description: Was diese Website mit Ihren Daten tut – und was nicht.
translationKey: privacy
---

Ersetzen Sie diesen Platzhaltertext in `_content/de/pages/datenschutz.md` durch die Datenschutzerklärung Ihrer Website. Sie kennen Ihr Hosting, Ihre Kontaktdaten und die von Ihnen hinzugefügten Dienste.

### Was Blyss nicht tut

Diese Website ist mit [Blyss](https://blyss-ssg.dev) gebaut, einem Static-Site-Generator. Standardmäßig:

- setzt Blyss **keine Cookies** und speichert nichts in Ihrem Browser, weder im lokalen noch im Sitzungsspeicher;
- nimmt Blyss **keinen digitalen Fingerabdruck** Ihres Browsers oder Geräts;
- fügt Blyss **keine Analyse, keine Zählpixel und keine Werbung** hinzu;
- braucht Blyss **kein Konto, keine Anmeldung und keine Formulare** – daher fordert es Sie nicht auf, personenbezogene Daten einzugeben.

Die Seiten sind einfache Dateien, die der Server unverändert ausliefert. Ihre wenigen Skripte (etwa jenes, das eine Seite als Markdown kopiert) laufen in Ihrem Browser und sammeln nichts über Sie.

### Was andere Server erreicht

- **Hosting**: Der Server, der diese Seiten ausliefert, kann Ihre IP-Adresse, die Seite und die Zeit der Anfrage protokollieren. Das kann jeder Webserver.
- **Schriften**: Der Starter lädt seine Schriften von Google Fonts, das Ihre IP-Adresse erhält. Eine Kopie der Schriften in `static/` vermeidet das.
- **Diagramme und Charts**: Eine Seite kann ein Mermaid-Diagramm, ein Flussdiagramm, einen Vega-Lite-Chart oder die Live-Demo zeigen. Sie lädt dann deren Bibliotheken von Jsdelivr, es sei denn, die Website hält eigene Kopien in `static/`.
- **Medien**: Ein Player kann ein Video, einen Klang oder einen Stream einer anderen Website abspielen. Er lädt dieses Element erst von dort, wenn Sie es abspielen. Erst dann lädt er auch die Bibliothek eines Streams von Jsdelivr, es sei denn, die Website hält eine eigene Kopie in `static/`. Ein Video auf Youtube oder Vimeo lädt deren Player erst, wenn Sie zustimmen. Dieser Player erhält Ihre IP-Adresse und kann Cookies setzen.
- **Links**: Ein Link zu einer anderen Website führt zu deren eigener Datenschutzerklärung.
