import {
  layoutLabel
} from "./chunk-VWTZUDWZ.mjs";

// diagram-xychart/src/layout/text.ts
var RE_NUMBER = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/;
function textMeasure(measurer, inline, read, markdownStrings = []) {
  const options = inline ? { inline } : {};
  const marked = new Set(markdownStrings);
  const source = (text) => {
    if (RE_NUMBER.test(text)) return { text, markup: "plain" };
    const markdown = marked.has(text);
    return read(markdown ? text.slice(1, -1) : text, { markdown });
  };
  return {
    label(text, font) {
      const src = source(text);
      const label = layoutLabel(src.text, font, Infinity, measurer, { ...options, ...src });
      return {
        text,
        font,
        width: label.width,
        height: label.height,
        lineHeight: label.lineHeight,
        baseline: label.baseline,
        label
      };
    },
    plain(text, font) {
      const { ascent, lineHeight } = measurer.metrics(font);
      return {
        text,
        font,
        width: measurer.width(text, font, 0),
        height: lineHeight,
        lineHeight,
        baseline: ascent
      };
    },
    max(texts, font) {
      if (texts.length === 0) return { width: 0, height: measurer.metrics(font).lineHeight };
      let width = 0;
      let height = 0;
      for (const t of texts) {
        width = Math.max(width, t.width);
        height = Math.max(height, t.height);
      }
      return { width, height };
    }
  };
}
var ANCHOR_SHIFT = { start: 0, middle: 1 / 2, end: 1 };
function place(m, at, anchor, baseline, rotation = 0) {
  let y = at.y;
  if (baseline === "middle") y -= m.height / 2;
  else if (baseline === "alphabetic") y -= m.baseline;
  const box = {
    x: at.x - ANCHOR_SHIFT[anchor] * m.width,
    y,
    width: m.width,
    height: m.height
  };
  return {
    x: at.x,
    y: at.y,
    text: m.text,
    anchor,
    baseline,
    rotation,
    font: m.font,
    box,
    ...m.label ? { label: m.label } : {}
  };
}
function textBounds(t) {
  const { box } = t;
  if (t.rotation === 0) return box;
  const a = t.rotation * Math.PI / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [cx, cy] of [
    [box.x, box.y],
    [box.x + box.width, box.y],
    [box.x, box.y + box.height],
    [box.x + box.width, box.y + box.height]
  ]) {
    const dx = cx - t.x;
    const dy = cy - t.y;
    const x = t.x + dx * cos - dy * sin;
    const y = t.y + dx * sin + dy * cos;
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

// diagram-xychart/src/layout/metrics.ts
var XYCHART_METRICS = {
  barPadding: 0.05,
  maxOuterPadding: 0.2,
  barToTick: 0.7,
  legendMarker: 0.75,
  legendItemSpacing: 0.5,
  legendMarkerSpacing: 0.35,
  pointLabelFontSize: 12,
  pointLabelOffset: 10,
  lineStrokeWidth: 2,
  dataLabelCharWidth: 0.7,
  dataLabelMargin: 10,
  dataLabelStart: 0.7,
  dataLabelStep: 1,
  dataLabelMinSize: 8,
  labelClearance: 4,
  labelNudgeStep: 4,
  labelMaxNudgeSteps: 32,
  labelGridMinCell: 24,
  labelGridCellCap: 16,
  labelGridMaxSpan: 32,
  pointLabelStep: 12,
  tickCount: 10,
  initialAxisLength: 10,
  valueLimit: 1e300
};
var NORMAL_WEIGHT = 400;

// diagram-xychart/src/layout/walk.ts
var clamp = (v, a, b) => Math.min(Math.max(v, Math.min(a, b)), Math.max(a, b));
var finiteValue = (v) => clamp(v, -XYCHART_METRICS.valueLimit, XYCHART_METRICS.valueLimit);
var spansZero = (domain) => domain !== void 0 && Math.min(domain[0], domain[1]) < 0 && Math.max(domain[0], domain[1]) >= 0;
function visitDrawn(l, parts) {
  const text = (t, what) => {
    if (t) parts.box(textBounds(t), what);
  };
  const stroke = (s, width, what) => {
    if (!s) return;
    parts.dot({ x: s.x1, y: s.y1 }, width, what);
    parts.dot({ x: s.x2, y: s.y2 }, width, what);
  };
  for (const [name, axis] of [
    ["x", l.xAxis],
    ["y", l.yAxis]
  ]) {
    stroke(axis.line, axis.lineWidth, `the ${name} axis line`);
    for (const t of axis.ticks) {
      stroke(t.line, axis.tickWidth, `${name} tick ${String(t.value)}`);
      text(t.label, `${name} label ${String(t.value)}`);
    }
    text(axis.title, `the ${name} axis title`);
  }
  for (const p of l.plots) {
    if (p.kind === "bar") {
      for (const bar of p.bars) parts.box(bar, `plot ${p.index}, bar ${bar.datum}`);
      p.dataLabels.forEach((t, i) => text(t, `plot ${p.index}, data label ${i}`));
    } else {
      p.runs.forEach(
        (run, r) => run.forEach((pt, i) => parts.dot(pt, p.strokeWidth, `plot ${p.index}, run ${r} point ${i}`))
      );
      p.pointLabels.forEach((t, i) => text(t, `plot ${p.index}, point label ${i}`));
    }
  }
  for (const r of l.legend?.rows ?? []) {
    if (r.swatch) parts.box(r.swatch, `legend row ${r.index}'s swatch`);
    stroke(r.stroke, r.strokeWidth ?? 0, `legend row ${r.index}'s stroke`);
    text(r.label, `legend row ${r.index}'s label`);
  }
  text(l.title, "the title");
}

// diagram-xychart/src/layout/scale.ts
var E10 = Math.sqrt(50);
var E5 = Math.sqrt(10);
var E2 = Math.sqrt(2);
function tickSpec(start, stop, count) {
  const step = (stop - start) / Math.max(0, count);
  const power = Math.floor(Math.log10(step));
  const error = step / Math.pow(10, power);
  let factor = 1;
  if (error >= E10) factor = 10;
  else if (error >= E5) factor = 5;
  else if (error >= E2) factor = 2;
  let i1;
  let i2;
  let inc;
  if (power < 0) {
    inc = Math.pow(10, -power) / factor;
    i1 = Math.round(start * inc);
    i2 = Math.round(stop * inc);
    if (i1 / inc < start) ++i1;
    if (i2 / inc > stop) --i2;
    inc = -inc;
  } else {
    inc = Math.pow(10, power) * factor;
    i1 = Math.round(start / inc);
    i2 = Math.round(stop / inc);
    if (i1 * inc < start) ++i1;
    if (i2 * inc > stop) --i2;
  }
  if (i2 < i1 && 0.5 <= count && count < 2) return tickSpec(start, stop, count * 2);
  return [i1, i2, inc];
}
function ticks(start, stop, count) {
  if (!(count > 0)) return [];
  if (start === stop) return [start];
  const reverse = stop < start;
  const [i1, i2, inc] = reverse ? tickSpec(stop, start, count) : tickSpec(start, stop, count);
  if (!(i2 >= i1)) return [];
  const n = i2 - i1 + 1;
  const out = new Array(n);
  for (let i = 0; i < n; ++i) {
    const k = reverse ? i2 - i : i1 + i;
    out[i] = inc < 0 ? k / -inc : k * inc;
  }
  return out;
}
function linearScale(domain, range) {
  let [d0, d1] = domain;
  let [r0, r1] = range;
  if (d1 < d0) {
    [d0, d1] = [d1, d0];
    [r0, r1] = [r1, r0];
  }
  const span = d1 - d0;
  const t = span ? (x) => (x - d0) / span : () => 0.5;
  return (x) => {
    const k = t(x);
    return r0 * (1 - k) + r1 * k;
  };
}
function bandScale(domain, range) {
  const unique = [...new Set(domain)];
  const n = unique.length;
  const [r0, r1] = range;
  const reverse = r1 < r0;
  let start = reverse ? r1 : r0;
  const stop = reverse ? r0 : r1;
  const step = (stop - start) / Math.max(1, n - 1);
  start += (stop - start - step * (n - 1)) * 0.5;
  const values = unique.map((_, i) => start + step * i);
  if (reverse) values.reverse();
  const at = new Map(unique.map((v, i) => [v, values[i]]));
  return (value) => at.get(value);
}
var round = (v) => Math.round(v * 1e3) / 1e3;
function linePath(points) {
  let out = "";
  let run = 0;
  const end = () => {
    if (run === 1) out += "Z";
    run = 0;
  };
  for (const p of points) {
    if (p === void 0) {
      end();
      continue;
    }
    out += `${run === 0 ? "M" : "L"}${round(p.x)},${round(p.y)}`;
    run++;
  }
  end();
  return out;
}

export {
  XYCHART_METRICS,
  NORMAL_WEIGHT,
  textMeasure,
  place,
  clamp,
  finiteValue,
  spansZero,
  visitDrawn,
  ticks,
  linearScale,
  bandScale,
  linePath
};
