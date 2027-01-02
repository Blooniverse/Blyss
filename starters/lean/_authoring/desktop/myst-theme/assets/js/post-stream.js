// The archive and the tag pages show the cards of their texts, page by page, with a pager below them. When the pager
// comes into view, this script loads the next page and adds its cards, a few pages in a row; after that, or when
// one clicks the link to the older ones, it loads one more page each time. Without this script, the pager leads from page to page.
const stream = document.querySelector("[data-post-stream]");
const automaticPages = 2;

if (stream && "IntersectionObserver" in window) {
  const status = document.createElement("p");
  status.className = "post-stream-status";
  status.setAttribute("role", "status");
  stream.append(status);
  const pager = () => stream.querySelector(':scope > nav a[rel="next"]');
  let loaded = 0;
  let loading = false;
  let failed = false;

  const loadMore = async clicked => {
    const link = pager();
    if (!link || loading) return;
    loading = true;
    status.textContent = stream.dataset.loadingLabel;
    try {
      const response = await fetch(link.href);
      if (!response.ok) throw new Error(`${response.status} ${response.url}`);
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      const next = page.querySelector("[data-post-stream]");
      if (!next) throw new Error(`No posts at ${link.href}`);
      const cards = [...next.querySelectorAll(":scope > .post-card")].map(card => document.importNode(card, true));
      link.closest("nav").before(...cards);
      // A click moves the focus to the first new card, as the link that had it may go.
      if (clicked) cards[0]?.querySelector("a")?.focus();
      const older = next.querySelector(':scope > nav a[rel="next"]');
      if (older) link.href = older.href;
      else if (link.closest("ul").children.length > 1) link.closest("li").remove();
      else link.closest("nav").remove();
      loaded++;
    } catch (error) {
      // From now on, the link leads to the next page, as without this script; a click that failed follows it.
      failed = true;
      loaded = automaticPages;
      console.error(error);
      if (clicked) location.assign(link.href);
    } finally {
      status.textContent = "";
      loading = false;
    }
    observer.disconnect();
    // Observing the pager anew tells whether it is still in view, as when the new cards are few.
    if (loaded < automaticPages && pager()) observer.observe(pager().closest("nav"));
  };

  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) loadMore(false);
  }, { rootMargin: "0px 0px 400px 0px" });
  const nav = pager()?.closest("nav");
  if (nav) {
    observer.observe(nav);
    stream.addEventListener("click", event => {
      const link = pager();
      if (!link || loading || failed || event.target.closest('a[rel="next"]') !== link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      loadMore(true);
    });
  }
}
