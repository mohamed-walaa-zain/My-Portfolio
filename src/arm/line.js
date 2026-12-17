// A canvas holding one long line. It can be drawn, redrawn into another figure, and plucked.
import { figure, POINTS } from './figures.js';

const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SHADES = 7;
// A line that shows a sheen where the light catches it, in the colours of the current theme (--s0 to --s3)
export let shades = [];
export function tint() {
  const css = getComputedStyle(document.documentElement);
  const stops = [0, 1, 2, 3].map(i => css.getPropertyValue('--s' + i).trim().match(/[0-9a-f]{2}/gi).map(c => parseInt(c, 16)));
  shades = Array.from({ length: SHADES }, (_, i) => {
    const f = i / (SHADES - 1) * 3, k = Math.min(2, f | 0), u = f - k;
    return `rgb(${stops[k].map((c, j) => Math.round(c + (stops[k + 1][j] - c) * u))})`;
  });
}
export const sheen = (dx, dy, lx, ly) => {
  const d = Math.abs(dx * ly - dy * lx) / (Math.hypot(dx, dy) || 1);
  return (clamp((d - .55) / .45, 0, 1) ** 2 * (SHADES - 1) + .5) | 0;
};

export function createLine(canvas, calm) {
  const ctx = canvas.getContext('2d');
  const now = new Float32Array(POINTS * 2), off = new Float32Array(POINTS * 2), vel = new Float32Array(POINTS * 2);
  let from = null, to = null, id = null, front = 0, time = 0, length = 2.8;
  let W = 0, H = 0, scale = 1, lively = false, dirty = true;
  let light = [.6, .8];

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, W / 2 * dpr, H / 2 * dpr);
    ctx.lineJoin = ctx.lineCap = 'round';
    scale = Math.min(W, H) * .47;
    dirty = true;
  }
  function show(next) {
    if (next === id) return;
    // Start the new drawing from whatever is on the sheet right now
    from = to ? now.slice() : null;
    if (!from) front = 0;
    id = next; to = figure(next); time = calm ? length : 0; dirty = true;
  }
  const blank = () => { to = from = id = null; off.fill(0); vel.fill(0); lively = false; };
  // Push the line where a finger or cursor passes through it
  function pluck(x, y, dx, dy) {
    const px = (x - W / 2) / scale, py = (y - H / 2) / scale, reach = .2;
    const power = clamp(Math.hypot(dx, dy) / scale, 0, .22), l = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < POINTS; i++) {
      const j = i * 2, gx = now[j] + off[j] - px, gy = now[j + 1] + off[j + 1] - py, d = Math.hypot(gx, gy);
      if (d > reach) continue;
      const k = (1 - d / reach) ** 2 * power * 9;
      vel[j] += (dx / l + gx / (d || 1) * .5) * k; vel[j + 1] += (dy / l + gy / (d || 1) * .5) * k;
    }
    lively = true;
  }
  function step(dt) {
    const drawing = to && time < length;
    if (!drawing && !lively && !dirty) return false;
    if (drawing) time = Math.min(length, time + dt);
    if (to) {
      front = ease(time / length) * (POINTS + 260) - 130;
      for (let i = 0; i < POINTS; i++) {
        const k = from ? clamp((front - i) / 130 + .5, 0, 1) : 1, j = i * 2, e = k * k * (3 - 2 * k);
        now[j] = from ? from[j] + (to[j] - from[j]) * e : to[j];
        now[j + 1] = from ? from[j + 1] + (to[j + 1] - from[j + 1]) * e : to[j + 1];
      }
    }
    if (lively) {
      let energy = 0;
      const h = Math.min(dt, .024);
      for (let i = 0; i < POINTS * 2; i++) {
        // spring back home, and pull the neighbours along so a wave runs down the line
        const pull = (off[i - 2] || 0) + (off[i + 2] || 0) - 2 * off[i];
        vel[i] += (-150 * off[i] + 900 * pull) * h;
        vel[i] *= 1 - 3.4 * h;
      }
      for (let i = 0; i < POINTS * 2; i++) { off[i] = clamp(off[i] + vel[i] * h, -.5, .5); energy += Math.abs(off[i]) + Math.abs(vel[i]) * .05; }
      if (energy / POINTS < 4e-4) { lively = false; off.fill(0); vel.fill(0); }
    }
    paint();
    dirty = false;
    return time < length || lively;
  }
  function paint() {
    ctx.clearRect(-W / 2, -H / 2, W, H);
    const end = from ? POINTS : clamp(Math.round(front), 0, POINTS);
    const paths = shades.map(() => new Path2D()), last = new Int8Array(SHADES).fill(0);
    let shade = -1;
    for (let i = 1; i < end; i++) {
      const j = i * 2;
      const x0 = (now[j - 2] + off[j - 2]) * scale, y0 = (now[j - 1] + off[j - 1]) * scale;
      const x1 = (now[j] + off[j]) * scale, y1 = (now[j + 1] + off[j + 1]) * scale;
      const s = sheen(x1 - x0, y1 - y0, light[0], light[1]);
      if (s !== shade) { paths[s].moveTo(x0, y0); shade = s; last[s] = 1; }
      paths[s].lineTo(x1, y1);
    }
    ctx.lineWidth = Math.max(.9, scale / 190);
    paths.forEach((path, s) => { if (last[s]) { ctx.strokeStyle = shades[s]; ctx.stroke(path); } });
  }
  // Where the pen is while a drawing is under way, in window coordinates
  function where() {
    if (!to || time >= length || time <= 0) return null;
    const i = clamp(Math.round(front), 0, POINTS - 1) * 2, box = canvas.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return null;
    return [box.left + W / 2 + now[i] * scale, box.top + H / 2 + now[i + 1] * scale, 0];
  }
  return { canvas, resize, show, blank, pluck, step, where, get id() { return id; }, set light(v) { light = v; dirty = true; }, refresh() { dirty = true; } };
}
