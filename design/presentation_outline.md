# Presentation outline

Fourteen slides for a recorded talk of about 15 minutes. Slides 2 to 13 form six blocks of two slides, one block per speaker. About 75 seconds per slide gives 15 minutes.

| Block | Slides | Topic |
|---|---|---|
| Opening | 1 | Title |
| 1 | 2, 3 | Research question, Melbourne data, cleaning and yearly cycle |
| 2 | 4, 5 | Appliances data, completeness check, daily pattern, expectations |
| 3 | 6, 7 | The shared model, Melbourne split, fit and forecasts |
| 4 | 8, 9 | Appliances split, and how each forecast is made without future values |
| 5 | 10, 11 | Error measures, Melbourne result, comparison of both series |
| 6 | 12, 13 | Appliances peak, where the error sits, answer, limits, next steps |
| Close | 14 | References |

## The argument in four sentences

1. One simple method forecasts two very different series one step ahead: Melbourne daily minimum temperature and household appliance energy every ten minutes.
2. In relative terms (MASE) the results are almost the same, 0.864 and 0.875, and the gap is too small to rank the series.
3. The errors have different causes: day-to-day weather changes in Melbourne, sudden peaks in the house.
4. The method follows recent readings, so it reacts to a peak only after the peak has started.

## Rules that hold on every slide

- White slide, Helvetica Neue, near-black text. Blue belongs to Melbourne, orange to Appliances, near-black to the forecast.
- One idea per slide, one short headline, at most about 45 words of body text (references are exempt).
- Every data number comes from the data file and is checked by `tests/check_numbers.py`. Keys in `code style` below are the names used in that check.
- Charts show real readings. Forecasts are calculated in the browser from the approved parameters, not typed in.

---

## Slide 1. Title

Headline: Forecasting Melbourne Temperature and Household Appliance Energy
Text: Group 3

Visual: two full-width lines drawn from real data. Top, blue: Melbourne, 1987 to 1990, labelled "Daily minimum temperature". Bottom, orange: Appliances, 30 April to 27 May 2016, labelled "Appliance energy every ten minutes". No axes.
Builds: none. Both lines draw from left to right together on entry (2 seconds).

## Slide 2. Research question and Melbourne data

Headline: Which series is forecast better, and why?
Text:
- One method, Simple Exponential Smoothing, forecasts both series one step ahead.
- °C and Wh are different units, so errors are compared in relative terms.

Visual: full-width blue line of all verified Melbourne readings, 1 January 1981 to 31 December 1990, y axis 0 to 30 °C. Chart title: "Melbourne daily minimum temperature, 3,647 verified readings" (`mel_verified`). Labels: "Mean 11.19 °C" (`mel_mean`) and "26.3 °C, 15 February 1982" (`mel_max`).
Builds:
0. Headline, two sentences, empty axes. The question comes before any data.
1. Chart title. The line draws in date order, so the yearly wave repeats ten times.
2. Mean line and highest reading, to give the scale.

## Slide 3. Melbourne cleaning and yearly cycle

Headline: Five dates set aside, one clear yearly cycle
Text:
- Two dates are absent and three readings carry a question mark.
- The model receives the last verified value instead. These dates are never scored.
- All 13 unusually warm readings are kept. (`mel_high_kept`)
- The February median is above the July median in all ten years.

Visual: ten years folded onto one calendar year. Chart title: "Each dot is one day". Year label: "1981 to 1990". X axis: January to December. Y axis: 0 to 30 °C. Pale blue dots: all verified readings. Labels: "February 15.05 °C" (`feb_median`), "July 7.00 °C" (`jul_median`), "8.05 °C" on a bracket (`feb_jul_diff`), "Filled value, never scored" at the rings.
Builds:
0. Headline, chart title and axes. Dots arrive one year at a time on entry, with the current year shown, so the viewer sees ten separate years land on the same shape.
1. First two sentences. Five hollow rings appear at the filled values (14 July, 20 July, 21 July, and twice on 31 December).
2. Third sentence. The 13 warm readings turn solid blue.
3. Fourth sentence. The line of monthly medians draws from January to December, then the February and July labels and the bracket.

## Slide 4. Appliances data and completeness

Headline: Every ten-minute reading is present
Text:
- 19,735 readings, 0 missing, 0 duplicates (`app_readings`, `app_missing`, `app_duplicates`, large figures)
- One house in Belgium, 11 January to 27 May 2016.
- All 2,138 unusually high readings, above 175 Wh, are kept. (`app_high_kept`, `app_fence`)

Visual: one cell for every reading. 138 columns, one per date. 144 rows, one per ten-minute slot, 00:00 at the top and 24:00 at the bottom. Shade shows energy, from pale orange (low) to dark orange (high), with a small shade scale labelled 10 Wh, 175 Wh (`app_fence`), and 1,080 Wh (`app_max`). A missing reading would stay white. Labels: "144 readings make a full day" (`slots_per_day`), "42 on the first day" (`app_first_day`), "109 on the last day" (`app_last_day`), "Highest reading, 1,080 Wh" (`app_max`) at 16 January 18:50.
Builds:
0. Headline, the sentence on the house, the empty frame with its axes, the shade scale, and "144 readings make a full day".
1. Columns fill in date order while the figure counts up to 19,735 in step with the filled cells. The filling is the check itself. Then "0 missing" and "0 duplicates".
2. The labels for the first and last day, the only short days.
3. The highest reading and the sentence on readings above 175 Wh.

## Slide 5. Daily pattern and expectations

Headline: Energy use peaks and varies most around 18:00
Text:
- Appliances: mean 97.69 Wh, median 60 Wh. Short, high peaks pull the mean up. (`app_mean`, `app_median`)
- Melbourne: mean 11.19 °C, median 11.0 °C. Almost equal. (`mel_mean`, `mel_median`)
- Expected before scoring: 1. Forecasts lag behind sudden peaks. 2. Melbourne has the lower relative error.

Visual: orange line of the 24 hourly medians with a pale band from the first to the third quartile, y axis 0 to 300 Wh. Chart title: "Median reading in each hour of the day". Labels: "50 Wh at 00:00" (`h00_median`), "120 Wh at 18:00" (`h18_median`), "Middle half of readings, 100 to 250 Wh" (`h18_q1`, `h18_q3`).
Builds:
0. Headline, chart title and axes. The median line draws from hour 00 to hour 23 on entry, then its two labels appear.
1. The band opens around the line, narrow at night and widest at 18:00.
2. The mean and median sentences.
3. The two expectations. Slides 11 and 12 answer them.

## Slide 6. The model

Headline: Recent readings count most
Text:
- Simple Exponential Smoothing keeps one level. It has no trend and no season.
- First equation: forecast for t+1 made at t equals the level at t. Gloss: The next forecast ŷ is the current level ℓ.
- Second equation: level at t equals α times the reading at t plus (1 minus α) times the level at t-1. Gloss: The level moves a share α of the way towards the new reading y.

Visual: two column panels on one shared axis, share of the weight in the forecast. Chart title: "Weight of each past reading in the forecast". Left, blue, "Melbourne, α = 0.414" (`mel_alpha`): 41.4, 24.3, 14.2, 8.3, 4.9, 2.9 percent (`mel_w0` to `mel_w5`), caption "Six days hold 96% of the weight" (`mel_six_day_weight`). Right, orange, "Appliances, α = 0.888" (`app_alpha`): 88.8, 9.9, 1.1, 0.1 percent (`app_w0` to `app_w3`), caption "Two readings hold 99% of the weight" (`app_two_reading_weight`). Newest reading on the left of each panel. Columns are labelled t, t-1, and so on.
Builds:
0. Headline, the first sentence and the first equation with its gloss.
1. The second equation with its gloss.
2. Chart title and left axis. Blue columns grow one by one from the newest day to older days, then the caption.
3. Orange columns grow the same way, then the caption. Same model, much shorter memory.

## Slide 7. Melbourne split, fit and forecasts

Headline: Melbourne: the forecast reacts one day late
Text:
- Training: 1981 to 1988, 2,922 days (`mel_train_days`)
- Test: 1989 to 1990, 730 days, all scored (`mel_test_days`)
- α = 0.414, fitted on the training years only (`mel_alpha`)

Visual: a thin overview of all ten years on top, training part pale blue, test part full blue, split at 1 January 1989, with a marked window. Below it, that window enlarged: 1 Dec 1988 to 28 Feb 1989, y axis 0 to 30 °C. Actual in blue, forecast in near-black, both labelled directly, and the start of the test marked "Test begins, 1 January 1989".
Builds:
0. Headline, training and test text, the overview dividing at the split, and the empty enlarged axes with "Test begins, 1 January 1989".
1. The α line of text. The enlarged chart draws the December readings up to the split. Fitting ends there.
2. The test begins. For each day the forecast point appears first and the reading second, slowly for the first three days, then faster to 28 February.

## Slide 8. Appliances split

Headline: Appliances: the last 28 days are held back (`app_test_dates`)
Text:
- Training: 11 January to 29 April, 15,738 readings (`app_train_n`)
- Test: 30 April to 27 May, 3,997 readings, all scored (`app_test_n`)
- α = 0.888, fitted on the training part only (`app_alpha`)

Visual: full-width line of all readings, y axis 0 to 1,200 Wh. Training part in pale orange, test part in full orange, split line labelled "Test begins, 30 April". Every peak survives the drawing (lowest and highest value kept in each pixel column). Labels: "1,080 Wh, 16 January" (`app_max`) and "850 Wh, 26 May" (`app_test_max`).
Builds:
0. Headline, axes and training text. The training part draws on entry, then the label "1,080 Wh, 16 January". The space after the split stays empty.
1. The α text, and the split line with its label. The parameter is fixed before the test begins.
2. Test text. The test part draws, then the 850 Wh label. Slide 12 returns to this peak.

## Slide 9. One forecast, step by step

Headline: Each forecast is stored before its reading arrives
Text:
- 1. Store the forecast.
- 2. See the reading. The error e is reading minus forecast.
- 3. Update the level: 0.888 × 50 + 0.112 × 58.00 = 50.90 (`app_alpha`, `step_actual_1`, `app_one_minus_alpha`, `step_forecast_1`, `step_forecast_2`)
- α is never refitted.

Visual: three wide time slots on 30 April 2016, 00:00, 00:10 and 00:20, y axis 30 to 65 Wh. Date label: "30 April 2016". A dashed line joins the forecasts. Near-black marks for the forecasts "Forecast 58.00", 50.90, 50.10 (`step_forecast_1` to `step_forecast_3`). Orange dots for the readings "Reading 50", 50, 40 (`step_actual_1` to `step_actual_3`), with italic e on the first error line. A light grey area labelled "Not yet known" covers everything the model has not seen.
Builds:
0. Headline and the three slots, all covered.
1. Line 1. The forecast 58.00 appears at 00:00 while the reading is still covered.
2. Line 2. The cover moves back, the reading 50 appears, and a thin line shows the error.
3. Line 3 with the calculation. Its result moves into the next slot as the forecast 50.90.
4. The same order repeats for 00:10 and 00:20, and the last sentence appears.

## Slide 10. Error measures and the Melbourne result

Headline: Melbourne forecasts miss by 1.88 °C on average (`mel_mae`)
Text:
- MAE = mean of |e|. Average size of a miss.
- RMSE = square root of the mean of e². Large misses count more.
- MASE = MAE / Q. Q is the average size of a one-day change in training. MASE below 1: the miss is smaller than that change.
- Still a large miss for frost planning near 0 °C.

Visual: horizontal bars on one axis from 0 to 2.5 °C. Row names right-aligned next to the axis: "MAE", "RMSE", "Q", "Repeating yesterday’s value", with values at the bar ends: 1.88 °C (`mel_mae`), 2.41 °C (`mel_rmse`), 2.18 °C (`mel_q`), and 1.95 °C (`mel_prev_mae`). The filled MAE copy inside the Q outline is labelled "MAE", with the calculation right of the row: "MASE = 1.8836 / 2.1793 = 0.864" (`mel_mae_4`, `mel_q_4`, `mel_mase`).
Builds:
0. Headline and axis.
1. MAE bar with its definition.
2. RMSE bar with its definition.
3. The Q outline appears with its definition, a copy of the MAE bar moves inside it, and the calculation "MASE = 1.8836 / 2.1793 = 0.864" appears to the right.
4. The grey bar for the simplest rule on the same test days, and the last sentence.

## Slide 11. Both series compared

Headline: The two series score almost the same
Text:
- Melbourne MASE 0.864, MAE 1.88 °C, RMSE 2.41 °C (`mel_mase`, `mel_mae`, `mel_rmse`)
- Appliances MASE 0.875, MAE 26.54 Wh, RMSE 65.77 Wh (`app_mase`, `app_mae`, `app_rmse`)
- Melbourne is ahead by about 0.01, too small to rank them. (`mase_gap`)
- Repeating the last Appliances reading scores 0.873, almost the same as smoothing. (`app_prev_mase`)

Visual: the two MASE values as very large figures, and below them one dot plot on a MASE axis (labelled "MASE") from 0.6 to 1.2 with a line at 1 labelled "1 = average one-step change in training". Row "Melbourne by test year": "1989: 0.857" and "1990: 0.872" (`mel_mase_1989`, `mel_mase_1990`). Row "Appliances by test week": "Week 1: 0.876", "Week 2: 0.809", "Week 3: 0.690", "Week 4: 1.133" (`app_mase_w1` to `app_mase_w4`), weeks of seven days counted from 30 April. Row "Repeating the last value": hollow rings at "Melbourne 0.896" and "Appliances 0.873" (`mel_prev_mase`, `app_prev_mase`).
Builds:
0. Headline and the Melbourne result, carried over from slide 10.
1. The Appliances result, then the gap sentence. This answers the second expectation.
2. The first two rows of the plot in time order. The weekly range is far wider than the gap.
3. The third row and the last sentence.

## Slide 12. The Appliances peak

Headline: The forecast reacts only after a peak starts
Text:
- 240 Wh too low on average when one step rises 100 Wh or more (`rise_miss`, `jump_size`)
- 195 Wh too high on average when one step falls 100 Wh or more (`fall_miss`, `jump_size`)
- Readings above 175 Wh: 9.1% of the test, 74.0% of the squared error (`app_fence`, `high_share`, `high_sq_share`)

Visual: 26 May 2016, 15:20 to 18:10, one point every ten minutes, y axis 0 to 900 Wh. Date label: "26 May 2016, 15:20 to 18:10". Actual in solid orange with filled dots, forecast in dashed near-black with hollow dots, both labelled directly ("Actual" and "Forecast") from step 0 in fixed clear positions. Error lines at 16:30 "297 Wh too low" (`peak_miss_1`), 16:40 "173 Wh too low" (`peak_miss_2`) and 16:50 "361 Wh too high" (`peak_miss_3`). Below the chart, the two averages as large figures, and two bars on one 0 to 100 percent scale for 9.1% and 74.0%.
Builds:
0. Headline and axes. Both lines draw to 16:20 on entry, then "Actual" and "Forecast" appear.
1. 16:30 and 16:40. Each time the forecast point appears first, then the reading, then the error line.
2. 16:50, where the forecast is too high, then both lines run to 18:10.
3. The two averages. The lag holds across the whole test, which answers the first expectation.
4. The two bars grow to 9.1% and 74.0%.

## Slide 13. Answer, limits and next steps

Headline: Neither series is forecast clearly better
Text:
- Melbourne errors reflect day-to-day weather. Appliances errors pile up at the peaks.

| Limit | Next step |
|---|---|
| A day against ten minutes | Forecast Appliances 144 steps ahead (`step_ratio`) |
| 28 Appliances test days (`app_test_dates`) | Repeat over several test windows |
| No seasonal term | Try Holt-Winters or SARIMA |
| Point forecasts only | Add prediction intervals |

Visual: one 24-hour scale with two bars drawn to true scale. A full-width blue bar labelled "One Melbourne step, one day" with "24 hours" at its right end, and an orange sliver, 1/144 of that width, labelled "One Appliances step, ten minutes", expanding to "144 steps" (`step_ratio`). The table has no boxes, only thin rules.
Builds:
0. Headline and the sentence below it. This answers both parts of the question on slide 2.
1. The two bars and the column of limits.
2. The sliver repeats until 144 of them fill the day, while the next steps appear beside their limits.

## Slide 14. References

Headline: References
Text, alphabetical, 26 px or larger, with links:
- Brabban, P. (2019). *Daily minimum temperatures in Melbourne* (Version 2) [Data set]. Kaggle. https://www.kaggle.com/datasets/paulbrabban/daily-minimum-temperatures-in-melbourne
- Candanedo, L. (2017). *Appliances energy prediction* [Data set]. UCI Machine Learning Repository. https://doi.org/10.24432/C5VC8G
- Chai, T., & Draxler, R. R. (2014). Root mean square error (RMSE) or mean absolute error (MAE)? Arguments against avoiding RMSE in the literature. *Geoscientific Model Development, 7*(3), 1247-1250. https://doi.org/10.5194/gmd-7-1247-2014
- Gardner, E. S., Jr. (1985). Exponential smoothing: The state of the art. *Journal of Forecasting, 4*(1), 1-28. https://doi.org/10.1002/for.3980040103
- Hyndman, R. J., & Athanasopoulos, G. (2021). *Forecasting: Principles and practice* (3rd ed.). OTexts. https://otexts.com/fpp3/
- Hyndman, R. J., & Koehler, A. B. (2006). Another look at measures of forecast accuracy. *International Journal of Forecasting, 22*(4), 679-688. https://doi.org/10.1016/j.ijforecast.2006.03.001
- Seabold, S., & Perktold, J. (2010). Statsmodels: Econometric and statistical modeling with Python. In *Proceedings of the 9th Python in Science Conference* (pp. 92-96). https://doi.org/10.25080/Majora-92bf1922-011

Builds: none.

---

## Values calculated for the slides that the report does not print

These come from the same data and the same forecasts, and `tests/check_numbers.py` recalculates them.

| Value | Slide |
|---|---|
| 2,138 readings above 175 Wh (from the cleaning notebook) | 4 |
| Weights of past readings and the 96% and 99% sums | 6 |
| Melbourne Q 2.18 °C (from the evaluation notebook) | 10 |
| Previous-value rule for Melbourne: MAE 1.95 °C, MASE 0.896 | 10, 11 |
| MASE by Melbourne test year and by Appliances test week | 11 |

## Left out on purpose

- Software versions: the report gives two different sets.
- Initial levels and six-decimal parameters: a new fit changes the last digits, not the forecasts.
- The report's phrase about night-time volatility: the data show that nights are the quietest hours.
- What the question marks in the Melbourne file mean: no source explains them.
- The report's range for the 24-hour moving average: the full range is wider than the text says.
