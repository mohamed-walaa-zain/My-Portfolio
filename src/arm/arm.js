// The robot arm: a small WebGL renderer plus two-link inverse kinematics.
// It lives on a fixed layer above the page. The page itself is the plane z = 0, in CSS pixels,
// so the pen can touch any real element and its shadow falls on the real text.

const PART_VS = `
attribute vec4 p; // angle, along, cap cosine, cap sine
uniform vec3 a, b, hint;
uniform vec2 r, flat2, view;
uniform float square, cap, depth, shadow;
varying vec3 vN, vP;
float curve(float c) { return sign(c) * pow(abs(c), square); }
void main() {
  vec3 d = normalize(b - a);
  vec3 u = normalize(cross(d, hint));
  vec3 v = cross(u, d);
  float R = mix(r.x, r.y, p.y);
  vec3 ring = u * curve(cos(p.x)) * flat2.x + v * curve(sin(p.x)) * flat2.y;
  vec3 P = mix(a, b, p.y) + (ring * p.z + d * p.w * cap) * R;
  vN = normalize(u * cos(p.x) / flat2.x * p.z + v * sin(p.x) / flat2.y * p.z + d * p.w);
  vP = P;
  vec2 c = view * .5;
  if (shadow > .5) {
    vec2 s = P.xy + vec2(-.26, .42) * max(P.z, 0.);
    gl_Position = vec4((s / view * 2. - 1.) * vec2(1., -1.), 0., 1.);
  } else {
    float w = (depth - P.z) / depth;
    gl_Position = vec4((P.xy - c) / c * vec2(1., -1.), -P.z / depth * w * .9, w);
  }
}`;
const PART_FS = `
precision highp float;
uniform vec3 tint, lamp;
uniform vec2 view;
uniform float depth, shadow, gloss, night;
varying vec3 vN, vP;
void main() {
  if (shadow > .5) { gl_FragColor = vec4(clamp(vP.z / 420., 0., 1.), 0., 0., 1.); return; }
  vec3 N = normalize(vN);
  vec3 V = normalize(vec3(view * .5, depth) - vP);
  vec3 L = normalize(vec3(.4, -.62, .8));
  vec3 R = reflect(-V, N);
  float key = max(dot(N, L), 0.);
  float sky = .5 + .5 * dot(N, normalize(vec3(0., -.5, 1.)));
  vec3 col = tint * (mix(vec3(.58, .69, .73), vec3(1., 1.02, 1.03), sky) * .7 + vec3(1., .985, .96) * key * .42);
  // two softboxes, as in a product photograph
  float box = smoothstep(.62, .74, dot(R, L)) * .5 + smoothstep(.93, .97, dot(R, normalize(vec3(-.65, -.2, .7)))) * .35;
  float edge = pow(1. - clamp(dot(N, V), .12, 1.), 3.);
  col += box * gloss + edge * mix(vec3(.06, .3, .36), vec3(.86, .62, .3), .5 + .5 * N.y) * .35 * gloss;
  if (night > .5) {
    // At night the room is dim and green-blue, and the pen itself is the lamp
    vec3 to = lamp - vP;
    float d = length(to), near = 1. / (1. + d * d / 26000.);
    col = tint * (mix(vec3(.03, .08, .1), vec3(.12, .27, .31), sky) + vec3(.24, .38, .4) * key * .5);
    col += box * gloss * vec3(.24, .38, .4) + edge * vec3(.25, .75, .85) * .4 * gloss;
    col += (tint + .12) * vec3(1., .72, .36) * near * (max(dot(N, to / d), 0.) * 2.1 + .3);
    col += vec3(1., .88, .6) * smoothstep(26., 2., d);
  }
  gl_FragColor = vec4(col, 1.);
}`;
const SHADE_VS = `attribute vec4 p; varying vec2 uv; void main() { uv = p.xy * .5 + .5; gl_Position = vec4(p.xy, .99, 1.); }`;
const SHADE_FS = `
precision highp float;
uniform sampler2D map; uniform vec2 px; uniform vec3 lamp; uniform float night; varying vec2 uv;
vec2 ring(float radius) {
  vec2 sum = vec2(0.);
  for (int i = 0; i < 16; i++) {
    float f = float(i), q = sqrt((f + .5) / 16.), t = f * 2.39996;
    vec4 s = texture2D(map, uv + vec2(cos(t), sin(t)) * q * radius * px);
    sum += vec2(s.a, s.r);
  }
  return sum / 16.;
}
void main() {
  vec2 far = ring(30.), near = ring(5.);
  float high = far.x > 0. ? far.y / far.x : 0.;
  float a = mix(near.x * .34, far.x * .17, smoothstep(.03, .5, high));
  if (night > .5) {
    // Warm light on the page around the pen; the green-blue below gives way, or gold would turn olive
    float d = length(vec3(vec2(uv.x, 1. - uv.y) / px - lamp.xy, lamp.z + 6.));
    vec3 glow = vec3(1., .57, .24) * (.36 / (1. + d * d / 2600.) + .1 * exp(-d * d / 90000.)) * smoothstep(620., 60., d);
    glow += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255. * step(.002, glow.r);
    a *= .85 * smoothstep(0., 240., d);
    // Premultiplied: no channel may be brighter than alpha, or WebKit (every iPhone browser) garbles the page underneath
    vec3 c = max(glow, 0.) * (1. - a);
    gl_FragColor = vec4(c, max(a, max(c.r, max(c.g, c.b))));
    return;
  }
  gl_FragColor = vec4(vec3(.02, .17, .21) * a, a);
}`;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const len = a => Math.hypot(...a);
const unit = a => { const l = len(a) || 1; return a.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const SHELL = [.96, .99, .98], INK = [.03, .2, .25], METAL = [.95, .72, .38], SHEEN = [.1, .66, .64];

export function createArm(side) {
  const canvas = document.createElement('canvas');
  canvas.className = 'arm-layer';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;

  const program = (vs, fs) => {
    const prog = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(prog, shader);
    }
    gl.bindAttribLocation(prog, 0, 'p');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('Arm shader: ' + gl.getProgramInfoLog(prog));
    const names = {};
    for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(prog, i);
      names[name] = gl.getUniformLocation(prog, name);
    }
    return { prog, u: names };
  };
  const part = program(PART_VS, PART_FS), shade = program(SHADE_VS, SHADE_FS);

  // One rounded tube, reused for every part
  const rings = [], around = 40, verts = [], order = [];
  for (let i = 0; i <= 6; i++) rings.push([0, Math.sin(i / 6 * Math.PI / 2), -Math.cos(i / 6 * Math.PI / 2)]);
  for (let i = 0; i <= 6; i++) rings.push([1, Math.cos(i / 6 * Math.PI / 2), Math.sin(i / 6 * Math.PI / 2)]);
  rings.forEach(([along, c, s], j) => {
    for (let i = 0; i <= around; i++) {
      verts.push(i / around * Math.PI * 2, along, c, s);
      if (j && i) { const n = j * (around + 1) + i, m = n - around - 1; order.push(m - 1, m, n - 1, m, n, n - 1); }
    }
  });
  const buffer = (target, data) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
  const tube = buffer(gl.ARRAY_BUFFER, new Float32Array(verts));
  const quad = buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]));
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order));
  gl.enableVertexAttribArray(0);

  const map = gl.createTexture(), frame = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, map);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  let W = 0, H = 0, size = 1, depth = 2000, dead = false, night = false;
  function resize() {
    // The layer is sized by CSS (100lvh), so a phone's collapsing toolbar does not resize it
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    size = Math.min(1, .5 + W / 2400);
    depth = 1500 + W * .35;
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Math.ceil(W / 3), Math.ceil(H / 3), 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
  }
  canvas.addEventListener('webglcontextlost', () => { dead = true; canvas.remove(); });

  function pose([x, y, z], baseY) {
    const s = size, tip = [x, y, z];
    const lean = unit([.5 * side, -.34, 1]);
    const wrist = add(tip, lean, 148 * s);
    const L = 270 * s + W * .3;
    // The carriage rolls back off the page when the pen comes close, so the elbow stays clear of the text
    const edge = side > 0 ? W : 0;
    const out = Math.max(Math.abs(edge - x) + 70 * s, L * 1.15);
    const base = [x + side * Math.min(out, L * 1.9), baseY, 60 * s];
    const span = sub(base, wrist), d = Math.min(len(span), L * 1.99), dir = unit(span);
    const pole = unit(cross(cross(dir, unit([0, -.62, .8])), dir));
    const elbow = add(add(wrist, dir, d / 2), pole, Math.sqrt(Math.max(L * L - d * d / 4, 0)));
    const fore = unit(sub(elbow, wrist)), upper = unit(sub(base, elbow));
    const axis = unit(cross(fore, pole)), flip = unit(cross(lean, fore));
    const list = [];
    const tubeAt = (a, b, r, tint, o = {}) => list.push({ a, b, r: r.map(v => v * s), tint, hint: pole, flat: [1, 1], square: 1, cap: 1, gloss: 1, ...o });
    const joint = (at, ax, r, w) => {
      tubeAt(add(at, ax, -w * s), add(at, ax, w * s), [r, r], INK, { hint: pole, cap: .16 });
      tubeAt(add(at, ax, -(w + 3) * s), add(at, ax, (w + 3) * s), [r * .46, r * .46], METAL, { cap: .2 });
    };
    // upper arm
    tubeAt(add(elbow, upper, 8 * s), base, [33, 46], SHELL, { square: .62, flat: [.78, 1] });
    joint(elbow, axis, 37, 33);
    // forearm, with a seam and one coloured band
    tubeAt(add(wrist, fore, 10 * s), elbow, [17, 31], SHELL, { square: .62, flat: [.8, 1] });
    const band = L * .2;
    tubeAt(add(wrist, fore, band), add(wrist, fore, band + 9 * s), [17 + 14 * .2 + 1.6, 17 + 14 * .2 + 1.8], SHEEN, { square: .62, flat: [.8, 1], cap: .1 });
    tubeAt(add(wrist, fore, band + 17 * s), add(wrist, fore, band + 19 * s), [17 + 14 * .23 + .8, 17 + 14 * .23 + .8], INK, { square: .62, flat: [.8, 1], cap: .05 });
    joint(wrist, flip, 19, 17);
    // hand and pen
    tubeAt(add(tip, lean, 92 * s), add(tip, lean, 134 * s), [12.5, 14], SHELL, { cap: .5 });
    tubeAt(add(tip, lean, 88 * s), add(tip, lean, 91 * s), [12.8, 12.8], INK, { cap: .1 });
    tubeAt(add(tip, lean, 30 * s), add(tip, lean, 92 * s), [6.4, 8.4], INK, { cap: .3, gloss: 1.6 });
    tubeAt(add(tip, lean, 27 * s), add(tip, lean, 31 * s), [6.8, 6.8], SHEEN, { cap: .1 });
    tubeAt(add(tip, lean, 2.4 * s), add(tip, lean, 28 * s), [1.5, 5.8], METAL, { gloss: 1.4 });
    return list;
  }

  function draw(tip, baseY) {
    if (dead || !W) return;
    const parts = pose(tip, baseY);
    const { u, prog } = part;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, tube);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(u.view, W, H);
    gl.uniform1f(u.depth, depth);
    gl.uniform1f(u.night, +night);
    gl.uniform3f(u.lamp, tip[0], tip[1], tip[2] + 4);
    const all = shadow => {
      gl.uniform1f(u.shadow, shadow);
      for (const q of parts) {
        gl.uniform3fv(u.a, q.a); gl.uniform3fv(u.b, q.b); gl.uniform3fv(u.hint, q.hint);
        gl.uniform2fv(u.r, q.r); gl.uniform2fv(u.flat2, q.flat); gl.uniform3fv(u.tint, q.tint);
        gl.uniform1f(u.square, q.square); gl.uniform1f(u.cap, q.cap); gl.uniform1f(u.gloss, q.gloss);
        gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0);
      }
    };
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, Math.ceil(W / 3), Math.ceil(H / 3));
    gl.disable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT);
    all(1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(shade.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(shade.u.px, 1 / W, 1 / H);
    gl.uniform1f(shade.u.night, +night);
    gl.uniform3f(shade.u.lamp, ...tip);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, tube);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    all(0);
  }
  const clear = () => { if (!dead) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } };
  return { canvas, resize, draw, clear, set night(v) { night = v; }, get width() { return W; }, get height() { return H; }, get size() { return size; } };
}
