#!/usr/bin/env python3
"""Playwright verification suite for the 21-slide presentation deck."""

import argparse
import concurrent.futures
import http.server
import sys
import threading
import time
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tests"))
import check_numbers  # noqa: E402

SUBPATH = "/present-ba-ki-time-series/"
SLIDE_COUNT = 21
EXPECTED_STATES = 56
VIEWPORTS = [
    (1280, 720),
    (1920, 1080),
    (1024, 768),
    (844, 390),
    (390, 844),
]


def launch_browser(playwright):
    """Launch Playwright Chromium, falling back to Chrome or a cached binary."""
    try:
        return playwright.chromium.launch()
    except Exception:
        pass
    try:
        return playwright.chromium.launch(channel="chrome")
    except Exception:
        pass
    cache_roots = [
        Path.home() / "Library" / "Caches" / "ms-playwright",
        Path.home() / ".cache" / "ms-playwright",
    ]
    for cache in cache_roots:
        if not cache.is_dir():
            continue
        candidates = sorted(
            cache.glob("chromium_headless_shell-*/**/chrome-headless-shell"),
            reverse=True,
        )
        candidates += sorted(
            cache.glob("chromium-*/**/Google Chrome for Testing"),
            reverse=True,
        )
        candidates += sorted(
            cache.glob("chromium-*/**/chrome"),
            reverse=True,
        )
        for exe in candidates:
            if exe.is_file():
                return playwright.chromium.launch(executable_path=str(exe))
    raise RuntimeError("No Chromium or Chrome executable found for Playwright")


class SubpathHandler(http.server.SimpleHTTPRequestHandler):
    """Serve the repository root under /present-ba-ki-time-series/."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path):
        parsed = urlparse(path).path
        if parsed.startswith(SUBPATH):
            rel = parsed[len(SUBPATH):]
            return super().translate_path("/" + rel)
        if parsed == SUBPATH.rstrip("/"):
            return super().translate_path("/")
        return str(ROOT / "__nonexistent_outside_subpath__")

    def log_message(self, format, *args):
        return


def start_local_server():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), SubpathHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, f"http://127.0.0.1:{port}{SUBPATH}"


def attach_monitors(page, allowed_origin, errors):
    def on_console(msg):
        if msg.type in ("error", "warning"):
            errors.append(f"console.{msg.type}: {msg.text}")

    def on_pageerror(err):
        errors.append(f"pageerror: {err}")

    def on_request(req):
        url = req.url
        if url.startswith("data:") or url.startswith("blob:"):
            return
        parsed = urlparse(url)
        origin = f"{parsed.scheme}://{parsed.netloc}"
        if origin != allowed_origin:
            errors.append(f"external request: {url}")

    def on_requestfailed(req):
        errors.append(f"failed request: {req.url} ({req.failure})")

    def on_response(resp):
        if resp.status >= 400:
            errors.append(f"HTTP {resp.status}: {resp.url}")

    page.on("console", on_console)
    page.on("pageerror", on_pageerror)
    page.on("request", on_request)
    page.on("requestfailed", on_requestfailed)
    page.on("response", on_response)


# JS audit run on the active slide at a given step:
# 1. Stage bounds overflow check for visible elements on the 1920x1080 stage
# 2. Text-to-text overlap check across visible HTML text nodes and SVG <text> nodes
# 3. Minimum computed font size >= 26 px on the 1920x1080 stage
AUDIT_SLIDE_JS = """(slideNum) => {
  const stage = document.getElementById("stage");
  const sec = document.querySelector(`.slide[data-slide="${slideNum}"]`);
  const sRect = stage.getBoundingClientRect();
  const scale = sRect.width / 1920;

  function toStage(rect) {
    return {
      x: (rect.left - sRect.left) / scale,
      y: (rect.top - sRect.top) / scale,
      w: rect.width / scale,
      h: rect.height / scale
    };
  }

  function isVisible(el) {
    let cur = el;
    while (cur && cur !== stage) {
      const cs = getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) {
        return false;
      }
      cur = cur.parentElement;
    }
    return true;
  }

  const overflows = [];
  const textBoxes = [];
  let minFont = Infinity;
  let minFontText = "";

  // Check visible HTML elements inside active slide
  const htmlEls = sec.querySelectorAll("h1, p, li, th, td, .chart-title, .kpi-hero, .kpi-counter, .kpi-large, .kpi-mid, .s4-kpi-label, .s11-kpi-title, .s11-kpi-sub, .equation, .s12-bars-title, .s6-caption");
  htmlEls.forEach((el) => {
    if (!isVisible(el)) return;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    if (fs > 0 && fs < minFont) {
      minFont = fs;
      minFontText = el.textContent.trim().slice(0, 40);
    }
    const r = toStage(el.getBoundingClientRect());
    if (r.w <= 0 || r.h <= 0) return;
    if (r.x < -2 || r.y < -2 || r.x + r.w > 1922 || r.y + r.h > 1082) {
      overflows.push({ tag: el.tagName, text: el.textContent.trim().slice(0, 35), rect: r });
    }
    // Collect tight range box for direct text content to avoid empty block box false positives
    const range = document.createRange();
    range.selectNodeContents(el);
    const rr = toStage(range.getBoundingClientRect());
    if (rr.w > 1 && rr.h > 1) {
      textBoxes.push({ el, label: el.textContent.trim().slice(0, 35), rect: rr });
    }
  });

  // Check visible SVG <text> elements inside active slide
  sec.querySelectorAll("svg text").forEach((el) => {
    if (!isVisible(el)) return;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    if (fs > 0 && fs < minFont) {
      minFont = fs;
      minFontText = el.textContent.trim().slice(0, 40);
    }
    const raw = el.getBoundingClientRect();
    if (raw.width <= 0 || raw.height <= 0) return;
    const r = toStage(raw);
    if (r.x < -2 || r.y < -2 || r.x + r.w > 1922 || r.y + r.h > 1082) {
      overflows.push({ tag: "svg:text", text: el.textContent.trim().slice(0, 35), rect: r });
    }
    // Inset slightly vertically for font ascent/descent box slack
    const tight = { x: r.x + 1, y: r.y + 3, w: Math.max(1, r.w - 2), h: Math.max(1, r.h - 6) };
    textBoxes.push({ el, label: el.textContent.trim().slice(0, 35), rect: tight });
  });

  // Check counter and controls font sizes too
  ["slide-counter", "btn-prev", "btn-next", "btn-fs"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs > 0 && fs < minFont) {
      minFont = fs;
      minFontText = el.textContent.trim();
    }
  });

  // Pairwise text overlap check (skip ancestor/descendant pairs)
  const overlaps = [];
  for (let i = 0; i < textBoxes.length; i++) {
    for (let j = i + 1; j < textBoxes.length; j++) {
      const a = textBoxes[i];
      const b = textBoxes[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const ra = a.rect;
      const rb = b.rect;
      const ox = Math.min(ra.x + ra.w, rb.x + rb.w) - Math.max(ra.x, rb.x);
      const oy = Math.min(ra.y + ra.h, rb.y + rb.h) - Math.max(ra.y, rb.y);
      if (ox > 2 && oy > 2) {
        overlaps.push([a.label, b.label, Math.round(ox), Math.round(oy)]);
      }
    }
  }

  return { overflows, overlaps, minFont, minFontText };
}"""


def run_primary_checks(url, allowed_origin, facts_map, shots_dir, all_steps):
    errors = []
    stats = {}

    with sync_playwright() as p:
        browser = launch_browser(p)
        context = browser.new_context(viewport={"width": 1920, "height": 1080})
        page = context.new_page()
        attach_monitors(page, allowed_origin, errors)

        page.goto(url, wait_until="networkidle")
        page.wait_for_timeout(120)

        # 1. Confirm slide count and total build states
        slide_count = page.locator("section.slide").count()
        if slide_count != SLIDE_COUNT:
            errors.append(f"Expected {SLIDE_COUNT} slides, found {slide_count}")
        stats["slides"] = slide_count

        step_counts = [
            page.evaluate(f"window.DECK.maxStep({i})") for i in range(1, SLIDE_COUNT + 1)
        ]
        total_states = sum(s + 1 for s in step_counts)
        if total_states != EXPECTED_STATES:
            errors.append(f"Expected {EXPECTED_STATES} build states, found {total_states}")
        stats["states"] = total_states

        # 2. Full forward walk via keyboard (testing ArrowRight, ArrowDown, PageDown, Space, Enter)
        forward_keys = ["ArrowRight", "Space", "ArrowDown", "PageDown", "Enter"]
        key_idx = 0
        visited_forward = []
        for s in range(1, SLIDE_COUNT + 1):
            for st in range(step_counts[s - 1] + 1):
                cur = page.evaluate("window.DECK.state")
                counter = page.locator("#slide-counter").text_content().strip()
                visited_forward.append((cur["slide"], cur["step"]))
                if cur["slide"] != s or cur["step"] != st:
                    errors.append(f"Forward walk expected ({s}, {st}), got ({cur['slide']}, {cur['step']})")
                if counter != f"{s} / {SLIDE_COUNT}":
                    errors.append(f"Counter expected '{s} / {SLIDE_COUNT}', got '{counter}'")
                if not (s == SLIDE_COUNT and st == step_counts[SLIDE_COUNT - 1]):
                    page.keyboard.press(forward_keys[key_idx % len(forward_keys)])
                    key_idx += 1

        if len(visited_forward) != total_states:
            errors.append(f"Forward walk visited {len(visited_forward)} states, expected {total_states}")

        # 3. Full backward walk via keyboard (ArrowLeft, ArrowUp, PageUp, Shift+Space)
        back_keys = ["ArrowLeft", "Shift+Space", "ArrowUp", "PageUp"]
        b_idx = 0
        visited_back = []
        for s in range(SLIDE_COUNT, 0, -1):
            for st in range(step_counts[s - 1], -1, -1):
                cur = page.evaluate("window.DECK.state")
                visited_back.append((cur["slide"], cur["step"]))
                if cur["slide"] != s or cur["step"] != st:
                    errors.append(f"Backward walk expected ({s}, {st}), got ({cur['slide']}, {cur['step']})")
                if not (s == 1 and st == 0):
                    page.keyboard.press(back_keys[b_idx % len(back_keys)])
                    b_idx += 1

        if visited_back != list(reversed(visited_forward)):
            errors.append("Backward walk did not mirror forward walk cleanly")

        # 4. End and Home keys
        page.keyboard.press("End")
        cur = page.evaluate("window.DECK.state")
        if cur["slide"] != SLIDE_COUNT or cur["step"] != step_counts[SLIDE_COUNT - 1]:
            errors.append(f"End key landed on {cur}, expected slide {SLIDE_COUNT}")
        page.keyboard.press("Home")
        cur = page.evaluate("window.DECK.state")
        if cur["slide"] != 1 or cur["step"] != 0:
            errors.append(f"Home key landed on {cur}, expected slide 1 step 0")

        # 5. Prev / Next buttons + Fullscreen toggle (button and F key)
        page.evaluate("document.body.classList.remove('is-idle')")
        page.locator("#btn-next").click()
        cur = page.evaluate("window.DECK.state")
        if cur["slide"] != 2 or cur["step"] != 0:
            errors.append(f"Next button landed on {cur}, expected (2, 0)")
        page.locator("#btn-prev").click()
        cur = page.evaluate("window.DECK.state")
        if cur["slide"] != 1 or cur["step"] != 0:
            errors.append(f"Prev button landed on {cur}, expected (1, 0)")
        # Trigger fullscreen toggle via F and button, checking document.fullscreenElement
        page.keyboard.press("f")
        page.wait_for_timeout(200)
        fs_after_f = page.evaluate("Boolean(document.fullscreenElement || document.webkitFullscreenElement)")
        if not fs_after_f:
            errors.append("Fullscreen key 'f' did not set document.fullscreenElement")
        page.locator("#btn-fs").click()
        page.wait_for_timeout(200)
        fs_after_btn = page.evaluate("Boolean(document.fullscreenElement || document.webkitFullscreenElement)")
        if fs_after_btn:
            errors.append("Fullscreen button click did not clear document.fullscreenElement")

        # 5b. Held key repeat check (A2 / C4): keydown with repeat: true changes nothing
        page.goto(f"{url}#4.0", wait_until="networkidle")
        rep_res = page.evaluate("""() => {
          const before = { ...window.DECK.state };
          const ev = new KeyboardEvent("keydown", {
            key: "ArrowRight",
            repeat: true,
            bubbles: true,
            cancelable: true
          });
          window.dispatchEvent(ev);
          return { before, after: { ...window.DECK.state }, prevented: ev.defaultPrevented };
        }""")
        if rep_res["after"] != rep_res["before"]:
            errors.append(
                f"Repeat keydown check (C4): repeat ArrowRight changed state from {rep_res['before']} to {rep_res['after']}"
            )
        if not rep_res["prevented"]:
            errors.append("Repeat keydown check (C4): repeat ArrowRight did not call preventDefault()")

        # 5c. Second-entry text flash check (A1 / C3): later-step build elements must start at opacity 0
        flash_bad = page.evaluate(f"""() => {{
          const bad = [];
          for (let s = 2; s < {SLIDE_COUNT}; s++) {{
            const prev = s - 1;
            window.DECK.goTo(s, window.DECK.maxStep(s), false);
            window.DECK.goTo(prev, window.DECK.maxStep(prev), false);
            window.DECK.next();
            const sec = document.querySelector(`.slide[data-slide="${{s}}"]`);
            sec.querySelectorAll("[data-build]").forEach((el) => {{
              const need = Number(el.dataset.build);
              if (need > 0) {{
                const op = parseFloat(getComputedStyle(el).opacity);
                if (op > 0.001) {{
                  bad.push(`slide ${{s}} build ${{need}}: opacity=${{op.toFixed(3)}}`);
                }}
              }}
            }});
          }}
          return bad;
        }}""")
        if flash_bad:
            errors.append(
                f"Second-entry flash check (C3): {len(flash_bad)} element(s) flashed non-zero opacity (e.g. {flash_bad[0]})"
            )

        # 6. Hash deep links (#11 and #11.2) with no animation
        page.goto(f"{url}#11", wait_until="networkidle")
        cur = page.evaluate("window.DECK.state")
        if cur["slide"] != 11 or cur["step"] != 0:
            errors.append(f"Hash #11 landed on {cur}")
        page.goto(f"{url}#11.2", wait_until="networkidle")
        cur = page.evaluate("window.DECK.state")
        if cur["slide"] != 11 or cur["step"] != 2:
            errors.append(f"Hash #11.2 landed on {cur}")

        # 7. Touch swipe navigation (left -> next, right -> prev)
        page.evaluate("""() => {
          function fire(type, x, y) {
            const ev = new Event(type, { bubbles: true });
            const pt = { clientX: x, clientY: y };
            ev.touches = type === "touchstart" ? [pt] : [];
            ev.changedTouches = [pt];
            window.dispatchEvent(ev);
          }
          fire("touchstart", 900, 400);
          fire("touchend", 600, 405);
        }""")
        cur = page.evaluate("window.DECK.state")
        if cur["slide"] != 12 or cur["step"] != 0:
            errors.append(f"Swipe left from (11, 2) landed on {cur}, expected (12, 0)")

        page.evaluate("""() => {
          function fire(type, x, y) {
            const ev = new Event(type, { bubbles: true });
            const pt = { clientX: x, clientY: y };
            ev.touches = type === "touchstart" ? [pt] : [];
            ev.changedTouches = [pt];
            window.dispatchEvent(ev);
          }
          fire("touchstart", 600, 400);
          fire("touchend", 900, 405);
        }""")
        cur = page.evaluate("window.DECK.state")
        if cur["slide"] != 11 or cur["step"] != 2:
            errors.append(f"Swipe right from (12, 0) landed on {cur}, expected (11, 2)")

        # 7b. Closing slide hides counter and progress line; slides 1, 2, 3, 20 show them
        chrome_bad = page.evaluate(f"""() => {{
          const bad = [];
          const checks = [
            {{ slide: 1, visible: true }},
            {{ slide: 2, visible: true }},
            {{ slide: 3, visible: true }},
            {{ slide: {SLIDE_COUNT - 1}, visible: true }},
            {{ slide: {SLIDE_COUNT}, visible: false }}
          ];
          const counter = document.getElementById("slide-counter");
          const track = document.querySelector(".progress-track");
          checks.forEach(({{ slide, visible }}) => {{
            window.DECK.goTo(slide, 0, false);
            const cOp = parseFloat(getComputedStyle(counter).opacity);
            const tOp = parseFloat(getComputedStyle(track).opacity);
            if (visible) {{
              if (cOp < 0.99 || tOp < 0.99) {{
                bad.push(`slide ${{slide}}: expected visible chrome, got counter=${{cOp}} track=${{tOp}}`);
              }}
            }} else {{
              if (cOp > 0.001 || tOp > 0.001) {{
                bad.push(`slide ${{slide}}: expected hidden chrome, got counter=${{cOp}} track=${{tOp}}`);
              }}
            }}
          }});
          return bad;
        }}""")
        for msg in chrome_bad:
            errors.append(f"Closing chrome visibility check: {msg}")

        # 8. Every slide and every step: overflow, overlap, min font >= 26px, live data-facts, screenshots
        page.add_style_tag(content=".controls { transition: none !important; }")
        total_facts_checked = 0
        min_font_global = 9999.0
        min_font_where = ""

        if shots_dir:
            shots_dir.mkdir(parents=True, exist_ok=True)

        for slide in range(1, SLIDE_COUNT + 1):
            max_s = step_counts[slide - 1]
            for step in range(max_s + 1):
                page.evaluate(f"window.DECK.goTo({slide}, {step}, false); document.body.classList.add('is-idle');")
                page.wait_for_timeout(30)

                audit = page.evaluate(AUDIT_SLIDE_JS, slide)
                if audit["overflows"]:
                    errors.append(f"Slide {slide} step {step} overflow: {audit['overflows'][:3]}")
                if audit["overlaps"]:
                    errors.append(f"Slide {slide} step {step} text overlap: {audit['overlaps'][:3]}")
                if audit["minFont"] < min_font_global:
                    min_font_global = audit["minFont"]
                    min_font_where = f"slide {slide} step {step} ({audit['minFontText']!r})"
                if audit["minFont"] < 26.0:
                    errors.append(
                        f"Slide {slide} step {step} font below 26px: {audit['minFont']:.1f}px ({audit['minFontText']!r})"
                    )

                if shots_dir:
                    if all_steps:
                        page.screenshot(path=str(shots_dir / f"s{slide:02d}-{step}.png"))
                    elif step == max_s:
                        page.screenshot(path=str(shots_dir / f"s{slide:02d}-{step}.png"))

            # Verify every [data-fact] element (HTML + SVG charts) at the final step of each slide
            fact_res = page.evaluate("""([slideNum, expected]) => {
              const sec = document.querySelector(`.slide[data-slide="${slideNum}"]`);
              let count = 0;
              const bad = [];
              sec.querySelectorAll("[data-fact]").forEach((el) => {
                count++;
                const k = el.getAttribute("data-fact");
                const txt = el.textContent.trim();
                if (!(k in expected)) {
                  bad.push(`unknown key ${k}`);
                } else if (txt !== expected[k]) {
                  bad.push(`${k}: got ${JSON.stringify(txt)}, want ${JSON.stringify(expected[k])}`);
                }
              });
              return { count, bad };
            }""", [slide, facts_map])
            total_facts_checked += fact_res["count"]
            for msg in fact_res["bad"]:
                errors.append(f"Slide {slide} data-fact mismatch: {msg}")

        stats["facts_checked"] = total_facts_checked
        stats["min_font"] = min_font_global
        stats["min_font_where"] = min_font_where

        # 8b. Mid-animation interruption check: rapid keys finish animations cleanly with no lost press
        page.goto(f"{url}#7.0", wait_until="networkidle")
        page.keyboard.press("ArrowRight")  # starts 1500ms heatmap fill and counter
        page.wait_for_timeout(120)
        page.keyboard.press("ArrowRight")  # interrupts Build 1 and moves immediately to Build 2
        cur = page.evaluate("window.DECK.state")
        counter_after = page.locator("#s4-counter").text_content().strip()
        if cur["slide"] != 7 or cur["step"] != 2:
            errors.append(f"Mid-animation interrupt expected (7, 2), got {cur}")
        if counter_after != facts_map["app_readings"]:
            errors.append(f"Mid-animation interrupt left counter at {counter_after!r}, want {facts_map['app_readings']!r}")

        # 8c. Per-frame animation causal order checks (Slide 14 step 4 and Slide 11 step 2)
        s9_frame_res = page.evaluate("""() => new Promise((resolve) => {
          window.DECK.goTo(14, 3, false);
          const svg = document.getElementById("s9-svg");
          const coverRect = svg.querySelector('rect[fill="#f5f5f7"]');
          const fc3Group = svg.querySelector('[data-fact="step_forecast_3"]').closest("g");
          const r2Group = svg.querySelector('[data-fact="step_actual_2"]').closest("g");
          const r3Group = svg.querySelector('[data-fact="step_actual_3"]').closest("g");
          const r2Cx = parseFloat(r2Group.querySelector("circle").getAttribute("cx"));
          const r3Cx = parseFloat(r3Group.querySelector("circle").getAttribute("cx"));
          const startCoverX = parseFloat(coverRect.getAttribute("x"));
          const plotRight = startCoverX + parseFloat(coverRect.getAttribute("width"));

          const violations = [];
          let frames = 0;
          let prevCoverX = startCoverX;
          let seen0010UncoveredBeforeFc3 = false;
          let doneFrames = 0;

          function sample(frameIdx) {
            const coverX = parseFloat(coverRect.getAttribute("x"));
            const fc3Op = parseFloat(fc3Group.getAttribute("opacity") || "1");
            const r3Op = parseFloat(r3Group.getAttribute("opacity") || "1");
            const fc3Tx = fc3Group.getAttribute("transform") || "";

            if (coverX < prevCoverX - 1) {
              violations.push(`frame ${frameIdx}: cover jumped backwards (${prevCoverX.toFixed(1)} -> ${coverX.toFixed(1)})`);
            }
            if (frameIdx === 0 && coverX - startCoverX > 40) {
              violations.push(`frame 0: cover teleported past 00:10 (${startCoverX.toFixed(1)} -> ${coverX.toFixed(1)}) before uncovering 00:10`);
            }
            if (fc3Op <= 0.01 && coverX >= r2Cx + 10) {
              seen0010UncoveredBeforeFc3 = true;
            }
            if (fc3Op > 0.01 && !seen0010UncoveredBeforeFc3) {
              violations.push(`frame ${frameIdx}: forecast 50.10 visible (opacity=${fc3Op.toFixed(2)}) before 00:10 reading was uncovered first (coverX=${coverX.toFixed(1)})`);
            }
            if (fc3Op > 0.01 && coverX < r2Cx + 10) {
              violations.push(`frame ${frameIdx}: forecast 50.10 visible while 00:10 reading is still covered (coverX=${coverX.toFixed(1)} < ${r2Cx.toFixed(1)})`);
            }
            if (coverX > r3Cx - 10 && (fc3Op < 0.99 || fc3Tx !== "")) {
              violations.push(`frame ${frameIdx}: 00:20 reading uncovered before forecast 50.10 reached 00:20 (opacity=${fc3Op.toFixed(2)}, transform=${fc3Tx})`);
            }
            prevCoverX = coverX;
            if (coverX >= plotRight - 1 && fc3Op >= 0.99 && r3Op >= 0.99) {
              doneFrames++;
            } else {
              doneFrames = 0;
            }
          }

          window.DECK.next();
          sample(0);

          const start = performance.now();
          function loop() {
            frames++;
            sample(frames);
            if (doneFrames >= 3 || performance.now() - start > 3000) {
              resolve({
                frames,
                done: doneFrames >= 3,
                violations: violations.slice(0, 5),
                totalViolations: violations.length
              });
              return;
            }
            requestAnimationFrame(loop);
          }
          requestAnimationFrame(loop);
        })""")
        if s9_frame_res["totalViolations"] > 0:
            errors.append(
                f"Slide 14 step 4 frame check ({s9_frame_res['totalViolations']} violation(s) in {s9_frame_res['frames']} frames): "
                f"{s9_frame_res['violations'][0]}"
            )
        if not s9_frame_res["done"]:
            errors.append(f"Slide 14 step 4 frame check (C1): animation did not finish (frames={s9_frame_res['frames']})")

        s7_frame_res = page.evaluate("""() => new Promise((resolve) => {
          window.DECK.goTo(11, 1, false);
          const svg = document.getElementById("s7-svg");
          const fcPath = svg.querySelector('path[stroke="#1d1d1f"]');
          const actPath = svg.querySelector('path[stroke="#0066cc"][stroke-width="3.4"]');

          function countPts(pathEl) {
            const d = (pathEl && pathEl.getAttribute("d")) || "";
            if (!d) return 0;
            return d.split(/[ML]/).filter(Boolean).length;
          }

          const violations = [];
          let frames = 0;
          let maxLead = 0;
          let doneFrames = 0;

          function sample(frameIdx) {
            const fcCount = countPts(fcPath);
            const actCount = countPts(actPath);
            const lead = fcCount - actCount;
            if (lead > maxLead) maxLead = lead;
            if (actCount > fcCount) {
              violations.push(`frame ${frameIdx}: reading appeared before its forecast (act=${actCount} > fc=${fcCount})`);
            }
            if (lead > 1) {
              violations.push(`frame ${frameIdx}: forecast ran ${lead} days ahead of last visible reading (fc=${fcCount}, act=${actCount})`);
            }
            if (fcCount >= 59 && actCount >= 59) {
              doneFrames++;
            } else {
              doneFrames = 0;
            }
          }

          window.DECK.next();
          sample(0);

          const start = performance.now();
          function loop() {
            frames++;
            sample(frames);
            if (doneFrames >= 3 || performance.now() - start > 4500) {
              resolve({
                frames,
                maxLead,
                done: doneFrames >= 3,
                violations: violations.slice(0, 5),
                totalViolations: violations.length
              });
              return;
            }
            requestAnimationFrame(loop);
          }
          requestAnimationFrame(loop);
        })""")
        if s7_frame_res["totalViolations"] > 0:
            errors.append(
                f"Slide 11 step 2 frame check ({s7_frame_res['totalViolations']} violation(s) in {s7_frame_res['frames']} frames, maxLead={s7_frame_res['maxLead']}): "
                f"{s7_frame_res['violations'][0]}"
            )
        if s7_frame_res["maxLead"] != 1 or not s7_frame_res["done"]:
            errors.append(
                f"Slide 11 step 2 frame check (C1): expected maxLead=1 and done=True, got maxLead={s7_frame_res['maxLead']} done={s7_frame_res['done']}"
            )

        # 8d. Appliances heatmap integer canvas multiple check (Slide 7, B1 / C5)
        for vw, vh, dpr in [(2560, 1440, 1), (1366, 768, 1), (1366, 768, 2)]:
            hm_ctx = browser.new_context(viewport={"width": vw, "height": vh}, device_scale_factor=dpr)
            hm_page = hm_ctx.new_page()
            attach_monitors(hm_page, allowed_origin, errors)
            hm_page.goto(f"{url}#7.1", wait_until="networkidle")
            hm_page.wait_for_timeout(40)
            dims = hm_page.evaluate("""() => {
              const c = document.getElementById("s4-canvas");
              return { w: c.width, h: c.height };
            }""")
            if dims["w"] <= 0 or dims["w"] % 1104 != 0 or dims["h"] <= 0 or dims["h"] % 576 != 0:
                errors.append(
                    f"Slide 7 heatmap canvas check (C5) at {vw}x{vh} dpr={dpr}: "
                    f"got {dims['w']}x{dims['h']}, expected whole multiples of 1104x576"
                )
            hm_ctx.close()

        # 9. Reduced motion check
        rm_context = browser.new_context(
            viewport={"width": 1920, "height": 1080},
            reduced_motion="reduce",
        )
        rm_page = rm_context.new_page()
        attach_monitors(rm_page, allowed_origin, errors)
        rm_page.goto(url, wait_until="networkidle")
        # Advance into Slide 7 Build 1 and verify counter reaches 19,735 immediately with zero delay
        rm_page.goto(f"{url}#7.0", wait_until="networkidle")
        rm_page.keyboard.press("ArrowRight")
        counter_now = rm_page.locator("#s4-counter").text_content().strip()
        if counter_now != facts_map["app_readings"]:
            errors.append(f"Reduced motion Slide 7 step 1 counter was {counter_now!r}, expected {facts_map['app_readings']!r}")
        rm_context.close()

        context.close()
        browser.close()

    return errors, stats


def check_viewport(url, allowed_origin, vw, vh):
    errors = []
    with sync_playwright() as p:
        browser = launch_browser(p)
        context = browser.new_context(viewport={"width": vw, "height": vh})
        page = context.new_page()
        attach_monitors(page, allowed_origin, errors)
        page.goto(f"{url}#17.3", wait_until="networkidle")
        page.wait_for_timeout(60)
        info = page.evaluate("""([vw, vh]) => {
          const rect = document.getElementById("stage").getBoundingClientRect();
          const docOverflowX = document.documentElement.scrollWidth > vw + 1;
          const docOverflowY = document.documentElement.scrollHeight > vh + 1;
          return {
            w: rect.width,
            h: rect.height,
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            docOverflowX,
            docOverflowY
          };
        }""", [vw, vh])
        if info["docOverflowX"] or info["docOverflowY"]:
            errors.append(f"Viewport {vw}x{vh}: page scroll overflow ({info})")
        if vh > vw:
            # Portrait: stage fits width
            if abs(info["w"] - vw) > 2.5:
                errors.append(f"Viewport {vw}x{vh}: portrait stage width {info['w']:.1f} != {vw}")
        else:
            if info["w"] > vw + 2.5 or info["h"] > vh + 2.5:
                errors.append(f"Viewport {vw}x{vh}: stage exceeds viewport ({info['w']:.1f}x{info['h']:.1f})")
        context.close()
        browser.close()
    return (vw, vh), errors


def main(argv):
    parser = argparse.ArgumentParser(description="Verify the presentation website with Playwright.")
    parser.add_argument("url", nargs="?", default=None, help="Optional URL to test instead of serving locally.")
    parser.add_argument("shots_pos", nargs="?", default=None, help="Optional directory to save PNG screenshots.")
    parser.add_argument("--shots", dest="shots_opt", default=None, help="Directory to save PNG screenshots.")
    parser.add_argument("--all-steps", action="store_true", help="Save PNGs for every slide and every build step.")
    args = parser.parse_args(argv)

    t0 = time.monotonic()
    facts_map = check_numbers.facts()

    server = None
    if args.url and args.url.strip():
        target_url = args.url.strip()
    else:
        server, target_url = start_local_server()

    parsed = urlparse(target_url)
    allowed_origin = f"{parsed.scheme}://{parsed.netloc}"
    shots_arg = args.shots_opt or args.shots_pos
    shots_dir = Path(shots_arg) if shots_arg else None

    all_errors = []
    try:
        with concurrent.futures.ThreadPoolExecutor(max_workers=len(VIEWPORTS) + 1) as pool:
            primary_future = pool.submit(
                run_primary_checks,
                target_url,
                allowed_origin,
                facts_map,
                shots_dir,
                args.all_steps,
            )
            vp_futures = [
                pool.submit(check_viewport, target_url, allowed_origin, vw, vh)
                for vw, vh in VIEWPORTS
            ]

            primary_errors, stats = primary_future.result()
            all_errors.extend(primary_errors)

            vp_ok = 0
            for fut in vp_futures:
                (vw, vh), vp_errs = fut.result()
                if vp_errs:
                    all_errors.extend(vp_errs)
                else:
                    vp_ok += 1
    finally:
        if server:
            server.shutdown()

    elapsed = time.monotonic() - t0
    print(
        f"Deck: {stats.get('slides', 0)} slides, {stats.get('states', 0)} build states, "
        f"{stats.get('facts_checked', 0)} live data-fact checks, "
        f"min font {stats.get('min_font', 0):.1f}px ({stats.get('min_font_where', '')}), "
        f"{vp_ok}/{len(VIEWPORTS)} viewports OK, {elapsed:.1f}s."
    )
    if shots_dir:
        png_count = len(list(shots_dir.glob("*.png")))
        print(f"Screenshots saved: {png_count} PNG(s) in {shots_dir}")

    if all_errors:
        for err in all_errors:
            print(f"FAIL {err}")
        print(f"FAILED: {len(all_errors)} problem(s).")
        return 1

    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
