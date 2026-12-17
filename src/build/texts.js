import { headingsOf, lexMarkdown, renderTokens } from "./markdown.js";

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
