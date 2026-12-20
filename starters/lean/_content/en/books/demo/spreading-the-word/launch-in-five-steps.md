---
title: A launch in five steps
description: From the first build of a Blyss website to its first readers, in five steps.
order: 2
translationKey: demo-launch
---

1. **Replace the placeholders.** Search `blyss.config.js` for "CHANGE BEFORE PRODUCTION" and set the name, the URL and the publisher of your website.
2. **Check the content.** Run `npx blyss check`: it reports every broken file at once, and the pages that lack a translation.
3. **Pick your host.** List it in `hosting` in `blyss.config.js`, such as `"apache"` or `"netlify"`, so that the build writes the files that make it redirect `/` to your default language and answer a missing page with your 404 page.
4. **Publish.** Run `npm run build` and upload `public/`, or let a workflow deploy it on each push.
5. **Tell the world.** Write a first post: it appears in the archive, under its tags and in the feed of its language. Then share its link where your readers are.

## After the launch

Keep posting. Each post adds a page to the sitemap and an item to the feed, and tags group posts on one subject, so that readers who come for one post find the next.
