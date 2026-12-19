import {
  configLengths
} from "./chunk-KES5AG7G.mjs";
import {
  withConfigPins
} from "./chunk-4DQTWDP5.mjs";
import {
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  OUTWARD,
  endLabels,
  grow,
  hits,
  pxProfile,
  rectOf
} from "./chunk-MY6BSTRB.mjs";

// diagram-architecture/src/codes.ts
var ARCHITECTURE_DUPLICATE_ID = "ARCHITECTURE_DUPLICATE_ID";
var ARCHITECTURE_SELF_PARENT = "ARCHITECTURE_SELF_PARENT";
var ARCHITECTURE_UNKNOWN_PARENT = "ARCHITECTURE_UNKNOWN_PARENT";
var ARCHITECTURE_PARENT_NOT_GROUP = "ARCHITECTURE_PARENT_NOT_GROUP";
var ARCHITECTURE_UNKNOWN_ID = "ARCHITECTURE_UNKNOWN_ID";
var ARCHITECTURE_GROUP_EDGE_END = "ARCHITECTURE_GROUP_EDGE_END";
var ARCHITECTURE_GROUP_EDGE_SAME_GROUP = "ARCHITECTURE_GROUP_EDGE_SAME_GROUP";
var ARCHITECTURE_ALIGN_MEMBER = "ARCHITECTURE_ALIGN_MEMBER";
var ARCHITECTURE_ALIGN_REPEAT = "ARCHITECTURE_ALIGN_REPEAT";
var ARCHITECTURE_ALIGN_SHORT = "ARCHITECTURE_ALIGN_SHORT";
var ARCHITECTURE_GROUP_EDGE_UNGROUPED = "ARCHITECTURE_GROUP_EDGE_UNGROUPED";
var ARCHITECTURE_CONFIG_IGNORED = "ARCHITECTURE_CONFIG_IGNORED";
var ARCHITECTURE_SETTINGS_IGNORED = "ARCHITECTURE_SETTINGS_IGNORED";
var ARCHITECTURE_ARROW_SHRUNK = "ARCHITECTURE_ARROW_SHRUNK";
var ARCHITECTURE_EDGE_NOT_DRAWN = "ARCHITECTURE_EDGE_NOT_DRAWN";
var ARCHITECTURE_PLACEMENT_IGNORED = "ARCHITECTURE_PLACEMENT_IGNORED";
var WARNING_NAMES = { listed: 8, longest: 60 };

// diagram-architecture/src/layout/engine.ts
var architectureLayoutEngine = { default: "compass" };
var readsSides = (name) => name === "compass" || name === "swimlane" || name === "elk" || name.startsWith("elk.");
function flowEngine(ctx) {
  const name = ctx.config.layout;
  if (typeof name !== "string" || readsSides(name)) return false;
  return ctx.layoutFound ?? (name === "layered" || name === "dagre");
}
function ignoredBy(graph) {
  const clauses = [];
  if (graph.edges.some((e) => e.border?.source === true || e.border?.target === true))
    clauses.push("`{group}` on an edge end (the line meets the service, not the group border)");
  if ((graph.align?.length ?? 0) > 0) clauses.push("`align` rows and columns");
  return clauses;
}
function warnPlacementIgnored(graph, ctx) {
  const name = ctx.config.layout;
  if (!flowEngine(ctx)) return;
  const layout = `Layout "${String(name)}"`;
  const parts = graph.edges.length === 0 ? [] : [
    `${layout} does not place services on the sides their edges name (L, R, T, B); the sides only set where lines attach.`
  ];
  const also = ignoredBy(graph);
  if (also.length > 0)
    parts.push(`${parts.length > 0 ? "It also" : layout} ignores ${also.join(" and ")}.`);
  if (parts.length === 0) return;
  const scoped = ctx.config.architecture?.layout;
  ctx.warn({
    code: ARCHITECTURE_PLACEMENT_IGNORED,
    message: parts.join(" "),
    path: scoped === name ? "architecture.layout" : "layout"
  });
}

// diagram-architecture/src/label.ts
var readArchitectureLabel = (text, markdown, ctx) => readLabel(markdown ? text.slice(1, -1) : text, { markdown }, ctx);

// diagram-architecture/src/generated/config-defaults.ts
var architectureConfigDefaults = {
  "useMaxWidth": true,
  "markdownAlwaysOn": true,
  "padding": 40,
  "iconSize": 80
};

// diagram-architecture/src/layout/metrics.ts
var ARCHITECTURE_METRICS = {
  /** Schema default of `architecture.iconSize` (generated): a service's icon and a junction's box are this square. */
  iconSize: architectureConfigDefaults.iconSize,
  /** Schema default of `architecture.padding` (generated): room inside a group's border, and round the drawing. */
  padding: architectureConfigDefaults.padding,
  /** An arrowhead is `iconSize / arrowDivisor` (`svgDraw.ts:34`). */
  arrowDivisor: 6,
  /** A service label wraps at `iconSize × labelWidthRatio` (`svgDraw.ts:294`). */
  labelWidthRatio: 1.5,
  /** A group's icon is `padding × groupIconRatio` square (`svgDraw.ts:200`). */
  groupIconRatio: 0.75,
  /** A group's label starts this far after its icon, or after its corner (`svgDraw.ts:263`). */
  groupLabelGap: 4,
  /** A group border's `stroke-dasharray` (`architectureStyles.ts`). */
  groupDash: 8,
  /** The weight labels are measured and drawn at (v12's `createText`, no bold but markdown's). */
  fontWeight: 400,
  /** How far an arrowhead's tip runs past the edge's end, into the node (`ArchitectureDirectionArrowShift`). */
  arrowTip: 2,
  /** The corner radius of a service drawn with neither icon nor text (`svgDraw.ts:347`). */
  serviceCorner: 5,
  /** A text icon's margin inside its square (`.node-icon-text > div { margin: 1px }`). */
  iconTextMargin: 1,
  /** A label beside a vertical edge wraps at the edge's length over this (`svgDraw.ts:135`). */
  verticalLabelWrap: 1.5,
  /** A label beside a vertical edge is turned this many degrees (`svgDraw.ts:162`). */
  verticalLabelTurn: -90,
  /** A label in a bend is turned this many degrees, signed by the bend (`svgDraw.ts:171`). */
  bendLabelTurn: 45
};
function architectureSizes(font, iconSize = ARCHITECTURE_METRICS.iconSize, padding = ARCHITECTURE_METRICS.padding) {
  const M = ARCHITECTURE_METRICS;
  const labelGap = font.fontSize - font.lineHeight / 2;
  return {
    iconSize,
    padding,
    arrow: iconSize / M.arrowDivisor,
    labelWidth: iconSize * M.labelWidthRatio,
    anchorY: iconSize / 2,
    labelGap,
    labelAt: { x: iconSize / 2, y: iconSize + labelGap },
    groupIcon: padding * M.groupIconRatio,
    groupLabelGap: M.groupLabelGap,
    groupDash: M.groupDash,
    arrowTip: M.arrowTip,
    serviceCorner: Math.min(M.serviceCorner, iconSize / 2),
    iconTextMargin: M.iconTextMargin
  };
}

// diagram-architecture/src/layout/prepare.ts
var SIDE = {
  L: "left",
  R: "right",
  T: "top",
  B: "bottom"
};
function sizesOf(ctx, font) {
  const D = architectureConfigDefaults;
  const length = configLengths(
    "architecture",
    ARCHITECTURE_CONFIG_IGNORED,
    ctx.config.architecture ?? {},
    D,
    ctx.warn
  );
  const text = { fontSize: font.size, lineHeight: ctx.measurer.metrics(font).lineHeight };
  return architectureSizes(
    text,
    length("iconSize") ?? D.iconSize,
    length("padding") ?? D.padding
  );
}
var FCOSE_KEYS = [
  "randomize",
  "nodeSeparation",
  "idealEdgeLengthMultiplier",
  "edgeElasticity",
  "numIter",
  "seed"
];
var IGNORED_KEYS = [...FCOSE_KEYS, "fontSize", "useWidth"];
function warnIgnoredSettings(ctx) {
  const section = ctx.config.architecture ?? {};
  const set = IGNORED_KEYS.filter((k) => Object.hasOwn(section, k) && section[k] !== void 0);
  if (set.length === 0) return;
  const path = (k) => `architecture.${k}`;
  const fcose = set.filter((k) => FCOSE_KEYS.includes(k));
  const notes = [
    fcose.length > 0 ? `v13 has no fcose layout, so ${fcose.join(", ")} ${fcose.length === 1 ? "does" : "do"} nothing.` : void 0,
    set.includes("fontSize") ? "For fontSize, use themeVariables.fontSize." : void 0,
    set.includes("useWidth") ? "useWidth was never read, in v12 either." : void 0
  ];
  ctx.warn({
    code: ARCHITECTURE_SETTINGS_IGNORED,
    message: [`Ignored ${set.map(path).join(", ")}.`, ...notes.filter((n) => n !== void 0)].join(
      " "
    ),
    path: path(set[0])
  });
}
function titleOf(icon, label, sizes) {
  if (!icon && !label) return void 0;
  const w = icon ? sizes.groupIcon : 0;
  return {
    width: w + (label ? sizes.groupLabelGap + label.width : 0),
    height: Math.max(w, label?.height ?? 0)
  };
}
function prepareArchitecture(model, ctx) {
  const font = {
    family: ctx.theme.value("fontFamily"),
    size: ctx.theme.number("fontSize"),
    weight: ARCHITECTURE_METRICS.fontWeight
  };
  const sizes = sizesOf(ctx, font);
  warnIgnoredSettings(ctx);
  const { iconSize, padding, anchorY, labelGap } = sizes;
  const measure = ({ title: text, titleMarkdown }, maxWidth, role) => {
    if (text === void 0 || text.trim() === "") return void 0;
    const source = readArchitectureLabel(text, titleMarkdown, ctx);
    return layoutLabel(source.text, font, maxWidth, ctx.measurer, {
      ...source,
      inline: ctx.inline,
      role
    });
  };
  const nodes = [];
  const layoutNodes = [];
  for (const [index, s] of model.services.entries()) {
    const label = measure(s, sizes.labelWidth, "node");
    const width = Math.max(iconSize, label?.width ?? 0);
    const height = iconSize + (label ? labelGap + label.height : 0);
    nodes.push({ id: s.id, kind: "service", index, ...label ? { label } : {} });
    layoutNodes.push({
      id: s.id,
      width,
      height,
      anchorY,
      shape: "service",
      ...s.in === void 0 ? {} : { parent: s.in }
    });
  }
  for (const [index, j] of model.junctions.entries()) {
    nodes.push({ id: j.id, kind: "junction", index });
    layoutNodes.push({
      id: j.id,
      width: iconSize,
      height: iconSize,
      anchorY,
      shape: "junction",
      ...j.in === void 0 ? {} : { parent: j.in }
    });
  }
  const groups = [];
  const layoutGroups = [];
  for (const [index, g] of model.groups.entries()) {
    const label = measure(g, Infinity, "group");
    const title = titleOf(g.icon !== void 0, label, sizes);
    groups.push({ id: g.id, index, ...label ? { label } : {}, ...title ? { title } : {} });
    layoutGroups.push({
      id: g.id,
      ...g.in === void 0 ? {} : { parent: g.in },
      padding: { top: padding, right: padding, bottom: padding, left: padding },
      ...title ? { title } : {}
    });
  }
  const edges = [];
  const layoutEdges = [];
  for (const [index, e] of model.edges.entries()) {
    const label = measure(e, Infinity, "edge");
    edges.push({ id: e.astId, index, ...label ? { label } : {} });
    layoutEdges.push({
      id: e.astId,
      source: e.lhsId,
      target: e.rhsId,
      minLen: 1,
      sides: { source: SIDE[e.lhsDir], target: SIDE[e.rhsDir] },
      // `lhsGroup`/`rhsGroup` are already false on an end in no group (D504).
      ...e.lhsGroup || e.rhsGroup ? { border: { source: e.lhsGroup, target: e.rhsGroup } } : {},
      ...label ? { label: { width: label.width, height: label.height } } : {}
    });
  }
  const align = model.alignments.map((a) => ({ axis: a.direction, members: a.members }));
  const graph = {
    // Every edge names both sides, so `direction` decides nothing (D327 derives sides from it).
    direction: "TB",
    nodes: layoutNodes,
    edges: layoutEdges,
    groups: layoutGroups,
    // `compass` reads no spacing (its cell gap is its own, GAPS T0); other engines get core's
    // defaults, not the group `padding` (at 0 it packed them edge to edge).
    spacing: pxProfile.builder.spacing,
    // v12's margin round the drawing is `padding` (`setupGraphViewbox`).
    diagramPadding: padding,
    ...align.length > 0 ? { align } : {}
  };
  return {
    graph: withConfigPins(graph, ctx.config, (w) => ctx.warn(w)),
    sizes,
    font,
    nodes,
    groups,
    edges
  };
}

// core/src/layout/layered/sides.ts
var segment = (p, q) => ({
  x0: Math.min(p.x, q.x),
  y0: Math.min(p.y, q.y),
  x1: Math.max(p.x, q.x),
  y1: Math.max(p.y, q.y)
});
var grown = (r, d) => ({
  x0: r.x0 - d,
  y0: r.y0 - d,
  x1: r.x1 + d,
  y1: r.y1 + d
});
function cost(path, walls, pad) {
  let n = 0;
  let d = [];
  for (let i = 1; i < path.length; i++) {
    const [p, q] = [path[i - 1], path[i]];
    const e = [Math.sign(q.x - p.x), Math.sign(q.y - p.y)];
    if (!e[0] && !e[1]) continue;
    if (d.length) n += e[0] === -d[0] && e[1] === -d[1] ? 9 : +(e[0] !== d[0] || e[1] !== d[1]);
    d = e;
    n += Math.abs(q.x - p.x + q.y - p.y) * 1e-6;
    const a = e[0] ? "h" : "v";
    const r = segment(p, q);
    for (const w of walls)
      if ((w.a ?? a) === a && hits(r, w)) n += 9;
      else if (!w.a && hits(r, grown(w, pad))) n += 0.5;
  }
  return n;
}
function link(seq, to, after, walls, boxes, gap) {
  const a = seq.at(-1);
  let best = [];
  let low = Infinity;
  let lanes = boxes;
  const ends = [...seq.slice(-2), to, ...after];
  for (let pass = 0; pass < 2 && low >= 9; pass++) {
    const fence = grown(
      [...ends.map((p) => segment(p, p)), ...lanes].reduce((u, r) => ({
        x0: Math.min(u.x0, r.x0),
        y0: Math.min(u.y0, r.y0),
        x1: Math.max(u.x1, r.x1),
        y1: Math.max(u.y1, r.y1)
      })),
      2 * gap
    );
    const near = walls.filter((w) => hits(fence, w));
    for (const k of ["x", "y"]) {
      const lines = [to[k], a[k], (a[k] + to[k]) / 2];
      for (const b of lanes) lines.push(b[`${k}0`] - gap, b[`${k}1`] + gap);
      for (const v of lines) {
        const c = [
          { ...a, [k]: v },
          { ...to, [k]: v }
        ];
        const n = cost([...seq.slice(-2), ...c, to, ...after], near, gap / 2);
        if (n < low) [low, best] = [n, c];
      }
    }
    const path = [a, ...best, to];
    lanes = near.filter((w) => path.some((q, i) => i > 0 && hits(segment(path[i - 1], q), w)));
  }
  return best.filter((c) => c.x !== to.x || c.y !== to.y);
}
function place(e, which, model, anchor) {
  const placed = model.edges.get(e.id);
  const r = which === "source" ? placed.points[0] : placed.points.at(-1);
  const named = e.ports?.[which] ? void 0 : e.sides?.[which];
  const side = named ?? placed.ports[which];
  const b = model.nodes.get(e[which]) ?? model.groups.get(e[which]);
  const { axis, sign } = OUTWARD[side];
  const p = { x: r.x, y: r.y };
  if (named) {
    p.x = b.x;
    p.y = b.y;
    p[axis] += sign * (axis === "x" ? b.width : b.height) / 2;
    if (axis === "x" && anchor !== void 0) p.y = b.y - b.height / 2 + anchor;
  }
  return [p, side, b];
}
function labelOn(seq, w, size, walls, gap) {
  let label = w;
  let near = Infinity;
  for (let i = 2; i < seq.length - 1; i++) {
    const [p, q] = [seq[i - 1], seq[i]];
    const r = segment(p, q);
    const k = p.y === q.y ? "y" : "x";
    if (p.x === q.x && k === "y") continue;
    for (const c of [
      { x: Math.min(Math.max(w.x, r.x0), r.x1), y: Math.min(Math.max(w.y, r.y0), r.y1) },
      { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }
    ])
      for (const s of [-0.5, 0.5]) {
        const at = { ...c, [k]: c[k] + s * ((k === "x" ? size.width : size.height) + 2 * gap) };
        const d = Math.hypot(at.x - w.x, at.y - w.y) + 1e6 * walls.filter((n) => hits(rectOf(at, size), n)).length;
        if (d < near) [near, label] = [d, at];
      }
  }
  return label;
}
function route(e, [[ps, sSide, sb, sx = 0], [pt, tSide, tb, tx = 0]], model, nodes, M, head) {
  const stub = (p, side, length) => {
    const { axis, sign } = OUTWARD[side];
    return { ...p, [axis]: p[axis] + sign * (M.corner + length) };
  };
  const qs = stub(ps, sSide, sx + (e.startMarker?.length ?? 0));
  const qt = stub(pt, tSide, tx + head + (e.endMarker?.length ?? 0));
  const placed = model.edges.get(e.id);
  const seq = [ps, qs];
  const ends = [rectOf(sb, sb), rectOf(tb, tb)];
  seq.push(...link(seq, qt, [pt], [...nodes, ...ends], ends, M.corner), qt, pt);
  const points = [];
  for (const p of seq) {
    const [q, r] = [points.at(-1), points.at(-2)];
    if (q?.x === p.x && q.y === p.y) continue;
    if (r && q && (r.x === q.x && q.x === p.x || r.y === q.y && q.y === p.y)) points.pop();
    const flat = points.length ? points.at(-1).y === p.y : OUTWARD[sSide].axis === "x";
    points.push({ x: p.x, y: p.y, axis: flat ? "h" : "v" });
  }
  return [{ ...placed, points, ports: { source: sSide, target: tSide } }, seq];
}
function spread(sides, M) {
  const way = /* @__PURE__ */ new Map();
  for (const list of sides.values())
    for (const u of list) {
      const [[, side, b], [o]] = u;
      const { axis, sign } = OUTWARD[side];
      const k = axis === "x" ? "y" : "x";
      way.set(u, Math.atan2(o[k] - b[k], sign * (o[axis] - b[axis])));
    }
  for (const list of sides.values()) {
    const [[[p, side, b]]] = list;
    const k = OUTWARD[side].axis === "x" ? "y" : "x";
    const n = list.length - 1;
    if (!n) continue;
    const len = k === "x" ? b.width : b.height;
    const room = Math.max(len - 2 * M.corner, len * n / (n + 2));
    const pitch = Math.min(M.portPitch, room / n);
    const lo = b[k] - room / 2 + n * pitch / 2;
    const mid = Math.min(Math.max(p[k], lo), lo + room - n * pitch);
    list.sort((u, v) => way.get(u) - way.get(v));
    list.forEach((u, i) => {
      u[0][0][k] = mid + (i - n / 2) * pitch;
      u[0][3] = pitch * (way.get(u) > 0 ? n - i : i);
    });
  }
}
function toDraw(graph, model) {
  const index = new Map([...graph.nodes, ...graph.groups].map((n, i) => [n.id, i]));
  const at = (id) => index.get(id);
  const parent = (id) => (graph.nodes[at(id)] ?? graph.groups[at(id) - graph.nodes.length])?.parent;
  const within = (inner, outer) => {
    let p = parent(inner);
    for (let n = 0; p !== void 0 && p !== outer && n < graph.groups.length; n++) p = parent(p);
    return p === outer;
  };
  const todo = [];
  const sides = /* @__PURE__ */ new Map();
  const add = (id, end, far) => sides.set(id + end[1], [...sides.get(id + end[1]) ?? [], [end, far]]);
  for (const e of graph.edges) {
    const named = {
      source: e.ports?.source ? void 0 : e.sides?.source,
      target: e.ports?.target ? void 0 : e.sides?.target
    };
    if (!(named.source ?? named.target) || within(e.source, e.target) || within(e.target, e.source))
      continue;
    const s = place(e, "source", model, graph.nodes[at(e.source)]?.anchorY);
    const t = place(e, "target", model, graph.nodes[at(e.target)]?.anchorY);
    const { ports } = model.edges.get(e.id);
    if (e.source === e.target && (s[1] === t[1] || s[1] === ports.source && t[1] === ports.target))
      continue;
    todo.push([e, s, t]);
    if (named.source) add(e.source, s, t);
    if (named.target) add(e.target, t, s);
  }
  return [todo, sides];
}
var through = (pts, n) => pts.some((q, i) => i && hits(segment(pts[i - 1], q), n));
function groupWalls(graph, model) {
  return graph.groups.flatMap((g) => {
    const b = model.groups.get(g.id);
    const { x0, y0, x1, y1 } = rectOf(b, b);
    const sides = [
      { x0, y0, x1, y1: y0 },
      { x0, y0: y1, x1, y1 },
      { x0, y0, x1: x0, y1 },
      { x0: x1, y0, x1, y1 }
    ];
    return g.title ? [rectOf(b.title, g.title), ...sides] : sides;
  });
}
function honourSides(graph, model) {
  const M = graph.metrics ?? pxProfile.engine;
  const [todo, sides] = toDraw(graph, model);
  if (graph.grid || !todo.length) return model;
  spread(sides, M);
  const nodes = Array.from(model.nodes.values(), (b) => rectOf(b, b));
  const walls = [...nodes];
  const drawn = [];
  const labels = [];
  for (const [e, s, t] of todo) {
    const was = model.edges.get(e.id);
    const redrawn = route(e, [s, t], model, walls, M, graph.headRoom ?? 0);
    const kept = s[1] === was.ports.source && t[1] === was.ports.target && nodes.some((n) => through(redrawn[0].points, n) && !through(was.points, n));
    const [placed, seq] = kept ? [was] : redrawn;
    model.edges.set(e.id, placed);
    const pts = placed.points;
    drawn.push(...pts);
    if (e.label) labels.push([e.label, placed, seq]);
    for (let i = 1; i < pts.length; i++) {
      walls.push({ ...grown(segment(pts[i - 1], pts[i]), M.portPitch / 2), a: pts[i].axis });
    }
  }
  walls.push(...groupWalls(graph, model));
  for (const [size, r, seq] of labels) {
    if (!r.label) continue;
    if (seq) r.label = labelOn(seq, r.label, size, walls, M.portPitch / 2);
    const b = rectOf(r.label, size);
    walls.push(b);
    drawn.push({ x: b.x0, y: b.y0 }, { x: b.x1, y: b.y1 });
  }
  return endLabels(graph, grow(model, drawn, graph.diagramPadding ?? 0), 0);
}

// diagram-architecture/src/layout/layout.ts
var level = (e) => e.label !== void 0 && (e.sides?.source === "right" && e.sides.target === "left" || e.sides?.source === "left" && e.sides.target === "right");
function withoutLabel(e) {
  const { label: _, ...rest } = e;
  return rest;
}
function laidOut(graph, ctx) {
  if (flowEngine(ctx)) return { graph, layout: honourSides(graph, ctx.layout(graph)) };
  if (!graph.edges.some(level)) return { graph, layout: ctx.layout(graph) };
  const bare = {
    ...graph,
    edges: graph.edges.map((e) => level(e) ? withoutLabel(e) : e)
  };
  const trial = ctx.layout(bare);
  const straight = (e) => {
    const pts = trial.edges.get(e.id)?.points;
    return pts?.length === 2 && Math.abs(pts[0].y - pts[1].y) < 0.5;
  };
  if (graph.edges.every((e) => !level(e) || straight(e))) return { graph: bare, layout: trial };
  const some = {
    ...graph,
    edges: graph.edges.map((e) => level(e) && straight(e) ? withoutLabel(e) : e)
  };
  return { graph: some, layout: ctx.layout(some) };
}
function layoutArchitecture(model, ctx) {
  const prepared = prepareArchitecture(model, ctx);
  warnPlacementIgnored(prepared.graph, ctx);
  const { graph, layout } = laidOut(prepared.graph, ctx);
  return { ...layout, architecture: { ...prepared, graph } };
}

export {
  ARCHITECTURE_DUPLICATE_ID,
  ARCHITECTURE_SELF_PARENT,
  ARCHITECTURE_UNKNOWN_PARENT,
  ARCHITECTURE_PARENT_NOT_GROUP,
  ARCHITECTURE_UNKNOWN_ID,
  ARCHITECTURE_GROUP_EDGE_END,
  ARCHITECTURE_GROUP_EDGE_SAME_GROUP,
  ARCHITECTURE_ALIGN_MEMBER,
  ARCHITECTURE_ALIGN_REPEAT,
  ARCHITECTURE_ALIGN_SHORT,
  ARCHITECTURE_GROUP_EDGE_UNGROUPED,
  ARCHITECTURE_ARROW_SHRUNK,
  ARCHITECTURE_EDGE_NOT_DRAWN,
  WARNING_NAMES,
  architectureLayoutEngine,
  readArchitectureLabel,
  architectureConfigDefaults,
  ARCHITECTURE_METRICS,
  prepareArchitecture,
  layoutArchitecture
};
