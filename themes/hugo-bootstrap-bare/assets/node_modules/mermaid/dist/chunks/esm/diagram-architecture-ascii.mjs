import {
  architectureLayoutEngine,
  layoutArchitecture,
  prepareArchitecture,
  readArchitectureLabel
} from "./chunk-FLYZMNEK.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import "./chunk-76BDWCFG.mjs";
import {
  asciiRoute,
  cellRect,
  cellsOf,
  drawLineCells,
  droppedFeatures,
  glyphSetOf,
  joinsPorts,
  runCellWidths
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DOWN,
  DX,
  DY,
  INTO,
  LEFT,
  RIGHT,
  UP,
  asciiOptions,
  cellWidth,
  checkCellWork,
  drawBox,
  drawText,
  opposite,
  repairRoutes,
  sideOf
} from "./chunk-WFDFES4D.mjs";
import {
  layoutLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  compass
} from "./chunk-3B5LYETG.mjs";
import "./chunk-QXGDHJWC.mjs";
import "./chunk-FSWPPXQJ.mjs";
import {
  Style
} from "./chunk-MY6BSTRB.mjs";

// diagram-architecture/src/ascii/labels.ts
function labelLines(label) {
  return label?.lines.map(
    (runs) => runs.map((r) => {
      const bold = (r.style & Style.Bold) !== 0;
      const italic = (r.style & Style.Italic) !== 0;
      return {
        text: r.text,
        ...r.style & ~(Style.Bold | Style.Italic | Style.Mono) ? { unsupported: true } : {},
        ...bold || italic ? { style: { ...bold && { bold }, ...italic && { italic } } } : {}
      };
    })
  ) ?? [];
}
var literal = (text2) => [{ text: text2 }];
var lineWidth = (line) => cellWidth(line.map((r) => r.text).join(""));
var widthOf = (lines) => lines.reduce((w, line) => Math.max(w, lineWidth(line)), 0);
function identity(id, label) {
  const title = labelLines(label);
  if (!title.length || title.length === 1 && title[0].map((r) => r.text).join("") === id)
    return [title[0] ?? literal(id)];
  return [literal(id), ...title];
}
function labelsOf(model, layout, ctx) {
  const { nodes, groups, edges, font } = layout.architecture;
  const labels = /* @__PURE__ */ new Map();
  for (const [i, service] of model.services.entries()) {
    const title = identity(service.id, nodes[i].label);
    if (!service.iconText) {
      labels.set(service.id, title);
      continue;
    }
    const source = readArchitectureLabel(service.iconText, service.iconTextMarkdown, ctx);
    const icon = layoutLabel(source.text, font, Infinity, ctx.measurer, {
      ...source,
      inline: ctx.inline
    });
    labels.set(service.id, [...labelLines(icon), ...title]);
  }
  for (const g of groups) labels.set(g.id, identity(g.id, g.label));
  return { labels, edgeLabels: edges.map((e) => labelLines(e.label)) };
}

// diagram-architecture/src/ascii/routes.ts
var sideOf2 = { L: "left", R: "right", T: "top", B: "bottom" };
var outward = { L: LEFT, R: RIGHT, T: UP, B: DOWN };
function position(scene, end) {
  const box = scene.boxes.get(end.id);
  const dir = outward[end.side];
  const across = DY[dir] === 0;
  const count = scene.counts.get(end.id + ":" + end.side) ?? 1;
  const span = across ? box.height : box.width;
  const middle = Math.floor(span / 2) + (end.border && across ? 2 : 0);
  const desired = middle + 2 * end.slot - count + 1;
  const offset = span === 1 ? 0 : Math.min(span - 2, Math.max(1, desired));
  const x = across ? box.x + (dir === RIGHT ? box.width - 1 : 0) : box.x + offset;
  const y = across ? box.y + offset : box.y + (dir === DOWN ? box.height - 1 : 0);
  return { x: x + DX[dir], y: y + DY[dir] };
}
function seed(a, b, s, t) {
  const u = outward[a.side], v = outward[b.side];
  const p = { x: s.x + DX[u], y: s.y + DY[u] }, q = { x: t.x + DX[v], y: t.y + DY[v] };
  const bends = [];
  if (DX[u] && DX[v]) {
    const x = Math.floor((p.x + q.x) / 2);
    bends.push({ x, y: p.y }, { x, y: q.y });
  } else if (DY[u] && DY[v]) {
    const y = Math.floor((p.y + q.y) / 2);
    bends.push({ x: p.x, y }, { x: q.x, y });
  } else bends.push(DX[u] ? { x: q.x, y: p.y } : { x: p.x, y: q.y });
  return [s, p, ...bends, q, t].map((point) => ({ ...point, axis: "h" }));
}
function seedRoutes(scene, layout) {
  layout.architecture.graph.edges.forEach((e, i) => {
    const { source, target } = scene.ends[i];
    scene.placement.edges.set(e.id, {
      points: seed(source, target, position(scene, source), position(scene, target)),
      ports: { source: sideOf2[source.side], target: sideOf2[target.side] }
    });
  });
}
function routesOf(scene, layout) {
  const placement = { ...scene.placement, edges: new Map(scene.placement.edges) };
  const edges = layout.architecture.graph.edges.map((e, i) => {
    const { source, target } = scene.ends[i];
    const route = placement.edges.get(e.id);
    if (route && scene.boxes.has(source.id) && scene.boxes.has(target.id)) {
      const start = position(scene, source);
      const end = position(scene, target);
      if (!joinsPorts(route.points, start, end))
        placement.edges.set(e.id, { ...route, points: seed(source, target, start, end) });
    }
    return { ...e, source: source.id, target: target.id };
  });
  const graph = {
    ...layout.architecture.graph,
    groups: layout.architecture.graph.groups.map(({ title: _, ...group }) => group),
    edges,
    grid: 1
  };
  return repairRoutes(graph, placement);
}
var into = (e) => INTO[sideOf2[e.side]];
function borderCell(point, end) {
  const d = opposite(outward[end.side]);
  return { x: point.x + DX[d], y: point.y + DY[d] };
}

// diagram-architecture/src/ascii/draw.ts
function text(d, start, y, line) {
  const value = line.map((run) => run.text).join("");
  drawText(d.canvas, start, y, value);
  if (!d.ctx.styleCells) return;
  const widths = runCellWidths(line, value);
  let x = start;
  for (const [i, run] of line.entries()) {
    const w = widths[i];
    if (w) d.ctx.styleCells(x, y, w, { role: "label", ...run.style && { style: run.style } });
    x += w;
  }
}
function boxes(d, model, scene) {
  for (const n of [...model.groups, ...model.services]) {
    const r = scene.boxes.get(n.id);
    drawBox(d.canvas, d.glyphs, r);
    d.ctx.styleCells?.(r.x, r.y, r.width, { role: "border" });
    d.ctx.styleCells?.(r.x, r.y + r.height - 1, r.width, { role: "border" });
    for (let i = 1; i < r.height - 1; i++) {
      d.ctx.styleCells?.(r.x, r.y + i, 1, { role: "border" });
      d.ctx.styleCells?.(r.x + r.width - 1, r.y + i, 1, { role: "border" });
    }
  }
}
function serviceLabels(d, model, scene, labels) {
  for (const n of model.services) {
    const r = scene.boxes.get(n.id);
    const lines = labels.get(n.id);
    const top = r.y + Math.floor((r.height - lines.length) / 2);
    lines.forEach(
      (line, i) => text(d, r.x + Math.floor((r.width - lineWidth(line)) / 2), top + i, line)
    );
  }
}
function clear(canvas, x, y, width, height) {
  for (let row = 0; row < height; row++)
    for (let col = 0; col < width; col++) if (canvas.get(x + col, y + row) !== " ") return false;
  return true;
}
function groupTitles(d, model, scene, labels, legend) {
  for (const g of model.groups) {
    const r = scene.boxes.get(g.id);
    const lines = labels.get(g.id);
    const w = widthOf(lines);
    let at = r.x + 1;
    while (at + w < r.x + r.width) {
      if (clear(d.canvas, at, r.y + 1, w, lines.length)) break;
      at++;
    }
    if (at + w >= r.x + r.width) {
      legend.push(literal(`group ${g.id} (${r.x},${r.y})`), ...lines.map((line) => [...line]));
      continue;
    }
    lines.forEach((line, i) => text(d, at, r.y + 1 + i, line));
  }
}
function edgeName(id, side, frame) {
  return `${frame ? "group " : ""}${id}.${side}`;
}
function edgeKey(model, scene, i, labels) {
  const e = model.edges[i];
  const { source: a, target: b } = scene.ends[i];
  const line = literal(
    `[${i + 1}] ${edgeName(a.id, a.side, a.border)} ${e.lhsInto ? "<" : ""}--${e.rhsInto ? ">" : ""} ${edgeName(b.id, b.side, b.border)}`
  );
  if (!labels.length) return [line];
  return [
    [...line, ...literal("  "), ...labels[0]],
    ...labels.slice(1).map((l) => [...literal("    "), ...l])
  ];
}
function trimMargin(scene, routes) {
  let left = Infinity, top = Infinity;
  for (const r of scene.boxes.values()) {
    left = Math.min(left, r.x);
    top = Math.min(top, r.y);
  }
  for (const path of routes.values())
    for (const p of path) {
      left = Math.min(left, p.x);
      top = Math.min(top, p.y);
    }
  for (const [id, r] of scene.boxes) scene.boxes.set(id, { ...r, x: r.x - left, y: r.y - top });
  for (const [id, path] of routes)
    routes.set(
      id,
      path.map((p) => ({ x: p.x - left, y: p.y - top }))
    );
}
function markerLeft(d, path, at, length) {
  const { x, y } = path[at];
  if (length === 1 && d.canvas.get(x, y) === d.glyphs.solid.v) return x;
  const dx = path[at + 1].x < x ? -1 : 1;
  for (let k = 0; k < length; k++) {
    const cell = path[at + k];
    if (cell.x !== x + k * dx || cell.y !== y || d.canvas.get(cell.x, y) !== d.glyphs.solid.h)
      return void 0;
  }
  return dx > 0 ? x : x - length + 1;
}
function markRoute(d, path, i) {
  const marker = String(i + 1);
  const mid = Math.floor(path.length / 2);
  for (let offset = 0; offset < path.length; offset++) {
    const at = (mid + offset) % path.length;
    if (at === 0 || at + marker.length > path.length - 1) continue;
    const left = markerLeft(d, path, at, marker.length);
    if (left === void 0) continue;
    const y = path[at].y;
    drawText(d.canvas, left, y, marker);
    d.ctx.styleCells?.(left, y, marker.length, { role: "connector", series: i });
    return;
  }
}
function drawArchitecture(model, scene, { labels, edgeLabels }, routes, glyphs, ctx) {
  const d = { canvas: new Canvas(0, 0, void 0, ctx.limits.maxLayoutWork), ctx, glyphs };
  trimMargin(scene, routes);
  boxes(d, model, scene);
  const paths = [];
  const legend = [];
  model.edges.forEach((e, i) => {
    const path = cellsOf(routes.get(e.astId) ?? []);
    paths.push(path);
    const { source: a, target: b } = scene.ends[i];
    drawLineCells(d.canvas, glyphs, path, into(a), into(b));
    for (const p of path) ctx.styleCells?.(p.x, p.y, 1, { role: "connector", series: i });
    for (const [p, end, arrow] of [
      [path[0], a, e.lhsInto],
      [path.at(-1), b, e.rhsInto]
    ]) {
      if (!p) continue;
      const at = borderCell(p, end);
      const old = d.canvas.get(at.x, at.y);
      if (old !== " ") d.canvas.set(at.x, at.y, sideOf(glyphs.tee, opposite(into(end))));
      if (arrow) d.canvas.set(p.x, p.y, sideOf(glyphs.head, into(end)));
    }
    legend.push(...edgeKey(model, scene, i, edgeLabels[i]));
  });
  groupTitles(d, model, scene, labels, legend);
  paths.forEach((path, i) => markRoute(d, path, i));
  for (const j of model.junctions) {
    const r = scene.boxes.get(j.id);
    const mark = glyphs.name === "ascii" ? "*" : "\u25CF";
    d.canvas.set(r.x, r.y, mark);
    ctx.styleCells?.(r.x, r.y, 1, { role: "connector" });
    legend.push(literal(`${mark} ${j.id} (${r.x},${r.y})`));
  }
  serviceLabels(d, model, scene, labels);
  const first = d.canvas.rows + 1;
  legend.forEach((line, i) => text(d, 0, first + i, line));
  return d.canvas.toString();
}

// diagram-architecture/src/ascii/geometry.ts
var sideIndex = { L: 0, R: 1, T: 2, B: 3 };
function gridOf(model, layout) {
  const { graph } = layout.architecture;
  const nodes = new Map(graph.nodes.map((n, i) => [n.id, i]));
  const groups = new Map(model.groups.map((g, i) => [g.id, i]));
  return compass.placeOnGrid({
    nodes: nodes.size,
    nodeParent: Int32Array.from(graph.nodes, (n) => groups.get(n.parent ?? "") ?? -1),
    groupParent: Int32Array.from(model.groups, (g) => groups.get(g.in ?? "") ?? -1),
    edges: model.edges.map((e) => ({
      a: nodes.get(e.lhsId),
      b: nodes.get(e.rhsId),
      sa: sideIndex[e.lhsDir],
      sb: sideIndex[e.rhsDir]
    })),
    hints: model.alignments.flatMap(
      (a) => a.members.slice(1).map((id, i) => ({
        a: nodes.get(a.members[i]),
        b: nodes.get(id),
        row: a.direction === "row"
      }))
    )
  });
}
function endsOf(model, layout) {
  const parents = new Map(layout.architecture.graph.nodes.map((n) => [n.id, n.parent]));
  const counts = /* @__PURE__ */ new Map();
  function end(node, side, border) {
    const id = border ? parents.get(node) : node;
    const key = id + ":" + side;
    const slot = counts.get(key) ?? 0;
    counts.set(key, slot + 1);
    return { id, side, slot, border };
  }
  const ends = model.edges.map((e) => ({
    source: end(e.lhsId, e.lhsDir, e.lhsGroup),
    target: end(e.rhsId, e.rhsDir, e.rhsGroup)
  }));
  return { ends, counts };
}
function ranks(values, pitch, margin) {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  return new Map(sorted.map((v, i) => [v, margin + i * pitch]));
}
var centred = (r) => ({
  x: r.x + (r.width - 1) / 2,
  y: r.y + (r.height - 1) / 2,
  width: r.width,
  height: r.height
});
function sceneOf(model, layout) {
  const boxes2 = /* @__PURE__ */ new Map();
  for (const [id, box] of layout.nodes) boxes2.set(id, cellRect(box));
  for (const [id, box] of layout.groups) boxes2.set(id, cellRect(box));
  return { placement: layout, boxes: boxes2, ...endsOf(model, layout) };
}
function geometry(model, layout, labels, gap) {
  const grid = gridOf(model, layout);
  const { ends, counts } = endsOf(model, layout);
  const boxes2 = /* @__PURE__ */ new Map();
  const nodes = /* @__PURE__ */ new Map();
  const groups = /* @__PURE__ */ new Map();
  const depths = /* @__PURE__ */ new Map();
  let maxDepth = 0, titleHeight = 0, width = 1, height = 1;
  for (const g of model.groups) {
    const depth = (depths.get(g.in ?? "") ?? 0) + 1;
    depths.set(g.id, depth);
    maxDepth = Math.max(maxDepth, depth);
    titleHeight = Math.max(titleHeight, labels.get(g.id).length);
  }
  const ports = (id, a, b) => 2 * Math.max(counts.get(id + ":" + a) ?? 0, counts.get(id + ":" + b) ?? 0) + 1;
  for (const n of [...layout.architecture.nodes, ...model.groups]) {
    const text2 = labels.get(n.id) ?? [];
    width = Math.max(width, widthOf(text2) + 2, ports(n.id, "T", "B"));
    height = Math.max(height, text2.length + 2, ports(n.id, "L", "R"));
  }
  const gx = width + 4 * maxDepth + gap;
  const gy = height + 2 * (titleHeight + 2) * maxDepth + gap;
  const cols = [...grid.col], rows = [...grid.row];
  model.groups.forEach((_, i) => {
    cols.push(grid.groupCol[i], grid.groupCol[i] + grid.groupCols[i] - 1);
    rows.push(grid.groupRow[i], grid.groupRow[i] + grid.groupRows[i] - 1);
  });
  const x = ranks(cols, gx, Math.ceil(gx / 2) + 2), y = ranks(rows, gy, Math.ceil(gy / 2) + 2);
  layout.architecture.nodes.forEach((n, i) => {
    const text2 = labels.get(n.id) ?? [];
    const w = n.kind === "junction" ? 1 : Math.max(widthOf(text2) + 2, ports(n.id, "T", "B"));
    const h = n.kind === "junction" ? 1 : Math.max(text2.length + 2, ports(n.id, "L", "R"));
    const r = {
      x: x.get(grid.col[i]) - Math.floor(w / 2),
      y: y.get(grid.row[i]) - Math.floor(h / 2),
      width: w,
      height: h
    };
    boxes2.set(n.id, r);
    nodes.set(n.id, centred(r));
  });
  model.groups.forEach((g, i) => {
    const outer = maxDepth - depths.get(g.id) + 1;
    const xa = x.get(grid.groupCol[i]) - Math.ceil(width / 2) - 2 * outer;
    const xb = x.get(grid.groupCol[i] + grid.groupCols[i] - 1) + Math.ceil(width / 2) + 2 * outer;
    const ya = y.get(grid.groupRow[i]) - Math.ceil(height / 2) - (titleHeight + 2) * outer;
    const yb = y.get(grid.groupRow[i] + grid.groupRows[i] - 1) + Math.ceil(height / 2) + outer;
    const r = { x: xa, y: ya, width: xb - xa + 1, height: yb - ya + 1 };
    boxes2.set(g.id, r);
    groups.set(g.id, {
      ...centred(r),
      title: {
        x: xa + 1 + (widthOf(labels.get(g.id)) - 1) / 2,
        y: ya + 1 + (labels.get(g.id).length - 1) / 2
      }
    });
  });
  const placement = {
    width: 0,
    height: 0,
    groups,
    nodes,
    edges: /* @__PURE__ */ new Map(),
    direction: "TB"
  };
  for (const r of boxes2.values()) {
    placement.width = Math.max(placement.width, r.x + r.width + gap);
    placement.height = Math.max(placement.height, r.y + r.height + gap);
  }
  return { boxes: boxes2, ends, counts, placement };
}

// diagram-architecture/src/ascii.ts
function layoutCells(model, ctx) {
  const engine = architectureLayoutEngine.default;
  const layout = layoutArchitecture(
    model,
    ctx.config.layout === engine ? ctx : { ...ctx, config: { ...ctx.config, layout: engine } }
  );
  const drawingLabels = labelsOf(model, layout, ctx);
  const { maxWidth, padding } = asciiOptions(ctx.config);
  const normalGap = padding === "roomy" ? 9 : 5;
  const gap = maxWidth === void 0 ? normalGap : 3;
  const scene = geometry(model, layout, drawingLabels.labels, gap);
  seedRoutes(scene, layout);
  return { ...layout, ...scene.placement, cellLabels: drawingLabels };
}
function ascii(model, laid, ctx) {
  const layout = {
    ...laid,
    architecture: laid.architecture ?? prepareArchitecture(model, { ...ctx, warn: () => void 0 })
  };
  const drawingLabels = laid.cellLabels ?? labelsOf(model, layout, ctx);
  const { labels, edgeLabels } = drawingLabels;
  const scene = sceneOf(model, layout);
  checkCellWork(Math.round(layout.width) * Math.round(layout.height), ctx.limits.maxLayoutWork);
  const { routes, unresolved } = routesOf(scene, layout);
  const warn = asciiRoute(unresolved, "architecture edges");
  if (warn) ctx.warn(warn);
  const dropped = droppedFeatures(
    {
      icon: "service and group icons",
      emphasis: "label formatting",
      accessibility: "accTitle and accDescr"
    },
    { accessibility: ["AccTitle", "AccDescr"] }
  );
  const emphasised = (lines) => lines?.some(
    (l) => l.some((run) => run.unsupported === true || !ctx.styleCells && run.style !== void 0)
  );
  for (const n of [...model.groups, ...model.services]) {
    if (n.icon) dropped.add("icon", n.astId);
    if (emphasised(labels.get(n.id))) dropped.add("emphasis", n.astId);
  }
  model.edges.forEach((e, i) => {
    if (emphasised(edgeLabels[i])) dropped.add("emphasis", e.astId);
  });
  for (const w of dropped.warnings(ctx.ast)) ctx.warn(w);
  return drawArchitecture(model, scene, drawingLabels, routes, glyphSetOf(ctx.config), ctx);
}
export {
  ascii,
  layoutCells
};
