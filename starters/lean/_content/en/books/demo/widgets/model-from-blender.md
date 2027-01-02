---
title: A model from Blender
description: Show a model from Blender or another 3D program on a page, which visitors turn and look at from all sides.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-02
order: 3
translationKey: demo-widgets-blender-model
tags: [3d, blender, interactive, visualisation, widgets]
---

A chair, a building, a part for the 3D printer: some things are best looked at from all sides. This [widget](/en/books/demo/widgets/) shows a model that was made in [Blender](https://www.blender.org/), a free 3D program. It reads the GL Transmission Format (GLTF), which many 3D programs export.

## See it

Drag the lighthouse to turn it, and bring it closer with the button +.

```{anywidget} /widgets/blyss/model/model.mjs
:css: /widgets/blyss/model/model.css

{
  "model": "/assets/media/blyss/books/demo/lighthouse.glb",
  "alt": "A red and white lighthouse on a green island, with the house of its keeper",
  "caption": "The lighthouse, made in Blender"
}
```

With the keyboard, the arrow keys turn the model; + and − zoom. On a touch screen, a finger that moves sideways turns it and two fingers zoom. For visitors who prefer less motion, it stands still until they start it.

## The code

The first two lines name the widget and its stylesheet. The data name the file of the model and its caption; `alt` describes it for visitors who do not see it:

````markdown
```{anywidget} /widgets/blyss/model/model.mjs
:css: /widgets/blyss/model/model.css

{
  "model": "/assets/media/blyss/books/demo/lighthouse.glb",
  "alt": "A red and white lighthouse on a green island, with the house of its keeper",
  "caption": "The lighthouse, made in Blender"
}
```
````

## How to

1. In Blender, choose "File", "Export" and "GLTF 2.0". Keep the format "GLTF Binary (.glb)": it puts everything into one file. Leave "Compression" off.
2. Put the file into `static/`, for instance as `static/assets/models/chair.glb`.
3. Copy the block above into a page, and name your file: `"model": "/assets/models/chair.glb"`.
4. Describe in `alt` what the model shows.
5. Set a first view if you like: `"angle": 90` looks from the side, `"tilt": 40` from further above. With `"turn": false`, the model stands still at first.

Other programs work too if they export GLTF 2.0 as `.glb`, such as many programs for design and 3D scans. Import files in other formats (such as `.stl` or `.obj`) into Blender first.

:::{tip} Keep the file small
The lighthouse has about 200 kilobytes, as much as a photo. A model with millions of points takes long to load: the modifier "Decimate" in Blender reduces them. Pictures on the model count as well.
:::

The widget is one file of about 23 kilobytes, without a library. It shows shapes with their colours, pictures and glow in a simple light. It does not show animations, and it does not read compressed files.

[Myst](https://mystmd.org/) shows the widget as well, but copies the model only if `static_files` under `project` in `myst.yml` names the file. It then lies at the root of the website: write `"model": "/chair.glb"` there.

## Scientific data with K3D

Blender suits objects. For surfaces, clouds of points and volumes from Python, [K3D-jupyter](https://k3d-jupyter.org/) is a good choice: its scenes work as a widget too. The maintainer of Blyss has tested one successfully on a real computer, with K3D 3.3.1. The starter leaves K3D out because its library has about 3.5 megabytes, which every new website would carry.

First, save a scene in Python, after `pip install k3d==3.3.1 numpy`:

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

Then fetch the library in the same version:

```bash
npm pack k3d@3.3.1
tar -xzf k3d-3.3.1.tgz
```

Put `standalone.js` and `k3d-bvh-worker.js` from `package/dist/` into `widgets/k3d/`, and `scene.k3d` into `static/assets/models/`. Add this module as `widgets/k3d/k3d.mjs`:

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

The block in the Markdown names the scene, as seen from the module:

````markdown
```{anywidget} /widgets/k3d/k3d.mjs
{ "scene": "../../assets/models/scene.k3d", "height": 480 }
```
````

K3D is free software under the MIT licence: keep its licence with the copied files. Its scenes need a graphics card to move smoothly.

## Learn more

- [A solar system to explore](/en/books/demo/widgets/solar-system/), a scene in three dimensions that a widget draws by itself
- [The GLTF export of Blender](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html), with all its options
- [Widgets in the Documentation](/en/books/blyss/components/#widgets), on how to write one yourself
