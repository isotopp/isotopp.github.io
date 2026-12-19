import {
  FOLD_MARKER,
  cellMetrics,
  edgeId,
  layoutJson,
  prepareJson
} from "./chunk-RILEH3OK.mjs";
import {
  styleSources
} from "./chunk-CM3NAEZW.mjs";
import "./chunk-ZC4EEVUX.mjs";
import {
  boxOwnership,
  cellRect,
  cellsOf,
  drawLineCells,
  drawRule,
  droppedFeatures,
  finish,
  glyphSetOf,
  joinsPorts,
  ownerFor,
  statements,
  tee,
  textOf
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  INTO,
  asciiOptions,
  cellMeasurer,
  drawBox,
  drawText,
  snapRoute
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import {
  cellProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-json/src/ascii/route.ts
var middle = (row) => Math.floor((row.height - 1) / 2);
var fromRows = (direction) => direction === "LR" || direction === "RL";
function rectOf(view, layout) {
  const node = layout.nodes.get(view.id);
  if (!node) return void 0;
  const r = cellRect(node);
  return { ...r, height: Math.min(r.height, view.height) };
}
var within = (y, p) => y >= p.lo && y <= p.hi;
var outside = (a, b) => within(b.y, a) || a.children.some((c) => within(c.y, b));
function ordered(ports) {
  const rest = [...ports].sort((a, b) => a.y - b.y);
  const out = [];
  while (rest.length > 0) {
    let i = rest.findIndex((p) => !rest.some((q) => q !== p && outside(p, q)));
    if (i < 0) i = 0;
    out.push(rest.splice(i, 1)[0]);
  }
  return out;
}
var mirror = (r) => ({ ...r, x: -(r.x + r.width - 1) });
function viewFor(rects, rl) {
  return rl ? {
    at: (id) => mirror(rects.get(id)),
    flip: (p) => ({ x: -p.x, y: p.y }),
    sides: { source: "left", target: "right" }
  } : { at: (id) => rects.get(id), flip: (p) => p, sides: { source: "right", target: "left" } };
}
function gapRoutes(ports, far, shift, v, out, repair) {
  let columnsAssigned = false;
  for (const p of ports) {
    const r = v.at(p.box.id);
    const src = { x: r.x + r.width, y: p.y };
    for (const c of p.children) {
      const tgt = { x: v.at(c.id).x + shift - 1, y: c.y };
      if (repair) {
        const route = out.get(c.edge);
        if (!route || joinsPorts(route.points, v.flip(src), v.flip(tgt))) continue;
      }
      if (!columnsAssigned) {
        ordered(ports).forEach((port, i) => void (port.column = far + 2 + i));
        columnsAssigned = true;
      }
      const points = snapRoute([
        { ...src, axis: "h" },
        { x: p.column, y: src.y, axis: "h" },
        { x: p.column, y: tgt.y, axis: "v" },
        { ...tgt, axis: "h" }
      ]);
      out.set(c.edge, { points: points.map(v.flip), ...v.sides });
    }
  }
}
function ranksOf(json, rects) {
  const ranks = [];
  for (const view of json.boxes) if (rects.has(view.id)) (ranks[view.box.depth] ??= []).push(view);
  return ranks;
}
function rowRoutes(json, rects, rl, existing) {
  const v = viewFor(rects, rl);
  const ranks = ranksOf(json, rects);
  const out = existing ?? /* @__PURE__ */ new Map();
  let shift = 0;
  ranks.forEach((rank, k) => {
    if (shift) for (const box of rank) moveBy(rects, box.id, rl ? -shift : shift);
    const ports = portsOf(rank, v.at, rects);
    if (ports.length === 0) return;
    const far = Math.max(...rank.map((b) => v.at(b.id).x + v.at(b.id).width - 1));
    if (!existing) {
      const next = ranks[k + 1] ?? [];
      const near = Math.min(...next.map((b) => v.at(b.id).x)) + shift;
      shift += Math.max(0, ports.length + 3 - (near - far));
    }
    gapRoutes(ports, far, shift, v, out, existing !== void 0);
  });
  return out;
}
function onCanvas(rects, routes) {
  const left = Math.min(0, ...[...rects.values()].map((r) => r.x));
  if (left === 0) return { rects, routes };
  for (const id of [...rects.keys()]) moveBy(rects, id, -left);
  for (const [id, route] of routes)
    routes.set(id, { ...route, points: route.points.map((p) => ({ x: p.x - left, y: p.y })) });
  return { rects, routes };
}
function moveBy(rects, id, dx) {
  const r = rects.get(id);
  rects.set(id, { ...r, x: r.x + dx });
}
function portsOf(rank, at, rects) {
  const ports = [];
  for (const box of rank) {
    const top = at(box.id).y;
    for (const r of box.rows) {
      const ids = r.row.children?.filter((id) => rects.has(id)) ?? [];
      if (ids.length === 0) continue;
      const children = ids.map((id) => ({ edge: edgeId(id), id, y: at(id).y + 1 }));
      const y = top + r.y + middle(r);
      const ys = [y, ...children.map((c) => c.y)];
      ports.push({ box, y, children, lo: Math.min(...ys), hi: Math.max(...ys), column: 0 });
    }
  }
  return ports;
}
function cellDrawing(json, layout, direction) {
  const rects = /* @__PURE__ */ new Map();
  for (const view of json.boxes) {
    const r = rectOf(view, layout);
    if (r) rects.set(view.id, r);
  }
  if (fromRows(direction)) {
    return onCanvas(rects, rowRoutes(json, rects, direction === "RL"));
  }
  const routes = /* @__PURE__ */ new Map();
  for (const [id, placed] of layout.edges)
    routes.set(id, { points: snapRoute(placed.points), ...placed.ports });
  return { rects, routes };
}
function placeRowPorts(model, layout) {
  const { rects, routes } = cellDrawing(layout.json, layout, model.direction);
  const nodes = new Map(layout.nodes), edges = new Map(layout.edges);
  let width = layout.width;
  let height = layout.height;
  for (const [id, r] of rects) {
    nodes.set(id, {
      x: r.x + (r.width - 1) / 2,
      y: r.y + (r.height - 1) / 2,
      width: r.width,
      height: r.height
    });
    width = Math.max(width, r.x + r.width);
    height = Math.max(height, r.y + r.height);
  }
  for (const [id, route] of routes) {
    const points = route.points.map((p, i) => ({
      ...p,
      axis: i && route.points[i - 1].x === p.x ? "v" : "h"
    }));
    edges.set(id, {
      ...edges.get(id),
      points,
      ports: { source: route.source, target: route.target }
    });
  }
  return { ...layout, nodes, edges, width, height, rowPortsPlaced: true };
}
function placedDrawing(layout, json, direction) {
  const rects = /* @__PURE__ */ new Map(), routes = /* @__PURE__ */ new Map();
  for (const [id, node] of layout.nodes) rects.set(id, cellRect(node));
  for (const [id, edge] of layout.edges)
    routes.set(id, { points: snapRoute(edge.points), ...edge.ports });
  if (routes.size && fromRows(direction)) rowRoutes(json, rects, direction === "RL", routes);
  return { rects, routes };
}

// diagram-json/src/ascii/draw.ts
function drawRow(canvas, view, row, r) {
  const y = r.y + row.y;
  rowOwnership(canvas, view, row, r, y);
  if (row.key) drawText(canvas, r.x + view.keyX, y + middle(row), textOf(row.key));
  if (row.row.folded) drawText(canvas, r.x + view.valueX, y + middle(row), FOLD_MARKER.trimEnd());
  row.value.lines.forEach(
    (_, i) => drawText(canvas, r.x + view.valueX + row.offset, y + i, textOf(row.value, i))
  );
}
function rowOwnership(canvas, view, row, rect, y) {
  const owners = canvas.ownership;
  if (!owners) return;
  const style = row.style;
  const labelStyle = style ? { text: style.text, shape: { ...view.style?.shape, ...style.shape } } : view.style;
  owners.label = ownerFor("label", labelStyle);
  if (!style) return;
  const border = ownerFor("border", style);
  const fill = ownerFor("fill", style);
  for (let i = 0; i < row.height; i++) {
    if (style.shape.stroke) {
      owners.mark(rect.x, y + i, 1, border);
      owners.mark(rect.x + rect.width - 1, y + i, 1, border);
    }
    if (style.shape.fill) owners.mark(rect.x + 1, y + i, rect.width - 2, fill);
  }
}
function drawJsonBox(canvas, glyphs, view, r) {
  boxOwnership(canvas, view.style, r);
  if (canvas.ownership) canvas.ownership.label = ownerFor("label", view.style);
  drawBox(canvas, glyphs, r);
  if (view.header) {
    const stub = view.box.stub === true;
    if (stub) drawText(canvas, r.x + view.keyX, r.y + 1, FOLD_MARKER.trimEnd());
    drawText(
      canvas,
      r.x + view.keyX + (stub ? FOLD_MARKER.length : 0),
      r.y + 1,
      textOf(view.header)
    );
    if (!stub) drawRule(canvas, glyphs, r, r.y + view.headerHeight - 1);
  }
  for (const row of view.rows) drawRow(canvas, view, row, r);
}
function drawJson(json, { rects, routes }, glyphs, ctx) {
  const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
  const ends = [];
  if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
  for (const route of routes.values()) {
    const cells = cellsOf(route.points);
    if (cells.length === 0) continue;
    const into = { source: INTO[route.source], target: INTO[route.target] };
    drawLineCells(canvas, glyphs, cells, into.source, into.target);
    ends.push({ cell: cells[0], into: into.source });
    ends.push({ cell: cells[cells.length - 1], into: into.target });
  }
  for (const view of json.boxes) {
    const r = rects.get(view.id);
    if (r) drawJsonBox(canvas, glyphs, view, r);
  }
  if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
  for (const end of ends) tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
  return finish(canvas, void 0);
}

// diagram-json/src/ascii/warnings.ts
var WHAT = {
  style: "colours and styles (style, classDef, class)",
  accessibility: "accTitle and accDescr",
  ports: "row ports in TB and BT (edges leave from the middle of the box)",
  aliases: "alias edges (YAML *alias)"
};
var STATEMENTS = {
  style: ["ClassDef", "Class", "Style"],
  accessibility: ["AccTitle", "AccDescr"]
};
function asciiWarnings(model, edges, ast, droppedAliases = [], partial) {
  const dropped = droppedFeatures(
    WHAT,
    partial ? { accessibility: ["AccTitle", "AccDescr"] } : STATEMENTS
  );
  for (const id of partial ?? []) dropped.add("style", id);
  if (model.accTitle || model.accDescr) dropped.add("accessibility");
  if (edges && !fromRows(model.direction)) {
    const byType = /* @__PURE__ */ new Map();
    statements(ast, byType);
    dropped.add("ports", byType.get("Direction")?.at(-1));
  }
  for (const id of droppedAliases) dropped.add("aliases", id);
  return dropped.warnings(ast);
}

// diagram-json/src/ascii.ts
function complete(model, incoming, ctx) {
  if (incoming?.rowPortsPlaced && incoming.json) return { laid: incoming, json: incoming.json };
  const units = ctx.units.id === "cell" ? ctx.units : cellProfile(asciiOptions(ctx.config).padding);
  const metrics = cellMetrics(units);
  const cellContext = { ...ctx, units, measurer: cellMeasurer };
  if (incoming && !incoming.json)
    return {
      laid: incoming,
      json: prepareJson(model, { ...cellContext, warn: () => void 0 }, metrics)
    };
  const layout = incoming?.json?.graph.grid === void 0 ? layoutJson(model, cellContext, metrics) : incoming;
  return { laid: placeRowPorts(model, layout), json: layout.json };
}
function ascii(model, incoming, ctx) {
  const { laid, json } = complete(model, incoming, ctx);
  const drawing = placedDrawing(laid, json, model.direction);
  const droppedAliases = [];
  for (const box of json.boxes) {
    for (const r of box.rows) {
      if (r.row.aliases && r.row.aliases.length > 0) droppedAliases.push(r.row.ast);
    }
  }
  const partial = ctx.styleCells ? partialStyles(model, json.boxes, ctx.ast) : void 0;
  for (const w of asciiWarnings(model, drawing.routes.size > 0, ctx.ast, droppedAliases, partial))
    ctx.warn(w);
  return drawJson(json, drawing, glyphSetOf(ctx.config), ctx);
}
function partialStyles(model, boxes, ast) {
  const sources = styleSources(ast, "append");
  const classes = new Map(model.styled.map((s) => [s.ast, s.classes]));
  const ids = [];
  for (const box of boxes) {
    if (box.style)
      ids.push(...sources(box.id, box.id, ["default", ...classes.get(box.id) ?? []], box.style));
    for (const { row, style } of box.rows) {
      if (style) ids.push(...sources(row.ast, row.ast, classes.get(row.ast) ?? [], style));
    }
  }
  return ids;
}
function layoutCells(model, ctx) {
  return placeRowPorts(model, layoutJson(model, ctx));
}
export {
  ascii,
  layoutCells
};
