// Offline checks: server.json, glama.json and README stay consistent. No network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EXPECTED_TOOLS } from './tools.mjs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('server.json is a valid Official MCP Registry manifest', () => {
  const s = JSON.parse(read('server.json'));
  assert.match(s.$schema, /^https:\/\/static\.modelcontextprotocol\.io\/schemas\/.+\/server\.schema\.json$/);
  assert.equal(s.name, 'ua.com.pereplata/pereplata');
  assert.match(s.version, /^\d+\.\d+\.\d+$/);
  assert.ok(s.description && s.description.length <= 100, 'description is required and at most 100 characters');
  assert.equal(s.websiteUrl, 'https://pereplata.com.ua');
  assert.deepEqual(s.remotes, [{ type: 'streamable-http', url: 'https://pereplata.com.ua/mcp' }]);
  assert.equal(s.repository?.url, 'https://github.com/tikhonovd1981/pereplata-mcp');
  for (const icon of s.icons ?? []) assert.match(icon.src, /^https:\/\//);
});

test('glama.json names a maintainer', () => {
  const g = JSON.parse(read('glama.json'));
  assert.ok(Array.isArray(g.maintainers) && g.maintainers.length > 0);
});

test('README documents exactly the expected tools', () => {
  const readme = read('README.md');
  const rows = [...readme.matchAll(/^\| `([a-z_]+)` \|/gm)].map(m => m[1]);
  assert.deepEqual([...rows].sort(), [...EXPECTED_TOOLS].sort());
  assert.match(readme, new RegExp(`\\(${EXPECTED_TOOLS.length} Read-Only Tools\\)`));
});
