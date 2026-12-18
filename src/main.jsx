import './fonts.css';
import './style.css';
import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

const root = document.getElementById('root');
const lang = root.dataset.lang || 'en', page = root.dataset.page || 'home';
// Each page only needs its own language
Promise.all(lang === 'ar'
  ? [import('./ar.json'), import('./signature-ar.json')]
  : [import('./en.json'), import('./signature-en.json')]).then(([t, signature]) => {
  const app = <App lang={lang} page={page} t={t.default} signature={signature.default} />;
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
});

// The arm loads after the page is usable, and only adds to it
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// If the arm fails at any point, show everything it was holding back for the pen
const plain = error => {
  console.warn(error);
  if (window.intro) window.intro.coming = false;
  document.documentElement.classList.remove('inking', 'living');
  document.querySelector('.tallies')?.classList.remove('waiting');
  document.querySelectorAll('.arm-layer, canvas.line').forEach(el => el.remove());
  document.getElementById('arm-toggle').hidden = true;
};
const begin = () => import('./arm/stage.js').then(stage => stage.start({ calm, plain })).catch(plain);
const soon = () => (window.requestIdleCallback || (run => setTimeout(run, 1)))(begin, { timeout: 1500 });
if (window.intro) begin(); // the arm writes the logo
else if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
