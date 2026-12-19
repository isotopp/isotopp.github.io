import {
  blockOf,
  readTreemapLabel,
  treemapValueFormat,
  treemapValueOptions
} from "./chunk-YYGNXBPT.mjs";
import {
  ChartEmphasis
} from "./chunk-TCS3DXGD.mjs";
import {
  unionRects
} from "./chunk-NFL4NRHO.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  TextColours,
  authorColour,
  drawMeasuredLabel
} from "./chunk-76BDWCFG.mjs";
import {
  boxOwnership,
  markRuns,
  ownerFor,
  partiallyStyled,
  warnTextAccessibility
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  CellBudget,
  ascii,
  asciiOptions,
  cellWidth,
  drawBox,
  drawText,
  unicode
} from "./chunk-WFDFES4D.mjs";
import {
  checkStyle
} from "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-treemap/src/ascii.ts
function place(rect, from, into) {
  const x = (n) => into.x + Math.round((n - from.x) / (from.width || 1) * into.width);
  const y = (n) => into.y + Math.round((n - from.y) / (from.height || 1) * into.height);
  return {
    x: x(rect.x),
    y: y(rect.y),
    width: x(rect.x + rect.width) - x(rect.x),
    height: y(rect.y + rect.height) - y(rect.y)
  };
}
function writeLabel(canvas, x, y, label) {
  const owners = canvas.ownership;
  if (owners) owners.owner = ownerFor("label", label.checked);
  drawText(canvas, x, y, label.name + label.value);
  if (owners)
    markRuns(owners.mark.bind(owners), x, y, label.runs, Infinity, { style: label.checked });
}
function tile(d, item, rect, pathWork) {
  const label = d.label(item);
  const { width, height, x, y } = rect;
  const fits = width >= 2 && height >= 3 && cellWidth(label.name + label.value) <= width - 2;
  if (width >= 2 && height >= 2) {
    boxOwnership(d.canvas, label.checked, rect);
    drawBox(d.canvas, d.glyphs, rect);
  }
  if ((width < 2 || height < 2) && label.checked.shape.stroke) d.dropped.lose(item.node.astId);
  if (fits) writeLabel(d.canvas, x + 1, y + 1, label);
  else {
    const key = String(d.keys.length + 1);
    d.budget.reserve(key.length + 2 + pathWork);
    d.keys.push({ prefix: key + "  " + d.path.join(""), label });
    if (width >= key.length + 2 && height >= 3) {
      if (d.canvas.ownership) d.canvas.ownership.owner = ownerFor("label", label.checked);
      drawText(d.canvas, x + 1, y + 1, key);
    }
  }
  if (!item.node.children.length) return;
  const inside = {
    x: x + 1,
    y: y + 2,
    width: Math.max(0, width - 2),
    height: Math.max(0, height - 3)
  };
  d.path.push(label.name, " / ");
  drawGroup(
    d,
    item.node.children,
    inside,
    pathWork + Math.max(label.name.length, cellWidth(label.name)) + 3
  );
  d.path.length -= 2;
}
function drawGroup(d, nodes, rect, pathWork) {
  const items = nodes.map((n) => d.items.get(n));
  const bounds = unionRects(items.map((i) => i.box));
  for (const item of items) tile(d, item, place(item.box, bounds, rect), pathWork);
}
function labels(model, ctx, dropped, emphasis) {
  const { valueFormat, showValues } = treemapValueOptions(ctx.config.treemap ?? {});
  const format = treemapValueFormat(valueFormat);
  const classes = new Map(model.classes.map((c) => [c.name, c.styles]));
  const font = { family: "monospace", size: 1, weight: 400 };
  return (item) => {
    const node = item.node;
    const raw = classes.get(node.classSelector ?? "") ?? [];
    const checked = tileStyle(item, raw, ctx);
    const hasColor = checked.shape.fill || checked.shape.stroke || checked.text.fill;
    if (ctx.styleCells ? partiallyStyled(checked, false) : raw.length || hasColor) {
      dropped.lose(node.astId);
    }
    const source = readTreemapLabel(node.name, Boolean(node.markdown), ctx, font, ctx.measurer);
    const measured = blockOf(source, font, ctx.measurer);
    emphasis.check(node.astId, measured);
    const lines = measured.lines;
    const runs = lines.flatMap(
      (line, i) => i === 0 ? [...line] : [{ text: " ", style: 0 }, ...line]
    );
    const suffix = /@\d+$/.exec(node.astId)?.[0];
    if (suffix) runs.push({ text: suffix, style: 0 });
    const name = runs.map((r) => r.text).join("");
    const value = showValues && item.value && Number.isFinite(item.value) ? "  " + format(item.value) : "";
    return { runs, name, value, checked };
  };
}
function tileStyle(item, raw, ctx) {
  const slot = item.fill - 1;
  const section = item.node.children.length > 0;
  const prefix = section ? "treemapSectionFill" : "treemapLeafFill";
  const fill = authorColour(ctx, prefix + slot) ?? authorColour(ctx, "cScale" + slot);
  const stroke = authorColour(ctx, "cScalePeer" + slot);
  const ink = section ? authorColour(ctx, "treemapSectionLabelColor") ?? authorColour(ctx, "cScaleLabel" + item.labelColor) : authorColour(ctx, slot < 0 ? "treemapLeafLabelColor" : "cScaleLeafLabel" + slot);
  const colors = [
    fill && "fill:" + fill,
    stroke && "stroke:" + stroke,
    ink && "color:" + ink
  ].filter((c) => Boolean(c));
  return checkStyle([...colors, ...raw], (w) => ctx.warn(w));
}
function ascii2(model, layout, ctx) {
  warnTextAccessibility(model, ctx);
  const { charset, maxWidth = 54 } = asciiOptions(ctx.config);
  const budget = new CellBudget(ctx.limits.maxLayoutWork);
  const canvas = new Canvas(0, 0, ctx.styleCells, budget);
  const items = [...layout.sections, ...layout.leaves];
  const used = new Set(items.map((item) => item.node.classSelector));
  const dropped = new TextColours(ctx);
  for (const cls of model.classes) if (!used.has(cls.name)) dropped.lose(cls.astId);
  const emphasis = new ChartEmphasis(ctx);
  const d = {
    canvas,
    budget,
    dropped,
    path: [],
    glyphs: charset === "ascii" ? ascii : unicode,
    items: new Map(items.map((item) => [item.node, item])),
    label: labels(model, ctx, dropped, emphasis),
    keys: []
  };
  const title = layout.title?.text ?? "";
  const titleInk = layout.title && dropped.theme("treemapTitleColor", model.titleAstId);
  const titleStyle = titleInk ? { foreground: titleInk } : void 0;
  if (canvas.ownership)
    canvas.ownership.owner = { role: "label", ...titleStyle && { style: titleStyle } };
  if (layout.title?.block) {
    emphasis.check(model.titleAstId, layout.title.block);
    drawMeasuredLabel(canvas, layout.title.block, 0, 0, void 0, titleStyle);
  } else drawText(canvas, 0, 0, title);
  const y = title ? title.split("\n").length : 0;
  const rect = { x: 0, y, width: Math.max(4, Math.min(maxWidth, 54)), height: 16 };
  drawGroup(d, model.roots, rect, 0);
  const firstKeyRow = canvas.rows > y ? y + rect.height : y;
  d.keys.forEach(({ prefix, label }, i) => {
    if (canvas.ownership) canvas.ownership.owner = { role: "label" };
    const row = firstKeyRow + i;
    writeLabel(canvas, drawText(canvas, 0, row, prefix), row, label);
  });
  dropped.finish();
  emphasis.finish();
  canvas.ownership?.finish(0, 0, []);
  return canvas.toString();
}
export {
  ascii2 as ascii
};
