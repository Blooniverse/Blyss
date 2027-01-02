---
title: Ein Modell aus Blender
description: Zeigen Sie auf einer Seite ein Modell aus Blender oder einem anderen 3D-Programm, das Besuchende drehen und von allen Seiten ansehen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-02
order: 3
translationKey: demo-widgets-blender-model
tags: [3d, blender, interaktiv, visualisierung, widgets]
---

Ein Stuhl, ein Gebäude, ein Teil für den 3D-Drucker: Manches sieht man sich am besten von allen Seiten an. Dieses [Widget](/de/books/demo/widgets/) zeigt ein Modell aus [Blender](https://www.blender.org/), einem freien 3D-Programm. Es liest das GL Transmission Format (GLTF), das viele 3D-Programme exportieren.

## So sieht es aus

Ziehen Sie am Leuchtturm, um ihn zu drehen, und holen Sie ihn mit dem Button + näher heran.

```{anywidget} /widgets/blyss/model/model.mjs
:css: /widgets/blyss/model/model.css

{
  "model": "/assets/media/blyss/books/demo/lighthouse.glb",
  "alt": "Ein rot-weißer Leuchtturm auf einer grünen Insel, daneben das Haus des Wärters",
  "caption": "Der Leuchtturm, entstanden in Blender",
  "labels": { "play": "Drehen", "pause": "Anhalten", "closer": "Näher", "farther": "Weiter weg", "reset": "Erste Ansicht", "full": "Vollbild" }
}
```

Mit der Tastatur drehen die Pfeiltasten das Modell; + und − zoomen. Auf einem Touchscreen dreht es ein Finger, der seitwärts streicht; zwei Finger zoomen. Für Besuchende, die weniger Bewegung bevorzugen, steht es still, bis sie es starten.

## Der Code

Die ersten beiden Zeilen nennen das Widget und sein Stylesheet. In den Daten stehen die Datei des Modells, die Bildunterschrift und die Wörter der Buttons; `alt` beschreibt das Modell für alle, die es nicht sehen:

````markdown
```{anywidget} /widgets/blyss/model/model.mjs
:css: /widgets/blyss/model/model.css

{
  "model": "/assets/media/blyss/books/demo/lighthouse.glb",
  "alt": "Ein rot-weißer Leuchtturm auf einer grünen Insel, daneben das Haus des Wärters",
  "caption": "Der Leuchtturm, entstanden in Blender",
  "labels": { "play": "Drehen", "pause": "Anhalten", "closer": "Näher", "farther": "Weiter weg", "reset": "Erste Ansicht", "full": "Vollbild" }
}
```
````

## So geht's

1. Wählen Sie in Blender "Datei", "Exportieren" und "GLTF 2.0". Behalten Sie das Format "GLTF Binary (.glb)" bei: Es legt alles in eine Datei. Lassen Sie die Komprimierung aus.
2. Legen Sie die Datei in `static/` ab, zum Beispiel als `static/assets/models/chair.glb`.
3. Kopieren Sie den Block oben in eine Seite und nennen Sie Ihre Datei: `"model": "/assets/models/chair.glb"`.
4. Beschreiben Sie in `alt`, was das Modell zeigt.
5. Legen Sie bei Bedarf die erste Ansicht fest: `"angle": 90` blickt von der Seite, `"tilt": 40` von weiter oben. Mit `"turn": false` steht das Modell zunächst still.

Auch andere Programme eignen sich, wenn sie GLTF 2.0 als `.glb` exportieren, etwa viele für Design und 3D-Scans. Dateien in anderen Formaten wie `.stl` oder `.obj` importieren Sie zuerst in Blender.

:::{tip} Halten Sie die Datei klein
Der Leuchtturm hat etwa 200 Kilobyte, so viel wie ein Foto. Ein Modell mit Millionen von Punkten lädt lange: In Blender verringert sie der Modifikator "Decimate". Auch Bilder auf dem Modell zählen mit.
:::

Das Widget ist eine einzige Datei von etwa 23 Kilobyte, ohne Bibliothek. Es zeigt Formen mit ihren Farben, Bildern und ihrem Leuchten in einem einfachen Licht. Animationen zeigt es nicht, und komprimierte Dateien liest es nicht.

Auch [Myst](https://mystmd.org/) zeigt das Widget, kopiert das Modell aber nur, wenn `static_files` unter `project` in `myst.yml` die Datei nennt. Sie liegt dann im Stamm der Website: Schreiben Sie dort `"model": "/chair.glb"`.

## Wissenschaftliche Daten mit K3D

Blender eignet sich für Gegenstände. Für Flächen, Punktwolken und Volumen aus Python ist [K3D-jupyter](https://k3d-jupyter.org/) eine gute Wahl: Auch seine Szenen laufen als Widget. Der Maintainer von Blyss hat eine davon erfolgreich auf einem echten Computer getestet, mit K3D 3.3.1. Im Starter fehlt K3D: Seine Bibliothek hat etwa 3,5 Megabyte, und jede neue Website würde sie mitführen.

Speichern Sie zuerst eine Szene in Python, nach `pip install k3d==3.3.1 numpy`:

```python
from pathlib import Path

import k3d
import numpy as np

plot = k3d.plot()
t = np.linspace(-3, 3, 80, dtype=np.float32)
x, y = np.meshgrid(t, t)
height = (np.sin(x * 2) * np.cos(y * 2)).astype(np.float32)
plot += k3d.surface(height, xmin=-3, xmax=3, ymin=-3, ymax=3, color=0x3A7BD6)
Path("scene.k3d").write_bytes(plot.get_binary_snapshot())
```

Holen Sie dann die Bibliothek in derselben Version:

```bash
npm pack k3d@3.3.1
tar -xzf k3d-3.3.1.tgz
```

Legen Sie `standalone.js` und `k3d-bvh-worker.js` aus `package/dist/` in `widgets/k3d/` ab und `scene.k3d` in `static/assets/models/`. Dazu kommt dieses Modul als `widgets/k3d/k3d.mjs`:

```javascript
let library;

// K3D's bundle calls AMD's define and puts its styles into <head>, where a shadow root cannot see them.
function load() {
  return library ??= new Promise((resolve, reject) => {
    const previous = window.define;
    const restore = () => { window.define = previous; };
    window.define = (name, needs, factory) => {
      if (name !== "k3d") return previous?.(name, needs, factory);
      try {
        resolve(factory());
      } catch (error) { reject(error); }
    };
    const script = document.createElement("script");
    script.src = new URL("./standalone.js", import.meta.url);
    script.onload = restore;
    script.onerror = () => { restore(); reject(new Error("K3D could not be loaded.")); };
    document.head.append(script);
  });
}

export default {
  async render({ model, el, signal }) {
    const [k3d, response] = await Promise.all([
      load(),
      fetch(new URL(model.get("scene"), import.meta.url), { signal })
    ]);
    if (!response.ok) throw new Error(`${response.url}: ${response.status}`);
    const data = await response.arrayBuffer();
    const stage = document.createElement("div");
    stage.style.cssText = `position: relative; height: ${Number(model.get("height")) || 480}px`;
    el.append(stage);
    const plot = await k3d.CreateK3DAndLoadBinarySnapshot(data, stage);
    for (const style of document.head.querySelectorAll("style")) {
      if (/\.lil-gui|\.katex|\.k3d/.test(style.textContent)) el.prepend(style.cloneNode(true));
    }
    return () => plot.disable?.();
  }
};
```

Der Block im Markdown nennt die Szene, vom Modul aus gesehen:

````markdown
```{anywidget} /widgets/k3d/k3d.mjs
{ "scene": "../../assets/models/scene.k3d", "height": 480 }
```
````

K3D ist freie Software unter der MIT-Lizenz: Bewahren Sie die Lizenz bei den kopierten Dateien auf. Flüssig bewegen sich die Szenen nur mit einer Grafikkarte.

## Mehr erfahren

- [Ein Sonnensystem zum Erkunden](/de/books/demo/widgets/sonnensystem/), eine Szene in drei Dimensionen, die ein Widget selbst zeichnet
- [Der GLTF-Export von Blender](https://docs.blender.org/manual/de/latest/addons/import_export/scene_gltf2.html) mit allen Optionen
- [Widgets in der Dokumentation](/de/books/blyss/komponenten/#widgets) und wie Sie selbst eines schreiben
