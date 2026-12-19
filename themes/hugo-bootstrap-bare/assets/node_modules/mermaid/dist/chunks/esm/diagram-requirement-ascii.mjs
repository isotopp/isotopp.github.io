import {
  layoutRequirement,
  requirementCurve
} from "./chunk-2CRRNF3G.mjs";
import "./chunk-CPPGG7DI.mjs";
import "./chunk-AFUJHNO5.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  styleStatementIds,
  writeCentred
} from "./chunk-DVK6ADNA.mjs";
import "./chunk-ZC4EEVUX.mjs";
import {
  drawEdgeLabels
} from "./chunk-XWDPGSGU.mjs";
import {
  asciiRoute,
  boxOwnership,
  cellRect,
  cellsOf,
  cut,
  drawLineCells,
  drawRule,
  droppedFeatures,
  finish,
  labelOwnership,
  losesEmphasis,
  markRuns,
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
  RIGHT,
  UP,
  ascii,
  asciiOptions,
  cellMeasurer,
  cellWidth,
  drawBox,
  drawText,
  repairRoutes,
  sideOf,
  unicode
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import {
  cellProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-requirement/src/ascii/draw.ts
function drawLine(canvas, glyphs, r, route, ports, ends) {
  const cells = cellsOf(route);
  if (cells.length === 0) return;
  const dotted = r.dashed ? glyphs.dotted : void 0;
  const last = cells.length - 1;
  const into = { source: INTO[ports.source], target: INTO[ports.target] };
  drawLineCells(canvas, glyphs, cells, into.source, into.target, { dotted });
  ends.push({ relation: r, cell: cells[0], into: into.source, source: true });
  ends.push({ relation: r, cell: cells[last], into: into.target, source: false });
}
function containsMark(canvas, mark, end) {
  const { x, y } = end.cell;
  const width = cellWidth(mark);
  if (width === 1) return void canvas.set(x, y, mark);
  if (end.into === UP || end.into === DOWN) {
    return void drawText(canvas, x - Math.floor(width / 2), y, mark);
  }
  drawText(canvas, end.into === RIGHT ? x - width + 1 : x, y, mark);
}
function drawBoxView(canvas, glyphs, view, r, mark) {
  boxOwnership(canvas, view.style, r);
  drawBox(canvas, glyphs, r);
  if (view.divider !== void 0) {
    drawRule(canvas, glyphs, r, r.y + view.divider);
  }
  for (const line of view.lines) {
    if (line.align === "center") {
      writeCentred(canvas, line.label, r.x + 1, r.y + line.y, r.width - 2);
      labelOwnership(canvas, line.label, r.x + 1, r.y + line.y, r.width - 2, {
        style: view.style,
        centerLines: true
      });
      continue;
    }
    line.label.lines.forEach((_, i) => {
      const text = textOf(line.label, i);
      const most = line.cuts?.[i];
      const shown = most === void 0 ? text : cut(text, most, mark);
      const x = r.x + line.x;
      const y = r.y + line.y + i;
      drawText(canvas, x, y, shown);
      const owners = canvas.ownership;
      if (owners)
        markRuns(owners.mark.bind(owners), x, y, line.label.lines[i], cellWidth(shown), {
          style: view.style
        });
    });
  }
}
function drawRequirement(prepared, layout, routes, marks, options) {
  const canvas = new Canvas(0, 0, options.ctx?.styleCells);
  const glyphs = marks.set;
  if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
  const ends = [];
  for (const r of prepared.relations) {
    const placed = layout.edges.get(r.id);
    const route = routes.get(r.id);
    if (!placed || !route) continue;
    drawLine(canvas, glyphs, r, route, placed.ports, ends);
  }
  drawEdgeLabels(canvas, prepared.relations, layout, (target, label, x, y, width) => {
    writeCentred(target, label, x, y, width);
    labelOwnership(target, label, x, y, width, { centerLines: true });
  });
  for (const view of prepared.boxes) {
    const box = layout.nodes.get(view.id);
    if (box) drawBoxView(canvas, glyphs, view, cellRect(box), marks.ellipsis);
  }
  if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
  for (const end of ends) {
    if (end.source) {
      tee(canvas, marks.set.tee, marks.joins, end);
      if (end.relation.marker === "contains") containsMark(canvas, marks.contains, end);
    } else if (end.relation.marker === "arrow") {
      canvas.set(end.cell.x, end.cell.y, sideOf(glyphs.head, end.into));
    }
  }
  return finish(canvas, options.title, options.maxWidth, options.ctx);
}

// diagram-requirement/src/ascii/warnings.ts
var WHAT = {
  style: "colours and styles (style, classDef, class)",
  curve: "edge curves",
  emphasis: "bold and italic text",
  accessibility: "accTitle and accDescr"
};
var STATEMENTS = {
  style: ["Style", "ClassDef", "Class"],
  accessibility: ["AccTitle", "AccDescr"]
};
var SQUARE = /* @__PURE__ */ new Set(["step", "stepBefore", "stepAfter"]);
function collectStyles(prepared, styledOutput, ast, add) {
  const targets = [];
  const drops = styledOutput ? partiallyStyled : styled;
  for (const v of prepared.boxes) {
    if (drops(v.style, false)) {
      add("style", v.id);
      targets.push({ id: v.box.name, classes: v.classes });
    }
    if (v.lines.some((l) => losesEmphasis(l.label, styledOutput))) add("emphasis", v.id);
  }
  if (styledOutput) {
    styleStatementIds(targets, false, ast).forEach((id) => add("style", id));
  }
  for (const r of prepared.relations)
    if (losesEmphasis(r.label, styledOutput)) add("emphasis", r.id);
}
function asciiWarnings(model, prepared, ast, curve, styledOutput = false) {
  const dropped = droppedFeatures(
    styledOutput ? { ...WHAT, emphasis: "label formatting" } : WHAT,
    styledOutput ? { ...STATEMENTS, style: [] } : STATEMENTS
  );
  const { add } = dropped;
  collectStyles(prepared, styledOutput, ast, add);
  if (curve !== void 0 && !SQUARE.has(requirementCurve(curve))) add("curve");
  if (model.accTitle || model.accDescr) add("accessibility");
  return dropped.warnings(ast);
}

// diagram-requirement/src/ascii.ts
var UNICODE_GLYPHS = {
  set: unicode,
  ellipsis: "\u2026",
  contains: "\u2295",
  joins: true
};
var ASCII_GLYPHS = {
  set: ascii,
  ellipsis: "~",
  contains: "(+)",
  joins: false
};
var glyphsFor = (ctx) => asciiOptions(ctx.config).charset === "ascii" ? ASCII_GLYPHS : UNICODE_GLYPHS;
function layoutAscii(model, ctx) {
  const { padding } = asciiOptions(ctx.config);
  return layoutRequirement(model, { ...ctx, measurer: cellMeasurer, units: cellProfile(padding) });
}
function ascii2(model, layout, ctx) {
  const laid = layout.requirement?.graph.grid === void 0 ? layoutAscii(model, ctx) : layout;
  const prepared = laid.requirement;
  const { routes, unresolved } = repairRoutes(prepared.graph, laid);
  const curve = ctx.config.requirement?.curve ?? ctx.config.curve;
  const warnings = asciiWarnings(model, prepared, ctx.ast, curve, Boolean(ctx.styleCells));
  const title = prepareTextTitle(ctx.title ?? model.title, ctx, warnings);
  const routeWarning = asciiRoute(unresolved, "relations");
  if (routeWarning) ctx.warn(routeWarning);
  const maxWidth = ctx.config.ascii?.maxWidth;
  return drawRequirement(prepared, laid, routes, glyphsFor(ctx), {
    ...title !== void 0 ? { title } : {},
    ctx,
    ...maxWidth !== void 0 ? { maxWidth } : {}
  });
}
export {
  ascii2 as ascii,
  layoutAscii
};
