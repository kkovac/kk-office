'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { pathToFileURL } = require('url');
const playwright = require('playwright');

const ROOT = path.join(__dirname, '..');
const BROWSERS = process.env.BROWSER ? [process.env.BROWSER] : ['chromium', 'firefox'];
// Git on Windows checks files out with CRLF; the tests compare with LF
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const fileUrl = f => pathToFileURL(path.join(ROOT, f)).href;

// Each group gets its own browser: parallel windows of one browser compete for the keyboard
async function launch(name, t) {
  const browser = await playwright[name].launch();
  t.after(() => browser.close());
  // The tests expect the Croatian interface unless they ask for another language
  for (const fn of ['newContext', 'newPage']) {
    const original = browser[fn].bind(browser);
    browser[fn] = options => original({ locale: 'hr-HR', ...options });
  }
  return browser;
}

async function open(context, url) {
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  await page.goto(url);
  await ready(page);
  return page;
}
const ready = page => page.waitForFunction(() => !document.body.inert && document.querySelector('nav li'));

function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kk-office-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// A copy of doc.html that exposes its inner functions as window.t
function docWithInternals(t) {
  const end = /  start\(\);\n\}\)\(\);/, html = read('doc.html');
  if (!end.test(html)) throw new Error('The end of the script in doc.html has changed, update docWithInternals()');
  const file = path.join(tempDir(t), 'doc.html');
  fs.writeFileSync(file, html.replace(end, `
  window.t = { fromMd, toMd, clean, parseHtml, wordLists, get html() { flush(); return state.html; }, get docs() { return docs; } };
  start();
})();`));
  return pathToFileURL(file).href;
}

// Serves the two apps and their examples; edit(html) can change what is served
async function serve(t, edit = x => x) {
  const server = http.createServer((req, res) => {
    if (/^\/(sheet|doc)-example-en\.json$/.test(req.url)) { res.writeHead(200, { 'content-type': 'application/json' }).end(read(req.url.slice(1))); return; }
    const m = /^\/(sheet|doc)\.html$/.exec(req.url);
    if (!m) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'max-age=600' }).end(edit(read(m[1] + '.html')));
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  t.after(() => { server.closeAllConnections(); server.close(); });
  return `http://127.0.0.1:${server.address().port}`;
}

async function download(page, button, t) {
  const [d] = await Promise.all([page.waitForEvent('download'), page.click(button)]);
  const file = path.join(tempDir(t), d.suggestedFilename());
  await d.saveAs(file);
  return file;
}

module.exports = { ROOT, BROWSERS, read, fileUrl, launch, open, ready, tempDir, docWithInternals, serve, download };
