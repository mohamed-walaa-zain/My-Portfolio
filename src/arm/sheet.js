// A sheet of paper for the visitor: every line is repeated around the centre as an eight-fold star.
import { shades, sheen } from './line.js';

const FOLDS = 8;

export function createSheet(canvas) {
  const ctx = canvas.getContext('2d');
  let lines = [], W = 0, H = 0, unit = 1, demo = null, light = [.6, .8];
  const cursor = { x: 0, y: -.3, down: false, shown: false };

  function segment([x0, y0], [x1, y1]) {
    const s = sheen(x1 - x0, y1 - y0, light[0], light[1]);
    ctx.strokeStyle = shades[s];
    ctx.lineWidth = Math.max(1.2, unit / 150);
    ctx.beginPath();
    for (let i = 0; i < FOLDS; i++) for (const flip of [1, -1]) {
      const a = i / FOLDS * Math.PI * 2, c = Math.cos(a) * unit, n = Math.sin(a) * unit;
      ctx.moveTo(x0 * flip * c - y0 * n, x0 * flip * n + y0 * c);
      ctx.lineTo(x1 * flip * c - y1 * n, x1 * flip * n + y1 * c);
    }
    ctx.stroke();
  }
  function redraw() {
    ctx.clearRect(-W / 2, -H / 2, W, H);
    for (const line of lines) for (let i = 1; i < line.length; i++) segment(line[i - 1], line[i]);
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, W / 2 * dpr, H / 2 * dpr);
    ctx.lineCap = ctx.lineJoin = 'round';
    unit = Math.min(W, H) / 2;
    redraw();
  }
  const local = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left - W / 2) / unit, (e.clientY - b.top - H / 2) / unit]; };
  const begin = p => { if (demo) { demo = null; lines = []; redraw(); } lines.push([p]); };
  const extend = p => {
    const line = lines.at(-1), q = line?.at(-1);
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) < .008) return;
    line.push(p); segment(q, p);
  };
  let holding = false;
  canvas.addEventListener('pointerdown', e => {
    if (e.button) return;
    canvas.setPointerCapture(e.pointerId);
    holding = true; cursor.shown = false; begin(local(e));
  });
  canvas.addEventListener('pointermove', e => { if (holding) for (const c of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) extend(local(c)); });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { holding = false; });
  canvas.addEventListener('keydown', e => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === ' ') {
      cursor.down = !cursor.down;
      if (cursor.down) begin([cursor.x, cursor.y]);
    } else if (move) {
      cursor.x = Math.max(-1, Math.min(1, cursor.x + move[0] * .04));
      cursor.y = Math.max(-1, Math.min(1, cursor.y + move[1] * .04));
      if (cursor.down) extend([cursor.x, cursor.y]);
    } else return;
    cursor.shown = true;
    e.preventDefault();
  });
  canvas.addEventListener('blur', () => { cursor.shown = cursor.down = false; });

  // The arm's own opening pattern, so the sheet explains itself
  function invite() {
    if (lines.length || demo) return;
    demo = { t: 0 };
    lines.push([petal(0)]);
  }
  const petal = t => {
    const a = Math.sin(t * Math.PI * 5) * .36 * (1 - t * .25), r = .16 + .76 * t + .05 * Math.cos(t * Math.PI * 10);
    return [Math.sin(a) * r, -Math.cos(a) * r];
  };
  function step(dt) {
    if (!demo || demo.t >= 1) return false;
    const before = demo.t;
    demo.t = Math.min(1, before + dt / 3.2);
    for (let i = 1; i <= 6; i++) extend(petal(before + (demo.t - before) * i / 6));
    return demo.t < 1;
  }
  function where() {
    const p = demo && demo.t < 1 ? petal(demo.t) : cursor.shown ? [cursor.x, cursor.y] : null;
    if (!p) return null;
    const b = canvas.getBoundingClientRect();
    return [b.left + W / 2 + p[0] * unit, b.top + H / 2 + p[1] * unit, cursor.shown && !cursor.down ? 16 : 0];
  }
  return { resize, redraw, invite, step, where, clear() { lines = []; demo = { t: 1 }; cursor.down = false; redraw(); }, set light(v) { light = v; }, get holding() { return holding; } };
}
