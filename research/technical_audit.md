# Technical audit

## Summary

1. The record counts, descriptive statistics, train and test sizes, forecasts, error measures and peak values in the report reproduce from the CSV files at the reported precision.
2. All 78 keyed values on the slides (97 labels) match an independent recalculation. No wrong number was found on the slides.
3. The check of the first full version of the slides found two display errors and several sentences that were stronger than the evidence. The final deck shows the changed versions. See "Check of the slides".
4. Two fitted parameters differ from the report in the last digits in the audit environment: Melbourne alpha (0.413779 in the report, 0.413772 here) and the Appliances initial level (52.723592 in the report, 52.7293 here). No error measure changes at the reported precision. The cause was not tested.
5. Hypothesis 2 of the report names night-time volatility as the reason for a higher Appliances error. The data show quiet nights. The hour with the highest error is the one from 17:00.
6. The forecasting code uses no future values: each forecast is stored before the level is updated, and alpha comes from the training part only.

## Method

The audit had two passes, made with two different AI models. The first pass checked the report. The second pass wrote new scripts, recalculated the values again from the two CSV files, and then checked the finished slides. The evidence matrix lists the values, the few rows that only the second pass calculated, and one difference in definition between the passes.

Both passes read `Melbourne_Cleaned.csv` and `Appliances_Cleaned.csv`, fitted Simple Exponential Smoothing (SES) on the training part, and rolled one-step forecasts through the test part. Values from the report and the notebooks served only for comparison. When sources disagree, the order is: data files, notebooks and their saved outputs, recalculation, report.

Dates in `Melbourne_Cleaned.csv` are month first, so 1/2/1981 is 2 January. Melbourne statistics use the 3,647 verified readings. The previous-value rule uses the previous model input. For 1 January 1989 that is the filled value 14.1.

## Environment

Both passes used the same versions:

- Python 3.12.14
- numpy 2.5.5
- pandas 3.1.2
- statsmodels 0.15.0
- scipy 1.18.1

The second pass also used Playwright 1.66.0 with Chromium to read the slides. The report names other versions, and it names two different sets of them. The audit did not run either set.

## Findings on the report

### 1. Melbourne alpha differs in the sixth decimal (differs)

Claim: Table 4.1, Section 4.2 and Appendix B give alpha = 0.413779 and an initial level of 18.7322.

Result: 0.413779 did not reproduce in the audit environment. A current fit gives alpha = 0.413772 and an initial level of 18.7325. The evaluation notebook also gives 0.413772. Both parameter pairs give the same training SSE to two decimals (20,636.96), the same MAE (1.8836) and the same RMSE (2.4101). The older versions named in Section 4.2 were not tested, so the cause is open.

For the slides: 0.414 is correct for both values. Do not show six decimals.

### 2. The reason given in hypothesis 2 does not match the data (contradicted)

Claim: Section 2.3 expects a higher relative error for Appliances "due to night-time volatility".

Result: nights are the quietest hours. The middle half of the readings is 10 to 20 Wh wide from 00:00 to 06:59, and the test MAE is below 9 Wh from 00:00 to 04:59. The middle half is 122.5 Wh wide in the hour from 17:00 and 150 Wh wide in the hour from 18:00. The hour from 17:00 has the highest test MAE, 70.01 Wh. The expected direction holds (0.864 for Melbourne, 0.875 for Appliances), and the report is right that the gap is too small to rank the series.

For the slides: they do not repeat the night-time reason. Keep it that way.

### 3. The Appliances initial level is given with too many digits (differs)

Claim: Table 4.1 and Appendix B give 52.723592 Wh.

Result: the evaluation notebook reproduces this value in the project's own environment. The audit environment gives 52.7293. The training SSE barely depends on this parameter: with alpha fixed, initial levels of 50 and 60 Wh change it by less than 0.0001%. The final training level is 57.9983 either way, and the forecasts in `Appliances_Forecast.csv` agree with the audit's own to within 0.0003 Wh.

For the slides: the initial level is not shown. Keep it that way.

### 4. The range of the 24-hour moving average is loose (corrected)

Claim: Section 2.2.2 says it varies around 60 to 150 Wh.

Result: the 24-hour trailing mean runs from 36.8 to 201.5 Wh. The 5th to 95th percentile is about 63 to 156 Wh, and the median is 91.9 Wh. The stated range describes the middle of the values, not the full range.

For the slides: the range is not shown.

### 5. Two wording points (wording)

The source has 3,650 dated records. The cleaned file has 3,652 rows, because it adds the two absent dates.

Section 2.2.1 calls 13.60 to 16.68 deg C in February "the 50th percentile". These values are the first and the third quartile, so the range is the middle half of the readings.

### 6. No future values enter the forecasts (confirmed)

Both forecasting notebooks store the forecast before the line that updates the level. Both fit on the training part and keep alpha fixed in the test loop. The Melbourne notebook has no saved output, so its code was read and its results were recalculated.

### 7. MASE is defined correctly, and its meaning is limited (confirmed)

Q is the mean absolute one-step change over verified training pairs: 2.1793 deg C from 2,913 pairs and 30.3476 Wh from 15,737 pairs. This follows Hyndman and Koehler (2006).

A MASE below 1 means that the test MAE is smaller than the average one-step change in training. It does not mean that the model beats the previous-value rule on the test part. For Melbourne it does (0.864 against 0.896). For Appliances it does not (0.875 against 0.873).

### 8. The identity RMSE^2 - MAE^2 = Var(|e|) holds (confirmed)

Both sides are 2.260442 for Melbourne and 3,620.6845 for Appliances. The variance divides by n.

### 9. References (confirmed)

Title, authors, year, volume and pages of the four papers and the data citation of the Appliances set match the public DOI records. The pages for the Kaggle data and the textbook open.

## Check of the slides

### What was tested

This check was made on the first full version of the slides. The table below lists what it found and what the final deck shows now. After the corrections, a separate review compared the finished deck with the data again.

- All 78 keyed values, in all 97 places where they appear, against values recalculated from the CSV files with a separate script. Result: 0 differences.
- Every headline, sentence, label, axis, equation and chart on the 14 slides, against the data and the drawing code.
- The order of the steps on slides 6, 7, 9 and 12, from the code. For slides 7, 9 and 12 the running page was also sampled frame by frame.

The page calculates its values from its data file with the approved parameters. The recalculation used its own fit. The results agree at the displayed precision.

### What was found and what the final deck shows

| Slide | First version | Problem and evidence | Final deck |
|---|---|---|---|
| 9, build 4 | "50.10" was printed over "50.90" for about half a second | The forecast 50.10 appeared together with the reading it is made from, because the animator applied the start state of a delayed animation at once. | The reading 50 for 00:10 is uncovered first, then the forecast 50.10 moves into the covered slot, then the reading 40 is uncovered. |
| 4, all steps | Colour bar with only "10 Wh" and "1,080 Wh" | The colour scale is not linear. Its middle colour is 175 Wh, but a reader would read the middle as 545 Wh. | The bar also has the label "175 Wh" under its middle. |
| 7 | "Melbourne: the forecast follows one day behind" | This describes the previous-value rule. With alpha 0.414 the next forecast closes 41% of the last error, and the mean age of the weights is 2.4 days. | "Melbourne: the forecast reacts one day late" |
| 13 | "Appliances errors come from sudden peaks." | Readings above 175 Wh carry 74.0% of the squared error but 48.3% of the absolute error, which is the part MASE uses. | "Appliances errors pile up at the peaks." |
| 13 | "Both series are forecast about equally well" | True for MASE only. One horizon is a day and the other is ten minutes. | "Neither series is forecast clearly better". The same slide shows the two step lengths. |
| 11 | "so smoothing adds almost nothing there" | SES scores 0.875 and the previous-value rule 0.873, so SES is slightly worse, not slightly better. | "Repeating the last Appliances reading scores 0.873, almost the same as smoothing." |
| 11 | Axis of the dot plot without a name | The word MASE stood only under the two large figures above the plot. | The axis is labelled "MASE". |
| 10 | MAE and RMSE used the symbol e without an explanation | The symbol was not explained on any slide. | Slide 9 says "The error e is reading minus forecast." and marks e on the first error line. |
| 10 | "Below 1, the miss is smaller than that change." | The sentence before it is about Q, so a reader could take it as "Q below 1". | "MASE below 1: the miss is smaller than that change." |
| 5 | Line and band without a title, "120 Wh at 18:00" | 120 Wh is the median from 18:00 to 18:50. The readings at 18:00 alone have a median of 100 Wh. | Chart title "Median reading in each hour of the day" |
| 6 | "Each new reading moves the level by the share alpha." | The level moves by alpha times the gap between the reading and the old level. The symbol y was not named. | "The level moves a share α of the way towards the new reading y." |
| 2 and 4 | Data shown without a source on the slide | The two data sets are cited only in the list on slide 14. | Not changed. Slide 14 cites both data sets. |
| 12 | "when use rises by 100 Wh or more" | The averages count changes within one ten-minute step. | "when one step rises 100 Wh or more" and "when one step falls 100 Wh or more" |
| 7, build 2 | Fast part of the animation | In 42 of 194 sampled frames the forecast line was two days ahead of the last visible reading. | The forecast is never more than one day ahead of the last visible reading. |
| 4 | "are kept as real use" | The cleaning log reviews the ten highest readings, not all 2,138. The limit of 175 Wh was not explained. | "All 2,138 unusually high readings, above 175 Wh, are kept." |
| 5 | "jumps suddenly" in the headline | True in the data (796 rises of 100 Wh or more in one step), but this chart does not show it. | "Energy use peaks and varies most around 18:00" |

### What holds

- Slides 1, 3, 8 and 14: no defect found. The yearly cycle on slide 3 is clear: February is above July in all ten years, by at least 6.5 deg C. On slide 8 the last of the 28 days ends at 18:00.
- The two equations on slide 6 agree with each other, with the worked step on slide 9 and with the notebook code. The step 0.888 x 50 + 0.112 x 58.00 = 50.90 is correct.
- "Alpha is never refitted" and "stored before its reading arrives" are true for the code.
- The bars on slides 6, 10, 12 and 13 start at zero. The dot charts on slides 9 and 11 use shortened axes, which is acceptable for dots.
- The text on slide 10 explains MASE correctly. "Too small to rank them" on slide 11 is supported: a block bootstrap of the test errors gives a 95% interval of -0.17 to 0.15 for the gap, with Q held fixed.
- "The forecast reacts only after a peak starts" on slide 12 is true. All 140 rises of 100 Wh or more were forecast too low, and all 134 falls were forecast too high. On this slide each forecast appears before its reading, and the error appears last.
- "Melbourne errors reflect day-to-day weather" on slide 13 is supported. The mean one-day change is 2.13 deg C, and a fitted smooth yearly cycle changes by 0.05 deg C per day.
- "Still a large miss for frost planning" on slide 10 is a judgement. The data support it: on the five test days at or below 2 deg C the forecast was 3.69 deg C too warm on average.

### Questions a lecturer may ask

- Which series is forecast better? Neither clearly. The MASE gap is small, and the horizons differ by a factor of 144.
- Does SES beat the simplest rule? For Melbourne by 3.5% in MAE. For Appliances no, it is 0.2% worse.
- How stable is the Appliances result? Its weekly MASE runs from 0.690 to 1.133, and the fourth week has 973 of 1,008 readings.
