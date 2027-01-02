export default { render({ model, el }) { el.textContent = `Count: ${model.get("count")}`; } };
