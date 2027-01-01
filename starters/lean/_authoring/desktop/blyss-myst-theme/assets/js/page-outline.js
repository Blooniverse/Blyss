// The table of contents of a page, a post or a doc becomes a popover with a button that opens it. The stylesheet
// (assets/css/main.css) shows the button only on wide screens without room for the table of contents beside the text; elsewhere, it shows the
// table of contents itself, as it does without this script.
const outline = document.querySelector(".page article > header + nav");

if (outline && "popover" in HTMLElement.prototype) {
  const bar = document.createElement("div");
  const button = document.createElement("button");
  bar.className = "outline-bar";
  button.type = "button";
  button.textContent = outline.getAttribute("aria-label");
  button.popoverTargetElement = outline;
  bar.append(button);
  outline.popover = "auto";
  outline.after(bar);
  outline.addEventListener("click", event => {
    if (event.target.closest("a")) outline.hidePopover();
  });
  // A window that changes to a layout without the button leaves no open popover behind.
  new ResizeObserver(() => {
    if (!bar.offsetHeight) outline.hidePopover();
  }).observe(bar);
}
