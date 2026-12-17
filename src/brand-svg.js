import { box, drawing, line, nib } from './logo.js';
export default `<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}">${drawing(line, nib, ['var(--l0)', 'var(--l1)', 'var(--l2)', 'var(--l3)'], 'mwz')}</svg>`;
