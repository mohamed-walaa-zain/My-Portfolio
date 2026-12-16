import React from 'react';
// A project's one-line drawing. Decorative: the project text says everything it says.
export default function Slot({ id }) {
  return <div className="slot" data-figure={id}><img src={`/My-Portfolio/images/line-${id}.svg`} width="430" height="430" loading="lazy" alt="" /></div>;
}
