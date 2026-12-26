// A widget for {anywidget}: a recipe whose amounts follow the number of servings. It is plain Javascript that follows the
// specification of anywidget (https://anywidget.dev/en/afm/), so that Blyss and MyST show it alike. Its data are
// - title and label: the texts above the list and before the number;
// - servings: for how many people the amounts are;
// - ingredients: a list, each with a name and, if they matter, an amount and a unit.
function render({ model, el, signal }) {
  const base = model.get("servings");
  const number = new Intl.NumberFormat(document.documentElement.lang || undefined, { maximumFractionDigits: 1 });
  const create = (tag, properties = {}) => Object.assign(document.createElement(tag), properties);

  const title = create("p", { className: "title", textContent: model.get("title") });
  const label = create("label", { textContent: `${model.get("label")} ` });
  const input = create("input", { type: "number", min: 1, max: 99, value: base });
  const list = create("ul");
  label.append(input);
  el.append(title, label, list);

  const show = () => {
    const factor = model.get("servings") / base;
    list.replaceChildren(...model.get("ingredients").map(({ name, amount, unit = "" }) =>
      create("li", { textContent: [amount === undefined ? "" : number.format(amount * factor), unit, name].filter(Boolean).join(" ") })));
  };
  input.addEventListener("input", () => {
    if (!input.checkValidity() || !input.value) return; // such as while the field is empty
    model.set("servings", input.valueAsNumber);
  }, { signal });
  model.on("change:servings", show);
  signal?.addEventListener("abort", () => model.off("change:servings", show));
  show();
}

export default { render };
