---
title: Start now
---

<!--
What follows the hero of the home page in English: templates/hero.html shows this file below the hero, its title as
the heading and its text below it. It holds Markdown, as hero.md does: text, directives such as the {grid} of link
cards below, and components. It shows only with the hero, and a language without this file shows nothing there.
Replace these texts with your own, or delete the file. Once no language has it, also remove the section that shows
it from templates/hero.html, whose placeholders would otherwise stop the build.
-->


::::

```{componentMediaPlayer}
---
title: Blyss in under a minute
width: 39em
aspectRatio: 16/9
controls: simple
showPlaylist: false
repeat: all
shuffle: false
imageDuration: 6s
textDuration: 8s
textStyle: statement
---

- **Markdown in. Website out.**

  Blyss builds fast, bilingual static websites from plain Markdown – charts, formulae and media included, with only 3 dependencies.

- [From Markdown to website](/assets/media/blyss/markdown-to-website.mp4) ![A web page with a heading, a bar chart, a formula and three cards, on the Blyss gradient](/assets/img/blyss/markdown-to-website.svg) Plain Markdown sweeps through the Blyss gradient and becomes a page

- ![Markdown++: one page with a flowchart, a line chart, a formula, code, a callout and a video](/assets/img/blyss/markdown-plus.svg) All in plain Markdown

- **Bilingual from the first page.**

  **Found by search engines and AI:** a semantic graph in every page.

  **Written with agents:** every turn attributed, every check as JSON.

- [Write, preview, publish](/assets/media/blyss/write-preview-publish.mp4) ![An editor and a browser side by side, a globe above them and a check mark below](/assets/img/blyss/write-preview-publish.svg) What you type shows at once, in English and German; once checked, it goes online

- ![Local control: Markdown files and a Git branch on a laptop, a shield with 0 and a package with 3](/assets/img/blyss/local-control.svg) 0 dependencies in the server, 3 in the build engine

- **Small source. Big expression.**

  Your next website starts with one command: `npx blyss-ssg init my-site`
```


::::{grid} 1 1 3

:::{card} Get started
:link: /en/books/blyss/installation/
One command creates your website from this starter: `npx blyss-ssg init my-site`
:::

:::{card} Github
:link: https://github.com/Blooniverse/Blyss
The code, the issues and the releases of Blyss – open to everyone.
:::

:::{card} npm
:link: https://www.npmjs.com/package/blyss-ssg
The package `blyss-ssg`, with its versions and its three dependencies.
:::
