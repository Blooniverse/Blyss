---
title: Found by search engines and AI
description: Every page carries Schema.org structured data in one graph, which search engines and AI assistants read without a plugin.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 1
translationKey: demo-reach-search-engines
tags: [seo, ai, json-ld, front matter]
---

Search engines and assistants based on artificial intelligence (AI) understand a page better when it tells them what it is. Blyss writes that description into every page for you. It says what kind of text the page holds and who publishes it. It also names the page's website, its book and the path that leads there.

## See it

This very doc carries Schema.org JSON-LD, a small graph of facts. It stands in a `<script>` element of the doc's HTML, where visitors do not see it. An excerpt, without the publisher, the website and the start pages above the doc:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#webpage",
      "url": "https://example.com/en/books/demo/reach/search-engines-and-ai/",
      "name": "Found by search engines and AI",
      "description": "Every page carries Schema.org structured data in one graph, which search engines and AI assistants read without a plugin.",
      "inLanguage": "en",
      "publisher": { "@id": "https://example.com/#publisher" },
      "isPartOf": { "@id": "https://example.com/en/books/demo/reach/#webpage" },
      "mainEntity": { "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#article" }
    },
    {
      "@type": "TechArticle",
      "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#article",
      "url": "https://example.com/en/books/demo/reach/search-engines-and-ai/",
      "name": "Found by search engines and AI",
      "description": "Every page carries Schema.org structured data in one graph, which search engines and AI assistants read without a plugin.",
      "inLanguage": "en",
      "publisher": { "@id": "https://example.com/#publisher" },
      "mainEntityOfPage": { "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#webpage" },
      "workTranslation": [{ "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#article" }],
      "headline": "Found by search engines and AI",
      "author": {
        "@type": "Organization",
        "name": "Blooniverse",
        "url": "https://blooniverse.com",
        "sameAs": "https://github.com/Blooniverse"
      },
      "keywords": [
        { "@id": "https://example.com/en/tags/seo/#term" },
        { "@id": "https://example.com/en/tags/ai/#term" },
        { "@id": "https://example.com/en/tags/json-ld/#term" },
        { "@id": "https://example.com/en/tags/front-matter/#term" }
      ],
      "datePublished": "2027-01-01",
      "dateModified": "2027-01-01",
      "hasPart": [
        { "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#section-see-it" },
        { "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#section-the-code" },
        { "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#section-how-to" },
        { "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#section-learn-more" }
      ]
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Demo Book", "item": "https://example.com/en/books/demo/" },
        { "@type": "ListItem", "position": 2, "name": "Reach your readers", "item": "https://example.com/en/books/demo/reach/" },
        { "@type": "ListItem", "position": 3, "name": "Found by search engines and AI", "item": "https://example.com/en/books/demo/reach/search-engines-and-ai/" }
      ]
    },
    {
      "@type": "WebPageElement",
      "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#section-see-it",
      "url": "https://example.com/en/books/demo/reach/search-engines-and-ai/#see-it",
      "name": "See it",
      "position": 1
    },
    {
      "@type": "WebPageElement",
      "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#section-the-code",
      "url": "https://example.com/en/books/demo/reach/search-engines-and-ai/#the-code",
      "name": "The code",
      "position": 2
    },
    {
      "@type": "WebPageElement",
      "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#section-how-to",
      "url": "https://example.com/en/books/demo/reach/search-engines-and-ai/#how-to",
      "name": "How to",
      "position": 3
    },
    {
      "@type": "WebPageElement",
      "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#section-learn-more",
      "url": "https://example.com/en/books/demo/reach/search-engines-and-ai/#learn-more",
      "name": "Learn more",
      "position": 4
    }
  ]
}
```

Each kind of page gets the type that fits it:

- A post is a `BlogPosting`, with its dates and tags.
- A doc is a `TechArticle`, with the same data. Its page is part of the start pages of its chapter and its book.
- The archive, the tags and the page of a tag are each a `CollectionPage` with the list of what they show.
- Every other page is a `WebPage`.

A post or a doc and its page are two nodes, which name each other (`mainEntity` and `mainEntityOfPage`). The page has its place in the website; the article has its author, dates and licence. It also names its tags and the sources that it cites.

Each section of a text is a part of it (`hasPart`): a `WebPageElement` with its heading and the link that leads there. A program can thus point to a section instead of the whole page.

A text also names its translations (`workTranslation`), here the German version of this doc.

To see the whole graph, open the source of this page in your browser and look for `<script type="application/ld+json">`. The graphs of all English pages also stand together in one file, [`/en/graph.jsonld`](/en/graph.jsonld).

## The code

The graph comes from the front matter and from `blyss.config.js`, which you write anyway. This doc's front matter:

```yaml
---
title: Found by search engines and AI
description: Every page carries Schema.org structured data in one graph, which search engines and AI assistants read without a plugin.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 1
translationKey: demo-reach-search-engines
tags: [seo, ai, json-ld, front matter]
---
```

And the website and its publisher, in `blyss.config.js`:

```js
site: {
  name: "My Website",
  baseUrl: "https://example.com",
  publisher: {
    type: "Organization", // or "Person"
    name: "Example Publisher",
    url: "https://example.com"
  },
  // …
},
```

## How to

1. Set `site.name`, `site.baseUrl` and `site.publisher` in `blyss.config.js` to your real values.
2. Give every page a `title` and a `description`: they become its name and its description in the graph.
3. Date your posts with `date`, and `dateModified` after a later edit.
4. Build, then test a page with a validator for structured data (such as that of Schema.org).

## Learn more

- [Deployment and SEO: before production](/en/books/blyss/deployment/#before-production)
- [Statements of your own](/en/books/blyss/authoring/pages-and-posts/#statements-of-your-own), for facts that Blyss does not know (also with other vocabularies)
- [Deployment and SEO: for AI agents and other programs](/en/books/blyss/deployment/#for-ai-agents-and-other-programs), on the Markdown of each page, `/llms.txt` and `graph.jsonld`
