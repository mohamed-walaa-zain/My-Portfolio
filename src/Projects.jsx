import React from 'react';
import DeferredImage from './DeferredImage.jsx';
import Demo from './Demo.jsx';
import Slot from './Slot.jsx';
import { getProjects } from './project-data.js';
import ProjectLinks from './ProjectLinks.jsx';

export default function Projects({ t }) {
  return <section className="section wrap" id="projects" aria-labelledby="projects-title">
    <span id="work" className="anchor-alias" aria-hidden="true" />
    <div className="section-heading"><h2 id="projects-title">{t.projects.title}</h2><p>{t.projects.intro}</p></div>
    <div className="project-list">{getProjects(t).filter(p => p.id !== 'batman').map(p => <article key={p.id} className="project" aria-labelledby={p.id + '-title'}>
      <div className="project-content">
        <h3 id={p.id + '-title'}>{p.name}</h3><p className="project-kind">{p.kind}</p>
        <p className="project-description">{p.description}</p>
        <ul className="stats">{p.stats.map(([value, label]) => <li key={label}><strong dir="ltr">{value}</strong> {label}</li>)}</ul>
        <ProjectLinks project={p} t={t} />
        {p.image && <figure className="shot">{p.id === 'masr' ? <img src={p.image} srcSet={p.srcSet} sizes={p.sizes} width={p.width} height={p.height} loading="lazy" alt={p.alt} /> : <DeferredImage src={p.image} srcSet={p.srcSet} sizes={p.sizes} width={p.width} height={p.height} loading="lazy" alt={p.alt} />}<figcaption>{p.imageLabel}</figcaption></figure>}
        {p.id === 'order' && <div className="order-flow"><ol>{t.projects.flow.map(state => <li key={state}>{state}</li>)}</ol><p>{t.projects.cancel}</p></div>}
        <ul className="tags">{p.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        <details className="project-details" id={p.id + '-details'}><summary>{t.projects.details}<span className="sr-only"> — {p.name}</span></summary>{p.story.map(text => <p key={text}>{text}</p>)}<ul>{p.facts.map(f => <li key={f}>{f}</li>)}</ul><a className="text-link" href={p.caseHref} lang="en">{t.projects.fullCaseStudy}</a></details>
      </div>
      <Slot id={p.id} />
    </article>)}
      <div className="stage-column" aria-hidden="true"><div className="stage" /></div>
    </div>
    <div className="more"><h3>{t.projects.more.title}</h3><ul>{t.projects.more.items.map(item => <li key={item.name}><h4>{item.name}</h4><p>{item.text}</p><div className="project-links">
      {item.live && <a className="text-link" href={item.live} target="_blank" rel="noreferrer">{t.projects.more.live}<span className="sr-only"> — {item.name}</span></a>}
      <a className="text-link" href={item.source} target="_blank" rel="noreferrer">{t.projects.source}<span className="sr-only"> — {item.name}</span></a></div></li>)}</ul></div>
    <Demo t={t} />
  </section>;
}
