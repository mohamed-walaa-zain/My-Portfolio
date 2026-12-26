// Eight drawings, one unbroken line each. Same number of points, so one can become another.
export const POINTS = 3600;
const { PI, sin, cos, sqrt, hypot, abs, max, min } = Math;
const TAU = PI * 2;
const mix = (a, b, t) => a + (b - a) * t;

// A pen that records where it goes.
function pen() {
  const path = [];
  const to = (x, y) => { path.push([x, y]); };
  const sweep = (n, at) => { for (let i = 0; i <= n; i++) to(...at(i / n)); };
  return { path, to, sweep };
}

// Security cameras: a lens, with the blades of its iris closing inwards.
function lens() {
  const p = pen();
  p.sweep(1500, t => { const a = t * TAU * 7; const r = .89 + .1 * sin(a * (18 + 1 / 7)); return [r * cos(a), r * sin(a)]; });
  const sides = 7;
  p.sweep(2200, t => {
    const a = t * TAU * 15;
    const wedge = TAU / sides;
    const size = mix(.74, .3, t);
    const local = ((a % wedge) + wedge) % wedge - wedge / 2;
    const r = size * cos(wedge / 2) / cos(local);
    const turn = a + t * 1.5;
    return [r * cos(turn), r * sin(turn)];
  });
  p.sweep(500, t => { const a = 1.5 + t * TAU * 9; const r = mix(.2, .02, t); return [r * cos(a), r * sin(a)]; });
  return p.path;
}

// Pharmacy: a capsule, full on one side and half empty on the other.
function capsule() {
  const p = pen();
  const R = .42, L = .55, tilt = -.7;
  const spin = (x, y) => [x * cos(tilt) - y * sin(tilt), x * sin(tilt) + y * cos(tilt)];
  const half = u => abs(u) <= L ? R : sqrt(max(0, R * R - (abs(u) - L) ** 2));
  const edge = t => {
    const straight = 2 * L, cap = PI * R, all = 2 * (straight + cap);
    let d = ((t % 1) + 1) % 1 * all;
    if (d < straight) return [-L + d, -R];
    d -= straight;
    if (d < cap) return [L + R * sin(d / R), -R * cos(d / R)];
    d -= cap;
    if (d < straight) return [L - d, R];
    d -= straight;
    return [-L - R * sin(d / R), R * cos(d / R)];
  };
  const span = L + R;
  p.sweep(600, t => { const [x, y] = edge(t * 2 - .22); return spin(x * (1 + .03 * t), y * (1 + .07 * t)); });
  let phase = 0;
  p.sweep(2600, t => {
    const u = mix(-span + .03, span - .03, t);
    phase += u < 0 ? .19 : .062;
    const w = half(u) * .93;
    return spin(u + .05 * cos(phase), w * sin(phase));
  });
  return p.path;
}

// Banking: guilloché, the lace that machines engrave on banknotes.
function rosette() {
  const p = pen();
  p.sweep(2600, t => { const a = t * TAU * 13; const r = .77 + .21 * sin(a * (9 + 1 / 13)) * (.72 + .28 * cos(a * 9)); return [r * cos(a), r * sin(a)]; });
  p.sweep(1500, t => { const a = t * TAU * 8; const r = .34 + .16 * sin(a * (6 + 1 / 8)); return [r * cos(a), r * sin(a)]; });
  return p.path;
}

// Food orders: a bowl, still steaming.
function bowl() {
  const p = pen();
  const rim = .9, top = .12;
  const steam = (x, up) => p.sweep(170, t => { const h = up ? t : 1 - t; return [x + .085 * sin(h * 9.5) * (.35 + h), top - .2 - h * .68]; });
  steam(-.36, false); p.sweep(40, t => [mix(-.36, 0, t), top - .2 + .05 * sin(t * PI)]);
  steam(0, true); p.sweep(40, t => [mix(.085 * sin(9.5) * 1.35, .36 + .085 * sin(9.5) * 1.35, t), top - .88 - .05 * sin(t * PI)]);
  steam(.36, false);
  p.sweep(1200, t => { const a = t * TAU * 9.5; const s = mix(.25, 1, sqrt(t)); return [rim * s * cos(a) * (1 + .012 * sin(a * 11)), top + .17 * s * sin(a) * (1 + .05 * sin(a * 11))]; });
  let side = 1;
  const rows = 15;
  for (let i = 0; i <= rows; i++) {
    const v = i / rows, y = top + .05 + v * .62;
    const w = rim * sqrt(max(0, 1 - (v * .93) ** 2.2));
    const sag = .15 * (1 - v * .55);
    p.sweep(70, t => { const u = side * mix(-1, 1, t); return [u * w, y + sag * sqrt(max(0, 1 - u * u)) - .02]; });
    side = -side;
  }
  return p.path;
}

// Batman Cave Ideas: a bat, echoing inwards.
function bat() {
  const right = [[0, -.27], [.045, -.29], [.085, -.45], [.13, -.27], [.2, -.2], [.3, -.24], [.37, -.36], [.4, -.54], [.62, -.46], [.85, -.24], [1, .1], [.86, .02], [.7, .04], [.6, .16], [.5, .08], [.36, .1], [.24, .24], [.16, .2], [.08, .3], [0, .52]];
  const ring = [...right, ...right.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
  const at = t => {
    const n = ring.length, f = ((t % 1) + 1) % 1 * n, i = Math.floor(f), u = f - i;
    // Cardinal spline through the points
    const [a, b, c, d] = [-1, 0, 1, 2].map(k => ring[(i + k + n) % n]);
    const k = .32, u2 = u * u, u3 = u2 * u;
    return [0, 1].map(q => (2 * u3 - 3 * u2 + 1) * b[q] + (u3 - 2 * u2 + u) * k * (c[q] - a[q]) + (3 * u2 - 2 * u3) * c[q] + (u3 - u2) * k * (d[q] - b[q]));
  };
  const p = pen();
  const laps = 10;
  p.sweep(3600, t => { const [x, y] = at(t * laps); const s = mix(1, .1, t ** .9); return [x * s, y * s - .02 * (1 - s)]; });
  return p.path;
}

// Saboteur: a woven cloth with a hole torn in it, and one thread pulled loose.
function cloth() {
  const p = pen();
  const threads = 22, half = .68, tilt = -.13, gap = 2 * half / (threads - 1);
  // The middle of the tear sits between threads, so none of them crosses it
  const cx = gap * 3, cy = -gap * 2;
  const place = (x, y) => {
    // Threads near the tear are pushed aside, so the line runs around its rim instead of across it
    const dx = x - cx, dy = y - cy, r = hypot(dx, dy) || 1e-6, a = Math.atan2(dy, dx);
    const hole = .27 + .045 * sin(a * 3 + 1) + .03 * sin(a * 5), pushed = r + hole * Math.exp(-r / hole * .95);
    const u = cx + dx / r * pushed, v = cy + dy / r * pushed;
    return [u * cos(tilt) - v * sin(tilt), u * sin(tilt) + v * cos(tilt)];
  };
  const weave = across => {
    for (let i = 0; i < threads; i++) {
      const at = mix(-half, half, i / (threads - 1)), way = (i % 2 === 0) === across ? 1 : -1; // the second pass starts where the first one ends
      p.sweep(400, t => {
        const along = way * mix(-half, half, t);
        const over = at + .009 * way * sin((along + half) / (2 * half) * PI * (threads - 1));
        return across ? place(along, over) : place(over, along);
      });
    }
  };
  weave(true); weave(false);
  const [x, y] = p.path.at(-1);
  p.sweep(400, t => [x - .68 * t, y + .17 * sin(t * 2.2) + .05 * sin(t * 11) * t]);
  return p.path;
}

// Kashf: a doctor's stethoscope. The tube is a coil, and the line comes back up it to reach the second ear.
function stethoscope() {
  const p = pen();
  // A smooth curve through the given points, and the direction it is heading in
  const curve = points => t => {
    const n = points.length - 1, f = min(n - 1e-9, t * n), i = Math.floor(f), u = f - i;
    const [a, b, c, d] = [-1, 0, 1, 2].map(k => points[max(0, min(n, i + k))]);
    return [0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3));
  };
  const coil = (points, turns, width) => {
    const at = curve(points);
    p.sweep(turns * 26, t => {
      const [x, y] = at(t), [u, v] = at(min(1, t + .004)), [q, r] = at(max(0, t - .004)), l = hypot(u - q, v - r) || 1;
      const a = t * turns * TAU, side = width * sin(a), along = width * .6 * (1 - cos(a));
      return [x - (v - r) / l * side + (u - q) / l * along, y + (u - q) / l * side + (v - r) / l * along];
    });
  };
  const ear = [[-.27, -.93], [-.42, -.8], [-.5, -.5], [-.36, -.14], [0, .06]];
  const tube = [[0, .06], [-.03, .3], [-.16, .56], [-.1, .84], [.18, .88], [.3, .62], [.42, .4]];
  const [cx, cy, R] = [.56, .2, .3];
  coil(ear, 34, .042);
  coil(tube, 46, .055);
  p.sweep(1500, t => { const a = 2.2 + t * TAU * 6; const r = R * (.88 + .12 * sin(a * (15 + 1 / 6))); return [cx + r * cos(a), cy + r * sin(a)]; });
  p.sweep(900, t => { const a = 2.2 + t * TAU * 9; const r = R * mix(.7, .06, t); return [cx + r * cos(a), cy + r * sin(a)]; });
  p.sweep(300, t => { const a = 2.2 + t * TAU; const r = R * mix(.06, 1, t); return [cx + r * cos(a), cy + r * sin(a)]; });
  coil([...tube].reverse(), 46, .055);
  coil([...ear].reverse().map(([x, y]) => [-x, y]), 34, .042);
  return p.path;
}

// Sotouh: a QR code built out of houses, seen from a corner, with a kite tied to it.
function rooftops() {
  const path = [], cell = .069, tall = .85;
  const put = (x, y, up = 0) => path.push([(x - y) * .866 * cell, ((x + y) / 2 - 8.5 - up) * cell + .17]);
  const steps = (n, f) => { for (let i = 0; i <= n; i++) f(i / n, i); };
  // The kite: a diamond wound outwards, then a string with loops in it
  const [kx, ky] = [.5, -.7];
  steps(44, (t, i) => { const r = .19 * t; path.push([kx + r * [0, .72, 0, -.72][i % 4], ky + r * [-1, 0, 1.25, 0][i % 4]]); });
  steps(260, t => { const a = t * TAU * 9, r = .035 * sin(t * PI); path.push([mix(kx, .02, t) + r * sin(a) + .1 * sin(t * PI), mix(ky + .2, -.42, t) + r * (1 - cos(a))]); });
  // Two walls hatched up and down, then the roof, wound inwards. A ring stops after one square and leaves a courtyard.
  const house = (x, y, w, ring) => {
    const n = Math.round(w * 3.4);
    steps(n, (t, i) => { put(x + w * t, y + w, i % 2 ? 0 : tall); put(x + w * t, y + w, i % 2 ? tall : 0); });
    steps(n, (t, i) => { put(x + w, y + w * (1 - t), i % 2 ? 0 : tall); put(x + w, y + w * (1 - t), i % 2 ? tall : 0); });
    const side = (s, t, d) => [[w - d - (w - 2 * d) * t, d], [d, d + (w - 2 * d) * t], [d + (w - 2 * d) * t, w - d], [w - d, w - d - (w - 2 * d) * t]][s];
    for (let d = 0; d < (ring ? 1.1 : w / 2); d += .33) for (let s = 0; s < 4; s++) steps(1, t => { const [a, b] = side(s, t, d); put(x + a, y + b, tall); });
  };
  const eye = (x, y) => { house(x, y, 7, true); house(x + 2, y + 2, 3); };
  eye(0, 0);
  for (const y of [0, 2.5, 5]) house(8, y, 1.4);
  eye(10, 0);
  for (const [x, y, w] of [[15, 8, 1.4], [12.5, 8, 1.4], [10, 8, 1.4], [8, 8, 1], [5, 8, 1.4], [2.5, 8, 1.4], [0, 8, 1.4]]) house(x, y, w);
  eye(0, 10);
  for (const [x, y, w] of [[8, 10.4, 1.2], [8, 13, 1.2], [8, 15.6, 1.2], [10.6, 14.6, 2.4], [10.6, 10.6, 2.6], [14.4, 10.6, 1.4], [14.4, 13.4, 2.4]]) house(x, y, w);
  return path;
}

// Equal steps along the line, so the pen moves at one steady speed.
export function even(path, count = POINTS) {
  const run = [0];
  for (let i = 1; i < path.length; i++) run.push(run[i - 1] + hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const out = new Float32Array(count * 2);
  let j = 1;
  for (let i = 0; i < count; i++) {
    const d = run.at(-1) * i / (count - 1);
    while (j < path.length - 1 && run[j] < d) j++;
    const t = min(1, max(0, (d - run[j - 1]) / (run[j] - run[j - 1] || 1)));
    out[i * 2] = mix(path[j - 1][0], path[j][0], t);
    out[i * 2 + 1] = mix(path[j - 1][1], path[j][1], t);
  }
  return out;
}

const makers = { masr: lens, pharmaflow: capsule, bank: rosette, order: bowl, saboteur: cloth, kashf: stethoscope, sotouh: rooftops, batman: bat };
const made = {};
export const figure = id => made[id] ||= even(makers[id]());
export const figureIds = Object.keys(makers);
