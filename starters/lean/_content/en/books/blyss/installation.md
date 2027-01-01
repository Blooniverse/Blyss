---
title: Installation and commands
description: Create, build and serve a Blyss website.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: blyss-installation
tags: [blyss, cli, local-first]
---

## Create a website

Blyss requires Node.js 24 or newer. To create a website from the bundled lean starter:

```bash
npx blyss-ssg init my-site
cd my-site
npm install
npm run build
npm run start
```

`npx` fetches the newest release of Blyss, unless Blyss is installed in the current project or globally. In that case, it runs the installed version; `npx blyss-ssg@latest init my-site` fetches the newest.

Open `http://localhost:3000` to see it.

### What each step does

Think of a kitchen:

![A crate of ingredients for init, an oven for npm install, and a web page on a plate for npm run build](/assets/img/blyss/books/blyss/first-steps.svg)

| Step | Gives you | What you can do then |
| --- | --- | --- |
| 1. `npx blyss-ssg init my-site` | the ingredients: a folder with your files | write and change everything, but not see it yet |
| 2. `npm install` in that folder | the oven: the program Blyss | build, check and preview the website |
| 3. `npm run build` | the meal: the finished website in `public/` | look at it with `npm run start`, and [publish it](/en/books/blyss/deployment/) |
| Only if needed: [esbuild](/en/books/blyss/components/widgets-with-packages/) | an extra appliance | use widgets in JSX or Typescript, or with packages such as React |

- **How often**: step 1 once for each website, and step 2 once for each copy of it. Step 3 follows each change; `npm run dev` repeats step 3 by itself while you write.
- **What you can change**: everything in the folder, as the [website structure](#website-structure) shows: texts, images, design, settings, components and widgets. Only `node_modules/`, which holds Blyss, and `public/` are not for editing.

### Common misunderstandings

| You may think | In fact |
| --- | --- |
| `init` installs Blyss | It only copies files. Before `npm install`, `npm run build` fails, as it does not find the command `blyss`. |
| `npm install blyss-ssg` creates a website | It adds only the program, an oven without ingredients. Start with `init`, in a new folder. |
| Each new page, component or widget needs another `init` | One `init` is enough for a website. Add files to its folder, or create a page with `npx blyss new page "A title"`. |
| A widget needs React or esbuild | A [widget in plain Javascript](/en/books/blyss/components/#write-a-widget) is a file in `widgets/` and needs neither, nor does a [component of your own](/en/books/blyss/components/). |
| A copy from Git is ready to use | Git leaves out `node_modules/` and `public/`: run `npm install` and `npm run build` in each new copy. |
| Visitors or the web host need Blyss | Only the computer that builds the website does. `public/` holds finished files for any browser. The web host only has to lead `/` to the default language: see [Hosting](/en/books/blyss/deployment/#hosting). |

`npm install blyss-ssg` is for a folder that holds a website of Blyss already, but whose `package.json` does not name Blyss yet.

### How init works

`blyss init [directory]` copies the starter into a new or empty directory, or the current directory if omitted:

- It creates a missing directory. A directory that holds nothing but `.git` counts as empty, so `git init` may come first.
- It refuses any other non-empty directory and never overwrites existing files; it has no `--force`.
- If copying fails, it removes only what it created.
- It does not install dependencies, initialise Git, build, serve or use the network. `npx` and `npm install` may download packages, however.
- `--starter <name>` copies another starter bundled with Blyss; today that is only `lean`, the default. `--starter <path>` (such as `./my-site`) copies a directory of your own that has a `blyss.config.js`. An example is a website with [a theme of your own](/en/books/blyss/templates/#your-own-theme). The directory's `.git/`, `node_modules/`, `public/` and links stay behind. If the directory has no `package.json` file, the new website gets that of the lean starter. The new website must lie outside the copied directory.
- The `package.json` it writes names the package after the directory and depends on the running Blyss version. It offers `npm run build`, `npm run build:drafts`, `npm run check`, `npm run dev` and `npm run start`.

## Commands

```bash
npx blyss-ssg init [directory]                  # copy the starter
npm run build                                   # blyss build: generate directories.public
npm run build:drafts                            # blyss build --drafts: generate it with the drafts
npm run start                                   # blyss serve: serve it on 127.0.0.1, port 3000
npm run dev                                     # blyss serve --watch --drafts: rebuild and reload on each change
npm run check                                   # blyss check: check everything without writing
npx blyss new post "A title"                    # create a draft: a page, a post or a doc
```

Run these commands from the website root, where `blyss.config.js` lives: they call the Blyss that `npm install` put into the website. For `init`, write the package's name, `npx blyss-ssg`: outside such a website, `npx blyss` fetches an unrelated npm package named `blyss`.

The commands take these arguments:

- `blyss new <page|post|doc> "<title>"` creates a [draft](/en/books/blyss/authoring/pages-and-posts/#drafts) in the default language, with a front matter that the build accepts. It never replaces a file. `--lang <key>` chooses another language and `--slug <slug>` another file name. `--key <translationKey>` makes the draft the translation of a page in another language; without this option, a translationKey that another file has already is refused. `--book <name>` puts a doc into one of the other [books](/en/books/blyss/authoring/books/#several-books); together with `--slug index`, it starts a new book by its start page. Without this option, a doc goes into the first book. Posts are named after their date, as in `261126-a-title.md`.
- `blyss check` builds everything, the drafts included, without writing: it reports every broken file at once, then the pages that lack a `translationKey` or a translation. Next come the `#` headings in the text of a page, post or doc. The reason is that the templates already show the title as the heading. The report also names each field of a front matter that Blyss does not know, and an `order` or a `slug` that changes nothing. Last come the [options of Myst](/en/books/blyss/authoring/markdown-spice/) that Blyss ignores. `--json` prints the report for a script or an AI agent. The command ends with the exit code 1 if a build would fail.
- `blyss build --drafts` builds the [drafts](/en/books/blyss/authoring/pages-and-posts/#drafts) as well, which every other build leaves out.
- `blyss --help` lists the commands and `blyss --version` shows the version of Blyss.
- `blyss serve --hostbind <address> --port <number>` serves on another address or port.
- `blyss serve --watch` builds the website, then rebuilds it on each change of its sources and reloads the open pages. The sources are the content, the templates, the components, the widgets, the static files and `blyss.config.js`. A module that this file or the data file of a component imports counts as well. A failed build shows its message on the page. `--drafts` builds the drafts as well. `--poll` looks for changes every half second instead of waiting to be told of them; see [the server in a container](#address-and-port-of-the-server). A changed configuration applies from the next build that succeeds, also to the directories that the server watches and serves. Only the address and the port need the server to start anew.
- Any other argument ends a command with a message.

Without `blyss.config.js`, `build` and `serve` stop and recommend `init`. `serve` does not build: for a website without `public/`, it says so and answers every request with "404 Not Found". The dependency-free server answers `GET` and `HEAD` requests:

- It redirects `/` to the configured default language with HTTP 302.
- It leads a directory that is requested without its final slash, such as `/en`, to `/en/`.
- It returns the default-language 404 page for missing routes.

## Address and port of the server

`blyss serve` listens on `127.0.0.1`, so only this computer reaches it. It takes the first of these that is set:

| | Address | Port |
| --- | --- | --- |
| Command line | `--hostbind <address>` | `--port <number>` |
| Environment variable | `BLYSS_HOSTBIND` | `PORT` |
| `blyss.config.js` | `server.hostBind` | `server.fallbackPort` |
| Default | `127.0.0.1` | `3000` |

An empty environment variable counts as unset. `0.0.0.0` listens on every network, so other devices can reach the server.

In a container (such as one of Docker or Podman), `127.0.0.1` is the container itself: the host's requests then get no answer ("Empty reply from server"). Set `BLYSS_HOSTBIND=0.0.0.0` in the container and let its port mapping decide who connects; `127.0.0.1:3000:3000` in `compose.yaml` admits only the host:

```yaml
services:
  dev:
    environment:
      - BLYSS_HOSTBIND=0.0.0.0
      - BLYSS_POLL=1
    ports:
      - "127.0.0.1:3000:3000"
```

On Macos and Windows, a container of Docker or Podman runs in a virtual machine. This machine shares the folder of the website with the host. A change that an editor on the host saves there reaches the files of the container. But the container's system does not tell `blyss serve --watch` of it, so the website is not rebuilt. `BLYSS_POLL=1` (or `--poll` on the command line) makes the server look at the files every half second instead. Any value but an empty one, `0` or `false` turns polling on.

## Website structure

| Path | Holds |
| --- | --- |
| `_content/<language>/` | Markdown of `pages/`, `posts/` and `books/`, the texts of the components and fragments |
| `components/` | components, with their templates and, where needed, their scripts and stylesheets |
| `widgets/` | the modules, sources and stylesheets of [widgets](/en/books/blyss/components/#widgets) (published at `/widgets/`) |
| `templates/` | the HTML templates of the website |
| `static/` | files copied unchanged, such as images, CSS and `robots.txt` |
| `blyss.config.js` | the settings of the website |
| `public/` | the generated output, excluded from Git by the starter: never edit it by hand |

A website without `components/`, `widgets/` or `static/` has no components or no such files.

Blyss ignores the files that operating systems write into the folders they show: `.DS_Store` and `._<name>` of Macos, `Thumbs.db` and `desktop.ini` of Windows. It neither publishes them nor rebuilds the website when they change.

Every build deletes and recreates `public/`: edit the sources, not `public/`. Blyss refuses to build into the website root or a directory containing or inside a source directory. The bundled starter stays unchanged when `init` copies it; the new website is yours to edit. Continue with the [configuration](/en/books/blyss/configuration/).
