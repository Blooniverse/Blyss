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
