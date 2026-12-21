import './fonts.css';
import './style.css';
import React, { useEffect } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

const root = document.getElementById('root');
const lang = root.dataset.lang || 'en', page = root.dataset.page || 'home';
// Tells the arm when React has taken over the page
const Page = ({ done, ...props }) => { useEffect(() => { done(); }, [done]); return <App {...props} />; };
// Each page only needs its own language
const ready = Promise.all(lang === 'ar'
  ? [import('./ar.json'), import('./signature-ar.json')]
  : [import('./en.json'), import('./signature-en.json')]).then(([t, signature]) => new Promise(done => {
  const app = <Page done={done} lang={lang} page={page} t={t.default} signature={signature.default} />;
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}));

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
// Downloads alongside the page, but starts after React: what the arm adds earlier makes React rebuild the page and drop it
const begin = () => Promise.all([import('./arm/stage.js'), ready]).then(([stage]) => stage.start({ calm, plain })).catch(plain);
const soon = () => (window.requestIdleCallback || (run => setTimeout(run, 1)))(begin, { timeout: 1500 });
if (window.intro) begin(); // the arm writes the logo
else if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
