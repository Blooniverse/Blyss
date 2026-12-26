import { lexMarkdown, renderTokens } from "./markdown.js";

// HTML that holds only comments. The body of a comment never holds -->, so that text between two comments is no part
// of either, and each comment can match only one way, so that the time to match grows with the HTML, not exponentially.
const onlyComments = /^\s*(?:<!--(?:(?!-->)[\s\S])*-->\s*)+$/;

// Whitespace, link reference definitions and comments, which may precede the first section of a fragment, and which
// alone leave a region without content. So do a component that shows nothing, once its html is known, such as
// {recentPosts} in a language without posts, and a grid or a card that holds nothing else.
export const isBlank = token => {
  if (token.type === "html") return onlyComments.test(token.raw);
  if (token.type === "component") return token.html !== undefined && (!token.html.trim() || onlyComments.test(token.html));
  return ["space", "def"].includes(token.type) || (["grid", "gridItem", "card"].includes(token.type) && token.tokens.every(isBlank));
};

// Each ### heading starts a text, which runs up to the next one and is never shortened; what stands before the first
// one belongs to none. Returns the rendered texts.
export function splitTexts(markdown, file, labels) {
  const texts = [];
  for (const token of lexMarkdown(markdown, file, labels)) {
    if (token.type === "heading" && token.depth === 3) texts.push([token]);
    else texts.at(-1)?.push(token);
  }
  return { texts: texts.map(renderTokens) };
}
