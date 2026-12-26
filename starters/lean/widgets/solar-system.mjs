// A widget for {anywidget}: the solar system in three dimensions, with each planet where it stands on a date. Visitors turn
// it, come closer, let time run and jump to a moment. Like the recipe beside it, it is plain Javascript that follows the
// specification of anywidget (https://anywidget.dev/en/afm/), so that Blyss and MyST show it alike. All its data are
// optional:
// - locale: the language of its numbers and dates, such as "de";
// - start: the first date, such as "2026-12-24", today without it; speed: the days that pass in a second, from 1 to 1000;
// - moments: a list of dates to jump to, each with a text and a date, with "true": true at true distances, and with a zoom
//   closer to the Sun, as 3; a date can have a time in UTC, as in "2012-06-06T01:30Z";
// - names and labels: its words in another language, by the keys of the two objects below.
const names = {
  all: "All planets", mercury: "Mercury", venus: "Venus", earth: "Earth", mars: "Mars",
  jupiter: "Jupiter", saturn: "Saturn", uranus: "Uranus", neptune: "Neptune"
};
const labels = {
  stage: "Solar system. The arrow keys turn it, plus and minus zoom. The table below tells the positions.",
  play: "Let time run", pause: "Stop time", speed: "Speed",
  date: "Date", today: "Today", true: "True distances", closer: "Closer", farther: "Farther", tilt: "Tilt", full: "Full screen",
  table: "Positions as a table", planet: "Planet", angle: "Angle around the Sun",
  sun: "From the Sun", earth: "From the Earth", light: "Light takes", orbit: "One orbit"
};

// The orbits: semi-major axis in astronomical units, eccentricity, inclination, mean longitude, longitude of the
// perihelion and of the ascending node in degrees, each on 1 January 2000 at noon and with its change in a century. They
// are the "Keplerian Elements for Approximate Positions of the Major Planets" of E. M. Standish (JPL), table 1, which
// hold from 1800 to 2050 (https://ssd.jpl.nasa.gov/planets/approx_pos.html). size is that of the picture, not to scale,
// bands are the colours from the north pole to the south pole, and marks are spots on them: their place, their size and
// their colour.
const planets = {
  mercury: { size: .011, bands: ["#8f8378", "#b8aa9a", "#8c8075", "#a89a8b"], orbit: [[.38709927, .00000037], [.20563593, .00001906],
    [7.00497902, -.00594749], [252.2503235, 149472.67411175], [77.45779628, .16047689], [48.33076593, -.12534081]] },
  venus: { size: .017, bands: ["#f3e3b5", "#e6c98a", "#f0dca6", "#dcb978", "#efdcab"], orbit: [[.72333566, .0000039], [.00677672, -.00004107],
    [3.39467605, -.0007889], [181.9790995, 58517.81538729], [131.60246718, .00268329], [76.67984255, -.27769418]] },
  earth: { size: .018, bands: ["#fbfdff", "#5b97e3", "#3a7bd6", "#2f6fce", "#3a7bd6", "#4f8fe0", "#fbfdff"],
    marks: [[-.52, -.4, .3, .22, "#4f8a55"], [-.34, -.22, .16, .2, "#6f9a5c"], [-.2, .22, .17, .2, "#4f8a55"], [-.16, .44, .1, .22, "#7a9b5e"],
      [.36, -.42, .34, .2, "#7f9a62"], [.34, -.14, .24, .16, "#c0a873"], [.4, .14, .15, .26, "#5f8f57"], [.78, -.2, .16, .3, "#8a9c66"],
      [-.3, -.02, .5, .035, "rgba(255, 255, 255, .4)"], [.25, .06, .4, .03, "rgba(255, 255, 255, .35)"], [.1, -.56, .5, .05, "rgba(255, 255, 255, .4)"],
      [.2, .6, .55, .05, "rgba(255, 255, 255, .45)"]], orbit: [[1.00000261, .00000562],
    [.01671123, -.00004392], [-.00001531, -.01294668], [100.46457166, 35999.37244981], [102.93768193, .32327364], [0, 0]] },
  mars: { size: .014, bands: ["#f6e9e0", "#d9774a", "#b9522e", "#dd8354", "#a8482a", "#e9c9b6"], orbit: [[1.52371034, .00001847],
    [.0933941, .00007882], [1.84969142, -.00813131], [-4.55343205, 19140.30268499], [-23.94362959, .44441088], [49.55953891, -.29257343]] },
  jupiter: { size: .042, bands: ["#a58d78", "#e6d6bf", "#b98a63", "#f1e6d4", "#d9b48f", "#a96f4b", "#f0e2cd", "#c79c77", "#e2d0b8", "#9c8470"],
    marks: [[.3, .36, .2, .11, "#b5532f"]], orbit: [[5.202887, -.00011607], [.04838624, -.00013253], [1.30439695, -.00183714], [34.39644051, 3034.74612775],
      [14.72847983, .21252668], [100.47390909, .20469106]] },
  saturn: { size: .034, rings: true, bands: ["#b9a67c", "#ead9ab", "#d3b983", "#f2e4bd", "#dcc592", "#efe0b6", "#bca878"], orbit: [[9.53667594, -.0012506],
    [.05386179, -.00050991], [2.48599187, .00193609], [49.95424423, 1222.49362201], [92.59887831, -.41897216], [113.66242448, -.28867794]] },
  uranus: { size: .026, bands: ["#d5f3f4", "#a5dde2", "#8fd0d8", "#b4e6e9"], orbit: [[19.18916464, -.00196176], [.04725744, -.00004397],
    [.77263783, -.00242939], [313.23810451, 428.48202785], [170.9542763, .40805281], [74.01692503, .04240589]] },
  neptune: { size: .025, bands: ["#7fa6ff", "#3f6fe8", "#3259d0", "#5b8bf5", "#2c4fc0"], orbit: [[30.06992276, .00026291], [.00859048, .00005105],
    [1.77004347, .00035372], [-55.12002969, 218.45945325], [44.96476227, -.32241464], [131.78422574, -.00508664]] }
};
const keys = Object.keys(planets);
const day = 86400000;
const [first, last] = [Date.UTC(1800, 0, 1), Date.UTC(2050, 11, 31, 23, 59)];
const kilometres = 149597870.7; // in an astronomical unit
const lightMinutes = 8.316746; // which light needs for one
const farthest = 30.07; // the distance of Neptune, that of the edge of the picture
const { sin, cos, hypot, PI: pi, min, max, sqrt } = Math;
const clamp = (value, low, high) => min(high, max(low, value));
const mix = (from, to, part) => from + (to - from) * part;

function orbitOf(name, time) {
  const centuries = (time - Date.UTC(2000, 0, 1, 12)) / (36525 * day);
  const [a, e, i, l, p, n] = planets[name].orbit.map(([value, change]) => value + change * centuries);
  const [tilt, node, perihelion] = [i, n, p - n].map(degrees => degrees * pi / 180);
  const mean = (l - p) % 360 * pi / 180;
  let anomaly = mean + e * sin(mean);
  for (let step = 0; step < 6; step++) anomaly -= (anomaly - e * sin(anomaly) - mean) / (1 - e * cos(anomaly));
  // The point of the orbit at an anomaly, seen from the Sun: x and y lie in the plane of the orbit of the Earth.
  const pointAt = angle => {
    const [x, y] = [a * (cos(angle) - e), a * sqrt(1 - e * e) * sin(angle)];
    const [along, across] = [x * cos(perihelion) - y * sin(perihelion), x * sin(perihelion) + y * cos(perihelion)];
    return [along * cos(node) - across * cos(tilt) * sin(node), along * sin(node) + across * cos(tilt) * cos(node), across * sin(tilt)];
  };
  return { anomaly, pointAt, years: a ** 1.5 };
}

// Where a planet stands at a time in milliseconds, in astronomical units from the Sun.
export function positionOf(name, time) {
  const { anomaly, pointAt } = orbitOf(name, time);
  return pointAt(anomaly);
}

// The time of a date in the data. One without a time is noon in UTC, so that no time zone turns it into the day before or
// after.
export function timeOf(text) {
  const [, date, clock] = /^(\d{4}-\d\d-\d\d)(T\d\d:\d\dZ)?$/.exec(text) ?? [];
  const time = date ? Date.parse(date + (clock ?? "T12:00Z")) : NaN;
  // Browsers read a day that a month lacks, such as 31 June, as one of the next month.
  if (!(time >= first && time <= last) || new Date(time).toISOString().slice(0, 10) !== date) {
    throw new Error(`The solar system has no date ${JSON.stringify(text)}: it needs one from 1800 to 2050, such as "2012-06-06" or "2012-06-06T01:30Z".`);
  }
  return time;
}

// The stars, the same at each visit: half of them all over the sky, the others along the Milky Way.
function starsOf(count) {
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return Array.from({ length: count }, (_, index) => {
    const angle = random() * 2 * pi;
    const height = index % 2 ? random() * 2 - 1 : (random() + random() + random() - 1.5) * .3;
    const flat = sqrt(1 - height * height);
    const [x, y, z] = [flat * cos(angle), flat * sin(angle), height];
    const point = index % 2 ? [x, y, z] : [x * .5 + z * .87, y, z * .5 - x * .87];
    return { point, size: random() ** 5 * 1.3 + .8, light: random() ** 2 * .75 + .2 };
  });
}

function render({ model, el, signal }) {
  const words = { ...labels, ...model.get("labels") };
  const called = { ...names, ...model.get("names") };
  const locale = model.get("locale") ?? (document.documentElement.lang || undefined);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const over = new AbortController(); // MyST gives no signal yet, but calls the function that this one returns
  signal?.addEventListener("abort", () => over.abort());
  const listen = (target, name, listener, options) => target.addEventListener(name, listener, { signal: over.signal, ...options });
  const format = options => { const { format } = new Intl.NumberFormat(locale, options); return format; };
  const unit = (name, options) => format({ style: "unit", unit: name, unitDisplay: "long", maximumFractionDigits: 0, ...options });
  const [degrees, distance, days, pace] = [unit("degree"), unit("kilometer", { notation: "compact", compactDisplay: "long", maximumFractionDigits: undefined, maximumSignificantDigits: 3 }), unit("day"), unit("day-per-second")];
  const [years, minutes, hours] = [unit("year", { maximumFractionDigits: 1 }), unit("minute", { maximumFractionDigits: 1 }), unit("hour", { maximumFractionDigits: 1 })];
  const calendar = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  // The date of the visitor, at noon in UTC like every other.
  const today = () => { const now = new Date(); return clamp(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12), first, last); };

  // The page of the widget.
  const create = (tag, properties = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), properties);
    element.append(...children);
    return element;
  };
  const button = (text, act, properties) => {
    const element = create("button", { type: "button", textContent: text, ...properties });
    listen(element, "click", act);
    return element;
  };
  const icon = (text, title, act) => button(text, act, { className: "icon", title, ariaLabel: title });
  const canvas = create("canvas", { ariaHidden: "true" });
  const clock = create("p", { className: "clock" });
  const facts = create("div", { className: "facts" });
  const stage = create("div", { className: "stage", tabIndex: 0, role: "group", ariaLabel: words.stage }, canvas, clock, facts);
  const play = icon("", "", () => {
    if (!playing && time > last - day) time = today(); // time has come to its end: it starts again
    run(!playing);
  });
  const speed = create("input", { type: "range", min: 0, max: 100, step: 1 });
  const pacing = create("output");
  const date = create("input", { type: "date", min: "1800-01-01", max: "2050-12-31" });
  const actual = create("input", { type: "checkbox" });
  // A finger that moves up or down scrolls the page, so that touch screens need this to tilt the picture.
  const tilt = create("input", { type: "range", min: 2, max: 90, step: 1 });
  const choices = ["all", ...keys].map(key => {
    const element = button(called[key], () => choose(key));
    if (planets[key]) element.prepend(create("span", { className: "dot", style: `background: ${planets[key].bands[1]}` }));
    return element;
  });
  const moments = (model.get("moments") ?? []).map(moment => ({ ...moment, time: timeOf(moment.date) })).map(moment => button(moment.text, () => {
    choose("all");
    run(false);
    actual.checked = Boolean(moment.true);
    Object.assign(goal, { spread: moment.true ? 1 : 0, pitch: 1.35, zoom: clamp(Number(moment.zoom) || 1, .5, 60) });
    travel(moment.time);
  }));
  // What the picture shows, as a table: planets of the same angle stand in the same direction from the Sun.
  const cells = Object.fromEntries(keys.map(key => [key, [create("td"), create("td"), create("td")]]));
  const heading = (scope, text) => create("th", { scope, textContent: text });
  const table = create("details", {}, create("summary", { textContent: words.table }), create("table", {},
    create("thead", {}, create("tr", {}, ...[words.planet, words.angle, words.sun, words.earth].map(text => heading("col", text)))),
    create("tbody", {}, ...keys.map(key => create("tr", {}, heading("row", called[key]), ...cells[key])))));
  const root = create("div", { className: "system" }, stage,
    create("div", { className: "row" }, play, create("label", {}, `${words.speed} `, speed), pacing,
      create("label", {}, `${words.date} `, date), button(words.today, () => { run(false); travel(today()); })),
    create("div", { className: "row" }, ...choices),
    ...(moments.length ? [create("div", { className: "row moments" }, ...moments)] : []),
    create("div", { className: "row" }, create("label", {}, actual, ` ${words.true}`), create("label", {}, `${words.tilt} `, tilt),
      icon("−", words.farther, () => zoomBy(1 / 1.4)), icon("+", words.closer, () => zoomBy(1.4)),
      ...(document.fullscreenEnabled ? [button(words.full, () => (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen()))] : [])), table);
  el.append(root);

  // What is shown: the view glides to its goal, and focus is what stands in its centre.
  const context = canvas.getContext("2d");
  const stars = starsOf(1800);
  const goal = { yaw: -.5, pitch: .5, zoom: 1, spread: 0 };
  const view = still ? { ...goal } : { yaw: -2.2, pitch: 1.5, zoom: .35, spread: 0 };
  let time = model.get("start") ? timeOf(model.get("start")) : today();
  let journey; // to another date: from, to and the part of it that is over
  let playing = false;
  let chosen = "all";
  let lag = [0, 0, 0]; // from what stands in the centre to what will
  let spots = []; // where the planets are in the picture
  let paths; // the orbits, as points
  let [width, height, scale, frame, before, told] = [0, 0, 1, 0, 0, 0];
  let visible = true; // some of the widget is in the window
  let pictured = true; // and so is its picture
  let family = "sans-serif";
  let daysPerSecond = clamp(Number(model.get("speed") ?? 10) || 10, 1, 1000);
  speed.value = Math.log(daysPerSecond) / Math.log(1000) * 100;

  // The inner planets would vanish at true distances: at first, each stands at the root of its distance.
  const placed = ([x, y, z]) => {
    const far = hypot(x, y, z) / farthest;
    const factor = far && mix(sqrt(far), far, view.spread) / (far * farthest);
    return [x * factor, y * factor, z * factor];
  };
  const sizeOf = (key, spread) => (key === "all" ? .05 : planets[key].size) * mix(1, .1, spread);
  const zoomOf = key => (key === "all" ? 1 : clamp(.16 / sizeOf(key, goal.spread), 1, 60));
  const placeOf = key => (key === "all" ? [0, 0, 0] : placed(positionOf(key, time)));
  // Turns a direction into the picture: to the right, up and towards the visitor.
  const turned = ([x, y, z]) => {
    const [right, away] = [x * cos(view.yaw) - y * sin(view.yaw), x * sin(view.yaw) + y * cos(view.yaw)];
    return [right, away * sin(view.pitch) + z * cos(view.pitch), z * sin(view.pitch) - away * cos(view.pitch)];
  };

  function draw() {
    const focus = placeOf(chosen).map((value, axis) => value + lag[axis]);
    const project = point => {
      const [right, up, near] = turned(point.map((value, axis) => value - focus[axis]));
      const factor = scale * view.zoom * 3.6 / max(.4, 3.6 - near);
      return { x: width / 2 + right * factor, y: height / 2 - up * factor, near, factor };
    };
    context.globalCompositeOperation = "source-over";
    context.fillStyle = "#03050d";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#fff";
    for (const { point, size, light } of stars) {
      const [right, up, near] = turned(point);
      if (near > 0) continue;
      context.globalAlpha = light;
      context.fillRect(width / 2 + right * max(width, height) * .8, height / 2 - up * max(width, height) * .8, size, size);
    }
    context.globalAlpha = 1;

    // The orbits, brightest just behind their planets.
    if (!paths || Math.abs(paths.time - time) > 365 * day) {
      paths = { time, of: Object.fromEntries(keys.map(key => {
        const { pointAt } = orbitOf(key, time);
        return [key, Array.from({ length: 240 }, (_, step) => pointAt(step / 120 * pi))];
      })) };
    }
    const bodies = [{ key: "all", ...project([0, 0, 0]) }];
    for (const key of keys) {
      const { anomaly, pointAt } = orbitOf(key, time);
      const here = project(placed(pointAt(anomaly)));
      bodies.push({ key, ...here });
      const points = paths.of[key].map(point => project(placed(point)));
      const start = Math.floor(((anomaly / (2 * pi)) % 1 + 1) % 1 * 240);
      context.strokeStyle = planets[key].bands[1];
      context.lineWidth = key === chosen ? 2 : 1.2;
      let from = here;
      for (let part = 0; part < 30; part++) {
        context.globalAlpha = .12 + .7 * (1 - part / 30) ** 2.5;
        context.beginPath();
        context.moveTo(from.x, from.y);
        for (let step = 0; step < 8; step++) {
          from = part * 8 + step === 239 ? here : points[(start - part * 8 - step + 480) % 240];
          context.lineTo(from.x, from.y);
        }
        context.stroke();
      }
    }
    context.globalAlpha = 1;

    // What is nearer covers what is behind it.
    spots = bodies.sort((one, other) => one.near - other.near).map(body => ({ ...body, radius: max(1.3, sizeOf(body.key, view.spread) * body.factor) }));
    drawGlow(spots.find(({ key }) => key === "all"));
    for (const spot of spots) (spot.key === "all" ? drawSun : drawPlanet)(spot);
    drawNames();
  }

  function drawSun({ x, y, radius }) {
    const disc = context.createRadialGradient(x, y, 0, x, y, radius);
    for (const [at, colour] of [[0, "#fffef8"], [.7, "#fff6d6"], [1, "#ffe39a"]]) disc.addColorStop(at, colour);
    context.fillStyle = disc;
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * pi);
    context.fill();
  }

  function drawGlow({ x, y, radius }) {
    const glow = context.createRadialGradient(x, y, 0, x, y, radius * 6);
    for (const [at, colour] of [[0, "#fff3c4"], [.16, "rgba(255, 226, 150, .95)"], [.2, "rgba(255, 190, 80, .65)"], [.35, "rgba(255, 140, 40, .22)"], [1, "rgba(255, 110, 20, 0)"]]) {
      glow.addColorStop(at, colour);
    }
    context.globalCompositeOperation = "lighter";
    context.fillStyle = glow;
    context.fillRect(x - radius * 6, y - radius * 6, radius * 12, radius * 12);
    context.globalCompositeOperation = "source-over";
  }

  // The pole of Saturn and two directions in the plane of its rings.
  const pole = [.0855, .4623, .8826];
  const level = hypot(pole[0], pole[1]);
  const ringX = [pole[1] / level, -pole[0] / level, 0];
  const ringY = [-pole[2] * ringX[1], pole[2] * ringX[0], pole[0] * ringX[1] - pole[1] * ringX[0]];

  // One half of the rings, that behind the planet or that before it.
  function drawRings({ x, y, radius }, front) {
    const [one, other] = [turned(ringX), turned(ringY)];
    const middle = Math.atan2(other[2], one[2]) + (front ? 0 : pi);
    const half = pi / 2 + .01; // a little more, so that no gap shows between the halves
    const to = (angle, far) => context.lineTo(x + (one[0] * cos(angle) + other[0] * sin(angle)) * far * radius,
      y - (one[1] * cos(angle) + other[1] * sin(angle)) * far * radius);
    for (const [inner, outer, colour] of [[1.24, 1.52, "rgba(150, 132, 100, .45)"], [1.53, 1.95, "#d8c79c"], [2.03, 2.27, "#ab9a76"]]) {
      context.fillStyle = colour;
      context.beginPath();
      for (let step = -24; step <= 24; step++) to(middle + step / 24 * half, outer);
      for (let step = 24; step >= -24; step--) to(middle + step / 24 * half, inner);
      context.fill();
    }
  }

  function drawPlanet(spot) {
    const { key, x, y, radius } = spot;
    const { bands, marks = [], rings } = planets[key];
    if (rings) drawRings(spot, false);
    context.save();
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * pi);
    context.clip();
    context.translate(x, y);
    const [right, up] = turned(rings ? pole : [.2, .35, .9]);
    context.rotate(Math.atan2(right, up));
    const surface = context.createLinearGradient(0, -radius, 0, radius);
    bands.forEach((colour, index) => surface.addColorStop(index / (bands.length - 1), colour));
    context.fillStyle = surface;
    context.fillRect(-radius, -radius, radius * 2, radius * 2);
    for (const [across, down, wide, high, colour] of marks) {
      context.fillStyle = colour;
      context.beginPath();
      context.ellipse(across * radius, down * radius, wide * radius, high * radius, 0, 0, 2 * pi);
      context.fill();
    }
    context.restore();
    // The night: the farther from the point below the Sun, the darker. It is a crescent if the Sun is behind the planet.
    const toSun = turned(placeOf(key).map(value => -value));
    const length = hypot(...toSun);
    const [lightRight, lightUp, lightNear] = toSun.map(value => value / length);
    const away = lightNear < 0 ? (1 - lightNear * 1.2) / max(.01, hypot(lightRight, lightUp)) : 1;
    const [dayX, dayY] = [x + lightRight * away * radius, y - lightUp * away * radius];
    const night = context.createRadialGradient(dayX, dayY, 0, dayX, dayY, radius * (1.2 + .8 * max(0, lightNear)));
    for (const [at, colour] of [[0, "rgba(2, 4, 14, 0)"], [.6, "rgba(2, 4, 14, .12)"], [1, "rgba(2, 4, 14, .88)"]]) night.addColorStop(at, colour);
    context.fillStyle = night;
    context.beginPath();
    context.arc(x, y, radius + .5, 0, 2 * pi);
    context.fill();
    if (rings) drawRings(spot, true);
  }

  // The names stand beside their planets, but none covers another: the chosen planet comes first, then the Earth and the outer ones.
  function drawNames() {
    const size = clamp(width / 45, 12, 16);
    context.font = `${size}px ${family}`;
    context.textBaseline = "middle";
    const taken = [];
    const rank = ({ key }) => (key === chosen ? 99 : key === "earth" ? 50 : keys.indexOf(key));
    for (const { key, x, y, radius } of spots.filter(({ key }) => key !== "all").sort((one, other) => rank(other) - rank(one))) {
      const [wide, gap] = [context.measureText(called[key]).width, radius * (planets[key].rings ? 2.4 : 1) + 6];
      const box = { left: x + gap + wide < width ? x + gap : x - gap - wide, top: y - size * .7, wide, high: size * 1.4 };
      if (taken.some(({ left, top, wide, high }) => box.left < left + wide && left < box.left + box.wide && box.top < top + high && top < box.top + box.high)) continue;
      taken.push(box);
      context.fillStyle = key === chosen ? "#fff" : "rgba(214, 226, 255, .8)";
      context.fillText(called[key], box.left, y);
    }
  }

  // The date changes with each picture, as many days can pass between two.
  let dated;
  function tellDate() {
    const text = new Date(time).toISOString().slice(0, 10);
    if (text !== dated) clock.textContent = calendar.format(time);
    dated = text;
    if (date.value !== text && el.getRootNode().activeElement !== date) date.value = text;
  }

  // Tells the distances of the chosen planet and fills the table if it is open: a few times a second, so that they can be read.
  function tell() {
    const earth = positionOf("earth", time);
    const fromEarth = here => hypot(...here.map((value, axis) => value - earth[axis]));
    if (table.open) {
      for (const key of keys) {
        const here = positionOf(key, time);
        const angle = Math.round(Math.atan2(here[1], here[0]) * 180 / pi + 360) % 360;
        const texts = [degrees(angle), distance(hypot(...here) * kilometres), key === "earth" ? "–" : distance(fromEarth(here) * kilometres)];
        cells[key].forEach((cell, index) => { cell.textContent = texts[index]; });
      }
    }
    facts.hidden = chosen === "all";
    if (facts.hidden) return;
    const here = positionOf(chosen, time);
    const away = fromEarth(here);
    const { years: orbit } = orbitOf(chosen, time);
    const light = away * lightMinutes;
    facts.replaceChildren(create("strong", { textContent: called[chosen] }), create("dl", {}, ...[
      [words.sun, distance(hypot(...here) * kilometres)],
      ...(chosen === "earth" ? [] : [[words.earth, distance(away * kilometres)], [words.light, light < 90 ? minutes(light) : hours(light / 60)]]),
      [words.orbit, orbit < 2 ? days(orbit * 365.25) : years(orbit)]
    ].flatMap(([term, text]) => [create("dt", { textContent: term }), create("dd", { textContent: text })])));
  }

  // Draws the next picture, and another one after it as long as anything moves.
  function step(now) {
    frame = 0;
    const seconds = before ? min(1, (now - before) / 1000) : 0; // no leap after a pause, such as in another tab
    before = now;
    if (journey) {
      journey.part = min(1, journey.part + seconds / 1.8);
      time = mix(journey.from, journey.to, journey.part ** 2 * (3 - 2 * journey.part));
      if (journey.part === 1) journey = undefined;
    } else if (playing) {
      time = min(last, time + seconds * daysPerSecond * day);
      if (time === last) run(false);
    }
    const glide = still ? 1 : 1 - Math.exp(-seconds * 4);
    let moving = Boolean(journey) || playing;
    for (const [key, value] of Object.entries(goal)) {
      const rest = value - view[key];
      view[key] = Math.abs(rest) < .0005 ? value : view[key] + rest * glide;
      moving ||= view[key] !== value;
    }
    lag = lag.map(value => (Math.abs(value) < .0002 ? 0 : value * (1 - glide)));
    moving ||= lag.some(Boolean);
    if (pictured) draw();
    tilt.value = goal.pitch * 180 / pi;
    tellDate();
    if (!moving || now - told > 200) {
      told = now;
      tell();
    }
    if (moving) wake();
    else before = 0;
  }
  const wake = () => { if (!frame && visible && width && !over.signal.aborted) frame = requestAnimationFrame(step); };

  function run(on) {
    playing = on && time < last;
    play.textContent = playing ? "❚❚" : "▶";
    play.title = play.ariaLabel = playing ? words.pause : words.play;
    wake();
  }
  function travel(to) {
    if (still) time = to;
    else journey = { from: time, to, part: 0 };
    wake();
  }
  const zoomBy = factor => { goal.zoom = clamp(goal.zoom * factor, .5, 60); wake(); };
  const turnBy = (right, up) => {
    goal.yaw += right;
    goal.pitch = clamp(goal.pitch + up, .03, pi / 2);
    wake();
  };
  function choose(key) {
    const [from, to] = [placeOf(chosen), placeOf(key)];
    lag = lag.map((value, axis) => value + from[axis] - to[axis]);
    chosen = key;
    choices.forEach((element, index) => { element.ariaPressed = String(["all", ...keys][index] === key); });
    goal.zoom = zoomOf(key);
    if (key !== "all") {
      // From the side of the day, by the shorter way round.
      const [x, y] = positionOf(key, time);
      const rest = (.75 - Math.atan2(y, x) - goal.yaw) % (2 * pi);
      goal.yaw += rest - 2 * pi * Math.round(rest / (2 * pi));
      goal.pitch = .35;
    }
    told = 0;
    wake();
  }

  const tellPace = () => { pacing.textContent = speed.ariaValueText = pace(daysPerSecond); };
  listen(speed, "input", () => { daysPerSecond = Math.round(1000 ** (speed.valueAsNumber / 100)); tellPace(); });
  // While a visitor types a year, the browser tells of each digit, so that a date that is out of the limits may only be
  // unfinished: its message, which would start the typing anew, waits for a pause. Without one, the field takes the date
  // of the picture again once the visitor leaves it.
  let warning;
  listen(date, "change", () => {
    clearTimeout(warning);
    if (date.value && date.checkValidity()) {
      run(false);
      travel(timeOf(date.value));
    } else if (date.value >= "1000") {
      warning = setTimeout(() => date.reportValidity(), 1500);
    }
  });
  listen(date, "blur", () => { clearTimeout(warning); wake(); });
  listen(actual, "change", () => {
    const part = goal.zoom / zoomOf(chosen);
    goal.spread = actual.checked ? 1 : 0;
    goal.zoom = clamp(zoomOf(chosen) * part, .5, 60); // the sizes change as well
    wake();
  });
  listen(tilt, "input", () => turnBy(0, tilt.valueAsNumber * pi / 180 - goal.pitch));
  listen(table, "toggle", tell);
  listen(stage, "keydown", event => {
    const turn = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[event.key];
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (turn) turnBy(...turn);
    else if (event.key === "+" || event.key === "=") zoomBy(1.25);
    else if (event.key === "-") zoomBy(.8);
    else return;
    event.preventDefault();
  });

  // One finger or the mouse turns the view, two fingers zoom, and a click chooses the planet below it.
  const pointers = new Map();
  let moved = 0;
  const spreadOf = () => { const [one, other] = [...pointers.values()]; return hypot(one.x - other.x, one.y - other.y); };
  listen(canvas, "pointerdown", event => {
    if (event.button) return;
    canvas.setPointerCapture(event.pointerId);
    if (!pointers.size) moved = 0;
    pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
  });
  listen(canvas, "pointermove", event => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const wide = pointers.size === 2 ? spreadOf() : 0;
    const [right, down] = [event.offsetX - last.x, event.offsetY - last.y];
    Object.assign(last, { x: event.offsetX, y: event.offsetY });
    moved += hypot(right, down);
    if (wide) zoomBy(spreadOf() / wide);
    else if (pointers.size === 1) turnBy(right * .006, down * .006);
  });
  listen(canvas, "pointerup", event => {
    if (!pointers.delete(event.pointerId) || moved > 6) return;
    const near = ({ x, y, radius }) => hypot(x - event.offsetX, y - event.offsetY) - radius;
    // What is drawn last covers the others. Beside them all, the nearest one counts, as some are small.
    const spot = spots.findLast(spot => near(spot) <= 0) ?? [...spots].sort((one, other) => near(one) - near(other))[0];
    if (spot && near(spot) < 14) choose(spot.key);
  });
  listen(canvas, "pointercancel", event => pointers.delete(event.pointerId));
  // The wheel scrolls the page, unless the widget fills the screen or Ctrl is pressed, as a trackpad does for two fingers.
  listen(canvas, "wheel", event => {
    if (!event.ctrlKey && !document.fullscreenElement) return;
    event.preventDefault();
    zoomBy(Math.exp(-clamp(event.deltaY, -60, 60) * .008));
  }, { passive: false });

  const resized = new ResizeObserver(() => {
    ({ clientWidth: width, clientHeight: height } = stage);
    const density = min(2, devicePixelRatio || 1);
    Object.assign(canvas, { width: width * density, height: height * density });
    context.setTransform(density, 0, 0, density, 0, 0);
    scale = min(width * .45, height * .8);
    ({ fontFamily: family } = getComputedStyle(el));
    if (width) draw(); // a canvas is empty once its size changes, and the next picture comes only after this one shows
    wake();
  });
  resized.observe(stage);
  // The browser may report several changes at once, the oldest first.
  const seen = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (target === stage) pictured = isIntersecting;
      else visible = isIntersecting;
    }
    before = 0;
    wake();
  });
  for (const element of [root, stage]) seen.observe(element);
  over.signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    clearTimeout(warning);
    resized.disconnect();
    seen.disconnect();
  });

  tellPace();
  choose("all");
  run(!still);
  return () => over.abort();
}

export default { render };
