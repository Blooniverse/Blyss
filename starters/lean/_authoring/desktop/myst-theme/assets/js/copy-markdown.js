const copyMarkdown = document.querySelector(".copy-markdown");
// The link of {{exportLinks}} to the index.md of the page. A list has none, nor has any page with exports.markdown false.
const source = document.querySelector('link[rel="alternate"][type="text/markdown"]');

// A home page offers no Markdown to copy, even where page.html shows it.
if (copyMarkdown && source && document.body.dataset.kind !== "home") {
  const button = copyMarkdown.querySelector("button");
  const status = copyMarkdown.querySelector('[role="status"]');
  let timer;
  // The status can cover a part of the title, so it leaves again.
  const show = text => {
    status.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ""; }, 5000);
  };
  // The front matter is for programs; the title follows it as a heading, then the URL, in a post with its authors and dates.
  const load = async () => {
    const response = await fetch(source.href);
    if (!response.ok) throw new Error(`${source.href}: ${response.status}`);
    return (await response.text()).replace(/^---\n[\s\S]*?\n---\n+/, "");
  };
  copyMarkdown.hidden = false;

  button.addEventListener("click", async () => {
    // Browsers offer the clipboard only over HTTPS and on localhost.
    if (!navigator.clipboard?.writeText || !window.isSecureContext) {
      show(copyMarkdown.dataset.unavailable);
      return;
    }
    try {
      // Safari lets a page write only right after the click: it takes the promise of a text, but no text that comes later.
      if (window.ClipboardItem && navigator.clipboard.write) {
        const blob = load().then(text => new Blob([text], { type: "text/plain" }));
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
      } else {
        await navigator.clipboard.writeText(await load());
      }
      show(copyMarkdown.dataset.copied);
    } catch {
      show(copyMarkdown.dataset.failed);
    }
  });
}
