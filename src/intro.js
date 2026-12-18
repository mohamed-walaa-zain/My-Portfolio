// The opening: the pen joins eleven dots into the logo, the line is pulled tight across the screen, and the page opens along it.
// Built into the home pages as an inline script, so it starts with the first paint and waits for nothing but the pen (briefly).
// It plays whenever someone arrives or reloads, even at an address that ends in a section such as #projects,
// but not while they move around inside the site. Any key, click, touch or scroll skips it.
import { kind, line, nib, stroke } from './logo.js';

const html = document.documentElement;
const clamp = v => Math.min(1, Math.max(0, v)), smooth = v => v * v * (3 - 2 * v);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const how = performance.getEntriesByType('navigation')[0]?.type;
// The site's root address only forwards here, so coming from it counts as arriving
const root = new URL('..', location.href).href, from = document.referrer.split('?')[0];
const inside = from.startsWith(root) && from !== root;
if (how !== 'back_forward' && (!inside || how === 'reload')) {
  // The opening covers the page, so if it breaks it must get out of the way
  try { play(); } catch (error) { console.warn(error); document.getElementById('intro')?.remove(); html.classList.remove('intro'); window.intro = null; }
}

function play() {
  // The logo waits for the pen: briefly if the pen is not coming, longer if it is still loading on a slow first visit
  const WRITE = 1.35, HOLD = .4, PULL = .5, PATIENCE = 1.1, LOADING = 3;
  const cover = document.createElement('div'), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  cover.id = 'intro';
  cover.setAttribute('aria-hidden', 'true');
  cover.append(document.createElement('i'), document.createElement('i'), canvas);
  document.body.prepend(cover);
  html.classList.add('intro');
  const css = getComputedStyle(html), ink = name => css.getPropertyValue(name).trim();
  const colors = [0, 1, 2, 3].map(i => ink('--l' + i)), shine = ink('--s3'), dots = ink('--soft');
  // When each stroke starts and ends: every stroke slows down into its corner, as a hand does
  const lengths = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]) + 34);
  const total = lengths.reduce((a, b) => a + b);
  let run = 0;
  const times = lengths.map(l => [run / total, (run += l) / total]);
  // `at` is where the pen should be; `go` is set by the arm once its pen is on the first dot
  // `coming` is false once the arm is known to be missing: parked by the visitor, no WebGL, or failed to load
  let parked = false;
  try { parked = localStorage.getItem('mwz-arm') === 'off'; } catch { /* Storage may be unavailable. */ }
  const intro = window.intro = { at: null, go: false, done: null, coming: !calm && !parked };
  let start = 0, wrote = 0, over = false;

  function frame(now) {
    try { paint(now); } catch (error) { console.warn(error); open(); }
  }
  function paint(now) {
    if (over) return;
    start ||= now;
    if (calm) { // nothing moves: the finished logo fades in, stays a moment and fades out
      const s = (now - start) / 1000;
      if (s > 1.7) return open();
      canvas.style.opacity = clamp(s / .3); cover.style.opacity = clamp((1.7 - s) / .3);
      wrote = now - WRITE * 1000;
    }
    if (!wrote && (intro.go || now - start > (intro.coming ? LOADING : PATIENCE) * 1000)) wrote = now;
    const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const t = wrote ? (now - wrote) / 1000 : 0;
    const k = Math.min(W * .74, 620, H * .9) / 198, pull = smooth(clamp((t - WRITE - HOLD) / PULL)) ** 1.6;
    const put = ([x, y], i) => {
      const a = [W / 2 + (x - 99) * k, H / 2 + (y - 40) * k], b = [W * (i / (line.length - 1) * 1.1 - .05), H / 2];
      return [a[0] + (b[0] - a[0]) * pull, a[1] + (b[1] - a[1]) * pull];
    };
    const points = line.map(put), half = [nib[0] * k * (1 - pull), nib[1] * k * (1 - pull) - pull];
    ctx.fillStyle = dots;
    ctx.globalAlpha = clamp((now - start) / 260) * (1 - clamp(t / WRITE - .6) * 2.5) * .75;
    if (ctx.globalAlpha > .01 && t < WRITE) for (const [x, y] of points) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill(); }
    const strokes = [];
    for (let i = 0; i < times.length; i++) {
      const [from, to] = times[i], f = smooth(clamp((t / WRITE - from) / (to - from)));
      if (!wrote || t / WRITE < from) break;
      const a = points[i], z = points[i + 1], b = [a[0] + (z[0] - a[0]) * f, a[1] + (z[1] - a[1]) * f];
      strokes.push([kind(line[i], line[i + 1]), a, b, z]);
      intro.at = [b[0], b[1], 0];
    }
    if (!wrote) intro.at = [points[0][0], points[0][1], 0];
    if (t > WRITE + HOLD * .6) intro.at = null; // the arm lets go before the line is pulled
    for (const back of [true, false]) for (const [name, a, b, z] of strokes) {
      if ((name === 'back') !== back) continue;
      const g = ctx.createLinearGradient(a[0], a[1], z[0], z[1] + .01);
      g.addColorStop(0, colors[back ? 0 : 2]); g.addColorStop(1, colors[back ? 1 : 3]);
      ctx.globalAlpha = 1 - pull ** 6;
      ctx.fillStyle = ctx.strokeStyle = g; ctx.lineWidth = .6;
      ctx.beginPath(); stroke(a, b, half).forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (pull > .6) { ctx.globalAlpha = (pull - .6) / .4; ctx.fillStyle = shine; ctx.fillRect(0, H / 2 - 1, W, 2); }
    if (t > WRITE + HOLD + PULL) open(); else requestAnimationFrame(frame);
  }
  function open() {
    if (over) return;
    over = true;
    intro.at = null;
    for (const type of skips) removeEventListener(type, skip, true);
    cover.classList.add('open');
    html.classList.remove('intro');
    window.intro = null;
    intro.done?.();
    setTimeout(() => cover.remove(), 1000);
  }
  const skips = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  const skip = event => {
    open();
    if (event.type !== 'pointerdown') return;
    // The tap that skips must not also press the link hidden underneath
    const swallow = e => { e.preventDefault(); e.stopPropagation(); };
    addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', swallow, true), 600);
  };
  for (const type of skips) addEventListener(type, skip, { capture: true, passive: true });
  requestAnimationFrame(frame);
}
