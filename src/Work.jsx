import React from 'react';
export default function Work({ t, lang }) {
  const w = t.work;
  const day = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return <section className="section wrap" id="work-notes" aria-labelledby="work-notes-title">
    <div className="section-heading"><h2 id="work-notes-title">{w.title}</h2><p>{w.intro}</p></div>
    <ol className="method">{w.steps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p><a className="text-link" href={step.href} target="_blank" rel="noreferrer">{step.proof}</a></li>)}</ol>
    <h3>{w.logTitle}</h3>
    <ul className="log">{w.log.map(entry => <li key={entry.href}><time dateTime={entry.date}>{day.format(new Date(entry.date))}</time><p><strong>{entry.name}</strong><br />{entry.text}</p>
      <a className="text-link" href={entry.href} target="_blank" rel="noreferrer">{w.logLink}<span className="sr-only"> — {entry.name}</span></a></li>)}</ul>
  </section>;
}
