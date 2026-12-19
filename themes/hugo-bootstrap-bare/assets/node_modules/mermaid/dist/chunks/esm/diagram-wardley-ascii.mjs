import {
  ChartEmphasis,
  chartLabel
} from "./chunk-TCS3DXGD.mjs";
import {
  TextColours,
  drawLabelLine,
  drawMeasuredLabel,
  drawOwnedText
} from "./chunk-76BDWCFG.mjs";
import {
  asciiDropped,
  glyphSetOf,
  warnTextAccessibility
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  CellBudget,
  asciiOptions,
  cellWidth
} from "./chunk-WFDFES4D.mjs";
import {
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-wardley/src/ascii/legend.ts
var LegendRows = class {
  constructor(start, mark, budget) {
    this.start = start;
    this.mark = mark;
    this.budget = budget;
  }
  rows = [];
  row(y) {
    const index = y - this.start;
    const mark = this.mark;
    return this.rows[index] ??= new Canvas(
      0,
      1,
      mark && ((x, _row, width, owner) => mark(x, y, width, owner)),
      this.budget
    );
  }
  label(x, y, label2, style) {
    for (const [i, runs] of label2.lines.entries()) {
      const row = this.row(y + i);
      const owners = row.ownership;
      drawLabelLine(row, x + (label2.indents[i] ?? 0), 0, runs, {
        mark: owners?.mark.bind(owners),
        style
      });
    }
    return Math.max(1, label2.lines.length);
  }
  toString() {
    return this.rows.map((row) => {
      row.ownership?.finish(0, 0, []);
      return row.toString();
    }).join("\n");
  }
};

// diagram-wardley/src/ascii/positions.ts
function measureLabel(label2, layout, ctx) {
  const source = readLabel(label2.text, { markdown: label2.markdown }, ctx);
  return layoutLabel(source.text, layout.fonts.note, Infinity, ctx.measurer, {
    ...source,
    ...ctx.inline && { inline: ctx.inline }
  });
}
function marksOf(model, layout, ctx) {
  const measure = (s) => measureLabel(s, layout, ctx);
  const points = model.nodes.map((n, i) => ({
    x: n.x,
    y: n.y,
    id: n.astId,
    label: layout.nodes[i].label.label,
    kind: [n.className, n.sourceStrategy, n.inertia ? "inertia" : ""].filter(Boolean).join(", "),
    style: "wardleyComponentStroke"
  }));
  model.trends.forEach(
    (t) => points.push({
      x: t.targetX,
      y: t.targetY,
      id: t.astId,
      label: measure({ text: t.nodeId }),
      kind: "evolution destination",
      style: "wardleyEvolutionStroke"
    })
  );
  model.annotations.forEach(
    (a) => points.push({
      ...a,
      id: a.astId,
      label: measure(a.drawn),
      kind: "annotation " + a.number,
      style: "wardleyAnnotationStroke"
    })
  );
  model.notes.forEach(
    (n) => points.push({
      ...n,
      id: n.astId,
      label: measure(n.drawn),
      kind: "note",
      style: "wardleyAnnotationStroke"
    })
  );
  for (const [kind, list] of [
    ["accelerator", model.accelerators],
    ["deaccelerator", model.deaccelerators]
  ]) {
    list.forEach(
      (a) => points.push({
        ...a,
        id: a.astId,
        label: measure(a.drawn),
        kind,
        style: "wardleyEvolutionStroke"
      })
    );
  }
  return points;
}
function groupMarks(marks, width, top, rows) {
  const groups = /* @__PURE__ */ new Map();
  const stride = 1 + String(marks.length).length;
  const slots = Math.max(1, Math.floor((width - stride - 2) / stride));
  for (const mark of marks) {
    const x = 2 + stride * Math.round(slots * mark.x / 100);
    const y = top + Math.round(rows * (1 - mark.y / 100));
    const pos = x + "," + y;
    const group = groups.get(pos) ?? { x, y, key: String(groups.size + 1), marks: [] };
    group.marks.push(mark);
    groups.set(pos, group);
  }
  const refs = /* @__PURE__ */ new Map();
  for (const group of groups.values())
    group.marks.forEach((mark, i) => {
      const key2 = group.marks.length === 1 ? group.key : group.key + "." + String(i + 1);
      refs.set(mark.id, { group, key: key2, mark });
    });
  return { groups, refs };
}

// diagram-wardley/src/ascii.ts
function ink(d, name, ast) {
  const c = d.color(name, ast);
  return c ? { foreground: c } : void 0;
}
function put(d, x, y, text, role, style) {
  const owner = { ...role && { role }, ...style && { style } };
  if (y >= d.legend.start) drawOwnedText(d.legend.row(y), x, 0, text, owner);
  else drawOwnedText(d.canvas, x, y, text, owner);
}
function label(d, x, y, text, color, ast) {
  const style = ink(d, color, ast);
  if (y >= d.legend.start) return d.legend.label(x, y, text, style);
  return drawMeasuredLabel(d.canvas, text, x, y, void 0, style);
}
function routeCell(d, x, y, glyph, across) {
  const cross = d.glyph.name === "ascii" ? "x" : "\u256A";
  const previous = d.canvas.get(x, y);
  const direction = across ? "v" : "h";
  if (previous === cross || previous === d.glyph.solid[direction] || previous === d.glyph.dotted[direction]) {
    d.canvas.set(x, y, cross);
    if (previous !== cross) d.crossings.push({ x, y });
  } else d.canvas.draw(x, y, glyph);
}
function path(d, a, b, dashed, color) {
  const g = dashed ? d.glyph.dotted : d.glyph.solid;
  const style = ink(d, color);
  if (d.canvas.ownership) d.canvas.ownership.owner = { role: "connector", ...style && { style } };
  for (let x = Math.min(a.x, b.x) + 1; x < Math.max(a.x, b.x); x++) routeCell(d, x, a.y, g.h, true);
  for (let y = Math.min(a.y, b.y) + 1; y < Math.max(a.y, b.y); y++)
    routeCell(d, b.x, y, g.v, false);
  if (a.x !== b.x && a.y !== b.y) {
    const sides = a.y < b.y ? { left: g.tl, right: g.tr } : { left: g.bl, right: g.br };
    const turn = a.x < b.x ? sides.right : sides.left;
    d.canvas.draw(b.x, a.y, turn);
  }
}
function arrow(d, from, to, horizontal, color) {
  const dx = Math.sign(to.x - from.x), dy = Math.sign(to.y - from.y);
  if (horizontal && dx)
    put(
      d,
      dx > 0 ? to.x - 1 : to.x + to.key.length,
      to.y,
      dx > 0 ? d.glyph.head.right : d.glyph.head.left,
      "connector",
      ink(d, color)
    );
  else if (dy)
    put(
      d,
      to.x,
      to.y - dy,
      dy > 0 ? d.glyph.head.down : d.glyph.head.up,
      "connector",
      ink(d, color)
    );
}
function heads(d, a, b, flow) {
  if (flow !== "backward") arrow(d, a, b, a.y === b.y, "wardleyLinkStroke");
  if (flow && flow !== "forward") arrow(d, b, a, a.x !== b.x, "wardleyLinkStroke");
}
function linkMark(link) {
  if (link.flow)
    return { forward: "+>", backward: "+<", bidirectional: "+<>" }[link.flow];
  return link.dashed ? "-.->" : "->";
}
function links(d, model, layout, ctx, emphasis) {
  const drawn = new Map(layout.links.map((l) => [l.ast, l.label?.label]));
  const parents = new Map(
    model.pipelines.flatMap((p) => p.componentIds.map((id) => [id, p.nodeId]))
  );
  for (const l of model.links) {
    if (!drawn.has(l.astId) && parents.get(l.source) !== l.target) continue;
    const a = d.nodes.get(l.source);
    const b = d.nodes.get(l.target);
    if (!a || !b) continue;
    path(d, a.group, b.group, l.dashed, "wardleyLinkStroke");
    heads(d, a.group, b.group, l.flow);
    const text = a.key + " " + linkMark(l) + " " + b.key;
    put(d, 0, d.row, text, "connector", ink(d, "wardleyLinkStroke", l.astId));
    const measured = drawn.get(l.astId) ?? (l.drawn && measureLabel(l.drawn, layout, ctx));
    emphasis.check(l.astId, measured);
    d.row += measured ? label(d, cellWidth(text) + 2, d.row, measured, "wardleyComponentLabelColor", l.astId) : 1;
  }
}
function evolutions(d, model) {
  for (const trend of model.trends) {
    const source = d.nodes.get(trend.nodeId);
    const dest = d.refs.get(trend.astId);
    if (!source || !dest) continue;
    path(d, source.group, dest.group, true, "wardleyEvolutionStroke");
    arrow(d, source.group, dest.group, true, "wardleyEvolutionStroke");
    put(
      d,
      0,
      d.row++,
      "Evolve " + source.key + " -> " + dest.key,
      "connector",
      ink(d, "wardleyEvolutionStroke", trend.astId)
    );
  }
}
function axes(d, layout, width, top, bottom) {
  const g = d.glyph;
  label(d, 0, top - 1, layout.axes.yLabel.label, "wardleyAxisTextColor");
  for (let y = top; y <= bottom; y++) put(d, 0, y, g.solid.v, "axis", ink(d, "wardleyAxisColor"));
  put(
    d,
    0,
    bottom + 1,
    g.solid.bl + g.solid.h.repeat(width - 2) + g.head.right,
    "axis",
    ink(d, "wardleyAxisColor")
  );
  d.row = bottom + 2;
  d.row += label(d, 0, d.row, layout.axes.xLabel.label, "wardleyAxisTextColor");
  for (const stage of layout.stages) {
    const pct = (n) => Math.round((n - layout.chart.x) / layout.chart.width * 1e4) / 100;
    const span = pct(stage.start) + "%-" + pct(stage.end) + "%  ";
    put(d, 0, d.row, span, "axis", ink(d, "wardleyAxisColor"));
    d.row += label(d, span.length, d.row, stage.label.label, "wardleyAxisTextColor");
  }
}
function key(d, ref) {
  const m = ref.mark;
  const pct = (n) => String(Number(n.toPrecision(15)));
  const at = ref.key + "  [" + pct(m.y) + ", " + pct(m.x) + "]  ";
  put(d, 0, d.row, at, "label", ink(d, m.style, m.id));
  const textColor = m.style === "wardleyAnnotationStroke" ? "wardleyAnnotationTextColor" : "wardleyComponentLabelColor";
  const h = label(d, at.length, d.row, m.label, textColor, m.id);
  put(d, at.length + m.label.width + 2, d.row, "(" + m.kind + ")", "label");
  d.row += h;
}
function pipelineRows(d, model) {
  for (const p of model.pipelines) {
    const parent = d.nodes.get(p.nodeId);
    if (!parent) continue;
    const names = p.componentIds.flatMap((id) => {
      const n = d.nodes.get(id);
      return n ? [n.key + " " + chartLabel(n.mark.label).text] : [];
    });
    put(d, 0, d.row++, "Pipeline " + parent.key + "  " + names.join(", "), "connector");
  }
}
function ascii(model, layout, ctx) {
  warnTextAccessibility(model, ctx);
  const { maxWidth = 52 } = asciiOptions(ctx.config);
  const width = Math.max(8, Math.min(52, maxWidth));
  const top = (layout.title?.label.lines.length ?? 0) + 1;
  const rows = 12;
  const { groups, refs } = groupMarks(marksOf(model, layout, ctx), width, top, rows);
  const budget = new CellBudget(ctx.limits.maxLayoutWork);
  const colours = new TextColours(ctx);
  const d = {
    canvas: new Canvas(0, 0, ctx.styleCells, budget),
    glyph: glyphSetOf(ctx.config),
    legend: new LegendRows(top + rows + 2, ctx.styleCells, budget),
    color: (name, ast) => colours.theme(name, ast, "wardley"),
    refs,
    nodes: new Map(model.nodes.map((n) => [n.id, refs.get(n.astId)])),
    row: 0,
    crossings: []
  };
  if (layout.title)
    label(d, 0, 0, layout.title.label, "wardleyComponentLabelColor", model.titleAstId);
  axes(d, layout, width, top, top + rows);
  const emphasis = new ChartEmphasis(ctx);
  for (const ref of refs.values()) {
    key(d, ref);
    emphasis.check(ref.mark.id, ref.mark.label);
  }
  for (const stage of layout.stages) emphasis.check(model.evolution?.astId, stage.label.label);
  emphasis.check(model.titleAstId, layout.title?.label);
  links(d, model, layout, ctx, emphasis);
  emphasis.finish();
  evolutions(d, model);
  pipelineRows(d, model);
  for (const g of groups.values())
    put(d, g.x, g.y, g.key, "series", ink(d, g.marks[0].style, g.marks[0].id));
  const cross = d.glyph.name === "ascii" ? "x" : "\u256A";
  if (d.crossings.some(({ x, y }) => d.canvas.get(x, y) === cross))
    put(d, 0, d.row++, cross + "  Crossing (separate links)", "connector");
  const offsets = model.nodes.filter((n) => n.labelOffsetX !== void 0 || n.labelOffsetY !== void 0).map((n) => n.astId);
  if (offsets.length) ctx.warn(asciiDropped("layout", offsets, "pixel label offsets"));
  colours.finish();
  d.canvas.ownership?.finish(0, 0, []);
  return d.canvas.toString() + "\n" + d.legend.toString();
}
export {
  ascii
};
