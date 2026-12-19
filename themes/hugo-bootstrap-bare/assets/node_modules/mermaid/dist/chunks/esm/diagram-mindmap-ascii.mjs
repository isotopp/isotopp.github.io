import {
  prepareMindmap
} from "./chunk-Q2GE2H6B.mjs";
import {
  outlineRows
} from "./chunk-GJBNOAEC.mjs";
import "./chunk-CPPGG7DI.mjs";
import "./chunk-5EXTERZR.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  centredTitleLines,
  droppedFeatures,
  losesLabelStyle,
  markRuns,
  measureTextTitle,
  textOf,
  titleMarker
} from "./chunk-JGLTC4SI.mjs";
import {
  CellBudget,
  asciiOptions,
  cellWidth
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import {
  tree
} from "./chunk-CD7HKH25.mjs";
import "./chunk-QXGDHJWC.mjs";
import "./chunk-FSWPPXQJ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-mindmap/src/ascii.ts
function layoutCells(model, ctx) {
  const mindmap = prepareMindmap(model, ctx);
  return { ...tree(mindmap.graph), mindmap };
}
function warnAboutDecorations(model, layout, ctx, title) {
  const dropped = droppedFeatures(
    { style: "node classes", icon: "node icons", emphasis: "label formatting" },
    {}
  );
  if (losesLabelStyle(title, Boolean(ctx.styleCells))) dropped.add("emphasis");
  const shapes = /* @__PURE__ */ new Set();
  const shaped = [];
  for (const [i, node] of model.nodes.entries()) {
    if (node.shape !== "default") {
      shapes.add(node.shape);
      shaped.push(node.ast);
    }
    if (node.classes.length) dropped.add("style", node.ast);
    if (node.icon?.text.trim()) dropped.add("icon", node.ast);
    if (losesLabelStyle(layout.mindmap.nodes[i].label, Boolean(ctx.styleCells)))
      dropped.add("emphasis", node.ast);
  }
  for (const warning of dropped.warnings(ctx.ast)) ctx.warn(warning);
  if (shaped.length)
    ctx.warn({
      code: "ASCII_SHAPE",
      astIds: shaped,
      shapes: [...shapes],
      message: `The outline omits node shapes: ${[...shapes].join(", ")}.`
    });
}
function ascii(model, layout, ctx) {
  const { charset, padding, maxWidth } = asciiOptions(ctx.config);
  const roots = model.nodes.length ? [0] : [];
  const budget = new CellBudget(ctx.limits.maxLayoutWork);
  function* rows(narrow2) {
    for (const row of outlineRows(roots, (i) => model.nodes[i].children, charset, narrow2)) {
      if (padding === "roomy" && row.above) {
        yield { prefix: row.above, indent: 0, text: "", runs: [] };
      }
      const label = layout.mindmap.nodes[row.node].label;
      for (let i = 0; i < Math.max(1, label.lines.length); i++) {
        const prefix = i === 0 ? row.prefix : row.continuation;
        const indent = Math.trunc(label.indents[i] ?? 0);
        const text = textOf(label, i);
        const shown = charset === "ascii" && label.left ? text.replace(/^(\s*)[•◦]/u, "$1-") : text;
        yield { prefix, indent, text: shown, runs: label.lines[i] ?? [] };
      }
    }
  }
  function widthOf(narrow2, stopAfter = Infinity) {
    const probe = new CellBudget(ctx.limits.maxLayoutWork);
    let width = 0;
    for (const row of rows(narrow2)) {
      const prefixCells = narrow2 || maxWidth === void 0 ? row.prefix.length : Math.ceil(row.prefix.length / 2);
      const textCells = cellWidth(row.text);
      probe.reserve(Math.max(1, prefixCells + row.indent + textCells));
      const shown = row.text.trimEnd();
      const cells = shown ? row.prefix.length + row.indent + (shown === row.text ? textCells : cellWidth(shown)) : row.prefix.trimEnd().length;
      width = Math.max(width, cells);
      if (width > stopAfter) break;
    }
    return width;
  }
  const title = measureTextTitle(ctx.title, ctx);
  warnAboutDecorations(model, layout, ctx, title);
  const wide = maxWidth !== void 0 || title ? widthOf(false, maxWidth) : 0;
  const narrow = maxWidth !== void 0 && wide > maxWidth;
  const mark = ctx.styleCells;
  const lines = title ? centredTitleLines(
    title.lines.map((_, i) => textOf(title, i)).filter(Boolean),
    narrow ? widthOf(true) : wide,
    maxWidth,
    titleMarker(mark, title, 0),
    budget
  ) : [];
  for (const { prefix, indent, text, runs } of rows(narrow)) {
    budget.reserve(Math.max(1, prefix.length + indent + cellWidth(text)));
    if (mark) {
      if (prefix.length) mark(0, lines.length, prefix.length, { role: "connector" });
      markRuns(mark, prefix.length + indent, lines.length, runs);
    }
    lines.push((prefix + " ".repeat(indent) + text).trimEnd());
  }
  return lines.join("\n");
}
export {
  ascii,
  layoutCells
};
