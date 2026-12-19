import {
  TITLE_MARGIN_DEFAULTS,
  agentflowConfigDefaults,
  layoutAgentflow
} from "./chunk-LUQ2ZI2K.mjs";
import "./chunk-5OAFBSC5.mjs";
import "./chunk-OHM2SQQE.mjs";
import "./chunk-CH77GAVX.mjs";
import "./chunk-IG4MSXUD.mjs";
import "./chunk-5AISEJT7.mjs";
import "./chunk-AFUJHNO5.mjs";
import "./chunk-UQF5VCPY.mjs";
import "./chunk-NFL4NRHO.mjs";
import {
  numericValue
} from "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  boxForm
} from "./chunk-CHQ5353G.mjs";
import {
  graphStyleDrops,
  styleStatementIds,
  styledFrames,
  styledWriter
} from "./chunk-DVK6ADNA.mjs";
import "./chunk-ZC4EEVUX.mjs";
import {
  drawEdgeLabels,
  drawMarkers,
  listWriter,
  writeBoxLabel
} from "./chunk-XWDPGSGU.mjs";
import {
  asciiDropped,
  asciiRoute,
  boxOwnership,
  cellRect,
  cellsOf,
  drawLineCells,
  finish,
  ownerFor,
  prepareTextTitle,
  statements,
  tee
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  INTO,
  ascii,
  asciiOptions,
  cellMeasurer,
  drawBox,
  repairRoutes,
  sideOf,
  unicode
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import {
  cellProfile,
  layered
} from "./chunk-MY6BSTRB.mjs";

// diagram-agentflow/src/ascii/shapes.ts
function textForm(shape, glyphs) {
  if (shape === "lean-r") return { box: { marks: { left: "/", right: "/" } } };
  if (shape === "lin-doc") return { box: {}, fold: glyphs.name === "unicode" ? "\u2572" : "\\" };
  return { box: boxForm(shape, glyphs) ?? {} };
}

// diagram-agentflow/src/ascii/draw.ts
function drawEdge(canvas, glyphs, e, route, ports, ends) {
  const cells = cellsOf(route);
  if (cells.length === 0) return;
  const dotted = e.edge.stroke === "dotted" ? glyphs.dotted : void 0;
  const last = cells.length - 1;
  const source = { at: e.source, cell: cells[0], into: INTO[ports.source], marker: e.start };
  const target = { at: e.target, cell: cells[last], into: INTO[ports.target], marker: e.end };
  if (canvas.ownership) canvas.ownership.owner = ownerFor("connector", e.style);
  drawLineCells(canvas, glyphs, cells, source.into, target.into, { dotted });
  ends.push(
    { ...source, owner: canvas.ownership?.owner },
    { ...target, owner: canvas.ownership?.owner }
  );
}
function markerGlyph(glyphs, end) {
  switch (end.marker) {
    case "arrow_point":
      return sideOf(glyphs.head, end.into);
    case "arrow_cross":
      return glyphs.cross;
    case "none":
      return void 0;
  }
}
function drawNodes(canvas, glyphs, prepared, layout, write) {
  for (const n of prepared.nodes) {
    const box = layout.nodes.get(n.id);
    if (!box) continue;
    const r = cellRect(box);
    const form = textForm(n.shape, glyphs);
    boxOwnership(canvas, n.style, r);
    drawBox(canvas, glyphs, r, form.box);
    if (form.fold) canvas.set(r.x + r.width - 1, r.y, form.fold);
    writeBoxLabel(canvas, n.label, r, write, n.style);
  }
}
function drawAgentflow(prepared, layout, routes, glyphs, options = {}) {
  const canvas = new Canvas(0, 0, options.ctx?.styleCells);
  const write = canvas.ownership ? styledWriter(listWriter(glyphs)) : listWriter(glyphs);
  const gaps = styledFrames(canvas, glyphs, prepared.groups, layout, write);
  const ends = [];
  for (const e of prepared.edges) {
    const placed = layout.edges.get(e.id);
    const route = routes.get(e.id);
    if (!placed || !route) continue;
    drawEdge(canvas, glyphs, e, route, placed.ports, ends);
  }
  const framed = drawMarkers(canvas, glyphs, ends, layout, gaps, markerGlyph);
  drawEdgeLabels(canvas, prepared.edges, layout, write);
  drawNodes(canvas, glyphs, prepared, layout, write);
  for (const end of ends) {
    if (canvas.ownership && end.owner) canvas.ownership.owner = end.owner;
    if (!markerGlyph(glyphs, end) && !framed(end))
      tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
  }
  return finish(canvas, options.title, options.maxWidth, options.ctx);
}

// diagram-agentflow/src/ascii/warnings.ts
var WHAT = {
  style: "colours and styles (style, classDef, class, linkStyle)",
  curve: "edge curves",
  emphasis: "support for some inline label styles",
  animation: "edge animation",
  link: "links, tooltips and callbacks",
  config: "options that only shape the SVG",
  accessibility: "accTitle and accDescr"
};
var STATEMENTS = {
  style: ["Style", "ClassDef", "Class", "LinkStyle"],
  curve: ["LinkStyle"],
  emphasis: [],
  animation: [],
  link: ["Click"],
  config: [],
  accessibility: ["AccTitle", "AccDescr"]
};
var UNDRAWN = ["useMaxWidth", "diagramPadding", "minNodeWidth", "titleTopMargin"];
function undrawnConfig(config) {
  const out = [];
  const section = config.agentflow ?? {};
  const defaults = agentflowConfigDefaults;
  for (const key of UNDRAWN) {
    const value = section[key];
    if (value !== void 0 && numericValue(value) !== defaults[key]) out.push(`agentflow.${key}`);
  }
  const flowchart = config.flowchart ?? {};
  if (flowchart.padding !== void 0) out.push("flowchart.padding");
  const margin = flowchart.subGraphTitleMargin;
  const sides = ["top", "bottom"];
  const moved = (side) => margin?.[side] !== void 0 && numericValue(margin[side]) !== TITLE_MARGIN_DEFAULTS[side];
  if (sides.some(moved)) out.push("flowchart.subGraphTitleMargin");
  return out;
}
function collectStyles(prepared, add, styledOutput) {
  for (const v of [...prepared.groups, ...prepared.nodes]) {
    graphStyleDrops(v, v.ast, false, styledOutput, add);
  }
}
function collectEdgeStyles(prepared, model, add, styledOutput) {
  for (const e of prepared.edges) {
    graphStyleDrops(e, e.edge.ast, true, styledOutput, add);
    if ((e.edge.interpolate ?? model.defaultInterpolate) !== void 0) add("curve", e.edge.ast);
    if (e.edge.animate === true || e.edge.animation !== void 0) add("animation", e.edge.ast);
  }
}
function features(model, prepared, config, styledOutput) {
  const found = {};
  const add = (feature, id) => {
    const ids = found[feature] ??= /* @__PURE__ */ new Set();
    if (id) ids.add(id);
  };
  collectStyles(prepared, add, styledOutput);
  collectEdgeStyles(prepared, model, add, styledOutput);
  if ((config.agentflow?.curve ?? config.curve) !== void 0) add("curve");
  const astOf = new Map(prepared.nodes.map((v) => [v.id, v.ast]));
  for (const v of model.vertices) if (v.link) add("link", astOf.get(v.id) ?? v.ast);
  for (const [id] of model.tooltips) add("link", astOf.get(id));
  for (const c of model.callbacks) add("link", astOf.get(c.id));
  if (undrawnConfig(config).length > 0) add("config");
  if (model.accTitle || model.accDescr) add("accessibility");
  return found;
}
function addStatements({
  prepared,
  feature,
  ids,
  stmts,
  ast,
  styledOutput
}) {
  if (styledOutput && feature === "style") {
    const targets = [...prepared.groups, ...prepared.nodes].filter((v) => ids.has(v.ast));
    const edge = prepared.edges.some((e) => ids.has(e.edge.ast));
    for (const id of styleStatementIds(targets, edge, ast)) ids.add(id);
  } else
    for (const kind of STATEMENTS[feature]) for (const id of stmts.get(kind) ?? []) ids.add(id);
}
function asciiWarnings(model, prepared, config, ast, styledOutput = false) {
  const found = features(model, prepared, config, styledOutput);
  const stmts = /* @__PURE__ */ new Map();
  statements(ast, stmts);
  const out = [];
  for (const feature of Object.keys(WHAT)) {
    const ids = found[feature];
    if (!ids) continue;
    addStatements({ prepared, feature, ids, stmts, ast, styledOutput });
    const keys = feature === "config" ? ` (${undrawnConfig(config).join(", ")})` : "";
    out.push(asciiDropped(feature, [...ids], WHAT[feature], keys));
  }
  return out;
}

// diagram-agentflow/src/ascii.ts
function layoutAscii(model, ctx) {
  const { padding } = asciiOptions(ctx.config);
  return layoutAgentflow(model, {
    ...ctx,
    measurer: cellMeasurer,
    units: cellProfile(padding),
    layout: layered
  });
}
function ascii2(model, layout, ctx) {
  const fresh = "agentflow" in layout && layout.agentflow.graph.grid !== void 0;
  const laid = fresh ? layout : layoutAscii(model, ctx);
  const prepared = laid.agentflow;
  const options = asciiOptions(ctx.config);
  const glyphs = options.charset === "ascii" ? ascii : unicode;
  const { routes, unresolved } = repairRoutes(prepared.graph, laid);
  const warnings = asciiWarnings(model, prepared, ctx.config, ctx.ast, Boolean(ctx.styleCells));
  const title = prepareTextTitle(ctx.title ?? model.title, ctx, warnings);
  const ast = new Map(prepared.edges.map((e) => [e.id, e.edge.ast]));
  const routeWarning = asciiRoute(
    unresolved,
    "edges",
    (id) => ast.get(id) ?? []
  );
  if (routeWarning) ctx.warn(routeWarning);
  return drawAgentflow(prepared, laid, routes, glyphs, {
    title,
    ctx,
    ...options.maxWidth !== void 0 ? { maxWidth: options.maxWidth } : {}
  });
}
export {
  ascii2 as ascii,
  layoutAscii
};
