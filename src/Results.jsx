import React, { useState } from 'react';

const fives = count => Array.from({ length: Math.ceil(count / 5) }, (_, i) => Math.min(5, count - i * 5));

export default function Results({ t }) {
  const r = t.results;
  const [run, setRun] = useState(0); // each run restarts the bars, which then grow for exactly the measured time
  return <section className="section wrap" id="results" aria-labelledby="results-title">
    <div className="section-heading"><h2 id="results-title">{r.title}</h2><p>{r.intro}</p></div>
    <div className="tallies">{r.tallies.map(row => <div className="tally-row" key={row.name}>
      <div><h3><bdi>{row.name}</bdi> <strong>{row.count}</strong><span className="sr-only"> {r.unit}</span></h3><p>{row.text}</p>
        <a className="text-link" href={row.href} target="_blank" rel="noreferrer">{r.check}<span className="sr-only"> — {row.name}</span></a></div>
      <div className="tally" aria-hidden="true">{fives(row.count).map((n, i) => <i key={i} data-n={n < 5 ? n : undefined} />)}</div>
    </div>)}</div>
    <p className="results-note">{r.method}</p>
    <div className="speed" id="speed"><h3>{r.speed}</h3><p>{r.speedIntro}</p>
      <div className={'result-grid' + (run ? ' racing' : '')} key={run}>{[[r.home, 3.161, 1.813], [r.shop, 2.262, 1.658]].map(([title, before, after]) => <div className="result-chart" key={title}>
        <h4>{title}</h4>
        {[[r.before, before, false], [r.after, after, true]].map(([label, value, isAfter]) => <div className="bar-row" key={label}>
          <div className="bar-label"><span>{label}</span><strong><bdi>{value.toFixed(3)}</bdi> {r.seconds}</strong></div>
          <div className="bar-track" aria-hidden="true"><span className={'bar' + (isAfter ? ' after' : '')} style={{ width: (value / 3.161 * 100) + '%', '--seconds': value + 's' }} /></div>
        </div>)}
      </div>)}</div>
      <button className="button secondary race" type="button" data-race onClick={() => setRun(run + 1)}>{r.race}</button>
      <p className="results-note">{r.note}<br />{r.caveat}</p>
    </div>
  </section>;
}
