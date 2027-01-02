// The title of a component, which its block, its text or blyss.config.js can set. Without one, the component shows none.
const titleOf = ({ settings, frontMatter = {} }) => frontMatter.title ?? settings.title;

// The heading of a component and its name for screen readers: the title or, without one, ariaLabel of its text.
export function headingOf({ settings, frontMatter = {}, escapeHtml }, fallback) {
  const title = titleOf({ settings, frontMatter });
  return {
    heading: title === undefined ? "" : `<h3>${escapeHtml(title)}</h3>`,
    name: escapeHtml(title || frontMatter.ariaLabel || fallback)
  };
}

// The caption of a diagram.
export function captionOf({ settings, frontMatter, escapeHtml }) {
  const title = titleOf({ settings, frontMatter });
  return { caption: title === undefined ? "" : `<figcaption>${escapeHtml(title)}</figcaption>` };
}
