import {
  LimitError
} from "./chunk-MY6BSTRB.mjs";

// core/src/ascii/glyphs.ts
var stroke = (glyphs) => {
  const [h, v, tl, tr, bl, br] = [...glyphs];
  return { h, v, tl, tr, bl, br };
};
var sides = (glyphs) => {
  const [up, down, left, right] = [...glyphs];
  return { up, down, left, right };
};
var unicode = {
  name: "unicode",
  solid: stroke("\u2500\u2502\u250C\u2510\u2514\u2518"),
  dotted: stroke("\u2504\u2506\u250C\u2510\u2514\u2518"),
  thick: stroke("\u2501\u2503\u250F\u2513\u2517\u251B"),
  rounded: stroke("\u2500\u2502\u256D\u256E\u2570\u256F"),
  double: stroke("\u2550\u2551\u2554\u2557\u255A\u255D"),
  tee: sides("\u2534\u252C\u2524\u251C"),
  head: sides("\u25B2\u25BC\u25C4\u25BA"),
  circle: "\u25CF",
  cross: "\u2715",
  cardinality: { bar: { h: "|", v: "\u256A" }, ring: "o", many: sides("V\u039B}{"), parent: "\u25C7" }
};
var ascii = {
  name: "ascii",
  solid: stroke("-|++++"),
  dotted: stroke(".:++++"),
  thick: stroke("=I++++"),
  rounded: stroke("-|++++"),
  double: stroke("=I++++"),
  tee: sides("++++"),
  head: sides("^v<>"),
  circle: "o",
  cross: "x",
  cardinality: { bar: { h: "|", v: "=" }, ring: "o", many: sides("v^}{"), parent: "*" }
};
var BOX = " \u2574\u2578 \u2577\u2510\u2511\u2555\u257B\u2512\u2513  \u2556 \u2557\u2576\u2500\u257E \u250C\u252C\u252D \u250E\u2530\u2531 \u2553\u2565  \u257A\u257C\u2501 \u250D\u252E\u252F \u250F\u2532\u2533        \u2550\u2552  \u2564    \u2554  \u2566\u2575\u2518\u2519\u255B\u2502\u2524\u2525\u2561\u257D\u2527\u252A     \u2514\u2534\u2535 \u251C\u253C\u253D \u251F\u2541\u2545     \u2515\u2536\u2537 \u251D\u253E\u253F \u2522\u2546\u2548     \u2558  \u2567\u255E  \u256A        \u2579\u251A\u251B \u257F\u2526\u2529 \u2503\u2528\u252B     \u2516\u2538\u2539 \u251E\u2540\u2543 \u2520\u2542\u2549     \u2517\u253A\u253B \u2521\u2544\u2547 \u2523\u254A\u254B                      \u255C \u255D        \u2551\u2562 \u2563\u2559\u2568          \u255F\u256B                  \u255A  \u2569        \u2560  \u256C";
var H1 = 17;
var V1 = 68;
var ARMS = /* @__PURE__ */ new Map();
for (let code = 1; code < 256; code++) {
  const glyph = BOX[code];
  if (glyph !== " ") ARMS.set(glyph, code);
}
for (const [glyphs, code] of [
  ["\u256D", 20],
  ["\u256E", 5],
  ["\u2570", 80],
  ["\u256F", 65],
  ["\u2504\u2508\u254C", H1],
  ["\u2505\u2509\u254D", H1 * 2],
  ["\u2506\u250A\u254E", V1],
  ["\u2507\u250B\u254F", V1 * 2]
]) {
  for (const glyph of glyphs) ARMS.set(glyph, code);
}
var ASCII_ARMS = /* @__PURE__ */ new Map([
  ["-", H1],
  [".", H1],
  ["=", H1 * 2],
  ["|", V1],
  [":", V1],
  ["I", V1 * 2],
  ["+", 85]
]);
var armOf = (d, weight) => weight << 6 - 2 * d;
var SIDE = ["up", "right", "down", "left"];
var sideOf = (glyphs, d) => glyphs[SIDE[d]];
function glyphFor(arms, set) {
  if (set.name === "unicode") {
    const glyph = BOX[arms];
    return glyph === " " ? void 0 : glyph;
  }
  const vertical = arms & 204 ? 1 : 0;
  const horizontal = arms & 51 ? 1 : 0;
  if (vertical && horizontal) return "+";
  const heavy = arms & 170;
  if (horizontal) return heavy ? "=" : "-";
  if (vertical) return heavy ? "I" : "|";
  return void 0;
}
function junction(a, b) {
  if (a === b) return a;
  const set = ASCII_ARMS.has(a) || ASCII_ARMS.has(b) ? ascii : unicode;
  const arms = set === ascii ? ASCII_ARMS : ARMS;
  const x = arms.get(a);
  const y = arms.get(b);
  if (x === void 0 || y === void 0) return b;
  let merged = 0;
  for (let shift = 0; shift < 8; shift += 2) {
    merged |= Math.max(x >> shift & 3, y >> shift & 3) << shift;
  }
  return glyphFor(merged, set) ?? b;
}

// core/src/ascii/ownership.ts
var CanvasOwnership = class {
  constructor(emit) {
    this.emit = emit;
  }
  defaultOwner = { role: "border" };
  owner = this.defaultOwner;
  label;
  spans = [];
  mark(x, y, width, owner = this.owner) {
    this.spans.push([x, y, width, owner]);
  }
  finish(left, top, title, titleMarked = false) {
    for (const [x, y, width, owner] of this.spans) {
      if (y >= top && (width === 0 ? x >= left : x + width > left))
        this.emit(x - left, y - top + title.length, width, owner);
    }
    if (titleMarked) return;
    for (let y = 0; y < title.length; y++) this.emit(0, y, Infinity, { role: "label" });
  }
};

// core/src/ascii/canvas.ts
var CONTINUATION = "";
var UNOWNED = Object.freeze({});
var cellIndex = (n) => Number.isSafeInteger(n) && n >= 0;
function checkCellWork(work, max) {
  if (work > max || work < 0 || !Number.isSafeInteger(work))
    throw new LimitError(
      "maxLayoutWork",
      max,
      work,
      work > max ? `Text rendering needs ${work} cells or route steps, over the work limit of ${max}.` : `Text rendering work must be a non-negative safe integer. Received ${work}.`
    );
}
var CellBudget = class {
  constructor(max) {
    this.max = max;
  }
  used = 0;
  reserve(cells) {
    checkCellWork(cells, this.max);
    const next = this.used + cells;
    checkCellWork(next, this.max);
    this.used = next;
  }
};
var Canvas = class {
  constructor(columns = 0, rows = 0, styleCells, maxWork = Infinity) {
    this.maxWork = maxWork;
    if (styleCells) this.ownership = new CanvasOwnership(styleCells);
    this.grow(columns, rows);
  }
  grid = [];
  width = 0;
  ownership;
  get columns() {
    return this.width;
  }
  get rows() {
    return this.grid.length;
  }
  /** The grapheme at a cell: a space when empty or outside, `''` in a continuation cell. */
  get(x, y) {
    return cellIndex(x) && cellIndex(y) ? this.grid.at(y)?.at(x) ?? " " : " ";
  }
  /**
   * Writes one grapheme `width` cells wide, growing the canvas to fit. A wide grapheme
   * partly overwritten is blanked rather than left torn. Cells left of or above the
   * origin are dropped.
   */
  set(x, y, grapheme, width = 1, owner) {
    if (!cellIndex(x) || !cellIndex(y)) return;
    this.grow(x + Math.max(width, 1), y + 1);
    const row = this.grid.at(y);
    let head = x;
    while (head > 0 && row[head] === CONTINUATION) head--;
    row.fill(" ", head, x);
    if (head < x) this.ownership?.mark(head, y, x - head, {});
    this.ownership?.mark(x, y, Math.max(width, 1), owner);
    row[x] = grapheme;
    if (width > 1) row.fill(CONTINUATION, x + 1, x + width);
    const end = x + Math.max(width, 1);
    let tail = end;
    while (row[tail] === CONTINUATION) row[tail++] = " ";
    if (tail > end) this.ownership?.mark(end, y, tail - end, {});
  }
  /** Erases the grapheme and any style it owned at this cell. */
  clear(x, y) {
    this.set(x, y, " ", 1, UNOWNED);
  }
  /** Draws a line glyph, merging it with the one already there (`junction`). */
  draw(x, y, glyph) {
    this.set(x, y, junction(this.get(x, y), glyph));
  }
  /** Rows joined with `\n`, trailing spaces trimmed from each. */
  toString() {
    return this.grid.map((row) => {
      let end = row.length;
      while (end > 0 && (row[end - 1] === " " || row[end - 1] === "")) end--;
      return row.slice(0, end).join("");
    }).join("\n");
  }
  grow(columns, rows) {
    if (columns <= this.width && rows <= this.grid.length) return;
    const cells = Math.max(1, columns, this.width) * Math.max(rows, this.grid.length);
    if (typeof this.maxWork === "number") checkCellWork(cells, this.maxWork);
    else this.maxWork.reserve(cells - Math.max(1, this.width) * this.grid.length);
    if (columns > this.width) {
      for (const row of this.grid) while (row.length < columns) row.push(" ");
      this.width = columns;
    }
    while (this.grid.length < rows) this.grid.push(Array(this.width).fill(" "));
  }
};

// core/src/ascii/directions.ts
var UP = 0;
var RIGHT = 1;
var DOWN = 2;
var LEFT = 3;
var DX = [0, 1, 0, -1];
var DY = [-1, 0, 1, 0];
var INTO = {
  top: DOWN,
  right: LEFT,
  bottom: UP,
  left: RIGHT
};
var opposite = (d) => (d + 2) % 4;

// core/src/ascii/measurer.ts
var ZERO = /^[\p{M}\p{Cc}\p{Cf}]+$/u;
var EMOJI = /\p{Emoji_Presentation}|\p{Regional_Indicator}|️/u;
var WIDE = /^[ᄀ-ᅟ〈〉⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏ꥠ-꥿가-힣豈-﫿︐-︙︰-﹯＀-｠￠-￦\u{16FE0}-\u{16FE4}\u{17000}-\u{18CFF}\u{1B000}-\u{1B2FF}\u{1F200}-\u{1F2FF}\u{20000}-\u{3FFFD}]/u;
var segmenter;
function graphemeWidth(cluster) {
  if (ZERO.test(cluster)) return 0;
  return EMOJI.test(cluster) || WIDE.test(cluster) ? 2 : 1;
}
var SIMPLE = /^[\x20-\x7e─-╿…]*$/;
function graphemes(text) {
  if (SIMPLE.test(text)) return Array.from(text, (c) => ({ text: c, width: 1 }));
  segmenter ??= new Intl.Segmenter("en", { granularity: "grapheme" });
  const out = [];
  for (const { segment } of segmenter.segment(text)) {
    out.push({ text: segment, width: graphemeWidth(segment) });
  }
  return out;
}
function cellWidth(text) {
  let width = 0;
  for (const g of graphemes(text)) width += g.width;
  return width;
}
var METRICS = { ascent: 1, descent: 0, lineHeight: 1 };
var cellMeasurer = {
  id: "cell",
  width: (text) => cellWidth(text),
  metrics: () => METRICS
};

// core/src/ascii/draw.ts
function drawText(canvas, x, y, text) {
  const owners = canvas.ownership;
  const previous = owners?.owner;
  if (owners && (owners.label || previous === owners.defaultOwner))
    owners.owner = owners.label ?? { role: "label" };
  let end = x;
  text.split(/\r?\n/).forEach((line, row) => {
    let col = x;
    let last;
    for (const g of graphemes(line)) {
      if (g.width === 0) {
        if (last) canvas.set(last.col, y + row, last.text += g.text, last.width);
        continue;
      }
      canvas.set(col, y + row, g.text, g.width);
      last = { col, text: g.text, width: g.width };
      col += g.width;
    }
    end = Math.max(end, col);
  });
  if (owners && previous) owners.owner = previous;
  return end;
}
function drawFrame(canvas, stroke2, rect2) {
  const { x, y } = rect2;
  const right = x + rect2.width - 1;
  const bottom = y + rect2.height - 1;
  for (let i = x + 1; i < right; i++) {
    canvas.draw(i, y, stroke2.h);
    canvas.draw(i, bottom, stroke2.h);
  }
  for (let j = y + 1; j < bottom; j++) {
    canvas.draw(x, j, stroke2.v);
    canvas.draw(right, j, stroke2.v);
  }
  canvas.draw(x, y, stroke2.tl);
  canvas.draw(right, y, stroke2.tr);
  canvas.draw(x, bottom, stroke2.bl);
  canvas.draw(right, bottom, stroke2.br);
}
function drawBox(canvas, glyphs, rect2, options = {}) {
  const { x, y, width, height } = rect2;
  if (width < 2 || height < 2) return;
  const form = options.form ?? "square";
  const right = x + width - 1;
  const bottom = y + height - 1;
  const h = form === "caps" ? 3 : 1;
  const v = form === "double-side" ? 3 : 1;
  const hGlyph = glyphFor(h * 17, glyphs);
  const vGlyph = glyphFor(v * 68, glyphs);
  for (let i = x + 1; i < right; i++) {
    canvas.draw(i, y, hGlyph);
    canvas.draw(i, bottom, hGlyph);
  }
  for (let j = y + 1; j < bottom; j++) {
    canvas.draw(x, j, vGlyph);
    canvas.draw(right, j, vGlyph);
  }
  const round = form === "rounded" ? glyphs.rounded : void 0;
  canvas.draw(x, y, round?.tl ?? glyphFor(h * 16 + v * 4, glyphs));
  canvas.draw(right, y, round?.tr ?? glyphFor(h * 1 + v * 4, glyphs));
  canvas.draw(x, bottom, round?.bl ?? glyphFor(v * 64 + h * 16, glyphs));
  canvas.draw(right, bottom, round?.br ?? glyphFor(v * 64 + h * 1, glyphs));
  const { marks = {}, marker } = options;
  const midX = x + Math.floor((width - 1) / 2);
  const midY = y + Math.floor((height - 1) / 2);
  if (marks.top) canvas.set(midX, y, marks.top);
  if (marks.bottom) canvas.set(midX, bottom, marks.bottom);
  if (marks.left) canvas.set(x, midY, marks.left);
  if (marks.right) canvas.set(right, midY, marks.right);
  if (marker && width > 2) canvas.set(x + 1, y, marker);
}

// core/src/ascii/heap.ts
var Heap = class {
  constructor(ties = "pushed") {
    this.ties = ties;
  }
  keys = [];
  order = [];
  items = [];
  count = 0;
  get size() {
    return this.items.length;
  }
  push(key, item) {
    const ties = this.ties;
    const second = ties === "item" ? item : 0;
    this.keys.push(key);
    this.order.push(ties === "pushed" ? this.count++ : second);
    this.items.push(item);
    let i = this.items.length - 1;
    while (i > 0) {
      const p = i - 1 >> 1;
      if (!this.less(i, p)) break;
      this.swap(i, p);
      i = p;
    }
  }
  /** Takes the item of the least key out. The heap must not be empty. */
  pop() {
    const top = this.items[0];
    const last = this.items.length - 1;
    this.swap(0, last);
    this.keys.pop();
    this.order.pop();
    this.items.pop();
    let i = 0;
    for (; ; ) {
      const l = 2 * i + 1;
      const r = l + 1;
      let m = i;
      if (l < this.items.length && this.less(l, m)) m = l;
      if (r < this.items.length && this.less(r, m)) m = r;
      if (m === i) break;
      this.swap(i, m);
      i = m;
    }
    return top;
  }
  less(a, b) {
    const ka = this.keys[a];
    const kb = this.keys[b];
    return ka < kb || ka === kb && this.order[a] < this.order[b];
  }
  swap(a, b) {
    const { keys, order, items } = this;
    const k = keys[a];
    keys[a] = keys[b];
    keys[b] = k;
    const o = order[a];
    order[a] = order[b];
    order[b] = o;
    const t = items[a];
    items[a] = items[b];
    items[b] = t;
  }
};

// core/src/ascii/snap.ts
var QUANTUM = 1e4;
var cell = (v, grid) => Math.round(Math.round(v / grid * QUANTUM) / QUANTUM);
function snapRoute(points, grid = 1) {
  const out = [];
  const push = (p) => {
    for (; ; ) {
      const last2 = out[out.length - 1];
      const before = out[out.length - 2];
      if (!last2 || !before) break;
      if (before.x === last2.x !== (last2.x === p.x) || before.y === last2.y !== (last2.y === p.y))
        break;
      out.pop();
    }
    const last = out[out.length - 1];
    if (last && last.x === p.x && last.y === p.y) return;
    out.push(p);
  };
  for (const p of points) {
    const next = { x: cell(p.x, grid), y: cell(p.y, grid) };
    const last = out[out.length - 1];
    if (last && last.x !== next.x && last.y !== next.y)
      push(p.axis === "v" ? { x: next.x, y: last.y } : { x: last.x, y: next.y });
    push(next);
  }
  return out;
}

// core/src/ascii/repair.ts
var VERTICAL = 1 << UP | 1 << DOWN;
var HORIZONTAL = 1 << LEFT | 1 << RIGHT;
var END = 15;
var DEFAULT_WINDOWS = [4, 16, 64];
var DEFAULT_MAX_SEARCH = 4e5;
var DEFAULT_MAX_EXPANDED = 1e6;
var straight = (arms) => arms === VERTICAL || arms === HORIZONTAL;
function rect(b, grid) {
  return {
    left: Math.round((b.x - b.width / 2) / grid + 0.5),
    top: Math.round((b.y - b.height / 2) / grid + 0.5),
    right: Math.round((b.x + b.width / 2) / grid - 0.5),
    bottom: Math.round((b.y + b.height / 2) / grid - 0.5)
  };
}
var Field = class {
  constructor(graph, model, grid) {
    this.graph = graph;
    this.model = model;
    this.grid = grid;
    this.width = Math.round(model.width / grid);
    this.height = Math.round(model.height / grid);
    this.box = new Int32Array(this.width * this.height);
    this.nodeIds = [...model.nodes.keys()];
    for (const n of graph.nodes) if (n.parent) this.parent.set(n.id, n.parent);
    for (const g of graph.groups) if (g.parent) this.parent.set(g.id, g.parent);
    [...model.nodes.values()].forEach(
      (b, k) => this.fill(rect(b, grid), (i) => this.box[i] = k + 1)
    );
    for (const g of graph.groups) this.addGroup(g.id, g.title);
    for (const e of graph.edges) {
      const placed = model.edges.get(e.id);
      if (e.label && placed?.label)
        this.fill(rect({ ...placed.label, ...e.label }, grid), (i) => this.addLabel(i, e.id));
    }
  }
  width;
  height;
  /** Node index + 1 per cell, 0 where there is no box (review 6: no scan per probe). */
  box;
  nodeIds;
  /** Every label and title over a cell: overlaps keep all their owners (review 5). */
  labels = /* @__PURE__ */ new Map();
  frames = /* @__PURE__ */ new Map();
  owners = /* @__PURE__ */ new Map();
  parent = /* @__PURE__ */ new Map();
  edgeIds = [];
  inPage(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }
  index(x, y) {
    return y * this.width + x;
  }
  /** Whether `id` (a node or group) lies inside group `group`. */
  inside(id, group) {
    for (let p = this.parent.get(id); p !== void 0; p = this.parent.get(p))
      if (p === group) return true;
    return false;
  }
  /** Marks the cells of an edge (an end reserves its cell whole). */
  occupy(edge, cell2, arms) {
    this.edgeIds[edge.index] = edge.id;
    const list = this.owners.get(cell2);
    if (list) list.push({ edge: edge.index, arms });
    else this.owners.set(cell2, [{ edge: edge.index, arms }]);
  }
  /** What `edge` runs into when it uses cell (x, y) with `arms`, if anything. */
  check(edge, x, y, arms) {
    if (!this.inPage(x, y)) return ["box", ""];
    const i = this.index(x, y);
    const box = this.box[i];
    if (box) return ["box", this.nodeIds[box - 1]];
    const label = this.labels.get(i)?.find((owner) => owner !== edge.id);
    if (label !== void 0) return ["label", label];
    for (const f of this.frames.get(i) ?? []) {
      if ((f.group === edge.source || f.group === edge.target) && edge.ends.has(i)) continue;
      const crosses = this.inside(edge.source, f.group) !== this.inside(edge.target, f.group);
      if (!crosses || f.across === 0 || arms !== f.across) return ["frame", f.group];
    }
    let used = 0;
    let other = -1;
    for (const o of this.owners.get(i) ?? []) {
      if (o.edge === edge.index) continue;
      used |= o.arms;
      if (other < 0) other = o.edge;
    }
    if (used === 0) return void 0;
    const id = this.edgeIds[other] ?? "";
    if (used & arms) return ["shared", id];
    return straight(used) && straight(arms) ? void 0 : ["corner", id];
  }
  addLabel(cell2, owner) {
    const list = this.labels.get(cell2);
    if (!list) this.labels.set(cell2, [owner]);
    else if (!list.includes(owner)) list.push(owner);
  }
  fill(r, f) {
    for (let y = Math.max(r.top, 0); y <= Math.min(r.bottom, this.height - 1); y++)
      for (let x = Math.max(r.left, 0); x <= Math.min(r.right, this.width - 1); x++)
        f(this.index(x, y));
  }
  addGroup(id, title) {
    const g = this.model.groups.get(id);
    if (!g) return;
    const r = rect(g, this.grid);
    const frame = (x, y, across) => {
      if (!this.inPage(x, y)) return;
      const i = this.index(x, y);
      const list = this.frames.get(i);
      if (list) list.push({ group: id, across });
      else this.frames.set(i, [{ group: id, across }]);
    };
    for (let x = r.left; x <= r.right; x++) {
      const corner = x === r.left || x === r.right;
      frame(x, r.top, corner ? 0 : VERTICAL);
      if (r.bottom !== r.top) frame(x, r.bottom, corner ? 0 : VERTICAL);
    }
    for (let y = r.top + 1; y < r.bottom; y++) {
      frame(r.left, y, HORIZONTAL);
      if (r.right !== r.left) frame(r.right, y, HORIZONTAL);
    }
    if (title && title.width > 0)
      this.fill(
        rect(
          { ...g.title, width: title.width, height: Math.max(title.height, this.grid) },
          this.grid
        ),
        (i) => this.addLabel(i, id)
      );
  }
};
function expand(field, bends) {
  const path = { cells: [], xs: [], ys: [] };
  const add = (x, y) => {
    path.cells.push(field.index(x, y));
    path.xs.push(x);
    path.ys.push(y);
  };
  bends.forEach((p, k) => {
    const q = bends[k - 1];
    if (!q) return add(p.x, p.y);
    const dx = Math.sign(p.x - q.x);
    const dy = Math.sign(p.y - q.y);
    if (dx !== 0 && dy !== 0)
      throw new RangeError(`route is not orthogonal: (${q.x}, ${q.y}) to (${p.x}, ${p.y})`);
    if (dx === 0 && dy === 0) return;
    for (let x = q.x + dx, y = q.y + dy; ; x += dx, y += dy) {
      add(x, y);
      if (x === p.x && y === p.y) break;
    }
  });
  return path;
}
function step(xs, ys, i) {
  const dx = xs[i + 1] - xs[i];
  const dy = ys[i + 1] - ys[i];
  if (dx > 0) return RIGHT;
  if (dx < 0) return LEFT;
  return dy > 0 ? DOWN : UP;
}
function armsAt(path, i, edge) {
  const last = path.cells.length - 1;
  const enter = i === 0 ? edge.srcArm : opposite(step(path.xs, path.ys, i - 1));
  const leave = i === last ? edge.tgtArm : step(path.xs, path.ys, i);
  return 1 << enter | 1 << leave;
}
function corners(path) {
  const out = [];
  const n = path.cells.length;
  for (let i = 0; i < n; i++) {
    if (i > 0 && i < n - 1 && step(path.xs, path.ys, i - 1) === step(path.xs, path.ys, i)) continue;
    out.push({ x: path.xs[i], y: path.ys[i] });
  }
  return out;
}
var Scratch = class {
  cost = new Float64Array(0);
  from = new Int32Array(0);
  stamp = new Uint32Array(0);
  searches = 0;
  /** Starts a search over `states` states; returns its number. */
  begin(states) {
    if (this.stamp.length < states) {
      this.cost = new Float64Array(states);
      this.from = new Int32Array(states);
      this.stamp = new Uint32Array(states);
      this.searches = 0;
    }
    return ++this.searches;
  }
};
function search({ field, edge, turnPenalty, maxSearch, maxExpanded, result, scratch }, s, inDir, { t, tOut, window, own }) {
  const ww = window.right - window.left + 1;
  const wh = window.bottom - window.top + 1;
  const states = ww * wh * 4;
  const goal = states;
  const run = scratch.begin(states + 1);
  const { cost, from, stamp } = scratch;
  const costOf = (i) => stamp[i] === run ? cost[i] : Infinity;
  const reach = (i, g, prev) => {
    stamp[i] = run;
    cost[i] = g;
    from[i] = prev;
  };
  const state = (x, y, d) => ((y - window.top) * ww + (x - window.left)) * 4 + d;
  const heap = new Heap();
  const h = (x, y) => Math.abs(x - t[0]) + Math.abs(y - t[1]);
  const start = state(s[0], s[1], inDir);
  reach(start, 0, -1);
  heap.push(h(s[0], s[1]), start);
  let expanded = 0;
  while (heap.size > 0) {
    const cur = heap.pop();
    if (cur === goal) break;
    if (++expanded > maxSearch || result.expanded >= maxExpanded) return void 0;
    result.expanded++;
    const d = cur % 4;
    const local = (cur - d) / 4;
    const x = local % ww + window.left;
    const y = Math.floor(local / ww) + window.top;
    const g = cost[cur];
    for (let d2 = 0; d2 < 4; d2++) {
      if (d2 === opposite(d)) continue;
      if (field.check(edge, x, y, 1 << opposite(d) | 1 << d2)) continue;
      const nx = x + DX[d2];
      const ny = y + DY[d2];
      if (nx < window.left || nx > window.right || ny < window.top || ny > window.bottom) continue;
      const g2 = g + 1 + (d2 === d ? 0 : turnPenalty);
      if (nx === t[0] && ny === t[1]) {
        if (d2 === opposite(tOut)) continue;
        if (field.check(edge, nx, ny, 1 << opposite(d2) | 1 << tOut)) continue;
        const total = g2 + (d2 === tOut ? 0 : turnPenalty);
        if (total < costOf(goal)) {
          reach(goal, total, cur);
          heap.push(total, goal);
        }
        continue;
      }
      if (own.has(field.index(nx, ny))) continue;
      const next = state(nx, ny, d2);
      if (g2 < costOf(next)) {
        reach(next, g2, cur);
        heap.push(g2 + h(nx, ny), next);
      }
    }
  }
  if (stamp[goal] !== run) return void 0;
  const out = [[t[0], t[1]]];
  for (let cur = from[goal]; cur !== start; cur = from[cur]) {
    const local = (cur - cur % 4) / 4;
    out.push([local % ww + window.left, Math.floor(local / ww) + window.top]);
  }
  return out.reverse();
}
function edgeInfos(graph, model) {
  const out = [];
  graph.edges.forEach((e, index) => {
    const placed = model.edges.get(e.id);
    if (!placed) return;
    out.push({
      id: e.id,
      index,
      source: e.source,
      target: e.target,
      srcArm: INTO[placed.ports.source],
      tgtArm: INTO[placed.ports.target],
      loop: e.source === e.target,
      ends: /* @__PURE__ */ new Set()
    });
  });
  return out;
}
function reserveEnds(field, edges, paths) {
  for (const e of edges) {
    const path = paths.get(e.id);
    const n = path.cells.length - 1;
    for (const i of n > 0 ? [0, n] : [0]) {
      if (!field.inPage(path.xs[i], path.ys[i])) continue;
      e.ends.add(path.cells[i]);
      field.occupy(e, path.cells[i], END);
    }
  }
}
function commit(field, edge, path) {
  const n = path.cells.length - 1;
  for (let i = 1; i < n; i++)
    if (field.inPage(path.xs[i], path.ys[i]))
      field.occupy(edge, path.cells[i], armsAt(path, i, edge));
}
function repairRoutes(graph, model, options = {}) {
  const grid = graph.grid ?? 1;
  const field = new Field(graph, model, grid);
  const edges = edgeInfos(graph, model);
  const paths = new Map(
    edges.map((e) => [e.id, expand(field, snapRoute(model.edges.get(e.id).points, grid))])
  );
  reserveEnds(field, edges, paths);
  const windows = options.windows ?? DEFAULT_WINDOWS;
  const result = { routes: /* @__PURE__ */ new Map(), repaired: [], unresolved: [], expanded: 0 };
  const scratch = new Scratch();
  for (const edge of edges) {
    const path = paths.get(edge.id);
    const ctx = {
      field,
      edge,
      turnPenalty: options.turnPenalty ?? 3,
      maxSearch: options.maxSearch ?? DEFAULT_MAX_SEARCH,
      maxExpanded: options.maxExpanded ?? DEFAULT_MAX_EXPANDED,
      result,
      scratch
    };
    const fixed = edge.loop ? path : repair(ctx, path, windows, result);
    if (fixed !== path) result.repaired.push(edge.id);
    else if (edge.loop) result.unresolved.push(...collisions(field, edge, path));
    commit(field, edge, fixed);
    result.routes.set(edge.id, corners(fixed));
  }
  return result;
}
function hitAt(field, edge, path, i, seen) {
  const cell2 = path.cells[i];
  const again = seen.has(cell2);
  seen.add(cell2);
  if (again) return ["shared", edge.id];
  return field.check(edge, path.xs[i], path.ys[i], armsAt(path, i, edge));
}
function collisions(field, edge, path) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (let i = 0; i < path.cells.length; i++) {
    const hit = hitAt(field, edge, path, i, seen);
    if (hit)
      out.push({
        edge: edge.id,
        kind: hit[0],
        cell: { x: path.xs[i], y: path.ys[i] },
        with: hit[1]
      });
  }
  return out;
}
function detour(ctx, path, out, { s, t, inDir, windows }) {
  const n = path.cells.length - 1;
  const sCell = [path.xs[s], path.ys[s]];
  for (const end of t === n ? [n] : [t, n]) {
    const tOut = end === n ? ctx.edge.tgtArm : step(path.xs, path.ys, end);
    let box = { left: sCell[0], top: sCell[1], right: sCell[0], bottom: sCell[1] };
    for (let i = s; i <= end; i++)
      box = {
        left: Math.min(box.left, path.xs[i]),
        top: Math.min(box.top, path.ys[i]),
        right: Math.max(box.right, path.xs[i]),
        bottom: Math.max(box.bottom, path.ys[i])
      };
    const own = /* @__PURE__ */ new Set([...out.cells, ...path.cells.slice(end + 1)]);
    for (const margin of windows) {
      const window = {
        left: Math.max(0, box.left - margin),
        top: Math.max(0, box.top - margin),
        right: Math.min(ctx.field.width - 1, box.right + margin),
        bottom: Math.min(ctx.field.height - 1, box.bottom + margin)
      };
      const cells = search(ctx, sCell, inDir, {
        t: [path.xs[end], path.ys[end]],
        tOut,
        window,
        own
      });
      if (cells) return { cells, end };
    }
  }
  return void 0;
}
function repair(ctx, path, windows, result) {
  const { field, edge } = ctx;
  const n = path.cells.length - 1;
  const seen = /* @__PURE__ */ new Set();
  const bad = path.cells.map((_, i) => hitAt(field, edge, path, i, seen));
  for (const i of [0, n]) {
    const hit = bad[i];
    if (hit)
      result.unresolved.push({
        edge: edge.id,
        kind: hit[0],
        cell: { x: path.xs[i], y: path.ys[i] },
        with: hit[1]
      });
  }
  if (!bad.some((b, i) => b && i > 0 && i < n)) return path;
  const out = { cells: [], xs: [], ys: [] };
  const add = (x, y) => {
    out.cells.push(field.index(x, y));
    out.xs.push(x);
    out.ys.push(y);
  };
  const copy = (from, to) => {
    for (let i = from; i <= to; i++) add(path.xs[i], path.ys[i]);
  };
  add(path.xs[0], path.ys[0]);
  let k = 0;
  let changed = false;
  for (; ; ) {
    let b = k + 1;
    while (b < n && !bad[b]) b++;
    if (b >= n) {
      copy(k + 1, n);
      break;
    }
    copy(k + 1, b - 1);
    const s = b - 1;
    let t = b + 1;
    while (t < n && bad[t]) t++;
    const m = out.cells.length - 1;
    const inDir = m === 0 ? opposite(edge.srcArm) : step(out.xs, out.ys, m - 1);
    const found = detour(ctx, path, out, { s, t, inDir, windows });
    if (found) t = found.end;
    if (found) {
      for (const [x, y] of found.cells) add(x, y);
      changed = true;
    } else {
      copy(b, t);
      for (let i = b; i < t; i++) {
        const hit = bad[i];
        if (hit)
          result.unresolved.push({
            edge: edge.id,
            kind: hit[0],
            cell: { x: path.xs[i], y: path.ys[i] },
            with: hit[1]
          });
      }
    }
    k = t;
    if (k >= n) break;
  }
  if (!changed) return path;
  for (const c of collisions(field, edge, out))
    if (c.kind === "shared" && c.with === edge.id) result.unresolved.push(c);
  return out;
}

// core/src/ascii/options.ts
function asciiOptions(config, explicit = {}) {
  const own = typeof config.ascii === "object" && config.ascii !== null ? config.ascii : {};
  const pick = (key) => explicit[key] ?? own[key];
  const width = pick("maxWidth");
  return {
    charset: pick("charset") === "ascii" ? "ascii" : "unicode",
    padding: pick("padding") === "roomy" ? "roomy" : "compact",
    maxWidth: typeof width === "number" && width >= 1 ? Math.floor(width) : void 0
  };
}
var authoredOption = Symbol("authored diagram option");
function withAuthoredDiagramOptions(config, wasSet) {
  return Object.freeze(Object.defineProperty(config, authoredOption, { value: wasSet }));
}
function hasAuthoredDiagramOption(config, key) {
  return config[authoredOption]?.(key) ?? false;
}

export {
  unicode,
  ascii,
  armOf,
  sideOf,
  glyphFor,
  junction,
  checkCellWork,
  CellBudget,
  Canvas,
  UP,
  RIGHT,
  DOWN,
  LEFT,
  DX,
  DY,
  INTO,
  opposite,
  graphemes,
  cellWidth,
  cellMeasurer,
  drawText,
  drawFrame,
  drawBox,
  Heap,
  snapRoute,
  repairRoutes,
  asciiOptions,
  withAuthoredDiagramOptions,
  hasAuthoredDiagramOption
};
