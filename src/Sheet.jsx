import React from 'react';
export default function Sheet({ t }) {
  const s = t.sheet;
  return <section className="sheet wrap" aria-labelledby="sheet-title">
    <div><h2 id="sheet-title">{s.title}</h2><p>{s.text}</p><p className="keys">{s.keys}</p><button className="button secondary" id="clear-sheet" type="button">{s.clear}</button></div>
    <canvas tabIndex="0" role="application" aria-label={s.label} />
  </section>;
}
