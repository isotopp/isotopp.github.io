import {
  layoutEr
} from "./chunk-RSXNDDD6.mjs";
import "./chunk-BERMKGDQ.mjs";
import "./chunk-CPPGG7DI.mjs";
import "./chunk-UQF5VCPY.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  styleStatementIds,
  styledFrames,
  styledWriter,
  writeCentred
} from "./chunk-DVK6ADNA.mjs";
import "./chunk-ZC4EEVUX.mjs";
import {
  clearGaps,
  drawEdgeLabels,
  onFrame,
  writeBoxLabel
} from "./chunk-XWDPGSGU.mjs";
import {
  asciiRoute,
  boxOwnership,
  cellRect,
  cellsOf,
  drawLineCells,
  drawRule,
  droppedFeatures,
  finish,
  glyphSetOf,
  labelOwnership,
  partiallyStyled,
  prepareTextTitle,
  styled,
  tee,
  textOf
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DOWN,
  INTO,
  LEFT,
  RIGHT,
  UP,
  armOf,
  asciiOptions,
  cellMeasurer,
  drawBox,
  drawText,
  glyphFor,
  opposite,
  repairRoutes,
  sideOf
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import {
  cellProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-er/src/ascii/draw.ts
function drawLine(canvas, glyphs, e, route, ports, ends) {
  const cells = cellsOf(route);
  if (cells.length === 0) return;
  const dotted = e.relationship.identifying ? void 0 : glyphs.dotted;
  const last = cells.length - 1;
  const into = { source: INTO[ports.source], target: INTO[ports.target] };
  drawLineCells(canvas, glyphs, cells, into.source, into.target, { dotted });
  const before = (i, step) => cells[i + 2 * step] ? cells[i + step] : void 0;
  const end = (i, step, d, at, cardinality) => {
    const b = before(i, step);
    return { at, cell: cells[i], into: d, cardinality, ...b ? { before: b } : {} };
  };
  const { from, to } = e.relationship;
  ends.push(end(0, 1, into.source, e.source, from.cardinality));
  ends.push(end(last, -1, into.target, e.target, to.cardinality));
}
function marks(glyphs, end) {
  const c = glyphs.cardinality;
  const across = end.into === LEFT || end.into === RIGHT ? c.bar.h : c.bar.v;
  const many = sideOf(c.many, end.into);
  switch (end.cardinality) {
    case "onlyOne":
      return [across, across];
    case "zeroOrOne":
      return [across, c.ring];
    case "oneOrMore":
      return [many, across];
    case "zeroOrMore":
      return [many, c.ring];
    case "mdParent":
      return [c.parent, void 0];
  }
}
function drawEntity(canvas, glyphs, view, r, pad, write) {
  boxOwnership(canvas, view.style, r);
  drawBox(canvas, glyphs, r);
  const bottom = r.y + r.height - 1;
  const inner = r.width - 2;
  if (view.columns.length === 0) {
    writeBoxLabel(canvas, view.label, r, write, view.style);
    return;
  }
  write(canvas, view.label, r.x + 1, r.y + view.header.at, inner, view.style);
  const rule = r.y + view.header.at + view.header.size;
  drawRule(canvas, glyphs, r, rule);
  view.columns.forEach((col, c) => {
    if (c === 0 || col.size === 0) return;
    const x = r.x + col.at - 1;
    for (let y = rule; y <= bottom; y++) {
      const arms = (y > rule ? armOf(UP, 1) : 0) | (y < bottom ? armOf(DOWN, 1) : 0);
      canvas.draw(x, y, glyphFor(arms, glyphs));
    }
  });
  for (const row of view.rows) {
    row.cells.forEach((cell, c) => {
      const col = view.columns[c];
      if (col.size === 0) return;
      cell.lines.forEach(
        (_, i) => drawText(canvas, r.x + col.at + pad, r.y + row.band.at + i, textOf(cell, i))
      );
      labelOwnership(canvas, cell, r.x + col.at + pad, r.y + row.band.at, col.size, {
        style: view.style,
        leftAligned: true
      });
    });
  }
}
function drawEnds(canvas, glyphs, layout, ends) {
  if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
  for (const end of ends) {
    const framed = onFrame(layout, end);
    if (!framed) tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
    const [near, far] = marks(glyphs, framed ? { ...end, into: opposite(end.into) } : end);
    canvas.set(end.cell.x, end.cell.y, near);
    if (far && end.before) canvas.set(end.before.x, end.before.y, far);
  }
}
function drawEr(er, layout, routes, glyphs, options) {
  const canvas = new Canvas(0, 0, options.ctx?.styleCells);
  const write = canvas.ownership ? styledWriter(writeCentred, true) : writeCentred;
  const gaps = styledFrames(canvas, glyphs, er.groups, layout, write);
  if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
  const ends = [];
  for (const e of er.edges) {
    const placed = layout.edges.get(e.id);
    const route = routes.get(e.id);
    if (!placed || !route) continue;
    drawLine(canvas, glyphs, e, route, placed.ports, ends);
  }
  clearGaps(canvas, glyphs, gaps);
  drawEdgeLabels(canvas, er.edges, layout, write);
  for (const view of er.entities) {
    const box = layout.nodes.get(view.id);
    if (box) drawEntity(canvas, glyphs, view, cellRect(box), options.pad, write);
  }
  drawEnds(canvas, glyphs, layout, ends);
  return finish(canvas, options.title, options.maxWidth, options.ctx);
}

// diagram-er/src/ascii/warnings.ts
var WHAT = {
  style: "colours and styles (style, classDef, class)",
  accessibility: "accTitle and accDescr"
};
var STATEMENTS = {
  style: ["Style", "ClassDef", "Class"],
  accessibility: ["AccTitle", "AccDescr"]
};
function asciiWarnings(model, er, ast, styledOutput = false) {
  const dropped = droppedFeatures(WHAT, styledOutput ? { ...STATEMENTS, style: [] } : STATEMENTS);
  const targets = [];
  const drops = styledOutput ? partiallyStyled : styled;
  for (const v of [...er.groups, ...er.entities]) {
    if (!drops(v.style, false)) continue;
    dropped.add("style", v.id);
    const item = "entity" in v ? v.entity : v.subgraph;
    targets.push({ id: item.name, classes: ["default", ...item.classes] });
  }
  if (styledOutput)
    for (const id of styleStatementIds(targets, false, ast)) dropped.add("style", id);
  if (model.accTitle || model.accDescr) dropped.add("accessibility");
  return dropped.warnings(ast);
}

// diagram-er/src/ascii.ts
var glyphsFor = (ctx) => glyphSetOf(ctx.config);
function layoutAscii(model, ctx) {
  const { padding } = asciiOptions(ctx.config);
  return layoutEr(model, { ...ctx, measurer: cellMeasurer, units: cellProfile(padding) });
}
function ascii(model, layout, ctx) {
  const fresh = layout.er?.graph.grid === void 0;
  const laid = fresh ? layoutAscii(model, ctx) : layout;
  const er = laid.er;
  const units = !fresh && ctx.units?.id === "cell" ? ctx.units : cellProfile(asciiOptions(ctx.config).padding);
  const glyphs = glyphsFor(ctx);
  const { routes, unresolved } = repairRoutes(er.graph, laid);
  const warnings = asciiWarnings(model, er, ctx.ast, Boolean(ctx.styleCells));
  const title = prepareTextTitle(ctx.title, ctx, warnings);
  const routeWarning = asciiRoute(unresolved, "relationships");
  if (routeWarning) ctx.warn(routeWarning);
  const maxWidth = ctx.config.ascii?.maxWidth;
  return drawEr(er, laid, routes, glyphs, {
    title,
    ctx,
    pad: units.builder.nodePad.x,
    ...maxWidth !== void 0 ? { maxWidth } : {}
  });
}
export {
  ascii,
  layoutAscii
};
