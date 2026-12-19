import {
  isC4Beta,
  keysOf,
  styleColour,
  stylesByTarget
} from "./chunk-XWKCYYO4.mjs";
import {
  asciiDropped,
  boxOwnership,
  cellsOf,
  dirOf,
  flatRuns,
  glyphSetOf,
  losesEmphasis,
  markRuns,
  ownerFor,
  statements,
  trimmed
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DX,
  DY,
  Heap,
  armOf,
  cellWidth,
  drawBox,
  drawFrame,
  drawText,
  glyphFor,
  graphemes,
  opposite,
  sideOf
} from "./chunk-WFDFES4D.mjs";
import {
  checkStyle
} from "./chunk-VWTZUDWZ.mjs";
import {
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-c4/src/ascii/styles.ts
function declarations(fill, stroke, text) {
  return checkStyle(
    [fill && "fill:" + fill, stroke && "stroke:" + stroke, text && "color:" + text].filter(
      (v) => Boolean(v)
    )
  );
}
function betaStyles(model) {
  const styles = /* @__PURE__ */ new Map();
  const byTarget = stylesByTarget(model);
  for (const item of [...model.elements, ...model.relations]) {
    const targets = "kind" in item ? [item.kind, ...item.tags] : item.tags;
    const keys = keysOf(byTarget, targets);
    const color = (key) => {
      const said = keys[key];
      return said && styleColour(said.value);
    };
    const fill = color("fill");
    styles.set(
      item.ast,
      declarations("kind" in item ? fill : void 0, color("stroke") ?? fill, color("color"))
    );
  }
  return styles;
}
function textStyles(model) {
  const styles = /* @__PURE__ */ new Map();
  if (isC4Beta(model)) {
    return betaStyles(model);
  }
  for (const box of [...model.elements, ...model.boundaries])
    styles.set(box.ast, declarations(box.bgColor, box.borderColor, box.fontColor));
  for (const rel of model.relations)
    styles.set(rel.ast, declarations(void 0, rel.lineColor, rel.textColor));
  return styles;
}

// diagram-c4/src/ascii/text.ts
function cut(text, width, ellipsis, force = false) {
  if (width <= 0) return "";
  if (!force && cellWidth(text) <= width) return text;
  const ellipsisWidth = cellWidth(ellipsis);
  const room = ellipsisWidth <= width ? width - ellipsisWidth : width;
  let out = "";
  let w = 0;
  for (const g of graphemes(text)) {
    if (w + g.width > room) break;
    out += g.text;
    w += g.width;
  }
  return ellipsisWidth <= width ? out.trimEnd() + ellipsis : out;
}
function fit(lines, rows, width, ellipsis) {
  if (lines.length <= rows) return [...lines];
  const kept = lines.slice(0, Math.max(0, rows));
  if (kept.length > 0) kept[kept.length - 1] = cut(kept[kept.length - 1], width, ellipsis, true);
  return kept;
}
function markText(pen, { x, y }, runs, { start, raw, shown }, style) {
  const owners = pen.canvas.ownership;
  if (!owners) return;
  const visible = raw.startsWith(shown) ? shown : shown.slice(0, -pen.ellipsis.length);
  const fragments = [];
  let at = 0;
  for (const run of runs) {
    const lo = Math.max(0, start - at), hi = Math.min(run.text.length, start + visible.length - at);
    if (lo < hi) fragments.push({ text: run.text.slice(lo, hi), style: run.style });
    at += run.text.length;
  }
  markRuns(owners.mark.bind(owners), x, y, fragments, Infinity, { style });
}
function wrapped(lines, width, ellipsis, wordSpan) {
  const out = [];
  function append(line, index) {
    let row = "";
    for (const match of line.matchAll(/\S+/gu)) {
      const word = match[0];
      const next = row ? row + " " + word : word;
      if (cellWidth(next) > width) {
        if (row) out.push(row);
        row = cut(word, width, ellipsis);
        wordSpan?.(out.length, 0, index, match.index, row);
        continue;
      }
      wordSpan?.(out.length, row ? cellWidth(row) + 1 : 0, index, match.index, word);
      row = next;
    }
    out.push(row);
  }
  lines.forEach(append);
  return out;
}
function writePlaced(pen, labels, style) {
  for (const t of labels) {
    drawText(pen.canvas, t.x, t.y, t.text);
    if (pen.canvas.ownership && t.runs) {
      const inset = t.inset ?? 0;
      const shown = inset ? t.text.slice(inset, -inset) : t.text;
      markText(
        pen,
        { x: t.x + inset, y: t.y },
        t.runs,
        { start: 0, raw: t.runs.map((r) => r.text).join(""), shown },
        style
      );
    }
  }
}
function markRelation(pen, source, text, {
  lines,
  at,
  width,
  wrappedAt
}, style) {
  const write = (row, col, index, start, shown) => {
    const raw = text[index].slice(start);
    const x = at.x + 1 + Math.floor((width - 2 - cellWidth(lines[row])) / 2) + col;
    markText(pen, { x, y: at.y + row }, source[index], { start, raw, shown }, style);
  };
  if (wrappedAt !== void 0) wrapped(text, wrappedAt, pen.ellipsis, write);
  else lines.forEach((shown, i) => write(i, 0, i, 0, shown));
}

// diagram-c4/src/ascii/counts.ts
var BlockCounts = class {
  /** Counts the cells of `region` that `marked` holds. */
  constructor(region, marked) {
    this.region = region;
    const { x, y, width, height } = region;
    this.stride = width + 1;
    this.sums = new Int32Array(this.stride * (height + 1));
    for (let j = 0; j < height; j++) {
      let row = 0;
      const at = (j + 1) * this.stride + 1;
      for (let i = 0; i < width; i++) {
        if (marked(x + i, y + j)) row++;
        this.sums[at + i] = this.sums[at + i - this.stride] + row;
      }
    }
  }
  sums;
  stride;
  /** The marked cells among the `w` × `h` from (x, y), a block inside the region. */
  count(x, y, w, h) {
    const { sums, stride } = this;
    const a = (y - this.region.y) * stride + (x - this.region.x);
    const b = a + h * stride;
    return sums[b + w] - sums[b] - sums[a + w] + sums[a];
  }
};

// diagram-c4/src/ascii/grid.ts
var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
var sameCell = (a, b) => a.x === b.x && a.y === b.y;
var Grid = class {
  sx;
  sy;
  /** Throws for a layout not laid out on the cell profile (no `cell`): text has no grid then. */
  constructor(layout) {
    if (!layout.cell)
      throw new Error("C4 text output draws a layout laid out on the cell profile (C4Layout.cell)");
    this.sx = layout.cell.x;
    this.sy = layout.cell.y;
  }
  col(x) {
    return Math.round(x / this.sx);
  }
  row(y) {
    return Math.round(y / this.sy);
  }
  /** A px point in cells, unrounded. */
  at(x, y) {
    return { x: x / this.sx, y: y / this.sy };
  }
  /** A box's cells, its border included; each edge on its nearest cell boundary. */
  rect(r) {
    const x = this.col(r.x);
    const y = this.row(r.y);
    return {
      x,
      y,
      width: Math.max(2, this.col(r.x + r.width) - x),
      height: Math.max(2, this.row(r.y + r.height) - y)
    };
  }
};
var CellSet = class _CellSet {
  cells = /* @__PURE__ */ new Set();
  static key(x, y) {
    return y * 1048576 + x;
  }
  add(x, y) {
    this.cells.add(_CellSet.key(x, y));
  }
  has(x, y) {
    return this.cells.has(_CellSet.key(x, y));
  }
  /** Every cell of `r`, its border included. */
  rect(r) {
    for (let j = r.y; j < r.y + r.height; j++)
      for (let i = r.x; i < r.x + r.width; i++) this.add(i, j);
  }
  /** The border cells of `r`. */
  border(r) {
    const right = r.x + r.width - 1;
    const bottom = r.y + r.height - 1;
    for (let i = r.x; i <= right; i++) {
      this.add(i, r.y);
      this.add(i, bottom);
    }
    for (let j = r.y; j <= bottom; j++) {
      this.add(r.x, j);
      this.add(right, j);
    }
  }
};

// diagram-c4/src/ascii/route.ts
var RouteBudget = class {
  constructor(left) {
    this.left = left;
  }
  charge(n) {
    this.left -= n;
  }
  get done() {
    return this.left <= 0;
  }
};
var ROUTE_CAP = 5e4;
var HASTE = 3;
var COST = {
  step: 1,
  turn: 4,
  /** Along a frame's border (the line would merge with it), or along another line. */
  along: 40,
  parallel: 30,
  /** Across a frame or another line. */
  cross: 2,
  /** Each cell away from the routed points, up to `guideCap` cells. */
  guide: 0.5,
  guideCap: 8
};
var isLevel = (d) => DX[d] !== 0;
function guideDistance(x, y, guide) {
  if (guide.length === 1) return Math.hypot(x - guide[0].x, y - guide[0].y);
  let best = Infinity;
  for (let i = 0; i + 1 < guide.length; i++) {
    const a = guide[i];
    const b = guide[i + 1];
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const len = vx * vx + vy * vy;
    const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / len));
    best = Math.min(best, Math.hypot(x - (a.x + t * vx), y - (a.y + t * vy)));
  }
  return best;
}
function stepCost(field, guide, { x, y, d }) {
  const level = isLevel(d);
  let step = COST.step;
  if ((level ? field.frameLevel : field.frameUpright).has(x, y)) step += COST.along;
  else if ((level ? field.frameUpright : field.frameLevel).has(x, y)) step += COST.cross;
  if ((level ? field.level : field.upright).has(x, y)) step += COST.parallel;
  else if ((level ? field.upright : field.level).has(x, y)) step += COST.cross;
  return step + COST.guide * Math.min(COST.guideCap, guideDistance(x, y, guide));
}
function search(req, field, budget) {
  const { start, end, endInto, guide } = req;
  const { bounds } = field;
  const keyOf = (x, y, d) => ((y - bounds.y) * bounds.width + (x - bounds.x)) * 4 + d;
  const cellOf = (key) => {
    const d = key % 4;
    const i = (key - d) / 4;
    return [bounds.x + i % bounds.width, bounds.y + Math.floor(i / bounds.width), d];
  };
  const inBounds = (x, y) => x >= bounds.x && y >= bounds.y && x < bounds.x + bounds.width && y < bounds.y + bounds.height;
  const remaining = (x, y) => HASTE * (Math.abs(x - end.x) + Math.abs(y - end.y));
  if (!inBounds(start.x, start.y) || !inBounds(end.x, end.y)) return void 0;
  const cost = /* @__PURE__ */ new Map();
  const parent = /* @__PURE__ */ new Map();
  const closed = /* @__PURE__ */ new Set();
  const open = new Heap("item");
  const first = keyOf(start.x, start.y, opposite(req.startInto));
  cost.set(first, 0);
  open.push(remaining(start.x, start.y), first);
  const cap = Math.min(ROUTE_CAP, budget.left);
  let spent = 0;
  let goal;
  while (open.size > 0 && spent < cap) {
    const key = open.pop();
    if (closed.has(key)) continue;
    closed.add(key);
    spent++;
    const [x, y, d] = cellOf(key);
    if (x === end.x && y === end.y) {
      goal = key;
      break;
    }
    const base = cost.get(key);
    for (const nd of [0, 1, 2, 3]) {
      if (nd === opposite(d)) continue;
      const nx = x + DX[nd];
      const ny = y + DY[nd];
      if (!inBounds(nx, ny)) continue;
      const atEnd = nx === end.x && ny === end.y;
      if (atEnd ? nd !== endInto : field.blocked.has(nx, ny) || field.ends.has(nx, ny)) continue;
      const step = stepCost(field, guide, { x: nx, y: ny, d: nd }) + (nd === d ? 0 : COST.turn);
      const next = keyOf(nx, ny, nd);
      const total = base + step;
      if (total >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, total);
      parent.set(next, key);
      open.push(total + remaining(nx, ny), next);
    }
  }
  budget.left -= spent;
  if (goal === void 0) return void 0;
  const out = [];
  for (let k = goal; k !== void 0; k = parent.get(k)) {
    const [x, y] = cellOf(k);
    out.push({ x, y });
  }
  return out.reverse();
}
function steppedCorners(req) {
  const inner = req.guide.slice(1, -1).map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }));
  const points = [req.start, ...inner, req.end];
  const corners = [points[0]];
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (a.x !== b.x && a.y !== b.y) {
      const startLevel = isLevel(req.startInto);
      if (points.length === 2 && startLevel === isLevel(req.endInto)) {
        const m = startLevel ? Math.round((a.x + b.x) / 2) : Math.round((a.y + b.y) / 2);
        if (startLevel) corners.push({ x: m, y: a.y }, { x: m, y: b.y });
        else corners.push({ x: a.x, y: m }, { x: b.x, y: m });
      } else if (i === 0) corners.push(startLevel ? { x: b.x, y: a.y } : { x: a.x, y: b.y });
      else corners.push(isLevel(req.endInto) ? { x: a.x, y: b.y } : { x: b.x, y: a.y });
    }
    corners.push(b);
  }
  return corners;
}
function routeLine(req, field, budget) {
  if (sameCell(req.start, req.end)) return [req.start];
  const corners = steppedCorners(req);
  return search({ ...req, guide: corners }, field, budget) ?? cellsOf(corners);
}

// diagram-c4/src/ascii/draw.ts
var ROUTE_BUDGET = 1e6;
var ROUTE_MARGIN = 3;
var LABEL_ALONG = 12;
var LABEL_BESIDE = 2;
var LABEL_LEAST = 6;
var DIRS = [0, 1, 2, 3];
var FORMS = {
  person: { form: "rounded" },
  rounded: { form: "rounded" },
  cyl: { form: "caps" },
  "h-cyl": {},
  "fr-rect": { form: "double-side" }
};
var linesOf = (label) => label ? label.text.lines.map((runs) => runs.map((r) => r.text).join("")) : [];
function centred(pen, r, lines, top, runs) {
  return lines.map((line, k) => {
    const text = cut(line, r.width - 4, pen.ellipsis);
    return {
      x: r.x + Math.floor((r.width - cellWidth(text)) / 2),
      y: top + k,
      text,
      runs: runs[k]
    };
  });
}
function headerText(pen, b) {
  const r = pen.grid.rect(b.box);
  const out = [];
  const label = linesOf(b.label).join(" ").trim();
  if (label !== "" && r.width >= 5) {
    const text = cut(label, r.width - 4, pen.ellipsis);
    const w = cellWidth(text) + 2;
    out.push({
      x: r.x + 1 + Math.floor((r.width - 2 - w) / 2),
      y: r.y,
      text: ` ${text} `,
      inset: 1,
      runs: pen.canvas.ownership && b.label && flatRuns(b.label.text.lines, false)
    });
  }
  const last = Math.min(pen.grid.row(b.box.y + b.head), r.y + r.height - 2);
  const rest = [...linesOf(b.type), ...linesOf(b.descr)];
  out.push(
    ...centred(
      pen,
      r,
      fit(rest, last - r.y, r.width - 4, pen.ellipsis),
      r.y + 1,
      [b.type, b.descr].flatMap((p) => p?.text.lines ?? [])
    )
  );
  return out;
}
function elementText(pen, e) {
  const r = pen.grid.rect(e.box);
  const parts = [e.name, e.type, e.descr].filter((l) => l !== void 0);
  const lines = fit(parts.flatMap(linesOf), r.height - 2, r.width - 4, pen.ellipsis);
  const first = parts[0];
  const end = parts[parts.length - 1];
  const middle = (pen.grid.row(first.y) + pen.grid.row(end.y + end.height)) / 2;
  const top = clamp(
    Math.round(middle - lines.length / 2),
    r.y + 1,
    r.y + r.height - 1 - lines.length
  );
  return centred(
    pen,
    r,
    lines,
    top,
    parts.flatMap((p) => p.text.lines)
  );
}
function titleText(pen, title) {
  if (!title) return [];
  const row = pen.grid.row(title.y);
  const centre = pen.grid.col(title.x + title.width / 2);
  return linesOf(title).map((text, k) => ({
    x: Math.max(0, centre - Math.floor(cellWidth(text) / 2)),
    y: row + k,
    text,
    runs: title.text.lines[k]
  }));
}
function cover(set, texts) {
  for (const t of texts) {
    const width = cellWidth(t.text);
    for (let i = 0; i < width; i++) set.add(t.x + i, t.y);
  }
}
function into(end, box) {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const gap = (d) => DX[d] !== 0 ? Math.abs(end.x - (cx - DX[d] * box.width / 2)) : Math.abs(end.y - (cy - DY[d] * box.height / 2));
  const least = Math.min(...DIRS.map(gap));
  const near = DIRS.filter((d) => gap(d) - least < 1e-6);
  const level = Math.abs(end.dx) >= Math.abs(end.dy);
  const pointed = DIRS.find(
    (d) => level ? DX[d] === Math.sign(end.dx) && DX[d] !== 0 : DY[d] === Math.sign(end.dy) && DY[d] !== 0
  );
  return pointed !== void 0 && near.includes(pointed) ? pointed : near[0];
}
function outside(r, d, p) {
  const x = clamp(Math.round(p.x), r.x + 1, r.x + r.width - 2);
  const y = clamp(Math.round(p.y), r.y + 1, r.y + r.height - 2);
  const across = (from, size, step) => from + (size - 1 - step * (size + 1)) / 2;
  return {
    x: DX[d] === 0 ? x : across(r.x, r.width, DX[d]),
    y: DY[d] === 0 ? y : across(r.y, r.height, DY[d])
  };
}
function requestOf(pen, rel, from, to) {
  const { grid } = pen;
  const points = rel.points.map((p) => grid.at(p.x, p.y));
  const startInto = into(rel.start, from.px);
  const endInto = into(rel.end, to.px);
  const start = outside(from.cells, startInto, points[0]);
  let end = outside(to.cells, endInto, points[points.length - 1]);
  if (rel.route === "loop" && end.x === start.x && end.y === start.y) {
    const below = start.y + 1 < to.cells.y + to.cells.height - 1;
    end = { x: end.x, y: below ? start.y + 1 : start.y - 1 };
  }
  const controls = (rel.controls ?? []).map((c) => grid.at(c.x, c.y));
  const guide = controls.length === 2 ? [points[0], controls[0], controls[1], points[points.length - 1]] : points;
  return { start, startInto, end, endInto, guide };
}
function drawLine(pen, line) {
  const { canvas, glyphs } = pen;
  const { cells, rel, startInto, endInto } = line;
  cells.forEach((c, k) => {
    let arms = 0;
    if (k > 0) arms |= armOf(dirOf(c, cells[k - 1]), 1);
    if (k + 1 < cells.length) arms |= armOf(dirOf(c, cells[k + 1]), 1);
    if (k === 0 && !rel.startArrow) arms |= armOf(startInto, 1);
    if (k + 1 === cells.length && !rel.endArrow) arms |= armOf(endInto, 1);
    const glyph = glyphFor(arms, glyphs);
    if (glyph) canvas.draw(c.x, c.y, glyph);
  });
}
function drawEnds(pen, line) {
  const { canvas, glyphs, labelBlocks } = pen;
  const ends = [
    { c: line.cells[0], d: line.startInto, arrow: line.rel.startArrow },
    { c: line.cells[line.cells.length - 1], d: line.endInto, arrow: line.rel.endArrow }
  ];
  for (const { c, d, arrow } of ends) {
    if (arrow) {
      canvas.set(c.x, c.y, sideOf(glyphs.head, d));
      labelBlocks.add(c.x, c.y);
    } else {
      const tee = glyphFor(armOf(opposite(d), 1), glyphs);
      if (tee) canvas.draw(c.x + DX[d], c.y + DY[d], tee);
    }
  }
}
function straightCells(cells) {
  const out = new CellSet();
  cells.forEach((c, k) => {
    if (k === 0 || k + 1 === cells.length) return;
    if (dirOf(cells[k - 1], c) === dirOf(c, cells[k + 1])) out.add(c.x, c.y);
  });
  return out;
}
function blocksAt(c, w, h, gap) {
  const out = [];
  for (let y = c.y - h + 1 - gap; y <= c.y + gap; y++)
    for (let x = c.x - w + 1 - gap; x <= c.x + gap; x++) {
      const dx = Math.max(x - c.x, c.x - (x + w - 1), 0);
      const dy = Math.max(y - c.y, c.y - (y + h - 1), 0);
      if (Math.max(dx, dy) === gap) out.push({ x, y });
    }
  const centre = { x: c.x - Math.floor(w / 2), y: c.y - Math.floor((h - 1) / 2) };
  const off = (p) => Math.abs(p.x - centre.x) + Math.abs(p.y - centre.y);
  return out.sort((a, b) => off(a) - off(b) || a.y - b.y || a.x - b.x);
}
function labelWidths(natural, least) {
  const out = [natural];
  for (let w = natural; w > least; ) {
    w = Math.max(least, Math.min(w - 1, Math.floor(w * 5 / 6)));
    out.push(w);
  }
  return out;
}
function firstPlace(near, places, fits) {
  for (let gap = 0; gap <= LABEL_BESIDE; gap++)
    for (const c of near)
      for (const p of places(gap)) {
        const at = { x: c.x + p.x, y: c.y + p.y };
        if (fits(at)) return at;
      }
  return void 0;
}
function clearance(near, w, h, marked) {
  const xs = near.map((c) => c.x);
  const ys = near.map((c) => c.y);
  const x = Math.max(0, Math.min(...xs) - w + 1 - LABEL_BESIDE);
  const y = Math.max(0, Math.min(...ys) - h + 1 - LABEL_BESIDE);
  const region = {
    x,
    y,
    width: Math.max(0, Math.max(...xs) + LABEL_BESIDE + w - x),
    height: Math.max(0, Math.max(...ys) + LABEL_BESIDE + h - y)
  };
  const counts = [];
  return (at, tier) => {
    if (at.x < 0 || at.y < 0) return false;
    for (let t = marked.length - 1; t >= tier; t--) {
      counts[t] ??= new BlockCounts(region, marked[t]);
      if (counts[t].count(at.x, at.y, w, h) > 0) return false;
    }
    return true;
  };
}
function placeLabel(pen, line, others, text) {
  const { cells } = line;
  const own = straightCells(cells);
  const mid = Math.floor((cells.length - 1) / 2);
  const near = [];
  for (let k = 0; k <= LABEL_ALONG; k++)
    for (const i of k === 0 ? [mid] : [mid - k, mid + k])
      if (i >= 0 && i < cells.length) near.push(cells[i]);
  const marked = [
    (x, y) => others.has(x, y) && !own.has(x, y),
    (x, y) => pen.frameCells.has(x, y),
    (x, y) => pen.labelBlocks.has(x, y)
  ];
  const natural = Math.max(...text.map(cellWidth));
  const word = Math.max(...text.flatMap((t) => t.split(/\s+/)).map(cellWidth));
  const whole = pen.wrap ? labelWidths(natural, Math.max(LABEL_LEAST, word)) : [natural];
  const least = pen.wrap ? word : natural;
  const cutWords = least > LABEL_LEAST ? labelWidths(least - 1, LABEL_LEAST) : [];
  const linesAt = (width) => {
    if (width === natural) return [...text];
    return pen.wrap ? wrapped(text, width, pen.ellipsis) : text.map((t) => cut(t, width, pen.ellipsis));
  };
  const phases = [
    [whole, [0, 1]],
    [cutWords, [0, 1]],
    [[...whole, ...cutWords], [2]]
  ];
  for (const [widths, tiers] of phases)
    for (const width of widths) {
      if (pen.budget.done) break;
      const lines = linesAt(width);
      const w = Math.max(...lines.map(cellWidth)) + 2;
      const h = lines.length;
      const clear = clearance(near, w, h, marked);
      const sorted = [];
      const places = (gap) => sorted[gap] ??= blocksAt({ x: 0, y: 0 }, w, h, gap);
      for (const tier of tiers) {
        const at2 = firstPlace(near, places, (p) => {
          pen.budget.charge(w * h);
          return clear(p, tier);
        });
        if (at2)
          return {
            at: at2,
            lines,
            crowded: tier === 2,
            ...width < least && { truncated: true },
            wrappedAt: pen.wrap && width !== natural ? width : void 0
          };
      }
    }
  const m = cells[mid];
  const at = {
    x: Math.max(0, m.x - Math.floor((natural + 2) / 2)),
    y: Math.max(0, m.y - Math.floor((text.length - 1) / 2))
  };
  return { at, lines: [...text], crowded: true };
}
function relationLabel(pen, line, lineCells, style) {
  const text = [...linesOf(line.rel.label), ...linesOf(line.rel.techn)];
  if (text.length === 0) return void 0;
  const { at, lines, crowded, wrappedAt, truncated } = placeLabel(pen, line, lineCells, text);
  const width = Math.max(...lines.map(cellWidth)) + 2;
  const height = lines.length;
  const { canvas, labelBlocks } = pen;
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      canvas.set(at.x + i, at.y + j, " ");
      labelBlocks.add(at.x + i, at.y + j);
    }
  lines.forEach(
    (t, k) => drawText(canvas, at.x + 1 + Math.floor((width - 2 - cellWidth(t)) / 2), at.y + k, t)
  );
  if (canvas.ownership) {
    const source = [line.rel.label, line.rel.techn].flatMap((p) => p?.text.lines ?? []);
    markRelation(pen, source, text, { lines, at, width, wrappedAt }, style);
  }
  return {
    ast: line.rel.ast,
    x: at.x,
    y: at.y,
    width,
    height,
    ...crowded && { crowded },
    ...truncated && { truncated }
  };
}
function routeBounds(rects, cells) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of rects) {
    x0 = Math.min(x0, r.x);
    y0 = Math.min(y0, r.y);
    x1 = Math.max(x1, r.x + r.width);
    y1 = Math.max(y1, r.y + r.height);
  }
  for (const c of cells) {
    x0 = Math.min(x0, c.x);
    y0 = Math.min(y0, c.y);
    x1 = Math.max(x1, c.x + 1);
    y1 = Math.max(y1, c.y + 1);
  }
  const x = Math.max(0, x0 - ROUTE_MARGIN);
  const y = Math.max(0, y0 - ROUTE_MARGIN);
  return { x, y, width: x1 + ROUTE_MARGIN - x, height: y1 + ROUTE_MARGIN - y };
}
function drawC4(layout, glyphs, budget = ROUTE_BUDGET, styleCells, styles) {
  const grid = new Grid(layout);
  const pen = {
    budget: new RouteBudget(budget),
    wrap: layout.labelsWrap === true,
    canvas: new Canvas(0, 0, styleCells),
    glyphs,
    grid,
    ellipsis: glyphs.name === "ascii" ? "..." : "\u2026",
    labelBlocks: new CellSet(),
    frameCells: new CellSet()
  };
  const { canvas, labelBlocks } = pen;
  const field = {
    blocked: new CellSet(),
    ends: new CellSet(),
    frameLevel: new CellSet(),
    frameUpright: new CellSet(),
    level: new CellSet(),
    upright: new CellSet(),
    bounds: { x: 0, y: 0, width: 0, height: 0 }
  };
  const frames = layout.boundaries.map((b) => grid.rect(b.box));
  layout.boundaries.forEach((b, k) => {
    const r = frames[k];
    boxOwnership(canvas, styles?.get(b.ast), r);
    drawFrame(pen.canvas, b.nodeKind === void 0 ? pen.glyphs.dotted : pen.glyphs.solid, r);
    pen.frameCells.border(r);
    const right = r.x + r.width - 1;
    const bottom = r.y + r.height - 1;
    for (let i = r.x + 1; i < right; i++) {
      field.frameLevel.add(i, r.y);
      field.frameLevel.add(i, bottom);
    }
    for (let j = r.y + 1; j < bottom; j++) {
      field.frameUpright.add(r.x, j);
      field.frameUpright.add(right, j);
    }
    for (const [x, y] of [
      [r.x, r.y],
      [right, r.y],
      [r.x, bottom],
      [right, bottom]
    ])
      field.blocked.add(x, y);
  });
  const shapes = layout.elements.map((e) => grid.rect(e.box));
  for (const r of shapes) field.blocked.rect(r);
  const headers = [
    ...layout.boundaries.flatMap((b) => headerText(pen, b)),
    ...titleText(pen, layout.title)
  ];
  cover(field.blocked, headers);
  cover(labelBlocks, headers);
  const endBox = (box) => ({ px: box, cells: grid.rect(box) });
  const boundaryBoxes = /* @__PURE__ */ new Map();
  for (const b of layout.boundaries)
    if (!boundaryBoxes.has(b.alias)) boundaryBoxes.set(b.alias, endBox(b.box));
  const elementBoxes = /* @__PURE__ */ new Map();
  for (const e of layout.elements)
    if (!elementBoxes.has(e.alias)) elementBoxes.set(e.alias, endBox(e.box));
  const boxOf = (alias) => elementBoxes.get(alias) ?? boundaryBoxes.get(alias);
  const requests = [];
  for (const rel of layout.relations) {
    const from = boxOf(rel.from);
    const to = boxOf(rel.to);
    if (from && to) requests.push({ rel, req: requestOf(pen, rel, from, to) });
  }
  for (const { req } of requests) {
    field.ends.add(req.start.x, req.start.y);
    field.ends.add(req.end.x, req.end.y);
  }
  const bounds = routeBounds(
    [...frames, ...shapes],
    requests.flatMap(({ req }) => [
      req.start,
      req.end,
      ...req.guide.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }))
    ])
  );
  const routing = { ...field, bounds };
  const lineCells = new CellSet();
  const lines = requests.map(({ rel, req }) => {
    const cells = routeLine(req, routing, pen.budget);
    cells.forEach((c, k) => {
      const prev = cells[k - 1];
      const next = cells[k + 1];
      for (const n of [prev, next])
        if (n) (n.y === c.y ? field.level : field.upright).add(c.x, c.y);
      lineCells.add(c.x, c.y);
    });
    return { rel, cells, startInto: req.startInto, endInto: req.endInto };
  });
  const setOwner = (role, ast) => {
    if (canvas.ownership) canvas.ownership.owner = ownerFor(role, styles?.get(ast));
  };
  for (const line of lines) {
    setOwner("connector", line.rel.ast);
    drawLine(pen, line);
  }
  for (const r of shapes) {
    for (let j = r.y; j < r.y + r.height; j++)
      for (let i = r.x; i < r.x + r.width; i++) canvas.set(i, j, " ");
    labelBlocks.rect(r);
  }
  layout.elements.forEach((e, k) => {
    boxOwnership(canvas, styles?.get(e.ast), shapes[k]);
    drawBox(canvas, glyphs, shapes[k], FORMS[e.shape]);
  });
  for (const line of lines) {
    setOwner("connector", line.rel.ast);
    drawEnds(pen, line);
  }
  const write = (labels2, ast) => {
    setOwner("label", ast);
    writePlaced(pen, labels2, styles?.get(ast));
  };
  for (const b of layout.boundaries) write(headerText(pen, b), b.ast);
  write(titleText(pen, layout.title), "");
  for (const e of layout.elements) write(elementText(pen, e), e.ast);
  const labels = lines.flatMap((line) => {
    setOwner("label", line.rel.ast);
    return relationLabel(pen, line, lineCells, styles?.get(line.rel.ast)) ?? [];
  });
  const { text, left, top } = trimmed(canvas);
  canvas.ownership?.finish(left, top, []);
  const shift = (c) => ({ ...c, x: c.x - left, y: c.y - top });
  return {
    text,
    left,
    top,
    lines: lines.map((l) => ({ ast: l.rel.ast, cells: l.cells.map(shift) })),
    labels: labels.map(shift),
    headers: headers.map((h) => shift({ x: h.x, y: h.y, width: cellWidth(h.text), height: 1 }))
  };
}

// diagram-c4/src/ascii/warnings.ts
var WHAT = {
  emphasis: "label formatting",
  style: "colours ($bgColor, $fontColor, $borderColor, $textColor, $lineColor)",
  offset: "label offsets ($offsetX, $offsetY)",
  tooltip: "relation descriptions (the SVG tooltip)",
  accessibility: "accTitle and accDescr",
  legend: "legend (its swatches key colours)",
  "relation-label": "room for the full relation label beside its line"
};
var COLOUR_KEYS = /* @__PURE__ */ new Set(["fill", "stroke", "color", "line"]);
var given = (...values) => values.some((v) => v !== void 0 && v.trim() !== "");
function asciiWarnings(model, layout, styledOutput = false) {
  const found = {
    style: [],
    offset: [],
    tooltip: []
  };
  const dropsColor = (...values) => values.some((value) => value?.trim() && (!styledOutput || !parseColor(value)));
  for (const b of layout.boundaries) {
    const { bgColor, fontColor, borderColor, ast } = model.boundaries[b.index];
    if (dropsColor(bgColor, fontColor, borderColor)) found.style.push(ast);
  }
  for (const e of layout.elements) {
    const { bgColor, fontColor, borderColor, ast } = model.elements[e.index];
    if (dropsColor(bgColor, fontColor, borderColor)) found.style.push(ast);
  }
  for (const r of layout.relations) {
    const rel = model.relations[r.index];
    if (dropsColor(rel.textColor, rel.lineColor)) found.style.push(rel.ast);
    if ((rel.offsetX ?? 0) !== 0 || (rel.offsetY ?? 0) !== 0) found.offset.push(rel.ast);
    if (given(rel.descr)) found.tooltip.push(rel.ast);
  }
  const out = [];
  const add = (feature, astIds) => void out.push(asciiDropped(feature, astIds, WHAT[feature]));
  for (const feature of ["style", "offset", "tooltip"])
    if (found[feature].length > 0) add(feature, [...new Set(found[feature])]);
  if (given(model.accTitle, model.accDescr)) add("accessibility", []);
  return out;
}
function asciiWarningsBeta(model, layout, styledOutput = false) {
  const drawn = [
    ...layout.elements.map((e) => model.elements[e.index]),
    ...layout.boundaries.map((b) => model.elements.filter((e) => e.boundary)[b.index]),
    ...layout.relations.map((r) => model.relations[r.index])
  ];
  const styled = model.styles.filter(
    (st) => st.entries.some(
      (e) => COLOUR_KEYS.has(e.key) && (!styledOutput || (e.key === "line" ? e.value !== "solid" : !parseColor(e.value)))
    ) && drawn.some((d) => "kind" in d && d.kind === st.target || d.tags.includes(st.target))
  );
  const out = [];
  const add = (feature, astIds) => void out.push(asciiDropped(feature, astIds, WHAT[feature]));
  if (styled.length > 0)
    add(
      "style",
      styled.map((st) => st.ast)
    );
  if (layout.legendDropped) add("legend", []);
  if (given(model.accTitle, model.accDescr)) add("accessibility", []);
  return out;
}
function droppedDecoration(layout, ast) {
  const ids = [];
  for (const item of layout.boundaries)
    if ([item.label, item.type, item.descr].some((l) => losesEmphasis(l?.text, true)))
      ids.push(item.ast);
  for (const item of layout.elements)
    if ([item.name, item.type, item.descr].some((l) => losesEmphasis(l?.text, true)))
      ids.push(item.ast);
  for (const item of layout.relations)
    if ([item.label, item.techn].some((l) => losesEmphasis(l?.text, true))) ids.push(item.ast);
  const title = losesEmphasis(layout.title?.text, true);
  if (title) {
    const byType = /* @__PURE__ */ new Map();
    statements(ast, byType);
    const id = byType.get("Title")?.at(-1);
    if (id) ids.push(id);
  }
  return ids.length || title ? asciiDropped("emphasis", ids, WHAT.emphasis) : void 0;
}
function truncatedLabels(labels) {
  const ids = labels.filter((l) => l.truncated).map((l) => l.ast);
  if (ids.length) return asciiDropped("relation-label", ids, WHAT["relation-label"]);
}

// diagram-c4/src/ascii.ts
function ascii(model, layout, ctx) {
  const glyphs = glyphSetOf(ctx.config);
  const warnings = isC4Beta(model) ? asciiWarningsBeta(model, layout, Boolean(ctx.styleCells)) : asciiWarnings(model, layout, Boolean(ctx.styleCells));
  for (const w of warnings) ctx.warn(w);
  const decoration = ctx.styleCells && droppedDecoration(layout, ctx.ast);
  if (decoration) ctx.warn(decoration);
  const budget = Math.min(ROUTE_BUDGET, ctx.limits?.maxLayoutWork ?? Infinity);
  const drawing = drawC4(
    layout,
    glyphs,
    budget,
    ctx.styleCells,
    ctx.styleCells && textStyles(model)
  );
  const truncation = truncatedLabels(drawing.labels);
  if (truncation) ctx.warn(truncation);
  return drawing.text;
}
export {
  ascii
};
