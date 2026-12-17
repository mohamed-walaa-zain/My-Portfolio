// Writes the logo files that live outside the page: the tab icon and stand-alone versions for dark and light backgrounds.
import fs from 'node:fs';
import { box, drawing, initial, line, nib } from '../src/logo.js';
const night = ['#c03058', '#f0805a', '#ffc983', '#ffe7bf'], day = ['#542078', '#cb2a4e', '#1d1a5b', '#3b3594'];
const svg = (view, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(' ')}">${body}</svg>\n`;
fs.writeFileSync('public/favicon.svg', svg([0, 0, 128, 128], `<rect width="128" height="128" rx="28" fill="#15123b"/><g transform="translate(23 24)">${drawing(initial, [8, -10], night, 'm')}</g>`));
fs.writeFileSync('public/images/mwz-logo-dark.svg', svg(box, drawing(line, nib, night, 'm')));
fs.writeFileSync('public/images/mwz-logo-light.svg', svg(box, drawing(line, nib, day, 'm')));
