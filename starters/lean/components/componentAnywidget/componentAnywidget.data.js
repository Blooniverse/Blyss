// Shows a widget: a module of Javascript that follows the specification of anywidget (https://anywidget.dev/en/afm/),
// as the directive {anywidget} of MyST does. The module and the stylesheet are files of the website, each named by its
// path as in MyST, or URLs of another website that start with https://. The text of the component is the data of the
// widget, an object in JSON, which the component's script hands to the module in the browser. The script loads the
// module once the widget comes near the window.
export const directives = [{ name: "anywidget", arg: "module", options: ["css", "class"] }];
export const code = true;

export default async function ({ settings, source, block, urlOf, escapeHtml, refuse, basePath = "" }) {
  const { module = "", css = "", class: names = "" } = settings;
  const located = async (setting, value, options) => {
    const url = await urlOf(setting, value, options);
    return escapeHtml(url.startsWith("/") ? basePath + url : url);
  };
  if (typeof names !== "string" || !/^[\w-]*(?:\s+[\w-]+)*$/.test(names)) {
    throw refuse("class", names, 'the names of classes, each of letters, digits, hyphens and underscores, such as "wide"');
  }
  let data = {};
  if (source.trim()) {
    try {
      data = JSON.parse(source);
      if (typeof data !== "object" || data === null || Array.isArray(data)) throw new Error("it is no object");
    } catch (error) {
      const start = source.trim();
      throw refuse("the data", start.length > 40 ? `${start.slice(0, 40)}…` : start, `an object in JSON, such as { "value": 3 } (${error.message})`);
    }
  }
  return {
    // The component as it is shows no widget, unless blyss.config.js names one, but a block needs its module.
    module: block || module !== "" ? await located("module", module, { module: true }) : "",
    css: css === "" ? "" : await located("css", css),
    class: names,
    // Within <script>, a < could start its end, and a website below a path adds it after href='.
    data: JSON.stringify(data).replaceAll("<", "\\u003c").replaceAll("'", "\\u0027")
  };
}
