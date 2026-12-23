# kk-office

Two independent browser apps, each a single HTML file with no dependencies and no build step:

- `sheet.html`: spreadsheet
- `doc.html`: visual document editor with Markdown import and export

`sheet-example-*` and `doc-example-*` are sample files for users. `docs/` holds the README screenshots.

## Rules

- **Keep each app in one self-contained file.** No libraries, CDN links, external fonts or build tools. It must work when opened from disk (`file://`) and in both Chromium and Firefox.
- **User data never leaves the browser.** The online version makes only two network requests, both to its own site: it fetches its own address to look for a new version, and it fetches the example (`*-example-en.json`) when the user clicks the button for it. A file opened from disk makes no requests.
- **Bump `VERSION` in every app file you change** (`YYYY-MM-DD.N`), before committing. Open tabs compare it with the published file to announce a new version.
- **Shared code is duplicated on purpose**: saving, undo, dialogs, language, theme, export reminder, second-tab warning, version check. When you change one of these in one app, make the same change in the other.
- **Don't break existing data.** Users have data in IndexedDB (`sheet:<file name>`, `doc:<file name>`) and in exported JSON. Old records and old exports must still load.

## Interface text

- The interface is in Croatian and English. The Croatian text is the key: add every new string to the `EN` object and use `T('…')` in code. Static HTML text is translated automatically when its exact text is in `EN`.
- Help is written in the HTML in both languages (`.hr` and `.en`). Update both.
- Use plain words. Export is "spremi u datoteku na svoj disk", not "preuzmi". Say "preglednik", not "baza".
- Code comments are in Croatian. The README and commit messages are in English only.

## doc.html

- Everything that enters a document (paste, Markdown, JSON) must go through `clean()`, which rebuilds it from allowed elements. Never put outside HTML into the page directly.
- The editor offers only what Markdown can store. Markdown it can't display (images, HTML, YAML front matter, footnotes) is kept as source in `data-md` elements and written back unchanged.
- `toMd(fromMd(text))` must keep the meaning of the document, and a second round trip must not change it further.
- Editing commands go through `run()`, which handles undo, the cursor and saving.

## Checking changes

Run the browser tests once before committing a change to `sheet.html` or `doc.html` (about half a minute, Chromium and Firefox). Changes to the README, examples or screenshots don't need them. While working, run only the file you need, for example `node --test doc.test.js`.

```bash
cd tests
npm install && npm run setup   # first time only
npm test
```

Add a test when you fix a bug that could come back or add a feature that could break unnoticed. Small text and style changes don't need one. `tests/lib.js` has the helpers. Only the tests may have dependencies. Look at visual changes yourself, in both themes, both languages and a narrow window.

## Publishing

Work directly on `main`. Commit and push only when asked. Every push to `main` also updates the public site, https://kkovac.github.io/kk-office/, within a few minutes.
