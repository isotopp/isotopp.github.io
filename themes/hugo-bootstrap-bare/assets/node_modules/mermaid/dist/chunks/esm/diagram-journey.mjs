import {
  KeepTextLexer
} from "./chunk-ZDNX47AY.mjs";
import "./chunk-2Z77URQ4.mjs";
import {
  OffsetTokenParser,
  quoteFound
} from "./chunk-JDRM4BCB.mjs";
import {
  span,
  trimmed
} from "./chunk-IL6RMH45.mjs";
import {
  lowerCode
} from "./chunk-IG4MSXUD.mjs";
import {
  unionRects
} from "./chunk-NFL4NRHO.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  ProbeCursor,
  STOP2 as STOP,
  TokenCursor,
  centreX,
  centreY,
  checkStyle,
  cook,
  firstHole,
  fixedPaint,
  fontSizePx,
  kindSet,
  layoutLabel,
  nodeId,
  openSvgRoot,
  readLabel,
  sourceView,
  syncTo
} from "./chunk-VWTZUDWZ.mjs";
import {
  COLON,
  CR,
  HASH,
  LBRACE,
  LF,
  PERCENT,
  RBRACE,
  SEMI,
  checkCssColor,
  checkLimit,
  isSpace,
  pathBuilder,
  preprocess,
  resolveLimits
} from "./chunk-MY6BSTRB.mjs";

// diagram-journey/src/generated/config-defaults.ts
var journeyConfigDefaults = {
  "useMaxWidth": true,
  "diagramMarginX": 50,
  "diagramMarginY": 10,
  "leftMargin": 150,
  "maxLabelWidth": 360,
  "width": 150,
  "height": 50,
  "boxMargin": 10,
  "boxTextMargin": 5,
  "noteMargin": 10,
  "messageMargin": 35,
  "messageAlign": "center",
  "bottomMarginAdj": 1,
  "rightAngles": false,
  "taskMargin": 50,
  "activationWidth": 10,
  "textPlacement": "fo",
  "titleColor": "",
  "titleFontSize": "4ex"
};

// diagram-journey/src/labels.ts
function journeyLabels(model) {
  return [
    ...model.title === void 0 ? [] : [model.title],
    ...model.sections.map((s) => s.name),
    ...model.tasks.map((t) => t.name),
    ...model.actors.filter((a) => a !== "")
  ];
}

// diagram-journey/src/score.ts
var SCORE = { min: 0, max: 5, mid: 3 };
function drawnScore(score) {
  if (Number.isNaN(score)) return SCORE.mid;
  return Math.min(SCORE.max, Math.max(SCORE.min, score));
}

// diagram-journey/src/layout/metrics.ts
var SECTION_SLOTS = 8;
var TITLE_FONT = { size: "4ex", weight: 700 };
var FONT_WEIGHT = { normal: 400, bold: 700 };
var FACE_RADIUS = 15;
var CONFIG_DEFAULTS = {
  diagramMarginX: 50,
  diagramMarginY: 10,
  leftMargin: 150,
  maxLabelWidth: 360,
  width: 150,
  height: 50,
  taskMargin: 50,
  boxTextMargin: 5
};
var FIXED = {
  bandTop: 50,
  taskRows: 2,
  activityRows: 4,
  activityStroke: 4,
  headBack: 5,
  headReach: 1,
  headHalf: 2,
  legendTop: 60,
  legendRow: 20,
  legendDotX: 20,
  legendTextX: 40,
  legendBaseline: 7,
  dotRadius: 7,
  dotStroke: 1,
  dotStart: 14,
  dotStep: 10,
  faceTop: 300,
  faceStep: 30,
  faceRadius: FACE_RADIUS,
  faceStroke: 2,
  eyeOffset: FACE_RADIUS / 3,
  eyeRadius: 1.5,
  mouthOuter: FACE_RADIUS / 2,
  mouthInner: FACE_RADIUS / 2.2,
  smileDrop: 2,
  sadDrop: 7,
  flatDrop: 7,
  flatHalf: 5,
  taskLineStroke: 1,
  taskDash: 4,
  taskGap: 2,
  cornerRadius: 3,
  boxStroke: 1,
  eyeStroke: 2,
  mouthStroke: 1,
  titleBaseline: 25
};
var MAX_LENGTH = 1e4;
function shown(value) {
  if (typeof value === "number") return String(value);
  const json = JSON.stringify(value);
  return (json ?? typeof value).slice(0, 60);
}
function length(value) {
  return typeof value === "number" && value >= 0 && value <= MAX_LENGTH ? value : void 0;
}
function journeyMetrics(config = {}, warn) {
  const set = (key) => {
    const value = config[key];
    const ok = length(value);
    if (ok !== void 0) return ok;
    if (value !== void 0)
      warn?.({
        code: "JOURNEY_CONFIG",
        message: `Ignored journey.${key} ${shown(value)}: a length is a number from 0 to ${MAX_LENGTH} px; the default ${CONFIG_DEFAULTS[key]} is used`,
        path: `journey.${key}`
      });
    return CONFIG_DEFAULTS[key];
  };
  return {
    ...FIXED,
    diagramMarginX: set("diagramMarginX"),
    diagramMarginY: set("diagramMarginY"),
    leftMargin: set("leftMargin"),
    maxLabelWidth: set("maxLabelWidth"),
    width: set("width"),
    height: set("height"),
    taskMargin: set("taskMargin"),
    boxTextMargin: set("boxTextMargin")
  };
}

// diagram-journey/src/layout/env.ts
function fontsOf(ctx, warn) {
  const cfg = ctx.config.journey ?? {};
  const family = ctx.theme.value("fontFamily");
  const size = ctx.theme.number("fontSize");
  const familyOf = (key) => {
    const f = cfg[key];
    if (typeof f !== "string" || f.trim() === "") return family;
    const safe = checkStyle(["font-family:" + f]).text["font-family"];
    if (safe === void 0)
      warn?.({
        code: "STYLE_VALUE_DROPPED",
        message: `Dropped journey.${key} ${JSON.stringify(f)}: it is not a font family Mermaid allows`,
        path: `journey.${key}`
      });
    return safe ?? family;
  };
  const sizeOf = (key, fallback) => {
    const s = fontSizePx(cfg[key], size);
    return s !== void 0 && s > 0 ? s : fallback;
  };
  return {
    task: {
      family: familyOf("taskFontFamily"),
      size: sizeOf("taskFontSize", size),
      weight: FONT_WEIGHT.normal
    },
    legend: { family, size, weight: FONT_WEIGHT.normal },
    title: {
      family: familyOf("titleFontFamily"),
      size: sizeOf("titleFontSize", fontSizePx(TITLE_FONT.size, size) ?? size),
      weight: TITLE_FONT.weight
    }
  };
}
function envOf(ctx) {
  return {
    m: journeyMetrics(ctx.config.journey ?? {}, (w) => ctx.warn(w)),
    fonts: fontsOf(ctx, (w) => ctx.warn(w)),
    warn: (w) => ctx.warn(w),
    measure: (text, font, max, keepWords = false) => {
      const source = readLabel(text, {}, ctx);
      return layoutLabel(source.text, font, max > 0 ? max : 1, ctx.measurer, {
        ...source,
        inline: ctx.inline,
        keepWords
      });
    }
  };
}

// diagram-journey/src/layout/extent.ts
var circle = (c, stroke) => {
  const r = c.r + stroke / 2;
  return { x: c.cx - r, y: c.cy - r, width: 2 * r, height: 2 * r };
};
function drawnRects(m, layout) {
  const out = [];
  if (layout.title) out.push(layout.title);
  for (const e of layout.legend) out.push(circle(e.dot, m.dotStroke), e.label);
  for (const b of layout.bands) {
    out.push(b);
    if (b.label) out.push(b.label);
  }
  for (const t of layout.tasks) {
    out.push(t);
    if (t.label) out.push(t.label);
    const half2 = m.taskLineStroke / 2;
    out.push({ x: t.line.x - half2, y: t.line.y1, width: 2 * half2, height: t.line.y2 - t.line.y1 });
    out.push(circle(t.face, m.faceStroke));
    for (const d of t.dots) out.push(circle(d, m.dotStroke));
  }
  const a = layout.activity;
  const tip = a.x2 + m.headReach * a.strokeWidth;
  const half = Math.max(a.strokeWidth / 2, m.headHalf * a.strokeWidth);
  out.push({ x: a.x1, y: a.y - half, width: tip - a.x1, height: 2 * half });
  return out;
}

// diagram-journey/src/layout/faces.ts
function mouthOf(score) {
  if (score > SCORE.mid) return "smile";
  if (score < SCORE.mid) return "sad";
  return "flat";
}
var faceY = (m, drawn, drop = 0) => m.faceTop + drop + (SCORE.max - drawn) * m.faceStep;
var lineEnd = (m) => faceY(m, SCORE.min);
function arcBand(m, cx, cy, from) {
  const o = m.mouthOuter;
  const i = m.mouthInner;
  return pathBuilder().moveTo(cx + from * o, cy).arcTo(o, o, 0, true, true, cx - from * o, cy).lineTo(cx - from * i, cy).arcTo(i, i, 0, true, false, cx + from * i, cy).close().done();
}
function faceOf(m, cx, score, drop = 0) {
  const cy = faceY(m, drawnScore(score), drop);
  const mouth = mouthOf(score);
  let mouthPath;
  if (mouth === "smile") mouthPath = arcBand(m, cx, cy + m.smileDrop, 1);
  else if (mouth === "sad") mouthPath = arcBand(m, cx, cy + m.sadDrop, -1);
  else
    mouthPath = pathBuilder().moveTo(cx - m.flatHalf, cy + m.flatDrop).lineTo(cx + m.flatHalf, cy + m.flatDrop).done();
  const eye = (side) => ({
    cx: cx + side * m.eyeOffset,
    cy: cy - m.eyeOffset,
    r: m.eyeRadius
  });
  return { cx, cy, r: m.faceRadius, mouth, mouthPath, eyes: [eye(-1), eye(1)] };
}

// diagram-journey/src/layout/layout.ts
function centred(text, box) {
  if (text.lines.length === 0) return void 0;
  return {
    x: box.x + (box.width - text.width) / 2,
    y: box.y + (box.height - text.height) / 2,
    width: text.width,
    height: text.height,
    text
  };
}
function actorSlots(model) {
  const slots = /* @__PURE__ */ new Map();
  for (const a of model.actors) if (a !== "" && !slots.has(a)) slots.set(a, slots.size);
  return slots;
}
function legendOf(env, slots) {
  const { m } = env;
  const legend = [];
  let widest = 0;
  let y = m.legendTop;
  for (const [actor, slot] of slots) {
    const text = env.measure(actor, env.fonts.legend, m.maxLabelWidth);
    legend.push({
      actor,
      dot: { actor, slot, cx: m.legendDotX, cy: y, r: m.dotRadius },
      label: {
        x: m.legendTextX + 2 * m.boxTextMargin,
        y: y + m.legendBaseline - text.baseline,
        width: text.width,
        height: text.height,
        text
      }
    });
    widest = Math.max(widest, text.width);
    const top = Math.min(-m.dotRadius, m.legendBaseline - text.baseline);
    const bottom = Math.max(m.dotRadius, m.legendBaseline - text.baseline + text.height);
    y += Math.max(m.legendRow, bottom - top);
  }
  return { legend, widest };
}
var badScore = (score) => Number.isNaN(score) || score < SCORE.min || score > SCORE.max;
function warnScores(env, tasks) {
  const bad = tasks.filter((t) => badScore(t.score));
  if (bad.length === 0) return;
  const shown2 = bad.slice(0, 5).map((t) => `${JSON.stringify(t.name.trim())} (${t.score})`).join(", ");
  const more = bad.length > 5 ? ` and ${bad.length - 5} more` : "";
  env.warn({
    code: "JOURNEY_SCORE",
    message: `Journey scores are drawn from ${SCORE.min} to ${SCORE.max}: ${shown2}${more}. A score that is not a number is drawn at ${SCORE.mid}, others at the nearest end.`
  });
}
function sectionOf(model, t) {
  if (t.sectionIndex !== void 0 && model.sections[t.sectionIndex]) return t.sectionIndex;
  for (let i = model.sections.length - 1; i >= 0; i--)
    if (model.sections[i].name === t.section) return i;
  return void 0;
}
function widthsOf(model, env) {
  const { m } = env;
  const all = model.tasks;
  const names = all.map((t) => env.measure(t.name, env.fonts.task, m.width, true));
  const widths = names.map((n) => Math.max(m.width, n.width));
  const runs = /* @__PURE__ */ new Map();
  let last = "";
  all.forEach((t, i) => {
    if (t.section === last) return;
    last = t.section;
    let end = i + 1;
    while (all[end]?.section === t.section) end++;
    let width = (end - i - 1) * m.taskMargin;
    for (let k = i; k < end; k++) width += widths[k];
    const text = env.measure(t.section, env.fonts.task, width, true);
    const extra = (text.width - width) / (end - i);
    if (extra > 0) for (let k = i; k < end; k++) widths[k] = widths[k] + extra;
    runs.set(i, text);
  });
  return { names, widths, runs };
}
var growth = (labels, height) => {
  let most = 0;
  for (const l of labels) most = Math.max(most, l.height - height);
  return most;
};
function tasksOf(model, env, left, slots) {
  const { m } = env;
  const all = model.tasks;
  const { names, widths, runs } = widthsOf(model, env);
  const bandGrowth = growth(runs.values(), m.height);
  const drops = { tasks: bandGrowth, faces: bandGrowth + growth(names, m.height) };
  const taskY = m.taskRows * m.height + m.diagramMarginY + drops.tasks;
  const bands = [];
  const tasks = [];
  let band;
  let slot = 0;
  let x = left;
  all.forEach((t, i) => {
    const text = runs.get(i);
    if (text) {
      let count = 1;
      while (all[i + count]?.section === t.section) count++;
      const at = sectionOf(model, t);
      band = bands.length;
      slot = band % SECTION_SLOTS;
      let width2 = (count - 1) * m.taskMargin;
      for (let k = i; k < i + count; k++) width2 += widths[k];
      const box2 = { x, y: m.bandTop, width: width2, height: Math.max(m.height, text.height) };
      const label2 = centred(text, box2);
      bands.push({
        ...box2,
        ast: at === void 0 ? `s:${t.section}` : model.sections[at].ast,
        ...at === void 0 ? {} : { section: at },
        name: t.section,
        slot,
        ...label2 ? { label: label2 } : {}
      });
    }
    const name = names[i];
    const width = widths[i];
    const box = { x, y: taskY, width, height: Math.max(m.height, name.height) };
    const cx = x + width / 2;
    const label = centred(name, box);
    const dots = [];
    for (const actor of t.people) {
      const s = slots.get(actor);
      if (s === void 0) continue;
      const ast = t.mentions?.[dots.length];
      dots.push({
        actor,
        ...ast === void 0 ? {} : { ast },
        slot: s,
        cx: x + m.dotStart + dots.length * m.dotStep,
        cy: taskY,
        r: m.dotRadius
      });
    }
    tasks.push({
      ...box,
      ast: t.ast,
      index: i,
      slot,
      ...band === void 0 ? {} : { band },
      ...label ? { label } : {},
      drawnScore: drawnScore(t.score),
      line: { x: cx, y1: taskY, y2: Math.max(lineEnd(m) + drops.faces, taskY) },
      face: faceOf(m, cx, t.score, drops.faces),
      dots
    });
    x += width + m.taskMargin;
  });
  return { bands, tasks, drops };
}
function activityOf(env, left, tasks, drop) {
  const { m } = env;
  const lastTask = tasks.at(-1);
  const end = lastTask ? lastTask.x + lastTask.width : left;
  const w = m.activityStroke;
  const tip = end + m.taskMargin;
  const x2 = tip - m.headReach * w;
  const y = m.activityRows * m.height + drop;
  const back = x2 - m.headBack * w;
  const head = pathBuilder().moveTo(back, y - m.headHalf * w).lineTo(back, y + m.headHalf * w).lineTo(tip, y).close().done();
  return { y, x1: left, x2, strokeWidth: w, head };
}
function titleOf(model, env, left) {
  if (model.title === void 0) return void 0;
  const text = env.measure(model.title, env.fonts.title, Infinity);
  const last = text.lines.length - 1;
  if (last < 0) return void 0;
  const baseline = (i) => text.baselines?.[i] ?? i * text.lineHeight + text.baseline;
  return {
    x: left,
    y: env.m.titleBaseline - text.baseline - (baseline(last) - baseline(0)),
    width: text.width,
    height: text.height,
    text
  };
}
function layoutJourney(model, ctx) {
  const env = envOf(ctx);
  const { m } = env;
  warnScores(env, model.tasks);
  const slots = actorSlots(model);
  const { legend, widest } = legendOf(env, slots);
  const inset = 2 * m.boxTextMargin;
  const left = slots.size === 0 ? m.leftMargin : Math.max(m.leftMargin, m.legendTextX + inset + widest + inset);
  const { bands, tasks, drops } = tasksOf(model, env, left, slots);
  const activity = activityOf(env, left, tasks, drops.faces);
  const title = titleOf(model, env, left);
  const drawn = { legend, bands, tasks, activity, left, ...title ? { title } : {} };
  const box = unionRects(drawnRects(m, drawn));
  return {
    units: "px",
    ...drawn,
    bounds: {
      x: box.x - m.diagramMarginX,
      y: box.y - m.diagramMarginY,
      width: box.width + 2 * m.diagramMarginX,
      height: box.height + 2 * m.diagramMarginY
    }
  };
}

// diagram-journey/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** The `journey` keyword (`\b` after it). */
  Journey: F,
  /** `title\s[^#\n;]+`: the keyword and its text, one token. */
  Title: F + 1,
  /** `accTitle\s*:\s*`. */
  AccTitle: F + 2,
  AccTitleValue: F + 3,
  /** `accDescr\s*:\s*`. */
  AccDescr: F + 4,
  AccDescrValue: F + 5,
  /** `accDescr\s*{` (jison matches it and returns no token). */
  AccDescrMultiline: F + 6,
  AccDescrMultilineValue: F + 7,
  /** The `}` closing a multi-line description (jison returns no token). */
  AccDescrMultilineEnd: F + 8,
  /** `section\s[^#:\n;]+`: the keyword and its name, one token. */
  Section: F + 9,
  /** `[^#:\n;]+`. */
  TaskName: F + 10,
  /** `:[^#\n;]+`. */
  TaskData: F + 11,
  /** A `:` with nothing after it on the line (no grammar rule takes it). */
  Colon: F + 12,
  /** jison's `<<EOF>>` terminal `EOF`, zero-width at the end of the source. */
  Eof: F + 13,
  /** jison's `INVALID` (`.`, in practice a `;`). Not a lexical error. */
  Invalid: F + 14
};
var JISON_NAMES = {
  [T.Journey]: "journey",
  [T.Title]: "title",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrMultilineValue]: "acc_descr_multiline_value",
  [T.Section]: "section",
  [T.TaskName]: "taskName",
  [T.TaskData]: "taskData",
  [T.Colon]: ":",
  [T.Eof]: "EOF",
  [T.Invalid]: "INVALID",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-journey/src/parser/lexer.ts
var S = {
  INITIAL: 0,
  acc_title: 1,
  acc_descr: 2,
  acc_descr_multiline: 3
};
var S_NAMES = ["INITIAL", "acc_title", "acc_descr", "acc_descr_multiline"];
var isAsciiWord = (c) => c >= 48 && c <= 57 || c >= 65 && c <= 90 || c >= 97 && c <= 122 || c === 95;
var isLineStop = (c) => c === HASH || c === LF || c === SEMI;
var isNameStop = (c) => isLineStop(c) || c === COLON;
var LOWER_A = 97;
var LOWER_J = 106;
var LOWER_S = 115;
var LOWER_T = 116;
var OPTIONS = { charsPerToken: 8, crlf: "keep", dropSpace: false };
function lex(src, from, view, probe) {
  return new JourneyLexer(src, from, view, OPTIONS).run(probe, S_NAMES, T.Eof);
}
var JourneyLexer = class extends KeepTextLexer {
  /** The token the current state's rules give on the empty input at the end. */
  endKind() {
    switch (this.state) {
      case S.acc_title:
        return T.AccTitleValue;
      case S.acc_descr:
        return T.AccDescrValue;
      case S.acc_descr_multiline:
        return T.AccDescrMultilineValue;
      default:
        return T.Eof;
    }
  }
  // --- Offsets and output -------------------------------------------------------------------
  emit(kind, s, end, next = end) {
    super.emit(kind, s, end, next);
    return true;
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The end of the run of characters `stop` rejects, from `q`. */
  runOf(q, stop) {
    let j = q;
    while (j < this.n && !stop(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** `q` plus the width of one v12 character there: a CRLF was one LF. */
  oneChar(q) {
    return q + (this.raw.charCodeAt(q) === CR && this.raw.charCodeAt(q + 1) === LF ? 2 : 1);
  }
  // --- States -------------------------------------------------------------------------------
  step(c) {
    switch (this.state) {
      case S.INITIAL:
        this.initial(c);
        return;
      case S.acc_title:
      case S.acc_descr:
        this.accValue();
        return;
      default:
        this.accDescrMultiline(c);
    }
  }
  /** The INITIAL rules in file order. One always matches (`.` takes what the others leave). */
  initial(c) {
    const { text, p } = this;
    if (c === PERCENT && text.charCodeAt(p + 1) !== LBRACE)
      return this.emit(Kind.Comment, p, this.lineEnd(p));
    if (c !== RBRACE) {
      const q = this.oneChar(p);
      if (text.charCodeAt(q) === PERCENT && text.charCodeAt(q + 1) === PERCENT)
        return this.emit(Kind.Comment, p, this.lineEnd(q));
    }
    if (c === LF) {
      let e = p + 1;
      while (text.charCodeAt(e) === LF) e++;
      return this.emit(Kind.Newline, p, e);
    }
    if (isSpace(c)) {
      this.p = this.spaces(p);
      return true;
    }
    if (c === HASH) return this.emit(Kind.Comment, p, this.lineEnd(p));
    const l = lowerCode(c);
    if (l === LOWER_J && this.literal("journey", p) && !isAsciiWord(text.charCodeAt(p + 7)))
      return this.emit(T.Journey, p, p + 7);
    if (l === LOWER_T && this.keywordLine("title", T.Title, isLineStop)) return true;
    if (l === LOWER_A && this.acc()) return true;
    if (l === LOWER_S && this.keywordLine("section", T.Section, isNameStop)) return true;
    if (!isNameStop(c)) return this.emit(T.TaskName, p, this.runOf(p, isNameStop));
    if (c === COLON) {
      const e = this.runOf(p + 1, isLineStop);
      return e > p + 1 ? this.emit(T.TaskData, p, e) : this.emit(T.Colon, p, p + 1);
    }
    return this.emit(T.Invalid, p, p + 1);
  }
  /**
   * `title\s[^#\n;]+` and `section\s[^#:\n;]+`: the keyword, one `\s` (a line break too), and
   * at least one character `stop` rejects, all one token.
   */
  keywordLine(word, kind, stop) {
    const { p } = this;
    const q = p + word.length;
    if (!this.literal(word, p) || !isSpace(this.text.charCodeAt(q))) return false;
    const after = this.oneChar(q);
    const e = this.runOf(after, stop);
    if (e === after) return false;
    return this.emit(kind, p, e);
  }
  /** `accTitle\s*:\s*`, `accDescr\s*:\s*` and `accDescr\s*\{\s*`. */
  acc() {
    const { text, p } = this;
    const title = this.literal("acctitle", p);
    if (!title && !this.literal("accdescr", p)) return false;
    const j = this.spaces(p + 8);
    const d = text.charCodeAt(j);
    if (d === COLON) {
      this.emit(title ? T.AccTitle : T.AccDescr, p, this.spaces(j + 1));
      this.pushState(title ? S.acc_title : S.acc_descr);
      return true;
    }
    if (title || d !== LBRACE) return false;
    this.emit(T.AccDescrMultiline, p, j + 1, this.spaces(j + 1));
    this.pushState(S.acc_descr_multiline);
    return true;
  }
  /** `(?!\n|;|#)*[^\n]*` (the quantified lookahead matches empty): the acc title or description. */
  accValue() {
    const kind = this.state === S.acc_title ? T.AccTitleValue : T.AccDescrValue;
    this.popState();
    this.emit(kind, this.p, this.lineEnd(this.p));
  }
  /** `[\}]` (pops, no jison token) and `[^\}]*`. */
  accDescrMultiline(c) {
    const { text, p } = this;
    if (c === RBRACE) {
      this.popState();
      this.emit(T.AccDescrMultilineEnd, p, p + 1);
      return;
    }
    const e = text.indexOf("}", p);
    this.emit(T.AccDescrMultilineValue, p, e === -1 ? this.n : e);
  }
};

// diagram-journey/src/parser/parser.ts
var SKIPPED = kindSet(Kind.Comment, Kind.Directive, T.AccDescrMultiline, T.AccDescrMultilineEnd);
var COMMENTS = kindSet(Kind.Comment, Kind.Directive);
var BOUNDARY = kindSet(Kind.EOF, Kind.Newline, T.Eof);
var STATEMENT_KINDS = [
  T.Title,
  T.AccTitle,
  T.AccDescr,
  T.Section,
  T.TaskName,
  Kind.Newline,
  Kind.EOF
];
var HEADER = ["`journey`"];
var STATEMENT = [
  "a statement such as `title`, `section` or `accTitle:`",
  "a task such as `Make tea: 5: Me`"
];
var TASK_DATA = ["`:` and a score, e.g. `Make tea: 5`"];
function parseJourney(src, options = {}) {
  return new JourneyParser(src, options).parse();
}
var JourneyParser = class extends OffsetTokenParser {
  constructor(src, options) {
    super(src);
    this.options = options;
    const pre = this.pre = options.preprocessed ?? preprocess(src);
    if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
    this.view = sourceView(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    if (options.probe === void 0) {
      this.tokens = lex(src, pre.bodyStart, this.view);
      this.c = new TokenCursor(this.tokens, SKIPPED);
      return;
    }
    const probe = this.probe = new Probe(src, options.probe);
    if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
    this.tokens = lex(src, pre.bodyStart, this.view, probe);
    this.c = new ProbeCursor(this.tokens, probe, SKIPPED);
  }
  pre;
  view;
  tokens;
  st = new ParseState();
  c;
  /** Only in a probe parse (R-LANG-7, D95). */
  probe;
  children = [];
  /** Mentions per actor name, for `a:<name>@<n>`. */
  mentions = /* @__PURE__ */ new Map();
  /** The sections and tasks read so far (the node cap counts them). */
  items = 0;
  parse() {
    this.header();
    this.document();
    const warnings = this.st.diagnostics.list.filter((d) => d.severity === "warning");
    const model = buildModel(this.children, warnings, this.pre.frontMatter?.title);
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: this.pre.bodyStart, end: this.src.length },
      children: this.children
    };
    return this.st.result(model, ast, this.tokens, this.options, this.probe);
  }
  // ---- tokens -------------------------------------------------------------------------
  /** A token's text as v12's parser read it (removed spans dropped, entities decoded). */
  raw(j) {
    return cook(this.src, this.start(j), this.end(j), this.view);
  }
  /** The range of tokens `a` to `b`, blanks off both ends (unless that leaves nothing). */
  span(a, b = a) {
    return trimmed(this.src, span(this.start(a), this.end(b)), true);
  }
  /** The nearest token before (`dir` -1) or after (+1) `j` that is not a comment, or -1. */
  neighbour(j, dir) {
    const { kind, length: length2 } = this.tokens;
    for (let k = j + dir; k >= 0 && k < length2; k += dir) {
      if (COMMENTS[kind[k] ?? 0] !== 1) return k;
    }
    return -1;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names the current token. */
  found() {
    const { c } = this;
    const k = c.kind;
    if (k === Kind.EOF || k === T.Eof) return "the end of the text";
    if (k === Kind.Newline) return "a line break";
    return quoteFound(this.raw(c.pos), "nothing");
  }
  /** Report what was found where `names` were expected, then stop the statement. */
  fail(names, why) {
    const { c } = this;
    const k = c.kind;
    const empty = k === Kind.Newline || k === T.Eof || k === Kind.EOF;
    const where = empty ? { start: c.start, end: c.start } : this.span(c.pos);
    this.st.diagnostics.unexpected("UNEXPECTED", where, names, this.found(), void 0, why);
    throw STOP;
  }
  /** Run one statement rule; on failure, skip to the end of the line. */
  statement(rule) {
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      syncTo(this.c, BOUNDARY);
    }
  }
  /** Add a node, and its span, to the document. */
  add(node, kind) {
    this.st.statement(kind, node.range);
    this.children.push(node);
  }
  /** One more section or task, against the node cap. */
  counted(range) {
    checkLimit(
      this.st.diagnostics,
      "maxNodes",
      ++this.items,
      this.options.maxNodes,
      "sections and tasks",
      range
    );
  }
  // ---- document -----------------------------------------------------------------------
  /** `journey`. Without it, the rest is still read as statements. */
  header() {
    this.statement(() => {
      const { c } = this;
      if (!c.at(T.Journey)) this.fail(HEADER, "a user journey starts with `journey`");
      const range = this.span(c.next());
      this.add({ id: this.st.ids.statement("st"), type: "Header", range }, "header");
    });
  }
  /** `{ statement | NEWLINE } EOF`. */
  document() {
    const { c } = this;
    for (; ; ) {
      c.tested(STATEMENT_KINDS);
      const k = c.kind;
      if (k === Kind.EOF) break;
      if (k === Kind.Newline || k === T.Eof) {
        c.next();
        continue;
      }
      this.statement(() => this.line());
    }
  }
  /** One statement (jison `statement`). */
  line() {
    const k = this.c.kind;
    if (k === T.Title) return this.title();
    if (k === T.AccTitle || k === T.AccDescr) return this.accessibility(k);
    if (k === T.AccDescrMultilineValue) return this.multilineDescription();
    if (k === T.Section) return this.section();
    if (k === T.TaskName) return this.task();
    this.fail(STATEMENT, this.explain());
  }
  /** Why the current token cannot start a statement. */
  explain() {
    const { c } = this;
    const k = c.kind;
    if (k === T.Journey) return "`journey` starts the diagram and comes only once";
    if (k === T.Invalid) {
      return "`;` does not end a statement in a user journey: put each statement on its own line";
    }
    if (k === T.TaskData || k === T.Colon) {
      const before = this.tokens.kind[this.neighbour(c.pos, -1)];
      if (before === T.Section) return "a section name cannot hold `:`";
      return "a task needs a name before its `:`, e.g. `Make tea: 5`";
    }
    return void 0;
  }
  /** `title <text>`: v12 `substr(6)`, untrimmed. */
  title() {
    const j = this.c.next();
    this.text("Title", this.span(j), this.raw(j).slice(6), "title");
  }
  text(type, range, text, kind) {
    this.add({ id: this.st.ids.statement("st"), type, range, text }, kind);
  }
  /** `accTitle: …` and `accDescr: …`: the rest of the line (or the next line), trimmed. */
  accessibility(k) {
    const { c } = this;
    const first = c.next();
    const value = c.next();
    const title = k === T.AccTitle;
    if (this.start(value) === this.end(value)) {
      this.st.diagnostics.error(
        title ? "MISSING_ACC_TITLE" : "MISSING_ACC_DESCR",
        title ? "The text ends after `accTitle:` without a title. Write the accessible title after it, e.g. `accTitle: My working day`." : "The text ends after `accDescr:` without a description. Write the accessible description after it, e.g. `accDescr: How a day at work feels`.",
        this.span(first)
      );
      throw STOP;
    }
    const raw = this.raw(value).trim();
    this.text(
      title ? "AccTitle" : "AccDescr",
      this.span(first, value),
      title ? raw : raw.replace(/\n\s+/g, "\n"),
      title ? "accTitle" : "accDescr"
    );
  }
  /** `accDescr { … }`: the text up to `}`, trimmed, line indents dropped. */
  multilineDescription() {
    const j = this.c.pos;
    const open = this.neighbour(j, -1);
    const opener = open >= 0 && this.tokens.kind[open] === T.AccDescrMultiline ? open : j;
    const close = this.neighbour(j, 1);
    if (close < 0 || this.tokens.kind[close] !== T.AccDescrMultilineEnd) {
      this.st.diagnostics.error(
        "UNCLOSED_DESCRIPTION",
        "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.",
        this.span(opener)
      );
      throw STOP;
    }
    this.c.next();
    const text = this.raw(j).trim().replace(/\n\s+/g, "\n");
    this.text("AccDescr", this.span(opener, close), text, "accDescr");
  }
  /** `section <name>`: v12 `substr(8)`, untrimmed. */
  section() {
    const j = this.c.next();
    const name = this.raw(j).slice(8);
    const node = {
      id: this.st.ids.subgraph(name),
      type: "Section",
      range: this.span(j),
      name
    };
    this.add(node, "section");
    this.counted(node.range);
  }
  /** `<name> :<data>`: the score and actors as v12's `addTask` read them. */
  task() {
    const { c } = this;
    const first = c.next();
    const name = this.raw(first);
    if (!c.at(T.TaskData)) this.fail(TASK_DATA, this.explainTask(first, name));
    const j = c.next();
    const data = this.raw(j);
    const pieces = data.slice(1).split(":");
    const people = pieces.length === 1 ? [] : (pieces[1] ?? "").split(",").map((s) => s.trim());
    const node = {
      id: this.st.ids.statement("t"),
      type: "Task",
      range: this.span(first, j),
      name,
      score: Number(pieces[0]),
      data,
      people,
      children: this.actors(j, people)
    };
    this.add(node, "task");
    this.counted(node.range);
  }
  /** Why the task name at token `first` has no data after it. */
  explainTask(first, name) {
    const { kind } = this.tokens;
    for (let k = first + 1; k < this.c.pos; k++) {
      if (kind[k] === Kind.Comment) {
        return "the rest of the line is a comment (`%%` or `#`), so the task has no `:` and score";
      }
    }
    const word = name.trim().toLowerCase();
    if (word === "title") return "write the title after `title`, e.g. `title My working day`";
    if (word === "section") return "write the name after `section`, e.g. `section Go to work`";
    if (this.c.kind === T.Colon) return "write the score after the `:`, e.g. `Make tea: 5`";
    return "a task is written `<name>: <score>: <actors>`, e.g. `Make tea: 5: Me`";
  }
  /**
   * The named actors of the data token `j`, one node each: `people` as the model reads them,
   * ranges from the source (a directive inside the data gives every mention the data's range).
   */
  actors(j, people) {
    const s = this.start(j);
    const e = this.end(j);
    const hole = this.view.holes[firstHole(this.view, s)];
    const exact = !hole || hole.start >= e;
    const text = this.src.slice(s, e);
    let at = text.indexOf(":", 1) + 1;
    const colon = text.indexOf(":", at);
    const last = colon < 0 ? text.length : colon;
    const out = [];
    for (const name of people) {
      const comma = text.indexOf(",", at);
      const stop = comma < 0 || comma > last ? last : comma;
      const piece = text.slice(at, stop);
      const lead = piece.length - piece.trimStart().length;
      const range = exact ? { start: s + at + lead, end: s + at + lead + piece.trim().length } : { start: s, end: e };
      at = stop + 1;
      if (name === "") continue;
      const n = (this.mentions.get(name) ?? 0) + 1;
      this.mentions.set(name, n);
      const id = `a:${nodeId(name).slice(2)}${n === 1 ? "" : `@${n}`}`;
      this.st.symbol(name, "actor", range, n === 1 ? "def" : "ref");
      out.push({ id, type: "Actor", range, name });
    }
    return out;
  }
};
function buildModel(nodes, warnings, frontMatterTitle) {
  let title;
  let accTitle = "";
  let accDescr = "";
  const sections = [];
  const tasks = [];
  const actors = /* @__PURE__ */ new Set();
  for (const n of nodes) {
    if (n.type === "Title") title = n.text;
    else if (n.type === "AccTitle") accTitle = n.text;
    else if (n.type === "AccDescr") accDescr = n.text;
    else if (n.type === "Section") sections.push({ ast: n.id, name: n.name });
    else if (n.type === "Task") {
      const at = sections.length - 1;
      for (const p of n.people) actors.add(p);
      tasks.push({
        ast: n.id,
        name: n.name,
        score: n.score,
        people: n.people,
        mentions: n.children.map((c) => c.id),
        section: at < 0 ? "" : sections[at].name,
        ...at < 0 ? {} : { sectionIndex: at }
      });
    }
  }
  title ??= frontMatterTitle;
  return {
    sections,
    tasks,
    actors: [...actors].sort(),
    ...title === void 0 ? {} : { title },
    accTitle,
    accDescr,
    warnings
  };
}

// diagram-journey/src/render/paint.ts
var FIXED_COLORS = {
  /** Band and task outlines (v12 `getNoteRect`). */
  box: fixedPaint("#666"),
  /** Eyes and mouth (v12 `#666` and `.mouth { stroke: #666 }`). */
  feature: fixedPaint("#666"),
  /** The face outline (v12 `.face { stroke: #999 }`). */
  face: fixedPaint("#999"),
  /** Actor dot outlines, in the legend and on tasks. */
  dot: fixedPaint("#000")
};
var V12_ACTOR_COLOURS = ["#8FBC8F", "#7CFC00", "#00FFFF", "#20B2AA", "#B0E0E6", "#FFFFE0"];
var v = (name) => name;
var FILL_TYPES = [
  v("fillType0"),
  v("fillType1"),
  v("fillType2"),
  v("fillType3"),
  v("fillType4"),
  v("fillType5"),
  v("fillType6"),
  v("fillType7")
];
var AUTHOR_ACTORS = [
  v("actor0"),
  v("actor1"),
  v("actor2"),
  v("actor3"),
  v("actor4"),
  v("actor5")
];
var UNSET = "currentColor";
function authorActor(theme2, slot) {
  const name = AUTHOR_ACTORS[slot];
  if (name === void 0 || theme2.value(name) === UNSET) return void 0;
  return theme2.color(name);
}
function fontAttrs(f, family, size) {
  return {
    "font-family": f.family === family ? void 0 : checkStyle(["font-family:" + f.family]).text["font-family"],
    "font-size": f.size === size ? void 0 : f.size,
    "font-weight": f.weight === FONT_WEIGHT.normal ? void 0 : String(f.weight)
  };
}
function dropped(warn, key, value) {
  warn({
    code: "STYLE_VALUE_DROPPED",
    message: `Dropped journey.${key} value ${JSON.stringify(String(value).slice(0, 60))}: it is not a CSS colour Mermaid allows`,
    path: `journey.${key}`
  });
}
function colourList(ctx, key) {
  const raw = ctx.config.journey?.[key];
  if (!Array.isArray(raw)) return [];
  return raw.map((c) => {
    const safe = typeof c === "string" ? checkCssColor(c) : void 0;
    if (!safe) dropped(ctx.warn, key, c);
    return safe;
  });
}
function paints(ctx, l) {
  const { theme: theme2 } = ctx;
  const cfg = ctx.config.journey ?? {};
  const text = theme2.color("textColor");
  const fills = /* @__PURE__ */ new Map();
  for (const s of [...l.bands.map((b) => b.slot), ...l.tasks.map((t) => t.slot)])
    if (!fills.has(s)) fills.set(s, theme2.color(FILL_TYPES[s % SECTION_SLOTS]));
  const sectionColours = colourList(ctx, "sectionColours");
  const configured = colourList(ctx, "actorColours");
  const actorColour = (slot) => configured[slot % configured.length] ?? fixedPaint(V12_ACTOR_COLOURS[slot % V12_ACTOR_COLOURS.length]);
  const actors = /* @__PURE__ */ new Map();
  for (const dot of [...l.legend.map((e) => e.dot), ...l.tasks.flatMap((t) => t.dots)])
    if (!actors.has(dot.slot))
      actors.set(dot.slot, authorActor(theme2, dot.slot) ?? actorColour(dot.slot));
  let title = text;
  const tc = cfg.titleColor;
  if (l.title && typeof tc === "string" && tc.trim() !== "") {
    const safe = checkCssColor(tc);
    if (safe) title = safe;
    else dropped(ctx.warn, "titleColor", tc);
  }
  const family = theme2.value("fontFamily");
  const size = theme2.number("fontSize");
  const f = fontsOf(ctx);
  return {
    text,
    fillOf: (slot) => fills.get(slot),
    labelOf: (band) => (band === void 0 ? void 0 : sectionColours[band % sectionColours.length]) ?? text,
    face: l.tasks.length > 0 ? theme2.color("faceColor") : text,
    actorOf: (slot) => actors.get(slot),
    title,
    fonts: {
      task: fontAttrs(f.task, family, size),
      legend: fontAttrs(f.legend, family, size),
      title: fontAttrs(f.title, family, size)
    }
  };
}

// diagram-journey/src/render/render.ts
function renderJourney(model, layout, ctx, w) {
  const scene = {
    w,
    model,
    layout,
    ctx,
    paint: paints(ctx, layout),
    m: journeyMetrics(ctx.config.journey ?? {})
  };
  openRoot(scene);
  if (layout.legend.length > 0) drawLegend(scene);
  drawSections(scene);
  if (layout.tasks.length > 0) drawTasks(scene);
  if (layout.title) drawTitle(scene, layout.title);
  drawActivity(scene);
  w.close();
}
var leftAligned = (text) => ({ ...text, left: true });
function openRoot({ w, layout, ctx, model }) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  const fontSize = theme2.length("fontSize");
  openSvgRoot(w, ctx, {
    name: "journey",
    viewBox: layout.bounds,
    maxWidth: config.journey?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": font,
      "font-size": fontSize
    }
  });
}
function drawLegend(scene) {
  const { w, layout, paint } = scene;
  w.open("g", { class: "legend-entries", ...paint.fonts.legend });
  for (const e of layout.legend) drawLegendEntry(scene, e);
  w.close();
}
function drawLegendEntry({ w, paint, m }, e) {
  const id = `a:${e.actor}`;
  w.open("g", { class: "legend-entry", "data-id": id });
  w.leaf("circle", {
    class: `actor-${e.dot.slot}`,
    cx: e.dot.cx,
    cy: e.dot.cy,
    r: e.dot.r,
    fill: paint.actorOf(e.dot.slot),
    stroke: FIXED_COLORS.dot,
    "stroke-width": m.dotStroke
  });
  w.label(leftAligned(e.label.text), centreX(e.label), centreY(e.label), {
    class: "legend",
    "data-id": id,
    fill: paint.text
  });
  w.close();
}
function drawSections(scene) {
  const { w, layout, model, paint } = scene;
  const banded = new Set(layout.bands.map((b) => b.section));
  const empty = model.sections.filter((_, i) => !banded.has(i));
  if (layout.bands.length === 0 && empty.length === 0) return;
  w.open("g", { class: "sections", ...paint.fonts.task });
  layout.bands.forEach((b, i) => drawBand(scene, b, i));
  for (const s of empty)
    w.leaf("g", { class: "journey-section empty", "data-id": s.ast, "data-ast": s.ast });
  w.close();
}
function drawBand({ w, paint, m }, b, index) {
  const cls = `journey-section section-type-${b.slot}`;
  const ast = b.section === void 0 ? void 0 : b.ast;
  w.open("g", { class: cls, "data-id": b.ast, "data-ast": ast });
  w.leaf("rect", {
    x: b.x,
    y: b.y,
    width: b.width,
    height: b.height,
    rx: m.cornerRadius,
    ry: m.cornerRadius,
    fill: paint.fillOf(b.slot),
    stroke: FIXED_COLORS.box,
    "stroke-width": m.boxStroke
  });
  if (b.label) drawName(w, b.label, b.ast, "section-label", paint.labelOf(index));
  w.close();
}
function drawName(w, label, id, cls, fill) {
  w.label(label.text, centreX(label), centreY(label), { class: cls, "data-id": id, fill });
}
function drawTasks(scene) {
  const { w, layout, paint } = scene;
  const names = new Map(layout.legend.map((e) => [e.actor, plainText(e.label.text)]));
  w.open("g", { class: "tasks", ...paint.fonts.task });
  for (const t of layout.tasks) drawTask(scene, t, names);
  w.close();
}
var plainText = (label) => label.lines.map((line) => line.map((r) => r.text).join("")).join(" ");
function drawTask(scene, t, names) {
  const { w, paint, m } = scene;
  w.open("g", { class: `task task-type-${t.slot}`, "data-id": t.ast, "data-ast": t.ast });
  w.leaf("line", {
    class: "task-line",
    x1: t.line.x,
    y1: t.line.y1,
    x2: t.line.x,
    y2: t.line.y2,
    stroke: paint.text,
    "stroke-width": m.taskLineStroke,
    "stroke-dasharray": `${m.taskDash} ${m.taskGap}`
  });
  drawFace(scene, t);
  w.leaf("rect", {
    x: t.x,
    y: t.y,
    width: t.width,
    height: t.height,
    rx: m.cornerRadius,
    ry: m.cornerRadius,
    fill: paint.fillOf(t.slot),
    stroke: FIXED_COLORS.box,
    "stroke-width": m.boxStroke
  });
  for (const d of t.dots) {
    w.open("circle", {
      class: `actor-${d.slot}`,
      "data-id": `a:${d.actor}`,
      "data-ast": d.ast,
      cx: d.cx,
      cy: d.cy,
      r: d.r,
      fill: paint.actorOf(d.slot),
      stroke: FIXED_COLORS.dot,
      "stroke-width": m.dotStroke
    });
    w.open("title");
    w.text(names.get(d.actor) ?? d.actor);
    w.close();
    w.close();
  }
  if (t.label) drawName(w, t.label, t.ast, "task-label", paint.labelOf(t.band));
  w.close();
}
function drawFace({ w, paint, m }, t) {
  const { face } = t;
  w.leaf("circle", {
    class: "face",
    cx: face.cx,
    cy: face.cy,
    r: face.r,
    fill: paint.face,
    stroke: FIXED_COLORS.face,
    "stroke-width": m.faceStroke
  });
  for (const eye of face.eyes)
    w.leaf("circle", {
      class: "eye",
      cx: eye.cx,
      cy: eye.cy,
      r: eye.r,
      fill: FIXED_COLORS.feature,
      stroke: FIXED_COLORS.feature,
      "stroke-width": m.eyeStroke
    });
  w.leaf("path", {
    class: `mouth mouth-${face.mouth}`,
    d: face.mouthPath,
    fill: face.mouth === "flat" ? "none" : FIXED_COLORS.feature,
    stroke: FIXED_COLORS.feature,
    "stroke-width": m.mouthStroke
  });
}
function drawTitle({ w, paint }, title) {
  w.label(leftAligned(title.text), centreX(title), centreY(title), {
    class: "journey-title",
    fill: paint.title,
    ...paint.fonts.title
  });
}
function drawActivity({ w, layout, paint }) {
  const a = layout.activity;
  w.open("g", { class: "activity" });
  w.leaf("line", {
    class: "activity-line",
    x1: a.x1,
    y1: a.y,
    x2: a.x2,
    y2: a.y,
    stroke: paint.text,
    "stroke-width": a.strokeWidth
  });
  w.leaf("path", { class: "arrowhead", d: a.head, fill: paint.text });
  w.close();
}

// diagram-journey/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("fillType0 jf0 color - fillType1 jf1 color - fillType2 jf2 color - fillType3 jf3 color - fillType4 jf4 color - fillType5 jf5 color - fillType6 jf6 color - fillType7 jf7 color - faceColor jfc color - actor0 ja0 color - actor1 ja1 color - actor2 ja2 color - actor3 ja3 color - actor4 ja4 color - actor5 ja5 color -");

// diagram-journey/src/theme/table.ts
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      ...Object.fromEntries(
        Array.from({ length: 8 }, (_, i) => [`fillType${i}`, `seriesColorArray${12 + i}`])
      ),
      faceColor: "#fff8dc"
    }
  }
};

// diagram-journey/src/plugin.ts
var DETECT = /^\s*journey/;
var journey = {
  id: "journey",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: journeyConfigDefaults,
  detector: (text) => DETECT.test(text),
  parse: (text, ctx) => parseJourney(text, {
    preprocessed: ctx.preprocessed,
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
  }),
  labels: journeyLabels,
  theme,
  layout: (model, ctx) => layoutJourney(model, ctx),
  render: (model, layout, ctx, w) => renderJourney(model, layout, ctx, w)
};
export {
  journey as default,
  journey
};
