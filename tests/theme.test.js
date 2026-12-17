import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { box, initial, kind, line, nib, stroke } from '../src/logo.js';

const css = fs.readFileSync('src/style.css', 'utf8');
const tokens = block => Object.fromEntries([...block.matchAll(/--(\w+):(#[0-9a-f]{6})/g)].map(m => [m[1], m[2]]));
const day = tokens(css.match(/^:root\{[^}]*\}/m)[0]), night = tokens(css.match(/:root:not\(\[data-theme=light\]\)\{[^}]*\}/)[0]);
const light = hex => hex.slice(1).match(/../g).map(c => parseInt(c, 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((sum, c, i) => sum + c * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };

test('text stays readable in the dark and in the light theme', () => {
  for (const [name, t] of Object.entries({ day, night })) {
    for (const ground of ['film', 'paper']) for (const text of ['ink', 'soft', 'sheen']) assert(contrast(t[text], t[ground]) >= 4.5, `${name}: ${text} on ${ground} is ${contrast(t[text], t[ground]).toFixed(2)}`);
    for (const fill of ['b0', 'b1', 'b2', 'b3']) assert(contrast(t.on, t[fill]) >= 4.5, `${name}: button text on ${fill} is ${contrast(t.on, t[fill]).toFixed(2)}`);
  }
  assert.deepEqual(Object.keys(night).sort(), Object.keys(day).sort(), 'both themes define the same colours');
});
test('the page colour in the head and the switch matches the stylesheet', () => {
  assert(fs.readFileSync('index.html', 'utf8').includes(`name="theme-color" content="${night.film}"`));
  assert(fs.readFileSync('index.html', 'utf8').includes(`.content="${day.film}"`));
  assert(fs.readFileSync('src/Theme.jsx', 'utf8').includes(`{ dark: '${night.film}', light: '${day.film}' }`));
});
test('the logo is one line whose strokes all fill the same way and stay in the frame', () => {
  for (const points of [line, initial]) points.slice(1).forEach((to, i) => {
    const corners = stroke(points[i], to, nib);
    assert(corners.reduce((sum, [x, y], j) => { const [u, v] = corners[(j + 1) % 4]; return sum + x * v - u * y; }, 0) > 0, 'stroke ' + i);
  });
  for (const [i, to] of line.slice(1).entries()) for (const [x, y] of stroke(line[i], to, nib)) assert(x >= box[0] && x <= box[0] + box[2] && y >= box[1] && y <= box[1] + box[3]);
  assert.deepEqual(line.slice(1).map((to, i) => kind(line[i], to)), ['back', 'front', 'back', 'front', 'back', 'front', 'back', 'bar', 'front', 'bar']);
});
