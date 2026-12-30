# Security policy

## Supported versions

Only the latest release of Blyss gets security fixes. Please update before you report.

## Reporting a vulnerability

Please don't open a public issue, discussion or pull request.
[Report it in private on Github](https://github.com/Blooniverse/Blyss/security/advisories/new) instead. Include:

- the version of Blyss and of Node.js, and your operating system
- the steps or a small website that reproduce the problem
- what an attacker gains by it

You get a first answer within 7 days. Once a fix is released, we publish an advisory (with credit to you, if you wish). Please keep the vulnerability private until then, but for no longer than 90 days after your report.

## What Blyss trusts

Blyss builds a website from files that its authors control. It trusts them:

- HTML in Markdown passes through unsanitised.
- `blyss.config.js` runs as code during the build; components and widgets run as code in the browser.

Never build a website from a source that you don't trust.

## In scope

- `blyss serve` delivers a file outside `public/`.
- `blyss init` overwrites or deletes files that existed before.
- A build without `--drafts` publishes a draft.
- Text that Blyss should escape, such as a title, ends up as HTML or script.
- The npm package or its release workflow can be tampered with.

## Out of scope

- Harmful HTML, configuration, components or widgets that the authors of a website added themselves.
- Slow or failing builds through Markdown that is malformed on purpose.
- Vulnerabilities in a dependency that Blyss doesn't expose: please report them to that project.
- The set-up of your web host, such as its HTTPS or its security headers.

## Packages

Blyss has three runtime dependencies: `highlight.js`, `marked` and `temml`. None has dependencies of its own. The server needs none of them. `myst-parser`, `markdown-it-dollarmath` and `esbuild` are optional.
