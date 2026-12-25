(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const NBSP = "\u00a0";

  const COLORS = {
    ink: "#1d1d1f",
    secondary: "#515154",
    muted: "#6e6e73",
    axis: "#86868b",
    rule: "#d2d2d7",
    grid: "#e5e5ea",
    mel: "#0066cc",
    melTrain: "#8bb8e8",
    app: "#bf4800",
    appTrain: "#e6a57a",
    appFill: "rgba(191, 72, 0, 0.14)",
    forecast: "#1d1d1f",
    cover: "#f5f5f7"
  };

  // Five-stop single-hue orange ramp (10 Wh to 1,080 Wh)
  const HEAT_STOPS = [
    { v: 10, rgb: [242, 200, 168] },
    { v: 60, rgb: [232, 160, 106] },
    { v: 175, rgb: [217, 112, 40] },
    { v: 450, rgb: [191, 72, 0] },
    { v: 1080, rgb: [120, 41, 0] }
  ];

  function heatColor(wh) {
    if (wh <= HEAT_STOPS[0].v) {
      const c = HEAT_STOPS[0].rgb;
      return `rgb(${c[0]},${c[1]},${c[2]})`;
    }
    for (let i = 1; i < HEAT_STOPS.length; i++) {
      const a = HEAT_STOPS[i - 1];
      const b = HEAT_STOPS[i];
      if (wh <= b.v) {
        const t = (wh - a.v) / (b.v - a.v);
        const r = Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t);
        const g = Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t);
        const bl = Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t);
        return `rgb(${r},${g},${bl})`;
      }
    }
    const last = HEAT_STOPS[HEAT_STOPS.length - 1].rgb;
    return `rgb(${last[0]},${last[1]},${last[2]})`;
  }

  function roundHalfUp(value, places) {
    const factor = Math.pow(10, places);
    const sign = value < 0 ? -1 : 1;
    const abs = Math.abs(value);
    const scaled = Math.floor(abs * factor + 0.5 + 1e-11);
    const fixed = (scaled / factor).toFixed(places);
    const parts = fixed.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const text = parts.join(".");
    return sign < 0 && scaled !== 0 ? "-" + text : text;
  }

  function quantile(sorted, p) {
    const n = sorted.length;
    const h = (n - 1) * p;
    const lo = Math.floor(h);
    const hi = Math.min(lo + 1, n - 1);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (h - lo);
  }

  function mean(arr) {
    let s = 0;
    for (let i = 0; i < arr.length; i++) s += arr[i];
    return s / arr.length;
  }

  function runSES(alpha, startLevel, inputs) {
    const out = new Array(inputs.length);
    let level = startLevel;
    for (let i = 0; i < inputs.length; i++) {
      out[i] = level;
      level = alpha * inputs[i] + (1 - alpha) * level;
    }
    return out;
  }

  function parseIsoDateUTC(iso) {
    const parts = iso.split("-").map(Number);
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
  }

  function parseIsoDateTimeUTC(iso) {
    const [d, t] = iso.split("T");
    const dp = d.split("-").map(Number);
    const tp = t.split(":").map(Number);
    return Date.UTC(dp[0], dp[1] - 1, dp[2], tp[0], tp[1]);
  }

  function dayOfYearUTC(ms) {
    const d = new Date(ms);
    const startOfYear = Date.UTC(d.getUTCFullYear(), 0, 1);
    return Math.floor((ms - startOfYear) / (86400 * 1000)); // 0..365
  }

  function computeModel(SERIES) {
    const mel = SERIES.melbourne;
    const app = SERIES.appliances;
    const DAY_MS = 86400 * 1000;
    const STEP_MS = 600 * 1000;

    // --- Melbourne ---
    const melStartMs = parseIsoDateUTC(mel.start);
    const melSplit = mel.split;
    const melLen = mel.tenths.length;
    const melActual = new Array(melLen);
    const melInputs = new Array(melLen);
    const melVerified = [];
    const melFilled = [];
    const markedSet = new Set(mel.marked);

    for (let i = 0; i < melLen; i++) {
      const ms = melStartMs + i * DAY_MS;
      const d = new Date(ms);
      const t = mel.tenths[i];
      if (t !== null) {
        const val = t / 10;
        melActual[i] = val;
        melInputs[i] = val;
        melVerified.push({
          idx: i,
          ms,
          year: d.getUTCFullYear(),
          month: d.getUTCMonth(),
          day: d.getUTCDate(),
          doy: dayOfYearUTC(ms),
          value: val
        });
      } else {
        const fv = mel.fill[String(i)] / 10;
        melActual[i] = null;
        melInputs[i] = fv;
        melFilled.push({
          idx: i,
          ms,
          year: d.getUTCFullYear(),
          month: d.getUTCMonth(),
          day: d.getUTCDate(),
          doy: dayOfYearUTC(ms),
          value: fv,
          marked: markedSet.has(i)
        });
      }
    }

    const melValsSorted = melVerified.map((d) => d.value).sort((a, b) => a - b);
    const melQ1 = quantile(melValsSorted, 0.25);
    const melMedian = quantile(melValsSorted, 0.5);
    const melQ3 = quantile(melValsSorted, 0.75);
    const melFence = melQ3 + 1.5 * (melQ3 - melQ1);
    const melWarm = melVerified.filter((d) => d.value > melFence);
    const melMean = mean(melValsSorted);
    let melMaxPt = melVerified[0];
    for (let i = 1; i < melVerified.length; i++) {
      if (melVerified[i].value > melMaxPt.value) melMaxPt = melVerified[i];
    }

    const melTestInputs = melInputs.slice(melSplit);
    const melTestActual = melActual.slice(melSplit);
    const melTestForecast = runSES(mel.alpha, mel.level, melTestInputs);
    const melTestErr = melTestActual.map((a, i) => a - melTestForecast[i]);

    const melQPairs = [];
    for (let i = 1; i < melSplit; i++) {
      if (melActual[i] !== null && melActual[i - 1] !== null) {
        melQPairs.push(Math.abs(melActual[i] - melActual[i - 1]));
      }
    }
    const melQ = mean(melQPairs);
    const melMae = mean(melTestErr.map((e) => Math.abs(e)));
    const melRmse = Math.sqrt(mean(melTestErr.map((e) => e * e)));
    const melMase = melMae / melQ;

    const melPrevErr = [];
    for (let i = melSplit; i < melLen; i++) {
      melPrevErr.push(melActual[i] - melInputs[i - 1]);
    }
    const melPrevMae = mean(melPrevErr.map((e) => Math.abs(e)));
    const melPrevMase = melPrevMae / melQ;

    const melErr1989 = [];
    const melErr1990 = [];
    for (let k = 0; k < melTestErr.length; k++) {
      const yr = new Date(melStartMs + (melSplit + k) * DAY_MS).getUTCFullYear();
      if (yr === 1989) melErr1989.push(Math.abs(melTestErr[k]));
      else if (yr === 1990) melErr1990.push(Math.abs(melTestErr[k]));
    }
    const melMase1989 = mean(melErr1989) / melQ;
    const melMase1990 = mean(melErr1990) / melQ;

    const melWeights = [];
    for (let j = 0; j < 6; j++) {
      melWeights.push(mel.alpha * Math.pow(1 - mel.alpha, j) * 100);
    }

    const febMedian = mel.monthly.median[1];
    const julMedian = mel.monthly.median[6];

    // Dec 1 1988 to Feb 28 1989 window (Slide 7)
    const dec1Idx = Math.round((Date.UTC(1988, 11, 1) - melStartMs) / DAY_MS);
    const feb28Idx = Math.round((Date.UTC(1989, 1, 28) - melStartMs) / DAY_MS);
    const melZoom = [];
    for (let i = dec1Idx; i <= feb28Idx; i++) {
      const isTest = i >= melSplit;
      melZoom.push({
        idx: i,
        ms: melStartMs + i * DAY_MS,
        isTest,
        actual: melActual[i],
        forecast: isTest ? melTestForecast[i - melSplit] : null
      });
    }

    // --- Appliances ---
    const appStartMs = parseIsoDateTimeUTC(app.start);
    const appSplit = app.split;
    const appLen = app.tens.length;
    const appActual = new Array(appLen);
    let appMaxVal = -Infinity;
    let appMaxIdx = 0;
    for (let i = 0; i < appLen; i++) {
      const v = app.tens[i] * 10;
      appActual[i] = v;
      if (v > appMaxVal) {
        appMaxVal = v;
        appMaxIdx = i;
      }
    }

    const appSorted = appActual.slice().sort((a, b) => a - b);
    const appQ1 = quantile(appSorted, 0.25);
    const appMedian = quantile(appSorted, 0.5);
    const appQ3 = quantile(appSorted, 0.75);
    const appFence = appQ3 + 1.5 * (appQ3 - appQ1);
    let appHighKept = 0;
    for (let i = 0; i < appLen; i++) {
      if (appActual[i] > appFence) appHighKept++;
    }
    const appMean = mean(appActual);

    const firstSlotOffset = 17 * 6; // 17:00 = slot 102
    const slotsPerDay = 144;
    const totalGridDays = Math.floor((firstSlotOffset + appLen - 1) / slotsPerDay) + 1;
    const appFirstDay = slotsPerDay - firstSlotOffset;
    const appLastDay = ((firstSlotOffset + appLen - 1) % slotsPerDay) + 1;

    const appTestActual = appActual.slice(appSplit);
    const appTestForecast = runSES(app.alpha, app.level, appTestActual);
    const appTestErr = appTestActual.map((a, i) => a - appTestForecast[i]);

    const appQPairs = [];
    for (let i = 1; i < appSplit; i++) {
      appQPairs.push(Math.abs(appActual[i] - appActual[i - 1]));
    }
    const appQ = mean(appQPairs);
    const appMae = mean(appTestErr.map((e) => Math.abs(e)));
    const appRmse = Math.sqrt(mean(appTestErr.map((e) => e * e)));
    const appMase = appMae / appQ;

    const appPrevErr = [];
    for (let i = appSplit; i < appLen; i++) {
      appPrevErr.push(appActual[i] - appActual[i - 1]);
    }
    const appPrevMase = mean(appPrevErr.map((e) => Math.abs(e))) / appQ;

    let appTestMax = -Infinity;
    let appTestMaxIdx = appSplit;
    for (let i = appSplit; i < appLen; i++) {
      if (appActual[i] > appTestMax) {
        appTestMax = appActual[i];
        appTestMaxIdx = i;
      }
    }

    const testDatesSet = new Set();
    for (let i = appSplit; i < appLen; i++) {
      const d = new Date(appStartMs + i * STEP_MS);
      testDatesSet.add(`${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`);
    }
    const appTestDates = testDatesSet.size;

    const appWeights = [];
    for (let j = 0; j < 4; j++) {
      appWeights.push(app.alpha * Math.pow(1 - app.alpha, j) * 100);
    }

    const weekBuckets = [[], [], [], []];
    for (let k = 0; k < appTestErr.length; k++) {
      const w = Math.floor((k * STEP_MS) / (7 * DAY_MS));
      if (w >= 0 && w < 4) weekBuckets[w].push(Math.abs(appTestErr[k]));
    }
    const appMaseWeeks = weekBuckets.map((b) => mean(b) / appQ);

    // Peak window: 26 May 2016 15:20 to 18:10 (18 points)
    const peakStartMs = Date.UTC(2016, 4, 26, 15, 20);
    const peakEndMs = Date.UTC(2016, 4, 26, 18, 10);
    const peakStartIdx = Math.round((peakStartMs - appStartMs) / STEP_MS);
    const peakEndIdx = Math.round((peakEndMs - appStartMs) / STEP_MS);
    const peakWindow = [];
    for (let i = peakStartIdx; i <= peakEndIdx; i++) {
      const d = new Date(appStartMs + i * STEP_MS);
      const hh = String(d.getUTCHours()).padStart(2, "0");
      const mm = String(d.getUTCMinutes()).padStart(2, "0");
      const k = i - appSplit;
      peakWindow.push({
        idx: i,
        time: `${hh}:${mm}`,
        actual: appTestActual[k],
        forecast: appTestForecast[k],
        error: appTestErr[k]
      });
    }

    const jumpSize = 100;
    const riseErrs = [];
    const fallErrs = [];
    for (let k = 1; k < appTestActual.length; k++) {
      const diff = appTestActual[k] - appTestActual[k - 1];
      if (diff >= jumpSize) riseErrs.push(appTestErr[k]);
      else if (diff <= -jumpSize) fallErrs.push(appTestErr[k]);
    }
    const riseMiss = Math.abs(mean(riseErrs));
    const fallMiss = Math.abs(mean(fallErrs));

    let totalSq = 0;
    let highSq = 0;
    let highCount = 0;
    for (let k = 0; k < appTestActual.length; k++) {
      const sq = appTestErr[k] * appTestErr[k];
      totalSq += sq;
      if (appTestActual[k] > appFence) {
        highCount++;
        highSq += sq;
      }
    }
    const highShare = (100 * highCount) / appTestActual.length;
    const highSqShare = (100 * highSq) / totalSq;

    const p1630 = peakWindow.find((p) => p.time === "16:30");
    const p1640 = peakWindow.find((p) => p.time === "16:40");
    const p1650 = peakWindow.find((p) => p.time === "16:50");

    const facts = {
      mel_verified: roundHalfUp(melVerified.length, 0),
      mel_mean: roundHalfUp(melMean, 2),
      mel_median: roundHalfUp(melMedian, 1),
      mel_max: roundHalfUp(melMaxPt.value, 1),
      mel_high_kept: roundHalfUp(melWarm.length, 0),
      feb_median: roundHalfUp(febMedian, 2),
      jul_median: roundHalfUp(julMedian, 2),
      feb_jul_diff: roundHalfUp(febMedian - julMedian, 2),
      app_readings: roundHalfUp(appLen, 0),
      app_missing: "0",
      app_duplicates: "0",
      slots_per_day: roundHalfUp(slotsPerDay, 0),
      step_ratio: roundHalfUp(slotsPerDay, 0),
      app_first_day: roundHalfUp(appFirstDay, 0),
      app_last_day: roundHalfUp(appLastDay, 0),
      app_fence: roundHalfUp(appFence, 0),
      app_high_kept: roundHalfUp(appHighKept, 0),
      app_mean: roundHalfUp(appMean, 2),
      app_median: roundHalfUp(appMedian, 0),
      app_max: roundHalfUp(appMaxVal, 0),
      h00_median: roundHalfUp(app.hourly.median[0], 0),
      h18_median: roundHalfUp(app.hourly.median[18], 0),
      h18_q1: roundHalfUp(app.hourly.q1[18], 0),
      h18_q3: roundHalfUp(app.hourly.q3[18], 0),
      mel_alpha: roundHalfUp(mel.alpha, 3),
      app_alpha: roundHalfUp(app.alpha, 3),
      app_one_minus_alpha: roundHalfUp(1 - app.alpha, 3),
      mel_w0: roundHalfUp(melWeights[0], 1),
      mel_w1: roundHalfUp(melWeights[1], 1),
      mel_w2: roundHalfUp(melWeights[2], 1),
      mel_w3: roundHalfUp(melWeights[3], 1),
      mel_w4: roundHalfUp(melWeights[4], 1),
      mel_w5: roundHalfUp(melWeights[5], 1),
      app_w0: roundHalfUp(appWeights[0], 1),
      app_w1: roundHalfUp(appWeights[1], 1),
      app_w2: roundHalfUp(appWeights[2], 1),
      app_w3: roundHalfUp(appWeights[3], 1),
      mel_six_day_weight: roundHalfUp(melWeights.reduce((a, b) => a + b, 0), 0),
      app_two_reading_weight: roundHalfUp(appWeights[0] + appWeights[1], 0),
      mel_train_days: roundHalfUp(melSplit, 0),
      mel_test_days: roundHalfUp(melLen - melSplit, 0),
      app_train_n: roundHalfUp(appSplit, 0),
      app_test_n: roundHalfUp(appLen - appSplit, 0),
      app_test_dates: roundHalfUp(appTestDates, 0),
      app_test_max: roundHalfUp(appTestMax, 0),
      step_forecast_1: roundHalfUp(appTestForecast[0], 2),
      step_forecast_2: roundHalfUp(appTestForecast[1], 2),
      step_forecast_3: roundHalfUp(appTestForecast[2], 2),
      step_actual_1: roundHalfUp(appTestActual[0], 0),
      step_actual_2: roundHalfUp(appTestActual[1], 0),
      step_actual_3: roundHalfUp(appTestActual[2], 0),
      mel_mae: roundHalfUp(melMae, 2),
      mel_rmse: roundHalfUp(melRmse, 2),
      mel_q: roundHalfUp(melQ, 2),
      mel_mase: roundHalfUp(melMase, 3),
      mel_mae_4: roundHalfUp(melMae, 4),
      mel_q_4: roundHalfUp(melQ, 4),
      mel_prev_mae: roundHalfUp(melPrevMae, 2),
      mel_prev_mase: roundHalfUp(melPrevMase, 3),
      app_mae: roundHalfUp(appMae, 2),
      app_rmse: roundHalfUp(appRmse, 2),
      app_mase: roundHalfUp(appMase, 3),
      app_prev_mase: roundHalfUp(appPrevMase, 3),
      mase_gap: roundHalfUp(appMase - melMase, 2),
      mel_mase_1989: roundHalfUp(melMase1989, 3),
      mel_mase_1990: roundHalfUp(melMase1990, 3),
      app_mase_w1: roundHalfUp(appMaseWeeks[0], 3),
      app_mase_w2: roundHalfUp(appMaseWeeks[1], 3),
      app_mase_w3: roundHalfUp(appMaseWeeks[2], 3),
      app_mase_w4: roundHalfUp(appMaseWeeks[3], 3),
      peak_miss_1: roundHalfUp(Math.abs(p1630.error), 0),
      peak_miss_2: roundHalfUp(Math.abs(p1640.error), 0),
      peak_miss_3: roundHalfUp(Math.abs(p1650.error), 0),
      jump_size: roundHalfUp(jumpSize, 0),
      rise_miss: roundHalfUp(riseMiss, 0),
      fall_miss: roundHalfUp(fallMiss, 0),
      high_share: roundHalfUp(highShare, 1),
      high_sq_share: roundHalfUp(highSqShare, 1)
    };

    return {
      melbourne: {
        startMs: melStartMs,
        split: melSplit,
        len: melLen,
        alpha: mel.alpha,
        level: mel.level,
        actual: melActual,
        inputs: melInputs,
        verified: melVerified,
        filled: melFilled,
        warm: melWarm,
        fence: melFence,
        mean: melMean,
        median: melMedian,
        maxPt: melMaxPt,
        monthly: mel.monthly,
        weights: melWeights,
        testForecast: melTestForecast,
        testActual: melTestActual,
        mae: melMae,
        rmse: melRmse,
        q: melQ,
        mase: melMase,
        prevMae: melPrevMae,
        prevMase: melPrevMase,
        mase1989: melMase1989,
        mase1990: melMase1990,
        zoomDecFeb: melZoom,
        dec1Idx,
        feb28Idx
      },
      appliances: {
        startMs: appStartMs,
        stepMs: STEP_MS,
        split: appSplit,
        len: appLen,
        alpha: app.alpha,
        level: app.level,
        actual: appActual,
        maxVal: appMaxVal,
        maxIdx: appMaxIdx,
        maxDay: Math.floor((firstSlotOffset + appMaxIdx) / slotsPerDay),
        maxSlot: (firstSlotOffset + appMaxIdx) % slotsPerDay,
        firstSlotOffset,
        slotsPerDay,
        totalGridDays,
        firstDayCount: appFirstDay,
        lastDayCount: appLastDay,
        fence: appFence,
        hourly: app.hourly,
        weights: appWeights,
        testActual: appTestActual,
        testForecast: appTestForecast,
        testErr: appTestErr,
        testMax: appTestMax,
        testMaxIdx: appTestMaxIdx,
        mae: appMae,
        rmse: appRmse,
        q: appQ,
        mase: appMase,
        prevMase: appPrevMase,
        maseWeeks: appMaseWeeks,
        peakWindow,
        riseMiss,
        fallMiss,
        highShare,
        highSqShare
      },
      facts
    };
  }

  function svgEl(tag, attrs, content) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) el.setAttribute(k, String(v));
      }
    }
    if (typeof content === "string") {
      el.textContent = content;
    } else if (Array.isArray(content)) {
      content.forEach((child) => {
        if (typeof child === "string") {
          el.appendChild(document.createTextNode(child));
        } else if (child) {
          el.appendChild(child);
        }
      });
    }
    return el;
  }

  function factSpan(key, value) {
    return svgEl("tspan", { "data-fact": key }, value);
  }

  function linearScale(d0, d1, r0, r1) {
    const span = d1 - d0 || 1;
    return (v) => r0 + ((v - d0) / span) * (r1 - r0);
  }

  function easeDecel(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function sizeCanvas(canvas, cssW, cssH, scale, dpr) {
    const factor = Math.max(1, (dpr || 1) * (scale || 1));
    const pw = Math.max(1, Math.round(cssW * factor));
    const ph = Math.max(1, Math.round(cssH * factor));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(pw / cssW, 0, 0, ph / cssH, 0, 0);
    return ctx;
  }

  // Min-max downsampling per pixel bucket so every peak survives intact
  function minMaxSegments(values, x0, x1, yScale, buckets) {
    const n = values.length;
    const width = x1 - x0;
    const numBuckets = Math.max(1, Math.round(buckets || width));
    const segments = [];
    let current = [];

    if (n <= numBuckets * 2) {
      for (let i = 0; i < n; i++) {
        const v = values[i];
        if (v === null || v === undefined) {
          if (current.length) {
            segments.push(current);
            current = [];
          }
          continue;
        }
        const x = x0 + (n === 1 ? 0 : (i / (n - 1)) * width);
        current.push([x, yScale(v)]);
      }
      if (current.length) segments.push(current);
      return segments;
    }

    for (let b = 0; b < numBuckets; b++) {
      const i0 = Math.floor((b / numBuckets) * n);
      const i1 = Math.max(i0 + 1, Math.floor(((b + 1) / numBuckets) * n));
      let lo = Infinity;
      let hi = -Infinity;
      let loIdx = -1;
      let hiIdx = -1;
      for (let i = i0; i < i1 && i < n; i++) {
        const v = values[i];
        if (v === null || v === undefined) continue;
        if (v < lo) { lo = v; loIdx = i; }
        if (v > hi) { hi = v; hiIdx = i; }
      }
      if (loIdx === -1) {
        if (current.length) {
          segments.push(current);
          current = [];
        }
        continue;
      }
      const x = x0 + ((b + 0.5) / numBuckets) * width;
      if (loIdx <= hiIdx) {
        current.push([x, yScale(lo)]);
        if (hi !== lo) current.push([x, yScale(hi)]);
      } else {
        current.push([x, yScale(hi)]);
        if (hi !== lo) current.push([x, yScale(lo)]);
      }
    }
    if (current.length) segments.push(current);
    return segments;
  }

  function segmentsToPath(segments) {
    let d = "";
    for (let s = 0; s < segments.length; s++) {
      const pts = segments[s];
      for (let i = 0; i < pts.length; i++) {
        d += (i === 0 ? "M" : "L") + pts[i][0].toFixed(1) + "," + pts[i][1].toFixed(1);
      }
    }
    return d;
  }

  function drawHorizontalGrid(g, opts) {
    const { x0, x1, yScale, ticks, unit, unitY, formatTick } = opts;
    const fmt = formatTick || ((v) => String(v));
    if (unit) {
      g.appendChild(
        svgEl("text", {
          x: x0 - 16,
          y: unitY !== undefined ? unitY : yScale(ticks[ticks.length - 1]) - 36,
          "text-anchor": "end",
          fill: COLORS.muted,
          "font-size": 26,
          "font-weight": 400
        }, unit)
      );
    }
    ticks.forEach((t, idx) => {
      const y = yScale(t);
      const isBase = idx === 0;
      g.appendChild(
        svgEl("line", {
          x1: x0,
          y1: y,
          x2: x1,
          y2: y,
          stroke: isBase ? COLORS.axis : COLORS.grid,
          "stroke-width": isBase ? 1.5 : 1
        })
      );
      g.appendChild(
        svgEl("text", {
          x: x0 - 16,
          y: y + 9,
          "text-anchor": "end",
          fill: COLORS.muted,
          "font-size": 26,
          "font-weight": 400
        }, fmt(t))
      );
    });
  }

  function drawXAxisTicks(g, opts) {
    const { y, ticks, labelOffset } = opts;
    const dy = labelOffset !== undefined ? labelOffset : 36;
    ticks.forEach((t) => {
      g.appendChild(
        svgEl("line", {
          x1: t.x,
          y1: y,
          x2: t.x,
          y2: y + 7,
          stroke: COLORS.axis,
          "stroke-width": 1.5
        })
      );
      g.appendChild(
        svgEl("text", {
          x: t.x,
          y: y + dy,
          "text-anchor": t.anchor || "middle",
          fill: t.color || COLORS.muted,
          "font-size": 26,
          "font-weight": t.weight || 400
        }, t.label)
      );
    });
  }

  function createAnimator() {
    let active = [];

    function finish() {
      const list = active;
      active = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (item.rafId !== null) cancelAnimationFrame(item.rafId);
        if (!item.done) {
          item.done = true;
          item.onFrame(1);
          if (item.onDone) item.onDone();
        }
      }
    }

    function run(durationMs, onFrame, onDone, animate, delayMs) {
      const delay = delayMs || 0;
      if (!animate || durationMs <= 0) {
        onFrame(1);
        if (onDone) onDone();
        return;
      }
      const item = { rafId: null, done: false, onFrame, onDone };
      active.push(item);
      const t0 = performance.now() + delay;

      function tick(now) {
        if (item.done) return;
        if (now < t0) {
          item.rafId = requestAnimationFrame(tick);
          return;
        }
        const raw = Math.min(1, (now - t0) / durationMs);
        onFrame(raw);
        if (raw >= 1) {
          item.done = true;
          item.rafId = null;
          if (onDone) onDone();
        } else {
          item.rafId = requestAnimationFrame(tick);
        }
      }

      if (delay <= 0) {
        onFrame(0);
      }
      item.rafId = requestAnimationFrame(tick);
    }

    return { run, finish };
  }

  window.CHARTS = {
    COLORS,
    NBSP,
    heatColor,
    roundHalfUp,
    computeModel,
    svgEl,
    factSpan,
    linearScale,
    easeDecel,
    sizeCanvas,
    minMaxSegments,
    segmentsToPath,
    drawHorizontalGrid,
    drawXAxisTicks,
    createAnimator
  };
})();
