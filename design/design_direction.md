# Design Direction

## 1. Summary

This is a 14-slide academic time-series presentation for university instructors and peers. It is recorded as a 15-minute talk in six blocks of two slides, one block per speaker, and published as static HTML on GitHub Pages. The visual language follows Apple Keynote: white slides, large type, and real data as the picture. It is built with plain HTML, CSS, inline SVG and canvas.

## 2. Design Settings

| Setting | Value (0 to 10) | Reasoning |
| --- | --- | --- |
| Variety | `6` | Structured for academic clarity and classroom readability while varying visual silhouettes across seven layout families so consecutive slides never repeat. |
| Motion | `5` | Strictly explanatory motion: chronological line draws, year-by-year folding, column-by-column completeness filling, moving future-value covers, and one-step forecast lag reveals. Zero decorative loops, zero blur, zero entrance bounce. |
| Density | `3` | Classroom airy density. One idea per slide, large type (`26px` hard floor on the `1920x1080` stage), generous white margins, and concise body copy per slide (references exempt). |

## 3. Web-Page Defaults Overridden for This Deck

This specification keeps strict typographic restraint, layout variety, motivated motion, and accessibility while overriding web landing-page defaults that do not fit an academic Keynote deck:

| Landing-Page Default | Presentation Deck Rule | Reason |
| --- | --- | --- |
| Dual light and dark theme | Single white theme (`#ffffff` stage and viewport) on all 14 slides | Consistent Keynote white canvas projects cleanly in classrooms and keeps chart ink uniform across the recorded talk. |
| Off-white paper canvas | Pure `#ffffff` canvas | Preserves maximum contrast for pale training lines, gridlines, and Slide 4's white missing-cell baseline. |
| Single accent color | Two semantic series accents (`#0066cc` Melbourne, `#bf4800` Appliances) plus `#1d1d1f` forecast ink | The study compares two datasets; locking one hue per dataset across all 14 slides removes rectangular legend boxes. |
| Photography or generated imagery | Real time-series charts drawn directly from verified observations | The real data is the visual signature; stock photos and generated illustrations are not used. |
| Web font loading | System sans stack `"Helvetica Neue", Helvetica, Arial, sans-serif` | Zero CDN, zero build step, instant render with no font-swap shift. |
| Section eyebrows | Zero eyebrows on all 14 slides | Headlines stand on their own without uppercase tags or chapter numbers. |
| Fluid scrolling layout | Fixed `1920x1080` stage scaled uniformly to viewport | Preserves exact chart alignment, label clearance, and `>= 26px` type at every window size (fitting width in portrait). |
| Persistent header nav and CTAs | Bottom-right `n / 14` counter (including Slide 1), `3px` bottom progress line, and idle-hiding Prev/Next/Fullscreen controls | Screen-recording hygiene: controls and pointer (including over links) hide after 2 seconds of pointer inactivity. |

## 4. Core Principles (Apple Keynote Reference Techniques)

1. **One Idea, One Stage**: Every slide answers one question with a short plain headline and concise supporting text.
2. **Real Data as Visual Hero**: Every series, forecast, and metric is computed in the browser from `assets/data/series.js` by `scripts/charts.js` and rendered live (no static chart images, no typed-in forecasts).
3. **Keynote Scale Contrast**: Build hierarchy through type scale jumps (`124px` MASE scores and `88px` live reading counter beside `26-30px` labels) rather than enclosing content in cards or shaded boxes.
4. **Direct Labeling Over Legends**: Label series, peaks, splits, and errors directly adjacent to their marks, with an opaque white text halo behind chart letters so lines never cut across text, and a clear chart title stating what one mark is whenever needed.
5. **Explanatory Progressive Builds**: Reveal analytical steps in 2 to 4 builds using one advance key so the viewer watches each mechanism happen (ten years folding onto one cycle on Slide 3, 138 days filling on Slide 4, the `"Not yet known"` cover sliding back on Slide 9, MAE moving inside Q on Slide 10, forecast-before-actual lag on Slides 7 and 12).
6. **Structural Hairlines Only**: Group elements with whitespace first and `1px #e5e5ea` hairlines second. Never use cards, drop shadows, pills, badges, or filled-track progress bars.

## 5. What We Explicitly Avoid

- **Typography**: No em dashes, no en dashes (use commas, full stops, `"to"`, or regular hyphens `-`), no middle-dot separators, no uppercase wide-tracked eyebrows or chapter numbers, no mixed serif-in-sans headline words, no text below `26px` on the `1920x1080` stage, and no italic `α` that could be read as Latin `a`.
- **Visual clutter**: No icons, badges, pills, cards, shadows, decorative gradients, glass effects, decorative status dots, crosshair corner lines, or filled background tracks behind comparison bars.
- **Color**: No purple, no neon glows, no dark slides, no series color on headlines, reference links, or prose words (in sentences, only numbers carry color).
- **Motion**: No blur filters, no generic staggered fade-up of every text element, no looping or breathing animations, no scroll listeners.
- **Content**: No stock photos, no generated illustrations, no software version lists, no marketing language, no speaker scripts.

## 6. External Templates and Kits

Ready-made slide templates and chart kits were searched and none was used, because the deck needs no build step, no external files, and its own visual system.

## 7. Implementation Tool Choice and Rendering Split

Evaluated for a plain HTML, CSS, and JavaScript site with zero build step, zero CDN, relative paths, a fixed `1920x1080` stage, and browser-computed SES forecasts deployed to GitHub Pages:

| Option | Strengths | Drawbacks | Decision |
| --- | --- | --- | --- |
| **Vanilla HTML + CSS + JS + Inline SVG + `<canvas>`** | Zero build step, zero external dependencies, exact pixel control on the `1920x1080` stage, `<clipPath>` and `requestAnimationFrame` choreography, fast `<canvas>` rendering for dense multi-thousand-point layers, and crisp inline SVG for axes, overlays, and vector charts. | Requires small shared scale, min-max reduction, and animator helpers (`scripts/charts.js`). | **Used** |
| **GSAP** | Rich timeline sequencing. | External runtime to vendor locally; unnecessary when CSS transitions, `<clipPath>`, and `requestAnimationFrame` cover every build cleanly. | **Not used** |
| **D3.js** | Mature scale and shape helpers. | Heavy local bundle for fixed-viewBox presentation charts where compact scale and path helpers suffice. | **Not used** |
| **reveal.js** | Built-in slide routing and scaling. | Opinionated DOM wrappers, CSS resets, default chrome to strip away, and awkward coordination with custom per-chart builds. | **Not used** |

**Actual rendering split in the finished deck**:
- **HTML `<canvas>` (middle layer, `z-index: 2`, strictly above SVG gridlines at `z-index: 1` and below SVG annotations at `z-index: 3`)**: Used on **Slides 2, 3, 4, and 8** for high-density data layers (Slide 2's 3,647-day Melbourne trace, Slide 3's 3,647 folded dots, Slide 4's `138 x 144` integer-pixel completeness heat map, and Slide 8's 19,735-reading pixel-column min-max Appliances line).
- **Inline SVG**: Used for all charts on Slides 1, 5, 6, 7, 9, 10, 11, 12, and 13 (with min-max bucket reduction on Slide 1 and Slide 7's overview strip), plus all gridlines, axes, split markers, rings, error stems, and direct labels across every slide.
