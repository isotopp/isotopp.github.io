import {
  nodePaint,
  plainLine
} from "./chunk-MKWH6XIO.mjs";
import {
  arrowheads,
  marker,
  markerTrim,
  pointTrim
} from "./chunk-XJRIPFE5.mjs";
import {
  FOLDED_TYPE_SIZE,
  drawFolded,
  drawFramed,
  embedTextSize,
  foldedCells,
  foldedSize,
  foldedTypeText,
  framedSize,
  titleStrip
} from "./chunk-54ZDXZOO.mjs";
import {
  cloudOutline,
  outlineBox,
  outlinePoints
} from "./chunk-5EXTERZR.mjs";
import {
  SHAPE_GROUPS
} from "./chunk-OHM2SQQE.mjs";
import {
  circle,
  collapsedGroup,
  cylinder,
  diamond,
  doubleCircle,
  drawCylinder,
  framedRect,
  hexagon,
  leanLeft,
  leanRight,
  linedDocument,
  odd,
  rect,
  rhombusInset,
  rhombusPoints,
  rounded,
  stadium,
  trapezoidBottom,
  trapezoidTop,
  waveInset
} from "./chunk-CH77GAVX.mjs";
import {
  CORNER,
  NONE,
  WAVE,
  box,
  bulge,
  capInset,
  centred,
  circleOutline,
  cylinderSize,
  drawCircle,
  drawRect,
  ellipsePolygon,
  fixed,
  flat,
  grown,
  lines,
  outlineInset,
  personFigure,
  personSize,
  poly,
  polygonInset,
  queuePath,
  queueRim,
  queueRx,
  roundInset,
  roundSpan,
  roundedRectPolygon,
  themePads,
  towardCentre,
  wave,
  waveDip
} from "./chunk-5AISEJT7.mjs";
import {
  LEAD,
  curveResolver,
  curveRouting,
  drawEdgeRoute
} from "./chunk-AFUJHNO5.mjs";
import {
  groupTitlePositions
} from "./chunk-UQF5VCPY.mjs";
import {
  graphSpacing,
  groupPadding,
  labelledEdge,
  sideways
} from "./chunk-NFL4NRHO.mjs";
import {
  layoutNode,
  withConfigPins
} from "./chunk-4DQTWDP5.mjs";
import {
  copyPlacement
} from "./chunk-BFAHZFWG.mjs";
import {
  edgeLabel,
  textStyle
} from "./chunk-ZC4EEVUX.mjs";
import {
  ANIMATED_DASH,
  animateEdge,
  checkImageUrl,
  checkLinkTarget,
  checkStyle,
  checkUrl,
  clickCursor,
  cls,
  layoutLabel,
  openSvgRoot,
  paletteSlots,
  placeTitle,
  readLabel,
  styleCache,
  textElement,
  titledViewBox
} from "./chunk-VWTZUDWZ.mjs";
import {
  fromPx,
  layered,
  pxProfile,
  styleScope,
  translate,
  writeFragment
} from "./chunk-MY6BSTRB.mjs";

// diagram-flowchart/src/render/curve.ts
var FLOWCHART_CURVE = "rounded";
function configCurve(model, config) {
  return (model.swimlane ? config.swimlane?.curve : void 0) ?? config.flowchart?.curve;
}

// diagram-flowchart/src/render/assets.ts
var IMG = 80;
var ICON = 48;
var GAP = 6;
var FRAME_GAP = 8;
var ROUNDED = 5;
var asset = (v, fallback) => v !== void 0 && v > 0 && v <= 4e3 ? v : fallback;
function frameSize(v, pad) {
  const size = asset(v.assetHeight, v.img ? IMG : ICON);
  if (!framed(v)) return size;
  return (v.form === "circle" ? size * Math.SQRT2 : size) + pad / 2;
}
var framed = (v) => !v.img && (v.form === "circle" || v.form === "square" || v.form === "rounded");
function assetSize(v, tw, th, pad) {
  const aw = asset(v.assetWidth, v.img ? IMG : ICON);
  const ah = frameSize(v, pad);
  const gap = framed(v) ? FRAME_GAP : GAP;
  const top = v.pos === "t";
  return {
    w: Math.max(aw, framed(v) ? ah : 0, tw + 8),
    h: ah + (th > 0 ? th + gap : 0),
    dy: th > 0 ? (top ? -1 : 1) * (ah + gap) / 2 : 0
  };
}
function assetTop(view, size) {
  if (view.label.height === 0) return -size / 2;
  return view.vertex?.pos === "t" ? view.h / 2 - size : -view.h / 2;
}
function drawImage(w, view, url, securityLevel, warn) {
  const v = view.vertex;
  const href = checkImageUrl(url, { securityLevel, warn });
  const aw = asset(v.assetWidth, IMG);
  const ah = asset(v.assetHeight, IMG);
  if (!href) return;
  w.leaf("image", {
    href,
    x: -aw / 2,
    y: assetTop(view, ah),
    width: aw,
    height: ah,
    preserveAspectRatio: v.constraint === "on" ? "xMidYMid meet" : "none"
  });
}
function drawIcon(w, view, a, paint, ctx, pad) {
  const v = view.vertex;
  const size = asset(v.assetHeight, ICON);
  const box2 = frameSize(v, pad);
  const top = assetTop(view, box2);
  const found = ctx.icon?.(v.icon, size, { paint, pending: true });
  if (found === null || found === void 0) iconMissed(ctx, found);
  const glyph = found === "pending" ? void 0 : found;
  const f = glyph ? { ...a, stroke: a.fill } : a;
  if (v.form === "circle") w.outline("node", "circle", { cy: top + box2 / 2, r: box2 / 2, ...f });
  else if (framed(v)) {
    w.outline("node", "rect", {
      x: -box2 / 2,
      y: top,
      width: box2,
      height: box2,
      rx: v.form === "rounded" ? ROUNDED : void 0,
      ...f
    });
  }
  if (!glyph) return;
  w.open("g", { transform: translate(-size / 2, top + (box2 - size) / 2) });
  writeFragment(w, glyph);
  w.close();
}
function labelBand(view, top, bottom) {
  if (view.label.height === 0) return void 0;
  return view.vertex?.pos === "t" ? [-view.h / 2, top] : [bottom, view.h / 2];
}
function iconInset(view, side, t, pad) {
  const v = view.vertex;
  if (!framed(v)) return 0;
  const box2 = frameSize(v, pad);
  const r = box2 / 2;
  const cy = assetTop(view, box2) + r;
  const half = view.h / 2;
  const band = labelBand(view, cy - r, cy + r);
  const chord = (d) => {
    if (Math.abs(d) > r) return void 0;
    return v.form === "circle" ? Math.sqrt(r * r - d * d) : r;
  };
  if (side & 1) {
    const c2 = chord(t - cy);
    const inBand = band !== void 0 && t >= band[0] && t <= band[1];
    return c2 === void 0 || inBand ? 0 : view.w / 2 - c2;
  }
  const c = chord(t);
  const ys = [...c === void 0 ? [] : [cy - c, cy + c], ...band ?? []];
  if (ys.length === 0) return 0;
  return side === 0 ? Math.min(...ys) + half : half - Math.max(...ys);
}
function iconMissed(ctx, found) {
  const warn = ctx.inline?.warn ?? ((x) => ctx.warn(x));
  if (!ctx.icon) {
    warn({
      code: "ICON_NOT_RENDERED",
      message: "Icons are not rendered without an icons extension: icon shapes draw their frame alone, or nothing without a form."
    });
  } else if (found === void 0) {
    warn({
      code: "ICON_NOT_RENDERED",
      message: "Icons not rendered: no icons extension has a glyph for an icon shape, which draws its frame alone, or nothing without a form."
    });
  }
  warn({
    code: "ICON_UNAVAILABLE",
    message: "ICON_UNAVAILABLE is deprecated and goes in the next alpha: read ICON_NOT_RENDERED."
  });
}

// diagram-flowchart/src/render/step.ts
var STEP_DURATION_DEFAULT = 1;
var STEP_HIGHLIGHT_WIDTH = 4;
var STEP_HIGHLIGHT_OPACITY = 0.6;
var STEP_DOT_RADIUS = 4;
var STEP_BADGE_RADIUS = 9;
var STEP_BADGE_FONT_SIZE = 11;
var STEP_BADGE_TEXT_PAD = 2.5;
var STEP_BADGE_PILL_PAD = 4;
var STEP_BADGE_GAP = 2;
var STEP_BADGE_OFFSETS = [14, 24, 34, 44];
var STEP_ARROWHEAD_LENGTH = 12;
var STEP_ARROWHEAD_HALF_WIDTH = 6;
var STEP_TANGENT_STEP = 0.01;
var STEP_BADGE_FRACTIONS = [0.25, 0.35, 0.15, 0.65, 0.75, 0.5, 0.85, 0.1, 0.9];
var RE_SEG = /[MLCQAZ][^MLCQAZ]*/g;
var RE_NUM = /-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/g;
function stepCountOf(model) {
  let max = 0;
  for (const e of model.edges) {
    if (typeof e.step === "number" && Number.isSafeInteger(e.step) && e.step > max) max = e.step;
  }
  return max;
}
function stepDurationOf(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : STEP_DURATION_DEFAULT;
}
function stepTiming(step, count, stepDuration) {
  const n = Math.max(count, step);
  const rawDur = n * stepDuration;
  const dur = Number.isFinite(rawDur) && rawDur > 0 ? rawDur : n;
  if (n === 1) return { dur };
  const t0 = (step - 1) / n;
  const t1 = step / n;
  if (step === 1) {
    return {
      dur,
      motion: { keyPoints: [0, 1, 1], keyTimes: [0, t1, 1] },
      opacity: { values: [1, 0], keyTimes: [0, t1] }
    };
  }
  if (step === n) {
    return {
      dur,
      motion: { keyPoints: [0, 0, 1], keyTimes: [0, t0, 1] },
      opacity: { values: [0, 1], keyTimes: [0, t0] }
    };
  }
  return {
    dur,
    motion: { keyPoints: [0, 0, 1, 1], keyTimes: [0, t0, t1, 1] },
    opacity: { values: [0, 1, 0], keyTimes: [0, t0, t1] }
  };
}
function relativePath(w, d) {
  const raw = d.match(RE_SEG) ?? [];
  let x0 = 0;
  let y0 = 0;
  const p = w.path();
  for (let i = 0; i < raw.length; i++) {
    const seg = raw[i];
    const cmd = seg[0];
    const n = (seg.slice(1).match(RE_NUM) ?? []).map(Number);
    if (i === 0 && n.length >= 2) {
      x0 = n[0];
      y0 = n[1];
    }
    if (cmd === "M") p.moveTo(n[0] - x0, n[1] - y0);
    else if (cmd === "L") p.lineTo(n[0] - x0, n[1] - y0);
    else if (cmd === "C")
      p.curveTo(n[0] - x0, n[1] - y0, n[2] - x0, n[3] - y0, n[4] - x0, n[5] - y0);
    else if (cmd === "Q") p.quadTo(n[0] - x0, n[1] - y0, n[2] - x0, n[3] - y0);
    else if (cmd === "A")
      p.arcTo(n[0], n[1], n[2], n[3] !== 0, n[4] !== 0, n[5] - x0, n[6] - y0);
    else if (cmd === "Z") p.close();
  }
  return { x0, y0, path: p.done() };
}
function parseOpacity(value) {
  if (typeof value === "number")
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : void 0;
  if (typeof value !== "string") return void 0;
  const s = value.trim();
  const n = s.endsWith("%") ? Number(s.slice(0, -1)) / 100 : Number(s);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : void 0;
}
function drawStepMarks(w, { step, count, stepDuration, d, color, scope, opacity, strokeOpacity }) {
  const rel = relativePath(w, d);
  const timing = stepTiming(step, count, stepDuration);
  const op = parseOpacity(opacity);
  const sop = parseOpacity(strokeOpacity);
  const groupOpacity = op === void 0 && sop === void 0 ? void 0 : (op ?? 1) * (sop ?? 1);
  if (groupOpacity !== void 0) w.open("g", { opacity: groupOpacity });
  const opAnim = timing.opacity ? {
    attributeName: "opacity",
    values: timing.opacity.values,
    keyTimes: timing.opacity.keyTimes,
    calcMode: "discrete",
    dur: timing.dur,
    repeatCount: "indefinite"
  } : void 0;
  const highlightAttrs = {
    class: "edge-step-highlight",
    "aria-hidden": "true",
    d,
    fill: "none",
    stroke: color,
    "stroke-width": STEP_HIGHLIGHT_WIDTH,
    "stroke-linecap": "round",
    "stroke-opacity": STEP_HIGHLIGHT_OPACITY,
    opacity: opAnim ? 0 : void 0,
    "pointer-events": "none",
    "data-step": step,
    "data-p": scope
  };
  if (opAnim) {
    w.open("path", highlightAttrs);
    w.leaf("animate", opAnim);
    w.close();
  } else {
    w.leaf("path", highlightAttrs);
  }
  w.open("circle", {
    class: "edge-step-dot",
    "aria-hidden": "true",
    cx: rel.x0,
    cy: rel.y0,
    r: STEP_DOT_RADIUS,
    fill: color,
    stroke: "none",
    opacity: opAnim ? 0 : void 0,
    "data-step": step,
    "data-p": scope
  });
  w.leaf("animateMotion", {
    path: rel.path,
    ...timing.motion ? { ...timing.motion, calcMode: "linear" } : {},
    dur: timing.dur,
    repeatCount: "indefinite"
  });
  if (opAnim) w.leaf("animate", opAnim);
  w.close();
  if (groupOpacity !== void 0) w.close();
}
function pointAlong(pts, fraction) {
  if (pts.length === 0) return void 0;
  if (pts.length === 1) return pts[0];
  const lens = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    lens.push(len);
    total += len;
  }
  let rem = total * fraction;
  for (let i = 0; i < lens.length; i++) {
    const len = lens[i];
    if (rem <= len && len > 0) {
      const ratio = rem / len;
      const a = pts[i];
      const b = pts[i + 1];
      return { x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio };
    }
    rem -= len;
  }
  return pts[pts.length - 1];
}
function roomAround(point, halfWidth, obstacles) {
  let best = Number.POSITIVE_INFINITY;
  for (const o of obstacles) {
    const dx = Math.abs(point.x - o.x) - o.halfWidth - halfWidth;
    const dy = Math.abs(point.y - o.y) - o.halfHeight - STEP_BADGE_RADIUS;
    const dist = dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
    if (dist < best) best = dist;
  }
  return best;
}
function besidePath(pts, fraction, offset) {
  const pt = pointAlong(pts, fraction);
  const before = pointAlong(pts, Math.max(fraction - STEP_TANGENT_STEP, 0));
  const after = pointAlong(pts, Math.min(fraction + STEP_TANGENT_STEP, 1));
  if (!pt || !before || !after) return [];
  const len = Math.hypot(after.x - before.x, after.y - before.y);
  if (len === 0) return [];
  const nx = -(after.y - before.y) / len;
  const ny = (after.x - before.x) / len;
  return [
    { x: pt.x + nx * offset, y: pt.y + ny * offset },
    { x: pt.x - nx * offset, y: pt.y - ny * offset }
  ];
}
function chooseBadgePosition(pts, halfWidth, obstacles) {
  const candidates = [
    ...STEP_BADGE_FRACTIONS.map((f) => pointAlong(pts, f)),
    ...STEP_BADGE_OFFSETS.flatMap(
      (off) => STEP_BADGE_FRACTIONS.flatMap((f) => besidePath(pts, f, off))
    )
  ];
  let best;
  let bestRoom = Number.NEGATIVE_INFINITY;
  for (const pt of candidates) {
    if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
    const room = roomAround(pt, halfWidth, obstacles);
    if (room >= STEP_BADGE_GAP) return pt;
    if (room > bestRoom) {
      best = pt;
      bestRoom = room;
    }
  }
  return bestRoom >= 0 ? best : void 0;
}
function headObstacle(tipX, tipY, dirX, dirY) {
  const half = STEP_ARROWHEAD_LENGTH / 2;
  return {
    x: tipX - dirX * half,
    y: tipY - dirY * half,
    halfWidth: Math.abs(dirX) * half + Math.abs(dirY) * STEP_ARROWHEAD_HALF_WIDTH,
    halfHeight: Math.abs(dirY) * half + Math.abs(dirX) * STEP_ARROWHEAD_HALF_WIDTH
  };
}
function collectObstacles(layout, flow, routes, labelPatch) {
  const out = [];
  for (const view of flow.nodes) {
    const box2 = layout.nodes.get(view.id);
    if (box2) out.push({ x: box2.x, y: box2.y, halfWidth: box2.width / 2, halfHeight: box2.height / 2 });
  }
  for (const e of flow.edges) {
    const at = layout.edges.get(e.id)?.label;
    if (at && e.label.width > 0) {
      out.push({
        x: at.x,
        y: at.y,
        halfWidth: (e.label.width + labelPatch.x) / 2,
        halfHeight: (e.label.height + labelPatch.y) / 2
      });
    }
    const p = routes.get(e.id)?.path;
    if (!p) continue;
    if (e.start !== "none") out.push(headObstacle(p.sx, p.sy, p.sdx, p.sdy));
    if (e.end !== "none") out.push(headObstacle(p.ex, p.ey, p.edx, p.edy));
  }
  return out;
}
function measureStepBadgeHalfWidth(step, font, measurer) {
  if (!font || typeof step !== "number" || !Number.isSafeInteger(step) || step <= 0)
    return void 0;
  const textWidth = measurer.width(String(step), font, 0);
  return textWidth + 2 * STEP_BADGE_TEXT_PAD <= STEP_BADGE_RADIUS * 2 ? STEP_BADGE_RADIUS : Math.ceil(textWidth / 2 + STEP_BADGE_PILL_PAD);
}
function placeStepBadges(layout, flow, routes, defaultLine, theme, labelPatch) {
  const obstacles = collectObstacles(layout, flow, routes, labelPatch);
  const badges = [];
  for (const e of flow.edges) {
    const step = e.edge.step;
    if (step === void 0 || step <= 0) continue;
    const geom = routes.get(e.id);
    if (!geom) continue;
    const halfWidth = e.stepBadgeHalfWidth ?? STEP_BADGE_RADIUS;
    const pos = chooseBadgePosition(geom.points, halfWidth, obstacles);
    if (!pos) continue;
    const ownStroke = e.style.shape.stroke;
    const fill = ownStroke ?? defaultLine;
    const textColor = ownStroke === void 0 ? theme.color("background") : theme.ink(String(ownStroke)) ?? theme.color("nodeTextColor");
    badges.push({ step, x: pos.x, y: pos.y, halfWidth, fill, textColor });
    obstacles.push({
      x: pos.x,
      y: pos.y,
      halfWidth,
      halfHeight: STEP_BADGE_RADIUS
    });
  }
  return badges;
}
function expandViewBoxForBadges(viewBox, badges) {
  if (badges.length === 0) return viewBox;
  const up = (n) => Math.max(1, Math.ceil(n));
  const [vx, vy, vw, vh] = "width" in viewBox ? [viewBox.x ?? 0, viewBox.y ?? 0, up(viewBox.width), up(viewBox.height)] : viewBox;
  let x0 = vx;
  let y0 = vy;
  let x1 = x0 + vw;
  let y1 = y0 + vh;
  for (const b of badges) {
    if (b.x - b.halfWidth < x0) x0 = Math.floor(b.x - b.halfWidth);
    if (b.y - STEP_BADGE_RADIUS < y0) y0 = Math.floor(b.y - STEP_BADGE_RADIUS);
    if (b.x + b.halfWidth > x1) x1 = Math.ceil(b.x + b.halfWidth);
    if (b.y + STEP_BADGE_RADIUS > y1) y1 = Math.ceil(b.y + STEP_BADGE_RADIUS);
  }
  return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)];
}
function drawStepBadges(w, badges) {
  if (badges.length === 0) return;
  w.open("g", { class: "edge-step-badges" });
  for (const b of badges) {
    w.open("g", {
      class: "edge-step-badge",
      transform: translate(b.x, b.y),
      "pointer-events": "none",
      "data-step": b.step
    });
    if (b.halfWidth <= STEP_BADGE_RADIUS) {
      w.leaf("circle", { r: STEP_BADGE_RADIUS, fill: b.fill });
    } else {
      w.leaf("rect", {
        x: -b.halfWidth,
        y: -STEP_BADGE_RADIUS,
        width: b.halfWidth * 2,
        height: STEP_BADGE_RADIUS * 2,
        rx: STEP_BADGE_RADIUS,
        fill: b.fill
      });
    }
    w.open("text", {
      "text-anchor": "middle",
      "dominant-baseline": "central",
      "font-size": STEP_BADGE_FONT_SIZE,
      fill: b.textColor
    });
    w.text(String(b.step));
    w.close();
    w.close();
  }
  w.close();
}
function hasEdgeStep(e) {
  const s = e.edge.step;
  return typeof s === "number" && Number.isSafeInteger(s) && s > 0;
}

// diagram-flowchart/src/render/config-length.ts
var FLOWCHART_CONFIG_IGNORED = "FLOWCHART_CONFIG_IGNORED";
var NUMERIC = /^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?\s*$/i;
var MAX = 1e4;
function configLengths(section, defaults, warn) {
  const read = /* @__PURE__ */ new Map();
  return (key) => {
    if (read.has(key)) return read.get(key);
    const value = section[key];
    const n = typeof value === "string" && NUMERIC.test(value) ? Number(value) : value;
    const taken = typeof n === "number" && n >= 0 && n < MAX ? n : void 0;
    const fallback = defaults[key];
    const px = taken ?? (value !== void 0 && typeof fallback === "number" ? fallback : void 0);
    read.set(key, px);
    if (taken === void 0 && value !== void 0) {
      const path = `flowchart.${key}`;
      warn?.({
        code: FLOWCHART_CONFIG_IGNORED,
        message: `Ignored ${path}: it is not a number from 0 up to 10000; using ${px ?? "the default"}`,
        path
      });
    }
    return px;
  };
}

// diagram-flowchart/src/render/nesting.ts
var DIRS = { TB: "TB", TD: "TB", BT: "BT", LR: "LR", RL: "RL" };
var dirOf = (d) => d ? DIRS[d.toUpperCase()] : void 0;
function nesting(model, rootDir) {
  const subgraphs = /* @__PURE__ */ new Map();
  for (const sg of model.subgraphs) subgraphs.set(sg.id, sg);
  const sgParent = buildSgParent(model, subgraphs);
  const isCollapsed = (id) => subgraphs.get(id)?.metadata?.view === "collapsed";
  const ctx = { subgraphs, sgParent, isCollapsed };
  const collapsedInto = collapsed(model, ctx);
  const parentOf = buildParentOf(model, collapsedInto, ctx);
  const own = (p) => dirOf(subgraphs.get(p)?.dir);
  const depthOf = upward(parentOf, 0, (_p, above) => above + 1);
  const flowDir = upward(parentOf, rootDir, (p, above) => own(p) ?? above);
  return {
    subgraphs,
    sgParent,
    collapsedInto,
    parentOf,
    isCollapsed,
    depthOf,
    flowDir,
    order: paletteOrder(model, sgParent)
  };
}
function buildSgParent(model, subgraphs) {
  const sgParent = /* @__PURE__ */ new Map();
  for (let i = model.subgraphs.length - 1; i >= 0; i--) {
    const sg = model.subgraphs[i];
    for (const id of sg.nodes) {
      if (subgraphs.has(id) && !wouldCreateCycle(id, sg.id, sgParent)) sgParent.set(id, sg.id);
    }
  }
  return sgParent;
}
function buildParentOf(model, collapsedInto, ctx) {
  const parentOf = new Map(ctx.sgParent);
  for (let i = model.subgraphs.length - 1; i >= 0; i--) {
    const sg = model.subgraphs[i];
    if (collapsedInto.has(sg.id) || ctx.isCollapsed(sg.id)) continue;
    for (const id of sg.nodes) {
      if (!ctx.subgraphs.has(id)) parentOf.set(id, sg.id);
    }
  }
  return parentOf;
}
function wouldCreateCycle(child, parent, parents) {
  for (let cur = parent; cur !== void 0; cur = parents.get(cur)) {
    if (cur === child) return true;
  }
  return false;
}
function outerCollapsed(id, ctx) {
  let outer = ctx.isCollapsed(id) ? id : void 0;
  for (let p = ctx.sgParent.get(id); p !== void 0; p = ctx.sgParent.get(p)) {
    if (ctx.isCollapsed(p)) outer = p;
  }
  return outer;
}
function hideMembers(sg, outer, ctx, into) {
  for (const id of sg.nodes) {
    if (id === outer) continue;
    if (ctx.subgraphs.has(id) && ctx.sgParent.get(id) !== sg.id) continue;
    into.set(id, outer);
  }
}
function collapsed(model, ctx) {
  const into = /* @__PURE__ */ new Map();
  for (const sg of model.subgraphs) {
    const outer = outerCollapsed(sg.id, ctx);
    if (outer === void 0) continue;
    if (sg.id !== outer) into.set(sg.id, outer);
    hideMembers(sg, outer, ctx, into);
  }
  return into;
}
function paletteOrder(model, sgParent) {
  const order = /* @__PURE__ */ new Map();
  const childrenOf = /* @__PURE__ */ new Map();
  for (const sg of model.subgraphs) {
    const p = sgParent.get(sg.id);
    if (p === void 0) continue;
    const list = childrenOf.get(p);
    if (list) list.push(sg.id);
    else childrenOf.set(p, [sg.id]);
  }
  const walk = (id) => {
    if (order.has(id)) return;
    order.set(id, order.size);
    for (const c of childrenOf.get(id) ?? []) walk(c);
  };
  for (const sg of model.subgraphs) if (!sgParent.has(sg.id)) walk(sg.id);
  return order;
}
function upward(parents, base, step) {
  if (parents.size === 0) return () => base;
  const memo = /* @__PURE__ */ new Map();
  return (id) => {
    const chain = [];
    let x = id;
    let value = memo.get(x);
    while (value === void 0) {
      const p = parents.get(x);
      if (p === void 0) {
        value = base;
        memo.set(x, value);
        break;
      }
      chain.push(x);
      x = p;
      value = memo.get(x);
    }
    let v = value;
    for (let i = chain.length - 1; i >= 0; i--) {
      const c = chain[i];
      v = step(parents.get(c), v);
      memo.set(c, v);
    }
    return v;
  };
}

// diagram-flowchart/src/generated/config-defaults.ts
var flowchartConfigDefaults = {
  "useMaxWidth": true,
  "theme": "default",
  "titleTopMargin": 25,
  "subGraphTitleMargin": {
    "top": 0,
    "bottom": 0
  },
  "diagramPadding": 8,
  "nodeSpacing": 50,
  "rankSpacing": 50,
  "padding": 15,
  "wrappingWidth": 120,
  "minNodeWidth": 120,
  "stepDuration": 1,
  "stepNumbers": false,
  "inheritDir": false
};

// diagram-flowchart/src/render/embed.ts
function embedSlot(ctx, id) {
  return ctx.embed?.(id) ?? null;
}
function embedSize(slot, tw, th) {
  const { width: w, height: h } = framedSize(slot ?? null, { width: tw, height: th });
  return { w, h, dy: th > 0 ? -h / 2 + titleStrip(th) / 2 : 0 };
}

// shared/src/shapes/extended.ts
function brace(w, x, H, dir, line) {
  const y = H / 2;
  const k = 6 * dir;
  const d = w.path().moveTo(x, -y).quadTo(x + k, -y, x + k, -y + 6).lineTo(x + k, -6).quadTo(x + k, 0, x + 2 * k, 0).quadTo(x + k, 0, x + k, 6).lineTo(x + k, y - 6).quadTo(x + k, y, x, y).done();
  w.outline("node", "path", { d, ...line, fill: "none" });
}
function triSize(tw, th, flip, pad) {
  const h = tw + pad + th;
  const dy = h / 2 - th / 2 - pad / 2;
  return { w: h, h, dy: flip ? -dy : dy };
}
function triInset(flip) {
  return (W, H, side, t) => {
    if (side & 1) {
      const fromApex = Math.min(H, Math.max(0, flip ? H / 2 + t : H / 2 - t));
      return W / 2 * (fromApex / H);
    }
    return side === (flip ? 2 : 0) ? Math.min(H, 2 * H * Math.abs(t) / W) : 0;
  };
}
var STACK_RECT = 5;
var STACK_DOC = 10;
var leftOf = (size, s) => (tw, th, p) => ({ ...size(tw, th, p), dx: -s });
function stackInset(s, drop) {
  return (W, H, side, t) => {
    const sideways2 = (side & 1) === 1;
    const half = (sideways2 ? H : W) / 2;
    const at = Math.min(half, Math.max(-half, t));
    const lo = (i) => sideways2 ? -H / 2 + i * s : -W / 2 + (2 - i) * s;
    const hi = (i) => sideways2 ? H / 2 - (2 - i) * s - drop : W / 2 - i * s;
    const back = side === 0 || side === 1;
    let best = back ? 0 : 2;
    let gap = Infinity;
    for (let k = 0; k < 3; k++) {
      const i = back ? k : 2 - k;
      const g = Math.max(lo(i) - at, at - hi(i), 0);
      if (g < gap) {
        gap = g;
        best = i;
      }
    }
    return back ? best * s : (2 - best) * s;
  };
}
function stackedDocumentBottom(s) {
  return (W, H, _side, t) => {
    const half = (W - 2 * s) / 2;
    const at = Math.min(W / 2, Math.max(-W / 2, t));
    let lowest = -Infinity;
    for (let i = 0; i < 3; i++) {
      const x = at - (1 - i) * s;
      if (Math.abs(x) > half) continue;
      lowest = Math.max(lowest, H / 2 - WAVE.depth - (2 - i) * s + waveDip(x, half));
    }
    return H / 2 - lowest;
  };
}
var linedCylinder = {
  inset: capInset,
  span: (W, H, s) => s ? H - 2 * CORNER - 20 : W * 0.6,
  size: (tw, th, p) => cylinderSize(tw, th, p.cylinder, 8),
  draw: (w, W, H, a, line) => drawCylinder(w, { W, H, extra: 8 }, a, line)
};
var ellipse = {
  inset: roundInset,
  span: roundSpan,
  size: (tw, th, p) => ({ w: tw * 1.3 + 2 * p.node.x, h: th * 1.2 + 2 * p.node.y, dy: 0 }),
  draw: (w, W, H, a) => w.outline("node", "ellipse", { rx: W / 2, ry: H / 2, ...a })
};
var text = {
  bare: true,
  span: flat,
  size: (tw, th) => ({ w: tw + 8, h: th + 8, dy: 0 }),
  draw: (w, W, H) => centred(w, W, H, NONE)
};
var smallCircle = {
  noLabel: true,
  symbol: true,
  outline: circleOutline,
  inset: roundInset,
  span: roundSpan,
  size: /* @__PURE__ */ fixed(14, 14),
  draw: (w, W, _H, a) => drawCircle(w, W / 2, a)
};
var filledCircle = {
  noLabel: true,
  symbol: true,
  outline: circleOutline,
  plain: true,
  solid: true,
  inset: roundInset,
  span: roundSpan,
  size: /* @__PURE__ */ fixed(14, 14),
  // The outline's stroke (the gradient under neo, D182), filled with the line colour.
  draw: (w, W, _H, a, line) => drawCircle(w, W / 2, {
    stroke: a.stroke,
    "stroke-width": line["stroke-width"],
    fill: line.stroke,
    filter: a.filter
  })
};
var framedCircle = {
  noLabel: true,
  symbol: true,
  outline: circleOutline,
  plain: true,
  solid: true,
  inset: roundInset,
  span: roundSpan,
  size: /* @__PURE__ */ fixed(18, 18),
  draw: (w, W, _H, a, line) => {
    drawCircle(w, W / 2, a);
    drawCircle(w, W / 2 - 4, { ...line, fill: line.stroke }, "part");
  }
};
var narrow = (W, H, s) => (s ? H : W) - 8;
var fork = {
  noLabel: true,
  symbol: true,
  outline: (W, H) => [[-W / 2, -H / 2, W / 2, -H / 2, W / 2, H / 2, -W / 2, H / 2]],
  plain: true,
  solid: true,
  span: narrow,
  // v12 forkJoin is 70 × 10 (D604); a diagram that flows sideways swaps the two.
  size: /* @__PURE__ */ fixed(70, 10),
  // v12 forkJoin: filled plain, stroked like the outline.
  draw: (w, W, H, a, line) => centred(w, W, H, { ...line, stroke: a.stroke, fill: line.stroke, filter: a.filter }, 2)
};
var hourglassPoints = (W, H) => [
  -W / 2,
  -H / 2,
  W / 2,
  -H / 2,
  -W / 2,
  H / 2,
  W / 2,
  H / 2
];
var hourglass = {
  noLabel: true,
  symbol: true,
  points: hourglassPoints,
  inset: /* @__PURE__ */ polygonInset(hourglassPoints),
  span: narrow,
  size: /* @__PURE__ */ fixed(32, 40),
  draw: (w, W, H, a) => poly(w, hourglassPoints(W, H), a)
};
var boltPoints = (W, H) => [
  W * 0.15,
  -H / 2,
  -W / 2,
  H * 0.08,
  -W * 0.05,
  H * 0.08,
  -W * 0.15,
  H / 2,
  W / 2,
  -H * 0.08,
  W * 0.05,
  -H * 0.08
];
var bolt = {
  noLabel: true,
  symbol: true,
  points: boltPoints,
  size: /* @__PURE__ */ fixed(36, 56),
  inset: /* @__PURE__ */ polygonInset(boltPoints),
  span: roundSpan,
  draw: (w, W, H, a) => poly(w, boltPoints(W, H), a)
};
var crossedCircle = {
  noLabel: true,
  symbol: true,
  outline: circleOutline,
  inset: roundInset,
  span: roundSpan,
  size: /* @__PURE__ */ fixed(44, 44),
  draw: (w, W, _H, a, line) => {
    const k = W / 2 * Math.SQRT1_2;
    drawCircle(w, W / 2, a);
    lines(w, [-k, -k, k, k, k, -k, -k, k], line);
  }
};
var choice = {
  noLabel: true,
  symbol: true,
  inset: rhombusInset,
  span: roundSpan,
  size: /* @__PURE__ */ fixed(28, 28),
  points: rhombusPoints,
  draw: (w, W, H, a) => poly(w, rhombusPoints(W, H), a)
};
var anchor = {
  noLabel: true,
  symbol: true,
  bare: true,
  size: /* @__PURE__ */ fixed(2, 2),
  draw: () => void 0
};
var notchedRect = {
  size: box,
  span: flat,
  draw: (w, W, H, a) => {
    const x = W / 2;
    const y = H / 2;
    poly(w, [-x + 10, -y, x, -y, x, y, -x, y, -x, -y + 10], a);
  }
};
var notchedPentagon = {
  span: flat,
  size: box,
  draw: (w, W, H, a) => {
    const x = W / 2;
    const y = H / 2;
    poly(w, [-x + 10, -y, x - 10, -y, x, -y + 10, x, y, -x, y, -x, -y + 10], a);
  }
};
var linedRect = {
  plain: true,
  span: flat,
  size: /* @__PURE__ */ grown(8, 0),
  draw: (w, W, H, a, line) => {
    centred(w, W, H, a);
    lines(w, [-W / 2 + 8, -H / 2, -W / 2 + 8, H / 2], line);
  }
};
var dividedRect = {
  plain: true,
  span: flat,
  size: /* @__PURE__ */ grown(0, 8, 4),
  draw: (w, W, H, a, line) => {
    centred(w, W, H, a);
    lines(w, [-W / 2, -H / 2 + 8, W / 2, -H / 2 + 8], line);
  }
};
var windowPane = {
  span: flat,
  size: /* @__PURE__ */ grown(8, 8, 4),
  draw: (w, W, H, a, line) => {
    centred(w, W, H, a);
    lines(w, [-W / 2 + 8, -H / 2, -W / 2 + 8, H / 2, -W / 2, -H / 2 + 8, W / 2, -H / 2 + 8], line);
  }
};
var taggedRect = {
  size: box,
  span: flat,
  draw: (w, W, H, a, line) => {
    centred(w, W, H, a);
    lines(w, [W / 2 - 12, H / 2, W / 2, H / 2 - 12], line);
  }
};
var stackedRect = {
  inset: /* @__PURE__ */ stackInset(STACK_RECT, 0),
  span: (W, H, s) => (s ? H : W) - 2 * CORNER - 2 * STACK_RECT,
  size: /* @__PURE__ */ leftOf(grown(2 * STACK_RECT, 2 * STACK_RECT, STACK_RECT), STACK_RECT),
  draw: (w, W, H, a) => {
    const s = STACK_RECT;
    for (let i = 0; i < 3; i++)
      drawRect(
        w,
        {
          x: -W / 2 + (2 - i) * s,
          y: -H / 2 + i * s,
          width: W - 2 * s,
          height: H - 2 * s,
          rx: void 0
        },
        a
      );
  }
};
var triangle = {
  inset: /* @__PURE__ */ triInset(false),
  span: flat,
  size: (tw, th, p) => triSize(tw, th, false, p.pad),
  draw: (w, W, H, a) => poly(w, [0, -H / 2, W / 2, H / 2, -W / 2, H / 2], a)
};
var flippedTriangle = {
  inset: /* @__PURE__ */ triInset(true),
  span: flat,
  size: (tw, th, p) => triSize(tw, th, true, p.pad),
  draw: (w, W, H, a) => poly(w, [-W / 2, -H / 2, W / 2, -H / 2, 0, H / 2], a)
};
var slopedRect = {
  // The top falls 10 from left to right: 5 inside the box at the middle.
  inset: (W, _H, side, t) => side ? 0 : 5 - 10 * Math.max(-W / 2, Math.min(W / 2, t)) / W,
  span: flat,
  size: /* @__PURE__ */ grown(0, 10, 5),
  draw: (w, W, H, a) => poly(w, [-W / 2, -H / 2 + 10, W / 2, -H / 2, W / 2, H / 2, -W / 2, H / 2], a)
};
var delay = {
  // The right end is a half circle of radius H / 2.
  inset: (W, H, side, t) => {
    const r = H / 2;
    if (side === 3) return 0;
    return side === 1 ? bulge(t, r, r) : bulge(Math.max(0, t - W / 2 + r), r, r);
  },
  span: flat,
  size: /* @__PURE__ */ grown(0, 0, 0, 0.25),
  draw: (w, W, H, a) => {
    const r = H / 2;
    const d = w.path().moveTo(-W / 2, -r).lineTo(W / 2 - r, -r).arcTo(r, r, 0, false, true, W / 2 - r, r).lineTo(-W / 2, r).close().done();
    w.outline("node", "path", { d, ...a });
  }
};
var horizontalCylinder = {
  // The caps, left and right, are half ellipses `queueRx` deep.
  inset: (W, H, side, t) => {
    const rx = queueRx(H);
    return side & 1 ? bulge(t, H / 2, rx) : bulge(Math.max(0, Math.abs(t) - W / 2 + rx), rx, H / 2);
  },
  span: (W, H, s) => s ? H * 0.6 : W - 2 * CORNER,
  size: (tw, th, p) => {
    const h = th + 2 * p.node.y;
    return { w: tw + 2 * p.node.x + 2 * queueRx(h), h, dy: 0 };
  },
  draw: (w, W, H, a, line) => {
    const ry = H / 2;
    const rx = queueRx(H);
    const barrel = { left: -W / 2 + rx, right: W / 2 - rx, top: -ry, bottom: ry, rx, ry };
    w.outline("node", "path", { d: queuePath(w, barrel), ...a });
    w.outline("divider", "path", { d: queueRim(w, barrel), ...line, fill: "none" });
  }
};
var curvedTrapezoid = {
  // A point on the left, `k` deep, and a half ellipse `k` deep on the right.
  inset: (W, H, side, t) => {
    const k = H * 0.3;
    const x = W / 2;
    const y = H / 2;
    if (side & 1) return side === 1 ? bulge(t, y, k) : k * Math.min(1, Math.abs(t) / y);
    return t < k - x ? Math.min(y, y * (k - x - t) / k) : bulge(Math.max(0, t - x + k), k, y);
  },
  span: flat,
  size: /* @__PURE__ */ grown(0, 0, 0, 0.6),
  draw: (w, W, H, a) => {
    const x = W / 2;
    const y = H / 2;
    const k = H * 0.3;
    const d = w.path().moveTo(-x + k, -y).lineTo(x - k, -y).arcTo(k, y, 0, false, true, x - k, y).lineTo(-x + k, y).lineTo(-x, 0).close().done();
    w.outline("node", "path", { d, ...a });
  }
};
var bowRect = {
  size: /* @__PURE__ */ grown(0, 0, 0, 0.4),
  // Both ends are half ellipses `k` deep, bowed out on the left and in on the right.
  inset: (W, H, side, t) => {
    const k = H * 0.2;
    if (side & 1) return side === 1 ? k - bulge(t, H / 2, k) : bulge(t, H / 2, k);
    return bulge(Math.min(0, t + W / 2 - k), k, H / 2);
  },
  span: flat,
  draw: (w, W, H, a) => {
    const x = W / 2;
    const y = H / 2;
    const k = H * 0.2;
    const d = w.path().moveTo(-x + k, -y).lineTo(x, -y).arcTo(k, y, 0, false, false, x, y).lineTo(-x + k, y).arcTo(k, y, 0, false, true, -x + k, -y).close().done();
    w.outline("node", "path", { d, ...a });
  }
};
var doc = {
  inset: waveInset,
  span: flat,
  size: /* @__PURE__ */ grown(0, 10, -5),
  draw: (w, W, H, a) => wave(w, W, H, a)
};
var taggedDocument = {
  inset: waveInset,
  span: flat,
  size: /* @__PURE__ */ grown(0, 10, -5),
  draw: (w, W, H, a, line) => {
    wave(w, W, H, a);
    lines(w, [W / 2 - 12, H / 2 - 14, W / 2, H / 2 - 26], line);
  }
};
var sidesOfDocuments = /* @__PURE__ */ stackInset(STACK_DOC, WAVE.depth);
var bottomOfDocuments = /* @__PURE__ */ stackedDocumentBottom(STACK_DOC);
var stackedDocument = {
  span: (W, H, s) => (s ? H : W) - 2 * CORNER - 2 * STACK_DOC,
  inset: (W, H, side, t, p) => side === 2 ? bottomOfDocuments(W, H, side, t, p) : sidesOfDocuments(W, H, side, t, p),
  size: /* @__PURE__ */ leftOf(
    grown(2 * STACK_DOC, 2 * STACK_DOC + WAVE.depth, STACK_DOC - WAVE.depth / 2),
    STACK_DOC
  ),
  draw: (w, W, H, a) => {
    const s = STACK_DOC;
    for (let i = 0; i < 3; i++) {
      w.open("g", { transform: translate((1 - i) * s, (i - 1) * s) });
      wave(w, W - 2 * s, H - 2 * s, a);
      w.close();
    }
  }
};
var flag = {
  // The waves are 8 inside the box and rise and fall 5 about that, as `waveDip` for a control of 10.
  inset: (W, _H, side, t) => {
    const u = Math.min(1, 2 * Math.abs(t) / W);
    return side & 1 ? 0 : 8 + 20 * u * (1 - u) * (side === 0 === t < 0 ? -1 : 1);
  },
  span: flat,
  size: /* @__PURE__ */ grown(0, 16),
  draw: (w, W, H, a) => {
    const x = W / 2;
    const y = H / 2 - 8;
    const q = W / 4;
    const d = w.path().moveTo(-x, -y).quadTo(-x + q, -y - 10, 0, -y).quadTo(x - q, -y + 10, x, -y).lineTo(x, y).quadTo(x - q, y + 10, 0, y).quadTo(-x + q, y - 10, -x, y).close().done();
    w.outline("node", "path", { d, ...a });
  }
};
var braceLeft = {
  bare: true,
  span: flat,
  size: /* @__PURE__ */ grown(12, 0),
  draw: (w, W, H, _a, line) => {
    centred(w, W, H, NONE);
    brace(w, -W / 2 + 12, H, -1, line);
  }
};
var braceRight = {
  bare: true,
  span: flat,
  size: /* @__PURE__ */ grown(12, 0),
  draw: (w, W, H, _a, line) => {
    centred(w, W, H, NONE);
    brace(w, W / 2 - 12, H, 1, line);
  }
};
var braces = {
  bare: true,
  span: flat,
  size: /* @__PURE__ */ grown(24, 0),
  draw: (w, W, H, _a, line) => {
    centred(w, W, H, NONE);
    brace(w, -W / 2 + 12, H, -1, line);
    brace(w, W / 2 - 12, H, 1, line);
  }
};
var datastore = {
  size: box,
  span: flat,
  draw: (w, W, H, a, line) => {
    centred(w, W, H, { ...a, stroke: "none" });
    lines(w, [-W / 2, -H / 2, W / 2, -H / 2, -W / 2, H / 2, W / 2, H / 2], line);
  }
};
var folderPoints = (W, H) => {
  const x = W / 2;
  const y = H / 2;
  const tab = Math.min(W * 0.4, 48);
  return [-x, -y, -x + tab, -y, -x + tab + 8, -y + 8, x, -y + 8, x, y, -x, y];
};
var folder = {
  inset: /* @__PURE__ */ polygonInset(folderPoints),
  span: flat,
  size: (tw, th, p) => ({ w: Math.max(tw + 2 * p.node.x, 64), h: th + 2 * p.node.y + 8, dy: 4 }),
  draw: (w, W, H, a) => poly(w, folderPoints(W, H), a)
};
var bucket = {
  size: /* @__PURE__ */ grown(20, 10, 3),
  // Rims 5 deep, the sides drawn in by H / 6 from the top rim to the bottom one.
  inset: (W, H, side, t) => {
    if (side & 1) return Math.min(1, Math.max(0, (t + H / 2 - 5) / (H - 10))) * H / 6;
    return bulge(t, side ? W / 2 - H / 6 : W / 2, 5);
  },
  span: (W, H, s) => (s ? H : W - H / 3) - 2 * CORNER,
  draw: (w, W, H, a, line) => {
    const x = W / 2;
    const y = H / 2;
    const t = H / 6;
    const d = w.path().moveTo(-x, -y + 5).arcTo(x, 5, 0, false, true, x, -y + 5).lineTo(x - t, y - 5).arcTo(x - t, 5, 0, false, true, -x + t, y - 5).close().done();
    w.outline("node", "path", { d, ...a });
    const e = w.path().moveTo(-x, -y + 5).arcTo(x, 5, 0, false, false, x, -y + 5).done();
    w.outline("divider", "path", { d: e, ...line, fill: "none" });
  }
};
var windowSize = (band) => (tw, th, p) => ({ w: Math.max(tw + 2 * p.pad, 90), h: th + 2 * p.pad + band, dy: band / 2 });
var terminal = {
  plain: true,
  span: flat,
  size: /* @__PURE__ */ windowSize(20),
  draw: (w, W, H, a, line) => {
    centred(w, W, H, a, 12);
    w.open("text", {
      x: -W / 2 + 12,
      y: -H / 2 + 16,
      ...checkStyle(["font-family:monospace"]).text,
      "font-weight": "bold",
      "font-size": 14,
      fill: line.stroke
    });
    w.text(">_");
    w.close();
  }
};
var browser = {
  plain: true,
  span: flat,
  size: /* @__PURE__ */ windowSize(18),
  draw: (w, W, H, a, line) => {
    const x = -W / 2;
    const y = -H / 2;
    centred(w, W, H, a, 12);
    lines(w, [x, y + 18, -x, y + 18], line);
    for (let i = 0; i < 3; i++)
      drawCircle(w, 2.5, { fill: line.stroke, stroke: "none" }, "mark", x + 12 + i * 9, y + 9);
    w.outline("divider", "rect", {
      x: x + 44,
      y: y + 4,
      width: Math.max(W - 56, 10),
      height: 10,
      rx: 3,
      ...line,
      fill: "none",
      opacity: 0.6
    });
  }
};
var person = {
  // Ends on top spread over the head, ends on the sides along the body and into its top corners.
  inset: (W, H, side, t) => {
    const { r, bodyTop } = personFigure(W, H);
    const k = Math.min(CORNER, bodyTop + CORNER - t);
    if (side & 1) return k > 0 ? CORNER - Math.sqrt(CORNER * CORNER - k * k) : 0;
    if (side) return 0;
    return Math.abs(t) < r ? bulge(t, r, r) : bodyTop + H / 2;
  },
  span: (W, H, s) => {
    const { r, bodyTop } = personFigure(W, H);
    return s ? -2 * bodyTop - CORNER : 1.2 * r;
  },
  size: (tw, th, p) => {
    const w = Math.max(tw + 2 * p.node.x, 56);
    return { w, ...personSize(w, th + 2 * p.node.y) };
  },
  // The head and the body, for an end beside the head or below the body's corners.
  outline: (W, H) => {
    const { r, bodyTop } = personFigure(W, H);
    return [
      ellipsePolygon(0, -H / 2 + r, r, r),
      roundedRectPolygon(-W / 2, bodyTop, W, H / 2 - bodyTop, CORNER)
    ];
  },
  draw: (w, W, H, a) => {
    const { r, bodyTop } = personFigure(W, H);
    drawRect(w, { x: -W / 2, y: bodyTop, width: W, height: H / 2 - bodyTop, rx: CORNER }, a);
    drawCircle(w, r, a, "node", void 0, -H / 2 + r);
  }
};
function bangPoints(W, H) {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const angle = Math.PI * i / 14 - Math.PI / 2;
    const k = i % 2 === 0 ? 1 : 0.82;
    pts.push(Math.cos(angle) * (W / 2) * k, Math.sin(angle) * (H / 2) * k);
  }
  return pts;
}
var bang = {
  size: /* @__PURE__ */ grown(28, 24),
  // Ends stop on the polygon through the spikes' tips, so an arrowhead never reaches into a notch.
  inset: /* @__PURE__ */ polygonInset((W, H) => bangPoints(W, H).filter((_, i) => i % 4 < 2)),
  span: roundSpan,
  outline: (W, H) => [bangPoints(W, H)],
  draw: (w, W, H, a) => poly(w, bangPoints(W, H), a)
};
function placedCloud({ w, h }) {
  const o = cloudOutline(w, h);
  const b = outlineBox(o);
  return { o, b, dx: -(b.x0 + b.x1) / 2, dy: -(b.y0 + b.y1) / 2 };
}
var cloud = {
  size: (tw, th, p) => {
    const frame = { w: tw + p.pad, h: th + p.pad };
    const { b, dx, dy } = placedCloud(frame);
    return { w: b.x1 - b.x0, h: b.y1 - b.y0, dx, dy, frame };
  },
  inset: /* @__PURE__ */ polygonInset((W, H, p) => {
    const { o, dx, dy } = placedCloud(p.frame ?? { w: W, h: H });
    return outlinePoints(o, 16, dx, dy);
  }),
  outline: (W, H, p) => {
    const { o, dx, dy } = placedCloud(p.frame ?? { w: W, h: H });
    return [outlinePoints(o, 64, dx, dy)];
  },
  span: roundSpan,
  draw: (w, W, H, a, _line, p) => {
    const { o, dx, dy } = placedCloud(p.frame ?? { w: W, h: H });
    const d = w.path().moveTo(o.start.x + dx, o.start.y + dy);
    for (const c of o.arcs) d.arcTo(c.rx, c.ry, c.rotation, c.large, c.sweep, c.x + dx, c.y + dy);
    w.outline("node", "path", { d: d.close().done(), ...a });
  }
};

// diagram-flowchart/src/render/shapes.ts
var S = {
  rect,
  rounded,
  stadium,
  "fr-rect": framedRect,
  cyl: cylinder,
  "lin-cyl": linedCylinder,
  circle,
  "dbl-circ": doubleCircle,
  ellipse,
  diam: diamond,
  hex: hexagon,
  odd,
  text,
  "sm-circ": smallCircle,
  "f-circ": filledCircle,
  "fr-circ": framedCircle,
  fork,
  hourglass,
  bolt,
  "cross-circ": crossedCircle,
  choice,
  anchor,
  "lean-r": leanRight,
  "lean-l": leanLeft,
  "trap-b": trapezoidBottom,
  "trap-t": trapezoidTop,
  "notch-rect": notchedRect,
  "notch-pent": notchedPentagon,
  "lin-rect": linedRect,
  "div-rect": dividedRect,
  "win-pane": windowPane,
  "tag-rect": taggedRect,
  "st-rect": stackedRect,
  tri: triangle,
  "flip-tri": flippedTriangle,
  "sl-rect": slopedRect,
  delay,
  "h-cyl": horizontalCylinder,
  "curv-trap": curvedTrapezoid,
  "bow-rect": bowRect,
  doc,
  "tag-doc": taggedDocument,
  "lin-doc": linedDocument,
  docs: stackedDocument,
  flag,
  brace: braceLeft,
  "brace-r": braceRight,
  braces,
  datastore,
  folder,
  bucket,
  console: terminal,
  browser,
  person,
  bang,
  cloud,
  collapsedGroup
};
var BY_NAME = /* @__PURE__ */ new Map(Object.entries(S));
var FALLBACK = rect;
var def = (shape) => BY_NAME.get(shape) ?? FALLBACK;
var shapeSize = (shape, tw, th, p) => def(shape).size(tw, th, p);
var framed2 = (pads, frame) => frame ? { ...pads, frame } : pads;
var drawShape = (d) => def(d.kind).draw(d.w, d.width, d.height, d.attrs, d.lines, framed2(d.pads, d.frame));
function shapeOutline(shape, W, H, p) {
  const d = def(shape);
  if (d.outline) return d.outline(W, H, p);
  return d.points ? [d.points(W, H, p)] : void 0;
}
var shapeInset = (shape, W, H, side, t, p) => {
  const d = def(shape);
  const own = d.inset?.(W, H, side, t, p) ?? 0;
  const half = Math.max(0, d.span?.(W, H, (side & 1) === 1) ?? 0) / 2;
  if (Math.abs(t) <= half) return own;
  const polygons = shapeOutline(shape, W, H, p);
  return polygons ? outlineInset(polygons, W, H, side, t) : own;
};
var isSymbol = (shape) => BY_NAME.get(shape)?.symbol === true;
var shapeSpan = (shape, W, H, sideways2) => Math.max(0, def(shape).span?.(W, H, sideways2) ?? 0);
var usesPlain = (shape) => BY_NAME.get(shape)?.plain === true;
var isSolid = (shape) => BY_NAME.get(shape)?.solid === true;
var shapeHasLabel = (shape) => def(shape).noLabel !== true;
var shapeFilled = (shape) => def(shape).bare !== true;
var CANONICAL = /* @__PURE__ */ new Map([
  ...SHAPE_GROUPS.flatMap((names) => names.map((n) => [n, names[0]])),
  ["square", "rect"],
  ["round", "rounded"]
]);
function canonicalShape(name) {
  if (name === void 0) return "rect";
  return CANONICAL.get(name) ?? (BY_NAME.has(name) ? name : "rect");
}

// diagram-flowchart/src/render/prepare.ts
var SUBGRAPH_TITLES = {
  type: "flowchart",
  bottom: true,
  own: { key: "titlePosition", noun: "subgraph" }
};
function titleMarginTop(ctx, cells) {
  const margin = ctx.config.flowchart?.subGraphTitleMargin;
  const swimlane = typeof ctx.layoutPart === "function";
  if (cells || swimlane || margin === void 0) return 0;
  if (typeof margin !== "object" || margin === null || Array.isArray(margin)) {
    const path = "flowchart.subGraphTitleMargin";
    ctx.warn({
      code: "FLOWCHART_CONFIG_IGNORED",
      message: `Ignored ${path}: it is not an object such as { top: 20 }; using 0`,
      path
    });
    return 0;
  }
  const key = "subGraphTitleMargin.top";
  const top = margin.top;
  return configLengths({ [key]: top }, { [key]: 0 }, (w) => ctx.warn(w))(key) ?? 0;
}
function vertexShape(v) {
  if (v.img) return "img";
  return v.icon ? "icon" : canonicalShape(v.type);
}
function arrows(type, stroke) {
  if (stroke === "invisible" || type === "arrow_open") return ["none", "none"];
  if (type.startsWith("double_")) {
    const single = type.slice("double_".length);
    return [single, single];
  }
  return ["none", type === "arrow_circle" || type === "arrow_cross" ? type : "arrow_point"];
}
function prepare(model, ctx) {
  const { theme, measurer, inline } = ctx;
  const units = ctx.units ?? pxProfile;
  const flow = ctx.config.flowchart ?? {};
  const font = {
    family: theme.value("fontFamily"),
    size: theme.number("fontSize"),
    weight: 400
  };
  const length = configLengths(flow, flowchartConfigDefaults, (w) => ctx.warn(w));
  const pad = length("padding") ?? flowchartConfigDefaults.padding;
  const cells = units.id === "cell";
  const m = {
    ctx,
    font,
    pads: themePads(ctx.theme, pad),
    wrap: fromPx(units, length("wrappingWidth") ?? 0, "x") || units.builder.wrapWidth,
    minWidth: length("minNodeWidth") ?? 0,
    titleMargin: titleMarginTop(ctx, cells),
    cells,
    // Read by core's label handler (#1368), which also warns of markdown outside a markdown
    // string. `markdownAutoWrap: false` breaks a markdown label only where its source does (v12).
    // v12's HTML labels kept a long word whole (D852, #1547); in cells it is split to fit its box.
    label: (text2, markdown, f, max, bits = 0, { role = "node", minWidth } = {}) => {
      const source = readLabel(text2, { markdown }, ctx);
      const unwrapped = source.markup === "markdown" && ctx.config.markdownAutoWrap === false;
      return layoutLabel(source.text, f, unwrapped ? Infinity : max, measurer, {
        ...source,
        style: bits,
        inline,
        role,
        minWidth,
        keepWords: !cells
      });
    },
    curveOf: curveResolver(ctx.config.curve, FLOWCHART_CURVE, (w) => ctx.warn(w)),
    styleOf: styleCache(new Map(model.classes.map((c) => [c.id, c.styles])), ctx.warn)
  };
  const rootDir = dirOf(model.direction) ?? "TB";
  const nest = nesting(model, rootDir);
  const { views, groups, nodes } = nodeViews(model, nest, m);
  const edges = edgeViews(model, nest.collapsedInto, views, m);
  const graph = withConfigPins(
    layoutGraph(model, rootDir, nest, { groups, nodes, edges }, m, length),
    ctx.config,
    (w) => ctx.warn(w)
  );
  return { graph, groups, nodes, edges, views, pads: m.pads, titleTop: m.titleMargin / 2 };
}
var NODE_CLASSES = ["default", "node"];
function nodeViews(model, nest, m) {
  const { collapsedInto, subgraphs } = nest;
  const views = /* @__PURE__ */ new Map();
  const groups = [];
  const nodes = [];
  const empty = m.label("", false, m.font, 0);
  const unstyled = m.styleOf([]);
  const blank = (id, ast, group, shape) => ({
    id,
    ast,
    group,
    shape,
    label: empty,
    w: 0,
    h: 0,
    dy: 0,
    dx: 0,
    style: unstyled,
    classes: [],
    parent: nest.parentOf.get(id),
    depth: nest.depthOf(id)
  });
  for (const sg of model.subgraphs) {
    if (collapsedInto.has(sg.id)) continue;
    const collapsed2 = nest.isCollapsed(sg.id);
    const view = blank(sg.id, sg.ast, !collapsed2, collapsed2 ? "collapsedGroup" : "rect");
    view.classes = sg.classes;
    view.style = m.styleOf(sg.classes);
    view.order = nest.order.get(sg.id);
    views.set(sg.id, view);
    if (collapsed2) nodes.push(view);
    else groups.push(view);
  }
  for (const v of model.vertices) {
    if (collapsedInto.has(v.id)) continue;
    const existing = views.get(v.id);
    if (existing) {
      existing.classes = v.classes;
      existing.style = m.styleOf(v.classes, v.styles);
      continue;
    }
    const view = blank(v.id, v.ast, false, vertexShape(v));
    view.vertex = v;
    if (v.folded) {
      view.block = "folded";
      view.fold = { type: m.ctx.foldedType?.(v.id) ?? "" };
    } else if (v.type === "embed") {
      view.block = "embed";
      view.embed = embedSlot(m.ctx, v.id);
      const text2 = m.cells ? m.ctx.embedText?.(v.id) : void 0;
      if (text2) view.embedText = text2;
    }
    view.classes = v.classes;
    view.style = m.styleOf(
      v.classes.length === 0 ? NODE_CLASSES : [...NODE_CLASSES, ...v.classes],
      v.styles
    );
    views.set(v.id, view);
    nodes.push(view);
  }
  for (const view of nodes) {
    const sg = subgraphs.get(view.id);
    const v = view.vertex;
    if (sg) measureNode(view, sg.title, sg.labelType === "markdown", m);
    else if (v) {
      measureNode(view, v.text, v.labelType === "markdown", m, v);
      turnBar(view, nest, m.cells);
    }
  }
  for (const view of groups) {
    const sg = subgraphs.get(view.id);
    const [f, bits] = textStyle(view.style, m.font);
    view.label = m.label(sg.title, sg.labelType === "markdown", f, Infinity, bits, {
      role: "group"
    });
  }
  groups.sort((g, h) => g.depth - h.depth);
  return { views, groups, nodes };
}
var labelDx = (s) => s.dx ?? 0;
var keepsWidth = (shape) => shape === "circle" || shape === "dbl-circ" || shape === "collapsedGroup";
function widenedTo(view, m, v) {
  if (m.cells || view.block || v?.img || v?.icon || m.minWidth <= 0) return void 0;
  return shapeHasLabel(view.shape) && !keepsWidth(view.shape) ? m.minWidth : void 0;
}
function measureCells(view, m, f) {
  const { fold } = view;
  const lw = view.label.width;
  const pad = (m.ctx.units ?? pxProfile).builder.nodePad;
  view.dy = 0;
  if (fold) {
    fold.label = m.label(fold.type, false, f, Infinity);
    const rows = view.label.lines.length;
    ({ width: view.w, height: view.h } = foldedCells({ width: lw, rows }, fold.label, pad));
    return;
  }
  if (view.embedText) {
    const rows = lw > 0 ? view.label.lines.length : 0;
    ({ w: view.w, h: view.h } = embedTextSize(view.embedText, { width: lw, rows }, pad));
    return;
  }
  view.w = lw + 2 * (pad.x + 1);
  view.h = view.label.lines.length + 2 * (pad.y + 1);
}
function measureNode(view, text2, markdown, m, v) {
  const [f, bits] = textStyle(view.style, m.font);
  const has = shapeHasLabel(view.shape);
  const { block, fold } = view;
  const title = fold && !text2 ? view.id : text2;
  const wrap = block ? Infinity : m.wrap;
  view.label = m.label(has || v?.img || v?.icon ? title : "", markdown, f, wrap, bits, {
    minWidth: widenedTo(view, m, v)
  });
  if (m.cells) {
    measureCells(view, m, f);
    return;
  }
  const lw = view.label.width;
  const lh = view.label.height;
  let s;
  if (fold) {
    fold.label = m.label(
      foldedTypeText(fold.type),
      false,
      { ...f, size: FOLDED_TYPE_SIZE },
      Infinity
    );
    const { width, height } = foldedSize(view.label, fold.label, fold.type.length);
    s = { w: width, h: height, dy: 0 };
  } else if (block) s = embedSize(view.embed, lw, lh);
  else if (v?.img || v?.icon) s = assetSize(v, lw, lh, m.pads.pad);
  else
    s = shapeSize(
      view.shape,
      lw > 0 && has && !keepsWidth(view.shape) ? Math.max(lw, m.minWidth) : lw,
      lh,
      m.pads
    );
  view.w = s.w;
  view.h = s.h;
  view.dy = s.dy;
  view.dx = labelDx(s);
  view.frame = s.frame;
}
function turnBar(view, nest, cells) {
  if (view.shape === "fork" && !cells && sideways(nest.flowDir(view.id)))
    [view.w, view.h] = [view.h, view.w];
}
function stepBadgeFont(m) {
  return m.ctx.config.flowchart?.stepNumbers ? { family: m.font.family, size: STEP_BADGE_FONT_SIZE, weight: 400 } : void 0;
}
function edgeViews(model, collapsedInto, views, m) {
  const edgeWrap = (m.ctx.units ?? pxProfile).builder.edgeWrap;
  const badgeFont = stepBadgeFont(m);
  const edges = [];
  const ids = /* @__PURE__ */ new Set();
  for (const e of model.edges) {
    const source = collapsedInto.get(e.start) ?? e.start;
    const target = collapsedInto.get(e.end) ?? e.end;
    if (!views.has(source) || !views.has(target)) continue;
    if (source === target && (collapsedInto.has(e.start) || collapsedInto.has(e.end))) continue;
    let id = e.id;
    for (let n = 2; ids.has(id); n++) id = `${e.id}#${n}`;
    ids.add(id);
    const [start, end] = arrows(e.type, e.stroke);
    const style = m.styleOf(
      e.classes,
      model.defaultStyle || e.style ? [...model.defaultStyle ?? [], ...e.style ?? []] : void 0
    );
    const [f, bits] = textStyle(style, m.font);
    edges.push({
      edge: e,
      id,
      source,
      target,
      label: m.label(e.text, e.labelType === "markdown", f, edgeWrap, bits, { role: "edge" }),
      style,
      start,
      end,
      // The edge's own curve, then the diagram's: a swimlane-beta's `swimlane.curve`, then
      // `flowchart.curve` (D761), then the global `curve`.
      curve: m.curveOf(e.interpolate, model.defaultInterpolate, configCurve(model, m.ctx.config)),
      stepBadgeHalfWidth: measureStepBadgeHalfWidth(e.step, badgeFont, m.ctx.measurer)
    });
  }
  return edges;
}
function layoutGraph(model, rootDir, nest, { groups, nodes, edges }, m, length) {
  const units = m.ctx.units ?? pxProfile;
  const b = units.builder;
  const fromConfig = (key, fallback, axis, min) => {
    const px = length(key);
    return px === void 0 ? fallback : fromPx(units, px, axis, min);
  };
  const { theme } = m.ctx;
  const head = pointTrim(theme.number("arrowheadGap"), theme.number("arrowheadLength")) + LEAD;
  const spacing = graphSpacing(
    units,
    rootDir,
    length,
    fromPx(units, head, sideways(rootDir) ? "x" : "y")
  );
  const curve = m.curveOf(model.defaultInterpolate, configCurve(model, m.ctx.config));
  const titleAt = m.cells ? () => void 0 : groupTitlePositions(m.ctx.config, SUBGRAPH_TITLES, (w) => m.ctx.warn(w));
  const graph = {
    direction: rootDir,
    nodes: nodes.map(
      (n) => layoutNode(
        n,
        // A text-form box leaves the span to the engine's `corner` metric.
        !m.cells && n.shape !== "img" && n.shape !== "icon" ? shapeSpan(n.shape, n.w, n.h, sideways(nest.flowDir(n.id))) : void 0,
        m.cells ? void 0 : n.vertex?.pin,
        n.vertex?.metadata
      )
    ),
    groups: groups.map((g) => {
      const titled = g.label.height > 0;
      const at = titled && !m.cells ? titleAt({
        value: nest.subgraphs.get(g.id)?.metadata?.titlePosition,
        id: g.id,
        ast: g.ast
      }) : void 0;
      const padding = groupPadding(b, titled);
      const group = {
        id: g.id,
        padding
      };
      Object.assign(group, at);
      if (titled) group.title = { width: g.label.width, height: g.label.height };
      if (titled && m.titleMargin > 0) group.titleRoom = fromPx(units, m.titleMargin, "y");
      if (g.parent !== void 0) group.parent = g.parent;
      copyPlacement(group, nest.subgraphs.get(g.id)?.metadata);
      const d = dirOf(nest.subgraphs.get(g.id)?.dir);
      if (d) group.direction = d;
      const algorithm = nest.subgraphs.get(g.id)?.metadata?.algorithm;
      if (typeof algorithm === "string") group.algorithm = algorithm;
      return group;
    }),
    edges: edges.map((e) => {
      const edge = labelledEdge(b, e.id, e.source, e.target, e.label, e.edge.length ?? 1);
      const source = e.start !== "none";
      const target = e.end !== "none";
      if (source || !target) edge.heads = { source, target };
      return edge;
    }),
    ...spacing,
    // Text output trims the empty margin, so in cells a margin would only eat into
    // `availableWidth` (`ascii.maxWidth`, D84): the profile's own (0) applies.
    diagramPadding: units.grid === void 0 ? fromConfig("diagramPadding", b.diagramPadding, "x", 0) : b.diagramPadding,
    // On the grid routes are always square (D78): curves have no text form (D82).
    routing: units.grid === void 0 ? curveRouting(curve) : "stepped",
    headRoom: b.headRoom,
    metrics: units.engine
  };
  if (units.grid !== void 0) graph.grid = units.grid;
  return graph;
}

// diagram-flowchart/src/render/render.ts
function lanesFor({ layoutPart }, model, flow, layout, warn) {
  return typeof layoutPart === "function" ? layoutPart(cls, model, flow, layout, warn) : void 0;
}
function layoutFlowchart(model, ctx) {
  const prepared = prepare(model, ctx);
  const laid = (ctx.layout ?? layered)(prepared.graph);
  const lanes = lanesFor(ctx, model, prepared, laid, (w) => ctx.warn(w));
  return { ...laid, flow: prepared, lanes };
}
var THICK = 3.5;
var DOTTED = "2";
var outlineInset2 = (view, side, t, pads) => view.vertex?.icon ? iconInset(view, side, t, pads.pad) : shapeInset(view.shape, view.w, view.h, side, t, framed2(pads, view.frame));
function grownFrame(view, w, h, pads) {
  const frame = view.frame;
  if (!frame) return void 0;
  let tw = frame.w - pads.pad;
  let th = frame.h - pads.pad;
  let size = shapeSize(view.shape, tw, th, pads);
  for (let i = 0; i < 8 && (Math.abs(size.w - w) > 0.01 || Math.abs(size.h - h) > 0.01); i++) {
    tw *= w / size.w;
    th = Math.max(0, th + (h - size.h));
    size = shapeSize(view.shape, tw, th, pads);
  }
  return size.frame ?? frame;
}
function drawnView(view, box2, pads) {
  if (!box2 || view.group || view.block || view.vertex?.img || view.vertex?.icon) return view;
  if (box2.width <= view.w && box2.height <= view.h || isSymbol(view.shape)) return view;
  const w = Math.max(view.w, box2.width);
  const h = Math.max(view.h, box2.height);
  return { ...view, w, h, frame: grownFrame(view, w, h, pads) };
}
function symbolEnd(p, view, box2, pads) {
  const polygons = shapeOutline(view.shape, view.w, view.h, framed2(pads, view.frame)) ?? [];
  const local = { x: p.x - box2.x, y: p.y - box2.y };
  const s = towardCentre(local, polygons);
  return { ...p, x: p.x - s * local.x, y: p.y - s * local.y };
}
function inset(p, measured, box2, pads) {
  if (!measured || !box2 || measured.group) return p;
  if ((box2.width > measured.w + 1 || box2.height > measured.h + 1) && isSymbol(measured.shape))
    return symbolEnd(p, measured, box2, pads);
  const view = drawnView(measured, box2, pads);
  const dx = p.x - box2.x;
  const dy = p.y - box2.y;
  if (Math.abs(Math.abs(dy) - box2.height / 2) < 0.5) {
    const side = dy < 0 ? 0 : 2;
    const a = outlineInset2(view, side, dx, pads) + (box2.height - view.h) / 2;
    return { ...p, y: p.y + (side === 0 ? a : -a) };
  }
  if (Math.abs(Math.abs(dx) - box2.width / 2) < 0.5) {
    const side = dx < 0 ? 3 : 1;
    const a = outlineInset2(view, side, dy, pads) + (box2.width - view.w) / 2;
    return { ...p, x: p.x + (side === 3 ? a : -a) };
  }
  return p;
}
function isEmpty(style) {
  for (const _name in style) return false;
  return true;
}
var UNSET = "currentColor";
function paints(theme, flow, lanes) {
  const heads = arrowheads(theme);
  const node = nodePaint(theme, () => flow.nodes.some((v) => usesPlain(v.shape)));
  const cluster = flow.groups.length > 0 || lanes ? {
    fill: theme.color("clusterBkg"),
    stroke: theme.outline("clusterBorder"),
    strokeWidth: theme.length("clusterStrokeWidth"),
    text: theme.color("titleColor")
  } : void 0;
  const collapsedLine = flow.nodes.some((v) => v.shape === "collapsedGroup") ? { stroke: theme.color("clusterBorder") } : void 0;
  const laneStroke = lanes ? theme.color("clusterBorder") : void 0;
  const folded = flow.nodes.some((v) => v.block === "folded") ? { ink: theme.color("nodeBorder"), muted: theme.color("mutedBorder") } : void 0;
  const embeds = flow.nodes.some((v) => v.block === "embed");
  const embedBkg = embeds ? theme.color("embedBkg") : void 0;
  const embedFrame = embeds && theme.value("flowchartEmbedFrameBkg") !== UNSET ? theme.color("flowchartEmbedFrameBkg") : void 0;
  const slot = paletteSlots(theme);
  const slotOf = (view) => view.order === void 0 ? void 0 : slot(view.order);
  const labelPaint = flow.edges.some((e) => e.label.width > 0) ? {
    fill: theme.color("flowchartEdgeLabelBackground"),
    text: { fill: theme.color("flowchartEdgeLabelColor") }
  } : void 0;
  const shape = {
    fill: node.fill,
    stroke: node.stroke,
    "stroke-width": node.strokeWidth,
    filter: node.shadow
  };
  const line = { stroke: node.stroke, "stroke-width": node.strokeWidth };
  const symbol = flow.nodes.some((v) => isSolid(v.shape)) && theme.value("flowchartSymbolColor") !== UNSET ? theme.color("flowchartSymbolColor") : void 0;
  const head = { fill: node.arrow, opacity: void 0, "fill-opacity": void 0 };
  return {
    heads,
    node,
    shape,
    line,
    symbol,
    head,
    cluster,
    laneStroke,
    collapsedLine,
    folded,
    embedBkg,
    embedFrame,
    slotOf,
    edgeLabel: labelPaint
  };
}
function inkOf({ ctx, inks }, fill) {
  let ink = inks.get(fill);
  if (ink === void 0 && !inks.has(fill)) inks.set(fill, ink = ctx.theme.ink(fill));
  return ink;
}
var NO_TIPS = /* @__PURE__ */ new Map();
function prepareSteps(w, layout, flow, paint, ctx, model) {
  const conf = ctx.config.flowchart;
  const stepCount = stepCountOf(model);
  const stepDuration = stepDurationOf(conf?.stepDuration);
  const stepScope = stepCount > 0 ? styleScope(ctx.idPrefix ?? "mermaid") : "";
  const edgePaths = stepCount > 0 && conf?.stepNumbers ? precomputeEdgePaths(w, layout, flow, paint.heads) : void 0;
  const badges = edgePaths ? placeStepBadges(
    layout,
    flow,
    edgePaths,
    paint.node.line,
    ctx.theme,
    (ctx.units ?? pxProfile).builder.labelPatch
  ) : [];
  return { stepCount, stepDuration, stepScope, edgePaths, badges };
}
function renderFlowchart(model, layout, ctx, w) {
  const flow = layout.flow ?? prepare(model, ctx);
  const lanes = layout.lanes ?? lanesFor(ctx, model, flow, layout);
  const conf = ctx.config.flowchart;
  const paint = paints(ctx.theme, flow, !!lanes);
  const { stepCount, stepDuration, stepScope, edgePaths, badges } = prepareSteps(
    w,
    layout,
    flow,
    paint,
    ctx,
    model
  );
  const scene = {
    w,
    layout,
    flow,
    ctx,
    paint,
    warn: (warning) => ctx.warn(warning),
    lanes,
    inks: /* @__PURE__ */ new Map(),
    stepCount,
    stepDuration,
    stepScope,
    edgePaths
  };
  const title = placeTitle(model.title, layout.width, conf?.titleTopMargin ?? 25, ctx, 18);
  const ink = title && ctx.theme.color("textColor");
  const viewBox = expandViewBoxForBadges(
    titledViewBox(layout, title, conf?.diagramPadding ?? 8),
    badges
  );
  openRoot(scene, model, viewBox);
  if (scene.paint.cluster) drawClusters(scene);
  w.open("g", {
    class: "edgePaths",
    fill: "none",
    stroke: scene.paint.node.line,
    "stroke-width": scene.paint.node.strokeWidth,
    "stroke-linecap": "round"
  });
  for (const e of flow.edges) drawEdge(scene, e);
  w.close();
  w.open("g", { class: "edgeLabels" });
  if (scene.paint.edgeLabel) for (const e of flow.edges) drawEdgeLabel(scene, e);
  w.close();
  const tips = model.tooltips.length > 0 ? new Map(model.tooltips) : NO_TIPS;
  w.open("g", { class: "nodes", fill: scene.paint.node.text });
  for (const view of flow.nodes) drawNode(scene, view, tips.get(view.id));
  w.close();
  drawStepBadges(w, badges);
  if (title && ink) {
    w.label(title.label, title.x, title.y, {
      class: "flowchartTitleText",
      fill: ink,
      "font-size": 18
    });
  }
  w.close();
}
function openRoot({ w, ctx, paint, stepCount }, model, viewBox) {
  openSvgRoot(w, ctx, {
    name: "flowchart",
    viewBox,
    maxWidth: ctx.config.flowchart?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    reducedMotion: stepCount > 0,
    attrs: {
      "font-family": paint.node.font,
      "font-size": paint.node.fontSize
    }
  });
}
function drawClusters(scene) {
  const { w, layout, flow, ctx, paint } = scene;
  const cluster = paint.cluster;
  w.open("g", { class: "clusters" });
  const plain = (g, box2) => {
    const fill = g.style.shape.fill;
    const slot = paint.slotOf(g);
    w.open("g", {
      class: "cluster" + cls(g.classes),
      "data-id": g.id,
      "data-ast": g.ast,
      "data-color-id": slot?.id
    });
    w.outline("group", "rect", {
      x: box2.x - box2.width / 2,
      y: box2.y - box2.height / 2,
      width: box2.width,
      height: box2.height,
      fill: slot?.fill ?? cluster.fill,
      stroke: slot?.stroke ?? cluster.stroke,
      "stroke-width": cluster.strokeWidth,
      filter: paint.node.shadow,
      ...g.style.shape
    });
    const below = box2.title.y < box2.y ? flow.titleTop : 0;
    w.label(g.label, box2.title.x, box2.title.y + below, {
      class: "cluster-label",
      fill: fill && ctx.theme.ink(fill) || cluster.text,
      ...g.style.text
    });
    w.close();
  };
  if (scene.lanes) scene.lanes(scene, plain);
  else
    for (const g of flow.groups) {
      const box2 = layout.groups.get(g.id);
      if (box2) plain(g, box2);
    }
  w.close();
}
function edgeClass(edge) {
  const look = edge.stroke === "invisible" ? " edge-thickness-invisible" : ` edge-thickness-${edge.stroke === "thick" ? "thick" : "normal"} edge-pattern-${edge.stroke === "dotted" ? "dotted" : "solid"}`;
  const animation = edge.animate || edge.animation ? ` edge-animation-${edge.animation ?? "fast"}` : "";
  return "edge flowchart-link" + look + animation + cls(edge.classes);
}
function edgeLine(edge, d, style, animated) {
  const dotted = edge.stroke === "dotted";
  const width = edge.stroke === "thick" ? THICK : void 0;
  const dash = dotted ? DOTTED : void 0;
  const cap = dotted && !animated ? "butt" : void 0;
  if (!animated && isEmpty(style))
    return {
      d,
      "stroke-width": width,
      "stroke-dasharray": dash,
      "stroke-linecap": cap,
      fill: "none"
    };
  return {
    d,
    "stroke-width": width,
    "stroke-dasharray": dash,
    "stroke-linecap": cap,
    ...style,
    // The moving dashes replace the edge's own pattern and any `linkStyle` one, as in v12.
    ...animated && { "stroke-dasharray": ANIMATED_DASH, "stroke-dashoffset": void 0 },
    fill: "none"
  };
}
function insetRoutePoints(layout, flow, e) {
  const route = layout.edges.get(e.id);
  if (!route || route.points.length <= 1 || e.edge.stroke === "invisible") return void 0;
  const points = route.points.slice();
  const last = points.length - 1;
  const { views, pads } = flow;
  points[0] = inset(points[0], views.get(e.source), layout.nodes.get(e.source), pads);
  points[last] = inset(points[last], views.get(e.target), layout.nodes.get(e.target), pads);
  return { route, points };
}
function computeEdgePath(w, layout, flow, heads, e) {
  const r = insetRoutePoints(layout, flow, e);
  return r ? drawEdgeRoute(w, r.route, e, markerTrim(e.start, heads), markerTrim(e.end, heads), r.points) : void 0;
}
function precomputeEdgePaths(w, layout, flow, heads) {
  const out = /* @__PURE__ */ new Map();
  for (const e of flow.edges) {
    const r = insetRoutePoints(layout, flow, e);
    if (!r) continue;
    const path = drawEdgeRoute(
      w,
      r.route,
      e,
      markerTrim(e.start, heads),
      markerTrim(e.end, heads),
      [...r.points]
    );
    out.set(e.id, { path, points: r.points });
  }
  return out;
}
function drawEdge({ w, layout, flow, paint, stepCount, stepDuration, stepScope, edgePaths }, e) {
  const edge = e.edge;
  const path = edgePaths ? edgePaths.get(e.id)?.path : computeEdgePath(w, layout, flow, paint.heads, e);
  w.open("g", { class: edgeClass(edge), "data-id": edge.id, "data-ast": edge.ast });
  if (path) {
    const style = e.style.shape;
    w.outline("edge", "path", edgeLine(edge, path.d, style, animateEdge(w, edge)));
    const headPaint = style.stroke === void 0 && style.opacity === void 0 && style["stroke-opacity"] === void 0 ? paint.head : {
      fill: style.stroke ?? paint.node.arrow,
      opacity: style.opacity,
      "fill-opacity": style["stroke-opacity"]
    };
    marker(
      w,
      e.start,
      { x: path.sx, y: path.sy, dx: path.sdx, dy: path.sdy },
      headPaint,
      paint.heads
    );
    marker(
      w,
      e.end,
      { x: path.ex, y: path.ey, dx: path.edx, dy: path.edy },
      headPaint,
      paint.heads
    );
    if (stepCount > 0 && hasEdgeStep(e)) {
      drawStepMarks(w, {
        step: e.edge.step,
        count: stepCount,
        stepDuration,
        d: path.d,
        color: style.stroke ?? paint.node.line,
        scope: stepScope,
        opacity: style.opacity,
        strokeOpacity: style["stroke-opacity"]
      });
    }
  }
  w.close();
}
function drawEdgeLabel({ w, layout, ctx, paint }, e) {
  const at = layout.edges.get(e.id)?.label;
  if (!at || e.label.width === 0) return;
  const { fill, text: text2 } = paint.edgeLabel;
  const own = isEmpty(e.style.text) ? text2 : { fill: text2.fill, ...e.style.text };
  edgeLabel(w, e.label, at, e.edge.id, {
    fill,
    stroke: e.style.shape.stroke ?? paint.node.line,
    text: own,
    patch: (ctx.units ?? pxProfile).builder.labelPatch
  });
}
function nodeClass(view) {
  if (view.shape === "collapsedGroup") return "node cluster collapsed";
  if (!view.block) return "node default";
  return view.block === "folded" ? "node embed folded" : "node embed";
}
function themeOwn(paint, view) {
  if (paint.symbol && isSolid(view.shape)) return { stroke: paint.symbol };
  if (paint.embedFrame && view.block === "embed") return { fill: paint.embedFrame };
  return void 0;
}
function shapeAttrsOf(paint, view, slot, own) {
  if (slot === void 0 && isEmpty(view.style.shape))
    return own ? { ...paint.shape, ...own } : paint.shape;
  return {
    fill: slot?.fill ?? own?.fill ?? paint.node.fill,
    stroke: slot?.stroke ?? own?.stroke ?? paint.node.stroke,
    "stroke-width": paint.node.strokeWidth,
    filter: paint.node.shadow,
    ...view.style.shape
  };
}
function lineAttrsOf(paint, view, slot, shapeAttrs) {
  const plain = slot === void 0 && isEmpty(view.style.shape);
  let lineAttrs = plain ? paint.line : { stroke: shapeAttrs.stroke, "stroke-width": shapeAttrs["stroke-width"] };
  if (paint.collapsedLine && view.shape === "collapsedGroup") {
    lineAttrs = slot ? { stroke: slot.stroke } : paint.collapsedLine;
  }
  return plainLine(paint.node, lineAttrs, usesPlain(view.shape));
}
function nodeAttrs(paint, view, slot) {
  const own = themeOwn(paint, view);
  const shapeAttrs = shapeAttrsOf(paint, view, slot, own);
  if (own?.stroke && slot === void 0 && isEmpty(view.style.shape)) {
    const ink = { stroke: own.stroke, "stroke-width": paint.line["stroke-width"] };
    return { shapeAttrs, lineAttrs: ink };
  }
  return { shapeAttrs, lineAttrs: lineAttrsOf(paint, view, slot, shapeAttrs) };
}
function foldedFrame(paint, view) {
  return {
    fill: "none",
    stroke: paint.node.stroke,
    "stroke-width": paint.node.strokeWidth,
    ...view.style.shape
  };
}
function drawNodeBody({ w, flow, ctx, paint, warn }, view, attrs) {
  const v = view.vertex;
  if (view.block) {
    drawFramed(
      w,
      { width: view.w, height: view.h },
      view.label.height,
      view.embed ?? null,
      { rx: flow.pads.r > 0 ? flow.pads.r : void 0, ...attrs.shapeAttrs },
      paint.embedBkg
    );
  } else if (v?.img) drawImage(w, view, v.img, ctx.securityLevel ?? "strict", warn);
  else if (v?.icon) {
    drawIcon(
      w,
      view,
      attrs.shapeAttrs,
      view.style.shape.stroke ?? paint.node.stroke,
      ctx,
      flow.pads.pad
    );
  } else {
    drawShape({
      kind: view.shape,
      w,
      width: view.w,
      height: view.h,
      attrs: attrs.shapeAttrs,
      lines: attrs.lineAttrs,
      pads: flow.pads,
      frame: view.frame
    });
  }
}
function nodeHref({ ctx, warn }, v) {
  if (v?.link === void 0) return void 0;
  return checkUrl(v.link, {
    securityLevel: ctx.securityLevel ?? "strict",
    linkSchemes: ctx.linkSchemes,
    warn
  });
}
function drawFoldedNode({ w, paint }, view) {
  const frame = foldedFrame(paint, view);
  const { type, label } = view.fold;
  drawFolded(w, { width: view.w, height: view.h }, view.label, label, type.length, {
    frame,
    mark: frame.stroke ?? paint.node.stroke,
    ...paint.folded,
    title: view.style.text
  });
}
function nodeLabelAttrs(scene, view) {
  const v = view.vertex;
  const fill = view.style.shape.fill;
  const ink = fill && shapeFilled(view.shape) && !v?.img && !v?.icon ? inkOf(scene, fill) : void 0;
  return ink === void 0 && isEmpty(view.style.text) ? void 0 : { fill: ink, ...view.style.text };
}
function drawNode(scene, view, tip) {
  const { w, layout, paint, warn } = scene;
  const box2 = layout.nodes.get(view.id);
  if (!box2) return;
  const v = view.vertex;
  const slot = paint.slotOf(view);
  const { block } = view;
  w.open("g", {
    class: nodeClass(view) + cls(view.classes),
    "data-id": view.id,
    "data-ast": view.ast,
    "data-color-id": slot?.id,
    transform: translate(box2.x, box2.y),
    // A block is one image to assistive technology, named by its title (ADR-15).
    role: block ? "img" : void 0,
    "aria-label": block ? v?.text || view.id : void 0,
    cursor: clickCursor(view.classes)
  });
  if (tip) textElement(w, "title", tip);
  const href = nodeHref(scene, v);
  if (href) w.open("a", { href, target: checkLinkTarget(v?.linkTarget, warn) });
  if (block === "folded") {
    drawFoldedNode(scene, view);
  } else {
    drawNodeBody(scene, drawnView(view, box2, scene.flow.pads), nodeAttrs(paint, view, slot));
    w.label(view.label, view.dx, view.dy, nodeLabelAttrs(scene, view));
  }
  if (href) w.close();
  w.close();
}

export {
  FLOWCHART_CURVE,
  configCurve,
  flowchartConfigDefaults,
  layoutFlowchart,
  renderFlowchart
};
