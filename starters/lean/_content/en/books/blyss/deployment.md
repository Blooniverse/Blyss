---
title: Deployment and SEO
description: Prepare and deploy the generated website.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 8
translationKey: blyss-deployment
tags: [publishing, seo, hosting, github, json-ld, rss, sitemap]
---

## Before production

Before you publish a website:

- Replace the values marked `CHANGE BEFORE PRODUCTION` in `blyss.config.js` and the `Sitemap:` URL in `static/robots.txt`. Set `site.baseUrl` to the public URL.
- Replace the placeholder logo, favicon and gallery images and their localised descriptions.
- Decide whether to [host fonts](/en/books/blyss/templates/#top-bar-and-fonts) and [diagram libraries](/en/books/blyss/components/#host-diagram-libraries-yourself) locally instead of exposing visitors' IP addresses to external providers.

For search engines, Blyss generates:

- Canonical and `hreflang` links. The `x-default` alternate of a page is its translation in the default language.
- Schema.org JSON-LD using `@graph`. In it, a post is a `BlogPosting` and a doc a `TechArticle`. Each has its headline, dates and author: the publisher of the website, or the humans and organisations among the [authors](/en/books/blyss/authoring/pages-and-posts/#authors-licence-and-image) that the text names in `authors`. AI agents stand in `prov:wasAttributedTo` instead. The `license` and the `image` of a text come from its front matter too, as do its `subtitle` (`alternativeHeadline`) and its tags (`keywords`). Each tag is a `DefinedTerm` with the URL of its page. The [sources](/en/books/blyss/authoring/markdown-spice/#sources) that a text cites are its `citation`. The page of a post or a doc is a `WebPage` of its own, with an `@id` that ends in `#webpage`; that of the article ends in `#article`. The two name each other in `mainEntity` and `mainEntityOfPage`. Any other page is a single node. The page of a doc is part (`isPartOf`) of the start page of its section, which is part of the start page above it. This continues up to the start page of its book, which is part of the website. A `BreadcrumbList` leads from the start page of the book to a doc, as the navigation of the book does. It also leads from the archive to a post, and from the tags to the page of a tag. A further page of a list follows its first page. The archive, the tags and the page of a tag are each a `CollectionPage`. Its main entity (`mainEntity`) is an `ItemList` of the texts or the tags that the page shows, each with its URL. The texts are numbered across the pages of a list. Each text with the same `translationKey` in another language names that translation in `workTranslation`, by its `@id`. Blyss does not know which text is the original; the translations therefore name each other.
- The sections of a page, a post or a doc in the same JSON-LD, as its parts (`hasPart`). Each `##` heading is a `WebPageElement` with its text as `name`, the `url` that leads to it and its `position`. The `###` headings below it are parts of it in turn, as in the table of contents. Its `@id` ends in `#section-` and the id of the heading. Deeper headings and the list of sources are no sections. The home pages have none, as their headings have no links.
- `sitemap.xml`, which lists generated pages and their translations except 404 pages.

For feed readers, Blyss writes RSS 2.0 feeds for each language. The posts of a language are in `/<language>/feed.xml`. Each book has a feed with its docs: `feed.xml` at the URL of its start page, such as `/<language>/books/blyss/feed.xml`. Pages are in no feed. Each item has the title, the URL and the `description` of its page. The tags of a text are its categories. The date of an item is the `date` of its page, or the `dateModified` without one. The newest items come first and undated ones last; a later edit of a page does not move it up. Services that share the new items of a feed (such as Bridgy Fed) therefore do not share it again. `{{feedLinks}}` in `templates/document.html` links each page to the feed of the posts first. In a doc, the link to the feed of its book follows. `feeds` in `blyss.config.js` sets the number of items of each feed (`maxItems`, 20 by default) or turns the feeds off with `enabled: false`. A file in `static/` at the path of a feed stops the build.

### For AI agents and other programs

For programs that read no HTML, Blyss writes the Markdown and the JSON-LD of the website beside its pages:

- `index.md` beside the `index.html` of each page, post and doc, such as `/en/pages/about/index.md`. Its front matter holds the title, the subtitle, the description, the full URL, the language, the dates, the authors and the tags. The title follows as a heading, then the subtitle, then a short paragraph with the full URL, then the text as written. Before the URL, the paragraph names the authors and the dates that the text has in its front matter. Of the text, only HTML comments on lines of their own below an empty line are missing. A comment before a list or indented text stays, as it can separate two lists. The comments are no secret: the HTML of the page has them. The starter's [Copy Markdown button](/en/books/demo/writing/copy-markdown/) copies this file without its front matter.
- On a home page, the hero follows the text: `hero.md` and each fragment that `templates/hero.html` shows, such as `heroAfter.md`. They keep the order of the template.
- `/llms.txt`, a list of all these files with their titles and descriptions. As [llmstxt.org](https://llmstxt.org/) proposes, it has sections: in each language one for the pages, one for the posts and one for each book. A file `static/llms.txt` of your own takes its place.
- `graph.jsonld` in the directory of each language, such as `/en/graph.jsonld`. It unites the JSON-LD of all pages of the language in one RDF graph, with each node once. A program thus reads it with a single request, for instance into a triple store. The pages name the `@context` of Schema.org, which a program has to download. The file has a `@context` of its own (`"@vocab": "http://schema.org/"`): it means the same and works offline too. The graphs of the languages connect to each other through the translations of their pages (`workTranslation`).

The lists of posts and tags as well as the 404 pages have no Markdown; the graph describes the lists as well. `{{exportLinks}}` in `templates/document.html` links each page to its Markdown and to the graph of its language.

In the Markdown, three things differ from what visitors see:

- A component and any other directive stand there as written. A block such as `{componentSlider}` without a text of its own says nothing of what the slider shows.
- Links stay as written. On a website [below a path](#below-a-path), a link such as `/en/posts/` lacks the path in the Markdown. The URLs in `/llms.txt`, in the front matter and below the title are complete.
- The overlay is missing, since it belongs to the website rather than to a single page.

To write no Markdown and no `/llms.txt`, set `exports.markdown` to `false` in `blyss.config.js`. The Copy Markdown button then hides, as it has nothing to copy. To write no graphs, set `exports.graph` to `false`.

### For the search field

The search field of the top bar finds the pages, posts and docs of the current language. It needs no service and no server:

- **Index**: the build writes `/<language>/search.json`, such as `/en/search.json`, with a record for each page, each heading and the text below it. The records have the form of the search index of Myst. Unlike Myst, Blyss writes one file per language, so that a visitor loads only the texts of their own. The record of a page also has its `description` and its `tags`.
- **Search**: the starter's `static/assets/js/search.js` loads the index once a visitor uses the field, and searches it in the browser. No word of the search leaves the page.
- **Words**: a page has to hold every word of the search, in any order. The start or a part of a word is enough; case and accents do not count, and "ue" also finds "ü". A word that no text holds is read as one with a typo: a letter that is missing, wrong or too much, or two that are swapped. This takes a word of 4 to 32 letters; a letter too much takes at least 5.
- **Order**: words in a title count most, then those in headings, tags and descriptions. A result links to the section that fits best.

The index has all the text of a language: about 150 KB for this website, as hosts send it compressed. Formulas, drafts, lists and the 404 pages are not in it. Neither are the hero and the overlay. To write no index and to hide the field, set `search` to `false` in `blyss.config.js`. Without Javascript, the field is hidden as well.

## Hosting

Deploy `public/`, not the source directories. Blyss does not generate `public/index.html`, so configure the host as `blyss serve` already does:

- Redirect `/` to the configured default language with HTTP 302.
- Serve `/404.html` with HTTP 404 for missing routes.

Component files are published below `/components/`.

### Files of the hosts

`hosting` in `blyss.config.js` lists the hosts that the build writes a configuration file for. Each file redirects `/` and answers missing routes as above. It follows `site.defaultLanguage` and the path of `site.baseUrl` by itself. Those of Azure Static Web Apps and Apache also have the host send Markdown files as `text/markdown`, the graphs as `application/ld+json` and text files as UTF-8:

| Value | File in `public/` | Host |
|---|---|---|
| `"azureStaticWebApps"` | `staticwebapp.config.json` | Azure Static Web Apps |
| `"apache"` | `.htaccess` | Apache, as most shared web hosting runs it |
| `"netlify"` | `_redirects` | Netlify |
| `"cloudflarePages"` | `_redirects` | Cloudflare Pages |

```js
hosting: ["azureStaticWebApps", "apache"],
```

The starter lists `"azureStaticWebApps"`. A file or link of the same name in `static/` stops the build, so that no file replaces the other unnoticed: delete that file or link, or remove its host from `hosting`.

Other hosts keep these settings outside the website, where Blyss cannot write them. On a server of your own with nginx, for example:

```nginx
location = / { return 302 /en/; }
error_page 404 /404.html;
```

Firebase Hosting takes a `redirects` entry in its `firebase.json` and serves `404.html` by itself. AWS Amplify takes a redirect in its console, and Amazon Cloudfront a Cloudfront Function for `/`.

### Below a path

A website can lie below a path of its domain, as a Github Pages project site does at `https://user.github.io/repository/`. Set `site.baseUrl` to that URL, path included:

```js
baseUrl: "https://user.github.io/repository",
```

The content, the templates and the components stay as they are: write links and files from the root of the website, as in `/en/posts/` and `/assets/css/main.css`.

- The build puts the path before every `href`, `src`, `poster` and `action` that starts with a single `/`.
- `blyss serve` serves the website below the path, at `http://localhost:3000/repository/`.
- Where a URL stands elsewhere (as in an inline script or a `data-` attribute), write `{{basePath}}` before it. This works in a template and in the template of a component. The placeholder holds the path, here `/repository`, and is empty for a website at the root of its domain.
- A stylesheet refers to its files with relative URLs, such as `url(../img/blyss/logo.svg)`.
- The starter's diagrams add the path to their libraries in `static/` themselves.
- For Apache, upload `public/` into the directory of the path; `.htaccess` matches the path. Azure Static Web Apps, Netlify and Cloudflare Pages serve `public/` at the root of a domain of their own. A proxy in front of them adds the path: their files therefore match `/` and `/404.html` without it, and redirect the browser to the path.

### Github Pages

Github Pages shows `404.html` for missing URLs, but cannot redirect `/`. Build in Github Actions and add a page that sends visitors to the default language. For a project site, set `site.baseUrl` as for a website [below a path](#below-a-path). In the settings of the repository, choose "Github Actions" as the source of Pages:

```yaml
name: Deploy
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/* # Blyss requires Node.js 24 or newer
      - run: npm ci
      - run: npm run build
      # GitHub Pages cannot redirect / to the default language: this page does, also below a path.
      - run: echo '<!doctype html><title>Redirecting</title><meta http-equiv="refresh" content="0; url=en/">' > public/index.html
      - uses: actions/upload-pages-artifact@v5
        with:
          path: public
      - id: deployment
        uses: actions/deploy-pages@v5
```

### Azure Static Web Apps

With `"azureStaticWebApps"` in [`hosting`](#files-of-the-hosts), the build writes `staticwebapp.config.json`. This file configures the redirect to the default language and the 404 response for Azure Static Web Apps.

Azure's build service may not provide Node.js 24 or newer. Build in Github Actions and upload `public/` with `skip_app_build: true`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/* # Blyss requires Node.js 24 or newer
      - run: npm ci
      - run: npm run build
      # Azure requires this stub; the configured / redirect hides it.
      - run: echo '<!doctype html><title>Redirecting</title><meta http-equiv="refresh" content="0; url=/en/">' > public/index.html
      - uses: Azure/static-web-apps-deploy@v1
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
          action: upload
          app_location: public
          output_location: ""
          skip_app_build: true
```

Use the deployment token secret created for your app. Commit the `package-lock.json` produced by `npm install` for `npm ci`.

The starter has a workflow based on this example as `.github/workflows/cd-prod-deploy-azure-swa.yml.disabled`. It also has a preview environment for each pull request from the same repository. To enable the workflow, remove `.disabled` from its name. Also delete a workflow that Azure committed for the app. The starter's workflow builds and deploys in separate jobs so that the build cannot access the deployment token. It deploys only the static website, not Azure Functions. Pull requests from forks are skipped because they lack deployment secrets and write permissions. A preview shows the newest commit of its pull request as it was pushed, not merged into `main`. The runs of the workflow take turns. A run deploys only while its commit is still the newest of `main` or of its open pull request: a run that Github starts late deploys nothing, nor does an older run that you re-run. Such runs can therefore neither roll the website back nor recreate the preview of a closed pull request. To restore an earlier version, revert the later commits on `main`.

### Shared web hosting

Most shared web hosting runs Apache: add `"apache"` to [`hosting`](#files-of-the-hosts) so that the build writes `.htaccess`, and upload the content of `public/` with its hidden files. The starter has a workflow that builds the website and copies `public/` over SSH with rsync: `.github/workflows/cd-prod-deploy-shared-hosting.yml.disabled`. To enable it, add the secrets that it lists to the repository and remove `.disabled` from its name. Its `rsync --delete` removes the files in the target directory that `public/` lacks, so give the website a directory of its own. Like the workflow for Azure, its runs take turns, and it deploys only the newest commit of `main`.
