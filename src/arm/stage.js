// Connects the arm, the line and the page. Everything here is an enhancement:
// the page is complete, readable and clickable without this file.
import { createArm } from './arm.js';
import { createLine, tint } from './line.js';
import { createSheet } from './sheet.js';

const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const inView = (el, part = 0) => { const b = el.getBoundingClientRect(); return b.bottom > innerHeight * part && b.top < innerHeight * (1 - part); };

export function start({ calm, plain }) {
  const html = document.documentElement;
  const side = html.dir === 'rtl' ? -1 : 1;
  const wide = matchMedia('(min-width: 1000px)');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, on: false, zone: null };
  const night = () => html.dataset.theme !== 'light';
  tint();
  let light = [.6, .8], scrolled = scrollY, running = false, last = 0, awake = 0;
  const wake = (ms = 0) => {
    awake = Math.max(awake, performance.now() + ms);
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
  };

  /* ---- The arm ---- */
  const toggle = $('#arm-toggle');
  let arm = null, tip = null, base = innerHeight / 2, baseV = 0, lock = 0, held = null, look = null;
  let wanted = true;
  try { wanted = localStorage.getItem('mwz-arm') !== 'off'; } catch { /* Storage may be unavailable. */ }
  function mount() {
    if (calm || !wanted || arm) return;
    try { arm = createArm(side); } catch (error) { console.warn(error); }
    if (!arm) return;
    document.body.append(arm.canvas);
    arm.resize();
    arm.night = night();
    tip = { x: side > 0 ? innerWidth + 160 : -160, y: innerHeight * .4, z: 120, vx: 0, vy: 0, vz: 0 };
  }
  mount();
  if (arm || (!calm && !wanted)) {
    const label = () => { toggle.textContent = wanted ? toggle.dataset.park : toggle.dataset.wake; };
    toggle.hidden = false;
    label();
    toggle.addEventListener('click', () => {
      wanted = !wanted;
      try { localStorage.setItem('mwz-arm', wanted ? 'on' : 'off'); } catch { /* Storage may be unavailable. */ }
      if (wanted) mount(); else { arm?.canvas.remove(); arm = null; }
      label(); wake(900);
    });
  }

  /* ---- Things the pen can be busy with. Each gives a position, or null when it is done ---- */
  const jobs = [];

  // The opening (src/intro.js) says where the pen should be, and starts writing once it has arrived
  const opening = window.intro;
  if (opening && !arm) opening.coming = false; // the logo need not wait for a pen that will not come
  if (opening) {
    const job = { step() { if (held === job && lock === 1) opening.go = true; return window.intro === opening; }, where: () => opening.at };
    jobs.push(job);
  }

  const signature = $('.signature');
  const name = signature && (() => {
    const strokes = $$('.pen path', signature).map(el => ({ el, length: el.getTotalLength() }));
    let clock = -1, at = null, waited = 0;
    const speed = strokes.reduce((n, s) => n + s.length, 0) / 3.1;
    const plan = [];
    let t = 0;
    strokes.forEach((s, i) => {
      const a = s.el.getPointAtLength(0);
      if (i) { const z = strokes[i - 1].el.getPointAtLength(strokes[i - 1].length); plan.push({ t, d: .012 + Math.hypot(a.x - z.x, a.y - z.y) / speed / 3.4, from: z, to: a }); t += plan.at(-1).d; }
      plan.push({ t, d: s.length / speed, stroke: s }); t += s.length / speed;
    });
    return {
      begin() { for (const s of strokes) s.el.style.strokeDashoffset = 1.03; html.classList.add('inking'); clock = waited = 0; at = null; },
      finish() { html.classList.remove('inking'); clock = -1; at = null; },
      get active() { return clock >= 0; },
      step(dt) {
        if (clock < 0) return false;
        // wait for the pen to arrive before any ink appears
        if (clock === 0 && arm && (held !== name || lock < 1) && waited < 1.2 && inView(signature)) {
          at = plan[0].stroke.el.getPointAtLength(0); waited += dt;
          return true;
        }
        clock += dt;
        for (const p of plan) {
          if (clock < p.t) break;
          const f = clamp((clock - p.t) / p.d, 0, 1);
          if (p.stroke) {
            if (p.done && f === 1) continue;
            p.stroke.el.style.strokeDashoffset = 1.03 * (1 - f); p.done = f === 1;
            at = p.stroke.el.getPointAtLength(p.stroke.length * f); at.z = 0;
          } else { at = { x: p.from.x + (p.to.x - p.from.x) * f, y: p.from.y + (p.to.y - p.from.y) * f, z: Math.sin(f * Math.PI) * 14 }; }
        }
        if (clock > t) { this.finish(); for (const p of plan) p.done = false; }
        return true;
      },
      where() {
        if (clock < 0 || !at || !inView(signature)) return null;
        const b = signature.getBoundingClientRect(), v = signature.viewBox.baseVal, k = b.width / v.width;
        return [b.left + (at.x - v.x) * k, b.top + (at.y - v.y) * k, at.z || 0];
      },
    };
  })();
  if (name) {
    clearTimeout(window.inkFallback);
    const write = () => { if (calm || scrollY > innerHeight) name.finish(); else { name.begin(); wake(); } };
    if (opening) opening.done = write; else write();
    signature.addEventListener('click', () => { if (!calm && !name.active) { name.begin(); wake(); } });
    jobs.push(name);
  }

  // One line for every project: a sticky sheet on wide screens, inside each project on small ones
  const slots = $$('.slot'), stage = $('.stage');
  if (slots.length && !calm) html.classList.add('living');
  let line = null;
  if (slots.length && !calm) {
    const canvas = document.createElement('canvas');
    canvas.className = 'line';
    canvas.setAttribute('aria-hidden', 'true');
    line = createLine(canvas, calm);
    jobs.push(line);
    let px = 0, py = 0;
    canvas.addEventListener('pointerenter', e => { px = e.clientX; py = e.clientY; });
    canvas.addEventListener('pointerdown', e => {
      const b = canvas.getBoundingClientRect();
      px = e.clientX; py = e.clientY;
      for (const [dx, dy] of [[22, 0], [-22, 0], [0, 22], [0, -22]]) line.pluck(px - b.left, py - b.top, dx, dy);
      wake();
    });
    canvas.addEventListener('pointermove', e => {
      const b = canvas.getBoundingClientRect();
      line.pluck(e.clientX - b.left, e.clientY - b.top, e.clientX - px, e.clientY - py);
      px = e.clientX; py = e.clientY;
      wake();
    });
  }
  function place() {
    if (!line) return;
    const { canvas } = line, middle = innerHeight * .52;
    const home = stage && wide.matches ? stage : null;
    const near = slots.map(el => { const b = (home ? el.closest('.project') : el).getBoundingClientRect(); return { el, b, d: Math.max(b.top - middle, middle - b.bottom, 0) }; })
      .filter(({ b }) => b.top < innerHeight * (home ? .85 : .72) && b.bottom > innerHeight * .12).sort((a, b) => a.d - b.d)[0];
    const parent = home || near?.el;
    if (!parent || !near) return;
    if (canvas.parentNode !== parent) {
      canvas.parentNode?.classList.add('done');
      parent.append(canvas);
      line.resize();
      if (!home) line.blank();
    }
    if (line.id !== near.el.dataset.figure) { line.show(near.el.dataset.figure); wake(); }
  }

  const paper = $('.sheet canvas');
  let sheet = null;
  if (paper) {
    sheet = createSheet(paper);
    sheet.resize();
    $('#clear-sheet').addEventListener('click', () => sheet.clear());
    paper.addEventListener('keydown', () => wake(300));
    jobs.push(sheet);
    new IntersectionObserver((seen, watcher) => { if (seen.some(s => s.isIntersecting)) { watcher.disconnect(); if (!calm) { sheet.invite(); wake(); } } }, { threshold: .5 }).observe(paper);
  }

  // The receipt in the safe-retry demo, and the loading race
  let trace = null;
  jobs.push({
    step(dt) { if (trace && (trace.t += dt) > trace.d) trace = null; return !!trace; },
    where() { return trace && trace.at(clamp(trace.t / trace.d, 0, 1)); },
  });
  document.addEventListener('click', e => {
    if (calm) return;
    if (e.target.closest('[data-trace]')) {
      const path = $('.receipt path'), length = path.getTotalLength();
      trace = { t: 0, d: 1.1, at: f => { const p = path.getPointAtLength(length * f).matrixTransform(path.getScreenCTM()); return [p.x, p.y, 0]; } };
      wake();
    } else if (e.target.closest('[data-race]')) {
      const bar = $('.bar.after');
      trace = { t: 0, d: 1.813, at: f => { const b = bar.parentNode.getBoundingClientRect(), w = b.width * 1.813 / 3.161 * f; return [side > 0 ? b.left + w : b.right - w, b.top + b.height / 2, 0]; } };
      wake();
    }
  });

  // The tallies are counted once, by the pen, when they first come into view
  const tallies = $('.tallies');
  if (tallies && !calm) {
    tallies.classList.add('waiting');
    new IntersectionObserver((seen, watcher) => {
      if (!seen.some(s => s.isIntersecting)) return;
      watcher.disconnect();
      tallies.classList.replace('waiting', 'counting');
      const first = $('.tally', tallies);
      trace = { t: 0, d: 1.5, at: f => { const b = first.getBoundingClientRect(); return [side > 0 ? b.left + b.width * f : b.right - b.width * f, b.top + b.height * (.5 + .4 * Math.sin(f * 26)), 0]; } };
      wake();
    }, { threshold: .25 }).observe(tallies);
  }

  /* ---- Attention: the pen goes where the visitor points, presses or tabs ---- */
  const targets = 'a, button:not(:disabled), summary';
  const notice = (el, ms = 850) => { look = { el, since: performance.now(), until: performance.now() + ms }; wake(ms); };
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest?.(targets);
    if (el && look?.el !== el) notice(el);
    if (!el && look?.el) look.until = Math.min(look.until, performance.now() + 180);
  });
  document.addEventListener('focusin', e => { if (e.target.matches(targets) && e.target.matches(':focus-visible')) notice(e.target, 1600); });
  document.addEventListener('pointerdown', e => {
    if (calm || e.button || e.target.closest('.sheet canvas')) return;
    const now = performance.now();
    look = { point: [e.clientX, e.clientY], since: now, until: now + (e.pointerType === 'mouse' ? 320 : 750) };
    const dab = document.createElement('span');
    dab.className = 'dab';
    dab.style.left = e.pageX + 'px'; dab.style.top = e.pageY + 'px';
    dab.addEventListener('animationend', () => dab.remove());
    document.body.append(dab);
    wake(900);
  });
  for (const el of $$('details')) el.addEventListener('toggle', () => { if (el.open && performance.now() > 1500) { look = { pull: el, since: performance.now(), until: performance.now() + 700 }; wake(900); } });

  function attention(now) {
    if (!look || now > look.until) { look = null; return null; }
    const t = (now - look.since) / 1000;
    if (look.point) return [...look.point, t < .16 ? 0 : 16];
    const b = (look.el || look.pull).getBoundingClientRect();
    if (look.pull) return [side > 0 ? b.right - 10 : b.left + 10, b.top + b.height * clamp(t / .5, 0, 1), 2];
    const f = clamp((t - .12) / .3, 0, 1), width = Math.min(b.width, 420);
    const x = side > 0 ? b.left + width * f : b.right - width * f;
    return [x, b.bottom + 1, f < 1 ? 1 : 12];
  }

  /* ---- Light: the ink shines towards the pointer, or with the scroll on a phone ---- */
  const gradient = $('#sheen');
  function shine(x, y) {
    if (line) {
      const b = line.canvas.getBoundingClientRect(), dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2, l = Math.hypot(dx, dy) || 1;
      light = [dx / l, dy / l];
      if (b.bottom > 0 && b.top < innerHeight && b.width) line.light = light;
    }
    gradient?.setAttribute('gradientTransform', `translate(${Math.round((x / innerWidth - .5) * 5200)} 0)`);
  }
  document.addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.on = e.pointerType === 'mouse';
    mouse.zone = mouse.on ? e.target.closest?.('.signature, .stage, .slot, .sheet canvas') : null;
    mouse.moved = performance.now();
    if (look?.point && e.buttons) { look.point = [mouse.x, mouse.y]; look.until = performance.now() + 500; }
    if (!calm) { shine(mouse.x, mouse.y); wake(mouse.zone ? 1700 : 0); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.zone = null; wake(); });
  addEventListener('scroll', () => {
    const d = scrollY - scrolled;
    scrolled = scrollY;
    mouse.zone = null;
    if (tip) { tip.vy -= clamp(d, -60, 60) * 9; baseV -= clamp(d, -60, 60) * 5; }
    if (!mouse.on && !calm) { const a = scrollY / 260; shine(innerWidth * (.5 + .5 * Math.sin(a)), innerHeight * (.5 + .5 * Math.cos(a))); }
    place(); wake(300);
  }, { passive: true });

  /* ---- One loop, asleep whenever nothing moves ---- */
  function loop(now) {
    // real time, so a slow device drops frames instead of playing in slow motion
    const dt = clamp((now - last) / 1000, .001, .3);
    last = now;
    let busy = now < awake;
    try {
      for (const job of jobs) if (job.step(dt)) busy = true;
      const steps = Math.ceil(dt / .02);
      for (let i = 1; arm && i <= steps; i++) if (moveArm(dt / steps, now, i === steps)) busy = true;
    } catch (error) { running = true; plain(error); return; } // stays "running", so nothing wakes the loop again
    if (busy) requestAnimationFrame(loop); else running = false;
  }
  const peeks = () => innerWidth >= 1420;
  function moveArm(dt, now, paint) {
    const W = arm.width, H = arm.height;
    let target = null, speed = 13, exact = null;
    const seen = attention(now);
    const job = jobs.find(j => j.where && j.where());
    if (seen && !name?.active && !window.intro) { target = seen; speed = 20; }
    else if (job) { target = job.where(); exact = job; speed = 16; }
    else if (mouse.zone && (sheet?.holding || now - mouse.moved < 1600)) { target = [mouse.x, mouse.y, sheet?.holding ? 0 : 20]; speed = sheet?.holding ? 45 : 17; }
    const parked = !target;
    if (parked) { // with a wide margin the pen waits in view, otherwise it leaves the page completely
      const rest = peeks() ? -76 : 190;
      target = [side > 0 ? W + rest : -rest, H * .6, 34]; speed = 5; }
    if (held !== exact) { held = exact; lock = 0; }
    ['x', 'y', 'z'].forEach((k, i) => {
      const v = 'v' + k;
      tip[v] += (speed * speed * (target[i] - tip[k]) - 2 * speed * tip[v]) * dt;
      tip[k] += tip[v] * dt;
    });
    if (exact) {
      const gap = Math.hypot(tip.x - target[0], tip.y - target[1]);
      if (lock || gap < 60) lock = Math.min(1, lock + dt / .22);
      const k = lock * lock;
      tip.x += (target[0] - tip.x) * k; tip.y += (target[1] - tip.y) * k; tip.z += (target[2] - tip.z) * k;
    }
    tip.z = Math.max(0, tip.z);
    baseV += (36 * (tip.y * .75 + H * .04 - base) - 9 * baseV) * dt;
    base += baseV * dt;
    const still = Math.abs(tip.vx) + Math.abs(tip.vy) + Math.abs(tip.vz) + Math.abs(baseV) < 1.5;
    if (parked && still && !peeks()) { arm.clear(); return false; }
    if (paint) arm.draw([tip.x, tip.y, tip.z], base);
    return !still || !!exact;
  }

  addEventListener('themechange', () => { tint(); if (arm) arm.night = night(); line?.refresh(); sheet?.redraw(); wake(300); });

  let queued = 0;
  addEventListener('resize', () => {
    clearTimeout(queued);
    queued = setTimeout(() => { arm?.resize(); line?.canvas.parentNode && line.resize(); sheet?.resize(); place(); wake(200); }, 120);
  });
  if (!calm) shine(innerWidth * .7, innerHeight * .3);
  place();
  wake(400);
}
