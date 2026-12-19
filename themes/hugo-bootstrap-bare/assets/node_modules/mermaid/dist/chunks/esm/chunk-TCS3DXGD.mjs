import {
  drawLabelLine
} from "./chunk-76BDWCFG.mjs";
import {
  asciiDropped,
  runCellWidths
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  cellWidth,
  drawText
} from "./chunk-WFDFES4D.mjs";
import {
  Style
} from "./chunk-MY6BSTRB.mjs";

// shared/src/ascii/chart.ts
function chartLabel(measured, fallback = "") {
  if (!measured) return { text: fallback };
  return {
    text: measured.lines.map((line) => line.map((r) => r.text).join("")).join(" "),
    measured
  };
}
var ChartGrid = class {
  constructor(mark, maxWork) {
    this.mark = mark;
    this.canvas = new Canvas(0, 0, void 0, maxWork);
  }
  canvas;
  write(x, y, label, role, series, style) {
    const text = typeof label === "string" ? label : label.text;
    drawText(this.canvas, x, y, text);
    if (!this.mark) return;
    const owner = { role, ...series !== void 0 && { series }, ...style && { style } };
    this.mark(x, y, cellWidth(text), owner);
    if (typeof label !== "string" && label.measured) this.markInline(x, y, label.measured, owner);
  }
  markInline(x, y, label, owner) {
    const runs = label.lines.flatMap((line, i) => [
      ...i ? [{ text: " ", style: 0 }] : [],
      ...line
    ]);
    const widths = runCellWidths(runs);
    let col = x;
    for (const [i, run] of runs.entries()) {
      const width = widths[i];
      this.markRun(col, y, width, run.style, owner);
      col += width;
    }
  }
  markRun(x, y, width, bits, owner) {
    const bold = (bits & Style.Bold) !== 0, italic = (bits & Style.Italic) !== 0;
    this.mark?.(
      x,
      y,
      width,
      bold || italic ? { ...owner, style: { ...owner.style, ...bold && { bold }, ...italic && { italic } } } : owner
    );
  }
  label(x, y, label, series, foreground) {
    const paint = { mark: this.mark, series, style: foreground ? { foreground } : void 0 };
    label.lines.forEach(
      (runs, i) => drawLabelLine(this.canvas, x + (label.indents[i] ?? 0), y + i, runs, paint)
    );
    return y + label.lines.length;
  }
  toString() {
    return this.canvas.toString();
  }
};
function scaledBar(share, capacity, charset) {
  const count = Math.round(Math.max(0, Math.min(1, share)) * capacity);
  if (count === 0 && share > 0) return ".";
  return (charset === "ascii" ? "#" : "\u2588").repeat(count);
}
var ChartEmphasis = class {
  constructor(ctx) {
    this.ctx = ctx;
  }
  ids = /* @__PURE__ */ new Set();
  dropped = false;
  check(id, label) {
    const supported = Style.Mono | (this.ctx.styleCells ? Style.Bold | Style.Italic : 0);
    if (!label?.lines.some((line) => line.some((run) => (run.style & ~supported) !== 0))) return;
    if (id !== void 0) this.ids.add(id);
    this.dropped = true;
  }
  title(label) {
    const titles = this.ctx.ast?.children?.filter((n) => n.type === "Title");
    const ast = titles?.[titles.length - 1]?.id;
    this.check(ast, label);
  }
  finish() {
    if (this.dropped) this.ctx.warn(asciiDropped("emphasis", [...this.ids], "label formatting"));
  }
};

export {
  chartLabel,
  ChartGrid,
  scaledBar,
  ChartEmphasis
};
