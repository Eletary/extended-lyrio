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
      CANDYBAR_API_URL: 'https://example.org/api/random',
    });
    execute((name) => load(path.resolve(path.dirname(file), name + '.ts')), module, module.exports);
    return module.exports;
  }
  return load(path.resolve(__dirname, '../src/modules/hitokoto-data.ts'));
}
const first = { id: 'CB-A1:1', text: '不开了，加油卡', author: 'CandyBar' };
const next = { id: 'CB-A1:2', text: '我不是 250', author: 'Kevin114514' };
const respond = (request, data, status = 200) => request.onload({ status, responseText: JSON.stringify(data) });

test('CandyBar requests one quote per draw and encodes the previous message ID', async () => {
  const urls = [];
  const { fetchQuote } = client((request) => {
    urls.push(request.url);
    assert.equal(request.anonymous, true);
    assert.equal(request.timeout, 10000);
    respond(request, urls.length === 1 ? first : next);
  });
  const initial = await fetchQuote('candybar');
  const refreshed = await fetchQuote('candybar', initial.id);
  assert.deepEqual(urls, ['https://example.org/api/random', 'https://example.org/api/random?exclude=CB-A1%3A1']);
  assert.equal(refreshed.id, next.id);
  assert.equal(refreshed.text, next.text);
  assert.equal(refreshed.author, next.author);
});

test('single-message responses remain usable and quote text stays literal', async () => {
  const text = '<img src=x onerror=alert(1)>\n第二句';
  const { fetchQuote } = client((request) => respond(request, { ...first, text }));
  assert.equal((await fetchQuote('candybar', first.id)).text, text);
});

test('malformed responses and full feeds reject, then allow retry', async () => {
  for (const invalid of [null, { version: 1, quotes: [first] }, { ...first, author: ' ' },
    { ...first, text: '' }, { ...first, id: 1 }]) {
    let attempts = 0;
    const { fetchQuote } = client((request) => respond(request, attempts++ === 0 ? invalid : first));
    await assert.rejects(fetchQuote('candybar'));
    assert.equal((await fetchQuote('candybar')).text, first.text);
    assert.equal(attempts, 2);
  }
});

test('HTTP errors and transport timeouts reject instead of rendering responses', async () => {
  const unavailable = client((request) => respond(request, first, 503));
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
