# Forecasting Melbourne Temperature and Household Appliance Energy

A 21-slide static web presentation comparing Simple Exponential Smoothing (one-step-ahead forecasting) on two real time series: Melbourne daily minimum temperature (1981 to 1990) and Belgian household appliance energy every ten minutes (January to May 2016).

Built with plain HTML, CSS, SVG, Canvas, and JavaScript. No frameworks, no bundlers, and no external network requests. All forecasts shown on the charts are computed in the browser from the real series in `assets/data/series.js`.

## Open locally

Open `index.html` directly from disk in a browser, or run a local static server from the repository root:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Before you record

1. Open the page, press `F` for fullscreen, and press `Home` to replay the opening.
2. Turn system animations on (Mac: **Reduce motion** off; Windows: **Animation effects** on). With animations off, every step appears at once without movement.

## Keyboard and touch controls

- `ArrowRight`, `ArrowDown`, `PageDown`, `Space`, `Enter`: next build step, then next slide
- `ArrowLeft`, `ArrowUp`, `PageUp`, `Shift+Space`: previous build step, or previous slide in its final state
- `Home`: open Slide 1 and replay its opening
- `End`: jump to Slide 21
- `F`: toggle fullscreen
- Touch swipe left / right: next / previous
- Direct links: `#11` opens Slide 11 at step 0; `#11.2` opens Slide 11 at step 2 with no animation
- On-screen `Prev`, `Next`, and `Fullscreen` buttons and the mouse pointer hide after 2 seconds without pointer movement for clean screen recording

## Folder map

- `index.html`: semantic 21-slide markup and approved slide text
- `styles/deck.css`: visual tokens, 1920x1080 fixed stage scaling, typography, and layout
- `scripts/deck.js`: navigation, build stepping, URL hash, fullscreen, idle hiding, reduced motion
- `scripts/charts.js`: in-browser SES recursion, summary calculations, min-max downsampling, SVG/Canvas helpers
- `scripts/slides.js`: per-slide chart renderers and build animations for the 13 chart slides
- `assets/data/series.js`: compact real-data module generated from the cleaned CSVs
- `tools/build_data.py`: regenerates `assets/data/series.js` from the cleaned CSV files
- `tests/check_numbers.py`: recalculates all 78 facts from `series.js`, checks `index.html` facts, unmarked digits, member/speaker/closing slide structure, and repository text rules
- `tests/check_deck.py`: Playwright verification across 21 slides, 56 build states, live chart facts, keyboard/touch/hash/fullscreen navigation, closing chrome visibility, layout overflow/overlap, font floor (26 px), reduced motion, and 5 viewports
- `design/`: approved outline (`presentation_outline.md`), visual system, animation specification, and the pre-build `design/layout_proposals.md` document
- `research/`: source inventory, extracted technical content, and independent audit
- `.github/workflows/pages.yml`: CI check and GitHub Pages deployment workflow

Slide numbers in `design/` and `research/` refer to the first, 14-slide version.

## Rebuild the data file

The two cleaned CSV files (`Melbourne_Cleaned.csv` and `Appliances_Cleaned.csv`) are not stored in this repository. Pass your local copies to `tools/build_data.py` (Python 3.12 standard library only):

```bash
python3 tools/build_data.py Melbourne_Cleaned.csv Appliances_Cleaned.csv
```

This regenerates `assets/data/series.js` and verifies row counts, step intervals, exclusions, and round-trip accuracy.

## Run verification checks

Data, slide text, and repository text check (standard library only):

```bash
python3 tests/check_numbers.py
```

Full browser check with Playwright (serves the site under `/present-ba-ki-time-series/` by default):

```bash
uv run --no-project --python 3.12 --with playwright python tests/check_deck.py
```

Pass an optional URL and screenshot output directory to save PNG captures:

```bash
uv run --no-project --python 3.12 --with playwright python tests/check_deck.py "" /tmp/deck-shots --all-steps
```

## Deployment to GitHub Pages

On pushes to `main` (or manual `workflow_dispatch`), `.github/workflows/pages.yml` runs two jobs:

1. `check`: runs `python3 tests/check_numbers.py`.
2. `deploy`: assembles only `index.html`, `.nojekyll`, `styles/`, `scripts/`, and `assets/` into `_site` and deploys via GitHub Actions.

One manual repository setting is required once on GitHub: open **Settings -> Pages** and set **Source** to **GitHub Actions**.

## Data credits and references

### Data

- **Melbourne daily minimum temperature**: Brabban, P. (2019). *Daily minimum temperatures in Melbourne* (Version 2) [Data set]. Kaggle. https://www.kaggle.com/datasets/paulbrabban/daily-minimum-temperatures-in-melbourne. Kaggle lists the licence as "Other" and gives no terms.
- **Household appliance energy**: Candanedo, L. (2017). *Appliances energy prediction* [Data set]. UCI Machine Learning Repository (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). https://doi.org/10.24432/C5VC8G

`assets/data/series.js` holds both series in a compact form. The changes are listed at the top of that file.

### References

- Chai, T., & Draxler, R. R. (2014). Root mean square error (RMSE) or mean absolute error (MAE)? Arguments against avoiding RMSE in the literature. *Geoscientific Model Development, 7*(3), 1247-1250. https://doi.org/10.5194/gmd-7-1247-2014
- Gardner, E. S., Jr. (1985). Exponential smoothing: The state of the art. *Journal of Forecasting, 4*(1), 1-28. https://doi.org/10.1002/for.3980040103
- Hyndman, R. J., & Athanasopoulos, G. (2021). *Forecasting: Principles and practice* (3rd ed.). OTexts. https://otexts.com/fpp3/
- Hyndman, R. J., & Koehler, A. B. (2006). Another look at measures of forecast accuracy. *International Journal of Forecasting, 22*(4), 679-688. https://doi.org/10.1016/j.ijforecast.2006.03.001
- Seabold, S., & Perktold, J. (2010). Statsmodels: Econometric and statistical modeling with Python. In *Proceedings of the 9th Python in Science Conference* (pp. 92-96). https://doi.org/10.25080/Majora-92bf1922-011
