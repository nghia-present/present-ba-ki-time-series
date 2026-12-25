# Unresolved issues

These are points the sources cannot settle. The presentation should not pick one side without saying so.

## 1. Software versions

The report names two environments. Table 3.3 gives Python 3.13.18, pandas 2.2.3, NumPy 2.4.6 and statsmodels 0.15.0. The library versions match the saved output of `Appliances_Forecasting.ipynb`. Section 4.2 gives Python 3.11, statsmodels 0.14.0, pandas 2.0.0 and numpy 1.26.3 for all model fitting. `Melbourne_Forecasting.ipynb` has no saved output, so its versions are not recorded.

The Melbourne alpha of 0.413779 in the report did not reproduce in the audit environment. A current fit gives 0.413772. The older versions were not tested, so it is not known whether they explain the difference.

How the presentation handles it: it shows no software versions, and it shows alpha as 0.414 and 0.888. Both Melbourne values round to 0.414.

## 2. Missing report sections

Section 2.1.2, "Melbourne Temperature Forecasts" in chapter 5, and Section 5.1 have headings but no text. The Melbourne error measures appear only in the abstract and the conclusion. Tables 2.3, 5.1 and 5.2 are absent, and two figures are still "[Insert ... here]" placeholders. The sources do not show what these parts were meant to say.

How the presentation handles it: it does not cite the missing parts. The Melbourne results come from the data and agree with the abstract and the conclusion.

## 3. Meaning of the question marks

Three Melbourne readings start with a question mark: "?0.2" on 20 July 1982, "?0.8" on 21 July 1982 and "?0.1" on 14 July 1984. No source explains the mark. The project does not use these numbers. The model receives the last verified value, and the dates are never scored.

How the presentation handles it: it says that three readings carry a question mark, and it does not guess the reason.

## 4. Last digits of the Appliances initial level

The report gives 52.723592, and the evaluation notebook reproduces it. The audit environment gives 52.7293 with the same statsmodels version (0.15.0) but newer NumPy and SciPy versions. The cause of the difference was not tested. The training SSE barely depends on this parameter, and no forecast changes by more than 0.0003 Wh.

How the presentation handles it: it does not show the initial level.

## 5. Order of the two Appliances scores

SES and the previous-value rule differ by 0.05 Wh in MAE on the Appliances test part (26.54 against 26.49 Wh). A block bootstrap gives a 95% interval of -0.20 to 0.21 Wh for the difference. One test window of 28 days cannot show which rule is better in general.

How the presentation handles it: slide 11 says that repeating the last Appliances reading scores 0.873, almost the same as smoothing. It does not rank the two rules.

## 6. Licence of the Melbourne data

Kaggle lists the licence of the Melbourne data set as "Other (specified in description)", and the description is empty (checked on 25 December 2026). The sources do not say on which terms the readings may be shared again. The Appliances data set has a clear licence, CC BY 4.0.

How the repository handles it: `assets/data/series.js` and the README credit both data sets, link the licence of the Appliances data, and say that no terms are given for the Melbourne data.
