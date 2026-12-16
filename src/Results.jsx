import React, { useState } from 'react';
export default function Results({ t }) {
  const r = t.results;
  const [run, setRun] = useState(0); // each run restarts the bars, which then grow for exactly the measured time
  return <section className="section wrap" id="results" aria-labelledby="results-title">
    <div className="section-heading"><h2 id="results-title">{r.title}</h2><p>{r.intro}</p></div>
    <div className={'result-grid' + (run ? ' racing' : '')} key={run}>{[[r.home, 3.161, 1.813], [r.shop, 2.262, 1.658]].map(([title, before, after]) => <div className="result-chart" key={title}>
      <h3>{title}</h3>
      {[[r.before, before, false], [r.after, after, true]].map(([label, value, isAfter]) => <div className="bar-row" key={label}>
        <div className="bar-label"><span>{label}</span><strong><bdi>{value.toFixed(3)}</bdi> {r.seconds}</strong></div>
        <div className="bar-track" aria-hidden="true"><span className={'bar' + (isAfter ? ' after' : '')} style={{ width: (value / 3.161 * 100) + '%', '--seconds': value + 's' }} /></div>
      </div>)}
    </div>)}</div>
    <button className="button secondary race" type="button" data-race onClick={() => setRun(run + 1)}>{r.race}</button>
    <p className="results-note">{r.note}<br />{r.caveat}</p>
  </section>;
}
