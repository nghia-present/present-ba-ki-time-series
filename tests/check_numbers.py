#!/usr/bin/env python3
"""Check the generated data file, slide numbers and repository text."""

import json
import math
import re
import subprocess
import sys
from collections import defaultdict
from datetime import date, datetime, timedelta
from decimal import Decimal, ROUND_HALF_UP, getcontext
from html.parser import HTMLParser
from pathlib import Path

getcontext().prec = 50

ROOT = Path(__file__).resolve().parent.parent
SERIES_JS = ROOT / "assets" / "data" / "series.js"
INDEX_HTML = ROOT / "index.html"
APP_STEP = timedelta(minutes=10)
STEP_MINUTES = 10
JUMP_SIZE = 100


def dec(value):
    return value if isinstance(value, Decimal) else Decimal(str(value))


def display(value, places=0, commas=True):
    """Round half up on the exact value and add thousands commas."""
    rounded = dec(value).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)
    text = f"{rounded:.{places}f}"
    if not commas:
        return text
    sign = "-" if text.startswith("-") else ""
    if sign:
        text = text[1:]
    if "." in text:
        whole, frac = text.split(".")
        text = f"{int(whole):,}.{frac}"
    else:
        text = f"{int(text):,}"
    return sign + text


def quantile(sorted_values, p):
    """Linear interpolation between neighbours, matching the pandas default."""
    n = len(sorted_values)
    h = Decimal(n - 1) * Decimal(str(p))
    low = int(h)
    high = min(low + 1, n - 1)
    frac = h - low
    a = dec(sorted_values[low])
    b = dec(sorted_values[high])
    return a + (b - a) * frac


def mean(values):
    return sum(values, Decimal(0)) / len(values)


def ses_forecasts(alpha, level, inputs):
    a = dec(alpha)
    level = dec(level)
    out = []
    for reading in inputs:
        out.append(level)
        level = a * reading + (1 - a) * level
    return out


def variance_population(values):
    m = mean(values)
    return sum(((v - m) ** 2 for v in values), Decimal(0)) / len(values)


def load_series():
    text = SERIES_JS.read_text(encoding="utf-8")
    marker = "window.SERIES = "
    start = text.index(marker) + len(marker)
    end = text.rindex(";")
    return json.loads(text[start:end])


def compute():
    data = load_series()
    mel = data["melbourne"]
    app = data["appliances"]

    # Melbourne readings and model inputs
    mel_tenths = mel["tenths"]
    mel_start = date.fromisoformat(mel["start"])
    mel_split = int(mel["split"])
    mel_fill = {int(k): int(v) for k, v in mel["fill"].items()}
    mel_marked = [int(v) for v in mel["marked"]]
    mel_inputs = [
        dec(v) / 10 if v is not None else dec(mel_fill[i]) / 10
        for i, v in enumerate(mel_tenths)
    ]
    mel_verified = [dec(v) / 10 for v in mel_tenths if v is not None]
    mel_verified_idx = [i for i, v in enumerate(mel_tenths) if v is not None]
    mel_actual_test = [dec(v) / 10 for v in mel_tenths[mel_split:]]
    mel_forecasts = ses_forecasts(mel["alpha"], mel["level"], mel_inputs[mel_split:])
    mel_errors = [a - f for a, f in zip(mel_actual_test, mel_forecasts)]

    mel_q_pairs = []
    for i in range(1, mel_split):
        if mel_tenths[i] is not None and mel_tenths[i - 1] is not None:
            mel_q_pairs.append(abs(dec(mel_tenths[i]) / 10 - dec(mel_tenths[i - 1]) / 10))
    mel_q = mean(mel_q_pairs)
    mel_mae = mean([abs(e) for e in mel_errors])
    mel_rmse = (mean([e * e for e in mel_errors])).sqrt()
    mel_mase = mel_mae / mel_q

    mel_prev_forecasts = [mel_inputs[i - 1] for i in range(mel_split, len(mel_tenths))]
    mel_prev_errors = [a - f for a, f in zip(mel_actual_test, mel_prev_forecasts)]
    mel_prev_mae = mean([abs(e) for e in mel_prev_errors])
    mel_prev_mase = mel_prev_mae / mel_q

    mel_sorted = sorted(mel_verified)
    mel_q1, mel_median, mel_q3 = (
        quantile(mel_sorted, 0.25),
        quantile(mel_sorted, 0.50),
        quantile(mel_sorted, 0.75),
    )
    mel_fence = mel_q3 + Decimal("1.5") * (mel_q3 - mel_q1)
    mel_high_kept = sum(1 for v in mel_verified if v > mel_fence)

    by_month = defaultdict(list)
    by_year_month = defaultdict(list)
    for i in mel_verified_idx:
        day = mel_start + timedelta(days=i)
        by_month[day.month].append(mel_tenths[i])
        by_year_month[(day.year, day.month)].append(dec(mel_tenths[i]) / 10)
    monthly_calc = {"q1": [], "median": [], "q3": []}
    for month in range(1, 13):
        values = sorted(by_month[month])
        monthly_calc["q1"].append(quantile(values, 0.25) / 10)
        monthly_calc["median"].append(quantile(values, 0.50) / 10)
        monthly_calc["q3"].append(quantile(values, 0.75) / 10)
    feb_median = monthly_calc["median"][1]
    jul_median = monthly_calc["median"][6]
    feb_above_jul = True
    years = sorted({year for year, month in by_year_month if month == 1})
    for year in years:
        feb = quantile(sorted(by_year_month[(year, 2)]), 0.50)
        jul = quantile(sorted(by_year_month[(year, 7)]), 0.50)
        if not feb > jul:
            feb_above_jul = False

    mel_weights = []
    mel_plus_one = Decimal(1) - dec(mel["alpha"])
    for j in range(6):
        mel_weights.append(dec(mel["alpha"]) * (mel_plus_one ** j) * 100)

    mel_by_year = defaultdict(list)
    for offset, err in enumerate(mel_errors, start=mel_split):
        year = (mel_start + timedelta(days=offset)).year
        mel_by_year[year].append(abs(err))
    mel_mase_1989 = mean(mel_by_year[1989]) / mel_q
    mel_mase_1990 = mean(mel_by_year[1990]) / mel_q

    # Appliances readings and forecasts
    app_tens = app["tens"]
    app_start = datetime.fromisoformat(app["start"])
    app_split = int(app["split"])
    app_inputs = [dec(v) * 10 for v in app_tens]
    app_timestamps = [app_start + i * APP_STEP for i in range(len(app_tens))]
    app_actual_test = app_inputs[app_split:]
    app_forecasts = ses_forecasts(app["alpha"], app["level"], app_inputs[app_split:])
    app_errors = [a - f for a, f in zip(app_actual_test, app_forecasts)]

    app_q_pairs = [
        abs(app_inputs[i] - app_inputs[i - 1])
        for i in range(1, app_split)
    ]
    app_q = mean(app_q_pairs)
    app_mae = mean([abs(e) for e in app_errors])
    app_rmse = (mean([e * e for e in app_errors])).sqrt()
    app_mase = app_mae / app_q

    app_prev_forecasts = [app_inputs[i - 1] for i in range(app_split, len(app_tens))]
    app_prev_errors = [a - f for a, f in zip(app_actual_test, app_prev_forecasts)]
    app_prev_mae = mean([abs(e) for e in app_prev_errors])
    app_prev_mase = app_prev_mae / app_q

    app_sorted = sorted(app_inputs)
    app_q1, app_median, app_q3 = (
        quantile(app_sorted, 0.25),
        quantile(app_sorted, 0.50),
        quantile(app_sorted, 0.75),
    )
    app_fence = app_q3 + Decimal("1.5") * (app_q3 - app_q1)
    app_high_kept = sum(1 for v in app_inputs if v > app_fence)

    by_hour = defaultdict(list)
    for stamp, tens in zip(app_timestamps, app_tens):
        by_hour[stamp.hour].append(tens)
    hourly_calc = {"q1": [], "median": [], "q3": []}
    for hour in range(24):
        values = sorted(by_hour[hour])
        hourly_calc["q1"].append(quantile(values, 0.25) * 10)
        hourly_calc["median"].append(quantile(values, 0.50) * 10)
        hourly_calc["q3"].append(quantile(values, 0.75) * 10)

    first_day = app_timestamps[0].date()
    last_day = app_timestamps[-1].date()
    app_first_day = sum(1 for stamp in app_timestamps if stamp.date() == first_day)
    app_last_day = sum(1 for stamp in app_timestamps if stamp.date() == last_day)
    first_stamp = app_timestamps[0]
    last_stamp = app_timestamps[-1]
    expected_slots = int((last_stamp - first_stamp).total_seconds() // (STEP_MINUTES * 60)) + 1
    app_missing = expected_slots - len(app_tens)
    app_duplicates = len(app_timestamps) - len(set(app_timestamps))
    slots_per_day = (24 * 60) // STEP_MINUTES
    step_ratio = slots_per_day

    app_test_dates = len({stamp.date() for stamp in app_timestamps[app_split:]})
    app_test_max = max(app_actual_test)

    app_weights = []
    app_plus_one = Decimal(1) - dec(app["alpha"])
    for j in range(4):
        app_weights.append(dec(app["alpha"]) * (app_plus_one ** j) * 100)

    test_start = app_timestamps[app_split]
    by_week = defaultdict(list)
    for k, err in enumerate(app_errors):
        elapsed = (app_timestamps[app_split + k] - test_start).total_seconds()
        week = int(elapsed // (7 * 86400))
        by_week[week].append(abs(err))
    app_mase_weeks = [mean(by_week[w]) / app_q for w in range(4)]

    peak_targets = [
        datetime(2016, 5, 26, 16, 30),
        datetime(2016, 5, 26, 16, 40),
        datetime(2016, 5, 26, 16, 50),
    ]
    peak_misses = []
    for target in peak_targets:
        seconds = (target - app_start).total_seconds()
        index = int(seconds // (STEP_MINUTES * 60))
        assert int(seconds) % (STEP_MINUTES * 60) == 0
        peak_misses.append(abs(app_errors[index - app_split]))

    rise_errors = []
    fall_errors = []
    for k in range(1, len(app_actual_test)):
        change = app_actual_test[k] - app_actual_test[k - 1]
        if change >= JUMP_SIZE:
            rise_errors.append(app_errors[k])
        elif change <= -JUMP_SIZE:
            fall_errors.append(app_errors[k])
    rise_miss = abs(mean(rise_errors))
    fall_miss = abs(mean(fall_errors))
    high_idx = [k for k, value in enumerate(app_actual_test) if value > app_fence]
    high_share = Decimal(100) * len(high_idx) / len(app_actual_test)
    total_sq = sum((e * e for e in app_errors), Decimal(0))
    high_sq_share = Decimal(100) * sum((app_errors[k] ** 2 for k in high_idx), Decimal(0)) / total_sq

    facts = {
        "mel_verified": display(len(mel_verified)),
        "mel_mean": display(mean(mel_verified), 2),
        "mel_median": display(mel_median, 1),
        "mel_max": display(max(mel_verified), 1),
        "mel_high_kept": display(mel_high_kept),
        "feb_median": display(feb_median, 2),
        "jul_median": display(jul_median, 2),
        "feb_jul_diff": display(feb_median - jul_median, 2),
        "app_readings": display(len(app_tens)),
        "app_missing": display(app_missing),
        "app_duplicates": display(app_duplicates),
        "slots_per_day": display(slots_per_day),
        "step_ratio": display(step_ratio),
        "app_first_day": display(app_first_day),
        "app_last_day": display(app_last_day),
        "app_fence": display(app_fence),
        "app_high_kept": display(app_high_kept),
        "app_mean": display(mean(app_inputs), 2),
        "app_median": display(app_median),
        "app_max": display(max(app_inputs)),
        "h00_median": display(hourly_calc["median"][0]),
        "h18_median": display(hourly_calc["median"][18]),
        "h18_q1": display(hourly_calc["q1"][18]),
        "h18_q3": display(hourly_calc["q3"][18]),
        "mel_alpha": display(mel["alpha"], 3),
        "app_alpha": display(app["alpha"], 3),
        "app_one_minus_alpha": display(app_plus_one, 3),
    }
    for j, weight in enumerate(mel_weights):
        facts[f"mel_w{j}"] = display(weight, 1)
    for j, weight in enumerate(app_weights):
        facts[f"app_w{j}"] = display(weight, 1)
    facts.update({
        "mel_six_day_weight": display(sum(mel_weights[:6], Decimal(0))),
        "app_two_reading_weight": display(sum(app_weights[:2], Decimal(0))),
        "mel_train_days": display(mel_split),
        "mel_test_days": display(len(mel_tenths) - mel_split),
        "app_train_n": display(app_split),
        "app_test_n": display(len(app_tens) - app_split),
        "app_test_dates": display(app_test_dates),
        "app_test_max": display(app_test_max),
        "step_forecast_1": display(app_forecasts[0], 2),
        "step_forecast_2": display(app_forecasts[1], 2),
        "step_forecast_3": display(app_forecasts[2], 2),
        "step_actual_1": display(app_actual_test[0]),
        "step_actual_2": display(app_actual_test[1]),
        "step_actual_3": display(app_actual_test[2]),
        "mel_mae": display(mel_mae, 2),
        "mel_rmse": display(mel_rmse, 2),
        "mel_q": display(mel_q, 2),
        "mel_mase": display(mel_mase, 3),
        "mel_mae_4": display(mel_mae, 4),
        "mel_q_4": display(mel_q, 4),
        "mel_prev_mae": display(mel_prev_mae, 2),
        "mel_prev_mase": display(mel_prev_mase, 3),
        "app_mae": display(app_mae, 2),
        "app_rmse": display(app_rmse, 2),
        "app_mase": display(app_mase, 3),
        "app_prev_mase": display(app_prev_mase, 3),
        "mase_gap": display(app_mase - mel_mase, 2),
        "mel_mase_1989": display(mel_mase_1989, 3),
        "mel_mase_1990": display(mel_mase_1990, 3),
        "app_mase_w1": display(app_mase_weeks[0], 3),
        "app_mase_w2": display(app_mase_weeks[1], 3),
        "app_mase_w3": display(app_mase_weeks[2], 3),
        "app_mase_w4": display(app_mase_weeks[3], 3),
        "peak_miss_1": display(peak_misses[0]),
        "peak_miss_2": display(peak_misses[1]),
        "peak_miss_3": display(peak_misses[2]),
        "jump_size": display(JUMP_SIZE),
        "rise_miss": display(rise_miss),
        "fall_miss": display(fall_miss),
        "high_share": display(high_share, 1),
        "high_sq_share": display(high_sq_share, 1),
    })

    errors = []

    def fail(message):
        errors.append(message)

    if len(mel_tenths) != 3652:
        fail(f"Melbourne length: {len(mel_tenths)}")
    if len(app_tens) != 19735:
        fail(f"Appliances length: {len(app_tens)}")
    null_count = sum(1 for v in mel_tenths if v is None)
    if null_count != 5:
        fail(f"Melbourne nulls: {null_count}")
    if len(mel_marked) != 3:
        fail(f"Melbourne marked: {len(mel_marked)}")
    if not set(mel_marked) <= {i for i, v in enumerate(mel_tenths) if v is None}:
        fail("Melbourne marked index is not a null index")
    if set(mel_fill) != {i for i, v in enumerate(mel_tenths) if v is None}:
        fail("Melbourne fill keys do not match the null indexes")
    if len(mel_fill) != 5:
        fail(f"Melbourne fill entries: {len(mel_fill)}")

    def compare_quartiles(label, stored, calculated):
        for kind in ("q1", "median", "q3"):
            values = stored.get(kind)
            if not isinstance(values, list) or len(values) != len(calculated[kind]):
                fail(f"{label} {kind}: wrong length")
                continue
            for i, (got, want) in enumerate(zip(values, calculated[kind])):
                if got is None or dec(got) != want:
                    fail(f"{label} {kind}[{i}]: stored {got!r}, recalculated {want}")

    compare_quartiles("Melbourne monthly", mel["monthly"], monthly_calc)
    compare_quartiles("Appliances hourly", app["hourly"], hourly_calc)
    if len(years) != 10 or not feb_above_jul:
        fail("February is not above July in each of the ten years")

    mel_abs = [abs(e) for e in mel_errors]
    app_abs = [abs(e) for e in app_errors]
    if not math.isclose(
        float(mel_rmse ** 2 - mel_mae ** 2),
        float(variance_population(mel_abs)),
        rel_tol=1e-9,
        abs_tol=1e-9,
    ):
        fail("Melbourne RMSE^2 - MAE^2 does not equal variance of |e|")
    if not math.isclose(
        float(app_rmse ** 2 - app_mae ** 2),
        float(variance_population(app_abs)),
        rel_tol=1e-9,
        abs_tol=1e-9,
    ):
        fail("Appliances RMSE^2 - MAE^2 does not equal variance of |e|")

    return facts, errors


def facts():
    return compute()[0]


VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}
BLOCK_TAGS = {
    "address", "article", "aside", "blockquote", "br", "dd", "div", "dl", "dt",
    "figcaption", "figure", "footer", "h1", "h2", "h3", "h4", "h5", "h6",
    "header", "hr", "li", "main", "nav", "ol", "p", "pre", "section", "table",
    "tbody", "td", "tfoot", "th", "thead", "tr", "ul",
}
SKIP_TAGS = {"script", "style", "svg"}


class Node:
    __slots__ = ("tag", "attrs", "children", "parent")

    def __init__(self, tag, attrs, children, parent):
        self.tag = tag
        self.attrs = attrs
        self.children = children
        self.parent = parent


class TreeParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("document", {}, [], None)
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag, dict(attrs), [], self.stack[-1])
        self.stack[-1].children.append(node)
        if tag not in VOID_TAGS:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        node = Node(tag, dict(attrs), [], self.stack[-1])
        self.stack[-1].children.append(node)

    def handle_endtag(self, tag):
        if tag in VOID_TAGS:
            return
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        if data:
            self.stack[-1].children.append(data)


def descendants(node):
    for child in node.children:
        if isinstance(child, Node):
            yield child
            yield from descendants(child)


def text_content(node):
    parts = []

    def visit(current):
        for child in current.children:
            if isinstance(child, str):
                parts.append(child)
            else:
                visit(child)

    visit(node)
    return "".join(parts)


def normalize(text):
    return " ".join(text.split())


def find_slides(root):
    slides = []
    for node in descendants(root):
        if node.tag == "section" and "slide" in node.attrs.get("class", "").split():
            slides.append(node)
    return slides


def has_class(node, name):
    return name in node.attrs.get("class", "").split()


def check_slide_structure(root, slides):
    errors = []
    member_slides = [s for s in slides if has_class(s, "slide-members")]
    member_names = []
    member_ids = []
    allowed_id_nodes = set()

    if len(member_slides) != 1:
        errors.append(f"expected exactly 1 slide-members slide, found {len(member_slides)}")
    else:
        ms = member_slides[0]
        tbodies = [n for n in descendants(ms) if n.tag == "tbody"]
        if len(tbodies) != 1:
            errors.append(f"slide-members: expected 1 tbody, found {len(tbodies)}")
        else:
            rows = [c for c in tbodies[0].children if isinstance(c, Node) and c.tag == "tr"]
            if len(rows) != 6:
                errors.append(f"slide-members: expected 6 body rows, found {len(rows)}")
            for idx, row in enumerate(rows, 1):
                cells = [c for c in row.children if isinstance(c, Node) and c.tag == "td"]
                if len(cells) != 3:
                    errors.append(f"slide-members row {idx}: expected 3 cells, found {len(cells)}")
                    continue
                name_cell, id_cell, contrib_cell = cells
                if not has_class(name_cell, "member-name"):
                    errors.append(f"slide-members row {idx}: first cell missing class 'member-name'")
                if not has_class(id_cell, "member-id"):
                    errors.append(f"slide-members row {idx}: second cell missing class 'member-id'")
                else:
                    allowed_id_nodes.add(id(id_cell))
                name = normalize(text_content(name_cell))
                sid = normalize(text_content(id_cell))
                contrib = normalize(text_content(contrib_cell))
                if not name or re.search(r"\d", name):
                    errors.append(f"slide-members row {idx}: invalid member name {name!r}")
                else:
                    member_names.append(name)
                if not re.fullmatch(r"IELSIU\d{5}", sid):
                    errors.append(f"slide-members row {idx}: invalid student ID format")
                else:
                    member_ids.append(sid)
                if contrib != "100%":
                    errors.append(f"slide-members row {idx}: contribution {contrib!r}, expected '100%'")

        if len(set(member_names)) != len(member_names):
            errors.append("slide-members: duplicate member names")
        if len(set(member_ids)) != len(member_ids):
            errors.append("slide-members: duplicate student IDs")

    for node in descendants(root):
        if node.tag == "td" and has_class(node, "member-id") and id(node) not in allowed_id_nodes:
            errors.append("unexpected td.member-id outside slide-members table")

    speaker_slides = [s for s in slides if has_class(s, "slide-speaker")]
    speaker_names = []
    if len(speaker_slides) != 6:
        errors.append(f"expected exactly 6 slide-speaker slides, found {len(speaker_slides)}")
    for idx, sp in enumerate(speaker_slides, 1):
        name_nodes = [n for n in descendants(sp) if has_class(n, "speaker-name")]
        if len(name_nodes) != 1:
            errors.append(f"slide-speaker #{idx}: expected 1 speaker-name element, found {len(name_nodes)}")
            continue
        speaker_names.append(normalize(text_content(name_nodes[0])))

    if len(set(speaker_names)) != len(speaker_names):
        errors.append("slide-speaker: duplicate speaker names")
    if member_names and (len(speaker_names) != len(member_names) or set(speaker_names) != set(member_names)):
        errors.append("slide-speaker names do not match slide-members names one-to-one")

    closing_slides = [s for s in slides if has_class(s, "slide-closing")]
    if len(closing_slides) != 1:
        errors.append(f"expected exactly 1 slide-closing slide, found {len(closing_slides)}")
    else:
        cs = closing_slides[0]
        if cs is not slides[-1]:
            errors.append("slide-closing must be the last slide")
        closing_text = slide_visible_text(cs)
        if closing_text != "Thank you so much for listening":
            errors.append(f"slide-closing visible text is {closing_text!r}, expected 'Thank you so much for listening'")

    return errors


def is_page_counter(node):
    ident = " ".join(
        str(node.attrs.get(k, "")) for k in ("class", "id", "data-role")
    ).lower()
    if not any(word in ident for word in ("page", "counter", "pagination", "pager")):
        return False
    text = normalize(text_content(node))
    if not text or not re.search(r"\d", text):
        return False
    return re.fullmatch(r"(?i)(?:page|slide)?\s*\d+(?:\s*(?:/|of)\s*\d+)?", text) is not None


def slide_visible_text(slide):
    parts = []

    def visit(node):
        if node.tag in SKIP_TAGS or node.tag == "sub":
            return
        if "hidden" in node.attrs:
            return
        if "data-fact" in node.attrs:
            parts.append(" ")
            return
        if is_page_counter(node):
            parts.append(" ")
            return
        block = node.tag in BLOCK_TAGS
        if block:
            parts.append("\n")
        for child in node.children:
            if isinstance(child, str):
                parts.append(child)
            else:
                visit(child)
        if block:
            parts.append("\n")

    visit(slide)
    raw = "".join(parts).replace("\xa0", " ")
    lines = [" ".join(line.split()) for line in raw.splitlines()]
    return "\n".join(line for line in lines if line)


MINUS = chr(0x2212)
ALPHA = chr(0x03B1)
ALLOW_PATTERNS = [
    ("year", r"\b(?:19|20)\d{2}\b"),
    ("date", r"\b(?:[1-9]|[12]\d|3[01])\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\b"),
    ("clock time", r"\b(?:[01]?\d|2[0-4]):[0-5]\d\b"),
    ("list number", r"^\s*\d{1,2}[.)]\s+"),
    ("group number", r"\bGroup(?:\s+Number)?\s*:?\s*\d+\b"),
    ("page counter", r"\b\d{1,2}\s*/\s*\d{1,2}\b"),
    ("page counter words", r"\b(?:Page|Slide)\s+\d+(?:\s+of\s+\d+)?\b"),
    ("equation index", r"\bt\s*\+\s*1\b"),
    ("equation index", r"\bt\s*[-" + MINUS + r"]\s*1\b"),
    ("smoothing equation", r"\(?\s*1\s*[-" + MINUS + r"]\s*(?:" + ALPHA + r"|alpha)\s*\)?"),
    ("squared error", r"\be(?:\s*\^\s*2|\s*2)\b"),
    ("MASE threshold", r"\b[Bb]elow\s+1\b"),
    ("MASE line label", r"\b1\s*=\s*average\b"),
    ("zero Celsius", r"\b0\s*°C\b"),
]
ALLOW_PATTERNS = [
    (name, re.compile(pattern, re.IGNORECASE | re.MULTILINE))
    for name, pattern in ALLOW_PATTERNS
]


def check_page(path, facts_map):
    errors = []
    if not path.is_file():
        return [f"missing {path.relative_to(ROOT)}"], 0, 0
    parser = TreeParser()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    root = parser.root
    slides = find_slides(root)
    if not slides:
        return ['no <section class="slide"> found'], 0, 0

    slide_numbers = {id(slide): i for i, slide in enumerate(slides, 1)}

    def slide_of(node):
        while node is not None:
            if id(node) in slide_numbers:
                return slide_numbers[id(node)]
            node = node.parent
        return "outside a slide"

    fact_count = 0
    for node in descendants(root):
        if "data-fact" in node.attrs:
            fact_count += 1
            key = node.attrs.get("data-fact", "")
            shown = normalize(text_content(node))
            if key not in facts_map:
                errors.append(f"slide {slide_of(node)}: unknown data-fact key {key!r}")
            elif shown != facts_map[key]:
                errors.append(
                    f"slide {slide_of(node)}: data-fact {key!r} shows {shown!r}, expected {facts_map[key]!r}"
                )

    errors.extend(check_slide_structure(root, slides))

    for number, slide in enumerate(slides, 1):
        if has_class(slide, "slide-members"):
            continue
        remaining = slide_visible_text(slide)
        for _, pattern in ALLOW_PATTERNS:
            remaining = pattern.sub(" ", remaining)
        if re.search(r"[0-9]", remaining):
            tokens = re.findall(r"\S*[0-9]\S*", remaining)
            shown = ", ".join(repr(t) for t in tokens[:4])
            more = "" if len(tokens) <= 4 else f" (+{len(tokens) - 4} more)"
            errors.append(f"slide {number}: unmarked digit(s) {shown}{more}")

    return errors, fact_count, len(slides)


EMAIL_LIKE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
STUDENT_PATTERNS = [
    re.compile(r"\bIELSIU\d+\b", re.IGNORECASE),
    re.compile(r"\b[A-Z]{2,}\d{5,}\b"),
    re.compile(r"(?<![./\w-])\d{8,}\b"),
]


def git_paths():
    paths = []
    seen = set()
    for args in (
        ["git", "ls-files", "-z"],
        ["git", "ls-files", "--others", "--exclude-standard", "-z"],
    ):
        result = subprocess.run(args, cwd=ROOT, check=True, capture_output=True)
        for raw in result.stdout.decode("utf-8").split("\0"):
            rel = raw.replace("\\", "/")
            if rel and rel not in seen:
                seen.add(rel)
                paths.append(rel)
    return sorted(paths)


MEMBER_ID_CELL = re.compile(r'(<td\s+class="member-id">)[^<]*(</td>)')


def check_repo_text():
    errors = []
    checked = 0
    for rel in git_paths():
        if rel == "tests/check_numbers.py":
            continue
        full = ROOT / rel
        if not full.is_file():
            continue
        try:
            text = full.read_bytes().decode("utf-8")
        except UnicodeDecodeError:
            continue
        checked += 1
        if "\u2014" in text:
            errors.append(f"{rel}: contains U+2014 em dash")
        if "\u2013" in text:
            errors.append(f"{rel}: contains U+2013 en dash")
        if "\u00b7" in text:
            errors.append(f"{rel}: contains U+00B7 middle dot")
        if EMAIL_LIKE.search(text):
            errors.append(f"{rel}: contains an email-like word")
        lowered = text.lower()
        if "drive.google" in lowered:
            errors.append(f"{rel}: contains drive.google")
        if "docs.google" in lowered:
            errors.append(f"{rel}: contains docs.google")
        if "/Users/" in text:
            errors.append(f"{rel}: contains /Users/")
        id_text = MEMBER_ID_CELL.sub(r"\1\2", text) if rel == "index.html" else text
        for pattern in STUDENT_PATTERNS:
            if pattern.search(id_text):
                errors.append(f"{rel}: matches a student ID pattern")
                break
    return errors, checked


def main(argv):
    allowed = {"--json", "--data-only"}
    unknown = [arg for arg in argv if arg not in allowed]
    if unknown:
        print(f"Usage: python3 tests/check_numbers.py [--json] [--data-only]", file=sys.stderr)
        return 2
    json_mode = "--json" in argv
    data_only = "--data-only" in argv or json_mode

    facts_map, data_errors = compute()
    if json_mode:
        if data_errors:
            for error in data_errors:
                print(error, file=sys.stderr)
            return 1
        print(json.dumps(facts_map, indent=2, ensure_ascii=False))
        return 0

    errors = list(data_errors)
    print(f"Data: {len(facts_map)} facts computed, {len(data_errors)} failure(s).")
    for error in data_errors:
        print(f"FAIL {error}")

    if not data_only:
        page_errors, fact_count, slide_count = check_page(INDEX_HTML, facts_map)
        errors.extend(page_errors)
        print(f"Page: {fact_count} fact elements checked in {slide_count} slides, {len(page_errors)} failure(s).")
        for error in page_errors:
            print(f"FAIL {error}")

    repo_errors, repo_count = check_repo_text()
    errors.extend(repo_errors)
    print(f"Repository text: {repo_count} files checked, {len(repo_errors)} failure(s).")
    for error in repo_errors:
        print(f"FAIL {error}")

    if errors:
        print(f"FAILED: {len(errors)} problem(s).")
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
