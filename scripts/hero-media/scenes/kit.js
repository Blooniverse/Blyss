// The drawing kit of the scenes: the palette, the easings and small builders of SVG elements. A scene draws inline SVG
// and sets every attribute from the time alone, so that render.js captures any frame exactly and serialises any frame
// as an image.

export const WIDTH = 1280;
export const HEIGHT = 720;
const NS = "http://www.w3.org/2000/svg";

export const colour = {
  amber: "#f5b83d",
  lightBlue: "#a3d7f5",
  deepBlue: "#005180",
  ink: "#0d1d26", // hsl(202 50% 10%), the near-black of the theme
  navy: "#101d32",
  teal: "#62dec4",
  peach: "#faab91",
  lavender: "#b6a3f5",
  white: "#ffffff",
  paper: "#f3f7fa", // panels on white
  line: "#d3e0e8", // skeleton text on white
  lineStrong: "#9fb5c3",
  edge: "#e2eaf0",
  inkRaised: "#172a35", // panels on the near-black
  inkLine: "#34505f", // skeleton text on the near-black
  inkMuted: "#5b7686",
};

export const FONT = {
  mono: "Fira Mono",
  sans: "Fira Sans Condensed",
  math: "STIX Two Text",
};

const decimals = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
export const round = (value) => decimals(value, 2);

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (from, to, amount) => from + (to - from) * amount;

// An overshoot of 1.70158 is the classic "back" easing; smaller ones settle more gently.
const back = (overshoot) => (p) => 1 + (overshoot + 1) * (p - 1) ** 3 + overshoot * (p - 1) ** 2;

export const ease = {
  linear: (p) => p,
  inOutSine: (p) => (1 - Math.cos(Math.PI * p)) / 2,
  inCubic: (p) => p ** 3,
  outCubic: (p) => 1 - (1 - p) ** 3,
  inOutCubic: (p) => (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2),
  outQuint: (p) => 1 - (1 - p) ** 5,
  outExpo: (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),
  inOutExpo: (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 2 ** (20 * p - 10) / 2 : (2 - 2 ** (10 - 20 * p)) / 2),
  outBack: back(1.2),
  outBackStrong: back(1.9),
};

// The eased progress, from 0 to 1, of a motion that starts at start and lasts duration seconds.
export const tween = (t, start, duration, easing = ease.inOutCubic) => easing(clamp((t - start) / duration));

// Rises from 0 to 1 and falls back, as a sine, for a pulse.
export const pulse = (t, start, duration) => Math.sin(Math.PI * clamp((t - start) / duration));

// The time at which an eased motion reaches the progress p, found by bisection, so that a scene can time an event to
// the passing of a moving edge.
export function timeOf(p, start, duration, easing = ease.inOutCubic) {
  let low = 0;
  let high = 1;
  for (let step = 0; step < 40; step++) {
    const middle = (low + high) / 2;
    if (easing(middle) < p) low = middle;
    else high = middle;
  }
  return start + duration * (low + high) / 2;
}

export function set(node, attributes) {
  for (const [name, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) node.removeAttribute(name);
    else node.setAttribute(name, typeof value === "number" ? round(value) : value);
  }
  return node;
}

export function add(parent, tag, attributes = {}) {
  const node = document.createElementNS(NS, tag);
  parent.append(node);
  return set(node, attributes);
}

// Hides a node that is fully transparent, so that a serialised frame leaves it out.
export function show(node, opacity = 1) {
  if (opacity <= .001) return set(node, { display: "none", opacity: null });
  return set(node, { display: null, opacity: opacity >= .999 ? null : decimals(opacity, 3) });
}

// Places a node: it moves by x and y, and scales and turns around origin, a point in its own coordinates.
export function pose(node, { x = 0, y = 0, scale = 1, scaleX = scale, scaleY = scale, rotate = 0, origin = [0, 0], opacity = 1 } = {}) {
  const [ox, oy] = origin;
  const turned = rotate !== 0 || scaleX !== 1 || scaleY !== 1;
  let transform = null;
  if (turned) {
    const scaling = scaleX !== 1 || scaleY !== 1 ? ` scale(${decimals(scaleX, 4)} ${decimals(scaleY, 4)})` : "";
    transform = `translate(${round(x + ox)} ${round(y + oy)})${rotate ? ` rotate(${round(rotate)})` : ""}${scaling} translate(${round(-ox)} ${round(-oy)})`;
  } else if (x || y) {
    transform = `translate(${round(x)} ${round(y)})`;
  }
  set(node, { transform });
  return show(node, opacity);
}

export function stage() {
  const svg = add(document.body, "svg", { xmlns: NS, width: WIDTH, height: HEIGHT, viewBox: `0 0 ${WIDTH} ${HEIGHT}` });
  const defs = add(svg, "defs");
  return { svg, defs };
}

export function linearGradient(defs, id, stops, attributes = {}) {
  const gradient = add(defs, "linearGradient", { id, ...attributes });
  for (const [offset, stopColour, opacity = 1] of stops) {
    add(gradient, "stop", { offset, "stop-color": stopColour, "stop-opacity": opacity === 1 ? null : opacity });
  }
  return gradient;
}

export function radialGradient(defs, id, stops, attributes = {}) {
  const gradient = add(defs, "radialGradient", { id, ...attributes });
  for (const [offset, stopColour, opacity = 1] of stops) {
    add(gradient, "stop", { offset, "stop-color": stopColour, "stop-opacity": opacity === 1 ? null : opacity });
  }
  return gradient;
}

// The signature gradient of Blyss, linear-gradient(15deg, amber, light blue), over a box, as CSS draws it: along a line
// through the box's centre at 15° from the vertical, long enough that the corners get the colours of its ends.
export function blyssGradient(defs, id, [x, y, width, height], stops = [[0, colour.amber], [1, colour.lightBlue]]) {
  const angle = 15 * Math.PI / 180;
  const [dx, dy] = [Math.sin(angle), -Math.cos(angle)];
  const half = (width * Math.abs(dx) + height * Math.abs(dy)) / 2;
  const [cx, cy] = [x + width / 2, y + height / 2];
  return linearGradient(defs, id, stops, {
    gradientUnits: "userSpaceOnUse",
    x1: cx - dx * half, y1: cy - dy * half, x2: cx + dx * half, y2: cy + dy * half,
  });
}

// A soft shadow in two layers, a wide one and a tight one under the object, tinted with the deep blue. Its region is the
// frame and a margin around it, as one relative to the object would cut off the blur of a small one.
export function shadowFilter(defs, id, { y = 18, blur = 22, opacity = .28, tight = .14 } = {}) {
  const filter = add(defs, "filter", {
    id, filterUnits: "userSpaceOnUse", x: -200, y: -200, width: WIDTH + 400, height: HEIGHT + 400, "color-interpolation-filters": "sRGB",
  });
  add(filter, "feGaussianBlur", { in: "SourceAlpha", stdDeviation: blur, result: "wide" });
  add(filter, "feOffset", { in: "wide", dy: y, result: "wideOffset" });
  add(filter, "feFlood", { "flood-color": "#06334f", "flood-opacity": opacity, result: "wideColour" });
  add(filter, "feComposite", { in: "wideColour", in2: "wideOffset", operator: "in", result: "wideShadow" });
  add(filter, "feGaussianBlur", { in: "SourceAlpha", stdDeviation: 2.5, result: "tight" });
  add(filter, "feOffset", { in: "tight", dy: 2, result: "tightOffset" });
  add(filter, "feFlood", { "flood-color": "#06334f", "flood-opacity": tight, result: "tightColour" });
  add(filter, "feComposite", { in: "tightColour", in2: "tightOffset", operator: "in", result: "tightShadow" });
  const merge = add(filter, "feMerge");
  for (const input of ["wideShadow", "tightShadow", "SourceGraphic"]) add(merge, "feMergeNode", { in: input });
  return filter;
}

// The backdrop of every item: the Blyss gradient over the whole frame, lit in the middle, where amber and light blue
// would otherwise mix to a dull grey.
export const LIT = [[0, colour.amber], [.5, "#fcf0da"], [1, colour.lightBlue]];

export function backdrop(svg, defs) {
  blyssGradient(defs, "backdrop", [0, 0, WIDTH, HEIGHT], LIT);
  return add(svg, "rect", { width: WIDTH, height: HEIGHT, fill: "url(#backdrop)" });
}

export const rect = (parent, x, y, width, height, radius, fill, attributes = {}) =>
  add(parent, "rect", { x, y, width, height, rx: radius || null, fill, ...attributes });

// A line of text as a rounded bar, the language-neutral stand-in for words.
export const bar = (parent, x, y, width, height, fill, attributes = {}) =>
  rect(parent, x, y, width, height, height / 2, fill, attributes);

export const circle = (parent, cx, cy, r, fill, attributes = {}) => add(parent, "circle", { cx, cy, r, fill, ...attributes });

// A text in one of the three typefaces; render.js turns it into outlines when it writes an image.
export function label(parent, content, { x = 0, y = 0, size = 32, font = "mono", weight = 400, style = null, fill = colour.ink, anchor = null, ...attributes } = {}) {
  const node = add(parent, "text", {
    x, y, fill, "font-family": FONT[font], "font-size": size, "font-weight": weight === 400 ? null : weight,
    "font-style": style, "text-anchor": anchor, ...attributes,
  });
  node.textContent = content;
  return node;
}

// A check mark, centred on cx and cy, as a stroke that draws itself while drawn goes from 0 to 1.
export function checkMark(parent, cx, cy, size, attributes = {}) {
  const points = [[-.36, .02], [-.1, .28], [.38, -.24]].map(([px, py]) => [cx + px * size, cy + py * size]);
  const length = Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1]) + Math.hypot(points[2][0] - points[1][0], points[2][1] - points[1][1]);
  const path = add(parent, "path", {
    d: `M${points.map(([px, py]) => `${round(px)} ${round(py)}`).join("L")}`,
    fill: "none", stroke: colour.white, "stroke-width": size * .14, "stroke-linecap": "round", "stroke-linejoin": "round", ...attributes,
  });
  path.drawn = (amount) => set(path, { "stroke-dasharray": amount >= 1 ? null : `${round(length * amount)} ${round(length)}` });
  return path;
}

// Three dots of a window's title bar.
export function windowDots(parent, x, y, r = 7, gap = 24) {
  [colour.peach, colour.amber, colour.teal].forEach((fill, index) => circle(parent, x + index * gap, y, r, fill));
}
