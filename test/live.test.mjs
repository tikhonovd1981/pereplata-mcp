// Live smoke tests against the deployed server (default https://pereplata.com.ua/mcp, override with PEREPLATA_MCP_URL).
// Covers the three scenarios from the /mcp upgrade: the HTML page for browsers, 405 for the SSE probe of MCP clients,
// and JSON-RPC (initialize → tools/list → tools/call for every tool). Each run makes 6 tool calls — far below the daily limit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPECTED_TOOLS, ENDPOINT } from './tools.mjs';

const UA = 'pereplata-mcp-smoke-test (+https://github.com/tikhonovd1981/pereplata-mcp)';
const CYRILLIC = /[Ѐ-ӿ]/;
let nextId = 1;

async function rpc(method, params) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'User-Agent': UA },
    body: JSON.stringify({ jsonrpc: '2.0', id: nextId++, method, ...(params ? { params } : {}) }),
  });
  assert.equal(res.status, 200, `${method}: HTTP ${res.status}`);
  assert.match(res.headers.get('content-type') ?? '', /application\/json/);
  return res.json();
}

async function call(name, args = {}) {
  const r = await rpc('tools/call', { name, arguments: args });
  assert.ok(r.result, `${name}: no result (${JSON.stringify(r.error)})`);
  assert.notEqual(r.result.isError, true, `${name} returned isError: ${r.result.content?.[0]?.text}`);
  const text = r.result.content?.[0]?.text ?? '';
  assert.ok(text.length > 50, `${name}: empty answer`);
  return text;
}

test('GET /mcp from a browser is the HTML page', async () => {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'text/html,application/xhtml+xml', 'User-Agent': UA } });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /text\/html/);
  const html = await res.text();
  assert.match(html, /<title>[^<]*MCP[^<]*<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/pereplata\.com\.ua\/mcp"/);
  assert.ok(html.includes('claude mcp add --transport http pereplata'), 'setup instructions present');
});

test('GET /mcp with Accept: text/event-stream is 405 (no SSE stream)', async () => {
  // Runs after the HTML request above: the cached page must not leak to MCP clients.
  const res = await fetch(ENDPOINT, { headers: { Accept: 'text/event-stream', 'User-Agent': UA } });
  assert.equal(res.status, 405);
  assert.match(res.headers.get('allow') ?? '', /POST/);
  await res.body?.cancel();
});

test('OPTIONS /mcp answers the CORS preflight', async () => {
  const res = await fetch(ENDPOINT, { method: 'OPTIONS', headers: { Origin: 'https://example.com', 'Access-Control-Request-Method': 'POST', 'User-Agent': UA } });
  assert.ok(res.status === 200 || res.status === 204, `HTTP ${res.status}`);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.match(res.headers.get('access-control-allow-methods') ?? '', /POST/);
  await res.body?.cancel();
});

test('initialize returns English server info and instructions', async () => {
  const r = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke-test', version: '1.0.0' } });
  const { serverInfo, instructions, capabilities, protocolVersion } = r.result;
  assert.equal(protocolVersion, '2025-06-18');
  assert.ok(capabilities.tools);
  assert.equal(serverInfo.name, 'pereplata');
  assert.match(serverInfo.version, /^\d+\.\d+\.\d+$/);
  assert.ok(serverInfo.title && !CYRILLIC.test(serverInfo.title), 'English title');
  assert.match(instructions, /Ukrainian supermarket chains/);
  assert.match(instructions, /pereplata\.com\.ua/);
});

test('tools/list has the six tools with English metadata', async () => {
  const { tools } = (await rpc('tools/list')).result;
  assert.deepEqual(tools.map(t => t.name).sort(), [...EXPECTED_TOOLS].sort());
  for (const t of tools) {
    assert.ok(t.title && !CYRILLIC.test(t.title), `${t.name}: English title`);
    assert.ok(t.description?.length > 40, `${t.name}: description`);
    // Descriptions may quote Ukrainian example queries, but the prose itself is English.
    assert.ok(!CYRILLIC.test(t.description.replace(/"[^"]*"/g, '')), `${t.name}: English description outside quotes`);
    assert.equal(t.inputSchema?.type, 'object', `${t.name}: inputSchema`);
    for (const [k, p] of Object.entries(t.inputSchema.properties ?? {})) assert.ok(p.description, `${t.name}.${k}: description`);
    assert.equal(t.annotations?.readOnlyHint, true, `${t.name}: readOnlyHint`);
  }
});

test('ping', async () => {
  assert.deepEqual((await rpc('ping')).result, {});
});

test('tools/call: search_prices', async () => {
  const text = await call('search_prices', { query: 'молоко яготинське 2,6', city: 'kyiv' });
  assert.match(text, /₴/);
  assert.match(text, /https:\/\/pereplata\.com\.ua\/product\/\d+/);
});

test('tools/call: product_by_barcode', async () => {
  assert.match(await call('product_by_barcode', { barcode: '4823005209379' }), /₴/);
});

test('tools/call: get_product', async () => {
  assert.match(await call('get_product', { id: 38865 }), /₴/);
});

test('tools/call: get_staple_prices', async () => {
  assert.match(await call('get_staple_prices', { commodity: 'hrechka', city: 'kyiv' }), /₴/);
});

test('tools/call: get_best_deals', async () => {
  assert.match(await call('get_best_deals', { chain: 'silpo' }), /%/);
});

test('tools/call: list_cities', async () => {
  assert.match(await call('list_cities'), /kyiv/);
});

test('unknown tool and method are JSON-RPC errors', async () => {
  assert.equal((await rpc('tools/call', { name: 'nope', arguments: {} })).error?.code, -32602);
  assert.equal((await rpc('no/such/method')).error?.code, -32601);
});
