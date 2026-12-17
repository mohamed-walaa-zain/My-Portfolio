import React, { useEffect, useState } from 'react';

const films = { dark: '#05222b', light: '#e2eae9' };

// Dark is the default and needs no attribute; the head script restores a saved light choice before the first paint.
export default function Theme({ t }) {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.dataset.theme === 'light'), []);
  const flip = event => {
    const html = document.documentElement, next = light ? 'dark' : 'light';
    const apply = () => {
      html.dataset.theme = next;
      document.querySelector('meta[name=theme-color]').content = films[next];
      dispatchEvent(new Event('themechange'));
    };
    try { localStorage.setItem('mwz-theme', next); } catch { /* Storage may be unavailable. */ }
    setLight(!light);
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const b = event.currentTarget.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    html.classList.add('theming');
    const change = document.startViewTransition(apply);
    change.ready.then(() => html.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] }, { duration: 500, easing: 'cubic-bezier(.77,0,.175,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    change.finished.finally(() => html.classList.remove('theming'));
  };
  return <button className="theme" type="button" onClick={flip} aria-label={light ? t.theme.dark : t.theme.light}>
    <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" /></svg>
    <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5a8.7 8.7 0 1 0 10.7 10.7z" /></svg>
  </button>;
}
