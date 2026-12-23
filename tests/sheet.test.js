'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict'), path = require('path'), fs = require('fs');
const { ROOT, BROWSERS, fileUrl, launch, open, ready, download } = require('./lib');

for (const name of BROWSERS) test(`sheet.html in ${name}`, async t => {
  const browser = await launch(name, t);
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1400, height: 900 } });
  const page = await open(context, fileUrl('sheet.html'));
  const cell = id => page.locator('#grid tbody tr').nth(+id.slice(1) - 1).locator('td').nth(id.charCodeAt(0) - 65);
  const text = async id => (await cell(id).textContent()).trim();
  const put = async (id, value) => { await cell(id).click(); await page.keyboard.type(value); await page.keyboard.press('Enter'); };

  await t.test('formulas follow their cells', async () => {
    await put('A1', '2'); await put('A2', '3'); await put('B1', '=SUM(A1:A2)*2'); await put('B2', '=IF(B1>5;"yes";"no")');
    assert.equal(await text('B1'), '10');
    assert.equal(await text('B2'), 'yes');
    await put('A2', '0');
    assert.equal(await text('B1'), '4');
    assert.equal(await text('B2'), 'no');
  });
  await t.test('undo and redo', async () => {
    await page.click('#btnUndo'); assert.equal(await text('B1'), '10');
    await page.click('#btnRedo'); assert.equal(await text('B1'), '4');
  });
  await t.test('data is there after a reload', async () => {
    await page.waitForTimeout(400); await page.reload(); await ready(page);
    assert.equal(await text('B1'), '4');
  });
  await t.test('references to another sheet', async () => {
    await page.click('#btnNew'); await put('A1', '=Sheet1!A1+1');
    assert.equal(await text('A1'), '3');
  });
  await t.test('the example survives import and export', async s => {
    const file = path.join(ROOT, 'sheet-example-en.json'), sheets = f => JSON.parse(fs.readFileSync(f, 'utf8')).sheets;
    await page.setInputFiles('#fileInput', file); await page.click('#askYes'); await page.waitForTimeout(300);
    assert.equal(await page.locator('#sheetList li').count(), sheets(file).length);
    assert.equal(await page.locator('#grid td').filter({ hasText: /^#(REF|NAME|VALUE|DIV|N\/A)/ }).count(), 0);
    assert.deepEqual(sheets(await download(page, '#btnExport', s)), sheets(file));
  });
  assert.deepEqual(page.errors, []);
});
