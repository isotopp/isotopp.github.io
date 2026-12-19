import "./chunk-2Z77URQ4.mjs";
import {
  bodySourceView,
  parsePreamble
} from "./chunk-STYQ76WO.mjs";
import {
  finishDocument,
  parseWarnings
} from "./chunk-JDRM4BCB.mjs";
import {
  arrowheads,
  marker,
  markerReach,
  markerTrim
} from "./chunk-XJRIPFE5.mjs";
import {
  circle,
  cylinder,
  diamond,
  doubleCircle,
  framedRect,
  hexagon,
  leanLeft,
  leanRight,
  odd,
  rect,
  stadium,
  trapezoidBottom,
  trapezoidTop
} from "./chunk-CH77GAVX.mjs";
import {
  StateLexer
} from "./chunk-IG4MSXUD.mjs";
import {
  capRy,
  cylinderPath,
  cylinderRim,
  drawPoly,
  frameLines,
  ring,
  roundedPolygon,
  themePads
} from "./chunk-5AISEJT7.mjs";
import {
  shownValue
} from "./chunk-KES5AG7G.mjs";
import {
  blockArrowPolygon,
  blockArrowReach,
  blockArrowSize,
  blockLabelSource,
  blockLabels,
  blockStyles,
  isComposite,
  placeGrid,
  sizeGrid
} from "./chunk-CUANVFVZ.mjs";
import {
  edgeLabel,
  textStyle
} from "./chunk-ZC4EEVUX.mjs";
import {
  FIRST_DIAGRAM_KIND,
  ID_CONTROL,
  ID_RESERVED,
  Kind,
  NO_AST_ID,
  ParseState,
  QUOTE,
  STOP2 as STOP,
  charTable,
  checkStyle,
  codePointEnd,
  cook,
  eofNote,
  firstHole,
  idEscaper,
  kindSet,
  layoutLabel,
  openSvgRoot,
  paletteSlots
} from "./chunk-VWTZUDWZ.mjs";
import {
  ASCII_MAX,
  AT,
  BACKSLASH,
  BACKTICK,
  COLON,
  COMMA,
  CR,
  DASH,
  DEFAULT_LIMITS,
  DOT,
  DQUOTE,
  EQUALS,
  GT,
  HASH,
  LBRACE,
  LBRACKET,
  LF,
  LIMIT_CODES,
  LPAREN,
  LT,
  PERCENT,
  PIPE,
  RBRACE,
  RBRACKET,
  RPAREN,
  SLASH,
  TAB,
  checkLimit,
  formatList,
  isDigit,
  isSpace,
  isWord,
  pxProfile,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-block/src/generated/config-defaults.ts
var blockConfigDefaults = {
  "useMaxWidth": true,
  "padding": 8
};

// diagram-block/src/codes.ts
var BLOCK_STYLE_UNKNOWN = "BLOCK_STYLE_UNKNOWN";
var BLOCK_SIZE_INVALID = "BLOCK_SIZE_INVALID";
var BLOCK_TRUNCATED = "BLOCK_TRUNCATED";
var BLOCK_CONFIG_INVALID = "BLOCK_CONFIG_INVALID";

// core/src/layout/box-exit.ts
function boxExit(hw, hh, dx, dy) {
  const tx = dx === 0 ? Infinity : hw / Math.abs(dx);
  const ty = dy === 0 ? Infinity : hh / Math.abs(dy);
  return Math.min(tx, ty);
}

// diagram-block/src/shapes/outline.ts
function polyPoints(o) {
  if (o.rounded) return o.rounded;
  if (!(o.r && o.r > 0) || o.points.length < 3) return o.points;
  const flat2 = [];
  for (const p of o.points) flat2.push(p.x, p.y);
  const rounded = roundedPolygon(flat2, o.r);
  const out = [];
  for (let i = 0; i + 1 < rounded.length; i += 2) out.push({ x: rounded[i], y: rounded[i + 1] });
  return out;
}
function outlineExtent(o) {
  switch (o.kind) {
    case "rect":
    case "cylinder":
      return [-o.width / 2, -o.height / 2, o.width / 2, o.height / 2];
    case "ellipse":
      return [-o.rx, -o.ry, o.rx, o.ry];
    case "polygon": {
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const p of o.points) {
        x0 = Math.min(x0, p.x);
        y0 = Math.min(y0, p.y);
        x1 = Math.max(x1, p.x);
        y1 = Math.max(y1, p.y);
      }
      return o.points.length > 0 ? [x0, y0, x1, y1] : [0, 0, 0, 0];
    }
  }
}
function ellipseExit(rx, ry, cy, dx, dy) {
  if (rx <= 0 || ry <= 0) return 0;
  const a = (dx / rx) ** 2 + (dy / ry) ** 2;
  const b = -2 * dy * cy / (ry * ry);
  const c = (cy / ry) ** 2 - 1;
  const disc = b * b - 4 * a * c;
  return disc < 0 ? 0 : Math.max(0, (-b + Math.sqrt(disc)) / (2 * a));
}
function polygonExit(points, dx, dy) {
  let best = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const den = dx * ey - dy * ex;
    if (den === 0) continue;
    const t = (a.x * ey - a.y * ex) / den;
    const u = (a.x * dy - a.y * dx) / den;
    if (t > best && u >= 0 && u <= 1) best = t;
  }
  return best;
}
function roundedExit(w, h, rx, dx, dy) {
  const hw = w / 2;
  const hh = h / 2;
  const t = boxExit(hw, hh, dx, dy);
  const r = Math.min(rx, hw, hh);
  if (r <= 0) return t;
  const x = Math.abs(t * dx);
  const y = Math.abs(t * dy);
  if (x <= hw - r || y <= hh - r) return t;
  const cx = hw - r;
  const cy = hh - r;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const b = -2 * (ax * cx + ay * cy);
  const c = cx * cx + cy * cy - r * r;
  const disc = b * b - 4 * c;
  return disc < 0 ? t : (-b + Math.sqrt(disc)) / 2;
}
function clipOutline(o, dx, dy) {
  const len = Math.hypot(dx, dy);
  if (!(len > 0)) return { x: 0, y: 0 };
  const ux = dx / len;
  const uy = dy / len;
  let t;
  switch (o.kind) {
    case "rect":
      t = roundedExit(o.width, o.height, o.rx, ux, uy);
      break;
    case "ellipse":
      t = ellipseExit(o.rx, o.ry, 0, ux, uy);
      break;
    case "polygon": {
      const pts = polyPoints(o);
      t = pts.length >= 3 ? polygonExit(pts, ux, uy) : 0;
      break;
    }
    case "cylinder": {
      const ry = Math.min(o.ry, o.height / 2);
      const body = boxExit(o.width / 2, o.height / 2 - ry, ux, uy);
      const capY = o.height / 2 - ry;
      t = Math.max(
        body,
        ellipseExit(o.width / 2, ry, -capY, ux, uy),
        ellipseExit(o.width / 2, ry, capY, ux, uy)
      );
      break;
    }
  }
  return Number.isFinite(t) ? { x: t * ux, y: t * uy } : { x: 0, y: 0 };
}
function pointInPolygon(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i];
    const b = pts[j];
    if (a.y > py !== b.y > py && px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}
function segmentMissesBox(a, b, x0, y0, x1, y1) {
  return Math.max(a.x, b.x) < x0 || Math.min(a.x, b.x) > x1 || Math.max(a.y, b.y) < y0 || Math.min(a.y, b.y) > y1;
}
var axisEnter = (a, d, lo, hi) => d > 0 ? (lo - a) / d : (hi - a) / d;
var axisExit = (a, d, lo, hi) => d > 0 ? (hi - a) / d : (lo - a) / d;
var axisOpen = (a, d, lo, hi) => d !== 0 || a > lo && a < hi;
function segmentRectHit(a, b, x0, y0, x1, y1) {
  if (segmentMissesBox(a, b, x0, y0, x1, y1)) return 0;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t0 = Math.max(
    0,
    dx !== 0 ? axisEnter(a.x, dx, x0, x1) : 0,
    dy !== 0 ? axisEnter(a.y, dy, y0, y1) : 0
  );
  const t1 = Math.min(
    1,
    dx !== 0 ? axisExit(a.x, dx, x0, x1) : 1,
    dy !== 0 ? axisExit(a.y, dy, y0, y1) : 1
  );
  if (t0 > t1) return 0;
  return t0 < t1 && axisOpen(a.x, dx, x0, x1) && axisOpen(a.y, dy, y0, y1) ? 2 : 1;
}
function minAbs(lo, hi) {
  if (lo > 0) return lo;
  return hi < 0 ? -hi : 0;
}
var isAxisDiamond = (a, b, c, d) => a.x === 0 && c.x === 0 && b.y === 0 && d.y === 0 && a.y === -c.y && b.x === -d.x;
var OUTLINE_EPS = 1e-6;
function diamondAgainst(pts, x0, y0, x1, y1) {
  if (pts.length !== 4) return void 0;
  const p0 = pts[0];
  const p1 = pts[1];
  const p2 = pts[2];
  const p3 = pts[3];
  let hw = 0;
  let hh = 0;
  if (isAxisDiamond(p0, p1, p2, p3)) {
    hw = Math.abs(p1.x);
    hh = Math.abs(p0.y);
  } else if (isAxisDiamond(p1, p2, p3, p0)) {
    hw = Math.abs(p2.x);
    hh = Math.abs(p1.y);
  } else {
    return void 0;
  }
  if (!(hw > 0 && hh > 0)) return "out";
  const lim = 1 - OUTLINE_EPS * Math.hypot(1 / hw, 1 / hh);
  const maxAx = Math.max(Math.abs(x0), Math.abs(x1));
  const maxAy = Math.max(Math.abs(y0), Math.abs(y1));
  if (maxAx / hw + maxAy / hh < lim) return "in";
  return minAbs(x0, x1) / hw + minAbs(y0, y1) / hh >= lim ? "out" : "cross";
}
function polygonAgainst(pts, x0, y0, x1, y1) {
  if (pts.length < 3) return "out";
  const diamond2 = diamondAgainst(pts, x0, y0, x1, y1);
  if (diamond2 !== void 0) return diamond2;
  const ix0 = x0 + OUTLINE_EPS;
  const iy0 = y0 + OUTLINE_EPS;
  const ix1 = x1 - OUTLINE_EPS;
  const iy1 = y1 - OUTLINE_EPS;
  const shrunk = ix0 < ix1 && iy0 < iy1;
  let hitsBoundary = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[j];
    const b = pts[i];
    const hit = segmentRectHit(a, b, x0, y0, x1, y1);
    if (hit === 0) continue;
    hitsBoundary = true;
    if (hit === 2 && (!shrunk || segmentRectHit(a, b, ix0, iy0, ix1, iy1) === 2)) return "cross";
  }
  if (!pointInPolygon((x0 + x1) / 2, (y0 + y1) / 2, pts)) return "out";
  return hitsBoundary ? "cross" : "in";
}
function roundedRectAgainst(o, x0, y0, x1, y1) {
  const hw = o.width / 2;
  const hh = o.height / 2;
  const maxAx = Math.max(Math.abs(x0), Math.abs(x1));
  const maxAy = Math.max(Math.abs(y0), Math.abs(y1));
  const inHw = hw - OUTLINE_EPS;
  const inHh = hh - OUTLINE_EPS;
  if (minAbs(x0, x1) >= inHw || minAbs(y0, y1) >= inHh) return "out";
  if (o.rx <= 0) return maxAx < inHw && maxAy < inHh ? "in" : "cross";
  const rad = Math.min(o.rx, hw, hh);
  if (rad <= OUTLINE_EPS) return maxAx < inHw && maxAy < inHh ? "in" : "cross";
  const cx = hw - rad;
  const cy = hh - rad;
  const r2 = (rad - OUTLINE_EPS) * (rad - OUTLINE_EPS);
  const maxQx = Math.max(0, maxAx - cx);
  const maxQy = Math.max(0, maxAy - cy);
  if (maxQx * maxQx + maxQy * maxQy < r2) return "in";
  const minQx = Math.max(0, minAbs(x0, x1) - cx);
  const minQy = Math.max(0, minAbs(y0, y1) - cy);
  return minQx * minQx + minQy * minQy >= r2 ? "out" : "cross";
}
function ellipseAgainst(o, x0, y0, x1, y1) {
  const rx = o.rx - OUTLINE_EPS;
  const ry = o.ry - OUTLINE_EPS;
  if (rx <= 0 || ry <= 0) return "out";
  const ux = Math.max(Math.abs(x0), Math.abs(x1)) / rx;
  const uy = Math.max(Math.abs(y0), Math.abs(y1)) / ry;
  if (ux * ux + uy * uy < 1) return "in";
  const lx = minAbs(x0, x1) / rx;
  const ly = minAbs(y0, y1) / ry;
  return lx * lx + ly * ly >= 1 ? "out" : "cross";
}
function cylinderAgainst(o, x0, y0, x1, y1) {
  const hw = o.width / 2;
  const hh = o.height / 2;
  const inHw = hw - OUTLINE_EPS;
  if (inHw <= 0 || hh <= OUTLINE_EPS) return "out";
  const maxAx = Math.max(Math.abs(x0), Math.abs(x1));
  const maxAy = Math.max(Math.abs(y0), Math.abs(y1));
  const ry = Math.min(o.ry, hh);
  const capY = hh - ry;
  const inRy = ry - OUTLINE_EPS;
  if (inRy <= 0) return maxAx < inHw && maxAy < hh - OUTLINE_EPS ? "in" : "cross";
  const ux = maxAx / inHw;
  const uy = Math.max(0, maxAy - capY) / inRy;
  if (ux * ux + uy * uy < 1) return "in";
  const lx = minAbs(x0, x1) / inHw;
  const ly = Math.max(0, minAbs(y0, y1) - capY) / inRy;
  return lx * lx + ly * ly >= 1 ? "out" : "cross";
}
function rectAgainstOutline(o, x0, y0, x1, y1) {
  switch (o.kind) {
    case "rect":
      return roundedRectAgainst(o, x0, y0, x1, y1);
    case "ellipse":
      return ellipseAgainst(o, x0, y0, x1, y1);
    case "cylinder":
      return cylinderAgainst(o, x0, y0, x1, y1);
    case "polygon":
      return polygonAgainst(polyPoints(o), x0, y0, x1, y1);
  }
}

// diagram-block/src/layout/metrics.ts
var BLOCK_METRICS = {
  padding: 8,
  roundRadius: 5,
  margin: 5,
  loopAngle: 30,
  loopReach: 24,
  maxSizings: 16,
  maxPadding: 1e3,
  labelClearance: 2,
  labelRimStep: 1,
  labelSlideStride: 4
};
var CUBIC_MIDDLE = { end: 1 / 8, control: 3 / 8 };
var NORMAL_WEIGHT = 400;
var TAG_SPATIAL = {
  minBlocks: 32,
  maxDim: 64,
  overflowCells: 16
};

// diagram-block/src/layout/edge-label.ts
var BORDER_EPS = 1e-6;
function againstScalar(b, rx0, ry0, rx1, ry1) {
  const { outline, box } = b;
  if (!outline) return "out";
  const bx0 = box.x;
  const by0 = box.y;
  const bx1 = bx0 + box.width;
  const by1 = by0 + box.height;
  if (!(rx0 < bx1 - BORDER_EPS && bx0 < rx1 - BORDER_EPS && ry0 < by1 - BORDER_EPS && by0 < ry1 - BORDER_EPS)) {
    return "out";
  }
  if (bx0 >= rx0 && by0 >= ry0 && bx1 <= rx1 && by1 <= ry1) return "cross";
  return rectAgainstOutline(
    outline,
    rx0 - b.centre.x,
    ry0 - b.centre.y,
    rx1 - b.centre.x,
    ry1 - b.centre.y
  );
}
function clearScalar(rx0, ry0, rx1, ry1, field) {
  const { blocks, homes } = field;
  for (const b of blocks) {
    const where = againstScalar(b, rx0, ry0, rx1, ry1);
    if (where === "cross" || where === "in" && !homes.has(b)) return false;
  }
  return true;
}
function makeHeadBox(end, dirX, dirY, hw, hh, reach) {
  if (!(reach.back > 0)) return void 0;
  const ax = Math.abs(dirX);
  const ay = Math.abs(dirY);
  const along = reach.back / 2;
  return {
    cx: end.x + dirX * along,
    cy: end.y + dirY * along,
    limX: hw + ax * along + ay * reach.side,
    limY: hh + ay * along + ax * reach.side,
    limU: along + hw * ax + hh * ay,
    limV: reach.side + hw * ay + hh * ax
  };
}
function hitsHead(cx, cy, ux, uy, h) {
  const dx = cx - h.cx;
  const dy = cy - h.cy;
  return Math.abs(dx) < h.limX && Math.abs(dy) < h.limY && Math.abs(dx * ux + dy * uy) < h.limU && Math.abs(dy * ux - dx * uy) < h.limV;
}
function advanceCursor(c, stride) {
  if (!c.hiPending && c.lIdx < 0 && c.rIdx > c.maxIdx) return false;
  const dL = c.lIdx >= 0 ? Math.abs(c.lo + c.lIdx * c.step - c.home) : Infinity;
  const dR = c.rIdx <= c.maxIdx ? Math.abs(c.lo + c.rIdx * c.step - c.home) : Infinity;
  const useLeft = dL <= dR;
  const dGrid = useLeft ? dL : dR;
  if (c.hiPending && c.dHi <= dGrid) {
    c.spot = c.hi;
    c.dist = c.dHi;
    c.hiPending = false;
  } else if (useLeft) {
    c.spot = c.lo + c.lIdx * c.step;
    c.dist = dL;
    c.lIdx -= stride;
  } else {
    c.spot = c.lo + c.rIdx * c.step;
    c.dist = dR;
    c.rIdx += stride;
  }
  return true;
}
function refineLeftStart(range, step, loDist) {
  const { lo, home, left } = range;
  let idx = loDist < 0 ? left : Math.max(-1, Math.min(left, Math.floor((home - lo - loDist) / step)));
  while (idx >= 0 && Math.abs(lo + idx * step - home) <= loDist) idx--;
  while (idx < left && Math.abs(lo + (idx + 1) * step - home) > loDist) idx++;
  return idx;
}
function refineRightStart(range, step, loDist) {
  const { lo, home, right, maxIdx } = range;
  let idx = loDist < 0 ? right : Math.min(maxIdx + 1, Math.max(right, Math.ceil((home + loDist - lo) / step)));
  while (idx <= maxIdx && Math.abs(lo + idx * step - home) <= loDist) idx++;
  while (idx > right && Math.abs(lo + (idx - 1) * step - home) > loDist) idx--;
  return idx;
}
function scanCoarse(range, ok, phase1Limit) {
  const step = BLOCK_METRICS.labelRimStep;
  const stride = BLOCK_METRICS.labelSlideStride;
  const cursor = {
    lo: range.lo,
    hi: range.hi,
    home: range.home,
    step,
    maxIdx: range.maxIdx,
    dHi: Math.abs(range.hi - range.home),
    hiPending: true,
    lIdx: range.left >= 0 ? range.left - range.left % stride : -1,
    rIdx: range.right <= range.maxIdx ? Math.ceil(range.right / stride) * stride : range.maxIdx + 1,
    spot: 0,
    dist: 0
  };
  while (advanceCursor(cursor, stride)) {
    if (cursor.dist >= phase1Limit) return void 0;
    if (ok(cursor.spot)) return { spot: cursor.spot, dist: cursor.dist };
  }
  return void 0;
}
function scanFine(range, first, firstDist, ok, maxDist) {
  const step = BLOCK_METRICS.labelRimStep;
  const loDist = firstDist - BLOCK_METRICS.labelSlideStride * step;
  const dHi = Math.abs(range.hi - range.home);
  const cursor = {
    lo: range.lo,
    hi: range.hi,
    home: range.home,
    step,
    maxIdx: range.maxIdx,
    dHi,
    hiPending: dHi > loDist && dHi <= firstDist,
    lIdx: refineLeftStart(range, step, loDist),
    rIdx: refineRightStart(range, step, loDist),
    spot: 0,
    dist: 0
  };
  while (advanceCursor(cursor, 1)) {
    if (cursor.dist >= maxDist) return void 0;
    if (cursor.spot === first || ok(cursor.spot)) return cursor.spot;
  }
  return void 0;
}
function nearestSpot(lo, hi, home, ok, maxDist = Infinity) {
  const step = BLOCK_METRICS.labelRimStep;
  if (!(lo < hi)) return Math.abs(hi - home) < maxDist && ok(hi) ? hi : void 0;
  let maxIdx = Math.floor((hi - lo) / step);
  while (maxIdx >= 0 && lo + maxIdx * step >= hi) maxIdx--;
  while (lo + (maxIdx + 1) * step < hi) maxIdx++;
  const mid = Math.floor((home - lo) / step);
  const range = {
    lo,
    hi,
    home,
    maxIdx,
    left: Math.min(maxIdx, mid),
    right: Math.max(0, mid + 1)
  };
  const phase1Limit = maxDist + BLOCK_METRICS.labelSlideStride * step;
  const first = scanCoarse(range, ok, phase1Limit);
  if (!first) return void 0;
  return scanFine(range, first.spot, first.dist, ok, maxDist);
}
function slide(room, track, g, field, side = 0, maxDist = Infinity) {
  const { s, t, headStart, headEnd } = track;
  const len = Math.hypot(t.x - s.x, t.y - s.y);
  if (!(len > 0)) return { placed: void 0, blockedByHead: false };
  const ux = (t.x - s.x) / len;
  const uy = (t.y - s.y) / len;
  const ax = Math.abs(ux);
  const ay = Math.abs(uy);
  const rw2 = room.width / 2;
  const rh2 = room.height / 2;
  const ghw = rw2 + g;
  const ghh = rh2 + g;
  const half = side === 0 ? Math.min(ax > 0 ? ghw / ax : Infinity, ay > 0 ? ghh / ay : Infinity) : 0;
  const lo = side === 0 ? half + headStart : 0;
  const hi = side === 0 ? len - half - headEnd : len;
  if (lo > hi) return { placed: void 0, blockedByHead: false };
  const home = (room.x + rw2 - s.x) * ux + (room.y + rh2 - s.y) * uy;
  const off = side * (ghw * ay + ghh * ax);
  const hStart = makeHeadBox(s, ux, uy, ghw, ghh, track.reachStart);
  const hEnd = makeHeadBox(t, -ux, -uy, ghw, ghh, track.reachEnd);
  let blockedByHead = false;
  const k = nearestSpot(
    lo,
    hi,
    home,
    (spot) => {
      const x = s.x + ux * spot - uy * off - rw2;
      const y = s.y + uy * spot + ux * off - rh2;
      const cx = x + rw2;
      const cy = y + rh2;
      if (hStart && hitsHead(cx, cy, ux, uy, hStart) || hEnd && hitsHead(cx, cy, ux, uy, hEnd)) {
        blockedByHead = true;
        return false;
      }
      return clearScalar(x - g, y - g, x + room.width + g, y + room.height + g, field);
    },
    maxDist
  );
  if (k === void 0) return { placed: void 0, blockedByHead };
  return {
    placed: { ...room, x: s.x + ux * k - uy * off - rw2, y: s.y + uy * k + ux * off - rh2 },
    blockedByHead
  };
}
var apart = (a, b) => (a.x + a.width / 2 - b.x - b.width / 2) ** 2 + (a.y + a.height / 2 - b.y - b.height / 2) ** 2;
function beside(room, track, field) {
  const g = BLOCK_METRICS.labelClearance;
  const one = slide(room, track, g, field, -1).placed;
  if (!one) return slide(room, track, g, field, 1).placed;
  const { s, t } = track;
  const len = Math.hypot(t.x - s.x, t.y - s.y);
  if (!(len > 0)) return one;
  const ux = (t.x - s.x) / len;
  const uy = (t.y - s.y) / len;
  const absOff = (room.width / 2 + g) * Math.abs(uy) + (room.height / 2 + g) * Math.abs(ux);
  const pOff = -(room.x + room.width / 2 - s.x) * uy + (room.y + room.height / 2 - s.y) * ux;
  const maxD2 = apart(one, room) - (absOff - pOff) * (absOff - pOff);
  if (!(maxD2 > 0)) return one;
  const other = slide(room, track, g, field, 1, Math.sqrt(maxD2) + 1e-6).placed;
  if (!other) return one;
  return apart(other, room) < apart(one, room) ? other : one;
}
var NO_HEAD = { back: 0, side: 0 };
function clearTag(room, track, field) {
  if (clearScalar(room.x, room.y, room.x + room.width, room.y + room.height, field)) return room;
  const g = BLOCK_METRICS.labelClearance;
  const cleared = slide(room, track, g, field);
  if (cleared.placed) return cleared.placed;
  const tight = slide(room, track, 0, field);
  if (tight.placed) return tight.placed;
  const side = beside(room, track, field);
  if (side) return side;
  if (!cleared.blockedByHead && !tight.blockedByHead) return room;
  const tips = { ...track, reachStart: NO_HEAD, reachEnd: NO_HEAD };
  if (cleared.blockedByHead) {
    const tipCleared = slide(room, tips, g, field).placed;
    if (tipCleared) return tipCleared;
  }
  if (tight.blockedByHead) {
    const tipTight = slide(room, tips, 0, field).placed;
    if (tipTight) return tipTight;
  }
  return room;
}
function homesOf(e, blocks, indexById) {
  const homes = /* @__PURE__ */ new Set();
  const si = indexById.get(e.start);
  const ei = indexById.get(e.end);
  const startBlock = si !== void 0 ? blocks[si] : void 0;
  const endBlock = ei !== void 0 ? blocks[ei] : void 0;
  if (startBlock) homes.add(startBlock);
  if (endBlock) homes.add(endBlock);
  if (!startBlock || !endBlock) return homes;
  if (startBlock.parent === void 0 && endBlock.parent === void 0) return homes;
  const fromLineage = /* @__PURE__ */ new Set();
  for (let at = si; at !== void 0 && blocks[at]; at = blocks[at].parent) {
    fromLineage.add(blocks[at]);
  }
  for (let at = ei; at !== void 0 && blocks[at]; at = blocks[at].parent) {
    const b = blocks[at];
    if (fromLineage.has(b)) homes.add(b);
  }
  return homes;
}
var boxMeetsSweep = (b, q) => q.x0 < b.x + b.width && b.x < q.x1 && q.y0 < b.y + b.height && b.y < q.y1;
var clampCell = (v, origin, invCell, limit) => Math.max(0, Math.min(limit, Math.floor((v - origin) * invCell)));
function drawnExtent(blocks) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let sumW = 0;
  let sumH = 0;
  let count = 0;
  for (const b of blocks) {
    if (!b.outline) continue;
    const { x, y, width, height } = b.box;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + width);
    maxY = Math.max(maxY, y + height);
    sumW += width;
    sumH += height;
    count++;
  }
  return { minX, minY, maxX, maxY, sumW, sumH, count };
}
function insertIntoGrid(grid, blockIdx, b) {
  const { x, y, width, height } = b.box;
  const cx0 = clampCell(x, grid.originX, grid.invCellW, grid.cols - 1);
  const cx1 = clampCell(x + width, grid.originX, grid.invCellW, grid.cols - 1);
  const cy0 = clampCell(y, grid.originY, grid.invCellH, grid.rows - 1);
  const cy1 = clampCell(y + height, grid.originY, grid.invCellH, grid.rows - 1);
  if ((cx1 - cx0 + 1) * (cy1 - cy0 + 1) > TAG_SPATIAL.overflowCells) {
    grid.large.push(b);
    return;
  }
  for (let cy = cy0; cy <= cy1; cy++) {
    const rowBase = cy * grid.cols;
    for (let cx = cx0; cx <= cx1; cx++) {
      const idx = rowBase + cx;
      let bucket = grid.buckets[idx];
      if (!bucket) grid.buckets[idx] = bucket = [];
      bucket.push(blockIdx);
    }
  }
}
function buildSpatialGrid(blocks) {
  const { minX, minY, maxX, maxY, sumW, sumH, count } = drawnExtent(blocks);
  if (count === 0) return void 0;
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const cellW = Math.max(1, sumW / count * 2);
  const cellH = Math.max(1, sumH / count * 2);
  const cols = Math.max(1, Math.min(TAG_SPATIAL.maxDim, Math.ceil(spanX / cellW)));
  const rows = Math.max(1, Math.min(TAG_SPATIAL.maxDim, Math.ceil(spanY / cellH)));
  const grid = {
    blocks,
    originX: minX,
    originY: minY,
    maxX,
    maxY,
    cols,
    rows,
    invCellW: spanX > 0 ? cols / spanX : 0,
    invCellH: spanY > 0 ? rows / spanY : 0,
    buckets: new Array(cols * rows),
    large: [],
    seen: new Int32Array(blocks.length),
    queryId: 0
  };
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.outline) insertIntoGrid(grid, i, b);
  }
  return grid;
}
function collectBucket(grid, bucket, q, out) {
  const qid = grid.queryId;
  for (const idx of bucket) {
    if (grid.seen[idx] === qid) continue;
    grid.seen[idx] = qid;
    const b = grid.blocks[idx];
    if (boxMeetsSweep(b.box, q)) out.push(b);
  }
}
function querySpatialGrid(grid, q, out) {
  out.length = 0;
  if (q.x1 <= grid.originX || q.x0 >= grid.maxX || q.y1 <= grid.originY || q.y0 >= grid.maxY) {
    return;
  }
  grid.queryId++;
  const cx0 = clampCell(q.x0, grid.originX, grid.invCellW, grid.cols - 1);
  const cx1 = clampCell(q.x1, grid.originX, grid.invCellW, grid.cols - 1);
  const cy0 = clampCell(q.y0, grid.originY, grid.invCellH, grid.rows - 1);
  const cy1 = clampCell(q.y1, grid.originY, grid.invCellH, grid.rows - 1);
  for (let cy = cy0; cy <= cy1; cy++) {
    const rowBase = cy * grid.cols;
    for (let cx = cx0; cx <= cx1; cx++) {
      const bucket = grid.buckets[rowBase + cx];
      if (bucket) collectBucket(grid, bucket, q, out);
    }
  }
  for (const b of grid.large) {
    if (boxMeetsSweep(b.box, q)) out.push(b);
  }
}
function filterBlocks(blocks, q, out) {
  out.length = 0;
  for (const b of blocks) {
    if (b.outline && boxMeetsSweep(b.box, q)) out.push(b);
  }
}
function sweepBounds(room, s, t) {
  const len = Math.hypot(t.x - s.x, t.y - s.y);
  if (!(len > 0)) {
    return { x0: room.x, y0: room.y, x1: room.x + room.width, y1: room.y + room.height };
  }
  const g = BLOCK_METRICS.labelClearance;
  const hw = room.width / 2 + g;
  const hh = room.height / 2 + g;
  const ax = Math.abs(t.x - s.x) / len;
  const ay = Math.abs(t.y - s.y) / len;
  const maxOff = hw * ay + hh * ax;
  const padX = hw + ay * maxOff;
  const padY = hh + ax * maxOff;
  return {
    x0: Math.min(room.x, Math.min(s.x, t.x) - padX),
    y0: Math.min(room.y, Math.min(s.y, t.y) - padY),
    x1: Math.max(room.x + room.width, Math.max(s.x, t.x) + padX),
    y1: Math.max(room.y + room.height, Math.max(s.y, t.y) + padY)
  };
}
function buildIdIndex(blocks) {
  const map = /* @__PURE__ */ new Map();
  for (let i = 0; i < blocks.length; i++) {
    const id = blocks[i].id;
    if (!map.has(id)) map.set(id, i);
  }
  return map;
}
function placeEdgeTag(e, blocks, heads, idIndex, grid, nearby) {
  if (e.kind !== "line" || !e.label) return e;
  const s = e.points[0];
  const t = e.points[e.points.length - 1];
  const sweep = sweepBounds(e.label, s, t);
  if (grid) querySpatialGrid(grid, sweep, nearby);
  else filterBlocks(blocks, sweep, nearby);
  const track = {
    s,
    t,
    headStart: markerTrim(e.arrowTypeStart, heads),
    headEnd: markerTrim(e.arrowTypeEnd, heads),
    reachStart: markerReach(e.arrowTypeStart, heads),
    reachEnd: markerReach(e.arrowTypeEnd, heads)
  };
  const label = clearTag(e.label, track, { blocks: nearby, homes: homesOf(e, blocks, idIndex) });
  return label === e.label ? e : { ...e, label };
}
function clearTags(edges, blocks, heads, indexById) {
  let labelledCount = 0;
  for (const e of edges) {
    if (e.kind === "line" && e.label) labelledCount++;
  }
  if (labelledCount === 0) return edges;
  const resolvedHeads = typeof heads === "function" ? heads() : heads;
  const idIndex = indexById ?? buildIdIndex(blocks);
  const grid = labelledCount > 1 && blocks.length > TAG_SPATIAL.minBlocks ? buildSpatialGrid(blocks) : void 0;
  const nearby = [];
  const out = new Array(edges.length);
  for (let i = 0; i < edges.length; i++) {
    out[i] = placeEdgeTag(edges[i], blocks, resolvedHeads, idIndex, grid, nearby);
  }
  return out;
}

// diagram-block/src/shapes/leaf.ts
var rect2 = (radius) => (width, height, _p, rx) => ({ kind: "rect", width, height, rx: radius(width, height, rx) });
var square = rect2(() => 0);
var ellipse = (W) => ({ kind: "ellipse", rx: W / 2, ry: W / 2 });
var toPoints = (coords) => {
  const points = [];
  for (let i = 0; i + 1 < coords.length; i += 2) points.push({ x: coords[i], y: coords[i + 1] });
  return points;
};
var polygon = (shape, radius) => ({
  shape,
  outline: (W, H, p) => {
    const coords = shape.points(W, H, p);
    const points = toPoints(coords);
    const r = radius?.(p);
    return r && r > 0 ? { kind: "polygon", points, r, rounded: toPoints(roundedPolygon(coords, r)) } : { kind: "polygon", points };
  }
});
var SHAPE_DEFS = {
  // v12 drew the square and round blocks as its `rect`, round with its corner radius.
  rect: { shape: rect, outline: rect2((W, H, rx) => Math.min(rx, W / 2, H / 2)) },
  stadium: { shape: stadium, outline: rect2((W, H) => Math.min(H / 2, W / 2)) },
  "fr-rect": { shape: framedRect, outline: square },
  cyl: {
    shape: cylinder,
    outline: (width, height) => ({ kind: "cylinder", width, height, ry: capRy(width) })
  },
  circle: { shape: circle, keepsSize: true, outline: ellipse },
  "dbl-circ": { shape: doubleCircle, keepsSize: true, outline: ellipse },
  diam: { ...polygon(diamond, (p) => p.diamondR), keepsSize: true },
  hex: polygon(hexagon),
  odd: polygon(odd),
  "lean-r": polygon(leanRight),
  "lean-l": polygon(leanLeft),
  "trap-b": polygon(trapezoidBottom),
  "trap-t": polygon(trapezoidTop)
};
var leafSize = (shape, tw, th, p) => SHAPE_DEFS[shape].shape.size(tw, th, p);
var keepsSize = (shape) => SHAPE_DEFS[shape].keepsSize === true;
var leafOutline = ({ shape, width, height, pads, rx }) => SHAPE_DEFS[shape].outline(width, height, pads, rx);

// diagram-block/src/layout/kinds.ts
var SHAPE_OF = {
  na: "rect",
  square: "rect",
  round: "rect",
  circle: "circle",
  doublecircle: "dbl-circ",
  diamond: "diam",
  hexagon: "hex",
  stadium: "stadium",
  subroutine: "fr-rect",
  cylinder: "cyl",
  rect_left_inv_arrow: "odd",
  lean_right: "lean-r",
  lean_left: "lean-l",
  trapezoid: "trap-b",
  inv_trapezoid: "trap-t",
  block_arrow: "block-arrow",
  composite: "composite",
  space: "space"
};
var NOTHING = { w: 0, h: 0, dy: 0, band: 0 };
var CENTRE = { x: 0, y: 0 };
var labelOf = (parts) => parts.label ?? NOTHING;
var KINDS = {
  // D444: a labelled composite has a band above its grid, `padding` and then the label. It is
  // as wide as its label (v12's composite padding, 0); an empty one is the band and a padding.
  composite: {
    natural: ({ label, padding }) => {
      if (!label) return NOTHING;
      const band = padding + label.h;
      return { w: label.w, h: band + padding, dy: 0, band };
    },
    draw: ({ cell, label, padding }) => ({
      outline: { kind: "rect", width: cell.w, height: cell.h, rx: 0 },
      label: label ? { x: 0, y: -cell.h / 2 + padding + label.h / 2 } : CENTRE
    })
  },
  "block-arrow": {
    natural: (parts) => {
      const { w, h } = blockArrowSize(
        { width: labelOf(parts).w, height: labelOf(parts).h },
        parts.padding,
        parts.directions
      );
      return { w, h, dy: 0, band: 0 };
    },
    // v12 stretched the arrow to its cell only when it spans and the cell is wider. The natural
    // size holds the polygon's reach past its body (#1193); the body is drawn without it.
    draw: (parts) => {
      const { span, cell, natural, directions, padding } = parts;
      const label = { width: labelOf(parts).w, height: labelOf(parts).h };
      const reach = 2 * blockArrowReach(directions, label, padding).x;
      const width = span > 1 && cell.w > natural.w ? cell.w - reach : natural.w - reach;
      return {
        outline: {
          kind: "polygon",
          points: blockArrowPolygon({ directions, label, padding, width })
        },
        label: CENTRE
      };
    }
  },
  leaf: {
    natural: (parts) => {
      const { w, h, dy } = leafSize(
        leafOf(parts.type),
        labelOf(parts).w,
        labelOf(parts).h,
        parts.pads
      );
      return { w, h, dy, band: 0 };
    },
    // The shapes that fill their cell are at least their own size, as v12's `rect` drew.
    draw: ({ type, cell, natural, pads }) => {
      const shape = leafOf(type);
      const keep = keepsSize(shape);
      return {
        outline: leafOutline({
          shape,
          width: keep ? natural.w : Math.max(natural.w, cell.w),
          height: keep ? natural.h : Math.max(natural.h, cell.h),
          pads,
          rx: type === "round" ? BLOCK_METRICS.roundRadius : 0
        }),
        label: { x: 0, y: natural.dy }
      };
    }
  }
};
var leafOf = (type) => SHAPE_OF[type];
function kindOf(type) {
  if (isComposite({ type })) return KINDS.composite;
  return SHAPE_OF[type] === "block-arrow" ? KINDS["block-arrow"] : KINDS.leaf;
}

// diagram-block/src/layout/layout.ts
function blockPadding(config, warn) {
  const p = config.block?.padding;
  if (p === void 0) return BLOCK_METRICS.padding;
  const invalid = (message) => ({
    code: BLOCK_CONFIG_INVALID,
    message,
    path: "block.padding"
  });
  if (typeof p !== "number" || !Number.isFinite(p) || p < 0) {
    warn?.(
      invalid(
        `block.padding is ${shownValue(p)}, not a finite number of 0 or more; using ${BLOCK_METRICS.padding}`
      )
    );
    return BLOCK_METRICS.padding;
  }
  if (p > BLOCK_METRICS.maxPadding) {
    warn?.(
      invalid(
        `block.padding is ${p}, over ${BLOCK_METRICS.maxPadding}; using ${BLOCK_METRICS.maxPadding}`
      )
    );
    return BLOCK_METRICS.maxPadding;
  }
  return p;
}
var EMPTY_DIRS = Object.freeze([]);
var EMPTY_CHILDREN = Object.freeze([]);
var NOTHING_NATURAL = Object.freeze({ w: 0, h: 0, dy: 0, band: 0 });
function fonts(model, ctx) {
  const base = {
    family: ctx.theme.value("fontFamily"),
    size: ctx.theme.number("fontSize"),
    weight: NORMAL_WEIGHT
  };
  const baseFont = [base, 0];
  let classDefs;
  if (model.classDefs.length > 0) {
    classDefs = /* @__PURE__ */ new Map();
    for (const c of model.classDefs) classDefs.set(c.id, [...c.styles, ...c.textStyles]);
  }
  let cache;
  const fontOf = (block2) => {
    if (block2.classes.length === 0 && block2.styles.length === 0) return baseFont;
    const decls = [];
    if (classDefs) {
      for (const name of block2.classes) {
        const defs = classDefs.get(name);
        if (defs) for (const s of defs) decls.push(s);
      }
    }
    for (const s of block2.styles) decls.push(s);
    if (decls.length === 0) return baseFont;
    cache ??= /* @__PURE__ */ new Map();
    const key = decls.join(";");
    let hit = cache.get(key);
    if (!hit) {
      hit = textStyle(checkStyle(decls), base);
      cache.set(key, hit);
    }
    return hit;
  };
  return { base, fontOf };
}
function prepare(model, ctx) {
  const padding = blockPadding(ctx.config, ctx.warn);
  const pads = themePads(ctx.theme, padding);
  const font = fonts(model, ctx);
  const inline = ctx.inline ? { inline: ctx.inline } : {};
  const measure = (item, f, style, role) => {
    const source = blockLabelSource(item, ctx);
    const t = layoutLabel(source.text, f, Infinity, ctx.measurer, {
      ...source,
      ...inline,
      style,
      role
    });
    return { text: t, font: f, width: t.width, height: t.height };
  };
  const { root, items } = measureGrid(
    model,
    (b) => {
      const [f, bits] = font.fontOf(b);
      return measure(b, f, bits, isComposite(b) ? "group" : "node");
    },
    padding,
    pads
  );
  return { root, items, padding, pads, base: font.base, measure };
}
function layoutBlock(model, ctx) {
  const { root, items, padding, pads, base, measure } = prepare(model, ctx);
  sizeGrid(root, padding, BLOCK_METRICS.maxSizings);
  placeGrid(root, padding);
  const blocks = new Array(items.length);
  const indexById = /* @__PURE__ */ new Map();
  for (let i = 0; i < items.length; i++) {
    const b = placedBlock(items[i], padding, pads);
    blocks[i] = b;
    if (b.shape !== "space" && !indexById.has(b.id)) indexById.set(b.id, i);
  }
  const placed = edgesOf(model.edges, blocks, indexById, (e) => measure(e, base, 0, "edge"));
  const edges = clearTags(placed, blocks, () => arrowheads(ctx.theme), indexById);
  return { columns: model.columns, blocks, edges, padding, bounds: boundsOf(blocks, edges) };
}
function measureSpace(block2, into, items, parent) {
  const cells = block2.cells ?? 1;
  for (let j = 0; j < cells; j++) {
    const grid = {
      space: true,
      span: 1,
      band: 0,
      children: EMPTY_CHILDREN,
      w: 0,
      h: 0,
      x: 0,
      y: 0
    };
    into.push(grid);
    const item = { grid, block: block2, id: `${block2.id}-${j}`, shape: "space", natural: NOTHING_NATURAL };
    if (parent !== void 0) item.parent = parent;
    items.push(item);
  }
}
function measureBlock(block2, label, padding, pads, parent) {
  const type = block2.type;
  const text = isComposite(block2) && block2.label === "" ? void 0 : label(block2);
  const natural = kindOf(type).natural(
    text ? {
      type,
      span: block2.span,
      directions: block2.directions ?? EMPTY_DIRS,
      label: { w: text.width, h: text.height },
      padding,
      pads
    } : {
      type,
      span: block2.span,
      directions: block2.directions ?? EMPTY_DIRS,
      padding,
      pads
    }
  );
  const children = [];
  const grid = block2.columns !== void 0 ? {
    space: false,
    span: block2.span,
    columns: block2.columns,
    band: natural.band,
    children,
    w: natural.w,
    h: natural.h,
    x: 0,
    y: 0
  } : {
    space: false,
    span: block2.span,
    band: natural.band,
    children,
    w: natural.w,
    h: natural.h,
    x: 0,
    y: 0
  };
  const item = { grid, block: block2, id: block2.id, shape: SHAPE_OF[type], natural };
  if (parent !== void 0) item.parent = parent;
  if (text) item.label = text;
  return { grid, children, item };
}
function measureGrid(model, label, padding, pads) {
  const items = [];
  const rootChildren = [];
  const root = {
    space: false,
    span: 1,
    columns: model.columns,
    band: 0,
    children: rootChildren,
    w: 0,
    h: 0,
    x: 0,
    y: 0
  };
  const stack = [];
  const push = (blocks, into, parent) => {
    for (let i = blocks.length - 1; i >= 0; i--) stack.push({ block: blocks[i], into, parent });
  };
  push(model.blocks, rootChildren);
  while (stack.length > 0) {
    const { block: block2, into, parent } = stack.pop();
    if (block2.type === "space") {
      measureSpace(block2, into, items, parent);
      continue;
    }
    const { grid, children, item } = measureBlock(block2, label, padding, pads, parent);
    into.push(grid);
    const index = items.length;
    items.push(item);
    if (block2.children.length > 0) push(block2.children, children, index);
  }
  return { root, items };
}
var rectAt = (cx, cy, w, h) => ({
  x: cx - w / 2,
  y: cy - h / 2,
  width: w,
  height: h
});
function outlineBox(outline, gx, gy, gw, gh, cell) {
  if (outline.kind === "rect" || outline.kind === "cylinder") {
    return outline.width === gw && outline.height === gh ? cell : rectAt(gx, gy, outline.width, outline.height);
  }
  if (outline.kind === "ellipse") {
    return rectAt(gx, gy, 2 * outline.rx, 2 * outline.ry);
  }
  const [x0, y0, x1, y1] = outlineExtent(outline);
  return { x: gx + x0, y: gy + y0, width: x1 - x0, height: y1 - y0 };
}
function placedBlock(item, padding, pads) {
  const { grid, block: block2, natural } = item;
  const cell = rectAt(grid.x, grid.y, grid.w, grid.h);
  const centre = { x: grid.x, y: grid.y };
  const result = {
    id: item.id,
    ast: block2.ast,
    type: block2.type,
    shape: item.shape,
    span: grid.span,
    cell,
    centre,
    box: cell
  };
  if (item.parent !== void 0) result.parent = item.parent;
  if (grid.children.length > 0 && grid.columns !== void 0) result.columns = grid.columns;
  if (block2.colorIndex !== void 0 && isComposite(block2)) result.colorIndex = block2.colorIndex;
  if (block2.type === "space") return result;
  const { outline, label: offset } = kindOf(block2.type).draw(
    item.label ? {
      type: block2.type,
      span: block2.span,
      directions: block2.directions ?? EMPTY_DIRS,
      label: { w: item.label.width, h: item.label.height },
      padding,
      pads,
      natural,
      cell: { w: grid.w, h: grid.h }
    } : {
      type: block2.type,
      span: block2.span,
      directions: block2.directions ?? EMPTY_DIRS,
      padding,
      pads,
      natural,
      cell: { w: grid.w, h: grid.h }
    }
  );
  result.outline = outline;
  result.box = outlineBox(outline, grid.x, grid.y, grid.w, grid.h, cell);
  if (item.label) {
    result.label = {
      text: item.label.text,
      font: item.label.font,
      width: item.label.width,
      height: item.label.height,
      x: grid.x + offset.x - item.label.width / 2,
      y: grid.y + offset.y - item.label.height / 2
    };
  }
  return result;
}
var add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
function clipAt(b, dx, dy) {
  return b.outline ? add(b.centre, clipOutline(b.outline, dx, dy)) : b.centre;
}
function loopGeometry(a, angle, loopReach) {
  const u1x = Math.sin(angle);
  const u1y = -Math.cos(angle);
  const u2x = Math.cos(angle);
  const u2y = -Math.sin(angle);
  const s = clipAt(a, u1x, u1y);
  const t = clipAt(a, u2x, u2y);
  const c1 = { x: s.x + loopReach * u1x, y: s.y + loopReach * u1y };
  const c2 = { x: t.x + loopReach * u2x, y: t.y + loopReach * u2y };
  const { end, control } = CUBIC_MIDDLE;
  const middle = {
    x: end * (s.x + t.x) + control * (c1.x + c2.x),
    y: end * (s.y + t.y) + control * (c1.y + c2.y)
  };
  return { points: [s, c1, c2, t], middle };
}
function lineGeometry(a, b) {
  let dx = b.centre.x - a.centre.x;
  let dy = b.centre.y - a.centre.y;
  const sameCentre = !(dx !== 0 || dy !== 0);
  if (sameCentre) {
    dx = 0;
    dy = 1;
  }
  const s = clipAt(a, dx, dy);
  const t = sameCentre ? clipAt(b, dx, dy) : clipAt(b, -dx, -dy);
  const ax = a.centre.x;
  const ay = a.centre.y;
  let middle = { x: (ax + b.centre.x) / 2, y: (ay + b.centre.y) / 2 };
  const ls = (s.x - ax) * dx + (s.y - ay) * dy;
  const lm = (middle.x - ax) * dx + (middle.y - ay) * dy;
  const lt = (t.x - ax) * dx + (t.y - ay) * dy;
  if (!(Math.min(ls, lt) <= lm && lm <= Math.max(ls, lt))) {
    middle = { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 };
  }
  return { points: [s, middle, t], middle };
}
function edgesOf(edges, blocks, indexById, measure) {
  const { loopAngle, loopReach } = BLOCK_METRICS;
  const angle = loopAngle * Math.PI / 180;
  const out = [];
  for (const e of edges) {
    const ai = indexById.get(e.start);
    const bi = indexById.get(e.end);
    if (ai === void 0 || bi === void 0) continue;
    const a = blocks[ai];
    const b = blocks[bi];
    const kind = a === b ? "loop" : "line";
    const { points, middle } = a === b ? loopGeometry(a, angle, loopReach) : lineGeometry(a, b);
    const label = labelRoom(e, middle, measure);
    const edge = {
      id: e.id,
      ast: e.ast,
      start: e.start,
      end: e.end,
      kind,
      points,
      arrowTypeStart: e.arrowTypeStart,
      arrowTypeEnd: e.arrowTypeEnd,
      thickness: e.thickness,
      pattern: e.pattern
    };
    if (label) edge.label = label;
    out.push(edge);
  }
  return out;
}
function labelRoom(edge, middle, measure) {
  if (edge.label === "") return void 0;
  const measured = measure(edge);
  if (blank(measured.text)) return void 0;
  const patch = pxProfile.builder.labelPatch;
  const width = measured.width + patch.x;
  const height = measured.height + patch.y;
  return {
    text: measured.text,
    font: measured.font,
    width,
    height,
    x: middle.x - width / 2,
    y: middle.y - height / 2
  };
}
function blank(label) {
  return label.lines.every((line) => line.every((r) => r.kind !== "box" && !r.text.trim()));
}
function includeRect(acc, r) {
  const rx1 = r.x + r.width;
  const ry1 = r.y + r.height;
  if (r.x < acc.x0) acc.x0 = r.x;
  if (r.y < acc.y0) acc.y0 = r.y;
  if (rx1 > acc.x1) acc.x1 = rx1;
  if (ry1 > acc.y1) acc.y1 = ry1;
}
function includePoint(acc, p) {
  if (p.x < acc.x0) acc.x0 = p.x;
  if (p.y < acc.y0) acc.y0 = p.y;
  if (p.x > acc.x1) acc.x1 = p.x;
  if (p.y > acc.y1) acc.y1 = p.y;
}
function boundsOf(blocks, edges) {
  const acc = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const b of blocks) {
    if (!b.outline) continue;
    includeRect(acc, b.box);
    if (b.label) includeRect(acc, b.label);
  }
  for (const e of edges) {
    for (const p of e.points) includePoint(acc, p);
    if (e.label) includeRect(acc, e.label);
  }
  const empty = acc.x0 > acc.x1;
  const x0 = empty ? 0 : acc.x0;
  const y0 = empty ? 0 : acc.y0;
  const x1 = empty ? 0 : acc.x1;
  const y1 = empty ? 0 : acc.y1;
  const { margin } = BLOCK_METRICS;
  return {
    x: x0 - margin,
    y: y0 - margin,
    width: x1 - x0 + 2 * margin,
    height: y1 - y0 + 2 * margin
  };
}

// diagram-block/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `block-beta` or `block` (each then `\b`): the header, or an anonymous composite. */
  Block: F,
  /** `block:` (no `\b`): a composite with an id. */
  IdBlock: F + 1,
  /**
   * `columns\s+auto\b` or `columns\s+\d+`. Its text is the digits (`03` stays `03`), or `-1`
   * for `auto`, as jison's actions rewrote it.
   */
  Columns: F + 2,
  /** `space:\d+` (text: the digits) or `space\b` (text: `1`). */
  SpaceBlock: F + 3,
  /** `default\b` (no grammar rule takes it). */
  Default: F + 4,
  /** `linkStyle\b` (no grammar rule takes it). */
  LinkStyle: F + 5,
  /** `interpolate\b` (no grammar rule takes it). */
  Interpolate: F + 6,
  /** `classDef\s+` (its blanks, line breaks too, included). */
  ClassDef: F + 7,
  /** `DEFAULT\s+` after `classDef` (blanks included). */
  DefaultClassDefId: F + 8,
  /** `\w+\s+` after `classDef` (blanks included). */
  ClassDefId: F + 9,
  /** `[^\n]*` after a class definition's id: the rest of the line, maybe empty. */
  ClassDefStyleOpts: F + 10,
  /** `class\s+` (blanks included). */
  Class: F + 11,
  /** `\w+(,\s*\w+)*` after `class` (blanks after a comma, line breaks too, included). */
  ClassEntityIds: F + 12,
  /** `[^\n]*` after the ids of `class`: the rest of the line, maybe empty. */
  StyleClass: F + 13,
  /** `style\s+` (blanks included). */
  Style: F + 14,
  /** `\w+(,\s*\w+)*` after `style`. */
  StyleEntityIds: F + 15,
  /** `[^\n]*` after the ids of `style`: the rest of the line, maybe empty. */
  StyleDefinitionData: F + 16,
  /** `accTitle\s*:\s*` (no grammar rule takes it). */
  AccTitle: F + 17,
  /** `[^\n]*` after `accTitle:`. */
  AccTitleValue: F + 18,
  /** `accDescr\s*:\s*` (no grammar rule takes it). */
  AccDescr: F + 19,
  /** `[^\n]*` after `accDescr:`. */
  AccDescrValue: F + 20,
  /** `accDescr\s*{\s*` (jison returns no token for it). */
  AccDescrMultiline: F + 21,
  /** `[^}]*` after `accDescr {`, line breaks included, maybe empty. */
  AccDescrMultilineValue: F + 22,
  /** The `}` closing `accDescr {` (jison returns no token for it). */
  AccDescrMultilineEnd: F + 23,
  /** `end\b\s*` (the blanks after it, line breaks too, included). */
  End: F + 24,
  /**
   * A shape opener: `-)`, `(-`, `))`, `)`, `(((`, `((`, `{{`, `{`, `>`, `([`, `(`, `[[`,
   * `[|`, `[(`, `[\`, `[/` or `[`, tried in that order (so `)))` opens as `))`).
   */
  NodeDStart: F + 25,
  /**
   * A shape closer: `(((`, `)))`, `))`, `}}`, `}`, `(-`, `-)`, `((`, `]]`, `(`, `])`, `\]`,
   * `/]`, `)]`, `)`, `]>` or `]`, tried in that order.
   */
  NodeDEnd: F + 26,
  /** `<[`, opening a block arrow. */
  BlockArrowStart: F + 27,
  /** `]>\s*(` in a block arrow, opening its directions (jison returns no token for it). */
  ArrowDirStart: F + 28,
  /**
   * `,?\s*(right|left|x|y|up|down)\s*` (no `\b`). Its text drops a leading comma and the
   * blanks right after it only: other blanks stay.
   */
  Dir: F + 29,
  /** `)\s*` closing a block arrow's directions. Its text is `]>`, as jison's action set it. */
  BlockArrowEnd: F + 30,
  /** `[^\(\[\n\-\)\{\}\s\<\>:=]+`: an id (`;`, `,`, `.`, `|`, `%`, `#`, `~` and quotes included). */
  NodeId: F + 31,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, in INITIAL only. */
  Eof: F + 32,
  /** A quote opening a string (jison returns no token for it). */
  StringStart: F + 33,
  /** `[^"]*` in a string, line breaks included; empty only at the end of the text. */
  Str: F + 34,
  /** A quote closing a string (jison returns no token for it). */
  StringEnd: F + 35,
  /** A quote then a backtick, opening a markdown string (jison returns no token for it). */
  MdStringStart: F + 36,
  /** Text in a markdown string (no backtick or quote), line breaks included. */
  MdStr: F + 37,
  /** A backtick then a quote, closing a markdown string (jison returns no token for it). */
  MdStringEnd: F + 38,
  /**
   * An edge: `[xo<]?--+[-xo>]`, `[xo<]?==+[=xo>]` or `[xo<]?-?\.+-[xo>]?`, with the blanks
   * after it (and, after a label, before it), line breaks included.
   */
  Link: F + 39,
  /** `[xo<]?--`, `[xo<]?==` or `[xo<]?-.` and the blanks after it: an edge with a label. */
  StartLink: F + 40,
  /** The quote opening the label of a {@link StartLink}: jison returns it, image `"`. */
  LinkLabel: F + 41,
  /** `:\d+`: a span. Its text is the digits. */
  Size: F + 42
};
var JISON_NAMES = {
  [T.Block]: "BLOCK_DIAGRAM_KEY",
  [T.IdBlock]: "id-block",
  [T.Columns]: "COLUMNS",
  [T.SpaceBlock]: "SPACE_BLOCK",
  [T.Default]: "DEFAULT",
  [T.LinkStyle]: "LINKSTYLE",
  [T.Interpolate]: "INTERPOLATE",
  [T.ClassDef]: "classDef",
  [T.DefaultClassDefId]: "DEFAULT_CLASSDEF_ID",
  [T.ClassDefId]: "CLASSDEF_ID",
  [T.ClassDefStyleOpts]: "CLASSDEF_STYLEOPTS",
  [T.Class]: "class",
  [T.ClassEntityIds]: "CLASSENTITY_IDS",
  [T.StyleClass]: "STYLECLASS",
  [T.Style]: "style",
  [T.StyleEntityIds]: "STYLE_ENTITY_IDS",
  [T.StyleDefinitionData]: "STYLE_DEFINITION_DATA",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrMultilineValue]: "acc_descr_multiline_value",
  [T.End]: "end",
  [T.NodeDStart]: "NODE_DSTART",
  [T.NodeDEnd]: "NODE_DEND",
  [T.BlockArrowStart]: "BLOCK_ARROW_START",
  [T.Dir]: "DIR",
  [T.BlockArrowEnd]: "BLOCK_ARROW_END",
  [T.NodeId]: "NODE_ID",
  [T.Eof]: "EOF",
  [T.Str]: "STR",
  [T.MdStr]: "MD_STR",
  [T.Link]: "LINK",
  [T.StartLink]: "START_LINK",
  [T.LinkLabel]: "LINK_LABEL",
  [T.Size]: "SIZE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-block/src/parser/lexer.ts
var S = {
  INITIAL: 0,
  string: 1,
  md_string: 2,
  NODE: 3,
  BLOCK_ARROW: 4,
  ARROW_DIR: 5,
  LLABEL: 6,
  CLASSDEF: 7,
  CLASSDEFID: 8,
  CLASS: 9,
  CLASS_STYLE: 10,
  STYLE_STMNT: 11,
  STYLE_DEFINITION: 12,
  acc_title: 13,
  acc_descr: 14,
  acc_descr_multiline: 15
};
var S_NAMES = /* @__PURE__ */ Object.keys(S);
var LOWER_B = 98;
var LOWER_D = 100;
var LOWER_L = 108;
var LOWER_O = 111;
var LOWER_R = 114;
var LOWER_U = 117;
var LOWER_X = 120;
var LOWER_Y = 121;
var APOS = "'";
var BLOCK = "block";
var BLOCK_BETA = "block-beta";
var SPACE = "space";
var SPACE_COLON = "space:";
var ACC_TITLE = "accTitle";
var ACC_DESCR = "accDescr";
var END = "end";
var C_SPACE = 1;
var C_ID_STOP = 2;
var C_OPENER = 4;
var C_STMT = 8;
var STMT_STARTS = ["c", "s", "d", "l", "i", "a", "e"].join("");
var CHARS = /* @__PURE__ */ charTable(
  [C_SPACE, " 	\n\v\f\r"],
  [C_ID_STOP, " 	\n\v\f\r([-){}<>:="],
  [C_OPENER, "-()>{[<"],
  [C_STMT, STMT_STARTS]
);
var isSpaceFast = (c) => c <= ASCII_MAX ? (CHARS[c] & C_SPACE) !== 0 : isSpace(c);
var isIdStopFast = (c) => c <= ASCII_MAX ? (CHARS[c] & C_ID_STOP) !== 0 : isSpace(c);
var REST = {
  [S.CLASSDEFID]: [T.ClassDefStyleOpts, false],
  [S.CLASS_STYLE]: [T.StyleClass, false],
  [S.STYLE_DEFINITION]: [T.StyleDefinitionData, false],
  [S.acc_title]: [T.AccTitleValue, false],
  [S.acc_descr]: [T.AccDescrValue, false],
  [S.acc_descr_multiline]: [T.AccDescrMultilineValue, true]
};
function rewrite(kind, text) {
  switch (kind) {
    case T.Columns: {
      let i = 7;
      while (i < text.length && isSpace(text.charCodeAt(i))) i++;
      const value = text.slice(i);
      return value === "auto" ? "-1" : value;
    }
    case T.SpaceBlock:
      return text === SPACE ? "1" : text.slice(SPACE_COLON.length);
    case T.Size:
      return text.slice(1);
    case T.Dir: {
      if (text.charCodeAt(0) !== COMMA) return text;
      let i = 1;
      while (i < text.length && isSpace(text.charCodeAt(i))) i++;
      return text.slice(i);
    }
    case T.BlockArrowEnd:
      return "]>";
    default:
      return text;
  }
}
var OPTIONS = { charsPerToken: 3, crlf: "fold", dropSpace: true };
function lex(src, from, view, probe, skipDelimiters = false) {
  const tokens = new BlockLexer(src, from, view, OPTIONS, skipDelimiters).run(probe);
  return {
    tokens,
    text: (j) => {
      const k = tokens.kind[j] ?? 0;
      if (k === T.BlockArrowEnd) return "]>";
      return rewrite(k, cook(src, tokens.start[j] ?? 0, tokens.end[j] ?? 0, view));
    }
  };
}
var BlockLexer = class extends StateLexer {
  constructor(src, from, view, options, skipDelimiters) {
    super(src, from, view, options);
    this.skipDelimiters = skipDelimiters;
  }
  /** The last blank run looked up: `[spaceFrom, spaceTo)` is all `\s`, and ends at `spaceTo`. */
  spaceFrom = -1;
  spaceTo = -1;
  /** The same for the last run of `.`. */
  dotFrom = -1;
  dotTo = -1;
  /** The same for the last run of `\w`. */
  wordFrom = -1;
  wordTo = -1;
  /**
   * `text` with each `"` that v12's `cleanupText` turned into `'` (an attribute quote in a
   * tag) as `'`, in place. v12's entity placeholders change no rule's match (no rule stops at
   * a `#` or a `;` that a `\w` or a blank would not stop at too), so entities stay as written.
   */
  prepare(text, { mask }) {
    if (!mask || !text.includes('"')) return text;
    const parts = [];
    let run = 0;
    for (let q = text.indexOf('"'); q !== -1; q = text.indexOf('"', q + 1)) {
      if (((mask[this.source(q)] ?? 0) & QUOTE) === 0) continue;
      parts.push(text.slice(run, q), APOS);
      run = q + 1;
    }
    parts.push(text.slice(run));
    return parts.join("");
  }
  run(probe) {
    this.loop(probe, S_NAMES);
    this.atEnd();
    if (!this.skipDelimiters) this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
  /** The rules jison tries once more on the empty input at the end of the text. */
  atEnd() {
    const { len, state } = this;
    if (state === S.INITIAL) this.emit(T.Eof, len, len);
    else if (state === S.string) this.emit(T.Str, len, len);
    else {
      const rest = REST[state];
      if (rest) this.emit(rest[0], len, len);
    }
  }
  // --- Offsets and output -------------------------------------------------------------------
  /** Enter `state`, omitting the delimiter token in lean mode. */
  beginSkipped(kind, end, state) {
    if (this.skipDelimiters) {
      this.p = end;
      this.stack.push(this.state);
      this.state = state;
    } else {
      this.begin(kind, end, state);
    }
  }
  /** Leave the current state, omitting the delimiter token in lean mode. */
  popSkipped(kind, end) {
    if (this.skipDelimiters) {
      this.p = end;
      this.state = this.stack.pop() ?? 0;
    } else {
      this.pop(kind, end);
    }
  }
  /** Write the token `text[p, end)` and swap the current state for `state` (pop, then push). */
  swap(kind, end, state) {
    this.emit(kind, this.p, end);
    this.state = state;
  }
  /** Write a one-code-point `Kind.Error` at `p`: no rule matches there. */
  error() {
    this.emit(Kind.Error, this.p, codePointEnd(this.text, this.p));
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The end of the run of `\s` from `q` (cached: every offset in a run shares its end). */
  spaces(q) {
    if (q >= this.spaceFrom && q <= this.spaceTo) return this.spaceTo;
    const { text, n } = this;
    let j = q;
    while (j < n && isSpaceFast(text.charCodeAt(j))) j++;
    this.spaceFrom = q;
    this.spaceTo = j;
    return j;
  }
  /** The end of the run of `.` from `q` (cached as {@link spaces} is). */
  dots(q) {
    if (q >= this.dotFrom && q <= this.dotTo) return this.dotTo;
    let j = q;
    while (this.text.charCodeAt(j) === DOT) j++;
    this.dotFrom = q;
    this.dotTo = j;
    return j;
  }
  /**
   * The end of the run of `\w` from `q` (cached as {@link spaces} is, so a CLASSDEF id with no
   * blank after it, an error at each of its characters, does not rescan the run).
   */
  word(q) {
    if (q >= this.wordFrom && q <= this.wordTo) return this.wordTo;
    let j = q;
    while (isWord(this.text.charCodeAt(j))) j++;
    this.wordFrom = q;
    this.wordTo = j;
    return j;
  }
  /**
   * The end of the run of `\d` from `q`. Every digit run it scans is consumed by the token it
   * ends (`columns 3`, `space:3`, `:3`), so it needs no cache.
   */
  digits(q) {
    let j = q;
    while (isDigit(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** The first `c` at or after `q`, or the end. */
  find(c, q) {
    const e = this.text.indexOf(c, q);
    return e === -1 ? this.n : e;
  }
  /** Whether the case-sensitive literal `word` is at `q`. */
  exact(word, q) {
    return this.text.startsWith(word, q);
  }
  /** Whether the literal `word` is at `q`, followed by `\b` (`word` ends in a word character). */
  keyword(word, q) {
    return this.exact(word, q) && !isWord(this.text.charCodeAt(q + word.length));
  }
  /** The end of `word\s+` at `p`, or -1. */
  keywordBlanks(word) {
    const { p } = this;
    if (!this.exact(word, p)) return -1;
    const e = this.spaces(p + word.length);
    return e > p + word.length ? e : -1;
  }
  // --- Rules --------------------------------------------------------------------------------
  step(c) {
    switch (this.state) {
      case S.INITIAL:
        this.initial(c);
        return;
      case S.string:
        this.string(c);
        return;
      case S.md_string:
        this.mdString(c);
        return;
      case S.NODE:
        this.node(c);
        return;
      case S.BLOCK_ARROW:
        this.blockArrow(c);
        return;
      case S.ARROW_DIR:
        this.arrowDir(c);
        return;
      case S.LLABEL:
        this.linkLabel(c);
        return;
      case S.CLASSDEF:
        this.classDefId();
        return;
      case S.CLASS:
        this.entityIds(T.ClassEntityIds, S.CLASS_STYLE);
        return;
      case S.STYLE_STMNT:
        this.entityIds(T.StyleEntityIds, S.STYLE_DEFINITION);
        return;
      default:
        this.rest(c);
    }
  }
  initial(c) {
    if (c === LOWER_B && this.keywords()) return;
    const { p } = this;
    if (isSpaceFast(c)) return this.skipSpaces(p + 1);
    if (c === DQUOTE) return void this.quote(c);
    const flags = c <= ASCII_MAX ? CHARS[c] : 0;
    if ((flags & C_STMT) !== 0 && this.statements(c)) return;
    if ((flags & C_OPENER) !== 0 && this.startOpener(c, p)) return;
    if ((flags & C_ID_STOP) === 0) return this.nodeId(p);
    this.initialPunctuation(c, p);
  }
  /** Consume the rest of an `[\s]+` run in INITIAL. */
  skipSpaces(from) {
    const { text, n } = this;
    let j = from;
    while (j < n && isSpaceFast(text.charCodeAt(j))) j++;
    this.p = j;
  }
  /** Match a shape opener (`NODE_DSTART`) or `<[` (`BLOCK_ARROW_START`). */
  startOpener(c, p) {
    const { text } = this;
    const d = text.charCodeAt(p + 1);
    if (c === LT) {
      if (d !== LBRACKET) return false;
      this.begin(T.BlockArrowStart, p + 2, S.BLOCK_ARROW);
      return true;
    }
    const open = opener(c, d, text.charCodeAt(p + 2));
    if (open === 0) return false;
    this.begin(T.NodeDStart, p + open, S.NODE);
    return true;
  }
  /** Scan and emit `[^\(\[\n\-\)\{\}\s\<\>:=]+` starting at `p`. */
  nodeId(p) {
    const { text, n } = this;
    let e = p + 1;
    while (e < n && !isIdStopFast(text.charCodeAt(e))) e++;
    this.emit(T.NodeId, p, e);
  }
  /** Punctuation in INITIAL after openers and ids: links, `:size`, or error. */
  initialPunctuation(c, p) {
    if (this.link(true)) return;
    if (c === COLON && this.sizeToken(p)) return;
    this.error();
  }
  /** `':'\d+` at `p`. */
  sizeToken(p) {
    const d = this.digits(p + 1);
    if (d <= p + 1) return false;
    this.emit(T.Size, p, d);
    return true;
  }
  /** The rules before `[\s]+`: `block-beta`, `block:` and `block`. */
  keywords() {
    const { p } = this;
    if (!this.exact(BLOCK, p)) return false;
    const after = p + BLOCK.length;
    if (this.keyword(BLOCK_BETA, p)) this.emit(T.Block, p, p + BLOCK_BETA.length);
    else if (this.text.charCodeAt(after) === COLON) this.emit(T.IdBlock, p, after + 1);
    else if (!isWord(this.text.charCodeAt(after))) this.emit(T.Block, p, after);
    else return false;
    return true;
  }
  /**
   * The keyword rules between the strings and the shape openers, in jison's order: `columns`,
   * `space`, the unused `default`, `linkStyle` and `interpolate`, `classDef`, `class`,
   * `style`, the accessibility rules and `end`. False when none matches.
   */
  statements(c) {
    const { p } = this;
    switch (c) {
      case 99:
        return this.columns() || this.statement("classDef", T.ClassDef, S.CLASSDEF) || this.statement("class", T.Class, S.CLASS);
      case 115:
        return this.space() || this.statement("style", T.Style, S.STYLE_STMNT);
      case 100:
        return this.keywordToken("default", T.Default);
      case 108:
        return this.keywordToken("linkStyle", T.LinkStyle);
      case 105:
        return this.keywordToken("interpolate", T.Interpolate);
      case 97:
        return this.accessibility();
      case 101:
        if (!this.keyword(END, p)) return false;
        this.emit(T.End, p, this.spaces(p + END.length));
        return true;
      default:
        return false;
    }
  }
  /** `columns\s+auto\b`, then `columns\s+[\d]+`. */
  columns() {
    const { p } = this;
    const s = this.keywordBlanks("columns");
    if (s < 0) return false;
    if (this.keyword("auto", s)) {
      this.emit(T.Columns, p, s + "auto".length);
      return true;
    }
    const e = this.digits(s);
    if (e === s) return false;
    this.emit(T.Columns, p, e);
    return true;
  }
  /** `space[:]\d+`, then `space\b`. */
  space() {
    const { p } = this;
    if (!this.exact(SPACE, p)) return false;
    if (this.exact(SPACE_COLON, p)) {
      const from = p + SPACE_COLON.length;
      const e = this.digits(from);
      if (e > from) {
        this.emit(T.SpaceBlock, p, e);
        return true;
      }
    }
    return this.keywordToken(SPACE, T.SpaceBlock);
  }
  /** `word\s+`, entering `state`. */
  statement(word, kind, state) {
    const e = this.keywordBlanks(word);
    if (e < 0) return false;
    this.begin(kind, e, state);
    return true;
  }
  /** `accTitle\s*":"\s*`, `accDescr\s*":"\s*`, then `accDescr\s*"{"\s*`. */
  accessibility() {
    const { text, p } = this;
    const title = this.exact(ACC_TITLE, p);
    if (!title && !this.exact(ACC_DESCR, p)) return false;
    const s = this.spaces(p + (title ? ACC_TITLE : ACC_DESCR).length);
    const c = text.charCodeAt(s);
    if (c === COLON) {
      this.begin(
        title ? T.AccTitle : T.AccDescr,
        this.spaces(s + 1),
        title ? S.acc_title : S.acc_descr
      );
      return true;
    }
    if (title || c !== LBRACE) return false;
    this.beginSkipped(T.AccDescrMultiline, this.spaces(s + 1), S.acc_descr_multiline);
    return true;
  }
  /** `word\b` at `p` as a token of `kind`. False when it is not there. */
  keywordToken(word, kind) {
    if (!this.keyword(word, this.p)) return false;
    this.emit(kind, this.p, this.p + word.length);
    return true;
  }
  /** `this.spaces(at)` when `text[at]` is whitespace, else `at`. */
  spacesAfter(at) {
    return isSpaceFast(this.text.charCodeAt(at)) ? this.spaces(at) : at;
  }
  /** Match `START_LINK` (`--`, `-.`, `==`) at `q`, entering LLABEL. */
  startLink(q) {
    const { text } = this;
    const d = text.charCodeAt(q);
    const d2 = text.charCodeAt(q + 1);
    const match = d === DASH && (d2 === DASH || d2 === DOT) || d === EQUALS && d2 === EQUALS;
    if (!match) return false;
    this.begin(T.StartLink, this.spacesAfter(q + 2), S.LLABEL);
    return true;
  }
  /**
   * The edge rules at `p`, each with its leading `\s*` and trailing `\s*`: the three `LINK`
   * forms, then (with `labelled`, in INITIAL) the three `START_LINK` forms, which enter
   * LLABEL. In LLABEL a `LINK` leaves it. False when none matches.
   */
  link(labelled) {
    const { text, p } = this;
    const s = labelled ? p : this.spacesAfter(p);
    const c = text.charCodeAt(s);
    const q = c === LOWER_X || c === LOWER_O || c === LT ? s + 1 : s;
    const end = this.linkEnd(q);
    if (end > 0) {
      const e = this.spacesAfter(end);
      if (labelled) this.emit(T.Link, p, e);
      else this.pop(T.Link, e);
      return true;
    }
    return labelled && this.startLink(q);
  }
  /** The end of `\-\-+[-xo>]` or `\=\=+[=xo>]` at `q`, or -1. */
  dashOrEqualsEnd(q, c) {
    const { text } = this;
    let e = q + 1;
    while (text.charCodeAt(e) === c) e++;
    if (e - q < 2) return -1;
    if (isLinkTip(text.charCodeAt(e), c)) return e + 1;
    return e - q >= 3 ? e : -1;
  }
  /** The end of `\-\-+[-xo>]`, `\=\=+[=xo>]` or `\-?\.+\-[xo>]?` at `q` (after `[xo<]?`), or -1. */
  linkEnd(q) {
    const { text } = this;
    const c = text.charCodeAt(q);
    if (c === DASH || c === EQUALS) {
      const end = this.dashOrEqualsEnd(q, c);
      if (end > 0) return end;
      if (c === EQUALS) return -1;
    }
    const dots = c === DASH ? q + 1 : q;
    if (text.charCodeAt(dots) !== DOT) return -1;
    const dotsEnd = this.dots(dots);
    if (text.charCodeAt(dotsEnd) !== DASH) return -1;
    return isLinkTip(text.charCodeAt(dotsEnd + 1), GT) ? dotsEnd + 2 : dotsEnd + 1;
  }
  /** `"` closes; `[^"]*` is the text, line breaks included. */
  string(c) {
    if (c === DQUOTE) this.popSkipped(T.StringEnd, this.p + 1);
    else this.emit(T.Str, this.p, this.find('"', this.p));
  }
  /** Not a backtick or quote: the text; a backtick then a quote closes; a lone one matches no rule. */
  mdString(c) {
    const { text, p } = this;
    if (c !== BACKTICK && c !== DQUOTE) {
      let e = p + 1;
      while (e < this.n && text.charCodeAt(e) !== BACKTICK && text.charCodeAt(e) !== DQUOTE) e++;
      this.emit(T.MdStr, p, e);
    } else if (c === BACKTICK && text.charCodeAt(p + 1) === DQUOTE)
      this.popSkipped(T.MdStringEnd, p + 2);
    else this.error();
  }
  /** The shape closers, then a markdown string or a string. Nothing else (no blanks). */
  node(c) {
    const { text, p } = this;
    const close = closer(c, text.charCodeAt(p + 1), text.charCodeAt(p + 2));
    if (close > 0) this.pop(T.NodeDEnd, p + close);
    else if (!this.quote(c)) this.error();
  }
  /**
   * A quote then a backtick enters the markdown string (no token); else a quote enters the
   * string as a `kind` token (no jison token, but LLABEL's is `LINK_LABEL`). False at any other
   * `c`.
   */
  quote(c, kind = T.StringStart) {
    if (c !== DQUOTE) return false;
    const { p } = this;
    if (this.text.charCodeAt(p + 1) === BACKTICK)
      this.beginSkipped(T.MdStringStart, p + 2, S.md_string);
    else if (kind === T.StringStart) this.beginSkipped(T.StringStart, p + 1, S.string);
    else this.begin(kind, p + 1, S.string);
    return true;
  }
  /** A markdown string or a string, then `"]>"\s*"("`, entering the directions. */
  blockArrow(c) {
    if (this.quote(c)) return;
    const { text, p } = this;
    if (c === RBRACKET && text.charCodeAt(p + 1) === GT) {
      const s = this.spaces(p + 2);
      if (text.charCodeAt(s) === LPAREN) {
        this.beginSkipped(T.ArrowDirStart, s + 1, S.ARROW_DIR);
        return;
      }
    }
    this.error();
  }
  /** Length of the direction word at `s`, or 0. */
  dirLen(s) {
    switch (this.text.charCodeAt(s)) {
      case LOWER_R:
        return this.exact("right", s) ? 5 : 0;
      case LOWER_L:
        return this.exact("left", s) ? 4 : 0;
      case LOWER_X:
      case LOWER_Y:
        return 1;
      case LOWER_U:
        return this.exact("up", s) ? 2 : 0;
      case LOWER_D:
        return this.exact("down", s) ? 4 : 0;
      default:
        return 0;
    }
  }
  /** `","?\s*<direction>\s*` for each direction in order, then `")"\s*`, leaving the arrow. */
  arrowDir(c) {
    const { p } = this;
    const s = this.spaces(c === COMMA ? p + 1 : p);
    const len = this.dirLen(s);
    if (len > 0) {
      this.emit(T.Dir, p, this.spaces(s + len));
      return;
    }
    if (c !== RPAREN) {
      this.error();
      return;
    }
    this.pop(T.BlockArrowEnd, this.spaces(p + 1));
    this.state = this.stack.pop() ?? S.INITIAL;
  }
  /** After `--`, `==` or `-.`: a markdown string, the label's quote, or the closing `LINK`. */
  linkLabel(c) {
    if (!this.quote(c, T.LinkLabel) && !this.link(false)) this.error();
  }
  /** `DEFAULT\s+`, then `\w+\s+`, each entering the class definition's styles. */
  classDefId() {
    const { p } = this;
    const d = this.keywordBlanks("DEFAULT");
    if (d > 0) {
      this.swap(T.DefaultClassDefId, d, S.CLASSDEFID);
      return;
    }
    const w = this.word(p);
    const e = w > p ? this.spaces(w) : w;
    if (e > w) this.swap(T.ClassDefId, e, S.CLASSDEFID);
    else this.error();
  }
  /** `(\w+)+((","\s*\w+)*)`, entering `next` (the rest of the line). */
  entityIds(kind, next) {
    const { text, p } = this;
    let e = this.word(p);
    if (e === p) {
      this.error();
      return;
    }
    while (text.charCodeAt(e) === COMMA) {
      const s = this.spaces(e + 1);
      const w = this.word(s);
      if (w === s) break;
      e = w;
    }
    this.swap(kind, e, next);
  }
  /**
   * The `[^\n]*` states (a class definition's styles, the rest of a `class` or `style` line,
   * the accessibility values) and `accDescr {`'s `}` then `[^\}]*`. The match may be empty.
   */
  rest(c) {
    const rest = REST[this.state];
    if (!rest) throw new Error(`block lexer: no rule for start condition ${this.state}`);
    const [kind, toBrace] = rest;
    if (!toBrace) this.pop(kind, this.find("\n", this.p));
    else if (c === RBRACE) this.popSkipped(T.AccDescrMultilineEnd, this.p + 1);
    else this.emit(kind, this.p, this.find("}", this.p));
  }
};
var isLinkTip = (c, mark) => c === mark || c === LOWER_X || c === LOWER_O || c === GT;
function parenOpener(d, e) {
  if (d === LPAREN) return e === LPAREN ? 3 : 2;
  return d === DASH || d === LBRACKET ? 2 : 1;
}
function bracketOpener(d) {
  return d === LBRACKET || d === PIPE || d === LPAREN || d === BACKSLASH || d === SLASH ? 2 : 1;
}
function opener(c, d, e) {
  switch (c) {
    case DASH:
      return d === RPAREN ? 2 : 0;
    case LPAREN:
      return parenOpener(d, e);
    case RPAREN:
    case LBRACE:
      return d === c ? 2 : 1;
    case GT:
      return 1;
    case LBRACKET:
      return bracketOpener(d);
    default:
      return 0;
  }
}
function parenCloser(c, d, e) {
  if (d === c) return e === c ? 3 : 2;
  return (c === LPAREN ? d === DASH : d === RBRACKET) ? 2 : 1;
}
function closer(c, d, e) {
  switch (c) {
    case LPAREN:
    case RPAREN:
      return parenCloser(c, d, e);
    case RBRACE:
      return d === RBRACE ? 2 : 1;
    case DASH:
      return d === RPAREN ? 2 : 0;
    case RBRACKET:
      return d === RBRACKET || d === RPAREN || d === GT ? 2 : 1;
    case BACKSLASH:
    case SLASH:
      return d === RBRACKET ? 2 : 0;
    default:
      return 0;
  }
}

// diagram-block/src/parser/messages.ts
var CLOSERS = {
  "[": "]",
  "(": ")",
  "((": "))",
  "(((": ")))",
  "([": "])",
  "[[": "]]",
  "[(": ")]",
  "[/": "/]",
  "[\\": "\\]",
  "{": "}",
  "{{": "}}",
  ">": "]",
  ")": "(",
  "))": "((",
  "-)": "(-",
  "(-": "-)",
  "[|": "]"
};
var HEADER = ["`block-beta` or `block`"];
var STATEMENT = [
  'a block such as `a` or `a["text"]`',
  "a composite `block:id \u2026 end`",
  "`columns` or `space`",
  "`classDef`, `class` or `style`"
];
var STATEMENT_OR_END = [...STATEMENT.slice(0, 3), "`end`"];
var BLOCK2 = ['a block such as `b` or `b["text"]`'];
var LABEL = ['a quoted text such as `"text"`'];
var DIRECTION = ["a direction: `right`, `left`, `up`, `down`, `x` or `y`"];
var DIRECTION_OR_CLOSE = [...DIRECTION, "`)`"];
var EDGE_LABEL = ['a quoted edge label, as in `a -- "text" --> b`'];
var EDGE_END = ["the rest of the edge, such as `-->`"];
var CLASS_NAME = ["a class name"];
var CLASS_STYLES = ["the class's styles"];
var STYLES = ["the styles"];
var IDS = ["block ids such as `a` or `a, b`"];
var COMPOSITE_ID = ["the composite's id, as in `block:id`"];
var closerFor = (open) => [`\`${CLOSERS[open] ?? "]"}\``];
var END_OF_TEXT = "the end of the text";
var A_LINE_BREAK = "a line break";
var BLANKS = "blanks";
var END_WORD = "`end`";
function quoted(text) {
  const line = /^[^\n\r\u2028\u2029]*/.exec(text)?.[0] ?? "";
  const cut = line.length > 24 ? line.slice(0, 24) : line;
  return cut.length < text.length ? `\`${cut}\u2026\`` : `\`${text}\``;
}
var HEADER_HINT = "a block diagram starts with `block-beta` or `block`";
var SHAPE_HINT = 'a shape goes right after a block id, as in `a["text"]`';
var SIZE_HINT = "a span such as `:2` goes right after the first block of a statement or of a composite header";
var LINK_HINT = "an edge goes between two blocks, as in `a --> b`";
var STRING_HINT = 'a quoted text goes inside a shape, as in `a["text"]`';
var ACC_HINT = "block diagrams have no `accTitle` or `accDescr`";
var RESERVED_HINT = "this word is reserved and starts no statement";
var DEFAULT_HINT = "block diagrams have no `DEFAULT` class: use another name";
var UNQUOTED_HINT = 'a label is written in quotes, as in `a["text"]`';
var EMPTY_DIAGRAM_HINT = "write at least one block in the diagram";
var EMPTY_COMPOSITE_HINT = "a composite holds at least one statement: write at least one block in it";
var END_NONE_OPEN_HINT = "an `end` closes a `block`, and none is open";
var withHint = (message, hint) => `${message.slice(0, -1)}; ${hint}.`;
function hintFor(k) {
  switch (k) {
    case T.NodeDStart:
    case T.BlockArrowStart:
      return SHAPE_HINT;
    case T.Size:
      return SIZE_HINT;
    case T.Link:
    case T.StartLink:
    case T.LinkLabel:
      return LINK_HINT;
    case T.Str:
    case T.MdStr:
      return STRING_HINT;
    case T.AccTitle:
    case T.AccTitleValue:
    case T.AccDescr:
    case T.AccDescrValue:
    case T.AccDescrMultilineValue:
      return ACC_HINT;
    case T.Default:
    case T.LinkStyle:
    case T.Interpolate:
      return RESERVED_HINT;
    default:
      return void 0;
  }
}
var OPEN_STRING = {
  code: "UNCLOSED_STRING",
  what: "string",
  open: '"',
  close: '"'
};
var OPEN_MD_STRING = {
  code: "UNCLOSED_STRING",
  what: "string",
  open: '"`',
  close: '`"'
};
var OPEN_ARROW = {
  code: "UNCLOSED_SHAPE",
  what: "block arrow",
  open: "<[",
  close: "]>(\u2026)"
};
var openShape = (open) => ({
  code: "UNCLOSED_SHAPE",
  what: "shape",
  open,
  close: CLOSERS[open] ?? "]"
});
var unclosedMessage = ({ what, open, close }) => `Unclosed ${what}: the \`${open}\` has no closing \`${close}\`. Add \`${close}\` after its text.`;
var unfinishedEdgeMessage = (link) => `Unfinished edge: the \`${link}\` takes a quoted label and a closing link, as in \`a -- "text" --> b\`.`;
var UNCLOSED_BLOCK_MESSAGE = "Unclosed composite: the `block` has no `end`. Add `end` after its last statement.";
var depthLimitMessage = (max) => `Composites nest more than ${max} deep, the limit. The limit is set by the page or app that renders the diagram.`;
function styleUnknownMessage(ids) {
  const one = ids.length === 1;
  return `\`style\` names ${one ? "a block" : "blocks"} the diagram does not have: ${formatList(ids.map((id) => `\`${id}\``))}. Declare ${one ? "it" : "them"}, or check the spelling.`;
}
var styledHere = (id) => `\`${id}\` is styled here`;
var SIZE_INVALID_MESSAGE = "`columns 0` reads as `columns auto` and a span `:0` as `:1`, as mermaid@12 could not draw them.";
var truncatedMessage = (span, cells) => `A span is at most ${span} columns and a \`space\` at most ${cells} cells; larger ones are cut to that.`;
var ALSO_HERE = "also here";

// diagram-block/src/parser/text.ts
var SHAPES = {
  "[]": "square",
  "()": "round",
  "(())": "circle",
  ">]": "rect_left_inv_arrow",
  "{}": "diamond",
  "{{}}": "hexagon",
  "([])": "stadium",
  "[[]]": "subroutine",
  "[()]": "cylinder",
  "((()))": "doublecircle",
  "[//]": "lean_right",
  "[\\\\]": "lean_left",
  "[/\\]": "trapezoid",
  "[\\/]": "inv_trapezoid",
  "<[]>": "block_arrow"
};
var shapeType = (typeStr) => (typeStr !== void 0 && Object.hasOwn(SHAPES, typeStr) ? SHAPES[typeStr] : void 0) ?? "na";
var CODE_DASH = 45;
var CODE_DOT = 46;
var CODE_LT = 60;
var CODE_EQ = 61;
var CODE_GT = 62;
var CODE_O = 111;
var CODE_X = 120;
function arrowEndCode(c) {
  if (c === CODE_GT) return "arrow_point";
  if (c === CODE_X) return "arrow_cross";
  if (c === CODE_O) return "arrow_circle";
  return "";
}
function arrowStartCode(c) {
  if (c === CODE_LT) return "arrow_point";
  if (c === CODE_X) return "arrow_cross";
  if (c === CODE_O) return "arrow_circle";
  return "arrow_open";
}
var ARROW_NORMAL_POINT = {
  arrowTypeStart: "arrow_open",
  arrowTypeEnd: "arrow_point",
  thickness: "normal",
  pattern: "solid"
};
var FLAG_THICK = 1;
var FLAG_DOTTED = 2;
function isNormalPoint(link, s, e) {
  return e - s === 3 && link.charCodeAt(s) === CODE_DASH && link.charCodeAt(s + 1) === CODE_DASH && link.charCodeAt(s + 2) === CODE_GT;
}
function linkBodyFlags(link, s, e) {
  let flags = 0;
  for (let i = s; i < e - 1; i++) {
    const c = link.charCodeAt(i);
    const next = link.charCodeAt(i + 1);
    if (c === CODE_EQ && next === CODE_EQ) flags |= FLAG_THICK;
    else if (c === CODE_DOT && next === CODE_DASH) flags |= FLAG_DOTTED;
  }
  return flags;
}
function decodeLink(link) {
  let s = 0;
  let e = link.length;
  while (s < e && isSpace(link.charCodeAt(s))) s++;
  while (e > s && isSpace(link.charCodeAt(e - 1))) e--;
  if (isNormalPoint(link, s, e)) return ARROW_NORMAL_POINT;
  const flags = linkBodyFlags(link, s, e);
  return {
    arrowTypeStart: s < e ? arrowStartCode(link.charCodeAt(s)) : "arrow_open",
    arrowTypeEnd: s < e ? arrowEndCode(link.charCodeAt(e - 1)) : "",
    thickness: (flags & FLAG_THICK) !== 0 ? "thick" : "normal",
    pattern: (flags & FLAG_DOTTED) !== 0 ? "dotted" : "solid"
  };
}
function classStyles(css) {
  const styles = [];
  const textStyles = [];
  for (const attrib of css.split(",")) {
    const semi = attrib.indexOf(";");
    const fixed = (semi === -1 ? attrib : attrib.slice(0, semi) + attrib.slice(semi + 1)).trim();
    if (attrib.includes("color"))
      textStyles.push(fixed.replace("fill", "bgFill").replace("color", "fill"));
    styles.push(fixed);
  }
  return { styles, textStyles };
}
var SPACE_CODE = 32;
var DEL = 127;
var SURROGATE_FIRST = 55296;
var SURROGATE_LAST = 57343;
var NON_CHAR_FIRST = 65534;
var slowEsc = /* @__PURE__ */ idEscaper(`${ID_RESERVED}${ID_CONTROL}`);
var isReserved = (c) => c === PERCENT || c === GT || c === AT || c === HASH;
function isEscapedChar(c) {
  if (c >= SPACE_CODE && c < DEL) return isReserved(c);
  if (c < SPACE_CODE) return c !== TAB && c !== LF && c !== CR;
  return c === DEL || c >= SURROGATE_FIRST && c <= SURROGATE_LAST || c >= NON_CHAR_FIRST;
}
function needsEsc(name) {
  for (let i = 0; i < name.length; i++) {
    if (isEscapedChar(name.charCodeAt(i))) return true;
  }
  return false;
}
function esc(name) {
  return needsEsc(name) ? slowEsc(name) : name;
}

// diagram-block/src/parser/builder.ts
var MAX_SPAN = 1e3;
var MAX_SPACE_CELLS = 1e5;
function trimDirections(dirs) {
  const out = new Array(dirs.length);
  for (let i = 0; i < dirs.length; i++) out[i] = dirs[i].trim();
  return out;
}
var ModelBuilder = class {
  constructor(st, limits, trimEnd) {
    this.st = st;
    this.limits = limits;
    this.trimEnd = trimEnd;
  }
  /** The top-level blocks. */
  top = [];
  byId = /* @__PURE__ */ new Map();
  /** Classes named for ids not declared yet (D442). */
  pendingClasses = /* @__PURE__ */ new Map();
  classDefs = /* @__PURE__ */ new Map();
  styles = [];
  edges = [];
  /** D445 occurrences, each code reported once. */
  sizeInvalid = [];
  truncated = [];
  columns = -1;
  generated = 0;
  nextColor = 0;
  nodes = 0;
  get(id) {
    return this.byId.get(id);
  }
  has(id) {
    return this.byId.has(id);
  }
  /** The next generated id, `id-<n>` from 1 in source order (R-ARCH-6). */
  nextId() {
    return `id-${++this.generated}`;
  }
  /** A span as D445 reads it: `:0` is 1, over {@link MAX_SPAN} is the cap. */
  span(value, start, end) {
    if (value === 0) {
      this.sizeInvalid.push({ start, end });
      return 1;
    }
    if (value > MAX_SPAN) {
      this.truncated.push({ start, end });
      return MAX_SPAN;
    }
    return value;
  }
  /** Merge a later mention into an existing block. */
  mergeMention(existing, type, input) {
    const label = input.label === void 0 || input.label === "" ? input.name : input.label;
    this.merge(existing, type, label, input.markdown);
  }
  /** Create a new block from its first mention. */
  createMention(ast, type, input, span, into) {
    const label = input.label === void 0 || input.label === "" ? input.name : input.label;
    const block2 = {
      ast,
      id: input.name,
      type,
      label,
      span: span ?? 1,
      classes: this.takeClasses(input.name),
      styles: [],
      children: []
    };
    if (input.directions) block2.directions = trimDirections(input.directions);
    if (input.markdown) block2.markdown = true;
    return this.register(block2, into, input.start, input.end);
  }
  /** Make an existing block a composite (D442); children append to the ones it has. */
  mergeComposite(existing, input) {
    this.merge(existing, "composite", input.label ?? "", input.markdown);
    existing.colorIndex ??= this.nextColor++;
    return existing;
  }
  /** Create a new composite block from its header. */
  createComposite(ast, input, span, into) {
    const block2 = {
      ast,
      id: input.name,
      type: "composite",
      label: input.label ?? "",
      span: span ?? 1,
      classes: this.takeClasses(input.name),
      styles: [],
      children: [],
      colorIndex: this.nextColor++
    };
    if (input.directions) block2.directions = trimDirections(input.directions);
    if (input.markdown) block2.markdown = true;
    return this.register(block2, into, input.start, input.end);
  }
  /** An anonymous `block … end` with a generated id. */
  anonymous(ast, id, into, start, end) {
    const block2 = {
      ast,
      id,
      type: "composite",
      label: "",
      span: 1,
      classes: this.takeClasses(id),
      styles: [],
      children: [],
      colorIndex: this.nextColor++,
      anonymous: true
    };
    return this.register(block2, into, start, end);
  }
  /** `space:n` with a generated id (D445: at most {@link MAX_SPACE_CELLS} cells). */
  space(ast, id, written, into, start, end) {
    let cells = written;
    if (cells > MAX_SPACE_CELLS) {
      this.truncated.push({ start, end });
      cells = MAX_SPACE_CELLS;
    }
    const block2 = {
      ast,
      id,
      type: "space",
      label: "",
      span: 1,
      classes: this.takeClasses(id),
      styles: [],
      children: [],
      cells
    };
    this.register(block2, into, start, end);
  }
  /**
   * v12's merge into an existing block: a type other than `na`, a label other than the id. The
   * label's markdown mark goes with it (#1401).
   */
  merge(existing, type, label, markdown) {
    if (type !== "na") existing.type = type;
    if (label === existing.id) return;
    existing.label = label;
    if (markdown) existing.markdown = true;
    else if (existing.markdown) existing.markdown = void 0;
  }
  /** Any classes named before `id` was declared (D442), or a fresh array. */
  takeClasses(id) {
    if (this.pendingClasses.size === 0) return [];
    const pending = this.pendingClasses.get(id);
    if (!pending) return [];
    this.pendingClasses.delete(id);
    return pending;
  }
  /** Insert a new block into its parent list and `byId`, and check `maxNodes`. */
  register(block2, into, start, end) {
    into.push(block2);
    this.byId.set(block2.id, block2);
    if (++this.nodes > this.limits.maxNodes) {
      checkLimit(this.st.diagnostics, "maxNodes", this.nodes, this.limits.maxNodes, "blocks", {
        start,
        end: this.trimEnd ? this.trimEnd(start, end) : end
      });
    }
    return block2;
  }
  /** An edge: v12's id (`<count>-<start>-<end>`) and arrowheads from the (closing) link. */
  edge(ast, count, start, end, link) {
    const decoded = decodeLink(link.link);
    const item = {
      ast,
      id: `${count}-${start}-${end}`,
      start,
      end,
      label: link.label ?? "",
      arrowTypeStart: decoded.arrowTypeStart,
      arrowTypeEnd: decoded.arrowTypeEnd,
      thickness: decoded.thickness,
      pattern: decoded.pattern
    };
    if (link.markdown) item.markdown = true;
    this.edges.push(item);
    if (this.edges.length > this.limits.maxEdges) {
      checkLimit(
        this.st.diagnostics,
        "maxEdges",
        this.edges.length,
        this.limits.maxEdges,
        "edges",
        { start: link.start, end: this.trimEnd ? this.trimEnd(link.start, link.end) : link.end }
      );
    }
  }
  /**
   * `columns n` for `block`'s body, or the top level's when `block` is undefined and `top` is
   * set; the last one wins (D445: `columns 0` is auto).
   */
  setColumns(written, start, end, block2, top) {
    let columns = written;
    if (columns === 0) {
      this.sizeInvalid.push({ start, end });
      columns = -1;
    }
    if (block2) block2.columns = columns;
    else if (top) this.columns = columns;
  }
  /** v12 `addStyleClass`: a repeat adds to the first. */
  classDef(name, css) {
    const read = classStyles(css);
    const def = this.classDefs.get(name);
    if (!def) {
      this.classDefs.set(name, { id: name, styles: read.styles, textStyles: read.textStyles });
    } else {
      def.styles.push(...read.styles);
      def.textStyles.push(...read.textStyles);
    }
  }
  /** Apply `className` to one block id, declared now or later (D442). */
  addClass(name, className) {
    const block2 = this.byId.get(name);
    if (block2) block2.classes.push(className);
    else {
      const pending = this.pendingClasses.get(name);
      if (pending) pending.push(className);
      else this.pendingClasses.set(name, [className]);
    }
  }
  /** v12 `setCssClass`, on ids declared later too (D442). */
  classes(targets, className) {
    for (const target of targets) this.addClass(target.name, className);
  }
  /** A `style` statement, applied after every statement (D443). */
  style(targets, styles) {
    this.styles.push({ targets, styles });
  }
  /**
   * After the last statement: every `style` in order, each replacing its blocks' styles with its
   * text split at `,` (v12 `addStyle2Node`), with one `BLOCK_STYLE_UNKNOWN` warning for ids no
   * statement declares; then D445's warnings, one per code.
   */
  finish() {
    if (this.styles.length > 0) this.applyStyles();
    if (this.sizeInvalid.length > 0)
      this.warnOnce(BLOCK_SIZE_INVALID, this.sizeInvalid, SIZE_INVALID_MESSAGE);
    if (this.truncated.length > 0)
      this.warnOnce(
        BLOCK_TRUNCATED,
        this.truncated,
        truncatedMessage(MAX_SPAN, MAX_SPACE_CELLS)
      );
  }
  applyStyles() {
    let unknown;
    let named;
    for (const { targets, styles } of this.styles) {
      const parsed = styles !== "" ? styles.split(",") : void 0;
      for (const t of targets) {
        const block2 = this.byId.get(t.name);
        if (!block2) {
          (unknown ??= []).push(t);
          (named ??= /* @__PURE__ */ new Set()).add(t.name);
        } else if (parsed !== void 0) block2.styles = parsed;
      }
    }
    if (unknown && unknown.length > 0) {
      const [first, ...rest] = unknown;
      const related = rest.map((t) => ({ message: styledHere(t.name), range: t.range }));
      this.st.diagnostics.warning(
        BLOCK_STYLE_UNKNOWN,
        styleUnknownMessage([...named]),
        first.range,
        related.length > 0 ? { related } : void 0
      );
    }
  }
  /** One warning of `code` for every range in `at`: the first, the others related. */
  warnOnce(code, at, message) {
    const [first, ...rest] = at;
    if (!first) return;
    const related = rest.map((range) => ({ message: ALSO_HERE, range }));
    this.st.diagnostics.warning(code, message, first, related.length > 0 ? { related } : void 0);
  }
  model(warnings) {
    return {
      blocks: this.top,
      columns: this.columns,
      edges: this.edges,
      classDefs: [...this.classDefs.values()],
      warnings
    };
  }
};

// diagram-block/src/parser/expected.ts
var STATEMENT_KINDS = [
  T.NodeId,
  T.Columns,
  T.SpaceBlock,
  T.IdBlock,
  T.Block,
  T.ClassDef,
  T.Class,
  T.Style
];
var BODY_KINDS = [...STATEMENT_KINDS, T.End];
var SHAPE_KINDS = [T.NodeDStart, T.BlockArrowStart];
var SIZE_KINDS = [T.Size];
var LINK_KINDS = [T.Link, T.StartLink];
var LABEL_KINDS = [T.Str, T.MdStr];
var EDGE_LABEL_KINDS = [T.LinkLabel, T.MdStr];
var DIR_KINDS = [T.Dir];
var DIR_OR_CLOSE_KINDS = [T.Dir, T.BlockArrowEnd];
var PROBE_FOLLOWS = kindSet(
  T.NodeDStart,
  T.NodeDEnd,
  T.BlockArrowStart,
  T.ArrowDirStart,
  T.BlockArrowEnd,
  T.Link,
  T.StartLink,
  T.LinkLabel,
  T.StringStart,
  T.StringEnd,
  T.MdStringStart,
  T.MdStringEnd,
  T.IdBlock
);

// diagram-block/src/parser/parser-base.ts
var SKIPPED = kindSet(
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.StringStart,
  T.StringEnd,
  T.MdStringStart,
  T.MdStringEnd,
  T.ArrowDirStart,
  T.AccDescrMultiline,
  T.AccDescrMultilineEnd
);
var RESUME = kindSet(
  T.NodeId,
  T.Columns,
  T.SpaceBlock,
  T.IdBlock,
  T.Block,
  T.ClassDef,
  T.Class,
  T.Style,
  T.End,
  T.Eof
);
var INSIDE = kindSet(
  Kind.Error,
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.Str,
  T.MdStr,
  T.Dir,
  T.StringStart,
  T.StringEnd,
  T.MdStringStart,
  T.MdStringEnd,
  T.ArrowDirStart,
  T.LinkLabel
);
var BlockParserBase = class {
  constructor(src, options) {
    this.src = src;
    const lean = options.lean === true;
    const astIds = "astIds" in options ? options.astIds : void 0;
    const keepTokens = "keepTokens" in options && options.keepTokens === true;
    const probeOpt = "probe" in options ? options.probe : void 0;
    this.st = new ParseState({ lean, astIds });
    this.lean = this.st.lean;
    this.astIds = this.st.astIds;
    this.keepTokens = keepTokens;
    const { pre, probe } = parsePreamble(
      src,
      { preprocessed: options.preprocessed, probe: probeOpt },
      this.st,
      PROBE_FOLLOWS
    );
    this.pre = pre;
    this.probe = probe;
    const view = this.view = bodySourceView(src, pre);
    const skipDelimiters = this.lean && !probe && !keepTokens;
    this.skippedDelimiters = skipDelimiters;
    const tokens = this.tokens = lex(src, pre.bodyStart, view, probe, skipDelimiters).tokens;
    this.kinds = tokens.kind;
    this.starts = tokens.start;
    this.ends = tokens.end;
    this.last = tokens.length - 1;
    this.hasSkipped = !skipDelimiters || view.holes.length > 0;
    this.pos = this.firstSignificant();
    this.curKind = this.kinds[this.pos] ?? Kind.EOF;
    this.probeTarget = this.initProbe(probe, tokens);
    this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
    this.builder = new ModelBuilder(
      this.st,
      {
        maxNodes: options.maxNodes ?? DEFAULT_LIMITS.maxNodes,
        maxEdges: options.maxEdges ?? DEFAULT_LIMITS.maxEdges
      },
      this.lean ? (start, end) => this.trimEnd(start, end) : void 0
    );
  }
  pre;
  /** Its holes are what v12's preprocessing removed (comments, directives, a dropped `;`). */
  view;
  st;
  lean;
  astIds;
  keepTokens;
  skippedDelimiters;
  tokens;
  kinds;
  starts;
  ends;
  last;
  hasSkipped;
  pos;
  curKind;
  /** Probe mode only (R-LANG-7). */
  probe;
  probeTarget;
  maxDepth;
  builder;
  /** Repeat mention counters for full-parse AST ids (D448): raw names as keys. */
  blockMentions = /* @__PURE__ */ new Map();
  classDefMentions = /* @__PURE__ */ new Map();
  /** Edge counts per `(start, end)`: single `end` string for 1 outgoing edge, else Map. */
  edgeCounts = /* @__PURE__ */ new Map();
  /** Monotonic plain-source window `[plainLo, plainHi)` with no holes, `\r` or `#`. */
  plainLo = 0;
  plainHi = 0;
  nextHole = 0;
  nextCr = -2;
  nextHash = -2;
  /** From this token on, the stream holds only what the lexer reads inside a construct. */
  insideFrom;
  firstSignificant() {
    let p = 0;
    if (this.hasSkipped) while (p < this.last && SKIPPED[this.kinds[p]] === 1) p++;
    return p;
  }
  initProbe(probe, tokens) {
    if (probe === void 0) return -1;
    probe.trivia(tokens);
    return probe.targetIn(tokens, 0, SKIPPED);
  }
  // ---- tokens -------------------------------------------------------------------------
  tested(kinds) {
    if (this.probe !== void 0 && this.pos === this.probeTarget) {
      this.probe.tested(kinds, this.starts[this.pos] ?? 0);
    }
  }
  /** Move to the next significant token (stays on EOF). Returns the index moved from. */
  next() {
    const from = this.pos;
    let i = from + 1;
    const { kinds, last } = this;
    if (this.hasSkipped) while (i < last && SKIPPED[kinds[i]] === 1) i++;
    this.pos = i < last ? i : last;
    this.curKind = kinds[this.pos] ?? Kind.EOF;
    return from;
  }
  /** Advance the monotonic plain-source window to start at `s`. */
  advancePlain(s) {
    const { src, view } = this;
    const holes = view.holes;
    let nh = this.nextHole;
    while (nh < holes.length && holes[nh].end <= s) nh++;
    this.nextHole = nh;
    let hi = nh < holes.length ? holes[nh].start : src.length;
    if (hi <= s) {
      this.plainLo = s;
      this.plainHi = s;
      return;
    }
    if (this.nextCr !== -1 && this.nextCr < s) this.nextCr = src.indexOf("\r", s);
    if (this.nextCr !== -1 && this.nextCr < hi) hi = this.nextCr;
    if (this.nextHash !== -1 && this.nextHash < s) this.nextHash = src.indexOf("#", s);
    if (this.nextHash !== -1 && this.nextHash < hi) hi = this.nextHash;
    this.plainLo = s;
    this.plainHi = hi;
  }
  /** A token's text as v12's parser read it (`Lexed.text`). */
  raw(j = this.pos) {
    const k = this.kinds[j] ?? 0;
    if (k === T.BlockArrowEnd) return "]>";
    const s = this.starts[j] ?? 0;
    const e = this.ends[j] ?? 0;
    let text;
    if (!this.view.mask) {
      if (s >= this.plainHi) this.advancePlain(s);
      text = s >= this.plainLo && e <= this.plainHi ? this.src.slice(s, e) : cook(this.src, s, e, this.view);
    } else {
      text = cook(this.src, s, e, this.view);
    }
    if (k === T.Columns || k === T.SpaceBlock || k === T.Size || k === T.Dir) {
      return rewrite(k, text);
    }
    return text;
  }
  range(j) {
    return { start: this.starts[j] ?? 0, end: this.ends[j] ?? 0 };
  }
  curRange() {
    return { start: this.starts[this.pos] ?? 0, end: this.ends[this.pos] ?? 0 };
  }
  /** Token `j`'s range, and whether the source there is `text` (so offsets into it map 1:1). */
  sourceOf(j, text) {
    const range = this.range(j);
    return { range, exact: this.src.slice(range.start, range.end) === text };
  }
  /** The source range of `length` characters at `from` in a token's text, else the token's. */
  static rangeIn(s, from, length) {
    if (!s.exact) return s.range;
    return { start: s.range.start + from, end: s.range.start + from + length };
  }
  /**
   * Where token `j` ends without the blanks, comments and directives at its end (`end`, a link
   * and a block arrow's `)` take the blanks after them, line breaks too).
   */
  tightEnd(j) {
    return this.trimEnd(this.starts[j] ?? 0, this.ends[j] ?? 0);
  }
  /** Trim trailing blanks and non-drop holes from `[start, end)`. */
  trimEnd(start, end) {
    let e = end;
    const { src } = this;
    const hasHoles = this.view.holes.length > 0;
    while (e > start) {
      if (isSpace(src.charCodeAt(e - 1))) {
        e--;
        continue;
      }
      if (!hasHoles) break;
      const hole = this.holeAt(e - 1);
      if (!hole || hole.kind === "drop") break;
      e = hole.start;
    }
    return e;
  }
  /** The removed span holding source offset `at`, if any. */
  holeAt(at) {
    const h = this.view.holes[firstHole(this.view, at)];
    return h && h.start <= at ? h : void 0;
  }
  /** `text` trimmed, and where it starts in `text`. */
  static trimmed(text) {
    const value = text.trim();
    return [value, value === "" ? 0 : text.indexOf(value)];
  }
  // ---- semantic AST id counters -------------------------------------------------------
  /** AST id of a 2nd+ mention of `name`, reusing its first mention's escaped `firstAst`. */
  nextBlockMention(name, firstAst) {
    const n = (this.blockMentions.get(name) ?? 1) + 1;
    this.blockMentions.set(name, n);
    return `${firstAst}@${n}`;
  }
  /** AST id and 1-based ordinal of a `classDef` statement for `name`. */
  nextClassDefId(name) {
    const n = (this.classDefMentions.get(name) ?? 0) + 1;
    this.classDefMentions.set(name, n);
    const base = `classDef:${esc(name)}`;
    return { id: n === 1 ? base : `${base}@${n}`, n };
  }
  /** 1-based ordinal of an edge among those from `start` to `end`. */
  countEdge(start, end) {
    const entry = this.edgeCounts.get(start);
    if (entry === void 0) {
      this.edgeCounts.set(start, end);
      return 1;
    }
    if (typeof entry === "string") {
      const m = /* @__PURE__ */ new Map();
      if (entry === end) {
        m.set(end, 2);
        this.edgeCounts.set(start, m);
        return 2;
      }
      m.set(entry, 1);
      m.set(end, 1);
      this.edgeCounts.set(start, m);
      return 1;
    }
    const n = (entry.get(end) ?? 0) + 1;
    entry.set(end, n);
    return n;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names token `j`. */
  found(j) {
    const k = this.kinds[j] ?? Kind.EOF;
    if (k === Kind.EOF || k === T.Eof) return END_OF_TEXT;
    const text = this.src.slice(this.starts[j] ?? 0, this.ends[j] ?? 0);
    const t = text.trim();
    if (t === "") return /[\n\r\u2028\u2029]/.test(text) ? A_LINE_BREAK : BLANKS;
    return quoted(t);
  }
  /** Report what was found where `names` were expected, then stop the statement. */
  fail(names, hint) {
    if (this.endedInside(this.pos)) this.endsOpen(names);
    const d = this.st.diagnostics.unexpected(
      "UNEXPECTED",
      this.curRange(),
      names,
      this.found(this.pos)
    );
    if (hint) d.message = withHint(d.message, hint);
    throw STOP;
  }
  /**
   * Whether the text ends inside a shape, string, block arrow or edge label from token `j` on:
   * nothing follows but what the lexer read in there (errors, text, directions, quotes), and no
   * `EOF` (jison's lexer returns none outside INITIAL). The tail is found once.
   */
  endedInside(j) {
    if (this.insideFrom === void 0) {
      const { kinds } = this;
      let i = this.last;
      while (i > 0 && INSIDE[kinds[i - 1] ?? 0] === 1) i--;
      this.insideFrom = i;
    }
    return j >= this.insideFrom;
  }
  /** Report an unclosed non-quote opener at token `j` of `tokens`, if `k` is one. */
  reportOpener(tokens, k, j) {
    if (k === T.NodeDStart) this.unclosed(tokens, openShape(this.tokenText(tokens, j)), j);
    if (k === T.BlockArrowStart) this.unclosed(tokens, OPEN_ARROW, j);
    if (k === T.StartLink) {
      const at = { start: tokens.start[j] ?? 0, end: tokens.end[j] ?? 0 };
      const message = unfinishedEdgeMessage(this.tokenText(tokens, j).trim());
      this.st.diagnostics.error("UNCLOSED_LABEL", message, at, eofNote(this.src));
      throw STOP;
    }
  }
  /**
   * The text ended inside a shape, a string, a block arrow, an edge label or a `classDef`,
   * `class` or `style` line (jison's lexer returned no `EOF` there): report what was left open,
   * the innermost opener without its closer; else that `names` were expected at the end.
   * Lean parses omit delimiter tokens on the happy path and re-lex with delimiters here so
   * direct lean callers receive the exact same unclosed-construct diagnostic.
   */
  endsOpen(names) {
    const tokens = this.skippedDelimiters ? lex(this.src, this.pre.bodyStart, this.view, void 0, false).tokens : this.tokens;
    const kinds = tokens.kind;
    let closed = 0;
    for (let j = tokens.length - 2; j >= 0; j--) {
      const k = kinds[j] ?? 0;
      const next = this.checkOpenString(tokens, k, j, closed);
      if (next !== void 0) {
        closed = next;
        continue;
      }
      this.reportOpener(tokens, k, j);
      if (!INSIDE[k]) break;
    }
    const at = { start: this.src.length, end: this.src.length };
    this.st.diagnostics.unexpected("UNEXPECTED", at, names, END_OF_TEXT);
    throw STOP;
  }
  checkOpenString(tokens, k, j, closed) {
    if (k === T.StringEnd || k === T.MdStringEnd) return closed + 1;
    if (k !== T.StringStart && k !== T.MdStringStart && k !== T.LinkLabel) return void 0;
    if (closed === 0)
      this.unclosed(tokens, k === T.MdStringStart ? OPEN_MD_STRING : OPEN_STRING, j);
    return closed - 1;
  }
  tokenText(tokens, j) {
    return tokens === this.tokens ? this.raw(j) : rewrite(
      tokens.kind[j] ?? 0,
      cook(this.src, tokens.start[j] ?? 0, tokens.end[j] ?? 0, this.view)
    );
  }
  unclosed(tokens, what, j) {
    const at = { start: tokens.start[j] ?? 0, end: tokens.end[j] ?? 0 };
    this.st.diagnostics.error(what.code, unclosedMessage(what), at, eofNote(this.src));
    throw STOP;
  }
  /**
   * Skip to the next statement after an error (R-PARSE-4): the first statement start, `end` or
   * end of the text on a later line than the error (line breaks separate nothing in block, but
   * an author writes one statement a line).
   */
  recover(from) {
    const { src } = this;
    this.probe?.freeze();
    const nl = /[\n\r\u2028\u2029]/g;
    nl.lastIndex = from;
    const lineEnd = nl.exec(src)?.index ?? src.length;
    while (this.curKind !== Kind.EOF) {
      if (this.curKind === T.Eof || (this.starts[this.pos] ?? 0) > lineEnd && RESUME[this.curKind] === 1)
        return;
      this.next();
    }
  }
  /** Run `endsOpen` with recovery when EOF arrives without `T.Eof`. */
  recoverEndsOpen() {
    const from = this.starts[this.pos] ?? 0;
    try {
      this.endsOpen(STATEMENT);
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover(Math.max(from, this.lastError()));
    }
  }
  /** Where the last error starts (recovery skips its line). */
  lastError() {
    const list = this.st.diagnostics.list;
    for (let k = list.length - 1; k >= 0; k--) {
      const d = list[k];
      if (d?.severity === "error") return d.range.start;
    }
    return 0;
  }
};

// diagram-block/src/parser/parser.ts
function parseBlock(src, options = {}) {
  return new BlockParser(src, options).parse();
}
var BlockParser = class _BlockParser extends BlockParserBase {
  doc = [];
  frames;
  topFrame;
  depthReported = false;
  sawEof = false;
  constructor(src, options) {
    super(src, options);
    const root = {
      block: void 0,
      into: this.builder.top,
      ast: this.doc,
      node: void 0,
      span: void 0,
      openerStart: -1,
      openerEnd: -1,
      statements: 0
    };
    this.frames = [root];
    this.topFrame = root;
  }
  parse() {
    this.start();
    this.document();
    this.builder.finish();
    const { st, pre, src } = this;
    if (st.diagnostics.list.length > 1)
      st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    const warnings = st.diagnostics.list.length === 0 ? [] : parseWarnings(st);
    const model = this.builder.model(warnings);
    if (this.lean) return st.leanResult(model);
    return finishDocument(
      st,
      model,
      { start: pre.bodyStart, end: src.length, children: this.doc },
      this.tokens,
      this.keepTokens ? { keepTokens: true } : {},
      this.probe
    );
  }
  // ---- grammar ------------------------------------------------------------------------
  /** `start`: the header. Without it the rest is still read. */
  start() {
    this.tested(T.Block);
    if (this.curKind === T.Block) {
      if (!this.lean) this.st.statement("header", this.curRange());
      this.next();
      return;
    }
    const from = this.starts[this.pos] ?? 0;
    try {
      this.fail(HEADER, HEADER_HINT);
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover(Math.max(from, this.lastError()));
    }
  }
  /** `document`: statements to the end, `end` closing the innermost composite. */
  document() {
    for (; ; ) {
      this.tested(
        this.frames.length > 1 && this.topFrame.statements > 0 ? BODY_KINDS : STATEMENT_KINDS
      );
      const k = this.curKind;
      if (k === Kind.EOF) {
        if (!this.sawEof && !this.st.diagnostics.hasErrors) this.recoverEndsOpen();
        return;
      }
      if (k === T.Eof) {
        this.sawEof = true;
        this.atEnd();
        this.next();
        continue;
      }
      if (k === T.End) {
        this.close();
        continue;
      }
      this.topFrame.statements++;
      this.runStatement();
    }
  }
  /** Run one statement with recovery on {@link STOP}. */
  runStatement() {
    const from = this.starts[this.pos] ?? 0;
    try {
      this.statement();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover(Math.max(from, this.lastError()));
    }
  }
  /** Report an empty diagram at `curStart` and recover. */
  failEmptyDiagram(curStart) {
    try {
      this.fail(STATEMENT, EMPTY_DIAGRAM_HINT);
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover(Math.max(curStart, this.lastError()));
    }
  }
  /** Report one composite left open at EOF and close its AST/span if non-lean. */
  closeUnclosed(f, curStart) {
    const opener2 = f.openerStart >= 0 ? { start: f.openerStart, end: f.openerEnd } : this.curRange();
    this.st.diagnostics.error("UNCLOSED_BLOCK", UNCLOSED_BLOCK_MESSAGE, opener2, eofNote(this.src));
    if (this.lean) return;
    if (f.span) this.st.endStatement(f.span, curStart);
    if (f.node) f.node.range = { start: f.node.range.start, end: curStart };
  }
  /** The end of the text: every composite still open is missing its `end`. */
  atEnd() {
    const { frames } = this;
    const curStart = this.starts[this.pos] ?? 0;
    if (frames.length === 1 && frames[0]?.statements === 0) this.failEmptyDiagram(curStart);
    while (frames.length > 1) {
      const f = frames.pop();
      this.topFrame = frames[frames.length - 1];
      this.closeUnclosed(f, curStart);
    }
  }
  /** `end`: close the innermost composite. */
  close() {
    const { frames } = this;
    const j = this.next();
    const f = this.topFrame;
    if (frames.length === 1) {
      const d = this.st.diagnostics.unexpected("UNEXPECTED", this.range(j), STATEMENT, END_WORD);
      d.message = withHint(d.message, END_NONE_OPEN_HINT);
      return;
    }
    if (f.statements === 0) {
      const d = this.st.diagnostics.unexpected("UNEXPECTED", this.range(j), STATEMENT, END_WORD);
      d.message = withHint(d.message, EMPTY_COMPOSITE_HINT);
    }
    frames.pop();
    this.topFrame = frames[frames.length - 1];
    if (!this.lean) {
      const end = this.tightEnd(j);
      if (f.span) this.st.endStatement(f.span, end);
      if (f.node) f.node.range = { start: f.node.range.start, end };
    }
  }
  /** `statement`. */
  statement() {
    switch (this.curKind) {
      case T.NodeId:
        this.nodeStatement();
        return;
      case T.Columns:
        this.columnsStatement();
        return;
      case T.SpaceBlock:
        this.spaceStatement();
        return;
      case T.IdBlock:
        this.composite(true);
        return;
      case T.Block:
        this.composite(false);
        return;
      case T.ClassDef:
        this.classDef();
        return;
      case T.Class:
        this.classStatement();
        return;
      case T.Style:
        this.styleStatement();
        return;
      default:
        this.fail(this.frames.length > 1 ? STATEMENT_OR_END : STATEMENT, hintFor(this.curKind));
    }
  }
  /** `nodeStatement`, built into the current level as far as it got. */
  nodeStatement() {
    const frame = this.topFrame;
    const chain = this.chain();
    this.applyChain(chain, frame);
    if (chain.failed) throw STOP;
  }
  /**
   * `node [ SIZE ] { link node }`, at an id: the parts read, and whether it failed (the error is
   * recorded), so the blocks before an error still reach the model.
   */
  chain() {
    const first = this.nodeId();
    const chain = {
      first,
      spanValue: void 0,
      spanStart: 0,
      spanEnd: 0,
      links: void 0,
      failed: false
    };
    try {
      this.withShape(first);
      this.tested(SIZE_KINDS);
      if (this.curKind === T.Size) {
        const j = this.next();
        const spanEnd = this.ends[j] ?? 0;
        chain.spanValue = parseInt(this.raw(j), 10);
        chain.spanStart = this.starts[j] ?? 0;
        chain.spanEnd = spanEnd;
        first.end = spanEnd;
      }
      for (; ; ) {
        this.tested(LINK_KINDS);
        if (this.curKind !== T.Link && this.curKind !== T.StartLink) break;
        const link = this.link();
        this.tested(T.NodeId);
        if (this.curKind !== T.NodeId) this.fail(BLOCK2);
        const next = this.nodeId();
        (chain.links ??= []).push([link, next]);
        this.withShape(next);
      }
    } catch (error) {
      if (error !== STOP) throw error;
      chain.failed = true;
    }
    return chain;
  }
  /** The id of a `node`. */
  nodeId() {
    const j = this.next();
    return {
      name: this.raw(j),
      nameAt: j,
      start: this.starts[j] ?? 0,
      end: this.ends[j] ?? 0,
      typeStr: void 0,
      label: void 0,
      markdown: void 0,
      directions: void 0
    };
  }
  /** Read the optional shape or block arrow after `node`, mutating `node` in place. */
  withShape(node) {
    this.tested(SHAPE_KINDS);
    if (this.curKind === T.NodeDStart) this.readShape(node);
    else if (this.curKind === T.BlockArrowStart) this.readBlockArrow(node);
  }
  /**
   * Read a shape's or block arrow's label token: a string, or a markdown string (#1401;
   * v12's grammar took only a string). Returns the token index without mutating `node` so a
   * failed shape leaves the ID-only mention intact.
   */
  readLabelToken() {
    this.tested(LABEL_KINDS);
    const k = this.curKind;
    if (k !== T.Str && k !== T.MdStr) this.fail(LABEL, UNQUOTED_HINT);
    return this.next();
  }
  /** `NODE_DSTART (STR | MD_STR) NODE_DEND`. */
  readShape(node) {
    const open = this.raw(this.next());
    const labelTok = this.readLabelToken();
    this.tested(T.NodeDEnd);
    if (this.curKind !== T.NodeDEnd) this.fail(closerFor(open));
    const close = this.next();
    if (this.kinds[labelTok] === T.MdStr) node.markdown = true;
    node.label = this.raw(labelTok);
    node.typeStr = open + this.raw(close);
    node.end = this.ends[close] ?? 0;
  }
  /** `BLOCK_ARROW_START (STR | MD_STR) DIR+ BLOCK_ARROW_END`. */
  readBlockArrow(node) {
    this.next();
    const labelTok = this.readLabelToken();
    this.tested(DIR_KINDS);
    if (this.curKind !== T.Dir) this.fail(DIRECTION);
    const directions = [];
    for (; ; ) {
      directions.push(this.raw(this.next()));
      this.tested(DIR_OR_CLOSE_KINDS);
      if (this.curKind !== T.Dir) break;
    }
    if (this.curKind !== T.BlockArrowEnd) this.fail(DIRECTION_OR_CLOSE);
    const close = this.next();
    if (this.kinds[labelTok] === T.MdStr) node.markdown = true;
    node.label = this.raw(labelTok);
    node.typeStr = "<[]>";
    node.directions = directions;
    node.end = this.lean ? this.ends[close] ?? 0 : this.tightEnd(close);
  }
  /**
   * `link`: `LINK`, or `START_LINK LINK_LABEL STR LINK`, or `START_LINK MD_STR LINK` (#1401; v12's
   * grammar took no markdown string, and its lexer returns no `LINK_LABEL` before one).
   */
  link() {
    const j = this.next();
    const start = this.starts[j] ?? 0;
    if (this.kinds[j] === T.Link) {
      return {
        link: this.raw(j),
        label: void 0,
        markdown: void 0,
        start,
        end: this.lean ? this.ends[j] ?? 0 : this.tightEnd(j)
      };
    }
    this.tested(EDGE_LABEL_KINDS);
    const markdown = this.curKind === T.MdStr ? true : void 0;
    if (!markdown) {
      if (this.curKind !== T.LinkLabel) this.fail(EDGE_LABEL);
      this.next();
      this.tested(T.Str);
      if (this.curKind !== T.Str) this.fail(EDGE_LABEL);
    }
    const label = this.raw(this.next());
    this.tested(T.Link);
    if (this.curKind !== T.Link) this.fail(EDGE_END);
    const close = this.next();
    return {
      link: this.raw(close),
      label,
      markdown,
      start,
      end: this.lean ? this.ends[close] ?? 0 : this.tightEnd(close)
    };
  }
  /**
   * v12's three-element chain result, fixed (D442): every node is a block, every link an edge.
   * As in v12, a span after the first node only counts when no link follows.
   */
  applyChain(chain, frame) {
    const { first, spanValue, links } = chain;
    const width = spanValue === void 0 ? void 0 : this.builder.span(spanValue, chain.spanStart, chain.spanEnd);
    this.mention(first, frame, links === void 0 ? width : void 0, spanValue);
    if (links !== void 0) this.links(first, links, frame);
  }
  /** The edges and later blocks of a chain after `first`. */
  links(first, links, frame) {
    let prev = first;
    for (const [link, next] of links) {
      this.edge(prev.name, next.name, link, frame);
      this.mention(next, frame, void 0, void 0);
      prev = next;
    }
  }
  /** Record a block symbol and return its full-parse AST id and name range. */
  recordBlockMention(name, nameAt, existing) {
    const nameRange = this.range(nameAt);
    this.st.symbol(name, "block", nameRange, existing ? "ref" : "def");
    const id = existing ? this.nextBlockMention(name, existing.ast) : `block:${esc(name)}`;
    return { id, nameRange };
  }
  /** A block mention: its AST node and symbol, and the block it declares or merges into. */
  mention(parts, frame, span, written) {
    const { name } = parts;
    const existing = this.builder.get(name);
    const type = shapeType(parts.typeStr);
    if (this.lean) {
      if (existing) this.builder.mergeMention(existing, type, parts);
      else {
        const ast = this.astIds ? `block:${esc(name)}` : NO_AST_ID;
        this.builder.createMention(ast, type, parts, span, frame.into);
      }
      return;
    }
    const { id, nameRange } = this.recordBlockMention(name, parts.nameAt, existing);
    const node = {
      id,
      type: "Block",
      range: { start: parts.start, end: parts.end },
      name,
      nameRange
    };
    if (parts.typeStr !== void 0) node.shape = parts.typeStr;
    if (parts.label !== void 0) node.label = parts.label;
    if (written !== void 0) node.span = written;
    if (parts.directions) node.directions = parts.directions;
    frame.ast.push(node);
    if (existing) this.builder.mergeMention(existing, type, parts);
    else this.builder.createMention(id, type, parts, span, frame.into);
  }
  /** An edge from `start` to `end`: its AST node and the model's edge (one count for both). */
  edge(start, end, link, frame) {
    const n = this.countEdge(start, end);
    let ast;
    if (this.astIds) {
      const base = `edge:${esc(start)}->${esc(end)}`;
      ast = n === 1 ? base : `${base}@${n}`;
    } else {
      ast = NO_AST_ID;
    }
    if (!this.lean) {
      const node = {
        id: ast,
        type: "Edge",
        range: { start: link.start, end: link.end },
        start,
        end,
        link: link.link.trim()
      };
      if (link.label !== void 0) node.label = link.label;
      frame.ast.push(node);
    }
    this.builder.edge(ast, n, start, end, link);
  }
  /** `COLUMNS`: the level's column count, the last one winning (D445: `columns 0` is auto). */
  columnsStatement() {
    const j = this.next();
    const start = this.starts[j] ?? 0;
    const end = this.ends[j] ?? 0;
    const written = parseInt(this.raw(j), 10);
    const frame = this.topFrame;
    if (!this.lean) {
      frame.ast.push({
        id: this.st.ids.statement("columns"),
        type: "Columns",
        range: { start, end },
        columns: written
      });
    }
    this.builder.setColumns(written, start, end, frame.block, this.frames.length === 1);
  }
  /** `SPACE_BLOCK`: `space` or `space:n`, n cells (D445: capped). */
  spaceStatement() {
    const j = this.next();
    const id = this.builder.nextId();
    const ast = this.astIds ? `block:${id}` : NO_AST_ID;
    const written = parseInt(this.raw(j), 10);
    const start = this.starts[j] ?? 0;
    const end = this.ends[j] ?? 0;
    if (!this.lean) {
      this.topFrame.ast.push({ id: ast, type: "Space", range: { start, end }, cells: written });
    }
    this.builder.space(ast, id, written, this.topFrame.into, start, end);
  }
  /**
   * `"block:" nodeStatement statement+ "end"` or `BLOCK statement+ "end"`: opens the body. A
   * header that fails still opens it, so its `end` closes it (pitfall 8).
   */
  composite(withId) {
    const parent = this.topFrame;
    const j = this.next();
    const openerStart = this.starts[j] ?? 0;
    const openerEnd = this.ends[j] ?? 0;
    const span = this.lean ? void 0 : this.st.beginStatement("composite", openerStart);
    if (!withId) {
      const id = this.builder.nextId();
      const ast = this.astIds ? `block:${id}` : NO_AST_ID;
      let node;
      if (!this.lean) {
        node = {
          id: ast,
          type: "Composite",
          range: { start: openerStart, end: openerEnd },
          children: []
        };
        parent.ast.push(node);
      }
      const block2 = this.builder.anonymous(ast, id, parent.into, openerStart, openerEnd);
      this.open({
        block: block2,
        into: block2.children,
        ast: node ? node.children : parent.ast,
        node,
        span,
        openerStart,
        openerEnd,
        statements: 0
      });
      return;
    }
    this.tested(T.NodeId);
    if (this.curKind !== T.NodeId) {
      this.open({
        block: void 0,
        into: parent.into,
        ast: parent.ast,
        node: void 0,
        span,
        openerStart,
        openerEnd,
        statements: 1
      });
      this.fail(COMPOSITE_ID);
    }
    const chain = this.chain();
    this.header(chain, parent, openerStart, openerEnd, span);
    if (chain.failed) throw STOP;
  }
  /** Build the AST node and symbol for a named composite header (full parse only). */
  headerNode(parts, existing, openerStart) {
    const { first } = parts;
    const { id, nameRange } = this.recordBlockMention(first.name, first.nameAt, existing);
    const node = {
      id,
      type: "Composite",
      range: { start: openerStart, end: first.end },
      name: first.name,
      nameRange,
      children: []
    };
    if (first.typeStr !== void 0) node.shape = first.typeStr;
    if (first.label !== void 0) node.label = first.label;
    if (parts.spanValue !== void 0) node.span = parts.spanValue;
    return node;
  }
  /**
   * A composite's header: the composite is the header's first block (v12 merged a composite
   * into the block of its id). The rest of a chain (`block:a --> b`) stands at the level around
   * it, in the model and in the AST alike (v12 lost it; GAPS #554, pending a D-id).
   */
  header(parts, parent, openerStart, openerEnd, span) {
    const { first, links } = parts;
    const existing = this.builder.get(first.name);
    const width = parts.spanValue !== void 0 && !existing ? this.builder.span(parts.spanValue, parts.spanStart, parts.spanEnd) : void 0;
    const node = this.lean ? void 0 : this.headerNode(parts, existing, openerStart);
    if (node) parent.ast.push(node);
    let id;
    if (node) id = node.id;
    else id = !existing && this.astIds ? `block:${esc(first.name)}` : NO_AST_ID;
    const block2 = existing ? this.builder.mergeComposite(existing, first) : this.builder.createComposite(
      id,
      first,
      links === void 0 ? width : void 0,
      parent.into
    );
    if (links !== void 0) this.links(first, links, parent);
    this.open({
      block: block2,
      into: block2.children,
      ast: node ? node.children : parent.ast,
      node,
      span,
      openerStart,
      openerEnd,
      statements: 0
    });
  }
  open(frame) {
    this.frames.push(frame);
    this.topFrame = frame;
    if (this.frames.length - 1 > this.maxDepth && !this.depthReported) {
      this.depthReported = true;
      const message = depthLimitMessage(this.maxDepth);
      const opener2 = frame.openerStart >= 0 ? { start: frame.openerStart, end: frame.openerEnd } : this.curRange();
      this.st.diagnostics.error(LIMIT_CODES.maxDepth, message, opener2);
    }
  }
  /** `classDef CLASSDEF_ID CLASSDEF_STYLEOPTS`: v12 `addStyleClass`. */
  classDef() {
    const start = this.next();
    this.tested(T.ClassDefId);
    if (this.curKind === T.DefaultClassDefId) this.fail(CLASS_NAME, DEFAULT_HINT);
    if (this.curKind !== T.ClassDefId) this.fail(CLASS_NAME);
    const idTok = this.next();
    const idText = this.raw(idTok);
    this.tested(T.ClassDefStyleOpts);
    if (this.curKind !== T.ClassDefStyleOpts) this.fail(CLASS_STYLES);
    const cssTok = this.next();
    const css = this.raw(cssTok).trim();
    if (this.lean) {
      this.builder.classDef(idText.trim(), css);
      return;
    }
    const [name, at] = _BlockParser.trimmed(idText);
    const nameRange = _BlockParser.rangeIn(this.sourceOf(idTok, idText), at, name.length);
    const { id, n } = this.nextClassDefId(name);
    this.st.symbol(name, "class", nameRange, n === 1 ? "def" : "ref");
    const range = { start: this.starts[start] ?? 0, end: this.ends[cssTok] ?? 0 };
    this.topFrame.ast.push({ id, type: "ClassDef", range, name, nameRange, css });
    this.builder.classDef(name, css);
  }
  /**
   * The ids of a `class` or `style` line (`a, b`), trimmed (D442), with their ranges: one walk
   * of the list with a moving offset.
   */
  targets(j) {
    const text = this.raw(j);
    const source = this.sourceOf(j, text);
    const out = [];
    let at = 0;
    for (const part of text.split(",")) {
      const [name, from] = _BlockParser.trimmed(part);
      if (name !== "")
        out.push({ name, range: _BlockParser.rangeIn(source, at + from, name.length) });
      at += part.length + 1;
    }
    return out;
  }
  /** `class CLASSENTITY_IDS STYLECLASS`: v12 `setCssClass`, on later ids too (D442). */
  classStatement() {
    const start = this.next();
    this.tested(T.ClassEntityIds);
    if (this.curKind !== T.ClassEntityIds) this.fail(IDS);
    const idsTok = this.next();
    this.tested(T.StyleClass);
    if (this.curKind !== T.StyleClass) this.fail(CLASS_NAME);
    const nameTok = this.next();
    const text = this.raw(nameTok);
    const className = text.trim();
    if (this.lean) {
      for (const part of this.raw(idsTok).split(",")) {
        const name = part.trim();
        if (name !== "") this.builder.addClass(name, className);
      }
      return;
    }
    const targets = this.targets(idsTok);
    const range = { start: this.starts[start] ?? 0, end: this.ends[nameTok] ?? 0 };
    const id = this.st.ids.statement("class");
    this.topFrame.ast.push({ id, type: "Class", range, targets, className });
    for (const t of targets) this.st.symbol(t.name, "block", t.range, "ref");
    const source = this.sourceOf(nameTok, text);
    for (const m of text.matchAll(/\S+/g))
      this.st.symbol(m[0], "class", _BlockParser.rangeIn(source, m.index, m[0].length), "ref");
    this.builder.classes(targets, className);
  }
  /** `style STYLE_ENTITY_IDS STYLE_DEFINITION_DATA`: applied after every statement (D443). */
  styleStatement() {
    const start = this.next();
    this.tested(T.StyleEntityIds);
    if (this.curKind !== T.StyleEntityIds) this.fail(IDS);
    const idsTok = this.next();
    this.tested(T.StyleDefinitionData);
    if (this.curKind !== T.StyleDefinitionData) this.fail(STYLES);
    const dataTok = this.next();
    const styles = this.raw(dataTok).trim();
    const targets = this.targets(idsTok);
    if (!this.lean) {
      const range = { start: this.starts[start] ?? 0, end: this.ends[dataTok] ?? 0 };
      const id = this.st.ids.statement("style");
      this.topFrame.ast.push({ id, type: "Style", range, targets, styles });
      for (const t of targets) this.st.symbol(t.name, "block", t.range, "ref");
    }
    this.builder.style(targets, styles);
  }
};

// diagram-block/src/shapes/draw.ts
var CONTAINER = "label-container";
var BLOCK_ARROW = "label-container block-arrow";
var COMPOSITE = "basic cluster composite label-container";
var lineOf = (outline) => ({
  stroke: outline.stroke,
  "stroke-width": outline["stroke-width"]
});
function flat(points) {
  const len = points.length;
  const out = new Array(len * 2);
  for (let i = 0; i < len; i++) {
    const p = points[i];
    out[i * 2] = p.x;
    out[i * 2 + 1] = p.y;
  }
  return out;
}
function barrelOf(o) {
  const rx = o.width / 2;
  const ry = Math.min(o.ry, o.height / 2);
  return { left: -rx, right: rx, top: -o.height / 2 + ry, bottom: o.height / 2 - ry, rx, ry };
}
function emitPolygon(w, o, cls, outline, sketched) {
  if (sketched && o.r && o.r > 0) {
    drawPoly(w, "node", flat(o.points), o.r, { class: cls, ...outline });
    return;
  }
  const attrs = { class: cls, points: flat(o.points), ...outline };
  if (sketched) w.outline("node", "polygon", attrs);
  else w.leaf("polygon", attrs);
}
function emitOutline(w, o, cls, outline, sketched) {
  switch (o.kind) {
    case "rect": {
      const attrs = {
        class: cls,
        x: -o.width / 2,
        y: -o.height / 2,
        width: o.width,
        height: o.height,
        rx: o.rx > 0 ? o.rx : void 0,
        ...outline
      };
      if (sketched) w.outline("node", "rect", attrs);
      else w.leaf("rect", attrs);
      return;
    }
    case "polygon":
      emitPolygon(w, o, cls, outline, sketched);
      return;
    case "ellipse": {
      const attrs = { class: cls, r: o.rx, ...outline };
      if (sketched) w.outline("node", "circle", attrs);
      else w.leaf("circle", attrs);
      return;
    }
    case "cylinder": {
      const attrs = { class: cls, d: cylinderPath(w, barrelOf(o)), ...outline };
      if (sketched) w.outline("node", "path", attrs);
      else w.leaf("path", attrs);
    }
  }
}
function drawCylinder(w, o, outline) {
  if (o.kind !== "cylinder") {
    emitOutline(w, o, CONTAINER, outline, true);
    return;
  }
  const barrel = barrelOf(o);
  w.outline("node", "path", { class: CONTAINER, d: cylinderPath(w, barrel), ...outline });
  w.outline("divider", "path", {
    d: cylinderRim(w, barrel),
    stroke: outline.stroke,
    "stroke-width": outline["stroke-width"],
    fill: "none"
  });
}
function drawShape(w, shape, o, outline, ringGap) {
  if (shape === "composite") {
    emitOutline(w, o, COMPOSITE, outline, false);
    return;
  }
  if (shape === "block-arrow") {
    emitOutline(w, o, BLOCK_ARROW, outline, false);
    return;
  }
  if (shape === "cyl") {
    drawCylinder(w, o, outline);
    return;
  }
  emitOutline(w, o, CONTAINER, outline, true);
  if (shape === "fr-rect" && o.kind === "rect") {
    frameLines(w, o.width, o.height, lineOf(outline));
  } else if (shape === "dbl-circ" && o.kind === "ellipse") {
    ring(w, Math.max(0, o.rx - ringGap), lineOf(outline));
  }
}

// diagram-block/src/render/metrics.ts
var BLOCK_RENDER = {
  /** A thick edge's width (v12's `edge-thickness-thick`, flowchart's `THICK`). */
  thickEdge: 3.5,
  /** A dotted edge's dashes (v12's `edge-pattern-dotted`). */
  dottedEdge: "2",
  /** A composite's `clusterBkg` opacity without a palette (v12 `fade(clusterBkg, 0.5)`). */
  compositeFillOpacity: 0.5,
  /** A composite's `clusterBorder` opacity (v12 `fade(clusterBorder, 0.2)`). */
  compositeStrokeOpacity: 0.2
};

// diagram-block/src/render/edges.ts
var DEFAULT_EDGE_CLASS = "edge-thickness-normal edge-pattern-solid flowchart-link";
var hasMarker = (type) => type === "arrow_point" || type === "arrow_circle" || type === "arrow_cross";
function unit(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  return len > 0 ? { x: dx / len, y: dy / len } : { x: 0, y: 1 };
}
function edgePath(w, e, trimStart, trimEnd, needStart, needEnd) {
  const p = e.points;
  const s = p[0];
  const t = p[p.length - 1];
  if (e.kind === "loop" && p.length === 4) {
    const p1 = p[1];
    const p2 = p[2];
    const u1 = unit(s, p1);
    const u2 = unit(p2, t);
    const d2 = w.path().moveTo(s.x + u1.x * trimStart, s.y + u1.y * trimStart).curveTo(
      p1.x + u1.x * trimStart,
      p1.y + u1.y * trimStart,
      p2.x + u2.x * -trimEnd,
      p2.y + u2.y * -trimEnd,
      t.x + u2.x * -trimEnd,
      t.y + u2.y * -trimEnd
    ).done();
    return {
      d: d2,
      start: needStart ? { x: s.x, y: s.y, dx: -u1.x, dy: -u1.y } : void 0,
      end: needEnd ? { x: t.x, y: t.y, dx: u2.x, dy: u2.y } : void 0
    };
  }
  const dx = t.x - s.x;
  const dy = t.y - s.y;
  const len = Math.hypot(dx, dy);
  const ux = len > 0 ? dx / len : 0;
  const uy = len > 0 ? dy / len : 1;
  const trimTotal = trimStart + trimEnd;
  const k = trimTotal > len ? len / trimTotal : 1;
  const d = w.path().moveTo(s.x + ux * (trimStart * k), s.y + uy * (trimStart * k)).lineTo(t.x + ux * (-trimEnd * k), t.y + uy * (-trimEnd * k)).done();
  return {
    d,
    start: needStart ? { x: s.x, y: s.y, dx: -ux, dy: -uy } : void 0,
    end: needEnd ? { x: t.x, y: t.y, dx: ux, dy: uy } : void 0
  };
}
var edgeClass = (e) => e.thickness === "normal" && e.pattern === "solid" ? DEFAULT_EDGE_CLASS : `edge-thickness-${e.thickness} edge-pattern-${e.pattern} flowchart-link`;
function drawEdge(w, edge, e) {
  const { heads } = edge;
  const needStart = hasMarker(e.arrowTypeStart);
  const needEnd = hasMarker(e.arrowTypeEnd);
  const path = edgePath(
    w,
    e,
    needStart ? markerTrim(e.arrowTypeStart, heads) : 0,
    needEnd ? markerTrim(e.arrowTypeEnd, heads) : 0,
    needStart,
    needEnd
  );
  const dotted = e.pattern === "dotted";
  w.plainEdge({
    class: edgeClass(e),
    "data-id": e.id,
    "data-ast": e.ast,
    d: path.d,
    fill: "none",
    stroke: edge.line,
    "stroke-width": e.thickness === "thick" ? edge.thickWidth : edge.width,
    "stroke-dasharray": dotted ? BLOCK_RENDER.dottedEdge : void 0,
    // Flowchart v13's caps (one family): round, but butt on dotted edges, whose 2 px dashes
    // round caps would close.
    "stroke-linecap": dotted ? "butt" : "round"
  });
  if (path.start) marker(w, e.arrowTypeStart, path.start, edge.head, heads);
  if (path.end) marker(w, e.arrowTypeEnd, path.end, edge.head, heads);
}
function drawEdgeLabel(w, edge, e, label) {
  const at = { x: label.x + label.width / 2, y: label.y + label.height / 2 };
  edgeLabel(w, label.text, at, e.id, {
    fill: edge.labelFill,
    stroke: edge.line,
    text: edge.labelText,
    patch: pxProfile.builder.labelPatch
  });
}

// diagram-block/src/render/paint.ts
function compositePaint(theme2) {
  if (theme2.value("blockCompositeClusterPaint") !== "true") return void 0;
  return {
    fill: theme2.color("clusterBkg"),
    fillOpacity: BLOCK_RENDER.compositeFillOpacity,
    stroke: theme2.outline("clusterBorder"),
    strokeOpacity: theme2.gradient() ? void 0 : BLOCK_RENDER.compositeStrokeOpacity
  };
}
function paints(theme2, model, warn, usage) {
  const font = theme2.font();
  const fontSize = theme2.length("fontSize");
  const node = {
    fill: theme2.color("mainBkg"),
    stroke: theme2.outline("nodeBorder"),
    strokeWidth: theme2.length("strokeWidth"),
    text: theme2.color("nodeTextColor"),
    shadow: theme2.value("dropShadow") === "none" ? void 0 : theme2.filter("dropShadow"),
    ringGap: usage.hasDoubleCircle ? theme2.number("doubleCircleGap") : 0
  };
  const edge = usage.hasEdges ? {
    line: theme2.color("lineColor"),
    width: node.strokeWidth,
    thickWidth: BLOCK_RENDER.thickEdge,
    head: { fill: theme2.color("arrowheadColor") },
    heads: arrowheads(theme2),
    labelFill: usage.hasEdgeLabel ? theme2.color("blockEdgeLabelBackground") : void 0,
    labelText: usage.hasEdgeLabel ? { fill: theme2.color("blockEdgeLabelColor") } : void 0
  } : void 0;
  const slot = usage.hasComposite ? paletteSlots(theme2, "slot") : void 0;
  const composite = usage.hasComposite && slot?.(0) === void 0 ? compositePaint(theme2) : void 0;
  const defaultOutline = {
    fill: node.fill,
    stroke: node.stroke,
    "stroke-width": node.strokeWidth,
    filter: node.shadow
  };
  const compositeOutline = composite ? {
    fill: composite.fill,
    "fill-opacity": composite.fillOpacity,
    stroke: composite.stroke,
    "stroke-opacity": composite.strokeOpacity,
    "stroke-width": node.strokeWidth,
    filter: node.shadow
  } : void 0;
  const defaultLabel = { fill: node.text };
  const styleOf = blockStyles(model, warn);
  return {
    font,
    fontSize,
    node,
    edge,
    defaultOutline,
    compositeOutline,
    defaultLabel,
    slotOf: (order) => order === void 0 || !slot ? void 0 : slot(order),
    composite,
    styleOf
  };
}

// diagram-block/src/render/render.ts
var DEFAULT_NODE_CLASS = "node default flowchart-label";
function scanUsage(layout) {
  let hasComposite = false;
  let hasDoubleCircle = false;
  for (const b of layout.blocks) {
    if (b.shape === "composite") hasComposite = true;
    else if (b.shape === "dbl-circ") hasDoubleCircle = true;
  }
  let hasEdgeLabel = false;
  for (const e of layout.edges) {
    if (e.label) {
      hasEdgeLabel = true;
      break;
    }
  }
  return { hasComposite, hasDoubleCircle, hasEdges: layout.edges.length > 0, hasEdgeLabel };
}
function renderBlock(model, layout, ctx, w) {
  const usage = scanUsage(layout);
  const paint = paints(ctx.theme, model, ctx.warn, usage);
  const scene = { w, ctx, layout, paint };
  const byId = modelBlocks(model);
  openRoot(scene);
  w.open("g", { class: "block" });
  for (const b of layout.blocks) {
    const block2 = byId.get(b.id);
    if (block2) drawNode(scene, b, block2);
  }
  if (paint.edge) {
    for (const e of layout.edges) drawEdge(w, paint.edge, e);
    if (usage.hasEdgeLabel) {
      for (const e of layout.edges) if (e.label) drawEdgeLabel(w, paint.edge, e, e.label);
    }
  }
  w.close();
  w.close();
}
function modelBlocks(model) {
  const out = /* @__PURE__ */ new Map();
  const stack = [];
  for (const b of model.blocks) {
    if (!out.has(b.id)) out.set(b.id, b);
    if (b.children.length > 0) stack.push(b);
  }
  while (stack.length > 0) {
    const parent = stack.pop();
    for (const c of parent.children) {
      if (!out.has(c.id)) out.set(c.id, c);
      if (c.children.length > 0) stack.push(c);
    }
  }
  return out;
}
function openRoot({ w, ctx, layout, paint }) {
  openSvgRoot(w, ctx, {
    name: "block",
    viewBox: layout.bounds,
    maxWidth: ctx.config.block?.useMaxWidth !== false,
    attrs: {
      "font-family": paint.font,
      "font-size": paint.fontSize
    }
  });
}
function nodeClass(block2) {
  if (block2.classes.length === 0) return DEFAULT_NODE_CLASS;
  let out = "node";
  let any = false;
  for (const entry of block2.classes)
    for (const name of entry.split(/\s+/)) {
      const c = name.replace(/[^\w-]/g, "");
      if (c) {
        out += " " + c;
        any = true;
      }
    }
  return out + (any ? "" : " default") + " flowchart-label";
}
function isEmptyAttrs(attrs) {
  for (const _ in attrs) return false;
  return true;
}
function basePaint(paint, shape, slot, composite) {
  if (slot) return { fill: slot.fill ?? paint.node.fill, stroke: slot.stroke };
  if (composite && paint.composite) {
    const { fill, fillOpacity, stroke, strokeOpacity } = paint.composite;
    return {
      fill,
      "fill-opacity": shape?.fill === void 0 ? fillOpacity : void 0,
      stroke,
      "stroke-opacity": shape?.stroke === void 0 ? strokeOpacity : void 0
    };
  }
  return { fill: paint.node.fill, stroke: paint.node.stroke };
}
function outlinePaint(paint, style, slot, composite) {
  if (!style && !slot) {
    return composite ? paint.compositeOutline ?? paint.defaultOutline : paint.defaultOutline;
  }
  return {
    ...basePaint(paint, style?.shape, slot, composite),
    "stroke-width": paint.node.strokeWidth,
    filter: paint.node.shadow,
    ...style?.shape
  };
}
function drawNode({ w, ctx, paint }, b, block2) {
  const { shape, outline } = b;
  if (shape === "space" || !outline) return;
  const style = paint.styleOf(block2);
  const composite = shape === "composite";
  const slot = composite ? paint.slotOf(b.colorIndex) : void 0;
  w.open("g", {
    class: nodeClass(block2),
    "data-id": b.id,
    "data-ast": b.ast,
    "data-color-id": slot?.id,
    transform: translate(b.centre.x, b.centre.y)
  });
  const outlineAttrs = outlinePaint(paint, style, slot, composite);
  drawShape(w, shape, outline, outlineAttrs, paint.node.ringGap);
  if (b.label) {
    const fill = style?.shape.fill;
    const labelAttrs = !style || fill === void 0 && isEmptyAttrs(style.text) ? paint.defaultLabel : { fill: fill && ctx.theme.ink(fill) || paint.node.text, ...style.text };
    drawLabel(w, b.label, b, labelAttrs);
  }
  w.close();
}
function drawLabel(w, label, b, attrs) {
  w.open("g", { class: "label", "data-id": b.id });
  w.label(
    label.text,
    label.x + label.width / 2 - b.centre.x,
    label.y + label.height / 2 - b.centre.y,
    attrs
  );
  w.close();
}

// diagram-block/src/theme/generated/variables.ts
function table(text) {
  const rows = text.split(" ");
  const out = {};
  for (let i = 0; i < rows.length; i += 4) {
    const alias = rows[i + 1];
    const kind = rows[i + 2];
    const nested = rows[i + 3];
    out[rows[i]] = nested === "-" ? { alias, kind } : { alias, kind, nested };
  }
  return out;
}
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("blockCompositeClusterPaint bcp flag - blockEdgeLabelBackground beb color - blockEdgeLabelColor bel color -");

// diagram-block/src/theme/table.ts
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      // An edge label's tag (#1349, D713, D715): filled with the shared edgeLabelBackground unless
      // block sets its own, inked with textColor where it reads there, else black or white.
      blockEdgeLabelBackground: "edgeLabelBackground",
      blockEdgeLabelColor: "contrast(blockEdgeLabelBackground, textColor, contrast(blockEdgeLabelBackground, #000000, #ffffff))"
    }
  },
  families: {
    // v12 classic: block's `.node .cluster` rule paints a composite with the cluster colours
    // (#771).
    classic: { tokens: { blockCompositeClusterPaint: true } },
    // v12 `look: neo` (the redux and neo themes): the neo rule's leaf paint wins on composites.
    redux: { tokens: { blockCompositeClusterPaint: false } },
    indigo: { fallback: "redux" },
    neo: { fallback: "redux" }
  }
};

// diagram-block/src/plugin.ts
var ignore = () => void 0;
var DETECTOR = /^\s*block(-beta)?/;
function parse(text, ctx) {
  return parseBlock(text, {
    preprocessed: ctx.preprocessed,
    lean: ctx.lean,
    astIds: ctx.astIds,
    ...ctx.limits ? {
      maxNodes: ctx.limits.maxNodes,
      maxEdges: ctx.limits.maxEdges,
      maxDepth: ctx.limits.maxDepth
    } : {}
  });
}
var block = {
  id: "block",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: blockConfigDefaults,
  theme,
  detector: (text) => DETECTOR.test(text),
  parse,
  labels: blockLabels,
  // Text draws its own grid and ignores `block.padding` with no warning (D449): laid out in
  // cells, the px layout (which `postLayout` hooks still see) does not warn about it.
  layout: (model, ctx) => layoutBlock(model, ctx.units.id === "cell" ? { ...ctx, warn: ignore } : ctx),
  render: (model, layout, ctx, w) => renderBlock(model, layout, ctx, w)
};
export {
  block,
  block as default
};
