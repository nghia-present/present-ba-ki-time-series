(function () {
  "use strict";

  const C = window.CHARTS;
  const { COLORS, NBSP, svgEl, factSpan, linearScale, easeDecel, sizeCanvas, createAnimator } = C;
  const DAY_MS = 86400 * 1000;

  // ==================== SLIDE 1: TITLE DUAL HORIZON ====================
  function createSlide1(model) {
    const svg = document.getElementById("s1-svg");
    const mel = model.melbourne;
    const app = model.appliances;
    const anim = createAnimator();

    const W = 1720;
    const defs = svgEl("defs");
    const clipRect = svgEl("rect", { x: 0, y: 0, width: 0, height: 540 });
    defs.appendChild(svgEl("clipPath", { id: "s1-clip" }, [clipRect]));
    svg.appendChild(defs);

    const idx1987 = Math.round((Date.UTC(1987, 0, 1) - mel.startMs) / DAY_MS);
    const mel4yr = mel.inputs.slice(idx1987);
    const melY = linearScale(0, 26.5, 234, 54);
    const melSegs = C.minMaxSegments(mel4yr, 0, W, melY, 860);

    svg.appendChild(svgEl("text", {
      x: 0,
      y: 30,
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 500
    }, "Daily minimum temperature"));
    svg.appendChild(svgEl("line", { x1: 0, y1: 256, x2: W, y2: 256, stroke: COLORS.grid, "stroke-width": 1 }));

    const appY = linearScale(0, 860, 514, 336);
    const appSegs = C.minMaxSegments(app.testActual, 0, W, appY, 860);

    svg.appendChild(svgEl("text", {
      x: 0,
      y: 312,
      fill: COLORS.app,
      "font-size": 28,
      "font-weight": 500
    }, "Appliance energy every ten minutes"));
    svg.appendChild(svgEl("line", { x1: 0, y1: 534, x2: W, y2: 534, stroke: COLORS.grid, "stroke-width": 1 }));

    const traceG = svgEl("g", { "clip-path": "url(#s1-clip)" });
    traceG.appendChild(svgEl("path", {
      d: C.segmentsToPath(melSegs),
      fill: "none",
      stroke: COLORS.mel,
      "stroke-width": 2.4,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    traceG.appendChild(svgEl("path", {
      d: C.segmentsToPath(appSegs),
      fill: "none",
      stroke: COLORS.app,
      "stroke-width": 2.0,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    svg.appendChild(traceG);

    function render(_step, opts) {
      anim.finish();
      anim.run(
        2000,
        (t) => clipRect.setAttribute("width", String(W * t)),
        null,
        opts.animate
      );
    }

    return { render, finish: () => anim.finish() };
  }

  // ==================== SLIDE 2: MELBOURNE 10-YEAR LINE ====================
  function createSlide2(model) {
    const gridSvg = document.getElementById("s2-grid-svg");
    const svg = document.getElementById("s2-svg");
    const canvas = document.getElementById("s2-canvas");
    const mel = model.melbourne;
    const F = model.facts;
    const anim = createAnimator();

    const W = 1720;
    const H = 620;
    const padL = 86;
    const padR = 204;
    const padT = 52;
    const padB = 58;
    const x0 = padL;
    const x1 = W - padR;
    const y0 = padT;
    const y1 = H - padB;
    const plotW = x1 - x0;

    const xScale = linearScale(0, mel.len - 1, x0, x1);
    const yScale = linearScale(0, 30, y1, y0);

    const pts = new Array(mel.len);
    for (let i = 0; i < mel.len; i++) {
      pts[i] = mel.actual[i] === null ? null : [xScale(i), yScale(mel.actual[i])];
    }

    // Gridlines and axes live strictly below the canvas data layer
    const axesG = svgEl("g", { class: "s2-axes" });
    C.drawHorizontalGrid(axesG, {
      x0,
      x1,
      yScale,
      ticks: [0, 10, 20, 30],
      unit: "°C",
      unitY: y0 - 26
    });

    const yearTicks = [];
    for (let yr = 1981; yr <= 1990; yr++) {
      const idx = Math.round((Date.UTC(yr, 0, 1) - mel.startMs) / DAY_MS);
      yearTicks.push({ x: xScale(idx), label: String(yr), anchor: "middle" });
    }
    C.drawXAxisTicks(axesG, { y: y1, ticks: yearTicks, labelOffset: 38 });
    gridSvg.appendChild(axesG);

    // Annotations and mean line live above the canvas data layer
    const overlayG = svgEl("g", { class: "s2-overlay", opacity: "0" });
    const meanY = yScale(mel.mean);
    overlayG.appendChild(svgEl("line", {
      x1: x0,
      y1: meanY,
      x2: x1,
      y2: meanY,
      stroke: COLORS.ink,
      "stroke-width": 2,
      "stroke-dasharray": "7 6"
    }));
    overlayG.appendChild(svgEl("text", {
      x: x1 + 14,
      y: meanY + 9,
      "text-anchor": "start",
      fill: COLORS.ink,
      "font-size": 26,
      "font-weight": 600
    }, ["Mean ", factSpan("mel_mean", F.mel_mean), NBSP + "°C"]));

    const maxX = xScale(mel.maxPt.idx);
    const maxY = yScale(mel.maxPt.value);
    overlayG.appendChild(svgEl("circle", {
      cx: maxX,
      cy: maxY,
      r: 7,
      fill: COLORS.mel,
      stroke: "#ffffff",
      "stroke-width": 2.5
    }));
    overlayG.appendChild(svgEl("text", {
      x: maxX + 18,
      y: maxY + 8,
      "text-anchor": "start",
      fill: COLORS.mel,
      "font-size": 26,
      "font-weight": 600
    }, [factSpan("mel_max", F.mel_max), NBSP + "°C, 15 February 1982"]));
    svg.appendChild(overlayG);

    let currentProgress = 0;
    let lastScale = 1;
    let lastDpr = 1;

    function drawCanvas(progress) {
      const ctx = sizeCanvas(canvas, W, H, lastScale, lastDpr);
      ctx.clearRect(0, 0, W, H);
      if (progress <= 0) return;

      const clipX = x0 + plotW * progress;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 - 2, y0 - 6, clipX - x0 + 4, y1 - y0 + 12);
      ctx.clip();

      ctx.strokeStyle = COLORS.mel;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < mel.len; i++) {
        const p = pts[i];
        if (!p) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p[0], p[1]);
          started = true;
        } else {
          ctx.lineTo(p[0], p[1]);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    function render(step, opts) {
      anim.finish();
      lastScale = opts.scale;
      lastDpr = opts.dpr;

      if (step === 0) {
        currentProgress = 0;
        drawCanvas(0);
        overlayG.setAttribute("opacity", "0");
      } else if (step === 1) {
        overlayG.setAttribute("opacity", "0");
        anim.run(
          1200,
          (t) => {
            currentProgress = t;
            drawCanvas(t);
          },
          null,
          opts.animate
        );
      } else {
        currentProgress = 1;
        drawCanvas(1);
        anim.run(
          360,
          (t) => overlayG.setAttribute("opacity", String(easeDecel(t))),
          null,
          opts.animate
        );
      }
    }

    function resize(scale, dpr) {
      lastScale = scale;
      lastDpr = dpr;
      drawCanvas(currentProgress);
    }

    return { render, finish: () => anim.finish(), resize };
  }

  // ==================== SLIDE 3: MELBOURNE FOLDED CALENDAR YEAR ====================
  function createSlide3(model) {
    const gridSvg = document.getElementById("s3-grid-svg");
    const svg = document.getElementById("s3-svg");
    const canvas = document.getElementById("s3-canvas");
    const mel = model.melbourne;
    const F = model.facts;
    const anim = createAnimator();

    const W = 1136;
    const H = 740;
    const padL = 74;
    const padR = 24;
    const padT = 48;
    const padB = 60;
    const x0 = padL;
    const x1 = W - padR;
    const y0 = padT;
    const y1 = H - padB;

    const xScale = linearScale(0, 365, x0, x1);
    const yScale = linearScale(0, 30, y1, y0);

    const byYear = [];
    for (let yr = 1981; yr <= 1990; yr++) {
      byYear.push({
        year: yr,
        pts: mel.verified
          .filter((d) => d.year === yr)
          .map((d) => [xScale(d.doy), yScale(d.value)])
      });
    }

    // Gridlines and axes below the dot cloud canvas
    C.drawHorizontalGrid(gridSvg, {
      x0,
      x1,
      yScale,
      ticks: [0, 10, 20, 30],
      unit: "°C",
      unitY: y0 - 22
    });

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthMidDoy = [15, 45, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349];
    C.drawXAxisTicks(gridSvg, {
      y: y1,
      ticks: monthNames.map((m, i) => ({ x: xScale(monthMidDoy[i]), label: m, anchor: "middle" })),
      labelOffset: 38
    });

    // Current year display during Build 0 entry, settling on "1981 to 1990"
    const yearLabel = svgEl("text", {
      x: x1,
      y: y0 - 22,
      "text-anchor": "end",
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 600
    }, "1981 to 1990");
    svg.appendChild(yearLabel);

    // Build 1: Five hollow rings at filled dates
    const filledG = svgEl("g", { opacity: "0" });
    mel.filled.forEach((f) => {
      filledG.appendChild(svgEl("circle", {
        cx: xScale(f.doy),
        cy: yScale(f.value),
        r: 7.5,
        fill: "#ffffff",
        stroke: COLORS.ink,
        "stroke-width": 2.8
      }));
    });

    const jul14 = mel.filled.find((f) => f.month === 6 && f.day === 14);
    const dec31Lo = mel.filled
      .filter((f) => f.month === 11)
      .sort((a, b) => a.value - b.value)[0];
    const fillLabelX = xScale(300);
    const fillLabelY = yScale(2.0);
    filledG.appendChild(svgEl("line", {
      x1: xScale(jul14.doy) + 9,
      y1: yScale(jul14.value) - 2,
      x2: fillLabelX - 160,
      y2: fillLabelY - 6,
      stroke: COLORS.axis,
      "stroke-width": 1.4
    }));
    filledG.appendChild(svgEl("line", {
      x1: xScale(dec31Lo.doy) - 3,
      y1: yScale(dec31Lo.value) + 9,
      x2: fillLabelX + 128,
      y2: fillLabelY - 22,
      stroke: COLORS.axis,
      "stroke-width": 1.4
    }));
    filledG.appendChild(svgEl("text", {
      x: fillLabelX,
      y: fillLabelY,
      "text-anchor": "middle",
      fill: COLORS.ink,
      "font-size": 26,
      "font-weight": 500
    }, "Filled value, never scored"));
    svg.appendChild(filledG);

    // Build 2: 13 warm readings turn solid blue
    const warmG = svgEl("g", { opacity: "0" });
    mel.warm.forEach((pt) => {
      warmG.appendChild(svgEl("circle", {
        cx: xScale(pt.doy),
        cy: yScale(pt.value),
        r: 5.5,
        fill: COLORS.mel,
        stroke: "#ffffff",
        "stroke-width": 1.8
      }));
    });
    svg.appendChild(warmG);

    // Build 3: Monthly median line + Feb/Jul labels + 8.05 C bracket
    const defs = svgEl("defs");
    const medClipRect = svgEl("rect", { x: x0 - 10, y: y0, width: 0, height: y1 - y0 });
    defs.appendChild(svgEl("clipPath", { id: "s3-med-clip" }, [medClipRect]));
    svg.appendChild(defs);

    const medPath = mel.monthly.median
      .map((v, i) => `${i === 0 ? "M" : "L"}${xScale(monthMidDoy[i]).toFixed(1)},${yScale(v).toFixed(1)}`)
      .join("");

    const medLineG = svgEl("g", { "clip-path": "url(#s3-med-clip)" });
    medLineG.appendChild(svgEl("path", {
      d: medPath,
      fill: "none",
      stroke: "#ffffff",
      "stroke-width": 8,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
      opacity: 0.85
    }));
    medLineG.appendChild(svgEl("path", {
      d: medPath,
      fill: "none",
      stroke: COLORS.mel,
      "stroke-width": 4.2,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    svg.appendChild(medLineG);

    const medNotesG = svgEl("g", { opacity: "0" });
    const febX = xScale(monthMidDoy[1]);
    const febY = yScale(mel.monthly.median[1]);
    const julX = xScale(monthMidDoy[6]);
    const julY = yScale(mel.monthly.median[6]);

    medNotesG.appendChild(svgEl("circle", { cx: febX, cy: febY, r: 6.5, fill: COLORS.mel, stroke: "#ffffff", "stroke-width": 2 }));
    medNotesG.appendChild(svgEl("circle", { cx: julX, cy: julY, r: 6.5, fill: COLORS.mel, stroke: "#ffffff", "stroke-width": 2 }));

    medNotesG.appendChild(svgEl("line", {
      x1: febX + 8,
      y1: febY,
      x2: julX + 14,
      y2: febY,
      stroke: COLORS.mel,
      "stroke-width": 1.6,
      "stroke-dasharray": "6 5"
    }));
    medNotesG.appendChild(svgEl("path", {
      d: `M${julX + 6},${febY} L${julX + 16},${febY} L${julX + 16},${julY} L${julX + 6},${julY}`,
      fill: "none",
      stroke: COLORS.ink,
      "stroke-width": 2.2
    }));
    medNotesG.appendChild(svgEl("text", {
      x: julX - 8,
      y: febY - 16,
      "text-anchor": "end",
      fill: COLORS.mel,
      "font-size": 26,
      "font-weight": 600
    }, ["February ", factSpan("feb_median", F.feb_median), NBSP + "°C"]));
    medNotesG.appendChild(svgEl("text", {
      x: julX + 26,
      y: febY + 34,
      "text-anchor": "start",
      fill: COLORS.ink,
      "font-size": 26,
      "font-weight": 600
    }, [factSpan("feb_jul_diff", F.feb_jul_diff), NBSP + "°C"]));

    // "July 7.00 C" placed close to the July dot, below the cloud, end-anchored left of the July rings
    const julLabelX = xScale(jul14.doy) - 26;
    const julLabelY = yScale(2.0);
    medNotesG.appendChild(svgEl("line", {
      x1: julX - 5,
      y1: julY + 7,
      x2: julLabelX - 4,
      y2: julLabelY - 22,
      stroke: COLORS.mel,
      "stroke-width": 1.5,
      opacity: 0.85
    }));
    medNotesG.appendChild(svgEl("text", {
      x: julLabelX,
      y: julLabelY,
      "text-anchor": "end",
      fill: COLORS.mel,
      "font-size": 26,
      "font-weight": 600
    }, ["July ", factSpan("jul_median", F.jul_median), NBSP + "°C"]));
    svg.appendChild(medNotesG);

    let shownYears = 10;
    let lastScale = 1;
    let lastDpr = 1;

    function drawDots(numYears) {
      const ctx = sizeCanvas(canvas, W, H, lastScale, lastDpr);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(0, 102, 204, 0.24)";
      const count = Math.max(0, Math.min(10, numYears));
      for (let y = 0; y < count; y++) {
        const pts = byYear[y].pts;
        for (let i = 0; i < pts.length; i++) {
          ctx.beginPath();
          ctx.arc(pts[i][0], pts[i][1], 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const fullMedW = x1 - x0 + 20;

    function render(step, opts) {
      anim.finish();
      lastScale = opts.scale;
      lastDpr = opts.dpr;

      if (step === 0) {
        filledG.setAttribute("opacity", "0");
        warmG.setAttribute("opacity", "0");
        medClipRect.setAttribute("width", "0");
        medNotesG.setAttribute("opacity", "0");

        if (!opts.animate) {
          shownYears = 10;
          drawDots(10);
          yearLabel.textContent = "1981 to 1990";
        } else {
          anim.run(
            1400,
            (t) => {
              const yrs = Math.max(1, Math.min(10, Math.ceil(t * 10)));
              shownYears = yrs;
              drawDots(yrs);
              yearLabel.textContent = t >= 1 ? "1981 to 1990" : String(1980 + yrs);
            },
            () => {
              shownYears = 10;
              drawDots(10);
              yearLabel.textContent = "1981 to 1990";
            },
            true
          );
        }
      } else if (step === 1) {
        shownYears = 10;
        drawDots(10);
        yearLabel.textContent = "1981 to 1990";
        warmG.setAttribute("opacity", "0");
        medClipRect.setAttribute("width", "0");
        medNotesG.setAttribute("opacity", "0");
        anim.run(320, (t) => filledG.setAttribute("opacity", String(easeDecel(t))), null, opts.animate);
      } else if (step === 2) {
        shownYears = 10;
        drawDots(10);
        yearLabel.textContent = "1981 to 1990";
        filledG.setAttribute("opacity", "1");
        medClipRect.setAttribute("width", "0");
        medNotesG.setAttribute("opacity", "0");
        anim.run(320, (t) => warmG.setAttribute("opacity", String(easeDecel(t))), null, opts.animate);
      } else {
        shownYears = 10;
        drawDots(10);
        yearLabel.textContent = "1981 to 1990";
        filledG.setAttribute("opacity", "1");
        warmG.setAttribute("opacity", "1");
        if (!opts.animate) {
          medClipRect.setAttribute("width", String(fullMedW));
          medNotesG.setAttribute("opacity", "1");
        } else {
          medClipRect.setAttribute("width", "0");
          medNotesG.setAttribute("opacity", "0");
          anim.run(700, (t) => medClipRect.setAttribute("width", String(fullMedW * t)), null, true, 0);
          anim.run(300, (t) => medNotesG.setAttribute("opacity", String(easeDecel(t))), null, true, 640);
        }
      }
    }

    function resize(scale, dpr) {
      lastScale = scale;
      lastDpr = dpr;
      drawDots(shownYears);
    }

    return { render, finish: () => anim.finish(), resize };
  }

  // ==================== SLIDE 4: APPLIANCES COMPLETENESS HEATMAP ====================
  function createSlide4(model) {
    const svg = document.getElementById("s4-svg");
    const legendSvg = document.getElementById("s4-legend-svg");
    const canvas = document.getElementById("s4-canvas");
    const counterEl = document.getElementById("s4-counter");
    const zerosEl = document.getElementById("s4-zeros");
    const app = model.appliances;
    const F = model.facts;
    const anim = createAnimator();

    const COLS = app.totalGridDays; // 138
    const ROWS = app.slotsPerDay;   // 144
    const CELL_W = 8;
    const CELL_H = 4;
    const GRID_W = COLS * CELL_W;   // 1104
    const GRID_H = ROWS * CELL_H;   // 576
    const OX = 92;
    const OY = 48;

    const colCells = new Array(COLS);
    const colCumCount = new Array(COLS);
    for (let c = 0; c < COLS; c++) colCells[c] = [];
    for (let i = 0; i < app.len; i++) {
      const totalSlot = app.firstSlotOffset + i;
      const col = Math.floor(totalSlot / ROWS);
      const row = totalSlot % ROWS;
      colCells[col].push({ row, color: C.heatColor(app.actual[i]) });
    }
    let running = 0;
    for (let c = 0; c < COLS; c++) {
      running += colCells[c].length;
      colCumCount[c] = running;
    }

    // Non-linear shade scale ramp with left (10 Wh), exact 50% midpoint (175 Wh), and right (1,080 Wh)
    const lDefs = svgEl("defs");
    const grad = svgEl("linearGradient", { id: "s4-ramp-grad", x1: "0%", y1: "0%", x2: "100%", y2: "0%" }, [
      svgEl("stop", { offset: "0%", "stop-color": "#f2c8a8" }),
      svgEl("stop", { offset: "25%", "stop-color": "#e8a06a" }),
      svgEl("stop", { offset: "50%", "stop-color": "#d97028" }),
      svgEl("stop", { offset: "75%", "stop-color": "#bf4800" }),
      svgEl("stop", { offset: "100%", "stop-color": "#782900" })
    ]);
    lDefs.appendChild(grad);
    legendSvg.appendChild(lDefs);
    legendSvg.appendChild(svgEl("rect", {
      x: 1,
      y: 1,
      width: 486,
      height: 20,
      fill: "url(#s4-ramp-grad)",
      stroke: COLORS.rule,
      "stroke-width": 1
    }));
    // Subtle tick at exact 50% midpoint for 175 Wh
    legendSvg.appendChild(svgEl("line", {
      x1: 244,
      y1: 21,
      x2: 244,
      y2: 27,
      stroke: COLORS.axis,
      "stroke-width": 1.2
    }));
    const minWh = Math.min(...app.actual);
    legendSvg.appendChild(svgEl("text", {
      x: 0,
      y: 54,
      "text-anchor": "start",
      fill: COLORS.muted,
      "font-size": 26
    }, `${C.roundHalfUp(minWh, 0)}${NBSP}Wh`));
    legendSvg.appendChild(svgEl("text", {
      x: 244,
      y: 54,
      "text-anchor": "middle",
      fill: COLORS.muted,
      "font-size": 26
    }, [factSpan("app_fence", F.app_fence), NBSP + "Wh"]));
    legendSvg.appendChild(svgEl("text", {
      x: 488,
      y: 54,
      "text-anchor": "end",
      fill: COLORS.muted,
      "font-size": 26
    }, [factSpan("app_max", F.app_max), NBSP + "Wh"]));

    // Frame and axes
    svg.appendChild(svgEl("rect", {
      x: OX,
      y: OY,
      width: GRID_W,
      height: GRID_H,
      fill: "none",
      stroke: COLORS.rule,
      "stroke-width": 1.5
    }));

    svg.appendChild(svgEl("text", {
      x: OX + GRID_W,
      y: OY - 18,
      "text-anchor": "end",
      fill: COLORS.secondary,
      "font-size": 26,
      "font-weight": 500
    }, [factSpan("slots_per_day", F.slots_per_day), " readings make a full day"]));

    [0, 6, 12, 18, 24].forEach((hr) => {
      const y = OY + (hr / 24) * GRID_H;
      svg.appendChild(svgEl("line", {
        x1: OX - 7,
        y1: y,
        x2: OX,
        y2: y,
        stroke: COLORS.axis,
        "stroke-width": 1.5
      }));
      svg.appendChild(svgEl("text", {
        x: OX - 14,
        y: y + 9,
        "text-anchor": "end",
        fill: COLORS.muted,
        "font-size": 26
      }, `${String(hr).padStart(2, "0")}:00`));
    });

    const jan11Ms = Date.UTC(2016, 0, 11);
    const xMarks = [
      { label: "11 Jan", ms: Date.UTC(2016, 0, 11), anchor: "start" },
      { label: "1 Feb", ms: Date.UTC(2016, 1, 1), anchor: "middle" },
      { label: "1 Mar", ms: Date.UTC(2016, 2, 1), anchor: "middle" },
      { label: "1 Apr", ms: Date.UTC(2016, 3, 1), anchor: "middle" },
      { label: "1 May", ms: Date.UTC(2016, 4, 1), anchor: "middle" },
      { label: "27 May", ms: Date.UTC(2016, 4, 27), anchor: "end" }
    ];
    xMarks.forEach((m) => {
      const col = Math.round((m.ms - jan11Ms) / DAY_MS);
      const x = OX + col * CELL_W + (m.anchor === "end" ? CELL_W : m.anchor === "start" ? 0 : CELL_W / 2);
      svg.appendChild(svgEl("line", {
        x1: x,
        y1: OY + GRID_H,
        x2: x,
        y2: OY + GRID_H + 7,
        stroke: COLORS.axis,
        "stroke-width": 1.5
      }));
      svg.appendChild(svgEl("text", {
        x,
        y: OY + GRID_H + 36,
        "text-anchor": m.anchor,
        fill: COLORS.muted,
        "font-size": 26
      }, m.label));
    });

    // Build 2: first and last day labels directly under their dates (no loose ticks)
    const shortDaysG = svgEl("g", { opacity: "0" });
    shortDaysG.appendChild(svgEl("text", {
      x: OX,
      y: OY + GRID_H + 76,
      "text-anchor": "start",
      fill: COLORS.ink,
      "font-size": 26,
      "font-weight": 500
    }, [factSpan("app_first_day", F.app_first_day), " on the first day"]));

    shortDaysG.appendChild(svgEl("text", {
      x: OX + GRID_W,
      y: OY + GRID_H + 76,
      "text-anchor": "end",
      fill: COLORS.ink,
      "font-size": 26,
      "font-weight": 500
    }, [factSpan("app_last_day", F.app_last_day), " on the last day"]));
    svg.appendChild(shortDaysG);

    // Build 3: Highest reading marker at 16 January 18:50 (single thin dark leader, no thick white band)
    const maxG = svgEl("g", { opacity: "0" });
    const peakCx = OX + app.maxDay * CELL_W + CELL_W / 2;
    const peakCy = OY + app.maxSlot * CELL_H + CELL_H / 2;
    maxG.appendChild(svgEl("line", {
      x1: peakCx,
      y1: OY - 4,
      x2: peakCx,
      y2: peakCy - 10,
      stroke: COLORS.ink,
      "stroke-width": 1.5
    }));
    maxG.appendChild(svgEl("circle", {
      cx: peakCx,
      cy: peakCy,
      r: 9,
      fill: "none",
      stroke: COLORS.ink,
      "stroke-width": 2.2
    }));
    maxG.appendChild(svgEl("text", {
      x: OX,
      y: OY - 18,
      "text-anchor": "start",
      fill: COLORS.app,
      "font-size": 26,
      "font-weight": 600
    }, ["Highest reading, ", factSpan("app_max", F.app_max), NBSP + "Wh"]));
    svg.appendChild(maxG);

    let drawnCols = 0;
    let lastScale = 1;
    let lastDpr = 1;

    function drawHeatmap(numCols) {
      const ctx = sizeCanvas(canvas, GRID_W, GRID_H, 1, Math.ceil(lastScale * lastDpr));
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, GRID_W, GRID_H);
      const limit = Math.max(0, Math.min(COLS, numCols));
      for (let c = 0; c < limit; c++) {
        const cells = colCells[c];
        const x = c * CELL_W;
        for (let j = 0; j < cells.length; j++) {
          ctx.fillStyle = cells[j].color;
          ctx.fillRect(x, cells[j].row * CELL_H, CELL_W, CELL_H);
        }
      }
    }

    function render(step, opts) {
      anim.finish();
      lastScale = opts.scale;
      lastDpr = opts.dpr;

      if (step === 0) {
        drawnCols = 0;
        drawHeatmap(0);
        counterEl.textContent = F.app_readings;
        zerosEl.classList.remove("is-shown");
        shortDaysG.setAttribute("opacity", "0");
        maxG.setAttribute("opacity", "0");
      } else if (step === 1) {
        shortDaysG.setAttribute("opacity", "0");
        maxG.setAttribute("opacity", "0");
        if (!opts.animate) {
          drawnCols = COLS;
          drawHeatmap(COLS);
          counterEl.textContent = F.app_readings;
          zerosEl.classList.add("is-shown");
        } else {
          zerosEl.classList.remove("is-shown");
          anim.run(
            1500,
            (t) => {
              const colsNow = Math.round(t * COLS);
              drawnCols = colsNow;
              drawHeatmap(colsNow);
              const count = colsNow === 0 ? 0 : colCumCount[colsNow - 1];
              counterEl.textContent = C.roundHalfUp(count, 0);
            },
            () => {
              drawnCols = COLS;
              drawHeatmap(COLS);
              counterEl.textContent = F.app_readings;
              zerosEl.classList.add("is-shown");
            },
            true
          );
        }
      } else if (step === 2) {
        drawnCols = COLS;
        drawHeatmap(COLS);
        counterEl.textContent = F.app_readings;
        zerosEl.classList.add("is-shown");
        maxG.setAttribute("opacity", "0");
        anim.run(300, (t) => shortDaysG.setAttribute("opacity", String(easeDecel(t))), null, opts.animate);
      } else {
        drawnCols = COLS;
        drawHeatmap(COLS);
        counterEl.textContent = F.app_readings;
        zerosEl.classList.add("is-shown");
        shortDaysG.setAttribute("opacity", "1");
        anim.run(320, (t) => maxG.setAttribute("opacity", String(easeDecel(t))), null, opts.animate);
      }
    }

    function resize(scale, dpr) {
      lastScale = scale;
      lastDpr = dpr;
      drawHeatmap(drawnCols);
    }

    return { render, finish: () => anim.finish(), resize };
  }

  // ==================== SLIDE 5: HOURLY PATTERN AND IQR BAND ====================
  function createSlide5(model) {
    const svg = document.getElementById("s5-svg");
    const hourly = model.appliances.hourly;
    const F = model.facts;
    const anim = createAnimator();

    const W = 990;
    const H = 730;
    const padL = 88;
    const padR = 26;
    const padT = 48;
    const padB = 60;
    const x0 = padL;
    const x1 = W - padR;
    const y0 = padT;
    const y1 = H - padB;

    const xScale = linearScale(0, 23, x0, x1);
    const yScale = linearScale(0, 300, y1, y0);

    C.drawHorizontalGrid(svg, {
      x0,
      x1,
      yScale,
      ticks: [0, 100, 200, 300],
      unit: "Wh",
      unitY: y0 - 22
    });

    C.drawXAxisTicks(svg, {
      y: y1,
      ticks: [0, 6, 12, 18, 23].map((h) => ({
        x: xScale(h),
        label: `${String(h).padStart(2, "0")}:00`,
        anchor: h === 0 ? "start" : h === 23 ? "end" : "middle"
      })),
      labelOffset: 38
    });

    // Build 1: Q1-Q3 band
    const bandPath = svgEl("path", {
      d: "",
      fill: COLORS.appFill,
      opacity: "0"
    });
    svg.appendChild(bandPath);

    function bandD(frac) {
      const upper = [];
      const lower = [];
      for (let h = 0; h < 24; h++) {
        const med = hourly.median[h];
        const hi = med + (hourly.q3[h] - med) * frac;
        const lo = med + (hourly.q1[h] - med) * frac;
        const x = xScale(h).toFixed(1);
        upper.push(`${h === 0 ? "M" : "L"}${x},${yScale(hi).toFixed(1)}`);
        lower.unshift(`L${x},${yScale(lo).toFixed(1)}`);
      }
      return upper.join("") + lower.join("") + "Z";
    }

    // Build 0: Median line
    const defs = svgEl("defs");
    const medClipRect = svgEl("rect", { x: x0 - 12, y: y0, width: 0, height: y1 - y0 });
    defs.appendChild(svgEl("clipPath", { id: "s5-med-clip" }, [medClipRect]));
    svg.appendChild(defs);

    const medD = hourly.median
      .map((v, h) => `${h === 0 ? "M" : "L"}${xScale(h).toFixed(1)},${yScale(v).toFixed(1)}`)
      .join("");
    svg.appendChild(svgEl("path", {
      d: medD,
      fill: "none",
      stroke: COLORS.app,
      "stroke-width": 4.2,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
      "clip-path": "url(#s5-med-clip)"
    }));

    // Build 0 labels: "50 Wh at 00:00" cleanly clear of night band, "120 Wh at 18:00" strictly inside the plot
    const medLabelsG = svgEl("g", { opacity: "0" });
    medLabelsG.appendChild(svgEl("circle", {
      cx: xScale(0),
      cy: yScale(hourly.median[0]),
      r: 6.5,
      fill: COLORS.app,
      stroke: "#ffffff",
      "stroke-width": 2
    }));
    medLabelsG.appendChild(svgEl("text", {
      x: xScale(0) + 12,
      y: yScale(76),
      "text-anchor": "start",
      fill: COLORS.app,
      "font-size": 26,
      "font-weight": 600
    }, [factSpan("h00_median", F.h00_median), NBSP + "Wh at 00:00"]));

    medLabelsG.appendChild(svgEl("circle", {
      cx: xScale(18),
      cy: yScale(hourly.median[18]),
      r: 6.5,
      fill: COLORS.app,
      stroke: "#ffffff",
      "stroke-width": 2
    }));
    // Place "120 Wh at 18:00" centered vertically beneath the 18:00 dot inside x0..x1
    const h18LabelX = xScale(18);
    const h18LabelY = yScale(30);
    medLabelsG.appendChild(svgEl("line", {
      x1: h18LabelX,
      y1: yScale(hourly.median[18]) + 9,
      x2: h18LabelX,
      y2: h18LabelY - 26,
      stroke: COLORS.app,
      "stroke-width": 1.4,
      opacity: 0.78
    }));
    medLabelsG.appendChild(svgEl("text", {
      x: h18LabelX,
      y: h18LabelY,
      "text-anchor": "middle",
      fill: COLORS.app,
      "font-size": 26,
      "font-weight": 600
    }, [factSpan("h18_median", F.h18_median), NBSP + "Wh at 18:00"]));
    svg.appendChild(medLabelsG);

    // Build 1 label: "Middle half of readings, 100 to 250 Wh"
    const bandLabelG = svgEl("g", { opacity: "0" });
    const h18X = xScale(18);
    const yQ1 = yScale(hourly.q1[18]);
    const yQ3 = yScale(hourly.q3[18]);
    bandLabelG.appendChild(svgEl("path", {
      d: `M${h18X - 8},${yQ3} L${h18X},${yQ3} L${h18X},${yQ1} L${h18X - 8},${yQ1}`,
      fill: "none",
      stroke: COLORS.app,
      "stroke-width": 2.2,
      opacity: 0.75
    }));
    bandLabelG.appendChild(svgEl("text", {
      x: h18X - 18,
      y: yQ3 - 12,
      "text-anchor": "end",
      fill: COLORS.secondary,
      "font-size": 26,
      "font-weight": 500
    }, ["Middle half of readings, ", factSpan("h18_q1", F.h18_q1), " to ", factSpan("h18_q3", F.h18_q3), NBSP + "Wh"]));
    svg.appendChild(bandLabelG);

    const fullMedW = x1 - x0 + 24;

    function render(step, opts) {
      anim.finish();
      if (step === 0) {
        bandPath.setAttribute("opacity", "0");
        bandPath.setAttribute("d", bandD(0));
        bandLabelG.setAttribute("opacity", "0");
        if (!opts.animate) {
          medClipRect.setAttribute("width", String(fullMedW));
          medLabelsG.setAttribute("opacity", "1");
        } else {
          medClipRect.setAttribute("width", "0");
          medLabelsG.setAttribute("opacity", "0");
          anim.run(800, (t) => medClipRect.setAttribute("width", String(fullMedW * t)), null, true, 0);
          anim.run(260, (t) => medLabelsG.setAttribute("opacity", String(easeDecel(t))), null, true, 720);
        }
      } else if (step === 1) {
        medClipRect.setAttribute("width", String(fullMedW));
        medLabelsG.setAttribute("opacity", "1");
        if (!opts.animate) {
          bandPath.setAttribute("d", bandD(1));
          bandPath.setAttribute("opacity", "1");
          bandLabelG.setAttribute("opacity", "1");
        } else {
          bandPath.setAttribute("d", bandD(0));
          bandPath.setAttribute("opacity", "1");
          bandLabelG.setAttribute("opacity", "0");
          anim.run(600, (t) => bandPath.setAttribute("d", bandD(easeDecel(t))), null, true, 0);
          anim.run(260, (t) => bandLabelG.setAttribute("opacity", String(easeDecel(t))), null, true, 440);
        }
      } else {
        medClipRect.setAttribute("width", String(fullMedW));
        medLabelsG.setAttribute("opacity", "1");
        bandPath.setAttribute("d", bandD(1));
        bandPath.setAttribute("opacity", "1");
        bandLabelG.setAttribute("opacity", "1");
      }
    }

    return { render, finish: () => anim.finish() };
  }

  // ==================== SLIDE 6: WEIGHT DECAY DUAL PANELS ====================
  function createSlide6(model) {
    const svg = document.getElementById("s6-svg");
    const mel = model.melbourne;
    const app = model.appliances;
    const F = model.facts;
    const anim = createAnimator();

    const x0 = 96;
    const midX = 890;
    const x1 = 1700;
    const y0 = 62;
    const y1 = 468; // 406px bar scale + headers/ticks = 472px plot height, baseline near stage y=870
    const yScale = linearScale(0, 100, y1, y0);

    // Left half of shared Y axis + gridlines (appears at Build 2 with Melbourne bars)
    const leftAxisG = svgEl("g", { opacity: "0" });
    [0, 50, 100].forEach((t, idx) => {
      const y = yScale(t);
      const isBase = idx === 0;
      leftAxisG.appendChild(svgEl("line", {
        x1: x0,
        y1: y,
        x2: midX,
        y2: y,
        stroke: isBase ? COLORS.axis : COLORS.grid,
        "stroke-width": isBase ? 1.5 : 1
      }));
      leftAxisG.appendChild(svgEl("text", {
        x: x0 - 16,
        y: y + 9,
        "text-anchor": "end",
        fill: COLORS.muted,
        "font-size": 26
      }, `${t}%`));
    });
    svg.appendChild(leftAxisG);

    // Right half of horizontal gridlines (appears only at Build 3 with Appliances bars)
    const rightAxisG = svgEl("g", { opacity: "0" });
    [0, 50, 100].forEach((t, idx) => {
      const y = yScale(t);
      const isBase = idx === 0;
      rightAxisG.appendChild(svgEl("line", {
        x1: midX,
        y1: y,
        x2: x1,
        y2: y,
        stroke: isBase ? COLORS.axis : COLORS.grid,
        "stroke-width": isBase ? 1.5 : 1
      }));
    });
    svg.appendChild(rightAxisG);

    const barW = 76;
    const stepX = 114;

    // Left panel: Melbourne (Build 2)
    const melG = svgEl("g", { opacity: "0" });
    const melStartX = 122;
    melG.appendChild(svgEl("text", {
      x: melStartX,
      y: 34,
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 600
    }, ["Melbourne, α = ", factSpan("mel_alpha", F.mel_alpha)]));

    const melBars = [];
    for (let j = 0; j < 6; j++) {
      const bx = melStartX + j * stepX;
      const val = mel.weights[j];
      const by = yScale(val);
      const bh = y1 - by;
      const rect = svgEl("rect", {
        x: bx,
        y: by,
        width: barW,
        height: bh,
        fill: COLORS.mel,
        style: `transform-origin: ${bx}px ${y1}px; transform: scaleY(0);`
      });
      const label = svgEl("text", {
        x: bx + barW / 2,
        y: by - 12,
        "text-anchor": "middle",
        fill: COLORS.mel,
        "font-size": 26,
        "font-weight": 600,
        opacity: "0"
      }, [factSpan(`mel_w${j}`, F[`mel_w${j}`]), "%"]);
      const xTick = svgEl("text", {
        x: bx + barW / 2,
        y: y1 + 36,
        "text-anchor": "middle",
        fill: COLORS.muted,
        "font-size": 26
      }, j === 0
        ? [svgEl("tspan", { "font-style": "italic" }, "t")]
        : [svgEl("tspan", { "font-style": "italic" }, "t"), `\u2212${j}`]);
      melG.appendChild(rect);
      melG.appendChild(label);
      melG.appendChild(xTick);
      melBars.push({ rect, label });
    }
    svg.appendChild(melG);

    // Right panel: Appliances (Build 3)
    const appG = svgEl("g", { opacity: "0" });
    const appStartX = 946;
    appG.appendChild(svgEl("text", {
      x: appStartX,
      y: 34,
      fill: COLORS.app,
      "font-size": 28,
      "font-weight": 600
    }, ["Appliances, α = ", factSpan("app_alpha", F.app_alpha)]));

    const appBars = [];
    for (let j = 0; j < 4; j++) {
      const bx = appStartX + j * stepX;
      const val = app.weights[j];
      const by = yScale(val);
      const bh = Math.max(2, y1 - by);
      const rect = svgEl("rect", {
        x: bx,
        y: y1 - bh,
        width: barW,
        height: bh,
        fill: COLORS.app,
        style: `transform-origin: ${bx}px ${y1}px; transform: scaleY(0);`
      });
      const label = svgEl("text", {
        x: bx + barW / 2,
        y: y1 - bh - 12,
        "text-anchor": "middle",
        fill: COLORS.app,
        "font-size": 26,
        "font-weight": 600,
        opacity: "0"
      }, [factSpan(`app_w${j}`, F[`app_w${j}`]), "%"]);
      const xTick = svgEl("text", {
        x: bx + barW / 2,
        y: y1 + 36,
        "text-anchor": "middle",
        fill: COLORS.muted,
        "font-size": 26
      }, j === 0
        ? [svgEl("tspan", { "font-style": "italic" }, "t")]
        : [svgEl("tspan", { "font-style": "italic" }, "t"), `\u2212${j}`]);
      appG.appendChild(rect);
      appG.appendChild(label);
      appG.appendChild(xTick);
      appBars.push({ rect, label });
    }
    svg.appendChild(appG);

    function setBars(bars, s) {
      bars.forEach((b) => {
        b.rect.style.transform = `scaleY(${s})`;
        b.label.setAttribute("opacity", String(s));
      });
    }

    function render(step, opts) {
      anim.finish();
      if (step < 2) {
        leftAxisG.setAttribute("opacity", "0");
        rightAxisG.setAttribute("opacity", "0");
        melG.setAttribute("opacity", "0");
        appG.setAttribute("opacity", "0");
        setBars(melBars, 0);
        setBars(appBars, 0);
      } else if (step === 2) {
        leftAxisG.setAttribute("opacity", "1");
        rightAxisG.setAttribute("opacity", "0");
        melG.setAttribute("opacity", "1");
        appG.setAttribute("opacity", "0");
        setBars(appBars, 0);
        if (!opts.animate) {
          setBars(melBars, 1);
        } else {
          setBars(melBars, 0);
          melBars.forEach((b, j) => {
            anim.run(
              360,
              (t) => {
                const e = easeDecel(t);
                b.rect.style.transform = `scaleY(${e})`;
                b.label.setAttribute("opacity", String(e));
              },
              null,
              true,
              j * 85
            );
          });
        }
      } else {
        leftAxisG.setAttribute("opacity", "1");
        rightAxisG.setAttribute("opacity", "1");
        melG.setAttribute("opacity", "1");
        setBars(melBars, 1);
        appG.setAttribute("opacity", "1");
        if (!opts.animate) {
          setBars(appBars, 1);
        } else {
          setBars(appBars, 0);
          appBars.forEach((b, j) => {
            anim.run(
              360,
              (t) => {
                const e = easeDecel(t);
                b.rect.style.transform = `scaleY(${e})`;
                b.label.setAttribute("opacity", String(e));
              },
              null,
              true,
              j * 85
            );
          });
        }
      }
    }

    return { render, finish: () => anim.finish() };
  }

  // ==================== SLIDE 7: MELBOURNE OVERVIEW + ENLARGED WINDOW ====================
  function createSlide7(model) {
    const svg = document.getElementById("s7-svg");
    const mel = model.melbourne;
    const anim = createAnimator();

    const x0 = 86;
    const ovX1 = 1696;
    const x1 = 1584; // leaves 136px right margin so "Actual" and "Forecast" sit within ~14px of line ends

    // --- Top 10-year overview strip ---
    const ovY0 = 14;
    const ovY1 = 126;
    const ovX = linearScale(0, mel.len - 1, x0, ovX1);
    const ovY = linearScale(0, 30, ovY1, ovY0);

    const trainSegs = C.minMaxSegments(mel.actual.slice(0, mel.split), x0, ovX(mel.split - 1), ovY, 640);
    const testSegs = C.minMaxSegments(mel.actual.slice(mel.split), ovX(mel.split), ovX1, ovY, 180);

    svg.appendChild(svgEl("line", { x1: x0, y1: ovY1, x2: ovX1, y2: ovY1, stroke: COLORS.grid, "stroke-width": 1 }));
    svg.appendChild(svgEl("path", {
      d: C.segmentsToPath(trainSegs),
      fill: "none",
      stroke: COLORS.melTrain,
      "stroke-width": 1.6,
      "stroke-linejoin": "round"
    }));
    svg.appendChild(svgEl("path", {
      d: C.segmentsToPath(testSegs),
      fill: "none",
      stroke: COLORS.mel,
      "stroke-width": 1.8,
      "stroke-linejoin": "round"
    }));

    const splitOvX = ovX(mel.split);
    svg.appendChild(svgEl("line", {
      x1: splitOvX,
      y1: ovY0 - 4,
      x2: splitOvX,
      y2: ovY1 + 4,
      stroke: COLORS.axis,
      "stroke-width": 1.8,
      "stroke-dasharray": "5 5"
    }));

    const winX0 = ovX(mel.dec1Idx);
    const winX1 = ovX(mel.feb28Idx);
    const zoomY0 = 216;
    const zoomY1 = 690;

    svg.appendChild(svgEl("rect", {
      x: winX0,
      y: ovY0 - 2,
      width: winX1 - winX0,
      height: ovY1 - ovY0 + 4,
      fill: "rgba(29, 29, 31, 0.05)",
      stroke: COLORS.ink,
      "stroke-width": 1.6
    }));
    // Left connector starts at x0 + 6, zoomY0 so it stays completely clear of the "°C" unit label
    svg.appendChild(svgEl("line", {
      x1: winX0,
      y1: ovY1 + 2,
      x2: x0 + 6,
      y2: zoomY0 - 2,
      stroke: COLORS.rule,
      "stroke-width": 1.2
    }));
    svg.appendChild(svgEl("line", {
      x1: winX1,
      y1: ovY1 + 2,
      x2: x1,
      y2: zoomY0 - 2,
      stroke: COLORS.rule,
      "stroke-width": 1.2
    }));

    svg.appendChild(svgEl("text", { x: x0, y: ovY1 + 28, fill: COLORS.muted, "font-size": 26 }, "1981"));
    svg.appendChild(svgEl("text", { x: ovX1, y: ovY1 + 28, "text-anchor": "end", fill: COLORS.muted, "font-size": 26 }, "1990"));

    // --- Bottom enlarged window: 1 Dec 1988 to 28 Feb 1989 ---
    const zoom = mel.zoomDecFeb; // length 90
    const testStartLocal = zoom.findIndex((d) => d.isTest); // 31 (1 Jan 1989)
    const testCount = zoom.length - testStartLocal; // 59 (1 Jan .. 28 Feb)

    const zX = linearScale(0, zoom.length - 1, x0, x1);
    const zY = linearScale(0, 30, zoomY1, zoomY0);

    C.drawHorizontalGrid(svg, {
      x0,
      x1,
      yScale: zY,
      ticks: [0, 10, 20, 30],
      unit: "°C",
      unitY: zoomY0 - 26
    });

    const feb1Local = zoom.findIndex((d) => {
      const dt = new Date(d.ms);
      return dt.getUTCMonth() === 1 && dt.getUTCDate() === 1;
    });
    C.drawXAxisTicks(svg, {
      y: zoomY1,
      ticks: [
        { x: zX(0), label: "1 Dec 1988", anchor: "start" },
        { x: zX(testStartLocal), label: "1 Jan 1989", anchor: "middle", color: COLORS.ink, weight: 600 },
        { x: zX(feb1Local), label: "1 Feb", anchor: "middle" },
        { x: zX(zoom.length - 1), label: "28 Feb", anchor: "end" }
      ],
      labelOffset: 38
    });

    const splitZoomX = zX(testStartLocal);
    svg.appendChild(svgEl("line", {
      x1: splitZoomX,
      y1: zoomY0,
      x2: splitZoomX,
      y2: zoomY1,
      stroke: COLORS.axis,
      "stroke-width": 2,
      "stroke-dasharray": "7 6"
    }));
    svg.appendChild(svgEl("text", {
      x: splitZoomX + 14,
      y: zoomY0 + 28,
      fill: COLORS.secondary,
      "font-size": 26,
      "font-weight": 500
    }, "Test begins, 1 January 1989"));

    // Build 1: December 1988 readings up to 30 Dec (31 Dec 1988 is absent; keep the gap)
    const defs = svgEl("defs");
    const decClipRect = svgEl("rect", { x: x0 - 10, y: zoomY0 - 10, width: 0, height: zoomY1 - zoomY0 + 20 });
    defs.appendChild(svgEl("clipPath", { id: "s7-dec-clip" }, [decClipRect]));
    svg.appendChild(defs);

    const decPts = [];
    for (let i = 0; i < testStartLocal; i++) {
      if (zoom[i].actual !== null) {
        decPts.push(`${decPts.length === 0 ? "M" : "L"}${zX(i).toFixed(1)},${zY(zoom[i].actual).toFixed(1)}`);
      }
    }
    svg.appendChild(svgEl("path", {
      d: decPts.join(""),
      fill: "none",
      stroke: COLORS.melTrain,
      "stroke-width": 3.2,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
      "clip-path": "url(#s7-dec-clip)"
    }));

    // Build 2: Test period (forecast strictly 1 day ahead of reading, never 2)
    const testLayer = svgEl("g");
    const fcPathEl = svgEl("path", {
      d: "",
      fill: "none",
      stroke: COLORS.forecast,
      "stroke-width": 3,
      "stroke-dasharray": "9 6",
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    });
    const actPathEl = svgEl("path", {
      d: "",
      fill: "none",
      stroke: COLORS.mel,
      "stroke-width": 3.4,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    });
    testLayer.appendChild(actPathEl);
    testLayer.appendChild(fcPathEl);

    // First 3 test days: white-filled forecast rings hide dashes inside; 1 Jan reading dot omits white outline so it does not cut the ring
    const first3Dots = [];
    for (let k = 0; k < 3; k++) {
      const idx = testStartLocal + k;
      const fcDot = svgEl("circle", {
        cx: zX(idx),
        cy: zY(zoom[idx].forecast),
        r: 7,
        fill: "#ffffff",
        stroke: COLORS.forecast,
        "stroke-width": 2.8,
        opacity: "0"
      });
      const actAttrs = {
        cx: zX(idx),
        cy: zY(zoom[idx].actual),
        r: 5.5,
        fill: COLORS.mel,
        opacity: "0"
      };
      if (k > 0) {
        actAttrs.stroke = "#ffffff";
        actAttrs["stroke-width"] = 1.6;
      }
      const actDot = svgEl("circle", actAttrs);
      testLayer.appendChild(fcDot);
      testLayer.appendChild(actDot);
      first3Dots.push({ fcDot, actDot });
    }

    // Direct labels sitting 14px off the right ends of their lines
    const lastIdx = zoom.length - 1;
    const directLabelsG = svgEl("g", { opacity: "0" });
    directLabelsG.appendChild(svgEl("text", {
      x: x1 + 14,
      y: zY(zoom[lastIdx].actual) + 9,
      "text-anchor": "start",
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 600
    }, "Actual"));
    directLabelsG.appendChild(svgEl("text", {
      x: x1 + 14,
      y: zY(zoom[lastIdx].forecast) + 9,
      "text-anchor": "start",
      fill: COLORS.forecast,
      "font-size": 28,
      "font-weight": 600
    }, "Forecast"));
    testLayer.appendChild(directLabelsG);
    svg.appendChild(testLayer);

    function drawTestCounts(fcCount, actCount) {
      let fcD = "";
      for (let k = 0; k < fcCount && k < testCount; k++) {
        const idx = testStartLocal + k;
        fcD += (k === 0 ? "M" : "L") + zX(idx).toFixed(1) + "," + zY(zoom[idx].forecast).toFixed(1);
      }
      fcPathEl.setAttribute("d", fcD);

      let actD = "";
      for (let k = 0; k < actCount && k < testCount; k++) {
        const idx = testStartLocal + k;
        actD += (k === 0 ? "M" : "L") + zX(idx).toFixed(1) + "," + zY(zoom[idx].actual).toFixed(1);
      }
      actPathEl.setAttribute("d", actD);

      for (let k = 0; k < 3; k++) {
        first3Dots[k].fcDot.setAttribute("opacity", fcCount > k ? "1" : "0");
        first3Dots[k].actDot.setAttribute("opacity", actCount > k ? "1" : "0");
      }
    }

    const decFullW = splitZoomX - (x0 - 10);
    const totalHalfSteps = testCount * 2 - 1; // 0..117

    function render(step, opts) {
      anim.finish();
      if (step === 0) {
        decClipRect.setAttribute("width", "0");
        drawTestCounts(0, 0);
        directLabelsG.setAttribute("opacity", "0");
      } else if (step === 1) {
        drawTestCounts(0, 0);
        directLabelsG.setAttribute("opacity", "0");
        anim.run(
          650,
          (t) => decClipRect.setAttribute("width", String(decFullW * t)),
          null,
          opts.animate
        );
      } else {
        decClipRect.setAttribute("width", String(decFullW));
        if (!opts.animate) {
          drawTestCounts(testCount, testCount);
          directLabelsG.setAttribute("opacity", "1");
        } else {
          drawTestCounts(0, 0);
          directLabelsG.setAttribute("opacity", "0");
          // Strictly alternating half-steps: fcCount - actCount is always 0 or 1, never 2
          anim.run(
            3200,
            (t) => {
              let halfStep;
              if (t < 0.55) {
                halfStep = Math.min(5, Math.floor((t / 0.55) * 6));
              } else {
                const u = (t - 0.55) / 0.45;
                halfStep = Math.min(totalHalfSteps, 6 + Math.floor(u * (totalHalfSteps - 5)));
              }
              const fcCount = Math.min(testCount, Math.floor(halfStep / 2) + 1);
              const actCount = Math.min(testCount, Math.floor((halfStep + 1) / 2));
              drawTestCounts(fcCount, actCount);
              if (t >= 0.94) {
                directLabelsG.setAttribute("opacity", String(Math.min(1, (t - 0.94) / 0.06)));
              }
            },
            () => {
              drawTestCounts(testCount, testCount);
              directLabelsG.setAttribute("opacity", "1");
            },
            true
          );
        }
      }
    }

    return { render, finish: () => anim.finish() };
  }

  // ==================== SLIDE 8: APPLIANCES SPLIT LINE ====================
  function createSlide8(model) {
    const gridSvg = document.getElementById("s8-grid-svg");
    const svg = document.getElementById("s8-svg");
    const canvas = document.getElementById("s8-canvas");
    const app = model.appliances;
    const F = model.facts;
    const anim = createAnimator();

    const W = 1720;
    const H = 710;
    const padL = 104;
    const padR = 24;
    const padT = 56;
    const padB = 64;
    const x0 = padL;
    const x1 = W - padR;
    const y0 = padT;
    const y1 = H - padB;
    const plotW = Math.round(x1 - x0);

    const xScale = linearScale(0, app.len - 1, x0, x1);
    const yScale = linearScale(0, 1200, y1, y0);
    const splitX = xScale(app.split);

    const colMin = new Float32Array(plotW);
    const colMax = new Float32Array(plotW);
    colMin.fill(Infinity);
    colMax.fill(-Infinity);
    for (let i = 0; i < app.len; i++) {
      const c = Math.min(plotW - 1, Math.floor((i / (app.len - 1)) * (plotW - 1)));
      const v = app.actual[i];
      if (v < colMin[c]) colMin[c] = v;
      if (v > colMax[c]) colMax[c] = v;
    }
    const splitCol = Math.min(plotW - 1, Math.round((app.split / (app.len - 1)) * (plotW - 1)));

    // Gridlines and axes live strictly below the canvas data layer
    C.drawHorizontalGrid(gridSvg, {
      x0,
      x1,
      yScale,
      ticks: [0, 300, 600, 900, 1200],
      unit: "Wh",
      unitY: y0 - 26,
      formatTick: (v) => C.roundHalfUp(v, 0)
    });

    const tickDates = [
      { label: "11 Jan", ms: Date.UTC(2016, 0, 11, 17, 0), anchor: "start" },
      { label: "1 Feb", ms: Date.UTC(2016, 1, 1, 0, 0), anchor: "middle" },
      { label: "1 Mar", ms: Date.UTC(2016, 2, 1, 0, 0), anchor: "middle" },
      { label: "1 Apr", ms: Date.UTC(2016, 3, 1, 0, 0), anchor: "middle" },
      { label: "30 Apr", ms: Date.UTC(2016, 3, 30, 0, 0), anchor: "middle", color: COLORS.ink, weight: 600 },
      { label: "27 May", ms: Date.UTC(2016, 4, 27, 18, 0), anchor: "end" }
    ];
    C.drawXAxisTicks(gridSvg, {
      y: y1,
      ticks: tickDates.map((d) => ({
        x: xScale(Math.round((d.ms - app.startMs) / app.stepMs)),
        label: d.label,
        anchor: d.anchor,
        color: d.color,
        weight: d.weight
      })),
      labelOffset: 38
    });

    // Build 0 peak label: 1,080 Wh, 16 January (above canvas)
    const peakTrainG = svgEl("g", { opacity: "0" });
    const maxTrainX = xScale(app.maxIdx);
    const maxTrainY = yScale(app.maxVal);
    peakTrainG.appendChild(svgEl("circle", {
      cx: maxTrainX,
      cy: maxTrainY,
      r: 7,
      fill: COLORS.app,
      stroke: "#ffffff",
      "stroke-width": 2.4
    }));
    peakTrainG.appendChild(svgEl("text", {
      x: maxTrainX + 16,
      y: maxTrainY - 12,
      "text-anchor": "start",
      fill: COLORS.app,
      "font-size": 26,
      "font-weight": 600
    }, [factSpan("app_max", F.app_max), NBSP + "Wh, 16 January"]));
    svg.appendChild(peakTrainG);

    // Build 1: Split line matching Slide 7 style ("Test begins, 30 April")
    const splitG = svgEl("g", { opacity: "0" });
    splitG.appendChild(svgEl("line", {
      x1: splitX,
      y1: y0,
      x2: splitX,
      y2: y1,
      stroke: COLORS.axis,
      "stroke-width": 2.2,
      "stroke-dasharray": "7 6"
    }));
    splitG.appendChild(svgEl("text", {
      x: splitX - 14,
      y: y0 + 28,
      "text-anchor": "end",
      fill: COLORS.secondary,
      "font-size": 26,
      "font-weight": 500
    }, "Test begins, 30 April"));
    svg.appendChild(splitG);

    // Build 2 peak label: "850 Wh, 26 May" placed cleanly above the 900 gridline
    const peakTestG = svgEl("g", { opacity: "0" });
    const maxTestX = xScale(app.testMaxIdx);
    const maxTestY = yScale(app.testMax);
    const label850Y = yScale(945);
    peakTestG.appendChild(svgEl("line", {
      x1: maxTestX,
      y1: maxTestY - 9,
      x2: maxTestX - 10,
      y2: label850Y + 6,
      stroke: COLORS.app,
      "stroke-width": 1.4,
      opacity: 0.78
    }));
    peakTestG.appendChild(svgEl("circle", {
      cx: maxTestX,
      cy: maxTestY,
      r: 7,
      fill: COLORS.app,
      stroke: "#ffffff",
      "stroke-width": 2.4
    }));
    peakTestG.appendChild(svgEl("text", {
      x: maxTestX - 16,
      y: label850Y,
      "text-anchor": "end",
      fill: COLORS.app,
      "font-size": 26,
      "font-weight": 600
    }, [factSpan("app_test_max", F.app_test_max), NBSP + "Wh, 26 May"]));
    svg.appendChild(peakTestG);

    let trainFrac = 0;
    let testFrac = 0;
    let lastScale = 1;
    let lastDpr = 1;

    function drawSegment(ctx, startC, endC, color, lineW) {
      if (endC <= startC) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      for (let c = startC; c <= endC && c < plotW; c++) {
        if (colMin[c] === Infinity) continue;
        const x = x0 + c + 0.5;
        const yLo = yScale(colMin[c]);
        const yHi = yScale(colMax[c]);
        if (c === startC) {
          ctx.moveTo(x, yLo);
        } else {
          ctx.lineTo(x, yLo);
        }
        if (yHi !== yLo) ctx.lineTo(x, yHi);
      }
      ctx.stroke();
    }

    function drawCanvas() {
      const ctx = sizeCanvas(canvas, W, H, lastScale, lastDpr);
      ctx.clearRect(0, 0, W, H);
      if (trainFrac > 0) {
        const endTrain = Math.round(splitCol * trainFrac);
        drawSegment(ctx, 0, endTrain, COLORS.appTrain, 1.5);
      }
      if (testFrac > 0) {
        const endTest = splitCol + Math.round((plotW - 1 - splitCol) * testFrac);
        drawSegment(ctx, splitCol, endTest, COLORS.app, 1.8);
      }
    }

    function render(step, opts) {
      anim.finish();
      lastScale = opts.scale;
      lastDpr = opts.dpr;

      if (step === 0) {
        testFrac = 0;
        splitG.setAttribute("opacity", "0");
        peakTestG.setAttribute("opacity", "0");
        if (!opts.animate) {
          trainFrac = 1;
          drawCanvas();
          peakTrainG.setAttribute("opacity", "1");
        } else {
          trainFrac = 0;
          drawCanvas();
          peakTrainG.setAttribute("opacity", "0");
          anim.run(
            1050,
            (t) => {
              trainFrac = t;
              drawCanvas();
            },
            null,
            true,
            0
          );
          anim.run(260, (t) => peakTrainG.setAttribute("opacity", String(easeDecel(t))), null, true, 920);
        }
      } else if (step === 1) {
        trainFrac = 1;
        testFrac = 0;
        drawCanvas();
        peakTrainG.setAttribute("opacity", "1");
        peakTestG.setAttribute("opacity", "0");
        anim.run(340, (t) => splitG.setAttribute("opacity", String(easeDecel(t))), null, opts.animate);
      } else {
        trainFrac = 1;
        peakTrainG.setAttribute("opacity", "1");
        splitG.setAttribute("opacity", "1");
        if (!opts.animate) {
          testFrac = 1;
          drawCanvas();
          peakTestG.setAttribute("opacity", "1");
        } else {
          testFrac = 0;
          drawCanvas();
          peakTestG.setAttribute("opacity", "0");
          anim.run(
            680,
            (t) => {
              testFrac = t;
              drawCanvas();
            },
            null,
            true,
            0
          );
          anim.run(260, (t) => peakTestG.setAttribute("opacity", String(easeDecel(t))), null, true, 580);
        }
      }
    }

    function resize(scale, dpr) {
      lastScale = scale;
      lastDpr = dpr;
      drawCanvas();
    }

    return { render, finish: () => anim.finish(), resize };
  }

  // ==================== SLIDE 9: ONE FORECAST STEP BY STEP ====================
  function createSlide9(model) {
    const svg = document.getElementById("s9-svg");
    const app = model.appliances;
    const F = model.facts;
    const anim = createAnimator();

    const x0 = 86;
    const x1 = 966;
    const y0 = 58;
    const y1 = 680;
    const plotW = x1 - x0;
    const slotW = plotW / 3;
    const slotCenters = [x0 + slotW * 0.5, x0 + slotW * 1.5, x0 + slotW * 2.5];
    const yScale = linearScale(30, 65, y1, y0);

    svg.appendChild(svgEl("text", {
      x: x1,
      y: 30,
      "text-anchor": "end",
      fill: COLORS.muted,
      "font-size": 26
    }, "30 April 2016"));

    C.drawHorizontalGrid(svg, {
      x0,
      x1,
      yScale,
      ticks: [30, 40, 50, 60],
      unit: "Wh",
      unitY: 30
    });

    [1, 2].forEach((k) => {
      svg.appendChild(svgEl("line", {
        x1: x0 + k * slotW,
        y1: y0,
        x2: x0 + k * slotW,
        y2: y1,
        stroke: COLORS.grid,
        "stroke-width": 1.2
      }));
    });

    ["00:00", "00:10", "00:20"].forEach((lbl, i) => {
      svg.appendChild(svgEl("text", {
        x: slotCenters[i],
        y: y1 + 42,
        "text-anchor": "middle",
        fill: COLORS.ink,
        "font-size": 28,
        "font-weight": 500
      }, lbl));
    });

    const fcVals = [app.testForecast[0], app.testForecast[1], app.testForecast[2]];
    const actVals = [app.testActual[0], app.testActual[1], app.testActual[2]];
    const fcKeys = ["step_forecast_1", "step_forecast_2", "step_forecast_3"];
    const actKeys = ["step_actual_1", "step_actual_2", "step_actual_3"];
    const RING_R = 8.5;

    // Layer 1 (UNDER cover): readings + error stems + italic "e" on first error stem
    const actualLayer = svgEl("g");
    const readingGroups = [];
    for (let i = 0; i < 3; i++) {
      const g = svgEl("g", { opacity: "0" });
      const cx = slotCenters[i];
      const yA = yScale(actVals[i]);
      const yF = yScale(fcVals[i]);
      g.appendChild(svgEl("line", {
        x1: cx,
        y1: yF + RING_R + 1.5,
        x2: cx,
        y2: yA - RING_R,
        stroke: COLORS.app,
        "stroke-width": 2.6,
        opacity: 0.78
      }));
      if (i === 0) {
        g.appendChild(svgEl("text", {
          x: cx + 18,
          y: (yF + yA) / 2 + 8,
          "text-anchor": "start",
          fill: COLORS.app,
          "font-size": 26,
          "font-style": "italic",
          "font-weight": 500
        }, "e"));
      }
      g.appendChild(svgEl("circle", {
        cx,
        cy: yA,
        r: RING_R,
        fill: COLORS.app,
        stroke: "#ffffff",
        "stroke-width": 2.5
      }));
      const rLabelParts = i === 0
        ? ["Reading ", factSpan(actKeys[i], F[actKeys[i]])]
        : [factSpan(actKeys[i], F[actKeys[i]])];
      g.appendChild(svgEl("text", {
        x: cx,
        y: yA + 40,
        "text-anchor": "middle",
        fill: COLORS.app,
        "font-size": 26,
        "font-weight": 600
      }, rLabelParts));
      actualLayer.appendChild(g);
      readingGroups.push(g);
    }
    svg.appendChild(actualLayer);

    // Layer 2: Moving "Not yet known" cover
    const coverG = svgEl("g");
    const coverRect = svgEl("rect", {
      x: x0,
      y: y0,
      width: plotW,
      height: y1 - y0,
      fill: COLORS.cover
    });
    const coverEdge = svgEl("line", {
      x1: x0,
      y1: y0,
      x2: x0,
      y2: y1,
      stroke: COLORS.rule,
      "stroke-width": 2
    });
    const coverText = svgEl("text", {
      x: x0 + plotW / 2,
      y: (y0 + y1) / 2 + 10,
      "text-anchor": "middle",
      fill: COLORS.muted,
      "font-size": 28,
      "font-weight": 500,
      class: "no-halo"
    }, "Not yet known");
    coverG.appendChild(coverRect);
    coverG.appendChild(coverEdge);
    coverG.appendChild(coverText);
    svg.appendChild(coverG);

    // Layer 3 (ON TOP of cover): stored forecasts + dashed connectors trimmed cleanly to ring edges
    const fcLayer = svgEl("g");
    const fcConnectors = [];
    const fcGroups = [];
    const fcLabels = [];
    const TRIM = RING_R + 2;
    for (let i = 0; i < 3; i++) {
      if (i > 0) {
        const ax = slotCenters[i - 1];
        const ay = yScale(fcVals[i - 1]);
        const bx = slotCenters[i];
        const by = yScale(fcVals[i]);
        const dist = Math.hypot(bx - ax, by - ay) || 1;
        const ux = (bx - ax) / dist;
        const uy = (by - ay) / dist;
        const line = svgEl("line", {
          x1: (ax + ux * TRIM).toFixed(1),
          y1: (ay + uy * TRIM).toFixed(1),
          x2: (bx - ux * TRIM).toFixed(1),
          y2: (by - uy * TRIM).toFixed(1),
          stroke: COLORS.forecast,
          "stroke-width": 2.8,
          "stroke-dasharray": "9 6",
          opacity: "0"
        });
        fcLayer.appendChild(line);
        fcConnectors.push(line);
      }
      const g = svgEl("g", { opacity: "0" });
      const cx = slotCenters[i];
      const cy = yScale(fcVals[i]);
      g.appendChild(svgEl("circle", {
        cx,
        cy,
        r: RING_R,
        fill: "#ffffff",
        stroke: COLORS.forecast,
        "stroke-width": 3.2
      }));
      const fcLabelParts = i === 0
        ? ["Forecast ", factSpan(fcKeys[i], F[fcKeys[i]])]
        : [factSpan(fcKeys[i], F[fcKeys[i]])];
      // Offset "50.90" slightly right and high so it stays completely clear of the incoming dashed line
      const lblX = i === 1 ? cx + 14 : cx;
      const lblY = i === 1 ? cy - 26 : cy - 22;
      const lblEl = svgEl("text", {
        x: lblX,
        y: lblY,
        "text-anchor": "middle",
        fill: COLORS.forecast,
        "font-size": 26,
        "font-weight": 600,
        class: "no-halo"
      }, fcLabelParts);
      g.appendChild(lblEl);
      fcLayer.appendChild(g);
      fcGroups.push(g);
      fcLabels.push({ el: lblEl, rightEdge: lblX + (i === 0 ? 105 : 42) });
    }
    svg.appendChild(fcLayer);

    function setCoverLeft(leftX) {
      const clamped = Math.max(x0, Math.min(x1, leftX));
      const remW = Math.max(0, x1 - clamped);
      coverRect.setAttribute("x", String(clamped));
      coverRect.setAttribute("width", String(remW));
      coverEdge.setAttribute("x1", String(clamped));
      coverEdge.setAttribute("x2", String(clamped));
      coverEdge.setAttribute("opacity", remW > 1 ? "1" : "0");
      coverText.setAttribute("x", String(clamped + remW / 2));
      coverText.setAttribute("opacity", remW > 220 ? "1" : "0");
      fcLabels.forEach((item) => {
        item.el.classList.toggle("no-halo", clamped < item.rightEdge);
      });
    }

    function render(step, opts) {
      anim.finish();
      if (step === 0) {
        setCoverLeft(x0);
        fcGroups.forEach((g) => {
          g.setAttribute("opacity", "0");
          g.removeAttribute("transform");
        });
        fcConnectors.forEach((l) => l.setAttribute("opacity", "0"));
        readingGroups.forEach((g) => g.setAttribute("opacity", "0"));
      } else if (step === 1) {
        setCoverLeft(x0);
        fcGroups[1].setAttribute("opacity", "0");
        fcGroups[2].setAttribute("opacity", "0");
        fcGroups[1].removeAttribute("transform");
        fcGroups[2].removeAttribute("transform");
        fcConnectors.forEach((l) => l.setAttribute("opacity", "0"));
        readingGroups.forEach((g) => g.setAttribute("opacity", "0"));
        anim.run(300, (t) => fcGroups[0].setAttribute("opacity", String(easeDecel(t))), null, opts.animate);
      } else if (step === 2) {
        fcGroups[0].setAttribute("opacity", "1");
        fcGroups[1].setAttribute("opacity", "0");
        fcGroups[2].setAttribute("opacity", "0");
        fcConnectors.forEach((l) => l.setAttribute("opacity", "0"));
        readingGroups[1].setAttribute("opacity", "0");
        readingGroups[2].setAttribute("opacity", "0");
        if (!opts.animate) {
          setCoverLeft(x0 + slotW);
          readingGroups[0].setAttribute("opacity", "1");
        } else {
          setCoverLeft(x0);
          readingGroups[0].setAttribute("opacity", "1");
          anim.run(520, (t) => setCoverLeft(x0 + slotW * easeDecel(t)), null, true, 0);
        }
      } else if (step === 3) {
        setCoverLeft(x0 + slotW);
        fcGroups[0].setAttribute("opacity", "1");
        readingGroups[0].setAttribute("opacity", "1");
        readingGroups[1].setAttribute("opacity", "0");
        readingGroups[2].setAttribute("opacity", "0");
        fcGroups[2].setAttribute("opacity", "0");
        fcGroups[2].removeAttribute("transform");
        fcConnectors[1].setAttribute("opacity", "0");
        if (!opts.animate) {
          fcConnectors[0].setAttribute("opacity", "1");
          fcGroups[1].setAttribute("opacity", "1");
          fcGroups[1].removeAttribute("transform");
        } else {
          fcConnectors[0].setAttribute("opacity", "0");
          fcGroups[1].setAttribute("opacity", "1");
          const dx = slotCenters[0] - slotCenters[1];
          const dy = yScale(fcVals[0]) - yScale(fcVals[1]);
          anim.run(
            520,
            (t) => {
              const e = easeDecel(t);
              fcGroups[1].setAttribute("transform", `translate(${(dx * (1 - e)).toFixed(1)}, ${(dy * (1 - e)).toFixed(1)})`);
              fcConnectors[0].setAttribute("opacity", String(e));
            },
            () => {
              fcGroups[1].removeAttribute("transform");
              fcConnectors[0].setAttribute("opacity", "1");
            },
            true
          );
        }
      } else {
        fcGroups[0].setAttribute("opacity", "1");
        fcGroups[1].setAttribute("opacity", "1");
        fcGroups[1].removeAttribute("transform");
        fcConnectors[0].setAttribute("opacity", "1");
        readingGroups[0].setAttribute("opacity", "1");

        if (!opts.animate) {
          setCoverLeft(x1);
          readingGroups[1].setAttribute("opacity", "1");
          fcConnectors[1].setAttribute("opacity", "1");
          fcGroups[2].setAttribute("opacity", "1");
          fcGroups[2].removeAttribute("transform");
          readingGroups[2].setAttribute("opacity", "1");
        } else {
          // Strict causal start state: 00:10 is covered, 50.10 and reading 40 are hidden
          setCoverLeft(x0 + slotW);
          readingGroups[1].setAttribute("opacity", "1");
          readingGroups[2].setAttribute("opacity", "0");
          fcConnectors[1].setAttribute("opacity", "0");
          fcGroups[2].setAttribute("opacity", "0");
          fcGroups[2].removeAttribute("transform");

          // 1. Uncover 00:10 reading 50
          anim.run(420, (t) => setCoverLeft(x0 + slotW + slotW * easeDecel(t)), null, true, 0);
          // 2. Move forecast 50.10 into 00:20 while 00:20 is still covered
          const dx2 = slotCenters[1] - slotCenters[2];
          const dy2 = yScale(fcVals[1]) - yScale(fcVals[2]);
          anim.run(
            440,
            (t) => {
              const e = easeDecel(t);
              fcGroups[2].setAttribute("opacity", "1");
              fcGroups[2].setAttribute("transform", `translate(${(dx2 * (1 - e)).toFixed(1)}, ${(dy2 * (1 - e)).toFixed(1)})`);
              fcConnectors[1].setAttribute("opacity", String(e));
            },
            () => {
              fcGroups[2].setAttribute("opacity", "1");
              fcGroups[2].removeAttribute("transform");
              fcConnectors[1].setAttribute("opacity", "1");
            },
            true,
            520
          );
          // 3. Uncover 00:20 revealing reading 40
          anim.run(
            440,
            (t) => {
              readingGroups[2].setAttribute("opacity", "1");
              setCoverLeft(x0 + slotW * 2 + slotW * easeDecel(t));
            },
            () => {
              readingGroups[2].setAttribute("opacity", "1");
              setCoverLeft(x1);
            },
            true,
            1060
          );
        }
      }
    }

    return { render, finish: () => anim.finish() };
  }

  // ==================== SLIDE 10: MELBOURNE HORIZONTAL ERROR BARS ====================
  function createSlide10(model) {
    const svg = document.getElementById("s10-svg");
    const mel = model.melbourne;
    const F = model.facts;
    const anim = createAnimator();

    const x0 = 382;
    const x1 = 1232; // 850px = 340px per 1.0 C
    const xScale = linearScale(0, 2.5, x0, x1);
    const barW = (val) => xScale(val) - x0;
    const axisY = 492;
    const barH = 58;
    const rowY = [24, 144, 264, 384];

    // Clean baseline + left spine only (no vertical gridlines)
    svg.appendChild(svgEl("line", {
      x1: x0,
      y1: 12,
      x2: x0,
      y2: axisY,
      stroke: COLORS.axis,
      "stroke-width": 1.5
    }));
    svg.appendChild(svgEl("line", {
      x1: x0,
      y1: axisY,
      x2: x1,
      y2: axisY,
      stroke: COLORS.axis,
      "stroke-width": 1.5
    }));
    [0, 0.5, 1.0, 1.5, 2.0, 2.5].forEach((t) => {
      const x = xScale(t);
      svg.appendChild(svgEl("line", {
        x1: x,
        y1: axisY,
        x2: x,
        y2: axisY + 7,
        stroke: COLORS.axis,
        "stroke-width": 1.5
      }));
      svg.appendChild(svgEl("text", {
        x,
        y: axisY + 38,
        "text-anchor": "middle",
        fill: COLORS.muted,
        "font-size": 26
      }, t === 2.5 ? `2.5${NBSP}°C` : t.toFixed(1)));
    });

    // Row 1 (Build 1): MAE
    const r1G = svgEl("g", { opacity: "0" });
    r1G.appendChild(svgEl("text", {
      x: x0 - 20,
      y: rowY[0] + 38,
      "text-anchor": "end",
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 600
    }, "MAE"));
    const maeW = barW(mel.mae);
    const maeBar = svgEl("rect", {
      x: x0,
      y: rowY[0],
      width: maeW,
      height: barH,
      fill: COLORS.mel,
      style: `transform-origin: ${x0}px 0px; transform: scaleX(0);`
    });
    const maeVal = svgEl("text", {
      x: x0 + maeW + 16,
      y: rowY[0] + 38,
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 600
    }, [factSpan("mel_mae", F.mel_mae), NBSP + "°C"]);
    r1G.appendChild(maeBar);
    r1G.appendChild(maeVal);
    svg.appendChild(r1G);

    // Row 2 (Build 2): RMSE
    const r2G = svgEl("g", { opacity: "0" });
    r2G.appendChild(svgEl("text", {
      x: x0 - 20,
      y: rowY[1] + 38,
      "text-anchor": "end",
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 600
    }, "RMSE"));
    const rmseW = barW(mel.rmse);
    const rmseBar = svgEl("rect", {
      x: x0,
      y: rowY[1],
      width: rmseW,
      height: barH,
      fill: COLORS.mel,
      style: `transform-origin: ${x0}px 0px; transform: scaleX(0);`
    });
    const rmseVal = svgEl("text", {
      x: x0 + rmseW + 16,
      y: rowY[1] + 38,
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 600
    }, [factSpan("mel_rmse", F.mel_rmse), NBSP + "°C"]);
    r2G.appendChild(rmseBar);
    r2G.appendChild(rmseVal);
    svg.appendChild(r2G);

    // Row 3 (Build 3): Q outline with copy of MAE bar moving down inside it
    const r3G = svgEl("g", { opacity: "0" });
    const qW = barW(mel.q);
    r3G.appendChild(svgEl("text", {
      x: x0 - 20,
      y: rowY[2] + 38,
      "text-anchor": "end",
      fill: COLORS.ink,
      "font-size": 28,
      "font-weight": 600,
      "font-style": "italic"
    }, "Q"));
    r3G.appendChild(svgEl("rect", {
      x: x0,
      y: rowY[2],
      width: qW,
      height: barH,
      fill: "#ffffff",
      stroke: COLORS.ink,
      "stroke-width": 2.4
    }));
    const maeCopy = svgEl("rect", {
      x: x0 + 1.5,
      y: rowY[2] + 1.5,
      width: maeW - 1.5,
      height: barH - 3,
      fill: COLORS.mel
    });
    const maeInside = svgEl("text", {
      x: x0 + 18,
      y: rowY[2] + 38,
      fill: "#ffffff",
      "font-size": 26,
      "font-weight": 600,
      class: "no-halo",
      opacity: "0"
    }, "MAE");
    const qVal = svgEl("text", {
      x: x0 + qW + 16,
      y: rowY[2] + 38,
      fill: COLORS.ink,
      "font-size": 28,
      "font-weight": 600
    }, [factSpan("mel_q", F.mel_q), NBSP + "°C"]);
    const maseCalc = svgEl("text", {
      x: x0 + qW + 148,
      y: rowY[2] + 38,
      fill: COLORS.ink,
      "font-size": 26,
      "font-weight": 600,
      opacity: "0"
    }, ["MASE = ", factSpan("mel_mae_4", F.mel_mae_4), " / ", factSpan("mel_q_4", F.mel_q_4), " = ", factSpan("mel_mase", F.mel_mase)]);
    r3G.appendChild(maeCopy);
    r3G.appendChild(maeInside);
    r3G.appendChild(qVal);
    r3G.appendChild(maseCalc);
    svg.appendChild(r3G);

    // Row 4 (Build 4): Repeating yesterday’s value (grey bar) + 1.95 C at bar end
    const r4G = svgEl("g", { opacity: "0" });
    r4G.appendChild(svgEl("text", {
      x: x0 - 20,
      y: rowY[3] + 38,
      "text-anchor": "end",
      fill: COLORS.secondary,
      "font-size": 26,
      "font-weight": 400
    }, "Repeating yesterday\u2019s value"));
    const prevW = barW(mel.prevMae);
    const prevBar = svgEl("rect", {
      x: x0,
      y: rowY[3],
      width: prevW,
      height: barH,
      fill: COLORS.axis,
      style: `transform-origin: ${x0}px 0px; transform: scaleX(0);`
    });
    const prevVal = svgEl("text", {
      x: x0 + prevW + 16,
      y: rowY[3] + 38,
      fill: COLORS.secondary,
      "font-size": 28,
      "font-weight": 600
    }, [factSpan("mel_prev_mae", F.mel_prev_mae), NBSP + "°C"]);
    r4G.appendChild(prevBar);
    r4G.appendChild(prevVal);
    svg.appendChild(r4G);

    const dropDy = rowY[0] - rowY[2];

    function render(step, opts) {
      anim.finish();
      if (step === 0) {
        r1G.setAttribute("opacity", "0");
        r2G.setAttribute("opacity", "0");
        r3G.setAttribute("opacity", "0");
        r4G.setAttribute("opacity", "0");
        maeBar.style.transform = "scaleX(0)";
        rmseBar.style.transform = "scaleX(0)";
        prevBar.style.transform = "scaleX(0)";
      } else if (step === 1) {
        r1G.setAttribute("opacity", "1");
        r2G.setAttribute("opacity", "0");
        r3G.setAttribute("opacity", "0");
        r4G.setAttribute("opacity", "0");
        rmseBar.style.transform = "scaleX(0)";
        prevBar.style.transform = "scaleX(0)";
        anim.run(500, (t) => { maeBar.style.transform = `scaleX(${easeDecel(t)})`; }, null, opts.animate);
      } else if (step === 2) {
        r1G.setAttribute("opacity", "1");
        maeBar.style.transform = "scaleX(1)";
        r2G.setAttribute("opacity", "1");
        r3G.setAttribute("opacity", "0");
        r4G.setAttribute("opacity", "0");
        prevBar.style.transform = "scaleX(0)";
        anim.run(540, (t) => { rmseBar.style.transform = `scaleX(${easeDecel(t)})`; }, null, opts.animate);
      } else if (step === 3) {
        r1G.setAttribute("opacity", "1");
        maeBar.style.transform = "scaleX(1)";
        r2G.setAttribute("opacity", "1");
        rmseBar.style.transform = "scaleX(1)";
        r3G.setAttribute("opacity", "1");
        r4G.setAttribute("opacity", "0");
        prevBar.style.transform = "scaleX(0)";
        if (!opts.animate) {
          maeCopy.removeAttribute("transform");
          maeInside.setAttribute("opacity", "1");
          maseCalc.setAttribute("opacity", "1");
        } else {
          maeCopy.setAttribute("transform", `translate(0, ${dropDy.toFixed(1)})`);
          maeInside.setAttribute("opacity", "0");
          maseCalc.setAttribute("opacity", "0");
          anim.run(
            560,
            (t) => {
              const e = easeDecel(t);
              maeCopy.setAttribute("transform", `translate(0, ${(dropDy * (1 - e)).toFixed(1)})`);
            },
            () => maeCopy.removeAttribute("transform"),
            true,
            120
          );
          anim.run(
            280,
            (t) => {
              const op = String(easeDecel(t));
              maeInside.setAttribute("opacity", op);
              maseCalc.setAttribute("opacity", op);
            },
            null,
            true,
            620
          );
        }
      } else {
        r1G.setAttribute("opacity", "1");
        maeBar.style.transform = "scaleX(1)";
        r2G.setAttribute("opacity", "1");
        rmseBar.style.transform = "scaleX(1)";
        r3G.setAttribute("opacity", "1");
        maeCopy.removeAttribute("transform");
        maeInside.setAttribute("opacity", "1");
        maseCalc.setAttribute("opacity", "1");
        r4G.setAttribute("opacity", "1");
        anim.run(480, (t) => { prevBar.style.transform = `scaleX(${easeDecel(t)})`; }, null, opts.animate);
      }
    }

    return { render, finish: () => anim.finish() };
  }

  // ==================== SLIDE 11: BOTH SERIES COMPARED DOT PLOT ====================
  function createSlide11(model) {
    const svg = document.getElementById("s11-svg");
    const mel = model.melbourne;
    const app = model.appliances;
    const F = model.facts;
    const anim = createAnimator();

    const axisX0 = 352;
    const axisX1 = 1702; // 1350px = 2250px per 1.0 MASE
    const xScale = linearScale(0.6, 1.2, axisX0, axisX1);
    const axisY = 380;
    const topY = 58;

    // Only the reference line at 1.0 (no other vertical gridlines)
    const xOne = xScale(1.0);
    svg.appendChild(svgEl("line", {
      x1: xOne,
      y1: topY,
      x2: xOne,
      y2: axisY,
      stroke: COLORS.axis,
      "stroke-width": 2,
      "stroke-dasharray": "7 6"
    }));

    [0.6, 0.8, 1.0, 1.2].forEach((tick) => {
      const x = xScale(tick);
      const isOne = Math.abs(tick - 1.0) < 1e-6;
      svg.appendChild(svgEl("line", {
        x1: x,
        y1: axisY,
        x2: x,
        y2: axisY + 7,
        stroke: COLORS.axis,
        "stroke-width": 1.5
      }));
      svg.appendChild(svgEl("text", {
        x,
        y: axisY + 38,
        "text-anchor": "middle",
        fill: isOne ? COLORS.ink : COLORS.muted,
        "font-size": 26,
        "font-weight": isOne ? 600 : 400
      }, tick.toFixed(1)));
    });

    svg.appendChild(svgEl("text", {
      x: 0,
      y: axisY + 38,
      "text-anchor": "start",
      fill: COLORS.muted,
      "font-size": 26,
      "font-weight": 400
    }, "MASE"));

    svg.appendChild(svgEl("text", {
      x: xOne,
      y: 34,
      "text-anchor": "middle",
      fill: COLORS.secondary,
      "font-size": 26,
      "font-weight": 500
    }, "1 = average one-step change in training"));

    svg.appendChild(svgEl("line", {
      x1: axisX0,
      y1: axisY,
      x2: axisX1,
      y2: axisY,
      stroke: COLORS.axis,
      "stroke-width": 1.5
    }));

    const rowYs = [116, 224, 324];
    const rowLabels = [
      "Melbourne by test year",
      "Appliances by test week",
      "Repeating the last value"
    ];

    // Row 1: Melbourne by test year
    const row1G = svgEl("g", { opacity: "0" });
    row1G.appendChild(svgEl("line", { x1: axisX0, y1: rowYs[0], x2: axisX1, y2: rowYs[0], stroke: COLORS.grid, "stroke-width": 1 }));
    row1G.appendChild(svgEl("text", {
      x: 0,
      y: rowYs[0] + 9,
      fill: COLORS.ink,
      "font-size": 28,
      "font-weight": 500
    }, rowLabels[0]));

    const melDots = [
      { x: xScale(mel.mase1989), key: "mel_mase_1989", val: F.mel_mase_1989, prefix: "1989: ", side: "left" },
      { x: xScale(mel.mase1990), key: "mel_mase_1990", val: F.mel_mase_1990, prefix: "1990: ", side: "right" }
    ];
    const melDotEls = melDots.map((d) => {
      const g = svgEl("g", { opacity: "0" });
      g.appendChild(svgEl("circle", {
        cx: d.x,
        cy: rowYs[0],
        r: 9,
        fill: COLORS.mel,
        stroke: "#ffffff",
        "stroke-width": 2.5
      }));
      const isLeft = d.side === "left";
      g.appendChild(svgEl("text", {
        x: isLeft ? d.x - 18 : d.x + 18,
        y: rowYs[0] + 9,
        "text-anchor": isLeft ? "end" : "start",
        fill: COLORS.mel,
        "font-size": 26,
        "font-weight": 600
      }, [d.prefix, factSpan(d.key, d.val)]));
      row1G.appendChild(g);
      return g;
    });
    svg.appendChild(row1G);

    // Row 2: Appliances by test week (named weeks, no connecting line)
    const row2G = svgEl("g", { opacity: "0" });
    row2G.appendChild(svgEl("line", { x1: axisX0, y1: rowYs[1], x2: axisX1, y2: rowYs[1], stroke: COLORS.grid, "stroke-width": 1 }));
    row2G.appendChild(svgEl("text", {
      x: 0,
      y: rowYs[1] + 9,
      fill: COLORS.ink,
      "font-size": 28,
      "font-weight": 500
    }, rowLabels[1]));

    const appWeekSpecs = [
      { prefix: "Week 1: ", key: "app_mase_w1", val: F.app_mase_w1, mase: app.maseWeeks[0], dy: -22 },
      { prefix: "Week 2: ", key: "app_mase_w2", val: F.app_mase_w2, mase: app.maseWeeks[1], dy: 40 },
      { prefix: "Week 3: ", key: "app_mase_w3", val: F.app_mase_w3, mase: app.maseWeeks[2], dy: -22 },
      { prefix: "Week 4: ", key: "app_mase_w4", val: F.app_mase_w4, mase: app.maseWeeks[3], dy: -22 }
    ];
    const appDotEls = appWeekSpecs.map((d) => {
      const g = svgEl("g", { opacity: "0" });
      const cx = xScale(d.mase);
      g.appendChild(svgEl("circle", {
        cx,
        cy: rowYs[1],
        r: 9,
        fill: COLORS.app,
        stroke: "#ffffff",
        "stroke-width": 2.5
      }));
      g.appendChild(svgEl("text", {
        x: cx,
        y: rowYs[1] + d.dy,
        "text-anchor": "middle",
        fill: COLORS.app,
        "font-size": 26,
        "font-weight": 600
      }, [d.prefix, factSpan(d.key, d.val)]));
      row2G.appendChild(g);
      return g;
    });
    svg.appendChild(row2G);

    // Row 3: Repeating the last value (both labels on the row line, clear of the 1.0 line and axis)
    const row3G = svgEl("g", { opacity: "0" });
    row3G.appendChild(svgEl("line", { x1: axisX0, y1: rowYs[2], x2: axisX1, y2: rowYs[2], stroke: COLORS.grid, "stroke-width": 1 }));
    row3G.appendChild(svgEl("text", {
      x: 0,
      y: rowYs[2] + 9,
      fill: COLORS.ink,
      "font-size": 28,
      "font-weight": 500
    }, rowLabels[2]));

    const appPrevX = xScale(app.prevMase);
    const melPrevX = xScale(mel.prevMase);
    row3G.appendChild(svgEl("circle", {
      cx: appPrevX,
      cy: rowYs[2],
      r: 9,
      fill: "#ffffff",
      stroke: COLORS.app,
      "stroke-width": 3.2
    }));
    row3G.appendChild(svgEl("text", {
      x: appPrevX - 20,
      y: rowYs[2] + 9,
      "text-anchor": "end",
      fill: COLORS.app,
      "font-size": 26,
      "font-weight": 600
    }, ["Appliances ", factSpan("app_prev_mase", F.app_prev_mase)]));

    row3G.appendChild(svgEl("circle", {
      cx: melPrevX,
      cy: rowYs[2],
      r: 9,
      fill: "#ffffff",
      stroke: COLORS.mel,
      "stroke-width": 3.2
    }));
    row3G.appendChild(svgEl("text", {
      x: melPrevX + 20,
      y: rowYs[2] + 9,
      "text-anchor": "start",
      fill: COLORS.mel,
      "font-size": 26,
      "font-weight": 600
    }, ["Melbourne ", factSpan("mel_prev_mase", F.mel_prev_mase)]));
    svg.appendChild(row3G);

    function setRow2Complete() {
      row1G.setAttribute("opacity", "1");
      row2G.setAttribute("opacity", "1");
      melDotEls.forEach((el) => el.setAttribute("opacity", "1"));
      appDotEls.forEach((el) => el.setAttribute("opacity", "1"));
    }

    function render(step, opts) {
      anim.finish();
      if (step < 2) {
        row1G.setAttribute("opacity", "0");
        row2G.setAttribute("opacity", "0");
        row3G.setAttribute("opacity", "0");
        melDotEls.forEach((el) => el.setAttribute("opacity", "0"));
        appDotEls.forEach((el) => el.setAttribute("opacity", "0"));
      } else if (step === 2) {
        row3G.setAttribute("opacity", "0");
        if (!opts.animate) {
          setRow2Complete();
        } else {
          row1G.setAttribute("opacity", "1");
          row2G.setAttribute("opacity", "1");
          melDotEls.forEach((el) => el.setAttribute("opacity", "0"));
          appDotEls.forEach((el) => el.setAttribute("opacity", "0"));
          melDotEls.forEach((el, idx) => {
            anim.run(220, (t) => el.setAttribute("opacity", String(easeDecel(t))), null, true, idx * 180);
          });
          appDotEls.forEach((el, idx) => {
            anim.run(220, (t) => el.setAttribute("opacity", String(easeDecel(t))), null, true, 420 + idx * 180);
          });
        }
      } else {
        setRow2Complete();
        anim.run(320, (t) => row3G.setAttribute("opacity", String(easeDecel(t))), null, opts.animate);
      }
    }

    return { render, finish: () => anim.finish() };
  }

  // ==================== SLIDE 12: APPLIANCES PEAK ZOOM ====================
  function createSlide12(model) {
    const svg = document.getElementById("s12-svg");
    const barsSvg = document.getElementById("s12-bars-svg");
    const riseEl = document.getElementById("s12-rise-num");
    const fallEl = document.getElementById("s12-fall-num");
    const app = model.appliances;
    const pts = app.peakWindow;
    const F = model.facts;
    const anim = createAnimator();

    const W = 1720;
    const H = 520;
    const padL = 88;
    const padR = 44;
    const padT = 66;
    const padB = 52;
    const x0 = padL;
    const x1 = W - padR;
    const y0 = padT;
    const y1 = H - padB;

    const xScale = linearScale(0, pts.length - 1, x0, x1);
    const yScale = linearScale(0, 900, y1, y0);

    svg.appendChild(svgEl("text", {
      x: x1,
      y: 28,
      "text-anchor": "end",
      fill: COLORS.muted,
      "font-size": 26
    }, "26 May 2016, 15:20 to 18:10"));

    C.drawHorizontalGrid(svg, {
      x0,
      x1,
      yScale,
      ticks: [0, 300, 600, 900],
      unit: "Wh",
      unitY: 28
    });

    const xTicks = [];
    pts.forEach((p, i) => {
      if (p.time.endsWith(":00") || p.time.endsWith(":30")) {
        xTicks.push({ x: xScale(i), label: p.time, anchor: "middle" });
      }
    });
    C.drawXAxisTicks(svg, { y: y1, ticks: xTicks, labelOffset: 38 });

    const i1610 = pts.findIndex((p) => p.time === "16:10");
    const i1620 = pts.findIndex((p) => p.time === "16:20");
    const i1630 = pts.findIndex((p) => p.time === "16:30");
    const i1640 = pts.findIndex((p) => p.time === "16:40");
    const i1650 = pts.findIndex((p) => p.time === "16:50");

    function segPath(fromIdx, toIdx, field) {
      let d = "";
      for (let i = fromIdx; i <= toIdx; i++) {
        const x = xScale(i).toFixed(1);
        const y = yScale(pts[i][field]).toFixed(1);
        d += (i === fromIdx ? "M" : "L") + x + "," + y;
      }
      return d;
    }

    const defs = svgEl("defs");
    const clip0Rect = svgEl("rect", { x: x0 - 16, y: y0 - 16, width: 0, height: y1 - y0 + 32 });
    const clip0 = svgEl("clipPath", { id: "s12-clip-0" }, [clip0Rect]);
    const clipTailRect = svgEl("rect", { x: xScale(i1650) - 2, y: y0 - 16, width: 0, height: y1 - y0 + 32 });
    const clipTail = svgEl("clipPath", { id: "s12-clip-tail" }, [clipTailRect]);
    defs.appendChild(clip0);
    defs.appendChild(clipTail);
    svg.appendChild(defs);

    const stemG = svgEl("g");
    function makeErrorMark(idx, factKey, factVal, dirText, labelCfg) {
      const p = pts[idx];
      const x = xScale(idx);
      const yA = yScale(p.actual);
      const yF = yScale(p.forecast);
      const isOver = p.error < 0;
      const g = svgEl("g", { opacity: "0" });
      g.appendChild(svgEl("rect", {
        x: x - 18,
        y: Math.min(yA, yF),
        width: 36,
        height: Math.abs(yA - yF),
        fill: isOver ? "rgba(29, 29, 31, 0.08)" : "rgba(191, 72, 0, 0.11)"
      }));
      g.appendChild(svgEl("line", {
        x1: x,
        y1: yA,
        x2: x,
        y2: yF,
        stroke: isOver ? COLORS.ink : COLORS.app,
        "stroke-width": 2.6,
        opacity: 0.78
      }));
      if (labelCfg.leader) {
        g.appendChild(svgEl("line", {
          x1: labelCfg.leader[0],
          y1: labelCfg.leader[1],
          x2: labelCfg.leader[2],
          y2: labelCfg.leader[3],
          stroke: labelCfg.leaderColor || COLORS.axis,
          "stroke-width": 1.4
        }));
      }
      g.appendChild(svgEl("text", {
        x: labelCfg.x,
        y: labelCfg.y,
        "text-anchor": labelCfg.anchor,
        fill: isOver ? COLORS.ink : COLORS.app,
        "font-size": 26,
        "font-weight": 600
      }, [factSpan(factKey, factVal), NBSP + "Wh " + dirText]));
      stemG.appendChild(g);
      return g;
    }

    const err1630 = makeErrorMark(i1630, "peak_miss_1", F.peak_miss_1, "too low", {
      x: xScale(i1630) - 26,
      y: yScale(pts[i1630].actual) + 8,
      anchor: "end"
    });
    // Placed clearly above the 900 Wh gridline with a short vertical tick down to the 850 Wh peak
    const err1640 = makeErrorMark(i1640, "peak_miss_2", F.peak_miss_2, "too low", {
      x: xScale(i1640),
      y: 44,
      anchor: "middle",
      leader: [xScale(i1640), 52, xScale(i1640), yScale(pts[i1640].actual) - 10],
      leaderColor: COLORS.app
    });
    const err1650 = makeErrorMark(i1650, "peak_miss_3", F.peak_miss_3, "too high", {
      x: xScale(i1650) + 46,
      y: yScale(pts[i1650].forecast) + 8,
      anchor: "start",
      leader: [xScale(i1650) + 11, yScale(pts[i1650].forecast), xScale(i1650) + 38, yScale(pts[i1650].forecast)]
    });
    svg.appendChild(stemG);

    const seg0G = svgEl("g", { "clip-path": "url(#s12-clip-0)" });
    seg0G.appendChild(svgEl("path", {
      d: segPath(0, i1620, "actual"),
      fill: "none",
      stroke: COLORS.app,
      "stroke-width": 4,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    seg0G.appendChild(svgEl("path", {
      d: segPath(0, i1620, "forecast"),
      fill: "none",
      stroke: COLORS.forecast,
      "stroke-width": 3.5,
      "stroke-dasharray": "10 6",
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    for (let i = 0; i <= i1620; i++) {
      seg0G.appendChild(svgEl("circle", {
        cx: xScale(i),
        cy: yScale(pts[i].actual),
        r: 5.5,
        fill: COLORS.app,
        stroke: "#ffffff",
        "stroke-width": 2
      }));
      seg0G.appendChild(svgEl("circle", {
        cx: xScale(i),
        cy: yScale(pts[i].forecast),
        r: 5.5,
        fill: "#ffffff",
        stroke: COLORS.forecast,
        "stroke-width": 2.8
      }));
    }
    svg.appendChild(seg0G);

    // Direct line labels present from step 0 in permanently free space near 16:10
    const seriesLabelsG = svgEl("g", { opacity: "0" });
    seriesLabelsG.appendChild(svgEl("text", {
      x: xScale(i1610) - 20,
      y: yScale(pts[i1610].actual) + 9,
      "text-anchor": "end",
      fill: COLORS.app,
      "font-size": 28,
      "font-weight": 600
    }, "Actual"));
    seriesLabelsG.appendChild(svgEl("text", {
      x: xScale(i1610) + 20,
      y: yScale(pts[i1610].forecast) + 24,
      "text-anchor": "start",
      fill: COLORS.forecast,
      "font-size": 28,
      "font-weight": 600
    }, "Forecast"));
    svg.appendChild(seriesLabelsG);

    function makeStepPair(idx, beforeNode) {
      const fcG = svgEl("g", { opacity: "0" });
      fcG.appendChild(svgEl("line", {
        x1: xScale(idx - 1),
        y1: yScale(pts[idx - 1].forecast),
        x2: xScale(idx),
        y2: yScale(pts[idx].forecast),
        stroke: COLORS.forecast,
        "stroke-width": 3.5,
        "stroke-dasharray": "10 6",
        "stroke-linecap": "round"
      }));
      fcG.appendChild(svgEl("circle", {
        cx: xScale(idx),
        cy: yScale(pts[idx].forecast),
        r: 7.5,
        fill: "#ffffff",
        stroke: COLORS.forecast,
        "stroke-width": 3
      }));

      const actG = svgEl("g", { opacity: "0" });
      actG.appendChild(svgEl("line", {
        x1: xScale(idx - 1),
        y1: yScale(pts[idx - 1].actual),
        x2: xScale(idx),
        y2: yScale(pts[idx].actual),
        stroke: COLORS.app,
        "stroke-width": 4,
        "stroke-linecap": "round"
      }));
      actG.appendChild(svgEl("circle", {
        cx: xScale(idx),
        cy: yScale(pts[idx].actual),
        r: 7.5,
        fill: COLORS.app,
        stroke: "#ffffff",
        "stroke-width": 2.2
      }));

      svg.insertBefore(actG, beforeNode);
      svg.insertBefore(fcG, beforeNode);
      return { fcG, actG };
    }

    // Painter's order: later segments sit below earlier rings so dashes never enter any forecast ring
    const pair1650 = makeStepPair(i1650, seg0G);
    const pair1640 = makeStepPair(i1640, seg0G);
    const pair1630 = makeStepPair(i1630, seg0G);

    const tailG = svgEl("g", { "clip-path": "url(#s12-clip-tail)" });
    tailG.appendChild(svgEl("path", {
      d: segPath(i1650, pts.length - 1, "actual"),
      fill: "none",
      stroke: COLORS.app,
      "stroke-width": 4,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    tailG.appendChild(svgEl("path", {
      d: segPath(i1650, pts.length - 1, "forecast"),
      fill: "none",
      stroke: COLORS.forecast,
      "stroke-width": 3.5,
      "stroke-dasharray": "10 6",
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    for (let i = i1650 + 1; i < pts.length; i++) {
      tailG.appendChild(svgEl("circle", {
        cx: xScale(i),
        cy: yScale(pts[i].actual),
        r: 5.5,
        fill: COLORS.app,
        stroke: "#ffffff",
        "stroke-width": 2
      }));
      tailG.appendChild(svgEl("circle", {
        cx: xScale(i),
        cy: yScale(pts[i].forecast),
        r: 5.5,
        fill: "#ffffff",
        stroke: COLORS.forecast,
        "stroke-width": 2.8
      }));
    }
    svg.insertBefore(tailG, pair1650.actG);

    // Bottom-right 0-100% horizontal bars: only "9.1%" and "74.0%" bold and coloured
    const barAxisX0 = 4;
    const barAxisW = 812;
    const barScale = linearScale(0, 100, 0, barAxisW);
    const barAxisY = 170;

    barsSvg.appendChild(svgEl("line", {
      x1: barAxisX0,
      y1: barAxisY,
      x2: barAxisX0 + barAxisW,
      y2: barAxisY,
      stroke: COLORS.axis,
      "stroke-width": 1.5
    }));
    [0, 50, 100].forEach((pct) => {
      const x = barAxisX0 + barScale(pct);
      barsSvg.appendChild(svgEl("line", {
        x1: x,
        y1: barAxisY,
        x2: x,
        y2: barAxisY + 7,
        stroke: COLORS.axis,
        "stroke-width": 1.5
      }));
      barsSvg.appendChild(svgEl("text", {
        x,
        y: barAxisY + 34,
        "text-anchor": pct === 0 ? "start" : pct === 100 ? "end" : "middle",
        fill: COLORS.muted,
        "font-size": 26
      }, `${pct}%`));
    });

    const bar1W = barScale(app.highShare);
    const bar2W = barScale(app.highSqShare);

    const bar1Label = svgEl("text", {
      x: barAxisX0,
      y: 24,
      fill: COLORS.secondary,
      "font-size": 26,
      "font-weight": 400,
      opacity: "0"
    }, [
      svgEl("tspan", { fill: COLORS.app, "font-weight": 600 }, [factSpan("high_share", F.high_share), "%"]),
      " of the test"
    ]);
    const bar1 = svgEl("rect", {
      x: barAxisX0,
      y: 38,
      width: bar1W,
      height: 34,
      fill: COLORS.appTrain,
      style: `transform-origin: ${barAxisX0}px 0px; transform: scaleX(0);`
    });

    const bar2Label = svgEl("text", {
      x: barAxisX0,
      y: 108,
      fill: COLORS.secondary,
      "font-size": 26,
      "font-weight": 400,
      opacity: "0"
    }, [
      svgEl("tspan", { fill: COLORS.app, "font-weight": 600 }, [factSpan("high_sq_share", F.high_sq_share), "%"]),
      " of the squared error"
    ]);
    const bar2 = svgEl("rect", {
      x: barAxisX0,
      y: 122,
      width: bar2W,
      height: 34,
      fill: COLORS.app,
      style: `transform-origin: ${barAxisX0}px 0px; transform: scaleX(0);`
    });

    barsSvg.appendChild(bar1Label);
    barsSvg.appendChild(bar1);
    barsSvg.appendChild(bar2Label);
    barsSvg.appendChild(bar2);

    const seg0FullW = xScale(i1620) - (x0 - 16) + 12;
    const tailFullW = x1 - (xScale(i1650) - 2) + 20;

    function setPairState(pair, errEl, shown) {
      const v = shown ? "1" : "0";
      pair.fcG.setAttribute("opacity", v);
      pair.actG.setAttribute("opacity", v);
      errEl.setAttribute("opacity", v);
    }

    function setBarsState(s) {
      bar1.style.transform = `scaleX(${s})`;
      bar2.style.transform = `scaleX(${s})`;
      bar1Label.setAttribute("opacity", String(s));
      bar2Label.setAttribute("opacity", String(s));
    }

    function render(step, opts) {
      anim.finish();
      riseEl.textContent = F.rise_miss;
      fallEl.textContent = F.fall_miss;

      if (step === 0) {
        setPairState(pair1630, err1630, false);
        setPairState(pair1640, err1640, false);
        setPairState(pair1650, err1650, false);
        clipTailRect.setAttribute("width", "0");
        setBarsState(0);
        if (!opts.animate) {
          clip0Rect.setAttribute("width", String(seg0FullW));
          seriesLabelsG.setAttribute("opacity", "1");
        } else {
          clip0Rect.setAttribute("width", "0");
          seriesLabelsG.setAttribute("opacity", "0");
          anim.run(750, (t) => clip0Rect.setAttribute("width", String(seg0FullW * t)), null, true, 0);
          anim.run(260, (t) => seriesLabelsG.setAttribute("opacity", String(easeDecel(t))), null, true, 540);
        }
      } else if (step === 1) {
        clip0Rect.setAttribute("width", String(seg0FullW));
        seriesLabelsG.setAttribute("opacity", "1");
        setPairState(pair1650, err1650, false);
        clipTailRect.setAttribute("width", "0");
        setBarsState(0);

        if (!opts.animate) {
          setPairState(pair1630, err1630, true);
          setPairState(pair1640, err1640, true);
        } else {
          setPairState(pair1630, err1630, false);
          setPairState(pair1640, err1640, false);
          anim.run(220, (t) => pair1630.fcG.setAttribute("opacity", String(easeDecel(t))), null, true, 0);
          anim.run(220, (t) => pair1630.actG.setAttribute("opacity", String(easeDecel(t))), null, true, 260);
          anim.run(220, (t) => err1630.setAttribute("opacity", String(easeDecel(t))), null, true, 500);
          anim.run(220, (t) => pair1640.fcG.setAttribute("opacity", String(easeDecel(t))), null, true, 820);
          anim.run(220, (t) => pair1640.actG.setAttribute("opacity", String(easeDecel(t))), null, true, 1080);
          anim.run(220, (t) => err1640.setAttribute("opacity", String(easeDecel(t))), null, true, 1320);
        }
      } else if (step === 2) {
        clip0Rect.setAttribute("width", String(seg0FullW));
        seriesLabelsG.setAttribute("opacity", "1");
        setPairState(pair1630, err1630, true);
        setPairState(pair1640, err1640, true);
        setBarsState(0);

        if (!opts.animate) {
          setPairState(pair1650, err1650, true);
          clipTailRect.setAttribute("width", String(tailFullW));
        } else {
          setPairState(pair1650, err1650, false);
          clipTailRect.setAttribute("width", "0");
          anim.run(220, (t) => pair1650.fcG.setAttribute("opacity", String(easeDecel(t))), null, true, 0);
          anim.run(220, (t) => pair1650.actG.setAttribute("opacity", String(easeDecel(t))), null, true, 260);
          anim.run(220, (t) => err1650.setAttribute("opacity", String(easeDecel(t))), null, true, 500);
          anim.run(680, (t) => clipTailRect.setAttribute("width", String(tailFullW * t)), null, true, 760);
        }
      } else if (step === 3) {
        clip0Rect.setAttribute("width", String(seg0FullW));
        seriesLabelsG.setAttribute("opacity", "1");
        setPairState(pair1630, err1630, true);
        setPairState(pair1640, err1640, true);
        setPairState(pair1650, err1650, true);
        clipTailRect.setAttribute("width", String(tailFullW));
        setBarsState(0);

        if (opts.animate) {
          anim.run(
            650,
            (t) => {
              const e = easeDecel(t);
              riseEl.textContent = C.roundHalfUp(app.riseMiss * e, 0);
              fallEl.textContent = C.roundHalfUp(app.fallMiss * e, 0);
            },
            () => {
              riseEl.textContent = F.rise_miss;
              fallEl.textContent = F.fall_miss;
            },
            true
          );
        }
      } else {
        clip0Rect.setAttribute("width", String(seg0FullW));
        seriesLabelsG.setAttribute("opacity", "1");
        setPairState(pair1630, err1630, true);
        setPairState(pair1640, err1640, true);
        setPairState(pair1650, err1650, true);
        clipTailRect.setAttribute("width", String(tailFullW));

        if (!opts.animate) {
          setBarsState(1);
        } else {
          setBarsState(0);
          anim.run(
            620,
            (t) => {
              const e = easeDecel(t);
              bar1.style.transform = `scaleX(${e})`;
              bar2.style.transform = `scaleX(${e})`;
              const op = Math.max(0, (t - 0.3) / 0.7);
              bar1Label.setAttribute("opacity", String(op));
              bar2Label.setAttribute("opacity", String(op));
            },
            () => setBarsState(1),
            true
          );
        }
      }
    }

    return { render, finish: () => anim.finish() };
  }

  // ==================== SLIDE 13: 24-HOUR TRUE-SCALE STEP BARS ====================
  function createSlide13(model) {
    const svg = document.getElementById("s13-svg");
    const tableWrap = document.querySelector(".s13-table-wrap");
    const F = model.facts;
    const anim = createAnimator();

    const PITCH = 11;
    const TOTAL = 144;
    const FULL_W = TOTAL * PITCH; // 1584px exact
    const BAR_H = 44;

    // Bar 1: One Melbourne step, one day + "24 hours" in grey aligned with "144 steps"
    svg.appendChild(svgEl("text", {
      x: 0,
      y: 28,
      fill: COLORS.mel,
      "font-size": 28,
      "font-weight": 500
    }, "One Melbourne step, one day"));
    svg.appendChild(svgEl("rect", {
      x: 0,
      y: 42,
      width: FULL_W,
      height: BAR_H,
      fill: COLORS.mel
    }));
    svg.appendChild(svgEl("text", {
      x: FULL_W + 18,
      y: 73,
      fill: COLORS.muted,
      "font-size": 26,
      "font-weight": 500
    }, "24 hours"));

    // Bar 2: One Appliances step, ten minutes
    svg.appendChild(svgEl("text", {
      x: 0,
      y: 138,
      fill: COLORS.app,
      "font-size": 28,
      "font-weight": 500
    }, "One Appliances step, ten minutes"));

    svg.appendChild(svgEl("rect", {
      x: 0,
      y: 152,
      width: PITCH - 1,
      height: BAR_H,
      fill: COLORS.app
    }));

    const defs = svgEl("defs");
    const clipRect = svgEl("rect", { x: PITCH, y: 150, width: 0, height: BAR_H + 4 });
    defs.appendChild(svgEl("clipPath", { id: "s13-slivers-clip" }, [clipRect]));
    svg.appendChild(defs);

    const restG = svgEl("g", { "clip-path": "url(#s13-slivers-clip)" });
    for (let i = 1; i < TOTAL; i++) {
      restG.appendChild(svgEl("rect", {
        x: i * PITCH,
        y: 152,
        width: PITCH - 1,
        height: BAR_H,
        fill: COLORS.app
      }));
    }
    svg.appendChild(restG);

    const endLabel = svgEl("text", {
      x: FULL_W + 18,
      y: 183,
      fill: COLORS.app,
      "font-size": 26,
      "font-weight": 600,
      opacity: "0"
    }, [factSpan("step_ratio", F.step_ratio), " steps"]);
    svg.appendChild(endLabel);

    const restW = FULL_W - PITCH;

    function render(step, opts) {
      anim.finish();
      if (step < 2) {
        clipRect.setAttribute("width", "0");
        endLabel.setAttribute("opacity", "0");
        if (tableWrap) tableWrap.classList.remove("show-next");
      } else {
        if (tableWrap) tableWrap.classList.add("show-next");
        if (!opts.animate) {
          clipRect.setAttribute("width", String(restW));
          endLabel.setAttribute("opacity", "1");
        } else {
          clipRect.setAttribute("width", "0");
          endLabel.setAttribute("opacity", "0");
          anim.run(980, (t) => clipRect.setAttribute("width", String(restW * t)), null, true, 0);
          anim.run(260, (t) => endLabel.setAttribute("opacity", String(easeDecel(t))), null, true, 880);
        }
      }
    }

    return { render, finish: () => anim.finish() };
  }

  function initAll(scale, dpr) {
    if (!window.SERIES) return {};
    const model = C.computeModel(window.SERIES);
    // Function numbers name the charts; keys are the slide numbers in the deck.
    const ctrls = {
      1: createSlide1(model),
      4: createSlide2(model),
      5: createSlide3(model),
      7: createSlide4(model),
      8: createSlide5(model),
      10: createSlide6(model),
      11: createSlide7(model),
      13: createSlide8(model),
      14: createSlide9(model),
      16: createSlide10(model),
      17: createSlide11(model),
      19: createSlide12(model),
      20: createSlide13(model)
    };
    Object.values(ctrls).forEach((c) => {
      if (typeof c.resize === "function") c.resize(scale, dpr);
    });
    return ctrls;
  }

  window.SLIDES = { initAll };
})();
