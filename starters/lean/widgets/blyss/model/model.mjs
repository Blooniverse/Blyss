// A widget for {anywidget}: a model in three dimensions from Blender or another program that exports glTF 2.0 as one file,
// .glb. Visitors turn it, come closer and see it on the full screen. Like the other widgets of the starter, it is plain
// Javascript that follows the specification of anywidget (https://anywidget.dev/en/afm/). Its data:
// - model: the file, as /assets/models/chair.glb for static/assets/models/chair.glb, or an address on the web;
// - alt: what the model shows, for visitors who do not see it; caption: a text below it, if any;
// - turn: false keeps it still at first; angle and tilt: the first view in degrees; labels: the words of the buttons.
// It shows triangles with the colour, the picture, the roughness and the glow of their material. It shows no animations and
// reads no compressed files (see readModel).
const words = { play: "Turn", pause: "Stop", closer: "Closer", farther: "Farther", reset: "First view", full: "Full screen" };
const { sin, cos, hypot, min, max, PI: pi } = Math;
const clamp = (value, low, high) => min(high, max(low, value));
const readable = ["KHR_mesh_quantization", "KHR_materials_emissive_strength", "KHR_materials_unlit", "KHR_texture_transform"];
const types = { 5120: [Int8Array, 127], 5121: [Uint8Array, 255], 5122: [Int16Array, 32767], 5123: [Uint16Array, 65535], 5125: [Uint32Array, 1], 5126: [Float32Array, 1] };
const sizes = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

// Matrices have their columns one after another, as in glTF and WebGL.
const multiply = (one, other) => Array.from({ length: 16 }, (_, at) => [0, 1, 2, 3].reduce((sum, step) => sum + one[step * 4 + at % 4] * other[(at >> 2) * 4 + step], 0));
function matrixOf({ matrix, translation: [x, y, z] = [0, 0, 0], rotation: [a, b, c, w] = [0, 0, 0, 1], scale: [i, j, k] = [1, 1, 1] }) {
  return matrix ?? [(1 - 2 * (b * b + c * c)) * i, 2 * (a * b + c * w) * i, 2 * (a * c - b * w) * i, 0,
    2 * (a * b - c * w) * j, (1 - 2 * (a * a + c * c)) * j, 2 * (b * c + a * w) * j, 0,
    2 * (a * c + b * w) * k, 2 * (b * c - a * w) * k, (1 - 2 * (a * a + b * b)) * k, 0, x, y, z, 1];
}

// Reads a .glb file: its parts, each with the places, the normals, the colours and the triangles of its points in the
// space of the whole model, and its material; and the middle and the radius of a ball that holds all of it.
export function readModel(buffer) {
  const view = new DataView(buffer);
  if (buffer.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2) throw new Error("The model is no .glb file of glTF 2.0. In Blender, choose the format \"glTF Binary (.glb)\".");
  let json;
  let binary;
  for (let at = 12; at + 8 <= buffer.byteLength;) {
    const [length, kind] = [view.getUint32(at, true), view.getUint32(at + 4, true)];
    if (kind === 0x4e4f534a) json ??= JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, at + 8, length)));
    if (kind === 0x004e4942) binary ??= at + 8;
    at += 8 + length;
  }
  const unknown = (json.extensionsRequired ?? []).filter(name => !readable.includes(name));
  if (unknown.length) throw new Error(`The model needs ${unknown.join(", ")}, which this widget cannot read. Export it without compression.`);

  const bytesOf = ({ buffer: from = 0, byteOffset = 0, byteLength }) => {
    if (json.buffers[from].uri || binary === undefined) throw new Error("The model keeps its data in another file. Export it as one .glb file.");
    return [binary + byteOffset, byteLength];
  };
  // The numbers of an accessor, one after another: whole ones that stand for a part of 1 become that part.
  const numbersOf = index => {
    const { bufferView, byteOffset = 0, componentType, count, type, normalized, sparse } = json.accessors[index];
    if (sparse) throw new Error("The model has sparse data, which this widget cannot read.");
    const [Type, most] = types[componentType];
    const size = sizes[type];
    const numbers = new (componentType === 5126 || normalized ? Float32Array : Type)(count * size);
    if (bufferView === undefined) return { numbers, size };
    const [start] = bytesOf(json.bufferViews[bufferView]);
    const width = Type.BYTES_PER_ELEMENT;
    const stride = json.bufferViews[bufferView].byteStride ?? size * width;
    const read = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[componentType];
    for (let item = 0; item < count; item++) {
      for (let part = 0; part < size; part++) {
        const value = view[read](start + byteOffset + item * stride + part * width, true);
        numbers[item * size + part] = normalized ? max(value / most, -1) : value;
      }
    }
    return { numbers, size };
  };

  // The corners of a triangle mesh as separate triangles: strips (mode 5) and fans (mode 6) share points between them.
  const separate = (corners, mode) => (mode === 4 ? Uint32Array.from(corners) : Uint32Array.from({ length: max(0, corners.length - 2) * 3 }, (_, at) => {
    const [first, step] = [Math.floor(at / 3), at % 3];
    if (mode === 6) return corners[step && first + step];
    return corners[first + (first % 2 && step ? 3 - step : step)];
  }));
  // The picture that a material names, with the place of each point on it: Blender's node "Mapping" moves, turns and repeats it.
  const pictureOf = (named, attributes) => {
    const source = named && json.textures[named.index].source;
    const { offset: [left, top] = [0, 0], rotation = 0, scale: [wide, high] = [1, 1], texCoord = named?.texCoord ?? 0 } = named?.extensions?.KHR_texture_transform ?? {};
    const points = attributes[`TEXCOORD_${texCoord}`];
    if (source === undefined || points === undefined) return {};
    const corners = Float32Array.from(numbersOf(points).numbers);
    for (let at = 0; at < corners.length; at += 2) {
      const [x, y] = [corners[at] * wide, corners[at + 1] * high];
      corners[at] = left + cos(rotation) * x + sin(rotation) * y;
      corners[at + 1] = top - sin(rotation) * x + cos(rotation) * y;
    }
    return { source, corners };
  };

  const parts = [];
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  const visit = (index, above) => {
    const node = json.nodes[index];
    const world = multiply(above, matrixOf(node));
    for (const { attributes, indices, material, mode = 4 } of node.mesh === undefined ? [] : json.meshes[node.mesh].primitives) {
      if (mode < 4 || attributes.POSITION === undefined) continue;
      const places = Float32Array.from(numbersOf(attributes.POSITION).numbers);
      const normals = attributes.NORMAL === undefined ? undefined : Float32Array.from(numbersOf(attributes.NORMAL).numbers);
      // The cofactors turn normals rightly where a node is wider than it is high.
      const [a, b, c, , d, e, f, , g, h, i] = world;
      const cofactors = [e * i - f * h, f * g - d * i, d * h - e * g, c * h - b * i, a * i - c * g, b * g - a * h, b * f - c * e, c * d - a * f, a * e - b * d];
      const side = a * cofactors[0] + b * cofactors[1] + c * cofactors[2] < 0 ? -1 : 1;
      for (let at = 0; at < places.length; at += 3) {
        const [x, y, z] = places.subarray(at, at + 3);
        for (let axis = 0; axis < 3; axis++) {
          const value = places[at + axis] = world[axis] * x + world[4 + axis] * y + world[8 + axis] * z + world[12 + axis];
          low[axis] = min(low[axis], value);
          high[axis] = max(high[axis], value);
        }
        if (!normals) continue;
        const [p, q, r] = normals.subarray(at, at + 3);
        const normal = [0, 1, 2].map(axis => side * (cofactors[axis] * p + cofactors[3 + axis] * q + cofactors[6 + axis] * r));
        const length = hypot(...normal) || 1;
        normal.forEach((value, axis) => { normals[at + axis] = value / length; });
      }
      const count = places.length / 3;
      const { pbrMetallicRoughness: surface = {}, emissiveFactor = [0, 0, 0], emissiveTexture, alphaMode = "OPAQUE", alphaCutoff = .5, extensions = {} } = json.materials?.[material] ?? {};
      const strength = extensions.KHR_materials_emissive_strength?.emissiveStrength ?? 1;
      const picture = pictureOf(surface.baseColorTexture, attributes);
      const lamp = pictureOf(emissiveTexture, attributes);
      parts.push({
        places, normals, triangles: separate(indices === undefined ? Array.from({ length: count }, (_, at) => at) : numbersOf(indices).numbers, mode),
        colours: attributes.COLOR_0 === undefined ? undefined : numbersOf(attributes.COLOR_0),
        corners: picture.corners, picture: picture.source, lampCorners: lamp.corners, lamp: lamp.source,
        colour: surface.baseColorFactor ?? [1, 1, 1, 1], roughness: surface.roughnessFactor ?? 1, metal: surface.metallicFactor ?? 1,
        glow: emissiveFactor.map(value => value * strength), unlit: Boolean(extensions.KHR_materials_unlit),
        clear: alphaMode === "BLEND", cutoff: alphaMode === "MASK" ? alphaCutoff : 0
      });
    }
    for (const child of node.children ?? []) visit(child, world);
  };
  const scene = json.scenes?.[json.scene ?? 0];
  for (const index of scene?.nodes ?? []) visit(index, matrixOf({}));
  if (!parts.length) throw new Error("The model has no surfaces to show.");
  const middle = low.map((value, axis) => (value + high[axis]) / 2);
  let radius = 0;
  for (const { places } of parts) for (let at = 0; at < places.length; at += 3) radius = max(radius, hypot(places[at] - middle[0], places[at + 1] - middle[1], places[at + 2] - middle[2]));
  // Only the pictures that the widget shows: others, such as those of bumps, would fill the graphics card for nothing.
  const pictures = new Map();
  for (const index of parts.flatMap(({ picture, lamp }) => [picture, lamp])) {
    if (index === undefined || pictures.has(index)) continue;
    const { bufferView, mimeType } = json.images[index];
    if (bufferView === undefined) throw new Error("The model keeps a picture in another file. Export it as one .glb file.");
    pictures.set(index, new Blob([new Uint8Array(buffer, ...bytesOf(json.bufferViews[bufferView]))], { type: mimeType }));
  }
  return { parts, middle, radius: radius || 1, pictures };
}

// The address of a file that starts with "/", as static/ has it: the website can lie below a path, which that of this module
// tells.
export function addressOf(model, module) {
  const root = /^(.*)\/widgets\/blyss\/model\/[^/]*$/.exec(module)?.[1] ?? "";
  return new URL(model.startsWith("/") && !model.startsWith("//") ? `${root}${model}` : model, module).href;
}

const vertexShader = `#version 300 es
in vec3 place; in vec3 normal; in vec4 colour; in vec2 corner; in vec2 lampCorner;
uniform mat4 camera; uniform vec3 middle;
out vec3 at; out vec3 facing; out vec4 tint; out vec2 spot; out vec2 lampSpot;
void main() { at = place - middle; facing = normal; tint = colour; spot = corner; lampSpot = lampCorner; gl_Position = camera * vec4(at, 1.); }`;
// Light from the sky, from the ground and from a sun beside the visitor, in linear colours as glTF has them.
const fragmentShader = `#version 300 es
precision highp float;
in vec3 at; in vec3 facing; in vec4 tint; in vec2 spot; in vec2 lampSpot;
uniform vec3 eye; uniform vec3 sun; uniform vec4 colour; uniform vec3 glow; uniform float roughness; uniform float metal; uniform float cutoff;
uniform bool pictured; uniform bool flat_; uniform bool unlit; uniform bool clear; uniform sampler2D picture;
uniform bool lampPictured; uniform sampler2D lamp;
out vec4 result;
void main() {
  vec4 base = colour * tint * (pictured ? texture(picture, spot) : vec4(1.));
  if (base.a < cutoff) discard;
  vec3 view = normalize(eye - at);
  vec3 n = flat_ ? normalize(cross(dFdx(at), dFdy(at))) : normalize(facing);
  if (dot(n, view) < 0.) n = -n;
  float lit = max(dot(n, sun), 0.);
  vec3 ambient = mix(vec3(.3, .27, .24), vec3(.62, .68, .76), n.y * .5 + .5);
  float shine = pow(max(dot(n, normalize(sun + view)), 0.), mix(160., 6., roughness)) * (1. - roughness) * lit;
  vec3 light = base.rgb * (ambient + lit * vec3(1.15, 1.08, .98)) * mix(1., .75, metal) + mix(vec3(.35), base.rgb, metal) * shine;
  vec3 shown = unlit ? base.rgb : light + glow * (lampPictured ? texture(lamp, lampSpot).rgb : vec3(1.));
  shown = clamp(shown, 0., 1.);
  float alpha = clear ? base.a : 1.;
  result = vec4(mix(shown * 12.92, 1.055 * pow(shown, vec3(1. / 2.4)) - .055, step(.0031308, shown)) * alpha, alpha);
}`;

// Brings a model to the graphics card. Returns what draws it from a view.
async function painterOf(canvas, { parts, middle, radius, pictures }) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) throw new Error("This browser cannot show models in three dimensions (WebGL 2).");
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`The model cannot be drawn: ${gl.getProgramInfoLog(program)}`);
  gl.useProgram(program);
  const at = name => gl.getUniformLocation(program, name);
  const textures = new Map(await Promise.all([...pictures].map(async ([index, blob]) => {
    const image = await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    image.close();
    return [index, texture];
  })));
  const ready = parts.map(part => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    const fill = (name, numbers, size, fallback) => {
      const place = gl.getAttribLocation(program, name);
      if (place < 0) return;
      if (!numbers) return gl.vertexAttrib4f(place, ...fallback);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, numbers, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0);
    };
    fill("place", part.places, 3);
    fill("normal", part.normals, 3, [0, 1, 0, 0]);
    fill("colour", part.colours && Float32Array.from(part.colours.numbers), part.colours?.size, [1, 1, 1, 1]);
    fill("corner", part.corners, 2, [0, 0, 0, 0]);
    fill("lampCorner", part.lampCorners, 2, [0, 0, 0, 0]);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, part.triangles, gl.STATIC_DRAW);
    return { ...part, array };
  }).sort((one, other) => one.clear - other.clear); // what one can see through comes last
  gl.uniform1i(at("lamp"), 1);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return ({ angle, tilt, zoom }) => {
    const [width, height] = [canvas.width, canvas.height];
    const field = .5; // half the angle of view, in radians, along the shorter side
    const wide = width / height;
    const reach = Math.tan(field / 2);
    const [across, up] = wide > 1 ? [reach * wide, reach] : [reach, reach / wide];
    const distance = radius / sin(field / 2) / zoom;
    const back = [sin(angle) * cos(tilt), sin(tilt), cos(angle) * cos(tilt)];
    const right = [cos(angle), 0, -sin(angle)];
    const above = [-sin(angle) * sin(tilt), cos(tilt), -cos(angle) * sin(tilt)];
    const [near, far] = [max(distance - radius * 1.01, distance * .01), distance + radius * 1.01];
    const look = [right[0], above[0], back[0], 0, right[1], above[1], back[1], 0, right[2], above[2], back[2], 0, 0, 0, -distance, 1];
    const lens = [1 / across, 0, 0, 0, 0, 1 / up, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
    const sun = [0, 1, 2].map(axis => back[axis] * .75 + above[axis] * .75 - right[axis] * .6);
    const length = hypot(...sun);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(at("camera"), false, multiply(lens, look));
    gl.uniform3fv(at("middle"), middle);
    gl.uniform3fv(at("eye"), back.map(value => value * distance));
    gl.uniform3fv(at("sun"), sun.map(value => value / length));
    for (const part of ready) {
      gl.bindVertexArray(part.array);
      gl.uniform4fv(at("colour"), part.colour);
      gl.uniform3fv(at("glow"), part.glow);
      for (const name of ["roughness", "metal", "cutoff"]) gl.uniform1f(at(name), part[name]);
      gl.uniform1i(at("pictured"), part.corners ? 1 : 0);
      gl.uniform1i(at("flat_"), part.normals ? 0 : 1);
      gl.uniform1i(at("unlit"), part.unlit ? 1 : 0);
      gl.uniform1i(at("clear"), part.clear ? 1 : 0);
      gl.uniform1i(at("lampPictured"), part.lampCorners ? 1 : 0);
      if (part.lampCorners) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textures.get(part.lamp));
        gl.activeTexture(gl.TEXTURE0);
      }
      if (part.corners) gl.bindTexture(gl.TEXTURE_2D, textures.get(part.picture));
      (part.clear ? gl.enable : gl.disable).call(gl, gl.BLEND);
      gl.depthMask(!part.clear);
      gl.drawElements(gl.TRIANGLES, part.triangles.length, gl.UNSIGNED_INT, 0);
    }
  };
}

async function render({ model, el }) {
  const file = model.get("model");
  if (typeof file !== "string" || !file) throw new Error('The data lack the file of the model, as in "model": "/assets/models/chair.glb".');
  const labels = { ...words, ...model.get("labels") };
  const response = await fetch(addressOf(file, import.meta.url));
  if (!response.ok) throw new Error(`The model ${file} cannot be loaded (${response.status}).`);
  const shape = readModel(await response.arrayBuffer());

  const make = (name, fields = {}, ...children) => {
    const element = Object.assign(document.createElement(name), fields);
    element.append(...children);
    return element;
  };
  const canvas = make("canvas", { tabIndex: 0 });
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", model.get("alt") ?? "");
  const button = (text, label, action) => {
    const made = make("button", { type: "button", textContent: text, title: label });
    made.setAttribute("aria-label", label);
    made.addEventListener("click", action);
    return made;
  };
  const degrees = (name, fallback) => (Number.isFinite(model.get(name)) ? model.get(name) : fallback) * pi / 180;
  const first = { angle: degrees("angle", 30), tilt: clamp(degrees("tilt", 15), -1.5, 1.5), zoom: 1 };
  let view = { ...first };
  let turns = (model.get("turn") ?? true) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paint;
  let isSeen = false;
  let frame;
  let before;

  // Draws the next picture: one after another while the model turns, or else one after a change.
  const show = () => { frame ??= isSeen ? requestAnimationFrame(draw) : undefined; };
  function draw(now) {
    frame = undefined;
    if (turns) view.angle -= min(now - (before ?? now), 100) * .0003;
    before = turns ? now : undefined;
    const factor = min(devicePixelRatio || 1, 2);
    const [width, height] = [canvas.clientWidth, canvas.clientHeight].map(size => max(1, Math.round(size * factor)));
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    paint?.(view);
    if (turns) show();
  }
  const change = (fields, stops = true) => {
    view = { ...view, ...fields };
    view.tilt = clamp(view.tilt, -1.5, 1.5);
    view.zoom = clamp(view.zoom, .5, 8);
    if (stops) setTurning(false);
    show();
  };
  const play = button("", "", () => { setTurning(!turns); show(); });
  function setTurning(value) {
    turns = value;
    if (!turns) before = undefined;
    play.textContent = turns ? "⏸" : "▶";
    play.title = turns ? labels.pause : labels.play;
    play.setAttribute("aria-label", play.title);
  }
  setTurning(turns);

  const figure = make("figure", { className: "model" });
  const buttons = [play, button("+", labels.closer, () => change({ zoom: view.zoom * 1.25 }, false)), button("−", labels.farther, () => change({ zoom: view.zoom / 1.25 }, false)),
    button("↺", labels.reset, () => change(first))];
  if (document.fullscreenEnabled) {
    buttons.push(button("⛶", labels.full, () => (figure.matches(":fullscreen") ? document.exitFullscreen() : figure.requestFullscreen()).catch(() => {})));
  }
  figure.append(canvas, make("figcaption", {}, make("span", { textContent: model.get("caption") ?? "" }), ...buttons));

  // One finger or the mouse turns the model, and two fingers bring it closer.
  const fingers = new Map();
  const spread = () => { const [one, other] = [...fingers.values()]; return hypot(one.x - other.x, one.y - other.y) || 1; };
  canvas.addEventListener("pointerdown", event => {
    if (event.button) return;
    canvas.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  canvas.addEventListener("pointermove", event => {
    const last = fingers.get(event.pointerId);
    if (!last) return;
    const wide = fingers.size === 2 && spread();
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (wide) return change({ zoom: view.zoom * spread() / wide });
    if (fingers.size === 1) change({ angle: view.angle - (event.clientX - last.x) * .01, tilt: view.tilt + (event.clientY - last.y) * .01 });
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(name, event => fingers.delete(event.pointerId));
  canvas.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = { ArrowLeft: { angle: view.angle - .15 }, ArrowRight: { angle: view.angle + .15 }, ArrowUp: { tilt: view.tilt + .1 }, ArrowDown: { tilt: view.tilt - .1 },
      "+": { zoom: view.zoom * 1.25 }, "-": { zoom: view.zoom / 1.25 } }[event.key];
    if (!step) return;
    event.preventDefault();
    change(step, !step.zoom);
  });

  // A graphics card that had to drop the model gets it again.
  const prepare = async () => { paint = await painterOf(canvas, shape); };
  canvas.addEventListener("webglcontextlost", event => { event.preventDefault(); paint = undefined; });
  canvas.addEventListener("webglcontextrestored", () => prepare().then(show, () => {}));
  await prepare();
  el.append(figure);
  const sight = new IntersectionObserver(entries => {
    isSeen = entries.at(-1).isIntersecting;
    before = undefined;
    show();
  });
  sight.observe(canvas);
  const size = new ResizeObserver(show);
  size.observe(canvas);
  return () => {
    isSeen = false;
    cancelAnimationFrame(frame);
    sight.disconnect();
    size.disconnect();
    canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

export default { render };
