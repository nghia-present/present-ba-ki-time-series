# Source inventory

Scope: source folder `sources/` (6 subfolders), snapshot 25 Dec 2026. Sizes in bytes; CSV row counts exclude the header; notebook cell counts include markdown and code cells; pixel sizes are width x height.

Count: 24 source items (23 files in the shared folder plus the report) and one Markdown working copy of the report. All 25 files are listed below (`appliances_eda` 5, `appliances_forecasting` 4, `melbourne_eda` 4, `melbourne_forecasting` 1, `report` 2, `tv6_evaluation` 9).

| File | Folder | Type | Size (bytes) | Rows or cells | Contents | Report section | Status |
|---|---|---|---:|---|---|---|---|
| Appliances_Cleaned.csv | appliances_eda | CSV | 948,462 | 19,735 rows x 7 cols | Cleaned 10-min series: `date`, `Appliances_Wh`, `Model_Wh`, `Actual_Wh`, `score_ok`, `quality`, `raw_value`; all 19,735 readings `score_ok=1` | 2.1.2, 2.2.2, 2.3, 3.1, 4.3, 5, App. B/C | used |
| Appliances_Cleaning_Log.csv | appliances_eda | CSV | 924 | 10 rows x 5 cols | Top 10 readings above the 175.00 Wh IQR fence, all retained as valid peaks; line number, timestamp, value and action | 2.2.2, Table 2.4 | used |
| Appliances_Data_Cleaning.ipynb | appliances_eda | IPYNB | 4,408 | 1 cell (1 code); 1 text output | Reads raw UCI file, selects date and Appliances, checks duplicates, gaps and invalid values, computes IQR fence 175.00 Wh, flags 2,138 peaks, writes cleaned CSV and log | 2.2.2, Tables 2.4-2.5 | used |
| Appliances_EDA.ipynb | appliances_eda | IPYNB | 824,800 | 2 cells (2 code); 5 outputs (2 PNG) | Descriptive statistics, context around 16 Jan 2016 peak, hourly medians, Q1, Q3 and IQR, plots Figures 2.3 and 2.4 | 2.2.2, Figures 2.3-2.4, Table 2.5, 2.3 | used |
| LUU_Y_KHI_CHAY_CODE_Appliances_EDA.txt | appliances_eda | TXT | 551 | 10 lines | Vietnamese run note for Appliances_EDA in Colab: upload Appliances_Cleaned.csv if the first cell fails to load it | none | reference only |
| Appliances_Cleaned.csv | appliances_forecasting | CSV | 948,462 | 19,735 rows x 7 cols | Byte-identical copy of the `appliances_eda` copy (same SHA-256, `ad59a6160ae74814c9e66565520c79c71e1e8e33a957bd3fd7ebbbf719eda755`) | 3.1, 4.3, App. B | duplicate |
| Appliances_Forecast.csv | appliances_forecasting | CSV | 318,847 | 3,997 rows x 7 cols | Test forecasts: `origin`, `target_time`, `forecast_Wh`, `Actual_Wh`, `Model_Wh`, `score_ok`, `quality` | 4.3 (Table 4.3), 5, App. B/C | used |
| Appliances_Forecasting.ipynb | appliances_forecasting | IPYNB | 5,944 | 1 cell (1 code); 1 text output | Chronological split, SES fit on training, rolling one-step forecasts with fixed alpha; writes forecast and train CSVs; saved output lists versions and fitted values | 3.1, 3.3, 4.2, 4.3, Table 3.3, App. B | used |
| Appliances_Train.csv | appliances_forecasting | CSV | 705,031 | 15,738 rows x 6 cols | Training slice: `date`, `Appliances_Wh`, `Model_Wh`, `Actual_Wh`, `score_ok`, `quality` | 3.1, 4.2, 5, App. B/C | used |
| Melbourne_Cleaned.csv | melbourne_eda | CSV | 143,583 | 3,652 rows x 7 cols | Daily calendar 1981-1990: `Date`, `Temp_C`, `Model_C`, `Actual_C`, `score_ok`, `quality`, `raw_temp`; 3,647 verified, 5 `score_ok=0` | 2.1.1, 2.2.1, 3.1-3.3, 4.2-4.3, App. A/B | used |
| Melbourne_Cleaning_Log.csv | melbourne_eda | CSV | 1,370 | 21 rows x 5 cols | 3 raw-file artifacts (2 blank lines, 1 repeated footer), 5 excluded dates (3 question_mark, 2 missing_date), 13 IQR-review readings retained | 2.2.1, Table A.2, App. A | used |
| Melbourne_Data_Cleaning.ipynb | melbourne_eda | IPYNB | 8,271 | 8 cells (4 code, 4 markdown); 4 text outputs | Parses dates, reindexes to full daily calendar, flags question marks and missing dates, forward-fills `Model_C`, IQR review; writes cleaned CSV and log | 2.1.1, 2.2.1, Tables 2.1-2.2, App. A | used |
| Melbourne_EDA.ipynb | melbourne_eda | IPYNB | 1,068,410 | 4 cells (3 code, 1 markdown); 2 image outputs | Monthly summaries, February vs July check, Figures 2.1 and 2.2; writes Melbourne_Monthly_Stats.csv (not present); no text outputs | 2.2.1, Figures 2.1-2.2, Table 2.2 | used |
| Melbourne_Forecasting.ipynb | melbourne_forecasting | IPYNB | 5,627 | 10 cells (5 code, 5 markdown); 0 outputs | SES fit on training (`Date < 1989-01-01`), rolling one-step forecasts; writes Melbourne_Forecast.csv and Melbourne_Train_Reference.csv (both absent from folder) | 3.1, 3.2, 4.2, 4.3, Table 4.2, App. B | used |
| timeseries_report.docx | report | DOCX | 1,804,872 | 602 paragraphs, 19 tables, 6 embedded images | Full manuscript; the 2 cover logos and Figures 2.1-2.4 are embedded; Figures 5.3-5.4 are text placeholders | whole report | used |
| timeseries_report.md | report | MD | 51,329 | 324 lines | Markdown working copy of the report, snapshot 25 Dec 2026 | whole report | used |
| Appliances_AppendixC_Peak_Rows.csv | tv6_evaluation | CSV | 418 | 3 rows x 7 cols | Scored rows around the 26 May 2016 16:40 peak: `origin`, `target_time`, `Actual_Wh`, `forecast_Wh`, `e`, `abs_e`, `sq_e` | Table 5.4, Table C.2 | used |
| Appliances_Error_by_Hour.csv | tv6_evaluation | CSV | 748 | 24 rows x 5 cols | Test error by target hour: `hour`, `n`, `MAE`, `RMSE`, `SSE_share` | 5, 6.1 | used |
| Appliances_Metrics.csv | tv6_evaluation | CSV | 218 | 1 row x 10 cols | Appliances test metrics: `n`, `excluded`, `MAE_Wh`, `RMSE_Wh`, `Q_Wh`, `m_train_pairs`, `MASE` | Table 5.3, Table C.3 | used |
| Appliances_Scoring_Table.csv | tv6_evaluation | CSV | 483,914 | 3,997 rows x 7 cols | All scored test pairs: `origin`, `target_time`, `actual_Wh`, `forecast_Wh`, `e`, `abs_e`, `sq_e` | 5, App. C | used |
| Figure_5_Appliances_Actual_vs_Forecast.png | tv6_evaluation | PNG | 464,673 | 3,600 x 1,440 px | Figure 5.3 chart: test actual vs one-step forecast, 30 Apr-27 May 2016 | Figure 5.3 (placeholder in report) | used |
| Figure_5_Appliances_Peak_Zoom.png | tv6_evaluation | PNG | 302,249 | 3,600 x 1,380 px | Figure 5.4 chart: zoom +/-3 hours around 26 May 2016 16:40 peak | Figure 5.4 (placeholder in report) | used |
| OLD_TV6_Appliances_Evaluation_dung_ban_Colab.ipynb | tv6_evaluation | IPYNB | 24,581 | 20 cells (10 code, 10 markdown); 0 outputs | Earlier draft of the evaluation notebook, superseded by `TV6_Appliances_Evaluation_Colab.ipynb`; same scoring and figures, fewer setup cells | none (draft) | superseded |
| TV6_Appliances_Evaluation_Colab.ipynb | tv6_evaluation | IPYNB | 26,947 | 24 cells (12 code, 12 markdown); 0 outputs | Integrity checks, SES refit, scoring, MAE/RMSE/MASE, error analysis, Figures 5.3-5.4, CSV/JSON exports, Melbourne cross-check; cited in Appendix C as `TV6_Appliances_Evaluation.ipynb` | 5, 5.1, Tables 5.3-5.4, Figures 5.3-5.4, App. C | used |
| TV6_results_summary.json | tv6_evaluation | JSON | 1,393 | 44 keys | Machine-readable summary: refit parameters, scoring metrics, error concentration, peak, rise/fall, Melbourne cross-check | 5, 5.1, Abstract/6.2 (Melbourne cross-check) | used |

## Notes on specific files

- `Appliances_Cleaned.csv` exists twice (`appliances_eda/` and `appliances_forecasting/`); both are byte-identical, 948,462 bytes, SHA-256 `ad59a6160ae74814c9e66565520c79c71e1e8e33a957bd3fd7ebbbf719eda755`.
- `OLD_TV6_Appliances_Evaluation_dung_ban_Colab.ipynb` is superseded by `TV6_Appliances_Evaluation_Colab.ipynb`.
- `Melbourne_Forecast.csv` and `Melbourne_Train_Reference.csv` are named in report Section 4.3 and Appendix B and are written by `Melbourne_Forecasting.ipynb`, but they are not in the folder.
- `Melbourne_EDA.ipynb` writes `Melbourne_Monthly_Stats.csv`, also not in the folder. Standalone PNG names in the EDA code are not present as files; the report embeds Figures 2.1-2.4 in the DOCX and the notebooks hold the figure outputs.
- No raw Kaggle or UCI source files are in the source folder; the cleaning notebooks read them from the published sources.
- Licences, checked on 25 December 2026: UCI lists CC BY 4.0 for the Appliances data. Kaggle lists "Other (specified in description)" for the Melbourne data, and the description is empty, so its terms are not known.

## Reliability ranking

1. **Cleaned data and logs (highest):** `Melbourne_Cleaned.csv`, `Melbourne_Cleaning_Log.csv`, `Appliances_Cleaned.csv` (both copies identical), `Appliances_Cleaning_Log.csv`. Row-level data; every statistic in this inventory can be recomputed from them.
2. **Derived tables and scoring outputs:** `Appliances_Train.csv`, `Appliances_Forecast.csv`, `Appliances_Scoring_Table.csv`, `Appliances_Metrics.csv`, `Appliances_AppendixC_Peak_Rows.csv`, `Appliances_Error_by_Hour.csv`, `TV6_results_summary.json`. Reproducible from item 1; the evaluation notebook verifies a one-to-one merge on `target_time` and its SES refit reproduces the stored Appliances forecasts within 9.998e-06 Wh (report threshold 0.00001 Wh) [TV6_results_summary.json; App. C].
3. **Notebook code and saved outputs:** cleaning, EDA, forecasting and evaluation notebooks. High for code logic and saved statistics, but `Melbourne_Forecasting.ipynb` has 0 saved outputs, `Melbourne_EDA.ipynb` has only 2 figure outputs, and both evaluation notebooks have 0 saved outputs; the saved text outputs of `Appliances_EDA.ipynb` come from an older run with Vietnamese labels. Use the CSV and JSON files for final numbers.
4. **Written report (DOCX and MD):** medium. Use for design, equations, wording and the reference list. Known gaps, see `technical_audit.md` and `unresolved_issues.md`: software versions conflict between Table 3.3 and Section 4.2; headings 2.1.2, Chapter 5 "Melbourne Temperature Forecasts" and 5.1 have no text; Tables 2.3, 5.1 and 5.2 are referenced but absent; Figures 5.3 and 5.4 are placeholders; "50th percentile" in February means middle 50% (Q1-Q3); the Hypothesis 2 "night-time volatility" wording is contradicted by the hourly data; the 24-hour trailing mean wording (60 to 150 Wh) differs from the full range 36.8 to 201.5 Wh.
5. **Reference only or superseded:** `LUU_Y_KHI_CHAY_CODE_Appliances_EDA.txt` (Colab run note only) and `OLD_TV6_Appliances_Evaluation_dung_ban_Colab.ipynb` (superseded draft).

Number note: report and approved_facts.md give Melbourne alpha as 0.413779; `TV6_results_summary.json` stores `mel_alpha` = 0.413772 from the cross-check refit. Use 0.413779.

## References (7, as listed in the report)

1. Brabban, P. (2019). *Daily minimum temperatures in Melbourne* (Version 2) [Data set]. Kaggle. https://www.kaggle.com/datasets/paulbrabban/daily-minimum-temperatures-in-melbourne
2. Candanedo, L. (2017). *Appliances energy prediction* [Data set]. UCI Machine Learning Repository. https://doi.org/10.24432/C5VC8G
3. Gardner, E. S., Jr. (1985). Exponential smoothing: The state of the art. *Journal of Forecasting, 4*(1), 1-28. https://doi.org/10.1002/for.3980040103
4. Chai, T., & Draxler, R. R. (2014). Root mean square error (RMSE) or mean absolute error (MAE)? Arguments against avoiding RMSE in the literature. *Geoscientific Model Development, 7*(3), 1247-1250. https://doi.org/10.5194/gmd-7-1247-2014
5. Hyndman, R. J., & Athanasopoulos, G. (2021). *Forecasting: Principles and practice* (3rd ed.). OTexts. https://otexts.com/fpp3/
6. Hyndman, R. J., & Koehler, A. B. (2006). Another look at measures of forecast accuracy. *International Journal of Forecasting, 22*(4), 679-688. https://doi.org/10.1016/j.ijforecast.2006.03.001
7. Seabold, S., & Perktold, J. (2010). Statsmodels: Econometric and statistical modeling with Python. In *Proceedings of the 9th Python in Science Conference* (pp. 92-96). https://doi.org/10.25080/Majora-92bf1922-011
