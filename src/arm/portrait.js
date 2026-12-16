// The photo redrawn as a single spiral. The line never lifts; it only gets thicker where the photo is dark.

const FACE = [.503, .288], CROP = .46; // where the face is in the photo, and how much of its width to draw

export function createPortrait(canvas, img) {
  const ctx = canvas.getContext('2d');
  let path = [], at = 0, time = 0, W = 0, H = 0;
  const seconds = 7;
  function prepare() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1d1a5b';
    const w = Math.round(W), h = Math.round(H), small = document.createElement('canvas');
    small.width = w; small.height = h;
    const s = small.getContext('2d', { willReadFrequently: true });
    // Draw the whole photo enlarged: cropping by source pixels is unreliable for responsive images
    const bigW = w / CROP, bigH = bigW * img.naturalHeight / img.naturalWidth;
    s.drawImage(img, w / 2 - bigW * FACE[0], h / 2 - bigH * FACE[1], bigW, bigH);
    const read = () => {
      const data = s.getImageData(0, 0, w, h).data, tone = new Float32Array(w * h);
      // a log curve opens up hair, shirt and shadows, as an engraver would
      for (let i = 0; i < tone.length; i++) tone[i] = Math.log1p(9 * (data[i * 4] * .3 + data[i * 4 + 1] * .59 + data[i * 4 + 2] * .11) / 255) / Math.log(10);
      return tone;
    };
    const sharp = read();
    s.drawImage(small, 0, 0, w, h, 0, 0, w / 14, h / 14);
    s.drawImage(small, 0, 0, w / 14, h / 14, 0, 0, w, h);
    const soft = read();
    const gap = Math.max(2.2, W / 150), out = Math.hypot(W, H) / 2 * 1.02;
    path = [];
    for (let a = 0; ;) {
      const r = gap * a / (Math.PI * 2);
      if (r > out) break;
      const x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r;
      const inside = x > 0 && y > 0 && x < W && y < H;
      const i = Math.min(h - 1, y | 0) * w + Math.min(w - 1, x | 0);
      const light = inside ? sharp[i] + (sharp[i] - soft[i]) * .55 : 0;
      const dark = 1 - Math.min(1, Math.max(0, (light - .22) / .68));
      path.push([x, y, inside ? gap * (.13 + .72 * dark) : 0]);
      a += 1.4 / Math.max(r, 1.4);
    }
  }
  function step(dt, instant) {
    if (at >= path.length) return false;
    time = instant ? seconds : Math.min(seconds, time + dt);
    const t = time / seconds, end = Math.max(2, Math.floor(path.length * t ** 1.7));
    for (let i = Math.max(1, at); i < end; i++) {
      const [x0, y0] = path[i - 1], [x, y, w] = path[i];
      if (!w) continue;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
    }
    at = end;
    return at < path.length;
  }
  function where() {
    if (!at || at >= path.length) return null;
    const box = canvas.getBoundingClientRect(), [x, y] = path[at];
    return [box.left + Math.min(W, Math.max(0, x)), box.top + Math.min(H, Math.max(0, y)), 0];
  }
  return { start() { prepare(); at = time = 0; ctx.clearRect(0, 0, W, H); }, stop() { at = path.length; }, step, where };
}
