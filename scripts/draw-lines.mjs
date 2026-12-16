// Writes the still version of each project drawing, used without JavaScript and with reduced motion.
import fs from 'node:fs';
import { figure, figureIds } from '../src/arm/figures.js';
for (const id of figureIds) {
  const f = figure(id), at = i => [Math.round(f[i * 2] * 1000), Math.round(f[i * 2 + 1] * 1000)];
  let [x, y] = at(0), d = `M${x} ${y}l`;
  for (let i = 1; i < f.length / 2; i += 1) { const [u, v] = at(i); d += `${i > 1 ? ' ' : ''}${u - x} ${v - y}`; x = u; y = v; }
  fs.writeFileSync(`public/images/line-${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1060 -1060 2120 2120" fill="none" stroke="#1d1a5b" stroke-width="5.4" stroke-linejoin="round"><path d="${d.replaceAll(' -', '-')}"/></svg>\n`);
}
