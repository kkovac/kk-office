# Tests

These run both apps in real browsers, Chromium and Firefox. You need Node.js 20 or newer. Only the tests have dependencies, the apps don't.

```bash
cd tests
npm install
npm run setup   # downloads the browsers, only needed once
npm test
```

To run one file or one browser:

```bash
node --test doc.test.js
BROWSER=firefox npm test
```

| File | What it checks |
| --- | --- |
| `doc.test.js` | typing, shortcuts, lists, tables, undo, pasting, import and export in `doc.html` |
| `markdown.test.js` | Markdown reading and writing, unsafe content, random input, real README files |
| `sheet.test.js` | formulas, undo, saving, import and export in `sheet.html` |
| `shared.test.js` | features both apps share: loading, example, export reminder, second-tab warning, version check |

The tests use temporary browser profiles, so they never touch your own data.
