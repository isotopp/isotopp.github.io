import {
  displayText
} from "./chunk-DCC7EXSZ.mjs";
import {
  slotOutline,
  slotTint
} from "./chunk-XJ7FB7GG.mjs";
import {
  RuleLexer,
  RuleParser,
  SKIP,
  UNSET,
  isBreak,
  textProbeMode,
  textStatements
} from "./chunk-T4GDGNTR.mjs";
import {
  accDescrValue,
  accTitleValue,
  titleValue
} from "./chunk-DVTCHOR2.mjs";
import "./chunk-JDRM4BCB.mjs";
import {
  clipSegment
} from "./chunk-UY6UHXJS.mjs";
import {
  DEFAULT_CURVE,
  curveResolver,
  routePath
} from "./chunk-AFUJHNO5.mjs";
import {
  RectUnion,
  unionRects
} from "./chunk-NFL4NRHO.mjs";
import {
  useMaxWidth
} from "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  STOP2 as STOP,
  isLineEnd,
  kindSet,
  layoutLabel,
  layoutLiteralLine,
  openSvgRoot,
  paletteSlots,
  skipTo,
  sourceView,
  tagsOnly
} from "./chunk-VWTZUDWZ.mjs";
import {
  swimlaneInLayers
} from "./chunk-LGL4BQY4.mjs";
import "./chunk-FSWPPXQJ.mjs";
import {
  APOSTROPHE,
  BACKTICK,
  DASH,
  DOT,
  DQUOTE,
  LBRACE,
  LBRACKET,
  PERCENT,
  RBRACE,
  RBRACKET,
  SLASH,
  STAR,
  Style,
  UNDERSCORE,
  checkLimit,
  diagramStart,
  formatExpected,
  growRect,
  isBlank,
  isDigit,
  isLetter,
  isSpace,
  isWord,
  preprocess,
  resolveLimits,
  rotate
} from "./chunk-MY6BSTRB.mjs";

// diagram-eventmodeling/src/generated/config-defaults.ts
var eventmodelingConfigDefaults = {
  "useMaxWidth": true,
  "padding": 30,
  "rowHeight": 32
};

// diagram-eventmodeling/src/layout/metrics.ts
var EVENTMODELING_METRICS = {
  laneMinHeight: 70,
  lanePadding: 15,
  laneGap: 10,
  boxPadding: 10,
  boxOverlap: 90,
  boxMinWidth: 80,
  boxMaxWidth: 450,
  boxMinHeight: 80,
  boxMaxHeight: 750,
  contentStartX: 250,
  textWrap: 430,
  boxTextPadding: 10,
  laneLabelX: 30,
  laneLabelY: 30,
  headLength: 10,
  headWidth: 7,
  selfLoopDepth: 25,
  selfLoopWidth: 20,
  selfLoopInset: 10,
  underDrop: 25,
  underStep: 10,
  relationGap: 5,
  detourClearance: 10,
  detourStep: 8,
  detourRunStep: 3,
  detourRunMargin: 2,
  detourReach: 100
};
var SOURCE_ANCHOR = [2, 3];
var TARGET_ANCHOR = [1, 3];
var share = (width, [n, d]) => width * n / d;
var departure = (width, k, n) => k === 0 ? share(width, SOURCE_ANCHOR) : share(width, SOURCE_ANCHOR) + share(width, TARGET_ANCHOR) * k / (n + 1);
function departureBeforeLoop(width, k, n) {
  const leg = width - EVENTMODELING_METRICS.selfLoopInset - EVENTMODELING_METRICS.selfLoopWidth;
  const twoThirds = share(width, SOURCE_ANCHOR);
  const last = twoThirds < leg ? twoThirds : leg - EVENTMODELING_METRICS.detourStep;
  return last - share(width, TARGET_ANCHOR) * (n - 1 - k) / (n + 1);
}
var PADDING_HEADROOM = 4;
var FONT_WEIGHT = 400;

// diagram-eventmodeling/src/layout/geometry.ts
function headAt(tip, ux, uy) {
  const bx = tip.x - ux * EVENTMODELING_METRICS.headLength;
  const by = tip.y - uy * EVENTMODELING_METRICS.headLength;
  const half = EVENTMODELING_METRICS.headWidth / 2;
  return [{ x: bx - uy * half, y: by + ux * half }, tip, { x: bx + uy * half, y: by - ux * half }];
}
function drawn(lanes, boxes, relations2) {
  const out = [];
  for (const lane of lanes) out.push(lane, lane.label);
  for (const box of boxes) {
    out.push(box, box.name);
    if (box.data) out.push(box.data);
  }
  for (const r of relations2)
    for (const p of [...r.points, ...r.head]) out.push({ x: p.x, y: p.y, width: 0, height: 0 });
  return out;
}

// diagram-eventmodeling/src/codes.ts
var EVENTMODELING_INVALID_SOURCE = "EVENTMODELING_INVALID_SOURCE";
var EVENTMODELING_UNKNOWN_SOURCE = "EVENTMODELING_UNKNOWN_SOURCE";
var EVENTMODELING_UNKNOWN_DATA = "EVENTMODELING_UNKNOWN_DATA";
var EVENTMODELING_UNKNOWN_FRAME = "EVENTMODELING_UNKNOWN_FRAME";
var EVENTMODELING_DUPLICATE_FRAME = "EVENTMODELING_DUPLICATE_FRAME";
var EVENTMODELING_CONFIG_INVALID = "EVENTMODELING_CONFIG_INVALID";

// diagram-eventmodeling/src/config.ts
function eventModelingConfig(section, warn) {
  const fallback = eventmodelingConfigDefaults.padding;
  const given = section?.padding;
  if (given === void 0) return { padding: fallback };
  let n = Number.NaN;
  if (typeof given === "number") n = given;
  else if (typeof given === "string" && given.trim() !== "") n = Number(given);
  if (n >= 0 && Number.isFinite(n * PADDING_HEADROOM)) return { padding: n };
  warn({
    code: EVENTMODELING_CONFIG_INVALID,
    message: `Ignored eventmodeling.padding: ${JSON.stringify(given)} is not a number of 0 or more that keeps the diagram finite; using ${fallback}`,
    path: "eventmodeling.padding"
  });
  return { padding: fallback };
}
function eventModelingUseMaxWidth(section, warn) {
  return useMaxWidth(
    section?.useMaxWidth,
    "boolean",
    true,
    (given) => warn({
      code: EVENTMODELING_CONFIG_INVALID,
      message: `Ignored eventmodeling.useMaxWidth: ${JSON.stringify(given)} is not true or false; using true`,
      path: "eventmodeling.useMaxWidth"
    })
  );
}

// diagram-eventmodeling/src/frames.ts
function firstFrameAt(frames) {
  const at = /* @__PURE__ */ new Map();
  for (const [k, f] of frames.entries()) if (!at.has(f.id)) at.set(f.id, k);
  return at;
}

// diagram-eventmodeling/src/structure.ts
var BANDS = {
  trigger: [0, "UI/Automation", "UI/A: "],
  state: [100, "Command/Read Model", "C/RM: "],
  stream: [200, "Events", "Stream: "]
};
var BAND_OF = {
  ui: "trigger",
  pcr: "trigger",
  cmd: "state",
  rmo: "state",
  evt: "stream"
};
function eventModelStructure(model) {
  const { frames } = model;
  const byKey = /* @__PURE__ */ new Map();
  const next = /* @__PURE__ */ new Map();
  const laneOf = [];
  const firstData = /* @__PURE__ */ new Map();
  for (const d of model.dataBlocks) if (!firstData.has(d.name)) firstData.set(d.name, d.data.text);
  const boxes = [];
  for (const [frame, f] of frames.entries()) {
    const band = BAND_OF[f.kind];
    const parts = f.name.split(".");
    const namespace = parts.length === 2 ? parts[0] : void 0;
    const key = namespace === void 0 ? band : `${band} ${namespace}`;
    let lane = byKey.get(key);
    if (!lane) {
      const [first, label2, prefix] = BANDS[band];
      if (namespace === void 0) lane = { index: first, label: label2, band };
      else {
        const index = next.get(band) ?? first + 1;
        next.set(band, index + 1);
        lane = { index, label: prefix + namespace, band, namespace };
      }
      byKey.set(key, lane);
    }
    laneOf.push(lane);
    boxes.push({
      frame,
      lane,
      name: parts.length === 2 ? parts[1] ?? "" : f.name,
      ...content(f, firstData)
    });
  }
  const lanes = [...byKey.values()].sort((a, b) => a.index - b.index);
  const at = new Map(lanes.map((l, k) => [l, k]));
  return {
    lanes,
    boxes: boxes.map((b) => ({ ...b, lane: at.get(b.lane) ?? 0 })),
    relations: relations(frames, laneOf)
  };
}
function content(f, firstData) {
  const ref = f.dataRef === void 0 ? void 0 : firstData.get(f.dataRef);
  if (ref !== void 0) return { data: ref };
  return f.data ? { data: f.data.text } : {};
}
function relations(frames, laneOf) {
  const out = [];
  const firstOf = firstFrameAt(frames);
  const runStart = [];
  for (const [target, f] of frames.entries()) {
    runStart.push(
      target > 0 && laneOf[target - 1] === laneOf[target] ? runStart[target - 1] ?? 0 : target
    );
    if (f.sources.length > 0) {
      const astOf = /* @__PURE__ */ new Map();
      for (const [k, id] of f.sources.entries()) {
        if (!astOf.has(id)) astOf.set(id, f.sourceAstIds[k] ?? relationId(id, f.id));
      }
      const sources = [...astOf.keys()].map((id) => firstOf.get(id)).filter((k) => k !== void 0 && k <= target).sort((a, b) => a - b);
      for (const source2 of sources) {
        const astId = astOf.get(frames[source2]?.id ?? "") ?? "";
        out.push({ source: source2, target, inferred: false, id: astId, astId });
      }
      continue;
    }
    if (target === 0 || f.reset) continue;
    const before = target - 1;
    const source = laneOf[before] === laneOf[target] ? (runStart[before] ?? 0) - 1 : before;
    if (source >= 0) out.push({ source, target, inferred: true });
  }
  const used = new Set(out.flatMap((r) => r.id === void 0 ? [] : [r.id]));
  return out.map((r) => {
    if (r.id !== void 0) return { ...r, id: r.id };
    const base = relationId(frames[r.source]?.id ?? "", frames[r.target]?.id ?? "");
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}@${n}`;
    used.add(id);
    return { ...r, id };
  });
}
function relationId(source, target) {
  return `relation:${source}->${target}`;
}

// diagram-eventmodeling/src/tabs.ts
var TAB_STOP = 4;
function expandTabs(line) {
  if (!line.includes("	")) return line;
  let out = "";
  for (const c of line.split("")) {
    out += c === "	" ? " ".repeat(TAB_STOP - out.length % TAB_STOP) : c;
  }
  return out;
}

// shared/src/layout/points-box.ts
function pointsBox(points) {
  const box = new RectUnion();
  for (const p of points) box.add({ x: p.x, y: p.y, width: 0, height: 0 });
  return box.rect();
}

// diagram-eventmodeling/src/layout/detour.ts
function segmentEnters(p, q, r, inset, min = 0) {
  const inner2 = {
    x0: r.x + inset,
    y0: r.y + inset,
    x1: r.x + r.width - inset,
    y1: r.y + r.height - inset
  };
  const part = clipSegment(p, { x: q.x - p.x, y: q.y - p.y }, inner2);
  return part !== void 0 && part[1] - part[0] > min;
}
function shareRun([a, b], [c, d], tol) {
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const length = Math.hypot(ux, uy);
  if (length <= tol) return false;
  const off = (p) => Math.abs(ux * (p.y - a.y) - uy * (p.x - a.x)) / length;
  if (off(c) > tol || off(d) > tol) return false;
  const along = (p) => (ux * (p.x - a.x) + uy * (p.y - a.y)) / length;
  const lo = Math.max(0, Math.min(along(c), along(d)));
  const hi = Math.min(length, Math.max(along(c), along(d)));
  return hi - lo > tol;
}
function detourRoutes(routes, boxes, lanes) {
  const rows = lanes.map(() => []);
  const bands = lanes.map(() => [Infinity, -Infinity]);
  for (const [k, b] of boxes.entries()) {
    rows[b.lane]?.push(k);
    const band = bands[b.lane];
    band[0] = Math.min(band[0], b.y);
    band[1] = Math.max(band[1], b.y + b.height);
  }
  const loops = /* @__PURE__ */ new Map();
  for (const r of routes) if (r.route === "self") loops.set(r.source, pointsBox(r.points));
  const taken = {
    runs: /* @__PURE__ */ new Map(),
    columns: /* @__PURE__ */ new Map(),
    ends: /* @__PURE__ */ new Map(),
    arrivals: /* @__PURE__ */ new Map()
  };
  const scene = { boxes, lanes, rows, bands, loops, taken };
  for (const r of routes) {
    addEnd(scene, r.source, r.points[0]);
    addEnd(scene, r.target, r.points[r.points.length - 1]);
  }
  for (const r of routes) if (r.route === "up" || r.route === "down") arrive(scene, r, r.points);
  return routes.map(
    (r) => (r.route === "up" || r.route === "down") && meetsAnother(scene, r) ? reroute(scene, r) : { points: [...r.points] }
  );
}
function reroute(scene, r) {
  const fan = (scene.taken.arrivals.get(arrivalSide(r))?.size ?? 0) > 1;
  const points = (fan ? fanDetour(scene, r) : void 0) ?? detour(scene, r);
  if (!points) return { points: [...r.points], noDetour: true };
  arrive(scene, r, points);
  return { points };
}
var arrivalSide = (r) => 2 * r.target + (r.route === "up" ? 1 : 0);
function arrive(scene, r, points) {
  const key = arrivalSide(r);
  const list = scene.taken.arrivals.get(key) ?? /* @__PURE__ */ new Map();
  list.set(r, [points[points.length - 2], points[points.length - 1]]);
  scene.taken.arrivals.set(key, list);
}
function fanDetour(scene, r) {
  const s = scene.boxes[r.source];
  const t = scene.boxes[r.target];
  if (Math.abs(s.lane - t.lane) !== 1) return void 0;
  const [from, to] = r.points;
  const step = Math.sign(to.y - from.y) * EVENTMODELING_METRICS.detourClearance;
  if (Math.abs(to.y - from.y) <= EVENTMODELING_METRICS.detourClearance) return void 0;
  const bend = { x: from.x, y: from.y + step };
  const points = [from, bend, to];
  if (!verticalsFree(scene, points, [from.x]) || meetsAnother(scene, { ...r, points: [bend, to] }))
    return void 0;
  for (const [other, seg] of scene.taken.arrivals.get(arrivalSide(r)) ?? [])
    if (other !== r && shareRun([bend, to], seg, EVENTMODELING_METRICS.relationGap)) return void 0;
  take(scene, r, [], points);
  return points;
}
function sideOf(box, y) {
  if (y === box.y) return 0;
  return y === box.y + box.height ? 1 : void 0;
}
function endsAt(scene, k, y) {
  const box = scene.boxes[k];
  const side = box && sideOf(box, y);
  if (side === void 0) return void 0;
  const key = 2 * k + side;
  let list = scene.taken.ends.get(key);
  if (!list) {
    list = [];
    scene.taken.ends.set(key, list);
  }
  return list;
}
function addEnd(scene, k, p) {
  if (p) endsAt(scene, k, p.y)?.push(p.x);
}
function someInRow(scene, lane, [lo, hi], pad, test) {
  const row = scene.rows[lane] ?? [];
  const right = (k) => {
    const b2 = scene.boxes[k];
    return b2.x + b2.width + pad;
  };
  let a = 0;
  let b = row.length;
  while (a < b) {
    const mid = a + b >> 1;
    if (right(row[mid]) < lo) a = mid + 1;
    else b = mid;
  }
  for (let i = a; i < row.length; i++) {
    const k = row[i];
    if (scene.boxes[k].x - pad > hi) return false;
    if (test(k)) return true;
  }
  return false;
}
function meetsAnother(scene, { source, target, points }) {
  const [p, q] = points;
  const s = scene.boxes[source];
  const t = scene.boxes[target];
  const gap = EVENTMODELING_METRICS.relationGap;
  for (let lane = Math.min(s.lane, t.lane); lane <= Math.max(s.lane, t.lane); lane++) {
    const [top, bottom] = scene.bands[lane];
    const xs = xsWithin(p, q, [top - gap, bottom + gap]);
    const meets = (k) => k !== source && k !== target && segmentEnters(p, q, scene.boxes[k], -gap);
    if (xs && someInRow(scene, lane, xs, gap, meets)) return true;
  }
  return false;
}
function xsWithin(p, q, [lo, hi]) {
  const dy = q.y - p.y;
  if (dy === 0) return p.y < lo || p.y > hi ? void 0 : [Math.min(p.x, q.x), Math.max(p.x, q.x)];
  const ta = Math.max(0, Math.min((lo - p.y) / dy, (hi - p.y) / dy));
  const tb = Math.min(1, Math.max((lo - p.y) / dy, (hi - p.y) / dy));
  if (ta > tb) return void 0;
  const xa = p.x + (q.x - p.x) * ta;
  const xb = p.x + (q.x - p.x) * tb;
  return [Math.min(xa, xb), Math.max(xa, xb)];
}
var SHAPES = ["column", "jogAtTarget", "jogAtSource", "jogs"];
function detour(scene, r) {
  const s = scene.boxes[r.source];
  const t = scene.boxes[r.target];
  const [from, to] = r.points;
  const ys = [Math.min(from.y, to.y), Math.max(from.y, to.y)];
  const free = reachOf(s, t).flatMap((reach) => freeSpans(scene, s, t, reach, ys));
  for (const c of candidates(free, inner(s), inner(t), from.x, to.x)) {
    const placed2 = place(scene, r, c);
    if (placed2) return placed2;
  }
  return void 0;
}
function reachOf(s, t) {
  const around = (b2) => [b2.x - EVENTMODELING_METRICS.detourReach, b2.x + b2.width + EVENTMODELING_METRICS.detourReach];
  const [a, b] = [around(s), around(t)].sort((u, v) => u[0] - v[0]);
  return a[1] >= b[0] ? [[a[0], Math.max(a[1], b[1])]] : [a, b];
}
var inner = (b) => [b.x + EVENTMODELING_METRICS.detourClearance, b.x + b.width - EVENTMODELING_METRICS.detourClearance];
var meet = (a, b) => {
  if (!a) return void 0;
  const lo = Math.max(a[0], b[0]);
  const hi = Math.min(a[1], b[1]);
  return lo <= hi ? [lo, hi] : void 0;
};
var clampTo = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));
function candidates(free, source, target, fromX, toX) {
  const mid = (fromX + toX) / 2;
  const out = [];
  for (const span of free) {
    const room = {
      column: [meet(meet(span, source), target), mid],
      jogAtTarget: [meet(span, source), toX],
      jogAtSource: [meet(span, target), fromX],
      jogs: [span, mid]
    };
    for (const shape of SHAPES) {
      const [within, aim] = room[shape];
      if (!within) continue;
      const x = clampTo(aim, within);
      out.push({ shape, x, cost: Math.abs(x - fromX) + Math.abs(x - toX) });
    }
  }
  const rank = (c) => SHAPES.indexOf(c.shape);
  return out.sort((a, b) => rank(a) - rank(b) || a.cost - b.cost);
}
function freeSpans(scene, s, t, reach, ys) {
  const blocked = [];
  const c = EVENTMODELING_METRICS.detourClearance;
  const block = (r) => blocked.push([r.x - c, r.x + r.width + c]);
  for (let lane = Math.min(s.lane, t.lane) + 1; lane < Math.max(s.lane, t.lane); lane++) {
    someInRow(scene, lane, reach, c, (k) => {
      block(scene.boxes[k]);
      return false;
    });
    block(scene.lanes[lane].label);
  }
  const step = EVENTMODELING_METRICS.detourStep;
  for (const col of columnsNear(scene, [reach[0] - step, reach[1] + step]))
    if (col.span[0] < ys[1] && ys[0] < col.span[1]) blocked.push([col.x - step, col.x + step]);
  return complement(blocked, reach);
}
function complement(blocked, [from, to]) {
  blocked.sort((a, b) => a[0] - b[0]);
  const out = [];
  let x = from;
  for (const [a, b] of blocked) {
    if (a > x) out.push([x, Math.min(a, to)]);
    x = Math.max(x, b);
    if (x > to) return out;
  }
  out.push([x, to]);
  return out;
}
var cellOf = (x) => Math.floor(x / EVENTMODELING_METRICS.boxMinWidth);
function columnsNear(scene, [lo, hi]) {
  const out = [];
  for (let c = cellOf(lo); c <= cellOf(hi); c++) out.push(...scene.taken.columns.get(c) ?? []);
  return out;
}
function gapsOf(scene, s, t) {
  const up = s.lane > t.lane;
  const middle = (k) => {
    const lane = scene.lanes[k];
    return lane.y + lane.height + EVENTMODELING_METRICS.laneGap / 2;
  };
  return {
    source: up ? s.lane - 1 : s.lane,
    target: up ? t.lane : t.lane - 1,
    middle,
    away: up ? 1 : -1
  };
}
function place(scene, r, c) {
  const s = scene.boxes[r.source];
  const t = scene.boxes[r.target];
  const [from, to] = r.points;
  const start = c.shape === "column" || c.shape === "jogAtTarget" ? c.x : toward(scene, r.source, from, c.x);
  const end = c.shape === "column" || c.shape === "jogAtSource" ? c.x : toward(scene, r.target, to, c.x);
  if (!endFits(scene, r.source, from, start) || !endFits(scene, r.target, to, end))
    return void 0;
  const gaps = gapsOf(scene, s, t);
  const runs = [];
  const points = [{ x: start, y: from.y }];
  for (const [gap, a, b] of [
    [gaps.source, start, c.x],
    [gaps.target, c.x, end]
  ]) {
    if (a === b) continue;
    const run = freeRun(scene, gap, [Math.min(a, b), Math.max(a, b)], runs);
    if (!run) return void 0;
    runs.push(run);
    const y = gaps.middle(gap) + gaps.away * run.level * EVENTMODELING_METRICS.detourRunStep;
    points.push({ x: a, y }, { x: b, y });
  }
  points.push({ x: end, y: to.y });
  if (!verticalsFree(scene, points, [from.x, to.x])) return void 0;
  take(scene, r, runs, points);
  return points;
}
function verticals(points) {
  const out = [];
  for (let k = 1; k < points.length; k++) {
    const p = points[k - 1];
    const q = points[k];
    if (p.x === q.x && p.y !== q.y)
      out.push({ x: p.x, span: [Math.min(p.y, q.y), Math.max(p.y, q.y)] });
  }
  return out;
}
function verticalsFree(scene, points, kept) {
  return verticals(points).every(({ x, span }) => {
    const beside = (c) => kept.includes(x) ? c.x !== x : Math.abs(c.x - x) >= EVENTMODELING_METRICS.detourStep;
    return columnsNear(scene, [x - EVENTMODELING_METRICS.detourStep, x + EVENTMODELING_METRICS.detourStep]).every(
      (c) => beside(c) || c.span[1] <= span[0] || span[1] <= c.span[0]
    );
  });
}
var LEVELS = [0, 1, -1].filter(
  (level) => Math.abs(level) * EVENTMODELING_METRICS.detourRunStep <= EVENTMODELING_METRICS.laneGap / 2 - EVENTMODELING_METRICS.detourRunMargin
);
var runKey = (gap, level) => `${gap}|${level}`;
function freeRun(scene, gap, span, own) {
  const apart = (o) => o.span[1] + EVENTMODELING_METRICS.detourStep <= span[0] || span[1] + EVENTMODELING_METRICS.detourStep <= o.span[0];
  for (const level of LEVELS) {
    if (own.some((o) => o.gap === gap && o.level === level && !apart(o))) continue;
    const list = scene.taken.runs.get(runKey(gap, level)) ?? [];
    const i = firstRunAfter(list, span[0]);
    const before = list[i - 1];
    const after = list[i];
    if ((!before || apart(before)) && (!after || apart(after))) return { gap, level, span };
  }
  return void 0;
}
function firstRunAfter(list, x) {
  let a = 0;
  let b = list.length;
  while (a < b) {
    const mid = a + b >> 1;
    if (list[mid].span[0] < x) a = mid + 1;
    else b = mid;
  }
  return a;
}
function toward(scene, k, at, x) {
  const near = clampTo(x, inner(scene.boxes[k]));
  return endFits(scene, k, at, near) ? near : at.x;
}
function inLoop(scene, k, y, x) {
  const loop = scene.loops.get(k);
  if (!loop || y !== loop.y) return false;
  return x > loop.x - EVENTMODELING_METRICS.detourStep && x < loop.x + loop.width + EVENTMODELING_METRICS.detourStep;
}
function endFits(scene, k, was, x) {
  if (x === was.x) return true;
  if (inLoop(scene, k, was.y, x)) return false;
  const others = endsAt(scene, k, was.y) ?? [];
  let own = false;
  for (const o of others) {
    if (!own && o === was.x) {
      own = true;
      continue;
    }
    if (Math.abs(o - x) < EVENTMODELING_METRICS.detourStep) return false;
  }
  return true;
}
function take(scene, r, runs, points) {
  for (const run of runs) {
    const key = runKey(run.gap, run.level);
    const list = scene.taken.runs.get(key) ?? [];
    list.splice(firstRunAfter(list, run.span[0]), 0, run);
    scene.taken.runs.set(key, list);
  }
  for (const col of verticals(points)) {
    const cell = cellOf(col.x);
    const list = scene.taken.columns.get(cell) ?? [];
    list.push(col);
    scene.taken.columns.set(cell, list);
  }
  moveEnd(scene, r.source, r.points[0], points[0]);
  moveEnd(scene, r.target, r.points[1], points[points.length - 1]);
}
function moveEnd(scene, k, was, now) {
  const list = endsAt(scene, k, was.y);
  const i = list ? list.indexOf(was.x) : -1;
  if (list && i >= 0) list.splice(i, 1, now.x);
}

// diagram-eventmodeling/src/layout/self-loop.ts
function segmentMeets(p, q, r) {
  return clipSegment(
    p,
    { x: q.x - p.x, y: q.y - p.y },
    { x0: r.x, y0: r.y, x1: r.x + r.width, y1: r.y + r.height }
  ) !== void 0;
}
function upward(r, boxes, lanes) {
  const s = boxes[r.source];
  const t = boxes[r.target];
  if (s.lane === t.lane) return void 0;
  return (lanes[s.lane]?.y ?? 0) > (lanes[t.lane]?.y ?? 0);
}
function planDepartures(relations2, boxes, lanes, underBoxes) {
  const { tops, bottoms, looped } = collectSides(relations2, boxes, lanes);
  const departures = freeDepartures(tops, bottoms, looped, boxes);
  const arrivals = collectArrivals(relations2, boxes, lanes, looped, departures);
  const loops = /* @__PURE__ */ new Map();
  for (const box of looped) {
    const s = boxes[box];
    const downs = sortOutgoing(bottoms.get(box) ?? []);
    const chosen = chooseLoop(s, downs, arrivals.get(box) ?? [], underBoxes.has(box));
    loops.set(box, chosen.legs);
    for (const d of chosen.placed) departures.set(d.k, d.fromX);
  }
  return { departures, loops };
}
var sortOutgoing = (list) => [...list].sort((a, b) => a.targetX - b.targetX || a.k - b.k);
function collectSides(relations2, boxes, lanes) {
  const tops = /* @__PURE__ */ new Map();
  const bottoms = /* @__PURE__ */ new Map();
  const looped = /* @__PURE__ */ new Set();
  for (const [k, r] of relations2.entries()) {
    if (r.source === r.target) {
      looped.add(r.source);
      continue;
    }
    const up = upward(r, boxes, lanes);
    if (up === void 0) continue;
    const t = boxes[r.target];
    const side = up ? tops : bottoms;
    const list = side.get(r.source) ?? [];
    list.push({
      k,
      targetX: t.x + share(t.width, TARGET_ANCHOR),
      targetY: up ? t.y + t.height : t.y
    });
    side.set(r.source, list);
  }
  return { tops, bottoms, looped };
}
function freeDepartures(tops, bottoms, looped, boxes) {
  const out = /* @__PURE__ */ new Map();
  const place2 = (box, list) => {
    const s = boxes[box];
    const ordered = sortOutgoing(list);
    for (const [i, { k }] of ordered.entries())
      out.set(k, s.x + departure(s.width, i, ordered.length));
  };
  for (const [box, list] of tops.entries()) place2(box, list);
  for (const [box, list] of bottoms.entries()) if (!looped.has(box)) place2(box, list);
  return out;
}
function collectArrivals(relations2, boxes, lanes, looped, departures) {
  const arrivals = /* @__PURE__ */ new Map();
  for (const [k, r] of relations2.entries()) {
    if (!looped.has(r.target) || upward(r, boxes, lanes) !== true) continue;
    const fromX = departures.get(k);
    if (fromX === void 0) continue;
    const list = arrivals.get(r.target) ?? [];
    list.push({ fromX, fromY: boxes[r.source].y });
    arrivals.set(r.target, list);
  }
  return arrivals;
}
function loopLegs(s, side) {
  if (side === "right") {
    const to = s.x + s.width - EVENTMODELING_METRICS.selfLoopInset;
    return [to - EVENTMODELING_METRICS.selfLoopWidth, to];
  }
  if (side === "left") {
    const to = s.x + EVENTMODELING_METRICS.selfLoopInset;
    return [to + EVENTMODELING_METRICS.selfLoopWidth, to];
  }
  const from = s.x + (s.width - EVENTMODELING_METRICS.selfLoopWidth) / 2;
  return [from, from + EVENTMODELING_METRICS.selfLoopWidth];
}
function loopRect(s, [from, to], pad = 0) {
  const lo = Math.min(from, to) - pad;
  const hi = Math.max(from, to) + pad;
  return { x: lo, y: s.y + s.height, width: hi - lo, height: EVENTMODELING_METRICS.selfLoopDepth };
}
function clearsDowns(s, legs, placed2) {
  const box = loopRect(s, legs);
  const bottom = s.y + s.height;
  return placed2.every(
    (d) => !segmentMeets({ x: d.fromX, y: bottom }, { x: d.targetX, y: d.targetY }, box)
  );
}
function clearsUps(s, legs, ups) {
  const box = loopRect(s, legs, EVENTMODELING_METRICS.headWidth / 2);
  const target = { x: s.x + share(s.width, TARGET_ANCHOR), y: s.y + s.height };
  return ups.every((u) => !segmentMeets({ x: u.fromX, y: u.fromY }, target, box));
}
function chooseLoop(s, downs, ups, hasUnder) {
  const rightLegs = loopLegs(s, "right");
  const rightPlaced = downs.map((d, i) => ({
    ...d,
    fromX: s.x + departureBeforeLoop(s.width, i, downs.length)
  }));
  if (clearsDowns(s, rightLegs, rightPlaced)) return { legs: rightLegs, placed: rightPlaced };
  const placed2 = downs.map((d, i) => ({ ...d, fromX: s.x + departure(s.width, i, downs.length) }));
  const leftLegs = loopLegs(s, "left");
  if (hasUnder || clearsUps(s, leftLegs, ups)) return { legs: leftLegs, placed: placed2 };
  const centerLegs = loopLegs(s, "center");
  return { legs: clearsUps(s, centerLegs, ups) ? centerLegs : leftLegs, placed: placed2 };
}

// diagram-eventmodeling/src/layout/swimlane.ts
var laneId = (k) => `lane${k}`;
var boxId = (k) => `box${k}`;
var relationId2 = (k) => `relation${k}`;
function graphOf({ structure, sized, laneLabel }) {
  const pad = EVENTMODELING_METRICS.lanePadding;
  return {
    direction: "LR",
    groups: structure.lanes.map((lane, k) => {
      const label2 = laneLabel(lane.label);
      return {
        id: laneId(k),
        padding: { top: pad, right: pad, bottom: pad, left: pad },
        title: { width: label2.width, height: label2.height }
      };
    }),
    nodes: sized.map((b, k) => ({
      id: boxId(k),
      width: b.width,
      height: b.height,
      parent: laneId(b.lane)
    })),
    edges: structure.relations.map((r, k) => ({
      id: relationId2(k),
      source: boxId(r.source),
      target: boxId(r.target),
      minLen: 1
    })),
    spacing: {
      node: 2 * EVENTMODELING_METRICS.boxPadding + EVENTMODELING_METRICS.laneGap,
      rank: 2 * (EVENTMODELING_METRICS.boxPadding + EVENTMODELING_METRICS.lanePadding),
      edge: EVENTMODELING_METRICS.boxPadding
    }
  };
}
var topLeft = (r) => ({
  x: r.x - r.width / 2,
  y: r.y - r.height / 2,
  width: r.width,
  height: r.height
});
function lanesOf(input, model) {
  return input.structure.lanes.map((lane, k) => {
    const group = model.groups.get(laneId(k));
    const text = input.laneLabel(lane.label);
    const labelAt = { x: group.title.x, y: group.title.y };
    return {
      index: lane.index,
      band: lane.band,
      ...lane.namespace === void 0 ? {} : { namespace: lane.namespace },
      id: `lane:${lane.index}`,
      ...topLeft(group),
      labelAt,
      label: {
        x: labelAt.x - text.height / 2,
        y: labelAt.y - text.width / 2,
        width: text.height,
        height: text.width,
        text
      },
      turned: true
    };
  });
}
function routeOf(source, target, self) {
  if (self) return "self";
  if (source.lane === target.lane) return "along";
  return source.lane < target.lane ? "down" : "up";
}
function head(points) {
  const tip = points[points.length - 1];
  const from = points[points.length - 2] ?? tip;
  const length = Math.hypot(tip.x - from.x, tip.y - from.y);
  return length > 0 ? headAt(tip, (tip.x - from.x) / length, (tip.y - from.y) / length) : headAt(tip, 0, 1);
}
function frameLayers(sized) {
  const layers = {};
  const nextFree = /* @__PURE__ */ new Map();
  let previous = 0;
  for (const [k, b] of sized.entries()) {
    const layer = Math.max(previous, nextFree.get(b.lane) ?? 0);
    layers[boxId(k)] = layer;
    nextFree.set(b.lane, layer + 1);
    previous = layer;
  }
  return layers;
}
function swimlaneEventModel(input) {
  const { structure, sized, config, font, look, padding } = input;
  const model = swimlaneInLayers(graphOf(input), frameLayers(sized), { config });
  const lanes = lanesOf(input, model);
  const boxes = sized.map((b, k) => {
    const rect = topLeft(model.nodes.get(boxId(k)));
    return { ...b, ...rect, ...input.placeText(k, rect) };
  });
  const relations2 = structure.relations.map((r, k) => {
    const points = model.edges.get(relationId2(k)).points.map(({ x, y }) => ({ x, y }));
    return {
      source: r.source,
      target: r.target,
      inferred: r.inferred,
      id: r.id,
      ...r.astId === void 0 ? {} : { astId: r.astId },
      route: routeOf(sized[r.source], sized[r.target], r.source === r.target),
      points,
      head: head(points)
    };
  });
  return {
    font,
    ...look,
    lanes,
    boxes,
    relations: relations2,
    padding,
    bounds: growRect(unionRects(drawn(lanes, boxes, relations2)), padding)
  };
}

// diagram-eventmodeling/src/layout/under.ts
var bottomOf = (b) => EVENTMODELING_METRICS.lanePadding + b.height;
function planUnder(relations2, boxes, laneCount) {
  const rows = Array.from({ length: laneCount }, () => []);
  const place2 = [];
  for (const [k, b] of boxes.entries()) {
    const row = rows[b.lane];
    place2.push(row.length);
    row.push(k);
  }
  const depth = rows.map(() => 0);
  const looped = /* @__PURE__ */ new Set();
  for (const { source, target } of relations2) {
    const b = boxes[source];
    if (source !== target || !b) continue;
    looped.add(source);
    depth[b.lane] = Math.max(depth[b.lane] ?? 0, bottomOf(b) + EVENTMODELING_METRICS.selfLoopDepth);
  }
  const arcs = arcsOf(relations2, boxes, place2);
  const taken = rows.map((row) => row.map(() => 0));
  for (const arc of arcs) {
    const row = rows[arc.lane];
    arc.depth = channel(arc, row, taken[arc.lane], boxes, looped);
    depth[arc.lane] = Math.max(depth[arc.lane] ?? 0, arc.depth);
  }
  spreadLegs(arcs, rows, boxes);
  const routes = /* @__PURE__ */ new Map();
  for (const arc of arcs)
    routes.set(arc.index, {
      from: arc.forward ? arc.left : arc.right,
      to: arc.forward ? arc.right : arc.left,
      depth: arc.depth
    });
  return { routes, depth };
}
function arcsOf(relations2, boxes, place2) {
  const arcs = [];
  for (const [index, { source, target }] of relations2.entries()) {
    const s = boxes[source];
    const t = boxes[target];
    if (!s || !t || s.lane !== t.lane) continue;
    const from = place2[source] ?? 0;
    const to = place2[target] ?? 0;
    const a = Math.min(from, to);
    const b = Math.max(from, to);
    if (b - a > 1)
      arcs.push({ index, lane: s.lane, a, b, forward: from < to, depth: 0, left: 0, right: 0 });
  }
  return arcs.sort((p, q) => p.b - p.a - (q.b - q.a) || p.a - q.a);
}
function channel(arc, row, gaps, boxes, looped) {
  let y = 0;
  for (let p = arc.a; p <= arc.b; p++) {
    const k = row[p];
    const box = boxes[k];
    y = Math.max(y, bottomOf(box) + EVENTMODELING_METRICS.underDrop);
    if (looped.has(k)) y = Math.max(y, bottomOf(box) + EVENTMODELING_METRICS.selfLoopDepth + EVENTMODELING_METRICS.underStep);
  }
  for (let p = arc.a; p < arc.b; p++) {
    const g = gaps[p] ?? 0;
    if (g > 0) y = Math.max(y, g + EVENTMODELING_METRICS.underStep);
  }
  for (let p = arc.a; p < arc.b; p++) gaps[p] = Math.max(gaps[p] ?? 0, y);
  return y;
}
function spreadLegs(arcs, rows, boxes) {
  const ends = /* @__PURE__ */ new Map();
  const add = (k, end) => {
    const list = ends.get(k);
    if (list) list.push(end);
    else ends.set(k, [end]);
  };
  for (const arc of arcs) {
    const row = rows[arc.lane];
    add(row[arc.a], { arc, right: true });
    add(row[arc.b], { arc, right: false });
  }
  const rank = (e) => e.right ? -e.arc.depth : e.arc.depth;
  for (const [k, list] of ends) {
    const box = boxes[k];
    list.sort((p, q) => Number(p.right) - Number(q.right) || rank(p) - rank(q));
    const lo = share(box.width, TARGET_ANCHOR);
    const room = share(box.width, SOURCE_ANCHOR) - lo;
    for (const [i, { arc, right }] of list.entries()) {
      const x = box.x + lo + room * (i + 1) / (list.length + 1);
      if (right) arc.left = x;
      else arc.right = x;
    }
  }
}

// diagram-eventmodeling/src/layout/layout.ts
function weighted(value) {
  if (value === "bold") return { style: Style.Bold, weight: FONT_WEIGHT };
  const n = Number(value);
  return { style: 0, weight: Number.isFinite(n) ? n : FONT_WEIGHT };
}
function spaced(label2, spacing) {
  if (spacing === 0) return label2;
  const widths = label2.widths.map((w, k) => {
    let chars = 0;
    for (const run of label2.lines[k] ?? []) chars += [...run.text].length;
    return w + spacing * chars;
  });
  return { ...label2, widths, width: Math.max(0, ...widths) };
}
function environment(font, { measurer, inline, theme: theme2, units, config }) {
  const options = { inline: tagsOnly(inline) };
  const label2 = (text, wrap, key, style, role) => layoutLabel(text, key, wrap, measurer, { ...options, style, role });
  const name = weighted(theme2.value("emNameFontWeight"));
  const nameFont = { ...font, weight: name.weight };
  const lane = weighted(theme2.value("emSwimlaneLabelFontWeight"));
  const laneFont = {
    family: font.family,
    size: theme2.number("emSwimlaneLabelFontSize"),
    weight: lane.weight
  };
  const laneSpacing = theme2.number("emSwimlaneLabelLetterSpacing");
  return {
    data: units?.id === "cell" && config.ascii?.charset === "ascii" ? (text, wrap) => layoutLiteralLine(text, font, wrap, measurer, Style.Mono) : (text, wrap) => label2(literal(text), wrap, font, Style.Mono, "node"),
    name: (text, wrap) => label2(text, wrap, nameFont, name.style, "node"),
    laneLabel: (text) => spaced(label2(text, Infinity, laneFont, lane.style, "group"), laneSpacing),
    monoWidth: (text) => measurer.width(text, font, Style.Mono),
    look: {
      radius: theme2.number("emBoxRadius"),
      laneRadius: theme2.number("emSwimlaneRadius"),
      ...name.weight === FONT_WEIGHT ? {} : { nameWeight: name.weight },
      laneFont,
      laneSpacing
    }
  };
}
function sizeBoxes(model, structure, env) {
  const laneRight = structure.lanes.map(() => void 0);
  const laneTallest = structure.lanes.map(() => 0);
  const sized = [];
  const texts = [];
  let previous;
  for (const box of structure.boxes) {
    const frame = model.frames[box.frame];
    const text = boxText(env, box.name, box.data);
    const width = clamp(text.width + 2 * EVENTMODELING_METRICS.boxTextPadding, EVENTMODELING_METRICS.boxMinWidth, EVENTMODELING_METRICS.boxMaxWidth);
    const height = clamp(text.height + 2 * EVENTMODELING_METRICS.boxTextPadding, EVENTMODELING_METRICS.boxMinHeight, EVENTMODELING_METRICS.boxMaxHeight);
    const w = width + 2 * EVENTMODELING_METRICS.boxPadding;
    const h = height + 2 * EVENTMODELING_METRICS.boxPadding;
    const right = laneRight[box.lane];
    let x = EVENTMODELING_METRICS.contentStartX;
    if (previous) {
      const stagger = previous.x + previous.width + 2 * EVENTMODELING_METRICS.boxPadding - EVENTMODELING_METRICS.boxOverlap;
      x = right === void 0 ? stagger : Math.max(stagger, right + EVENTMODELING_METRICS.boxPadding);
    }
    laneRight[box.lane] = x + w;
    laneTallest[box.lane] = Math.max(laneTallest[box.lane] ?? 0, h);
    previous = { x, width: w };
    texts.push(text);
    sized.push({
      frame: box.frame,
      ast: frame.astId,
      kind: frame.kind,
      lane: box.lane,
      x,
      width: w,
      height: h,
      ...text.clipped ? { clipped: true } : {}
    });
  }
  return { sized, texts, laneTallest };
}
function layoutEventModel(model, ctx) {
  const font = {
    family: ctx.theme.value("fontFamily"),
    size: ctx.theme.number("fontSize"),
    weight: FONT_WEIGHT
  };
  const env = environment(font, ctx);
  const { padding } = eventModelingConfig(ctx.config.eventmodeling, ctx.warn ?? ignore);
  const structure = eventModelStructure(model);
  const { sized, texts, laneTallest } = sizeBoxes(model, structure, env);
  if (ctx.config.layout === "swimlane")
    return swimlaneEventModel({
      structure,
      sized,
      laneLabel: (label2) => env.laneLabel(label2),
      placeText: (k, rect) => placeText(texts[k], rect),
      config: ctx.config,
      font,
      look: env.look,
      padding
    });
  let maxR = 0;
  for (const b of sized) maxR = Math.max(maxR, b.x + b.width + EVENTMODELING_METRICS.boxPadding);
  const under = planUnder(structure.relations, sized, structure.lanes.length);
  const lanes = [];
  let y = 0;
  for (const [k, lane] of structure.lanes.entries()) {
    const fit = Math.max(EVENTMODELING_METRICS.laneMinHeight, laneTallest[k] ?? 0) + 2 * EVENTMODELING_METRICS.lanePadding;
    const height = Math.max(fit, under.depth[k] + EVENTMODELING_METRICS.lanePadding);
    const text = env.laneLabel(lane.label);
    const labelAt = { x: EVENTMODELING_METRICS.laneLabelX, y: y + EVENTMODELING_METRICS.laneLabelY };
    lanes.push({
      index: lane.index,
      band: lane.band,
      ...lane.namespace === void 0 ? {} : { namespace: lane.namespace },
      id: `lane:${lane.index}`,
      x: 0,
      y,
      width: maxR + EVENTMODELING_METRICS.lanePadding,
      height,
      labelAt,
      label: placed(text, labelAt.x, labelAt.y - text.baseline)
    });
    y += height + EVENTMODELING_METRICS.laneGap;
  }
  const boxes = sized.map((b, k) => {
    const top = (lanes[b.lane]?.y ?? 0) + EVENTMODELING_METRICS.lanePadding;
    return { ...b, y: top, ...placeText(texts[k], { ...b, y: top }) };
  });
  const { departures, loops } = planDepartures(
    structure.relations,
    boxes,
    lanes,
    underBoxesOf(under.routes, structure.relations)
  );
  const first = structure.relations.map(
    (r, k) => relationOf(r, boxes, lanes, under.routes.get(k), departures.get(k), loops.get(r.source))
  );
  const lines = detourRoutes(first, boxes, lanes);
  const relations2 = first.map((r, k) => {
    const { points, noDetour } = lines[k];
    return { ...r, points, head: headOf(points), ...noDetour ? { noDetour } : {} };
  });
  return {
    font,
    ...env.look,
    lanes,
    boxes,
    relations: relations2,
    padding,
    bounds: growRect(union(drawn(lanes, boxes, relations2)), padding)
  };
}
var ignore = () => void 0;
function underBoxesOf(routes, relations2) {
  const out = /* @__PURE__ */ new Set();
  for (const k of routes.keys()) {
    const r = relations2[k];
    out.add(r.source);
    out.add(r.target);
  }
  return out;
}
var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
var placed = (text, x, y) => ({
  x,
  y,
  width: text.width,
  height: text.height,
  text
});
function boxText(env, name, data2) {
  const room = EVENTMODELING_METRICS.boxMaxHeight - 2 * EVENTMODELING_METRICS.boxTextPadding;
  const fullName = env.name(name, EVENTMODELING_METRICS.textWrap);
  const nameLabel = upTo(fullName, room);
  const gap = nameLabel.lineHeight;
  const fullData = data2 === void 0 || data2 === "" ? void 0 : dataLabel(env, data2);
  const dataLabelFit = fullData === void 0 ? void 0 : upTo(fullData, room - nameLabel.height - gap);
  const shown = dataLabelFit && dataLabelFit.lines.length > 0 ? dataLabelFit : void 0;
  const clipped = nameLabel.lines.length < fullName.lines.length || fullData !== void 0 && (shown?.lines.length ?? 0) < fullData.lines.length;
  return {
    name: nameLabel,
    ...shown ? { data: shown } : {},
    gap,
    width: Math.max(nameLabel.width, shown?.width ?? 0),
    // Clipped text keeps the box at its greatest height, as in v12.
    height: clipped ? room : nameLabel.height + (shown ? gap + shown.height : 0),
    clipped
  };
}
var ESCAPES = { "&": "&amp;", "<": "&lt;", "\\": "&#92;" };
var MARKUP = /[&<\\]/g;
var BLANKS = /[ \t]/g;
var literal = (text) => text.replace(MARKUP, (m) => ESCAPES[m] ?? m).replace(BLANKS, "\xA0");
function dataLabel(env, text) {
  const lines = [];
  const indents = [];
  const widths = [];
  let lineHeight = 0;
  let baseline = 0;
  for (const written of text.split("\n")) {
    const source = expandTabs(written);
    const body = source.trimStart();
    const lead = source.slice(0, source.length - body.length);
    const indent = lead === "" ? 0 : Math.min(env.monoWidth(lead), EVENTMODELING_METRICS.textWrap / 2);
    const label2 = env.data(body, EVENTMODELING_METRICS.textWrap - indent);
    lineHeight = label2.lineHeight;
    baseline = label2.baseline;
    if (label2.lines.length === 0) {
      lines.push([]);
      indents.push(0);
      widths.push(0);
      continue;
    }
    for (const [i, line] of label2.lines.entries()) {
      lines.push(line);
      indents.push(indent + (label2.indents[i] ?? 0));
      widths.push(indent + (label2.widths[i] ?? 0));
    }
  }
  return measured({ lines, indents, widths, lineHeight, baseline, left: true });
}
function measured({
  lines,
  indents,
  widths,
  lineHeight,
  baseline,
  left
}) {
  let width = 0;
  for (const w of widths) width = Math.max(width, w);
  return {
    lines,
    indents,
    widths,
    width,
    height: lines.length * lineHeight,
    lineHeight,
    baseline,
    ...left ? { left } : {}
  };
}
function upTo(label2, room) {
  if (label2.height <= room) return label2;
  const n = label2.lineHeight > 0 ? Math.max(0, Math.floor(room / label2.lineHeight)) : 0;
  return measured({
    lines: label2.lines.slice(0, n),
    indents: label2.indents.slice(0, n),
    widths: label2.widths.slice(0, n),
    lineHeight: label2.lineHeight,
    baseline: label2.baseline,
    left: label2.left === true
  });
}
function placeText(text, { x, y, width, height }) {
  const inset = EVENTMODELING_METRICS.boxPadding + EVENTMODELING_METRICS.boxTextPadding;
  const top = y + (height - text.height) / 2;
  const name = placed(text.name, x + (width - text.name.width) / 2, top);
  if (!text.data) return { name };
  return { name, data: placed(text.data, x + inset, top + text.name.height + text.gap) };
}
function relationOf(r, boxes, lanes, below, leaves, legs) {
  const s = boxes[r.source];
  const t = boxes[r.target];
  const laneTop = lanes[s.lane]?.y ?? 0;
  const [route, points] = bentRoute(r, s, t, laneTop, below, legs) ?? straightRoute(s, t, upward(r, boxes, lanes), leaves);
  return {
    source: r.source,
    target: r.target,
    inferred: r.inferred,
    id: r.id,
    ...r.astId === void 0 ? {} : { astId: r.astId },
    route,
    points
  };
}
function bentRoute(r, s, t, laneTop, below, legs) {
  if (r.source === r.target) {
    const [from, end] = legs;
    return ["self", underRow(s, s, from, end, s.y + s.height + EVENTMODELING_METRICS.selfLoopDepth)];
  }
  if (!below) return void 0;
  return ["under", underRow(s, t, below.from, below.to, laneTop + below.depth)];
}
function straightRoute(s, t, up, leaves) {
  if (up === void 0)
    return [
      "along",
      [
        { x: s.x + s.width, y: s.y + s.height / 2 },
        { x: t.x, y: t.y + t.height / 2 }
      ]
    ];
  return [
    up ? "up" : "down",
    [
      { x: leaves ?? s.x + share(s.width, SOURCE_ANCHOR), y: up ? s.y : s.y + s.height },
      { x: t.x + share(t.width, TARGET_ANCHOR), y: up ? t.y + t.height : t.y }
    ]
  ];
}
function underRow(s, t, from, to, channel2) {
  return [
    { x: from, y: s.y + s.height },
    { x: from, y: channel2 },
    { x: to, y: channel2 },
    { x: to, y: t.y + t.height }
  ];
}
function headOf(points) {
  const tip = points[points.length - 1];
  const from = points[points.length - 2] ?? tip;
  const dx = tip.x - from.x;
  const dy = tip.y - from.y;
  const length = Math.hypot(dx, dy);
  return headAt(tip, length > 0 ? dx / length : 0, length > 0 ? dy / length : 1);
}
var union = unionRects;

// diagram-eventmodeling/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `eventmodeling`, before `%%`, a `\s` character or the end (else it is an `Id`). */
  Header: F,
  // The word keywords. Each is a keyword only as a whole `[_a-zA-Z][\w_]*` run (EM_ID is its
  // longer alternative): `tf01` and `evtA` are names.
  Resetframe: F + 1,
  Readmodel: F + 2,
  Processor: F + 3,
  Timeframe: F + 4,
  Command: F + 5,
  Entity: F + 6,
  Event: F + 7,
  Jsobj: F + 8,
  Figma: F + 9,
  Given: F + 10,
  Json: F + 11,
  Salt: F + 12,
  Html: F + 13,
  Text: F + 14,
  Data: F + 15,
  Note: F + 16,
  When: F + 17,
  Then: F + 18,
  Rmo: F + 19,
  Cmd: F + 20,
  Evt: F + 21,
  Pcr: F + 22,
  Uri: F + 23,
  /** `->>`. */
  Arrow: F + 24,
  Gwt: F + 25,
  Ui: F + 26,
  Md: F + 27,
  Tf: F + 28,
  /** `[[`. */
  OpenRef: F + 29,
  /** `]]`. */
  CloseRef: F + 30,
  Rf: F + 31,
  /** The backtick around a data type. */
  Backtick: F + 32,
  /** `.`. */
  Dot: F + 33,
  /** EM_ID: `[_a-zA-Z][\w_]*`, ASCII only. */
  Id: F + 34,
  /** EM_FID: one to three digits (`1234` is `123` then `4`). */
  FrameId: F + 35,
  /**
   * EM_DATA_INLINE: `{` to the last `}` on its line, or `"` or `'` to the last of its kind on
   * its line (regex `.`: LF, CR, U+2028 and U+2029 end a line). Greedy: it takes later frames.
   */
  DataInline: F + 36,
  /**
   * EM_DATA_BLOCK: `{`, blanks, a line break, then up to a `}` that starts a line and ends at a
   * line break (taken), a `\s` character or the end.
   */
  DataBlock: F + 37,
  /** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
  AccDescr: F + 38,
  /** `accTitle: …` to `%%` or the line end, with the blanks before it. */
  AccTitle: F + 39,
  /** `title …` to `%%` or the line end (or `title` alone), with the blanks before it. */
  Title: F + 40,
  /** A `---` … `---` block in the body (EM_YAML). Hidden in v12: trivia. */
  Yaml: F + 41,
  /** `/* … *\/` (EM_ML_COMMENT). Hidden in v12: trivia. */
  BlockComment: F + 42,
  /** `//` to the line end (EM_SL_COMMENT). Hidden in v12: trivia. */
  LineComment: F + 43
};
var KEYWORDS = /* @__PURE__ */ new Map([
  ["resetframe", T.Resetframe],
  ["readmodel", T.Readmodel],
  ["processor", T.Processor],
  ["timeframe", T.Timeframe],
  ["command", T.Command],
  ["entity", T.Entity],
  ["event", T.Event],
  ["jsobj", T.Jsobj],
  ["figma", T.Figma],
  ["given", T.Given],
  ["json", T.Json],
  ["salt", T.Salt],
  ["html", T.Html],
  ["text", T.Text],
  ["data", T.Data],
  ["note", T.Note],
  ["when", T.When],
  ["then", T.Then],
  ["rmo", T.Rmo],
  ["cmd", T.Cmd],
  ["evt", T.Evt],
  ["pcr", T.Pcr],
  ["uri", T.Uri],
  ["gwt", T.Gwt],
  ["ui", T.Ui],
  ["md", T.Md],
  ["tf", T.Tf],
  ["rf", T.Rf]
]);
var KINDS = {
  [T.Ui]: "ui",
  [T.Pcr]: "pcr",
  [T.Processor]: "pcr",
  [T.Cmd]: "cmd",
  [T.Command]: "cmd",
  [T.Rmo]: "rmo",
  [T.Readmodel]: "rmo",
  [T.Evt]: "evt",
  [T.Event]: "evt"
};
var KIND_LIST = [
  T.Ui,
  T.Pcr,
  T.Processor,
  T.Cmd,
  T.Command,
  T.Rmo,
  T.Readmodel,
  T.Evt,
  T.Event
];
var DATA_TYPES = [
  T.Json,
  T.Jsobj,
  T.Figma,
  T.Salt,
  T.Uri,
  T.Md,
  T.Html,
  T.Text
];
var TEXT_WORD = {
  [T.Title]: "title",
  [T.AccTitle]: "accTitle",
  [T.AccDescr]: "accDescr"
};
var EVENTMODELING_TRIVIA = /* @__PURE__ */ kindSet(
  Kind.Comment,
  Kind.Directive,
  T.Yaml,
  T.BlockComment,
  T.LineComment
);
var LANGIUM_NAMES = {
  [T.Header]: "eventmodeling",
  ...Object.fromEntries([...KEYWORDS].map(([word, kind]) => [kind, word])),
  [T.Arrow]: "->>",
  [T.OpenRef]: "[[",
  [T.CloseRef]: "]]",
  [T.Backtick]: "`",
  [T.Dot]: ".",
  [T.Id]: "EM_ID",
  [T.FrameId]: "EM_FID",
  [T.DataInline]: "EM_DATA_INLINE",
  [T.DataBlock]: "EM_DATA_BLOCK",
  [T.AccDescr]: "EM_ACC_DESCR",
  [T.AccTitle]: "EM_ACC_TITLE",
  [T.Title]: "EM_TITLE",
  [T.Yaml]: "EM_YAML",
  [Kind.Directive]: "EM_DIRECTIVE",
  [Kind.Comment]: "EM_SINGLE_LINE_COMMENT",
  [T.BlockComment]: "EM_ML_COMMENT",
  [T.LineComment]: "EM_SL_COMMENT",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-eventmodeling/src/parser/lexer.ts
var HEADER = "eventmodeling";
var OPENERS = [LBRACE, DQUOTE, APOSTROPHE];
var CLOSERS = [RBRACE, DQUOTE, APOSTROPHE];
var OPTIONS = {
  accDescr: T.AccDescr,
  accTitle: T.AccTitle,
  title: T.Title,
  yaml: T.Yaml,
  charsPerToken: 4,
  // v12 lexed `withComments`, which it never trimmed: EM_WS takes leading blanks.
  trim: false
};
function lex(src, from, view) {
  return new EventModelingLexer(src, from, view, OPTIONS).run();
}
var EventModelingLexer = class extends RuleLexer {
  // Memos that keep failed or repeated scans linear.
  lineEnds = { from: -1, at: UNSET };
  /** By closer, as {@link CLOSERS}. */
  lastOnLine = [0, 1, 2].map(() => ({
    end: -1,
    from: -1,
    last: -1
  }));
  blockClosers = { from: -1, at: UNSET };
  commentEnds = { from: -1, at: UNSET };
  /** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
  scan(p) {
    const c = this.text.charCodeAt(p);
    if (isLetter(c) || c === UNDERSCORE) return this.word(p);
    const e = this.symbol(p, c);
    if (e !== UNSET) return e;
    if (isSpace(c)) {
      const t = isBlank(c) ? this.accessibility(p) : -1;
      return t >= 0 ? t : this.match(SKIP, this.spaces(p));
    }
    return this.hidden(p, c);
  }
  /**
   * The keywords that are symbols, EM_FID and the data rules, at `p` (`c`): the end, -1 when the
   * character starts one of them and none matches, or {@link UNSET} when it starts none.
   */
  symbol(p, c) {
    const { text } = this;
    if (c === DASH) {
      return text.startsWith("->>", p) ? this.match(T.Arrow, p + 3) : this.yaml(p);
    }
    if (c === LBRACKET || c === RBRACKET) {
      if (text.charCodeAt(p + 1) !== c) return -1;
      return this.match(c === LBRACKET ? T.OpenRef : T.CloseRef, p + 2);
    }
    if (c === BACKTICK) return this.match(T.Backtick, p + 1);
    if (c === DOT) return this.match(T.Dot, p + 1);
    if (isDigit(c)) {
      let j = p + 1;
      while (j < p + 3 && isDigit(text.charCodeAt(j))) j++;
      return this.match(T.FrameId, j);
    }
    const closer = OPENERS.indexOf(c);
    if (closer < 0) return UNSET;
    const e = this.inline(p, closer);
    return e >= 0 || c !== LBRACE ? e : this.block(p);
  }
  /** The hidden rules after EM_WS: EM_YAML is {@link symbol}'s, then `%%` and `/` comments. */
  hidden(p, c) {
    const d = this.text.charCodeAt(p + 1);
    if (c === PERCENT && d === PERCENT) {
      const e = this.directive(p);
      return e >= 0 ? e : this.match(Kind.Comment, this.lineEnd(p + 2));
    }
    if (c !== SLASH) return -1;
    if (d === STAR) return this.blockComment(p);
    return d === SLASH ? this.match(T.LineComment, this.lineEnd(p + 2)) : -1;
  }
  // --- Rules --------------------------------------------------------------------------------
  /**
   * A word run from a letter or `_`: the keyword it equals, else EM_ID (every keyword's longer
   * alternative). `eventmodeling` needs `(?:(?=%%)|(?!\S))` after it.
   */
  word(p) {
    const { text } = this;
    let j = p + 1;
    while (isWord(text.charCodeAt(j))) j++;
    const word = text.slice(p, j);
    if (word === HEADER) {
      const c = text.charCodeAt(j);
      const ok = j >= this.n || isSpace(c) || c === PERCENT && text.charCodeAt(j + 1) === PERCENT;
      return this.match(ok ? T.Header : T.Id, j);
    }
    return this.match(KEYWORDS.get(word) ?? T.Id, j);
  }
  /**
   * EM_DATA_INLINE from `p`: `\{(.*)\}`, `"(.*)"` or `'(.*)'`, to the last closer of its kind
   * on the line (`which`: its index in {@link CLOSERS}).
   */
  inline(p, which) {
    const end = this.lineEndOf(p + 1);
    const memo = this.lastOnLine[which];
    if (!memo) return -1;
    if (memo.end !== end || p < memo.from) {
      const closer = CLOSERS[which];
      let last = -1;
      for (let j = end - 1; j > p; j--) {
        if (this.text.charCodeAt(j) === closer) {
          last = j;
          break;
        }
      }
      memo.end = end;
      memo.from = p;
      memo.last = last;
    }
    return memo.last > p ? this.match(T.DataInline, memo.last + 1) : -1;
  }
  /**
   * EM_DATA_BLOCK: `\{[\t ]*\r?\n(?:[\S\s]*?\r?\n)?\}(?:\r?\n|(?!\S))`. The optional group is
   * tried first: the first `}` after a line break inside the body that closes; failing that, a
   * `}` that starts the body.
   */
  block(p) {
    const b = this.blanks(p + 1);
    const nl = this.newline(b);
    if (nl === 0) return -1;
    const body = b + nl;
    const q = this.blockCloser(body + 1);
    if (q >= 0) return this.match(T.DataBlock, this.closer(q + 1));
    if (this.text.charCodeAt(body) !== RBRACE) return -1;
    const e = this.closer(body + 1);
    return e < 0 ? -1 : this.match(T.DataBlock, e);
  }
  /**
   * The first `}` at or after `q` that follows a line break and is followed by a line break, a
   * `\s` character or the end, or -1. One search serves every start before what it found.
   */
  blockCloser(q) {
    return this.search(this.blockClosers, q, (from) => {
      const { text } = this;
      for (let k = text.indexOf("}", from); k !== -1; k = text.indexOf("}", k + 1)) {
        if (isBreak(text.charCodeAt(k - 1)) && this.closer(k + 1) >= 0) return k;
      }
      return -1;
    });
  }
  /** EM_ML_COMMENT: `/\*[\s\S]*?\*\/` from `p`. */
  blockComment(p) {
    const close = this.search(this.commentEnds, p + 2, (from) => this.text.indexOf("*/", from));
    return close < 0 ? -1 : this.match(T.BlockComment, close + 2);
  }
  // --- Scans --------------------------------------------------------------------------------
  /**
   * A search for the first position at or after `q` that `find` finds, which holds for every
   * start: one search serves every later start up to what it found.
   */
  search(memo, q, find) {
    const { at } = memo;
    if (at !== UNSET && q >= memo.from && (at === -1 || q <= at)) return at;
    memo.from = q;
    memo.at = find(q);
    return memo.at;
  }
  /** The first line terminator of regex `.` (LF, CR, U+2028, U+2029) at or after `q`. */
  lineEndOf(q) {
    return this.search(this.lineEnds, q, (from) => {
      let j = from;
      while (j < this.n && !isLineEnd(this.text.charCodeAt(j))) j++;
      return j;
    });
  }
  /**
   * The length of the line break at `q` (`\r?\n` or a lone CR, which v12 read as LF), or 0. A
   * CR that ends the source is one break on its own, not a CRLF with the appended line break.
   */
  newline(q) {
    return this.newlineInSource(q);
  }
};

// diagram-eventmodeling/src/parser/view.ts
function eventModelingView(src, pre = preprocess(src)) {
  const directives = pre.directives.map((d) => d.range).sort((a, b) => a.start - b.start);
  let copy = src;
  let view = sourceView(copy, pre.bodyStart, directives);
  while (view.holes.some((h) => h.kind === "comment")) {
    const next = uncomment(copy, view.holes, directives);
    if (next === copy) break;
    copy = next;
    view = sourceView(copy, pre.bodyStart, directives);
  }
  if (copy === src) return { bodyStart: pre.bodyStart, view };
  return { bodyStart: pre.bodyStart, view: { ...view, text: textOf(src, view) } };
}
function uncomment(copy, holes, directives) {
  const parts = [];
  let at = 0;
  let d = 0;
  for (const h of holes) {
    if (h.kind !== "comment") continue;
    for (let k = copy.indexOf("%", Math.max(h.start, at)); k !== -1 && k < h.end; ) {
      while (d < directives.length && (directives[d]?.end ?? 0) <= k) d++;
      const cut = directives[d];
      if (cut && cut.start <= k) {
        k = copy.indexOf("%", cut.end);
        continue;
      }
      parts.push(copy.slice(at, k), "_");
      at = k + 1;
      k = copy.indexOf("%", at);
    }
  }
  return at === 0 ? copy : parts.join("") + copy.slice(at);
}
function textOf(src, view) {
  const { runs } = view;
  if (!runs) return src;
  const parts = [];
  for (let k = 0; k < runs.length; k += 2) {
    const from = runs[k + 1] ?? 0;
    const length = (runs[k + 2] ?? view.text.length) - (runs[k] ?? 0);
    parts.push(src.slice(from, from + length));
  }
  return parts.join("");
}

// diagram-eventmodeling/src/parser/convert.ts
function dataText(image) {
  const inner2 = image.charCodeAt(0) === LBRACE ? image.slice(1, image.lastIndexOf("}")) : image.slice(1, -1);
  const lines = inner2.split("\n").map(expandTabs);
  let first = 0;
  let last = lines.length - 1;
  while (first <= last && (lines[first] ?? "").trim() === "") first++;
  while (last >= first && (lines[last] ?? "").trim() === "") last--;
  let indent = Infinity;
  for (let k = first; k <= last; k++) {
    const line = lines[k] ?? "";
    const body = line.trimStart();
    if (body !== "") indent = Math.min(indent, line.length - body.length);
  }
  const out = [];
  for (let k = first; k <= last; k++) {
    const line = lines[k] ?? "";
    out.push(line.slice(Math.min(indent, line.length)).trimEnd());
  }
  return out.join("\n");
}

// diagram-eventmodeling/src/parser/normalise.ts
var ALLOWED = {
  cmd: [["ui", "pcr"], "command", "ui or processor"],
  evt: [["cmd"], "event", "command"],
  rmo: [["evt"], "read model", "event"],
  pcr: [["rmo"], "processor", "read model"],
  ui: [["rmo"], "ui", "read model"]
};
function invalidSourceMessage(target, source) {
  const [, label2, expected] = ALLOWED[target];
  return `A ${label2} can only receive input from a ${expected}, not from '${source}'.`;
}
function allowsSource(target, source) {
  return ALLOWED[target][0].includes(source);
}
var Cases = class {
  list = [];
  add(message, range) {
    this.list.push({ message, range });
  }
  report(st, code) {
    const [first, ...rest] = this.list;
    if (!first) return;
    st.diagnostics.warning(code, first.message, first.range, rest.length ? { related: rest } : {});
  }
};
function data(node) {
  return node.type ? { text: node.text, type: node.type.value } : { text: node.text };
}
function normalise(parsed, st, frontMatterTitle) {
  const frames = [];
  const entities = [];
  const dataBlocks = [];
  const notes = [];
  const gwts = [];
  const dataNames = /* @__PURE__ */ new Set();
  const entityNames = /* @__PURE__ */ new Set();
  for (const { node, kind } of parsed.frames) {
    const frame = {
      id: node.frame.value,
      reset: node.reset,
      kind,
      keyword: node.kind.value,
      name: node.name.value,
      sources: node.children.map((s) => s.frame.value),
      sourceAstIds: node.children.map((s) => s.id),
      ...node.dataRef && { dataRef: node.dataRef.value },
      ...node.data && { data: data(node.data) },
      astId: node.id
    };
    frames.push(frame);
  }
  for (const node of parsed.children) {
    if (node.type === "Entity") {
      entityNames.add(node.name.value);
      entities.push({ name: node.name.value, astId: node.id });
    } else if (node.type === "Data") {
      dataNames.add(node.name.value);
      dataBlocks.push({ name: node.name.value, data: data(node.data), astId: node.id });
    } else if (node.type === "Note") {
      notes.push({ frame: node.frame.value, data: data(node.data), astId: node.id });
    } else if (node.type === "Gwt") {
      const steps = (list) => list.map((s) => ({
        kind: parsed.stepKinds.get(s) ?? "evt",
        keyword: s.kind.value,
        name: s.name.value
      }));
      gwts.push({
        frame: node.frame.value,
        given: steps(node.given),
        when: steps(node.when),
        then: steps(node.then),
        astId: node.id
      });
    }
  }
  const frameAt = firstFrameAt(frames);
  symbols(parsed, st, frameAt, dataNames, entityNames);
  warnings(parsed, st, frames, frameAt, dataNames);
  const inText = parsed.title?.text ?? "";
  const model = {
    frames,
    entities,
    dataBlocks,
    notes,
    gwts,
    ...titleOf(inText, parsed.title?.id, frontMatterTitle),
    accTitle: parsed.accTitle?.text ?? "",
    accDescr: parsed.accDescr?.text ?? "",
    warnings: st.diagnostics.list.filter(
      (d) => d.severity === "warning" && d.code.startsWith("EVENTMODELING_")
    )
  };
  return model;
}
function titleOf(inText, astId, frontMatter) {
  if (inText) return { title: inText, titleAstId: astId };
  return frontMatter ? { title: frontMatter } : {};
}
function symbols(parsed, st, frameAt, dataNames, entityNames) {
  const seen = /* @__PURE__ */ new Set();
  const declare = (kind, name) => {
    const key = `${kind}:${name.value}`;
    st.symbol(name.value, kind, name.range, seen.has(key) ? "ref" : "def");
    seen.add(key);
  };
  const refer = (kind, name, known) => {
    if (known) st.symbol(name.value, kind, name.range, "ref");
  };
  for (const node of parsed.children) {
    if (node.type === "Frame") {
      declare("frame", node.frame);
      for (const s of node.children) refer("frame", s.frame, frameAt.has(s.frame.value));
      if (node.dataRef) refer("data", node.dataRef, dataNames.has(node.dataRef.value));
    } else if (node.type === "Entity") {
      declare("entity", node.name);
    } else if (node.type === "Data") {
      declare("data", node.name);
    } else if (node.type === "Note") {
      refer("frame", node.frame, frameAt.has(node.frame.value));
    } else if (node.type === "Gwt") {
      refer("frame", node.frame, frameAt.has(node.frame.value));
      for (const s of [...node.given, ...node.when, ...node.then]) {
        refer("entity", s.name, entityNames.has(s.name.value));
      }
    }
  }
}
function warnings(parsed, st, frames, frameAt, dataNames) {
  const invalid = new Cases();
  const unknownSource = new Cases();
  const unknownData = new Cases();
  const unknownFrame = new Cases();
  parsed.frames.forEach(({ node, kind }, index) => {
    for (const s of node.children) {
      const id = s.frame.value;
      const at = frameAt.get(id);
      const source = at === void 0 ? void 0 : frames[at];
      if (source && at !== void 0 && at <= index && !allowsSource(kind, source.kind)) {
        invalid.add(invalidSourceMessage(kind, source.keyword), s.frame.range);
      }
      if (at === void 0) {
        if (parsed.failedIds.has(id)) continue;
        unknownSource.add(
          `Frame ${node.frame.value} names the source frame ${id}, which no frame has, so no relation is drawn from it.`,
          s.frame.range
        );
      } else if (at > index) {
        unknownSource.add(
          `Frame ${node.frame.value} names the source frame ${id}, which comes after it, so no relation is drawn from it: a source must come first.`,
          s.frame.range
        );
      }
    }
    if (node.dataRef && !dataNames.has(node.dataRef.value)) {
      unknownData.add(
        `Frame ${node.frame.value} refers to the data \`${node.dataRef.value}\`, which no \`data\` block defines, so it shows no data from it.`,
        node.dataRef.range
      );
    }
  });
  for (const node of parsed.children) {
    if (node.type !== "Note" && node.type !== "Gwt") continue;
    const id = node.frame.value;
    if (!frameAt.has(id) && !parsed.failedIds.has(id)) {
      const what = node.type === "Note" ? "This note" : "This `gwt`";
      unknownFrame.add(
        `${what} is on frame ${node.frame.value}, which no frame has.`,
        node.frame.range
      );
    }
  }
  invalid.report(st, EVENTMODELING_INVALID_SOURCE);
  unknownSource.report(st, EVENTMODELING_UNKNOWN_SOURCE);
  unknownData.report(st, EVENTMODELING_UNKNOWN_DATA);
  unknownFrame.report(st, EVENTMODELING_UNKNOWN_FRAME);
}

// diagram-eventmodeling/src/parser/parser.ts
var DATA_TYPE_SET = kindSet(...DATA_TYPES);
var FRAMES = [T.Tf, T.Timeframe, T.Rf, T.Resetframe];
var TEXTS = [T.Title, T.AccTitle, T.AccDescr];
var STARTS = [...FRAMES, T.Entity, T.Data, T.Note, T.Gwt, ...TEXTS];
var STARTS_SET = kindSet(...STARTS);
var AFTER_STATEMENT = [...STARTS, Kind.EOF];
var AFTER_GIVEN = [...KIND_LIST, T.When, T.Then];
var AFTER_WHEN = [...KIND_LIST, T.Then];
var HEADER2 = [T.Header];
var DOT2 = [T.Dot];
var ARROW = [T.Arrow];
var OPEN_REF = [T.OpenRef];
var BACKTICK2 = [T.Backtick];
var INLINE_DATA = [T.Backtick, T.DataInline];
var EXPECTED = new ExpectedTable([
  ["a statement such as `tf 01 evt Name`", STARTS],
  ["`eventmodeling`", [T.Header]],
  ["a frame id such as `01`", [T.FrameId]],
  ["a kind (`ui`, `pcr`, `cmd`, `rmo` or `evt`)", KIND_LIST],
  ["a name", [T.Id]],
  ["`.` and a name", [T.Dot]],
  ["`->>` and a source frame id", [T.Arrow]],
  ["`[[data name]]`", [T.OpenRef]],
  ["`]]`", [T.CloseRef]],
  ["a data type such as `json`", DATA_TYPES],
  ['inline data such as `{ \u2026 }` or `"\u2026"`', [T.DataInline]],
  ["a data block: `{`, its lines, then `}` on a line of its own", [T.DataBlock]],
  ["`` ` ``", [T.Backtick]],
  ["`given`", [T.Given]],
  ["`when`", [T.When]],
  ["`then`", [T.Then]],
  ["the end of the text", [Kind.EOF]]
]);
var PROBE_FOLLOWS = kindSet(
  T.Arrow,
  T.OpenRef,
  T.CloseRef,
  T.Backtick,
  T.Dot,
  T.DataInline,
  T.DataBlock
);
function dataEnd(src, start, end, kind) {
  return kind === T.DataBlock ? start + src.slice(start, end).lastIndexOf("}") + 1 : end;
}
var probeMode = /* @__PURE__ */ textProbeMode({
  texts: /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr),
  accDescr: T.AccDescr,
  other: hiddenMode
});
function hiddenMode(src, kind, start, end, o) {
  if (kind === T.LineComment) return "comment";
  if (kind === T.BlockComment) return o < end ? "comment" : void 0;
  if (kind === T.Yaml) {
    return o < start + src.slice(start, end).lastIndexOf("---") + 3 ? "yaml" : void 0;
  }
  if (kind === T.DataInline || kind === T.DataBlock) {
    return o < dataEnd(src, start, end, kind) ? "data" : void 0;
  }
  return void 0;
}
var GRAMMAR = {
  view: (src, pre) => eventModelingView(src, pre).view,
  lex,
  trivia: EVENTMODELING_TRIVIA,
  probeFollows: PROBE_FOLLOWS,
  probeMode
};
var TEXT_WORDS = Object.values(TEXT_WORD);
function parseEventModel(src, options = {}) {
  return new EventModelParser(src, options).parse();
}
var EventModelParser = class extends RuleParser {
  constructor(src, opts) {
    const given = opts.preprocessed;
    super(src, given ?? preprocess(src), !given, GRAMMAR, opts.probe);
    this.opts = opts;
    const probe = this.probe;
    if (probe && (probe.mode === "comment" || probe.mode === "yaml")) probe.outside(probe.mode);
  }
  children = [];
  frames = [];
  /** The relations (`->>` sources) read so far (the edge cap counts them). */
  relations = 0;
  stepKinds = /* @__PURE__ */ new Map();
  /** Where the statement being read started (its first token). */
  from = 0;
  /** Frame ids read so far, mapped to their first declaration range (duplicates are v12's thrown error). */
  frameIds = /* @__PURE__ */ new Map();
  /** Ids of frames that failed after their id was read. */
  failedIds = /* @__PURE__ */ new Set();
  /** The id of the frame being read, until it completes. */
  pending;
  title;
  accTitle;
  accDescr;
  parse() {
    this.statement(() => this.header());
    this.document();
    const model = normalise(
      {
        children: this.children,
        frames: this.frames,
        stepKinds: this.stepKinds,
        title: this.title,
        accTitle: this.accTitle,
        accDescr: this.accDescr,
        failedIds: this.failedIds
      },
      this.st,
      this.pre.frontMatter?.title
    );
    return this.finishModel(model, this.children, this.opts);
  }
  // ---- tokens -------------------------------------------------------------------------
  /** A token's text as v12's lexer read it, `#name;` codes as their characters. */
  displayed(j = this.i) {
    return this.readToken(j, displayText);
  }
  /** Consume a token of `kind` and return its text and range, or fail. */
  expectText(kind, hint) {
    const j = this.expect(kind, hint);
    return { value: this.displayed(j), range: this.range(j) };
  }
  /** The current token's text and range; consumes it. */
  text() {
    const range = this.range();
    const value = this.displayed();
    this.i++;
    return { value, range };
  }
  /** The end of the last token read. */
  end() {
    return this.t.end[this.i - 1] ?? 0;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names the token at `j` (its text as {@link displayed}). */
  found(j = this.i) {
    if (this.kind(j) === Kind.EOF) return "the end of the text";
    const text = this.displayed(j).trim();
    const line = text.split("\n", 1)[0] ?? "";
    return line.length > 24 || line !== text ? `\`${line.slice(0, 24)}\u2026\`` : `\`${line}\``;
  }
  /** Report what was found where one of `want` was expected, then stop the statement. */
  fail(want, hint) {
    if (this.kind() === Kind.Error) this.badCharacters();
    const names = EXPECTED.names(want);
    const why = hint ?? this.explain(want);
    const message = `Expected ${formatExpected(names)}, got ${this.found()}${why ? `; ${why}` : ""}.`;
    this.st.diagnostics.error("UNEXPECTED", message, this.range(), { expected: names });
    throw STOP;
  }
  /** Text no token rule matched: unclosed data, or stray characters. */
  badCharacters() {
    const where = this.range();
    const text = this.displayed();
    const c = text.charAt(0);
    if (c === '"' || c === "'") {
      this.st.diagnostics.error(
        "UNCLOSED_STRING",
        `Unclosed quote: the \`${c}\` has no closing \`${c}\` on its line. Inline data in quotes ends on the line it starts.`,
        where,
        { expected: [`\`${c}\``] }
      );
      throw STOP;
    }
    if (c === "{") {
      this.st.diagnostics.error(
        "UNCLOSED_DATA",
        "Unclosed data: the `{` is not closed. Inline data ends with `}` on its line; a data block starts a new line after `{` and ends with `}` on a line of its own.",
        where,
        { expected: ["`}`"] }
      );
      throw STOP;
    }
    const shown = text.length > 24 ? `${text.slice(0, 24)}\u2026` : text;
    const why = /^[\w.]*$/.test(text) ? "" : "; names are ASCII letters, digits and `_`, and start with a letter or `_`";
    this.st.diagnostics.error(
      "UNEXPECTED_CHARACTER",
      `Unexpected character \`${shown}\`${why}.`,
      where
    );
    throw STOP;
  }
  explain(want) {
    const k = this.kind();
    const text = k === Kind.EOF ? "" : this.displayed();
    if (want.includes(T.Tf)) return this.explainStatement(k, text);
    if (want.includes(T.Id) && KEYWORDS.has(text)) {
      return `\`${text}\` is a keyword and cannot be a name`;
    }
    if (want.includes(T.Id) && k === T.FrameId) return "a name starts with a letter or `_`";
    if (k === T.FrameId && want.includes(T.Ui)) return "a frame id has one to three digits";
    if (k === T.DataBlock && want.includes(T.DataInline)) {
      return "inline data stays on one line; write a multi-line block as `data Name { \u2026 }` and refer to it with `[[Name]]`";
    }
    if (k === T.DataInline && want.includes(T.DataBlock)) {
      return "a block starts a new line after `{`, and its `}` stands on a line of its own";
    }
    if (k === T.Dot && want.includes(T.Then)) return "a `gwt` step names an entity without a `.`";
    return void 0;
  }
  /** Why the token `k` (`text`) starts no statement. */
  explainStatement(k, text) {
    if (k === T.Id) {
      const word = TEXT_WORDS.find((w) => text === w);
      if (word) {
        return `\`${word}\` is read only after another statement on the same line, as in \`eventmodeling ${word}${word === "title" ? " My model" : ": \u2026"}\``;
      }
      if (KEYWORDS.has(text.toLowerCase())) return "keywords are written in lower case";
    }
    if (k === T.Header) return "an event model has one `eventmodeling`, at its start";
    if (k === T.DataBlock) {
      return "inline data after a frame stays on one line; write a multi-line block as `data Name { \u2026 }` and refer to it with `[[Name]]`";
    }
    if (k === T.Arrow || k === T.OpenRef || k === T.DataInline) {
      return "a frame takes its parts in this order: `->>` sources, then `[[data]]`, then inline data";
    }
    if (k === T.Backtick) return "a data type goes right before its data, as in `` `json` { \u2026 } ``";
    return void 0;
  }
  /** Run one statement rule; on failure, skip to the next statement start (R-PARSE-4). */
  statement(rule) {
    this.from = this.i;
    super.statement(rule);
  }
  /** Skip to the next statement start after a failure (R-PARSE-4). */
  recover() {
    const { from } = this;
    this.probe?.freeze();
    if (this.pending !== void 0) this.failedIds.add(this.pending);
    this.pending = void 0;
    const resume = this.i > from && this.startsStatement(this.i);
    this.i = skipTo(this.t, resume ? this.i : Math.max(this.i + 1, from + 1), STARTS_SET);
  }
  /**
   * Whether token `j` starts a statement: a statement keyword followed by what that statement
   * takes next. A keyword that is not (`tf 01 evt data tf 02 …`: `data` meant as a name) is
   * skipped with the rest of the broken statement.
   */
  startsStatement(j) {
    const k = this.kind(j);
    if (STARTS_SET[k] !== 1) return false;
    const next = this.kind(j + 1);
    if (k === T.Data || k === T.Entity) return next === T.Id;
    if (k === T.Title || k === T.AccTitle || k === T.AccDescr) return true;
    return next === T.FrameId;
  }
  // ---- rules --------------------------------------------------------------------------
  /** `'eventmodeling'` */
  header() {
    this.tested(HEADER2);
    if (this.kind() !== T.Header) {
      const text = this.kind() === Kind.EOF ? "" : this.displayed();
      const hint = text.toLowerCase().startsWith("eventmodeling") ? "an event model starts with `eventmodeling`, in lower case and followed by a blank or a line break" : "an event model starts with `eventmodeling`";
      this.fail([T.Header], hint);
    }
    const range = this.range(this.i++);
    this.st.statement("header", range);
    this.children.push({ id: "eventmodeling", type: "Header", range });
  }
  /** `(AccDescr | AccTitle | Title | Entity | Frame | Data | Note | Gwt)* EOF` */
  document() {
    for (; ; ) {
      this.tested(AFTER_STATEMENT);
      const k = this.kind();
      if (k === Kind.EOF) return;
      this.statement(() => this.dispatch(k));
    }
  }
  dispatch(k) {
    if (k === T.Tf || k === T.Timeframe || k === T.Rf || k === T.Resetframe) this.frame();
    else if (k === T.Entity) this.entity();
    else if (k === T.Data) this.dataBlock();
    else if (k === T.Note) this.note();
    else if (k === T.Gwt) this.gwt();
    else if (k === T.Title || k === T.AccTitle || k === T.AccDescr) this.textLine(k);
    else this.fail(AFTER_STATEMENT);
  }
  /** Record a finished statement: its node, its span. */
  done(node, kind) {
    this.children.push(node);
    this.st.statement(kind, node.range);
  }
  /** `Kind`: one of the kind keywords; its short form. */
  kindOf() {
    this.tested(KIND_LIST);
    const kind = KINDS[this.kind()];
    if (kind === void 0) this.fail(KIND_LIST);
    return { text: this.text(), kind };
  }
  /** `QualifiedName: ID ('.' ID)*` */
  qualifiedName() {
    const first = this.expectText(T.Id);
    let value = first.value;
    for (; ; ) {
      this.tested(DOT2);
      if (this.kind() !== T.Dot) break;
      this.i++;
      value += `.${this.expectText(T.Id, "a name goes after each `.`").value}`;
    }
    return { value, range: { start: first.range.start, end: this.end() } };
  }
  /** An optional data type between backticks, then a data token of `kind`. */
  data(kind) {
    let type;
    this.tested(BACKTICK2);
    if (this.kind() === T.Backtick) {
      this.i++;
      this.tested(DATA_TYPES);
      if (DATA_TYPE_SET[this.kind()] !== 1) this.fail(DATA_TYPES);
      type = this.text();
      this.expect(T.Backtick);
    }
    const token = this.expectText(kind);
    const node = { text: dataText(token.value), range: token.range };
    if (type) node.type = type;
    return node;
  }
  /**
   * A frame keyword, its id, kind and qualified name, then its sources, a data reference and
   * inline data, each optional (see the grammar at the top).
   */
  frame() {
    const k = this.kind();
    const keyword = this.text();
    const frame = this.expectText(T.FrameId);
    this.pending = frame.value;
    this.duplicate(frame);
    const { text: kindText, kind } = this.kindOf();
    const name = this.qualifiedName();
    const node = {
      id: "",
      type: "Frame",
      range: { start: keyword.range.start, end: 0 },
      keyword,
      reset: k === T.Rf || k === T.Resetframe,
      frame,
      kind: kindText,
      name,
      children: []
    };
    for (; ; ) {
      this.tested(ARROW);
      if (this.kind() !== T.Arrow) break;
      const arrow = this.range(this.i++).start;
      const source = this.expectText(T.FrameId);
      node.children.push({
        id: "",
        type: "Source",
        range: { start: arrow, end: source.range.end },
        frame: source
      });
      const relation = { start: arrow, end: source.range.end };
      checkLimit(
        this.st.diagnostics,
        "maxEdges",
        ++this.relations,
        this.opts.maxEdges,
        "relations",
        relation
      );
    }
    this.tested(OPEN_REF);
    if (this.kind() === T.OpenRef) {
      this.i++;
      node.dataRef = this.expectText(T.Id);
      this.expect(T.CloseRef);
    }
    this.tested(INLINE_DATA);
    if (this.kind() === T.Backtick || this.kind() === T.DataInline)
      node.data = this.data(T.DataInline);
    node.range.end = this.end();
    node.id = this.id(`frame:${frame.value}`);
    for (const s of node.children) s.id = this.id(`relation:${s.frame.value}->${frame.value}`);
    if (!this.frameIds.has(frame.value)) this.frameIds.set(frame.value, frame.range);
    this.pending = void 0;
    this.frames.push({ node, kind });
    checkLimit(
      this.st.diagnostics,
      "maxNodes",
      this.frames.length,
      this.opts.maxNodes,
      "frames",
      node.range
    );
    this.done(node, "frame");
  }
  /** v12's thrown error (`db.ts` `setAst`): a frame id read before, tf and rf alike. */
  duplicate(frame) {
    const first = this.frameIds.get(frame.value);
    if (!first) return;
    this.st.diagnostics.error(
      EVENTMODELING_DUPLICATE_FRAME,
      `Duplicate event modeling frame ID "${frame.value}". Give each frame its own id.`,
      frame.range,
      { related: [{ message: "First declared here.", range: first }] }
    );
  }
  /** `'entity' QualifiedName` */
  entity() {
    const start = this.range(this.i++).start;
    const name = this.qualifiedName();
    const range = { start, end: this.end() };
    this.done({ id: this.id(`entity:${name.value}`), type: "Entity", range, name }, "entity");
  }
  /** `'data' ID ('`' DataType '`')? DATA_BLOCK` */
  dataBlock() {
    const start = this.range(this.i++).start;
    const name = this.expectText(T.Id);
    const data2 = this.data(T.DataBlock);
    const range = { start, end: this.end() };
    this.done({ id: this.id(`data:${name.value}`), type: "Data", range, name, data: data2 }, "data");
  }
  /** `'note' FID ('`' DataType '`')? DATA_BLOCK` */
  note() {
    const start = this.range(this.i++).start;
    const frame = this.expectText(T.FrameId);
    const data2 = this.data(T.DataBlock);
    const range = { start, end: this.end() };
    this.done({ id: this.id(`note:${frame.value}`), type: "Note", range, frame, data: data2 }, "note");
  }
  /** `'gwt' FID 'given' Step+ ('when' Step+)? 'then' Step+` */
  gwt() {
    const start = this.range(this.i++).start;
    const frame = this.expectText(T.FrameId);
    this.expect(T.Given);
    const given = this.steps();
    let when = [];
    this.tested(AFTER_GIVEN);
    if (this.kind() === T.When) {
      this.i++;
      when = this.steps();
    } else if (this.kind() !== T.Then) this.fail(AFTER_GIVEN);
    this.tested(AFTER_WHEN);
    if (this.kind() !== T.Then) this.fail(AFTER_WHEN);
    this.i++;
    const then = this.steps();
    const range = { start, end: this.end() };
    const node = { id: this.id(`gwt:${frame.value}`), type: "Gwt", range, frame };
    this.done({ ...node, given, when, then }, "gwt");
  }
  /** `Step+`, `Step: Kind ID` */
  steps() {
    const out = [];
    do {
      const { text, kind } = this.kindOf();
      const step = { kind: text, name: this.expectText(T.Id) };
      this.stepKinds.set(step, kind);
      out.push(step);
      this.tested(KIND_LIST);
    } while (KINDS[this.kind()] !== void 0);
    return out;
  }
  /** `title …`, `accTitle: …`, `accDescr …` (the last of each wins, as Langium assigns). */
  textLine(k) {
    const token = this.text();
    const lead = token.value.length - token.value.trimStart().length;
    const range = { start: token.range.start + lead, end: token.range.end };
    if (k === T.Title) {
      const node = {
        id: this.id("title"),
        type: "Title",
        range,
        text: titleValue(token.value)
      };
      this.title = node;
      this.done(node, "title");
    } else if (k === T.AccTitle) {
      const node = {
        id: this.id("accTitle"),
        type: "AccTitle",
        range,
        text: accTitleValue(token.value)
      };
      this.accTitle = node;
      this.done(node, "accTitle");
    } else {
      const node = {
        id: this.id("accDescr"),
        type: "AccDescr",
        range,
        text: accDescrValue(token.value)
      };
      this.accDescr = node;
      this.done(node, "accDescr");
    }
  }
};

// diagram-eventmodeling/src/parser/detect.ts
function detectEventModeling(src, pre = preprocess(src)) {
  return src.startsWith("eventmodeling", diagramStart(src, pre));
}

// diagram-eventmodeling/src/render/curve.ts
function relationCurve(config, warn) {
  const own = config.eventmodeling?.curve;
  if (own === void 0 && config.curve === void 0) return void 0;
  return curveResolver(config.curve, DEFAULT_CURVE, warn)(own);
}
var keepsItsRoute = (r) => r.route === "self";
function routeOf2(r) {
  return r.points.map((p, i) => ({
    x: p.x,
    y: p.y,
    // `along` runs across; `down` and `up` run down or up, and so do the legs of `under`
    // but its middle one.
    axis: r.route === "along" || r.route === "under" && i === 2 ? "h" : "v"
  }));
}
function curvedRelation(w, r, kind) {
  return routePath(w, routeOf2(r), kind, 0, EVENTMODELING_METRICS.headLength);
}

// diagram-eventmodeling/src/render/paint.ts
function paints(theme2, slots = false) {
  const boxStroke = theme2.number("emBoxStrokeWidth");
  const v12 = {
    ...slots ? { laneSlot: paletteSlots(theme2) } : {},
    kind: {
      ui: { fill: theme2.color("emUiFill"), stroke: theme2.color("emUiStroke") },
      pcr: { fill: theme2.color("emProcessorFill"), stroke: theme2.color("emProcessorStroke") },
      rmo: { fill: theme2.color("emReadModelFill"), stroke: theme2.color("emReadModelStroke") },
      cmd: { fill: theme2.color("emCommandFill"), stroke: theme2.color("emCommandStroke") },
      evt: { fill: theme2.color("emEventFill"), stroke: theme2.color("emEventStroke") }
    },
    laneFill: theme2.color("emSwimlaneBackgroundOdd"),
    laneStroke: theme2.color("emSwimlaneBackgroundStroke"),
    relation: theme2.color("emRelationStroke"),
    arrowhead: theme2.color("emArrowhead"),
    text: theme2.color("emTextColor")
  };
  return {
    ...v12,
    // The text's paint where the lane label resolves to the same ink, so a theme with no lane
    // label ink of its own declares and reads one variable, as before the label had its own.
    laneText: theme2.value("emSwimlaneLabelColor") === theme2.value("emTextColor") ? v12.text : theme2.color("emSwimlaneLabelColor"),
    boxStrokeWidth: boxStroke === 1 ? void 0 : boxStroke,
    relationStrokeWidth: theme2.number("emRelationStrokeWidth")
  };
}

// diagram-eventmodeling/src/render/render.ts
function renderEventModel(model, layout, ctx, w) {
  const paint = paints(
    ctx.theme,
    layout.lanes.some((l) => l.turned)
  );
  const laneFont = laneLabelFont(layout, ctx.theme);
  const nameWeight = weightAttr(layout.nameWeight, ctx.theme, "emNameFontWeight");
  openRoot(model, layout, ctx, w);
  const font = { "font-size": layout.font.size };
  for (const [k, lane] of layout.lanes.entries())
    drawLane(lane, layout.laneRadius, paint.laneSlot?.(k), paint, laneFont, w);
  for (const box of layout.boxes) drawBox(box, layout.radius, nameWeight, paint, font, w);
  const curve = relationCurve(ctx.config, ctx.warn);
  for (const relation of layout.relations) drawRelation(relation, paint, w, curve);
  w.close();
}
function label(w, p, attrs) {
  w.label(p.text, p.x + p.width / 2, p.y + p.height / 2, attrs);
}
var weightAttr = (weight, theme2, name) => weight === void 0 || weight === FONT_WEIGHT ? void 0 : theme2.font(name);
function laneLabelFont({ laneFont, laneSpacing }, theme2) {
  return {
    "font-size": laneFont.size,
    "font-weight": weightAttr(laneFont.weight, theme2, "emSwimlaneLabelFontWeight"),
    "letter-spacing": laneSpacing === 0 ? void 0 : laneSpacing
  };
}
function drawLane(lane, radius, slot, paint, font, w) {
  const id = lane.id;
  w.open("g", { class: "em-swimlane", "data-id": id, "data-color-id": slot?.id });
  w.outline("group", "rect", {
    "data-id": id,
    x: lane.x,
    y: lane.y,
    rx: radius,
    width: lane.width,
    height: lane.height,
    fill: slot?.fill ?? paint.laneFill,
    stroke: slot?.stroke ?? paint.laneStroke
  });
  const text = lane.label.text;
  if (lane.turned) {
    const { x, y } = lane.labelAt;
    w.label(text, x, y, {
      "data-id": id,
      fill: paint.laneText,
      transform: rotate(-90, x, y),
      ...font
    });
    w.close();
    return;
  }
  w.label(
    { ...text, left: true },
    lane.labelAt.x + text.width / 2,
    lane.label.y + text.height / 2,
    {
      "data-id": id,
      fill: paint.laneText,
      ...font
    }
  );
  w.close();
}
function drawBox(box, radius, nameWeight, paint, font, w) {
  const id = box.ast;
  const kind = paint.kind[box.kind];
  w.open("g", { class: "em-box", "data-id": id, "data-ast": id });
  w.outline("node", "rect", {
    "data-id": id,
    x: box.x,
    y: box.y,
    rx: radius,
    width: box.width,
    height: box.height,
    fill: kind.fill,
    stroke: kind.stroke,
    "stroke-width": paint.boxStrokeWidth
  });
  const ink = { "data-id": id, fill: paint.text, ...font };
  label(w, box.name, { ...ink, "font-weight": nameWeight });
  if (box.data) label(w, box.data, ink);
  w.close();
}
function drawRelation(r, paint, w, curve) {
  const routed = curve !== void 0 && !keepsItsRoute(r) ? curvedRelation(w, r, curve) : void 0;
  w.outline("edge", "path", {
    class: "em-relation",
    "data-id": r.id,
    "data-ast": r.astId,
    d: routed?.d ?? polyline(r, w),
    fill: "none",
    stroke: paint.relation,
    "stroke-width": paint.relationStrokeWidth
  });
  const head2 = routed ? headAt({ x: routed.ex, y: routed.ey }, routed.edx, routed.edy) : r.head;
  w.leaf("polygon", {
    "data-id": r.id,
    points: head2.flatMap((p) => [p.x, p.y]),
    fill: paint.arrowhead
  });
}
function polyline(r, w) {
  const d = w.path();
  for (const [i, p] of r.points.entries()) {
    if (i === 0) d.moveTo(p.x, p.y);
    else d.lineTo(p.x, p.y);
  }
  return d.done();
}
function openRoot(model, layout, ctx, w) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  openSvgRoot(w, ctx, {
    name: "eventmodeling",
    viewBox: layout.bounds,
    maxWidth: eventModelingUseMaxWidth(config.eventmodeling, ctx.warn),
    title: model.accTitle,
    desc: model.accDescr,
    attrs: { "font-family": font }
  });
}

// diagram-eventmodeling/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("emUiFill euf color - emUiStroke eus color - emProcessorFill epf color - emProcessorStroke eps color - emReadModelFill erf color - emReadModelStroke ers color - emCommandFill ecf color - emCommandStroke ecs color - emEventFill eef color - emEventStroke ees color - emSwimlaneBackgroundOdd elb color - emSwimlaneBackgroundStroke els color - emRelationStroke erl color - emArrowhead eah color - emTextColor etx color - emBoxRadius ebr length - emBoxStrokeWidth ebw length - emNameFontWeight enw weight - emRelationStrokeWidth erw length - emSwimlaneRadius elr length - emSwimlaneLabelColor elc color - emSwimlaneLabelFontSize elz length - emSwimlaneLabelFontWeight elw weight - emSwimlaneLabelLetterSpacing elp length -");

// diagram-eventmodeling/src/theme/table.ts
var V12_TOKENS = {
  emBoxRadius: 3,
  emSwimlaneRadius: 3,
  emBoxStrokeWidth: 1,
  emRelationStrokeWidth: 1,
  emNameFontWeight: "bold",
  emSwimlaneLabelFontWeight: "bold",
  emSwimlaneLabelLetterSpacing: 0
};
var COMMAND_SLOT = 10;
var EVENT_SLOT = 2;
var READ_MODEL_SLOT = 4;
var INDIGO = {
  fallback: "redux",
  rules: {
    emUiFill: "mainBkg",
    emUiStroke: "nodeBorder",
    emProcessorFill: "mainBkg",
    emProcessorStroke: "nodeBorder",
    emCommandFill: slotTint(COMMAND_SLOT),
    emCommandStroke: slotOutline(COMMAND_SLOT),
    emEventFill: slotTint(EVENT_SLOT),
    emEventStroke: slotOutline(EVENT_SLOT),
    emReadModelFill: slotTint(READ_MODEL_SLOT),
    emReadModelStroke: slotOutline(READ_MODEL_SLOT),
    emSwimlaneBackgroundOdd: "#fafafc",
    emSwimlaneBackgroundStroke: "#e9eaf4",
    emSwimlaneLabelColor: "#5b5e78"
  },
  tokens: {
    emBoxRadius: 8,
    emBoxStrokeWidth: 1.5,
    emRelationStrokeWidth: 1.5,
    emNameFontWeight: "normal",
    emSwimlaneLabelFontSize: 12,
    emSwimlaneLabelFontWeight: 600,
    emSwimlaneLabelLetterSpacing: 0.4
  },
  dark: {
    rules: {
      emSwimlaneBackgroundOdd: "#191a28",
      emSwimlaneBackgroundStroke: "#2a2c45",
      emSwimlaneLabelColor: "#a9acd0"
    }
  }
};
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      emUiFill: "#ffffff",
      emUiStroke: "#dbdada",
      emProcessorFill: "#edb3f6",
      emProcessorStroke: "#b88cbf",
      emReadModelFill: "#d3f1a2",
      emReadModelStroke: "#a3b732",
      emCommandFill: "#bcd6fe",
      emCommandStroke: "#679ac3",
      emEventFill: "#ffb778",
      emEventStroke: "#c19a0f",
      emSwimlaneBackgroundOdd: "#fafafa",
      emSwimlaneBackgroundStroke: "#f0f0f0",
      emRelationStroke: "canvasLineColor",
      emArrowhead: "emRelationStroke",
      emTextColor: "textColor",
      // A lane label is the text, at the theme's font size, unless a family says otherwise.
      emSwimlaneLabelColor: "emTextColor",
      emSwimlaneLabelFontSize: "fontSize"
    }
  },
  families: {
    classic: {
      tokens: V12_TOKENS,
      dark: {
        // Rules, not values, although each is a literal: a value beats every rule, and so would
        // beat the rules of a family that falls back to this one (indigo's kind colours).
        rules: {
          emUiFill: "#2d2d2d",
          emUiStroke: "#555555",
          // khroma's lighten(#5a3d5c, 10) and the others: hsl(296.13, 20.26%, 40%) and so on.
          emProcessorFill: "#78517b",
          emProcessorStroke: "#8a6d8c",
          emReadModelFill: "#547c3e",
          emReadModelStroke: "#6d8c5c",
          emCommandFill: "#3e547c",
          emCommandStroke: "#5c6d8c",
          emEventFill: "#7c5f3e",
          emEventStroke: "#8c755c",
          emSwimlaneBackgroundOdd: "lightenHsl(background, 5%)",
          emSwimlaneBackgroundStroke: "lightenHsl(background, 12%)"
        }
      }
    },
    redux: { fallback: "classic" },
    indigo: INDIGO,
    neo: { fallback: "classic" }
  }
};

// diagram-eventmodeling/src/plugin.ts
var eventmodeling = {
  id: "eventmodeling",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: eventmodelingConfigDefaults,
  labels: () => [],
  detector: (text) => detectEventModeling(text),
  parse: (text, ctx) => {
    const { maxNodes, maxEdges } = ctx.limits ?? resolveLimits(ctx.config);
    return parseEventModel(text, { preprocessed: ctx.preprocessed, maxNodes, maxEdges });
  },
  layout: (model, ctx) => layoutEventModel(model, ctx),
  render: (model, layout, ctx, w) => renderEventModel(model, layout, ctx, w),
  theme
};
export {
  eventmodeling as default,
  eventmodeling
};
