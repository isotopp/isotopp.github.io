import {
  textStyle
} from "./chunk-ZC4EEVUX.mjs";
import {
  codePointEnd,
  isHex,
  styleCache
} from "./chunk-VWTZUDWZ.mjs";
import {
  BACKSLASH,
  DQUOTE,
  SPACE,
  Style,
  checkColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-json/src/layout/metrics.ts
var JSON_METRICS = Object.freeze({
  /** Between the box's side and its text. */
  padX: 14,
  /** Above and below a row's text. */
  rowPadY: 8,
  /** Above and below the header's text. */
  headerPadY: 10,
  /** Between the key column and the value column. */
  columnGap: 16,
  /** A colour swatch's side, and the gap between it and the value's text. */
  swatch: 12,
  swatchGap: 8,
  swatchRadius: 3,
  /** The header's font weight: bold. */
  headerWeight: 700,
  /** The width of the rule under the header and of the rules between rows. */
  rule: 1,
  /** The width of an edge (D795). */
  edge: 1.5,
  /** A port dot's radius and the width of its ring. */
  portRadius: 4,
  portRing: 2,
  /**
   * The collapsed marker of a folded row (#1527, D795, D796): three dots `dot` px wide, `dotGap`
   * apart, at the right of the row.
   */
  dot: 4,
  dotGap: 3,
  /**
   * The room a folded row takes for its marker: before the value's text, and after it (an 8 px
   * gap, then the three dots and their two gaps).
   */
  fold: Object.freeze({ before: 0, after: 8 + 3 * 4 + 2 * 3 }),
  /** Between boxes in a rank, between ranks, and between edges. */
  spacing: Object.freeze({ node: 24, rank: 80, edge: 20 }),
  /** Around the drawing. */
  diagramPadding: 8
});
var FOLD_MARKER = "+ ";
var COLUMN_GAP = 2;
function cellMetrics(units) {
  const b = units.builder;
  return {
    padX: b.nodePad.x,
    rowPadY: 0,
    headerPadY: 0,
    columnGap: COLUMN_GAP,
    // A hex value is shown as text, without an SVG swatch (D842).
    swatch: 0,
    swatchGap: 0,
    headerWeight: 400,
    // A folded row's marker is `+ ` before its summary, as a folded subgraph's `+` (#1527).
    fold: { before: FOLD_MARKER.length, after: 0 },
    spacing: b.spacing,
    diagramPadding: b.diagramPadding,
    frame: 1,
    headerRule: 1,
    grid: units.grid ?? 1,
    engine: units.engine,
    pxPerUnit: units.pxPerUnit.x
  };
}

// diagram-json/src/generated/config-defaults.ts
var jsonConfigDefaults = {
  "maxValueWidth": 300,
  "useMaxWidth": true
};

// diagram-json/src/layout/align.ts
var EPS = 1e-6;
var leadsLow = (direction) => direction === "LR" || direction === "TB";
function axisOps(direction) {
  const across = direction === "TB" || direction === "BT";
  return {
    across,
    lead: leadsLow(direction),
    at: (p) => across ? p.y : p.x,
    half: (n) => (across ? n.height : n.width) / 2,
    move: (p, d) => across ? { ...p, y: p.y + d } : { ...p, x: p.x + d }
  };
}
function collectBands(model, ranks, ops) {
  const bands = /* @__PURE__ */ new Map();
  for (const [id, n] of model.nodes) {
    const r = ranks.get(id) ?? 0;
    const band = bands.get(r) ?? { lo: Infinity, hi: -Infinity };
    const pos = ops.at(n);
    const half = ops.half(n);
    band.lo = Math.min(band.lo, pos - half);
    band.hi = Math.max(band.hi, pos + half);
    bands.set(r, band);
  }
  return bands;
}
function shiftFor(node, band, ops) {
  const pos = ops.at(node);
  const half = ops.half(node);
  return ops.lead ? band.lo - (pos - half) : band.hi - (pos + half);
}
function alignEdgeRoute(e, route, shifts, ranks, bands, ops) {
  const ds = shifts.get(e.source);
  const dt = shifts.get(e.target);
  if (e.source === e.target) {
    return { ...route, points: route.points.map((p) => ops.move(p, ds)) };
  }
  const sRank = ranks.get(e.source) ?? 0;
  const tRank = ranks.get(e.target) ?? 0;
  if (sRank === tRank) return route;
  const inside = (p, r) => {
    const band = bands.get(r);
    const pos = ops.at(p);
    return pos >= band.lo - EPS && pos <= band.hi + EPS;
  };
  const points = [...route.points];
  for (let i = 0; i < points.length && inside(points[i], sRank); i++) {
    points[i] = ops.move(points[i], ds);
  }
  for (let i = points.length - 1; i >= 0 && inside(route.points[i], tRank); i--) {
    points[i] = ops.move(points[i], dt);
  }
  return { ...route, points };
}
function alignRanks(model, edges) {
  const ops = axisOps(model.direction);
  const ranks = ranksOf(model, edges, ops);
  const bands = collectBands(model, ranks, ops);
  if (overlap([...bands.values()])) return model;
  const shifts = /* @__PURE__ */ new Map();
  const nodes = /* @__PURE__ */ new Map();
  for (const [id, n] of model.nodes) {
    const d = shiftFor(n, bands.get(ranks.get(id) ?? 0), ops);
    shifts.set(id, d);
    nodes.set(id, ops.move(n, d));
  }
  const routes = new Map(model.edges);
  for (const e of edges) {
    const route = model.edges.get(e.id);
    if (!route || !shifts.has(e.source) || !shifts.has(e.target)) continue;
    routes.set(e.id, alignEdgeRoute(e, route, shifts, ranks, bands, ops));
  }
  return { ...model, nodes, edges: routes };
}
function overlap(bands) {
  const sorted = bands.sort((a, b) => a.lo - b.lo);
  return sorted.some((b, i) => i > 0 && b.lo < sorted[i - 1].hi - EPS);
}
var isForward = (s, t, ops) => ops.lead ? ops.at(t) > ops.at(s) + EPS : ops.at(t) < ops.at(s) - EPS;
function forwardEdgesOf(model, edges, ops) {
  const forward = /* @__PURE__ */ new Map();
  for (const e of edges) {
    if (e.source === e.target) continue;
    const s = model.nodes.get(e.source);
    const t = model.nodes.get(e.target);
    if (!s || !t || !isForward(s, t, ops)) continue;
    const list = forward.get(e.source);
    if (list) list.push(e.target);
    else forward.set(e.source, [e.target]);
  }
  return forward;
}
function ranksOf(model, edges, ops) {
  const forward = forwardEdgesOf(model, edges, ops);
  const order = [...model.nodes.keys()].sort((a, b) => {
    const da = ops.at(model.nodes.get(a));
    const db = ops.at(model.nodes.get(b));
    return ops.lead ? da - db : db - da;
  });
  const ranks = /* @__PURE__ */ new Map();
  for (const id of order) ranks.set(id, 0);
  for (const id of order) {
    const nextRank = ranks.get(id) + 1;
    for (const next of forward.get(id) ?? []) {
      if (nextRank > ranks.get(next)) ranks.set(next, nextRank);
    }
  }
  return ranks;
}

// diagram-json/src/layout/alias-ports.ts
var ROUTE_EPS = 1e-4;
var LANE_CLEAR = 4;
var PORT_GAP = 8;
var PORT_MARGIN = 8;
function byCodeUnit(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
function segmentSpan(u, v) {
  const flat = Math.abs(u.y - v.y) < ROUTE_EPS;
  return {
    flat,
    a: flat ? u.y : u.x,
    b0: flat ? Math.min(u.x, v.x) : Math.min(u.y, v.y),
    b1: flat ? Math.max(u.x, v.x) : Math.max(u.y, v.y)
  };
}
function addWalls(pts, walls) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const u = pts[i];
    const v = pts[i + 1];
    if (Math.abs(u.y - v.y) < ROUTE_EPS || Math.abs(u.x - v.x) < ROUTE_EPS) {
      walls.push(segmentSpan(u, v));
    }
  }
}
function wallOverlaps(seg, w, clear = LANE_CLEAR) {
  if (w.flat !== seg.flat || Math.abs(seg.a - w.a) >= clear) return false;
  return Math.min(seg.b1, w.b1) - Math.max(seg.b0, w.b0) > ROUTE_EPS;
}
function hasWallOverlap(pts, walls) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const seg = segmentSpan(pts[i], pts[i + 1]);
    if (seg.b1 - seg.b0 >= ROUTE_EPS && walls.some((w) => wallOverlaps(seg, w))) return true;
  }
  return false;
}
function sideAxis(node, side, end) {
  if (side === "top" || side === "bottom") {
    const border2 = side === "top" ? node.y - node.height / 2 : node.y + node.height / 2;
    return { border: border2, along: end.x, perp: end.y, start: node.x - node.width / 2, len: node.width };
  }
  const border = side === "left" ? node.x - node.width / 2 : node.x + node.width / 2;
  return { border, along: end.y, perp: end.x, start: node.y - node.height / 2, len: node.height };
}
function solidPortOffset(node, side, end) {
  const s = sideAxis(node, side, end);
  if (Math.abs(s.perp - s.border) > 0.5) return void 0;
  if (s.along < s.start - 0.5 || s.along > s.start + s.len + 0.5) return void 0;
  return s.along - s.start;
}
function collectSolidTargetPorts(model, aliasIds) {
  const ports = /* @__PURE__ */ new Map();
  for (const [id, e] of model.edges) {
    if (aliasIds.has(id) || e.points.length < 2) continue;
    const end = e.points.at(-1);
    const tSide = e.ports.target;
    const horiz = tSide === "top" || tSide === "bottom";
    const approachCross = horiz ? e.points[0].x : e.points[0].y;
    for (const [nodeId, n] of model.nodes) {
      const offset = solidPortOffset(n, tSide, end);
      if (offset === void 0) continue;
      const key = `${nodeId}:${tSide}`;
      const list = ports.get(key) ?? [];
      list.push({ offset, approachCross });
      ports.set(key, list);
      break;
    }
  }
  return ports;
}
function largestGapMidpoint(taken, margin, maxOff) {
  const stops = [margin, ...[...taken].sort((a, b) => a - b), maxOff];
  let best = (margin + maxOff) / 2;
  let bestGap = -1;
  for (let i = 0; i + 1 < stops.length; i++) {
    const gap = stops[i + 1] - stops[i];
    if (gap > bestGap) {
      bestGap = gap;
      best = (stops[i] + stops[i + 1]) / 2;
    }
  }
  return best;
}
function pickFreeOffset(taken, p) {
  const clear = (c) => c >= p.margin - ROUTE_EPS && c <= p.maxOff + ROUTE_EPS && taken.every((t) => Math.abs(t - c) >= p.minGap);
  for (const sign of [p.preferSign, -p.preferSign]) {
    for (let k = 1; ; k++) {
      const c = p.base + sign * k * p.step;
      if (c < p.margin - ROUTE_EPS || c > p.maxOff + ROUTE_EPS) break;
      if (clear(c)) return c;
    }
  }
  return largestGapMidpoint(taken, p.margin, p.maxOff);
}
function assignGroupTargetOffsets(group, solidPorts, out) {
  const first = group[0];
  if (solidPorts.length === 0 && group.length === 1) {
    out.set(first.id, first.targetOffset);
    return;
  }
  const { tNode, targetSide } = first;
  const horiz = targetSide === "top" || targetSide === "bottom";
  const sideLen = horiz ? tNode.width : tNode.height;
  const total = solidPorts.length + group.length;
  const margin = Math.min(PORT_MARGIN, Math.max(2, sideLen / (2 * total + 2)));
  const avail = Math.max(1, sideLen - 2 * margin);
  const step = Math.min(PORT_GAP, avail / Math.max(1, total - 1));
  if (solidPorts.length === 0) {
    const sorted = [...group].sort(
      (a, b) => a.sourceCross - b.sourceCross || byCodeUnit(a.id, b.id)
    );
    const span = (sorted.length - 1) * step;
    const start = Math.max(
      margin,
      Math.min(sideLen - margin - span, first.targetOffset - span / 2)
    );
    sorted.forEach((p, idx) => void out.set(p.id, start + idx * step));
    return;
  }
  const taken = solidPorts.map((s) => s.offset);
  const base = solidPorts[0].offset;
  const pivotCross = solidPorts[0].approachCross;
  const minGap = Math.max(3.05, step * 0.85);
  const maxOff = sideLen - margin;
  const minus = group.filter((p) => p.sourceCross < pivotCross).sort((a, b) => b.sourceCross - a.sourceCross || byCodeUnit(a.id, b.id));
  const plus = group.filter((p) => p.sourceCross >= pivotCross).sort((a, b) => a.sourceCross - b.sourceCross || byCodeUnit(a.id, b.id));
  for (const p of minus) {
    const off = pickFreeOffset(taken, { base, preferSign: -1, margin, maxOff, step, minGap });
    taken.push(off);
    out.set(p.id, off);
  }
  for (const p of plus) {
    const off = pickFreeOffset(taken, { base, preferSign: 1, margin, maxOff, step, minGap });
    taken.push(off);
    out.set(p.id, off);
  }
}
function assignTargetOffsets(prepared, model, aliasIds) {
  const solidPorts = collectSolidTargetPorts(model, aliasIds);
  const byTarget = /* @__PURE__ */ new Map();
  for (const p of prepared) {
    const key = `${p.target}:${p.targetSide}`;
    const list = byTarget.get(key) ?? [];
    list.push(p);
    byTarget.set(key, list);
  }
  const offsets = /* @__PURE__ */ new Map();
  for (const [key, group] of byTarget) {
    assignGroupTargetOffsets(group, solidPorts.get(key) ?? [], offsets);
  }
  return offsets;
}

// diagram-json/src/layout/alias-route.ts
var EPS2 = ROUTE_EPS;
var DEFAULT_STUB = 16;
var LANE_STEP = 8;
var TURN_COST = 25;
var OVERLAP_COST = 400;
var SOLID_OVERLAP_COST = 1e4;
var CROSS_COST = 60;
var OUTWARD = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 }
};
function portPoint(b, side, offset) {
  const l = b.x - b.width / 2;
  const t = b.y - b.height / 2;
  if (side === "left") return { x: l, y: t + offset };
  if (side === "right") return { x: l + b.width, y: t + offset };
  if (side === "top") return { x: l + offset, y: t };
  return { x: l + offset, y: t + b.height };
}
function facingSide(spec, model) {
  const src = model.nodes.get(spec.source);
  const xs = spec.rowTargets.map((id) => model.nodes.get(id)?.x).filter((x) => x !== void 0);
  const mid = xs.length > 0 ? xs.reduce((a, b) => a + b, 0) / xs.length : src.x;
  if (model.direction === "TB" || model.direction === "BT") {
    return spec.singleTargetOfBox || mid >= src.x ? "right" : "left";
  }
  if (mid > src.x + EPS2) return "right";
  if (mid < src.x - EPS2) return "left";
  return model.direction === "RL" ? "left" : "right";
}
var rectOf = (id, n) => ({
  id,
  x0: n.x - n.width / 2,
  y0: n.y - n.height / 2,
  x1: n.x + n.width / 2,
  y1: n.y + n.height / 2
});
var segHitsRect = (u, v, r, pad) => Math.min(u.x, v.x) < r.x1 + pad && Math.max(u.x, v.x) > r.x0 - pad && Math.min(u.y, v.y) < r.y1 + pad && Math.max(u.y, v.y) > r.y0 - pad;
function segmentDir(u, v) {
  const dx = v.x - u.x;
  const dy = v.y - u.y;
  if (Math.abs(dx) < EPS2 && Math.abs(dy) < EPS2) return void 0;
  return { x: Math.abs(dx) < EPS2 ? 0 : Math.sign(dx), y: Math.abs(dy) < EPS2 ? 0 : Math.sign(dy) };
}
function endpointsMatch(pts, ps, sSide, pt, tSide) {
  if (Math.hypot(pts[0].x - ps.x, pts[0].y - ps.y) > 0.5) return false;
  if (Math.hypot(pts.at(-1).x - pt.x, pts.at(-1).y - pt.y) > 0.5) return false;
  const firstDir = pts.slice(1).map((p) => segmentDir(pts[0], p)).find(Boolean);
  const last = pts.at(-1);
  const lastDir = [...pts].slice(0, -1).reverse().map((p) => segmentDir(p, last)).find(Boolean);
  const outS = OUTWARD[sSide];
  const outT = OUTWARD[tSide];
  return firstDir !== void 0 && lastDir !== void 0 && firstDir.x === outS.x && firstDir.y === outS.y && lastDir.x === -outT.x && lastDir.y === -outT.y;
}
var isAxisAligned = (u, v) => Math.abs(u.x - v.x) < 0.01 || Math.abs(u.y - v.y) < 0.01;
function segmentHitsAnyRect(u, v, rects, allowTouch) {
  for (const r of rects) {
    if (segHitsRect(u, v, r, allowTouch(r.id) ? -0.5 : 0.5)) return true;
  }
  return false;
}
function segmentsClear(pts, source, target, rects) {
  let prev;
  for (let i = 0; i + 1 < pts.length; i++) {
    const u = pts[i];
    const v = pts[i + 1];
    if (!isAxisAligned(u, v)) return false;
    const dir = segmentDir(u, v);
    if (dir && prev && dir.x * prev.x + dir.y * prev.y < 0) return false;
    if (dir) prev = dir;
    const allow = (id) => i === 0 && id === source || i + 1 === pts.length - 1 && id === target;
    if (segmentHitsAnyRect(u, v, rects, allow)) return false;
  }
  return true;
}
function isValidExisting(route, spec, ports, rects, walls) {
  if (!route || spec.source === spec.target || route.points.length < 2) return false;
  if (route.ports.source !== ports.sSide || route.ports.target !== spec.targetSide) return false;
  if (!endpointsMatch(route.points, ports.ps, ports.sSide, ports.pt, spec.targetSide)) return false;
  if (hasWallOverlap(route.points, walls.solid) || hasWallOverlap(route.points, walls.alias)) {
    return false;
  }
  return segmentsClear(route.points, spec.source, spec.target, rects);
}
function axisSlice(p, out, r) {
  if (out.x !== 0) {
    return { cross: p.y, c0: r.y0, c1: r.y1, main: p.x, sign: out.x, b0: r.x0, b1: r.x1 };
  }
  return { cross: p.x, c0: r.x0, c1: r.x1, main: p.y, sign: out.y, b0: r.y0, b1: r.y1 };
}
function clearanceAhead(p, out, r) {
  const s = axisSlice(p, out, r);
  if (s.cross < s.c0 - 2 || s.cross > s.c1 + 2) return void 0;
  const d = s.sign > 0 ? s.b0 - s.main : s.main - s.b1;
  return d >= 0 ? d - 3 : void 0;
}
function parallelWallAhead(p, out, w) {
  const stubFlat = out.x !== 0;
  if (w.flat !== stubFlat) return void 0;
  const cross = stubFlat ? p.y : p.x;
  if (Math.abs(cross - w.a) >= LANE_CLEAR) return void 0;
  const main = stubFlat ? p.x : p.y;
  const dist = out.x + out.y > 0 ? w.b0 - main : main - w.b1;
  return dist >= 2 ? dist - 2 : void 0;
}
function safeStub(p, side, selfId, desired, rects, solidWalls) {
  let limit = Infinity;
  const out = OUTWARD[side];
  for (const r of rects) {
    if (r.id === selfId) continue;
    const gap = clearanceAhead(p, out, r);
    if (gap !== void 0) limit = Math.min(limit, gap);
  }
  for (const w of solidWalls) {
    const gap = parallelWallAhead(p, out, w);
    if (gap !== void 0) limit = Math.min(limit, gap);
  }
  return Math.max(2, Math.min(desired, Number.isFinite(limit) ? limit : desired));
}
function stepOut(p, side, dist) {
  const out = OUTWARD[side];
  return { x: p.x + out.x * dist, y: p.y + out.y * dist };
}
function keepCoord(prev, v, keepA, keepB) {
  if (prev !== void 0 && Math.abs(v - prev) < EPS2) return false;
  return prev === void 0 || v - prev >= 0.5 || Math.abs(v - keepA) < EPS2 || Math.abs(v - keepB) < EPS2;
}
function dedupeCoords(values, keepA, keepB) {
  const out = [];
  for (const v of [...values].sort((a, b) => a - b)) {
    if (keepCoord(out.at(-1), v, keepA, keepB)) out.push(v);
  }
  return out;
}
function buildCoords(qs, qt, rects, walls) {
  const xs = [
    qs.x,
    qt.x,
    qs.x - LANE_STEP,
    qs.x + LANE_STEP,
    qt.x - LANE_STEP,
    qt.x + LANE_STEP,
    qs.x - 12,
    qs.x + 12,
    qt.x - 12,
    qt.x + 12
  ];
  const ys = [
    qs.y,
    qt.y,
    qs.y - LANE_STEP,
    qs.y + LANE_STEP,
    qt.y - LANE_STEP,
    qt.y + LANE_STEP,
    qs.y - 12,
    qs.y + 12,
    qt.y - 12,
    qt.y + 12
  ];
  let minX = Math.min(qs.x, qt.x);
  let maxX = Math.max(qs.x, qt.x);
  let minY = Math.min(qs.y, qt.y);
  let maxY = Math.max(qs.y, qt.y);
  for (const r of rects) {
    minX = Math.min(minX, r.x0);
    maxX = Math.max(maxX, r.x1);
    minY = Math.min(minY, r.y0);
    maxY = Math.max(maxY, r.y1);
    xs.push(r.x0 - 12, r.x1 + 12, r.x0 - 20, r.x1 + 20);
    ys.push(r.y0 - 12, r.y1 + 12, r.y0 - 20, r.y1 + 20);
  }
  for (const w of [...walls.solid, ...walls.alias]) {
    if (w.flat) ys.push(w.a - LANE_STEP, w.a + LANE_STEP);
    else xs.push(w.a - LANE_STEP, w.a + LANE_STEP);
  }
  xs.push(minX - 28, maxX + 28);
  ys.push(minY - 28, maxY + 28);
  addGapMids(rects, true, xs);
  addGapMids(rects, false, ys);
  return { xs: dedupeCoords(xs, qs.x, qt.x), ys: dedupeCoords(ys, qs.y, qt.y) };
}
function addGapMids(rects, xAxis, out) {
  const starts = [...new Set(rects.map((r) => xAxis ? r.x0 : r.y0))].sort((a, b) => a - b);
  const ends = [...new Set(rects.map((r) => xAxis ? r.x1 : r.y1))].sort((a, b) => a - b);
  for (const e of ends) {
    const next = starts.find((s) => s > e + 4);
    if (next !== void 0) out.push((e + next) / 2);
  }
}
function wallPenalty(w, seg) {
  if (w.flat === seg.flat) {
    return Math.abs(seg.a - w.a) < LANE_CLEAR && seg.b1 > w.b0 - 2 && seg.b0 < w.b1 + 2 ? OVERLAP_COST : 0;
  }
  return w.a > seg.b0 && w.a < seg.b1 && seg.a > w.b0 && seg.a < w.b1 ? CROSS_COST : 0;
}
function solidWallPenalty(w, seg) {
  if (w.flat === seg.flat) return wallOverlaps(seg, w) ? SOLID_OVERLAP_COST : 0;
  return w.a > seg.b0 && w.a < seg.b1 && seg.a > w.b0 && seg.a < w.b1 ? CROSS_COST : 0;
}
function segmentWallCost(seg, walls) {
  let cost = 0;
  for (const w of walls.alias) cost += wallPenalty(w, seg);
  for (const w of walls.solid) cost += solidWallPenalty(w, seg);
  return cost;
}
function heapPush(heap, costs, state) {
  let i = heap.length;
  heap.push(state);
  while (i > 0) {
    const p = i - 1 >> 1;
    if (costs[heap[p]] <= costs[state]) break;
    heap[i] = heap[p];
    i = p;
  }
  heap[i] = state;
}
function heapPop(heap, costs) {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length > 0) {
    let i = 0;
    const n = heap.length;
    for (let l = 1; l < n; l = 2 * i + 1) {
      const r = l + 1;
      const best = r < n && costs[heap[r]] < costs[heap[l]] ? r : l;
      if (costs[last] <= costs[heap[best]]) break;
      heap[i] = heap[best];
      i = best;
    }
    heap[i] = last;
  }
  return top;
}
var DIR_H = 0;
var DIR_V = 1;
var DIR_NONE = 2;
var AXIS_DIRS = [DIR_H, DIR_V, DIR_NONE];
var DIR_COUNT = AXIS_DIRS.length;
var STEP_DIRS = [
  [1, 0, DIR_H],
  [-1, 0, DIR_H],
  [0, 1, DIR_V],
  [0, -1, DIR_V]
];
function stubSeg(boxPt, tip) {
  const flat = Math.abs(boxPt.y - tip.y) < EPS2;
  const aMain = flat ? boxPt.x : boxPt.y;
  const tipMain = flat ? tip.x : tip.y;
  return {
    flat,
    fixed: flat ? tip.y : tip.x,
    lo: Math.min(aMain, tipMain),
    hi: Math.max(aMain, tipMain),
    tipMain
  };
}
function parallelHitsStub(u, v, s) {
  const stepFixed = s.flat ? u.y : u.x;
  if (Math.abs(stepFixed - s.fixed) >= 0.5) return false;
  const uLo = s.flat ? Math.min(u.x, v.x) : Math.min(u.y, v.y);
  const uHi = s.flat ? Math.max(u.x, v.x) : Math.max(u.y, v.y);
  return Math.min(uHi, s.hi) - Math.max(uLo, s.lo) > EPS2;
}
function perpHitsStub(u, v, s) {
  const c = s.flat ? u.x : u.y;
  if (c < s.lo - EPS2 || c > s.hi + EPS2) return false;
  const vLo = s.flat ? Math.min(u.y, v.y) : Math.min(u.x, v.x);
  const vHi = s.flat ? Math.max(u.y, v.y) : Math.max(u.x, v.x);
  if (vLo > s.fixed + EPS2 || vHi < s.fixed - EPS2) return false;
  const atTip = Math.abs(c - s.tipMain) < EPS2 && !(vLo < s.fixed - EPS2 && vHi > s.fixed + EPS2);
  return !atTip;
}
function stepHitsStub(u, v, s) {
  const stepFlat = Math.abs(u.y - v.y) < EPS2;
  return stepFlat === s.flat ? parallelHitsStub(u, v, s) : perpHitsStub(u, v, s);
}
function stepCost(seg, d, nd, walls) {
  const turn = d !== DIR_NONE && d !== nd ? TURN_COST : 0;
  return seg.b1 - seg.b0 + turn + segmentWallCost(seg, walls);
}
var inGrid = (g, x, y) => x >= 0 && x < g.w && y >= 0 && y < g.h;
function canStep(g, xi, yi, d, dx, dy) {
  const backStart = OUTWARD[g.sSide];
  if (d === DIR_NONE && dx === -backStart.x && dy === -backStart.y) return false;
  const nx = xi + dx;
  const ny = yi + dy;
  if (!inGrid(g, nx, ny)) return false;
  const badEnd = OUTWARD[g.tSide];
  return !(nx === g.tx && ny === g.ty && dx === badEnd.x && dy === badEnd.y);
}
function relaxStep(g, cur, xi, yi, d, step) {
  const [dx, dy, nd] = step;
  if (!canStep(g, xi, yi, d, dx, dy)) return;
  const nx = xi + dx;
  const ny = yi + dy;
  const u = { x: g.xs[xi], y: g.ys[yi] };
  const v = { x: g.xs[nx], y: g.ys[ny] };
  if (g.rects.some((r) => segHitsRect(u, v, r, g.pad)) || g.stubs.some((s) => stepHitsStub(u, v, s))) {
    return;
  }
  const seg = segmentSpan(u, v);
  if (g.strictSolid && g.walls.solid.some((w) => wallOverlaps(seg, w))) return;
  const nextCost = g.dist[cur] + stepCost(seg, d, nd, g.walls);
  const next = (ny * g.w + nx) * DIR_COUNT + nd;
  if (nextCost >= g.dist[next]) return;
  g.dist[next] = nextCost;
  g.prev[next] = cur;
  heapPush(g.heap, g.dist, next);
}
function tracePath(prev, goal, xs, ys, w) {
  const rev = [];
  for (let s = goal; s >= 0; s = prev[s]) {
    const cell2 = Math.floor(s / DIR_COUNT);
    const xi = cell2 % w;
    rev.push({ x: xs[xi], y: ys[(cell2 - xi) / w] });
  }
  return rev.reverse();
}
function dijkstraPath(p) {
  const { xs, ys, qs, qt, sSide, tSide, rects, stubs: stubs2, walls, strictSolid, pad } = p;
  const w = xs.length;
  const h = ys.length;
  const sx = xs.findIndex((x) => Math.abs(x - qs.x) < EPS2);
  const sy = ys.findIndex((y) => Math.abs(y - qs.y) < EPS2);
  const tx = xs.findIndex((x) => Math.abs(x - qt.x) < EPS2);
  const ty = ys.findIndex((y) => Math.abs(y - qt.y) < EPS2);
  if (sx < 0 || sy < 0 || tx < 0 || ty < 0) return void 0;
  const dist = new Float64Array(w * h * DIR_COUNT).fill(Infinity);
  const prev = new Int32Array(w * h * DIR_COUNT).fill(-1);
  const heap = [];
  const start = (sy * w + sx) * DIR_COUNT + DIR_NONE;
  dist[start] = 0;
  heapPush(heap, dist, start);
  const g = {
    xs,
    ys,
    w,
    h,
    tx,
    ty,
    sSide,
    tSide,
    rects,
    stubs: stubs2,
    walls,
    strictSolid,
    pad,
    dist,
    prev,
    heap
  };
  while (heap.length > 0) {
    const cur = heapPop(heap, dist);
    const d = AXIS_DIRS[cur % DIR_COUNT];
    const cell2 = (cur - d) / DIR_COUNT;
    const xi = cell2 % w;
    const yi = (cell2 - xi) / w;
    if (xi === tx && yi === ty) return tracePath(prev, cur, xs, ys, w);
    for (const step of STEP_DIRS) relaxStep(g, cur, xi, yi, d, step);
  }
  return void 0;
}
var isCollinear = (pp, prev, p) => Math.abs(pp.x - prev.x) < EPS2 && Math.abs(prev.x - p.x) < EPS2 || Math.abs(pp.y - prev.y) < EPS2 && Math.abs(prev.y - p.y) < EPS2;
function stepAxis(i, out, sAxis) {
  if (i === 0) return sAxis;
  return Math.abs(out[i].y - out[i - 1].y) < EPS2 ? "h" : "v";
}
function simplify(pts, sSide) {
  const out = [];
  for (const p of pts) {
    const prev = out.at(-1);
    if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) < EPS2) continue;
    const pp = out.at(-2);
    if (pp && prev && isCollinear(pp, prev, p)) out.pop();
    out.push(p);
  }
  const sAxis = OUTWARD[sSide].x !== 0 ? "h" : "v";
  return out.map((p, i) => ({ x: p.x, y: p.y, axis: stepAxis(i, out, sAxis) }));
}
function routeOne(req) {
  const { ps, sSide, sBox, sLane, pt, tSide, tBox, tLane, rects, walls } = req;
  const qs = stepOut(
    ps,
    sSide,
    safeStub(ps, sSide, sBox, DEFAULT_STUB + sLane * LANE_STEP, rects, walls.solid)
  );
  const qt = stepOut(
    pt,
    tSide,
    safeStub(pt, tSide, tBox, DEFAULT_STUB + tLane * LANE_STEP, rects, walls.solid)
  );
  const { xs, ys } = buildCoords(qs, qt, rects, walls);
  const stubs2 = [stubSeg(ps, qs), stubSeg(pt, qt)];
  const search = {
    xs,
    ys,
    qs,
    qt,
    sSide,
    tSide,
    rects,
    stubs: stubs2,
    walls,
    strictSolid: true,
    pad: 2
  };
  const path = dijkstraPath(search) ?? dijkstraPath({ ...search, pad: 0.5 }) ?? dijkstraPath({ ...search, pad: 0.5, strictSolid: false }) ?? [qs, qt];
  return simplify([ps, ...path, pt], sSide);
}
var emptyBounds = () => ({
  minX: Infinity,
  minY: Infinity,
  maxX: -Infinity,
  maxY: -Infinity
});
function expandPoint(b, x, y) {
  b.minX = Math.min(b.minX, x);
  b.maxX = Math.max(b.maxX, x);
  b.minY = Math.min(b.minY, y);
  b.maxY = Math.max(b.maxY, y);
}
function contentBounds(model) {
  const b = emptyBounds();
  for (const n of model.nodes.values()) {
    expandPoint(b, n.x - n.width / 2, n.y - n.height / 2);
    expandPoint(b, n.x + n.width / 2, n.y + n.height / 2);
  }
  for (const e of model.edges.values()) {
    for (const p of e.points) expandPoint(b, p.x, p.y);
  }
  return b;
}
function shiftModel(model, dx, dy, width, height) {
  const nodes = /* @__PURE__ */ new Map();
  for (const [id, n] of model.nodes) nodes.set(id, { ...n, x: n.x + dx, y: n.y + dy });
  const edges = /* @__PURE__ */ new Map();
  for (const [id, e] of model.edges) {
    edges.set(id, {
      ...e,
      points: e.points.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy }))
    });
  }
  return { ...model, width, height, nodes, edges };
}
function growBounds(model, padding) {
  const b = contentBounds(model);
  if (!Number.isFinite(b.minX)) return model;
  const dx = Math.max(0, padding - b.minX);
  const dy = Math.max(0, padding - b.minY);
  const width = Math.max(model.width + dx, b.maxX + dx + padding);
  const height = Math.max(model.height + dy, b.maxY + dy + padding);
  if (dx === 0 && dy === 0 && width === model.width && height === model.height) return model;
  return shiftModel(model, dx, dy, width, height);
}
function laneOrder(items) {
  const lanes = /* @__PURE__ */ new Map();
  const bySide = /* @__PURE__ */ new Map();
  for (const item of items) {
    const key = `${item.spec.source}:${item.sSide}`;
    const list = bySide.get(key);
    if (list) list.push(item);
    else bySide.set(key, [item]);
  }
  for (const list of bySide.values()) {
    const horiz = list[0].sSide === "left" || list[0].sSide === "right";
    const up = list.filter((i) => horiz ? i.pt.y < i.ps.y : i.pt.x < i.ps.x);
    const down = list.filter((i) => horiz ? i.pt.y >= i.ps.y : i.pt.x >= i.ps.x);
    const axisVal = (i) => horiz ? i.ps.y : i.ps.x;
    up.sort((a, b) => axisVal(a) - axisVal(b));
    down.sort((a, b) => axisVal(b) - axisVal(a));
    up.forEach((item, idx) => void lanes.set(item.spec.id, idx));
    down.forEach((item, idx) => void lanes.set(item.spec.id, up.length + idx));
  }
  return lanes;
}
function prepareSpecs(model, specs) {
  const prepared = [];
  for (const spec of specs) {
    const sNode = model.nodes.get(spec.source);
    const tNode = model.nodes.get(spec.target);
    if (!sNode || !tNode) continue;
    const sSide = facingSide(spec, model);
    const ps = portPoint(sNode, sSide, spec.sourceOffset);
    const horiz = spec.targetSide === "top" || spec.targetSide === "bottom";
    prepared.push({
      id: spec.id,
      target: spec.target,
      targetSide: spec.targetSide,
      targetOffset: spec.targetOffset,
      spec,
      tNode,
      sSide,
      ps,
      sourceCross: horiz ? ps.x : ps.y
    });
  }
  return prepared;
}
function routePending(toRoute, rects, walls, edges) {
  const sLanes = laneOrder(toRoute);
  const tgtCount = /* @__PURE__ */ new Map();
  for (const item of toRoute) {
    const tKey = `${item.spec.target}:${item.spec.targetSide}`;
    const sLane = sLanes.get(item.spec.id) ?? 0;
    const tLane = tgtCount.get(tKey) ?? 0;
    tgtCount.set(tKey, tLane + 1);
    const points = routeOne({
      ps: item.ps,
      sSide: item.sSide,
      sBox: item.spec.source,
      sLane,
      pt: item.pt,
      tSide: item.spec.targetSide,
      tBox: item.spec.target,
      tLane,
      rects,
      walls
    });
    addWalls(points, walls.alias);
    edges.set(item.spec.id, {
      points,
      ports: { source: item.sSide, target: item.spec.targetSide }
    });
  }
}
function routeAliases(model, specs, padding) {
  if (specs.length === 0) return model;
  const rects = [...model.nodes.entries()].map(([id, n]) => rectOf(id, n));
  const aliasIds = new Set(specs.map((s) => s.id));
  const walls = { solid: [], alias: [] };
  const solid = walls.solid;
  for (const [id, e] of model.edges) {
    if (!aliasIds.has(id)) addWalls(e.points, solid);
  }
  const prepared = prepareSpecs(model, specs);
  const targetOffsets = assignTargetOffsets(prepared, model, aliasIds);
  const edges = new Map(model.edges);
  const toRoute = [];
  for (const item of prepared) {
    const { spec, tNode, sSide, ps } = item;
    const pt = portPoint(tNode, spec.targetSide, targetOffsets.get(spec.id) ?? spec.targetOffset);
    const placed = edges.get(spec.id);
    if (isValidExisting(placed, spec, { sSide, ps, pt }, rects, walls)) {
      addWalls(placed.points, walls.alias);
      continue;
    }
    toRoute.push({ spec, sSide, ps, pt });
  }
  routePending(toRoute, rects, walls, edges);
  return growBounds({ ...model, edges }, padding);
}

// diagram-json/src/parser/text.ts
var ESCAPES = {
  '"': '"',
  "\\": "\\",
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "	"
};
var UNCLOSED = 'this string has no closing `"`';
var CONTROL = "a string cannot hold a tab or another control character as written; write it as an escape such as `\\t` or `\\u0009`";
var BAD_ESCAPE = 'unknown escape; a `\\` is followed by one of `"`, `\\`, `/`, `b`, `f`, `n`, `r`, `t` or `u` and four hex digits';
function escapeAt(image, at) {
  const letter = image.charAt(at + 1);
  if (letter !== "u") {
    const char = ESCAPES[letter];
    return char === void 0 ? void 0 : { char, end: at + 2 };
  }
  const end = at + 6;
  for (let k = at + 2; k < end; k++) if (!isHex(image.charCodeAt(k))) return void 0;
  return { char: String.fromCharCode(parseInt(image.slice(at + 2, end), 16)), end };
}
function readString(image) {
  const last = image.length - 1;
  let out = "";
  let from = 1;
  let j = 1;
  while (j < image.length) {
    const c = image.charCodeAt(j);
    if (c === DQUOTE && j === last) return out + image.slice(from, j);
    if (c < SPACE) return { at: j, length: 1, message: CONTROL };
    if (c !== BACKSLASH) {
      j++;
      continue;
    }
    const escape = escapeAt(image, j);
    if (!escape) return { at: j, length: Math.min(2, image.length - j), message: BAD_ESCAPE };
    out += image.slice(from, j) + escape.char;
    from = j = escape.end;
  }
  return { at: 0, length: 1, message: UNCLOSED };
}
var NUMBER = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/;
var BAD_NUMBER = "this is not a JSON number; write it as `12`, `-0.5` or `1e3`, with no leading zero and digits on both sides of the point";
function numberProblem(image) {
  return NUMBER.test(image) ? void 0 : { at: 0, length: image.length, message: BAD_NUMBER };
}

// diagram-json/src/parser/path.ts
var ROOT_PATH = "$";
var IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
function keyPath(parent, key) {
  const base = parent === ROOT_PATH ? "" : parent;
  if (!IDENTIFIER.test(key) || base === "" && key === ROOT_PATH) {
    return `${base}[${JSON.stringify(key)}]`;
  }
  return base === "" ? key : `${base}.${key}`;
}
function indexPath(parent, index) {
  return `${parent}[${index}]`;
}
var BARE = /[A-Za-z_$][A-Za-z0-9_$]*/y;
var INDEX = /(?:0|[1-9][0-9]*)\]/y;
var BAD_PATH = 'this is not a path; write it as the headers do: `key`, `key[0].other`, `["a key"]` or `$` for the document';
function bareEnd(text, at) {
  BARE.lastIndex = at;
  return BARE.test(text) ? BARE.lastIndex : -1;
}
function quotedEnd(text, at) {
  for (let j = at + 1; j < text.length; j++) {
    const c = text.charAt(j);
    if (c === '"') return j + 1;
    if (c === "\\") j++;
  }
  return -1;
}
function segment(text, i, path) {
  const bad = { at: i, length: text.length - i, message: BAD_PATH };
  if (text[i] === ".") {
    const end = bareEnd(text, i + 1);
    return end < 0 ? bad : { path: keyPath(path, text.slice(i + 1, end)), end };
  }
  if (text[i] !== "[") return bad;
  if (text[i + 1] === '"') {
    const end = quotedEnd(text, i + 1);
    if (end < 0 || text[end] !== "]") return bad;
    const key = readString(text.slice(i + 1, end));
    if (typeof key !== "string") return { ...key, at: key.at + i + 1 };
    return { path: keyPath(path, key), end: end + 1 };
  }
  INDEX.lastIndex = i + 1;
  if (!INDEX.test(text)) return bad;
  const index = Number(text.slice(i + 1, INDEX.lastIndex - 1));
  return { path: indexPath(path, index), end: INDEX.lastIndex };
}
function readPath(text) {
  let step = { path: ROOT_PATH, end: 0 };
  if (text.startsWith("$") && (text.length === 1 || text[1] === "." || text[1] === "[")) {
    step = { path: ROOT_PATH, end: 1 };
  } else if (!text.startsWith("[")) {
    const end = bareEnd(text, 0);
    if (end < 0) return { at: 0, length: text.length, message: BAD_PATH };
    step = { path: keyPath(ROOT_PATH, text.slice(0, end)), end };
  }
  while (step.end < text.length) {
    const next = segment(text, step.end, step.path);
    if (!("path" in next)) return next;
    step = next;
  }
  return step.path;
}

// diagram-json/src/layout/boxes.ts
var count = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;
var LAST_CONTROL = 31;
var DEL = 127;
var SURROGATE_FIRST = 55296;
var SURROGATE_LAST = 57343;
var escaped = (c) => c <= LAST_CONTROL || c === DEL || c >= SURROGATE_FIRST && c <= SURROGATE_LAST;
function drawn(text) {
  let out = "";
  let from = 0;
  let i = 0;
  while (i < text.length) {
    const end = codePointEnd(text, i);
    if (end === i + 1 && escaped(text.charCodeAt(i))) {
      const c = text.charCodeAt(i);
      out += text.slice(from, i) + (c === DEL ? "\\u007f" : JSON.stringify(text[i]).slice(1, -1));
      from = end;
    }
    i = end;
  }
  return from === 0 ? text : out + text.slice(from);
}
var nested = (value) => value.type === "object" && value.members.length > 0 || value.type === "array" && value.items.length > 0;
var fansOut = (value) => value.type === "array" && value.items.length > 0 && value.items.every(nested);
function valuesByAst(root) {
  const out = /* @__PURE__ */ new Map();
  const visit = (value) => {
    out.set(value.ast, value);
    if (value.type === "object") for (const m of value.members) visit(m.value);
    else if (value.type === "array") for (const item of value.items) visit(item);
  };
  visit(root);
  return out;
}
function aliasCell(value, byAst) {
  if (value.scalar) return markedCell(value.scalar, value.name);
  const target = byAst.get(value.target);
  if (!target || target.type === "alias")
    return { text: `*${value.name}`, kind: "alias", alias: true };
  if (!nested(target)) return markedCell(target, value.name);
  return { text: `*${value.name}`, kind: "alias", alias: true, aliases: [target.ast] };
}
function markedCell(target, name) {
  const base = cell(target);
  const marker = `(*${name})`;
  const append = (s) => s === "" ? marker : `${s} ${marker}`;
  const lines = base.lines ? [...base.lines.slice(0, -1), append(base.lines.at(-1) ?? "")] : void 0;
  const text = lines ? lines.join("\n") : append(base.text);
  const swatchText = target.type === "string" && !target.multiline ? target.value : void 0;
  return {
    text,
    ...lines ? { lines } : {},
    kind: base.kind,
    alias: true,
    ...swatchText === void 0 ? {} : { swatchText }
  };
}
function cell(value) {
  switch (value.type) {
    case "string": {
      if (value.multiline) {
        const raw = value.value.endsWith("\n") ? value.value.slice(0, -1) : value.value;
        const lines = raw.split("\n").map(drawn);
        return { text: lines.join("\n"), lines, kind: "string" };
      }
      return { text: drawn(value.value), kind: "string" };
    }
    case "number":
      return { text: value.text, kind: "number" };
    case "boolean":
      return { text: String(value.value), kind: "boolean" };
    case "null":
      return { text: "null", kind: "null" };
    case "object":
      return value.members.length === 0 ? { text: "{ }", kind: "empty" } : { text: `{${count(value.members.length, "key")}}`, kind: "summary" };
    case "array":
      return value.items.length === 0 ? { text: "[ ]", kind: "empty" } : { text: `[${count(value.items.length, "item")}]`, kind: "summary" };
  }
}
function resolvedTargets(targetId, drawnIds, byAst) {
  if (drawnIds.has(targetId)) return [targetId];
  const target = byAst.get(targetId);
  if (target?.type === "array" && fansOut(target)) {
    return target.items.map((item) => item.ast).filter((id) => drawnIds.has(id));
  }
  return [];
}
function resolveAliasRow(r, drawnIds, byAst) {
  const targetId = r.aliases?.[0];
  if (targetId === void 0) return r;
  const kept = resolvedTargets(targetId, drawnIds, byAst);
  const { aliases: _drop, ...rest } = r;
  return kept.length > 0 ? { ...rest, aliases: kept } : rest;
}
function resolveAliases(boxes, byAst) {
  const drawnIds = new Set(boxes.map((b) => b.ast));
  return boxes.map(
    (box) => box.rows.some((r) => r.aliases !== void 0) ? { ...box, rows: box.rows.map((r) => resolveAliasRow(r, drawnIds, byAst)) } : box
  );
}
var row = (value, byAst, key, index) => ({
  path: value.path,
  ast: value.ast,
  ...key === void 0 ? {} : { key: index ? key : drawn(key) },
  ...index ? { index } : {},
  ...value.type === "alias" ? aliasCell(value, byAst) : cell(value)
});
function boxesOf(value, depth, name, header) {
  if (!nested(value)) return [];
  if (value.type === "array" && fansOut(value)) {
    return value.items.map((item, i) => ({
      value: item,
      depth,
      name: String(i),
      header: `${name}[${i}]`
    }));
  }
  return [{ value, depth, name, header }];
}
var folds = (box, value, f) => f.folded.has(value.ast) || f.folded.has(box.value.ast) || box.depth > (f.depth ?? Infinity) && box.open !== true;
var stubs = (box, value, f) => box.value !== value && f.folded.has(box.value.ast) && !f.folded.has(value.ast) && !(box.depth > (f.depth ?? Infinity) && box.open !== true);
var opened = (box, value, from, f) => from.open === true || f.expanded.has(value.ast) || f.expanded.has(box.value.ast) ? { ...box, open: true } : box;
function rows(box, f, byAst) {
  const { value, depth, name } = box;
  const next = [];
  const joined = (r, of, all) => {
    const children = all.map((c) => opened(c, of, box, f)).map((c) => stubs(c, of, f) ? { ...c, stub: true } : c).filter((c) => c.stub === true || !folds(c, of, f));
    next.push(...children);
    if (children.length > 0) return { ...r, children: children.map((c) => c.value.ast) };
    return all.length > 0 ? { ...r, folded: true } : r;
  };
  if (value.type === "object") {
    const out = value.members.map((m) => {
      const key = drawn(m.key);
      return joined(row(m.value, byAst, m.key), m.value, boxesOf(m.value, depth + 1, key, key));
    });
    return { rows: out, next };
  }
  if (value.type === "array") {
    const out = value.items.map(
      (item, i) => joined(
        row(item, byAst, String(i), true),
        item,
        boxesOf(item, depth + 1, String(i), `${name}[${i}]`)
      )
    );
    return { rows: out, next };
  }
  return { rows: [row(value, byAst)], next };
}
function jsonBoxes(model, collapseDepth) {
  const { root, title } = model;
  if (!root) return [];
  const byAst = valuesByAst(root);
  const f = {
    folded: new Set(model.folded),
    expanded: new Set(model.expanded),
    ...collapseDepth === void 0 ? {} : { depth: collapseDepth }
  };
  const out = [];
  const todo = [
    {
      value: root,
      depth: 0,
      name: ROOT_PATH,
      ...f.expanded.has(root.ast) ? { open: true } : {},
      ...title === void 0 || title === "" ? {} : { header: title }
    }
  ];
  while (todo.length > 0) {
    const box = todo.pop();
    const { value, depth, header } = box;
    const drawnRows = box.stub ? { rows: [], next: [] } : rows(box, f, byAst);
    out.push({
      ...box.stub ? { stub: true } : {},
      path: value.path,
      ast: value.ast,
      depth,
      ...header === void 0 ? {} : { header },
      rows: drawnRows.rows
    });
    todo.push(...drawnRows.next.reverse());
  }
  return resolveAliases(out, byAst);
}

// diagram-json/src/layout/wrap.ts
function pieces(word, max, font, measurer, style) {
  const out = [];
  let piece = "";
  let width = 0;
  for (const ch of word) {
    const w = measurer.width(ch, font, style);
    if (piece !== "" && width + w > max) {
      out.push(piece);
      piece = "";
      width = 0;
    }
    piece += ch;
    width += w;
  }
  out.push(piece);
  return out;
}
function breakLines(text, max, font, measurer, style) {
  const fits = (s) => measurer.width(s, font, style) <= max;
  const lines = [];
  let line2;
  for (const word of text.split(" ")) {
    if (line2 !== void 0 && fits(`${line2} ${word}`)) {
      line2 += ` ${word}`;
      continue;
    }
    if (line2 !== void 0) lines.push(line2);
    if (fits(word)) {
      line2 = word;
      continue;
    }
    const cut = pieces(word, max, font, measurer, style);
    line2 = cut.pop();
    lines.push(...cut);
  }
  lines.push(line2 ?? "");
  return lines;
}
function wrapped(text, max, font, measurer, style = 0) {
  const parts = typeof text === "string" ? [text] : text;
  const lines = parts.flatMap(
    (part) => measurer.width(part, font, style) <= max ? [part] : breakLines(part, max, font, measurer, style)
  );
  const { ascent, lineHeight } = measurer.metrics(font);
  const widths = lines.map((t) => measurer.width(t, font, style));
  return {
    lines: lines.map((t, i) => [{ text: t, style, width: widths[i] }]),
    indents: lines.map(() => 0),
    widths,
    width: Math.max(...widths),
    height: lineHeight * lines.length,
    lineHeight,
    baseline: ascent,
    left: true
  };
}

// diagram-json/src/layout/layout.ts
var line = (text, font, measurer, style = 0) => wrapped(text, Infinity, font, measurer, style);
var valueLabel = (row2, max, font, measurer, style) => wrapped(row2.lines ?? row2.text, max, font, measurer, style);
var HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
function swatchOf(row2) {
  const text = row2.swatchText ?? row2.text;
  return row2.kind === "string" && HEX.test(text) ? checkColor(text) : void 0;
}
function rowStyle(own, box) {
  if (!own || !box) return own;
  return { shape: own.shape, text: { ...box.text, ...own.text } };
}
function measureBox(box, base, m, M) {
  const { measurer, maxValueWidth, styleOf, boxed } = m;
  const frame = M.frame ?? 0;
  const style = styleOf.box(box.ast);
  const [font, bits] = style ? textStyle(style, base) : [base, 0];
  const header = box.header === void 0 ? void 0 : line(box.header, { ...font, weight: M.headerWeight }, measurer, bits & Style.Italic);
  const stub = box.stub === true && header !== void 0;
  const headerHeight = header ? frame + header.height + 2 * M.headerPadY + (stub ? 0 : M.headerRule ?? 0) : 0;
  let keyWidth = 0;
  let valueWidth = 0;
  let y = header ? headerHeight : frame;
  const rows2 = box.rows.map((row2) => {
    const own = rowStyle(boxed.has(row2.ast) ? void 0 : styleOf.row(row2.ast), style);
    const [rowFont, rowBits] = own ? textStyle(own, base) : [font, bits];
    const key = row2.key === void 0 ? void 0 : line(row2.key, rowFont, measurer, rowBits);
    const italic = row2.kind === "null" ? Style.Italic : 0;
    const value = valueLabel(row2, maxValueWidth, rowFont, measurer, rowBits | italic);
    const swatch = swatchOf(row2);
    const fold = row2.folded ? M.fold : { before: 0, after: 0 };
    const offset = (swatch ? M.swatch + M.swatchGap : 0) + fold.before;
    const height = Math.max(key?.height ?? 0, value.height, swatch ? M.swatch : 0) + 2 * M.rowPadY;
    keyWidth = Math.max(keyWidth, key?.width ?? 0);
    valueWidth = Math.max(valueWidth, offset + value.width + fold.after);
    const view = {
      row: row2,
      ...key ? { key } : {},
      value,
      ...swatch ? { swatch } : {},
      offset,
      y,
      height,
      ...own ? { style: own } : {}
    };
    y += height;
    return view;
  });
  const keyed = rows2.some((r) => r.key !== void 0);
  const keyX = frame + M.padX;
  const valueX = keyX + (keyed ? keyWidth + M.columnGap : 0);
  return {
    id: box.ast,
    box,
    ...header ? { header } : {},
    headerHeight,
    keyX,
    valueX,
    rows: rows2,
    width: Math.max(
      valueX + valueWidth,
      keyX + (header ? header.width + (stub ? M.fold.before + M.fold.after : 0) : 0)
    ) + M.padX + frame,
    height: y + frame,
    ...style ? { style } : {}
  };
}
var edgeId = (child) => `edge:${child}`;
var aliasEdgeId = (rowAst, target) => `alias:${rowAst}:${target}`;
function targetPort(child, direction) {
  if (direction === "TB" || direction === "BT") {
    return { offset: child.width / 2, side: direction === "TB" ? "top" : "bottom" };
  }
  const offset = child.headerHeight > 0 ? child.headerHeight / 2 : child.height / 2;
  return { offset, side: direction === "LR" ? "left" : "right" };
}
function pushRowEdges(box, { row: row2, y, height }, byId, direction, includeAliases, edges) {
  const offset = y + height / 2;
  const targets = row2.children ?? (includeAliases ? row2.aliases : void 0);
  if (!targets) return;
  const makeId = row2.children ? edgeId : (id) => aliasEdgeId(row2.ast, id);
  for (const id of targets) {
    const child = byId.get(id);
    if (child) edges.push(edge(makeId(child.id), box, child, offset, direction));
  }
}
function edgesOf(boxes, direction, includeAliases = true) {
  const byId = new Map(boxes.map((b) => [b.id, b]));
  const edges = [];
  for (const box of boxes) {
    for (const rv of box.rows) pushRowEdges(box, rv, byId, direction, includeAliases, edges);
  }
  return edges;
}
function edge(id, box, child, offset, direction) {
  return {
    id,
    source: box.id,
    target: child.id,
    minLen: 1,
    // No arrowhead (D795), so the line is not shortened at either end.
    heads: { source: false, target: false },
    ports: {
      source: { offset, side: "facing" },
      target: targetPort(child, direction)
    }
  };
}
function stylesOf(model, ctx) {
  const defs = new Map(model.classDefs.map((c) => [c.name, c.styles]));
  const warn = (w) => ctx.warn(w);
  const styled = new Map(model.styled.map((s) => [s.ast, s]));
  const rows2 = styleCache(defs, warn);
  const byDefault = defs.has("default");
  const boxes = byDefault ? styleCache(defs, warn, ["default"]) : rows2;
  return {
    box: (ast) => {
      const s = styled.get(ast);
      if (!s && !byDefault) return void 0;
      return boxes(s?.classes ?? [], s?.styles ?? []);
    },
    row: (ast) => {
      const s = styled.get(ast);
      return s && rows2(s.classes, s.styles);
    }
  };
}
function prepareJson(model, ctx, M = JSON_METRICS) {
  const { theme, measurer } = ctx;
  const font = {
    family: theme.value("fontFamily"),
    size: theme.number("fontSize"),
    weight: 400
  };
  const maxValueWidth = (ctx.config.json?.maxValueWidth ?? jsonConfigDefaults.maxValueWidth) / (M.pxPerUnit ?? 1);
  const views = jsonBoxes(model, ctx.config.json?.collapseDepth);
  const boxed = new Set(views.map((b) => b.ast));
  const measure = { measurer, maxValueWidth, styleOf: stylesOf(model, ctx), boxed };
  const boxes = views.map((box) => measureBox(box, font, measure, M));
  const graph = {
    direction: model.direction,
    nodes: boxes.map((b) => ({ id: b.id, width: b.width, height: b.height })),
    edges: edgesOf(boxes, model.direction, M.grid === void 0),
    groups: [],
    spacing: { ...M.spacing },
    diagramPadding: M.diagramPadding,
    routing: "stepped",
    ...M.grid === void 0 ? {} : { grid: M.grid },
    ...M.engine === void 0 ? {} : { metrics: M.engine }
  };
  return { boxes, graph };
}
function boxHasSingleTarget(box) {
  const targets = /* @__PURE__ */ new Set();
  for (const { row: row2 } of box.rows) {
    for (const id of row2.children ?? row2.aliases ?? []) targets.add(id);
  }
  return targets.size === 1;
}
function pushRowAliasSpecs(box, { row: row2, y, height }, byId, direction, singleTargetOfBox, specs) {
  const targets = row2.aliases;
  if (!targets?.length) return;
  const sourceOffset = y + height / 2;
  for (const id of targets) {
    const targetBox = byId.get(id);
    if (!targetBox) continue;
    const tp = targetPort(targetBox, direction);
    specs.push({
      id: aliasEdgeId(row2.ast, targetBox.id),
      source: box.id,
      target: targetBox.id,
      sourceOffset,
      targetSide: tp.side,
      targetOffset: tp.offset,
      rowTargets: targets,
      singleTargetOfBox
    });
  }
}
function aliasSpecsOf(boxes, direction) {
  const byId = new Map(boxes.map((b) => [b.id, b]));
  const specs = [];
  for (const box of boxes) {
    const single = boxHasSingleTarget(box);
    for (const rv of box.rows) pushRowAliasSpecs(box, rv, byId, direction, single, specs);
  }
  return specs;
}
function layoutJson(model, ctx, metrics = ctx.units?.id === "cell" ? cellMetrics(ctx.units) : JSON_METRICS) {
  const json = prepareJson(model, ctx, metrics);
  const aligned = alignRanks(ctx.layout(json.graph), json.graph.edges);
  const routed = metrics.grid === void 0 ? routeAliases(
    aligned,
    aliasSpecsOf(json.boxes, model.direction),
    json.graph.diagramPadding ?? 0
  ) : aligned;
  return { ...routed, json };
}

export {
  JSON_METRICS,
  FOLD_MARKER,
  cellMetrics,
  jsonConfigDefaults,
  readString,
  numberProblem,
  ROOT_PATH,
  keyPath,
  indexPath,
  readPath,
  edgeId,
  aliasEdgeId,
  prepareJson,
  layoutJson
};
