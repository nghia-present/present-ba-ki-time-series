# Visual System

All measurements are exact pixels on the fixed `1920x1080` slide stage, matching `styles/deck.css`, `scripts/charts.js`, `scripts/slides.js`, and `scripts/deck.js`.

## 1. Color Palette and Contrast Verification

Single white theme across all 14 slides. Color appears strictly on chart marks and key numbers belonging to Melbourne or Appliances. In sentences, prose words stay in near-black or grey and only numbers carry series color. Headlines, reference links, and navigation chrome carry no series color. Shared page tokens live in `styles/deck.css`; chart-only colors live in `scripts/charts.js` and `scripts/slides.js`.

| Color Name | Hex / Value | Contrast vs `#ffffff` | Contrast vs `#1d1d1f` | Role |
| --- | --- | --- | --- | --- |
| Stage white | `#ffffff` | 1.00:1 | 16.83:1 | Slide background, outer viewport background (`--bg-viewport`), missing-cell color on Slide 4 |
| Near-black ink | `#1d1d1f` | 16.83:1 (AAA) | 1.00:1 | Headlines, equations, neutral KPIs, table headers, SES forecast marks, filled-value rings, Q outline |
| Secondary grey | `#515154` | 7.91:1 (AAA) | 2.13:1 | Body copy, subtitles, glosses, definitions, reference links, table cells |
| Muted grey | `#6e6e73` | 5.07:1 (AA) | 3.32:1 | Axis tick labels, units, KPI sublabels, `"Not yet known"` text, `n / 14` counter |
| Axis grey | `#86868b` | 3.62:1 (AA UI) | 4.65:1 | Axis baselines, tick marks, split and reference lines, previous-value grey bar |
| Hairline grey | `#d2d2d7` | 1.51:1 | 11.17:1 | Cover edge line (Slide 9), matrix frame (Slide 4), link underlines, button borders, quiet progress bar |
| Gridline grey | `#e5e5ea` | 1.26:1 | 13.41:1 | Chart gridlines, row guides, table row dividers, section hairlines |
| Cover grey | `#f5f5f7` | 1.09:1 | 15.46:1 | Slide 9 `"Not yet known"` moving cover fill only |
| Melbourne blue | `#0066cc` | 5.57:1 (AA / AAA lg) | 3.02:1 (AA UI) | Melbourne actuals, bars, medians, warm-reading dots, series KPIs, focus outline |
| Melbourne pale training blue | `#8bb8e8` | 2.08:1 | 8.11:1 | Melbourne training segment (Slide 7 overview and December run-in) |
| Melbourne folded cloud dot | `rgba(0, 102, 204, 0.24)` | N/A (translucent dot) | N/A | Folded verified daily dots on Slide 3 (`<canvas>`) |
| Appliances orange | `#bf4800` | 5.07:1 (AA / AAA lg) | 3.32:1 (AA UI) | Appliances test actuals, bars, medians, peak marks, series KPIs |
| Appliances pale training orange | `#e6a57a` | 2.09:1 | 8.04:1 | Appliances training segment (Slide 8) and `9.1%` share bar (Slide 12) |
| Appliances quartile band fill | `rgba(191, 72, 0, 0.14)` | N/A (band fill) | ~15.00:1 | Appliances hourly Q1-Q3 band (Slide 5) |

### Slide 4 Single-Hue Orange Shade Scale (10 Wh to 1,080 Wh)

Every cell in the `138 x 144` heat map on Slide 4 represents one real 10-minute reading. White (`#ffffff`) represents a missing slot or a slot outside the start and end bounds. To ensure the lowest filled reading (`10 Wh`) never washes out to white on a classroom projector, the palest stop starts at `#f2c8a8` (**1.54:1** contrast against `#ffffff`) and interpolates linearly in RGB between five energy anchors in `scripts/charts.js`:

| Shade Level | Energy Anchor | Hex | Contrast vs `#ffffff` | Visual Reading |
| --- | --- | --- | --- | --- |
| Palest filled orange | `10 Wh` (min filled) | `#f2c8a8` | `1.54:1` | Warm peach tint; clearly filled against `#ffffff` |
| Soft daytime orange | `60 Wh` (median) | `#e8a06a` | `2.17:1` | Soft daytime baseline orange |
| Mid-high orange | `175 Wh` (upper fence) | `#d97028` | `3.33:1` | Active appliance draw (50% legend midpoint) |
| High burst orange | `450 Wh` (high burst) | `#bf4800` | `5.07:1` | Full series orange for major peaks |
| Deepest peak orange | `1,080 Wh` (max peak) | `#782900` | `9.93:1` | Deep burnt orange marking `16 January 18:50` |

The shade scale legend (`438 x 20 px` inside `#s4-legend-svg`, `1px #d2d2d7` border) places stops at `0%`, `25%`, `50%`, `75%`, `100%` and labels three values at `26 px`: `10 Wh` (left), `175 Wh` (center with a subtle tick at `50%`), and `1,080 Wh` (right).

### Color-Blindness Safety (Machado Severe CVD Simulation)

Melbourne blue (`#0066cc`) and Appliances orange (`#bf4800`) follow the Okabe-Ito blue-vermilion opposition and retain clear contrast and hue separation under severe color-vision deficiencies:

| Condition | Simulated `#0066cc` | Simulated `#bf4800` | Contrast on White | RGB Separation |
| --- | --- | --- | --- | --- |
| Protanopia | `#2271d0` | `#6b5d00` | 4.84:1 / 6.58:1 | 221 |
| Deuteranopia | `#0060ca` | `#887800` | 5.96:1 / 4.44:1 | 245 |
| Tritanopia | `#007f8f` | `#d3263d` | 4.74:1 / 5.10:1 | 243 |

**Redundant encoding**: Color is never the sole carrier. Every series uses direct text labels, actual lines are solid colored strokes with filled dots while forecast lines are dashed `#1d1d1f` strokes with white-filled hollow rings, and training/test splits pair pale-vs-full color with a vertical dashed split line.

## 2. CSS Tokens and Shape Consistency

`styles/deck.css` keeps only the active root CSS variables used by layout and typography (`--stage-w`, `--stage-h`, `--bg-stage`, `--bg-viewport`, `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--stroke-rule`, `--stroke-grid`, `--series-melbourne`, `--series-appliances`, `--font-sans`, `--ease-smooth`, `--dur-slide`, `--dur-build`). All chart-specific colors and ramps are defined directly in `scripts/charts.js` and `scripts/slides.js`.

**Shape consistency**: Sharp `0px` corners on all bars, outlines, covers, buttons, tables, and canvas frames. Circles are reserved strictly for data marks (solid dots and hollow rings). No cards, badges, pills, shadows, or decorative gradients.

## 3. Typography Scale (1920x1080 Stage)

Font family: `"Helvetica Neue", Helvetica, Arial, sans-serif`. Zero web fonts. `font-variant-numeric: tabular-nums;` is set globally on `html, body` and `.chart-svg`.

**Hard floor**: Nothing on the `1920x1080` stage renders below `26 px`.

| Class / Role | Size | Weight | Line Height | Tracking | Color | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| `.kpi-hero` | `124px` | `600` | `1.00` | `-0.015em` | Series color | Slide 11 MASE figures (`0.864`, `0.875`) |
| `.kpi-counter` | `88px` | `600` | `1.02` | `-0.015em` | `#bf4800` | Slide 4 live reading counter (`19,735`) |
| `.title-cover` | `76px` | `600` | `1.08` | `-0.030em` | `#1d1d1f` | Slide 1 title (2 lines) |
| `.kpi-large` | `72px` | `600` | `1.02` | `-0.015em` | Series or `#1d1d1f` | Slide 12 averages (`240 Wh`, `195 Wh`) |
| `.slide-headline` | `56px` | `600` | `1.12` | `-0.025em` | `#1d1d1f` | Slide headlines (Slides 2-14, single line) |
| `.kpi-mid` | `56px` | `600` | `1.04` | `-0.025em` | `#1d1d1f` | Slide 4 `0` missing and `0` duplicates |
| `.equation` | `42px` | `500` | `1.20` | `-0.010em` | `#1d1d1f` | Slide 6 display equations |
| `.s1-group`, `.s9-step`, `.s13-answer`, `.s13-table td` | `32px` | `400-500` | `1.25-1.35` | `0em` | `#1d1d1f` / `#515154` | Cover group line, Slide 9 steps (hanging indent), Slide 13 answer and table rows |
| `.body-text`, `.s5-subhead`, `.s11-kpi-title` | `30px` | `400-600` | `1.30-1.36` | `-0.005em` | `#515154` / `#1d1d1f` | Primary body sentences, Slide 5 subhead, Slide 11 KPI titles |
| `.body-compact`, `.chart-title`, `.s6-caption`, `.s13-table th`, direct line labels | `28px` | `400-600` | `1.22-1.38` | `0em` | `#515154` / `#1d1d1f` / series | Chart titles, glosses, Slide 3/4/5/10/11/12 copy, table headers, `"Actual"` / `"Forecast"` |
| `.meta-item`, `.ref-list li`, `.slide-counter`, `.ctrl-btn`, axis ticks and callouts | `26px` | `400-600` | `1.15-1.36` | `0em` | `#6e6e73` / `#515154` / series | Metadata strips, axes, units, chart callouts, Slide 4 legend, Slide 14 references, counter, controls |

### Typography and Color Rules
- **Greek `α` upright, other variables italic**: `α` always renders upright (`font-style: normal`, `.eq-alpha` / `.sym-alpha`) so it never reads as Latin italic `a`. All other mathematical variables (`ŷ`, `ℓ`, `y`, `t`, `e`, `Q`) render italic (`font-style: italic`), including the Slide 6 column labels (`t`, `t−1`, `t−2`, etc.) which use italic `t` with a real minus sign (`−`).
- **Numbers-only color in sentences**: Inside body prose, captions, and bar labels, words remain `#1d1d1f` or `#515154`; only numeric values (`97.69 Wh`, `60 Wh`, `11.19 °C`, `11.0 °C`, `96%`, `99%`, `0.414`, `0.888`, `50`, `0.873`, `9.1%`, `74.0%`) take Melbourne blue or Appliances orange.
- **Hanging indents**: Slide 9's numbered steps use a hanging indent so wrapped lines align beneath the step text, and Slide 14's references use a `36px` hanging indent.
- **Reference links (Slide 14)**: Styled in `#515154` with a `1.5px solid #d2d2d7` underline (`text-underline-offset: 4px`, `white-space: nowrap`), darkening to `#1d1d1f` on hover. Never styled in Melbourne blue.

## 4. Stage Scaling, Grid, and Spacing

The fixed `1920x1080` stage centers in the viewport and scales uniformly (`scripts/deck.js`):

```js
const scale = vh > vw ? vw / 1920 : Math.min(vw / 1920, vh / 1080);
stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
```

- **Margins / padding**: `100px` left and right, `76px` top, `88px` bottom (`1720 x 916 px` usable area).
- **12-column reference grid**: `12` columns of `114px` with `32px` gutters (`1720px` total).
- **Spacing scale (8 px base)**: `8, 16, 24, 32, 48, 64, 80`.

## 5. Chart Layering, Rendering Split, and Mark Styles

### Layering, Text Halos, and Chart Titles
- **Strict z-order**: Gridlines and axes lie below the data (`z-index: 1`, `.chart-grid-svg`); `<canvas>` data layers sit in the middle (`z-index: 2`, `.chart-canvas`); overlay marks, callouts, and labels sit strictly above the data (`z-index: 3`, `.chart-svg`).
- **White outline under chart text**: All `.chart-svg text` elements draw an opaque white outline behind the glyph fill (`paint-order: stroke; stroke: #ffffff; stroke-width: 6px; stroke-linejoin: round`) so gridlines and data traces never cut across letters. Exceptions with `stroke: none`: text inside filled bars (`class="no-halo"`, `"MAE"` on Slide 10), labels standing on the grey `"Not yet known"` cover on Slide 9 (including `"Not yet known"` itself and stored forecast labels while covered), and text on the Slide 4 heat map and its legend (`.s4-chart-box .chart-svg text`, `#s4-legend-svg text`).
- **Explanatory chart titles**: Every chart whose marks need explaining carries a `28px` title stating what one mark is: Slide 2 `"Melbourne daily minimum temperature, 3,647 verified readings"`, Slide 3 `"Each dot is one day"`, Slide 5 `"Median reading in each hour of the day"`, and Slide 6 `"Weight of each past reading in the forecast"` (aligned with the left edge of the first column).

### Canvas vs Inline SVG Split
- **HTML `<canvas>`**: Used on **Slides 2, 3, 4, and 8**:
  - Slide 2: all `3,647` verified daily Melbourne readings (`1.8px` `#0066cc` line).
  - Slide 3: all `3,647` folded daily dots (`r = 3.1px`, `rgba(0, 102, 204, 0.24)`).
  - Slide 4: `138 x 144` completeness heat map (`1104 x 576 px`, `8 x 4 px` logical cells). The canvas always uses a whole number of device pixels per cell (`imageSmoothingEnabled = false`) so no hairline grid ever shows between cells at any window size.
  - Slide 8: full `19,735`-reading Appliances series using pixel-column min-max reduction (`1.5px` pale orange train, `1.8px` full orange test) so every spike survives intact.
- **Inline SVG**: Used for all charts on Slides 1, 5, 6, 7, 9, 10, 11, 12, and 13 (with min-max bucket reduction on Slide 1 and Slide 7's overview strip), plus all gridlines, axes, split markers, rings, error stems, and direct labels across the entire deck.

### Axes, Gridlines, and Chart-Specific Alignment
- Horizontal gridlines: `1px solid #e5e5ea` at clean ticks, `1.5px solid #86868b` baseline, `7px` axis ticks. No vertical y-axis spine except Slide 10's bar baseline (`x0 = 382`) and Slide 4's heat-map frame.
- Vertical gridlines are omitted on Slides 10 and 11; dashed `1.8-2.2px #86868b` reference lines (`7 6` or `5 5`) mark splits (`1 Jan 1989`, `30 April`) and `MASE = 1.0`, while Slide 2's mean line uses `2px #1d1d1f` (`7 6`).
- Units (`°C`, `Wh`, `%`) sit horizontally above or beside the top y-tick in `26px #6e6e73` (never rotated). Slide 11's dot-plot x-axis carries the explicit axis name `"MASE"`, and labels stand `20px` from their rings. Slide 5's leader to `"120 Wh at 18:00"` is strictly vertical. Slide 10's four horizontal bars sit at equal vertical distances (`rowY`: `24, 144, 264, 384`, `120px` pitch).

### Dots, Hollow Rings, and Bars

| Mark | Dimensions | Fill | Stroke / Halo | Used On |
| --- | --- | --- | --- | --- |
| Folded cloud dot (canvas) | `r = 3.1px` | `rgba(0, 102, 204, 0.24)` | None | Slide 3 (`3,647` readings) |
| Highlighted warm dot | `r = 5.5px` | `#0066cc` | `1.8px #ffffff` halo | Slide 3 (`13` warm readings) |
| Peak / actual point dot | `r = 5.5-8.5px` | `#0066cc` or `#bf4800` | `1.6-2.5px #ffffff` halo | Slides 2, 3, 5, 7, 8, 9, 12 |
| Dot-plot value dot | `r = 9.0px` | `#0066cc` or `#bf4800` | `2.5px #ffffff` halo | Slide 11 (test years and weeks) |
| Hollow forecast ring | `r = 5.5-8.5px` | `#ffffff` (white inside so no dash runs through) | `2.8-3.2px #1d1d1f` | Slides 7, 9, 12 |
| Hollow filled-value ring | `r = 7.5px` | `#ffffff` | `2.8px #1d1d1f` | Slide 3 (5 set-aside dates) |
| Hollow heat-map peak ring | `r = 9.0px` | `none` | `2.2px #1d1d1f` | Slide 4 (`1,080 Wh`, `16 Jan 18:50`) |
| Hollow previous-value ring | `r = 9.0px` | `#ffffff` | `3.2px` series color | Slide 11 (`0.896` blue, `0.873` orange) |
| Vertical weight column | `76px` wide | `#0066cc` / `#bf4800` | None (`0px` radius) | Slide 6 |
| Horizontal error bar & Q outline | `58px` tall (`120px` equal row pitch) | `#0066cc`, `#86868b`, `#ffffff` | Q outline `2.4px #1d1d1f` | Slide 10 |
| Share comparison bar (0-100%) | `34px` tall | `#e6a57a` (`9.1%`), `#bf4800` (`74.0%`) | None (no background track) | Slide 12 |
| True-scale 24-hour bar & slivers | `44px` tall, `1584px` (`144 x 11px`) | `#0066cc` / `#bf4800` (`10px` + `1px` seam) | None | Slide 13 |

## 6. Number Formatting

Every number is computed directly from `assets/data/series.js` using round-half-up formatting (`CHARTS.roundHalfUp`) and verified by `tests/check_numbers.py`:
- **Counts**: Comma thousands separator (`3,647`, `19,735`, `15,738`, `3,997`, `2,922`, `2,138`).
- **Temperatures**: 2 decimals for summary averages/errors (`11.19 °C`, `1.88 °C`, `2.41 °C`, `2.18 °C`, `15.05 °C`, `7.00 °C`, `8.05 °C`, `1.95 °C`), 1 decimal for raw readings and median (`26.3 °C`, `11.0 °C`). Non-breaking space before `°C`.
- **Energy**: Whole numbers for raw readings, peak misses, and test-wide jump averages (`10 Wh`, `50 Wh`, `60 Wh`, `120 Wh`, `175 Wh`, `195 Wh`, `240 Wh`, `297 Wh`, `173 Wh`, `361 Wh`, `850 Wh`, `1,080 Wh`); 2 decimals for summary metrics and worked forecasts (`97.69 Wh`, `26.54 Wh`, `65.77 Wh`, `58.00`, `50.90`, `50.10`). Non-breaking space before `Wh`.
- **Ratios and parameters**: 3 decimals for MASE and `α` (`0.864`, `0.875`, `0.896`, `0.873`, `0.414`, `0.888`, `0.112`); 2 decimals for the `0.01` gap; 4 decimals inside Slide 10's division (`MASE = 1.8836 / 2.1793 = 0.864`).
- **Percentages**: 1 decimal (`41.4%`, `88.8%`, `9.1%`, `74.0%`), whole numbers for Slide 6 sums (`96%`, `99%`).
- **Ranges**: Plain English `"to"` (`1981 to 1990`, `100 to 250 Wh`, `15:20 to 18:10`) or regular hyphen `-` in numeric page ranges (`1247-1250`). Zero en dashes or em dashes.

## 7. Equation and Table Styles

- **Equations**: Slide 6 uses `42px` medium-weight Helvetica Neue (`line-height: 1.2`, subscripts `0.6em` lowered `-0.22em`, operators spaced `7px`, upright `α`, italic variables); Slides 9 and 10 use `28px` inline math.
- **Open table (Slide 13)**: Zero outer box, zero vertical rules, zero row shading. Equal `50% / 50%` columns; `28px` weight `600` `#1d1d1f` headers over a `2px solid #1d1d1f` rule; `32px` `#515154` body cells (`22px` vertical padding) separated by `1px solid #e5e5ea`, with no border under the final row.

## 8. Navigation Chrome and Recording Hygiene (`styles/deck.css`, `scripts/deck.js`)

- **Page counter**: Visible on Slides `1 / 14` through `14 / 14` at `right: 100px; bottom: 28px`, `26px`, `#6e6e73`, `tabular-nums`.
- **Quiet progress line**: Fixed along the bottom edge (`left: 0; right: 0; bottom: 0; height: 3px`), `#d2d2d7` fill scaled via `transform: scaleX(slide / 14)` over `240ms` with no background track.
- **Idle-hiding controls and cursor**: Bottom left (`left: 100px; bottom: 20px`), `Prev`, `Next`, and `Fullscreen` (toggling to `Exit fullscreen`) buttons (`26px`, `#515154`, `rgba(255, 255, 255, 0.94)` background, `1px solid #d2d2d7` border, `padding: 6px 16px`, `0px` radius). After **`2000ms` (2 seconds)** of pointer inactivity, `body.is-idle` hides the mouse pointer everywhere including over links (`cursor: none`) and fades `.controls` to `opacity: 0; pointer-events: none` over `180ms` unless focused (`:focus-within`). Pointer movement, touch, or keyboard focus restores visibility immediately.
