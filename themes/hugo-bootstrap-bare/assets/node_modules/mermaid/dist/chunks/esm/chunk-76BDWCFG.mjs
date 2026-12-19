import {
  asciiDropped,
  runCellWidths
} from "./chunk-JGLTC4SI.mjs";
import {
  drawText
} from "./chunk-WFDFES4D.mjs";
import {
  Style,
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// shared/src/ascii/labels.ts
function drawLabelLine(canvas, x, y, runs, paint) {
  const text = runs.map((run) => run.text).join("");
  drawText(canvas, x, y, text);
  if (!paint.mark) return;
  const widths = runCellWidths(runs, text);
  let col = x;
  for (const [i, run] of runs.entries()) {
    const width = widths[i];
    if (!width) continue;
    const bold = Boolean(run.style & Style.Bold);
    const italic = Boolean(run.style & Style.Italic);
    paint.mark(col, y, width, {
      role: "label",
      ...paint.series !== void 0 && { series: paint.series },
      ...(paint.style !== void 0 || bold || italic) && {
        style: { ...paint.style, ...bold && { bold }, ...italic && { italic } }
      }
    });
    col += width;
  }
}
function drawMeasuredLabel(canvas, measured, x, y, series, style) {
  const owners = canvas.ownership;
  const paint = { mark: owners?.mark.bind(owners), series, style };
  measured.lines.forEach(
    (runs, i) => drawLabelLine(canvas, x + (measured.indents[i] ?? 0), y + i, runs, paint)
  );
  return Math.max(1, measured.lines.length);
}
function drawOwnedText(canvas, x, y, text, owner) {
  const owners = canvas.ownership;
  const previous = owners?.owner;
  if (owners) owners.owner = owner;
  try {
    drawText(canvas, x, y, text);
  } finally {
    if (owners && previous) owners.owner = previous;
  }
}
function warnLostLabelStyles(ctx, title, fields) {
  const retained = Style.Mono | (ctx.styleCells ? Style.Bold | Style.Italic : 0);
  let titleAst;
  for (const n of ctx.ast?.children ?? []) if (n.type === "Title") titleAst = n.id;
  const lost = [{ label: title, ast: titleAst }, ...fields].filter(
    ({ label }) => label?.lines.some((line) => line.some((run) => (run.style & ~retained) !== 0))
  );
  if (lost.length) {
    const ids = new Set(lost.flatMap(({ ast }) => ast ? [ast] : []));
    ctx.warn(asciiDropped("emphasis", [...ids], "support for some inline label styles"));
  }
}
function authorColour(ctx, name, section) {
  const variables = ctx.config.themeVariables;
  if (!name || !variables || typeof variables !== "object") return void 0;
  if (ctx.theme.authorColor) return ctx.theme.authorColor(name);
  const values = variables;
  const nested = section && values[section];
  const key = section ? name.slice(section.length) : "";
  const fallback = nested && typeof nested === "object" ? nested[key.charAt(0).toLowerCase() + key.slice(1)] : void 0;
  const value = values[name] ?? fallback;
  return typeof value === "string" ? value : void 0;
}
var TextColours = class {
  constructor(ctx) {
    this.ctx = ctx;
  }
  dropped = /* @__PURE__ */ new Set();
  lose(ast) {
    this.dropped.add(ast);
  }
  literal(value, ast) {
    if (value === void 0 || value === null || value === "") return void 0;
    if (this.ctx.styleCells && typeof value === "string" && parseColor(value)) return value;
    this.lose(ast);
    return void 0;
  }
  resolved(name) {
    return authorColour(this.ctx, name);
  }
  /** A drawing's theme colour, with the source occurrence that loses it in plain output. */
  theme(name, ast, section) {
    return this.literal(authorColour(this.ctx, name, section), ast);
  }
  variable(name, paint) {
    const value = this.literal(this.resolved(name));
    if (value === void 0) return void 0;
    return typeof paint === "string" && parseColor(paint) ? paint : value;
  }
  finish() {
    if (this.dropped.size)
      this.ctx.warn(
        asciiDropped(
          "style",
          [...this.dropped].filter((id) => id !== void 0),
          "support for some visual styling"
        )
      );
  }
};
function textInk(foreground, background) {
  if (!foreground && !background) return {};
  return { style: { ...foreground && { foreground }, ...background && { background } } };
}

export {
  drawLabelLine,
  drawMeasuredLabel,
  drawOwnedText,
  warnLostLabelStyles,
  authorColour,
  TextColours,
  textInk
};
