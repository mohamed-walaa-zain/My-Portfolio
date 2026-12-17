import React from 'react';

// The name as pen strokes. The outline is the ink; the mask follows the pen's path so the arm can write it.
// Without JavaScript the mask is never applied and the name is simply there.
export default function Signature({ data }) {
  const [x, y, width, height] = data.box;
  return <svg className="signature" viewBox={data.box.join(' ')} width={width} height={height} aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sheen" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="4800" y2="900">
        {[[0, 0], [.34, 0], [.43, 1], [.49, 2], [.52, 3], [.55, 2], [.62, 1], [.71, 0], [1, 0]].map(([at, shade]) => <stop key={at} offset={at} stopColor={`var(--s${shade})`} />)}
      </linearGradient>
      <mask id="pen" className="pen" maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}>
        {data.pen.map(([size, d], i) => <path key={i} d={d} strokeWidth={size} pathLength="1" />)}
      </mask>
      <path id="name" d={data.ink} />
    </defs>
    <use href="#name" className="pencil" />
    <g className="ink"><use href="#name" fill="url(#sheen)" /></g>
  </svg>;
}
