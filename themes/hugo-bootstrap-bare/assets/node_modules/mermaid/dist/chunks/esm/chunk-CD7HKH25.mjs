import {
  titleAlign,
  titleLow,
  titlePoint
} from "./chunk-QXGDHJWC.mjs";
import {
  checkGraph,
  checkLabelSizes
} from "./chunk-FSWPPXQJ.mjs";

// core/src/layout/tree/tree.ts
function check(graph) {
  checkGraph(graph, { edge: checkLabelSizes });
  return new Map(graph.nodes.map((n, i) => [n.id, i]));
}
function treeEdges(graph, index) {
  const n = graph.nodes.length;
  const parent = new Int32Array(n).fill(-1);
  const via = new Int32Array(n).fill(-1);
  graph.edges.forEach((e, k) => {
    const s = index.get(e.source);
    const t = index.get(e.target);
    if (s === void 0 || t === void 0 || s === t || via[t] !== -1) return;
    parent[t] = s;
    via[t] = k;
  });
  const state = new Uint8Array(n);
  const walk = [];
  for (let i = 0; i < n; i++) {
    walk.length = 0;
    let v = i;
    while (v !== -1 && state[v] === 0) {
      state[v] = 1;
      walk.push(v);
      v = parent[v];
    }
    if (v !== -1 && state[v] === 1) {
      let root = v;
      for (let k = walk.indexOf(v); k < walk.length; k++) root = Math.min(root, walk[k]);
      via[root] = -1;
    }
    for (const u of walk) state[u] = 2;
  }
  return via;
}
function forestOf(graph) {
  const index = check(graph);
  const n = graph.nodes.length;
  const via = treeEdges(graph, index);
  const w = Float64Array.from(graph.nodes, (d) => d.width);
  const h = Float64Array.from(graph.nodes, (d) => d.height);
  const first = new Int32Array(n).fill(-1);
  const last = new Int32Array(n).fill(-1);
  const next = new Int32Array(n).fill(-1);
  const gap = new Float64Array(n).fill(graph.spacing.rank);
  const label = new Float64Array(n);
  graph.edges.forEach((e, k) => {
    const t = index.get(e.target);
    if (via[t] !== k) return;
    const s = index.get(e.source);
    if (first[s] === -1) first[s] = t;
    else next[last[s]] = t;
    last[s] = t;
    if (!e.label) return;
    gap[s] = Math.max(gap[s], e.label.width);
    label[t] = e.label.height;
  });
  const order = [];
  const stack = [];
  const kids = [];
  for (let r = 0; r < n; r++) {
    if (via[r] !== -1) continue;
    stack.push(r);
    while (stack.length > 0) {
      const v = stack.pop();
      order.push(v);
      kids.length = 0;
      for (let c = first[v]; c !== -1; c = next[c]) kids.push(c);
      for (let k = kids.length - 1; k >= 0; k--) stack.push(kids[k]);
    }
  }
  return { graph, index, via, first, next, gap, label, w, h, order };
}
var Bands = class {
  constructor(f) {
    this.f = f;
    const n = f.w.length;
    this.extent = new Float64Array(n);
    this.rel = new Float64Array(n);
    this.own = new Float64Array(n);
    this.kids = new Float64Array(n);
    const { order, via, first, next, h, label } = f;
    for (let k = order.length - 1; k >= 0; k--) {
      const v = order[k];
      if (via[v] === -1) continue;
      if (first[v] === -1) {
        this.extent[v] = h[v];
        continue;
      }
      const middle = this.stack(first[v], -1);
      const top = middle - h[v] / 2;
      let low = Math.min(0, top);
      let high = Math.max(this.stacked, top + h[v]);
      for (let c = first[v]; c !== -1; c = next[c]) {
        if (label[c] === 0) continue;
        const mid = (middle + this.rel[c] + this.own[c] + h[c] / 2) / 2;
        low = Math.min(low, mid - label[c] / 2);
        high = Math.max(high, mid + label[c] / 2);
      }
      this.extent[v] = high - low;
      this.own[v] = top - low;
      this.kids[v] = -low;
    }
  }
  extent;
  rel;
  own;
  kids;
  /** Height of the run of siblings `stack` stacked last. */
  stacked = 0;
  /**
   * Stacks the siblings from `from` up to (not including) `to`, a node gap apart, and returns
   * where their parent's middle belongs: halfway between the middles of the first and the last.
   */
  stack(from, to) {
    const { next, h } = this.f;
    const across = this.f.graph.spacing.node;
    let y = 0;
    let end = from;
    for (let c = from; c !== to; c = next[c]) {
      this.rel[c] = y;
      y += this.extent[c] + across;
      end = c;
    }
    this.stacked = y - across;
    const mid = (c) => this.rel[c] + this.own[c] + h[c] / 2;
    return (mid(from) + mid(end)) / 2;
  }
};
function split(f, b, root) {
  const { first, next } = f;
  const across = f.graph.spacing.node;
  let count = 0;
  let total = 0;
  for (let c = first[root]; c !== -1; c = next[c]) {
    count++;
    total += b.extent[c];
  }
  let cut = -1;
  let best = Infinity;
  let right = 0;
  let k = 0;
  for (let c = first[root]; c !== -1 && next[c] !== -1; c = next[c]) {
    right += b.extent[c];
    k++;
    const diff = Math.abs(2 * right - total + (2 * k - count) * across);
    if (diff < best) {
      best = diff;
      cut = next[c];
    }
  }
  return cut;
}
function place(f, b, x, y, side) {
  const { order, via, first, next, w, h, gap, label } = f;
  const band = new Float64Array(w.length);
  let cursor = 0;
  for (let start = 0, end = 1; start < order.length; start = end, end = start + 1) {
    while (end < order.length && via[order[end]] !== -1) end++;
    const root = order[start];
    const cut = split(f, b, root);
    for (const [from, to, dir] of [
      [first[root], cut, 1],
      [cut, -1, -1]
    ]) {
      if (from === -1 || from === to) continue;
      const middle = b.stack(from, to);
      for (let c = from; c !== to; c = next[c]) {
        band[c] = b.rel[c] - middle;
        side[c] = dir;
      }
    }
    let top = -h[root] / 2;
    let bottom = h[root] / 2;
    for (let k = start; k < end; k++) {
      const v = order[k];
      if (v !== root) {
        y[v] = band[v] + b.own[v] + h[v] / 2;
        top = Math.min(top, band[v] + b.own[v]);
        bottom = Math.max(bottom, y[v] + h[v] / 2);
      }
      for (let c = first[v]; c !== -1; c = next[c]) {
        if (v !== root) {
          side[c] = side[v];
          band[c] = band[v] + b.kids[v] + b.rel[c];
        }
        x[c] = x[v] + side[c] * (w[v] / 2 + gap[v] + w[c] / 2);
      }
    }
    for (let c = first[root]; c !== -1; c = next[c]) {
      top = Math.min(top, y[c] / 2 - label[c] / 2);
      bottom = Math.max(bottom, y[c] / 2 + label[c] / 2);
    }
    const shift = start === 0 ? 0 : cursor - top;
    for (let k = start; k < end; k++) y[order[k]] += shift;
    cursor = bottom + shift + f.graph.spacing.node;
  }
  return cursor;
}
function grow(into, id, r) {
  const c = into.get(id);
  if (!c) into.set(id, { ...r });
  else {
    c.x0 = Math.min(c.x0, r.x0);
    c.y0 = Math.min(c.y0, r.y0);
    c.x1 = Math.max(c.x1, r.x1);
    c.y1 = Math.max(c.y1, r.y1);
  }
}
function groupDepths(groups) {
  const byId = new Map(groups.map((g) => [g.id, g]));
  const depth = /* @__PURE__ */ new Map();
  const chain = [];
  const onChain = /* @__PURE__ */ new Set();
  for (const g of groups) {
    chain.length = 0;
    onChain.clear();
    let at = g.id;
    while (at !== void 0 && byId.has(at) && !depth.has(at) && !onChain.has(at)) {
      chain.push(at);
      onChain.add(at);
      at = byId.get(at).parent;
    }
    let d = at !== void 0 && depth.has(at) ? depth.get(at) : 0;
    for (let k = chain.length - 1; k >= 0; k--) depth.set(chain[k], ++d);
  }
  return depth;
}
function groupBoxes(graph, boxes, below) {
  const byId = new Map(graph.groups.map((g) => [g.id, g]));
  const content = /* @__PURE__ */ new Map();
  for (const n of graph.nodes)
    if (n.parent !== void 0 && byId.has(n.parent)) grow(content, n.parent, boxes.get(n.id));
  const depth = groupDepths(graph.groups);
  const inner = graph.groups.map((g, k) => ({ g, k, d: depth.get(g.id) })).sort((a, b) => b.d - a.d || a.k - b.k).map(({ g }) => g);
  const close = (g, c) => {
    const pad = g.padding;
    const r = {
      x0: c.x0 - pad.left,
      y0: c.y0 - pad.top,
      x1: c.x1 + pad.right,
      y1: c.y1 + pad.bottom
    };
    const short = (g.title?.width ?? 0) + pad.left + pad.right - (r.x1 - r.x0);
    if (short > 0) {
      r.x0 -= short / 2;
      r.x1 += short / 2;
    }
    boxes.set(g.id, r);
    if (g.parent !== void 0 && g.parent !== g.id && byId.has(g.parent))
      grow(content, g.parent, r);
  };
  const empty = /* @__PURE__ */ new Set();
  for (const g of inner) {
    const c = content.get(g.id);
    if (c) close(g, c);
    else empty.add(g);
  }
  if (empty.size === 0) return;
  let cursor = below;
  for (const g of graph.groups) {
    const r = boxes.get(g.id);
    if (r) cursor = Math.max(cursor, r.y1 + graph.spacing.node);
  }
  for (const g of empty) {
    let c = content.get(g.id);
    if (!c) {
      const pad = g.padding;
      c = { x0: 0, y0: cursor + pad.top, x1: 0, y1: cursor + pad.top };
      cursor += pad.top + pad.bottom + graph.spacing.node;
    }
    close(g, c);
  }
  for (const g of inner) if (!empty.has(g)) close(g, content.get(g.id));
}
function exit(r, dx, dy) {
  const hw = (r.x1 - r.x0) / 2;
  const hh = (r.y1 - r.y0) / 2;
  const tx = dx === 0 ? Infinity : hw / Math.abs(dx);
  const ty = dy === 0 ? Infinity : hh / Math.abs(dy);
  const flat = tx <= ty;
  const t = Math.min(tx, ty);
  let side = dy > 0 ? "bottom" : "top";
  if (flat) side = dx > 0 ? "right" : "left";
  return { p: { x: r.x0 + hw + t * dx, y: r.y0 + hh + t * dy, axis: flat ? "h" : "v" }, side };
}
function straight(from, to, loop) {
  if (from === to) {
    const q = (from.y1 - from.y0) / 4;
    const cy = (from.y0 + from.y1) / 2;
    return {
      points: [
        { x: from.x1, y: cy - q, axis: "h" },
        { x: from.x1 + loop, y: cy - q, axis: "h" },
        { x: from.x1 + loop, y: cy + q, axis: "v" },
        { x: from.x1, y: cy + q, axis: "h" }
      ],
      ports: { source: "right", target: "right" }
    };
  }
  let dx = (to.x0 + to.x1 - from.x0 - from.x1) / 2;
  const dy = (to.y0 + to.y1 - from.y0 - from.y1) / 2;
  if (dx === 0 && dy === 0) dx = 1;
  const a = exit(from, dx, dy);
  const b = exit(to, -dx, -dy);
  return { points: [a.p, { ...b.p, axis: a.p.axis }], ports: { source: a.side, target: b.side } };
}
function route(f, e, k, at, boxes) {
  const t = f.index.get(e.target);
  let r;
  if (t !== void 0 && f.via[t] === k) {
    const s = f.index.get(e.source);
    const dir = at.side[t];
    r = {
      points: [
        { x: at.x[s] + dir * f.w[s] / 2, y: at.y[s], axis: "h" },
        { x: at.x[t] - dir * f.w[t] / 2, y: at.y[t], axis: "h" }
      ],
      ports: dir > 0 ? { source: "right", target: "left" } : { source: "left", target: "right" }
    };
  } else r = straight(boxes.get(e.source), boxes.get(e.target), f.graph.spacing.rank / 2);
  const a = r.points[0];
  const b = r.points[r.points.length - 1];
  const along = (u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
  if (e.label) r.label = along(0.5);
  if (e.startLabel) r.startLabel = along(0.25);
  if (e.endLabel) r.endLabel = along(0.75);
  return r;
}
function bounds(graph, boxes, routes) {
  const all = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const take = (x, y, hw = 0, hh = 0) => {
    all.x0 = Math.min(all.x0, x - hw);
    all.y0 = Math.min(all.y0, y - hh);
    all.x1 = Math.max(all.x1, x + hw);
    all.y1 = Math.max(all.y1, y + hh);
  };
  for (const r of boxes.values())
    take((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, (r.x1 - r.x0) / 2, (r.y1 - r.y0) / 2);
  graph.edges.forEach((e, k) => {
    const r = routes[k];
    for (const p of r.points) take(p.x, p.y);
    for (const [size, p] of [
      [e.label, r.label],
      [e.startLabel, r.startLabel],
      [e.endLabel, r.endLabel]
    ])
      if (size && p) take(p.x, p.y, size.width / 2, size.height / 2);
  });
  return all.x0 > all.x1 ? { x0: 0, y0: 0, x1: 0, y1: 0 } : all;
}
function layoutTree(graph) {
  const f = forestOf(graph);
  const n = graph.nodes.length;
  const at = { x: new Float64Array(n), y: new Float64Array(n), side: new Int8Array(n) };
  const cursor = place(f, new Bands(f), at.x, at.y, at.side);
  const { w, h } = f;
  const boxes = /* @__PURE__ */ new Map();
  graph.nodes.forEach((d, i) => {
    const [cx, cy] = [at.x[i], at.y[i]];
    boxes.set(d.id, {
      x0: cx - w[i] / 2,
      y0: cy - h[i] / 2,
      x1: cx + w[i] / 2,
      y1: cy + h[i] / 2
    });
  });
  groupBoxes(graph, boxes, cursor);
  const routes = graph.edges.map((e, k) => route(f, e, k, at, boxes));
  const pad = graph.diagramPadding ?? 0;
  const all = bounds(graph, boxes, routes);
  const dx = pad - all.x0;
  const dy = pad - all.y0;
  const move = (p) => ({ ...p, x: p.x + dx, y: p.y + dy });
  const nodes = /* @__PURE__ */ new Map();
  graph.nodes.forEach(
    (d, i) => nodes.set(d.id, { x: at.x[i] + dx, y: at.y[i] + dy, width: w[i], height: h[i] })
  );
  const groups = /* @__PURE__ */ new Map();
  for (const g of graph.groups) {
    const r = boxes.get(g.id);
    const frame = [r.x0 + dx, r.y0 + dy, r.x1 + dx, r.y1 + dy];
    const { top, bottom, left, right } = g.padding;
    groups.set(g.id, {
      x: (r.x0 + r.x1) / 2 + dx,
      y: (r.y0 + r.y1) / 2 + dy,
      width: r.x1 - r.x0,
      height: r.y1 - r.y0,
      title: titlePoint(
        g,
        frame,
        (titleLow(g) ? bottom : top) / 2,
        titleAlign(g) < 0 ? left : right
      )
    });
  }
  const edges = /* @__PURE__ */ new Map();
  graph.edges.forEach((e, k) => {
    const r = routes[k];
    edges.set(e.id, {
      points: r.points.map(move),
      ports: r.ports,
      ...r.label ? { label: move(r.label) } : {},
      ...r.startLabel ? { startLabel: move(r.startLabel) } : {},
      ...r.endLabel ? { endLabel: move(r.endLabel) } : {}
    });
  });
  return {
    width: all.x1 - all.x0 + 2 * pad,
    height: all.y1 - all.y0 + 2 * pad,
    nodes,
    edges,
    groups,
    direction: graph.direction
  };
}

// core/src/layout/tree/index.ts
var tree = (graph) => layoutTree(graph);

export {
  tree
};
