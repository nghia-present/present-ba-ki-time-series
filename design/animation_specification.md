# Animation Specification

Every animation explains a property of the data or the forecasting method: chronological arrival, ten years folding onto one cycle, grid completeness, exponential weight decay, one-step forecast lag, leakage prevention, or step-length mismatch. Zero decorative loops, zero blur filters, zero generic staggered fade-ups of every text block. All timings and behaviors below match `scripts/deck.js`, `scripts/charts.js`, `scripts/slides.js`, and `styles/deck.css`.

## 1. Timing, Easing, and Mechanisms

- **CSS transitions (`styles/deck.css`)**:
  - Slide cross-dissolve: `240ms`, `cubic-bezier(0.25, 0.1, 0.25, 1)` (`opacity` only).
  - Text and element build fade (`.build-el`, `.s4-kpi-zeros`, `.s13-next-col`): `300ms`, `cubic-bezier(0.25, 0.1, 0.25, 1)`.
  - Controls idle fade: `180ms` after `2000ms` of pointer inactivity.
- **JavaScript animation loop (`CHARTS.createAnimator`)**:
  - Chronological sweeps and canvas column paints use linear time `t` (`0` to `1`).
  - Bar scales, fades, moving covers, translations, and count-ups use cubic deceleration `easeDecel(t) = 1 - (1 - t)^3`.
  - Animated properties are restricted to `opacity`, CSS `transform` (`scaleX`/`scaleY`), SVG `transform` (`translate`), SVG `<clipPath>` rectangle width sweeps, and `<canvas>` clip or column draws inside `requestAnimationFrame`.

## 2. Navigation, Stepping, and Reduced Motion (`scripts/deck.js`)

- **Advance**: `ArrowRight`, `ArrowDown`, `PageDown`, `Space` (outside buttons), `Enter` (outside buttons and links), the `Next` button, or a leftward touch swipe (`> 40px`). Clicking the slide area does not advance.
- **Reverse**: `ArrowLeft`, `ArrowUp`, `PageUp`, `Shift+Space`, the `Prev` button, or a rightward touch swipe. Going back never animates: it steps back one build (or jumps to the previous slide's final build state) and renders that state at once (`animate: false`).
- **Shortcuts and direct links**: `Home` opens Slide 1 (step 0) and replays its opening animation (unless reduced motion is active); `End` jumps to `#14` (final step); `F` toggles fullscreen. A held key counts as one press (key repeats are ignored). Entering a slide never flashes text from later steps, including on a second visit. Direct links use the URL hash (`#7` opens Slide 7 at step 0; `#7.2` opens Slide 7 after two builds) and render immediately without animation. There are no query-parameter hooks.
- **Interrupt safety**: Pressing advance or reverse mid-animation calls `finish()` on the active slide controller so the current step snaps cleanly to completion before the next state starts.
- **Reduced motion (`prefers-reduced-motion: reduce`)**: CSS transitions are disabled and `deck.js` passes `animate: false` to every slide controller. Every draw, fold, cover slide, bar growth, and count-up snaps directly to its completed state (`0ms`) while step-by-step build navigation remains intact.

## 3. Per-Slide Choreography (Slides 1 to 14)

### Slide 1. Title (0 builds)
- **Entry (step 0)**: Headline, `Group 3`, and both series labels appear with the slide dissolve (`240ms`). Both real-data SVG paths (`Daily minimum temperature` and `Appliance energy every ten minutes`) sweep left-to-right together via `<clipPath>` over `2000ms` linear.

### Slide 2. Research Question and Melbourne Data (2 builds)
- **Step 0**: Headline, two framing sentences, and empty axes (`0` to `30 °C`, `1981` to `1990`).
- **Step 1**: Chart title (`"Melbourne daily minimum temperature, 3,647 verified readings"`) fades in (`300ms`); the 10-year Melbourne line sweeps left-to-right on `<canvas>` over `1200ms` linear.
- **Step 2**: Dashed mean line (`"Mean 11.19 °C"`) and peak marker (`"26.3 °C, 15 February 1982"`) fade in together over `360ms` (`easeDecel`).

### Slide 3. Melbourne Cleaning and Yearly Cycle (3 builds)
- **Step 0**: Headline, `"Each dot is one day"`, and empty calendar axes (`Jan` to `Dec`, `0` to `30 °C`). Ten yearly dot batches paint onto `<canvas>` over `1400ms` linear (`140ms` per year) while the top-right year label steps `1981` through `1990` and settles on `"1981 to 1990"`.
- **Step 1**: First two sentences fade in (`300ms`); five hollow `#1d1d1f` rings (`14 Jul`, `20 Jul`, `21 Jul`, and twice on `31 Dec`) and `"Filled value, never scored"` fade in over `320ms` (`easeDecel`).
- **Step 2**: Third sentence (`"All 13 unusually warm readings are kept."`) fades in (`300ms`); the 13 warm dots fade in over `320ms` (`easeDecel`).
- **Step 3**: Fourth sentence fades in (`300ms`); the monthly median line sweeps left-to-right via `<clipPath>` over `700ms` linear, followed at `640ms` delay by `"February 15.05 °C"`, `"July 7.00 °C"`, and the `"8.05 °C"` bracket fading in over `300ms` (`easeDecel`).

### Slide 4. Appliances Data and Completeness (3 builds)
- **Step 0**: Headline, `"One house in Belgium, 11 January to 27 May 2016."`, shade scale (`10 Wh`, `175 Wh`, `1,080 Wh`), empty `138 x 144` heat-map frame with axes, and `"144 readings make a full day"`.
- **Step 1**: All 138 date columns paint left-to-right onto `<canvas>` over `1500ms` linear while the orange counter counts from `0` to `19,735` in step with cumulative painted cells; once column 138 finishes, `"0 missing"` and `"0 duplicates"` fade in (`300ms`).
- **Step 2**: `"42 on the first day"` and `"109 on the last day"` fade in over `300ms` (`easeDecel`).
- **Step 3**: `"All 2,138 unusually high readings, above 175 Wh, are kept."` fades in (`300ms`); the peak ring, thin vertical pointer, and `"Highest reading, 1,080 Wh"` fade in over `320ms` (`easeDecel`).

### Slide 5. Daily Pattern and Expectations (3 builds)
- **Step 0**: Headline (`"Energy use peaks and varies most around 18:00"`), `"Median reading in each hour of the day"`, and axes (`00:00` to `23:00`, `0` to `300 Wh`). The orange median line sweeps left-to-right via `<clipPath>` over `800ms` linear, followed at `720ms` delay by `"50 Wh at 00:00"` and `"120 Wh at 18:00"` fading in over `260ms` (`easeDecel`).
- **Step 1**: The pale orange Q1-Q3 band opens vertically outward from the median line over `600ms` (`easeDecel`), followed at `440ms` delay by the bracket and `"Middle half of readings, 100 to 250 Wh"` fading in over `260ms` (`easeDecel`).
- **Step 2**: Appliances and Melbourne mean-vs-median sentences fade in (`300ms`).
- **Step 3**: `"Expected before scoring:"` and the two numbered expectations fade in (`300ms`).

### Slide 6. The Model (3 builds)
- **Step 0**: Headline, intro sentence, Equation 1 (`ŷ(t+1|t) = ℓ(t)`), and gloss (`"The next forecast ŷ is the current level ℓ."`).
- **Step 1**: Equation 2 and gloss (`"The level moves a share α of the way towards the new reading y."`) fade in (`300ms`).
- **Step 2**: Divider, `"Weight of each past reading in the forecast"`, left half of the shared `0-100%` axis, `"Melbourne, α = 0.414"`, and `"Six days hold 96% of the weight"` appear; the 6 blue columns grow upward via `scaleY(0 -> 1)` (`360ms` each, `85ms` stagger, `easeDecel`).
- **Step 3**: Right half of the gridlines, `"Appliances, α = 0.888"`, and `"Two readings hold 99% of the weight"` appear; the 4 orange columns grow upward (`360ms` each, `85ms` stagger, `easeDecel`).

### Slide 7. Melbourne Split, Fit and Forecasts (2 builds)
- **Step 0**: Headline (`"Melbourne: the forecast reacts one day late"`), training and test metadata, top 10-year overview strip divided at `1 January 1989` with zoom box and connectors, and empty enlarged axes (`1 Dec 1988` to `28 Feb 1989`, `"Test begins, 1 January 1989"`).
- **Step 1**: `α = 0.414` metadata fades in (`300ms`); December 1988 readings (`1 Dec` to `30 Dec`, keeping the absent `31 Dec` gap) sweep left-to-right via `<clipPath>` over `650ms` linear.
- **Step 2**: Test period (`1 January` to `28 February`, 59 days) runs over `3200ms` in strictly alternating half-steps so the forecast is always exactly one day ahead of the last visible reading (never two days ahead): the first 3 test days (`6` half-steps, with white-filled hollow forecast rings and blue actual dots) advance slowly across the first `55%` (`1760ms`), then the remaining 56 days accelerate across the final `45%` (`1440ms`). Direct `"Actual"` and `"Forecast"` labels fade in over the final `6%` (`~190ms`).

### Slide 8. Appliances Split (2 builds)
- **Step 0**: Headline, axes (`0` to `1,200 Wh`, `11 Jan` to `27 May`), and training metadata. The pale orange training series sweeps left-to-right on `<canvas>` over `1050ms` linear while post-split space stays empty, followed at `920ms` delay by `"1,080 Wh, 16 January"` fading in over `260ms` (`easeDecel`).
- **Step 1**: `α = 0.888` metadata fades in (`300ms`); vertical dashed split line and `"Test begins, 30 April"` fade in over `340ms` (`easeDecel`).
- **Step 2**: Test metadata fades in (`300ms`); the full orange test series sweeps across `<canvas>` over `680ms` linear, followed at `580ms` delay by `"850 Wh, 26 May"` fading in over `260ms` (`easeDecel`).

### Slide 9. One Forecast, Step by Step (4 builds)
- **Step 0**: Headline, `"30 April 2016"`, and the three wide slots (`00:00`, `00:10`, `00:20`, `30` to `65 Wh`), all covered by `"Not yet known"`.
- **Step 1**: `"1. Store the forecast."` fades in (`300ms`); `"Forecast 58.00"` fades in on top of the cover at `00:00` over `300ms` (`easeDecel`).
- **Step 2**: `"2. See the reading. The error e is reading minus forecast."` fades in (`300ms`); the cover slides right across one slot over `520ms` (`easeDecel`), revealing `"Reading 50"` and the error stem marked italic `e`.
- **Step 3**: `"3. Update the level:"` and `0.888 × 50 + 0.112 × 58.00 = 50.90` fade in (`300ms`); the `50.90` forecast group translates from `00:00` into the still-covered `00:10` slot while the dashed connector fades in (`520ms`, `easeDecel`).
- **Step 4**: `"α is never refitted."` fades in (`300ms`); the remaining two slots run in causal order:
  1. Cover slides past `00:10` (`420ms`, `easeDecel`), uncovering reading `50`.
  2. At `520ms` delay, forecast `50.10` translates from `00:10` into `00:20` while `00:20` is still covered (`440ms`, `easeDecel`), fading in its dashed connector.
  3. At `1060ms` delay, cover slides off the right edge (`440ms`, `easeDecel`), uncovering reading `40`.

### Slide 10. Error Measures and the Melbourne Result (4 builds)
- **Step 0**: Headline and empty `0.0` to `2.5 °C` axis.
- **Step 1**: Divider and MAE definition fade in (`300ms`); blue `MAE` bar scales right via `scaleX(0 -> 1)` over `500ms` (`easeDecel`) with `1.88 °C`.
- **Step 2**: RMSE definition fades in (`300ms`); blue `RMSE` bar scales right over `540ms` (`easeDecel`) with `2.41 °C`.
- **Step 3**: MASE definition (`"MASE below 1: the miss is smaller than that change."`) fades in (`300ms`); the `Q` outline (`2.18 °C`) appears, a copy of the `MAE` bar translates down from Row 1 into the `Q` outline at `120ms` delay over `560ms` (`easeDecel`), followed at `620ms` delay by the inner white `"MAE"` label and `"MASE = 1.8836 / 2.1793 = 0.864"` fading in over `280ms` (`easeDecel`).
- **Step 4**: `"Still a large miss for frost planning near 0 °C."` fades in (`300ms`); the grey bar named `"Repeating yesterday's value"` scales right over `480ms` (`easeDecel`) with `"1.95 °C"` standing at the bar end as a separate label.

### Slide 11. Both Series Compared (3 builds)
- **Step 0**: Headline and Melbourne MASE `0.864` (`MAE 1.88 °C, RMSE 2.41 °C`).
- **Step 1**: Appliances MASE `0.875` (`MAE 26.54 Wh, RMSE 65.77 Wh`) and `"Melbourne is ahead by about 0.01, too small to rank them."` fade in (`300ms`).
- **Step 2**: Divider and MASE dot plot (`0.6` to `1.2`, dashed `1.0` reference line) fade in (`300ms`). Row 1 dots fade in chronologically (`1989: 0.857` at `0ms`, `1990: 0.872` at `180ms`, `220ms` each); Row 2 dots fade in chronologically (`Week 1: 0.876`, `Week 2: 0.809`, `Week 3: 0.690`, `Week 4: 1.133` starting at `420ms`, `180ms` apart, `220ms` each).
- **Step 3**: Row 3 (`Repeating the last value`, hollow rings `Appliances 0.873` and `Melbourne 0.896`) fades in over `320ms` (`easeDecel`) with `"Repeating the last Appliances reading scores 0.873, almost the same as smoothing."` (`300ms`).

### Slide 12. The Appliances Peak (4 builds)
- **Step 0**: Headline and axes (`26 May 2016, 15:20 to 18:10`, `0` to `900 Wh`). Both actual and forecast lines sweep from `15:20` to `16:20` via `<clipPath>` over `750ms` linear, followed at `540ms` delay by permanent `"Actual"` and `"Forecast"` labels near `16:10` fading in over `260ms` (`easeDecel`).
- **Step 1**: `16:30` and `16:40` reveal sequentially (`220ms` each, `easeDecel`): `16:30` forecast (`0ms`), actual (`260ms`), `"297 Wh too low"` (`500ms`); then `16:40` forecast (`820ms`), actual (`1080ms`), `"173 Wh too low"` (`1320ms`).
- **Step 2**: `16:50` forecast (`0ms`), actual (`260ms`), `"361 Wh too high"` (`500ms`, `220ms` each), followed at `760ms` delay by both lines sweeping from `16:50` to `18:10` via `<clipPath>` over `680ms` linear.
- **Step 3**: Divider and bottom-left blocks fade in (`300ms`) while `240` and `195` count up from `0` over `650ms` (`easeDecel`).
- **Step 4**: `"Readings above 175 Wh"` fades in (`300ms`); both horizontal bars scale via `scaleX(0 -> 1)` over `620ms` (`easeDecel`) to `9.1%` (`of the test`) and `74.0%` (`of the squared error`), with their labels fading in over the final `70%` of the bar motion.

### Slide 13. Answer, Limits and Next Steps (2 builds)
- **Step 0**: Headline (`"Neither series is forecast clearly better"`) and sentence (`"Melbourne errors reflect day-to-day weather. Appliances errors pile up at the peaks."`).
- **Step 1**: True-scale 24-hour blue bar (`"One Melbourne step, one day"`, `"24 hours"`), single `1/144` orange sliver (`"One Appliances step, ten minutes"`), and the open table showing the `"Limit"` column fade in (`300ms`).
- **Step 2**: The remaining `143` orange slivers sweep left-to-right via `<clipPath>` over `980ms` linear while the `"Next step"` column fades in (`300ms`), followed at `880ms` delay by `"144 steps"` fading in over `260ms` (`easeDecel`).

### Slide 14. References (0 builds)
- **Entry (step 0)**: All seven references render statically with no build steps.
