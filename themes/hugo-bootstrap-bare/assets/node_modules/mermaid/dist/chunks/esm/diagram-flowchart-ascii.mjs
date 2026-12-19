import {
  FLOWCHART_CURVE,
  configCurve,
  layoutFlowchart
} from "./chunk-CDEBUJI5.mjs";
import "./chunk-MKWH6XIO.mjs";
import "./chunk-XJRIPFE5.mjs";
import {
  drawBlock,
  drawFolded
} from "./chunk-FAESZO5B.mjs";
import "./chunk-54ZDXZOO.mjs";
import "./chunk-5EXTERZR.mjs";
import "./chunk-OHM2SQQE.mjs";
import "./chunk-CH77GAVX.mjs";
import "./chunk-IG4MSXUD.mjs";
import "./chunk-5AISEJT7.mjs";
import "./chunk-AFUJHNO5.mjs";
import "./chunk-UQF5VCPY.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  boxForm
} from "./chunk-CHQ5353G.mjs";
import {
  graphStyleDrops,
  styleStatementIds,
  styledWriter
} from "./chunk-DVK6ADNA.mjs";
import "./chunk-ZC4EEVUX.mjs";
import {
  drawEdgeLabels,
  drawFrames,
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
  glyphSetOf,
  ownerFor,
  prepareTextTitle,
  statements,
  tee
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  INTO,
  asciiOptions,
  cellMeasurer,
  drawBox,
  repairRoutes,
  sideOf
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import {
  cellProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-flowchart/src/ascii/styles.ts
function labelWriter(glyphs) {
  return styledWriter(listWriter(glyphs));
}
function droppedStatements(flow, dropped, ast) {
  const vertices = [...flow.nodes, ...flow.groups].filter((v) => dropped.has(v.ast));
  return styleStatementIds(
    vertices,
    flow.edges.some((e) => dropped.has(e.edge.ast)),
    ast
  );
}

// diagram-flowchart/src/ascii/shapes.ts
function textForm(shape, glyphs) {
  return shape === "img" || shape === "icon" ? {} : boxForm(shape, glyphs);
}

// diagram-flowchart/src/ascii/draw.ts
function drawEdge(canvas, glyphs, e, route, ports, ends) {
  const cells = cellsOf(route);
  if (cells.length === 0) return;
  const weight = e.edge.stroke === "thick" ? 2 : 1;
  const dotted = e.edge.stroke === "dotted" ? glyphs.dotted : void 0;
  const last = cells.length - 1;
  const source = { at: e.source, cell: cells[0], into: INTO[ports.source], marker: e.start };
  const target = { at: e.target, cell: cells[last], into: INTO[ports.target], marker: e.end };
  drawLineCells(canvas, glyphs, cells, source.into, target.into, { dotted, weight });
  for (const end of [source, target])
    ends.push({ ...end, owner: canvas.ownership?.owner, stroke: weight === 2 ? "thick" : "light" });
}
function markerGlyph(glyphs, end) {
  switch (end.marker) {
    case "arrow_point":
      return sideOf(glyphs.head, end.into);
    case "arrow_circle":
      return glyphs.circle;
    case "arrow_cross":
      return glyphs.cross;
    default:
      return void 0;
  }
}
function titleGaps(label, at) {
  const first = label.widths[0] ?? at.width;
  const block = at.x + Math.floor((at.width - (label.left ? label.width : first)) / 2);
  const x = label.left ? block + (label.indents[0] ?? 0) : block;
  return [
    { x: x - 1, y: at.y },
    { x: block + first, y: at.y }
  ];
}
function drawNode(canvas, glyphs, n, r, write) {
  if (n.block === "folded") return drawFolded(canvas, glyphs, n, r, write);
  if (n.embedText) return drawBlock(canvas, glyphs, n, r, write);
  drawBox(canvas, glyphs, r, textForm(n.shape, glyphs) ?? {});
  writeBoxLabel(canvas, n.label, r, write, n.style);
}
function drawRoutes(canvas, glyphs, flow, routes, layout) {
  const owners = canvas.ownership;
  const ends = [];
  for (const e of flow.edges) {
    const placed = layout.edges.get(e.id);
    const route = routes.get(e.id);
    if (!placed || !route || e.edge.stroke === "invisible") continue;
    if (owners) owners.owner = ownerFor("connector", e.style);
    drawEdge(canvas, glyphs, e, route, placed.ports, ends);
  }
  return ends;
}
function drawFlowchart(flow, layout, routes, glyphs, options = {}) {
  const canvas = new Canvas(0, 0, options.ctx?.styleCells);
  const owners = canvas.ownership;
  const write = owners ? labelWriter(glyphs) : listWriter(glyphs);
  const gaps = flow.groups.flatMap((group) => {
    const box = layout.groups.get(group.id);
    if (box) boxOwnership(canvas, group.style, cellRect(box));
    return drawFrames(canvas, glyphs, [group], layout, write, titleGaps);
  });
  const ends = drawRoutes(canvas, glyphs, flow, routes, layout);
  const framed = drawMarkers(canvas, glyphs, ends, layout, gaps, markerGlyph);
  drawEdgeLabels(canvas, flow.edges, layout, write);
  for (const n of flow.nodes) {
    const box = layout.nodes.get(n.id);
    if (!box) continue;
    const r = cellRect(box);
    boxOwnership(canvas, n.style, r);
    drawNode(canvas, glyphs, n, r, write);
  }
  for (const end of ends) {
    if (owners && end.owner) owners.owner = end.owner;
    if (!markerGlyph(glyphs, end) && !framed(end))
      tee(canvas, glyphs.tee, glyphs.name === "unicode", end, end.stroke === "thick" ? 2 : 1);
  }
  return finish(canvas, options.title, options.maxWidth, options.ctx);
}

// diagram-flowchart/src/ascii/warnings.ts
var WHAT = {
  style: "colours and styles (style, classDef, linkStyle)",
  curve: "edge curves",
  image: "images and icons (labels kept)",
  emphasis: "support for some inline label styles",
  link: "links, tooltips and callbacks",
  animation: "edge animation",
  accessibility: "accTitle and accDescr"
};
var STATEMENTS = {
  style: ["Style", "ClassDef", "Class", "LinkStyle"],
  curve: ["LinkStyle"],
  image: [],
  emphasis: [],
  link: ["Click"],
  animation: [],
  accessibility: ["AccTitle", "AccDescr"]
};
function nodeFeatures(views, styledOutput, add) {
  for (const v of views) {
    graphStyleDrops(v, v.ast, false, styledOutput, add);
    if (v.vertex?.img || v.vertex?.icon) add("image", v.ast);
  }
}
function edgeFeatures(model, edges, styledOutput, add) {
  for (const e of edges) {
    graphStyleDrops(e, e.edge.ast, true, styledOutput, add);
    if ((e.edge.interpolate ?? model.defaultInterpolate) !== void 0) add("curve", e.edge.ast);
    if (e.edge.step !== void 0 || e.edge.animate || e.edge.animation !== void 0)
      add("animation", e.edge.ast);
  }
}
function features(model, flow, curve, styledOutput) {
  const found = {
    style: void 0,
    curve: void 0,
    image: void 0,
    emphasis: void 0,
    link: void 0,
    animation: void 0,
    accessibility: void 0
  };
  const add = (feature, id) => {
    const ids = found[feature] ??= /* @__PURE__ */ new Set();
    if (id) ids.add(id);
  };
  const views = [...flow.groups, ...flow.nodes];
  const astOf = new Map(views.map((v) => [v.id, v.ast]));
  nodeFeatures(views, styledOutput, add);
  edgeFeatures(model, flow.edges, styledOutput, add);
  if (curve !== void 0 && curve !== FLOWCHART_CURVE) add("curve");
  for (const v of model.vertices) if (v.link) add("link", astOf.get(v.id) ?? v.ast);
  for (const [id] of model.tooltips) add("link", astOf.get(id));
  for (const c of model.callbacks) add("link", astOf.get(c.id));
  if (model.accTitle || model.accDescr) add("accessibility");
  return found;
}
function shapeWarning(flow, glyphs) {
  const shapes = [];
  const astIds = [];
  for (const v of flow.nodes) {
    if (textForm(v.shape, glyphs)) continue;
    if (!shapes.includes(v.shape)) shapes.push(v.shape);
    astIds.push(v.ast);
  }
  if (shapes.length === 0) return void 0;
  return {
    code: "ASCII_SHAPE",
    shapes,
    astIds,
    message: `Text output draws these shapes as plain boxes: ${shapes.join(", ")}.`
  };
}
function asciiWarnings(model, flow, glyphs, ast, curve, styledOutput = false) {
  const found = features(model, flow, curve, styledOutput);
  const stmts = /* @__PURE__ */ new Map();
  statements(ast, stmts);
  const out = Object.keys(WHAT).flatMap((feature) => {
    const ids = found[feature];
    if (!ids) return [];
    const statementIds = styledOutput && feature === "style" ? droppedStatements(flow, ids, ast) : STATEMENTS[feature].flatMap((kind) => stmts.get(kind) ?? []);
    for (const id of statementIds) ids.add(id);
    return [asciiDropped(feature, [...ids], WHAT[feature])];
  });
  const shapes = shapeWarning(flow, glyphs);
  if (shapes) out.push(shapes);
  return out;
}

// diagram-flowchart/src/ascii.ts
var glyphsFor = (ctx) => glyphSetOf(ctx.config);
function layoutAscii(model, ctx) {
  const { padding } = asciiOptions(ctx.config);
  return layoutFlowchart(model, { ...ctx, measurer: cellMeasurer, units: cellProfile(padding) });
}
function ascii(model, layout, ctx) {
  const laid = layout.flow?.graph.grid === void 0 ? layoutAscii(model, ctx) : layout;
  const flow = laid.flow;
  const glyphs = glyphsFor(ctx);
  const { routes, unresolved } = repairRoutes(flow.graph, laid);
  const curve = configCurve(model, ctx.config) ?? ctx.config.curve;
  const warnings = asciiWarnings(model, flow, glyphs, ctx.ast, curve, Boolean(ctx.styleCells));
  const title = prepareTextTitle(ctx.title, ctx, warnings);
  const ast = new Map(flow.edges.map((e) => [e.id, e.edge.ast]));
  const routeWarning = asciiRoute(
    unresolved,
    "edges",
    (id) => ast.get(id) ?? []
  );
  if (routeWarning) ctx.warn(routeWarning);
  const maxWidth = ctx.config.ascii?.maxWidth;
  return drawFlowchart(flow, laid, routes, glyphs, {
    title,
    ctx,
    ...maxWidth !== void 0 ? { maxWidth } : {}
  });
}
export {
  ascii
};
