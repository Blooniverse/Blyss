import { headingsOf, lexMarkdown, renderTokens } from "./markdown.js";

// HTML that holds only comments. The body of a comment never holds -->, so that text between two comments is no part
// of either, and each comment can match only one way, so that the time to match grows with the HTML, not exponentially.
const onlyComments = /^\s*(?:<!--(?:(?!-->)[\s\S])*-->\s*)+$/;

// Whitespace, link reference definitions and comments, which may precede the first card of a region or the first
// section of a fragment and count for nothing among the components of a region.
export const isBlank = token =>
  token.type === "space" || token.type === "def" || (token.type === "html" && onlyComments.test(token.raw));

// Each heading of the selected depth starts a text, which runs up to the next one and is never shortened.
// Returns the rendered texts, the tokens before the first one, and the depths of all the headings that they show.
export function splitTexts(markdown, file, labels, depth = 3) {
  const texts = [];
  const before = [];
  const tokens = lexMarkdown(markdown, file, labels);
  for (const token of tokens) {
    if (token.type === "heading" && token.depth === depth) texts.push([token]);
    else (texts.at(-1) ?? before).push(token);
  }
  return { texts: texts.map(renderTokens), before, headings: headingsOf(tokens).map(heading => heading.depth) };
}
