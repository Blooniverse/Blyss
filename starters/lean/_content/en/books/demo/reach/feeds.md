---
title: Feeds for your followers
description: Every language gets an RSS feed of its posts and every book a feed of its docs, so that readers follow your website in their feed reader.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-reach-feeds
tags: [publishing, rss, books]
---

Readers who like your website want to know when you publish something new, without checking it every day. Blyss writes Really Simple Syndication (RSS) feeds for them: their feed reader shows them each new post or doc.

## See it

This website has these feeds in English, each a plain file that any feed reader subscribes to:

- [The feed of the posts](/en/feed.xml), at `/en/feed.xml`.
- [The feed of this Demo Book](/en/books/demo/feed.xml), at `/en/books/demo/feed.xml`.
- [The feed of the Documentation](/en/books/blyss/feed.xml), at `/en/books/blyss/feed.xml`.

The German pages have feeds of their own, such as `/de/feed.xml`. A feed lists the newest items first. Each has its title, its link, its `description` and its date; posts and docs also have the authors and the tags that they name. The start of the feed of this book:

```xml
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>My Website – Demo Book</title>
    <link>https://example.com/en/books/demo/</link>
    <description>A bilingual website built with Blyss.</description>
    <language>en</language>
    <atom:link href="https://example.com/en/books/demo/feed.xml" rel="self" type="application/rss+xml"/>
    <!-- then an <item> for each doc of the book -->
```

Every page links the feed of its posts in its head, and every doc also that of its book. A feed reader therefore finds the feeds from the address of any page.

## The code

The feeds need no Markdown at all. `feeds` in `blyss.config.js` sets their length or turns them off:

```js
feeds: {
  enabled: true, // or false, which writes no feeds
  maxItems: 20 // the number of items of each feed
},
```

## How to

1. Write posts and docs as usual: each lands in the feed of its language or its book.
2. Give each a `description`: feed readers show it below the title.
3. Date your posts with `date`, which orders the feed.
4. Point your readers at `/en/feed.xml`, or simply at your website: feed readers find the feeds from its pages.

## Learn more

- [Deployment and SEO: before production](/en/books/blyss/deployment/#before-production), on the feeds and their items.
