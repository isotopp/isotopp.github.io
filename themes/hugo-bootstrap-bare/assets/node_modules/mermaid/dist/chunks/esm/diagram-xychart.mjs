import {
  A,
  anyComment,
  char,
  code,
  comment,
  commentAfter,
  exact,
  fold,
  keyword,
  lexTable,
  lineEnd,
  literal,
  outerRanges,
  rule,
  run,
  starting,
  tableGrammar,
  until,
  wordThen
} from "./chunk-QUG3GKO6.mjs";
import {
  TableParser
} from "./chunk-STYQ76WO.mjs";
import {
  tokenValue,
  v12Text
} from "./chunk-F7AC7CRP.mjs";
import "./chunk-XFU5HYIT.mjs";
import {
  finishDocument
} from "./chunk-JDRM4BCB.mjs";
import {
  clipSegment
} from "./chunk-UY6UHXJS.mjs";
import {
  NORMAL_WEIGHT,
  XYCHART_METRICS,
  bandScale,
  clamp,
  finiteValue,
  linePath,
  linearScale,
  place,
  spansZero,
  textMeasure,
  ticks,
  visitDrawn
} from "./chunk-RDJN6K2D.mjs";
import {
  RectUnion
} from "./chunk-NFL4NRHO.mjs";
import {
  configRanges
} from "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  kindSet,
  openSvgRoot,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  AMP,
  COLON,
  COMMA,
  CR,
  DASH,
  DOT,
  DQUOTE,
  EQUALS,
  GT,
  HASH,
  LBRACE,
  LBRACKET,
  LF,
  PERCENT,
  PLUS,
  RBRACE,
  RBRACKET,
  SEMI,
  STAR,
  UNDERSCORE,
  checkLimit,
  isDigit,
  isLetter,
  isSpace,
  isWord,
  resolveLimits,
  rotate,
  scanWhile,
  transforms,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-xychart/src/labels.ts
function xyChartLabels(model) {
  const out = [];
  if (model.title) out.push(model.title);
  const { xAxis, yAxis } = model;
  if (xAxis.title) out.push(xAxis.title);
  if (xAxis.kind === "band") out.push(...xAxis.categories);
  if (yAxis.title) out.push(yAxis.title);
  for (const p of model.plots) {
    if (p.name) out.push(p.name);
    for (const l of p.pointLabels ?? []) if (l) out.push(l);
  }
  return out;
}

// diagram-xychart/src/generated/config-defaults.ts
var xyChartConfigDefaults = {
  "useMaxWidth": true,
  "width": 700,
  "height": 500,
  "titleFontSize": 20,
  "titlePadding": 10,
  "showDataLabel": false,
  "showDataLabelOutsideBar": false,
  "showTitle": true,
  "showLegend": true,
  "legendFontSize": 14,
  "legendPadding": 10,
  "xAxis": {
    "showLabel": true,
    "labelFontSize": 14,
    "labelPadding": 5,
    "showTitle": true,
    "titleFontSize": 16,
    "titlePadding": 5,
    "showTick": true,
    "tickLength": 5,
    "tickWidth": 2,
    "showAxisLine": true,
    "axisLineWidth": 2,
    "labelRotation": 0
  },
  "yAxis": {
    "showLabel": true,
    "labelFontSize": 14,
    "labelPadding": 5,
    "showTitle": true,
    "titleFontSize": 16,
    "titlePadding": 5,
    "showTick": true,
    "tickLength": 5,
    "tickWidth": 2,
    "showAxisLine": true,
    "axisLineWidth": 2,
    "labelRotation": 0
  },
  "chartOrientation": "vertical",
  "plotReservedSpacePercent": 50
};

// diagram-xychart/src/config.ts
var XYCHART_CONFIG_INVALID = "XYCHART_CONFIG_INVALID";
var XYCHART_SECTION = "xyChart";
var {
  xAxis: X_AXIS_DEFAULTS,
  yAxis: Y_AXIS_DEFAULTS,
  chartOrientation: _orientation,
  ...TOP_LEVEL_DEFAULTS
} = xyChartConfigDefaults;
var DEFAULTS = TOP_LEVEL_DEFAULTS;
var AXIS_DEFAULTS = {
  xAxis: X_AXIS_DEFAULTS,
  yAxis: Y_AXIS_DEFAULTS
};
var quoted = (value) => typeof value === "string" ? `"${value}"` : String(JSON.stringify(value));
function invalid(warn, path, value, wants, fallback) {
  warn({
    code: XYCHART_CONFIG_INVALID,
    message: `${path} is ${quoted(value)}, not ${wants}; using ${fallback}`,
    path
  });
}
function read(defaults, given, path, warn) {
  const out = { ...defaults };
  if (!given || typeof given !== "object") return out;
  const section = given;
  const number2 = configRanges(path, XYCHART_CONFIG_INVALID, section, warn, true);
  for (const [key, d] of Object.entries(defaults)) {
    const v = section[key];
    if (v === void 0) continue;
    if (typeof d === "number") out[key] = number2(key, d);
    else if (typeof d === "boolean" && typeof v === "boolean") out[key] = v;
    else invalid(warn, `${path}.${key}`, v, `a ${typeof d}`, `the default ${String(d)}`);
  }
  return out;
}
var rotation = (deg) => deg >= -90 && deg <= 90 ? deg : 0;
var ignoreWarning = () => void 0;
function orientationOf(value, warn) {
  if (value !== void 0 && value !== "vertical" && value !== "horizontal")
    invalid(
      warn,
      `${XYCHART_SECTION}.chartOrientation`,
      value,
      '"vertical" or "horizontal"',
      '"vertical"'
    );
  return value === "horizontal" ? "horizontal" : "vertical";
}
function xyChartOptions(section, warn = ignoreWarning) {
  const axis = (key) => {
    const given = section?.[key];
    const path = `${XYCHART_SECTION}.${key}`;
    if (given !== void 0 && (given === null || typeof given !== "object"))
      invalid(warn, path, given, "an object", "the defaults");
    const options = read(AXIS_DEFAULTS[key], given, path, warn);
    return { ...options, labelRotation: rotation(options.labelRotation) };
  };
  return {
    ...read(DEFAULTS, section, XYCHART_SECTION, warn),
    chartOrientation: orientationOf(section?.chartOrientation, warn),
    xAxis: axis("xAxis"),
    yAxis: axis("yAxis")
  };
}

// diagram-xychart/src/layout/axis.ts
var { maxOuterPadding, barToTick, tickCount, initialAxisLength } = XYCHART_METRICS;
var Axis = class {
  constructor(input) {
    this.input = input;
    const { options, family, weight, texts, data } = input;
    this.rotation = options.labelRotation * Math.PI / 180;
    this.labelFont = { family, size: options.labelFontSize, weight };
    this.titleFont = { family, size: options.titleFontSize, weight };
    this.values = data.kind === "band" ? data.categories : ticks(data.domain[0], data.domain[1], tickCount);
    this.labels = this.values.map(
      (v) => data.kind === "band" ? texts.label(String(v), this.labelFont) : texts.plain(String(v), this.labelFont)
    );
    this.labelSize = texts.max(this.labels, this.labelFont);
    this.titleText = input.title ? texts.label(input.title, this.titleFont) : void 0;
    this.rescale();
  }
  position = "left";
  range = [0, initialAxisLength];
  box = { x: 0, y: 0, width: 0, height: 0 };
  showTitle = false;
  showLabel = false;
  showTick = false;
  showLine = false;
  /** v12's `outerPadding`: the range's inset at each end. */
  padding = 0;
  titleHeight = 0;
  /** v12's `normalizedLabelRotationInRad`: the config is already within ±90 (`config.ts`). */
  rotation;
  labelFont;
  titleFont;
  /** The tick values in increasing-domain order, and their measured labels. */
  values;
  labels;
  labelSize;
  titleText;
  scaleOf = () => 0;
  setPosition(position) {
    this.position = position;
    this.setRange(this.range);
  }
  setRange(range) {
    this.range = range;
    if (this.position === "left") this.box.height = range[1] - range[0];
    else this.box.width = range[1] - range[0];
    this.rescale();
  }
  setOrigin(x, y) {
    this.box.x = x;
    this.box.y = y;
  }
  /** The scale's range: the given range less the outer padding at each end. */
  paddedRange() {
    return [this.range[0] + this.padding, this.range[1] - this.padding];
  }
  /** v12 `getTickDistance`: the padded length over the tick count (duplicates counted). */
  tickDistance() {
    const [a, b] = this.paddedRange();
    return Math.abs(a - b) / Math.max(1, this.tickValues().length);
  }
  /** v12 `getAxisOuterPadding`. */
  outerPadding() {
    return this.padding;
  }
  /** v12 `recalculateOuterPaddingToDrawBar`: room for a bar at each end. */
  padForBars() {
    if (barToTick * this.tickDistance() > this.padding * 2) {
      this.padding = Math.floor(barToTick * this.tickDistance() / 2);
    }
    this.rescale();
  }
  /** The coordinate of `value` along the axis; the range start for one the axis does not have. */
  scale(value) {
    return this.scaleOf(value);
  }
  rescale() {
    const range = this.paddedRange();
    const { data } = this.input;
    if (data.kind === "band") {
      const s = bandScale(data.categories, range);
      this.scaleOf = (v) => s(String(v)) ?? range[0];
    } else {
      const s = linearScale(this.domain(), range);
      this.scaleOf = (v) => {
        const n = Number(v);
        return Number.isFinite(n) ? s(n) : range[0];
      };
    }
  }
  /** A linear domain as the scale reads it: reversed on a left axis (SVG's y runs down). */
  domain() {
    const { data } = this.input;
    if (data.kind === "band") return [0, 0];
    const [a, b] = data.domain;
    return this.position === "left" ? [b, a] : [a, b];
  }
  /** The tick values in v12's order: a left linear axis counts down. */
  tickValues() {
    return this.input.data.kind === "linear" && this.position === "left" ? [...this.values].reverse() : this.values;
  }
  tickLabels() {
    return this.input.data.kind === "linear" && this.position === "left" ? [...this.labels].reverse() : this.labels;
  }
  /**
   * v12 `calculateSpace` (`calculateSpaceIfDrawnHorizontally`/`…Vertical`, one shape): what the
   * axis takes across `available`, dropping parts that do not fit, in v12's order: the axis line,
   * the labels (whose half size along the axis sets the outer padding), the ticks, the title.
   */
  calculateSpace(available) {
    const options = this.input.options;
    const left = this.position === "left";
    const across = left ? "width" : "height";
    const along = left ? "height" : "width";
    let room = available[across];
    if (options.showAxisLine && room > options.axisLineWidth) {
      room -= options.axisLineWidth;
      this.showLine = true;
    }
    if (options.showLabel) {
      const size = this.labelSize;
      this.padding = Math.min(size[along] / 2, maxOuterPadding * available[along]);
      const need = this.labelDepth() + options.labelPadding * 2;
      if (need <= room) {
        room -= need;
        this.showLabel = true;
      }
    }
    if (options.showTick && room >= options.tickLength) {
      this.showTick = true;
      room -= options.tickLength;
    }
    if (options.showTitle && this.titleText) {
      const need = this.titleText.height + options.titlePadding * 2;
      this.titleHeight = this.titleText.height;
      if (need <= room) {
        room -= need;
        this.showTitle = true;
      }
    }
    this.box[across] = available[across] - room;
    this.box[along] = available[along];
    this.rescale();
    return { width: this.box.width, height: this.box.height };
  }
  /** How deep the labels are across the axis: their width on a left axis, else their (rotated) height. */
  labelDepth() {
    const size = this.labelSize;
    if (this.position === "left") return size.width;
    if (this.position !== "bottom" || this.rotation === 0) return size.height;
    return Math.max(
      size.height,
      Math.abs(Math.sin(this.rotation) * size.width) + Math.abs(Math.cos(this.rotation) * size.height)
    );
  }
  /** v12 `calculateOffsetByRotation`: a rotated label's shift, from the widest/tallest label. */
  rotationOffset(of) {
    if (this.rotation === 0) return 0;
    return Math.sin(this.rotation) * this.labelSize[of] / 2;
  }
  /** The axis's parts as v12 drew them (`getDrawableElementsFor{Left,Bottom,Top}Axis`). */
  result() {
    const options = this.input.options;
    const { data, ast } = this.input;
    const box = { ...this.box };
    const line = options.axisLineWidth;
    const tickLen = options.tickLength;
    const lineIn = this.showLine ? line : 0;
    const values = this.tickValues();
    const labels = this.tickLabels();
    let axisLine;
    let title;
    const tickAt = (at) => {
      if (this.position === "left") {
        const x = box.x + box.width - lineIn;
        return { x1: x, y1: at, x2: x - tickLen, y2: at };
      }
      if (this.position === "bottom") {
        const y2 = box.y + lineIn;
        return { x1: at, y1: y2, x2: at, y2: y2 + tickLen };
      }
      const y = box.y + box.height - lineIn;
      return { x1: at, y1: y, x2: at, y2: y - tickLen };
    };
    const labelAt = (at, m) => {
      if (this.position === "left") {
        const x = box.x + box.width - options.labelPadding - (this.showTick ? tickLen : 0) - lineIn;
        return place(m, { x, y: at }, "end", "middle");
      }
      if (this.position === "bottom") {
        const y2 = box.y + options.labelPadding + (this.showTick ? tickLen : 0) + lineIn + Math.abs(this.rotationOffset("width"));
        const x = at + this.rotationOffset("height");
        return place(m, { x, y: y2 }, "middle", "top", this.rotation * 180 / Math.PI);
      }
      const y = box.y + (this.showTitle ? this.titleHeight + options.titlePadding * 2 : 0) + options.labelPadding;
      return place(m, { x: at, y }, "middle", "top");
    };
    if (this.position === "left") {
      if (this.showLine) {
        const x = box.x + box.width - line / 2;
        axisLine = { x1: x, y1: box.y, x2: x, y2: box.y + box.height };
      }
      if (this.showTitle && this.titleText) {
        const at = { x: box.x + options.titlePadding, y: box.y + box.height / 2 };
        title = place(this.titleText, at, "middle", "top", 270);
      }
    } else if (this.position === "bottom") {
      if (this.showLine) {
        const y = box.y + line / 2;
        axisLine = { x1: box.x, y1: y, x2: box.x + box.width, y2: y };
      }
      if (this.showTitle && this.titleText) {
        const at = {
          x: this.range[0] + (this.range[1] - this.range[0]) / 2,
          y: box.y + box.height - options.titlePadding - this.titleHeight
        };
        title = place(this.titleText, at, "middle", "top");
      }
    } else {
      if (this.showLine) {
        const y = box.y + box.height - line / 2;
        axisLine = { x1: box.x, y1: y, x2: box.x + box.width, y2: y };
      }
      if (this.showTitle && this.titleText) {
        const at = { x: box.x + box.width / 2, y: box.y + options.titlePadding };
        title = place(this.titleText, at, "middle", "top");
      }
    }
    const ticks2 = values.map((value, i) => {
      const at = this.scale(value);
      return {
        value,
        at,
        ...this.showTick ? { line: tickAt(at) } : {},
        ...this.showLabel ? { label: labelAt(at, labels[i]) } : {}
      };
    });
    return {
      kind: data.kind,
      position: this.position,
      ...ast === void 0 ? {} : { ast },
      box,
      range: this.paddedRange(),
      outerPadding: this.padding,
      ...data.kind === "linear" ? { domain: this.domain() } : { categories: data.categories },
      ticks: ticks2,
      tickWidth: options.tickWidth,
      ...axisLine ? { line: axisLine } : {},
      lineWidth: line,
      ...title ? { title } : {}
    };
  }
};

// diagram-xychart/src/layout/clear.ts
var {
  dataLabelMargin,
  labelClearance,
  labelNudgeStep,
  labelMaxNudgeSteps,
  labelGridMinCell,
  labelGridCellCap,
  labelGridMaxSpan,
  pointLabelOffset,
  pointLabelStep
} = XYCHART_METRICS;
function lineObstacles(runs, strokeWidth) {
  const halfStroke = strokeWidth / 2;
  const out = [];
  for (const run2 of runs) {
    if (run2.length === 1) {
      const p = run2[0];
      out.push({ segment: { x1: p.x, y1: p.y, x2: p.x, y2: p.y }, halfStroke, a: p, b: p });
      continue;
    }
    for (let i = 0; i + 1 < run2.length; i++) {
      const a = run2[i];
      const b = run2[i + 1];
      out.push({ segment: { x1: a.x, y1: a.y, x2: b.x, y2: b.y }, halfStroke, a, b });
    }
  }
  return out;
}
function boxesOverlap(a, b, gap) {
  return a.x - gap < b.x + b.width && a.x + a.width + gap > b.x && a.y - gap < b.y + b.height && a.y + a.height + gap > b.y;
}
var fitsWithin = (inner, outer) => inner.x >= outer.x && inner.x + inner.width <= outer.x + outer.width && inner.y >= outer.y && inner.y + inner.height <= outer.y + outer.height;
function segmentHitsRect(s, r, pad) {
  return clipSegment(
    { x: s.x1, y: s.y1 },
    { x: s.x2 - s.x1, y: s.y2 - s.y1 },
    {
      x0: r.x - pad,
      y0: r.y - pad,
      x1: r.x + r.width + pad,
      y1: r.y + r.height + pad
    }
  ) !== void 0;
}
var samePoint = (a, b) => a.x === b.x && a.y === b.y;
function lineBounds(l) {
  const pad = l.halfStroke + labelClearance;
  const x0 = Math.min(l.segment.x1, l.segment.x2) - pad;
  const y0 = Math.min(l.segment.y1, l.segment.y2) - pad;
  const x1 = Math.max(l.segment.x1, l.segment.x2) + pad;
  const y1 = Math.max(l.segment.y1, l.segment.y2) + pad;
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}
var ObstacleGrid = class {
  constructor(plot, horizontal, expectedItems) {
    this.horizontal = horizontal;
    const span = horizontal ? plot.height : plot.width;
    this.start = horizontal ? plot.y : plot.x;
    this.cell = Math.max(labelGridMinCell, span / Math.max(1, expectedItems));
  }
  start;
  cell;
  buckets = /* @__PURE__ */ new Map();
  overflow = [];
  range(r, pad) {
    const lo = this.horizontal ? r.y : r.x;
    const size = this.horizontal ? r.height : r.width;
    const c0 = Math.floor((lo - pad - this.start) / this.cell);
    const c1 = Math.floor((lo + size + pad - this.start) / this.cell);
    return [c0, c1];
  }
  add(item, box) {
    const [c0, c1] = this.range(box, 0);
    if (c1 - c0 + 1 > labelGridMaxSpan) {
      if (this.overflow.length < labelGridCellCap) this.overflow.push(item);
      return;
    }
    for (let c = c0; c <= c1; c++) {
      let bucket = this.buckets.get(c);
      if (!bucket) {
        bucket = [];
        this.buckets.set(c, bucket);
      }
      if (bucket.length < labelGridCellCap) bucket.push(item);
    }
  }
  query(box, pad) {
    const seen = /* @__PURE__ */ new Set();
    for (const item of this.overflow) seen.add(item);
    const [c0, c1] = this.range(box, pad);
    const limit = Math.min(c1, c0 + labelGridMaxSpan);
    for (let c = c0; c <= limit; c++) {
      const bucket = this.buckets.get(c);
      if (!bucket) continue;
      for (const item of bucket) seen.add(item);
    }
    return [...seen];
  }
};
var CollisionIndex = class {
  lines;
  boxes;
  hasLines;
  hasBoxes = false;
  constructor(plot, horizontal, lineList, expectedBoxes) {
    this.lines = new ObstacleGrid(plot, horizontal, lineList.length);
    this.boxes = new ObstacleGrid(plot, horizontal, expectedBoxes);
    this.hasLines = lineList.length > 0;
    for (const l of lineList) this.lines.add(l, lineBounds(l));
  }
  addBox(box) {
    this.boxes.add(box, box);
    this.hasBoxes = true;
  }
};
function lineHits(index, box, ownPoint) {
  if (!index.hasLines) return { primary: 0, incident: 0 };
  let primary = 0;
  let incident = 0;
  for (const l of index.lines.query(box, labelClearance)) {
    const isOwn = ownPoint !== void 0 && (samePoint(l.a, ownPoint) || samePoint(l.b, ownPoint));
    const pad = isOwn ? l.halfStroke : l.halfStroke + labelClearance;
    if (!segmentHitsRect(l.segment, box, pad)) continue;
    if (isOwn) incident++;
    else primary++;
  }
  return { primary, incident };
}
function boxHits(index, box) {
  if (!index.hasBoxes) return 0;
  let count = 0;
  for (const b of index.boxes.query(box, labelClearance))
    if (boxesOverlap(box, b, labelClearance)) count++;
  return count;
}
function scoreBox(index, box, ownPoint) {
  const lh = lineHits(index, box, ownPoint);
  return { primary: lh.primary + boxHits(index, box), incident: lh.incident };
}
function placeHorizontalBarLabel(m, bar, tipReversed, offset, outside) {
  const y = bar.y + bar.height / 2;
  const dir = outside ? 1 : -1;
  if (tipReversed) {
    return place(m, { x: bar.x - dir * offset, y }, outside ? "end" : "start", "middle");
  }
  return place(m, { x: bar.x + bar.width + dir * offset, y }, outside ? "start" : "end", "middle");
}
function placeVerticalBarLabel(m, bar, tipReversed, offset, outside) {
  const x = bar.x + bar.width / 2;
  const dir = outside ? 1 : -1;
  if (tipReversed) {
    const y2 = bar.y + bar.height + dir * offset;
    return place(m, { x, y: y2 }, "middle", outside ? "hanging" : "alphabetic");
  }
  const y = bar.y - dir * offset;
  return place(m, { x, y }, "middle", outside ? "alphabetic" : "hanging");
}
function placeBarLabel(spec, offset, outside, markOutside) {
  const placed = spec.horizontal ? placeHorizontalBarLabel(spec.measured, spec.bar, spec.tipReversed, offset, outside) : placeVerticalBarLabel(spec.measured, spec.bar, spec.tipReversed, offset, outside);
  return markOutside === void 0 ? placed : { ...placed, outside: markOutside };
}
function insideBarCandidates(spec, startOffset, markOutside) {
  const span = spec.horizontal ? spec.bar.width : spec.bar.height;
  const step = Math.max(labelNudgeStep, (span - startOffset) / labelMaxNudgeSteps);
  const out = [];
  for (let off = startOffset; off <= span; off += step) {
    const c = placeBarLabel(spec, off, false, markOutside);
    if (fitsWithin(c.box, spec.bar)) out.push(c);
  }
  return out;
}
function outsideBarCandidates(spec, startOffset, markOutside) {
  const out = [];
  const offsets = [startOffset, startOffset + labelNudgeStep, startOffset + 2 * labelNudgeStep];
  for (const off of offsets) {
    const c = placeBarLabel(spec, off, true, markOutside);
    if (fitsWithin(c.box, spec.plot)) out.push(c);
  }
  return out;
}
function coveredBy(box, laterBars) {
  if (!laterBars) return false;
  return laterBars.query(box, 0).some((b) => boxesOverlap(box, b, 0));
}
function scanBarCandidates(candidates, index, laterBars, best, bestScore) {
  let coveredClear;
  let curBest = best;
  let curScore = bestScore;
  for (const candidate of candidates) {
    const score = scoreBox(index, candidate.box).primary;
    if (score === 0) {
      if (!coveredBy(candidate.box, laterBars))
        return { clear: candidate, coveredClear, best: curBest, bestScore: curScore };
      coveredClear ??= candidate;
    } else if (score < curScore) {
      curBest = candidate;
      curScore = score;
    }
  }
  return { clear: void 0, coveredClear, best: curBest, bestScore: curScore };
}
function outsideFitsPlot(box, input) {
  const { plot, horizontal, tipReversed } = input;
  if (horizontal) return tipReversed ? box.x >= plot.x : box.x + box.width <= plot.x + plot.width;
  return tipReversed ? box.y + box.height <= plot.y + plot.height : box.y >= plot.y;
}
function placeInsideFallback(input) {
  const { index, laterBars } = input;
  const def = placeBarLabel(input, dataLabelMargin, false, false);
  const defHits = scoreBox(index, def.box).primary;
  if (defHits === 0) return def;
  const alts = insideBarCandidates(input, dataLabelMargin + labelNudgeStep, false);
  const found = scanBarCandidates(alts, index, laterBars, def, defHits);
  return found.clear ?? found.coveredClear ?? found.best;
}
function placeForcedOutside(input) {
  const { index, laterBars } = input;
  const def = placeBarLabel(input, dataLabelMargin, true, true);
  const defHits = scoreBox(index, def.box).primary;
  if (defHits === 0) return def;
  const alts = outsideBarCandidates(input, dataLabelMargin + labelNudgeStep, true);
  const found = scanBarCandidates(alts, index, laterBars, def, defHits);
  return found.clear ?? found.coveredClear ?? found.best;
}
function placeBarDataLabel(input) {
  if (input.forceOutside) return placeForcedOutside(input);
  const { preferOutside, index, laterBars } = input;
  const def = placeBarLabel(input, dataLabelMargin, preferOutside);
  if (preferOutside && !outsideFitsPlot(def.box, input)) return placeInsideFallback(input);
  const defHits = scoreBox(index, def.box).primary;
  if (defHits === 0) return def;
  const preferred = preferOutside ? outsideBarCandidates(input, dataLabelMargin + labelNudgeStep) : insideBarCandidates(input, dataLabelMargin + labelNudgeStep);
  const first = scanBarCandidates(preferred, index, laterBars, def, defHits);
  if (first.clear) return first.clear;
  const opposite = preferOutside ? insideBarCandidates(input, dataLabelMargin, false) : outsideBarCandidates(input, dataLabelMargin, true);
  const second = scanBarCandidates(opposite, index, laterBars, first.best, first.bestScore);
  if (second.clear) return second.clear;
  return first.coveredClear ?? second.best;
}
function defaultPointLabel(p, m, horizontal) {
  return horizontal ? place(m, { x: p.x + pointLabelOffset, y: p.y }, "start", "middle") : place(m, { x: p.x, y: p.y - pointLabelOffset }, "middle", "middle");
}
function pointLabelAlternatives(p, m, horizontal) {
  const far = pointLabelOffset + pointLabelStep;
  const farther = pointLabelOffset + 2 * pointLabelStep;
  if (horizontal) {
    return [
      place(m, { x: p.x - pointLabelOffset, y: p.y }, "end", "middle"),
      place(m, { x: p.x, y: p.y - pointLabelOffset }, "middle", "middle"),
      place(m, { x: p.x, y: p.y + pointLabelOffset }, "middle", "middle"),
      place(m, { x: p.x + far, y: p.y }, "start", "middle"),
      place(m, { x: p.x - far, y: p.y }, "end", "middle"),
      place(m, { x: p.x, y: p.y - far }, "middle", "middle"),
      place(m, { x: p.x, y: p.y + far }, "middle", "middle")
    ];
  }
  return [
    place(m, { x: p.x, y: p.y + pointLabelOffset }, "middle", "middle"),
    place(m, { x: p.x, y: p.y - far }, "middle", "middle"),
    place(m, { x: p.x, y: p.y + far }, "middle", "middle"),
    place(m, { x: p.x + pointLabelOffset, y: p.y }, "start", "middle"),
    place(m, { x: p.x - pointLabelOffset, y: p.y }, "end", "middle"),
    place(m, { x: p.x, y: p.y - farther }, "middle", "middle"),
    place(m, { x: p.x, y: p.y + farther }, "middle", "middle")
  ];
}
var betterScore = (a, b) => a.primary < b.primary || a.primary === b.primary && a.incident < b.incident;
function resolvePointLabels(input) {
  const { pending, horizontal, index } = input;
  const out = [];
  for (const { point, measured } of pending) {
    const def = defaultPointLabel(point, measured, horizontal);
    const defScore = scoreBox(index, def.box, point);
    const chosen = defScore.primary === 0 ? def : pickPointCandidate(
      def,
      defScore,
      pointLabelAlternatives(point, measured, horizontal),
      point,
      input
    );
    out.push(chosen);
    index.addBox(chosen.box);
  }
  return out;
}
function pickPointCandidate(def, defScore, alts, point, ctx) {
  const { plot, canvas, index } = ctx;
  let best = def;
  let bestScore = defScore;
  let clearInCanvas;
  for (const candidate of alts) {
    if (!fitsWithin(candidate.box, canvas)) continue;
    const score = scoreBox(index, candidate.box, point);
    if (score.primary === 0 && score.incident === 0) {
      if (fitsWithin(candidate.box, plot)) return candidate;
      clearInCanvas ??= candidate;
    }
    if (betterScore(score, bestScore)) {
      best = candidate;
      bestScore = score;
    }
  }
  return clearInCanvas ?? best;
}

// diagram-xychart/src/layout/legend.ts
var { legendMarker, legendItemSpacing, legendMarkerSpacing } = XYCHART_METRICS;
var extraLines = (m) => Math.max(0, m.height - m.lineHeight);
var Legend = class {
  constructor(model, options, font, texts, lineWidth) {
    this.options = options;
    this.font = font;
    this.texts = texts;
    this.lineWidth = lineWidth;
    const size = options.legendFontSize;
    this.marker = size * legendMarker;
    this.markerSpacing = size * legendMarkerSpacing;
    this.itemSpacing = size * legendItemSpacing;
    this.named = options.showLegend ? model.plots.filter((p) => p.name).map((plot) => ({ plot, text: texts.label(plot.name, font) })) : [];
  }
  rows = [];
  box = { x: 0, y: 0, width: 0, height: 0 };
  marker;
  markerSpacing;
  itemSpacing;
  named;
  calculateSpace(available) {
    const n = this.named.length;
    if (n === 0) return { width: 0, height: 0 };
    const text = this.texts.max(
      this.named.map((r) => r.text),
      this.font
    );
    const pad = this.options.legendPadding;
    const width = pad * 2 + this.marker + this.markerSpacing + text.width;
    let extra = 0;
    for (const r of this.named) extra += extraLines(r.text);
    const height = pad * 2 + n * this.options.legendFontSize + extra + (n - 1) * this.itemSpacing;
    if (width <= available.width && height <= available.height) {
      this.box.width = width;
      this.box.height = height;
      this.rows = this.named;
    }
    return { width: this.box.width, height: this.box.height };
  }
  setOrigin(x, y) {
    this.box.x = x;
    this.box.y = y;
  }
  result() {
    if (this.rows.length === 0) return void 0;
    const pad = this.options.legendPadding;
    const x = this.box.x + pad;
    let y = this.box.y + pad;
    const rows = this.rows.map(({ plot, text }) => {
      const mid = y + this.marker / 2;
      const at = { x: x + this.marker + this.markerSpacing, y: mid + extraLines(text) / 2 };
      const marker = plot.kind === "bar" ? { swatch: { x, y, width: this.marker, height: this.marker } } : {
        stroke: { x1: x, y1: mid, x2: x + this.marker, y2: mid },
        strokeWidth: this.lineWidth
      };
      const row = {
        index: plot.index,
        ast: plot.ast,
        kind: plot.kind,
        ...marker,
        label: place(text, at, "start", "middle")
      };
      y += this.options.legendFontSize + extraLines(text) + this.itemSpacing;
      return row;
    });
    return { legend: { box: { ...this.box }, rows } };
  }
};

// diagram-xychart/src/layout/layout.ts
var XYCHART_MISSING_VALUE = "XYCHART_MISSING_VALUE";
var XYCHART_EMPTY_RANGE = "XYCHART_EMPTY_RANGE";
var XYCHART_LABEL_TOO_SMALL = "XYCHART_LABEL_TOO_SMALL";
var {
  barPadding,
  pointLabelFontSize,
  dataLabelCharWidth,
  dataLabelMargin: dataLabelMargin2,
  dataLabelStart,
  dataLabelStep,
  dataLabelMinSize
} = XYCHART_METRICS;
function layoutXyChart(model, ctx) {
  const options = xyChartOptions(
    ctx.config[XYCHART_SECTION],
    ctx.warn
  );
  const warn = once(ctx.warn ?? ignoreWarning);
  const family = ctx.theme.value("fontFamily");
  const labels = {
    config: ctx.config,
    warn: (w) => warn(w.code, w.message, []),
    inline: ctx.inline
  };
  const texts = textMeasure(
    ctx.measurer,
    ctx.inline,
    (text, o) => readLabel(text, o, labels),
    model.markdownStrings
  );
  const orientation2 = model.orientation ?? options.chartOrientation;
  const horizontal = orientation2 === "horizontal";
  const x = model.xAxis;
  const xData = x.kind === "band" ? { kind: "band", categories: x.categories } : { kind: "linear", domain: [finiteValue(x.min), finiteValue(x.max)] };
  const yData = {
    kind: "linear",
    domain: [finiteValue(model.yAxis.min), finiteValue(model.yAxis.max)]
  };
  const emptyAxes = [
    ...xData.kind === "linear" && xData.domain[0] === xData.domain[1] ? [x.ast] : [],
    ...yData.domain[0] === yData.domain[1] ? [model.yAxis.ast] : []
  ];
  if (emptyAxes.length > 0)
    warn(
      XYCHART_EMPTY_RANGE,
      "An axis range is empty (min = max): its values are drawn at the axis middle",
      emptyAxes
    );
  const font = (size) => ({ family, size, weight: NORMAL_WEIGHT });
  const axisOf = (data, title2, ast, which) => new Axis({
    data,
    title: title2,
    ...ast === void 0 ? {} : { ast },
    options: options[which],
    family,
    weight: NORMAL_WEIGHT,
    texts
  });
  const xAxis = axisOf(xData, x.title, x.ast, "xAxis");
  const yAxis = axisOf(yData, model.yAxis.title, model.yAxis.ast, "yAxis");
  const lineWidth = ctx.theme.number("xyChartLineWidth");
  const legend = new Legend(model, options, font(options.legendFontSize), texts, lineWidth);
  const titleText = model.title ? texts.label(model.title, font(options.titleFontSize)) : void 0;
  const title = new Title(titleText, options);
  const plot = allotSpace(options, horizontal, { title, xAxis, yAxis, legend });
  if (model.plots.some((p) => p.kind === "bar")) xAxis.padForBars();
  const missing = /* @__PURE__ */ new Set();
  const labelled = buildPlots(model.plots, {
    plot,
    axes: { xAxis, yAxis },
    options,
    horizontal,
    fromZero: spansZero(yData.domain),
    yInverted: yData.domain[0] > yData.domain[1],
    family,
    texts,
    missing,
    lineWidth
  });
  if (missing.size > 0)
    warn(
      XYCHART_MISSING_VALUE,
      "A plot has fewer values than categories: those points are not drawn",
      [...missing]
    );
  const barPlots = labelled.filter(
    (p) => p.kind === "bar" && p.bars.length > 0
  );
  if (options.showDataLabel && barPlots.length > 0 && barPlots.every((p) => !p.dataLabels.length))
    warn(
      XYCHART_LABEL_TOO_SMALL,
      "No bar has room for a data label: none are drawn",
      barPlots.map((p) => p.ast)
    );
  const layout = {
    orientation: orientation2,
    useMaxWidth: options.useMaxWidth,
    width: options.width,
    height: options.height,
    plot,
    xAxis: xAxis.result(),
    yAxis: yAxis.result(),
    plots: labelled,
    ...legend.result() ?? {},
    ...title.result() ?? {}
  };
  return { ...layout, bounds: boundsOf(layout) };
}
function once(sink) {
  const seen = /* @__PURE__ */ new Set();
  return (code2, message, astIds) => {
    if (seen.has(code2)) return;
    seen.add(code2);
    const ids = astIds.filter((id) => id !== void 0);
    sink({ code: code2, message, ...ids.length > 0 ? { astIds: ids } : {} });
  };
}
var Title = class {
  constructor(text, options) {
    this.text = text;
    this.options = options;
  }
  shown = false;
  box = { x: 0, y: 0, width: 0, height: 0 };
  titleWidth = 0;
  calculateSpace(available) {
    const t = this.text;
    if (t) {
      const width = Math.max(t.width, available.width);
      const height = t.height + 2 * this.options.titlePadding;
      if (height <= available.height && this.options.showTitle) {
        this.box.width = width;
        this.box.height = height;
        this.titleWidth = t.width;
        this.shown = true;
      }
    }
    return { width: this.box.width, height: this.box.height };
  }
  /** Centred over `[start, end]`, shifted to stay inside the canvas (`chartTitle.ts:64-72`). */
  alignTo(start, end) {
    const half = Math.min(this.titleWidth, this.options.width) / 2;
    const center = Math.min(Math.max((start + end) / 2, half), this.options.width - half);
    this.box.x = center - half;
    this.box.width = half * 2;
  }
  result() {
    if (!this.shown || !this.text) return void 0;
    const at = { x: this.box.x + this.box.width / 2, y: this.box.y + this.box.height / 2 };
    return { title: place(this.text, at, "middle", "middle") };
  }
};
function allotSpace(options, horizontal, c) {
  const { title, xAxis, yAxis, legend } = c;
  let width = options.width;
  let height = options.height;
  let plotWidth = Math.floor(width * options.plotReservedSpacePercent / 100);
  let plotHeight = Math.floor(height * options.plotReservedSpacePercent / 100);
  width -= plotWidth;
  height -= plotHeight;
  const titleHeight = title.calculateSpace({ width: options.width, height }).height;
  height -= titleHeight;
  let plotX;
  let plotY;
  if (horizontal) {
    xAxis.setPosition("left");
    plotX = xAxis.calculateSpace({ width, height }).width;
    width -= plotX;
    yAxis.setPosition("top");
    const yHeight = yAxis.calculateSpace({ width, height }).height;
    height -= yHeight;
    plotY = titleHeight + yHeight;
  } else {
    plotY = titleHeight;
    xAxis.setPosition("bottom");
    height -= xAxis.calculateSpace({ width, height }).height;
    yAxis.setPosition("left");
    plotX = yAxis.calculateSpace({ width, height }).width;
    width -= plotX;
  }
  const legendSize = legend.calculateSpace({ width, height: plotHeight });
  width -= legendSize.width;
  if (width > 0) plotWidth += width;
  if (height > 0) plotHeight += height;
  title.alignTo(plotX, plotX + plotWidth);
  legend.setOrigin(plotX + plotWidth, plotY + Math.max((plotHeight - legendSize.height) / 2, 0));
  if (horizontal) {
    yAxis.setRange([plotX, plotX + plotWidth]);
    yAxis.setOrigin(plotX, titleHeight);
    xAxis.setRange([plotY, plotY + plotHeight]);
    xAxis.setOrigin(0, plotY);
  } else {
    xAxis.setRange([plotX, plotX + plotWidth]);
    xAxis.setOrigin(plotX, plotY + plotHeight);
    yAxis.setRange([plotY, plotY + plotHeight]);
    yAxis.setOrigin(0, plotY);
  }
  return { x: plotX, y: plotY, width: plotWidth, height: plotHeight };
}
function barPlot(plot, box, { xAxis, yAxis }, horizontal, fromZero, missing) {
  const size = Math.min(xAxis.outerPadding() * 2, xAxis.tickDistance()) * (1 - barPadding);
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  const axisEdge = horizontal ? box.x : bottom;
  const base = fromZero ? clamp(yAxis.scale(0), horizontal ? box.x : box.y, horizontal ? right : bottom) : axisEdge;
  const bars = [];
  plot.data.forEach((d, datum) => {
    if (d.y === void 0) {
      missing.add(plot.ast);
      return;
    }
    const value = finiteValue(d.y);
    const lo = xAxis.scale(d.x) - size / 2;
    if (horizontal) {
      const end = clamp(yAxis.scale(value), box.x, right);
      const [y, height] = within(lo, size, box.y, bottom);
      bars.push({ datum, value, x: Math.min(base, end), y, width: Math.abs(end - base), height });
    } else {
      const end = clamp(yAxis.scale(value), box.y, bottom);
      const [x, width] = within(lo, size, box.x, right);
      bars.push({ datum, value, x, y: Math.min(base, end), width, height: Math.abs(base - end) });
    }
  });
  return { kind: "bar", index: plot.index, ast: plot.ast, bars, dataLabels: [] };
}
function within(start, size, lo, hi) {
  if (start >= lo && start + size <= hi) return [start, size];
  const a = clamp(start, lo, hi);
  return [a, clamp(start + size, lo, hi) - a];
}
var inSides = (p, s) => p.x >= s.x0 && p.x <= s.x1 && p.y >= s.y0 && p.y <= s.y1;
var triviallyOut = (a, b, s) => a.x < s.x0 && b.x < s.x0 || a.x > s.x1 && b.x > s.x1 || a.y < s.y0 && b.y < s.y0 || a.y > s.y1 && b.y > s.y1;
function crossAxis(p0, p1, q0, q1, edge) {
  if (p1 === q1 || p0 === q0) return p1;
  const fromQ = Math.abs(edge - q0) < Math.abs(edge - p0);
  const t = fromQ ? (edge / 2 - q0 / 2) / (p0 / 2 - q0 / 2) : (edge / 2 - p0 / 2) / (q0 / 2 - p0 / 2);
  const v = fromQ ? q1 + (p1 - q1) * t : p1 + (q1 - p1) * t;
  return clamp(v, p1, q1);
}
function clipX(p, q, s) {
  if (p.x < s.x0) return { x: s.x0, y: crossAxis(p.x, p.y, q.x, q.y, s.x0) };
  if (p.x > s.x1) return { x: s.x1, y: crossAxis(p.x, p.y, q.x, q.y, s.x1) };
  return p;
}
function clipY(p, q, s) {
  if (p.y < s.y0) return { x: crossAxis(p.y, p.x, q.y, q.x, s.y0), y: s.y0 };
  if (p.y > s.y1) return { x: crossAxis(p.y, p.x, q.y, q.x, s.y1), y: s.y1 };
  return p;
}
function clipEnd(p, q, s) {
  const xClipped = clipX(p, q, s);
  if (triviallyOut(xClipped, q, s)) return void 0;
  const yClipped = clipY(xClipped, q, s);
  if (triviallyOut(yClipped, q, s)) return void 0;
  return yClipped;
}
function clipEdge(a, b, sides) {
  if (inSides(a, sides) && inSides(b, sides)) return { start: a, end: b, joined: true, open: true };
  if (triviallyOut(a, b, sides)) return void 0;
  const start = clipEnd(a, b, sides);
  if (!start) return void 0;
  const end = clipEnd(b, a, sides);
  if (!end) return void 0;
  if (start.x === end.x && start.y === end.y) return void 0;
  return { start, end, joined: start === a, open: end === b };
}
function clipRun(run2, sides, out) {
  if (run2.length === 1) {
    if (inSides(run2[0], sides)) out.push([run2[0]]);
    return;
  }
  let current;
  for (let i = 0; i + 1 < run2.length; i++) {
    const edge = clipEdge(run2[i], run2[i + 1], sides);
    if (!edge) {
      current = void 0;
      continue;
    }
    if (edge.joined && current) current.push(edge.end);
    else {
      current = [edge.start, edge.end];
      out.push(current);
    }
    if (!edge.open) current = void 0;
  }
}
function clipLine(all, sides) {
  const out = [];
  let run2 = [];
  for (const p of all) {
    if (p) run2.push(p);
    else if (run2.length > 0) {
      clipRun(run2, sides, out);
      run2 = [];
    }
  }
  if (run2.length > 0) clipRun(run2, sides, out);
  return out;
}
function linePlot(plot, box, { xAxis, yAxis }, horizontal, labels, missing) {
  const sides = { x0: box.x, y0: box.y, x1: box.x + box.width, y1: box.y + box.height };
  const all = plot.data.map((d, datum) => {
    if (d.y === void 0) {
      missing.add(plot.ast);
      return void 0;
    }
    const along = xAxis.scale(d.x);
    const across = yAxis.scale(finiteValue(d.y));
    return horizontal ? { datum, x: across, y: along } : { datum, x: along, y: across };
  });
  const points = all.filter((p) => p !== void 0);
  const runs = clipLine(all, sides);
  const pendingLabels = [];
  for (const point of points) {
    if (!inSides(point, sides)) continue;
    const text = plot.pointLabels?.[point.datum];
    if (!text) continue;
    pendingLabels.push({ point, measured: labels.texts.label(text, labels.font) });
  }
  return {
    plot: {
      kind: "line",
      index: plot.index,
      ast: plot.ast,
      points,
      runs,
      path: runs.map(linePath).join(""),
      strokeWidth: labels.lineWidth,
      pointLabels: []
    },
    obstacles: lineObstacles(runs, labels.lineWidth),
    pendingLabels
  };
}
function buildPlots(plots, ctx) {
  const { plot, axes, options, horizontal, fromZero, yInverted, family, texts, missing } = ctx;
  const pointLabels = {
    font: { family, size: pointLabelFontSize, weight: NORMAL_WEIGHT },
    texts,
    lineWidth: ctx.lineWidth
  };
  const lines = [];
  const pendingPoints = /* @__PURE__ */ new Map();
  const initialPointBoxes = [];
  const rawPlots = plots.map((p, index) => {
    if (p.kind === "bar") return barPlot(p, plot, axes, horizontal, fromZero, missing);
    const built = linePlot(p, plot, axes, horizontal, pointLabels, missing);
    lines.push(...built.obstacles);
    if (built.pendingLabels.length > 0) {
      pendingPoints.set(index, built.pendingLabels);
      for (const pl of built.pendingLabels)
        initialPointBoxes.push(defaultPointLabel(pl.point, pl.measured, horizontal).box);
    }
    return built.plot;
  });
  const withBars = options.showDataLabel ? withDataLabels(rawPlots, {
    options,
    horizontal,
    fromZero,
    yInverted,
    plot,
    lines,
    initialPointBoxes,
    family,
    texts
  }) : rawPlots;
  return pendingPoints.size > 0 ? withPointLabels(withBars, {
    pendingPoints,
    initialPointBoxes,
    lines,
    plot,
    options,
    horizontal
  }) : withBars;
}
function withPointLabels(plots, ctx) {
  const { pendingPoints, initialPointBoxes, lines, plot, options, horizontal } = ctx;
  const barLabelBoxes = plots.flatMap(
    (p) => p.kind === "bar" ? p.dataLabels.map((t) => t.box) : []
  );
  if (barLabelBoxes.length === 0) {
    return plots.map((p, i) => {
      const pending = pendingPoints.get(i);
      if (p.kind !== "line" || !pending) return p;
      return {
        ...p,
        pointLabels: pending.map((pl) => defaultPointLabel(pl.point, pl.measured, horizontal))
      };
    });
  }
  const index = new CollisionIndex(
    plot,
    horizontal,
    lines,
    barLabelBoxes.length + initialPointBoxes.length
  );
  for (const box of barLabelBoxes) index.addBox(box);
  const canvas = { x: 0, y: 0, width: options.width, height: options.height };
  return plots.map((p, i) => {
    const pending = pendingPoints.get(i);
    if (p.kind !== "line" || !pending) return p;
    return {
      ...p,
      pointLabels: resolvePointLabels({ pending, horizontal, plot, canvas, index })
    };
  });
}
function withDataLabels(plots, ctx) {
  const {
    options,
    horizontal,
    fromZero,
    yInverted,
    plot,
    lines,
    initialPointBoxes,
    family,
    texts
  } = ctx;
  const fitted = plots.map((p) => p.kind === "bar" ? fittedLabels(p, horizontal) : []);
  const allFitted = fitted.flat();
  if (allFitted.length === 0) return [...plots];
  const nonStubs = allFitted.filter(
    (item) => item.size >= dataLabelMinSize || item.crossSize < dataLabelMinSize
  );
  const pool = nonStubs.length > 0 ? nonStubs : allFitted;
  const raw = pool.reduce((min, item) => Math.min(min, item.size), Infinity);
  const cap = Math.max(1, Math.floor(options.yAxis.labelFontSize));
  const size = Math.min(raw, cap);
  const font = { family, size, weight: NORMAL_WEIGHT };
  const preferOutside = options.showDataLabelOutsideBar;
  const index = new CollisionIndex(
    plot,
    horizontal,
    lines,
    allFitted.length + initialPointBoxes.length
  );
  for (const box of initialPointBoxes) index.addBox(box);
  return plots.map((p, i) => {
    const items = fitted[i];
    if (p.kind !== "bar" || items.length === 0) return p;
    const later = plots.slice(i + 1).flatMap((q) => q.kind === "bar" ? q.bars : []);
    let laterBars;
    if (later.length > 0) {
      laterBars = new ObstacleGrid(plot, horizontal, later.length);
      for (const b of later) laterBars.add(b, b);
    }
    const dataLabels = items.map(({ bar, text, size: itemSize }) => {
      const measured = texts.plain(text, font);
      const placed = placeBarDataLabel({
        measured,
        bar,
        horizontal,
        tipReversed: fromZero && (yInverted ? bar.value > 0 : bar.value < 0),
        preferOutside,
        forceOutside: !preferOutside && itemSize < size,
        plot,
        index,
        laterBars
      });
      index.addBox(placed.box);
      return placed;
    });
    return preferOutside ? { ...p, dataLabels, dataLabelsOutside: true } : { ...p, dataLabels };
  });
}
function fittedLabels(layout, horizontal) {
  const char2 = dataLabelCharWidth;
  const margin = dataLabelMargin2;
  return layout.bars.filter((b) => b.width > 0 && b.height > 0).map((bar) => {
    const text = String(bar.value);
    const n = text.length;
    const crossStart = horizontal ? bar.height * dataLabelStart : bar.width / (n * char2);
    const fitted = horizontal ? fit(crossStart, (f) => f * n * char2 <= bar.width - margin) : fit(crossStart, (f) => {
      const w = f * n * char2;
      const center = bar.x + bar.width / 2;
      const across = center - w / 2 >= bar.x && center + w / 2 <= bar.x + bar.width;
      return across && bar.y + margin + f <= bar.y + bar.height;
    });
    return { bar, text, size: Math.floor(fitted), crossSize: Math.floor(crossStart) };
  }).filter((item) => item.size > 0);
}
function fit(start, fits) {
  let f = start;
  let skip = Math.floor(f / 2);
  while (skip >= dataLabelStep) {
    if (!fits(f - skip)) f -= skip;
    skip = Math.floor(skip / 2);
  }
  while (!fits(f) && f > 0 && f - dataLabelStep !== f) f -= dataLabelStep;
  return f;
}
function boundsOf(l) {
  const box = new RectUnion();
  box.add({ x: 0, y: 0, width: l.width, height: l.height });
  visitDrawn(l, {
    box: (r) => box.add(r),
    dot: (p, w) => box.add({ x: p.x - w / 2, y: p.y - w / 2, width: w, height: w })
  });
  return box.rect();
}

// diagram-xychart/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `xychart` or `xychart-beta` (keywords: a trailing `\b`). */
  XyChart: F,
  /** `vertical` or `horizontal`, with no `\b`: `verticalx` is this and `x`. */
  ChartOrientation: F + 1,
  /** `title` (a keyword: `title\b`). Its text is lexed as ordinary tokens. */
  Title: F + 2,
  /** `x-axis` (a keyword), which enters the `axis_data` state. */
  XAxis: F + 3,
  /** `y-axis` (a keyword), which enters the `axis_data` state. */
  YAxis: F + 4,
  /** `line` (a keyword), which enters the `data` state. */
  Line: F + 5,
  /** `bar` (a keyword), which enters the `data` state. */
  Bar: F + 6,
  /** `accTitle:` with the blanks around the colon. */
  AccTitle: F + 7,
  /** The rest of the line after `accTitle:` (`;` and `#` included). */
  AccTitleValue: F + 8,
  /** `accDescr:` with the blanks around the colon. */
  AccDescr: F + 9,
  AccDescrValue: F + 10,
  /** `accDescr {` with its blanks (jison returns no token for it). */
  AccDescrMultiline: F + 11,
  AccDescrMultilineValue: F + 12,
  /** The `}` closing `accDescr {` (jison returns no token for it). */
  AccDescrMultilineEnd: F + 13,
  /** `[` (in `axis_data` and `data` it also enters the bracket's state). */
  SquareBracesStart: F + 14,
  /** `]` (in `axis_band_data` and `data_inner` it also leaves the state). */
  SquareBracesEnd: F + 15,
  /** `-->` (in `axis_data` only). */
  ArrowDelimiter: F + 16,
  /** `[+-]?(\d+(\.\d+)?|\.\d+)` (in `axis_data` and `data_inner` only). */
  NumberWithDecimal: F + 17,
  /**
   * The literal text of v12's broken `md_string` rules (jison returns no token for it): their
   * opening quote is never closed, so the three rules became one rule matching their own source
   * text, and a markdown string never opens.
   */
  DeadMdRule: F + 18,
  /** The opening `"` of a string (jison returns no token for it). */
  StringStart: F + 19,
  /** The text of a string, `[^"]*`: line breaks included, possibly empty. */
  Str: F + 20,
  /** The closing `"` of a string (jison returns no token for it). */
  StringEnd: F + 21,
  Alpha: F + 22,
  Colon: F + 23,
  Plus: F + 24,
  Comma: F + 25,
  Equals: F + 26,
  Mult: F + 27,
  /** `#` (jison's `BRKT`). */
  Brkt: F + 28,
  Underscore: F + 29,
  Dot: F + 30,
  Amp: F + 31,
  Minus: F + 32,
  Num: F + 33,
  /** A run of `\s` no earlier rule took, line breaks included (jison skips it). */
  Blanks: F + 34,
  Semi: F + 35,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
  Eof: F + 36
};
var JISON_NAMES = {
  [T.XyChart]: "XYCHART",
  [T.ChartOrientation]: "CHART_ORIENTATION",
  [T.Title]: "title",
  [T.XAxis]: "X_AXIS",
  [T.YAxis]: "Y_AXIS",
  [T.Line]: "LINE",
  [T.Bar]: "BAR",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrMultilineValue]: "acc_descr_multiline_value",
  [T.SquareBracesStart]: "SQUARE_BRACES_START",
  [T.SquareBracesEnd]: "SQUARE_BRACES_END",
  [T.ArrowDelimiter]: "ARROW_DELIMITER",
  [T.NumberWithDecimal]: "NUMBER_WITH_DECIMAL",
  [T.Str]: "STR",
  [T.Alpha]: "ALPHA",
  [T.Colon]: "COLON",
  [T.Plus]: "PLUS",
  [T.Comma]: "COMMA",
  [T.Equals]: "EQUALS",
  [T.Mult]: "MULT",
  [T.Brkt]: "BRKT",
  [T.Underscore]: "UNDERSCORE",
  [T.Dot]: "DOT",
  [T.Amp]: "AMP",
  [T.Minus]: "MINUS",
  [T.Num]: "NUM",
  [T.Semi]: "SEMI",
  [T.Eof]: "EOF",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-xychart/src/parser/lexer.ts
var S = {
  INITIAL: 0,
  /** Exclusive and never entered: `title`'s text is lexed by the initial rules. */
  title: 1,
  acc_title: 2,
  acc_descr: 3,
  acc_descr_multiline: 4,
  /** Exclusive and never entered (the broken `md_string` rules). */
  md_string: 5,
  string: 6,
  axis_data: 7,
  axis_band_data: 8,
  data: 9,
  data_inner: 10
};
var S_NAMES = Object.keys(S);
var MODE_WORD_KINDS = [
  T.XyChart,
  T.ChartOrientation,
  T.Title,
  T.XAxis,
  T.YAxis,
  T.Line,
  T.Bar,
  T.Alpha,
  T.Num,
  T.NumberWithDecimal
];
var isNewline = (c) => c === LF || c === CR;
var lineBreak = starting(isNewline, (x, p) => {
  const q = code(x, p) === CR ? p + 1 : p;
  return code(x, q) === LF ? q + 1 : -1;
});
function orientation(x, p) {
  const e = literal(x, "vertical", p);
  return e >= 0 ? e : literal(x, "horizontal", p);
}
function arrow(x, p) {
  return code(x, p) === DASH && code(x, p + 1) === DASH && code(x, p + 2) === GT ? p + 3 : -1;
}
function digits(x, p) {
  let j = p;
  while (j < x.n && isDigit(code(x, j))) j++;
  return j;
}
function number(x, p) {
  const sign = code(x, p);
  const s = sign === PLUS || sign === DASH ? p + 1 : p;
  const int = digits(x, s);
  if (int > s) {
    if (code(x, int) !== DOT) return int;
    const frac2 = digits(x, int + 1);
    return frac2 > int + 1 ? frac2 : int;
  }
  if (code(x, s) !== DOT) return -1;
  const frac = digits(x, s + 1);
  return frac > s + 1 ? frac : -1;
}
var DEAD_MD_RULE = ("`)" + " ".repeat(36) + '{ this.pushState(md_string); }\n<md_string>(?:(?!`").)+' + " ".repeat(18) + "{ return MD_STR; }\n<md_string>(?:`").toLowerCase();
var isOrientationStart = (c) => fold(c) === 118 || fold(c) === 104;
var isNumberStart = (c) => c === PLUS || c === DASH || c === DOT || isDigit(c);
var RULES = [
  /* 0 */
  rule(comment, Kind.Comment),
  /* 1 */
  rule(commentAfter, Kind.Comment),
  /* 2 */
  rule(lineBreak, Kind.Newline, A.pop),
  /* 3 */
  rule(lineBreak, Kind.Newline, A.pop),
  /* 4 */
  rule(run(isNewline), Kind.Newline),
  /* 5 */
  rule(anyComment, Kind.Comment),
  /* 6 */
  rule(keyword("title"), T.Title),
  /* 7 */
  rule(wordThen("acctitle", COLON), T.AccTitle, A.begin, S.acc_title),
  /* 8 */
  rule(lineEnd, T.AccTitleValue, A.pop),
  /* 9 */
  rule(wordThen("accdescr", COLON), T.AccDescr, A.begin, S.acc_descr),
  /* 10 */
  rule(lineEnd, T.AccDescrValue, A.pop),
  /* 11 */
  rule(wordThen("accdescr", LBRACE), T.AccDescrMultiline, A.begin, S.acc_descr_multiline),
  /* 12 */
  rule(char(RBRACE), T.AccDescrMultilineEnd, A.pop),
  /* 13 */
  rule((x, p) => until(x, "}", p), T.AccDescrMultilineValue),
  /* 14 */
  rule(keyword("xychart-beta"), T.XyChart),
  /* 15 */
  rule(keyword("xychart"), T.XyChart),
  /* 16 */
  rule(starting(isOrientationStart, orientation), T.ChartOrientation),
  /* 17 */
  rule(keyword("x-axis"), T.XAxis, A.begin, S.axis_data),
  /* 18 */
  rule(keyword("y-axis"), T.YAxis, A.begin, S.axis_data),
  /* 19 */
  rule(char(LBRACKET), T.SquareBracesStart, A.begin, S.axis_band_data),
  /* 20 */
  rule(
    starting((c) => c === DASH, arrow),
    T.ArrowDelimiter
  ),
  /* 21 */
  rule(keyword("line"), T.Line, A.begin, S.data),
  /* 22 */
  rule(keyword("bar"), T.Bar, A.begin, S.data),
  /* 23 */
  rule(char(LBRACKET), T.SquareBracesStart, A.begin, S.data_inner),
  /* 24 */
  rule(starting(isNumberStart, number), T.NumberWithDecimal),
  /* 25 */
  rule(char(RBRACKET), T.SquareBracesEnd, A.pop),
  /* 26 */
  rule(exact(DEAD_MD_RULE), T.DeadMdRule, A.pop),
  /* 27 */
  rule(char(DQUOTE), T.StringStart, A.begin, S.string),
  /* 28 */
  rule(char(DQUOTE), T.StringEnd, A.pop),
  /* 29 */
  rule((x, p) => until(x, '"', p), T.Str),
  /* 30 */
  rule(char(LBRACKET), T.SquareBracesStart),
  /* 31 */
  rule(char(RBRACKET), T.SquareBracesEnd),
  /* 32 */
  rule(run(isLetter), T.Alpha),
  /* 33 */
  rule(char(COLON), T.Colon),
  /* 34 */
  rule(char(PLUS), T.Plus),
  /* 35 */
  rule(char(COMMA), T.Comma),
  /* 36 */
  rule(char(EQUALS), T.Equals),
  /* 37 */
  rule(char(STAR), T.Mult),
  /* 38 */
  rule(char(HASH), T.Brkt),
  /* 39 */
  rule(char(UNDERSCORE), T.Underscore),
  /* 40 */
  rule(char(DOT), T.Dot),
  /* 41 */
  rule(char(AMP), T.Amp),
  /* 42 */
  rule(char(DASH), T.Minus),
  /* 43 */
  rule(run(isDigit), T.Num),
  /* 44 */
  rule(run(isSpace), T.Blanks),
  /* 45 */
  rule(char(SEMI), T.Semi),
  /* 46 */
  rule(
    starting(
      () => false,
      (x, p) => p === x.n ? p : -1
    ),
    T.Eof
  )
];
var COMMENTS = [0, 1];
var KEYWORDS = [4, 5, 6, 7, 9, 11, 14, 15, 16, 17, 18];
var PLOTS = [21, 22];
var REST = [26, 27, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46];
var CONDITIONS = [
  /* INITIAL */
  [...COMMENTS, ...KEYWORDS, ...PLOTS, ...REST],
  /* title */
  [],
  /* acc_title */
  [8],
  /* acc_descr */
  [10],
  /* acc_descr_multiline */
  [12, 13],
  /* md_string */
  [],
  /* string */
  [28, 29],
  /* axis_data */
  [...COMMENTS, 2, ...KEYWORDS, 19, 20, ...PLOTS, 24, ...REST],
  /* axis_band_data */
  [...COMMENTS, ...KEYWORDS, ...PLOTS, 25, ...REST],
  /* data */
  [...COMMENTS, 3, ...KEYWORDS, ...PLOTS, 23, ...REST],
  /* data_inner */
  [...COMMENTS, ...KEYWORDS, ...PLOTS, 24, 25, ...REST]
];
var GRAMMAR = /* @__PURE__ */ tableGrammar(RULES, CONDITIONS, S_NAMES, MODE_WORD_KINDS);
function lex(src, v12, onRule, probe) {
  return lexTable(src, v12, GRAMMAR, onRule, probe);
}

// diagram-xychart/src/parser/v12-text.ts
var LINE_SEPARATOR = 8232;
var PARAGRAPH_SEPARATOR = 8233;
function v12Text2(src, from) {
  return v12Text(src, from, v12Directives(src, from));
}
function v12Directives(src, from) {
  const out = [];
  for (let at = src.indexOf("%%{", from); at !== -1; ) {
    const nameStart = scanWhile(src, at + 3, isSpace);
    const nameEnd = scanWhile(src, nameStart, isWord);
    if (nameEnd === nameStart) {
      at = src.indexOf("%%{", at + 1);
      continue;
    }
    const colon = scanWhile(src, nameEnd, isSpace);
    let i = scanWhile(src, src.charCodeAt(colon) === COLON ? colon + 1 : nameEnd, isSpace);
    const word = scanWhile(src, i, isWord);
    if (word > i) i = word;
    else {
      for (let c = src.charCodeAt(i); i < src.length; c = src.charCodeAt(++i)) {
        if (c === LINE_SEPARATOR || c === PARAGRAPH_SEPARATOR) break;
        if (c === RBRACE && src.startsWith("%%", i + 1)) break;
      }
    }
    i = scanWhile(src, i, isSpace);
    if (src.charCodeAt(i) === RBRACE && src.startsWith("%%", i + 1)) i += 3;
    out.push({ start: at, end: i });
    at = src.indexOf("%%{", i);
  }
  return out;
}

// diagram-xychart/src/parser/build.ts
var plotId = (index) => `plot:${index + 1}`;
function sameData(a, b) {
  if (a.kind === "linear") return b.kind === "linear" && a.min === b.min && a.max === b.max;
  if (b.kind === "linear" || a.categories.length !== b.categories.length) return false;
  return a.categories.every((c, i) => c === b.categories[i]);
}
var XyChartBuilder = class {
  x = { kind: "band", title: "", categories: [] };
  y = {
    kind: "linear",
    title: "",
    min: Infinity,
    max: -Infinity
  };
  /** v12's `hasSetXAxis`: categories or a range were given, or inferred from the first plot. */
  hasX = false;
  /** v12's `hasSetYAxis`: a range was given. */
  hasY = false;
  /** The x axis data each plot was read against, by plot index. */
  seen = [];
  plots = [];
  setXAxisTitle(text) {
    this.x = { ...this.x, title: text.trim() };
  }
  setXAxisRange(min, max) {
    this.x = { kind: "linear", title: this.x.title, min, max };
    this.hasX = true;
  }
  setXAxisBand(categories) {
    this.x = { kind: "band", title: this.x.title, categories: categories.map((c) => c.trim()) };
    this.hasX = true;
  }
  setYAxisTitle(text) {
    this.y.title = text.trim();
  }
  setYAxisRange(min, max) {
    this.y = { kind: "linear", title: this.y.title, min, max };
    this.hasY = true;
  }
  /** A `bar` or `line` statement. Bar point labels are read and dropped, as in v12. */
  addPlot(kind, name, points) {
    const values = points.map((p) => p.value);
    const index = this.plots.length;
    const plot = {
      ast: plotId(index),
      kind,
      name: name.trim(),
      index,
      values,
      data: this.transform(values)
    };
    if (kind === "line") {
      const labels = points.map((p) => p.label ? p.label.trim() : "");
      if (labels.some((l) => l !== "")) plot.pointLabels = labels;
    }
    this.seen.push(this.x);
    this.plots.push(plot);
    return plot;
  }
  /**
   * The indexes of the plots read against x axis data the final x axis does not have (D386): an
   * `x-axis` with other categories or another range came after them, so their x values are not
   * the final axis's. A title alone changes nothing; equal data repeated is no change.
   */
  plotsOffAxis() {
    const out = [];
    const verdict = /* @__PURE__ */ new Map();
    this.seen.forEach((axis, i) => {
      let differs = verdict.get(axis);
      if (differs === void 0) verdict.set(axis, differs = !sameData(axis, this.x));
      if (differs) out.push(i);
    });
    return out;
  }
  xAxis(ast) {
    return ast === void 0 ? { ...this.x } : { ...this.x, ast };
  }
  yAxis(ast) {
    const empty = this.y.min > this.y.max && !this.hasY;
    const axis = {
      ...this.y,
      ...empty ? { min: 0, max: 0 } : {},
      explicit: this.hasY
    };
    if (ast !== void 0) axis.ast = ast;
    return axis;
  }
  /** v12's `transformDataWithoutCategory`. */
  transform(values) {
    if (values.length === 0) return [];
    if (!this.hasX) {
      const prev = this.x.kind === "linear" ? this.x : { min: Infinity, max: -Infinity };
      this.setXAxisRange(Math.min(prev.min, 1), Math.max(prev.max, values.length));
    }
    const x = this.x;
    const data = x.kind === "band" && values.length > x.categories.length ? values.slice(0, x.categories.length) : values;
    if (!this.hasY) this.widenY(data);
    if (x.kind === "band") {
      return x.categories.map((c, i) => {
        const y = data[i];
        return y === void 0 ? { x: c } : { x: c, y };
      });
    }
    const { min, max } = x;
    if (data.length === 1) return [{ x: `${min}`, y: data[0] }];
    const step = (max - min) / (data.length - 1);
    return data.map((y, i) => ({ x: `${min + i * step}`, y }));
  }
  /** v12's `setYAxisRangeFromPlotData` (a loop: `Math.min(...data)` overflows on long plots). */
  widenY(data) {
    let min = this.y.min;
    let max = this.y.max;
    for (const v of data) {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
    this.y.min = min;
    this.y.max = max;
  }
};

// diagram-xychart/src/parser/parser.ts
var XYCHART_NO_PLOT = "XYCHART_NO_PLOT";
var XYCHART_UNCLOSED_DESCRIPTION = "XYCHART_UNCLOSED_DESCRIPTION";
var XYCHART_PLOT_BEFORE_AXIS = "XYCHART_PLOT_BEFORE_AXIS";
var ALPHA_NUM = [
  T.Amp,
  T.Num,
  T.Alpha,
  T.Plus,
  T.Equals,
  T.Mult,
  T.Dot,
  T.Brkt,
  T.Minus,
  T.Underscore
];
var TEXT_START = [...ALPHA_NUM, T.Str];
var EOL = [Kind.Newline, T.Semi, T.Eof];
var STATEMENT_START = [
  T.Title,
  T.XAxis,
  T.YAxis,
  T.Line,
  T.Bar,
  T.AccTitle,
  T.AccDescr,
  T.AccDescrMultilineValue
];
var AFTER_STATEMENT = [...EOL, ...STATEMENT_START, Kind.EOF];
var GLUE = [
  T.StringStart,
  T.StringEnd,
  T.AccDescrMultiline,
  T.AccDescrMultilineEnd,
  T.DeadMdRule,
  T.Blanks
];
var SKIPPED = kindSet(Kind.Comment, Kind.Directive, ...GLUE);
var OPENS = kindSet(T.StringStart, T.AccDescrMultiline);
var CLOSES = kindSet(T.StringEnd, T.AccDescrMultilineEnd);
var COMMENTS2 = kindSet(Kind.Comment, Kind.Directive);
var PROBE_FOLLOWS = kindSet(
  T.Blanks,
  T.Colon,
  T.Comma,
  T.Semi,
  T.ArrowDelimiter,
  T.SquareBracesStart,
  T.SquareBracesEnd,
  T.StringEnd,
  T.AccDescrMultilineEnd
);
var RESUME = kindSet(Kind.EOF, ...EOL, T.Str);
var END = kindSet(Kind.EOF);
var TABLE_CONFIG = {
  skipped: SKIPPED,
  comments: COMMENTS2,
  probeFollows: PROBE_FOLLOWS,
  resume: RESUME,
  end: END,
  eofKind: T.Eof,
  strKinds: [T.Str],
  quoteBacktick: true,
  lex: (src, pre, probe) => lex(src, v12Text2(src, pre.bodyStart), void 0, probe),
  ranges: (lexed) => outerRanges(lexed, OPENS, CLOSES, SKIPPED),
  value: tokenValue
};
var LINE_END = "a line break or `;`";
var STATEMENT = [
  "a statement such as `title`, `x-axis`, `y-axis`, `bar`, `line`, `accTitle:` or `accDescr`"
];
var ORIENTATION = "`vertical` or `horizontal`";
var TITLE = ['a title such as `Sales` or `"Sales 2024"`'];
var AXIS_TITLE = 'an axis title such as `Month` or `"Month of year"`';
var CATEGORIES = "categories such as `[jan, feb, mar]`";
var RANGE = "a range such as `0 --> 100`";
var CATEGORY = ['a category such as `jan` or `"Q1 2024"`'];
var NUMBER = ["a number such as `12`, `-3.5` or `.25`"];
var ARROW = ["`-->` and the end of the range"];
var PLOT_NAME = 'a plot name such as `Sales` or `"Sales 2024"`';
var VALUES = "`[` and the values, such as `[1, 2, 3]`";
var POINT_LABEL = 'a point label such as `"peak"`';
var NEXT_VALUE = "`,` and a value";
var CLOSE = "`]`";
var AXIS_HINT = "write an axis as `x-axis <title> [a, b, c]` or `x-axis <title> <min> --> <max>`, e.g. `x-axis Month [jan, feb]`";
var Y_AXIS_HINT = "write the y axis as `y-axis <title> <min> --> <max>`, e.g. `y-axis Revenue 0 --> 100`; it takes no categories";
var PLOT_HINT = "write a plot as `bar <name> [1, 2, 3]` or `line <name> [1, 2, 3]`";
var NUMBER_HINT = "a value is a plain number such as `12`, `-3.5` or `.25` (no exponent), with an optional quoted label after it";
var DIGITS_HINT = 'after `x-axis` and `y-axis`, digits start a range: quote a title with digits, e.g. `"Year 2024"`';
var NO_PLOT = "No Plot to render, please provide a plot with some data";
function parseXyChart(src, options = {}) {
  return new XyChartParser(src, options).parse();
}
var XyChartParser = class extends TableParser {
  constructor(src, options) {
    super(src, options, TABLE_CONFIG);
    this.options = options;
  }
  /** Whether an unclosed `accDescr {` was reported (once). */
  unclosedDescription = false;
  /** The data points so far, every plot's together, for the integrator's cap. */
  points = 0;
  parse() {
    this.header();
    this.document();
    const model = buildModel(this.children, this.st, this.pre.frontMatter?.title);
    const errors = [...this.pre.diagnostics, ...this.st.diagnostics.list];
    if (model.plots.length === 0 && !errors.some((d) => d.severity === "error")) {
      const header = this.children.find((n) => n.type === "Header");
      const range = header ? { start: header.range.end, end: header.range.end } : { start: this.pre.bodyStart, end: this.src.length };
      this.st.diagnostics.error(XYCHART_NO_PLOT, NO_PLOT, range);
    }
    this.st.diagnostics.list.sort((p, q) => p.range.start - q.range.start);
    return finishDocument(
      this.st,
      model,
      { start: this.pre.bodyStart, end: this.src.length, children: this.children },
      this.lexed.tokens,
      this.options,
      this.probe
    );
  }
  // ---- errors and recovery ------------------------------------------------------------
  explain() {
    const k = this.c.kind;
    if (this.gluedComment()) {
      return "a `%%` comment right after a character takes that character with it: put a blank before `%%`";
    }
    if (k === T.Colon) return '`:` can only be in a quoted text, e.g. `"Q1: sales"`';
    if (k === T.XyChart) return "`xychart` starts the chart, before its statements";
    if (k === T.ChartOrientation) return "`vertical` or `horizontal` goes right after `xychart`";
    return void 0;
  }
  explainCharacter(ch) {
    return explainCharacter(ch);
  }
  /** Whether a `%%` comment glued to the character before it (which it took) ends right here. */
  gluedComment() {
    const { kind, start } = this.lexed.tokens;
    let j = this.c.pos - 1;
    while (j >= 0 && SKIPPED[kind[j] ?? 0] === 1 && kind[j] !== Kind.Comment) j--;
    if (j < 0 || kind[j] !== Kind.Comment) return false;
    const at = start[j] ?? 0;
    return this.src.charCodeAt(at) !== PERCENT && this.src.startsWith("%%", at + 1);
  }
  // ---- document -----------------------------------------------------------------------
  /** `{ eol | Header }`: line breaks and headers before the first statement. */
  header() {
    const { c } = this;
    for (; ; ) {
      c.tested([T.XyChart, ...STATEMENT_START]);
      if (this.in(EOL)) c.next();
      else if (this.in([T.XyChart])) {
        const first = c.pos;
        this.take();
        const node = { id: "", type: "Header", range: this.span(first) };
        if (this.in([T.ChartOrientation])) {
          node.orientation = this.take();
          node.range = this.span(first);
        } else if (!this.in(AFTER_STATEMENT) && !this.in([T.XyChart])) {
          this.statement(() => this.fail([ORIENTATION, ...STATEMENT]));
        }
        this.add(node, "header");
      } else return;
    }
  }
  /** `{ statement { eol } }`. */
  document() {
    const { c } = this;
    for (; ; ) {
      c.tested(STATEMENT_START);
      const k = c.kind;
      if (k === Kind.EOF) return;
      if (this.in(EOL)) {
        c.next();
        continue;
      }
      this.statement(() => this.stmt());
    }
  }
  /** The end of a statement; `names` are what else the statement could have gone on with. */
  end(names = []) {
    if (!this.in(AFTER_STATEMENT)) this.fail([...names, LINE_END]);
  }
  stmt() {
    const k = this.c.kind;
    if (k === T.Title) return this.title();
    if (k === T.XAxis || k === T.YAxis) return this.axis(k);
    if (k === T.Line || k === T.Bar) return this.plot(k);
    if (k === T.AccTitle || k === T.AccDescr) return this.accessible(k);
    if (k === T.AccDescrMultilineValue) return this.multilineDescription();
    this.fail(STATEMENT);
  }
  /** `title <text>`. */
  title() {
    const first = this.c.pos;
    this.take();
    const text = this.text(TITLE);
    const node = {
      id: "",
      type: "Title",
      range: this.span(first),
      text: text.text.trim()
    };
    this.end();
    this.add(node, "title");
  }
  /** `accTitle: …` or `accDescr: …`: the rest of the line, trimmed. */
  accessible(k) {
    const first = this.c.pos;
    this.take();
    const text = this.take().trim();
    const type = k === T.AccTitle ? "AccTitle" : "AccDescr";
    const node = { id: "", type, range: this.span(first), text };
    this.end();
    this.add(node, k === T.AccTitle ? "accTitle" : "accDescr");
  }
  /**
   * `accDescr { … }`: the text up to `}`, trimmed. Without the `}`, jison reads the text, then an
   * empty description at the end; the chart keeps that empty one, so one warning says so.
   */
  multilineDescription() {
    const first = this.c.pos;
    const text = this.take().trim();
    const node = {
      id: "",
      type: "AccDescr",
      range: this.span(first),
      text
    };
    if (this.kindAfter(first) !== T.AccDescrMultilineEnd) {
      node.unclosed = true;
      if (!this.unclosedDescription) {
        this.unclosedDescription = true;
        const at = this.outerStart[first] ?? 0;
        this.st.diagnostics.warning(
          XYCHART_UNCLOSED_DESCRIPTION,
          "Unclosed description: the `accDescr {` has no closing `}`, so the chart has no description. Add `}` after the description.",
          { start: at, end: Math.min(this.src.length, at + "accDescr".length) }
        );
      }
    }
    this.end();
    this.add(node, "accDescr");
  }
  /** `x-axis [<text>] ( [<text>, …] | <min> --> <max> )`, or `y-axis` with a range only. */
  axis(k) {
    const first = this.c.pos;
    const x = k === T.XAxis;
    this.hint = x ? AXIS_HINT : Y_AXIS_HINT;
    this.take();
    const node = {
      id: "",
      type: "Axis",
      range: this.c.range,
      axis: x ? "x" : "y"
    };
    const data = x ? [CATEGORIES, RANGE] : [RANGE];
    if (this.in(TEXT_START)) node.title = this.text([]);
    if (x && this.in([T.SquareBracesStart])) this.band(node);
    else if (this.in([T.NumberWithDecimal])) {
      if (node.title && !node.title.quoted) this.hint = DIGITS_HINT;
      node.data = this.range();
    } else if (!node.title) this.fail([AXIS_TITLE, ...data]);
    node.range = this.span(first);
    this.end(node.categories || node.data ? [] : data);
    this.add(node, "axis");
  }
  /** `[ <text> { , <text> } ]`. */
  band(node) {
    const first = this.c.pos;
    this.take();
    const categories = [this.text(CATEGORY)];
    while (this.in([T.Comma])) {
      this.take();
      categories.push(this.text(CATEGORY));
    }
    this.expect([T.SquareBracesEnd], ["`,` and a category", CLOSE]);
    node.categories = categories;
    node.bandRange = this.span(first);
    for (const c of categories) this.st.symbol(c.text.trim(), "category", c.range, "def");
  }
  /** `<min> --> <max>`. */
  range() {
    const first = this.c.pos;
    const min = this.take();
    this.expect([T.ArrowDelimiter], ARROW);
    this.hint = void 0;
    const max = this.expect([T.NumberWithDecimal], NUMBER);
    return { min, max, range: this.span(first) };
  }
  /** `bar [<text>] [ <point> { , <point> } ]` or `line …`. */
  plot(k) {
    const first = this.c.pos;
    this.hint = PLOT_HINT;
    this.take();
    let name;
    if (this.in(TEXT_START)) name = this.text([]);
    this.expect([T.SquareBracesStart], name ? [VALUES] : [PLOT_NAME, VALUES]);
    this.hint = NUMBER_HINT;
    const points = [this.point()];
    while (this.in([T.Comma])) {
      this.take();
      points.push(this.point());
    }
    const lastLabelled = points[points.length - 1]?.label !== void 0;
    this.expect(
      [T.SquareBracesEnd],
      lastLabelled ? [NEXT_VALUE, CLOSE] : [POINT_LABEL, NEXT_VALUE, CLOSE]
    );
    const node = {
      id: "",
      type: "Plot",
      range: this.span(first),
      kind: k === T.Line ? "line" : "bar",
      points
    };
    if (name) {
      node.name = name;
      this.st.symbol(name.text.trim(), "plot", name.range, "def");
    }
    this.end();
    this.add(node, "plot");
  }
  /** `<number> [<string>]`. */
  point() {
    const first = this.c.pos;
    const value = this.expect([T.NumberWithDecimal], NUMBER);
    const point = { value, range: this.span(first) };
    if (this.in([T.Str])) {
      this.closed(T.Str);
      point.label = this.take();
      point.range = this.span(first);
    }
    const cap = this.options.maxNodes;
    checkLimit(this.st.diagnostics, "maxNodes", ++this.points, cap, "data points", point.range);
    return point;
  }
  /**
   * jison's `text`: a run of `alphaNumToken`s, or a string. Blanks between two of the tokens are
   * one space (#683, v12's fix mermaid-js/mermaid#8575; 12.2.0 joined them with none), so
   * `title Sales Report` reads `Sales Report`; a line break after a blank is one of the blanks.
   */
  text(names) {
    const first = this.c.pos;
    if (!this.in(TEXT_START)) this.fail(names);
    if (this.c.kind === T.Str) {
      this.closed(T.Str);
      const text2 = this.take();
      return { text: text2, quoted: true, range: this.span(first) };
    }
    let text = this.take();
    while (this.in(ALPHA_NUM)) {
      const gap = this.blanksBefore(this.c.pos);
      text += (gap ? " " : "") + this.take();
    }
    return { text, quoted: false, range: this.span(first) };
  }
  /** Whether blanks lie between the last token consumed and token `i`. */
  blanksBefore(i) {
    const { kind } = this.lexed.tokens;
    for (let j = this.last + 1; j < i; j++) if (kind[j] === T.Blanks) return true;
    return false;
  }
  /** Whether the string at the cursor is unclosed; reported once if so. */
  unclosed() {
    const p = this.c.pos;
    if (this.kindAfter(p) === T.StringEnd) return false;
    if (p === this.reported) return true;
    this.reported = p;
    const quote = this.outerStart[p] ?? this.c.start;
    this.st.diagnostics.error(
      "UNCLOSED_STRING",
      'Unclosed string: the `"` has no closing `"`. Add it after the text.',
      { start: quote, end: quote + 1 }
    );
    return true;
  }
};
function explainCharacter(ch) {
  if (ch === "`") return "a backtick can only be in a quoted text; markdown strings are not read";
  return 'quote the text to use it, e.g. `"a (b)"`';
}
function stem(n) {
  if (n.type === "Header") return "header";
  if (n.type === "Title") return "title";
  if (n.type === "Axis") return n.axis === "x" ? "x-axis" : "y-axis";
  if (n.type === "AccTitle") return "accTitle";
  return "accDescr";
}
function assignIds(nodes) {
  const seen = /* @__PURE__ */ new Map();
  let plots = 0;
  for (const n of nodes) {
    if (n.type === "Plot") {
      n.id = plotId(plots++);
      continue;
    }
    const s = stem(n);
    const count = (seen.get(s) ?? 0) + 1;
    seen.set(s, count);
    n.id = count === 1 ? s : `${s}@${count}`;
  }
}
var orientationOf2 = (written) => (
  // v12's `setOrientation`: only `horizontal` as written (lower case) turns the chart.
  written === "horizontal" ? "horizontal" : "vertical"
);
function buildModel(nodes, st, frontMatterTitle) {
  assignIds(nodes);
  const b = new XyChartBuilder();
  let orientation2;
  let title;
  let accTitle = "";
  let accDescr = "";
  let xAst;
  let yAst;
  const plots = [];
  let lastX;
  for (const n of nodes) {
    if (n.type === "Header") {
      if (n.orientation !== void 0) orientation2 = orientationOf2(n.orientation);
    } else if (n.type === "Title") title = n;
    else if (n.type === "AccTitle") accTitle = n.text;
    else if (n.type === "AccDescr") accDescr = n.text.replace(/\n\s+/g, "\n");
    else if (n.type === "Axis") axisStatement(b, n);
    else {
      const points = n.points.map((p) => ({ value: Number(p.value), label: p.label ?? "" }));
      b.addPlot(n.kind, n.name?.text ?? "", points);
      plots.push(n);
    }
    if (n.type === "Axis" && n.axis === "x") {
      xAst = n.id;
      if (n.categories || n.data) lastX = n;
    } else if (n.type === "Axis") yAst = n.id;
  }
  const off = b.plotsOffAxis();
  if (lastX && off.length > 0) {
    st.diagnostics.warning(
      XYCHART_PLOT_BEFORE_AXIS,
      "Plots before this `x-axis` keep the x positions they had without it (on categories they are drawn at the start of the axis); put the `x-axis` before the plots.",
      lastX.range,
      {
        related: off.map((i) => ({
          message: `Plot ${i + 1} comes before the \`x-axis\`.`,
          range: plots[i]?.range ?? lastX.range
        }))
      }
    );
  }
  const model = {
    accTitle,
    accDescr,
    xAxis: b.xAxis(xAst),
    yAxis: b.yAxis(yAst),
    plots: b.plots,
    warnings: st.diagnostics.list.filter((d) => d.severity === "warning").sort((p, q) => p.range.start - q.range.start)
  };
  if (orientation2) model.orientation = orientation2;
  return withTitle(model, title, frontMatterTitle);
}
function withTitle(model, title, frontMatterTitle) {
  if (title) {
    model.title = title.text;
    model.titleAst = title.id;
  } else if (frontMatterTitle !== void 0) model.title = frontMatterTitle;
  const markdown = markdownStrings(model, title?.text);
  if (markdown.length > 0) model.markdownStrings = markdown;
  return model;
}
var RE_MARKDOWN_STRING = /^`[^`]*`$/;
function markdownStrings(model, title = "") {
  const { xAxis, yAxis } = model;
  const texts = [title, xAxis.title, yAxis.title];
  if (xAxis.kind === "band") texts.push(...xAxis.categories);
  for (const p of model.plots) texts.push(p.name, ...p.pointLabels ?? []);
  return [...new Set(texts.filter((t) => RE_MARKDOWN_STRING.test(t)))];
}
function axisStatement(b, n) {
  const title = n.title?.text ?? "";
  if (n.axis === "x") {
    if (n.categories) b.setXAxisBand(n.categories.map((c) => c.text));
    else if (n.data) b.setXAxisRange(Number(n.data.min), Number(n.data.max));
    b.setXAxisTitle(title);
  } else {
    if (n.data) b.setYAxisRange(Number(n.data.min), Number(n.data.max));
    b.setYAxisTitle(title);
  }
}

// diagram-xychart/src/parser/detect.ts
function detectXyChart(text) {
  return /^\s*xychart/.test(text);
}

// diagram-xychart/src/render/paint.ts
var X_AXIS = {
  title: "xyChartXAxisTitleColor",
  label: "xyChartXAxisLabelColor",
  tick: "xyChartXAxisTickColor",
  line: "xyChartXAxisLineColor"
};
var Y_AXIS = {
  title: "xyChartYAxisTitleColor",
  label: "xyChartYAxisLabelColor",
  tick: "xyChartYAxisTickColor",
  line: "xyChartYAxisLineColor"
};
var CURRENT_COLOR = "currentColor";
function axisPaints(theme2, a, names) {
  const drawn = {
    title: a.title !== void 0,
    label: a.ticks.some((t) => t.label !== void 0),
    tick: a.ticks.some((t) => t.line !== void 0),
    line: a.line !== void 0
  };
  const paint = (part) => drawn[part] ? theme2.color(names[part]) : CURRENT_COLOR;
  return { title: paint("title"), label: paint("label"), tick: paint("tick"), line: paint("line") };
}
var isDataLabelOutside = (t, plot) => t.outside ?? plot.dataLabelsOutside === true;
function paints(theme2, layout) {
  const palette = theme2.palette("xyChartPlotColorPalette");
  const labelled = (outside) => layout.plots.some(
    (p) => p.kind === "bar" && p.dataLabels.some((t) => isDataLabelOutside(t, p) === outside)
  );
  const barStrokeWidth = layout.plots.some((p) => p.kind === "bar") ? theme2.number("xyChartBarStrokeWidth") : 0;
  return {
    ...barStrokeWidth > 0 ? {
      barStroke: {
        stroke: theme2.color("xyChartBarStrokeColor"),
        "stroke-width": barStrokeWidth
      }
    } : {},
    background: theme2.color("xyChartBackgroundColor"),
    title: layout.title ? theme2.color("xyChartTitleColor") : CURRENT_COLOR,
    dataLabel: labelled(false) ? theme2.color("xyChartDataLabelColor") : CURRENT_COLOR,
    dataLabelOutside: labelled(true) ? theme2.color("xyChartDataLabelOutsideColor") : CURRENT_COLOR,
    legendText: layout.legend ? theme2.color("xyChartLegendTextColor") : CURRENT_COLOR,
    xAxis: axisPaints(theme2, layout.xAxis, X_AXIS),
    yAxis: axisPaints(theme2, layout.yAxis, Y_AXIS),
    plot: (index) => palette[index % palette.length] ?? CURRENT_COLOR
  };
}

// diagram-xychart/src/render/render.ts
function renderXyChart(model, layout, ctx, w) {
  const paint = paints(ctx.theme, layout);
  openRoot(model, layout, ctx, w);
  w.open("g", { class: "main" });
  w.leaf("rect", {
    width: layout.width,
    height: layout.height,
    class: "background",
    fill: paint.background
  });
  if (layout.title) {
    w.open("g", { class: "chart-title", "data-ast": model.titleAst });
    drawText(w, layout.title, { fill: paint.title });
    w.close();
  }
  drawPlots(layout, paint, w);
  if (layout.legend) drawLegend(layout.legend, paint, w);
  drawAxis(layout.xAxis, paint.xAxis, w);
  drawAxis(layout.yAxis, paint.yAxis, w);
  w.close();
  w.close();
}
var DOMINANT_BASELINE = {
  top: "text-before-edge",
  hanging: "hanging",
  middle: "middle",
  alphabetic: "auto"
};
function plainText(label) {
  if (label.lines.length === 0) return "";
  if (label.lines.length !== 1) return void 0;
  const line = label.lines[0];
  if (line.length === 0) return "";
  if (line.length !== 1) return void 0;
  const run2 = line[0];
  const styled = run2.kind === "box" || run2.bold === true || run2.italic === true || run2.underline === true || run2.strike === true || run2.attrs !== void 0;
  return styled ? void 0 : run2.text;
}
function drawText(w, t, attrs) {
  const transform = transforms(translate(t.x, t.y), rotate(t.rotation));
  const size = t.font.size;
  const label = t.label;
  const text = label ? plainText(label) : t.text;
  if (text !== void 0) {
    w.open("text", {
      x: 0,
      y: 0,
      ...attrs,
      "font-size": size,
      "dominant-baseline": DOMINANT_BASELINE[t.baseline],
      "text-anchor": t.anchor,
      transform
    });
    w.text(text);
    w.close();
  } else if (label) {
    const { box } = t;
    const cx = box.x - t.x + box.width / 2;
    const cy = box.y - t.y + box.height / 2;
    w.label(t.anchor === "start" ? { ...label, left: true } : label, cx, cy, {
      ...attrs,
      "font-size": size,
      transform
    });
  }
}
function segmentPath(w, s) {
  return w.path().moveTo(s.x1, s.y1).lineTo(s.x2, s.y2).done();
}
function drawPlots(layout, paint, w) {
  if (layout.plots.length === 0) return;
  w.open("g", { class: "plot" });
  for (const plot of layout.plots)
    if (plot.kind === "bar") drawBars(plot, paint, w);
    else drawLine(plot, paint, w);
  w.close();
}
function drawBars(plot, paint, w) {
  const fill = paint.plot(plot.index);
  const id = plot.ast;
  w.open("g", { class: `bar-plot-${plot.index}`, "data-ast": id });
  for (const b of plot.bars)
    w.leaf("rect", {
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
      fill,
      stroke: fill,
      "stroke-width": 0,
      ...paint.barStroke,
      "data-id": id
    });
  for (const t of plot.dataLabels) {
    const label = isDataLabelOutside(t, plot) ? paint.dataLabelOutside : paint.dataLabel;
    drawText(w, t, { fill: label, "data-id": id });
  }
  w.close();
}
function drawLine(plot, paint, w) {
  const stroke = paint.plot(plot.index);
  const id = plot.ast;
  w.open("g", { class: `line-plot-${plot.index}`, "data-ast": id });
  if (plot.path !== "")
    w.leaf("path", {
      // The layout's d3 `line()` path: it writes numbers only (`layout/scale.ts` `linePath`).
      d: plot.path,
      fill: "none",
      stroke,
      "stroke-width": plot.strokeWidth,
      "data-id": id
    });
  if (plot.pointLabels.length > 0) {
    w.open("g", { class: "labels" });
    for (const t of plot.pointLabels) drawText(w, t, { fill: stroke, "data-id": id });
    w.close();
  }
  w.close();
}
function drawLegend(legend, paint, w) {
  w.open("g", { class: "legend" });
  w.open("g", { class: "markers" });
  for (const row of legend.rows) {
    if (!row.swatch) continue;
    const fill = paint.plot(row.index);
    w.leaf("rect", {
      ...row.swatch,
      fill,
      stroke: fill,
      "stroke-width": 0,
      ...paint.barStroke,
      "data-id": row.ast
    });
  }
  for (const row of legend.rows) {
    if (!row.stroke) continue;
    w.leaf("path", {
      d: segmentPath(w, row.stroke),
      fill: "none",
      stroke: paint.plot(row.index),
      "stroke-width": row.strokeWidth,
      "data-id": row.ast
    });
  }
  w.close();
  w.open("g", { class: "label" });
  for (const row of legend.rows)
    drawText(w, row.label, { fill: paint.legendText, "data-id": row.ast });
  w.close();
  w.close();
}
function drawAxis(axis, paint, w) {
  const labels = axis.ticks.flatMap((t) => t.label ? [t.label] : []);
  const ticks2 = axis.ticks.flatMap((t) => t.line ? [t.line] : []);
  if (!axis.line && labels.length === 0 && ticks2.length === 0 && !axis.title) return;
  w.open("g", { class: `${axis.position}-axis`, "data-ast": axis.ast });
  if (axis.line) {
    w.open("g", { class: axis.position === "left" ? "axisl-line" : "axis-line" });
    w.leaf("path", {
      d: segmentPath(w, axis.line),
      fill: "none",
      stroke: paint.line,
      "stroke-width": axis.lineWidth
    });
    w.close();
  }
  if (labels.length > 0) {
    w.open("g", { class: "label" });
    for (const t of labels) drawText(w, t, { fill: paint.label });
    w.close();
  }
  if (ticks2.length > 0) {
    w.open("g", { class: "ticks" });
    for (const s of ticks2)
      w.leaf("path", {
        d: segmentPath(w, s),
        fill: "none",
        stroke: paint.tick,
        "stroke-width": axis.tickWidth
      });
    w.close();
  }
  if (axis.title) {
    w.open("g", { class: "title" });
    drawText(w, axis.title, { fill: paint.title });
    w.close();
  }
  w.close();
}
function openRoot(model, layout, ctx, w) {
  const { theme: theme2 } = ctx;
  const font = theme2.font();
  openSvgRoot(w, ctx, {
    name: "xychart",
    viewBox: layout.bounds,
    // D387: `useMaxWidth` is honoured (v12 always scaled to the container).
    maxWidth: layout.useMaxWidth,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: { "font-family": font }
  });
}

// diagram-xychart/src/theme/generated/variables.ts
function table(text) {
  const rows = text.split(" ");
  const out = {};
  for (let i = 0; i < rows.length; i += 4) {
    const alias = rows[i + 1];
    const kind = rows[i + 2];
    const nested = rows[i + 3];
    out[rows[i]] = nested === "-" ? { alias, kind } : { alias, kind, nested };
  }
  return out;
}
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("xyChartBackgroundColor xyb color backgroundColor xyChartTitleColor xyt color titleColor xyChartDataLabelColor xyd color dataLabelColor xyChartDataLabelOutsideColor xdo color dataLabelOutsideColor xyChartLegendTextColor xyl color legendTextColor xyChartXAxisTitleColor xat color xAxisTitleColor xyChartXAxisLabelColor xal color xAxisLabelColor xyChartXAxisTickColor xak color xAxisTickColor xyChartXAxisLineColor xan color xAxisLineColor xyChartYAxisTitleColor yat color yAxisTitleColor xyChartYAxisLabelColor yal color yAxisLabelColor xyChartYAxisTickColor yak color yAxisTickColor xyChartYAxisLineColor yan color yAxisLineColor xyChartPlotColorPalette xyp palette plotColorPalette xyChartBarStrokeColor xbs color - xyChartBarStrokeWidth xbw length - xyChartLineWidth xlw length -");

// diagram-xychart/src/theme/table.ts
var DARK_INK = "contrast(slot(xyChartPlotColorPalette, 0, plotColorArray0), canvasTextColor, #131300)";
var V12_STROKES = { xyChartBarStrokeWidth: 0, xyChartLineWidth: 2 };
var theme = {
  section: XYCHART_SECTION,
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      xyChartBackgroundColor: "canvasBkg",
      xyChartTitleColor: "canvasTextColor",
      xyChartDataLabelColor: "canvasTextColor",
      xyChartDataLabelOutsideColor: "ifSet(xyChartDataLabelColor, canvasTextColor)",
      xyChartLegendTextColor: "canvasTextColor",
      xyChartXAxisTitleColor: "canvasTextColor",
      xyChartXAxisLabelColor: "canvasTextColor",
      xyChartXAxisTickColor: "canvasTextColor",
      xyChartXAxisLineColor: "canvasTextColor",
      xyChartYAxisTitleColor: "canvasTextColor",
      xyChartYAxisLabelColor: "canvasTextColor",
      xyChartYAxisTickColor: "canvasTextColor",
      xyChartYAxisLineColor: "canvasTextColor",
      xyChartPlotColorPalette: "plotColorArray",
      // Read only where a theme gives bars an outline (`xyChartBarStrokeWidth` above 0).
      xyChartBarStrokeColor: "primaryBorderColor"
    }
  },
  families: {
    // The dark redux and neo themes draw light text on a light palette. v12 drew theme-default's
    // #131300 there, AA on every slot of their palette (D749).
    classic: { tokens: V12_STROKES },
    redux: { tokens: V12_STROKES, dark: { rules: { xyChartDataLabelColor: DARK_INK } } },
    // D909: bars are outlined in the box border colour and a line plot is a little heavier. The
    // bar and line colours are the themes' own `plotColorArray`.
    indigo: { fallback: "redux", tokens: { xyChartBarStrokeWidth: 1, xyChartLineWidth: 2.5 } },
    neo: { tokens: V12_STROKES, dark: { rules: { xyChartDataLabelColor: DARK_INK } } }
  }
};

// diagram-xychart/src/plugin.ts
var xychart = {
  id: "xychart",
  configSection: XYCHART_SECTION,
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: xyChartConfigDefaults,
  detector: (text) => detectXyChart(text),
  parse: (text, ctx) => parseXyChart(text, {
    preprocessed: ctx.preprocessed,
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
  }),
  labels: xyChartLabels,
  layout: (model, ctx) => layoutXyChart(model, ctx),
  render: (model, layout, ctx, w) => renderXyChart(model, layout, ctx, w),
  theme
};
export {
  xychart as default,
  xychart
};
