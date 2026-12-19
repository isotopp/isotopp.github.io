import {
  bandScale,
  finiteValue,
  linearScale,
  spansZero,
  textMeasure
} from "./chunk-RDJN6K2D.mjs";
import {
  ChartEmphasis,
  ChartGrid,
  chartLabel
} from "./chunk-TCS3DXGD.mjs";
import {
  TextColours
} from "./chunk-76BDWCFG.mjs";
import {
  asciiDropped,
  glyphSetOf,
  warnTextAccessibility
} from "./chunk-JGLTC4SI.mjs";
import {
  asciiOptions,
  cellWidth
} from "./chunk-WFDFES4D.mjs";
import {
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  checkPalette
} from "./chunk-MY6BSTRB.mjs";

// diagram-xychart/src/ascii/axes.ts
var labelOf = (text, fallback = "") => chartLabel(text?.label, text?.text ?? fallback);
function axis(input, cells) {
  const range = [0, cells - 1];
  const scale = input.domain ? linearScale(input.domain, range) : void 0;
  const band = bandScale(input.categories ?? [], range);
  const at = (value) => {
    const n = scale ? scale(Number(value)) : band(String(value)) ?? 0;
    return Number.isFinite(n) ? Math.min(cells - 1, Math.max(0, Math.round(n))) : 0;
  };
  return {
    cells,
    at,
    title: labelOf(input.title),
    ticks: input.ticks.filter((t) => t.label).map((t) => ({ at: at(t.value), label: labelOf(t.label) }))
  };
}
function axesFor(layout, width) {
  const horizontal = layout.orientation === "horizontal";
  const down = horizontal ? layout.xAxis : layout.yAxis;
  const across = horizontal ? layout.yAxis : layout.xAxis;
  const margin = down.ticks.reduce((max, t) => Math.max(max, cellWidth(labelOf(t.label).text)), 0) + 2;
  const columns = Math.max(3, Math.min(60, width === void 0 ? 32 : width - margin - 2));
  const rows = Math.max(3, Math.min(20, down.ticks.length || 9));
  const v = axis(down, rows);
  const h = axis(across, columns);
  const y = horizontal ? h : v;
  const edge = horizontal ? 0 : y.cells - 1;
  const baseline = spansZero(layout.yAxis.domain) ? y.at(0) : edge;
  return { h, v, horizontal, x: horizontal ? v : h, y, baseline, margin };
}
function drawAxes(grid, axes, top, glyph) {
  const { h, v, margin } = axes;
  const detail = [];
  if (v.title.text) grid.write(0, top, v.title, "axis");
  const y = top + (v.title.text ? 1 : 0);
  for (let r = 0; r < v.cells; r++) grid.write(margin - 1, y + r, glyph.solid.v, "axis");
  const bottom = y + v.cells;
  grid.write(margin - 1, bottom, glyph.solid.bl + glyph.solid.h.repeat(h.cells), "axis");
  const vRows = /* @__PURE__ */ new Set();
  for (const tick of v.ticks) {
    if (vRows.has(tick.at)) detail.push({ prefix: `row ${tick.at + 1}  `, value: tick.label });
    else grid.write(0, y + tick.at, tick.label, "axis");
    vRows.add(tick.at);
  }
  let end = -1;
  for (const tick of [...h.ticks].sort((a, b) => a.at - b.at)) {
    if (tick.at < end) detail.push({ prefix: `column ${tick.at + 1}  `, value: tick.label });
    else {
      grid.write(margin + tick.at, bottom + 1, tick.label, "axis");
      end = tick.at + cellWidth(tick.label.text) + 1;
    }
  }
  if (h.title.text) grid.write(margin, bottom + 2, h.title, "axis");
  return detail;
}

// diagram-xychart/src/ascii/marks.ts
function add(marks, p, glyph, series, description) {
  const key = `${p.x},${p.y}`;
  const prior = marks.get(key);
  if (prior) prior.descriptions.add(description);
  else marks.set(key, { ...p, glyph, series, descriptions: /* @__PURE__ */ new Set([description]) });
}
function point(axes, datum, value) {
  const x = axes.x.at(datum.x);
  const y = axes.y.at(value);
  return axes.horizontal ? { x: y, y: x } : { x, y };
}
function segment(a, b, draw) {
  const steps = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  for (let i = 1; i < steps; i++)
    draw({
      x: Math.round(a.x + (b.x - a.x) * i / steps),
      y: Math.round(a.y + (b.y - a.y) * i / steps)
    });
}
function plotMarks(axes, series, stroke) {
  const marks = /* @__PURE__ */ new Map();
  for (const s of series) {
    let previous;
    let last = "";
    for (const datum of s.plot.data) {
      if (datum.y === void 0) {
        previous = void 0;
        continue;
      }
      const value = finiteValue(datum.y);
      const p = point(axes, datum, value);
      const coord = `(${datum.x}, ${value})`;
      const desc = `${s.name} ${coord}`;
      if (s.plot.kind === "bar") {
        const base = axes.horizontal ? { ...p, x: axes.baseline } : { ...p, y: axes.baseline };
        add(marks, base, s.glyph, s, desc);
        segment(base, p, (cell) => add(marks, cell, s.glyph, s, desc));
      } else if (previous) {
        const range = `${s.name} ${last} to ${coord}`;
        segment(previous, p, (cell) => add(marks, cell, stroke, s, range));
      }
      add(marks, p, s.glyph, s, desc);
      previous = p;
      last = coord;
    }
  }
  return marks;
}
function drawMarks(grid, marks, x, y, collision) {
  const keys = [];
  for (const m of marks.values()) {
    if (m.descriptions.size > 1) {
      grid.write(x + m.x, y + m.y, collision, "series");
      keys.push(`${collision} [${m.x + 1},${m.y + 1}]  ${[...m.descriptions].join(" / ")}`);
    } else {
      const color = m.series.color;
      grid.write(
        x + m.x,
        y + m.y,
        m.glyph,
        "series",
        m.series.plot.index,
        color ? { foreground: color } : void 0
      );
    }
  }
  return keys;
}

// diagram-xychart/src/ascii.ts
function paletteOf(ctx) {
  if (!ctx.config.themeVariables) return [];
  if (ctx.theme.authorColor) {
    return ctx.theme.authorColor("xyChartPlotColorPalette") ? ctx.theme.palette("xyChartPlotColorPalette") : [];
  }
  const vars = ctx.config.themeVariables;
  const nested = vars?.xyChart;
  const flat = vars?.xyChartPlotColorPalette;
  const raw = flat && (!Array.isArray(flat) || flat.length) ? flat : nested?.plotColorPalette;
  if (!checkPalette(raw)?.length && !checkPalette(vars?.plotColorArray)?.length) return [];
  return ctx.theme.palette("xyChartPlotColorPalette");
}
function plotSeries(model, layout, unicode, colorFor, ctx) {
  const texts = textMeasure(
    ctx.measurer,
    ctx.inline,
    (text, options) => readLabel(text, options, ctx),
    model.markdownStrings
  );
  const measure = (text) => chartLabel(texts.label(text, { family: "monospace", size: 1, weight: 400 }).label, text);
  const palettes = { bar: unicode ? "\u2588\u2593\u2592\u25A4" : "#%&=", line: unicode ? "\u25CF\u25C6\u25B2\u25A0" : "o*^@" };
  const counts = { bar: 0, line: 0 };
  const series = model.plots.map((plot) => {
    const title = layout.legend?.rows.find((r) => r.index === plot.index)?.label;
    const marks = palettes[plot.kind];
    const n = counts[plot.kind]++;
    const label = title ? labelOf(title) : measure(plot.name || `${plot.kind} ${n + 1}`);
    return {
      plot,
      name: label.text,
      label,
      labels: (plot.pointLabels ?? []).flatMap((raw, i) => {
        const datum = plot.data[i];
        return raw && datum?.y !== void 0 ? [{ category: measure(String(datum.x)), label: measure(raw) }] : [];
      }),
      glyph: marks[n] ?? String.fromCharCode(65 + plot.index % 26),
      color: colorFor(plot)
    };
  });
  return uniqueNames(series);
}
function uniqueNames(series) {
  const names = /* @__PURE__ */ new Set();
  const repeated = /* @__PURE__ */ new Set();
  for (const { name } of series) {
    if (names.has(name)) repeated.add(name);
    names.add(name);
  }
  return series.map((entry) => {
    if (!repeated.has(entry.name)) return entry;
    const suffix = ` [${entry.plot.index + 1}]`;
    let name = entry.name + suffix;
    while (names.has(name)) name += suffix;
    return { ...entry, name };
  });
}
function writeLegend(grid, series, top) {
  let row = top;
  for (const s of series) {
    grid.write(
      0,
      row,
      s.glyph,
      "series",
      s.plot.index,
      s.color ? { foreground: s.color } : void 0
    );
    grid.write(2, row++, { ...s.label, text: s.name }, "label", s.plot.index);
    for (const { category, label } of s.labels) {
      if (!label.text) continue;
      grid.write(2, row, category, "label", s.plot.index);
      const end = 2 + cellWidth(category.text);
      grid.write(end, row, ": ", "label", s.plot.index);
      grid.write(end + 2, row++, label, "label", s.plot.index);
    }
  }
  return row;
}
function ascii(model, layout, ctx) {
  warnTextAccessibility(model, ctx);
  const grid = new ChartGrid(ctx.styleCells, ctx.limits.maxLayoutWork);
  const glyph = glyphSetOf(ctx.config);
  const unicode = glyph.name === "unicode";
  const axes = axesFor(layout, asciiOptions(ctx.config).maxWidth);
  const top = layout.title ? 1 : 0;
  if (layout.title) grid.write(0, 0, labelOf(layout.title), "label");
  const ticks = drawAxes(grid, axes, top, glyph);
  const colors = paletteOf(ctx);
  const colours = new TextColours(ctx);
  const series = plotSeries(
    model,
    layout,
    unicode,
    (plot) => colours.literal(colors[plot.index % colors.length], plot.ast),
    ctx
  );
  const marks = plotMarks(axes, series, unicode ? "\xB7" : ".");
  const y = top + (axes.v.title.text ? 1 : 0);
  const keys = drawMarks(grid, marks, axes.margin, y, unicode ? "\xD7" : "X");
  let row = y + axes.v.cells + 3 + (axes.h.title.text ? 1 : 0);
  row = writeLegend(grid, series, row);
  for (const tick of ticks) {
    grid.write(0, row, tick.prefix, "label");
    grid.write(tick.prefix.length, row++, tick.value, "label");
  }
  for (const key of keys) grid.write(0, row++, key, "label");
  colours.finish();
  const labelledBars = layout.plots.flatMap(
    (p) => p.kind === "bar" && p.dataLabels.length ? [p.ast] : []
  );
  if (labelledBars.length) ctx.warn(asciiDropped("data-label", labelledBars, "numeric bar labels"));
  reportEmphasis(model, layout, ctx, series);
  return grid.toString();
}
function reportEmphasis(model, layout, ctx, series) {
  const loss = new ChartEmphasis(ctx);
  loss.check(model.titleAst, layout.title?.label);
  for (const a of [layout.xAxis, layout.yAxis]) {
    loss.check(a.ast, a.title?.label);
    for (const t of a.ticks) loss.check(a.ast, t.label?.label);
  }
  for (const s of series) {
    loss.check(s.plot.ast, s.label.measured);
    for (const p of s.labels) loss.check(s.plot.ast, p.label.measured);
  }
  loss.finish();
}
export {
  ascii
};
