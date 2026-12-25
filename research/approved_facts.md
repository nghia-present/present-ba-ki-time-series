# Approved facts

Approved numbers, recomputed from the CSV files on 25 Dec 2026.

Status words: [R] in the report and reproduced from data. [N] in a notebook output and reproduced. [D] derived from the same data, not in the report.

## Research question
Which of two series does one forecasting method predict more accurately in relative terms, and why? [R]

## Series A: Melbourne daily minimum temperature
- Source: Kaggle, Brabban (2019). Daily, degrees Celsius, 1 Jan 1981 to 31 Dec 1990. [R]
- 3,650 dated records in the file, 3,652 calendar days, 3,647 verified readings. [R]
- Five dates set aside: 31 Dec 1984 and 31 Dec 1988 are absent; 20 Jul 1982 (?0.2), 21 Jul 1982 (?0.8), 14 Jul 1984 (?0.1) carry an unexplained question mark. Model input is the last verified value (5.2, 5.2, 0.7, 16.4, 14.1). They are never scored and never enter Q. All five fall in the training period. [R]
- Mean 11.19, SD 4.06, min 0.0, Q1 8.3, median 11.0, Q3 14.0, max 26.3 (15 Feb 1982). 13 readings above the 22.55 fence, all kept. [R]
- Monthly medians Jan..Dec: 14.80, 15.05, 14.30, 11.95, 10.00, 7.45, 7.00, 8.00, 8.90, 10.05, 12.20, 13.40. Feb minus Jul = 8.05. February is above July in all ten years. Middle half of February 13.60 to 16.68, of July 5.00 to 8.50. [R]/[N]

## Series B: household appliance energy
- Source: UCI Machine Learning Repository, Candanedo (2017). One house in Belgium. Watt-hours per 10 minutes, 11 Jan 2016 17:00 to 27 May 2016 18:00. [R]
- 19,735 readings, 0 missing intervals, 0 duplicates. 144 intervals per full day; 136 full days plus two part days (42 and 109 intervals). [R]
- Mean 97.69, SD 102.52, min 10, Q1 50, median 60, Q3 100, max 1,080 (16 Jan 2016 18:50). [R]
- Upper fence 175 Wh. 2,138 readings (10.8%) lie above it and all are kept. The cleaning log reviews the ten highest. [N]
- Around the maximum, 18:20 to 19:20: 350, 270, 560, 1,080, 750, 390, 350 Wh. [R]
- Hourly medians 00..23: 50,50,50,50,50,50,50,60,60,70,70,70,80,80,70,80,80,100,120,110,110,80,60,50. [N]
- Hourly Q1: 50,50,40,40,40,40,40,50,50,50,50,50,60,60,50,50,60,70,100,90,90,70,50,50. Hourly Q3: 60,60,60,60,60,60,60,70,100,100,110,130,130,130,110,100,110,192.5,250,140,130,100,70,60. At 18:00 median 120, middle half 100 to 250. At 00:00 median 50, middle half 50 to 60. [N]

## Forecast design
- Horizon is one step: one day for Melbourne, ten minutes for Appliances. One Melbourne step is 144 times longer. [R]
- Melbourne: train 1 Jan 1981 to 31 Dec 1988, 2,922 days (2,917 verified); test 1 Jan 1989 to 31 Dec 1990, 730 days, all scored (20.0%). [R]
- Appliances: train 11 Jan 17:00 to 29 Apr 23:50, 15,738 readings (79.75%); test 30 Apr 00:00 to 27 May 18:00, 3,997 readings, all scored (20.25%). [R]
- Leakage control: alpha and the initial level come from training data only; each forecast is stored before its target is seen; then only the level is updated; alpha is never refitted. [R]

## Model: Simple Exponential Smoothing (SES)
- Forecast: yhat(t+1|t) = level(t). Update: level(t) = alpha*y(t) + (1-alpha)*level(t-1). alpha and level(0) minimise the training sum of squared one-step errors. [R]
- Assumes a locally constant mean: no trend and no season. [R]
- Melbourne: alpha 0.414 (0.413779 in the report, 0.413772 in the audit), initial level 18.73, training SSE 20,636.96, final training level 14.0157. [R]
- Appliances: alpha 0.888 (0.887993), initial level 52.72 in the report and 52.73 in the audit, training SSE 84,393,902.90 in the report and 84,393,902.82 in the audit, final training level 57.998. [R]
- Weights alpha*(1-alpha)^j. Melbourne 41.4%, 24.3%, 14.2%, 8.3%, 4.9%, 2.9%. Appliances 88.8%, 9.9%, 1.1%, 0.1%. 95% of the weight sits on the last 6 days for Melbourne and the last 2 readings for Appliances. [D]
- Worked step, Appliances: forecast for 30 Apr 00:00 = 58.00; actual 50; new level 0.887993*50 + 0.112007*57.998 = 50.90 = forecast for 00:10; actual 50; next forecast 50.10; actual 40. [R]
- Worked step, Melbourne: forecast for 1 Jan 1989 = 14.02; actual 14.3; new level 14.13 = forecast for 2 Jan; actual 17.4; next forecast 15.49 (exact 15.4850); actual 18.5. [R]

## Metrics
- e = actual - forecast. Positive means under-forecast. [R]
- MAE = mean|e|. RMSE = sqrt(mean e^2). Both in the unit of the series. RMSE^2 - MAE^2 = variance of |e|, so the gap shows how uneven the misses are. [R]
- MASE = MAE / Q. Q = mean |y(t)-y(t-1)| over verified training pairs exactly one step apart. Below 1: the test MAE is smaller than the average one-step change in training. [R]
- MAPE is not used: 0 degrees Celsius is an arbitrary zero and the series contains 0.0 twice. [R]

## Results
| | Melbourne | Appliances |
|---|---|---|
| scored forecasts n | 730 | 3,997 |
| MAE | 1.88 °C (1.883603) [R] | 26.54 Wh (26.543166) [R] |
| RMSE | 2.41 °C (2.410063) [R] | 65.77 Wh (65.766438) [R] |
| Q (training pairs m) | 2.18 °C (2.179265, m = 2,913) [N] | 30.35 Wh (30.347588, m = 15,737) [R] |
| MASE | 0.864 (0.864329) [R] | 0.875 (0.874638) [R] |
| RMSE / MAE | 1.28 [D] | 2.48 [R] |
| previous-value rule on the same test: MAE | 1.95 °C (1.952740) [D] | 26.49 Wh (26.492369) [R] |
| previous-value rule: MASE | 0.896 (0.896054) [D] | 0.873 (0.872965) [R] |
- MASE gap 0.010, about 1.2%: too small to rank the two series with confidence. [R]
- Mean signed error: Appliances +0.10 Wh [R]; Melbourne 0.00 °C [D].
- SES against the previous-value rule: Melbourne MAE 3.5% lower; Appliances 0.2% higher. [D]
- Melbourne largest miss: 23 Nov 1989, actual 21.6, forecast 13.88, error +7.72. [D]
- Appliances highest test peak, 26 May 2016: 16:30 actual 710 forecast 413.29 error +296.71; 16:40 actual 850 forecast 676.77 error +173.23; 16:50 actual 470 forecast 830.60 error -360.60. [R]
- Appliances largest miss: 6 May 2016 07:30, actual 670, forecast 68.90, error +601.10. [R]
- 140 steps rose by 100 Wh or more: mean error +240.0. 134 steps fell by 100 Wh or more: mean error -194.8. [R]
- 363 targets above 175 Wh (9.1% of n) carry 74.0% of the squared error. The 40 largest errors (1%) carry 38.1%. [R]
- MAE by hour: highest 70.01 Wh at 17:00; below 9 Wh from 00:00 to 04:59. [R]
- Appliances MASE by test week (7-day blocks from 30 Apr): 0.876, 0.809, 0.690, 1.133. Melbourne by test year: 0.857 (1989), 0.872 (1990). [D]

## Hypotheses set before scoring
- H1 lag and overshoot around spikes: supported (peak table, rise and fall averages). [R]
- H2 lower relative error for Melbourne: the direction agrees, the gap is too small to be a clear answer. [R]

## Limits and next steps
- Limits: one step is not the same length of time; the Appliances test window is 28 days and a few peaks dominate the error; point forecasts only, no prediction intervals. [R]
- Next: seasonal models (Holt-Winters or SARIMA, period 144 for Appliances, annual for Melbourne); equal-duration horizons (Appliances at h = 144) over several rolling windows; prediction intervals and lagged predictors such as lights and indoor temperature. [R]

## Additional approved results
- Cold nights: the test period has five days at or below 2 °C (2 Jun, 27 Jun, 28 Jun, 15 Jul, 22 Jul 1989). On all five the forecast was too warm, by 2.4 to 5.2 °C (actual 1.4, 1.4, 0.5, 1.8, 1.6; forecast 6.62, 4.00, 2.92, 5.84, 5.75). [D]
- Melbourne largest-miss window: 22 Nov 1989 actual 15.5; 23 Nov actual 21.6, forecast 13.88; 24 Nov actual 14.9, forecast 17.07. The overshoot after the spike also appears here. [D]
- Appliances peak window 26 May 2016, 15:40 to 18:10, actual: 70, 70, 130, 390, 420, 710, 850, 470, 360, 620, 600, 520, 290, 250, 190, 120. Forecast: 51.12, 67.89, 69.76, 123.25, 360.12, 413.29, 676.77, 830.60, 510.39, 376.84, 592.76, 599.19, 528.87, 316.76, 257.48, 197.56. [R]/[D]
