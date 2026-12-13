const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Run the userscript modules with a controlled Tampermonkey transport.
function client(transport) {
  const modules = new Map();
  function load(file) {
    if (modules.has(file)) return modules.get(file).exports;
    const module = { exports: {} };
    modules.set(file, module);
    const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    });
    const execute = vm.runInNewContext(`(function(require, module, exports) { ${outputText}\n})`, {
      GM_xmlhttpRequest: transport,
    });
    execute((name) => load(path.resolve(path.dirname(file), name + '.ts')), module, module.exports);
    return module.exports;
  }
  return load(path.resolve(__dirname, '../src/modules/hitokoto-data.ts'));
}
const quote = (id, text, author) => ({ id, entryId: 'CB-A1', text, author });
const feed = { version: 1, quotes: [quote('CB-A1:1', '不开了，加油卡', 'CandyBar'), quote('CB-A1:2', '我不是 250', 'Kevin114514')] };
const respond = (request, data, status = 200) => request.onload({ status, responseText: JSON.stringify(data) });

test('CandyBar caches the pool, attributes each message and avoids immediate repeats', async () => {
  let requests = 0;
  const { fetchQuote } = client((request) => {
    requests++;
    assert.equal(request.url, 'https://eletary.github.io/candybar/quotes.json');
    assert.equal(request.anonymous, true);
    assert.equal(request.timeout, 10000);
    respond(request, feed);
  });
  const first = await fetchQuote('candybar');
  const next = await fetchQuote('candybar', first.id);
  assert.notEqual(first.id, next.id);
  const original = feed.quotes.find((item) => item.id === next.id);
  assert.equal(next.text, original.text);
  assert.equal(next.author, original.author);
  assert.equal(next.url, 'https://eletary.github.io/candybar/#/entry/CB-A1');
  assert.equal(requests, 1);
});

test('single-message feeds remain usable and quote text stays literal', async () => {
  const text = '<img src=x onerror=alert(1)>\n第二句';
  const { fetchQuote } = client((request) => respond(request, { version: 1, quotes: [quote('CB-A1', text, '作者')] }));
  const first = await fetchQuote('candybar');
  assert.equal((await fetchQuote('candybar', first.id)).text, text);
});

test('malformed or empty feeds reject, then allow retry with a fresh response', async () => {
  for (const invalid of [null, { version: 2, quotes: feed.quotes }, { version: 1, quotes: [] },
    { version: 1, quotes: [{ ...feed.quotes[0], entryId: 'javascript:alert(1)' }] }]) {
    let attempts = 0;
    const { fetchQuote } = client((request) => respond(request, attempts++ === 0 ? invalid : feed));
    await assert.rejects(fetchQuote('candybar'));
    assert.ok((await fetchQuote('candybar')).text);
    assert.equal(attempts, 2);
  }
});

test('HTTP errors and transport timeouts reject instead of rendering responses', async () => {
  const unavailable = client((request) => respond(request, feed, 503));
  await assert.rejects(unavailable.fetchQuote('candybar'), /503/);
  const timeout = client((request) => request.ontimeout());
  await assert.rejects(timeout.fetchQuote('candybar'), /timed out/);
});

test('Hitokoto uses the speaker when present and falls back to its source title', async () => {
  let calls = 0;
  const { fetchQuote } = client((request) => {
    assert.equal(request.url, 'https://v1.hitokoto.cn/?c=a');
    respond(request, { id: 1, hitokoto: '一句话', from: '作品', from_who: calls++ ? null : '作者' });
  });
  assert.equal((await fetchQuote('hitokoto')).author, '作者');
  assert.equal((await fetchQuote('hitokoto')).author, '作品');
});
