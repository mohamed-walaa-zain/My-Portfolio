import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// The headline, the tallies and the project cards all repeat the same figures. They must agree.
for (const lang of ['en', 'ar']) test(`${lang}: every test count on the page agrees`, () => {
  const t = JSON.parse(fs.readFileSync(`src/${lang}.json`, 'utf8'));
  const total = t.results.tallies.reduce((n, row) => n + row.count, 0);
  for (const text of [t.hero.proof[0].value, t.results.title, t.meta.description, t.faq.items[2].answer]) assert(text.includes(String(total)), text);
  for (const row of t.results.tallies) assert.equal(t.projects.items.find(p => p.name === row.name).stats[0][0], String(row.count));
});
