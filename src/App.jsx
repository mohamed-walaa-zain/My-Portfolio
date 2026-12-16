import brandSvg from './brand-svg.js';
import React, { useEffect, useState } from 'react';
import Projects from './Projects.jsx';
import Results from './Results.jsx';
import Skills from './Skills.jsx';
import Faq from './Faq.jsx';
import Contact from './Contact.jsx';
import Signature from './Signature.jsx';
import Sheet from './Sheet.jsx';
import { config } from './config.js';
import CaseStudy from './CaseStudy.jsx';
const anchors = ['projects', 'results', 'skills', 'faq', 'contact'];

export default function App({ lang, page, t, signature }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    try { localStorage.setItem('mwz-language', lang); } catch { /* Storage may be unavailable. */ }
  }, [lang]);
  return <>
    <a className="skip" href="#main">{t.skip}</a>
    <header className="topbar" id="top" onKeyDown={event => { if (event.key === 'Escape') setMenu(false); }}>
      <div className="wrap nav">
        <a className="logo" href={page === 'home' ? '#top' : '/My-Portfolio/en/'} aria-label={'MWZ — ' + t.contact.name}>
          <span className="inline-brand" aria-hidden="true" dangerouslySetInnerHTML={{__html:brandSvg}} />
        </a>
        <nav aria-label={t.menu} id="mobile-menu" className={menu ? 'navigation open' : 'navigation'}>
          {anchors.map((id, index) => <a key={id} href={(page === 'home' ? '' : '/My-Portfolio/en/') + '#' + id} onClick={() => setMenu(false)}>{t.nav[index]}</a>)}
        </nav>
        <div className="nav-actions">
          <a className="language" href={lang === 'en' ? '/My-Portfolio/ar/' + (page === 'home' ? '' : '#projects') : '/My-Portfolio/en/'} aria-label={t.language + ' — ' + t.languageLabel} lang={lang === 'en' ? 'ar' : 'en'}>{t.language}</a>
          <a className="button compact" href={'mailto:' + config.email}>{t.email}</a>
          <button className="menu-button" aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? t.close : t.menu} onClick={() => setMenu(!menu)}>{menu ? t.close : t.menu}</button>
        </div>
      </div>
    </header>
    <main id="main">
      {page === 'home' ? <><section className="hero wrap" aria-labelledby="hero-title">
        <h1 id="hero-title"><span className="sr-only">{t.contact.name}</span><Signature data={signature} /></h1>
        <div className="hero-content">
          <p className="role">{t.footer}</p>
          <p className="lead">{t.hero.title}</p>
          <div className="actions">
            <a className="button" href="#projects">{t.hero.projects}</a>
            {config.cvFile && <a className="button secondary" href={config.cvFile} download>{t.cv}</a>}
          </div>
          <p className="availability"><span aria-hidden="true" />{t.hero.availability}</p>
        </div>
        <figure className="portrait">
          <div className="print">
            <img src={config.portrait} srcSet={config.portraitSet} sizes="(max-width: 560px) calc(100vw - 40px), 340px" width="700" height="875" alt={t.hero.photo} fetchPriority="high" />
            <canvas aria-hidden="true" />
          </div>
          <button className="text-button" id="draw-portrait" type="button" hidden aria-pressed="false" data-draw={t.hero.draw} data-photo={t.hero.photoBack}>{t.hero.draw}</button>
        </figure>
        <ul className="proof">{t.hero.proof.map(proof => <li key={proof.value}>
          <strong dir="ltr">{proof.value}</strong><p>{proof.text}<small>{proof.note}</small></p>
        </li>)}</ul>
      </section>
      <Projects t={t} /><Results t={t} /><Skills t={t} /><Faq t={t} /><Sheet t={t} /></> : page === '404' ? <section className="case-study wrap"><h1>{t.caseStudy.notFound}</h1><a className="text-link" href="/My-Portfolio/en/">{t.caseStudy.returnHome}</a></section> : <CaseStudy id={page} t={t} />}
      <Contact t={t} />
    </main>
    <button id="arm-toggle" type="button" hidden data-park={t.arm.park} data-wake={t.arm.wake} />
  </>;
}
