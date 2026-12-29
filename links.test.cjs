const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync('index.html', 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate id');
for (const [, id] of html.matchAll(/(?:href|data-copy)="#([^"]+)"/g)) {
    assert(ids.includes(id), 'Missing target: ' + id);
}
