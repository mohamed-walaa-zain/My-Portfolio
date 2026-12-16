import React from 'react';
import { config } from './config.js';
export default function Skills({ t }) {
  const skills = t.skills;
  return <section className="section wrap" id="skills" aria-labelledby="skills-title">
    <span id="about" className="anchor-alias" aria-hidden="true" />
    <div className="profile">
      {config.aboutPortrait && <figure><img src={config.aboutPortrait} srcSet={config.aboutPortraitSet} sizes="(max-width: 800px) calc(100vw - 40px), 420px" width="700" height="875" loading="lazy" alt={skills.aboutAlt} /></figure>}
      <div><h2 id="skills-title">{skills.title}</h2><p>{skills.bio} {skills.armNote}</p><p>{skills.opportunities}</p><p className="place">{skills.location}</p></div>
    </div>
    <h3>{skills.howTitle}</h3>
    <ol className="method">{skills.how.map(step => <li key={step.title}><h4>{step.title}</h4><p>{step.text}</p></li>)}</ol>
    <h3>{skills.capabilities}</h3>
    <div className="tools">{skills.groups.map(group => <div key={group.title}><h4>{group.title}</h4><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></div>)}</div>
    <div className="education"><div><h3>{skills.education}</h3><p>{skills.degree}<br />{skills.university}</p>{skills.coursework && <p>{skills.coursework}</p>}</div><div><h3>{skills.study}</h3>{config.learningSource && <p><a className="text-link" href={config.learningSource} target="_blank" rel="noreferrer"><bdi>{skills.learningSource}</bdi></a></p>}</div></div>
  </section>;
}
