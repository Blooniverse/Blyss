---
title: Checked before it goes live
description: One command checks the whole website, drafts included, and lists every problem at once with the way to fix it.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 10
translationKey: demo-writing-check
tags: [authoring, cli, local-first]
---

Before you publish, let Blyss read everything once more. `npx blyss check` goes through every page, post and doc, drafts included. It writes nothing and tells you in plain words what to fix and where.

## See it

All is well:

````text
$ npx blyss check
Blyss checked 63 localized page(s), including 1 draft(s): no problems.
````

A post whose date is not one yet:

````text
$ npx blyss check
Cannot build _content/en/posts/261220-my-first-post.md: its date "next Friday" is not a date.
Write a date as 2026-11-10, or with its time as 2026-11-10T09:30:00+01:00.

Blyss found 1 problem(s).
````

It reports every broken file at once, not just the first. Beyond errors, it warns of what the content still lacks (such as a translation):

````text
Warning: _content/en/posts/261220-my-first-post.md: Its translationKey "261220-my-first-post" has no page in de: create the translation with the same translationKey, as in blyss new post --lang de --key 261220-my-first-post "<title>".
````

## The code

`--json` prints the same report for a script or an AI agent. An excerpt:

````json
{
  "ok": true,
  "errors": [],
  "warnings": [
    {
      "file": "_content/en/posts/261220-my-first-post.md",
      "message": "Its translationKey \"261220-my-first-post\" has no page in de: …"
    }
  ],
  "pages": 63,
  "drafts": ["_content/en/posts/261220-my-first-post.md"]
}
````

`ok` is `false` as soon as a problem would stop the build. The command then ends with the exit code 1, which also stops a script or an automated deployment.

## How to

1. Run `npx blyss check`, or `npm run check`, in the folder of your website.
2. Fix each problem it names, in the file it names.
3. Read the warnings, such as a missing translation or a stray `#` heading below the title. The last line counts the drafts that are not published yet.
4. Run it again until it reports no problems, then `npm run build`.

## Learn more

- [Commands](/en/books/blyss/installation/#commands) in the Documentation, with all that `blyss check` reports
- [Before production](/en/books/blyss/deployment/#before-production), the last steps before you publish
