// The menus of the top bar, such as that of the books, are <details>: a click elsewhere and Escape close them.
const menus = document.querySelectorAll(".site-bar details");

if (menus.length) {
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
