import {
  slotTint
} from "./chunk-XJ7FB7GG.mjs";
import {
  RuleLexer,
  RuleParser,
  TITLE_STATEMENT,
  commonTrivia,
  textProbeMode,
  textStatements,
  textValue,
  withoutIndent
} from "./chunk-T4GDGNTR.mjs";
import {
  stringValue
} from "./chunk-DVTCHOR2.mjs";
import "./chunk-JDRM4BCB.mjs";
import {
  paints
} from "./chunk-7W5LGIE3.mjs";
import {
  fontWeightOf,
  lengthReader
} from "./chunk-KES5AG7G.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  ID_CONTROL,
  ID_RESERVED,
  Kind,
  decodeEntities,
  idEscaper,
  kindSet,
  openSvgRoot
} from "./chunk-VWTZUDWZ.mjs";
import {
  APOSTROPHE,
  COLON,
  DASH,
  DIGIT_0,
  DOT,
  DQUOTE,
  SLASH,
  checkLimit,
  diagramStart,
  isDigit,
  isLetter,
  isWord,
  preprocess,
  resolveLimits,
  rotate,
  transforms,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-gitgraph/src/layout/arrows.ts
var M = (x, y) => ({ op: "M", x, y });
var L = (x, y) => ({ op: "L", x, y });
var A = (r, sweep, x, y) => ({
  op: "A",
  r,
  sweep,
  x,
  y
});
function arrowsOf(env, model, p) {
  const { arrow: am } = env.m;
  const dir = model.direction;
  const commits = model.commits;
  const index = new Map(commits.map((c, i) => [c.id, i]));
  const taken = [];
  if (env.showBranches)
    for (const pos of p.lanes) taken.push(dir === "LR" ? pos + env.g.laneOffset : pos);
  const findLane = (lo, hi) => {
    for (let depth = 0, far = hi; ; depth++) {
      const candidate = lo + Math.abs(lo - far) / 2;
      if (depth > am.laneTries) return candidate;
      if (taken.every((lane) => Math.abs(lane - candidate) >= am.laneGap)) {
        taken.push(candidate);
        return candidate;
      }
      far -= Math.abs(lo - far) / am.laneShrink;
    }
  };
  const reroute = (a, b, p1, p2) => {
    const bFurthest = dir === "LR" ? p1.y < p2.y : p1.x < p2.x;
    const branch = bFurthest ? b.branch : a.branch;
    return commits.some((x) => x.seq > a.seq && x.seq < b.seq && x.branch === branch);
  };
  const out = [];
  commits.forEach((b, bi) => {
    for (const [k, parent] of b.parents.entries()) {
      const ai = index.get(parent);
      if (ai === void 0 || ai === bi || b.parents.indexOf(parent) !== k) continue;
      const a = commits[ai];
      const p1 = p.points[ai];
      const p2 = p.points[bi];
      const second = b.type === "MERGE" && a.id !== b.parents[0];
      let lane = second ? p.laneOf[ai] : p.laneOf[bi];
      const rerouted = reroute(a, b, p1, p2);
      let path;
      if (rerouted) {
        const r = am.reroutedRadius;
        const lineY = p1.y < p2.y ? findLane(p1.y, p2.y) : findLane(p2.y, p1.y);
        const lineX = p1.x < p2.x ? findLane(p1.x, p2.x) : findLane(p2.x, p1.x);
        if (dir !== "LR") {
          const s = dir === "TB" ? 1 : -1;
          const [s1, s2] = dir === "TB" ? [1, 0] : [0, 1];
          if (p1.x < p2.x)
            path = [
              M(p1.x, p1.y),
              L(lineX - r, p1.y),
              A(r, s1, lineX, p1.y + s * r),
              L(lineX, p2.y - s * r),
              A(r, s2, lineX + r, p2.y),
              L(p2.x, p2.y)
            ];
          else {
            lane = p.laneOf[ai];
            path = [
              M(p1.x, p1.y),
              L(lineX + r, p1.y),
              A(r, s2, lineX, p1.y + s * r),
              L(lineX, p2.y - s * r),
              A(r, s1, lineX - r, p2.y),
              L(p2.x, p2.y)
            ];
          }
        } else if (p1.y < p2.y)
          path = [
            M(p1.x, p1.y),
            L(p1.x, lineY - r),
            A(r, 0, p1.x + r, lineY),
            L(p2.x - r, lineY),
            A(r, 1, p2.x, lineY + r),
            L(p2.x, p2.y)
          ];
        else {
          lane = p.laneOf[ai];
          path = [
            M(p1.x, p1.y),
            L(p1.x, lineY + r),
            A(r, 1, p1.x + r, lineY),
            L(p2.x - r, lineY),
            A(r, 0, p2.x, lineY - r),
            L(p2.x, p2.y)
          ];
        }
      } else path = plain(dir, p1, p2, second, am.radius);
      out.push({ from: a.id, to: b.id, lane, rerouted, path });
    }
  });
  return out;
}
function plain(dir, p1, p2, second, r) {
  const start = M(p1.x, p1.y);
  const end = L(p2.x, p2.y);
  if (dir === "LR") {
    if (p1.y === p2.y) return [start, end];
    const s2 = p1.y < p2.y ? 1 : -1;
    if (second) return [start, L(p2.x - r, p1.y), A(r, s2 > 0 ? 1 : 0, p2.x, p1.y + s2 * r), end];
    return [start, L(p1.x, p2.y - s2 * r), A(r, s2 > 0 ? 0 : 1, p1.x + r, p2.y), end];
  }
  if (p1.x === p2.x) return [start, end];
  const s = dir === "TB" ? 1 : -1;
  const right = p1.x < p2.x;
  const h = right ? 1 : -1;
  const across = right === (dir === "TB") ? 1 : 0;
  const into = across === 1 ? 0 : 1;
  if (second) return [start, L(p1.x, p2.y - s * r), A(r, into, p1.x + h * r, p2.y), end];
  return [start, L(p2.x - h * r, p1.y), A(r, across, p2.x, p1.y + s * r), end];
}

// diagram-gitgraph/src/layout/metrics.ts
var GIT_METRICS = {
  axis: { step: 40, offset: 10, start: 30, lanePitch: 50, rotatedLanePitch: 40, laneLift: 2 },
  commitLabel: {
    baseline: 25,
    boxTop: 13.5,
    pad: 2,
    sideText: 16,
    sideBox: 5,
    sideTop: 12,
    angle: -45,
    shiftX: -7.5,
    shiftXPad: 10,
    shiftUnit: 25,
    shiftXRate: 9.5,
    shiftY: 10,
    shiftYRate: 8.5
  },
  tag: {
    baseline: 16,
    middle: 19.2,
    step: 20,
    padX: 4,
    padY: 2,
    hole: 1.5,
    angle: 45,
    sideShift: 12,
    sideTextShift: 14,
    sideBody: 10,
    sideTextX: 5,
    sideTextBaseline: 3
  },
  branchLabel: {
    boxLeft: 4,
    shiftX: -19,
    boxExtraX: 18,
    boxExtraY: 4,
    rotatedShift: 30,
    textRise: 2,
    sideBox: 10,
    sideText: 5,
    labelGap: 10
  },
  arrow: { reroutedRadius: 10, radius: 20, laneGap: 10, laneTries: 5, laneShrink: 5 },
  common: {
    titleFontSize: 18,
    titleFontWeight: 400,
    tagFontWeight: 400,
    titleTopMargin: 25,
    diagramPadding: 8
  }
};
var GIT_GEOMETRY = {
  commitRadius: "gitCommitRadius",
  /** LR: the lanes' shift down from v12 classic's spot. */
  laneShift: "gitLaneShift",
  branchLabelPaddingX: "gitBranchLabelPaddingX",
  branchLabelPaddingY: "gitBranchLabelPaddingY",
  branchLabelRadius: "gitBranchLabelRadius",
  /** TB/BT: the branch label box's shift to the left. */
  branchLabelShiftX: "gitBranchLabelShiftX",
  branchLabelOffsetY: "gitBranchLabelOffsetY",
  arrowWidth: "gitArrowWidth"
};

// diagram-gitgraph/src/layout/env.ts
var GIT_CONFIG_IGNORED = "GIT_CONFIG_IGNORED";
var WEIGHT_NORMAL = 400;
var WEIGHT_BOLD = 700;
function geometryOf(theme2) {
  const n = (name) => theme2.number(name);
  const g = GIT_GEOMETRY;
  return {
    commitRadius: n(g.commitRadius),
    laneOffset: n(g.laneShift) - GIT_METRICS.axis.laneLift,
    branchLabelPaddingX: n(g.branchLabelPaddingX),
    branchLabelPaddingY: n(g.branchLabelPaddingY),
    branchLabelRadius: n(g.branchLabelRadius),
    branchLabelOffsetX: -n(g.branchLabelShiftX),
    branchLabelOffsetY: n(g.branchLabelOffsetY),
    arrowWidth: n(g.arrowWidth)
  };
}
function envOf(ctx) {
  const m = GIT_METRICS;
  const conf = ctx.config.gitGraph ?? {};
  const lengthOf = lengthReader(GIT_CONFIG_IGNORED, ctx.warn);
  const { theme: theme2, measurer } = ctx;
  const family = theme2.value("fontFamily");
  const weight = fontWeightOf(theme2.value("fontWeight"), WEIGHT_BOLD, WEIGHT_NORMAL);
  const size = (name) => {
    const n = theme2.number(name);
    return Number.isFinite(n) && n > 0 ? n : theme2.number("fontSize");
  };
  return {
    m,
    g: geometryOf(theme2),
    showCommitLabel: conf.showCommitLabel !== false,
    showBranches: conf.showBranches !== false,
    rotateCommitLabel: conf.rotateCommitLabel !== false,
    parallelCommits: conf.parallelCommits === true,
    titleTopMargin: lengthOf(
      conf.titleTopMargin,
      m.common.titleTopMargin,
      "gitGraph.titleTopMargin"
    ),
    diagramPadding: lengthOf(
      conf.diagramPadding,
      m.common.diagramPadding,
      "gitGraph.diagramPadding"
    ),
    lineWidth: theme2.number("strokeWidth"),
    fonts: {
      branch: { family, size: theme2.number("fontSize"), weight },
      commit: { family, size: size("commitLabelFontSize"), weight },
      tag: { family, size: size("tagLabelFontSize"), weight: m.common.tagFontWeight },
      title: { family, size: m.common.titleFontSize, weight: m.common.titleFontWeight }
    },
    text(written, font, x = 0, y = 0) {
      const lines = written.map(decodeEntities);
      const { ascent, lineHeight } = measurer.metrics(font);
      let width = 0;
      for (const line of lines) width = Math.max(width, measurer.width(line, font, 0));
      return {
        lines,
        font,
        x,
        y,
        width,
        height: lines.length * lineHeight,
        lineHeight,
        baseline: ascent
      };
    }
  };
}
var atBaseline = (t, x, baseline) => ({
  ...t,
  x,
  y: baseline - t.baseline
});
var DEG = Math.PI / 180;
function apply(t, p) {
  if (!t) return p;
  const a = t.angle * DEG;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const x = p.x - t.cx;
  const y = p.y - t.cy;
  return { x: t.cx + x * cos - y * sin + t.dx, y: t.cy + x * sin + y * cos + t.dy };
}
var corners = (r) => [
  { x: r.x, y: r.y },
  { x: r.x + r.width, y: r.y },
  { x: r.x + r.width, y: r.y + r.height },
  { x: r.x, y: r.y + r.height }
];
var Bounds = class {
  x1 = Infinity;
  y1 = Infinity;
  x2 = -Infinity;
  y2 = -Infinity;
  point(p, reach = 0) {
    this.x1 = Math.min(this.x1, p.x - reach);
    this.y1 = Math.min(this.y1, p.y - reach);
    this.x2 = Math.max(this.x2, p.x + reach);
    this.y2 = Math.max(this.y2, p.y + reach);
    return this;
  }
  /** The rectangle as `transform` draws it. */
  rect(r, transform) {
    for (const c of corners(r)) this.point(apply(transform, c));
    return this;
  }
  get empty() {
    return this.x1 > this.x2;
  }
  /** The box grown by `pad` on every side; a point at the origin when nothing was added. */
  box(pad = 0) {
    if (this.empty) return { x: -pad, y: -pad, width: 2 * pad, height: 2 * pad };
    return {
      x: this.x1 - pad,
      y: this.y1 - pad,
      width: this.x2 - this.x1 + 2 * pad,
      height: this.y2 - this.y1 + 2 * pad
    };
  }
};

// diagram-gitgraph/src/layout/labels.ts
function labelSpan(env, dir, name) {
  const bl = env.m.branchLabel;
  if (dir === "LR") {
    const size = name.height + bl.boxExtraY + env.g.branchLabelPaddingY;
    return { start: env.g.laneOffset - size / 2, size };
  }
  return {
    start: -name.width / 2 - bl.sideBox + env.g.branchLabelOffsetX,
    size: name.width + bl.boxExtraX + env.g.branchLabelPaddingX
  };
}
function lanesOf(env, model, p) {
  const { axis, branchLabel: bl } = env.m;
  const g = env.g;
  const dir = model.direction;
  return model.branches.map((b, i) => {
    const pos = p.lanes[i];
    const lane = { branch: b.name, index: i, pos };
    if (!env.showBranches) return lane;
    const name = p.names[i];
    const spine = dir === "LR" ? pos + g.laneOffset : pos;
    const width = name.width + bl.boxExtraX + g.branchLabelPaddingX;
    const height = name.height + bl.boxExtraY + g.branchLabelPaddingY;
    const span = labelSpan(env, dir, name);
    let box;
    let textX;
    if (dir === "LR") {
      const rotated = env.rotateCommitLabel ? bl.rotatedShift : 0;
      box = {
        x: -name.width - bl.boxLeft - rotated + bl.shiftX,
        y: pos + span.start,
        width,
        height
      };
      textX = box.x + (width - name.width) / 2;
    } else {
      const y = dir === "TB" ? 0 - g.branchLabelOffsetY : p.maxPos + g.branchLabelOffsetY;
      box = { x: pos + span.start, y, width, height };
      textX = pos - name.width / 2 - bl.sideText;
    }
    const top = box.y + (height - name.height) / 2 - bl.textRise;
    const text = atBaseline(name, textX, top + name.font.size);
    const [from, to] = dir === "BT" ? [p.maxPos, axis.start] : [axis.start, p.maxPos];
    const line = dir === "LR" ? { x1: 0, y1: spine, x2: p.maxPos, y2: spine } : { x1: pos, y1: from, x2: pos, y2: to };
    return { ...lane, line, label: { box, radius: g.branchLabelRadius, text } };
  });
}
var labelled = (c) => c.type !== "CHERRY_PICK" && (c.type !== "MERGE" || c.customId);
function commitLabel(env, model, c, at, raw) {
  if (!env.showCommitLabel || !labelled(c)) return void 0;
  const cl = env.m.commitLabel;
  const t = env.text([c.id], env.fonts.commit);
  const w = t.width;
  const h = t.height;
  const size = { width: w + 2 * cl.pad, height: h + 2 * cl.pad };
  if (model.direction === "LR") {
    const box2 = { x: at.x - w / 2 - cl.pad, y: at.y + cl.boxTop, ...size };
    const text2 = atBaseline(t, at.x - w / 2, at.y + cl.baseline);
    if (!env.rotateCommitLabel) return { box: box2, text: text2 };
    const transform = {
      dx: cl.shiftX - (w + cl.shiftXPad) / cl.shiftUnit * cl.shiftXRate,
      dy: cl.shiftY + w / cl.shiftUnit * cl.shiftYRate,
      angle: cl.angle,
      cx: raw,
      cy: at.y
    };
    return { box: box2, text: text2, transform };
  }
  const box = { x: at.x - (w + cl.sideText + cl.sideBox), y: at.y - cl.sideTop, ...size };
  const text = atBaseline(t, at.x - (w + cl.sideText), at.y + h - cl.sideTop);
  if (!env.rotateCommitLabel) return { box, text };
  return { box, text, transform: { dx: 0, dy: 0, angle: cl.angle, cx: at.x, cy: at.y } };
}
function tagsOf(env, model, c, at, raw) {
  if (c.tags.length === 0) return [];
  const tm = env.m.tag;
  const texts = c.tags.map((tag) => env.text([tag], env.fonts.tag));
  let maxW = 0;
  let maxH = 0;
  for (const t of texts) {
    maxW = Math.max(maxW, t.width);
    maxH = Math.max(maxH, t.height);
  }
  const h2 = maxH / 2;
  const n = c.tags.length;
  return c.tags.map((tag, i) => {
    const t = texts[i];
    const yOffset = (n - 1 - i) * tm.step;
    if (model.direction === "LR") {
      const ly = at.y - tm.middle - yOffset;
      const left = at.x - maxW / 2 - tm.padX;
      const right = at.x + maxW / 2 + tm.padX;
      const tail = raw - maxW / 2 - tm.padX / 2;
      return {
        tag,
        points: [
          { x: tail, y: ly + tm.padY },
          { x: tail, y: ly - tm.padY },
          { x: left, y: ly - h2 - tm.padY },
          { x: right, y: ly - h2 - tm.padY },
          { x: right, y: ly + h2 + tm.padY },
          { x: left, y: ly + h2 + tm.padY }
        ],
        hole: { x: raw - maxW / 2 + tm.padX / 2, y: ly, r: tm.hole },
        text: atBaseline(t, at.x - t.width / 2, at.y - tm.baseline - yOffset)
      };
    }
    const yo = raw + yOffset;
    const body = at.x + tm.sideBody;
    const end = body + maxW + tm.padX;
    const rotate2 = { angle: tm.angle, cx: at.x, cy: raw };
    return {
      tag,
      points: [
        { x: at.x, y: yo + tm.padY },
        { x: at.x, y: yo - tm.padY },
        { x: body, y: yo - h2 - tm.padY },
        { x: end, y: yo - h2 - tm.padY },
        { x: end, y: yo + h2 + tm.padY },
        { x: body, y: yo + h2 + tm.padY }
      ],
      hole: { x: at.x + tm.padX / 2, y: yo, r: tm.hole },
      text: atBaseline(t, at.x + tm.sideTextX, yo + tm.sideTextBaseline),
      transform: { dx: tm.sideShift, dy: tm.sideShift, ...rotate2 },
      textTransform: { dx: tm.sideTextShift, dy: tm.sideTextShift, ...rotate2 }
    };
  });
}

// diagram-gitgraph/src/layout/place.ts
var nameLines = (name) => name.split("\n").map((l) => l.trim());
function place(env, model) {
  const { axis } = env.m;
  const vertical = model.direction !== "LR";
  const names = model.branches.map((b) => env.text(nameLines(b.name), env.fonts.branch));
  const lanes = [];
  let at = 0;
  let labelEnd = -Infinity;
  names.forEach((t) => {
    if (env.showBranches) {
      const span = labelSpan(env, model.direction, t);
      if (at + span.start < labelEnd) at = labelEnd + env.m.branchLabel.labelGap - span.start;
      labelEnd = at + span.start + span.size;
    }
    lanes.push(at);
    at += axis.lanePitch + (env.rotateCommitLabel ? axis.rotatedLanePitch : 0) + (vertical ? t.width / 2 : 0);
  });
  const laneIndex = new Map(model.branches.map((b, i) => [b.name, i]));
  const commits = model.commits;
  const laneOf = commits.map((c) => laneIndex.get(c.branch) ?? 0);
  const index = new Map(commits.map((c, i) => [c.id, i]));
  const earlier = (c, i) => {
    const out = [];
    for (const p of c.parents) {
      const j = index.get(p);
      if (j !== void 0 && j !== i && commits[j].seq < c.seq) out.push(j);
    }
    return out;
  };
  const closest = (js, pos, low) => {
    let best = js[0];
    for (const j of js) if (low ? pos(j) <= pos(best) : pos(j) >= pos(best)) best = j;
    return best;
  };
  const order = commits.map((c, i) => i).sort((a, b) => commits[a].seq - commits[b].seq);
  const along = new Array(commits.length).fill(0);
  const raw = new Array(commits.length).fill(0);
  let maxPos = 0;
  if (model.direction === "BT" && env.parallelCommits) {
    const first = new Array(commits.length).fill(0);
    const roots = /* @__PURE__ */ new Set();
    let cur = axis.start;
    let deepest = axis.start;
    for (const i of order) {
      const ps = earlier(commits[i], i);
      if (ps.length > 0) {
        cur = first[closest(ps, (j) => first[j], true)] + axis.step;
        deepest = Math.max(deepest, cur);
      } else roots.add(i);
      first[i] = cur + axis.offset;
    }
    const second = new Array(commits.length).fill(0);
    for (const i of roots) second[i] = deepest + axis.start;
    for (const i of order) {
      if (roots.has(i)) continue;
      const ps = earlier(commits[i], i);
      second[i] = second[closest(ps, (j) => second[j], true)] - axis.step - axis.offset;
    }
    for (const i of [...order].reverse()) {
      const pos = second[i] - axis.step;
      raw[i] = pos;
      along[i] = pos;
      maxPos = Math.max(maxPos, pos + axis.step);
    }
  } else {
    let pos = vertical ? axis.start : 0;
    const seq = model.direction === "BT" ? [...order].reverse() : order;
    for (const i of seq) {
      if (env.parallelCommits) {
        const ps = earlier(commits[i], i);
        if (ps.length > 0) pos = along[closest(ps, (j) => along[j], false)] + axis.step;
        else pos = vertical ? axis.start : 0;
      }
      raw[i] = pos;
      along[i] = pos + axis.offset;
      pos += axis.step + axis.offset;
      maxPos = Math.max(maxPos, pos);
    }
  }
  const points = commits.map((_, i) => {
    const lane = lanes[laneOf[i]] ?? 0;
    return vertical ? { x: lane, y: along[i] } : { x: along[i], y: lane + env.g.laneOffset };
  });
  return { lanes, names, points, raw, laneOf, maxPos };
}

// diagram-gitgraph/src/layout/layout.ts
function layoutGitGraph(model, ctx) {
  const env = envOf(ctx);
  const p = place(env, model);
  const lanes = lanesOf(env, model, p);
  const commits = model.commits.map((c, i) => {
    const at = p.points[i];
    const raw = p.raw[i];
    const label = commitLabel(env, model, c, at, raw);
    return {
      id: c.id,
      ast: c.astId,
      seq: c.seq,
      branch: c.branch,
      lane: p.laneOf[i],
      ...at,
      symbol: c.customType ?? c.type,
      radius: env.g.commitRadius,
      ...label ? { label } : {},
      tags: tagsOf(env, model, c, at, raw)
    };
  });
  const arrows = arrowsOf(env, model, p);
  const drawn = drawnBounds(env, lanes, commits, arrows);
  const title = titleOf(env, model.title, drawn);
  if (title) drawn.rect(title);
  return {
    direction: model.direction,
    lanes,
    commits,
    arrows,
    arrowWidth: env.g.arrowWidth,
    lineWidth: env.lineWidth,
    ...title ? { title } : {},
    bounds: drawn.box(env.diagramPadding)
  };
}
function drawnBounds(env, lanes, commits, arrows) {
  const b = new Bounds();
  for (const lane of lanes) {
    if (lane.line) {
      const half2 = env.lineWidth / 2;
      b.point({ x: lane.line.x1, y: lane.line.y1 }, half2).point(
        { x: lane.line.x2, y: lane.line.y2 },
        half2
      );
    }
    if (lane.label) b.rect(lane.label.box).rect(lane.label.text);
  }
  for (const c of commits) {
    b.point(c, c.radius);
    if (c.label) b.rect(c.label.box, c.label.transform).rect(c.label.text, c.label.transform);
    for (const t of c.tags) {
      for (const pt of t.points) b.rect({ ...pt, width: 0, height: 0 }, t.transform);
      b.point(apply(t.transform, t.hole), t.hole.r);
      b.rect(t.text, t.textTransform);
    }
  }
  const half = env.g.arrowWidth / 2;
  for (const a of arrows) for (const cmd of a.path) b.point(cmd, half);
  return b;
}
function titleOf(env, title, drawn) {
  if (title === void 0 || title.trim() === "") return void 0;
  const t = env.text([title], env.fonts.title);
  const box = drawn.box();
  return atBaseline(t, box.x + box.width / 2 - t.width / 2, -env.titleTopMargin);
}

// diagram-gitgraph/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** The `cherry-pick` keyword. */
  CherryPick: F,
  /** `gitGraph:`, one token (no boundary after it). */
  GitGraphColon: F + 1,
  Highlight: F + 2,
  /** The `gitGraph` keyword: only before a blank, `%%` or the end. */
  GitGraph: F + 3,
  Checkout: F + 4,
  Reverse: F + 5,
  /** `parent:`. */
  Parent: F + 6,
  Commit: F + 7,
  Normal: F + 8,
  Branch: F + 9,
  /** `order:`. */
  Order: F + 10,
  Switch: F + 11,
  /** `type:`. */
  Type: F + 12,
  Merge: F + 13,
  /** `msg:`. */
  Msg: F + 14,
  /** `tag:`. */
  Tag: F + 15,
  /** `id:`. */
  Id: F + 16,
  LR: F + 17,
  TB: F + 18,
  BT: F + 19,
  Colon: F + 20,
  /** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
  AccDescr: F + 21,
  /** `accTitle: …` to `%%` or the line end, with the blanks before it. */
  AccTitle: F + 22,
  /** `title`, then a blank and the line to `%%` or its end, with the blanks before it. */
  Title: F + 23,
  /** `0`, or `[1-9][0-9]*` not followed by `.` (the regex gives up a digit to get there). */
  Int: F + 24,
  /** A `"…"` or `'…'` string; `\` escapes any character but a line end. */
  String: F + 25,
  /** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
  Yaml: F + 26,
  /** A name: `\w([-./\w]*[-\w])?`. A word keyword yields to it where it is longer. */
  Reference: F + 27
};
var GITGRAPH_TRIVIA = /* @__PURE__ */ kindSet(
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.Yaml
);
var LANGIUM_NAMES = {
  [T.CherryPick]: "cherry-pick",
  [T.GitGraphColon]: "gitGraph:",
  [T.Highlight]: "HIGHLIGHT",
  [T.GitGraph]: "gitGraph",
  [T.Checkout]: "checkout",
  [T.Reverse]: "REVERSE",
  [T.Parent]: "parent:",
  [T.Commit]: "commit",
  [T.Normal]: "NORMAL",
  [T.Branch]: "branch",
  [T.Order]: "order:",
  [T.Switch]: "switch",
  [T.Type]: "type:",
  [T.Merge]: "merge",
  [T.Msg]: "msg:",
  [T.Tag]: "tag:",
  [T.Id]: "id:",
  [T.LR]: "LR",
  [T.TB]: "TB",
  [T.BT]: "BT",
  [T.Colon]: ":",
  [T.AccDescr]: "ACC_DESCR",
  [T.AccTitle]: "ACC_TITLE",
  [T.Title]: "TITLE",
  [T.Int]: "INT",
  [T.String]: "STRING",
  [Kind.Newline]: "NEWLINE",
  [T.Yaml]: "YAML",
  [Kind.Directive]: "DIRECTIVE",
  [Kind.Comment]: "SINGLE_LINE_COMMENT",
  [T.Reference]: "REFERENCE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-gitgraph/src/parser/lexer.ts
var OPTIONS = {
  accDescr: T.AccDescr,
  accTitle: T.AccTitle,
  title: T.Title,
  string: T.String,
  yaml: T.Yaml,
  charsPerToken: 6
};
function lex(src, from, view) {
  return new GitGraphLexer(src, from, view, OPTIONS).run();
}
var KEYWORDS = [
  ["cherry-pick", T.CherryPick, true],
  ["gitGraph:", T.GitGraphColon, false],
  ["HIGHLIGHT", T.Highlight, true],
  ["gitGraph", T.GitGraph, true],
  ["checkout", T.Checkout, true],
  ["REVERSE", T.Reverse, true],
  ["parent:", T.Parent, false],
  ["commit", T.Commit, true],
  ["NORMAL", T.Normal, true],
  ["branch", T.Branch, true],
  ["order:", T.Order, false],
  ["switch", T.Switch, true],
  ["type:", T.Type, false],
  ["merge", T.Merge, true],
  ["msg:", T.Msg, false],
  ["tag:", T.Tag, false],
  ["id:", T.Id, false],
  ["LR", T.LR, true],
  ["TB", T.TB, true],
  ["BT", T.BT, true]
];
var GitGraphLexer = class extends RuleLexer {
  /** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
  scan(p) {
    const c = this.text.charCodeAt(p);
    let e = isLetter(c) ? this.keywords(p, c) : -1;
    if (e < 0 && c === COLON) e = this.match(T.Colon, p + 1);
    if (e < 0) e = this.accessibility(p);
    if (e < 0 && isDigit(c)) e = this.int(p);
    if (e < 0 && (c === DQUOTE || c === APOSTROPHE)) e = this.string(p, c);
    if (e < 0) e = this.tail(p, c);
    if (e < 0 && isWord(c)) e = this.match(T.Reference, this.reference(p));
    return e;
  }
  // --- Rules --------------------------------------------------------------------------------
  /**
   * The keyword rules, in order: the first whose word is at `p` (and, for `gitGraph`, followed
   * by `(?:(?=%%)|(?!\S))`), unless it is a word keyword and REFERENCE matches more there.
   */
  keywords(p, c) {
    const { text } = this;
    for (const [word, kind, longer] of KEYWORDS) {
      if (word.charCodeAt(0) !== c || !text.startsWith(word, p)) continue;
      const q = p + word.length;
      if (kind === T.GitGraph && !this.boundary(q)) continue;
      if (longer) {
        const r = this.reference(p);
        if (r > q) return this.match(T.Reference, r);
      }
      return this.match(kind, q);
    }
    return -1;
  }
  /**
   * INT: `0|[1-9][0-9]*(?!\.)`, with the regex's backtracking: a digit run before a `.` gives
   * up its last digit (`12.` is `1`; `1.` is no INT).
   */
  int(p) {
    if (this.text.charCodeAt(p) === DIGIT_0) return this.match(T.Int, p + 1);
    const d = this.digits(p);
    if (this.text.charCodeAt(d) !== DOT) return this.match(T.Int, d);
    return d - p >= 2 ? this.match(T.Int, d - 1) : -1;
  }
  /** REFERENCE from a `\w` at `p`: `\w([-./\w]*[-\w])?`, the run to its last `[-\w]`. */
  reference(p) {
    const { text, n } = this;
    let last = p + 1;
    for (let j = p + 1; j < n; j++) {
      const c = text.charCodeAt(j);
      if (isWord(c) || c === DASH) last = j + 1;
      else if (c !== DOT && c !== SLASH) break;
    }
    return last;
  }
  tail = commonTrivia(
    this.text,
    this.match.bind(this),
    this.directiveOrComment.bind(this),
    this.yaml.bind(this)
  );
};

// diagram-gitgraph/src/parser/build.ts
var GOLDEN = 2654435761;
var GitBuilder = class {
  /**
   * @param written - every `id:` value in the text, so that a derived id never takes one that a
   *   later statement writes out (v12's random digits practically never did).
   */
  constructor(diagnostics, mainBranch, mainBranchOrder, written = /* @__PURE__ */ new Set(), maxNodes) {
    this.diagnostics = diagnostics;
    this.mainBranch = mainBranch;
    this.written = written;
    this.maxNodes = maxNodes;
    this.current = mainBranch;
    this.heads.set(mainBranch, null);
    this.config.set(mainBranch, { order: mainBranchOrder });
  }
  /** By id, in first-insertion order; a later commit with the same id replaces the value. */
  commits = /* @__PURE__ */ new Map();
  /** Where each commit id was first given (the `id:` value, or the statement for a derived id). */
  idAt = /* @__PURE__ */ new Map();
  /** Each branch's head id, `null` while it has none; creation order. */
  heads = /* @__PURE__ */ new Map();
  config = /* @__PURE__ */ new Map();
  head = null;
  current;
  seq = 0;
  /** Commits and branches so far, the main branch included (`maxNodes`). */
  items = 1;
  /**
   * The reference implementation's `nextId` (D260): `<seq>-` and seven hex digits of a
   * multiplicative hash of the sequence number; an id already in use, or written anywhere in the
   * text, moves to the next salt.
   */
  nextId() {
    for (let salt = this.seq + 1; ; salt += GOLDEN) {
      const hex = (Math.imul(salt, GOLDEN) >>> 0).toString(16).padStart(8, "0").slice(0, 7);
      const id = `${this.seq}-${hex}`;
      if (!this.commits.has(id) && !this.written.has(id)) return id;
    }
  }
  add(commit, at) {
    this.head = commit;
    this.commits.set(commit.id, commit);
    if (!this.idAt.has(commit.id)) this.idAt.set(commit.id, at);
    this.heads.set(this.current, commit.id);
    this.checkNodes(at);
  }
  /** The integrator's cap, after a commit or a branch is added (#721). */
  checkNodes(at) {
    checkLimit(
      this.diagnostics,
      "maxNodes",
      ++this.items,
      this.maxNodes,
      "commits and branches",
      at
    );
  }
  headOf(branch) {
    const id = this.heads.get(branch);
    return id ? this.commits.get(id) : void 0;
  }
  /** v12 `commit`. */
  commit(input) {
    const given = input.id?.value;
    const id = given || this.nextId();
    const first = this.idAt.get(id);
    if (input.id && given && first) {
      this.diagnostics.warning(
        "GIT_DUPLICATE_ID",
        `The commit id \`${given}\` is already used: this commit replaces the earlier one, which is no longer drawn. Give each commit its own id.`,
        input.id.range,
        { related: [{ message: `\`${given}\` is first used here`, range: first }] }
      );
    }
    this.add(
      {
        id,
        customId: !!given,
        message: input.message,
        seq: this.seq++,
        type: input.type ?? "NORMAL",
        tags: Object.freeze([...input.tags]),
        parents: Object.freeze(this.head ? [this.head.id] : []),
        branch: this.current,
        astId: input.astId
      },
      input.id && given ? input.id.range : input.keyword
    );
  }
  /** v12 `branch`: create it at the current head and check it out. */
  branch(name, order, astId) {
    if (this.heads.has(name.value)) {
      this.diagnostics.error(
        "GIT_BRANCH_EXISTS",
        `The branch \`${name.value}\` already exists. Give the new branch another name, or write \`checkout ${name.value}\` to switch to it.`,
        name.range
      );
      return;
    }
    this.heads.set(name.value, this.head ? this.head.id : null);
    this.config.set(name.value, { order, astId });
    this.checkNodes(name.range);
    this.switchTo(name.value);
  }
  /** v12 `checkout` (and `switch`). */
  checkout(name) {
    if (!this.heads.has(name.value)) {
      this.diagnostics.error(
        "GIT_UNKNOWN_BRANCH",
        `There is no branch \`${name.value}\` to check out yet. Create it first with \`branch ${name.value}\`.`,
        name.range
      );
      return;
    }
    this.switchTo(name.value);
  }
  switchTo(name) {
    this.current = name;
    this.head = this.headOf(name) ?? null;
  }
  /** v12 `merge`: its seven checks in v12's order, then the merge commit. */
  merge(input) {
    const { diagnostics: d, current } = this;
    const other = input.branch.value;
    const at = input.branch.range;
    const customId = input.id?.value;
    const currentCommit = this.headOf(current);
    const otherHead = this.heads.get(other);
    const otherCommit = otherHead ? this.commits.get(otherHead) : void 0;
    if (currentCommit && otherCommit && currentCommit.branch === other) {
      d.error(
        "GIT_MERGE_INTO_ITSELF",
        `Cannot merge \`${other}\` here: the head of the current branch \`${current}\` is a commit of \`${other}\`, so the branch would be merged into itself. Add a commit on \`${current}\` first.`,
        at
      );
      return;
    }
    if (current === other) {
      d.error(
        "GIT_MERGE_CURRENT_BRANCH",
        `Cannot merge \`${other}\` into itself: it is the current branch. Check out the branch to merge into first, e.g. \`checkout ${this.mainBranch}\`.`,
        at
      );
      return;
    }
    if (!currentCommit) {
      d.error(
        "GIT_MERGE_NO_COMMITS",
        `Cannot merge into \`${current}\`: the current branch has no commits yet. Add a \`commit\` on \`${current}\` before the merge.`,
        at
      );
      return;
    }
    if (!this.heads.has(other)) {
      d.error(
        "GIT_MERGE_UNKNOWN_BRANCH",
        `There is no branch \`${other}\` to merge. Create it with \`branch ${other}\` and commit on it first.`,
        at
      );
      return;
    }
    if (!otherCommit) {
      d.error(
        "GIT_MERGE_EMPTY_BRANCH",
        `Cannot merge \`${other}\`: it has no commits yet. Add a \`commit\` on \`${other}\` before the merge.`,
        at
      );
      return;
    }
    if (currentCommit === otherCommit) {
      d.error(
        "GIT_MERGE_SAME_HEAD",
        `Cannot merge \`${other}\` into \`${current}\`: both branches end at the same commit, so there is nothing to merge. Add a commit on \`${other}\` first.`,
        at
      );
      return;
    }
    if (input.id && customId && this.commits.has(customId)) {
      const first = this.idAt.get(customId);
      d.error(
        "GIT_MERGE_DUPLICATE_ID",
        `The commit id \`${customId}\` is already used, and a merge needs an id of its own. Choose another id.`,
        input.id.range,
        first ? { related: [{ message: `\`${customId}\` is first used here`, range: first }] } : {}
      );
      return;
    }
    const head = this.head;
    this.add(
      {
        id: customId || this.nextId(),
        customId: !!customId,
        message: `merged branch ${other} into ${current}`,
        seq: this.seq++,
        type: "MERGE",
        ...input.type ? { customType: input.type } : {},
        tags: Object.freeze([...input.tags]),
        parents: Object.freeze(head ? [head.id, otherHead ?? ""] : []),
        branch: current,
        astId: input.astId
      },
      input.id && customId ? input.id.range : input.keyword
    );
  }
  /** v12 `cherryPick`: its five reachable checks in v12's order, then the new commit. */
  cherryPick(input) {
    const source = this.pickSource(input);
    if (!source) return;
    const { current } = this;
    const parent = input.parent?.value;
    const head = this.head;
    const tag = `cherry-pick:${source.id}${source.type === "MERGE" ? `|parent:${parent ?? ""}` : ""}`;
    this.add(
      {
        id: this.nextId(),
        customId: false,
        message: `cherry-picked ${source.message} into ${current}`,
        seq: this.seq++,
        type: "CHERRY_PICK",
        tags: Object.freeze(input.tags ? input.tags.filter(Boolean) : [tag]),
        parents: Object.freeze(head ? [head.id, source.id] : []),
        branch: current,
        astId: input.astId
      },
      input.keyword
    );
  }
  /** The commit a cherry-pick copies, or `undefined` after reporting the check that failed. */
  pickSource(input) {
    const { diagnostics: d, current } = this;
    const sourceId = input.id?.value;
    const source = sourceId ? this.commits.get(sourceId) : void 0;
    if (!source) {
      d.error(
        "GIT_CHERRY_PICK_UNKNOWN_COMMIT",
        sourceId ? `There is no commit \`${sourceId}\` to cherry-pick. Name the commit with \`id:\` where it is made, and cherry-pick it after that.` : 'A cherry-pick needs the id of the commit to copy, e.g. `cherry-pick id:"A"`.',
        input.id?.range ?? input.missing
      );
      return void 0;
    }
    const parent = input.parent?.value;
    if (input.parent && parent && !source.parents.includes(parent)) {
      d.error(
        "GIT_CHERRY_PICK_NOT_A_PARENT",
        source.parents.length > 0 ? `\`${parent}\` is not a parent of \`${source.id}\`: \`parent:\` names one of ${source.parents.map((p) => `\`${p}\``).join(" or ")}.` : `\`${parent}\` is not a parent of \`${source.id}\`, which has none: leave \`parent:\` out.`,
        input.parent.range
      );
      return void 0;
    }
    if (source.type === "MERGE" && !parent) {
      d.error(
        "GIT_CHERRY_PICK_MERGE_PARENT",
        `\`${source.id}\` is a merge commit: say which of its parents to follow with \`parent:\`, e.g. \`cherry-pick id:"${source.id}" parent:"${source.parents[0] ?? ""}"\`.`,
        input.id?.range ?? input.missing
      );
      return void 0;
    }
    if (source.branch === current) {
      d.error(
        "GIT_CHERRY_PICK_SAME_BRANCH",
        `\`${source.id}\` is already on the current branch \`${current}\`. Check out another branch before cherry-picking it.`,
        input.id?.range ?? input.missing
      );
      return void 0;
    }
    if (!this.headOf(current)) {
      d.error(
        "GIT_CHERRY_PICK_NO_COMMITS",
        `Cannot cherry-pick onto \`${current}\`: the current branch has no commits yet. Add a \`commit\` on \`${current}\` first.`,
        input.id?.range ?? input.missing
      );
      return void 0;
    }
    return source;
  }
  /** The commits by `seq` (v12 `getCommitsArray`). */
  commitList() {
    return [...this.commits.values()].sort((a, b) => a.seq - b.seq).map((c) => Object.freeze(c));
  }
  /** The branches in drawing order (v12 `getBranchesAsObjArray`: by order, a stable sort). */
  branchList() {
    const list = [];
    for (const [name, { order, astId }] of this.config) {
      const head = this.heads.get(name) ?? null;
      list.push(Object.freeze(astId ? { name, order, head, astId } : { name, order, head }));
    }
    return list.sort((a, b) => a.order - b.order);
  }
  get currentBranch() {
    return this.current;
  }
  get headId() {
    return this.head?.id ?? null;
  }
};
var WRITTEN_TYPES = {
  NORMAL: "NORMAL",
  REVERSE: "REVERSE",
  HIGHLIGHT: "HIGHLIGHT"
};

// diagram-gitgraph/src/parser/parser.ts
var MAIN_BRANCH = "main";
var MAIN_ORDER = 0;
var TEXT = [T.Title, T.AccTitle, T.AccDescr];
var STATEMENT = [T.Commit, T.Branch, T.Merge, T.Checkout, T.Switch, T.CherryPick];
var LINE_END = [Kind.Newline, Kind.EOF];
var DOC = [...STATEMENT, ...TEXT, ...LINE_END];
var HEAD = [T.GitGraph, T.GitGraphColon, Kind.Newline];
var DIRECTIONS = [T.LR, T.TB, T.BT];
var AFTER_GIT_GRAPH = [T.Colon, ...DIRECTIONS, ...DOC];
var NAME = [T.Reference, T.String];
var TYPES = [T.Normal, T.Reverse, T.Highlight];
var COMMIT_OPTIONS = [T.Id, T.Msg, T.String, T.Tag, T.Type];
var MERGE_OPTIONS = [T.Id, T.Tag, T.Type];
var PICK_OPTIONS = [T.Id, T.Tag, T.Parent];
var AFTER_BRANCH = [T.Order, ...LINE_END];
var PROBE_FOLLOWS = kindSet(
  T.GitGraphColon,
  T.Colon,
  T.Id,
  T.Msg,
  T.Tag,
  T.Type,
  T.Parent,
  T.Order,
  T.String
);
var TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
var EXPECTED = new ExpectedTable([
  ["`gitGraph`", [T.GitGraph, T.GitGraphColon]],
  ["a direction `LR`, `TB` or `BT`", DIRECTIONS],
  ["`:`", [T.Colon]],
  ["a statement such as `commit`, `branch`, `checkout`, `merge` or `cherry-pick`", STATEMENT],
  ["`title`, `accTitle:` or `accDescr`", TEXT],
  ["a branch name", [T.Reference]],
  ['a quoted text such as `"text"`', [T.String]],
  ["an option such as `id:` or `tag:`", [T.Id, T.Msg, T.Tag, T.Type, T.Parent, T.Order]],
  ["a commit type `NORMAL`, `REVERSE` or `HIGHLIGHT`", TYPES],
  ["a whole number such as `1`", [T.Int]],
  ["a line break", [Kind.Newline]],
  ["the end of the text", [Kind.EOF]]
]);
var DIRECTION_OF = { [T.LR]: "LR", [T.TB]: "TB", [T.BT]: "BT" };
var ONE_PER_LINE = "put each statement on a line of its own";
var KEYWORDS2 = ["cherry-pick", "checkout", "commit", "branch", "switch", "merge"];
var OPTIONS_OF = {
  [T.Commit]: "`commit` takes `id:`, `msg:` (or a quoted message), `tag:` and `type:`",
  [T.Merge]: "`merge <branch>` takes `id:`, `tag:` and `type:`",
  [T.CherryPick]: "`cherry-pick` takes `id:`, `parent:` and `tag:`",
  [T.Branch]: "`branch <name>` takes `order:`"
};
var esc = /* @__PURE__ */ idEscaper(`${ID_RESERVED}${ID_CONTROL}`);
function parseGitGraph(src, options = {}) {
  return new GitGraphParser(src, options).parse();
}
var GRAMMAR = {
  lex,
  trivia: GITGRAPH_TRIVIA,
  probeFollows: PROBE_FOLLOWS,
  probeMode: /* @__PURE__ */ textProbeMode({
    texts: TEXTS,
    accDescr: T.AccDescr,
    string: T.String,
    unclosedOnLine: true
  }),
  expected: EXPECTED
};
var GitGraphParser = class extends RuleParser {
  constructor(src, options) {
    const given = options.preprocessed;
    super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
    this.options = options;
    this.git = new GitBuilder(
      this.st.diagnostics,
      options.mainBranchName ?? MAIN_BRANCH,
      options.mainBranchOrder ?? MAIN_ORDER,
      this.writtenIds(),
      options.maxNodes
    );
  }
  git;
  children = [];
  /** `#k` ordinals per id base (`c`, `m:dev`, `cp:A`, `co:dev`, `st`). */
  ordinals = /* @__PURE__ */ new Map();
  direction = "LR";
  /** The last in-text value of each (v12's Langium assignments: the last one wins). */
  texts = { title: "", accTitle: "", accDescr: "" };
  parse() {
    const { git } = this;
    this.statement(() => this.header());
    this.document();
    const fields = {
      direction: this.direction,
      commits: Object.freeze(git.commitList()),
      branches: Object.freeze(git.branchList()),
      mainBranch: git.mainBranch,
      currentBranch: git.currentBranch,
      head: git.headId
    };
    return this.finish(fields, this.texts, this.children, this.options);
  }
  /**
   * Every `id:` value a `commit` or `merge` writes (the ids the text defines), which derived ids
   * keep clear of (see {@link GitBuilder}). A cherry-pick's `id:` names an existing commit, so
   * it may name a derived id.
   */
  writtenIds() {
    const ids = /* @__PURE__ */ new Set();
    const { kind } = this.t;
    let statement;
    for (let j = 0; j + 1 < this.t.length; j++) {
      const k = kind[j] ?? Kind.EOF;
      if (k === Kind.Newline) statement = void 0;
      else if (STATEMENT.includes(k)) statement = k;
      else if (k === T.Id && kind[j + 1] === T.String && (statement === T.Commit || statement === T.Merge)) {
        ids.add(stringValue(this.raw(j + 1)));
      }
    }
    return ids;
  }
  // ---- tokens -------------------------------------------------------------------------
  /** `base#k`: the k-th id handed out for `base`. */
  ordinal(base) {
    const n = (this.ordinals.get(base) ?? 0) + 1;
    this.ordinals.set(base, n);
    return `${base}#${n}`;
  }
  /** `st:<k>`, for the header and the title and accessibility lines. */
  line() {
    const n = (this.ordinals.get("st") ?? 0) + 1;
    this.ordinals.set("st", n);
    return `st:${n}`;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** Report what was found where one of `want` was expected, then stop the statement. */
  fail(want, hint) {
    return this.unexpected(want, hint, void 0, withoutIndent(this.src, this.range()));
  }
  /**
   * Text no token rule matched: an unclosed string, or stray characters. (An unclosed
   * `accDescr {` or an `accTitle` without `:` lexes as a name, which {@link failHint} covers.)
   */
  unmatched(where) {
    this.unclosedString(where, "text");
    const text = this.raw();
    let why = "";
    if (text.startsWith(";"))
      why = `; \`;\` does not end a statement in a git graph: ${ONE_PER_LINE}`;
    else if (/^[^\w\s"']/.test(text)) {
      why = '; a branch name is letters, digits, `_`, `-`, `.` and `/`: quote any other name, e.g. `"my branch"`';
    }
    this.unexpectedChar(where, text, why);
  }
  failHint() {
    const k = this.kind();
    if (k === T.GitGraph || k === T.GitGraphColon)
      return "a git graph has one `gitGraph`, at its start";
    if (DIRECTIONS.includes(k))
      return "the direction goes on the `gitGraph` line, as `gitGraph TB:`";
    if (STATEMENT.includes(k) || TEXT.includes(k)) return ONE_PER_LINE;
    if (k !== T.Reference) return void 0;
    const word = this.raw();
    if (word === "accTitle") return "write the accessible title as `accTitle: \u2026`";
    if (word === "accDescr") {
      return "write the accessible description as `accDescr: \u2026`, or as `accDescr { \u2026 }` closed by `}`";
    }
    const keyword = KEYWORDS2.find((w) => w.toLowerCase() === word.toLowerCase());
    if (keyword) return `keywords are case-sensitive: write \`${keyword}\``;
    const glued = KEYWORDS2.find((w) => word.startsWith(w));
    if (glued) return `put a blank after \`${glued}\``;
    return void 0;
  }
  // ---- rules --------------------------------------------------------------------------
  /** `NEWLINE* ("gitGraph" | "gitGraph" ":" | "gitGraph:" | "gitGraph" Direction ":")` */
  header() {
    this.skipNewlines(HEAD);
    this.tested(HEAD);
    const k = this.kind();
    if (k !== T.GitGraph && k !== T.GitGraphColon) {
      const glued = k === T.Reference && this.raw().startsWith("gitGraph");
      this.fail(
        [T.GitGraph],
        glued ? "`gitGraph` is followed by a blank, a `:` or the end of the line" : "a git graph starts with `gitGraph`"
      );
    }
    const range = this.range(this.i++);
    let direction;
    if (k === T.GitGraph) {
      this.tested(AFTER_GIT_GRAPH);
      const next = this.kind();
      if (next === T.Colon) range.end = this.range(this.i++).end;
      else if (DIRECTIONS.includes(next)) {
        direction = DIRECTION_OF[next];
        this.i++;
        const colon = this.expect(T.Colon, "a direction takes a `:` after it, as `gitGraph TB:`");
        range.end = this.range(colon).end;
      }
    }
    if (direction) this.direction = direction;
    this.st.statement("header", range);
    this.children.push({
      id: this.line(),
      type: "Header",
      range,
      ...direction ? { direction } : {}
    });
  }
  /** `(NEWLINE | TitleAndAccessibilities | Statement)* EOF` */
  document() {
    this.eachLine(DOC, (k) => {
      if (k === T.Commit) this.commit();
      else if (k === T.Branch) this.branch();
      else if (k === T.Merge) this.merge();
      else if (k === T.Checkout || k === T.Switch) this.checkout(k);
      else if (k === T.CherryPick) this.cherryPick();
      else if (TEXT.includes(k)) this.text(k);
      else this.fail([...STATEMENT, ...TEXT]);
    });
  }
  /** `EOL: NEWLINE+ | EOF` (the loop takes the line breaks after the first). */
  eol(statement, options) {
    this.tested([...options, ...LINE_END]);
    const k = this.kind();
    if (k === Kind.EOF) return;
    if (k !== Kind.Newline) {
      let hint;
      if (STATEMENT.includes(k) || TEXT.includes(k)) hint = ONE_PER_LINE;
      else if (k === T.Reference && /^\w+$/.test(this.raw()) && options.length > 0) {
        hint = `${OPTIONS_OF[statement] ?? ""}, each written as \`name:\``;
      } else if (options.length > 0) hint = OPTIONS_OF[statement];
      this.fail([...options, ...LINE_END], hint);
    }
    this.i++;
  }
  /** The end of the last token read, for statement ranges. */
  lastEnd() {
    return this.t.end[this.i - 1] ?? 0;
  }
  /** `STRING`, converted. */
  string(after) {
    const j = this.expect(T.String, `${after} takes a quoted text, as \`${after}"text"\``);
    return { value: stringValue(this.raw(j)), range: this.range(j) };
  }
  /** `REFERENCE | STRING`: a branch name. */
  name(keyword) {
    this.tested(NAME);
    const k = this.kind();
    if (k === T.Reference) {
      const j = this.i++;
      return { value: this.raw(j), range: this.range(j) };
    }
    if (k === T.String) {
      const j = this.i++;
      return { value: stringValue(this.raw(j)), range: this.range(j) };
    }
    let hint;
    if (k === T.Title) {
      hint = `a name that starts with \`title\` must be quoted, as \`${keyword} "titled"\``;
    } else if (k === T.Int) {
      hint = `a name that starts with a number must be quoted, as \`${keyword} "123"\``;
    } else if (STATEMENT.includes(k) || DIRECTIONS.includes(k) || TYPES.includes(k)) {
      hint = `quote a name that is a keyword, as \`${keyword} "${this.raw().trim()}"\``;
    } else if (k === Kind.Newline || k === Kind.EOF) {
      hint = `write the branch name after \`${keyword}\``;
    }
    this.fail(NAME, hint);
  }
  /** `"type:" (NORMAL | REVERSE | HIGHLIGHT)` after `type:`. */
  commitType() {
    this.tested(TYPES);
    const k = this.kind();
    if (!TYPES.includes(k)) this.fail(TYPES);
    return WRITTEN_TYPES[this.raw(this.i++)];
  }
  /** `Commit: "commit" ("id:" STRING | "msg:"? STRING | "tag:" STRING | "type:" type)* EOL` */
  commit() {
    const keyword = this.range(this.i++);
    let commitId;
    let message;
    let commitType;
    const tags = [];
    for (; ; ) {
      this.tested(COMMIT_OPTIONS);
      const k = this.kind();
      if (k === T.Id) {
        this.i++;
        commitId = this.string("id:");
      } else if (k === T.Msg) {
        this.i++;
        message = this.string("msg:");
      } else if (k === T.String) message = this.string("msg:");
      else if (k === T.Tag) {
        this.i++;
        tags.push(this.string("tag:"));
      } else if (k === T.Type) {
        this.i++;
        commitType = this.commitType();
      } else break;
    }
    const range = { start: keyword.start, end: this.lastEnd() };
    this.eol(T.Commit, COMMIT_OPTIONS);
    const astId = commitId?.value ? this.id(`c:${esc(commitId.value)}`) : this.ordinal("c");
    const node = {
      id: astId,
      type: "Commit",
      range,
      ...commitId ? { commitId } : {},
      ...message ? { message } : {},
      tags,
      ...commitType ? { commitType } : {}
    };
    this.children.push(node);
    this.st.statement("commit", range);
    if (commitId) this.st.symbol(commitId.value, "commit", commitId.range, "def");
    this.git.commit({
      ...commitId ? { id: commitId } : {},
      message: message?.value ?? "",
      ...commitType ? { type: commitType } : {},
      tags: tags.map((t) => t.value),
      astId,
      keyword
    });
  }
  /** `Branch: "branch" (REFERENCE | STRING) ("order:" INT)? EOL` */
  branch() {
    const keyword = this.range(this.i++);
    const name = this.name("branch");
    let order;
    this.tested(AFTER_BRANCH);
    if (this.kind() === T.Order) {
      this.i++;
      const j = this.expect(T.Int, "`order:` takes a whole number, as `order: 2`");
      order = Number(this.raw(j));
    }
    const range = { start: keyword.start, end: this.lastEnd() };
    this.eol(T.Branch, order === void 0 ? [T.Order] : []);
    const base = `b:${esc(name.value)}`;
    const id = this.id(base);
    this.children.push({
      id,
      type: "Branch",
      range,
      name,
      ...order === void 0 ? {} : { order }
    });
    this.st.statement("branch", range);
    this.st.symbol(name.value, "branch", name.range, id === base ? "def" : "ref");
    this.git.branch(name, order ?? 0, id);
  }
  /** `Merge: "merge" (REFERENCE | STRING) ("id:" STRING | "tag:" STRING | "type:" type)* EOL` */
  merge() {
    const keyword = this.range(this.i++);
    const branch = this.name("merge");
    let commitId;
    let commitType;
    const tags = [];
    for (; ; ) {
      this.tested(MERGE_OPTIONS);
      const k = this.kind();
      if (k === T.Id) {
        this.i++;
        commitId = this.string("id:");
      } else if (k === T.Tag) {
        this.i++;
        tags.push(this.string("tag:"));
      } else if (k === T.Type) {
        this.i++;
        commitType = this.commitType();
      } else break;
    }
    const range = { start: keyword.start, end: this.lastEnd() };
    this.eol(T.Merge, MERGE_OPTIONS);
    const astId = this.ordinal(`m:${esc(branch.value)}`);
    const node = {
      id: astId,
      type: "Merge",
      range,
      branch,
      ...commitId ? { commitId } : {},
      tags,
      ...commitType ? { commitType } : {}
    };
    this.children.push(node);
    this.st.statement("merge", range);
    this.st.symbol(branch.value, "branch", branch.range, "ref");
    if (commitId) this.st.symbol(commitId.value, "commit", commitId.range, "def");
    this.git.merge({
      branch,
      ...commitId ? { id: commitId } : {},
      ...commitType ? { type: commitType } : {},
      tags: tags.map((t) => t.value),
      astId,
      keyword
    });
  }
  /** `Checkout: ("checkout" | "switch") (REFERENCE | STRING) EOL` */
  checkout(k) {
    const keyword = this.range(this.i++);
    const word = k === T.Switch ? "switch" : "checkout";
    const branch = this.name(word);
    const range = { start: keyword.start, end: this.lastEnd() };
    this.eol(k, []);
    const id = this.ordinal(`co:${esc(branch.value)}`);
    this.children.push({ id, type: "Checkout", range, keyword: word, branch });
    this.st.statement("checkout", range);
    this.st.symbol(branch.value, "branch", branch.range, "ref");
    this.git.checkout(branch);
  }
  /** `CherryPicking: "cherry-pick" ("id:" STRING | "tag:" STRING | "parent:" STRING)* EOL` */
  cherryPick() {
    const keyword = this.range(this.i++);
    let commitId;
    let parent;
    const tags = [];
    for (; ; ) {
      this.tested(PICK_OPTIONS);
      const k = this.kind();
      if (k === T.Id) {
        this.i++;
        commitId = this.string("id:");
      } else if (k === T.Parent) {
        this.i++;
        parent = this.string("parent:");
      } else if (k === T.Tag) {
        this.i++;
        tags.push(this.string("tag:"));
      } else break;
    }
    const range = { start: keyword.start, end: this.lastEnd() };
    let gap = range.end;
    while (/[\t ]/.test(this.src.charAt(gap))) gap++;
    this.eol(T.CherryPick, PICK_OPTIONS);
    const astId = this.ordinal(`cp:${esc(commitId?.value ?? "")}`);
    this.children.push({
      id: astId,
      type: "CherryPick",
      range,
      ...commitId ? { commitId } : {},
      ...parent ? { parent } : {},
      tags
    });
    this.st.statement("cherryPick", range);
    if (commitId) this.st.symbol(commitId.value, "commit", commitId.range, "ref");
    if (parent) this.st.symbol(parent.value, "commit", parent.range, "ref");
    this.git.cherryPick({
      ...commitId ? { id: commitId } : {},
      ...parent ? { parent } : {},
      // v12: Langium's empty array became `undefined`, so no `tag:` gives the default tag.
      ...tags.length > 0 ? { tags: tags.map((t) => t.value) } : {},
      astId,
      keyword,
      missing: { start: gap, end: gap }
    });
  }
  /** `(ACC_DESCR | ACC_TITLE | TITLE) EOL` */
  text(k) {
    const j = this.i++;
    const image = this.raw(j);
    const { type, word } = TEXTS[k] ?? TITLE_STATEMENT;
    const range = withoutIndent(this.src, this.range(j));
    this.eol(k, []);
    const text = this.texts[word] = textValue(type, image);
    this.children.push({ id: this.line(), type, range, text });
    this.st.statement(word, range);
  }
};

// diagram-gitgraph/src/parser/detect.ts
function detectGitGraph(src, pre = preprocess(src)) {
  return src.startsWith("gitGraph", diagramStart(src, pre));
}

// diagram-gitgraph/src/render/render.ts
var CHERRY = { dotX: 3, dotY: 2, stemX: 3, stemY: 1, tipY: 5 };
var TYPE_CLASS = {
  NORMAL: "commit-normal",
  REVERSE: "commit-reverse",
  HIGHLIGHT: "commit-highlight",
  MERGE: "commit-merge",
  CHERRY_PICK: "commit-cherry-pick"
};
function renderGitGraph(model, layout, ctx, w) {
  const paint = paints(ctx, layout.title !== void 0);
  const scene = { w, layout, paint, slots: layout.lanes.map((l) => paint.slot(l.index)) };
  for (const slot of scene.slots) paint.lane(slot);
  openRoot(model, layout, ctx, w);
  drawLanes(scene, model);
  drawArrows(scene);
  drawBullets(scene);
  drawLabels(scene);
  drawTitle(scene);
  w.close();
}
function openRoot(model, layout, ctx, w) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  const fontSize = theme2.length("fontSize");
  openSvgRoot(w, ctx, {
    name: "gitGraph",
    viewBox: layout.bounds,
    maxWidth: config.gitGraph?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": font,
      "font-size": fontSize
    }
  });
}
function transformOf(t) {
  if (!t) return void 0;
  const turn = rotate(t.angle, t.cx, t.cy);
  return t.dx === 0 && t.dy === 0 ? turn : transforms(translate(t.dx, t.dy), turn);
}
function drawText(w, t, attrs) {
  w.label(
    {
      lines: t.lines.map((text) => [{ text }]),
      lineHeight: t.lineHeight,
      height: t.height,
      baseline: t.baseline,
      left: true,
      width: t.width
    },
    t.x + t.width / 2,
    t.y + t.height / 2,
    attrs
  );
}
function drawLanes(scene, model) {
  const { w } = scene;
  w.open("g", { class: "branches" });
  for (const lane of scene.layout.lanes) {
    const slot = scene.slots[lane.index];
    w.open("g", {
      class: "branch-lane",
      "data-id": lane.branch,
      "data-ast": model.branches[lane.index]?.astId
    });
    drawLane(scene, lane, slot);
    w.close();
  }
  w.close();
}
function drawLane(scene, lane, slot) {
  const { w, paint, layout } = scene;
  const p = paint.lane(slot);
  if (lane.line)
    w.leaf("line", {
      class: `branch branch${slot}`,
      ...lane.line,
      stroke: paint.line.stroke,
      "stroke-width": layout.lineWidth,
      "stroke-dasharray": paint.line.dash
    });
  const label = lane.label;
  if (!label) return;
  w.leaf("rect", {
    class: `branchLabelBkg label${slot}`,
    ...label.box,
    rx: label.radius || void 0,
    ry: label.radius || void 0,
    fill: p.box.fill,
    stroke: p.box.stroke,
    "stroke-width": p.box.stroke === void 0 ? void 0 : p.box.strokeWidth,
    filter: paint.boxFilter
  });
  w.open("g", { class: "branchLabel" });
  drawText(w, label.text, {
    class: `label branch-label${slot}`,
    fill: p.name,
    "font-weight": paint.weight
  });
  w.close();
}
function arrowPath(w, path) {
  const b = w.path();
  for (const c of path) {
    if (c.op === "A") b.arcTo(c.r, c.r, 0, false, c.sweep === 1, c.x, c.y);
    else if (c.op === "M") b.moveTo(c.x, c.y);
    else b.lineTo(c.x, c.y);
  }
  return b.done();
}
var arrowEnd = (id) => id.replace(/[%>]/g, (c) => c === "%" ? "%25" : "%3E");
function drawArrows(scene) {
  const { w, paint, layout } = scene;
  w.open("g", { class: "commit-arrows" });
  for (const a of layout.arrows) {
    const slot = scene.slots[a.lane];
    w.leaf("path", {
      class: `arrow arrow${slot}`,
      "data-id": `${arrowEnd(a.from)}>${arrowEnd(a.to)}`,
      d: arrowPath(w, a.path),
      fill: "none",
      stroke: paint.lane(slot).ink,
      "stroke-width": layout.arrowWidth,
      "stroke-linecap": "round"
    });
  }
  w.close();
}
function drawBullets(scene) {
  const { w } = scene;
  w.open("g", { class: "commit-bullets" });
  for (const c of scene.layout.commits) {
    w.open("g", {
      class: `commit-bullet ${TYPE_CLASS[c.symbol]}`,
      "data-id": c.id,
      "data-ast": c.ast
    });
    drawBullet(scene, c);
    w.close();
  }
  w.close();
}
function drawBullet(scene, c) {
  const { w, paint } = scene;
  const slot = scene.slots[c.lane];
  const p = paint.lane(slot);
  const type = TYPE_CLASS[c.symbol];
  const { x, y, radius: r } = c;
  if (c.symbol === "HIGHLIGHT") {
    w.leaf("rect", {
      class: `commit commit-highlight${slot} ${type}-outer`,
      x: x - r,
      y: y - r,
      width: 2 * r,
      height: 2 * r,
      ...p.highlight
    });
    const s = paint.highlightInner;
    w.leaf("rect", {
      class: `commit commit${slot} ${type}-inner`,
      x: x - s / 2,
      y: y - s / 2,
      width: s,
      height: s,
      fill: paint.inset,
      stroke: paint.inset
    });
    return;
  }
  if (c.symbol === "CHERRY_PICK") {
    const { ink } = paint.cherry;
    w.leaf("circle", { class: `commit ${type}`, cx: x, cy: y, r, fill: paint.cherry.fill });
    for (const side of [-1, 1])
      w.leaf("circle", {
        class: `commit ${type}`,
        cx: x + side * CHERRY.dotX,
        cy: y + CHERRY.dotY,
        r: paint.cherryPickDot,
        fill: ink
      });
    for (const side of [1, -1])
      w.leaf("line", {
        class: `commit ${type}`,
        x1: x + side * CHERRY.stemX,
        y1: y + CHERRY.stemY,
        x2: x,
        y2: y - CHERRY.tipY,
        stroke: ink
      });
    return;
  }
  w.leaf("circle", { class: `commit commit${slot}`, cx: x, cy: y, r, fill: p.ink, stroke: p.ink });
  if (c.symbol === "MERGE")
    w.leaf("circle", {
      class: `commit ${type} commit${slot}`,
      cx: x,
      cy: y,
      r: paint.mergeRadius,
      fill: paint.inset,
      stroke: paint.inset
    });
  else if (c.symbol === "REVERSE") {
    const k = paint.reverseCross;
    w.leaf("path", {
      class: `commit ${type} commit${slot}`,
      d: w.path().moveTo(x - k, y - k).lineTo(x + k, y + k).moveTo(x - k, y + k).lineTo(x + k, y - k).done(),
      fill: "none",
      stroke: paint.inset,
      "stroke-width": paint.crossWidth
    });
  }
}
function drawLabels(scene) {
  const { w, paint } = scene;
  const cl = paint.commitLabel;
  const tag = paint.tag;
  w.open("g", { class: "commit-labels" });
  for (const c of scene.layout.commits) {
    if (c.label) {
      w.open("g", { "data-id": c.id, transform: transformOf(c.label.transform) });
      w.leaf("rect", {
        class: "commit-label-bkg",
        ...c.label.box,
        fill: cl.fill,
        opacity: cl.opacity
      });
      drawText(w, c.label.text, {
        class: "commit-label",
        fill: cl.text,
        "font-size": cl.size,
        "font-weight": paint.weight
      });
      w.close();
    }
    for (const t of c.tags) {
      const transform = transformOf(t.transform);
      w.leaf("polygon", {
        class: "tag-label-bkg",
        "data-id": c.id,
        points: t.points.flatMap((p) => [p.x, p.y]),
        fill: tag.fill,
        stroke: tag.stroke,
        filter: tag.filter,
        transform
      });
      w.leaf("circle", {
        class: "tag-hole",
        "data-id": c.id,
        cx: t.hole.x,
        cy: t.hole.y,
        r: t.hole.r,
        fill: tag.hole,
        transform
      });
      drawText(w, t.text, {
        class: "tag-label",
        "data-id": c.id,
        fill: tag.text,
        "font-size": tag.size,
        transform: transformOf(t.textTransform)
      });
    }
  }
  w.close();
}
function drawTitle(scene) {
  const t = scene.layout.title;
  if (!t) return;
  drawText(scene.w, t, {
    class: "gitTitleText",
    fill: scene.paint.title,
    "font-size": t.font.size
  });
}

// diagram-gitgraph/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("commitLabelColor gcc color - commitLabelBackground glb color - commitLabelFontSize gcs length - tagLabelColor gtc color - tagLabelBackground gtk color - tagLabelBorder gtr color - tagBorder gtg color - tagLabelFontSize gts length - commitLineColor gcl color - gitCherryPickInk gci color - gitInk gik color - gitTextInk gti color - gitBranchLabelBkg1 gbk1 color - gitBranchLabelBkg2 gbk2 color - gitBranchLabelBkg3 gbk3 color - gitBranchLabelBkg4 gbk4 color - gitBranchLabelBkg5 gbk5 color - gitBranchLabelBkg6 gbk6 color - gitBranchLabelBkg7 gbk7 color - gitCommitRadius gcr length - gitLaneShift gls length - gitBranchLabelPaddingX gpx length - gitBranchLabelPaddingY gpy length - gitBranchLabelRadius gbr length - gitBranchLabelShiftX gbx length - gitBranchLabelOffsetY gby length - gitArrowWidth gaw length - gitHighlightInnerSize ghi length - gitMergeRadius gmr length - gitReverseCrossSize grc length - gitCherryPickDotRadius gcd length - gitNodeColors gnc flag - gitPaletteColors gpc flag -");

// diagram-gitgraph/src/theme/table.ts
var SIZES = { commitLabelFontSize: 10, tagLabelFontSize: 10 };
var CLASSIC = {
  ...SIZES,
  gitCommitRadius: 10,
  gitLaneShift: 0,
  gitBranchLabelPaddingX: 0,
  gitBranchLabelPaddingY: 0,
  gitBranchLabelRadius: 4,
  gitBranchLabelShiftX: 0,
  gitBranchLabelOffsetY: 0,
  gitArrowWidth: 8,
  gitHighlightInnerSize: 12,
  gitMergeRadius: 6,
  gitReverseCrossSize: 5,
  gitCherryPickDotRadius: 2.75,
  gitNodeColors: false,
  gitPaletteColors: true
};
var REDUX = {
  ...SIZES,
  gitCommitRadius: 7,
  gitLaneShift: 9,
  gitBranchLabelPaddingX: 16,
  gitBranchLabelPaddingY: 12,
  gitBranchLabelRadius: 0,
  gitBranchLabelShiftX: 11,
  gitBranchLabelOffsetY: 22,
  gitArrowWidth: 2,
  gitHighlightInnerSize: 8,
  gitMergeRadius: 5,
  gitReverseCrossSize: 4,
  gitCherryPickDotRadius: 2.5,
  gitNodeColors: true,
  gitPaletteColors: false
};
var DARK_INK = { values: { gitCherryPickInk: "#000000" } };
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      commitLabelColor: "inline(badgeTextColor)",
      commitLabelBackground: "inline(badgeBkg)",
      tagLabelColor: "inline(calloutTextColor)",
      tagLabelBackground: "inline(calloutBkg)",
      // An author's `tagBorder` fills `tagLabelBorder` unless the author sets that too (D267).
      tagLabelBorder: "ifSet(tagBorder, inline(calloutBorder))"
    }
  },
  families: {
    classic: {
      tokens: CLASSIC,
      // v12's `commitLineColor ?? lineColor`: `theme: 'auto'` pairs a redux light theme (which
      // sets it) with a classic dark one, so the dark side needs a value (#374).
      dark: { rules: { commitLineColor: "lineColor" }, ...DARK_INK }
    },
    // v12's redux themes: the branch lines; the cherry-pick ink white on the light themes, so
    // `theme: 'auto'` (its light half) has a light value to switch from (#374).
    redux: {
      tokens: REDUX,
      values: { commitLineColor: "#BDBCCC", gitCherryPickInk: "#ffffff" },
      dark: DARK_INK
    },
    // D909: the first branch, the tag outline and the cherry-pick body in the line ink and the
    // texts in the text ink, where redux draws them in `nodeBorder`; the label box of a branch
    // in a border palette slot is that slot's tint behind its outline.
    indigo: {
      fallback: "redux",
      rules: {
        gitInk: "lineColor",
        gitTextInk: "textColor",
        ...Object.fromEntries(
          Array.from({ length: 7 }, (_, i) => [`gitBranchLabelBkg${i + 1}`, slotTint(i + 1)])
        )
      }
    },
    // v12 `theme: neo` (D266): classic geometry with the node colours on the first branch, the
    // labels and the bullet insides (v12 `NEO_COLOR_GEN_THEMES`).
    neo: { tokens: { ...CLASSIC, gitNodeColors: true }, dark: DARK_INK }
  }
};

// diagram-gitgraph/src/plugin.ts
function option(ctx, key, type) {
  const v = ctx.config.gitGraph?.[key];
  return typeof v === type ? v : void 0;
}
var gitGraph = {
  id: "gitGraph",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  detector: (text) => detectGitGraph(text),
  parse: (text, ctx) => parseGitGraph(text, {
    preprocessed: ctx.preprocessed,
    mainBranchName: option(ctx, "mainBranchName", "string"),
    mainBranchOrder: option(ctx, "mainBranchOrder", "number"),
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
  }),
  layout: (model, ctx) => layoutGitGraph(model, ctx),
  render: (model, layout, ctx, w) => renderGitGraph(model, layout, ctx, w),
  theme
};
export {
  gitGraph as default,
  gitGraph
};
