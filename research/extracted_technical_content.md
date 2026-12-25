# Extracted technical content

Bracket notes give the report section, approved_facts.md, or source file for each fact. Numbers marked (derived) are from approved_facts.md and are not in the report.

## Research question

- Which of two series does one forecasting method predict more accurately in relative terms, and why? [report Abstract; report 1.1; approved_facts.md]
- Series A: daily minimum temperatures in Melbourne, 3,652 days, 1981-1990, in °C. Series B: ten-minute household appliance energy use, 19,735 observations, 11 Jan-27 May 2016, in Wh. [report Abstract]
- One method (Simple Exponential Smoothing) is applied to both series, one step ahead: one day for Melbourne and ten minutes for Appliances. Errors are normalised by the average absolute one-step change in the training sample (MASE). [report 1.1]

## Dataset A: Melbourne

- Source: Kaggle, Brabban (2019). Location: Melbourne, Australia. Variable: daily minimum air temperature in °C. Frequency: daily, 1 observation per day. [report 2.1.1; report Table 2.1; report Table 2.6; approved_facts.md]
- Period: 1 Jan 1981 to 31 Dec 1990, 10 years including two leap days. [report 2.1.1; report Table 2.1; approved_facts.md]
- 3,650 dated records; 3,652 calendar days; 3,647 verified readings. [report Table 2.1; approved_facts.md]
- Raw file artifacts: 2 blank lines and 1 repeated footer line at source lines 3652-3654; 0 duplicate dates. [Melbourne_Cleaning_Log.csv; Melbourne_Data_Cleaning.ipynb]
- Cleaned file columns (7): `Date`, `Temp_C`, `Model_C`, `Actual_C`, `score_ok`, `quality`, `raw_temp`. [report Table A.1; Melbourne_Cleaned.csv]

Five dates set aside (all in the training period, never scored, never in Q):

| Date | Raw value | Quality | Model input `Model_C` (°C) | Source |
|---|---|---|---|---:|
| 20 Jul 1982 | ?0.2 | question_mark | 5.2 | report Table A.2; Melbourne_Cleaning_Log.csv; approved_facts.md |
| 21 Jul 1982 | ?0.8 | question_mark | 5.2 | report Table A.2; Melbourne_Cleaning_Log.csv; approved_facts.md |
| 14 Jul 1984 | ?0.1 | question_mark | 0.7 | report Table A.2; Melbourne_Cleaning_Log.csv; approved_facts.md |
| 31 Dec 1984 | absent | missing_date | 16.4 | report Table A.2; Melbourne_Cleaning_Log.csv; approved_facts.md |
| 31 Dec 1988 | absent | missing_date | 14.1 | report Table A.2; Melbourne_Cleaning_Log.csv; approved_facts.md |

## Dataset B: Appliances

- Source: UCI Machine Learning Repository, Candanedo (2017). One house in Belgium. Variable: appliance energy consumption in Wh per 10-minute interval. [report 2.2.2; report Table 2.6; approved_facts.md]
- Period: 11 Jan 2016 17:00 to 27 May 2016 18:00, about 4.5 months. [report 2.2.2; report Table 2.6; approved_facts.md]
- Raw UCI file: 19,735 rows x 29 columns; the cleaned series keeps only date and Appliances. [Appliances_Data_Cleaning.ipynb; Appliances_EDA.ipynb output]
- Cleaned series: 19,735 readings, 0 duplicate timestamps, 0 missing 10-minute intervals, 0 non-numeric or negative values; all 19,735 have `score_ok=1` and `quality=observed`. [report Table 2.4; report 2.2.2; Appliances_Cleaned.csv; approved_facts.md]
- Grid: 144 intervals per full day; 136 full days plus 2 part days: 42 intervals on 11 Jan 2016 and 109 intervals on 27 May 2016. [report 2.2.2; Appliances_EDA.ipynb output; approved_facts.md]
- Cleaned file columns (7): `date`, `Appliances_Wh`, `Model_Wh`, `Actual_Wh`, `score_ok`, `quality`, `raw_value`. [Appliances_Cleaned.csv]
- The raw UCI table also has lights and indoor temperature columns; these are not used by SES and are named for future work. [Appliances_Data_Cleaning.ipynb; report 6.2]

## Cleaning rules

| Series | Rule | Result | Source |
|---|---|---|---|
| Melbourne | Parse `Date`, require unique and chronological daily records | 3,650 dated records, 0 duplicates | Melbourne_Data_Cleaning.ipynb |
| Melbourne | Remove raw file artifacts | 2 blank lines and 1 repeated footer line excluded | Melbourne_Cleaning_Log.csv |
| Melbourne | Reindex to complete daily calendar 1 Jan 1981-31 Dec 1990 | 3,652 days; 2 dates absent: 31 Dec 1984, 31 Dec 1988 -> `missing_date`, `score_ok=0`, `Actual_C` blank | report 2.2.1; Melbourne_Data_Cleaning.ipynb |
| Melbourne | Keep numeric part of values starting with "?" in `Temp_C` but flag them | `question_mark` for 20 Jul 1982 (0.2), 21 Jul 1982 (0.8), 14 Jul 1984 (0.1); `score_ok=0`, `Actual_C` blank | report 2.2.1; Melbourne_Data_Cleaning.ipynb |
| Melbourne | Fill model input `Model_C` by forward fill of `Actual_C` | Last verified value used, no future data: 5.2, 5.2, 0.7, 16.4, 14.1 °C | report 3.3; report Table A.2; approved_facts.md |
| Melbourne | Score and compute Q only on verified readings | `score_ok=0` rows are model inputs only, never actual values in test errors or Q | report 3.3; report 5 Forecast Error Metrics |
| Melbourne | 1.5 x IQR outlier review (Q1 = 8.3 °C, Q3 = 14.0 °C) | Fence 22.55 °C (lower bound -0.25 °C); 13 readings above 22.55 °C flagged and all retained; max 26.3 °C on 15 Feb 1982 | report 2.2.1; Melbourne_Data_Cleaning.ipynb; approved_facts.md |
| Appliances | Parse timestamps, sort, assert strict 10-minute grid and unique timestamps; convert to numeric Wh and check nonnegative | 0 duplicate timestamps, 0 missing intervals, 0 invalid values; no imputation; all `score_ok=1` | report Table 2.4; report 2.2.2; Appliances_Data_Cleaning.ipynb |
| Appliances | 1.5 x IQR outlier review (Q1 = 50 Wh, Q3 = 100 Wh) | Upper fence 175.00 Wh; 2,138 readings (10.8%) above it retained as real appliance use; top 10 peaks logged | report Table 2.4; Appliances_Data_Cleaning.ipynb output; Appliances_Cleaning_Log.csv; approved_facts.md |
| Appliances | Inspect intervals around global maximum | 16 Jan 2016 18:20-19:20: 350, 270, 560, 1,080, 750, 390, 350 Wh; max 1,080 Wh at 18:50 | report 2.2.2; approved_facts.md |

## Descriptive statistics

Melbourne daily minimum temperature (°C), verified readings only:

| n | Mean | SD | Min | Q1 | Median | Q3 | Max | Source |
|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 3,647 | 11.19 | 4.06 | 0.0 | 8.3 | 11.0 | 14.0 | 26.3 | report Table 2.2; report 2.2.1; approved_facts.md |

- Maximum 26.3 °C on 15 Feb 1982. [report 2.2.1; approved_facts.md]
- Monthly medians, Jan to Dec (°C): 14.80, 15.05, 14.30, 11.95, 10.00, 7.45, 7.00, 8.00, 8.90, 10.05, 12.20, 13.40. [Melbourne_EDA.ipynb; approved_facts.md]
- February median 15.05 °C minus July median 7.00 °C = 8.05 °C; February median above July median in all 10 years. [report 2.2.1; approved_facts.md]
- Middle 50% (Q1 to Q3): February 13.60 to 16.68 °C; July 5.00 to 8.50 °C. [report 2.2.1; approved_facts.md]
- 30-day trailing mean (at least 25 valid days) shows the annual cycle: decline from the start of the year to July, rise to December. [report 2.2.1; Figure 2.1; Melbourne_EDA.ipynb]

Appliances 10-minute energy consumption (Wh), all 19,735 readings:

| n | Mean | SD | Min | Q1 | Median | Q3 | Max | Source |
|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 19,735 | 97.69 | 102.52 | 10.00 | 50.00 | 60.00 | 100.00 | 1,080.00 | report Table 2.5; report 2.2.2; approved_facts.md |

- Strongly right-skewed: mean 97.69 Wh > median 60.00 Wh; SD 102.52 Wh > mean 97.69 Wh. [report 2.2.2; report Table 2.6; approved_facts.md]
- Maximum 1,080.00 Wh on 16 Jan 2016 18:50 (training period). [report 2.2.2; report 5; approved_facts.md]
- 24-hour trailing mean (144 steps): report describes it as roughly 60 to 150 Wh with no clear seasonality and sudden spikes [report 2.2.2]; approved_facts.md audit note: full range 36.8 to 201.5 Wh, 5th to 95th percentile about 63 to 156 Wh (derived) [approved_facts.md].
- Samples per clock hour: 822 to 828. [report 2.2.2; Appliances_EDA.ipynb output]

Hourly distribution of the 19,735 readings (Wh):

| Hour | Median | Q1 | Q3 |
|---:|---:|---:|---:|
| 00 | 50 | 50 | 60 |
| 01 | 50 | 50 | 60 |
| 02 | 50 | 40 | 60 |
| 03 | 50 | 40 | 60 |
| 04 | 50 | 40 | 60 |
| 05 | 50 | 40 | 60 |
| 06 | 50 | 40 | 60 |
| 07 | 60 | 50 | 70 |
| 08 | 60 | 50 | 100 |
| 09 | 70 | 50 | 100 |
| 10 | 70 | 50 | 110 |
| 11 | 70 | 50 | 130 |
| 12 | 80 | 60 | 130 |
| 13 | 80 | 60 | 130 |
| 14 | 70 | 50 | 110 |
| 15 | 80 | 50 | 100 |
| 16 | 80 | 60 | 110 |
| 17 | 100 | 70 | 192.5 |
| 18 | 120 | 100 | 250 |
| 19 | 110 | 90 | 140 |
| 20 | 110 | 90 | 130 |
| 21 | 80 | 70 | 100 |
| 22 | 60 | 50 | 70 |
| 23 | 50 | 50 | 60 |

- Source for the hourly table: Appliances_EDA.ipynb output; approved_facts.md. Report highlights: at 18:00 median 120.00 Wh, middle half 100.00 to 250.00 Wh (IQR 150.00 Wh); at 00:00 median 50.00 Wh, middle half 50.00 to 60.00 Wh (IQR 10.00 Wh); at 03:00 IQR 20.00 Wh; at 17:00 median 100.00 Wh, IQR 122.50 Wh (Q1 70, Q3 192.5). [report 2.2.2; approved_facts.md]

Comparison of the two series:

- Appliances has more than 5 times as many observations as Melbourne (19,735 vs 3,647) but a historical span less than 4% as long (about 4.5 months vs 10 years). [report 2.3; report Table 2.6]
- Melbourne: strong annual seasonal cycle (February peak vs July trough). Appliances: no annual trend; strong 24-hour diurnal cycle. [report Table 2.6]

## Forecast design

| Series | Horizon | Training period (total / valid / excluded) | Test period (total / valid / excluded) | Eligible test pairs n | Source |
|---|---|---|---|---|---|
| Melbourne | h = 1, 1 day | 1 Jan 1981-31 Dec 1988, 8 full years: 2,922 / 2,917 / 5 | 1 Jan 1989-31 Dec 1990, 2 full years: 730 / 730 / 0 | 730 (20.0% of the 10-year record) | report Table 3.1; report 3.1; approved_facts.md |
| Appliances | h = 1, 10 minutes | 11 Jan 2016 17:00-29 Apr 2016 23:50: 15,738 / 15,738 / 0 (79.75%) | 30 Apr 2016 00:00-27 May 2016 18:00: 3,997 / 3,997 / 0 (20.25%) | 3,997 | report Table 3.1; report 3.1; approved_facts.md |

- One Melbourne step (1 day) is 144 times longer than one Appliances step (10 minutes). [report 1.2; report 6.1; approved_facts.md]
- Melbourne: all 5 excluded dates fall in training; 730 of 730 test observations are verified and scored. [report 3.1]
- Appliances: test window is 28 calendar days; training period is about 109 days. [report 6.1; TV6_results_summary.json]

Representative forecast origins and targets:

| Series | Origin t | Target t + 1 | Horizon | Source |
|---|---|---|---|---|
| Melbourne | 1988-12-31 | 1989-01-01 | 1 day | report Table 3.2; report Table 4.2 |
| Melbourne | 1989-01-01 | 1989-01-02 | 1 day | report Table 3.2; report Table 4.2 |
| Melbourne | 1989-01-02 | 1989-01-03 | 1 day | report Table 3.2; report Table 4.2 |
| Melbourne | 1990-12-30 | 1990-12-31 | 1 day | report Table 4.2 |
| Appliances | 2016-04-29 23:50 | 2016-04-30 00:00 | 10 minutes | report Table 3.2; report Table 4.3 |
| Appliances | 2016-04-30 00:00 | 2016-04-30 00:10 | 10 minutes | report Table 3.2; report Table 4.3 |
| Appliances | 2016-04-30 00:10 | 2016-04-30 00:20 | 10 minutes | report Table 3.2; report Table 4.3 |
| Appliances | 2016-05-27 17:50 | 2016-05-27 18:00 | 10 minutes | report Table 4.3 |

Leakage control:

- Alpha and the initial level are estimated from training data only; alpha is held constant during the test period and never refitted. [report 3.3; report 4.2; approved_facts.md]
- At each origin t, the forecast for t + 1 is recorded before the target observation is seen; after the target is observed, only the level is updated. [report 3.3; report 3.2; approved_facts.md]
- Melbourne: 31 Dec 1988 is absent from the raw file, so its forward-filled `Model_C` = 14.1 °C is the origin input; the 1 Jan 1989 actual of 14.3 °C then updates the level used for the 2 Jan 1989 forecast. [report 3.2; report Table A.2]
- Forward fill uses only the last verified past value, never future data; filled values are never scored and never enter Q. [report 3.3; report 5 Forecast Error Metrics]
- Q uses training pairs with both observations verified and exactly one step apart. [report 3.3; report 5 Forecast Error Metrics]
- Appliances: each of the 3,997 forecasts matched a verified actual one-to-one by target timestamp; 0 targets excluded; the pair crossing midnight (origin 30 Apr 23:50, target 1 May 00:00) is aligned by timestamp. [report 5 Appliance Energy Forecasts; TV6_Appliances_Evaluation_Colab.ipynb]

## Model and equations

Simple Exponential Smoothing (SES), statsmodels `SimpleExpSmoothing` with `initialization_method='estimated'` and `fit(optimized=True)`. [report 4.1; report 4.2; report Appendix B; approved_facts.md]

Forecast:
$\hat{y}_{t+1|t} = \ell_t$

Level update:
$\ell_t = \alpha y_t + (1-\alpha)\ell_{t-1}$

Training objective (jointly estimates alpha and initial level `l0`):
$SSE(\alpha,\ell_0) = \sum_{t} \left(y_t - \hat{y}_{t|t-1}\right)^2$

Exponential weights on past observations, lag $j \ge 0$:
$w_j = \alpha(1-\alpha)^j$

- $y_t$ is the model input at step t (`Model_C` for Melbourne, `Model_Wh` for Appliances), $\ell_t$ is the smoothed level at the end of time t, $\ell_0$ is the initial level before t = 1, and $\alpha \in (0,1)$ is the smoothing parameter. [report 4.1]
- Structural assumption: locally constant mean; no deterministic trend and no explicit seasonal component. [report 4.1; approved_facts.md]
- Test-period update: $\ell_{t+1} = \alpha y_{t+1} + (1-\alpha)\ell_t$ with alpha fixed from training. [report 3.3; report 4.3]
- Forecasts are produced in the native units (°C for Melbourne, Wh for Appliances); no inverse transformation is used. [report 4.3]

## Fitted parameters

| Series | alpha (rounded and exact) | Initial level l0 | Training SSE | Final training level | Source |
|---|---|---|---|---|---|
| Melbourne | 0.4138 (0.413779) | 18.73 °C (18.7322 °C) | 20,636.96 (°C)^2 | 14.0157 °C (14.015672 °C) | report Table 4.1; report 4.2; approved_facts.md |
| Appliances | 0.8880 (0.887993) | 52.72 Wh (52.723592 Wh) | 84,393,902.90 Wh^2 | 57.998276 Wh (report 57.9983) | report Table 4.1; report 4.2; report Appendix B; Appliances_Forecasting.ipynb; approved_facts.md |

- Melbourne: alpha gives 41.38% weight to the latest daily observation and 58.62% to the accumulated level. [report 4.2]
- Appliances: alpha gives about 88.80% weight to the latest 10-minute observation and 11.20% to the previous level. [report 4.2]
- Weights alpha(1-alpha)^j: Melbourne 41.4%, 24.3%, 14.2%, 8.3%, 4.9%, 2.9% for lags j = 0 to 5; 95% of the weight sits on the last 6 days (derived). Appliances 88.8%, 9.9%, 1.1%, 0.1% for lags j = 0 to 3; 95% of the weight sits on the last 2 readings (derived). [approved_facts.md]
- Report Appendix B gives the Appliances final level as 57.998277 Wh (rounding difference from the notebook value 57.998276 Wh); Table 4.1 SSE is 84,393,902.90 Wh^2. [report Appendix B; Appliances_Forecasting.ipynb; approved_facts.md]
- The evaluation notebook cross-check stores `mel_alpha` = 0.413772 from its refit; report and approved_facts.md use 0.413779. [TV6_results_summary.json; approved_facts.md]

## Worked steps

Melbourne forecast recursion at the start of the test period:

| Origin | Target | Forecast (°C) | Actual (°C) | Update / next forecast | Source |
|---|---|---|---:|---|---|
| 1988-12-31 | 1989-01-01 | 14.02 (14.0157; exact 14.015672) | 14.3 | 0.413779 x 14.3 + 0.586221 x 14.015672 = 5.917040 + 8.216281 = 14.1333 °C, the forecast for 2 Jan | report Table 4.2; report 4.2; approved_facts.md |
| 1989-01-01 | 1989-01-02 | 14.13 (14.1333) | 17.4 | next forecast for 3 Jan = 15.49 (exact 15.4850) | report Table 4.2; approved_facts.md |
| 1989-01-02 | 1989-01-03 | 15.49 (15.4850) | 18.5 | recursive update continues with alpha fixed | report Table 4.2; approved_facts.md |
| 1990-12-28 | 1990-12-29 | 13.62 (13.6228) | 13.5 | end of test period | report Table 4.2 |
| 1990-12-29 | 1990-12-30 | 13.57 (13.5720) | 15.7 | end of test period | report Table 4.2 |
| 1990-12-30 | 1990-12-31 | 14.45 (14.4525) | 13.0 | last test pair | report Table 4.2 |

Appliances forecast recursion at the start of the test period:

| Origin | Target | Forecast (Wh) | Actual (Wh) | Update / next forecast | Source |
|---|---|---|---:|---|---|
| 2016-04-29 23:50 | 2016-04-30 00:00 | 58.00 (57.9983) | 50 | new level 0.887993 x 50 + 0.112007 x 57.998 = 50.8959 Wh (reported 50.90), forecast for 00:10 | report 4.3; report Table 4.3; report 3.3; approved_facts.md |
| 2016-04-30 00:00 | 2016-04-30 00:10 | 50.90 (50.8959) | 50 | next forecast for 00:20 = 50.10 Wh | report Table 4.3; approved_facts.md |
| 2016-04-30 00:10 | 2016-04-30 00:20 | 50.10 | 40 | recursive update continues with alpha fixed | report Table 4.3; approved_facts.md |
| 2016-05-27 17:30 | 2016-05-27 17:40 | 91.03 | 270 | end of test period | report Table 4.3 |
| 2016-05-27 17:40 | 2016-05-27 17:50 | 249.95 | 420 | end of test period | report Table 4.3 |
| 2016-05-27 17:50 | 2016-05-27 18:00 | 400.95 | 430 | last test pair | report Table 4.3 |

- Midnight-crossing pair (origin 30 Apr 23:50, target 1 May 00:00): forecast 65.62 Wh, actual 50.00 Wh. [report 5 Appliance Energy Forecasts]
- Rows around the highest test peak, 26 May 2016 (errors e = actual - forecast):

| Forecast origin | Target time | Actual (Wh) | Forecast (Wh) | e (Wh) | abs(e) (Wh) | e^2 (Wh^2) | Source |
|---|---|---|---:|---:|---:|---:|---:|---|
| 26 May 2016 16:20 | 26 May 2016 16:30 (before) | 710.00 | 413.29 | 296.71 | 296.71 | 88,034.85 | report Table 5.4; report Table C.2; approved_facts.md |
| 26 May 2016 16:30 | 26 May 2016 16:40 (peak) | 850.00 | 676.77 | 173.23 | 173.23 | 30,009.72 | report Table 5.4; report Table C.2; approved_facts.md |
| 26 May 2016 16:40 | 26 May 2016 16:50 (after) | 470.00 | 830.60 | -360.60 | 360.60 | 130,030.00 | report Table 5.4; report Table C.2; approved_facts.md |

- Hand check: 850.00 - 676.77 = 173.23 Wh, matching the notebook value 173.2331 Wh; squaring the unrounded error gives 30,009.72 Wh^2. [report Appendix C]
- Appendix C components for Appliances: sum of abs(e) = 106,093.03 Wh; sum of e^2 = 17,287,921.57 Wh^2; MAE = 106,093.03 / 3,997 = 26.54 Wh (exact 26.543166); RMSE = sqrt(17,287,921.57 / 3,997) = 65.77 Wh (exact 65.766438); training pairs m = 15,737; sum of absolute training changes = 477,580.00 Wh; Q = 477,580.00 / 15,737 = 30.35 Wh (exact 30.347588); MASE = MAE / Q = 0.875 (exact 0.874638). [report Table C.3; approved_facts.md]

## Metrics with equations

Error:
$e_t = y_t - \hat{y}_t$

Mean absolute error (series unit):
$MAE = \frac{1}{n}\sum_{t=1}^{n}|e_t|$

Root mean squared error (series unit):
$RMSE = \sqrt{\frac{1}{n}\sum_{t=1}^{n}e_t^2}$

Exact gap between RMSE and MAE:
$RMSE^2 - MAE^2 = \frac{1}{n}\sum_{t=1}^{n}(|e_t|-MAE)^2$

Mean absolute scaled error (unit-free):
$MASE = \frac{MAE}{Q}$

Scaling factor over training pairs:
$Q = \frac{1}{m}\sum_{t \in P}|y_t - y_{t-1}|$

- Positive e means the model under-forecast. [report 5 Forecast Error Metrics; approved_facts.md]
- MAE and RMSE are in the unit of the series (°C for Melbourne, Wh for Appliances); RMSE is never smaller than MAE. [report 5]
- The right-hand side of the gap identity is the variance of the absolute errors; the gap widens as miss sizes become more uneven and is zero only when every miss has the same size. [report 5]
- P is the set of m training pairs exactly one step apart (one day for Melbourne, ten minutes for Appliances), with both observations verified. [report 5; report 3.3]
- MASE below 1 means the test MAE is smaller than the average absolute one-step change in training; above 1 means the forecasts are worse than in-sample one-step naive forecasts; undefined when Q = 0 or when no valid test pair exists. [report 5; approved_facts.md]
- MAPE is not used: the Celsius zero is arbitrary, MAPE is infinite or undefined when an actual value is 0, and Melbourne records 0.0 °C on two days. [report 5; approved_facts.md]
- Scoring rules: all metrics use the same pairs; a target is scored only if a forecast exists and its actual value is verified; forward-filled values never act as actuals; each result reports n and excluded targets; metrics use unrounded values; MAE, RMSE and Q are reported to 2 decimals and MASE to 3. [report 5]
- Previous-value benchmark on the same test pairs: naive forecast = previous observation; used as context only. [report 5; TV6_Appliances_Evaluation_Colab.ipynb]

## Results

| Metric | Melbourne | Appliances | Source |
|---|---|---|---|
| Scored forecasts n | 730 | 3,997 | report Abstract; report Table 3.1; report Table 5.3; approved_facts.md |
| Excluded targets | 0 | 0 | report Table 3.1; report 5; approved_facts.md |
| MAE | 1.88 °C (1.883603) | 26.54 Wh (26.543166) | report Abstract; report 6.2; report Table 5.3; approved_facts.md |
| RMSE | 2.41 °C (2.410063) | 65.77 Wh (65.766438) | report Abstract; report 6.2; report Table 5.3; approved_facts.md |
| Q (training pairs m) | 2.18 °C (2.179265), m = 2,913 | 30.35 Wh (30.347588), m = 15,737 | report Table C.3; TV6_results_summary.json; approved_facts.md |
| MASE | 0.864 (0.864329) | 0.875 (0.874638) | report Abstract; report 6.2; report Table 5.3; approved_facts.md |
| RMSE / MAE | 1.28 (derived) | 2.48 | report 5; approved_facts.md |
| Previous-value rule MAE | 1.95 °C (1.952740) (derived) | 26.49 Wh (26.492369) | report 5; approved_facts.md |
| Previous-value rule MASE | 0.896 (0.896054) (derived) | 0.873 (0.872965) | report 5; approved_facts.md |
| Mean signed error | 0.00 °C (derived) | +0.10 Wh (0.103893) | report 5; TV6_results_summary.json; approved_facts.md |
| MASE by test segment | 0.857 (1989), 0.872 (1990) (derived) | 0.876, 0.809, 0.690, 1.133 (7-day blocks from 30 Apr) (derived) | approved_facts.md |

- MASE gap between the series is 0.010, about 1.2%, too small to rank the two series with confidence. [report Abstract; report 6.2; approved_facts.md]
- Both MASE values are below 1, so on both series the test MAE is below the average one-step change in training. [report Abstract; report 6.2]
- SES against the previous-value rule: Melbourne MAE 3.5% lower; Appliances 0.2% higher (derived). [approved_facts.md]
- Appliances: MAE 26.54 Wh is 44% of the median 60.00 Wh and 27% of the mean 97.69 Wh; RMSE 65.77 Wh is 2.48 times MAE; MASE 0.875 means test MAE is 12.5% smaller than the average one-step training change. [report 5 Appliance Energy Forecasts; approved_facts.md]
- Appliances largest single miss: 6 May 2016 07:30, actual 670 Wh, forecast 68.90 Wh, e = +601.10 Wh. [report 5; report 6.1; approved_facts.md]
- Appliances highest test peak: 26 May 2016 16:40, actual 850 Wh; the whole-series maximum 1,080 Wh on 16 Jan 2016 18:50 lies in training. [report 5; approved_facts.md]
- Steps where actual rose by at least 100 Wh: 140 steps, mean e = +240.0 Wh; steps where actual fell by at least 100 Wh: 134 steps, mean e = -194.8 Wh. [report 5; approved_facts.md]
- Error concentration: 363 targets above 175 Wh (9.1% of n) carry 74.0% of total squared error; the 40 largest errors (1% of n) carry 38.1%. [report 6.1; approved_facts.md]
- MAE by hour: highest 70.01 Wh at 17:00; below 9 Wh from 00:00 to 04:59; 17:00-19:59 contributes 25.2% of total squared error. [report 5; report 6.1; Appliances_Error_by_Hour.csv; approved_facts.md]
- Melbourne largest miss: 23 Nov 1989, actual 21.6 °C, forecast 13.88 °C, e = +7.72 °C (derived). [approved_facts.md]
- Evaluation refit check: refit SES reproduces the stored Appliances forecasts to a maximum difference of 9.998e-06 Wh (within 0.00001 Wh). [TV6_results_summary.json; report Appendix C]

## Hypotheses and outcome

Hypotheses were set before scoring, from the exploratory figures in Section 2.2. [report 2.3; approved_facts.md]

| Hypothesis | Outcome | Evidence |
|---|---|---|
| H1: Lag and overshoot around sudden spikes (Figure 2.3 vs 2.1). Appliance spikes occur suddenly within one 10-minute step and return quickly, so the univariate point forecast lags one step: under-predicts the rise and over-predicts after the appliance stops. [report 2.3] | Supported | Peak table: before peak e = +296.71 Wh, at peak e = +173.23 Wh, after peak e = -360.60 Wh [report Table 5.4; report Appendix C; approved_facts.md]. Rise >= 100 Wh: 140 steps, mean e = +240.0 Wh; fall >= 100 Wh: 134 steps, mean e = -194.8 Wh [report 5; approved_facts.md]. |
| H2: Relative error higher for high-frequency energy data (Figure 2.4 vs 2.2). MASE expected smaller for Melbourne because of its smooth annual cycle; report attributes higher Appliances relative error to "night-time volatility". [report 2.3] | Direction agrees, gap too small to be a clear answer | Melbourne MASE 0.864 vs Appliances MASE 0.875; gap 0.010 (about 1.2%) [report 6.2; approved_facts.md]. Both below 1; previous-value rule MASE 0.896 (Melbourne) vs 0.873 (Appliances) [approved_facts.md]. approved_facts.md audit note: nights are the quietest hours (middle half 10 to 20 Wh wide) and 17:00-18:59 is the most volatile period, so the "night-time volatility" rationale is not supported by the hourly data [approved_facts.md; report 2.2.2]. |

## Limitations

- One step is not the same length of time: h = 1 equals 1 day for Melbourne and 10 minutes for Appliances, a factor of 144. MASE removes the unit and scale of each series but not the lead time. [report 6.1; report 1.2; approved_facts.md]
- At the 10-minute horizon the latest observation is very informative: alpha = 0.888 gives it 88.8% of the weight; forecasting with the previous value alone gives test MAE 26.49 Wh (MASE 0.873), practically the same as SES 26.54 Wh (MASE 0.875), so SES adds almost nothing at this horizon. [report 6.1; report 5; approved_facts.md]
- Appliances test window is short: 28 calendar days (30 Apr-27 May 2016, 3,997 intervals) after about 109 days of training; no full annual cycle is observed, so performance in other months is unknown. [report 6.1]
- Appliances error is concentrated: the 363 targets above 175 Wh (9.1% of n) carry 74.0% of squared error, and the 40 largest errors (1% of n) carry 38.1%; RMSE 65.77 Wh depends strongly on how many peaks fall in the window, while the Melbourne test covers two full years (730 days). [report 6.1; approved_facts.md]
- All forecasts are point forecasts; no prediction intervals were produced, so individual forecast uncertainty is not quantified, although the one-step error reached 601.10 Wh at a peak (6 May 2016 07:30). [report 6.1; approved_facts.md]

Report and data caveats (from approved_facts.md):

- Software versions conflict: Table 3.3 and the Appliances_Forecasting.ipynb output list Python 3.13.18, pandas 2.2.3, NumPy 2.4.6, statsmodels 0.15.0; Section 4.2 says Python 3.11, statsmodels 0.14.0, pandas 2.0.0, numpy 1.26.3. Melbourne_Forecasting.ipynb has 0 saved outputs. [approved_facts.md; Appliances_Forecasting.ipynb; report Table 3.3; report 4.2]
- Sections 2.1.2, the Chapter 5 heading "Melbourne Temperature Forecasts", and 5.1 have headings but no text; Melbourne metrics appear only in the Abstract and Section 6.2. [approved_facts.md]
- "The 50th percentile in February (13.60-16.68)" in report 2.2.1 means the middle 50% (Q1 to Q3). [approved_facts.md]
- Tables 2.3, 5.1 and 5.2 are referenced by numbering gaps but absent; Figures 5.3 and 5.4 are still "[Insert ... here]" placeholders. [approved_facts.md; report 5; timeseries_report.md]
- "24-hour moving average varies around 60 to 150 Wh" in report 2.2.2: full range 36.8 to 201.5 Wh, 5th to 95th percentile about 63 to 156 Wh (derived). [approved_facts.md]
- Hypothesis 2 cites "night-time volatility", but nights are the quietest hours and 17:00-18:59 is the most volatile period (see Hypotheses). [approved_facts.md]

## Future work

- Add seasonal structure ignored by SES: Holt-Winters or SARIMA, with a daily period of 144 steps for Appliances and an annual period for Melbourne, and check whether the one-step lag around spikes shrinks. [report 6.2]
- Evaluate both series at horizons of equal duration, for example Appliances at h = 144 (24 hours ahead) or on hourly totals, and compare its MASE with the daily Melbourne forecast. [report 6.1; report 6.2]
- Repeat the evaluation over several rolling test windows, for example four consecutive weeks, and report the spread of MASE. [report 6.1; report 6.2]
- Add prediction intervals from the SES state-space model or from empirical quantiles of the test errors. [report 6.1; report 6.2]
- Add lagged predictors for Appliances from the UCI data available at forecast time, such as lights and indoor temperature. [report 6.2; Appliances_Data_Cleaning.ipynb]
