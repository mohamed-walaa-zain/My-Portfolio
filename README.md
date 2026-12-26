# Mohamed Walaa Zain — Portfolio

My English and Arabic portfolio as a backend and web developer, with case studies and live demos of my projects.

**Live site:** https://mohamed-walaa-zain.github.io/My-Portfolio/

## What's inside

- **Projects:** MASR Security, Saboteur, Kashf, Sotouh, PharmaFlow, MVP Bank and Order App, each with a short case study
- **Live demos:** every demo opens without an account and uses fictional data
- **English and Arabic** versions, with a right-to-left layout for Arabic
- **Downloads:** CV and portfolio PDF

## Where the numbers come from

The 980 tests ran on 16 December 2026 (PharmaFlow), 17 December 2026 (MASR Security, MVP Bank and Order App) 25 December 2026 (Saboteur and Kashf) and 26 December 2026 (Sotouh) from the public code of each project. Each repository also runs its own on every change:

| Project | Server tests | Browser or frontend tests | Total |
|---|---|---|---|
| MASR Security | 517 (4 more skipped: they need a separate PostgreSQL database) | 15 | 532 |
| MVP Bank | 161, on MySQL and on PostgreSQL | 49 | 210 |
| Order App | 69 | 2 | 71 |
| Saboteur | 70 | 2 | 72 |
| PharmaFlow | 48 | 12 | 60 |
| Kashf | 31, on PostgreSQL | | 31 |
| Sotouh | | 4 | 4 |

After running a suite again, update the counts and the date in `src/en.json` and `src/ar.json`. `tests/numbers.test.js` fails if the headline, the tallies and the project cards stop agreeing. "Latest updates" on the page is the `work.log` list in the same two files.

## The design: one line, drawn by a robot arm

My 2023 graduation project was a Python robot arm with computer vision. Here a 3D arm writes my name (in Latin script or Ruqʿah), reaches for whatever you touch, and draws every project with one unbroken line that turns from one figure into the next. The last sheet is yours to draw on.

- `src/arm/arm.js`: the arm, in plain WebGL with two-link inverse kinematics; the page is its floor, so the pen meets real elements
- `src/arm/figures.js`, `line.js`, `sheet.js`: the drawings
- `src/arm/stage.js`: connects them to the page
- `scripts/trace-signature.py`: turns the names into pen strokes; `npm run draw:lines` and `npm run fonts:subset` regenerate the still drawings and fonts

### The logo, dark mode and the opening

The logo is the same idea in three letters: M, W and Z written as one line through eleven points with a broad, slanted nib. Going down you see the front of the ribbon, going up its back.

- `src/logo.js`: the shape, used by the header, the opening and `npm run draw:logo`, which writes the tab icon and `public/images/mwz-logo-dark.svg` and `mwz-logo-light.svg`
- `src/style.css` (top): every colour of both themes. Dark is the default for everyone: the ink becomes the page, the line turns to gold and the pen becomes the only lamp in the room. The switch in the header remembers a visitor's choice, and printing always uses light.
- `src/intro.js`: on arrival the arm writes the logo, the line is pulled tight and the page opens along it. It plays whenever someone arrives or reloads, but not while they move around inside the site or follow a link to a section; any key, click, touch or scroll skips it. With reduced motion the finished logo only fades in and out.

`tests/theme.test.js` checks text contrast in both themes.

It is all optional: without JavaScript, without WebGL, or with reduced motion the page is complete and readable.

## Built with

React and Vite, prerendered to static HTML and served from GitHub Pages (the `docs/` folder on `main`). The build, size budgets, tests and site checks run on every pull request (`.github/workflows/checks.yml`).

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
