import {
  arrowSides,
  blockLabelSource,
  blockStyles,
  gridAdvance,
  gridPosition,
  isComposite
} from "./chunk-CUANVFVZ.mjs";
import {
  boxForm
} from "./chunk-CHQ5353G.mjs";
import {
  styleStatementIds
} from "./chunk-DVK6ADNA.mjs";
import "./chunk-ZC4EEVUX.mjs";
import "./chunk-XWDPGSGU.mjs";
import "./chunk-76BDWCFG.mjs";
import {
  asciiDropped,
  boxOwnership,
  cut,
  drawLineCells,
  losesEmphasis,
  ownerFor,
  partiallyStyled,
  runCellWidths,
  tee,
  trimmed
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DOWN,
  DX,
  DY,
  Heap,
  LEFT,
  RIGHT,
  UP,
  ascii,
  asciiOptions,
  cellMeasurer,
  cellWidth,
  drawBox,
  drawText,
  opposite,
  sideOf,
  unicode
} from "./chunk-WFDFES4D.mjs";
import {
  layoutLabel
} from "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-block/src/ascii/labels.ts
function ownLabel(canvas, at, lines, style) {
  const sink = canvas.ownership;
  if (!sink) return;
  sink.mark(at.x, at.y, at.width, ownerFor("label", style));
  let col = at.x;
  for (const runs of lines ?? []) {
    const raw = runs.map((r) => r.text).join("");
    const lead = cellWidth(raw) - cellWidth(raw.trimStart());
    const end = Math.min(at.x + at.width, col + cellWidth(raw.trim()));
    let start = col - lead;
    const widths = runCellWidths(runs, raw);
    for (const [i, run] of runs.entries()) {
      const right = start + widths[i];
      const left = Math.max(col, start);
      const width = Math.min(end, right) - left;
      if (width > 0) sink.mark(left, at.y, width, ownerFor("label", style, run.style));
      start = right;
    }
    col = end + 1;
    if (col >= at.x + at.width) break;
  }
}

// diagram-block/src/ascii/metrics.ts
var BLOCK_TEXT_METRICS = {
  spacing: {
    compact: { padX: 1, padY: 0, gapX: 4, gapY: 2, marginX: 2, marginY: 1 },
    roomy: { padX: 2, padY: 1, gapX: 6, gapY: 3, marginX: 3, marginY: 1 }
  },
  /** The widest a label is drawn, in cells (D438's 40); a longer one is cut with `…`. */
  labelCap: 40,
  /** The narrowest `ascii.maxWidth` may cut a label to, the mark included. */
  minLabel: 2,
  /** A composite's frame around its title: corner, rule and a blank either side. */
  titleFrame: 6,
  /**
   * Blank cells around the drawing that lines may go round it in: `around`, and `perEdge` more
   * per lane, a lane for each edge up to `edges` of them, past that the edges' square root
   * (`draw.ts` `margin`: each line round the outside takes a lane).
   */
  around: 2,
  perEdge: 2,
  edges: 10,
  /** Router costs on top of one a cell: a bend, crossing a frame, crossing another line. */
  turn: 3,
  frame: 2,
  cross: 2,
  /** A port's cost per cell off the middle of its side (well under one cell). */
  offMiddle: 0.01,
  /** Margins the search window grows by around an edge's two boxes; the last is everything. */
  windows: [4, 12, Infinity],
  /** The most states one search expands before it gives up. */
  maxSearch: 2e5,
  /** How far from its line an edge label is looked for when the line has no room for it. */
  labelReach: 10
};

// diagram-block/src/ascii/grid.ts
var FONT = { family: "", size: 1, weight: 400 };
function textLabel(item, options = {}) {
  if (item.label === "") return { lines: [], width: 0, emphasis: false };
  const source = blockLabelSource(item, options.labels);
  const m = layoutLabel(source.text, FONT, Infinity, cellMeasurer, {
    ...source,
    ...options.inline ? { inline: options.inline } : {}
  });
  const lines = m.lines.map(
    (runs) => runs.map((r) => r.text).join("").trim()
  );
  return {
    lines,
    ...options.styleOf && { runs: m.lines },
    width: Math.max(0, ...lines.map(cellWidth)),
    emphasis: losesEmphasis(m, Boolean(options.styleOf))
  };
}
var isSpace = (b) => b.type === "space";
function nodeOf(block, options) {
  const space = isSpace(block);
  return {
    block,
    frame: !space && isComposite(block),
    label: textLabel(space ? { label: "" } : block, options),
    span: space ? 1 : block.span,
    cells: space ? Math.max(0, block.cells ?? 1) : 1,
    children: [],
    w: 0,
    h: 0,
    box: 0
  };
}
function tree(blocks2, options) {
  const roots = blocks2.map((b) => nodeOf(b, options));
  const order = [];
  const stack = [...roots].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    order.push(node);
    for (const c of node.block.children) node.children.push(nodeOf(c, options));
    for (let i = node.children.length - 1; i >= 0; i--) stack.push(node.children[i]);
  }
  return { roots, order };
}
function positions(children, columns) {
  const at = [];
  let pos = 0;
  let widest = 0;
  for (const c of children) {
    at.push(gridPosition(columns, pos));
    if (isSpace(c.block)) {
      for (let k = 0; k < c.cells; k++) {
        widest = Math.max(widest, gridPosition(columns, pos).px + 1);
        pos = gridAdvance(columns, pos, 1);
      }
      continue;
    }
    widest = Math.max(widest, gridPosition(columns, pos).px + c.span);
    pos = gridAdvance(columns, pos, c.span);
  }
  return { at, widest };
}
function measure(node, s, cap) {
  if (isSpace(node.block)) return;
  const kids = node.children.length > 0;
  if (kids) node.grid = gridOf(node.children, node.block.columns ?? -1, s);
  const inside = node.grid ? inner(node.grid, s) : { w: 0, h: 0 };
  if (!node.frame) {
    const t = Math.max(1, Math.min(node.label.width, cap));
    node.box = Math.max(1, node.label.lines.length) + 2 * s.padY + 2;
    node.w = Math.max(t + 2 * s.padX + 2, inside.w);
    node.h = node.box + (inside.h > 0 ? s.gapY + inside.h : 0);
    return;
  }
  const title = node.label.width > 0 ? Math.min(node.label.width, cap) + BLOCK_TEXT_METRICS.titleFrame : 0;
  node.w = Math.max(inside.w + 2 * s.marginX + 2, title, 4);
  node.h = inside.h + 2 * s.marginY + 2;
}
function gridOf(children, columns, s) {
  const { at, widest } = positions(children, columns);
  let cw = 0;
  for (const c of children) {
    if (isSpace(c.block)) continue;
    cw = Math.max(cw, Math.ceil((c.w - (c.span - 1) * s.gapX) / c.span));
  }
  const used = [...new Set(children.flatMap((c, i) => isSpace(c.block) ? [] : [at[i].py]))].sort(
    (a, b) => a - b
  );
  const index = new Map(used.map((py, i) => [py, i]));
  const rh = used.map(() => 0);
  children.forEach((c, i) => {
    const row = index.get(at[i].py);
    if (!isSpace(c.block) && row !== void 0) rh[row] = Math.max(rh[row], c.h);
  });
  return {
    columns: widest,
    rows: used.length,
    cw,
    rh,
    at: at.map((p) => ({ px: p.px, row: index.get(p.py) ?? -1 }))
  };
}
function inner(g, s) {
  return {
    w: g.columns > 0 ? g.columns * g.cw + (g.columns - 1) * s.gapX : 0,
    h: g.rows > 0 ? g.rh.reduce((a, b) => a + b, 0) + (g.rows - 1) * s.gapY : 0
  };
}
function place(children, g, area, s) {
  const cw = g.columns > 0 ? Math.max(g.cw, Math.floor((area.width - (g.columns - 1) * s.gapX) / g.columns)) : 0;
  const spare = Math.max(0, area.height - inner(g, s).h);
  const rh = g.rh.map(
    (h, i) => h + Math.floor(spare / g.rows) + (i === g.rows - 1 ? spare % g.rows : 0)
  );
  const top = [];
  let y = area.y;
  for (const h of rh) {
    top.push(y);
    y += h + s.gapY;
  }
  const out = [];
  children.forEach((c, i) => {
    const { px, row } = g.at[i];
    if (isSpace(c.block) || row < 0) return;
    out.push([
      c,
      {
        x: area.x + px * (cw + s.gapX),
        y: top[row],
        width: c.span * cw + (c.span - 1) * s.gapX,
        height: rh[row]
      }
    ]);
  });
  return out;
}
var titleLines = (label, width, mark2) => label.width > 0 ? [cut(label.lines.join(" "), width, mark2, true)] : [];
function childArea(node, cell, s) {
  if (!node.frame) {
    const y = cell.y + node.box + s.gapY;
    return { x: cell.x, y, width: cell.width, height: cell.y + cell.height - y };
  }
  return {
    x: cell.x + 1 + s.marginX,
    y: cell.y + 1 + s.marginY,
    width: cell.width - 2 - 2 * s.marginX,
    height: cell.height - 2 - 2 * s.marginY
  };
}
function layout(model, t, o, cap) {
  const s = o.spacing;
  for (let i = t.order.length - 1; i >= 0; i--) measure(t.order[i], s, cap);
  const g = gridOf(t.roots, model.columns, s);
  const size = inner(g, s);
  const boxes = [];
  const stack = [];
  const push = (cells, parent) => {
    for (let i = cells.length - 1; i >= 0; i--)
      stack.push({ node: cells[i][0], cell: cells[i][1], parent });
  };
  push(place(t.roots, g, { x: 0, y: 0, width: size.w, height: size.h }, s), void 0);
  while (stack.length > 0) {
    const { node, cell, parent } = stack.pop();
    const index = boxes.length;
    const rect = node.frame || !node.grid ? cell : { ...cell, height: node.box };
    const lines = node.frame ? titleLines(node.label, Math.min(cap, rect.width - BLOCK_TEXT_METRICS.titleFrame), o.mark) : node.label.lines.map(
      (l) => cut(l, Math.min(cap, rect.width - 2 - 2 * s.padX), o.mark, true)
    );
    const { block } = node;
    boxes.push({
      id: block.id,
      ast: block.ast,
      ...o.styleOf && { style: o.styleOf(block), runs: node.label.runs },
      type: block.type,
      frame: node.frame,
      ...parent !== void 0 ? { parent } : {},
      rect,
      lines,
      emphasis: node.label.emphasis,
      ...block.type === "block_arrow" ? { directions: [...arrowSides(block.directions ?? [])] } : {}
    });
    if (node.grid)
      push(
        place(node.children, node.grid, childArea(node, cell, s), s),
        node.frame ? index : parent
      );
  }
  return { boxes, width: size.w, height: size.h };
}
function blockTextGrid(model, options) {
  const nodes = tree(model.blocks, options);
  const { labelCap, minLabel } = BLOCK_TEXT_METRICS;
  const full = layout(model, nodes, options, labelCap);
  const max = options.maxWidth;
  if (max === void 0 || full.width <= max) return full;
  let lo = minLabel;
  let hi = labelCap - 1;
  let best;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    const t = layout(model, nodes, options, mid);
    if (t.width <= max) {
      best = t;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return best ?? layout(model, nodes, options, minLabel);
}

// diagram-block/src/ascii/route.ts
var M = BLOCK_TEXT_METRICS;
var Cell = {
  Free: 0,
  Wall: 1,
  /** A frame's top or bottom side: crossed only up or down. */
  FrameH: 2,
  /** A frame's left or right side: crossed only left or right. */
  FrameV: 3
};
var Use = {
  None: 0,
  /** Straight across. */
  H: 1,
  /** Straight down. */
  V: 2,
  /** A turn, an end, a crossing or a crossed frame: no other line may use it. */
  Taken: 3
};
var Board = class {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.kind = new Uint8Array(width * height);
    this.use = new Uint8Array(width * height);
    this.owner = new Int32Array(width * height);
  }
  kind;
  use;
  /** The edge index + 1 that uses a cell, -1 where two lines cross, 0 for none. */
  owner;
  scratch;
  at(x, y) {
    return y * this.width + x;
  }
  inside(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }
  /** The search bookkeeping for `cells` cells, fresh for each search. */
  search(cells) {
    const n = cells * 4;
    const old = this.scratch;
    if (!old || old.stamp.length < n) {
      this.scratch = {
        g: new Float64Array(n),
        from: new Int32Array(n),
        origin: new Int32Array(n),
        stamp: new Uint32Array(n),
        generation: 0
      };
    }
    const scratch = this.scratch;
    scratch.generation++;
    return scratch;
  }
  /** Whether nothing is on cell `i`: no box, frame or line. */
  empty(i) {
    return this.kind[i] === Cell.Free && this.use[i] === Use.None;
  }
  /** Whether cell `i` is edge `edge`'s alone, run straight as `use` says (across or down). */
  runOf(i, edge, use) {
    return this.owner[i] === edge + 1 && this.use[i] === use;
  }
  /** Marks a leaf box, border included, as a wall. */
  wall(r) {
    for (let y = r.y; y < r.y + r.height; y++)
      for (let x = r.x; x < r.x + r.width; x++) this.kind[this.at(x, y)] = Cell.Wall;
  }
  /** Marks a frame: its sides crossable, corners and `title` cells walls. */
  frame(r, title) {
    const right = r.x + r.width - 1;
    const bottom = r.y + r.height - 1;
    for (let x = r.x; x <= right; x++) {
      this.kind[this.at(x, r.y)] = Cell.FrameH;
      this.kind[this.at(x, bottom)] = Cell.FrameH;
    }
    for (let y = r.y; y <= bottom; y++) {
      this.kind[this.at(r.x, y)] = Cell.FrameV;
      this.kind[this.at(right, y)] = Cell.FrameV;
    }
    for (const [x, y] of [
      [r.x, r.y],
      [right, r.y],
      [r.x, bottom],
      [right, bottom]
    ])
      this.kind[this.at(x, y)] = Cell.Wall;
    if (title)
      for (let x = title.x; x < title.x + title.width; x++) this.kind[this.at(x, r.y)] = Cell.Wall;
  }
};
function ports(board, end, open = false) {
  const out = /* @__PURE__ */ new Map();
  const { rect: r, inside } = end;
  const right = r.x + r.width - 1;
  const bottom = r.y + r.height - 1;
  const sides = end.sides ?? [UP, RIGHT, DOWN, LEFT];
  const add = (bx, by, side) => {
    if (end.marks?.has(board.at(bx, by))) return;
    const step = inside ? opposite(side) : side;
    const x = bx + DX[step];
    const y = by + DY[step];
    if (!board.inside(x, y)) return;
    const i = board.at(x, y);
    if (!open && !board.empty(i)) return;
    out.set(i, opposite(step));
  };
  for (const side of sides) {
    if (side === UP || side === DOWN)
      for (let x = r.x + 1; x < right; x++) add(x, side === UP ? r.y : bottom, side);
    else for (let y = r.y + 1; y < bottom; y++) add(side === LEFT ? r.x : right, y, side);
  }
  return out;
}
function offMiddle(r, x, y) {
  const midX = r.x + (r.width - 1) / 2;
  const midY = r.y + (r.height - 1) / 2;
  const across = x > r.x && x < r.x + r.width - 1;
  return M.offMiddle * (across ? Math.abs(x - midX) : Math.abs(y - midY));
}
function windowOf(board, a, b, margin2) {
  const m = Number.isFinite(margin2) ? margin2 : Math.max(board.width, board.height);
  return {
    x0: Math.max(0, Math.min(a.x, b.x) - m),
    y0: Math.max(0, Math.min(a.y, b.y) - m),
    x1: Math.min(board.width - 1, Math.max(a.x + a.width, b.x + b.width) + m),
    y1: Math.min(board.height - 1, Math.max(a.y + a.height, b.y + b.height) + m)
  };
}
function stepCost(board, q, d, dir, nx, ny) {
  const n = board.at(nx, ny);
  const kind = board.kind[n];
  const vertical = d === UP || d === DOWN;
  if (kind === Cell.Wall) return void 0;
  if (kind === Cell.FrameH && !vertical) return void 0;
  if (kind === Cell.FrameV && vertical) return void 0;
  const use = board.use[n];
  if (use === Use.Taken) return void 0;
  if (use !== Use.None && (kind !== Cell.Free || use === Use.H !== vertical)) return void 0;
  if (use !== Use.None && q.goals.has(n)) return void 0;
  let step = 1;
  if (d !== dir) step += M.turn;
  if (kind !== Cell.Free) step += M.frame;
  if (use !== Use.None) step += M.cross;
  if (q.goals.has(n)) step += offMiddle(q.goalRect, nx, ny);
  return step;
}
function search(board, q) {
  const { width } = board;
  const { win } = q;
  const ww = win.x1 - win.x0 + 1;
  const { g, from, origin, stamp, generation } = board.search(ww * (win.y1 - win.y0 + 1));
  const local = (x, y) => x - win.x0 + (y - win.y0) * ww;
  const cellOf = (l) => {
    const lx = l % ww;
    return board.at(win.x0 + lx, win.y0 + (l - lx) / ww);
  };
  const heap = new Heap("none");
  const { goalRect: r } = q;
  const h = (x, y) => Math.max(0, r.x - 1 - x, x - r.x - r.width) + Math.max(0, r.y - 1 - y, y - r.y - r.height);
  for (const [i, into] of q.starts) {
    const x = i % width;
    const y = (i - x) / width;
    const state = local(x, y) * 4 + opposite(into);
    const bias = offMiddle(q.startRect, x, y);
    stamp[state] = generation;
    g[state] = bias;
    from[state] = -1;
    origin[state] = i;
    heap.push(bias + h(x, y), state);
  }
  let clipped = false;
  let expanded = 0;
  while (heap.size > 0) {
    const state = heap.pop();
    const cost = g[state];
    const i = cellOf(state >> 2);
    const dir = state & 3;
    const start = origin[state];
    const into = q.goals.get(i);
    if (i !== start && into !== void 0 && (!q.strict || into === dir)) {
      const cells = [];
      for (let s = state; s >= 0; s = from[s]) cells.push(cellOf(s >> 2));
      return { cells: cells.reverse() };
    }
    if (++expanded > M.maxSearch) return "clipped";
    const x = i % width;
    const y = (i - x) / width;
    const straight = q.strict && i === start || !board.empty(i);
    for (let d = 0; d < 4; d = d + 1) {
      if (d === opposite(dir) || straight && d !== dir) continue;
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (nx < win.x0 || ny < win.y0 || nx > win.x1 || ny > win.y1) {
        clipped ||= board.inside(nx, ny);
        continue;
      }
      const step = stepCost(board, q, d, dir, nx, ny);
      if (step === void 0) continue;
      const next = local(nx, ny) * 4 + d;
      const ng = cost + step;
      if (stamp[next] === generation && g[next] <= ng) continue;
      stamp[next] = generation;
      g[next] = ng;
      from[next] = state;
      origin[next] = start;
      heap.push(ng + h(nx, ny), next);
    }
  }
  return clipped ? "clipped" : "exhausted";
}
function mark(board, cells, edge) {
  cells.forEach((i, k) => {
    const prev = cells[k - 1];
    const next = cells[k + 1];
    let use = Use.Taken;
    if (prev !== void 0 && next !== void 0 && board.kind[i] === Cell.Free) {
      if (Math.abs(prev - next) === 2) use = Use.H;
      else if (Math.abs(prev - next) === 2 * board.width) use = Use.V;
    }
    const was = board.use[i];
    board.use[i] = was === Use.None ? use : Use.Taken;
    board.owner[i] = was === Use.None && board.owner[i] === 0 ? edge + 1 : -1;
    if (board.kind[i] !== Cell.Free) board.use[i] = Use.Taken;
  });
}
var centre = (r) => ({
  x: r.x + Math.floor((r.width - 1) / 2),
  y: r.y + Math.floor((r.height - 1) / 2)
});
function nearest(board, candidates, p) {
  let best;
  let bestD = Infinity;
  for (const [i, d] of candidates) {
    const x = i % board.width;
    const y = (i - x) / board.width;
    const dist = Math.abs(x - p.x) + Math.abs(y - p.y);
    if (dist < bestD) {
      bestD = dist;
      best = [i, d];
    }
  }
  return best;
}
function knee(board, a, b) {
  const ax = a % board.width;
  const ay = (a - ax) / board.width;
  const bx = b % board.width;
  const by = (b - bx) / board.width;
  const out = [];
  const sx = Math.sign(bx - ax);
  const sy = Math.sign(by - ay);
  for (let x = ax; x !== bx; x += sx) out.push(board.at(x, ay));
  for (let y = ay; y !== by; y += sy) out.push(board.at(bx, y));
  out.push(b);
  return out;
}
function route(board, edge, tries) {
  const toPoint = (i) => {
    const x = i % board.width;
    return { x, y: (i - x) / board.width };
  };
  for (const strict of [true, false])
    for (const [start2, end2] of tries) {
      const starts2 = ports(board, start2);
      const goals2 = ports(board, end2);
      if (starts2.size === 0 || goals2.size === 0) continue;
      for (const margin2 of M.windows) {
        const win = windowOf(board, start2.rect, end2.rect, margin2);
        const found = search(board, {
          starts: starts2,
          goals: goals2,
          startRect: start2.rect,
          goalRect: end2.rect,
          win,
          strict
        });
        if (found === "exhausted") break;
        if (found === "clipped") continue;
        mark(board, found.cells, edge);
        return {
          cells: found.cells.map(toPoint),
          startInto: starts2.get(found.cells[0]),
          endInto: goals2.get(found.cells[found.cells.length - 1]),
          forced: false
        };
      }
    }
  const [start, end] = tries[0];
  const starts = ports(board, start);
  const goals = ports(board, end);
  const s = nearest(board, starts.size > 0 ? starts : ports(board, start, true), centre(end.rect));
  const e = nearest(board, goals.size > 0 ? goals : ports(board, end, true), centre(start.rect));
  if (!s || !e) return { cells: [], startInto: DOWN, endInto: DOWN, forced: true };
  const cells = knee(board, s[0], e[0]);
  mark(board, cells, edge);
  return { cells: cells.map(toPoint), startInto: s[1], endInto: e[1], forced: true };
}

// diagram-block/src/ascii/draw.ts
var TEXT_SHAPE = {
  na: "rect",
  square: "rect",
  round: "rounded",
  circle: "circle",
  stadium: "stadium",
  diamond: "diam",
  hexagon: "hex",
  subroutine: "fr-rect",
  cylinder: "cyl"
};
var textForm = (type, g) => {
  const shape = TEXT_SHAPE[type];
  return shape === void 0 ? void 0 : boxForm(shape, g);
};
var hasTextForm = (type) => type === "block_arrow" || type === "composite" || TEXT_SHAPE[type] !== void 0;
var SIDE_DIR = { up: UP, right: RIGHT, down: DOWN, left: LEFT };
var MARK_SIDE = ["top", "right", "bottom", "left"];
var LOOP_SIDES = [
  [UP, RIGHT],
  [RIGHT, DOWN],
  [DOWN, LEFT],
  [LEFT, UP],
  [UP, DOWN],
  [RIGHT, LEFT],
  [UP, UP],
  [DOWN, DOWN],
  [LEFT, LEFT],
  [RIGHT, RIGHT]
];
function formOf(box, g) {
  if (box.type === "block_arrow") {
    const marks = {};
    for (const side of box.directions ?? []) {
      const d = SIDE_DIR[side];
      marks[MARK_SIDE[d]] = sideOf(g.head, d);
    }
    return { marks };
  }
  return textForm(box.type, g) ?? {};
}
function markCells(r, o) {
  const midX = r.x + Math.floor((r.width - 1) / 2);
  const midY = r.y + Math.floor((r.height - 1) / 2);
  const m = o.marks ?? {};
  const out = [];
  if (m.top) out.push({ x: midX, y: r.y });
  if (m.bottom) out.push({ x: midX, y: r.y + r.height - 1 });
  if (m.left) out.push({ x: r.x, y: midY });
  if (m.right) out.push({ x: r.x + r.width - 1, y: midY });
  return out;
}
var shift = (r, by) => ({ ...r, x: r.x + by, y: r.y + by });
function titleOf(r, title) {
  const w = cellWidth(title);
  if (w === 0) return void 0;
  return { x: r.x + Math.floor((r.width - w) / 2), width: w };
}
function ancestors(boxes, i) {
  const out = /* @__PURE__ */ new Set();
  for (let p = boxes[i].parent; p !== void 0; p = boxes[p].parent) out.add(p);
  return out;
}
function markerOf(type, into, g) {
  if (type === "arrow_point") return sideOf(g.head, into);
  if (type === "arrow_circle") return g.circle;
  if (type === "arrow_cross") return g.cross;
  return void 0;
}
function drawFrame(sc, box, i) {
  const r = sc.rects[i];
  boxOwnership(sc.canvas, box.style, r);
  drawBox(sc.canvas, sc.glyphs, r);
  const label = box.lines[0] ?? "";
  const title = titleOf(r, label);
  sc.board.frame(r, title ? { x: title.x - 1, width: title.width + 2 } : void 0);
  if (!title) return;
  for (let x = title.x - 1; x <= title.x + title.width; x++) sc.marks[i].add(sc.board.at(x, r.y));
  sc.canvas.clear(title.x - 1, r.y);
  drawText(sc.canvas, title.x, r.y, label);
  ownLabel(sc.canvas, { x: title.x, y: r.y, width: title.width }, box.runs, box.style);
  sc.canvas.clear(title.x + title.width, r.y);
}
function drawLeaf(sc, box, i) {
  const r = sc.rects[i];
  const form = formOf(box, sc.glyphs);
  boxOwnership(sc.canvas, box.style, r);
  drawBox(sc.canvas, sc.glyphs, r, form);
  sc.board.wall(r);
  if (box.type === "block_arrow")
    for (const p of markCells(r, form)) sc.marks[i].add(sc.board.at(p.x, p.y));
  const inner2 = r.width - 2;
  const top = r.y + 1 + Math.floor((r.height - 2 - box.lines.length) / 2);
  box.lines.forEach((line, k) => {
    const width = cellWidth(line);
    const x = r.x + 1 + Math.floor((inner2 - width) / 2);
    drawText(sc.canvas, x, top + k, line);
    if (sc.canvas.ownership)
      ownLabel(sc.canvas, { x, y: top + k, width }, box.runs?.slice(k, k + 1), box.style);
  });
}
function routeEdges(sc, model) {
  const index = new Map(sc.grid.boxes.map((b, i) => [b.id, i]));
  const forced = [];
  const routed = [];
  model.edges.forEach((e, k) => {
    const s = index.get(e.start);
    const t = index.get(e.end);
    if (s === void 0 || t === void 0) return;
    const loop = s === t;
    const end = (i, other, sides) => ({
      rect: sc.rects[i],
      inside: !loop && ancestors(sc.grid.boxes, other).has(i),
      marks: sc.marks[i],
      ...sides ? { sides } : {}
    });
    const tries = loop ? LOOP_SIDES.map(([a, b]) => [end(s, t, [a]), end(t, s, [b])]) : [[end(s, t), end(t, s)]];
    const r = route(sc.board, k, tries);
    if (r.forced) forced.push(e.ast);
    if (r.cells.length > 0) routed.push({ edge: e, index: k, route: r });
  });
  return { routed, forced };
}
function drawLine(sc, { edge: e, route: r }) {
  const { canvas, glyphs } = sc;
  const weight = e.thickness === "thick" ? 2 : 1;
  const dotted = e.pattern === "dotted" ? glyphs.dotted : void 0;
  drawLineCells(canvas, glyphs, r.cells, r.startInto, r.endInto, { dotted, weight });
  const merge = glyphs.name === "unicode";
  const last = r.cells.length - 1;
  const first = r.cells[0];
  const end = r.cells[last];
  const startMark = markerOf(e.arrowTypeStart, r.startInto, glyphs);
  const endMark = markerOf(e.arrowTypeEnd, r.endInto, glyphs);
  if (startMark && last > 0) canvas.set(first.x, first.y, startMark);
  else tee(canvas, glyphs.tee, merge, { cell: first, into: r.startInto }, weight);
  if (endMark) canvas.set(end.x, end.y, endMark);
  else tee(canvas, glyphs.tee, merge, { cell: end, into: r.endInto }, weight);
}
var Labels = class {
  constructor(sc) {
    this.sc = sc;
    this.labelled = new Uint8Array(sc.board.width * sc.board.height);
  }
  labelled;
  /** A cell nothing is drawn on or reserved for. */
  free(x, y) {
    const { board, canvas } = this.sc;
    if (!board.inside(x, y)) return x >= 0 && y >= 0 && canvas.get(x, y) === " ";
    const i = board.at(x, y);
    return board.empty(i) && this.labelled[i] === 0 && canvas.get(x, y) === " ";
  }
  /** A cell of edge `k`'s own straight run (`use`), not under a label. */
  own(x, y, k, use) {
    const { board } = this.sc;
    if (!board.inside(x, y)) return false;
    const i = board.at(x, y);
    return board.runOf(i, k, use) && this.labelled[i] === 0;
  }
  /** Whether `width` cells from `x` on row `y`, and a blank either side, are free but `skip`. */
  fits(x, y, width, skip) {
    for (let j = x - 1; j <= x + width; j++) if (j !== skip && !this.free(j, y)) return false;
    return true;
  }
  /** On a straight run across: the text and a blank either side over the line. */
  across(r, k, width, mid, offer) {
    const cells = r.cells;
    for (let i = 1; i < cells.length - 1; ) {
      const c = cells[i];
      let j = i;
      while (j < cells.length - 1 && cells[j].y === c.y && this.own(cells[j].x, c.y, k, Use.H))
        j++;
      const n = j - i;
      if (n >= width + 2) {
        const left = Math.min(c.x, cells[j - 1].x);
        offer({
          x: left + 1 + Math.floor((n - width - 2) / 2),
          y: c.y,
          d: Math.abs((i + j - 1) / 2 - mid)
        });
      }
      i = Math.max(j, i + 1);
    }
  }
  /** Across a straight run down: the text over the line, on free cells either side. */
  down(r, k, width, mid, offer) {
    for (let i = 1; i < r.cells.length - 1; i++) {
      const c = r.cells[i];
      if (!this.own(c.x, c.y, k, Use.V)) continue;
      const x = c.x - Math.floor((width - 1) / 2);
      if (this.fits(x, c.y, width, c.x)) offer({ x, y: c.y, d: Math.abs(i - mid) + 0.5 });
    }
  }
  /** Beside the line: the nearest free run of cells to its middle. */
  beside(m, width, offer) {
    const R = BLOCK_TEXT_METRICS.labelReach;
    for (let y = m.y - R; y <= m.y + R; y++)
      for (let x = m.x - R - width; x <= m.x + R; x++)
        if (this.fits(x, y, width))
          offer({ x, y, d: 1e3 + Math.abs(y - m.y) + Math.abs(x + width / 2 - m.x) });
  }
  place({ index: k, route: r }, text, runs) {
    const width = cellWidth(text);
    if (width === 0) return;
    const mid = (r.cells.length - 1) / 2;
    let best;
    const offer = (s) => {
      if (!best || s.d < best.d) best = s;
    };
    this.across(r, k, width, mid, offer);
    this.down(r, k, width, mid, offer);
    const m = r.cells[Math.floor(mid)];
    if (!best) this.beside(m, width, offer);
    const at = best ?? { x: Math.max(this.sc.canvas.columns, this.sc.board.width) + 1, y: m.y };
    const { canvas, board } = this.sc;
    for (let j = at.x - 1; j <= at.x + width; j++) {
      canvas.set(j, at.y, " ");
      if (board.inside(j, at.y)) this.labelled[board.at(j, at.y)] = 1;
    }
    drawText(canvas, at.x, at.y, text);
    ownLabel(canvas, { ...at, width }, runs);
  }
};
function margin(edges) {
  const M2 = BLOCK_TEXT_METRICS;
  return M2.around + M2.perEdge * Math.min(edges, Math.max(M2.edges, Math.ceil(Math.sqrt(edges))));
}
function drawBlock(model, options) {
  const { glyphs, spacing } = options;
  const mark2 = glyphs.name === "unicode" ? "\u2026" : "~";
  const grid = blockTextGrid(model, {
    spacing,
    mark: mark2,
    styleOf: options.styleOf,
    ...options.maxWidth !== void 0 ? { maxWidth: options.maxWidth } : {},
    ...options.inline ? { inline: options.inline } : {},
    ...options.labels ? { labels: options.labels } : {}
  });
  const M2 = BLOCK_TEXT_METRICS;
  const A = margin(model.edges.length);
  const sc = {
    glyphs,
    canvas: new Canvas(0, 0, options.styleCells),
    board: new Board(grid.width + 2 * A, grid.height + 2 * A),
    grid,
    rects: grid.boxes.map((b) => shift(b.rect, A)),
    marks: grid.boxes.map(() => /* @__PURE__ */ new Set())
  };
  grid.boxes.forEach((box, i) => box.frame ? drawFrame(sc, box, i) : drawLeaf(sc, box, i));
  const { routed, forced } = routeEdges(sc, model);
  if (sc.canvas.ownership) sc.canvas.ownership.owner = { role: "connector" };
  for (const edge of routed) drawLine(sc, edge);
  const labels = new Labels(sc);
  for (const edge of routed) {
    if (edge.edge.label === "") continue;
    const label = textLabel(edge.edge, options);
    labels.place(edge, cut(label.lines.join(" "), M2.labelCap, mark2, true), label.runs);
  }
  const { text, top, left } = trimmed(sc.canvas);
  sc.canvas.ownership?.finish(left, top, []);
  const back = (p) => ({ x: p.x - A, y: p.y - A });
  const routes = new Map(
    routed.map(({ edge, route: r }) => [edge.ast, { ...r, cells: r.cells.map(back) }])
  );
  return { text, grid, routes, origin: { x: A - left, y: A - top }, forced };
}

// diagram-block/src/ascii/warnings.ts
var WHAT = {
  style: "colours and styles (style, classDef, class)",
  emphasis: "bold and italic text"
};
function statementIds(ast, matches, out) {
  if (!ast) return;
  const stack = [ast];
  while (stack.length > 0) {
    const n = stack.pop();
    if (matches(n)) out.push(n.id);
    const kids = n.children ?? [];
    for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
  }
}
function blocks(model) {
  const out = [];
  const stack = [...model.blocks].reverse();
  while (stack.length > 0) {
    const b = stack.pop();
    out.push(b);
    for (let i = b.children.length - 1; i >= 0; i--) stack.push(b.children[i]);
  }
  return out;
}
function reportStyles(model, grid, ast, labels, dropped) {
  const all = blocks(model);
  const ids = [];
  if (labels.styleOf) {
    const affected = new Set(
      grid.boxes.filter((box) => box.style && partiallyStyled(box.style, false)).map((box) => box.ast)
    );
    ids.push(...affected);
    if (affected.size) {
      ids.push(
        ...styleStatementIds(
          all.filter((b) => affected.has(b.ast)),
          false,
          ast
        )
      );
    }
    const applied = new Set(all.flatMap((b) => b.classes));
    statementIds(
      ast,
      (n) => n.type === "ClassDef" && !applied.has(n.name),
      ids
    );
  } else {
    for (const b of all) if (b.classes.length || b.styles.length) ids.push(b.ast);
    statementIds(ast, (n) => ["ClassDef", "Class", "Style"].includes(n.type), ids);
  }
  if (ids.length) dropped("style", ids);
}
function asciiWarnings(model, grid, forced, ast, labels) {
  const out = [];
  const dropped = (feature, astIds) => void out.push(asciiDropped(feature, astIds, WHAT[feature]));
  reportStyles(model, grid, ast, labels, dropped);
  const emphasis = grid.boxes.filter((b) => b.emphasis).map((b) => b.ast);
  for (const e of model.edges)
    if (e.label !== "" && textLabel(e, labels).emphasis) emphasis.push(e.ast);
  if (emphasis.length > 0)
    out.push(
      asciiDropped("emphasis", emphasis, labels.styleOf ? "label formatting" : WHAT.emphasis)
    );
  const shapes = [];
  const shaped = [];
  for (const b of grid.boxes) {
    if (b.frame || hasTextForm(b.type)) continue;
    if (!shapes.includes(b.type)) shapes.push(b.type);
    shaped.push(b.ast);
  }
  if (shapes.length > 0)
    out.push({
      code: "ASCII_SHAPE",
      shapes,
      astIds: shaped,
      message: `Text output draws these shapes as plain boxes: ${shapes.join(", ")}.`
    });
  if (forced.length > 0)
    out.push({
      code: "ASCII_ROUTE",
      astIds: forced,
      message: `No free route for edges ${forced.join(", ")}; their lines cross other lines or boxes.`
    });
  return out;
}

// diagram-block/src/ascii/text.ts
function drawBlockText(model, ctx) {
  const { charset, padding, maxWidth } = asciiOptions(ctx.config);
  const styleOf = ctx.styleCells ? blockStyles(model, ctx.warn) : void 0;
  const drawn = drawBlock(model, {
    styleOf,
    glyphs: charset === "ascii" ? ascii : unicode,
    spacing: BLOCK_TEXT_METRICS.spacing[padding],
    ...maxWidth !== void 0 ? { maxWidth } : {},
    ...ctx.inline ? { inline: ctx.inline } : {},
    styleCells: ctx.styleCells,
    labels: ctx
  });
  const labels = { styleOf, labels: ctx, ...ctx.inline ? { inline: ctx.inline } : {} };
  const warnings = asciiWarnings(model, drawn.grid, drawn.forced, ctx.ast, labels);
  return { ...drawn, warnings };
}

// diagram-block/src/ascii.ts
function ascii2(model, _layout, ctx) {
  const { text, warnings } = drawBlockText(model, ctx);
  for (const w of warnings) ctx.warn(w);
  return text;
}
export {
  ascii2 as ascii
};
