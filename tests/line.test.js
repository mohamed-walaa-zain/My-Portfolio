import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { figure, POINTS } from '../src/arm/figures.js';
import { config } from '../src/config.js';
test('every project has a one-line drawing that can turn into any other, and a still copy', () => {
  for (const id of Object.keys(config.projects)) {
    const line = figure(id);
    assert.equal(line.length, POINTS * 2, id);
    let longest = 0;
    for (let i = 0; i < line.length; i += 2) {
      assert(Math.hypot(line[i], line[i + 1]) <= 1.06, id + ' leaves the sheet');
      if (i) longest = Math.max(longest, Math.hypot(line[i] - line[i - 2], line[i + 1] - line[i - 1]));
    }
    assert(longest < .05, id + ' is not one unbroken line');
    assert(fs.existsSync(`public/images/line-${id}.svg`), id + ' has no still drawing');
  }
});
test('both names have pen strokes that stay inside their frame', () => {
  for (const lang of ['en', 'ar']) {
    const { box: [x, y, w, h], ink, pen } = JSON.parse(fs.readFileSync(`src/signature-${lang}.json`));
    assert(ink.startsWith('m') && pen.length > 5);
    for (const [width, d] of pen) {
      assert(width > 0);
      for (const [px, py] of d.slice(1).split('L').map(p => p.split(' ').map(Number))) assert(px >= x && px <= x + w && py >= y && py <= y + h, lang);
    }
  }
});
