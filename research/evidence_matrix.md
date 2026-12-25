# Evidence matrix

One row per number or claim. "Slide" is the slide that shows it, "Key" is the `data-fact` name in the page. Slide 14 holds references only.

Status: R = in the report, N = in a notebook output, D = derived from the same data and not in the report. "Recomputed" holds the values of the second audit pass, taken from the two CSV files. The verdict compares those values with the value shown.

## Values from the first pass

Each value in this table was recalculated in both audit passes, with separate scripts. One exception: the saved output of the first pass scores the Melbourne previous-value rule (called naive below) on 729 days, without 1 January 1989, and gives 1.955144 and 0.897157. The second pass scores all 730 days, with the filled value 14.1 as the previous value for that day, and gives the values shown.

| Claim | Slide | Key | Value shown | Exact value | Unit | Source | Status | Recomputed | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| Melbourne dated records | not shown | none | 3,650 | 3,650 raw, 3,652 rows in cleaned CSV | records | report Table 2.1 | R | 3,652 rows in the cleaned CSV, 2 of them absent dates | clarification |
| Melbourne calendar days | not shown | none | 3,652 | 3,652 | days | report 2.1.1 | R | 3,652 | confirmed |
| Melbourne verified readings | 2 | `mel_verified` | 3,647 | 3,647 | readings | report Table 2.1 | R | 3,647 | confirmed |
| Melbourne excluded dates | 3 | none | 5 | 5 | dates | report 2.2.1 | R | 5 | confirmed |
| Melbourne model inputs for excluded dates | 3 (drawn as rings) | none | 5.2, 5.2, 0.7, 16.4, 14.1 | same | deg C | report Table A.2 | R | 5.2, 5.2, 0.7, 16.4, 14.1 | confirmed |
| Melbourne mean | 2, 5 | `mel_mean` | 11.19 | 11.1866 | deg C | report Table 2.2 | R | 11.186647 | confirmed |
| Melbourne SD | not shown | none | 4.06 | 4.0617 | deg C | report Table 2.2 | R | 4.061671 | confirmed |
| Melbourne min | not shown | none | 0.0 | 0.0 | deg C | report Table 2.2 | R | 0.0 | confirmed |
| Melbourne Q1 | not shown | none | 8.3 | 8.3 | deg C | report Table 2.2 | R | 8.3 | confirmed |
| Melbourne median | 5 | `mel_median` | 11.0 | 11.0 | deg C | report Table 2.2 | R | 11.0 | confirmed |
| Melbourne Q3 | not shown | none | 14.0 | 14.0 | deg C | report Table 2.2 | R | 14.0 | confirmed |
| Melbourne max | 2 | `mel_max` | 26.3 on 15 Feb 1982 | 26.3 | deg C | report 2.2.1 | R | 26.3 | confirmed |
| Melbourne upper fence | not shown | none | 22.55 | 22.55 | deg C | report 2.2.1 | R | 22.55 | confirmed |
| Melbourne readings above fence | 3 | `mel_high_kept` | 13 | 13 | readings | report 2.2.1 | R | 13 | confirmed |
| Melbourne Feb median | 3 | `feb_median` | 15.05 | 15.05 | deg C | report 2.2.1 | R | 15.05 | confirmed |
| Melbourne Jul median | 3 | `jul_median` | 7.00 | 7.00 | deg C | report 2.2.1 | R | 7.00 | confirmed |
| Melbourne Feb minus Jul | 3 | `feb_jul_diff` | 8.05 | 8.05 | deg C | report 2.2.1 | R | 8.05 | confirmed |
| Melbourne Feb above Jul every year | 3 | none | all ten years | 10 of 10 | years | report 2.2.1 | R | 10 of 10 | confirmed |
| Melbourne Feb middle half | not shown | none | 13.60 to 16.68 | 13.60 to 16.68 | deg C | report 2.2.1 | R | 13.600 to 16.675 | confirmed |
| Melbourne Jul middle half | not shown | none | 5.00 to 8.50 | 5.00 to 8.50 | deg C | report 2.2.1 | R | 5.00 to 8.50 | confirmed |
| Melbourne monthly medians Jan to Dec | 3 (drawn as a line) | none | 14.80, 15.05, 14.30, 11.95, 10.00, 7.45, 7.00, 8.00, 8.90, 10.05, 12.20, 13.40 | same | deg C | report Figure 2.2 | R | 14.80, 15.05, 14.30, 11.95, 10.00, 7.45, 7.00, 8.00, 8.90, 10.05, 12.20, 13.40 | confirmed |
| Appliances readings | 4 | `app_readings` | 19,735 | 19,735 | readings | report Table 2.5 | R | 19,735 | confirmed |
| Appliances missing intervals | 4 | `app_missing` | 0 | 0 | intervals | report Table 2.4 | R | 0 | confirmed |
| Appliances duplicates | 4 | `app_duplicates` | 0 | 0 | rows | report Table 2.4 | R | 0 | confirmed |
| Appliances part days | 4 | `app_first_day`, `app_last_day` | 42 and 109 intervals | 42 and 109 | intervals | report 2.2.2 | R | 42 and 109 | confirmed |
| Appliances full days | not shown | none | 136 | 136 | days | report 2.2.2 | R | 136 | confirmed |
| Appliances mean | 5 | `app_mean` | 97.69 | 97.6950 | Wh | report Table 2.5 | R | 97.694958 | confirmed |
| Appliances SD | not shown | none | 102.52 | 102.5249 | Wh | report Table 2.5 | R | 102.524891 | confirmed |
| Appliances min | 4 (colour scale) | none | 10 | 10 | Wh | report Table 2.5 | R | 10.0 | confirmed |
| Appliances Q1 | not shown | none | 50 | 50 | Wh | report Table 2.5 | R | 50.0 | confirmed |
| Appliances median | 5 | `app_median` | 60 | 60 | Wh | report Table 2.5 | R | 60.0 | confirmed |
| Appliances Q3 | not shown | none | 100 | 100 | Wh | report Table 2.5 | R | 100.0 | confirmed |
| Appliances max | 4, 8 | `app_max` | 1,080 at 16 Jan 18:50 | 1,080 | Wh | report 2.2.2 | R | 1,080.0 | confirmed |
| Appliances upper fence | 4, 12 | `app_fence` | 175 | 175 | Wh | report 2.2.2 | R | 175.0 | confirmed |
| Appliances readings above fence | 4 | `app_high_kept` | 2,138 (10.8%) | 2,138 (10.83%) | readings | Appliances_Data_Cleaning.ipynb | N | 2,138 (10.83%) | confirmed |
| Appliances values around max | not shown | none | 350, 270, 560, 1,080, 750, 390, 350 | same | Wh | report 2.2.2 | R | 350, 270, 560, 1,080, 750, 390, 350 | confirmed |
| Appliances hourly medians | 5 (drawn as a line) | none | 50x7, 60, 60, 70, 70, 70, 80, 80, 70, 80, 80, 100, 120, 110, 110, 80, 60, 50 | same | Wh | Appliances_EDA.ipynb | N | 50x7, 60, 60, 70, 70, 70, 80, 80, 70, 80, 80, 100, 120, 110, 110, 80, 60, 50 | confirmed |
| Appliances hourly Q1 | 5 (drawn as a band) | none | 50, 50, 40, 40, 40, 40, 40, 50, 50, 50, 50, 50, 60, 60, 50, 50, 60, 70, 100, 90, 90, 70, 50, 50 | same | Wh | Appliances_EDA.ipynb | N | 50, 50, 40, 40, 40, 40, 40, 50, 50, 50, 50, 50, 60, 60, 50, 50, 60, 70, 100, 90, 90, 70, 50, 50 | confirmed |
| Appliances hourly Q3 | 5 (drawn as a band) | none | 60, 60, 60, 60, 60, 60, 60, 70, 100, 100, 110, 130, 130, 130, 110, 100, 110, 192.5, 250, 140, 130, 100, 70, 60 | same | Wh | Appliances_EDA.ipynb | N | 60, 60, 60, 60, 60, 60, 60, 70, 100, 100, 110, 130, 130, 130, 110, 100, 110, 192.5, 250, 140, 130, 100, 70, 60 | confirmed |
| Appliances 18:00 median and middle half | 5 | `h18_median`, `h18_q1`, `h18_q3` | 120, 100 to 250 | same | Wh | report 2.2.2 | R | 120, 100 to 250 | confirmed |
| Appliances 00:00 median and middle half | 5 | `h00_median` | 50, 50 to 60 | same | Wh | report 2.2.2 | R | 50, 50 to 60 | confirmed |
| One step length ratio | 4, 13 | `step_ratio`, `slots_per_day` | 144 times | 144 | factor | report 6.1 | R | 144 | confirmed |
| Melbourne train size | 7 | `mel_train_days` | 2,922 days, 2,917 verified | same | days | report Table 3.1 | R | 2,922 and 2,917 | confirmed |
| Melbourne test size | 7 | `mel_test_days` | 730 days, 20.0% | 730 | days | report Table 3.1 | R | 730 (19.99%) | confirmed |
| Appliances train size | 8 | `app_train_n` | 15,738 (79.75%) | 15,738 (79.7466%) | readings | report Table 3.1 | R | 15,738 (79.7466%) | confirmed |
| Appliances test size | 8 | `app_test_n` | 3,997 (20.25%) | 3,997 (20.2534%) | readings | report Table 3.1 | R | 3,997 (20.2534%) | confirmed |
| Melbourne alpha | 6, 7 | `mel_alpha` | 0.414 (0.413779) | 0.413779 claimed | unitless | report Table 4.1 | R | 0.413772 | differs in the last digits, see the technical audit |
| Melbourne initial level | not shown | none | 18.73 (18.7322) | 18.7322 claimed | deg C | report Table 4.1 | R | 18.7325 | differs in the last digits, see the technical audit |
| Melbourne training SSE | not shown | none | 20,636.96 | 20,636.96 | deg C squared | report Table 4.1 | R | 20,636.9604 | confirmed |
| Melbourne final training level | not shown | none | 14.0157 | 14.015672 | deg C | report 4.2 | R | 14.015670 | confirmed |
| Appliances alpha | 6, 8, 9 | `app_alpha` | 0.888 (0.887993) | 0.887993 | unitless | report Table 4.1 | R | 0.887993 | confirmed |
| Appliances initial level | not shown | none | 52.72 (52.723592) | 52.723592 claimed | Wh | report Table 4.1 | R | 52.7293 | differs in the last digits, see the technical audit |
| Appliances training SSE | not shown | none | 84,393,902.90 | 84,393,902.8981 | Wh squared | report Table 4.1 | R | 84,393,902.8156 | confirmed |
| Appliances final training level | not shown | none | 57.998 | 57.998276 | Wh | report 4.2 | R | 57.998271 | confirmed |
| Melbourne decay weights | 6 | `mel_w0`, `mel_w1`, `mel_w2`, `mel_w3`, `mel_w4`, `mel_w5` | 41.4%, 24.3%, 14.2%, 8.3%, 4.9%, 2.9% | 0.4138, 0.2426, 0.1422, 0.0834, 0.0489, 0.0286 | share | recalculated from the CSV files | D | 41.377, 24.256, 14.220, 8.336, 4.887, 2.865 percent | confirmed |
| Appliances decay weights | 6 | `app_w0`, `app_w1`, `app_w2`, `app_w3` | 88.8%, 9.9%, 1.1%, 0.1% | 0.8880, 0.0995, 0.0111, 0.0012 | share | recalculated from the CSV files | D | 88.799, 9.946, 1.114, 0.125 percent | confirmed |
| 95% weight span | not shown | none | 6 days Melbourne, 2 readings Appliances | 6 and 2 | lags | recalculated from the CSV files | D | 6 days (95.94%), 2 readings (98.75%) | confirmed |
| Appliances worked step | 9 | `step_forecast_1`, `step_forecast_2`, `step_forecast_3` | 58.00, then 50.90, then 50.10 | 57.9983, 50.8959, 50.1003 | Wh | report 4.3 | R | 57.9983, 50.8959, 50.1003 | confirmed |
| Melbourne worked step | 7 (drawn as points) | none | 14.02, then 14.13, then 15.49 | 14.0157, 14.1333, 15.4850 | deg C | report Table 4.2 | R | 14.0157, 14.1333, 15.4850 | confirmed |
| Melbourne scored n | 7 | `mel_test_days` | 730 | 730 | forecasts | report Table 3.1 | R | 730 | confirmed |
| Melbourne MAE | 10, 11 | `mel_mae` | 1.88 (1.883603) | 1.883603 | deg C | report abstract | R | 1.883603 | confirmed |
| Melbourne RMSE | 10, 11 | `mel_rmse` | 2.41 (2.410063) | 2.410063 | deg C | report abstract | R | 2.410063 | confirmed |
| Melbourne Q | 10 | `mel_q` | 2.18 (2.179265) | 2.179265 | deg C | the evaluation notebook | N | 2.179265 | confirmed |
| Melbourne m | not shown | none | 2,913 | 2,913 | pairs | the evaluation notebook | N | 2,913 | confirmed |
| Melbourne MASE | 10, 11 | `mel_mase` | 0.864 (0.864329) | 0.864329 | unitless | report abstract | R | 0.864329 | confirmed |
| Melbourne RMSE / MAE | not shown | none | 1.28 | 1.2795 | ratio | recalculated from the CSV files | D | 1.2795 | confirmed |
| Melbourne naive MAE | 10 | `mel_prev_mae` | 1.95 (1.952740) | 1.952740 | deg C | recalculated from the CSV files | D | 1.952740 | confirmed in the second pass, see the note |
| Melbourne naive MASE | 11 | `mel_prev_mase` | 0.896 (0.896054) | 0.896054 | unitless | recalculated from the CSV files | D | 0.896054 | confirmed in the second pass, see the note |
| Melbourne mean signed error | not shown | none | 0.00 | -0.000544 | deg C | recalculated from the CSV files | D | -0.000544 | confirmed |
| Melbourne SES vs naive | not shown | none | 3.5% lower | -3.54% | percent | recalculated from the CSV files | D | -3.54% | confirmed in the second pass, see the note |
| Melbourne largest miss | not shown | none | 23 Nov 1989, actual 21.6, forecast 13.88, error 7.72 | same | deg C | recalculated from the CSV files | D | 23 Nov 1989, 21.6, 13.88, +7.72 | confirmed |
| Melbourne MASE 1989 | 11 | `mel_mase_1989` | 0.857 | 0.8565 | unitless | recalculated from the CSV files | D | 0.856518 | confirmed |
| Melbourne MASE 1990 | 11 | `mel_mase_1990` | 0.872 | 0.8721 | unitless | recalculated from the CSV files | D | 0.872141 | confirmed |
| Appliances scored n | 8 | `app_test_n` | 3,997 | 3,997 | forecasts | report Table 5.3 | R | 3,997 | confirmed |
| Appliances MAE | 11 | `app_mae` | 26.54 (26.543166) | 26.543166 | Wh | report Table 5.3 | R | 26.543166 | confirmed |
| Appliances RMSE | 11 | `app_rmse` | 65.77 (65.766438) | 65.766437 | Wh | report Table 5.3 | R | 65.766437 | confirmed |
| Appliances Q | not shown | none | 30.35 (30.347588) | 30.347588 | Wh | report Table C.3 | R | 30.347588 | confirmed |
| Appliances m | not shown | none | 15,737 | 15,737 | pairs | report Table C.3 | R | 15,737 | confirmed |
| Appliances MASE | 11 | `app_mase` | 0.875 (0.874638) | 0.874638 | unitless | report Table 5.3 | R | 0.874638 | confirmed |
| Appliances RMSE / MAE | not shown | none | 2.48 | 2.4777 | ratio | report 5 | R | 2.4777 | confirmed |
| Appliances naive MAE | not shown | none | 26.49 (26.492369) | 26.492369 | Wh | report 5 | R | 26.492369 | confirmed |
| Appliances naive MASE | 11 | `app_prev_mase` | 0.873 (0.872965) | 0.872965 | unitless | report 5 | R | 0.872965 | confirmed |
| Appliances mean signed error | not shown | none | +0.10 | +0.103893 | Wh | report 5 | R | 0.103893 | confirmed |
| Appliances SES vs naive | not shown | none | 0.2% higher | +0.19% | percent | recalculated from the CSV files | D | +0.19% | confirmed |
| MASE gap | 11 | `mase_gap` | 0.010, about 1.2% | 0.010309, 1.19% | unitless | report 6.2 | R | 0.010309 | confirmed |
| Appliances peak table | 12 (drawn as points) | none | 16:30 710/413.29/+296.71; 16:40 850/676.77/+173.23; 16:50 470/830.60/-360.60 | same | Wh | report Table 5.4 | R | +296.71, +173.23, -360.60 | confirmed |
| Appliances largest miss | not shown | none | 6 May 07:30, actual 670, forecast 68.90, error 601.10 | same | Wh | report 5 | R | 6 May 07:30, 670, 68.90, +601.10 | confirmed |
| Appliances rise steps | 12 | `rise_miss` | 140 steps, mean error +240.0 | 140, +239.9999 | Wh | report 5 | R | 140, +239.9999 | confirmed |
| Appliances fall steps | 12 | `fall_miss` | 134 steps, mean error -194.8 | 134, -194.7627 | Wh | report 5 | R | 134, -194.7627 | confirmed |
| Targets above 175 Wh | 4, 12 | `high_share`, `high_sq_share`, `app_fence` | 363 (9.1%) carry 74.0% of squared error | 363 (9.08%), 73.97% | targets | report 6.1 | R | 363 (9.08%), 73.97% | confirmed |
| Largest 40 errors | not shown | none | 38.1% of squared error | 38.07% | share | report 6.1 | R | 38.07% | confirmed |
| MAE by hour, highest | not shown | none | 70.01 at 17:00 | 70.0143 | Wh | report 5 | R | 70.0143 | confirmed |
| MAE by hour, night | not shown | none | below 9 from 00:00 to 04:59 | 6.01 to 8.57 | Wh | report 5 | R | 6.01 to 8.57 | confirmed |
| 17:00-19:59 squared error share | not shown | none | 25.2% | 25.22% | share | report 5 | R | 25.22% | confirmed |
| Appliances MASE by week | 11 | `app_mase_w1`, `app_mase_w2`, `app_mase_w3`, `app_mase_w4` | 0.876, 0.809, 0.690, 1.133 | 0.8759, 0.8092, 0.6896, 1.1327 | unitless | recalculated from the CSV files | D | 0.8759, 0.8092, 0.6896, 1.1327 | confirmed |
| Identity RMSE^2 - MAE^2 = Var(\|e\|) | not shown | none | holds | holds | squared unit | report 5 | R | 2.260442 and 3,620.684537, equal on both sides | confirmed |

## Rows added in the second pass

These rows were missing in the first pass. The audit calculated them once, in the second pass. The page calculates the keyed values itself, and the results agree.

| Claim | Slide | Key | Value shown | Exact value | Unit | Source | Status | Recomputed | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| Weight on the last six Melbourne days | 6 | `mel_six_day_weight` | 96% | 95.94% | share | recalculated from the CSV files | D | 95.941% | confirmed |
| Weight on the last two Appliances readings | 6 | `app_two_reading_weight` | 99% | 98.75% | share | recalculated from the CSV files | D | 98.745% | confirmed |
| Appliances one minus alpha | 9 | `app_one_minus_alpha` | 0.112 | 0.112007 | unitless | recalculated from the CSV files | D | 0.112007 | confirmed |
| First three Appliances test readings | 9 | `step_actual_1`, `step_actual_2`, `step_actual_3` | 50, 50, 40 | same | Wh | report Table 4.3 | R | 50, 50, 40 | confirmed |
| Appliances test dates | 8, 13 | `app_test_dates` | 28 | 28 dates, 27.8 days of readings | dates | report 6.1 | R | 28 | confirmed |
| Highest Appliances test reading | 8 | `app_test_max` | 850 Wh, 26 May | 850 at 16:40 | Wh | report 5 | R | 850 on 26 May 2016 16:40 | confirmed |
| Melbourne MAE, four decimals | 10 | `mel_mae_4` | 1.8836 | 1.883603 | deg C | recalculated from the CSV files | D | 1.883603 | confirmed |
| Melbourne Q, four decimals | 10 | `mel_q_4` | 2.1793 | 2.179265 | deg C | recalculated from the CSV files | D | 2.179265 | confirmed |
| Error at 16:30 on 26 May, too low | 12 | `peak_miss_1` | 297 | 296.71 | Wh | report Table 5.4 | R | +296.71 | confirmed |
| Error at 16:40 on 26 May, too low | 12 | `peak_miss_2` | 173 | 173.23 | Wh | report Table 5.4 | R | +173.23 | confirmed |
| Error at 16:50 on 26 May, too high | 12 | `peak_miss_3` | 361 | 360.60 | Wh | report Table 5.4 | R | -360.60 | confirmed |
| Mean error at rises of 100 Wh or more in one step | 12 | `rise_miss`, `jump_size` | 240 | 239.9999 | Wh | report 5 | R | +239.9999, 140 steps | confirmed |
| Mean error at falls of 100 Wh or more in one step | 12 | `fall_miss`, `jump_size` | 195 | 194.7627 | Wh | report 5 | R | -194.7627, 134 steps | confirmed |
| Two dates absent, three readings with a question mark | 3 | none | 2 and 3 | not a single value | dates | report 2.2.1 | R | 2 and 3 | confirmed |
| Dates of the highest readings | 2, 8 | none | 15 Feb 1982, 16 Jan 2016 | not a single value | date | report 2.2 | R | same dates | confirmed |
| Mean and median of Melbourne almost equal | 5 | none | text | not a single value | none | recalculated from the CSV files | D | differ by 0.19 deg C | confirmed |
| Short, high peaks pull the Appliances mean up | 5 | none | text | not a single value | none | recalculated from the CSV files | D | mean 67.21 Wh without readings above 175 Wh; half of the runs above 175 Wh last 2 readings or fewer | confirmed |
| 120 Wh at 18:00 | 5 | none | hourly median | not a single value | Wh | report 2.2.2 | R | 120 for 18:00 to 18:50 together, 100 for the 18:00 readings alone | confirmed, the chart title says "Median reading in each hour of the day" |
| Recent readings count most | 6 | none | headline | not a single value | none | report 4.1 | R | weights fall with every step back | confirmed |
| Forecast reacts one day late | 7 | none | headline | not a single value | none | report 5 | D | a reading enters the forecast for the next day at the earliest, and that forecast closes 41.4% of the last error | confirmed |
| Forecast stored before its reading | 9 | none | headline | not a single value | none | report 3.3 | R | order seen in both forecasting notebooks | confirmed |
| Alpha never refitted | 9 | none | text | not a single value | none | report 3.3 | R | one fit, fixed alpha in both test loops | confirmed |
| Large miss for frost planning near zero | 10 | none | text | not a single value | none | report 6.2 | R | five test days at or below 2 deg C, forecast 3.69 deg C too warm on average | supported, a judgement |
| Gap too small to rank the series | 11 | none | text | not a single value | none | report 6.2 | R | block bootstrap 95% interval of the gap: -0.17 to 0.15, Q held fixed | confirmed |
| Repeating the last Appliances reading scores almost the same as smoothing | 11 | `app_prev_mase` | text | not a single value | none | report 5 | R | previous-value rule 0.873, SES 0.875; the difference in MAE is 0.05 Wh | confirmed, see unresolved issue 5 |
| Forecast reacts only after a peak starts | 12 | none | headline | not a single value | none | report 5 | R | all 140 rises of 100 Wh or more were forecast too low | confirmed |
| Neither series is forecast clearly better | 13 | none | headline | not a single value | none | report 6.2 | R | MASE 0.864 and 0.875, 95% interval of the gap -0.17 to 0.15; horizons are one day and ten minutes | confirmed |
| Melbourne errors reflect day-to-day weather | 13 | none | text | not a single value | none | report 6.2 | R | mean one-day change 2.13 deg C, a fitted smooth yearly cycle changes by 0.05 deg C per day | supported |
| Appliances errors pile up at the peaks | 13 | none | text | not a single value | none | report 6.2 | R | readings above 175 Wh are 9.1% of the test and carry 74.0% of the squared error and 48.3% of the absolute error | confirmed |
| Energy use peaks and varies most around 18:00 | 5 | none | headline | not a single value | none | report 2.2.2 | R | the hour from 18:00 has the highest median (120 Wh) and the widest middle half (150 Wh) of all 24 hours | confirmed |
