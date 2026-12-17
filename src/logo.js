// The logo: M, W and Z written as one line with a broad, slanted nib.
// Going up the nib is seen from behind, going down from the front, so the line folds like a ribbon.
export const line = [[0, 80], [16, 0], [40, 64], [63, 0], [79, 80], [103, 16], [126, 80], [142, 0], [187, 0], [150, 80], [198, 80]];
export const initial = [[0, 80], [17, 0], [41, 64], [65, 0], [82, 80]];
export const nib = [6, -8];
export const box = [-8, -10, 214, 100];

// The area one straight stroke covers, always wound the same way so overlaps stay solid
export function stroke([ax, ay], [bx, by], [nx, ny]) {
  const corners = [[ax - nx, ay - ny], [ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny]];
  return (bx - ax) * ny - (by - ay) * nx > 0 ? corners.reverse() : corners;
}
export const kind = ([, ay], [, by]) => by < ay ? 'back' : by > ay ? 'front' : 'bar';

// `colors` are the four ends of the two gradients: back from, back to, front from, front to
export function drawing(points, half, colors, id) {
  const fade = (name, to, a, b) => `<linearGradient id="${id}-${name}" x1="0" y1="${name === 'back' ? 1 : 0}" x2="${to}" y2="${name === 'front' ? 1 : 0}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const strokes = points.slice(1).map((to, i) => [kind(points[i], to), 'M' + stroke(points[i], to, half).map(p => p.join(' ')).join('L') + 'z']);
  return `<defs>${fade('back', 0, colors[0], colors[1])}${fade('front', 0, colors[2], colors[3])}${fade('bar', 1, colors[2], colors[3])}</defs>`
    + strokes.sort((a, b) => (b[0] === 'back') - (a[0] === 'back')).map(([name, d]) => `<path fill="url(#${id}-${name})" stroke="url(#${id}-${name})" stroke-width=".5" d="${d}"/>`).join('');
}
