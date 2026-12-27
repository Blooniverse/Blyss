# My website

A bilingual website generated with [Blyss](https://github.com/Blooniverse/Blyss). The starter's book is available in [English](_content/en/books/blyss/index.md) and [German](_content/de/books/blyss/index.md); once built, visit `/en/books/blyss/` or `/de/books/blyss/`.

## Workflow

```bash
npm install     # install Blyss
npm run build   # generate public/
npm run start   # serve http://localhost:3000
npm run dev     # serve with the drafts, rebuild and reload on each change
npm run check   # check everything, the drafts included, without writing
npx blyss new post "A title"   # create a draft
```

Writing with an AI agent: see [`AGENTS.md`](AGENTS.md), [`_authoring/`](_authoring/README.md) and [the TD's agentic co-authoring](_content/en/books/blyss/agentic-co-authoring.md).

See [installation and commands](_content/en/books/blyss/installation.md) and [authoring](_content/en/books/blyss/authoring/index.md). `public/` is disposable: each build recreates it.

## Customise

Edit `_content/` for pages, posts, docs and texts; `templates/`, `components/` and `static/` for the theme; `widgets/` for widgets; and the commented `blyss.config.js` for settings. The book covers [templates](_content/en/books/blyss/templates.md), [components](_content/en/books/blyss/components/index.md) and [languages](_content/en/books/blyss/configuration.md#languages). Component blocks can give each occurrence its own text and settings.

Before publishing, replace the values marked `CHANGE BEFORE PRODUCTION` and the sitemap URL in `static/robots.txt`. Replace the placeholder logo and gallery images too. See [deployment and SEO](_content/en/books/blyss/deployment.md) for privacy, hosting, the root redirect and 404 configuration.

The starter's documentation is also example content: adapt or replace it for your own website.
