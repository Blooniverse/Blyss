const copyMarkdown = document.querySelector(".copy-markdown");

// A page that offers no Markdown, such as a list that page.html shows, has nothing to copy.
if (copyMarkdown?.dataset.markdown) {
  const button = copyMarkdown.querySelector("button");
  const status = copyMarkdown.querySelector('[role="status"]');
  let timer;
  // The status can cover a part of the title, so it leaves again.
  const show = text => {
    status.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ""; }, 5000);
  };
  copyMarkdown.hidden = false;

  button.addEventListener("click", async () => {
    // Browsers offer the clipboard only over HTTPS and on localhost.
    if (!navigator.clipboard?.writeText || !window.isSecureContext) {
      show(copyMarkdown.dataset.unavailable);
      return;
    }
    try {
      const bytes = Uint8Array.from(atob(copyMarkdown.dataset.markdown), character => character.charCodeAt(0));
      await navigator.clipboard.writeText(new TextDecoder().decode(bytes));
      show(copyMarkdown.dataset.copied);
    } catch {
      show(copyMarkdown.dataset.failed);
    }
  });
}
