// The menus of the top bar, such as that of the books, and the details of a text are <details>: a click elsewhere and
// Escape close them, and a menu that would reach beyond the right edge of the window opens further left.
const menus = document.querySelectorAll(".site-bar details, .page-details");

if (menus.length) {
  for (const menu of menus) {
    menu.addEventListener("toggle", () => {
      const list = menu.querySelector("ul");
      if (!menu.open || !list) return;
      list.style.left = "";
      const bar = menu.closest(".site-bar");
      const edge = document.documentElement.clientWidth - parseFloat(getComputedStyle(bar).paddingRight);
      const beyond = list.getBoundingClientRect().right - edge;
      if (beyond > 0) list.style.left = `${-beyond}px`;
    });
  }
  document.addEventListener("click", event => {
    for (const menu of menus) {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    for (const menu of menus) {
      if (!menu.open) continue;
      const focused = menu.contains(document.activeElement);
      menu.open = false;
      if (focused) menu.querySelector("summary").focus();
    }
  });
}

// The top bar wraps on narrow windows: its height tells the stylesheet where the heads of tables stick, and how far
// linked elements stay clear of the bar.
const siteBar = document.querySelector(".site-bar");

if (siteBar) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--bar-current-height", `${siteBar.getBoundingClientRect().height}px`);
  }).observe(siteBar);
}
