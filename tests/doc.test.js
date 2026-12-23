'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict'), path = require('path'), fs = require('fs');
const { ROOT, BROWSERS, read, launch, open, ready, docWithInternals, download } = require('./lib');

for (const name of BROWSERS) test(`doc.html in ${name}`, async t => {
  const browser = await launch(name, t), url = docWithInternals(t);
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1400, height: 900 } });
  const page = await open(context, url);
  const key = k => page.keyboard.press(k), type = s => page.keyboard.type(s), cmd = c => page.click(`[data-c="${c}"]`);
  // the empty paragraph the editor keeps at the end is not part of the content
  const html = () => page.evaluate(() => t.html.replace(/<p><br><\/p>$/, ''));
  const md = () => page.evaluate(() => t.toMd(t.html));
  const is = async expected => assert.equal(await html(), expected);
  const fresh = async () => { await page.click('#btnNew'); await page.click('#editor'); };
  const step = (title, fn) => t.test(title, async s => { await fresh(); await fn(s); });

  await step('typing, headings, bold and nested lists, with undo and redo', async () => {
    await type('# Title'); await key('Enter');
    await type('plain '); await key('Control+b'); await type('bold'); await key('Control+b'); await type(' end'); await key('Enter');
    await type('- a'); await key('Enter'); await type('b'); await key('Tab'); await key('Enter'); await type('c'); await key('Shift+Tab');
    await key('Enter'); await key('Enter'); await type('out');
    const all = '<h1>Title</h1><p>plain <b>bold</b> end</p><ul><li>a<ul><li>b</li></ul></li><li>c</li></ul><p>out</p>';
    await is(all);
    for (let i = 0; i < 30; i++) await key('Control+z');
    await is('');
    for (let i = 0; i < 30; i++) await key('Control+y');
    await is(all);
    await type('!');
    await is(all.replace('out', 'out!'));
  });

  await step('undo brings back a typed mark', async () => { await type('# '); await key('Control+z'); await is('<p># </p>'); });

  await step('tasks', async () => {
    await type('[] one'); await key('Enter'); await type('two'); await key('Control+Enter');
    await is('<ul><li data-done="0">one</li><li data-done="1">two</li></ul>');
    const box = await page.locator('#editor li').first().boundingBox();
    await page.mouse.click(box.x - 15, box.y + 12);
    await key('Enter'); await type('new');
    await is('<ul><li data-done="1">one</li><li data-done="1">two</li><li data-done="0">new</li></ul>');
  });

  await step('changing the type of several paragraphs', async () => {
    await type('a'); await key('Enter'); await type('b'); await key('Control+a');
    const each = tag => `<${tag}>a</${tag}><${tag}>b</${tag}>`;
    for (const [c, tag] of [['ul', 'ul'], ['ol', 'ol']]) { await cmd(c); await is(`<${tag}>${each('li')}</${tag}>`); }
    await cmd('ol'); await is(each('p'));
    for (const [v, expected] of [['h2', each('h2')], ['pre', '<pre>a\nb</pre>'], ['p', each('p')], ['quote', `<blockquote>${each('p')}</blockquote>`], ['p', each('p')]]) {
      await page.selectOption('#fBlock', v);
      await is(expected);
    }
    for (const [c, tag] of [['bold', 'b'], ['italic', 'i'], ['strike', 's'], ['code', 'code']]) {
      await cmd(c); await is(`<p><${tag}>a</${tag}></p><p><${tag}>b</${tag}></p>`);
      await cmd('clear'); await is(each('p'));
    }
    await key('Control+a'); await key('Delete'); await is('');
  });

  await step('links', async () => {
    await type('x'); await key('Control+a'); await key('Control+k');
    await page.fill('#linkUrl', 'javascript:alert(1)'); await page.click('#linkOk');
    assert.ok(await page.isVisible('#linkErr'));
    await page.fill('#linkUrl', 'example.com'); await page.click('#linkOk');
    await is('<p><a href="https://example.com">x</a></p>');
  });

  await step('tables', async () => {
    await cmd('table');
    for (const c of 'abcdefghi') { await type(c); await key('Tab'); }
    await type('j');
    const table = '| a | b | c |\n| --- | --- | --- |\n| d | e | f |\n| g | h | i |\n| j |  |  |\n';
    assert.equal(await md(), table);
    await cmd('col+'); await type('N'); await cmd('row+'); await type('M'); await cmd('col-'); await cmd('row-');
    assert.equal(await md(), table);
    await cmd('table-'); await is('');
  });

  await step('code block, line, quote and inline code', async () => {
    await type('```sql'); await key('Enter'); await type('x'); await key('Enter'); await key('Enter'); await type(' y');
    for (let i = 0; i < 3; i++) await key('Enter');
    await type('---'); await key('Enter'); await type('> q'); await key('Enter'); await key('Enter'); await type('k `code` z `q`.');
    await is('<pre data-lang="sql">x\n\n y</pre><hr><blockquote><p>q</p></blockquote><p>k <code>code</code> z <code>q</code>.</p>');
  });

  await step('Enter and Backspace', async () => {
    await type('## abcd'); await key('ArrowLeft'); await key('ArrowLeft'); await key('Enter'); await type('X');
    await is('<h2>ab</h2><h2>Xcd</h2>');
    await key('Home'); await key('Backspace'); await is('<h2>ab</h2><p>Xcd</p>');
    await key('Backspace'); await type('1'); await is('<h2>ab1Xcd</h2>');
  });
  await step('Shift+Enter', async () => { await type('a'); await key('Shift+Enter'); await type('b'); await is('<p>a<br>b</p>'); });

  await step('copy and paste within the editor', async () => {
    await page.setInputFiles('#fileInput', path.join(ROOT, 'doc-example-hr.md'));
    await page.waitForFunction(() => title.textContent === 'doc-example-hr');
    const all = await html();
    await page.click('#editor h1'); await key('Control+a'); await key('Control+c');
    await fresh(); await key('Control+v'); await page.waitForTimeout(200);
    await is(all);
  });
  await step('paste from a web page', async () => {
    const web = await context.newPage();
    await web.setContent('<h2>N</h2><p style="color:red">a <b>b</b> <a href="https://x.hr/">l</a></p><ol><li>1<ul><li>2</li></ul></li></ol>');
    await web.keyboard.press('Control+a'); await web.keyboard.press('Control+c'); await web.close();
    await page.bringToFront(); await page.click('#editor'); await key('Control+v'); await page.waitForTimeout(200);
    await is('<h2>N</h2><p>a <b>b</b> <a href="https://x.hr/">l</a></p><ol><li>1<ul><li>2</li></ul></li></ol>');
  });

  await step('Markdown and JSON files', async s => {
    await page.setInputFiles('#fileInput', path.join(ROOT, 'doc-example-en.md'));
    await page.waitForFunction(() => title.textContent === 'doc-example-en');
    assert.equal(fs.readFileSync(await download(page, '#btnMd', s), 'utf8'), read('doc-example-en.md'));
    const all = () => page.evaluate(() => JSON.stringify(t.docs.map(d => [d.name, d.html])));
    const json = await download(page, '#btnExport', s), before = await all();
    await page.setInputFiles('#fileInput', path.join(ROOT, 'sheet-example-en.json'));
    await page.waitForSelector('#ask[open]');
    assert.match(await page.textContent('#askText'), /sheet\.html/);
    await page.click('#askNo');
    await fresh(); await type('extra');
    await page.setInputFiles('#fileInput', json); await page.click('#askYes'); await page.waitForTimeout(200);
    assert.equal(await all(), before);
    await key('Control+z');
    assert.match(await all(), /extra/);
  });

  await step('names, saving and deleting', async () => {
    await page.click('#title'); await type('My name'); await key('Enter'); await type('saved text');
    assert.equal(await page.textContent('#docList li.on .open'), 'My name');
    await page.waitForTimeout(700); await page.reload(); await ready(page);
    await is('<p>saved text</p>');
    const count = () => page.evaluate(() => t.docs.length), n = await count();
    await page.click('#docList li.on .del'); await page.click('#askYes'); await page.waitForTimeout(200);
    assert.equal(await count(), n - 1);
    await key('Control+z');
    assert.equal(await count(), n);
    await is('<p>saved text</p>');
  });

  assert.deepEqual(page.errors, []);
});
