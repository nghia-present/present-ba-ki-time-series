# Layout Proposals (Pre-Build Design Record)

This file records the layout proposals written before implementation. Final wording is in `design/presentation_outline.md`; final positions are in `styles/deck.css` and `scripts/slides.js`.

## Proposal and final deck

| Slide | What the proposal said | What the finished deck shows | Why it changed |
| --- | --- | --- | --- |
| 2 | Full-width SVG line (`x: 186..1800`) with `"Mean 11.19 °C"` inside the right end | `<canvas>` 10-year line (`x: 86..1516`) with `"Mean 11.19 °C"` in a dedicated `204px` right margin | Keeps the mean label clear of dense daily swings; canvas draws cleanly above gridlines |
| 3 | SVG folded dots, year label `"1981-1990"`, no chart title | Title `"Each dot is one day"`, `<canvas>` dots, year label `"1981 to 1990"`, `"July 7.00 °C"` anchored below-left of July | States what one dot represents, avoids hyphenated range, and moves the July label closer |
| 4 | Counter above location line; shade scale `10 Wh` and `1,080 Wh` with `"White = missing"`; `"kept as real use"` | Location line at top; shade scale labeled `10 Wh`, `175 Wh` (midpoint tick), `1,080 Wh`; `"All 2,138 unusually high readings, above 175 Wh, are kept."`; whole device pixels per cell | Aligns the midpoint with the `175 Wh` fence, prevents subpixel cell seams, and clarifies wording |
| 5 | Headline `"Energy use follows the day and jumps suddenly"`, `"Middle half, 100 to 250 Wh"`, no chart title | Headline `"Energy use peaks and varies most around 18:00"`, title `"Median reading in each hour of the day"`, `"Middle half of readings, 100 to 250 Wh"`, `"120 Wh at 18:00"` below the 18:00 band with a vertical leader | Sharpens wording, explains the line, and keeps `"120 Wh at 18:00"` inside the plot |
| 6 | Equations at `36px`, glosses at `x = 684`, no chart title, full-width gridlines on Build 2 | Equations at `42px` with upright `α`, glosses beside `540px` equation column, title `"Weight of each past reading in the forecast"` aligned to first column, italic `t` with minus sign on bars, right-half gridlines at Build 3 | Improves legibility, closes the equation-to-gloss gap, aligns notation, and avoids empty right gridlines |
| 7 | Headline `"...follows one day behind"`, Dec 1988 connected across split, labels inside right edge | Headline `"...reacts one day late"`, absent `31 Dec 1988` gap kept, plot ends at `x = 1584` with `"Actual"` and `"Forecast"` `14px` off the ends, white-filled forecast rings on first 3 days | Keeps labels beside their lines and prevents dashes from cutting through forecast rings |
| 8 | SVG min-max polyline, split labeled `"Split, 30 April"`, `"850 Wh, 26 May"` near `850` | `<canvas>` min-max line, split labeled `"Test begins, 30 April"`, `"850 Wh, 26 May"` lifted above the `900` gridline | Matches Slide 7 split wording and keeps the `850 Wh` label clear of the `900` gridline |
| 9 | `"2. See the reading."`; bare numeric marks (`58.00`, `50`) | `"2. See the reading. The error e is reading minus forecast."`; hanging indent on steps; first marks labeled `"Forecast 58.00"` and `"Reading 50"` with italic `e`; no white halo on cover labels | Introduces `e` before Slide 10, names both marks directly, and keeps cover text clean |
| 10 | Left-aligned row names at `x = 100`, `48px` bars, vertical gridlines, `"MASE 0.864"` inside `Q` | Right-aligned row names at `x = 362`, evenly spaced `58px` bars (`rowY: 24, 144, 264, 384`), no vertical gridlines, `"MAE"` inside `Q`, `"2.18 °C"` and `"MASE = 1.8836 / 2.1793 = 0.864"` right of the box, `"MASE below 1:..."` | Removes the gap between names and bars, balances row rhythm, and avoids gridlines cutting across numbers |
| 11 | `"~0.01 gap"` heading, vertical gridlines, `W1`-`W4` labels, `"...adds almost nothing there."` | Two-line gap sentence only, only the `1.0` reference line, `"MASE"` axis name, `"Week 1:"` to `"Week 4:"` labels, `20px` ring-to-label offset, `"...almost the same as smoothing."` | Removes redundant clutter, names the axis, and states the `0.873` vs `0.875` comparison plainly |
| 12 | `"Actual"` and `"Forecast"` appear at Build 2 on the right; `40px` share bars with right-end labels | `"Actual"` and `"Forecast"` appear from Build 0 near `16:10`; `"173 Wh too low"` lifted above `900` gridline; labels stacked above `34px` share bars with color on percentages only | Identifies both lines from entry and keeps labels clear of gridlines |
| 13 | Headline `"Both series are forecast about equally well"`, `34px` bars, `30px` table rows | Headline `"Neither series is forecast clearly better"`, reworded answer sentence, `44px` bars, `32px` table rows | Sharpens the answer wording and increases legibility |
| 14 | Reference links styled in `#0066cc`, `32px` hanging indent | Reference links styled in `#515154` with `#d2d2d7` underline (`white-space: nowrap`), `36px` hanging indent | Reserves blue strictly for Melbourne data and avoids mid-URL wrapping |

---

All coordinates below were the pre-build pixel proposals on the fixed `1920x1080` stage. Safe content area: `x: 100..1820` (`1720 px` wide, 12 columns of `114 px` with `32 px` gutters), `y: 76..992` (`916 px` tall). Bottom chrome on every slide (including Slide 1): page counter `n / 14` at `right: 100px; bottom: 28px` (`26px #6e6e73`, tabular numerals) and a `3px` progress bar at `left: 0; bottom: 0` (`width: (n / 14) * 100%`, `#d2d2d7`, no background track).

Every text string below has been measured in Chromium with both Helvetica Neue and Arial at `>= 26px` to confirm zero clipping or unintended overlap.

## Layout Family Sequence (7 Families, No Consecutive Repeats)

| Code | Family | Slides | Core Structure |
| --- | --- | --- | --- |
| **F1** | Editorial Poster / Open Text | 1, 14 | Open top-left typographic anchor over full-bleed dual waveforms (Slide 1) or single-column bibliography (Slide 14). |
| **F2** | Full-Width Horizon Chart + Top Copy | 2, 8 | Full-width headline and short top copy strip over a 12-column continuous time-series line chart. |
| **F3** | Left Narrative + Right Analytical Plot | 3, 9 | 4-column or 5-column left narrative stack beside a tall right analytical plot (folded dot cloud or 3-slot stepping reveal). |
| **F4** | Left Counter Column + Right Canvas Matrix | 4 | 4-column left monumental counters and copy beside an exact integer-pixel `138 x 144` `<canvas>` heatmap. |
| **F5** | Left Analytical Band Chart + Right Contrast Copy | 5 | 7-column left hourly median and IQR chart beside a 5-column right summary and expectations stack. |
| **F6** | Top Formula Showcase + Dual Shared-Axis Panels | 6, 10 | Equation or metric definitions across the top band over paired decay panels (Slide 6) or aligned horizontal comparison bars (Slide 10). |
| **F7** | Dual-Scale Visual Synthesis | 7, 11, 12, 13 | Overview strip over zoomed forecast window (Slide 7); monumental dual MASE figures over 3-row dot plot (Slide 11); peak zoom over averages and 0-100% bars (Slide 12); true-scale 1/144 bars over open 2-column table (Slide 13). |

Note on Slide 7, 11, 12, 13: each uses a distinct composition (overview-plus-zoom, giant KPIs over dot plot, peak zoom over bottom split, true-scale bars over 2-column table) so no two adjacent slides share a visual silhouette.

---

## Slide 1. Title

- **Headline**: `Forecasting Melbourne Temperature and Household Appliance Energy`
- **Coordinates**:
  - Headline: `x: 100..1820`, `y: 100..268` (`76px`, weight `600`, `line-height: 1.08`, tracking `-0.03em`, wraps cleanly to 2 lines in both Helvetica Neue and Arial).
  - Group line: `Group 3` at `x: 100`, `y: 296` (`32px`, weight `400`, `#515154`).
  - Dual real-data horizon SVG: `x: 100..1820`, `y: 416..956` (`1720 x 540`). No axes, no date ranges, no step-length labels.
    - Upper band (`y: 416..668`): Direct label `Daily minimum temperature` (`x: 100, y: 444`, `28px`, weight `500`, `#0066cc`). Full-width blue polyline (`#0066cc`, `2.5px`, Melbourne 1987 to 1990 daily data, mapped to `y: 468..648`). Hairline `1px #e5e5ea` at `y: 672`.
    - Lower band (`y: 696..956`): Direct label `Appliance energy every ten minutes` (`x: 100, y: 726`, `28px`, weight `500`, `#bf4800`). Full-width orange polyline (`#bf4800`, `2.1px`, Appliances 30 April to 27 May 2016 min-max reduced per 2 px bucket, mapped to `y: 748..936`). Hairline `1px #e5e5ea` at `y: 954`.
  - Page counter: `1 / 14` at `right: 100px; bottom: 28px`.

```
+----------------------------------------------------------------------+
|  Forecasting Melbourne Temperature                                   |
|  and Household Appliance Energy                                      |
|  Group 3                                                             |
|                                                                      |
|  Daily minimum temperature                                           |
|  ~~~~/\~~~~/\~~~~/\~~~~/\~~~~  (blue, 1987-1990, no axes)            |
|  ------------------------------------------------------------------  |
|  Appliance energy every ten minutes                                  |
|  ____|__||_____|___|||___|___  (orange, 30 Apr-27 May, no axes)      |
|                                                               1 / 14 |
+----------------------------------------------------------------------+
```

---

## Slide 2. Research Question and Melbourne Data

- **Headline**: `Which series is forecast better, and why?` (`x: 100..1820, y: 76..139`, `56px`, 1 line, `1041px` wide).
- **Body sentences** (`x: 100..1820, y: 158..248`, `30px`, `#515154`, `line-height: 1.35`, two concise lines stacked with `10px` gap):
  - `One method, Simple Exponential Smoothing, forecasts both series one step ahead.`
  - `°C and Wh are different units, so errors are compared in relative terms.`
- **Chart** (full-width SVG line chart, `x: 100..1820, y: 288..956`, `1720 x 668`):
  - Chart title: `Melbourne daily minimum temperature, 3,647 verified readings` at `x: 186, y: 318` (`28px`, weight `500`, `#1d1d1f`).
  - Plot area: `x: 186..1800` (`1614px`), `y: 348..896` (`548px`).
  - Y axis: `0` to `30 °C`, horizontal `1px #e5e5ea` gridlines at `0, 10, 20, 30` (baseline `1.5px #86868b` at `0`), unit `°C` at `x: 170, y: 318` (`text-anchor: end`, `26px #6e6e73`).
  - X axis: `1 Jan 1981` to `31 Dec 1990`, ticks every year (`1981` to `1990`, `26px #6e6e73`, `y: 938`).
  - Data line: all `3,647` verified readings in `#0066cc` (`2.0px`, min-max reduced per 2 px column = 807 buckets so every local extremum survives).
  - Annotations (Build 2):
    - Dashed horizontal mean line at `11.19 °C` (`#1d1d1f`, `1.8px`, `6 6`), direct label `Mean 11.19 °C` at `x: 1796, y: y(11.19) - 14` (`text-anchor: end`, `26px`, weight `500`, `#1d1d1f`, white halo behind text if needed).
    - Peak dot at `15 Feb 1982, 26.3 °C` (`r = 6.5px`, `#0066cc`, `2px #ffffff` halo), direct label `26.3 °C, 15 February 1982` at `x: x(1982-02-15) + 18, y: y(26.3) + 8` (`26px`, weight `600`, `#0066cc`).

```
+----------------------------------------------------------------------+
|  Which series is forecast better, and why?                           |
|  One method, Simple Exponential Smoothing, forecasts both series...  |
|  °C and Wh are different units, so errors are compared in relative.. |
|                                                                      |
|  °C  Melbourne daily minimum temperature, 3,647 verified readings    |
|  30  * 26.3 °C, 15 February 1982                                     |
|  20  /\  /\  /\  /\  /\  /\  /\  /\  /\  /\                          |
|  10 -  \/--\/--\/--\/--\/--\/--\/--\/--\/--\-- Mean 11.19 °C         |
|   0  1981  1982  1983  1984  1985  1986  1987  1988  1989  1990      |
+----------------------------------------------------------------------+
```

---

## Slide 3. Melbourne Cleaning and Yearly Cycle

- **Headline**: `Five dates set aside, one clear yearly cycle` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Left narrative column** (cols `1-4`, `x: 100..652`, `552px` wide, `y: 204..920`, `28px`, `#515154`, `line-height: 1.36`, `28px` vertical gaps between bullets):
  - Build 1: `Two dates are absent and three readings carry a question mark.` (2 lines, `74px`)
  - Build 1: `The model receives the last verified value instead. These dates are never scored.` (2 lines, `74px`)
  - Build 2: `All 13 unusually warm readings are kept.` (2 lines, `74px`)
  - Build 3: `The February median is above the July median in all ten years.` (2 lines, `74px`)
- **Right folded-year dot chart** (cols `5-12`, `x: 684..1820`, `1136 x 760`, `y: 196..956`):
  - Plot area: `x: 766..1796` (`1030px`), `y: 244..884` (`640px`).
  - Year counter during Build 0 entry: `x: 1796, y: 224` (`text-anchor: end`, `28px`, weight `600`, `#0066cc`, steps `1981` through `1990` and settles to `1981-1990`).
  - X axis: 12 calendar months `Jan` to `Dec` (`26px #6e6e73`, centered per month at `y: 928`).
  - Y axis: `0` to `30 °C` (`0, 10, 20, 30`, unit `°C` at `x: 750, y: 224`, `text-anchor: end`, `26px #6e6e73`).
  - Marks:
    - Verified readings: `3,647` dots folded by day-of-year (`r = 3.0px`, `#9ec3eb`, opacity `0.55`).
    - Build 1: 5 hollow rings (`r = 7.5px`, `fill: #ffffff`, `stroke: #1d1d1f`, `stroke-width: 2.8px`) at `14 Jul (0.7 °C)`, `20 Jul (5.2 °C)`, `21 Jul (5.2 °C)`, `31 Dec (16.4 °C)`, `31 Dec (14.1 °C)`. Direct label `Filled value, never scored` at `x: 1380, y: 836` (`26px #1d1d1f`) with two quiet `1px #86868b` pointers to `14 Jul` and `31 Dec`.
    - Build 2: `13` readings above `22.55 °C` switch to solid `#0066cc` (`r = 5.0px`, `1.5px #ffffff` halo).
    - Build 3: Monthly median polyline (`4px #0066cc`) across 12 month centers; labels `February 15.05 °C` (`x: x(Feb) + 18, y: y(15.05) - 24`, `26px`, weight `600`, `#0066cc`) and `July 7.00 °C` (`x: x(Jul), y: y(7.00) + 46`, `text-anchor: middle`, `26px`, weight `600`, `#0066cc`). Vertical bracket between `y(15.05)` and `y(7.00)` at `x: x(May) + 20` with label `8.05 °C` (`26px`, weight `600`, `#1d1d1f`).

```
+----------------------------------------------------------------------+
|  Five dates set aside, one clear yearly cycle                        |
|                                                                      |
|  [Cols 1-4]            |  °C                           1981-1990     |
|  Two dates absent...   |  30  **  (13 solid blue >22.55)     *       |
|                        |  20  ..Feb 15.05..................  ..o     |
|  Model receives last   |      \     | 8.05 °C               /  o     |
|  verified value...     |  10   \____|____Jul 7.00__________/         |
|                        |   0             oo  o Filled value,         |
|  All 13 warm kept.     |      Jan   Mar   May   Jul   Sep   Nov  Dec |
+----------------------------------------------------------------------+
```

---

## Slide 4. Appliances Data and Completeness

- **Headline**: `Every ten-minute reading is present` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Left KPI & copy column** (cols `1-4`, `x: 100..636`, `536px` wide, `y: 196..940`):
  - Primary counter (Build 1): `19,735` (`88px`, weight `600`, `#bf4800`, `y: 196..286`), label `readings` (`30px`, `#1d1d1f`, `y: 292`).
  - Completeness counters (Build 1 end, side by side at `y: 356..452`): `0` (`56px`, `#1d1d1f`) + `missing` (`26px #515154`) at `x: 100`, and `0` (`56px`, `#1d1d1f`) + `duplicates` (`26px #515154`) at `x: 340`.
  - Hairline `1px #e5e5ea` at `y: 486`, width `520px`.
  - Context line (`y: 516..592`, `28px #515154`): `One house in Belgium, 11 January to 27 May 2016.`
  - High-readings line (Build 3, `y: 626..706`, `28px #515154`): `All 2,138 readings above 175 Wh are kept as real use.`
  - Orange shade scale (`y: 780..872`, horizontal bar `480px` wide × `20px` tall using the 5-stop ramp from `#f2c8a8` to `#782900`, `1px #d2d2d7` outer hairline; labels `10 Wh` left, `1,080 Wh` right at `y: 836`, `26px #6e6e73`; note `White = missing` at `y: 874`, `26px #6e6e73`).
- **Right `<canvas>` cell matrix** (cols `5-12`, exact integer pixels so zero subpixel blur):
  - Canvas box: `x: 716..1820` (`1104 px` = `138` columns × `8 px`), `y: 236..812` (`576 px` = `144` rows × `4 px`), `1px #d2d2d7` frame stroke around the active rectangle.
  - Y axis (left of canvas, `text-anchor: end`, `x: 702`, `26px #6e6e73`): `00:00` (`y: 244`), `06:00` (`y: 388`), `12:00` (`y: 532`), `18:00` (`y: 676`), `24:00` (`y: 820`).
  - X axis (below canvas, `y: 852`, `26px #6e6e73`): `11 Jan`, `Feb`, `Mar`, `Apr`, `27 May`.
  - Direct annotations:
    - Build 0: `144 readings make a full day` above canvas left (`x: 716, y: 214`, `26px #515154`).
    - Build 2: `42 on the first day` (`x: 724, y: 904`, `26px #515154`, hairline up to column 1 empty top zone `00:00-16:50`) and `109 on the last day` (`x: 1820, y: 904`, `text-anchor: end`, `26px #515154`, hairline up to column 138 empty bottom zone `18:10-23:50`).
    - Build 3: `Highest reading, 1,080 Wh` (`x: 826, y: 214`, `26px`, weight `600`, `#bf4800`) with a crisp `1.5px #1d1d1f` ring and leader line to `(col 6 = 16 Jan, row 113 = 18:50)`.

```
+----------------------------------------------------------------------+
|  Every ten-minute reading is present                                 |
|                                                                      |
|  19,735             |  144 readings make a full day   * 1,080 Wh     |
|  readings           |  00:00 +------------------------------------+  |
|  0 missing   0 dup  |  06:00 | [138 cols x 144 rows canvas]       |  |
|  -----------------  |  12:00 |  8px x 4px cells = 1104 x 576 px   |  |
|  One house in       |  18:00 |  orange shade ramp (#f2c8a8-#7829) |  |
|  Belgium, Jan-May   |  24:00 +------------------------------------+  |
|  [10 Wh ===== 1080] |        11 Jan   Feb     Mar     Apr   27 May   |
|  White = missing    |        42 on first day       109 on last day   |
+----------------------------------------------------------------------+
```

---

## Slide 5. Daily Pattern and Expectations

- **Headline**: `Energy use follows the day and jumps suddenly` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Left hourly median and IQR chart** (cols `1-7`, `x: 100..1090`, `990 x 756`, `y: 196..952`):
  - Plot area: `x: 186..1068` (`882px`), `y: 244..884` (`640px`).
  - Y axis: `0` to `300 Wh` (`0, 100, 200, 300`, unit `Wh` at `x: 170, y: 224`, `text-anchor: end`, `26px #6e6e73`).
  - X axis: `00:00` to `23:00`, labeled ticks `00:00, 06:00, 12:00, 18:00, 23:00` (`26px #6e6e73`, `y: 928`).
  - Marks:
    - Build 0: Hourly median polyline (`4px #bf4800`), direct labels `50 Wh at 00:00` (`x: 196, y: y(50) - 22`, `26px`, weight `600`, `#bf4800`) and `120 Wh at 18:00` (`x: x(18) - 18, y: y(120) + 46`, `text-anchor: end`, `26px`, weight `600`, `#bf4800`).
    - Build 1: Shaded Q1-Q3 band (`rgba(191, 72, 0, 0.14)`), direct label `Middle half, 100 to 250 Wh` at `x: x(18) - 16, y: y(250) - 18` (`text-anchor: end`, `26px #515154`, with vertical tick spanning `100` to `250` at hour `18`).
- **Right contrast & expectations column** (cols `8-12`, `x: 1122..1820`, `698px` wide, `y: 236..920`):
  - Build 2 (`y: 236..440`, `30px`, `line-height: 1.38`, `#1d1d1f` / `#515154`):
    - `Appliances: mean 97.69 Wh, median 60 Wh. Short, high peaks pull the mean up.` (accent `#bf4800` on `97.69 Wh` and `60 Wh`).
    - `Melbourne: mean 11.19 °C, median 11.0 °C. Almost equal.` (accent `#0066cc` on `11.19 °C` and `11.0 °C`).
  - Hairline `1px #e5e5ea` at `y: 484`.
  - Build 3 (`y: 520..760`):
    - Subhead `Expected before scoring` (`30px`, weight `600`, `#1d1d1f`).
    - `1. Forecasts lag behind sudden peaks.` (`28px`, `#515154`, `y: 576`, 1 line `484px`).
    - `2. Melbourne has the lower relative error.` (`28px`, `#515154`, `y: 632`, 1 line `509px`).

```
+----------------------------------------------------------------------+
|  Energy use follows the day and jumps suddenly                       |
|                                                                      |
|  Wh  [Cols 1-7]                      | [Cols 8-12]                   |
|  300         Middle half, 100-250 Wh | Appliances: mean 97.69 Wh,    |
|  200                          /\     | median 60 Wh. Peaks pull up.  |
|  100                         /  \    | Melbourne: 11.19 / 11.0 °C.   |
|       50 Wh at 00:00    120 /    \_  | ----------------------------  |
|    0  00:00  06:00  12:00  18:00  23 | Expected before scoring       |
|                                      | 1. Forecasts lag sudden peaks |
|                                      | 2. Melbourne lower rel. error |
+----------------------------------------------------------------------+
```

---

## Slide 6. The Model

- **Headline**: `Recent readings count most` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Top formula band** (`x: 100..1820, y: 156..406`):
  - Intro sentence (Build 0, `y: 158`, `30px #515154`): `Simple Exponential Smoothing keeps one level. It has no trend and no season.`
  - Equation 1 row (Build 0, `y: 224..274`):
    - Math (`x: 100..540`, `36px`, `#1d1d1f`): `ŷ(t+1|t) = ℓ(t)`
    - Gloss (`x: 684..1820`, `30px`, `#515154`): `The next forecast is the current level.`
  - Equation 2 row (Build 1, `y: 304..364`):
    - Math (`x: 100..652`, `36px`, `#1d1d1f`): `ℓ(t) = α y(t) + (1 - α) ℓ(t-1)`
    - Gloss (`x: 684..1820`, `30px`, `#515154`): `Each new reading moves the level by the share α.`
  - Hairline `1px #e5e5ea` at `y: 400`.
- **Bottom dual shared-axis weight panels** (`x: 100..1820, y: 428..964`):
  - Shared Y axis: `0%` to `100%` (`0%, 50%, 100%` horizontal `1px #e5e5ea` gridlines spanning both panels across `y: 500..840`, tick labels `0%, 50%, 100%` right-aligned at `x: 174`, `26px #6e6e73`).
  - **Left panel (Build 2, Melbourne Blue, `x: 196..936`, `740px` wide)**:
    - Panel title (`x: 196, y: 462`, `28px`, weight `600`, `#0066cc`): `Melbourne, α = 0.414`
    - 6 vertical bars (`76px` wide, `32px` gap, newest `t` on left to `t-5` on right): `41.4%`, `24.3%`, `14.2%`, `8.3%`, `4.9%`, `2.9%` in `#0066cc`, value labels centered above each bar (`26px #0066cc`, weight `500`), x-ticks `t, t-1, t-2, t-3, t-4, t-5` (`y: 878`, `26px #6e6e73`).
    - Caption (`x: 196, y: 932`, `28px`, weight `500`, `#1d1d1f`): `Six days hold 96% of the weight`
  - **Right panel (Build 3, Appliances Orange, `x: 1020..1820`, `800px` wide)**:
    - Panel title (`x: 1020, y: 462`, `28px`, weight `600`, `#bf4800`): `Appliances, α = 0.888`
    - 4 vertical bars (`76px` wide, `32px` gap, aligned left on same `t, t-1, t-2, t-3` slots): `88.8%`, `9.9%`, `1.1%`, `0.1%` in `#bf4800`, value labels centered above each bar (`26px #bf4800`, weight `500`), x-ticks `t, t-1, t-2, t-3` (`y: 878`, `26px #6e6e73`).
    - Caption (`x: 1020, y: 932`, `28px`, weight `500`, `#1d1d1f`): `Two readings hold 99% of the weight`

```
+----------------------------------------------------------------------+
|  Recent readings count most                                          |
|  Simple Exponential Smoothing keeps one level. No trend, no season.  |
|  ŷ(t+1|t) = ℓ(t)                     The next forecast is the level. |
|  ℓ(t) = α y(t) + (1-α) ℓ(t-1)        Each reading moves level by α.  |
|  ------------------------------------------------------------------  |
|  100%  Melbourne, α = 0.414             Appliances, α = 0.888        |
|                                         88.8                         |
|   50%  41.4                             █                            |
|        █  24.3                          █                            |
|    0%  █   █  14.2 8.3 4.9 2.9          █  9.9  1.1  0.1             |
|        t  t-1 t-2 t-3 t-4 t-5           t  t-1  t-2  t-3             |
|        Six days hold 96% of the weight  Two readings hold 99%        |
+----------------------------------------------------------------------+
```

---

## Slide 7. Melbourne Split, Fit and Forecasts

- **Headline**: `Melbourne: the forecast follows one day behind` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Top metadata strip** (`x: 100..1820, y: 158..194`, 3 single-line items at `26px`, flex `justify-content: space-between`, all verified `<= 497px`):
  - Left (Build 0): `Training: 1981 to 1988, 2,922 days` (`#515154`)
  - Center (Build 0): `Test: 1989 to 1990, 730 days, all scored` (`#0066cc`, weight `500`)
  - Right (Build 1): `α = 0.414, fitted on the training years only` (`#1d1d1f`, weight `500`)
- **Top 10-year overview strip** (Build 0, `x: 186..1800, y: 224..340`, `1614 x 116`):
  - Full 1981 to 1990 polyline (`1.6px`): `1981-1988` in pale blue `#8bb8e8`, `1989-1990` in full blue `#0066cc`.
  - Vertical dashed split line at `1 Jan 1989` (`x ≈ 1477`, `1.8px #6e6e73`, `6 6`).
  - Zoom bracket box (`1.5px #1d1d1f`, `rgba(29,29,31,0.04)` fill) highlighting `1 Dec 1988` to `28 Feb 1989`, with two quiet `1px #d2d2d7` diagonal connector lines opening down to the left and right edges of the enlarged plot (`y: 340 -> 412`).
- **Bottom enlarged window** (Builds 1-2, `x: 100..1820, y: 400..956`, plot area `x: 186..1800, y: 416..892`, `1614 x 476`):
  - X axis: `1 Dec 1988` to `28 Feb 1989` (90 days), ticks `1 Dec`, `1 Jan 1989` (bold), `1 Feb`, `28 Feb` (`y: 936`, `26px #6e6e73`).
  - Y axis: `0` to `30 °C` (`0, 10, 20, 30`, unit `°C` at `x: 170, y: 406`, `text-anchor: end`, `26px #6e6e73`).
  - Vertical dashed split line at `1 Jan 1989` (`x ≈ 748`, `2px #6e6e73`, `6 6`), label `Test begins, 1 January 1989` at `x: 762, y: 444` (`26px #515154`).
  - Marks:
    - Dec 1988 readings (`1 Dec` to `31 Dec`, Build 1): pale blue `#8bb8e8` (`2.8px`).
    - Jan-Feb 1989 actual readings (Build 2): solid `#0066cc` (`3.2px`), direct label `Actual` at right end (`28px #0066cc`, weight `600`).
    - Jan-Feb 1989 SES forecast (Build 2): solid or crisp dashed `#1d1d1f` (`3.0px`, `10 6`), direct label `Forecast` cleanly offset (`>= 24px` vertical clearance from `Actual`, `28px #1d1d1f`, weight `600`).

```
+----------------------------------------------------------------------+
|  Melbourne: the forecast follows one day behind                      |
|  Training: 1981-1988, 2,922d   Test: 1989-1990, 730d   α = 0.414     |
|  [~~~ pale blue 1981-1988 ~~~|[===]|~~ blue 1989-1990 ~~]            |
|                             /       \                                |
|  °C  30             | Test begins, 1 Jan 1989                        |
|      20  ~~dec~~    |  /\  /\  /\  /\  /\          Actual (blue)     |
|      10             | /  \/  \/  \/  \/  \         Forecast (black)  |
|       0  1 Dec      1 Jan 1989      1 Feb          28 Feb            |
+----------------------------------------------------------------------+
```

---

## Slide 8. Appliances Split

- **Headline**: `Appliances: the last 28 days are held back` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Top metadata strip** (`x: 100..1820, y: 158..194`, 3 single-line items at `26px`, flex `justify-content: space-between`; measured total width `1625px`, leaving `47px` clear gutters in both Helvetica Neue and Arial):
  - Left (Build 0): `Training: 11 January to 29 April, 15,738 readings` (`#515154`, `560px`)
  - Center (Build 2): `Test: 30 April to 27 May, 3,997 readings, all scored` (`#bf4800`, weight `500`, `585px`)
  - Right (Build 1): `α = 0.888, fitted on the training part only` (`#1d1d1f`, weight `500`, `480px`)
- **Full-width line chart** (`x: 100..1820, y: 248..956`, plot area `x: 204..1800, y: 276..892`, `1596 x 616`):
  - Y axis: `0` to `1,200 Wh` (`0, 300, 600, 900, 1,200`, unit `Wh` at `x: 188, y: 266`, `text-anchor: end`, `26px #6e6e73`).
  - X axis: `11 Jan` to `27 May 2016`, ticks `11 Jan`, `1 Feb`, `1 Mar`, `1 Apr`, `30 Apr`, `27 May` (`y: 936`, `26px #6e6e73`).
  - Min-max pixel-column reduction (`1` min-max pair per `1px` column = exact peak survival across all `19,735` readings):
    - Build 0: Training segment (`11 Jan` to `29 Apr`, `x: 204..1477`) in pale orange `#e6a57a` (`1.6px`), peak label `1,080 Wh, 16 January` at `x: x(16 Jan) + 18, y: y(1080) + 8` (`26px`, weight `600`, `#bf4800`).
    - Build 1: Vertical dashed split line at `30 April` (`x ≈ 1477`, `2px #6e6e73`, `6 6`), label `Split, 30 April` at `x: 1463, y: 312` (`text-anchor: end`, `26px #515154`).
    - Build 2: Test segment (`30 Apr` to `27 May`, `x: 1477..1800`) in full orange `#bf4800` (`1.8px`), peak label `850 Wh, 26 May` at `x: x(26 May) - 18, y: y(850) - 14` (`text-anchor: end`, `26px`, weight `600`, `#bf4800`).

```
+----------------------------------------------------------------------+
|  Appliances: the last 28 days are held back                          |
|  Train: 11 Jan-29 Apr (15,738)  Test: 30 Apr-27 May (3,997)  α=0.888 |
|                                                                      |
|  Wh                                        Split, 30 April           |
|  1200  * 1,080 Wh, 16 January                     |                  |
|   900  |                                          | 850 Wh, 26 May * |
|   600  |   |   |  |    |   |    |    |            |   |    |   |  || |
|   300  | | || || || | || |||| | || ||| | ||       | |||| ||| ||| ||| |
|     0  11 Jan   1 Feb    1 Mar    1 Apr        30 Apr         27 May |
+----------------------------------------------------------------------+
```

---

## Slide 9. One Forecast, Step by Step

- **Headline**: `Each forecast is stored before its reading arrives` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Left protocol column** (cols `1-5`, `x: 100..798`, `698px` wide, `y: 224..900`):
  - Build 1 (`y: 224`): `1. Store the forecast.` (`32px`, weight `600`, `#1d1d1f`).
  - Build 2 (`y: 312`): `2. See the reading.` (`32px`, weight `600`, `#1d1d1f`).
  - Build 3 (`y: 400`): `3. Update the level:` (`32px`, weight `600`, `#1d1d1f`) followed on the next line (`y: 452`) by `0.888 × 50 + 0.112 × 58.00 = 50.90` (`28px`, weight `500`, `#1d1d1f`, `tabular-nums`, measured `441px`, 1 clean line inside `698px`).
  - Hairline `1px #e5e5ea` at `y: 544`, width `620px`.
  - Build 4 (`y: 584`): `α is never refitted.` (`32px`, weight `600`, `#1d1d1f`).
- **Right 3-slot reveal chart** (cols `6-12`, `x: 830..1820`, `990 x 744`, `y: 204..948`):
  - Plot area: `x: 916..1796` (`880px`), `y: 256..880` (`624px`), divided into 3 wide equal slots of `293px` (`00:00` center `x = 1062`, `00:10` center `x = 1356`, `00:20` center `x = 1650`), separated by subtle `1px #e5e5ea` vertical slot boundaries at `x = 1209` and `x = 1503`.
  - Context header above plot (`x: 916, y: 230`, `26px #6e6e73`): `30 April 2016`
  - Y axis: `30` to `65 Wh` (`30, 40, 50, 60`, unit `Wh` at `x: 900, y: 230`, `text-anchor: end`, `26px #6e6e73`).
  - X axis labels at slot centers (`y: 924`, `28px`, weight `500`, `#1d1d1f`): `00:00`, `00:10`, `00:20`.
  - Marks:
    - Forecasts (`#1d1d1f` hollow dots `r = 8px`, `3px` stroke, horizontal dashed step segments): `58.00` at `00:00`, `50.90` at `00:10`, `50.10` at `00:20`, direct labels above each dot (`28px`, weight `600`, `#1d1d1f`).
    - Readings (`#bf4800` solid dots `r = 8px`, `2px #ffffff` halo): `50` at `00:00`, `50` at `00:10`, `40` at `00:20`, direct labels below each dot (`28px`, weight `600`, `#bf4800`).
    - Error stem: `2.5px #bf4800` (opacity `0.7`) vertical segment joining forecast and reading in each revealed slot.
    - Moving cover: light grey rectangle (`#f5f5f7`, `1.5px #d2d2d7` left edge) covering all unseen future area, with `Not yet known` centered vertically inside (`28px`, `#6e6e73`). At Build 0 it covers `x: 916..1796`; at Build 1 the `58.00` forecast mark appears atop the left edge while `00:00`'s reading stays hidden; at Build 2 the cover slides right to `x: 1209..1796`; at Build 4 it slides past `1503` and off the right edge.

```
+----------------------------------------------------------------------+
|  Each forecast is stored before its reading arrives                  |
|                                                                      |
|  [Cols 1-5]                |  Wh  30 April 2016                      |
|  1. Store the forecast.    |  60    o 58.00  |                       |
|                            |        |        |  +-----------------+  |
|  2. See the reading.       |  50    ● 50     |  |                 |  |
|                            |                 |  |  Not yet known  |  |
|  3. Update the level:      |  40             |  |                 |  |
|  0.888 x 50 + 0.112 x 58   |                 |  +-----------------+  |
|  = 50.90                   |  30    00:00         00:10      00:20   |
|  α is never refitted.      |                                         |
+----------------------------------------------------------------------+
```

---

## Slide 10. Error Measures and the Melbourne Result

- **Headline**: `Melbourne forecasts miss by 1.88 °C on average` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Top 3-column metric definition band** (`x: 100..1820, y: 162..332`, 3 columns: `520px`, `520px`, `616px`, `32px` gutters, `28px`, `line-height: 1.32`, `#515154`):
  - Col 1 (Build 1): `MAE = mean of |e|. Average size of a miss.`
  - Col 2 (Build 2): `RMSE = square root of the mean of e². Large misses count more.`
  - Col 3 (Build 3): `MASE = MAE / Q. Q is the average one-day change in training. Below 1, the miss is smaller than that change.` (measured `3` lines, `111px`).
- **Hairline**: `1px #e5e5ea` at `y: 356`.
- **Horizontal aligned bar chart** (`x: 100..1820, y: 388..864`):
  - Left label column: `x: 100..548` (`448px` wide; widest label `Repeating yesterday's value, 1.95 °C` measured `428px` at `26px`, fits 1 clean line!).
  - Bar plot axis: `0` to `2.5 °C`, `x: 572..1572` (`1000 px` exact = **`400 px` per `1.0 °C`**), vertical `1px #e5e5ea` gridlines at `0.0, 0.5, 1.0, 1.5, 2.0, 2.5 °C` (`y: 400..804`, baseline `1.5px #86868b` at `x = 572`), tick labels at `y: 846` (`26px #6e6e73`).
  - Right value column: `x: 1592..1820` (`228px`).
  - 4 horizontal bar rows (`48px` tall bars, `44px` vertical gaps):
    - Row 1 (Build 1, `y: 420..468`): Label `MAE` (`28px`, weight `600`, `#0066cc`) | Blue bar `#0066cc`, width `752px` (`1.88 °C`) | Value `1.88 °C` (`28px`, weight `600`, `#0066cc`, at `x: 1344`).
    - Row 2 (Build 2, `y: 512..560`): Label `RMSE` (`28px`, weight `600`, `#0066cc`) | Blue bar `#0066cc`, width `964px` (`2.41 °C`) | Value `2.41 °C` (`28px`, weight `600`, `#0066cc`, at `x: 1556`).
    - Row 3 (Build 3, `y: 604..652`): Label `MASE = MAE / Q` (`28px`, weight `600`, `#1d1d1f`) | Unfilled outline box for `Q = 2.18 °C` (`width: 872px`, `2.5px solid #1d1d1f`, `#ffffff` fill) with a copy of the `MAE` blue bar (`width: 752px`) nested flush inside its left edge | Calculation label right of outline (`x: 1464`, `26px`, weight `600`, `#1d1d1f`): `1.8836 / 2.1793 = 0.864`.
    - Row 4 (Build 4, `y: 696..744`): Label `Repeating yesterday's value, 1.95 °C` (`26px`, `#515154`, 1 line) | Grey bar `#86868b`, width `780px` (`1.95 °C`).
- **Closing context sentence** (Build 4, `x: 100..1820, y: 904..948`, `28px`, `#515154`): `Still a large miss for frost planning near 0 °C.`

```
+----------------------------------------------------------------------+
|  Melbourne forecasts miss by 1.88 °C on average                      |
|  MAE = mean |e|...   | RMSE = sqrt(mean e²)... | MASE = MAE / Q...   |
|  ------------------------------------------------------------------  |
|  MAE                                 |███████████████ 1.88 °C        |
|  RMSE                                |████████████████████ 2.41 °C   |
|  MASE = MAE / Q                      |[███████████████   ] 0.864     |
|  Repeating yesterday's value, 1.95 °C|▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒               |
|                                      0.0  0.5  1.0  1.5  2.0  2.5 °C |
|  Still a large miss for frost planning near 0 °C.                    |
+----------------------------------------------------------------------+
```

---

## Slide 11. Both Series Compared

- **Headline**: `The two series score almost the same` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Top monumental MASE band** (`x: 100..1820, y: 164..394`, 3 columns: `640px`, `440px`, `640px`):
  - Left (Build 0): `0.864` (`124px`, weight `600`, `#0066cc`), below it `Melbourne MASE` (`30px`, weight `500`, `#1d1d1f`) and `MAE 1.88 °C, RMSE 2.41 °C` (`26px`, `#6e6e73`).
  - Center (Build 1, vertically centered): `~0.01 gap` (`44px`, weight `600`, `#1d1d1f`) and `Melbourne is ahead by about 0.01, too small to rank them.` (`26px`, `#515154`, 2 centered lines).
  - Right (Build 1, right-aligned): `0.875` (`124px`, weight `600`, `#bf4800`), below it `Appliances MASE` (`30px`, weight `500`, `#1d1d1f`) and `MAE 26.54 Wh, RMSE 65.77 Wh` (`26px`, `#6e6e73`).
- **Hairline**: `1px #e5e5ea` at `y: 418`.
- **Single 3-row MASE dot plot** (Builds 2-3, `x: 100..1820, y: 446..876`):
  - Left row-label column: `x: 100..466` (`366px`; widest label `Appliances by test week` measured `315px` at `28px`, 1 line).
  - Shared MASE axis: `0.60` to `1.20` across `x: 500..1760` (`1260 px` = **`2100 px` per `1.0 MASE`**), vertical `1px #e5e5ea` gridlines at `0.6, 0.8, 1.0, 1.2`, bold dashed vertical reference line at `1.00` (`x = 1340`, `2px #86868b`, `6 6`).
  - Reference label above `x = 1340`: `1 = average one-step change in training` (`x: 1340, y: 472`, `text-anchor: middle`, `26px #515154`, measured `462px` -> spans `1109..1571`, well inside `500..1760`!).
  - X axis baseline at `y = 824` (`1.5px #86868b`), tick labels `0.6, 0.8, 1.0, 1.2` at `y = 864` (`26px #6e6e73`).
  - Three rows (`108px` vertical pitch, light `1px #e5e5ea` horizontal guide line per row, NO connecting lines between dots):
    - **Row 1 (`y = 548`, Build 2)**: Label `Melbourne by test year` (`28px`, weight `500`, `#1d1d1f`). Two solid `#0066cc` dots (`r = 8.5px`, `2px #ffffff` halo): `0.857` at `x = 1040` (label `1989: 0.857` right-aligned at `x = 1022, y = 556`, `26px`, weight `600`, `#0066cc`) and `0.872` at `x = 1071` (label `1990: 0.872` left-aligned at `x = 1089, y = 556`, `26px`, weight `600`, `#0066cc`). Zero label collision despite `31px` dot spacing.
    - **Row 2 (`y = 656`, Build 2)**: Label `Appliances by test week` (`28px`, weight `500`, `#1d1d1f`) + quiet note `7-day blocks from 30 Apr` (`y = 688`, `26px #6e6e73`). Four solid `#bf4800` dots (`r = 8.5px`): `W3 0.690` (`x = 689`), `W2 0.809` (`x = 939`), `W1 0.876` (`x = 1080`), `W4 1.133` (`x = 1619`), each labeled centered `22px` above its dot (`26px`, weight `600`, `#bf4800`).
    - **Row 3 (`y = 764`, Build 3)**: Label `Repeating the last value` (`28px`, weight `500`, `#1d1d1f`). Two hollow rings (`r = 8.5px`, `fill: #ffffff`, `stroke-width: 3.2px`): Appliances orange ring at `0.873` (`x = 1073`, label `0.873` right-aligned at `x = 1054, y = 772`, `26px`, weight `600`, `#bf4800`) and Melbourne blue ring at `0.896` (`x = 1122`, label `0.896` left-aligned at `x = 1141, y = 772`, `26px`, weight `600`, `#0066cc`).
- **Bottom takeaway line** (Build 3, `x: 100..1820, y: 912..954`, `28px #515154`, measured `1171px`, 1 line): `Repeating the last Appliances reading scores 0.873, so smoothing adds almost nothing there.`

```
+----------------------------------------------------------------------+
|  The two series score almost the same                                |
|  0.864                      ~0.01 gap                         0.875  |
|  Melbourne MASE         too small to rank           Appliances MASE  |
|  MAE 1.88, RMSE 2.41                           MAE 26.54, RMSE 65.77 |
|  ------------------------------------------------------------------  |
|                            1 = average one-step change in training   |
|  Melbourne by test year         1989 ●● 1990         |               |
|  Appliances by test week    ●      ●  ●              |     ● W4      |
|  Repeating the last value            o  o            |               |
|                            0.6      0.8             1.0        1.2   |
|  Repeating the last Appliances reading scores 0.873...               |
+----------------------------------------------------------------------+
```

---

## Slide 12. The Appliances Peak

- **Headline**: `The forecast reacts only after a peak starts` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Top zoomed peak chart** (Builds 0-2, `x: 100..1820, y: 158..676`, `1720 x 518`, plot area `x: 194..1776, y: 212..620`):
  - Context header: `26 May 2016, 15:20 to 18:10` at `x: 194, y: 186` (`26px #6e6e73`).
  - Y axis: `0` to `900 Wh` (`0, 300, 600, 900` or `0, 200, 400, 600, 800`), unit `Wh` at `x: 178, y: 204` (`text-anchor: end`, `26px #6e6e73`).
  - X axis: 18 intervals `15:20` to `18:10`, ticks every 30 min (`15:30, 16:00, 16:30, 17:00, 17:30, 18:00`, `y: 658`, `26px #6e6e73`).
  - Marks: Actual solid `#bf4800` (`4px`) + filled dots (`r = 7px`), Forecast dashed `#1d1d1f` (`3.5px`, `10 6`) + hollow dots (`r = 7px`, `#ffffff` fill, `3px #1d1d1f` ring). Direct labels `SES forecast` (open sky right of `17:40`, `28px #1d1d1f`) and `Actual` (open pocket below `17:45`, `28px #bf4800`).
  - Whole-Wh error stems & callouts (non-overlapping):
    - `16:30` (Build 1): `297 Wh too low` (`x: x(16:30) - 24, y: y(710) + 6`, `text-anchor: end`, `26px`, weight `600`, `#bf4800`).
    - `16:40` (Build 1): `173 Wh too low` (`x: x(16:40), y: y(850) - 20`, `text-anchor: middle`, `26px`, weight `600`, `#bf4800`).
    - `16:50` (Build 2): `361 Wh too high` (`x: x(16:50) + 52, y: y(831) + 8`, `text-anchor: start`, `26px`, weight `600`, `#1d1d1f`, with `36px` horizontal `#86868b` leader hairline to the `16:50` hollow forecast dot).
- **Hairline**: `1px #e5e5ea` at `y: 696`.
- **Bottom split band** (`x: 100..1820, y: 722..964`):
  - **Left half (Build 3, cols `1-6`, `x: 100..944`, two `406px` sub-columns with `32px` gutter)**:
    - Sub-col 1 (`x: 100..506`): `240 Wh` (`72px`, weight `600`, `#bf4800`) + `too low on average when use rises by 100 Wh or more` (`26px`, `#515154`, 2 lines, `68px`).
    - Sub-col 2 (`x: 538..944`): `195 Wh` (`72px`, weight `600`, `#1d1d1f`) + `too high on average when use falls by 100 Wh or more` (`26px`, `#515154`, 2 lines, `68px`).
  - **Right half (Build 4, cols `7-12`, `x: 976..1820`, `844px` wide)**:
    - Heading (`x: 976, y: 746`, `28px`, weight `500`, `#1d1d1f`): `Readings above 175 Wh`
    - Shared `0%` to `100%` horizontal bar axis (`x: 976..1596`, `620 px` wide = `6.2 px` per `1%`; baseline `1.5px #86868b` at `y = 918`, ticks `0%, 50%, 100%` at `y = 954`, `26px #6e6e73`; NO filled background track):
      - Bar 1 (`y: 778..818`, `40px` tall): `9.1%` (`width: 56px`, `#e6a57a`), direct label right of bar (`x: 1048`, `26px`, weight `600`, `#515154`): `9.1% of the test`
      - Bar 2 (`y: 848..888`, `40px` tall): `74.0%` (`width: 459px`, `#bf4800`), direct label right of bar (`x: 1451`, `26px`, weight `600`, `#bf4800`): `74.0% of squared error`

```
+----------------------------------------------------------------------+
|  The forecast reacts only after a peak starts                        |
|  Wh  26 May 2016, 15:20 to 18:10                                     |
|  900               173 Wh too low                                    |
|  600  297 Wh too low  ●  o -- 361 Wh too high   SES forecast         |
|  300                 / \/ \   /\                Actual               |
|    0  15:30   16:00   16:30   17:00   17:30   18:00                  |
|  ------------------------------------------------------------------  |
|  240 Wh              195 Wh           | Readings above 175 Wh        |
|  too low when use    too high when    | ██ 9.1% of the test          |
|  rises >= 100 Wh     use falls >= 100 | ██████████████ 74.0% sq err  |
|                                       | 0%         50%          100% |
+----------------------------------------------------------------------+
```

---

## Slide 13. Answer, Limits and Next Steps

- **Headline**: `Both series are forecast about equally well` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Answer sentence** (Build 0, `x: 100..1820, y: 158..198`, `32px #515154`, measured `1346px`, 1 line): `Melbourne errors come from day-to-day weather. Appliances errors come from sudden peaks.`
- **True-scale 24-hour comparison bars** (Builds 1-2, `x: 100..1820, y: 232..424`):
  - Exact integer pitch: `144` slots × `11 px` = **`1584 px`** (`x: 100..1684`), leaving `136px` at right for end-of-bar label `24 hours` (`x: 1702, y: 294`, `26px #6e6e73`).
  - Bar 1 (Build 1): Direct label above `One Melbourne step, one day` (`x: 100, y: 256`, `28px`, weight `500`, `#0066cc`). Full-width `#0066cc` rectangle at `x: 100..1684, y: 270..304` (`1584 x 34`).
  - Bar 2 (Build 1 -> Build 2): Direct label above `One Appliances step, ten minutes` (`x: 100, y: 346`, `28px`, weight `500`, `#bf4800`). At Build 1: single `#bf4800` sliver at `x: 100..111, y: 360..394` (`11 x 34`, exact `1/144` true scale). At Build 2: 143 additional slivers (`10px` orange fill + `1px` white seam = `11px` pitch) sweep left-to-right across `x: 111..1684` until all `144` fill the full `1584px` day, with right label `144 steps` (`x: 1702, y: 384`, `26px`, weight `600`, `#bf4800`).
- **Open two-column table** (Builds 1-2, `x: 100..1820, y: 472..944`, zero boxes, `2px #1d1d1f` header rule, `1px #e5e5ea` row rules):
  - Column 1 `Limit` (`x: 100..820`, `720px`, Build 1) | Column 2 `Next step` (`x: 868..1820`, `952px`, Build 2).
  - Header row (`26px`, weight `600`, `#1d1d1f`, `padding-bottom: 14px`).
  - 4 rows (`30px`, `#1d1d1f` / `#515154`, `86px` row height, zero bottom rule on row 4):
    1. `A day against ten minutes` | `Forecast Appliances 144 steps ahead`
    2. `28 Appliances test days` | `Repeat over several test windows`
    3. `No seasonal term` | `Try Holt-Winters or SARIMA`
    4. `Point forecasts only` | `Add prediction intervals`

```
+----------------------------------------------------------------------+
|  Both series are forecast about equally well                         |
|  Melbourne errors come from weather. Appliances errors from peaks.   |
|                                                                      |
|  One Melbourne step, one day                                         |
|  ██████████████████████████████████████████████████████████ 24 hours |
|  One Appliances step, ten minutes                                    |
|  █||||||||||||||||||||||||||||||||||||||||||||||||||||||||| 144 steps|
|                                                                      |
|  Limit                               Next step                       |
|  ──────────────────────────────────────────────────────────────────  |
|  A day against ten minutes           Forecast Appliances 144 steps   |
|  28 Appliances test days             Repeat over several test windows|
|  No seasonal term                    Try Holt-Winters or SARIMA      |
|  Point forecasts only                Add prediction intervals        |
+----------------------------------------------------------------------+
```

---

## Slide 14. References

- **Headline**: `References` (`x: 100..1820, y: 76..139`, `56px`, 1 line).
- **Alphabetical bibliography** (`x: 100..1820, y: 184..760`, `1720px` full content width, single vertical stack, `26px`, `#515154`, `line-height: 1.34`, `20px` gap between entries, `32px` hanging indent `padding-left: 32px; text-indent: -32px`).
- **Browser-verified fit**: All 7 full entries with clickable URLs (styled in `#0066cc` with underline on hover, no raw wrapping issues because every URL is `< 1000px` wide at `26px`) occupy `~520px` total height in both Helvetica Neue and Arial, finishing cleanly around `y = 704` with `288px` of open white margin above the bottom counter (`14 / 14`).
- **Entries** (exact alphabetical order, italic titles preserved with `<em>`):
  1. Brabban, P. (2019). *Daily minimum temperatures in Melbourne* (Version 2) [Data set]. Kaggle.
  2. Candanedo, L. (2017). *Appliances energy prediction* [Data set]. UCI Machine Learning Repository.
  3. Chai, T., & Draxler, R. R. (2014). *Geoscientific Model Development, 7*(3), 1247-1250.
  4. Gardner, E. S., Jr. (1985). *Journal of Forecasting, 4*(1), 1-28.
  5. Hyndman, R. J., & Athanasopoulos, G. (2021). *Forecasting: Principles and practice* (3rd ed.). OTexts.
  6. Hyndman, R. J., & Koehler, A. B. (2006). *International Journal of Forecasting, 22*(4), 679-688.
  7. Seabold, S., & Perktold, J. (2010). *Proceedings of the 9th Python in Science Conference* (pp. 92-96).

```
+----------------------------------------------------------------------+
|  References                                                          |
|                                                                      |
|  Brabban, P. (2019). Daily minimum temperatures in Melbourne...      |
|      https://www.kaggle.com/datasets/...                             |
|  Candanedo, L. (2017). Appliances energy prediction...               |
|  Chai, T., & Draxler, R. R. (2014). Root mean square error...        |
|  Gardner, E. S., Jr. (1985). Exponential smoothing...                |
|  Hyndman, R. J., & Athanasopoulos, G. (2021). Forecasting...         |
|  Hyndman, R. J., & Koehler, A. B. (2006). Another look at...         |
|  Seabold, S., & Perktold, J. (2010). Statsmodels...                  |
|                                                              14 / 14 |
+----------------------------------------------------------------------+
```
