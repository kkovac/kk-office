'use strict';
const { describe, test } = require('node:test'), assert = require('node:assert/strict');
const { BROWSERS, read, fileUrl, launch, open, ready, serve, download } = require('./lib');
const DAY = 864e5;

// Each test has its own browser, so a few can run at once
describe('both apps', { concurrency: 4 }, () => {
for (const name of BROWSERS) for (const app of ['sheet', 'doc']) {
  const content = app === 'doc' ? '#editor' : '#grid';
  const write = async (page, text) => {
    await page.locator(app === 'doc' ? '#editor' : '#grid tbody tr:first-child td').first().click();
    await page.keyboard.type(text);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
  };

  test(`${app}.html in ${name}: version in the comment, English also with old settings`, async t => {
    const [, comment, version] = /^<!DOCTYPE html>\n<!-- kk-office (\S+) \|[^]*?const VERSION = '([^']+)'/.exec(read(app + '.html'));
    assert.equal(comment, version, 'the comment at the top and VERSION must match');
    const browser = await launch(name, t), page = await open(await browser.newContext({ locale: 'hr-HR' }), fileUrl(app + '.html'));
    await write(page, 'KEPT');
    // older versions saved the chosen language
    await page.evaluate(db => new Promise(done => {
      const rq = indexedDB.open(db);
      rq.onsuccess = () => {
        const tx = rq.result.transaction('settings', 'readwrite');
        tx.objectStore('settings').put('hr', 'lang');
        tx.oncomplete = () => { rq.result.close(); done(); };
      };
    }), `${app}:${app}`);
    await page.reload(); await ready(page);
    assert.match(await page.textContent(content), /KEPT/);
    assert.equal(await page.getAttribute('html', 'lang'), 'en');
    assert.match(await page.textContent('#status'), /Loaded from this browser/);
    assert.equal(await page.textContent('#version'), version);
    assert.ok(await page.getAttribute('#btnTheme', 'title'));
    assert.deepEqual(page.errors, []);
  });

  test(`${app}.html in ${name}: no flash while loading`, async t => {
    const browser = await launch(name, t), context = await browser.newContext({ colorScheme: 'light' });
    // notes what is on screen in every frame, from the first one until loading is done
    await context.addInitScript(() => {
      window.frames_ = [];
      const look = () => {
        if (document.body) frames_.push({ bg: getComputedStyle(document.body).backgroundColor, empty: !document.querySelector('nav li') && getComputedStyle(document.body).visibility === 'visible' });
        requestAnimationFrame(look);
      };
      look();
      // a slow computer: the database answers late
      const open = indexedDB.open.bind(indexedDB);
      IDBFactory.prototype.open = function (...args) {
        const rq = open(...args);
        let fn;
        Object.defineProperty(rq, 'onsuccess', { set(f) { fn = f; } });
        rq.addEventListener('success', () => setTimeout(() => fn && fn(), 300));
        return rq;
      };
    });
    const page = await open(context, fileUrl(app + '.html'));
    const check = async bg => {
      await page.waitForTimeout(300);
      const seen = await page.evaluate(() => frames_);
      assert.ok(seen.length > 5);
      assert.deepEqual([...new Set(seen.map(x => x.bg))], [bg]);
      assert.ok(!seen.some(x => x.empty), 'the empty interface is never shown');
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).visibility), 'visible');
    };
    await check('rgb(240, 238, 230)');
    await page.click('#btnTheme'); await page.waitForTimeout(400);
    await page.reload(); await ready(page);
    await check('rgb(31, 30, 29)');
    assert.deepEqual(page.errors, []);
  });

  test(`${app}.html in ${name}: export reminder`, async t => {
    const browser = await launch(name, t), context = await browser.newContext({ acceptDownloads: true });
    const page = await open(context, fileUrl(app + '.html'));
    const backup = value => page.evaluate(([db, value]) => new Promise(done => {
      const rq = indexedDB.open(db);
      rq.onsuccess = () => {
        const tx = rq.result.transaction('settings', 'readwrite'), st = tx.objectStore('settings');
        const got = value ? st.put(value, 'backup') : st.get('backup');
        tx.oncomplete = () => { rq.result.close(); done(got.result); };
      };
    }), [`${app}:${app}`, value]);
    const shown = async value => { await backup(value); await page.reload(); await ready(page); await page.waitForTimeout(150); return page.isVisible('#remind'); };
    const now = Date.now();
    await write(page, 'abc');
    assert.ok((await backup()).changed >= now, 'a change is noted');
    assert.equal(await shown({ exported: 0, changed: now - 10 * DAY, snooze: 0 }), false);
    assert.equal(await shown({ exported: 0, changed: now - 15 * DAY, snooze: 0 }), true);
    await page.click('#remindNo');
    assert.equal(await page.isVisible('#remind'), false);
    assert.ok((await backup()).snooze > now + 6 * DAY);
    assert.equal(await shown({ exported: 0, changed: now - 15 * DAY, snooze: 0 }), true);
    const file = await download(page, '#remindYes', t);
    await page.waitForTimeout(150);
    assert.equal(await page.isVisible('#remind'), false);
    assert.equal(await shown({ exported: 0, changed: now - 15 * DAY, snooze: 0 }), true);
    await page.setInputFiles('#fileInput', file); await page.click('#askYes'); await page.waitForTimeout(300);
    assert.equal(await page.isVisible('#remind'), false, 'importing a file counts as a backup');
    assert.deepEqual(page.errors, []);
  });

  for (const from of ['disk', 'web']) test(`${app}.html in ${name}: second tab, opened from ${from}`, async t => {
    const browser = await launch(name, t), context = await browser.newContext(), base = from === 'web' ? await serve(t) : '';
    const tab = async a => { const p = await open(context, base ? `${base}/${a}.html` : fileUrl(a + '.html')); await p.waitForTimeout(450); return p; };
    const warned = p => p.isVisible('#twice');
    const first = await tab(app);
    await tab(app === 'doc' ? 'sheet' : 'doc');
    assert.equal(await warned(first), false, 'the other app does not count');
    const second = await tab(app);
    assert.ok(await warned(first) && await warned(second));
    await first.bringToFront(); await write(first, 'FROM FIRST');
    await second.click('#twiceLoad'); await second.waitForTimeout(700);
    assert.match(await second.textContent(content), /FROM FIRST/);
    await second.close({ runBeforeUnload: true }); await first.waitForTimeout(400);
    assert.equal(await warned(first), false);
  });

  test(`${app}.html in ${name}: new version`, async t => {
    let version = '';
    const base = await serve(t, html => version ? html.replace(/const VERSION = '[^']+'/, `const VERSION = '${version}'`) : html);
    const browser = await launch(name, t), page = await open(browser, `${base}/${app}.html`);
    version = '2099-01-01.1';
    await write(page, 'NOT LOST');
    await page.waitForSelector('#fresh:not([hidden])');
    await page.click('#freshLoad'); await page.waitForTimeout(700);
    assert.equal(await page.textContent('#version'), version);
    assert.match(await page.textContent(content), /NOT LOST/);
    await page.waitForTimeout(3300);
    assert.equal(await page.isVisible('#fresh'), false);
  });

  test(`${app}.html in ${name}: loading the example`, async t => {
    const base = await serve(t), browser = await launch(name, t), context = await browser.newContext({ colorScheme: 'light' });
    const page = await open(context, `${base}/${app}.html`), items = () => page.locator('nav li').count();
    const offered = () => page.isVisible('#btnDemo');
    assert.ok(await offered());
    await write(page, 'abc');
    assert.equal(await offered(), false, 'not offered once there is data');
    while (await page.isEnabled('#btnUndo')) await page.click('#btnUndo');
    assert.ok(await offered());
    if (app === 'sheet') {   // formatting stays after the cells are cleared
      await write(page, 'abc');
      await page.keyboard.press('ArrowUp'); await page.keyboard.press('Control+b');
      await page.keyboard.press('Delete');
      assert.ok(await offered(), 'formatting alone is not data');
    }
    await context.route('**/*-example-en.json', r => r.abort());
    await page.click('#btnDemo');
    await page.waitForSelector('#ask[open]');
    assert.equal(await page.textContent('#askTitle'), 'The example was not loaded');
    await page.keyboard.press('Escape');
    await context.unroute('**/*-example-en.json');
    await page.click('#btnDemo');
    await page.waitForFunction(() => document.querySelectorAll('nav li').length > 1);
    assert.equal(await offered(), false);
    assert.equal(await page.getAttribute('html', 'data-theme'), 'light', 'the theme stays');
    const count = await items();
    await page.waitForTimeout(300); await page.reload(); await ready(page);
    assert.equal(await items(), count, 'the example is saved');
    assert.equal(await offered(), false);
    assert.deepEqual(page.errors, []);
  });

  test(`${app}.html in ${name}: from disk it requests nothing`, async t => {
    const browser = await launch(name, t), context = await browser.newContext(), asked = [];
    context.on('request', r => { if (/^https?:/.test(r.url())) asked.push(r.url()); });
    const page = await open(context, fileUrl(app + '.html'));
    await page.waitForTimeout(3300);
    assert.deepEqual(asked, []);
    assert.equal(await page.isVisible('#btnDemo'), false);
  });
}
});
