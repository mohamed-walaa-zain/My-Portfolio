# Mohamed Walaa Zain — Portfolio

My English and Arabic portfolio as a backend and web developer, with case studies and live demos of my projects.

**Live site:** https://mohamed-walaa-zain.github.io/My-Portfolio/

## What's inside

- **Projects:** PharmaFlow, MASR Security, MVP Bank and Order App, each with a short case study
- **Live demos:** every demo opens without an account and uses fictional data
- **English and Arabic** versions, with a right-to-left layout for Arabic
- **Downloads:** CV and portfolio PDF

## The design: one line, drawn by a robot arm

My 2023 graduation project was a Python robot arm with computer vision. Here a 3D arm writes my name (in Latin script or Ruqʿah), reaches for whatever you touch, and draws every project with one unbroken line that turns from one figure into the next. The portrait can be redrawn as a single spiral, and the last sheet is yours to draw on.

- `src/arm/arm.js`: the arm, in plain WebGL with two-link inverse kinematics; the page is its floor, so the pen meets real elements
- `src/arm/figures.js`, `line.js`, `portrait.js`, `sheet.js`: the drawings
- `src/arm/stage.js`: connects them to the page
- `scripts/trace-signature.py`: turns the names into pen strokes; `npm run draw:lines` and `npm run fonts:subset` regenerate the still drawings and fonts

It is all optional: without JavaScript, without WebGL, or with reduced motion the page is complete and readable.

## Built with

React and Vite, prerendered to static HTML and served from GitHub Pages (the `docs/` folder on `main`). Performance budgets and Lighthouse checks run before each release.

## Run locally

Requires Node.js 22.19 or newer.

```bash
npm ci
npm run dev
```

Build the GitHub Pages output and run the checks:

```bash
npm run prepare:pages
npm test
npm run check:site
```

Release notes for maintainers are in [RELEASE-NOTES.md](RELEASE-NOTES.md).

## Contact

- LinkedIn: https://www.linkedin.com/in/mohamedwalaadev/
- Email: see my GitHub profile
