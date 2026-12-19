import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

test('terms are deduplicated, escaped and selectable only in editable minutes', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { renderMarkdown } = await server.ssrLoadModule('/src/markdown.ts');
    const data = { terms: [
      { term: ' Tingo ', variants: ['听过'] },
      { term: 'Tingo', variants: ['听过', '听歌'] },
      { term: '"<test>"' },
      { term: ' ' },
    ] };
    const md = ['```terms', JSON.stringify(data), '```'].join('\n');
    const html = renderMarkdown(md, { selectTerms: true });
    assert.equal(html.match(/type="checkbox"/g)?.length, 2);
    assert.equal(html.match(/听过/g)?.length, 1);
    assert.match(html, /听歌/);
    assert.match(html, /value="&quot;&lt;test&gt;&quot;"/);
    assert.match(html, /terms-all/);
    assert.match(html, /terms-add/);
    assert.doesNotMatch(renderMarkdown(md), /<input|terms-actions/);
    assert.doesNotMatch(renderMarkdown(md.slice(0, -3), { selectTerms: true }), /terms-actions/);
  } finally {
    await server.close();
  }
});
