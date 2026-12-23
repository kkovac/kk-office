'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { ROOT, BROWSERS, read, launch, open, docWithInternals } = require('./lib');
const raw = s => `<span data-md="">${s}</span>`;

// Markdown -> document
const READ = [
  ['**a***b*', '<p><b>a</b><i>b</i></p>'],
  ['***x***', '<p><b><i>x</i></b></p>'],
  ['snake_case_x and 2 * 3 * 4', '<p>snake_case_x and 2 * 3 * 4</p>'],
  ['a\n===\nb\n---\n', '<h1>a</h1><h2>b</h2>'],
  ['a  \nb\\\nc\nd', '<p>a<br>b<br>c d</p>'],
  ['- a\n\n- b\n\n  c\n- d', '<ul><li>a</li><li>b<p>c</p></li><li>d</li></ul>'],
  ['1. a\n   - b\n     - c\n2. d', '<ol><li>a<ul><li>b<ul><li>c</li></ul></li></ul></li><li>d</li></ol>'],
  ['5) a', '<ol start="5"><li>a</li></ol>'],
  ['- [ ] a\n- [x] b\n- c', '<ul><li data-done="0">a</li><li data-done="1">b</li><li>c</li></ul>'],
  ['> a\n> - b\n\n> c', '<blockquote><p>a</p><ul><li>b</li></ul></blockquote><blockquote><p>c</p></blockquote>'],
  ['|a|b|\n|-|-|\n|x\\|y|', '<table><tbody><tr><th>a</th><th>b</th></tr><tr><td>x|y</td><td><br></td></tr></tbody></table>'],
  ['|a|\n|:-:|\n|b|', '<table><tbody><tr><th data-al="c">a</th></tr><tr><td data-al="c">b</td></tr></tbody></table>'],
  ['~~~js\na\n\nb\n~~~', '<pre data-lang="js">a\n\nb</pre>'],
  ['see https://a.hr/x_y.', '<p>see <a href="https://a.hr/x_y">https://a.hr/x_y</a>.</p>'],
  ['&copy; &amp;lt;', '<p>© &amp;lt;</p>'],
  ['[L](LICENSE)', '<p><a href="LICENSE">L</a></p>'],
  ['[a][1]\n\n[1]: x.md "T"', '<p><a href="x.md" title="T">a</a></p>'],
  // kept as source
  ['![s](x.png)', `<p>${raw('![s](x.png)')}</p>`],
  ['[![b](b.svg)](https://ci.x/)', `<p><a href="https://ci.x/">${raw('![b](b.svg)')}</a></p>`],
  ['<b>x</b>', `<p>${raw('&lt;b&gt;')}x${raw('&lt;/b&gt;')}</p>`],
  ['[a](javascript:alert(1))', `<p>${raw('[a](javascript:alert(1))')}</p>`],
  ['---\nt: 1\n---\n# x', '<pre data-md="meta">---\nt: 1\n---</pre><h1>x</h1>'],
  ['<div>\n<b>x</b>\n</div>\n\ny', '<pre data-md="html">&lt;div&gt;\n&lt;b&gt;x&lt;/b&gt;\n&lt;/div&gt;</pre><p>y</p>'],
  ['a[^1]\n\n[^1]: n', `<p>a${raw('[^1]')}</p><pre data-md="ref">[^1]: n</pre>`],
];

// document -> Markdown -> the same document
const ROUND_TRIP = [
  '<p># a</p>', '<p>- a</p>', '<p>1. a</p>', '<p>&gt; a</p>', '<p>x<br>---</p>', '<p>x<br># y<br>- z</p>', '<p>a | b<br>--- | ---</p>',
  '<p>a*b*c _d_ ~~e~~ `f` [g](h) \\ \\* &lt;b&gt; &amp;amp; ![i](j) !</p>',
  '<p>pre<b>fix</b>ed <b>a:</b>b c<b>:d</b> e<i>f</i>g <s>x.</s>y \\a<b>[</b></p>',
  '<p><b>a</b><i>b</i><s>c</s><code>d</code></p>', '<p><b>a <i>b</i></b> <i>c</i></p>',
  '<p><a href="https://x.y/a_(b)*c"><b>bo</b>ld]</a>!<a href="https://q.w/">z</a></p>', '<p><code>` a``b </code></p>',
  '<p><a href="mailto:a@b.hr">a@b.hr</a></p>', '<h2>a #</h2>', '<h3>a<br>b</h3>',
  '<ul><li>a</li></ul><ul><li>b</li></ul><ul><li>c</li></ul>', '<ol><li>a</li></ol><ol><li>b</li></ol>',
  '<ul><li><br><ul><li>a</li></ul></li><li><br></li><li>x</li></ul>', '<ul><li>a<ol start="3"><li>b</li></ol></li></ul>',
  '<ol><li>a<pre>x\n\n  - y</pre><p>z</p><table><tbody><tr><th>q</th></tr></tbody></table></li><li>b</li></ol>',
  '<pre>```\n\na\n</pre>', '<pre data-lang="c++">\n\n  x</pre>',
  '<table><tbody><tr><th>a|b</th><th><code>c|d</code></th></tr><tr><td>\\|</td><td>x<br>y</td></tr></tbody></table>',
  '<blockquote><h1>a</h1><blockquote><p>b</p></blockquote></blockquote><blockquote><p>c</p></blockquote>',
  '<ul><li data-done="1">[ ] a</li><li data-done="0"><br></li></ul>', '<p>Čž<b>š!</b>đ</p>', '<p>end\\</p>',
];

for (const name of BROWSERS) test(`Markdown in ${name}`, async t => {
  const browser = await launch(name, t), page = await open(browser, docWithInternals(t));
  const fromMd = s => page.evaluate(s => window.t.fromMd(s), s);

  await t.test('reading', async () => { for (const [s, html] of READ) assert.equal(await fromMd(s), html, s); });

  await t.test('writing and reading back', async () => {
    for (const s of ROUND_TRIP) {
      const [html, md, back] = await page.evaluate(s => { const h = window.t.clean(window.t.parseHtml(s)), m = window.t.toMd(h); return [h, m, window.t.fromMd(m)]; }, s);
      assert.equal(back, html, md);
    }
    for (const f of ['doc-example-en.md', 'doc-example-hr.md']) assert.equal(await page.evaluate(s => window.t.toMd(window.t.fromMd(s)), read(f)), read(f));
  });

  await t.test('random documents keep their text and settle after one round trip', async () => {
    const bad = await page.evaluate(() => {
      let seed = 7;
      const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n, { clean, parseHtml, toMd, fromMd } = window.t;
      const chars = [...'abč *_~`[]()!\\<>&#-.1:|'];
      const text = () => Array.from({ length: rnd(5) + 1 }, () => chars[rnd(chars.length)]).join('').replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const inline = () => Array.from({ length: rnd(5) + 1 }, () => [x => x, x => x, x => `<b>${x}</b>`, x => `<i>${x}</i>`, x => `<s>${x}</s>`, x => `<b><i>${x}</i></b>`, x => `<code>${x}</code>`][rnd(7)](text())).join('');
      const block = deep => [
        () => `<p>${inline()}</p>`, () => `<p>${inline()}</p>`, () => `<h2>${inline()}</h2>`, () => `<pre>x${text()}</pre>`,
        () => `<blockquote>${block(true)}${block(true)}</blockquote>`, () => `<ul><li>a${inline()}<ol><li>${inline()}</li></ol></li><li>${inline()}</li></ul>`,
        () => `<table><tr><th>${inline()}</th><th>b</th></tr><tr><td>${inline()}</td><td>${inline()}</td></tr></table>`,
      ][rnd(deep ? 4 : 7)]();
      const plain = h => parseHtml(h).textContent.replace(/\s+/g, ''), out = [];
      for (let i = 0; i < 5000; i++) {
        const html = clean(parseHtml(block() + block())), md = toMd(html), back = fromMd(md);
        if (toMd(back) !== md || plain(back) !== plain(html)) out.push([html, md, toMd(back)]);
      }
      return out.slice(0, 3);
    });
    assert.deepEqual(bad, []);
  });

  await t.test('unsafe content is removed', async () => {
    const evil = '<p onclick="x()">a<script>x()</script><img src=x onerror="window.pwned=1"><a href="javascript:alert(1)">b</a><a href=" java\nscript:x">c</a><iframe src=x></iframe><svg onload="window.pwned=1"></svg><a href="https://ok.hr/&quot;onx=" style="color:red">d</a></p><style>*{}</style>';
    for (const outside of [true, false]) assert.equal(await page.evaluate(([s, o]) => window.t.clean(window.t.parseHtml(s), o), [evil, outside]), '<p>abc<a href="https://ok.hr/&quot;onx=">d</a></p>');
    assert.equal(await page.evaluate(() => window.pwned), undefined);
  });

  await t.test('Word and Google Docs', async () => {
    const paste = s => page.evaluate(s => window.t.clean(window.t.wordLists(window.t.parseHtml(s)), true), s);
    assert.equal(await paste(`<p class=MsoNormal><b><span style='font-size:12pt'>T</span></b><o:p></o:p></p>
<p class=MsoListParagraphCxSpFirst style='mso-list:l0 level1 lfo1'><![if !supportLists]><span style='mso-list:Ignore'>·<span>&nbsp;&nbsp;</span></span><![endif]>one\n two</p>
<p class=MsoListParagraphCxSpLast style='mso-list:l0 level2 lfo1'><span style='mso-list:Ignore'>1.<span>&nbsp;</span></span>sub</p><p>end</p>`), '<p><b>T</b></p><ul><li>one two<ol><li>sub</li></ol></li></ul><p>end</p>');
    assert.equal(await paste('<b style="font-weight:normal" id="docs-internal-guid-1"><h1><span style="font-weight:700">N</span></h1><p><span style="font-style:italic">k</span> <span style="font-weight:700">b</span></p></b>'), '<h1>N</h1><p><i>k</i> <b>b</b></p>');
  });

  // An independent renderer must show the same page before and after opening and saving
  await t.test('real README files look the same after a round trip', async () => {
    const MarkdownIt = require('markdown-it'), render = new MarkdownIt({ html: true, linkify: true });
    const modules = path.join(__dirname, 'node_modules');
    const files = [ROOT, __dirname, ...fs.readdirSync(modules).map(d => path.join(modules, d))]
      .flatMap(d => fs.statSync(d).isDirectory() ? fs.readdirSync(d).filter(f => /^readme\.md$/i.test(f)).map(f => path.join(d, f)) : []);
    assert.ok(files.length > 5);
    for (const f of files) {
      const before = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
      const [after, again] = await page.evaluate(s => { const m = window.t.toMd(window.t.fromMd(s)); return [m, window.t.toMd(window.t.fromMd(m))]; }, before);
      assert.equal(again, after, f);
      const [a, b] = await page.evaluate(pages => pages.map(html => {
        // letters with their marks, and tags with their attributes; whitespace and <p> don't matter
        const out = [], NAMES = { STRONG: 'b', B: 'b', EM: 'i', I: 'i', S: 's', DEL: 's', CODE: 'c' };
        (function walk(node, marks) {
          for (const n of node.childNodes) {
            if (n.nodeType === 3) { for (const w of n.data.split(/\s+/)) if (w) out.push(w.split('').map(c => c + marks).join('')); } else if (n.nodeType === 1) {
              const own = NAMES[n.tagName] || (n.tagName === 'A' ? `(${n.getAttribute('href')} ${n.title})` : '');
              if (!own && n.tagName !== 'P') out.push(`<${n.tagName} ${[...n.attributes].map(x => x.name + '=' + x.value).join(' ')}>`);
              walk(n, own ? [...new Set([...marks.split('\u0001').filter(Boolean), own])].sort().join('\u0001') : marks);
            }
          }
        })(new DOMParser().parseFromString(html, 'text/html').body, '');
        return out.join('');
      }), [render.render(before), render.render(after)]);
      if (a !== b) { let i = 0; while (a[i] === b[i]) i++; assert.fail(`${f}\n before: ${a.slice(Math.max(0, i - 80), i + 80)}\n after:  ${b.slice(Math.max(0, i - 80), i + 80)}`); }
    }
  });
  assert.deepEqual(page.errors, []);
});
