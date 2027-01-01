---
title: "Widgets auf Reisen: was ein Standard verspricht und was dazugehört"
description: Dasselbe Widget soll in Blyss, in Myst und in Jupyter laufen. Wir haben zwölf kleine erprobt und notiert, was wirklich gilt.
date: 2026-12-31
authors:
  - name: Blooniverse
    by: organization
translationKey: 261231-widgets-that-travel
tags: [blyss, markdown]
---

Ein kleines interaktives Programm einmal schreiben und überall verwenden: auf einer Website, in einem Fachartikel, in einem Notebook. Das versprechen die *Widgets* von [anywidget](https://anywidget.dev/). Blyss zeigt solche Widgets mit derselben Direktive wie [Myst](https://mystmd.org/guide/widgets), nämlich `{anywidget}`.

Doch bedeutet dieselbe Direktive auch dasselbe Verhalten? Von allein nicht. Dieser Beitrag erzählt, was wir geprüft und gefunden haben – und wie Sie ein Widget schreiben, das reisen kann.

## Ein Stecker ist noch kein Strom

Denken Sie an einen Reiseadapter. Passt der Stecker in die Dose, ist das ein guter Anfang. Ob der Föhn läuft, hängt aber auch davon ab, was aus der Wand kommt.

Bei Widgets ist es genauso. Drei Fragen stellen sich, und nur die erste betrifft den Stecker:

1. **Wie nennt ein Text ein Widget?** Das regelt die Direktive: mit dem Pfad des Moduls, einem Stylesheet und den ersten Daten.
2. **Was erhält das Widget, wenn es läuft?** Das ist der Vertrag zwischen Modul und Seite: ein Modell mit den Daten, ein Element zum Füllen und ein Zeichen, wann aufzuräumen ist.
3. **Welchen Teil des Vertrags hält ein Werkzeug ein?** Das ist die Zusage, und sie sollte sich prüfen lassen.

Auf die erste Frage hatte Blyss eine Antwort, für die zweite Code. Die dritte war offen. In unserer Dokumentation stand, dass Widgets "der Spezifikation von anywidget" folgen. Welche Fassung gemeint war und was fehlte, stand dort nicht.

## Was im Vertrag steht

Die [Spezifikation](https://anywidget.dev/en/afm/) ist kurz und gut lesbar. Ihr Kern ist ein Modul wie dieses:

```js
export default {
  render({ model, el }) {
    const button = document.createElement("button");
    const show = () => { button.textContent = `Gäste: ${model.get("value")}`; };
    button.addEventListener("click", () => model.set("value", model.get("value") + 1));
    model.on("change:value", show);
    show();
    el.append(button);
    return () => button.remove();
  }
};
```

Es liest einen Wert, ändert ihn, lauscht auf Änderungen und räumt am Ende auf. Viele Widgets brauchen nie mehr.

Inzwischen ist die Spezifikation gewachsen. In der Fassung von anywidget 0.11 erhält ein Widget auch ein `signal`, das meldet, wann es verschwunden ist. Es kann sogar nach anderen Widgets fragen und sie verwenden, wie ein Dashboard seine Schieberegler. Ältere Widgets bleiben gültig, doch ein Werkzeug mit dem Anspruch auf alles hat mehr zu tun.

## Zwölf kleine Zeugen

Quellcode verrät, was geschehen sollte. Wir wollten es sehen. Deshalb haben wir zwölf winzige Widgets geschrieben, jedes für einen Teil des Vertrags. Eines ruft `off` auf, eines wartet auf `signal`, eines fragt nach einem anderen Widget. Jedes notiert, was ihm geschieht.

Dieselben Dateien liefen dann mit demselben Markdown in einer Website von Blyss und in einer von Myst, in einem echten Chrome. Das ist das Ergebnis:

| Teil des Vertrags | Blyss | Theme von Myst |
| --- | --- | --- |
| Etwas anzeigen, Daten lesen und ändern, auf Änderungen lauschen | ja | ja |
| Mit `initialize` vorbereiten, mit einer zurückgegebenen Funktion aufräumen | ja | ja |
| Eine Funktion statt eines Objekts exportieren | ja | nein |
| `signal` | ja | nein |
| Das Lauschen mit `off` beenden | ja | nein |
| `save_changes` und `send`, die in einem Notebook Python erreichen | bewirken nichts | werfen einen Fehler |
| Andere Widgets verwenden | nein | nein |

Das ist eine Momentaufnahme vom 31. Dezember 2026 mit `mystmd` 1.15.0. Myst nennt seine Widgets experimentell, und die Tabelle sieht vielleicht bald besser aus. Alle Einzelheiten stehen unter [Worauf sich ein Widget verlassen kann](/de/books/blyss/komponenten/#worauf-sich-ein-widget-verlassen-kann).

### Eine Überraschung unterwegs

Im ersten Durchgang stimmten zwei Ergebnisse nicht: In Myst räumte kein Widget hinter sich auf. Laut Quellcode hätte es das tun sollen.

Beides war richtig. Eine fertige Website von Myst lädt jede Seite neu, wenn Sie einem Link folgen. Die alte Seite ist dann weg, und es gibt nichts mehr aufzuräumen. Der Live-Server von Myst tauscht dagegen nur den Inhalt der Seite aus, und dort räumen die Widgets auf. Wir hatten das eine erprobt und über das andere gelesen. Ohne den Versuch hätte unsere Tabelle nur für eines von beiden gestimmt.

## Was Blyss nun zusagt

**Blyss unterstützt den Teil von anywidget 0.11, den ein einzelnes Widget für sich braucht.** Das ist weniger als die ganze Spezifikation, und das sagen wir auch.

Es fehlen Widgets, die andere Widgets verwenden. Ein Notebook kennt jedes Widget unter einer Kennung. Eine Seite in Markdown hat keine solchen Kennungen, und Myst kennt noch keine Schreibweise dafür. Wir könnten eine erfinden, doch dann liefe ein Text nur in Blyss. Das wäre das Gegenteil dessen, wozu ein Standard da ist. Fragt ein Widget nach einem anderen, nennt ihm nun ein Fehler den Grund.

Anders liegt es bei `save_changes` und `send`. Sie bringen Daten zu Python, und hinter einer statischen Seite läuft kein Python. Blyss nimmt beide Aufrufe an und tut nichts, damit ein Widget aus einem Notebook nicht daran zerbricht.

## Fünf Regeln für ein Widget, das reist

1. **Exportieren Sie ein Objekt** mit `render`, keine Funktion, die eines zurückgibt.
2. **Fragen Sie das Modell** in einem Listener nach dem neuen Wert. Verlassen Sie sich nicht auf ein Argument: Blyss übergibt keines, Myst ein Ereignis.
3. **Geben Sie eine Funktion zurück, die aufräumt**. Beide Werkzeuge rufen sie auf, während `signal` in Myst noch fehlt.
4. **Sichern Sie `save_changes` ab**, wenn Ihr Widget auch in Jupyter läuft: `try { model.save_changes(); } catch {}`.
5. **Packen Sie alles in eine Datei**, denn Myst kopiert nur das Modul, das der Text nennt.

Das Rezept des Starters hält sich an diese Regeln. Ändern Sie die Zahl der Gläser:

```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

{
  "title": "Punsch ohne Alkohol für Silvester",
  "label": "Gläser",
  "servings": 6,
  "ingredients": [
    { "name": "Apfelsaft", "amount": 1, "unit": "l" },
    { "name": "Schwarztee", "amount": 0.5, "unit": "l" },
    { "name": "Orangen", "amount": 2 },
    { "name": "Zimtstangen", "amount": 3 },
    { "name": "einige Nelken" }
  ]
}
```

Bei React kommt ein Punkt hinzu: Seine Brücke `@anywidget/react` ruft `save_changes` auf, sobald das Widget einen Wert des Modells ändert. Im Theme von Myst verschwindet das Widget dadurch. Das gewöhnliche `useState` vermeidet es, wie [Widgets mit Paketen und React](/de/books/blyss/komponenten/widgets-mit-paketen/) zeigt.

## Damit es wahr bleibt

Eine Tabelle in einem Buch altert. Zweierlei hält diese aktuell:

- **Bei jeder Änderung an Blyss** laufen die zwölf Widgets in seinen Tests. Eine gebrochene Zusage hält die Änderung auf.
- **Vor jeder neuen Version** lässt ein Skript sie in Blyss und in Myst mit dessen neuestem Theme laufen. Es meldet jeden Unterschied. Lernt Myst etwas dazu, bemerken wir es und berichtigen die Tabelle.

Die [Widgets und die erwarteten Ergebnisse](https://github.com/Blooniverse/Blyss/tree/main/test/widgets) stehen allen offen. Arbeiten Sie an einem anderen Werkzeug, das solche Widgets zeigt? Dann erproben Sie es damit.

## Wie es weitergeht

Widgets, die andere Widgets verwenden, bleiben [in Erwägung](/de/books/myst/fahrplan/). Sinnvoll wird der Schritt, sobald es dafür eine gemeinsame Schreibweise in Markdown gibt. Bis dahin ist eine kleinere Zusage, die hält, mehr wert als eine große, die niemand geprüft hat.

Möchten Sie anfangen? [Ein Widget schreiben](/de/books/blyss/komponenten/#ein-widget-schreiben) braucht eine Datei und wenige Zeilen. Was daraus werden kann, zeigt das [Demo-Buch](/de/books/demo/widgets/).
