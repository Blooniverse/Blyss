<!--
Title: say what the PR does, e.g. "Add blyss init --starter and document own themes".
Branch: feat/…, fix/…, docs/…, test/… or release/…
-->

## What and why

<!-- What the PR changes and why. For a PR with several commits: one section per commit. -->

## How it was tested

<!-- Commands run and their results. A generated file that another program reads (e.g. .htaccess): how it was tested against that program (e.g. in Docker). -->

## Checklist

See [AGENTS.md](https://github.com/Blooniverse/Blyss/blob/main/AGENTS.md).

- [ ] `node --check` passes on all JavaScript files, including the starter's browser scripts
- [ ] `npm test` passes, run as a user other than root
- [ ] A changed guarantee has a test that checks it
- [ ] A changed version of a dependency in `package.json` comes with an assessment of its compatibility, as `AGENTS.md` asks
- [ ] Changes that users notice are documented in the book, EN and DE alike, and in `README.md` where it covers the subject
- [ ] `CHANGELOG.md` has an entry under the unreleased version
- [ ] `starters/lean/AGENTS.md` is updated if a command, front-matter field, directive or `blyss check` report changed
- [ ] A code-review sub-agent reviewed the diff, and its findings are fixed
- [ ] Copilot's review comments are addressed or answered
- [ ] No screenshots, unless one is essential
