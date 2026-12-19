import {
  titleAlign,
  titleLow
} from "./chunk-QXGDHJWC.mjs";
import {
  checkGraph,
  checkNodeSpan,
  finite
} from "./chunk-FSWPPXQJ.mjs";

// core/src/layout/compass/grid.ts
var LEFT = 0;
var RIGHT = 1;
var TOP = 2;
var BOTTOM = 3;
var DX = [-1, 1, 0, 0];
var DY = [0, 0, -1, 1];
var SMALL = 64;
var OFFSET = 2 ** 25;
var SPAN = 2 ** 26;
var SIZE = 2 ** 24;
var slideKey = (rw, rh, sx, sy) => ((rw * SIZE + rh) * 3 + sx + 1) * 3 + sy + 1;
var Placer = class {
  N;
  G;
  root;
  // Items are nodes (0..N-1) then groups (N..N+G-1). Containers are groups (0..G-1) then the root.
  parent;
  depth;
  kids = [];
  // A link asks for one node to sit beside another. It belongs to the innermost container that
  // holds both ends, and there it relates the two children of that container the ends are in.
  linkA = [];
  linkB = [];
  sideA = [];
  sideB = [];
  itemA = [];
  itemB = [];
  hintLinks;
  edgeLinks;
  // Position of each item in its container, and its size in cells.
  x;
  y;
  w;
  h;
  placed;
  order = [];
  cells = /* @__PURE__ */ new Map();
  large = [];
  // Slide memo: by the block's corner (packed as the cell map's keys), then by its size and the
  // direction it slides (packed as `slideKey`).
  reach = /* @__PURE__ */ new Map();
  first = 0;
  // Links below this index are `align` hints, which are kept as written.
  hints = 0;
  ax = 0;
  ay = 0;
  constructor(input) {
    const N = this.N = input.nodes;
    const G = this.G = input.groupParent.length;
    this.root = G;
    this.parent = new Int32Array(N + G).fill(G);
    this.depth = new Int32Array(G + 1);
    this.hintLinks = new Array(N + G);
    this.edgeLinks = new Array(N + G);
    this.x = new Int32Array(N + G);
    this.y = new Int32Array(N + G);
    this.w = new Int32Array(N + G).fill(1);
    this.h = new Int32Array(N + G).fill(1);
    this.placed = new Uint8Array(N + G);
    for (let c = 0; c <= G; c++) this.kids.push([]);
    for (let g = 0; g < G; g++) {
      const p = input.groupParent[g];
      if (p >= 0 && p !== g) {
        this.parent[N + g] = p;
        this.depth[g] = this.depth[p] + 1;
      } else {
        this.depth[g] = 1;
      }
    }
    for (let i = 0; i < N; i++) {
      const p = input.nodeParent[i];
      if (p >= 0) this.parent[i] = p;
      this.kids[this.parent[i]].push(i);
    }
    for (let g = 0; g < G; g++) this.kids[this.parent[N + g]].push(N + g);
  }
  /** The innermost container holding `a` and `b`, and the two of its children they are in. */
  meet(a, b) {
    const { N, parent, depth } = this;
    let ia = a;
    let ib = b;
    let ca = parent[a];
    let cb = parent[b];
    while (ca !== cb) {
      if (depth[ca] >= depth[cb]) {
        ia = N + ca;
        ca = parent[ia];
      } else {
        ib = N + cb;
        cb = parent[ib];
      }
    }
    return [ia, ib, ca];
  }
  /** Whether item `i` is inside container `c`. */
  inside(i, c) {
    let p = this.parent[i];
    while (p !== c && p !== this.root) p = this.parent[this.N + p];
    return p === c;
  }
  addLink(a, b, sa, sb, lists) {
    if (a === b) return;
    const [ia, ib] = this.meet(a, b);
    const k = this.linkA.length;
    this.linkA.push(a);
    this.linkB.push(b);
    this.sideA.push(sa);
    this.sideB.push(sb);
    this.itemA.push(ia);
    this.itemB.push(ib);
    (lists[ia] ??= []).push(k);
    (lists[ib] ??= []).push(k);
  }
  /** Sets `ax`, `ay` to `node`'s offset inside `item`, which holds it. */
  anchor(node, item) {
    this.ax = 0;
    this.ay = 0;
    for (let cur = node; cur !== item; cur = this.N + this.parent[cur]) {
      this.ax += this.x[cur];
      this.ay += this.y[cur];
    }
  }
  put(item, px, py) {
    const { w, h } = this;
    this.x[item] = px;
    this.y[item] = py;
    this.placed[item] = 1;
    this.order.push(item);
    if (w[item] * h[item] > SMALL) {
      this.large.push(item);
      return;
    }
    for (let cy = py; cy < py + h[item]; cy++) {
      for (let cx = px; cx < px + w[item]; cx++)
        this.cells.set((cx + OFFSET) * SPAN + cy + OFFSET, item);
    }
  }
  overlaps(item, rx, ry, rw, rh) {
    const { x, y, w, h } = this;
    return x[item] < rx + rw && rx < x[item] + w[item] && y[item] < ry + rh && ry < y[item] + h[item];
  }
  collide(rx, ry, rw, rh) {
    if (rw * rh > SMALL) {
      for (let i = this.first; i < this.order.length; i++)
        if (this.overlaps(this.order[i], rx, ry, rw, rh)) return this.order[i];
      return -1;
    }
    for (let cy = ry; cy < ry + rh; cy++) {
      for (let cx = rx; cx < rx + rw; cx++) {
        const hit = this.cells.get((cx + OFFSET) * SPAN + cy + OFFSET);
        if (hit !== void 0) return hit;
      }
    }
    for (const item of this.large) if (this.overlaps(item, rx, ry, rw, rh)) return item;
    return -1;
  }
  // How far a block must slide along (sx, sy) to be clear. Each step jumps past what it hit, and
  // the result is kept, because a later block starting from the same place cannot stop sooner.
  slide(rx, ry, rw, rh, sx, sy) {
    const corner = (rx + OFFSET) * SPAN + ry + OFFSET;
    let memo = this.reach.get(corner);
    if (!memo) this.reach.set(corner, memo = /* @__PURE__ */ new Map());
    const key = slideKey(rw, rh, sx, sy);
    let k = memo.get(key) ?? 0;
    for (; ; ) {
      const hit = this.collide(rx + k * sx, ry + k * sy, rw, rh);
      if (hit < 0) break;
      if (sx > 0) k = this.x[hit] + this.w[hit] - rx;
      else if (sx < 0) k = rx + rw - this.x[hit];
      else if (sy > 0) k = this.y[hit] + this.h[hit] - ry;
      else k = ry + rh - this.y[hit];
    }
    memo.set(key, k);
    return k;
  }
  follow(from, k) {
    const forward = this.itemA[k] === from;
    const to = forward ? this.itemB[k] : this.itemA[k];
    if (this.placed[to]) return;
    const sp = forward ? this.sideA[k] : this.sideB[k];
    const sq = forward ? this.sideB[k] : this.sideA[k];
    this.anchor(forward ? this.linkA[k] : this.linkB[k], from);
    const pax = this.ax;
    const pay = this.ay;
    this.anchor(forward ? this.linkB[k] : this.linkA[k], to);
    let dx = DX[sp];
    let dy = DY[sp];
    let shiftX = 0;
    let shiftY = 0;
    const facing2 = DX[sp] + DX[sq] === 0 && DY[sp] + DY[sq] === 0;
    if (sp === sq) {
      dx = DX[sp] === 0 ? 1 : 0;
      dy = 1 - dx;
    } else if (!facing2) {
      shiftX = -DX[sq];
      shiftY = -DY[sq];
    }
    const { x, y, w, h } = this;
    let bx;
    let by;
    if (dx !== 0) {
      bx = dx > 0 ? x[from] + w[from] : x[from] - w[to];
      by = y[from] + pay + shiftY - this.ay;
    } else {
      by = dy > 0 ? y[from] + h[from] : y[from] - h[to];
      bx = x[from] + pax + shiftX - this.ax;
    }
    if (facing2) {
      [bx, by] = this.lineUp(to, sp, sq, dx, bx, by);
    } else {
      const far = this.slide(bx, by, w[to], h[to], dx, dy);
      bx += dx * far;
      by += dy * far;
    }
    const [px, py] = k < this.hints ? [bx, by] : this.settle(to, from, k, bx, by);
    this.put(to, px, py);
  }
  /**
   * Where `to` goes when link `k` puts it at (`bx`, `by`) and other placed links into it ask for
   * another side of their far end (D720): moved by what they ask, then on that way to free cells.
   * It stays at (`bx`, `by`) when they already hold, or when no such place keeps every link. A
   * second link from `from` itself is drawn as a route of its own and does not move it.
   */
  settle(to, from, k, bx, by) {
    const asked = this.asked(to, from, k, bx, by);
    if (!asked) return [bx, by];
    const [nx, ny] = asked;
    const sx = ny === 0 ? Math.sign(nx) : 0;
    const sy = Math.sign(ny);
    const far = this.slide(bx + nx, by + ny, this.w[to], this.h[to], sx, sy);
    const cx = bx + nx + sx * far;
    const cy = by + ny + sy * far;
    const fails = (j) => !!this.need(j, to, cx, cy, j === k ? -1 : from);
    return (this.edgeLinks[to] ?? []).some(fails) ? [bx, by] : [cx, cy];
  }
  /**
   * The move the placed links into `to` other than `k` ask for when it is put at (`bx`, `by`):
   * the furthest each way. Undefined when none asks, or when two ask for opposite ways.
   */
  asked(to, from, k, bx, by) {
    let nx = 0;
    let ny = 0;
    for (const j of this.edgeLinks[to] ?? []) {
      const need = j === k ? void 0 : this.need(j, to, bx, by, from);
      if (!need) continue;
      if (need[0] * nx < 0 || need[1] * ny < 0) return void 0;
      nx = further(need[0], nx);
      ny = further(need[1], ny);
    }
    return nx === 0 && ny === 0 ? void 0 : [nx, ny];
  }
  /**
   * How far `to`, put at (`px`, `py`), must move for link `j` to hold: its end beyond the side the
   * far end names, and the far end beyond its own side. Undefined when it holds, when the far end
   * is not placed yet or is `skip`, and for like sides, which never hold.
   */
  need(j, to, px, py, skip) {
    const toIsB = this.itemB[j] === to;
    const other = toIsB ? this.itemA[j] : this.itemB[j];
    const so = toIsB ? this.sideA[j] : this.sideB[j];
    const st = toIsB ? this.sideB[j] : this.sideA[j];
    if (other === to || other === skip || !this.placed[other] || so === st) return void 0;
    this.anchor(toIsB ? this.linkA[j] : this.linkB[j], other);
    const o = [this.x[other] + this.ax, this.y[other] + this.ay];
    this.anchor(toIsB ? this.linkB[j] : this.linkA[j], to);
    return shortfall(o, [px + this.ax, py + this.ay], so, st);
  }
  /**
   * Where a node reached through facing sides goes: in line with the middle of the placed nodes
   * that reach it through the same pair of sides, then moved sideways to the nearer free place.
   */
  lineUp(to, sp, sq, dx, x0, y0) {
    let bx = x0;
    let by = y0;
    const list = this.edgeLinks[to];
    if (list !== void 0 && list.length > 1) {
      const wanted = [];
      for (const j of list) {
        const at = this.wantedAt(j, to, sp, sq, dx);
        if (at !== void 0) wanted.push(at);
      }
      if (wanted.length > 1) {
        wanted.sort((p, q) => p - q);
        if (dx !== 0) by = wanted[wanted.length - 1 >> 1];
        else bx = wanted[wanted.length - 1 >> 1];
      }
    }
    const { w, h } = this;
    const px = dx === 0 ? 1 : 0;
    const py = 1 - px;
    const forth = this.slide(bx, by, w[to], h[to], px, py);
    const back = forth === 0 ? 0 : this.slide(bx, by, w[to], h[to], -px, -py);
    const near = forth <= back ? forth : -back;
    return [bx + px * near, by + py * near];
  }
  /** Where link `j` wants `to` across the flow, when its other end is placed on the same sides. */
  wantedAt(j, to, sp, sq, dx) {
    const toIsB = this.itemB[j] === to;
    const other = toIsB ? this.itemA[j] : this.itemB[j];
    if (!this.placed[other] || (toIsB ? this.sideA[j] : this.sideB[j]) !== sp || (toIsB ? this.sideB[j] : this.sideA[j]) !== sq)
      return void 0;
    this.anchor(toIsB ? this.linkA[j] : this.linkB[j], other);
    const at = dx !== 0 ? this.y[other] + this.ay : this.x[other] + this.ax;
    this.anchor(toIsB ? this.linkB[j] : this.linkA[j], to);
    return at - (dx !== 0 ? this.ay : this.ax);
  }
  /** Places one connected part from `start`: hints as soon as a node is placed, then edges. */
  grow(start) {
    const { order } = this;
    this.cells.clear();
    this.large.length = 0;
    this.reach.clear();
    this.put(start, 0, 0);
    let hintAt = this.first;
    let edgeAt = this.first;
    let linkAt = 0;
    for (; ; ) {
      if (hintAt < order.length) {
        const from = order[hintAt++];
        for (const k of this.hintLinks[from] ?? []) this.follow(from, k);
        continue;
      }
      if (edgeAt >= order.length) break;
      const list = this.edgeLinks[order[edgeAt]];
      if (list === void 0 || linkAt >= list.length) {
        edgeAt++;
        linkAt = 0;
        continue;
      }
      this.follow(order[edgeAt], list[linkAt++]);
    }
  }
  layout(c) {
    const items = this.kids[c];
    if (items.length === 0) return;
    this.order.length = 0;
    const starts = [];
    for (const start of items) {
      if (this.placed[start]) continue;
      this.first = this.order.length;
      starts.push(this.first);
      this.grow(start);
    }
    starts.push(this.order.length);
    const [width, height] = this.pack(starts);
    if (c < this.G) {
      this.w[this.N + c] = width;
      this.h[this.N + c] = height;
    }
  }
  // Unconnected parts go side by side, wrapping into rows that keep the whole roughly square.
  pack(starts) {
    const { order, x, y, w, h } = this;
    const count = starts.length - 1;
    const minX = new Array(count);
    const minY = new Array(count);
    const partW = new Array(count);
    const partH = new Array(count);
    let area = 0;
    let widest = 0;
    for (let p = 0; p < count; p++) {
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (let i = starts[p]; i < starts[p + 1]; i++) {
        const item = order[i];
        x0 = Math.min(x0, x[item]);
        y0 = Math.min(y0, y[item]);
        x1 = Math.max(x1, x[item] + w[item]);
        y1 = Math.max(y1, y[item] + h[item]);
      }
      minX[p] = x0;
      minY[p] = y0;
      partW[p] = x1 - x0;
      partH[p] = y1 - y0;
      area += (x1 - x0) * (y1 - y0);
      widest = Math.max(widest, x1 - x0);
    }
    const limit = Math.max(widest, Math.ceil(Math.sqrt(area * 2)));
    let cx = 0;
    let cy = 0;
    let shelf = 0;
    let width = 0;
    for (let p = 0; p < count; p++) {
      if (cx > 0 && cx + partW[p] > limit) {
        cy += shelf;
        cx = 0;
        shelf = 0;
      }
      for (let i = starts[p]; i < starts[p + 1]; i++) {
        const it = order[i];
        x[it] = x[it] + cx - minX[p];
        y[it] = y[it] + cy - minY[p];
      }
      cx += partW[p];
      shelf = Math.max(shelf, partH[p]);
      width = Math.max(width, cx);
    }
    return [width, cy + shelf];
  }
  result() {
    const { N, G, root, parent, x, y } = this;
    const groupCol = new Int32Array(G);
    const groupRow = new Int32Array(G);
    const groupEmpty = new Uint8Array(G);
    for (let g = 0; g < G; g++) {
      const p = parent[N + g];
      groupCol[g] = x[N + g] + (p === root ? 0 : groupCol[p]);
      groupRow[g] = y[N + g] + (p === root ? 0 : groupRow[p]);
      if (this.kids[g].length === 0) groupEmpty[g] = 1;
    }
    const col = new Int32Array(N);
    const row = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      const p = parent[i];
      col[i] = x[i] + (p === root ? 0 : groupCol[p]);
      row[i] = y[i] + (p === root ? 0 : groupRow[p]);
    }
    return {
      col,
      row,
      groupCol,
      groupRow,
      groupCols: this.w.slice(N),
      groupRows: this.h.slice(N),
      groupEmpty
    };
  }
};
function offset(sp, sq) {
  if (sp === sq) return void 0;
  if (DX[sp] + DX[sq] === 0 && DY[sp] + DY[sq] === 0) return [DX[sp], DY[sp]];
  return [DX[sp] - DX[sq], DY[sp] - DY[sq]];
}
var further = (a, b) => Math.abs(a) > Math.abs(b) ? a : b;
function shortfall(o, t, so, st) {
  const [ox, oy] = o;
  const [tx, ty] = t;
  let mx = 0;
  let my = 0;
  for (const [ux, uy] of [
    [DX[so], DY[so]],
    [-DX[st], -DY[st]]
  ]) {
    if (ux !== 0 && (tx - ox) * ux < 1) mx = ox + ux - tx;
    if (uy !== 0 && (ty - oy) * uy < 1) my = oy + uy - ty;
  }
  return mx === 0 && my === 0 ? void 0 : [mx, my];
}
function stepSides(dx, dy) {
  const sa = dx !== 0 ? [LEFT, RIGHT][dx + 1 >> 1] : [TOP, BOTTOM][dy + 1 >> 1];
  const sb = dy !== 0 ? [BOTTOM, TOP][dy + 1 >> 1] : [RIGHT, LEFT][dx + 1 >> 1];
  return [sa, sb];
}
function addTwins(placer, edges) {
  const last = /* @__PURE__ */ new Map();
  for (const e of edges) {
    addTwin(placer, last, e.a, e.sa, e.b, e.sb);
    addTwin(placer, last, e.b, e.sb, e.a, e.sa);
  }
}
function addTwin(placer, last, o, so, end, se) {
  const off = offset(so, se);
  if (!off) return;
  const prev = last.get(o);
  last.set(o, [end, off[0], off[1]]);
  if (!prev || prev[0] === end || placer.inside(o, placer.meet(prev[0], end)[2])) return;
  const dx = Math.sign(off[0] - prev[1]);
  const dy = Math.sign(off[1] - prev[2]);
  if (dx === 0 && dy === 0) return;
  const [sa, sb] = stepSides(dx, dy);
  placer.addLink(prev[0], end, sa, sb, placer.edgeLinks);
}
function placeOnGrid(input) {
  const placer = new Placer(input);
  for (const hint of input.hints) {
    placer.addLink(
      hint.a,
      hint.b,
      hint.row ? RIGHT : BOTTOM,
      hint.row ? LEFT : TOP,
      placer.hintLinks
    );
  }
  placer.hints = placer.linkA.length;
  for (const likeSides of [false, true]) {
    for (const edge of input.edges) {
      if (edge.sa === edge.sb !== likeSides) continue;
      placer.addLink(edge.a, edge.b, edge.sa, edge.sb, placer.edgeLinks);
    }
  }
  addTwins(placer, input.edges);
  for (let c = placer.G - 1; c >= 0; c--) placer.layout(c);
  placer.layout(placer.root);
  return placer.result();
}

// core/src/layout/compass/metrics.ts
var ICON_SIZE = 80;
var PADDING = 40;
var METRICS = {
  /** v12's `architecture.iconSize`: an empty group's cell is this wide. */
  iconSize: ICON_SIZE,
  /** v12's `architecture.padding`, the least gap between cells. */
  padding: PADDING,
  /** Gap between cells: the reference implementation's `max(40, 0.75 × iconSize)`. */
  gap: Math.max(PADDING, Math.round(ICON_SIZE * 0.75)),
  /** An empty group's cell is this tall. */
  emptyHeight: ICON_SIZE / 2,
  /** How far a route runs straight out of a port before it may turn. */
  stub: 12,
  /** Room an edge label adds to the gap it sits in, across and along the columns. */
  labelGapX: 28,
  labelGapY: 24,
  /** Room an edge label keeps either side when it widens its column, or sits on a run. */
  labelPad: 8,
  /** Room between an edge label nudged off a node and the node. */
  labelClear: 4,
  /** Room between a group's title and the top of its content. */
  titleGap: 12,
  /** Room between a group's top border and its title's top. */
  titleTop: 6,
  /** How far in from the group's left border the title starts. */
  titleLeft: 10,
  /** Room a title keeps from an edge that comes down through it, and from the right border. */
  titleClear: 6,
  titleRight: 4,
  /** Room a title wants beyond its own width before its group widens for it. */
  titleRoom: 20,
  /** How far apart the two ends of an edge from a side back to the same side are drawn. */
  loopPart: 8,
  /** Room kept around route points at the drawing's border. */
  routeMargin: 4,
  /** Room between an edge-end label and the line and side it sits by. */
  endLabelGap: 4
};

// core/src/layout/compass/route.ts
var rectHits = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
var OFFSET2 = 2 ** 25;
var SPAN2 = 2 ** 26;
var Space = class {
  cell;
  rects = [];
  owners = [];
  buckets = /* @__PURE__ */ new Map();
  constructor(cell) {
    this.cell = cell > 0 && Number.isFinite(cell) ? cell : 1;
  }
  span(r) {
    const c = this.cell;
    return [Math.floor(r.x0 / c), Math.floor(r.y0 / c), Math.floor(r.x1 / c), Math.floor(r.y1 / c)];
  }
  add(r, owner = -1) {
    const k = this.rects.length;
    this.rects.push(r);
    this.owners.push(owner);
    const [cx0, cy0, cx1, cy1] = this.span(r);
    for (let cx = cx0; cx <= cx1; cx++) {
      for (let cy = cy0; cy <= cy1; cy++) {
        const key = (cx + OFFSET2) * SPAN2 + cy + OFFSET2;
        const list = this.buckets.get(key);
        if (list) list.push(k);
        else this.buckets.set(key, [k]);
      }
    }
  }
  /**
   * The first-added rect `r` overlaps, other than those owned by `skip` (or that it says to skip,
   * given the owner and the rect).
   */
  hit(r, skip = -2) {
    const skips = typeof skip === "number" ? (o) => o === skip : skip;
    let best = -1;
    const [cx0, cy0, cx1, cy1] = this.span(r);
    for (let cx = cx0; cx <= cx1; cx++) {
      for (let cy = cy0; cy <= cy1; cy++) {
        for (const k of this.buckets.get((cx + OFFSET2) * SPAN2 + cy + OFFSET2) ?? []) {
          const rect = this.rects[k];
          if ((best < 0 || k < best) && rectHits(rect, r) && !skips(this.owners[k], rect))
            best = k;
        }
      }
    }
    return best < 0 ? void 0 : this.rects[best];
  }
};
function turn(s, e) {
  const STUB = METRICS.stub;
  const cx = s.dx !== 0 ? e.x : s.x;
  const cy = s.dx !== 0 ? s.y : e.y;
  if ((cx - s.x) * s.dx + (cy - s.y) * s.dy > 0 && (cx - e.x) * e.dx + (cy - e.y) * e.dy > 0)
    return [s.x, s.y, cx, cy, e.x, e.y];
  const s1x = s.x + s.dx * STUB;
  const s1y = s.y + s.dy * STUB;
  const e1x = e.x + e.dx * STUB;
  const e1y = e.y + e.dy * STUB;
  return s.dx !== 0 ? [s.x, s.y, s1x, s1y, s1x, e1y, e1x, e1y, e.x, e.y] : [s.x, s.y, s1x, s1y, e1x, s1y, e1x, e1y, e.x, e.y];
}
function facing(s, e, offset2) {
  if (Math.abs(offset2) < 0.5) return [s.x, s.y, e.x, e.y];
  if (s.dx !== 0) {
    const lo2 = s.dx > 0 ? s.x1 : e.x1;
    const hi2 = s.dx > 0 ? e.x0 : s.x0;
    const mx = lo2 < hi2 ? (lo2 + hi2) / 2 : (s.x + e.x) / 2;
    return [s.x, s.y, mx, s.y, mx, e.y, e.x, e.y];
  }
  const lo = s.dy > 0 ? s.y1 : e.y1;
  const hi = s.dy > 0 ? e.y0 : s.y0;
  const my = lo < hi ? (lo + hi) / 2 : (s.y + e.y) / 2;
  return [s.x, s.y, s.x, my, e.x, my, e.x, e.y];
}
function alike(s, e) {
  const STUB = METRICS.stub;
  if (s.dx !== 0) {
    const x = s.dx > 0 ? Math.max(s.x, e.x) + STUB : Math.min(s.x, e.x) - STUB;
    return [s.x, s.y, x, s.y, x, e.y, e.x, e.y];
  }
  const y = s.dy > 0 ? Math.max(s.y, e.y) + STUB : Math.min(s.y, e.y) - STUB;
  return [s.x, s.y, s.x, y, e.x, y, e.x, e.y];
}
function lane(a0, a1, b0, b1) {
  const STUB = METRICS.stub;
  if (a1 + STUB <= b0) return (a1 + b0) / 2;
  if (b1 + STUB <= a0) return (b1 + a0) / 2;
  return Math.max(a1, b1) + STUB;
}
function around(s, e) {
  const STUB = METRICS.stub;
  const s1x = s.x + s.dx * STUB;
  const s1y = s.y + s.dy * STUB;
  const e1x = e.x + e.dx * STUB;
  const e1y = e.y + e.dy * STUB;
  if (s.dx !== 0) {
    const y = lane(s.y0, s.y1, e.y0, e.y1);
    return [s.x, s.y, s1x, s.y, s1x, y, e1x, y, e1x, e.y, e.x, e.y];
  }
  const x = lane(s.x0, s.x1, e.x0, e.x1);
  return [s.x, s.y, s.x, s1y, x, s1y, x, e1y, e.x, e1y, e.x, e.y];
}
function route(s, e) {
  if (s.dx * e.dx + s.dy * e.dy === 0) return turn(s, e);
  const offset2 = s.dx !== 0 ? e.y - s.y : e.x - s.x;
  if (s.dx === -e.dx && s.dy === -e.dy) {
    if ((e.x - s.x) * s.dx + (e.y - s.y) * s.dy > 0) return facing(s, e, offset2);
  } else if (Math.abs(offset2) >= 1) {
    return alike(s, e);
  }
  return around(s, e);
}
function simplify(p) {
  const out = [p[0], p[1]];
  for (let i = 2; i < p.length; i += 2) {
    const x = p[i];
    const y = p[i + 1];
    const n = out.length;
    const sameX = Math.abs(x - out[n - 2]) < 0.01;
    const sameY = Math.abs(y - out[n - 1]) < 0.01;
    if (sameX && sameY) continue;
    if (n >= 4 && (sameX && Math.abs(out[n - 4] - out[n - 2]) < 0.01 || sameY && Math.abs(out[n - 3] - out[n - 1]) < 0.01)) {
      out[n - 2] = x;
      out[n - 1] = y;
    } else {
      out.push(x, y);
    }
  }
  return out;
}
function toRoute(p) {
  const out = [];
  for (let i = 0; i < p.length; i += 2) {
    const j = i === 0 ? 2 : i;
    const flat = Math.abs(p[j - 1] - p[j + 1]) < 0.01 && Math.abs(p[j - 2] - p[j]) >= 0.01;
    out.push({ x: p[i], y: p[i + 1], axis: flat ? "h" : "v" });
  }
  return out;
}
var away = (v, lo, hi) => v >= (lo + hi) / 2 ? 1 : -1;
function clearSpot(points, at, size, upright, nodes) {
  const { w, h } = size;
  const box = (p2) => ({
    x0: p2.x - w / 2,
    y0: p2.y - h / 2,
    x1: p2.x + w / 2,
    y1: p2.y + h / 2
  });
  const hit = (p2) => nodes.hit(box(p2));
  if (!hit(at)) return at;
  const runs = [];
  for (let i = 0; i + 3 < points.length; i += 2) runs.push(i);
  const length = (i) => Math.abs(points[i] - points[i + 2]) + Math.abs(points[i + 1] - points[i + 3]);
  runs.sort((a, b) => length(b) - length(a) || a - b);
  for (const i of runs) {
    const spot = runSpot(points, i, size, hit);
    if (spot) return spot;
  }
  const p = { ...at };
  const first = hit(p);
  const dir = upright ? away(p.x, first.x0, first.x1) : away(p.y, first.y0, first.y1);
  const clear = METRICS.labelClear;
  for (let n = hit(p); n; n = hit(p)) {
    if (upright) p.x = dir > 0 ? n.x1 + w / 2 + clear : n.x0 - w / 2 - clear;
    else p.y = dir > 0 ? n.y1 + h / 2 + clear : n.y0 - h / 2 - clear;
  }
  return p;
}
function runSpot(points, i, size, hit) {
  const vertical = Math.abs(points[i] - points[i + 2]) < 0.01;
  const off = (vertical ? size.w : size.h) / 2 + METRICS.labelClear;
  for (const t of [1 / 2, 1 / 4, 3 / 4, 1 / 8, 7 / 8]) {
    const px = points[i] + (points[i + 2] - points[i]) * t;
    const py = points[i + 1] + (points[i + 3] - points[i + 1]) * t;
    for (const side of [0, 1, -1]) {
      const p = vertical ? { x: px + side * off, y: py } : { x: px, y: py + side * off };
      if (!hit(p)) return p;
    }
  }
  return void 0;
}
function runBox(p, k) {
  const [x0, x1] = p[2 * k] < p[2 * k + 2] ? [p[2 * k], p[2 * k + 2]] : [p[2 * k + 2], p[2 * k]];
  const [y0, y1] = p[2 * k + 1] < p[2 * k + 3] ? [p[2 * k + 1], p[2 * k + 3]] : [p[2 * k + 3], p[2 * k + 1]];
  return { x0, y0, x1, y1 };
}
var runWay = (p, k) => Math.sign(p[2 * k + 2] - p[2 * k] + p[2 * k + 3] - p[2 * k + 1]);
var kept = (p, q, j) => runWay(p, j) === 0 || runWay(q, j) === runWay(p, j);
function elbows(p) {
  const { stub } = METRICS;
  const q = [...p];
  for (const [i, j] of [
    [q.length - 2, q.length - 4],
    [0, 2]
  ]) {
    const ux = Math.sign(q[j] - q[i]);
    const uy = Math.sign(q[j + 1] - q[i + 1]);
    if (Math.abs(q[j] - q[i]) + Math.abs(q[j + 1] - q[i + 1]) <= stub) continue;
    const x = q[i] + ux * stub;
    const y = q[i + 1] + uy * stub;
    q.splice(Math.max(i, j), 0, x, y, x, y);
  }
  return q;
}
function detour(p, blocked, fixes) {
  if (isClear(p, blocked)) return p;
  let out = elbows(p);
  let moved = false;
  for (let k = 1; k <= out.length / 2 - 3; k++) {
    const b = blocked(runBox(out, k));
    const q = b && slid(out, k, b, blocked, fixes);
    if (q) [out, moved] = [q, true];
  }
  return moved ? out : p;
}
function isClear(p, blocked) {
  for (let k = 0; k < p.length / 2 - 1; k++) if (blocked(runBox(p, k))) return false;
  return true;
}
function cleared(p, blocked, partial) {
  const moved = detour(p, blocked, partial ? [true] : [false, true]);
  if (moved === p) return p;
  const q = simplify(moved);
  return partial || isClear(q, blocked) ? q : p;
}
function alongside(a, b) {
  const flat = a.y1 - a.y0 < 0.5 && b.y1 - b.y0 < 0.5 && Math.abs(a.y0 - b.y0) < 0.5;
  const upright = a.x1 - a.x0 < 0.5 && b.x1 - b.x0 < 0.5 && Math.abs(a.x0 - b.x0) < 0.5;
  const { stub } = METRICS;
  if (flat) return Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > stub;
  return upright && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > stub;
}
function foldJog(p, port, last) {
  if (p.length < 6) return;
  const i = last ? p.length - 2 : 0;
  const d = last ? -2 : 2;
  const c = port.dx !== 0 ? 1 : 0;
  const v = p[i + 2 * d + c];
  const stubOut = Math.abs(p[i + d + c] - p[i + c]) < 0.01;
  const jogAcross = Math.abs(p[i + 2 * d + 1 - c] - p[i + d + 1 - c]) < 0.01;
  const [lo, hi] = c ? [port.y0, port.y1] : [port.x0, port.x1];
  if (!stubOut || !jogAcross || v <= lo || v >= hi) return;
  p[i + c] = p[i + d + c] = v;
}
function slid(p, k, b, blocked, fixes) {
  const flat = Math.abs(p[2 * k + 1] - p[2 * k + 3]) < 0.01;
  const at = p[2 * k + (flat ? 1 : 0)];
  const [lo, hi] = flat ? ["y0", "y1"] : ["x0", "x1"];
  const past = (r, dir, room) => dir > 0 ? r[hi] + room : r[lo] - room;
  const { gap, stub } = METRICS;
  const tries = [
    [1, gap / 2],
    [-1, gap / 2],
    [1, stub],
    [-1, stub]
  ];
  tries.sort((u, v) => Math.abs(past(b, ...u) - at) - Math.abs(past(b, ...v) - at));
  for (const fix of fixes) {
    for (const [dir, room] of tries) {
      const q = slideRun(p, k, b, blocked, (r) => past(r, dir, room), fix);
      if (q) return q;
    }
  }
  return void 0;
}
function slideRun(p, k, b, blocked, to, fix) {
  const c = Math.abs(p[2 * k + 1] - p[2 * k + 3]) < 0.01 ? 1 : 0;
  let q = [...p];
  for (let hit = b; hit; hit = blocked(runBox(q, k))) {
    q[2 * k + c] = q[2 * k + 2 + c] = to(hit);
  }
  if (!kept(p, q, k - 1) || !kept(p, q, k + 1)) return void 0;
  if (fix) q = slidNeighbours(q, k, blocked);
  return [k - 1, k, k + 1].every((j) => !blocked(runBox(q, j))) ? q : void 0;
}
function slidNeighbours(p, k, blocked) {
  const last = p.length / 2 - 2;
  let q = p;
  for (const j of [k - 1, k + 1]) {
    const on = j > 0 && j < last ? blocked(runBox(q, j)) : void 0;
    if (on) q = slid(q, j, on, blocked, [false]) ?? q;
  }
  return q;
}

// core/src/layout/compass/compass.ts
var END_LABEL_TRIES = 64;
var SIDES = ["left", "right", "top", "bottom"];
var SIDE_INDEX = {
  left: LEFT,
  right: RIGHT,
  top: TOP,
  bottom: BOTTOM
};
var DERIVED = {
  LR: [RIGHT, LEFT],
  RL: [LEFT, RIGHT],
  TB: [BOTTOM, TOP],
  BT: [TOP, BOTTOM]
};
function sized(s, what) {
  if (!s) return;
  finite(s.width, `${what} width`);
  finite(s.height, `${what} height`);
}
function check(graph) {
  checkGraph(graph, {
    routed: true,
    node: checkNodeSpan,
    group: (g) => sized(g.title, `title of group '${g.id}'`),
    edge(e) {
      finite(e.minLen, `minLen of edge '${e.id}'`);
      sized(e.label, `label of edge '${e.id}'`);
      sized(e.startLabel, `start label of edge '${e.id}'`);
      sized(e.endLabel, `end label of edge '${e.id}'`);
      for (const [end, m] of [
        ["start", e.startMarker],
        ["end", e.endMarker]
      ]) {
        if (!m) continue;
        finite(m.length, `${end} marker length of edge '${e.id}'`);
        finite(m.width, `${end} marker width of edge '${e.id}'`);
      }
      for (const side of [e.sides?.source, e.sides?.target]) {
        if (side !== void 0 && !Object.hasOwn(SIDE_INDEX, side))
          throw new RangeError(`layout: edge '${e.id}' has unknown side '${String(side)}'`);
      }
    }
  });
}
function groupParents(graph) {
  const index = /* @__PURE__ */ new Map();
  graph.groups.forEach((g, i) => index.set(g.id, i));
  const up = Int32Array.from(graph.groups, (g) => index.get(g.parent ?? "") ?? -1);
  const state = new Uint8Array(up.length);
  const walk = [];
  for (let i = 0; i < up.length; i++) {
    walk.length = 0;
    let v = i;
    while (v >= 0 && state[v] === 0) {
      state[v] = 1;
      walk.push(v);
      v = up[v];
    }
    if (v >= 0 && state[v] === 1)
      for (let k = walk.indexOf(v); k < walk.length; k++) up[walk[k]] = -1;
    for (const u of walk) state[u] = 2;
  }
  return up;
}
function groupOrder(graph) {
  const up = groupParents(graph);
  const order = [];
  const done = new Uint8Array(up.length);
  const chain = [];
  for (let i = 0; i < up.length; i++) {
    chain.length = 0;
    for (let v = i; v >= 0 && !done[v]; v = up[v]) {
      done[v] = 1;
      chain.push(v);
    }
    for (let k = chain.length - 1; k >= 0; k--) order.push(chain[k]);
  }
  const at = new Int32Array(up.length);
  order.forEach((g, k) => at[g] = k);
  const parentOf = Int32Array.from(order, (g) => up[g] < 0 ? -1 : at[up[g]]);
  return { order, parentOf };
}
function rank(values) {
  const out = /* @__PURE__ */ new Map();
  for (const value of values.sort((a, b) => a - b)) if (!out.has(value)) out.set(value, out.size);
  return out;
}
var pick = (d, lo, mid, hi) => {
  if (d < 0) return lo;
  return d > 0 ? hi : mid;
};
var wider = (r) => ({
  x0: r.x0 - 0.5,
  y0: r.y0 - 0.5,
  x1: r.x1 + 0.5,
  y1: r.y1 + 0.5
});
function inLine(end, other) {
  if (end.dx !== 0) end.y = Math.min(end.y1, Math.max(end.y0, other.y));
  else end.x = Math.min(end.x1, Math.max(end.x0, other.x));
}
var Pixels = class {
  graph;
  groups;
  groupParent;
  nodeParent;
  N;
  G;
  E;
  // Each edge's ends as grid items (a node, or N + a group) and their side indexes.
  endA;
  endB;
  sideA;
  sideB;
  grid;
  anchor;
  // Cells: column widths, and each row's reach above (`rowA`) and below (`rowD`) its anchor line.
  colOf = /* @__PURE__ */ new Map();
  rowOf = /* @__PURE__ */ new Map();
  colW = new Float64Array(0);
  rowA = new Float64Array(0);
  rowD = new Float64Array(0);
  rowH = new Float64Array(0);
  gapX = new Float64Array(0);
  gapY = new Float64Array(0);
  nodeCol = new Int32Array(0);
  nodeRow = new Int32Array(0);
  // Groups: their first and last rows and columns, insets and title sizes.
  c0 = new Int32Array(0);
  c1 = new Int32Array(0);
  r0 = new Int32Array(0);
  r1 = new Int32Array(0);
  insL = new Float64Array(0);
  insR = new Float64Array(0);
  insT = new Float64Array(0);
  insB = new Float64Array(0);
  headW = new Float64Array(0);
  headH = new Float64Array(0);
  colL = new Float64Array(0);
  colR = new Float64Array(0);
  rowT = new Float64Array(0);
  rowB = new Float64Array(0);
  X = new Float64Array(0);
  Y = new Float64Array(0);
  nodeRects = [];
  // What is drawn, which an edge that has to go around a node can push past the grid.
  bounds = { x0: 0, y0: 0, x1: 0, y1: 0 };
  // Node boxes; labels placed so far and markers; every edge's runs (owned by the edge).
  nodeSpace = new Space(1);
  clutter = new Space(1);
  lines = new Space(1);
  // Each edge's route points so far, by edge index.
  paths = [];
  // Vertical runs of the edges, to keep group titles out from under them.
  runs = [];
  constructor(graph) {
    this.graph = graph;
    const { order, parentOf } = groupOrder(graph);
    this.groups = order.map((g) => graph.groups[g]);
    this.groupParent = parentOf;
    const N = this.N = graph.nodes.length;
    this.G = this.groups.length;
    this.E = graph.edges.length;
    const nodeIndex = /* @__PURE__ */ new Map();
    const groupIndex = /* @__PURE__ */ new Map();
    graph.nodes.forEach((n, i) => nodeIndex.set(n.id, i));
    this.groups.forEach((g, i) => groupIndex.set(g.id, i));
    this.nodeParent = Int32Array.from(graph.nodes, (n) => groupIndex.get(n.parent ?? "") ?? -1);
    const item = (id) => nodeIndex.get(id) ?? N + groupIndex.get(id);
    const derived = DERIVED[graph.direction];
    this.endA = Int32Array.from(graph.edges, (e) => item(e.source));
    this.endB = Int32Array.from(graph.edges, (e) => item(e.target));
    this.sideA = Int32Array.from(
      graph.edges,
      (e) => e.sides?.source ? SIDE_INDEX[e.sides.source] : derived[0]
    );
    this.sideB = Int32Array.from(
      graph.edges,
      (e) => e.sides?.target ? SIDE_INDEX[e.sides.target] : derived[1]
    );
    const hints = [];
    for (const hint of graph.align ?? []) {
      for (let i = 1; i < hint.members.length; i++) {
        const a = nodeIndex.get(hint.members[i - 1]);
        const b = nodeIndex.get(hint.members[i]);
        if (a !== void 0 && b !== void 0) hints.push({ row: hint.axis === "row", a, b });
      }
    }
    const edges = graph.edges.map((_, k) => ({
      a: this.endA[k],
      b: this.endB[k],
      sa: this.sideA[k],
      sb: this.sideB[k]
    }));
    const { nodeParent, groupParent } = this;
    this.grid = placeOnGrid({ nodes: N, nodeParent, groupParent, edges, hints });
    this.anchor = Float64Array.from(
      graph.nodes,
      (n) => Math.min(n.height, n.anchorY ?? n.height / 2)
    );
  }
  /** Ranks the rows and columns in use and sizes each from the boxes in it. */
  sizeCells() {
    const { grid, N, G, anchor } = this;
    const nodes = this.graph.nodes;
    const colValues = [...grid.col];
    const rowValues = [...grid.row];
    for (let g = 0; g < G; g++) {
      if (!grid.groupEmpty[g]) continue;
      colValues.push(grid.groupCol[g]);
      rowValues.push(grid.groupRow[g]);
    }
    const colOf = this.colOf = rank(colValues);
    const rowOf = this.rowOf = rank(rowValues);
    const C = colOf.size;
    const R = rowOf.size;
    const colW = this.colW = new Float64Array(C);
    const rowA = this.rowA = new Float64Array(R);
    const rowD = this.rowD = new Float64Array(R);
    const rowH = this.rowH = new Float64Array(R);
    this.gapX = new Float64Array(C).fill(METRICS.gap);
    this.gapY = new Float64Array(R).fill(METRICS.gap);
    this.nodeCol = new Int32Array(N);
    this.nodeRow = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      const c = this.nodeCol[i] = colOf.get(grid.col[i]);
      const r = this.nodeRow[i] = rowOf.get(grid.row[i]);
      colW[c] = Math.max(colW[c], nodes[i].width);
      rowA[r] = Math.max(rowA[r], anchor[i]);
      rowD[r] = Math.max(rowD[r], nodes[i].height - anchor[i]);
    }
    for (let r = 0; r < R; r++) rowH[r] = rowA[r] + rowD[r];
    for (let g = 0; g < G; g++) {
      if (!grid.groupEmpty[g]) continue;
      const c = colOf.get(grid.groupCol[g]);
      const r = rowOf.get(grid.groupRow[g]);
      colW[c] = Math.max(colW[c], METRICS.iconSize);
      rowH[r] = Math.max(rowH[r], METRICS.emptyHeight);
    }
  }
  /** The first and last columns and rows an edge end spans: its node's cell, or its group's. */
  cells(end) {
    if (end < this.N) {
      const c = this.nodeCol[end];
      const r = this.nodeRow[end];
      return [c, c, r, r];
    }
    const g = end - this.N;
    return [this.c0[g], this.c1[g], this.r0[g], this.r1[g]];
  }
  // An edge label needs the gap its edge crosses to be wide enough to hold it. An end on a group
  // spans the group's columns and rows, so the gap widened is the one outside its border.
  labelGaps() {
    const { N, nodeCol, nodeRow, colW, gapX, gapY } = this;
    for (let k = 0; k < this.E; k++) {
      const label = this.graph.edges[k].label;
      const a = this.endA[k];
      const b = this.endB[k];
      if (!label || label.width === 0) continue;
      if (a >= N || b >= N) {
        this.groupLabelGap(a, b, label);
        continue;
      }
      if (nodeCol[a] !== nodeCol[b]) {
        const c2 = Math.min(nodeCol[a], nodeCol[b]);
        gapX[c2] = Math.max(gapX[c2], Math.ceil(label.width) + METRICS.labelGapX);
        continue;
      }
      const c = nodeCol[a];
      colW[c] = Math.max(colW[c], 2 * Math.ceil(label.width / 2) + METRICS.labelPad);
      if (nodeRow[a] !== nodeRow[b]) {
        const r = Math.min(nodeRow[a], nodeRow[b]);
        gapY[r] = Math.max(gapY[r], Math.ceil(label.height) + METRICS.labelGapY);
      }
    }
  }
  /** As `labelGaps`, for an edge with an end on a group: the gap between the two ends' spans. */
  groupLabelGap(a, b, label) {
    const [ac0, ac1, ar0, ar1] = this.cells(a);
    const [bc0, bc1, br0, br1] = this.cells(b);
    const wide = Math.ceil(label.width) + METRICS.labelGapX;
    const tall = Math.ceil(label.height) + METRICS.labelGapY;
    if (ac1 < bc0) this.gapX[ac1] = Math.max(this.gapX[ac1], wide);
    else if (bc1 < ac0) this.gapX[bc1] = Math.max(this.gapX[bc1], wide);
    else if (ar1 < br0) this.gapY[ar1] = Math.max(this.gapY[ar1], tall);
    else if (br1 < ar0) this.gapY[br1] = Math.max(this.gapY[br1], tall);
  }
  /** Each group's first and last columns and rows. */
  groupCells() {
    const { G, grid, colOf, rowOf } = this;
    this.c0 = new Int32Array(G);
    this.c1 = new Int32Array(G);
    this.r0 = new Int32Array(G);
    this.r1 = new Int32Array(G);
    for (let g = 0; g < G; g++) {
      this.c0[g] = colOf.get(grid.groupCol[g]);
      this.c1[g] = colOf.get(grid.groupCol[g] + grid.groupCols[g] - 1);
      this.r0[g] = rowOf.get(grid.groupRow[g]);
      this.r1[g] = rowOf.get(grid.groupRow[g] + grid.groupRows[g] - 1);
    }
  }
  // Room around each group, kept on the rows and columns at its edges. A group that shares an
  // edge with a group inside it stands that much further out. Children come after their parents,
  // so walking backwards settles every group before the one that holds it.
  insetGroups() {
    const { G, colOf, rowOf } = this;
    this.insL = new Float64Array(G);
    this.insR = new Float64Array(G);
    this.insT = new Float64Array(G);
    this.insB = new Float64Array(G);
    this.headW = new Float64Array(G);
    this.headH = new Float64Array(G);
    this.colL = new Float64Array(colOf.size);
    this.colR = new Float64Array(colOf.size);
    this.rowT = new Float64Array(rowOf.size);
    this.rowB = new Float64Array(rowOf.size);
    for (let g = 0; g < G; g++) {
      this.headW[g] = this.groups[g].title?.width ?? 0;
      this.headH[g] = this.groups[g].title?.height ?? 0;
    }
    for (let g = G - 1; g >= 0; g--) this.inset(g);
  }
  inset(g) {
    const { c0, c1, r0, r1, insL, insR, insT, insB, headW, headH } = this;
    const pad = this.groups[g].padding;
    const left = pad.left + insL[g];
    let right = pad.right + insR[g];
    const low = titleLow(this.groups[g]);
    const band = (own) => headH[g] > 0 ? Math.max(own, headH[g] + METRICS.titleGap) : own;
    const top = (low ? pad.top : band(pad.top)) + insT[g];
    const bottom = (low ? band(pad.bottom) : pad.bottom) + insB[g];
    if (headW[g] > 0) {
      let inner = left + right;
      for (let c = c0[g]; c <= c1[g]; c++) {
        inner += this.colW[c] + (c < c1[g] ? this.colR[c] + this.gapX[c] + this.colL[c + 1] : 0);
      }
      if (headW[g] + METRICS.titleRoom > inner) right += Math.ceil(headW[g] + METRICS.titleRoom - inner);
    }
    insL[g] = left;
    insR[g] = right;
    insT[g] = top;
    insB[g] = bottom;
    this.colL[c0[g]] = Math.max(this.colL[c0[g]], left);
    this.colR[c1[g]] = Math.max(this.colR[c1[g]], right);
    this.rowT[r0[g]] = Math.max(this.rowT[r0[g]], top);
    this.rowB[r1[g]] = Math.max(this.rowB[r1[g]], bottom);
    const p = this.groupParent[g];
    if (p < 0) return;
    if (c0[p] === c0[g]) insL[p] = Math.max(insL[p], left);
    if (c1[p] === c1[g]) insR[p] = Math.max(insR[p], right);
    if (r0[p] === r0[g]) insT[p] = Math.max(insT[p], top);
    if (r1[p] === r1[g]) insB[p] = Math.max(insB[p], bottom);
  }
  /** Each row's and column's position, then each node's box. */
  position() {
    const C = this.colW.length;
    const R = this.rowH.length;
    this.X = new Float64Array(C);
    this.Y = new Float64Array(R);
    let innerW = 0;
    for (let c = 0; c < C; c++) {
      this.X[c] = innerW + this.colL[c];
      innerW = this.X[c] + this.colW[c] + this.colR[c] + (c < C - 1 ? this.gapX[c] : 0);
    }
    let innerH = 0;
    for (let r = 0; r < R; r++) {
      this.Y[r] = innerH + this.rowT[r];
      innerH = this.Y[r] + this.rowH[r] + this.rowB[r] + (r < R - 1 ? this.gapY[r] : 0);
    }
    this.bounds = { x0: 0, y0: 0, x1: innerW, y1: innerH };
    this.nodeRects = this.graph.nodes.map((n, i) => {
      const c = this.nodeCol[i];
      const r = this.nodeRow[i];
      const cx = this.X[c] + this.colW[c] / 2;
      const top = this.Y[r] + this.rowA[r] - this.anchor[i];
      return { x0: cx - n.width / 2, y0: top, x1: cx + n.width / 2, y1: top + n.height };
    });
    let mean = 0;
    for (const w of this.colW) mean += w / C;
    this.nodeSpace = new Space(METRICS.gap + mean);
    this.clutter = new Space(METRICS.gap + mean);
    this.lines = new Space(METRICS.gap + mean);
    this.nodeRects.forEach((r, i) => this.nodeSpace.add(r, i));
  }
  grow(r) {
    const b = this.bounds;
    b.x0 = Math.min(b.x0, r.x0);
    b.y0 = Math.min(b.y0, r.y0);
    b.x1 = Math.max(b.x1, r.x1);
    b.y1 = Math.max(b.y1, r.y1);
  }
  groupRect(g) {
    const { X, Y, c0, c1, r0, r1 } = this;
    return {
      x0: X[c0[g]] - this.insL[g],
      y0: Y[r0[g]] - this.insT[g],
      x1: X[c1[g]] + this.colW[c1[g]] + this.insR[g],
      y1: Y[r1[g]] + this.rowH[r1[g]] + this.insB[g]
    };
  }
  // An end on a node meets its side: `left`/`right` on the anchor line, `top`/`bottom` at the
  // middle. An end on a group, or with `border` set, meets the group's border instead.
  port(end, side, border) {
    const dx = DX[side];
    const dy = DY[side];
    let g = border ? this.nodeParent[end] : -1;
    if (end >= this.N) g = end - this.N;
    const r = g >= 0 ? this.groupRect(g) : this.nodeRects[end];
    const midY = end >= this.N ? (r.y0 + r.y1) / 2 : this.nodeRects[end].y0 + this.anchor[end];
    const node = end < this.N ? this.nodeRects[end] : r;
    const midX = (node.x0 + node.x1) / 2;
    return {
      x: pick(dx, r.x0, midX, r.x1),
      y: pick(dy, r.y0, midY, r.y1),
      dx,
      dy,
      ...r
    };
  }
  /**
   * Edge `k`'s route from `s` to `e`, simplified. A route with two or more bends has each run
   * that would cross a node other than the edge's ends moved off it (#767, D720). Then a route
   * that crosses such a node or runs along an edge routed before it is moved apart, when the
   * moved route is clear of both (D721): one with at most one bend keeps v12's look otherwise
   * (D507), and a straight one is only ever offset, so it stays straight.
   */
  routePoints(k, s, e) {
    const [onNode, either] = this.blockers(k, s, e);
    const routed = simplify(route(s, e));
    const kept2 = routed.length >= 8 ? cleared(routed, onNode, true) : routed;
    if (isClear(kept2, either)) return kept2;
    const apart = cleared(kept2, either, false);
    if (apart === kept2) return kept2;
    const out = this.folded(k, apart, [s, e], either);
    return routed.length > 4 || out.length === 4 ? out : kept2;
  }
  /**
   * What blocks a run of edge `k` from `s` to `e`: a node other than its ends; and that, or a run
   * of an edge routed before it that runs along it, unless that edge shares exactly one end with
   * this one (a bundle from that port). Ends as drawn: a route folded off a port (D721) no longer
   * leaves it, so a later edge from that port that ran along it would merge into it unseen.
   */
  blockers(k, s, e) {
    const a = this.endA[k];
    const b = this.endB[k];
    const at = (i, p) => {
      const q = this.paths[i];
      const n = q.length;
      return q[0] === p.x && q[1] === p.y || q[n - 2] === p.x && q[n - 1] === p.y;
    };
    const onNode = (r) => this.nodeSpace.hit(r, (i) => i === a || i === b);
    const onEdge = (r) => this.lines.hit(wider(r), (i, run) => at(i, s) !== at(i, e) || !alongside(run, r));
    return [onNode, (r) => onNode(r) ?? onEdge(r)];
  }
  /**
   * `p` with each end of edge `k` moved along its side to take the detour's first jog where the
   * jog lands on that side (D721), so the route leaves the side straight from there: an offset
   * rather than a detour. `p` when that is not clear, and for ends on like sides, which a fold
   * could join.
   */
  folded(k, p, [s, e], blocked) {
    if (s.dx === e.dx && s.dy === e.dy) return p;
    const q = [...p];
    const border = this.graph.edges[k].border;
    foldJog(q, this.face(this.endA[k], s, border?.source), false);
    foldJog(q, this.face(this.endB[k], e, border?.target), true);
    const out = simplify(q);
    return isClear(out, blocked) ? out : p;
  }
  /**
   * Port `p` of `end`, bounded to where an end may fold along it: a group's whole border, but on
   * a node only the square about where its ends meet (`anchorY` above and below the anchor line,
   * as wide, D501). A service's box holds its label below the icon, and an end on the label or
   * in the air beside the icon would meet nothing.
   */
  face(end, p, border) {
    if (end >= this.N || border) return p;
    const a = this.anchor[end];
    const mid = (p.x0 + p.x1) / 2;
    const [x0, x1] = [Math.max(p.x0, mid - a), Math.min(p.x1, mid + a)];
    return { ...p, x0, x1, y1: Math.min(p.y1, p.y0 + 2 * a) };
  }
  routeEdge(k) {
    const edge = this.graph.edges[k];
    const s = this.port(this.endA[k], this.sideA[k], edge.border?.source);
    const e = this.port(this.endB[k], this.sideB[k], edge.border?.target);
    if (s.dx === -e.dx && s.dy === -e.dy) {
      if (this.endA[k] >= this.N && this.endB[k] < this.N) inLine(s, e);
      else if (this.endB[k] >= this.N && this.endA[k] < this.N) inLine(e, s);
    }
    if (s.x === e.x && s.y === e.y && s.dx === e.dx) {
      if (s.dx !== 0) {
        s.y = Math.max(s.y0, s.y - METRICS.loopPart);
        e.y = Math.min(e.y1, e.y + METRICS.loopPart);
      } else {
        s.x = Math.max(s.x0, s.x - METRICS.loopPart);
        e.x = Math.min(e.x1, e.x + METRICS.loopPart);
      }
    }
    const points = this.routePoints(k, s, e);
    if (points.length < 4) points.push(e.x, e.y);
    const m = METRICS.routeMargin;
    for (let i = 0; i < points.length; i += 2) {
      const x = points[i];
      const y = points[i + 1];
      this.grow({ x0: x - m, y0: y - m, x1: x + m, y1: y + m });
    }
    const placed = {
      points: toRoute(points),
      ports: { source: SIDES[this.sideA[k]], target: SIDES[this.sideB[k]] }
    };
    this.addLines(k, edge, points);
    const label = this.placeLabel(edge, points, [s, e]);
    if (label) placed.label = label;
    return placed;
  }
  /**
   * Records an edge's runs (owned by it) and its markers, for end labels and later routes to keep
   * clear of.
   */
  addLines(k, edge, points) {
    this.paths[k] = points;
    for (let i = 0; i + 3 < points.length; i += 2) {
      const [x0, x1] = [points[i], points[i + 2]].sort((p, q) => p - q);
      const [y0, y1] = [points[i + 1], points[i + 3]].sort((p, q) => p - q);
      this.lines.add({ x0, y0, x1, y1 }, k);
    }
    const n = points.length;
    const ends = [
      [edge.startMarker, 0, 2],
      [edge.endMarker, n - 2, n - 4]
    ];
    for (const [marker, at, to] of ends) {
      if (!marker) continue;
      const px = points[at];
      const py = points[at + 1];
      const len = Math.hypot(points[to] - px, points[to + 1] - py) || 1;
      const ux = (points[to] - px) / len;
      const uy = (points[to + 1] - py) / len;
      const cx = px + ux * marker.length / 2;
      const cy = py + uy * marker.length / 2;
      const w = Math.abs(ux) * marker.length + Math.abs(uy) * marker.width;
      const h = Math.abs(uy) * marker.length + Math.abs(ux) * marker.width;
      this.clutter.add({ x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 });
    }
  }
  /** The longest run, and the longest flat one; records the upright runs for group titles. */
  longestRuns(points) {
    let best = -1;
    let bestLength = -1;
    let flat = -1;
    let flatLength = -1;
    for (let i = 0; i + 3 < points.length; i += 2) {
      const horizontal = Math.abs(points[i + 1] - points[i + 3]) < 0.01;
      const length = Math.abs(points[i] - points[i + 2]) + Math.abs(points[i + 1] - points[i + 3]);
      if (!horizontal) {
        const lo = Math.min(points[i + 1], points[i + 3]);
        this.runs.push(points[i], lo, Math.max(points[i + 1], points[i + 3]));
      }
      if (length > bestLength) {
        best = i;
        bestLength = length;
      }
      if (horizontal && length > flatLength) {
        flat = i;
        flatLength = length;
      }
    }
    return { best, flat, flatLength };
  }
  placeLabel(edge, points, ends) {
    const runs = this.longestRuns(points);
    const label = edge.label;
    if (!label) return void 0;
    const at = runs.flatLength >= label.width + METRICS.labelPad ? runs.flat : runs.best;
    let x = (points[at] + points[at + 2]) / 2;
    let y = (points[at + 1] + points[at + 3]) / 2;
    const w = label.width + METRICS.labelPad;
    const h = label.height;
    const upright = Math.abs(points[at] - points[at + 2]) < 0.01;
    for (const p of ends) {
      if (!rectHits(p, { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 })) continue;
      if (upright) {
        x = x >= (p.x0 + p.x1) / 2 ? p.x1 + w / 2 + METRICS.labelClear : p.x0 - w / 2 - METRICS.labelClear;
      } else {
        y = y >= (p.y0 + p.y1) / 2 ? p.y1 + h / 2 + METRICS.labelClear : p.y0 - h / 2 - METRICS.labelClear;
      }
    }
    const spot = clearSpot(points, { x, y }, { w, h }, upright, this.nodeSpace);
    const r = { x0: spot.x - w / 2, y0: spot.y - h / 2, x1: spot.x + w / 2, y1: spot.y + h / 2 };
    this.grow(r);
    this.clutter.add(r);
    return spot;
  }
  // End labels (D102, a class multiplicity): beside the route's first or last run, outside the
  // box, on the first side of the line where they clear every node and label placed so far.
  endLabel(k, placed, atStart) {
    const edge = this.graph.edges[k];
    const size = atStart ? edge.startLabel : edge.endLabel;
    if (!size) return void 0;
    const pts = placed.points;
    const p = atStart ? pts[0] : pts[pts.length - 1];
    const q = atStart ? pts[1] : pts[pts.length - 2];
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    const ux = (q.x - p.x) / len;
    const uy = (q.y - p.y) / len;
    const marker = atStart ? edge.startMarker : edge.endMarker;
    const along = (Math.abs(ux) * size.width + Math.abs(uy) * size.height) / 2 + METRICS.endLabelGap;
    const across = (Math.abs(uy) * size.width + Math.abs(ux) * size.height) / 2 + METRICS.endLabelGap;
    const base = along + (marker?.length ?? 0);
    const tries = Math.min(END_LABEL_TRIES, 2 * (this.N + this.E + 1));
    const spot = (step) => {
      const sign = step % 2 === 0 ? 1 : -1;
      const off = across + (marker?.width ?? 0) / 2 + Math.floor(step / 2) * (2 * across);
      const cx = p.x + ux * base - uy * off * sign;
      const cy = p.y + uy * base + ux * off * sign;
      const { width: w, height: h } = size;
      return { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
    };
    const free = (r2) => !this.nodeSpace.hit(r2) && !this.clutter.hit(r2);
    let r;
    for (let step = 0; step < tries && !r; step++) {
      const at = spot(step);
      if (free(at) && !this.lines.hit(at, k)) r = at;
    }
    for (let step = 0; step < tries && !r; step++) {
      const at = spot(step);
      if (free(at)) r = at;
    }
    r ??= spot(tries - 1);
    this.grow(r);
    this.clutter.add(r);
    return { x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2 };
  }
  /**
   * A group's box and its title's centre: at the left, or after the edges that come down there.
   * A `titlePosition` moves it: to the bottom, and to the middle or the right as written.
   */
  groupBox(g) {
    const r = this.groupRect(g);
    const { x0: x, y0: y } = r;
    const w = r.x1 - r.x0;
    const headW = this.headW[g];
    const group = this.groups[g];
    const low = titleLow(group);
    const side = group.titlePosition ? titleAlign(group) : -1;
    const depth = this.headH[g] + METRICS.titleGap;
    const [lo, hi] = low ? [r.y1 - depth, r.y1] : [y, y + depth];
    const crossings = [];
    for (let i = 0; i < this.runs.length; i += 3) {
      const [rx, from, to] = [this.runs[i], this.runs[i + 1], this.runs[i + 2]];
      if (from < hi && to > lo && rx > x && rx < x + w) crossings.push(rx);
    }
    crossings.sort((a, b) => a - b);
    crossings.push(x + w - METRICS.titleRight);
    let start = x + METRICS.titleLeft;
    for (const crossing of crossings) {
      if (crossing - METRICS.titleClear - start >= headW) break;
      start = Math.max(start, crossing + METRICS.titleClear);
    }
    if (start + headW > x + w - METRICS.titleRight) start = x + METRICS.titleLeft;
    if (side === 0) start = x + (w - headW) / 2;
    if (side > 0) start = x + w - METRICS.titleLeft - headW;
    this.grow(r);
    const drop = METRICS.titleTop + this.headH[g] / 2;
    return [r, { x: start + headW / 2, y: low ? r.y1 - drop : y + drop }];
  }
  model() {
    const edges = /* @__PURE__ */ new Map();
    for (let k = 0; k < this.E; k++) edges.set(this.graph.edges[k].id, this.routeEdge(k));
    for (let k = 0; k < this.E; k++) {
      const placed = edges.get(this.graph.edges[k].id);
      const start = this.endLabel(k, placed, true);
      const end = this.endLabel(k, placed, false);
      if (start) placed.startLabel = start;
      if (end) placed.endLabel = end;
    }
    const boxes = /* @__PURE__ */ new Map();
    for (let g = 0; g < this.G; g++) boxes.set(this.groups[g].id, this.groupBox(g));
    const pad = this.graph.diagramPadding ?? 0;
    const ox = pad - this.bounds.x0;
    const oy = pad - this.bounds.y0;
    const centre = (r) => ({ x: (r.x0 + r.x1) / 2 + ox, y: (r.y0 + r.y1) / 2 + oy });
    const groups = /* @__PURE__ */ new Map();
    for (const group of this.graph.groups) {
      const [r, title] = boxes.get(group.id);
      const size = { width: r.x1 - r.x0, height: r.y1 - r.y0 };
      groups.set(group.id, { ...centre(r), ...size, title: { x: title.x + ox, y: title.y + oy } });
    }
    for (const e of edges.values()) {
      for (const p of [...e.points, e.label, e.startLabel, e.endLabel]) {
        if (!p) continue;
        p.x += ox;
        p.y += oy;
      }
    }
    return {
      width: this.bounds.x1 - this.bounds.x0 + 2 * pad,
      height: this.bounds.y1 - this.bounds.y0 + 2 * pad,
      nodes: new Map(
        this.graph.nodes.map((n, i) => [
          n.id,
          { ...centre(this.nodeRects[i]), width: n.width, height: n.height }
        ])
      ),
      edges,
      groups,
      direction: this.graph.direction
    };
  }
};
function layoutCompass(graph) {
  check(graph);
  const pixels = new Pixels(graph);
  pixels.sizeCells();
  pixels.groupCells();
  pixels.labelGaps();
  pixels.insetGroups();
  pixels.position();
  return pixels.model();
}

// core/src/layout/compass/index.ts
var layout = (graph) => layoutCompass(graph);
var compass = Object.assign(layout, { placeOnGrid });

export {
  compass
};
