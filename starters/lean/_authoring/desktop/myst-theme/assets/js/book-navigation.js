// On wide screens, the navigation of a book scrolls on its own beside the doc (assets/css/main.css), and each doc
// would open it at its top. Each doc opens it where the doc before in the same book left it instead, and scrolls it
// only as far as needed to show the current doc in its middle. Elsewhere, the navigation does not scroll, and this
// changes nothing.
const navigation = document.querySelector(".book > nav");
const current = navigation?.querySelector('[aria-current="page"]');

if (navigation && current) {
  const key = "blyss:book-navigation";
  // The start page of the book comes first: another book opens its navigation at its top.
  const book = navigation.querySelector("a")?.getAttribute("href");
  // Storage can be unavailable, such as when a browser blocks it: the navigation then shows the current doc only.
  const storage = (() => { try { return window.sessionStorage; } catch { return null; } })();
  try {
    const saved = JSON.parse(storage?.getItem(key) ?? "null");
    if (saved?.book === book && Number.isFinite(saved.top)) navigation.scrollTop = saved.top;
  } catch {}

  const view = navigation.getBoundingClientRect();
  const link = current.getBoundingClientRect();
  if (link.top < view.top || link.bottom > view.bottom) {
    navigation.scrollTop += link.top - view.top - (view.height - link.height) / 2;
  }

  addEventListener("pagehide", () => {
    try { storage?.setItem(key, JSON.stringify({ book, top: navigation.scrollTop })); } catch {}
  });
}
