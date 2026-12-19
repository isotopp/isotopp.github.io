import "./chunk-2Z77URQ4.mjs";
import {
  GANTT_METRICS,
  WEEKDAYS,
  add,
  addDays,
  autoTicks,
  format,
  intervalTicks,
  isValid,
  paints,
  parseDuration,
  parseStrict,
  readEndDate,
  readStartDate,
  stateOf,
  timeFormat
} from "./chunk-2RMJVUBW.mjs";
import {
  StateLexer,
  lexerText,
  lowerCode
} from "./chunk-IG4MSXUD.mjs";
import {
  RectUnion
} from "./chunk-NFL4NRHO.mjs";
import {
  lengthReader
} from "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  STOP2 as STOP,
  checkStyle,
  checkUrl,
  cook,
  decodeEntities,
  fontSizePx,
  foundText,
  idEscaper,
  kindSet,
  layoutLabel,
  openSvgRoot,
  readLabel,
  significantTokens,
  skipTo,
  sourceView,
  tagQuotes
} from "./chunk-VWTZUDWZ.mjs";
import {
  COLON,
  CR,
  DASH,
  DQUOTE,
  HASH,
  LBRACE,
  LF,
  LOWER_A,
  LOWER_C,
  LOWER_G,
  LOWER_H,
  LOWER_S,
  LPAREN,
  LimitError,
  MAX_STEPS,
  MermaidError,
  PERCENT,
  RBRACE,
  RPAREN,
  SEMI,
  Style,
  checkLimit,
  diagramStart,
  formatDiagnostic,
  isSpace,
  preprocess,
  resolveLimits,
  rotate,
  scale,
  transforms,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-gantt/src/ids.ts
var NEVER_STORED = "__proto__";
var RE_AFTER = /^after\s+([\d\w- ]+)/;
var RE_UNTIL = /^until\s+([\d\w- ]+)/;
function lastById(tasks) {
  const out = /* @__PURE__ */ new Map();
  tasks.forEach((t, i) => out.set(t.id, i));
  out.delete(NEVER_STORED);
  return out;
}
function clickTargets(tasks, clicks) {
  const latest = /* @__PURE__ */ new Map();
  let t = 0;
  return clicks.map((click) => {
    for (; t < tasks.length && tasks[t].range.start < click.range.start; t++)
      if (tasks[t].id !== NEVER_STORED) latest.set(tasks[t].id, t);
    return click.ids.map((id) => latest.get(id));
  });
}

// diagram-gantt/src/steps.ts
var FORMAT_CHARS_PER_STEP = 10;
var dayCost = (dateFormat) => Math.max(1, Math.ceil(dateFormat.trim().length / FORMAT_CHARS_PER_STEP));
var Steps = class {
  constructor(max = MAX_STEPS) {
    this.max = max;
  }
  /** Steps taken so far. */
  taken = 0;
  /** Take `n` more steps; past the limit, the render's `LIMIT` error. */
  take(n) {
    this.taken += n;
    if (this.taken <= this.max) return;
    throw new LimitError(
      "maxLayoutWork",
      this.max,
      this.taken,
      `The gantt chart's schedule needs more than ${this.max} steps (it had taken ${this.taken} when it stopped): every day a task spans is walked for its excluded days, on each pass. Shorten the long tasks or drop the excludes; the limit is set by the page or app that renders the diagram (limits.maxLayoutWork).`
    );
  }
};

// diagram-gantt/src/schedule/types.ts
var ScheduleError = class extends Error {
  kind;
  /** Index into `ScheduleInput.tasks`. */
  index;
  constructor(kind, index, message) {
    super(message);
    this.name = "ScheduleError";
    this.kind = kind;
    this.index = index;
  }
};

// diagram-gantt/src/schedule/schedule.ts
var MAX_PUSHED_DAYS = 1e4;
var WEEKEND_START_DAY = { friday: 5, saturday: 6 };
var MANUAL_END_FORMAT = "YYYY-MM-DD";
var NAMES = WEEKDAYS.map((d) => d.toLowerCase());
function schedule(input, options) {
  return new Scheduler(input, options.now, options.steps ?? new Steps()).run();
}
var Scheduler = class {
  constructor(input, now, steps) {
    this.input = input;
    this.steps = steps;
    this.cost = dayCost(input.dateFormat);
    this.tasks = input.tasks;
    this.byId = lastById(input.tasks);
    this.state = input.tasks.map(() => ({ manualEnd: false, processed: false }));
    this.nowDate = new Date(now);
    const midnight = new Date(now);
    midnight.setHours(0, 0, 0, 0);
    this.today = midnight.getTime();
    this.format = input.dateFormat.trim();
    this.includes = new Set(input.includes);
    this.excludes = new Set(input.excludes);
    this.hasExcludes = input.excludes.length > 0;
    this.weekendStart = WEEKEND_START_DAY[input.weekend];
  }
  tasks;
  state;
  /** v12 `taskDb`: id → index of its last definition. */
  byId;
  nowDate;
  today;
  format;
  includes;
  excludes;
  hasExcludes;
  weekendStart;
  unknown = /* @__PURE__ */ new Set();
  /** `${kind} ${id}` → the reference; its milestone flag only ever turns on. */
  unknownRefs = /* @__PURE__ */ new Map();
  bad = /* @__PURE__ */ new Set();
  milestoneBad = /* @__PURE__ */ new Set();
  /** Task index → tasks waiting for its start (`until`) or end (`after` / previous task). */
  waitStart = /* @__PURE__ */ new Map();
  waitEnd = /* @__PURE__ */ new Map();
  /** Waiting task index → count of pending dependencies still unresolved. */
  remaining = /* @__PURE__ */ new Map();
  nextWave = [];
  /** What each walked day costs (`steps.ts`). */
  cost;
  run() {
    for (let i = 0; i < this.tasks.length; i++) this.compile(i);
    while (this.nextWave.length > 0) {
      const wave = this.nextWave;
      this.nextWave = [];
      if (wave.length > 1) wave.sort((a, b) => a - b);
      for (const i of wave) this.compile(i);
    }
    let order = 0;
    const unresolved = /* @__PURE__ */ new Set();
    const tasks = this.tasks.map((task, index) => {
      const s = this.state[index];
      if (!s.processed) unresolved.add(task.id);
      return {
        index,
        task,
        ...s.start !== void 0 ? { start: s.start } : {},
        ...s.end !== void 0 ? { end: s.end } : {},
        ...s.renderEnd !== void 0 ? { renderEnd: s.renderEnd } : {},
        manualEnd: s.manualEnd,
        order: task.tags.includes("vert") ? -1 : order++
      };
    });
    return {
      tasks,
      unknownIds: [...this.unknown],
      unknownRefs: [...this.unknownRefs.values()],
      badDurations: [...this.bad],
      milestoneBadDurations: [...this.milestoneBad],
      unresolvedIds: [...unresolved],
      steps: this.steps.taken
    };
  }
  /** Registers `waiter` on each unique dependency in `deps` inside `table`. */
  defer(waiter, deps, table2) {
    const seen = /* @__PURE__ */ new Set();
    for (const dep of deps) {
      if (seen.has(dep)) continue;
      seen.add(dep);
      const list = table2.get(dep);
      if (list === void 0) table2.set(dep, [waiter]);
      else list.push(waiter);
    }
    this.remaining.set(waiter, seen.size);
  }
  /** Notifies tasks waiting on `target` in `table`, queueing those with no pending deps left. */
  wake(target, table2) {
    const waiters = table2.get(target);
    if (waiters === void 0) return;
    table2.delete(target);
    for (const w of waiters) {
      const left = (this.remaining.get(w) ?? 0) - 1;
      if (left <= 0) {
        this.remaining.delete(w);
        this.nextWave.push(w);
      } else {
        this.remaining.set(w, left);
      }
    }
  }
  /** v12 `compileTask`: resolves `start` and `end` once their dependencies are ready. */
  compile(i) {
    const task = this.tasks[i];
    const s = this.state[i];
    if (s.processed) return;
    if (task.fields.length > 3) {
      throw new ScheduleError(
        "tooManyFields",
        i,
        `Task "${task.text.trim()}" has too many fields: a task takes tags, then an id, a start, and an end or a duration.`
      );
    }
    if (s.start === void 0) {
      const start = this.resolveStart(i, task);
      if (start === void 0) return;
      s.start = start;
      this.wake(i, this.waitStart);
    }
    const end = this.endDate(i, s.start, task.end);
    if (end === void 0) return;
    s.end = end;
    s.processed = true;
    s.manualEnd = parseStrict(task.end, MANUAL_END_FORMAT, this.nowDate) !== void 0;
    if (this.hasExcludes && !s.manualEnd) this.pushEnd(i, s);
    this.wake(i, this.waitEnd);
  }
  resolveStart(i, task) {
    if (task.start !== void 0) return this.startDate(i, task.start);
    const prev = task.prevId === void 0 ? void 0 : this.byId.get(task.prevId);
    if (prev === void 0) {
      throw new ScheduleError(
        "noStart",
        i,
        `Task "${task.text.trim()}" has no start: the first task needs a start date or "after <id>".`
      );
    }
    const end = this.state[prev].end;
    if (end === void 0) this.defer(i, [prev], this.waitEnd);
    return end;
  }
  /** The tasks `list` names (space-separated), unknown ones noted. */
  referenced(list, kind, by) {
    const out = [];
    for (const id of list.split(" ")) {
      if (id === "") continue;
      const at = this.byId.get(id);
      if (at === void 0) this.noteUnknown(id, kind, by);
      else out.push(at);
    }
    return out;
  }
  /** Notes an id no task has, with the statement and whether a milestone (task `by`) named it. */
  noteUnknown(id, kind, by) {
    this.unknown.add(id);
    const key = `${kind} ${id}`;
    const milestone = this.tasks[by].tags.includes("milestone");
    const seen = this.unknownRefs.get(key);
    if (seen === void 0) this.unknownRefs.set(key, { id, kind, milestone });
    else if (milestone) seen.milestone = true;
  }
  /** Resolves an `after` (latest end) or `until` (earliest start) reference list (#4424). */
  resolveRefDate(i, list, spec) {
    const refs = this.referenced(list, spec.kind, i);
    if (refs.length === 0) return this.today;
    let best;
    const pending = [];
    for (const at of refs) {
      const value = this.state[at][spec.field];
      if (value === void 0) pending.push(at);
      else best = best === void 0 ? value : spec.choose(best, value);
    }
    if (pending.length > 0) {
      this.defer(i, pending, spec.table);
      return void 0;
    }
    return best;
  }
  /** v12 `getStartDate`: waits for every referenced `after` task to have an end date (#4424). */
  startDate(i, raw) {
    const str = raw.trim();
    const after = RE_AFTER.exec(str);
    if (after !== null) {
      return this.resolveRefDate(i, after[1], {
        kind: "after",
        field: "end",
        choose: Math.max,
        table: this.waitEnd
      });
    }
    const date = readStartDate(str, this.format, this.nowDate);
    if (date === void 0 || !isValid(date)) {
      throw new ScheduleError(
        "invalidDate",
        i,
        `Invalid date:${str} (it is not a date in the "${this.format}" format, nor one JavaScript can read).`
      );
    }
    return date.getTime();
  }
  /** v12 `getEndDate`: waits for every referenced `until` task to have a start date (#4424). */
  endDate(i, start, raw) {
    const str = raw.trim();
    const until = RE_UNTIL.exec(str);
    if (until !== null) {
      return this.resolveRefDate(i, until[1], {
        kind: "until",
        field: "start",
        choose: Math.min,
        table: this.waitStart
      });
    }
    const date = readEndDate(str, this.format, this.nowDate);
    if (date !== void 0) {
      return (this.input.inclusiveEndDates ? add(date, 1, "d") : date).getTime();
    }
    const [value, unit] = parseDuration(str);
    if (Number.isNaN(value)) {
      this.noteBadDuration(i, str);
      return start;
    }
    const end = add(new Date(start), value, unit);
    return isValid(end) ? end.getTime() : start;
  }
  /** Notes an end field that is no date or duration, and whether a milestone (task `i`) wrote it. */
  noteBadDuration(i, text) {
    this.bad.add(text);
    if (this.tasks[i].tags.includes("milestone")) this.milestoneBad.add(text);
  }
  /** v12 `checkTaskDates` and `fixTaskDates`: each excluded day pushes the end one day. */
  pushEnd(i, s) {
    let day = addDays(new Date(s.start), 1);
    let end = new Date(s.end);
    const limit = addDays(end, MAX_PUSHED_DAYS).getTime();
    let invalid = false;
    let renderEnd;
    while (day.getTime() <= end.getTime()) {
      this.steps.take(this.cost);
      if (!invalid) renderEnd = end.getTime();
      invalid = this.excluded(day);
      if (invalid) {
        end = addDays(end, 1);
        if (end.getTime() > limit) {
          throw new ScheduleError(
            "excluded",
            i,
            `Failed to find a valid date that was not excluded by \`excludes\` after 10,000 iterations (task "${this.tasks[i].text.trim()}").`
          );
        }
      }
      day = addDays(day, 1);
    }
    s.end = end.getTime();
    if (renderEnd === void 0) delete s.renderEnd;
    else s.renderEnd = renderEnd;
  }
  /** v12 `isInvalidDate`. */
  excluded(date) {
    return isExcluded(date, this.format, this.includes, this.excludes, this.weekendStart);
  }
};
function isExcluded(date, dateFormat, includes, excludes, weekendStart) {
  const formatted = format(date, dateFormat.trim());
  const dateOnly = format(date, MANUAL_END_FORMAT);
  if (formatted !== void 0 && includes.has(formatted) || includes.has(dateOnly)) return false;
  const iso = date.getDay() || 7;
  if (excludes.has("weekends") && (iso === weekendStart || iso === weekendStart + 1)) return true;
  if (excludes.has(NAMES[date.getDay()])) return true;
  return formatted !== void 0 && excludes.has(formatted) || excludes.has(dateOnly);
}

// diagram-gantt/src/layout/bounds.ts
var Bounds = class extends RectUnion {
  point(x, y) {
    this.add({ x, y, width: 0, height: 0 });
    return this;
  }
  /** A label's box from its anchor and first baseline. */
  text(p) {
    const w = p.text.width;
    const shift = { start: 0, middle: w / 2, end: w }[p.anchor];
    this.add({ x: p.x - shift, y: p.y - p.text.baseline, width: w, height: p.text.height });
  }
};

// diagram-gantt/src/layout/rows.ts
var RE_INDEX = /^(?:0|[1-9]\d*)$/;
var MAX_INDEX = 2 ** 32 - 2;
var isIndex = (k) => RE_INDEX.test(k) && Number(k) <= MAX_INDEX;
function objectKeyOrder(keys) {
  const seen = [...new Set(keys)];
  const indexes = seen.filter(isIndex).sort((a, b) => Number(a) - Number(b));
  return [...indexes, ...seen.filter((k) => !isIndex(k))];
}
var resolved = (t) => t.start !== void 0 && t.end !== void 0;
function rowsOf(tasks, names, compact) {
  const plain = tasks.filter((t) => !t.task.tags.includes("vert"));
  const of = /* @__PURE__ */ new Map();
  if (!compact) {
    for (const t of plain) of.set(t.index, t.order);
    const counts = /* @__PURE__ */ new Map();
    for (const t of plain) counts.set(names[t.index], (counts.get(names[t.index]) ?? 0) + 1);
    return {
      count: plain.length,
      of,
      sections: objectKeyOrder(counts.keys()).map((k) => [k, counts.get(k)])
    };
  }
  const groups = /* @__PURE__ */ new Map();
  for (const t of plain) {
    const list = groups.get(names[t.index]) ?? [];
    if (resolved(t)) list.push(t);
    groups.set(names[t.index], list);
  }
  const sections = [];
  let offset = 0;
  for (const name of objectKeyOrder(groups.keys())) {
    const lanes = maxIntersections(groups.get(name), offset, of) + 1;
    sections.push([name, lanes]);
    offset += lanes;
  }
  return { count: offset, of, sections };
}
function maxIntersections(tasks, offset, of) {
  const lanes = [];
  const sorted = [...tasks].sort((a, b) => a.start - b.start || a.order - b.order);
  let max = 0;
  for (const t of sorted) {
    let lane = lanes.findIndex((end) => t.start >= end);
    if (lane < 0) lane = lanes.length;
    lanes[lane] = t.end;
    of.set(t.index, lane + offset);
    if (lane > max) max = lane;
  }
  return max;
}

// diagram-gantt/src/layout/chart.ts
var isVert = (t) => t.task.tags.includes("vert");
var resolved2 = (t) => t.start !== void 0 && t.end !== void 0;
function domainOf(tasks) {
  if (!tasks.some((t) => !isVert(t) && resolved2(t))) return void 0;
  let start = Infinity;
  let end = -Infinity;
  for (const t of tasks) {
    if (t.start !== void 0) start = Math.min(start, t.start);
    if (t.end !== void 0) end = Math.max(end, t.end);
  }
  return { start, end };
}
function scaleOf(domain, width) {
  const span = domain ? domain.end - domain.start : 0;
  if (!domain || span === 0) return () => Math.round(width / 2);
  return (t) => Math.round(width * ((t - domain.start) / span));
}
function chartOf(env, model, plan) {
  const names = model.tasks.map(
    (t) => t.section === void 0 ? "" : model.sections[t.section]?.text ?? ""
  );
  const rows = rowsOf(plan.tasks, names, env.compact);
  const gap = env.barHeight + env.barGap;
  const w = env.width;
  const h = 2 * env.topPadding + rows.count * gap;
  const plotWidth = w - env.leftPadding - env.rightPadding;
  const plain = plan.tasks.filter((t) => !isVert(t));
  const categories = /* @__PURE__ */ new Map();
  for (const t of plain) {
    const name = names[t.index];
    if (!categories.has(name)) categories.set(name, categories.size);
  }
  const domain = domainOf(plan.tasks);
  return {
    env,
    model,
    names,
    plan,
    w,
    h,
    gap,
    plotWidth,
    rows,
    plain,
    ...domain ? { domain } : {},
    slot(section) {
      const i = categories.get(section);
      return i === void 0 ? 0 : i % env.numberSectionStyles;
    },
    scale: scaleOf(domain, plotWidth),
    bounds: new Bounds().point(0, 0).point(w, h)
  };
}
function byStart(tasks) {
  return [...tasks].sort(
    (a, b) => a.start === void 0 || b.start === void 0 ? 0 : a.start - b.start
  );
}

// diagram-gantt/src/layout/env.ts
var GANTT_CONFIG_IGNORED = "GANTT_CONFIG_IGNORED";
function warnIgnored(warn, path, fallback, why) {
  warn({
    code: GANTT_CONFIG_IGNORED,
    message: `Ignored gantt.${path}: ${why}; using ${String(fallback)}`,
    path: `gantt.${path}`
  });
}
function sizeOf(value, fallback, base, path, warn) {
  if (value === void 0) return fallback;
  const px = fontSizePx(value, base);
  if (px !== void 0 && Number.isFinite(px) && px > 0) return px;
  warnIgnored(warn, path, fallback, "it is not a font size");
  return fallback;
}
var textOf = (value) => typeof value === "string" && value !== "" ? value : void 0;
var RE_MATH = /(\$\$[\s\S]*?\$\$)/;
var RE_ESCAPED = /[&<]|\\(?=n)/g;
var ESCAPES = { "&": "&amp;", "<": "&lt;", "\\": "&#92;" };
var escaped = (part) => decodeEntities(part).replace(RE_ESCAPED, (c) => ESCAPES[c]);
var literal = (text, boxed) => text.split(RE_MATH).map((part, i) => i % 2 === 1 && boxed(part) ? part : escaped(part)).join("");
var RE_V12_CLOSE_BREAK = /<\/br\s*\/?>/gi;
function envOf(ctx) {
  const m = GANTT_METRICS;
  const d = m.defaults;
  const conf = ctx.config.gantt ?? {};
  const warn = ctx.warn;
  const lengthOf = lengthReader(GANTT_CONFIG_IGNORED, warn);
  const base = ctx.theme.number("fontSize");
  const family = ctx.theme.value("fontFamily");
  const fontSize = sizeOf(conf.fontSize, d.fontSize, base, "fontSize", warn);
  const sectionFontSize = sizeOf(
    conf.sectionFontSize,
    d.sectionFontSize,
    base,
    "sectionFontSize",
    warn
  );
  const font = (size) => ({ family, size, weight: m.weightNormal });
  const useWidth = conf.useWidth;
  const available = ctx.units?.id === "cell" ? void 0 : ctx.availableWidth;
  let width = available !== void 0 && Number.isFinite(available) && available > 0 ? available : m.width;
  if (useWidth !== void 0) width = lengthOf(useWidth, width, "gantt.useWidth");
  const fonts = {
    task: font(fontSize),
    section: font(sectionFontSize),
    tick: font(m.tickFontSize),
    title: font(m.titleFontSize),
    vert: font(m.vertFontSize)
  };
  const boxed = (span, f) => {
    const out = ctx.inline?.extract(span, f, ctx.measurer);
    return out !== void 0 && out.boxes.length === 1 && out.source.length === 1;
  };
  const inline = ctx.inline ? { inline: ctx.inline } : {};
  const warned = /* @__PURE__ */ new Set();
  const labelCtx = {
    config: ctx.config,
    warn: (w) => {
      if (warned.has(w.code)) return;
      warned.add(w.code);
      warn(w);
    },
    ...inline
  };
  const measure = (text, f, style = 0) => {
    const source = readLabel(text, void 0, labelCtx);
    return layoutLabel(source.text, f, Infinity, ctx.measurer, { ...source, style, ...inline });
  };
  return {
    m,
    titleTopMargin: lengthOf(conf.titleTopMargin, d.titleTopMargin, "gantt.titleTopMargin"),
    barHeight: lengthOf(conf.barHeight, d.barHeight, "gantt.barHeight"),
    barGap: lengthOf(conf.barGap, d.barGap, "gantt.barGap"),
    topPadding: lengthOf(conf.topPadding, d.topPadding, "gantt.topPadding"),
    rightPadding: lengthOf(conf.rightPadding, d.rightPadding, "gantt.rightPadding"),
    leftPadding: lengthOf(conf.leftPadding, d.leftPadding, "gantt.leftPadding"),
    gridLineStartPadding: lengthOf(
      conf.gridLineStartPadding,
      d.gridLineStartPadding,
      "gantt.gridLineStartPadding"
    ),
    numberSectionStyles: Math.floor(
      lengthOf(conf.numberSectionStyles, d.numberSectionStyles, "gantt.numberSectionStyles", 1)
    ),
    fontSize,
    sectionFontSize,
    ...textOf(conf.axisFormat) !== void 0 ? { axisFormat: textOf(conf.axisFormat) } : {},
    ...textOf(conf.tickInterval) !== void 0 ? { tickInterval: textOf(conf.tickInterval) } : {},
    ...textOf(conf.weekday) !== void 0 ? { weekday: textOf(conf.weekday) } : {},
    topAxis: conf.topAxis === true,
    compact: conf.displayMode === "compact",
    width,
    fonts,
    // The cell drawing adds the milestone and clickable fonts, so the measured runs
    // retain only author formatting for per-task drop warnings.
    label: ctx.units?.id === "cell" ? (text, f) => measure(text, f) : measure,
    sectionLabel: (text) => measure(text.replace(RE_V12_CLOSE_BREAK, "<br>"), fonts.section),
    tickLabel: (text) => layoutLabel(
      literal(text, (span) => boxed(span, fonts.tick)),
      fonts.tick,
      Infinity,
      ctx.measurer,
      inline
    )
  };
}

// diagram-gantt/src/layout/bars.ts
var ANCHORS = {
  inside: "middle",
  right: "start",
  left: "end"
};
function clickableTasks(c) {
  const out = /* @__PURE__ */ new Set();
  const links = /* @__PURE__ */ new Map();
  const { tasks, clicks } = c.model;
  clickTargets(tasks, clicks).forEach((targets, i) => {
    const click = clicks[i];
    targets.forEach((at, k) => {
      if (at === void 0) return;
      out.add(at);
      if (click.href !== void 0) links.set(click.ids[k], click.href);
    });
  });
  return { tasks: out, links };
}
function kindOf(t) {
  if (isVert(t)) return "vert";
  return t.task.tags.includes("milestone") ? "milestone" : "bar";
}
function rectOf(c, s) {
  const { env } = c;
  const { m } = env;
  const lp = env.leftPadding;
  const shift = m.milestoneCentre * (s.end - s.start) - m.milestoneCentre * env.barHeight;
  const x = s.milestone ? s.start + lp + shift : s.start + lp;
  if (s.kind === "vert") {
    return {
      x,
      y: env.gridLineStartPadding,
      width: s.milestone ? env.barHeight : m.vertWidth * env.barHeight,
      height: c.rows.count * c.gap + m.vertOverhang * env.barHeight
    };
  }
  const y = s.row * c.gap + env.topPadding;
  if (s.milestone) return { x, y, width: env.barHeight, height: env.barHeight };
  return { x: s.start + lp, y, width: Math.max(0, s.renderEnd - s.start), height: env.barHeight };
}
function sideEnd(c, s) {
  if (s.milestone) return s.start + c.env.barHeight;
  return s.kind === "vert" ? s.end : s.renderEnd;
}
function labelOf(c, s) {
  const { env } = c;
  const { m } = env;
  const lp = env.leftPadding;
  const milestone = s.milestone;
  const font = s.kind === "vert" ? env.fonts.vert : env.fonts.task;
  const style = (s.clickable ? Style.Bold : 0) | (milestone ? Style.Italic : 0);
  const text = env.label(s.t.task.text, font, style);
  const tw = text.width;
  const outside = (endX2) => endX2 + tw + m.labelRightRoom * lp > c.w ? "left" : "right";
  const classEnd = sideEnd(c, s);
  const side = tw > classEnd - s.start ? outside(classEnd) : "inside";
  if (s.kind === "vert") {
    const y2 = env.gridLineStartPadding + c.rows.count * c.gap + m.vertLabelGap;
    return { x: s.start + lp, y: y2, anchor: "middle", side, text };
  }
  let startX = s.start;
  let endX = s.renderEnd;
  if (milestone) {
    startX += m.milestoneCentre * (s.end - s.start) - m.milestoneCentre * env.barHeight;
    endX = startX + env.barHeight;
  }
  let x = (endX - startX) / 2 + startX + lp;
  if (tw > endX - startX)
    x = outside(endX) === "left" ? startX + lp - m.labelGap : endX + lp + m.labelGap;
  const lift = Math.max(0, text.lines.length - 1) * text.lineHeight / 2;
  const y = s.row * c.gap + env.barHeight / 2 + (env.fontSize / 2 - m.labelBaselineLift) + env.topPadding - lift;
  return { x, y, anchor: ANCHORS[side], side, text };
}
function pivotOf(c, s) {
  const { env } = c;
  const row = s.kind === "vert" ? -1 : s.row;
  return {
    x: s.start + env.leftPadding + env.m.milestoneCentre * (s.end - s.start),
    y: row * c.gap + env.topPadding + env.barHeight / 2
  };
}
function turned(c, r, o) {
  const { m } = c.env;
  const a = m.milestoneRotation / m.halfTurnDegrees * Math.PI;
  const k = m.milestoneScale;
  for (const [px, py] of [
    [r.x, r.y],
    [r.x + r.width, r.y],
    [r.x, r.y + r.height],
    [r.x + r.width, r.y + r.height]
  ]) {
    const dx = px - o.x;
    const dy = py - o.y;
    c.bounds.point(
      o.x + k * (dx * Math.cos(a) - dy * Math.sin(a)),
      o.y + k * (dx * Math.sin(a) + dy * Math.cos(a))
    );
  }
}
function barsOf(c) {
  const clicks = clickableTasks(c);
  const sorted = byStart(c.plan.tasks.filter(resolved2));
  const out = [];
  for (const t of [...sorted.filter((x) => !isVert(x)), ...sorted.filter(isVert)]) {
    const kind = kindOf(t);
    const row = c.rows.of.get(t.index);
    if (kind !== "vert" && row === void 0) continue;
    const span = {
      t,
      kind,
      milestone: t.task.tags.includes("milestone"),
      row: row ?? 0,
      start: c.scale(t.start),
      end: c.scale(t.end),
      renderEnd: c.scale(t.renderEnd ?? t.end),
      clickable: clicks.tasks.has(t.index)
    };
    const rect = rectOf(c, span);
    const label = labelOf(c, span);
    c.bounds.add(rect);
    const pivot = span.milestone ? pivotOf(c, span) : void 0;
    if (pivot) turned(c, rect, pivot);
    const href = span.clickable ? clicks.links.get(t.task.id) : void 0;
    c.bounds.text(label);
    const tags = t.task.tags;
    const ast = c.model.tasks[t.index]?.ast;
    out.push({
      ...rect,
      task: t.index,
      id: t.task.id,
      ...ast !== void 0 ? { ast } : {},
      kind,
      milestone: span.milestone,
      start: t.start,
      end: t.end,
      ...t.renderEnd !== void 0 && t.renderEnd !== t.end && { renderEnd: t.renderEnd },
      active: tags.includes("active"),
      done: tags.includes("done"),
      crit: tags.includes("crit"),
      clickable: span.clickable,
      ...href !== void 0 ? { href } : {},
      slot: c.slot(c.names[t.index]),
      radius: c.env.m.barRadius,
      ...pivot ? { scale: c.env.m.milestoneScale, pivot } : {},
      label
    });
  }
  return out;
}

// diagram-gantt/src/layout/ticks.ts
var RE_TICK_INTERVAL = /^([1-9]\d*)(millisecond|second|minute|hour|day|week|month)$/;
var GANTT_TICK_INTERVAL_IGNORED = "GANTT_TICK_INTERVAL_IGNORED";
function ticksOf(env, start, end, interval, weekday) {
  const auto = () => {
    if (start > end) return autoTicks(end, start, env.m.tickCount).reverse();
    return autoTicks(start, end, env.m.tickCount);
  };
  const match = interval === void 0 ? null : RE_TICK_INTERVAL.exec(interval);
  if (!match) return { times: auto() };
  const every = Number(match[1]);
  const unit = match[2];
  const estimate = start > end ? Infinity : Math.ceil((end - start) / (env.m.tickUnitMs[unit] * every));
  if (estimate <= env.m.maxTicks) {
    const times = intervalTicks(`${every}${unit}`, weekday, start, end, env.m.maxTicks);
    if (times) return { times };
  }
  return { times: auto(), tooMany: { interval: `${every}${unit}`, estimate } };
}
var tickLabel = (format2, time) => timeFormat(format2, new Date(time));

// diagram-gantt/src/layout/parts.ts
var GANTT_EXCLUDES_NOT_DRAWN = "GANTT_EXCLUDES_NOT_DRAWN";
function bandsOf(c) {
  const { env } = c;
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const t of byStart(c.plain)) {
    const row = c.rows.of.get(t.index);
    if (row === void 0 || seen.has(row)) continue;
    seen.add(row);
    const band = {
      x: 0,
      y: row * c.gap + env.topPadding - env.m.bandOffset,
      width: c.w - env.rightPadding * env.m.bandRightTrim,
      height: c.gap,
      slot: c.slot(c.names[t.index])
    };
    c.bounds.point(band.x, band.y).point(band.x + band.width, band.y + band.height);
    out.push(band);
  }
  return out;
}
function sectionsOf(c, includeMarkerSections) {
  const { env } = c;
  const counts = new Map(c.rows.sections);
  const asts = /* @__PURE__ */ new Map();
  for (const t of includeMarkerSections ? c.plan.tasks : c.plain) {
    const at = c.model.tasks[t.index]?.section;
    const s = at === void 0 ? void 0 : c.model.sections[at];
    if (!s || asts.has(s.text)) continue;
    asts.set(s.text, s.ast);
    if (!counts.has(s.text)) counts.set(s.text, 0);
  }
  let before = 0;
  return [...counts].map(([name, n]) => {
    const y = n * c.gap / 2 + before * c.gap + env.topPadding;
    before += n;
    const text = env.sectionLabel(name);
    const lineHeight = env.m.sectionLineEm * env.fonts.section.size;
    const ast = asts.get(name);
    const pitch = (Math.max(1, text.lines.length) - 1) * lineHeight;
    const top = y - pitch / 2 - text.lineHeight / 2;
    c.bounds.add({
      x: env.m.sectionX,
      y: top,
      width: text.width,
      height: pitch + text.lineHeight
    });
    return {
      section: name,
      ...ast !== void 0 ? { ast } : {},
      slot: c.slot(name),
      rows: n,
      x: env.m.sectionX,
      y,
      text,
      lineHeight
    };
  });
}
function spanOf(c) {
  let start;
  let end;
  for (const t of c.plan.tasks) {
    if (t.start !== void 0 && (start === void 0 || t.start < start)) start = t.start;
    if (t.end !== void 0 && (end === void 0 || t.end > end)) end = t.end;
  }
  return start === void 0 || end === void 0 ? void 0 : { start, end };
}
function excludesOf(c, warn, steps) {
  const { env, model } = c;
  if (model.excludes.length === 0 && model.includes.length === 0) return [];
  const span = spanOf(c);
  if (!span) return [];
  if (add(new Date(span.start), env.m.excludeSpanMonths, "M").getTime() <= span.end) {
    warn({
      code: GANTT_EXCLUDES_NOT_DRAWN,
      message: "The chart spans more than 5 years, so excluded days are not drawn (they still push task ends out)."
    });
    return [];
  }
  const includes = new Set(model.includes);
  const excludes = new Set(model.excludes);
  const weekend = WEEKEND_START_DAY[model.weekend];
  const x = (t) => c.scale(t) + env.leftPadding;
  const y = env.gridLineStartPadding;
  const height = c.h - env.topPadding - env.gridLineStartPadding;
  const plotLeft = env.leftPadding;
  const plotRight = env.leftPadding + c.plotWidth;
  const out = [];
  let run;
  const cost = dayCost(model.dateFormat);
  for (let d = new Date(span.start); d.getTime() <= span.end; d = addDays(d, 1)) {
    steps.take(cost);
    if (isExcluded(d, model.dateFormat, includes, excludes, weekend)) {
      run = [run ? run[0] : d, d];
      continue;
    }
    if (!run) continue;
    const from = new Date(run[0]);
    from.setHours(0, 0, 0, 0);
    const to = new Date(run[1]);
    to.setHours(23, 59, 59, 999);
    run = void 0;
    const left = Math.max(x(from.getTime()), plotLeft);
    const right = Math.min(x(to.getTime()), plotRight);
    if (right <= left) continue;
    const r = { x: left, y, width: right - left, height };
    c.bounds.add(r);
    out.push(r);
  }
  return out;
}
function axisFormatOf(c) {
  if (c.model.axisFormat) return c.model.axisFormat;
  if (c.model.dateFormat === "D") return "%d";
  return c.env.axisFormat ?? c.env.m.defaults.axisFormat;
}
function ticksFor(c, warn) {
  const { env, model, domain } = c;
  if (!domain) return [];
  const weekday = model.weekday ?? env.weekday ?? env.m.defaults.weekday;
  const interval = model.tickInterval || env.tickInterval;
  const ticks = ticksOf(env, domain.start, domain.end, interval, weekday);
  if (ticks.tooMany) {
    warn({
      code: GANTT_TICK_INTERVAL_IGNORED,
      message: Number.isFinite(ticks.tooMany.estimate) ? `tickInterval ${ticks.tooMany.interval} would draw more than ${env.m.maxTicks} ticks (about ${ticks.tooMany.estimate}), so automatic ticks are drawn instead.` : `tickInterval ${ticks.tooMany.interval} is not used: the chart starts after it ends, so automatic ticks are drawn instead.`
    });
  }
  const format2 = axisFormatOf(c);
  return ticks.times.map((time) => {
    const label = tickLabel(format2, time);
    const x = c.scale(time) + env.leftPadding;
    return { time, x, label, width: env.tickLabel(label).width };
  });
}
function axisBounds(c, axis, ascent, lineHeight) {
  for (const t of axis.ticks) {
    c.bounds.point(t.x, axis.y1).point(t.x, axis.y2);
    c.bounds.add({
      x: t.x - t.width / 2,
      y: axis.labelY - ascent,
      width: t.width,
      height: lineHeight
    });
  }
}
function axesOf(c, warn, metrics) {
  const { env } = c;
  const { m } = env;
  const ticks = ticksFor(c, warn);
  const y = c.h - m.axisBottomGap;
  const grid = c.h - env.topPadding - env.gridLineStartPadding;
  const bottomAxis = {
    y,
    y1: y,
    y2: ticks.length > 0 ? y - grid : y,
    labelY: y + m.tickPadding + m.tickLabelEm * env.fonts.tick.size,
    ticks
  };
  axisBounds(c, bottomAxis, metrics.ascent, metrics.lineHeight);
  if (!env.topAxis && !c.model.topAxis) return { bottomAxis };
  const top = env.topPadding;
  const topAxis = {
    y: top,
    y1: top,
    y2: ticks.length > 0 ? top + grid : top,
    labelY: top - m.tickPadding,
    ticks
  };
  axisBounds(c, topAxis, metrics.ascent, metrics.lineHeight);
  return { bottomAxis, topAxis };
}
function todayOf(c, now) {
  const { domain, env } = c;
  const marker = c.model.todayMarker;
  if (!domain || marker === "off") return void 0;
  const [lo, hi] = [Math.min(domain.start, domain.end), Math.max(domain.start, domain.end)];
  if (now < lo || now > hi) return void 0;
  const today = {
    x: c.scale(now) + env.leftPadding,
    y1: env.titleTopMargin,
    y2: c.h - env.titleTopMargin,
    ...marker !== "" ? { style: marker } : {}
  };
  c.bounds.point(today.x, today.y1).point(today.x, today.y2);
  return today;
}
function titleOf(c) {
  const raw = c.model.title;
  if (raw === void 0 || raw.trim() === "") return void 0;
  const text = c.env.label(raw, c.env.fonts.title);
  const y = c.env.titleTopMargin - Math.max(0, text.lines.length - 1) * text.lineHeight;
  const title = { x: c.w / 2, y, anchor: "middle", text };
  c.bounds.text(title);
  return title;
}

// diagram-gantt/src/layout/layout.ts
var GANTT_UNKNOWN_TASK = "GANTT_UNKNOWN_TASK";
var GANTT_BAD_DURATION = "GANTT_BAD_DURATION";
var GANTT_UNRESOLVED_TASK = "GANTT_UNRESOLVED_TASK";
var GANTT_ERROR_CODES = {
  invalidDate: "GANTT_INVALID_DATE",
  noStart: "GANTT_NO_START",
  tooManyFields: "GANTT_TOO_MANY_FIELDS",
  excluded: "GANTT_EXCLUDED_ALL"
};
function layoutGantt(model, ctx) {
  const now = ctx.now;
  if (now === void 0 || !Number.isFinite(now)) {
    throw new MermaidError(
      "INTERNAL",
      `A gantt chart needs a valid "now" (RenderOptions.now), got ${String(now)}.`
    );
  }
  const env = envOf(ctx);
  const steps = new Steps(ctx.limits?.maxLayoutWork);
  const plan = scheduled(model, now, steps);
  warnings(model, plan, ctx);
  const c = chartOf(env, model, plan);
  const sections = sectionsOf(c, ctx.units?.id === "cell");
  const bands = bandsOf(c);
  const excludes = c.domain ? excludesOf(c, ctx.warn, steps) : [];
  const bars = c.domain ? barsOf(c) : [];
  const axes = axesOf(c, ctx.warn, ctx.measurer.metrics(env.fonts.tick));
  const today = todayOf(c, now);
  const title = titleOf(c);
  return {
    width: c.w,
    height: c.h,
    plot: { x: env.leftPadding, width: c.plotWidth },
    ...c.domain ? { domain: c.domain } : {},
    rows: c.rows.count,
    compact: env.compact,
    fontSize: env.fontSize,
    sectionFontSize: env.sectionFontSize,
    bands,
    bars,
    sections,
    excludes,
    ...axes,
    ...today ? { today } : {},
    ...title ? { title } : {},
    bounds: c.bounds.rect()
  };
}
function scheduled(model, now, steps) {
  try {
    return schedule(model, { now, steps });
  } catch (e) {
    if (!(e instanceof ScheduleError)) throw e;
    const range = model.tasks[e.index]?.dataRange;
    if (!range) throw new MermaidError("SEMANTIC", e.message);
    const code = GANTT_ERROR_CODES[e.kind];
    const diagnostic = { severity: "error", code, message: e.message, range };
    throw new MermaidError("SEMANTIC", formatDiagnostic(model.source, diagnostic), {
      source: model.source,
      offset: range.start,
      length: range.end - range.start,
      diagnostics: [diagnostic],
      cause: e
    });
  }
}
var quoted = (list) => [...list].map((s) => `"${s}"`).join(", ");
var CONSEQUENCE = {
  after: {
    task: "the task starts at midnight today",
    reserved: 'an "after" naming it starts at midnight today'
  },
  until: {
    task: "the task ends at midnight today",
    reserved: 'an "until" naming it ends at midnight today'
  },
  click: { task: "the click does nothing", reserved: "a click naming it does nothing" }
};
var HINT_MILESTONE = 'A milestone needs an id and a duration, e.g. "Milestone :milestone, m1, 2023-01-01, 0d".';
function unknownByKind(model, plan) {
  const ids = /* @__PURE__ */ new Map();
  const add2 = (kind, id) => {
    const set = ids.get(kind) ?? /* @__PURE__ */ new Set();
    ids.set(kind, set.add(id));
  };
  plan.unknownRefs.forEach((r) => add2(r.kind, r.id));
  clickTargets(model.tasks, model.clicks).forEach(
    (targets, i) => targets.forEach((at, k) => {
      if (at === void 0) add2("click", model.clicks[i].ids[k]);
    })
  );
  const written = new Set(plan.milestoneBadDurations);
  const milestone = plan.unknownRefs.some((r) => r.id !== NEVER_STORED && r.milestone) || [...ids.values()].some(
    (named) => [...named].some((id) => id !== NEVER_STORED && written.has(id))
  );
  return { ids, milestone };
}
function unknownClause(kind, named) {
  const plain = [...named].filter((id) => id !== NEVER_STORED);
  if (plain.length === 0) return void 0;
  const who = kind === "click" ? `No task written before the click has the id ${quoted(plain)}` : `No task has the id ${quoted(plain)} (named by "${kind}")`;
  return `${who}: ${CONSEQUENCE[kind].task}.`;
}
function reservedClause(kinds) {
  if (kinds.length === 0) return void 0;
  const effects = kinds.map((kind) => CONSEQUENCE[kind].reserved);
  const last = effects.pop();
  const list = effects.length === 0 ? last : `${effects.join(", ")}${effects.length > 1 ? "," : ""} and ${last}`;
  return `The id "${NEVER_STORED}" is reserved and cannot be referenced: ${list}.`;
}
function unknownTaskMessage(model, plan) {
  const { ids, milestone } = unknownByKind(model, plan);
  const kinds = ["after", "until", "click"].filter((kind) => ids.has(kind));
  const clauses = [
    ...kinds.map((kind) => unknownClause(kind, ids.get(kind))),
    reservedClause(kinds.filter((kind) => ids.get(kind).has(NEVER_STORED)))
  ].filter((c) => c !== void 0);
  if (clauses.length === 0) return void 0;
  if (milestone) clauses.push(HINT_MILESTONE);
  return clauses.join(" ");
}
function warnings(model, plan, ctx) {
  const message = unknownTaskMessage(model, plan);
  if (message !== void 0) ctx.warn({ code: GANTT_UNKNOWN_TASK, message });
  if (plan.badDurations.length > 0) {
    const hint = plan.milestoneBadDurations.length > 0 ? ` ${HINT_MILESTONE}` : "";
    ctx.warn({
      code: GANTT_BAD_DURATION,
      message: `${quoted(plan.badDurations)}: neither a date in the dateFormat nor a duration such as "3d", so the task gets no duration.${hint}`
    });
  }
  if (plan.unresolvedIds.length > 0) {
    ctx.warn({
      code: GANTT_UNRESOLVED_TASK,
      message: `No dates could be worked out for task(s) ${quoted(plan.unresolvedIds)}: check their "after" and "until" ids for tasks that wait for each other.`
    });
  }
}

// diagram-gantt/src/parser/callbacks.ts
var MESSAGE = "`click \u2026 call` is ignored: install the interactions plugin to run callbacks.";
function withCallbackClaims(result, claims) {
  const call = result.model.clicks.find((c) => c.call !== void 0);
  if (call === void 0 || claims?.includes("callbacks")) return result;
  const warning = {
    severity: "warning",
    code: "CALLBACK_IGNORED",
    message: MESSAGE,
    range: call.range
  };
  return {
    ...result,
    model: { ...result.model, warnings: [...result.model.warnings, warning] },
    diagnostics: [...result.diagnostics, warning]
  };
}

// diagram-gantt/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `gantt\b`. */
  Gantt: F,
  /** `dateFormat`, one `\s` and a run of `[^#\n;]`, one token (the `\s` may be a line break). */
  DateFormat: F + 1,
  /** `inclusiveEndDates\b`. */
  InclusiveEndDates: F + 2,
  /** `topAxis\b`. */
  TopAxis: F + 3,
  /** `axisFormat\s[^#\n;]+`. */
  AxisFormat: F + 4,
  /** `tickInterval\s[^#\n;]+`. */
  TickInterval: F + 5,
  /** `includes\s[^#\n;]+`. */
  Includes: F + 6,
  /** `excludes\s[^#\n;]+`. */
  Excludes: F + 7,
  /** `todayMarker\s[^\n;]+` (`#` allowed). */
  TodayMarker: F + 8,
  /** `weekday\s+monday\b` … `weekday\s+sunday\b`: seven kinds in v12's order. */
  WeekdayMonday: F + 9,
  WeekdayTuesday: F + 10,
  WeekdayWednesday: F + 11,
  WeekdayThursday: F + 12,
  WeekdayFriday: F + 13,
  WeekdaySaturday: F + 14,
  WeekdaySunday: F + 15,
  /** `weekend\s+friday\b`, `weekend\s+saturday\b`. */
  WeekendFriday: F + 16,
  WeekendSaturday: F + 17,
  /** `\d\d\d\d-\d\d-\d\d\b`: no grammar rule takes it (a task text starting with a date). */
  Date: F + 18,
  /** `title\s[^\n]+`, one token (a bare `title` takes the next line). */
  Title: F + 19,
  /** `accTitle\s*:\s*`. */
  AccTitle: F + 20,
  AccTitleValue: F + 21,
  /** `accDescr\s*:\s*`. */
  AccDescr: F + 22,
  AccDescrValue: F + 23,
  /** `accDescr\s*\{` (no jison token; the blanks after it belong to the value). */
  AccDescrMultiline: F + 24,
  AccDescrMultilineValue: F + 25,
  /** The `}` closing `accDescr {` (no jison token). */
  AccDescrMultilineEnd: F + 26,
  /** `accDescription\s[^#\n;]+`: lexed, but no grammar rule takes it. */
  AccDescription: F + 27,
  /** `section\s[^\n]+`, one token. */
  Section: F + 28,
  /** `[^:\n]+`: a task's text, trailing blanks kept (a leading `#` or `;` is text). */
  TaskText: F + 29,
  /** `:[^#\n;]+`: a task's data, the `:` included. */
  TaskData: F + 30,
  /** A `:` no task data follows (jison's `':'`). */
  Colon: F + 31,
  /** `click[\s]+` (no jison token): enters the `click` state. */
  ClickKeyword: F + 32,
  /** `<click>[^\s\n]*`: the task ids after `click`, one token (`a,b`). */
  ClickId: F + 33,
  /** `<click>[\s\n]`: the one blank or line break that leaves the state (no jison token). */
  ClickEnd: F + 34,
  /** `href[\s]+"` (no jison token): enters the `href` state. */
  HrefKeyword: F + 35,
  /** `<href>[^"]*`: the link. */
  Href: F + 36,
  /** `<href>"` (no jison token). */
  HrefEnd: F + 37,
  /** `call[\s]+` (no jison token): enters the `callbackname` state. */
  CallKeyword: F + 38,
  /** `<callbackname>[^(]*`. */
  CallbackName: F + 39,
  /** `<callbackname>\([\s]*\)` (no jison token). */
  CallbackEmptyArgs: F + 40,
  /** `<callbackname>\(` (no jison token): enters `callbackargs`. */
  CallbackArgsOpen: F + 41,
  /** `<callbackargs>[^)]*`. */
  CallbackArgs: F + 42,
  /** `<callbackargs>\)` (no jison token). */
  CallbackArgsClose: F + 43,
  /**
   * `%%{` where jison's first rule takes it: it begins a start condition `gantt.jison` never
   * declares, so jison throws on the next token. v13 follows it with an `Error` token to the
   * line end.
   */
  OpenDirective: F + 44,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
  Eof: F + 45
};
var JISON_NAMES = {
  [T.Gantt]: "gantt",
  [T.DateFormat]: "dateFormat",
  [T.InclusiveEndDates]: "inclusiveEndDates",
  [T.TopAxis]: "topAxis",
  [T.AxisFormat]: "axisFormat",
  [T.TickInterval]: "tickInterval",
  [T.Includes]: "includes",
  [T.Excludes]: "excludes",
  [T.TodayMarker]: "todayMarker",
  [T.WeekdayMonday]: "weekday_monday",
  [T.WeekdayTuesday]: "weekday_tuesday",
  [T.WeekdayWednesday]: "weekday_wednesday",
  [T.WeekdayThursday]: "weekday_thursday",
  [T.WeekdayFriday]: "weekday_friday",
  [T.WeekdaySaturday]: "weekday_saturday",
  [T.WeekdaySunday]: "weekday_sunday",
  [T.WeekendFriday]: "weekend_friday",
  [T.WeekendSaturday]: "weekend_saturday",
  [T.Date]: "date",
  [T.Title]: "title",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrMultilineValue]: "acc_descr_multiline_value",
  [T.AccDescription]: "accDescription",
  [T.Section]: "section",
  [T.TaskText]: "taskTxt",
  [T.TaskData]: "taskData",
  [T.Colon]: ":",
  [T.ClickId]: "click",
  [T.Href]: "href",
  [T.CallbackName]: "callbackname",
  [T.CallbackArgs]: "callbackargs",
  [T.OpenDirective]: "open_directive",
  [T.Eof]: "EOF",
  [Kind.Newline]: "NL",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-gantt/src/parser/lexer.ts
var S = {
  INITIAL: 0,
  acc_title: 1,
  acc_descr: 2,
  acc_descr_multiline: 3,
  click: 4,
  href: 5,
  callbackname: 6,
  callbackargs: 7
};
var S_NAMES = [
  "INITIAL",
  "acc_title",
  "acc_descr",
  "acc_descr_multiline",
  "click",
  "href",
  "callbackname",
  "callbackargs"
];
var isAsciiWord = (c) => c >= 48 && c <= 57 || c >= 65 && c <= 90 || c >= 97 && c <= 122 || c === 95;
var isDigit = (c) => c >= 48 && c <= 57;
var LOWER_T = 116;
var LOWER_W = 119;
var VALUE_KEYWORDS = [
  ["dateformat", T.DateFormat, false],
  ["inclusiveenddates", T.InclusiveEndDates, false],
  ["topaxis", T.TopAxis, false],
  ["axisformat", T.AxisFormat, false],
  ["tickinterval", T.TickInterval, false],
  ["includes", T.Includes, false],
  ["excludes", T.Excludes, false],
  ["todaymarker", T.TodayMarker, true]
];
var BARE = /* @__PURE__ */ new Set([T.InclusiveEndDates, T.TopAxis]);
var VALUE_KEYWORDS_BY_LETTER = /* @__PURE__ */ (() => {
  const out = /* @__PURE__ */ new Map();
  for (const entry of VALUE_KEYWORDS) {
    const c = entry[0].charCodeAt(0);
    const list = out.get(c);
    if (list) list.push(entry);
    else out.set(c, [entry]);
  }
  return out;
})();
var WEEKDAYS2 = [
  ["monday", T.WeekdayMonday],
  ["tuesday", T.WeekdayTuesday],
  ["wednesday", T.WeekdayWednesday],
  ["thursday", T.WeekdayThursday],
  ["friday", T.WeekdayFriday],
  ["saturday", T.WeekdaySaturday],
  ["sunday", T.WeekdaySunday]
];
var WEEKENDS = [
  ["friday", T.WeekendFriday],
  ["saturday", T.WeekendSaturday]
];
var OPTIONS = { charsPerToken: 8, crlf: "keep", dropSpace: true };
function lex(src, from, view, probe) {
  return new GanttLexer(src, from, view, OPTIONS).run(probe);
}
var GanttLexer = class extends StateLexer {
  /**
   * The text the lexer reads, of the same length as the view's text: v12 turned every CRLF and
   * CR into LF before lexing, so a CRLF reads as two LFs (every rule treats a run of line breaks
   * as one, except a single `\s`, `[\s\n]` or `[^\}]`, which the lexer steps over as a pair) and
   * a lone CR as LF; each `#name;` entity is `ﬂ`, the name and `¶`, so no rule takes its `#`
   * (v12's placeholders); a `"` v12 turned into `'` (an HTML attribute quote) is `'`.
   */
  prepare(text, view) {
    return lexerText(tagQuotes(view));
  }
  run(probe) {
    const { text, n } = this;
    this.trim();
    if (probe === void 0) while (this.p < n) this.step(text.charCodeAt(this.p));
    else {
      while (this.p < n) {
        const before = this.source(this.p);
        const state = this.state;
        this.step(text.charCodeAt(this.p));
        const after = this.source(this.p);
        const stays = this.state === state || state === S.acc_title || state === S.acc_descr;
        const value = state !== S.INITIAL && stays ? 1 : 0;
        probe.lexed(before, Math.min(after + value, this.src.length), S_NAMES[state] ?? "");
      }
      probe.lexed(this.src.length, this.src.length, S_NAMES[this.state] ?? "");
    }
    this.emit(this.endKind(), this.len, this.len);
    this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
  /** The token a rule matching the empty input at the end gives in the current state. */
  endKind() {
    switch (this.state) {
      case S.acc_title:
        return T.AccTitleValue;
      case S.acc_descr:
        return T.AccDescrValue;
      case S.acc_descr_multiline:
        return T.AccDescrMultilineValue;
      case S.click:
        return T.ClickId;
      case S.href:
        return T.Href;
      case S.callbackname:
        return T.CallbackName;
      case S.callbackargs:
        return T.CallbackArgs;
      default:
        return T.Eof;
    }
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The first `c` at or after `q` (`[^c]*` ends there), else the end. */
  until(c, q) {
    const e = this.text.indexOf(c, q);
    return e === -1 ? this.n : e;
  }
  /** The end of the run of `[^#\n;]` (`[^\n;]` with `hash`) from `q`. */
  values(q, hash) {
    let j = q;
    for (; j < this.n; j++) {
      const c = this.text.charCodeAt(j);
      if (c === LF || c === SEMI || c === HASH && !hash) break;
    }
    return j;
  }
  /**
   * The end of the one character v12 saw at `q`: a CRLF in the source is one LF to v12. A CR and
   * an LF that a removed span left side by side are two: v12 turned CRs into LFs first.
   */
  charEnd(q) {
    if (this.raw.charCodeAt(q) !== CR || this.raw.charCodeAt(q + 1) !== LF) return q + 1;
    const o = this.offsets;
    return !o || o.source(q + 1) === o.source(q) + 1 ? q + 2 : q + 1;
  }
  /** The end of one `\s` at `q`, or -1. */
  space(q) {
    return isSpace(this.text.charCodeAt(q)) ? this.charEnd(q) : -1;
  }
  /** Whether `word` is at `q`, followed by jison's `\b` (no word character after it). */
  keyword(word, q) {
    return this.literal(word, q) && !isAsciiWord(this.text.charCodeAt(q + word.length));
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
      case S.acc_descr_multiline:
        this.accDescrMultiline(c);
        return;
      case S.click:
        this.click(c);
        return;
      case S.href:
        this.href(c);
        return;
      case S.callbackname:
        this.callbackName(c);
        return;
      default:
        this.callbackArgs(c);
    }
  }
  /** INITIAL: the rules in `gantt.jison`'s order, split where the skipped ones end. */
  initial(c) {
    if (this.skipped(c)) return;
    if (this.keywords(c, lowerCode(c))) return;
    const { text, p } = this;
    if (c === COLON) {
      const e2 = this.values(p + 1, false);
      this.emit(e2 > p + 1 ? T.TaskData : T.Colon, p, e2 > p + 1 ? e2 : p + 1);
      return;
    }
    let e = p + 1;
    while (e < this.n) {
      const d = text.charCodeAt(e);
      if (d === COLON || d === LF) break;
      e++;
    }
    this.emit(T.TaskText, p, e);
  }
  /**
   * The rules up to `\s+`: `%%{`, the accessibility openers, the three comment rules, `[\n]+`
   * and `\s+`. True when one matched.
   */
  skipped(c) {
    const { text, p } = this;
    if (c === PERCENT && text.charCodeAt(p + 1) === PERCENT && text.charCodeAt(p + 2) === LBRACE) {
      this.emit(T.OpenDirective, p, p + 3);
      this.emit(Kind.Error, p + 3, this.lineEnd(p + 3));
      return true;
    }
    if (lowerCode(c) === LOWER_A && this.acc()) return true;
    if (c === PERCENT) {
      let e = this.lineEnd(p);
      if (text.charCodeAt(p + 1) !== PERCENT) while (text.charCodeAt(e) === LF) e++;
      this.emit(Kind.Comment, p, e);
      return true;
    }
    const q = this.charEnd(p);
    if (c !== RBRACE && text.charCodeAt(q) === PERCENT) {
      this.emit(Kind.Comment, p, this.lineEnd(q));
      return true;
    }
    if (c === LF) {
      let e = p + 1;
      while (text.charCodeAt(e) === LF) e++;
      this.emit(Kind.Newline, p, e);
      return true;
    }
    if (!isSpace(c)) return false;
    this.p = this.spaces(p);
    return true;
  }
  /** The keyword rules, `href[\s]+["]` to `section\s[^\n]+`. `l` is `c` in lower case. */
  keywords(c, l) {
    const { p } = this;
    if (l === LOWER_H) return this.hrefKeyword();
    if (l === LOWER_C) {
      return this.opener("call", T.CallKeyword, S.callbackname) || this.opener("click", T.ClickKeyword, S.click);
    }
    if (l === LOWER_G && this.keyword("gantt", p)) {
      this.emit(T.Gantt, p, p + 5);
      return true;
    }
    if (this.valueKeyword(l)) return true;
    if (l === LOWER_W) return this.week();
    if (isDigit(c)) return this.date();
    if (l === LOWER_T) return this.line("title", T.Title);
    if (l === LOWER_A) return this.accDescription();
    if (l === LOWER_S) return this.line("section", T.Section);
    return false;
  }
  /** `href[\s]+["]`. */
  hrefKeyword() {
    const { p } = this;
    if (!this.literal("href", p)) return false;
    const j = this.spaces(p + 4);
    if (j === p + 4 || this.text.charCodeAt(j) !== DQUOTE) return false;
    this.emit(T.HrefKeyword, p, j + 1);
    this.pushState(S.href);
    return true;
  }
  /** `call[\s]+` and `click[\s]+`: the keyword and its blanks, one token. */
  opener(word, kind, state) {
    const { p } = this;
    if (!this.literal(word, p)) return false;
    const j = this.spaces(p + word.length);
    if (j === p + word.length) return false;
    this.emit(kind, p, j);
    this.pushState(state);
    return true;
  }
  /**
   * `dateFormat\s[^#\n;]+`, `inclusiveEndDates\b`, `topAxis\b`, `axisFormat…`, `tickInterval…`,
   * `includes…`, `excludes…` and `todayMarker\s[^\n;]+`, in rule order. Only the keywords
   * starting with `l` (the token's first letter, lower case) are tried.
   */
  valueKeyword(l) {
    const { p } = this;
    const list = VALUE_KEYWORDS_BY_LETTER.get(l);
    if (!list) return false;
    for (const [word, kind, hash] of list) {
      if (BARE.has(kind)) {
        if (!this.keyword(word, p)) continue;
        this.emit(kind, p, p + word.length);
        return true;
      }
      if (!this.literal(word, p)) continue;
      const after = this.space(p + word.length);
      if (after === -1) continue;
      const e = this.values(after, hash);
      if (e === after) continue;
      this.emit(kind, p, e);
      return true;
    }
    return false;
  }
  /** `weekday\s+<day>\b` and `weekend\s+(friday|saturday)\b`. */
  week() {
    const { p } = this;
    const weekday = this.literal("weekday", p);
    if (!weekday && !this.literal("weekend", p)) return false;
    const j = this.spaces(p + 7);
    if (j === p + 7) return false;
    for (const [day, kind] of weekday ? WEEKDAYS2 : WEEKENDS) {
      if (!this.keyword(day, j)) continue;
      this.emit(kind, p, j + day.length);
      return true;
    }
    return false;
  }
  /** `\d\d\d\d-\d\d-\d\d\b`. */
  date() {
    const { text, p } = this;
    for (let k = 0; k < 10; k++) {
      const c = text.charCodeAt(p + k);
      if (k === 4 || k === 7 ? c !== DASH : !isDigit(c)) return false;
    }
    if (isAsciiWord(text.charCodeAt(p + 10))) return false;
    this.emit(T.Date, p, p + 10);
    return true;
  }
  /** `title\s[^\n]+` and `section\s[^\n]+`. */
  line(word, kind) {
    if (!this.literal(word, this.p)) return false;
    const after = this.space(this.p + word.length);
    if (after === -1) return false;
    const e = this.lineEnd(after);
    if (e === after) return false;
    this.emit(kind, this.p, e);
    return true;
  }
  /** `accDescription\s[^#\n;]+`. */
  accDescription() {
    const { p } = this;
    if (!this.literal("accdescription", p)) return false;
    const after = this.space(p + 14);
    if (after === -1) return false;
    const e = this.values(after, false);
    if (e === after) return false;
    this.emit(T.AccDescription, p, e);
    return true;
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
  /** `(?!\n|;|#)*[^\n]*`: the lookahead is optional, so `[^\n]*` (title or one-line description). */
  accValue() {
    const kind = this.state === S.acc_title ? T.AccTitleValue : T.AccDescrValue;
    this.popState();
    this.emit(kind, this.p, this.lineEnd(this.p));
  }
  /** `[\}]` and `[^\}]*`. */
  accDescrMultiline(c) {
    const { p } = this;
    if (c === RBRACE) {
      this.popState();
      this.emit(T.AccDescrMultilineEnd, p, p + 1);
      return;
    }
    this.emit(T.AccDescrMultilineValue, p, this.until("}", p));
  }
  /** `[\s\n]` (one character) and `[^\s\n]*`. */
  click(c) {
    const { p } = this;
    if (isSpace(c)) {
      this.popState();
      this.emit(T.ClickEnd, p, this.charEnd(p));
      return;
    }
    let e = p + 1;
    while (e < this.n && !isSpace(this.text.charCodeAt(e))) e++;
    this.emit(T.ClickId, p, e);
  }
  /** `["]` and `[^"]*`. */
  href(c) {
    const { p } = this;
    if (c === DQUOTE) {
      this.popState();
      this.emit(T.HrefEnd, p, p + 1);
      return;
    }
    this.emit(T.Href, p, this.until('"', p));
  }
  /** `\([\s]*\)`, `\(` and `[^(]*`. */
  callbackName(c) {
    const { p } = this;
    if (c === LPAREN) {
      const j = this.spaces(p + 1);
      this.popState();
      if (this.text.charCodeAt(j) === RPAREN) {
        this.emit(T.CallbackEmptyArgs, p, j + 1);
        return;
      }
      this.pushState(S.callbackargs);
      this.emit(T.CallbackArgsOpen, p, p + 1);
      return;
    }
    this.emit(T.CallbackName, p, this.until("(", p));
  }
  /** `\)` and `[^)]*`. */
  callbackArgs(c) {
    const { p } = this;
    if (c === RPAREN) {
      this.popState();
      this.emit(T.CallbackArgsClose, p, p + 1);
      return;
    }
    this.emit(T.CallbackArgs, p, this.until(")", p));
  }
};

// diagram-gantt/src/parser/limits.ts
function checkNodes(st, count, cap, range) {
  checkLimit(st.diagnostics, "maxNodes", count, cap, "sections and tasks", range);
}

// diagram-gantt/src/parser/task-ids.ts
function isAutoId(name, count) {
  const m = /^task([1-9]\d*)$/.exec(name);
  return m !== null && Number(m[1]) <= count;
}
function refsIn(field, at, re, out) {
  const m = field === void 0 ? null : re.exec(field);
  if (!m || at === void 0) return;
  const ids = m[1] ?? "";
  let p = at + m[0].length - ids.length;
  for (const name of ids.split(" ")) {
    if (name !== "") out.push({ name, start: p, role: "ref" });
    p += name.length + 1;
  }
}
var TaskIds = class {
  mentions = [];
  /** Names some mention of which is not where the source has it (a removed span cut it). */
  unmapped = /* @__PURE__ */ new Set();
  add(base, found) {
    if (base === void 0) for (const m of found) this.unmapped.add(m.name);
    else for (const m of found) this.mentions.push({ ...m, start: base + m.start });
  }
  /**
   * A task's data: `fields` (after the tags, trimmed) start at `at` in the data, which starts
   * at source offset `base` (undefined when the data is not written as v12 read it).
   */
  task(base, fields, at) {
    if (fields.length > 3) return;
    const found = [];
    const many = fields.length === 3;
    const id = fields[0] ?? "";
    if (many && id !== "") found.push({ name: id, start: at[0] ?? 0, role: "def" });
    let start = -1;
    if (many) start = 1;
    else if (fields.length === 2) start = 0;
    const end = many ? 2 : fields.length - 1;
    refsIn(fields[start], at[start], RE_AFTER, found);
    refsIn(fields[end], at[end], RE_UNTIL, found);
    this.add(base, found);
  }
  /** The ids of a `click`, written at source offset `base` (as for {@link task}). */
  click(base, ids) {
    const found = [];
    let p = 0;
    for (const name of ids) {
      if (name !== "") found.push({ name, start: p, role: "ref", click: true });
      p += name.length + 1;
    }
    this.add(base, found);
  }
  /**
   * Record the symbols (kind `task`) in source order. v12 looks an id up last-wins (`taskDb`),
   * so the last task written with an id is its definition and earlier ones mention it. A name
   * v12 also gives a task without an id (`task<n>`, of the first `autoIds` tasks) is no symbol:
   * that task could not be renamed with its mentions. Nor is a name a removed span cuts, nor
   * {@link NEVER_STORED}, nor a click's id that no task written before the click has.
   */
  record(st, autoIds) {
    const last = /* @__PURE__ */ new Map();
    for (const m of this.mentions) if (m.role === "def") last.set(m.name, m);
    const written = /* @__PURE__ */ new Set();
    for (const m of this.mentions) {
      if (m.role === "def") written.add(m.name);
      if (this.unmapped.has(m.name) || isAutoId(m.name, autoIds) || m.name === NEVER_STORED) {
        continue;
      }
      if (m.click && !written.has(m.name)) continue;
      const role = m.role === "def" && last.get(m.name) !== m ? "ref" : m.role;
      st.symbol(m.name, "task", { start: m.start, end: m.start + m.name.length }, role);
    }
  }
};

// diagram-gantt/src/parser/parser.ts
var SKIPPED = kindSet(Kind.Comment, Kind.Directive, Kind.Space);
var LINE_END = kindSet(Kind.Newline, T.Eof, Kind.EOF);
var CONTINUES = kindSet(
  T.AccTitleValue,
  T.AccDescrValue,
  T.AccDescrMultilineValue,
  T.AccDescrMultilineEnd,
  T.ClickId,
  T.ClickEnd,
  T.Href,
  T.HrefEnd,
  T.CallbackName,
  T.CallbackEmptyArgs,
  T.CallbackArgsOpen,
  T.CallbackArgs,
  T.CallbackArgsClose,
  Kind.Error
);
var VALUE_SETTINGS = {
  [T.DateFormat]: ["dateFormat", 11],
  [T.AxisFormat]: ["axisFormat", 11],
  [T.TickInterval]: ["tickInterval", 13],
  [T.Includes]: ["includes", 9],
  [T.Excludes]: ["excludes", 9],
  [T.TodayMarker]: ["todayMarker", 12]
};
var WEEKDAY = {
  [T.WeekdayMonday]: "monday",
  [T.WeekdayTuesday]: "tuesday",
  [T.WeekdayWednesday]: "wednesday",
  [T.WeekdayThursday]: "thursday",
  [T.WeekdayFriday]: "friday",
  [T.WeekdaySaturday]: "saturday",
  [T.WeekdaySunday]: "sunday"
};
var WEEKEND = {
  [T.WeekendFriday]: "friday",
  [T.WeekendSaturday]: "saturday"
};
var STATEMENT_KINDS = [
  T.TaskText,
  T.Section,
  T.Title,
  T.DateFormat,
  T.AxisFormat,
  T.TickInterval,
  T.Includes,
  T.Excludes,
  T.TodayMarker,
  T.InclusiveEndDates,
  T.TopAxis,
  T.WeekdayMonday,
  T.WeekdayTuesday,
  T.WeekdayWednesday,
  T.WeekdayThursday,
  T.WeekdayFriday,
  T.WeekdaySaturday,
  T.WeekdaySunday,
  T.WeekendFriday,
  T.WeekendSaturday,
  T.ClickKeyword,
  T.AccTitle,
  T.AccDescr,
  T.AccDescrMultiline
];
var HEADER_KINDS = [T.Gantt];
var TASK_DATA_KINDS = [T.TaskData];
var CLICK_ID_KINDS = [T.ClickId];
var CLICK_ACTION_KINDS = [T.HrefKeyword, T.CallKeyword];
var HREF_KINDS = [T.HrefKeyword];
var CALL_KINDS = [T.CallKeyword];
var CALLBACK_NAME_KINDS = [T.CallbackName];
var PROBE_FOLLOWS = kindSet(
  T.Colon,
  T.ClickEnd,
  T.HrefEnd,
  T.CallbackEmptyArgs,
  T.CallbackArgsOpen,
  T.CallbackArgsClose,
  T.AccDescrMultilineEnd,
  Kind.Error
);
var TAGS = ["active", "done", "crit", "milestone", "vert"];
var TAG_PATTERNS = TAGS.map((t) => new RegExp(`^\\s*${t}\\s*$`));
var TITLE_PREFIX = "title ".length;
var SECTION_PREFIX = "section ".length;
var HEADER = ["`gantt`"];
var STATEMENT = [
  "a task such as `Design :a1, 2024-01-01, 3d`",
  "a section such as `section Planning`",
  "a setting such as `dateFormat YYYY-MM-DD`",
  "a statement such as `title` or `click`"
];
var TASK_DATA = ["task data such as `:3d` or `:a1, 2024-01-01, 3d`"];
var CLICK_ACTION = ['a link such as `href "https://\u2026"`', "a callback such as `call show()`"];
var CLICK_IDS = ["task ids such as `a1,a2`"];
var LINK = ["a link between the quotes"];
var FUNCTION = ["a function name"];
var BARE_KEYWORDS = {
  section: ["a section name", "section <name>"],
  title: ["a title", "title <text>"],
  dateformat: ["a date format such as `YYYY-MM-DD`", "dateFormat <format>"],
  axisformat: ["an axis format such as `%Y-%m-%d`", "axisFormat <format>"],
  tickinterval: ["a tick interval such as `1week`", "tickInterval <interval>"],
  includes: ["days such as `weekends` or `2024-01-01`", "includes <days>"],
  excludes: ["days such as `weekends` or `2024-01-01`", "excludes <days>"],
  todaymarker: ["`off` or a style", "todayMarker <style>"],
  weekday: ["a day such as `monday`", "weekday <day>"],
  weekend: ["`friday` or `saturday`", "weekend <day>"]
};
var HEADER_HINT = "a gantt chart starts with `gantt`";
var TASK_HINT = "a task is its text, `:` and its data, e.g. `Design :a1, 2024-01-01, 3d`";
var DATA_HINT = "task data comes after the task text, e.g. `Design :3d`";
var DATE_HINT = "a task text cannot start with a date such as `2024-01-01`";
var ACC_DESCRIPTION_HINT = "write an accessible description as `accDescr: <text>`";
var DIRECTIVE_HINT = "a directive is written `%%{init: {\u2026}}%%`";
var CLICK_HINT = 'write `click <ids> href "<url>"` or `click <ids> call <function>()`';
var LINK_HINT = 'a link is written `href "<url>"` after `click <ids>`';
var CALL_HINT = "a callback is written `call <function>()` after `click <ids>`";
function parseGantt(src, options = {}) {
  return new GanttParser(src, options).parse();
}
var GanttParser = class {
  constructor(src, options) {
    this.src = src;
    this.options = options;
    const pre = this.pre = options.preprocessed ?? preprocess(src);
    if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
    this.view = sourceView(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    if (options.probe === void 0) {
      this.stream = lex(src, pre.bodyStart, this.view);
      this.t = significantTokens(this.stream, SKIPPED);
      return;
    }
    const probe = this.probe = new Probe(src, options.probe, PROBE_FOLLOWS);
    if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
    this.stream = lex(src, pre.bodyStart, this.view, probe);
    probe.trivia(this.stream);
    this.t = significantTokens(this.stream, SKIPPED);
    this.target = probe.targetIn(this.t);
  }
  pre;
  view;
  st = new ParseState();
  /** The significant tokens (trivia left out), and the read position in them. */
  t;
  i = 0;
  stream;
  /** Probe mode only (R-LANG-7), and the index in {@link t} of the probed token. */
  probe;
  target = -1;
  children = [];
  sections = [];
  tasks = [];
  clicks = [];
  draft = {
    accTitle: "",
    accDescr: "",
    dateFormat: "",
    axisFormat: "",
    todayMarker: "",
    includes: [],
    excludes: [],
    seen: { includes: /* @__PURE__ */ new Set(), excludes: /* @__PURE__ */ new Set() },
    inclusiveEndDates: false,
    topAxis: false,
    weekend: "saturday"
  };
  /** v12 `taskCnt`: the tasks given an id `task<n>`. */
  autoIds = 0;
  /** Task-id symbols, recorded at the end. */
  idSymbols = new TaskIds();
  /** Tasks per id, for `t:<id>@n`. */
  taskIds = /* @__PURE__ */ new Map();
  /** An error at the end of the text was reported (the text ends inside a value). */
  endReported = false;
  /** A header was read; a missing one was reported once, so a later one is the header. */
  headerSeen = false;
  /** jison's `EOF` token was read (the text did not end inside a value). */
  eofSeen = false;
  /** The open section's statement span: the statements after it nest in it (folding, D259). */
  openSection;
  /** The first token of the statement being read. */
  statementStart = 0;
  parse() {
    this.header();
    this.document();
    this.closeSection(this.src.length);
    this.idSymbols.record(this.st, this.autoIds);
    const { st, pre, src, draft } = this;
    const model = {
      source: src,
      accTitle: draft.accTitle,
      accDescr: draft.accDescr,
      dateFormat: draft.dateFormat,
      axisFormat: draft.axisFormat,
      todayMarker: draft.todayMarker,
      includes: draft.includes,
      excludes: draft.excludes,
      inclusiveEndDates: draft.inclusiveEndDates,
      topAxis: draft.topAxis,
      weekend: draft.weekend,
      sections: this.sections,
      tasks: this.tasks,
      clicks: this.clicks,
      warnings: st.diagnostics.list.filter((d) => d.severity === "warning")
    };
    if (draft.tickInterval !== void 0) model.tickInterval = draft.tickInterval;
    if (draft.weekday !== void 0) model.weekday = draft.weekday;
    const title = draft.title ?? (pre.frontMatter?.title || void 0);
    if (title !== void 0) model.title = title;
    if (draft.titleAst !== void 0) model.titleAst = draft.titleAst;
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: pre.bodyStart, end: src.length },
      children: this.children
    };
    return st.result(model, ast, this.stream, this.options, this.probe);
  }
  // ---- tokens -------------------------------------------------------------------------
  kind(j = this.i) {
    return this.t.kind[j] ?? Kind.EOF;
  }
  /** Move to the next token (stays on the last). Returns the index moved from. */
  next() {
    const j = this.i;
    if (j < this.t.length - 1) this.i++;
    return j;
  }
  /** A token's text as v12's parser read it (removed spans cut, entities decoded). */
  raw(j = this.i) {
    return cook(this.src, this.t.start[j] ?? 0, this.t.end[j] ?? 0, this.view);
  }
  range(j = this.i) {
    return { start: this.t.start[j] ?? 0, end: this.t.end[j] ?? 0 };
  }
  span(from, to) {
    return { start: this.t.start[from] ?? 0, end: this.t.end[to] ?? 0 };
  }
  /** The parser tests the current token for `kinds`: recorded when it is the probed one. */
  tested(kinds) {
    if (this.probe && this.i === this.target) this.probe.tested(kinds, this.t.start[this.i] ?? 0);
  }
  add(node, kind) {
    this.st.statement(kind, node.range);
    this.children.push(node);
  }
  statementId() {
    return this.st.ids.statement("st");
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names the current token. */
  found() {
    const k = this.kind();
    if (k === Kind.EOF || k === Kind.Newline) return foundText(k, "");
    const raw = this.raw();
    return k === T.Eof || raw.trim() === "" ? "the end of the text" : foundText(k, raw);
  }
  /** Report what was found where `names` were expected, then stop the statement. */
  fail(names, hint, at = this.range()) {
    this.st.diagnostics.unexpected("UNEXPECTED", at, names, this.found(), void 0, hint);
    if (this.kind() === Kind.EOF || at.start >= this.src.length) this.endReported = true;
    throw STOP;
  }
  /** Tokens `a` to `b` without the blanks and line breaks after them (never empty). */
  trimmedRange(a, b = a) {
    const range = this.span(a, b);
    while (range.end > range.start + 1 && /\s/.test(this.src.charAt(range.end - 1))) range.end--;
    return range;
  }
  /** The empty range after token `j`'s text and blanks on its first line. */
  lineEndIn(j) {
    let p = this.t.start[j] ?? 0;
    const end = this.t.end[j] ?? p;
    while (p < end && !this.breaksIn(p, p + 1)) p++;
    return { start: p, end: p };
  }
  /** Whether the source has a line break in `[from, to)`. */
  breaksIn(from, to) {
    for (let p = from; p < to; p++) {
      const ch = this.src.charCodeAt(p);
      if (ch === LF || ch === CR) return true;
    }
    return false;
  }
  /** Whether the token at `j` starts a line: a line break lies between `from` and it. */
  startsLine(from, j) {
    return CONTINUES[this.kind(j)] !== 1 && this.breaksIn(from, this.t.start[j] ?? 0);
  }
  /**
   * Skip to the next statement after an error (R-PARSE-4): a line break, jison's `EOF`, the end,
   * or a token on a later line (jison's `\s+` takes the line breaks after blanks, and a `click`
   * takes the line break after its ids). A failing token on a later line than its statement's
   * first token starts the next statement itself; the values of a start condition never do.
   */
  recover() {
    const first = this.statementStart;
    if (this.i > first && this.startsLine(this.t.start[first] ?? 0, this.i)) return;
    const end = skipTo(this.t, this.i, LINE_END);
    if (end === this.i) return;
    let k = this.i + 1;
    while (k < end && !this.startsLine(this.t.start[k - 1] ?? 0, k)) k++;
    this.i = Math.min(k, this.t.length - 1);
  }
  /** Run one statement rule; on failure, skip to the next statement. */
  statement(rule) {
    this.statementStart = this.i;
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.probe?.freeze();
      this.recover();
    }
  }
  // ---- grammar ------------------------------------------------------------------------
  /** `gantt`. Without it the rest is still read. */
  header() {
    this.statement(() => {
      this.tested(HEADER_KINDS);
      if (this.kind() !== T.Gantt) this.fail(HEADER, HEADER_HINT);
      this.takeHeader();
    });
  }
  takeHeader() {
    this.headerSeen = true;
    const j = this.next();
    this.add({ id: this.statementId(), type: "Header", range: this.range(j) }, "header");
  }
  /** `document EOF`: lines up to jison's `EOF` token. */
  document() {
    for (; ; ) {
      const k = this.kind();
      this.tested(this.headerSeen ? STATEMENT_KINDS : HEADER_KINDS);
      if (k === Kind.EOF) break;
      if (k === T.Eof) {
        this.eofSeen = true;
        this.next();
        continue;
      }
      if (k === Kind.Newline) {
        this.next();
        continue;
      }
      this.statement(() => this.line());
    }
    if (!this.eofSeen && !this.endReported) this.endsInValue();
  }
  /** jison `statement`. */
  line() {
    const k = this.kind();
    const setting = VALUE_SETTINGS[k];
    if (setting) this.valueSetting(setting[0], setting[1]);
    else if (k === T.TaskText) this.task();
    else if (k === T.Section) this.section();
    else if (k === T.ClickKeyword) this.click();
    else if (k === T.Title) this.titleStatement();
    else if (k === T.AccTitle || k === T.AccDescr) this.accStatement(k);
    else if (k === T.AccDescrMultiline) this.multilineDescription();
    else if (k === T.InclusiveEndDates || k === T.TopAxis) this.flagSetting(k);
    else if (WEEKDAY[k] !== void 0 || WEEKEND[k] !== void 0) this.weekSetting(k);
    else if (k === T.Gantt) {
      if (!this.headerSeen) this.takeHeader();
      else this.fail(STATEMENT, "`gantt` starts the chart and comes only once");
    } else if (k === T.OpenDirective) this.openDirective();
    else if (CONTINUES[k] === 1) {
      this.next();
    } else this.fail(STATEMENT, this.hintFor(k));
  }
  hintFor(k) {
    if (k === T.TaskData || k === T.Colon) return DATA_HINT;
    if (k === T.Date) return DATE_HINT;
    if (k === T.AccDescription) return ACC_DESCRIPTION_HINT;
    if (k === T.HrefKeyword) return LINK_HINT;
    if (k === T.CallKeyword) return CALL_HINT;
    return void 0;
  }
  /**
   * `%%{` where no directive starts: jison's first rule begins a start condition the grammar
   * never declares, and its lexer throws on the next token. Reported over `%%{` and the rest of
   * its line.
   */
  openDirective() {
    const j = this.next();
    let end = this.t.end[j] ?? 0;
    if (this.kind() === Kind.Error) end = Math.max(end, this.t.end[this.next()] ?? 0);
    this.st.diagnostics.error(
      "UNEXPECTED",
      `Unexpected \`%%{\`: ${DIRECTIVE_HINT}, and a comment \`%% \u2026\`.`,
      { start: this.t.start[j] ?? 0, end }
    );
    throw STOP;
  }
  /** `dateFormat`, `axisFormat`, `tickInterval`, `includes`, `excludes`, `todayMarker`. */
  valueSetting(setting, prefix) {
    const j = this.next();
    const value = this.raw(j).slice(prefix);
    const d = this.draft;
    if (setting === "dateFormat") d.dateFormat = value;
    else if (setting === "axisFormat") d.axisFormat = value;
    else if (setting === "tickInterval") d.tickInterval = value;
    else if (setting === "todayMarker") d.todayMarker = value;
    else if (setting === "includes") mergeTokens(d.includes, d.seen.includes, value);
    else mergeTokens(d.excludes, d.seen.excludes, value);
    this.add(
      { id: this.statementId(), type: "Setting", range: this.range(j), setting, value },
      setting
    );
  }
  /** `inclusiveEndDates`; `topAxis` (D273: v12's grammar called a DB function it lacked). */
  flagSetting(k) {
    const j = this.next();
    const setting = k === T.TopAxis ? "topAxis" : "inclusiveEndDates";
    if (setting === "topAxis") this.draft.topAxis = true;
    else this.draft.inclusiveEndDates = true;
    this.add(
      { id: this.statementId(), type: "Setting", range: this.range(j), setting, value: "" },
      setting
    );
  }
  /** `weekday <day>`, `weekend friday|saturday`. */
  weekSetting(k) {
    const j = this.next();
    const day = WEEKDAY[k];
    const setting = day ? "weekday" : "weekend";
    const value = day ?? WEEKEND[k] ?? "saturday";
    if (day) this.draft.weekday = day;
    else this.draft.weekend = value;
    this.add(
      { id: this.statementId(), type: "Setting", range: this.range(j), setting, value },
      setting
    );
  }
  /** `title`: v12 `setDiagramTitle($1.substr(6))`; the last one wins. */
  titleStatement() {
    const j = this.next();
    const node = {
      id: this.statementId(),
      type: "Title",
      range: this.range(j),
      text: this.raw(j).slice(TITLE_PREFIX)
    };
    this.draft.title = node.text;
    this.draft.titleAst = node.id;
    this.add(node, "title");
  }
  /** `acc_title acc_title_value` or `acc_descr acc_descr_value`, trimmed. */
  accStatement(k) {
    const first = this.next();
    const value = this.next();
    if (this.kind() === Kind.EOF) {
      this.emptyValueAtEnd(k, first);
      throw STOP;
    }
    const title = k === T.AccTitle;
    const text = description(this.raw(value).trim(), title);
    if (title) this.draft.accTitle = text;
    else this.draft.accDescr = text;
    this.add(
      {
        id: this.statementId(),
        type: title ? "AccTitle" : "AccDescr",
        range: this.span(first, value),
        text
      },
      title ? "accTitle" : "accDescr"
    );
  }
  /**
   * `accDescr { … }`: the text up to `}`, trimmed. `accDescr {}` sets nothing (jison returned
   * no token at all), but is a statement of its own.
   */
  multilineDescription() {
    const open = this.next();
    let text;
    if (this.kind() === T.AccDescrMultilineValue) {
      const value = this.next();
      if (this.kind() !== T.AccDescrMultilineEnd) {
        this.unclosed("UNCLOSED_DESCRIPTION", "description", "accDescr {", "}", open);
      }
      text = description(this.raw(value).trim(), false);
    }
    const close = this.next();
    if (text !== void 0) this.draft.accDescr = text;
    this.add(
      { id: this.statementId(), type: "AccDescr", range: this.span(open, close), text: text ?? "" },
      "accDescr"
    );
  }
  /**
   * `section`: v12 `addSection($1.substr(8))`. Its statement span is a block holding every
   * statement up to the next section, so it folds to the line before it (D259; the AST stays
   * flat).
   */
  section() {
    const j = this.next();
    const text = this.raw(j).slice(SECTION_PREFIX);
    const range = this.range(j);
    this.closeSection(range.start, true);
    const ast = this.st.ids.subgraph(text.trim());
    this.sections.push({ ast, text });
    checkNodes(this.st, this.sections.length + this.tasks.length, this.options.maxNodes, range);
    this.children.push({ id: ast, type: "Section", range, text });
    this.openSection = this.st.beginStatement("section", range.start);
    this.openSection.range.end = range.end;
  }
  /**
   * End the open section's span at the start of the line holding `at`, the next `section` (it
   * folds to the line before the next; blank and comment lines included), or at `at`, the end
   * of the text; never before its own token.
   */
  closeSection(at, next = false) {
    const span = this.openSection;
    if (!span) return;
    this.openSection = void 0;
    let end = at;
    if (next) while (end > span.range.end && !this.breaksIn(end - 1, end)) end--;
    this.st.endStatement(span, Math.max(end, span.range.end));
  }
  /** `taskTxt taskData`: v12 `addTask($1, $2)`. */
  task() {
    const textAt = this.next();
    const k = this.kind();
    this.tested(TASK_DATA_KINDS);
    if (k !== T.TaskData) {
      const bare = k === T.Colon ? void 0 : BARE_KEYWORDS[this.raw(textAt).trim().toLowerCase()];
      if (bare) this.fail([bare[0]], `write it as \`${bare[1]}\``, this.lineEndIn(textAt));
      if (k === T.Colon) this.fail(TASK_DATA);
      this.fail(TASK_DATA, TASK_HINT, this.trimmedRange(textAt));
    }
    const dataAt = this.next();
    const text = this.raw(textAt);
    const data = this.raw(dataAt);
    const range = this.span(textAt, dataAt);
    const node = { id: "", type: "Task", range, text, data };
    const parsed = splitData(data);
    if (!parsed) {
      node.id = this.statementId();
      this.st.diagnostics.error(
        "GANTT_TASK_NO_DATA",
        "A task needs a start, an end or a duration after its tags, e.g. `Design :done, 2024-01-01, 3d`.",
        this.range(dataAt)
      );
      this.add(node, "task");
      return;
    }
    const { tags, fields } = parsed;
    const many = fields.length >= 3;
    this.idSymbols.task(this.mappedAt(dataAt, data), fields, parsed.at);
    const tooMany = fields.length > 3;
    let id = "";
    if (!many) id = `task${++this.autoIds}`;
    else if (!tooMany) id = fields[0] ?? "";
    const prev = this.tasks[this.tasks.length - 1];
    const section = this.sections.length - 1;
    let ast;
    if (tooMany) ast = this.statementId();
    else {
      const n = (this.taskIds.get(id) ?? 0) + 1;
      this.taskIds.set(id, n);
      ast = n === 1 ? `t:${esc(id)}` : `t:${esc(id)}@${n}`;
    }
    const task = {
      ast,
      id,
      text,
      tags,
      fields,
      end: fields[many ? 2 : fields.length - 1] ?? "",
      range,
      dataRange: this.range(dataAt)
    };
    if (section >= 0) task.section = section;
    if (fields.length > 1) task.start = fields[many ? 1 : 0] ?? "";
    if (prev && prev.fields.length <= 3) task.prevId = prev.id;
    this.tasks.push(task);
    checkNodes(this.st, this.sections.length + this.tasks.length, this.options.maxNodes, range);
    node.id = ast;
    if (!tooMany) node.task = id;
    this.add(node, "task");
  }
  /**
   * `clickStatement`: `click <ids>`, then `call <fn>[(<args>)]` and/or `href "<url>"`, either
   * first. v12 called `setClickEvent` before `setLink` whatever the order.
   */
  click() {
    const first = this.next();
    this.tested(CLICK_ID_KINDS);
    if (this.kind() !== T.ClickId || this.t.end[this.i] === this.t.start[this.i]) {
      this.fail(CLICK_IDS, CLICK_HINT);
    }
    const idsAt = this.next();
    const ids = this.raw(idsAt).split(",");
    this.idSymbols.click(this.mappedAt(idsAt, ids.join(",")), ids);
    if (this.kind() === T.ClickEnd) this.next();
    let href;
    let call;
    let last;
    const k = this.kind();
    this.tested(CLICK_ACTION_KINDS);
    if (k === T.CallKeyword) {
      [call, last] = this.callback();
      this.tested(HREF_KINDS);
      if (this.kind() === T.HrefKeyword) [href, last] = this.link();
    } else if (k === T.HrefKeyword) {
      [href, last] = this.link();
      this.tested(CALL_KINDS);
      if (this.kind() === T.CallKeyword) [call, last] = this.callback();
    } else {
      const wrapped = this.breaksIn(this.t.start[first] ?? 0, this.t.end[first] ?? 0);
      const at = wrapped ? this.lineEndIn(first) : this.trimmedRange(first, idsAt);
      this.fail(CLICK_ACTION, CLICK_HINT, at);
    }
    const ast = this.st.ids.statement("click");
    const range = this.span(first, last);
    const click = { ast, ids, range };
    if (href !== void 0) click.href = href;
    if (call) click.call = call;
    this.clicks.push(click);
    const node = { id: ast, type: "Click", range, ids };
    if (href !== void 0) node.href = href;
    if (call) {
      node.callback = { targets: ids, name: call.name };
      if (call.args !== void 0) node.callback.args = call.args;
    }
    this.add(node, "click");
  }
  /** Where token `j` starts in the source, if it is written as v12 read it, as `text`. */
  mappedAt(j, text) {
    const start = this.t.start[j] ?? 0;
    return this.src.slice(start, this.t.end[j] ?? 0) === text ? start : void 0;
  }
  /** `call <name>(<args>)`, `call <name>()`. Returns the call and its last token. */
  callback() {
    const keyword = this.next();
    this.tested(CALLBACK_NAME_KINDS);
    if (this.kind() !== T.CallbackName) this.fail(FUNCTION, CALL_HINT);
    const nameAt = this.next();
    const name = this.raw(nameAt);
    const k = this.kind();
    if (k === T.CallbackEmptyArgs) return [{ name }, this.next()];
    if (k !== T.CallbackArgsOpen) {
      this.endReported = true;
      this.st.diagnostics.error(
        "UNCLOSED_CALLBACK",
        "The `call` has no `(` after its function name. Write it as `call <function>()`.",
        this.firstLine(keyword, nameAt)
      );
      throw STOP;
    }
    const open = this.next();
    const argsAt = this.next();
    if (this.kind() !== T.CallbackArgsClose) {
      this.unclosed("UNCLOSED_CALLBACK_ARGS", "callback arguments", "(", ")", open);
    }
    return [{ name, args: this.raw(argsAt) }, this.next()];
  }
  /** `href "<url>"`. Returns the link and its last token. */
  link() {
    const open = this.next();
    if (this.kind() !== T.Href) this.fail(LINK, LINK_HINT);
    const url = this.raw(this.next());
    if (this.kind() !== T.HrefEnd) this.unclosed("UNCLOSED_STRING", "link", 'href "', '"', open);
    return [url, this.next()];
  }
  /** The source range from token `a` to the end of the first line of token `b`. */
  firstLine(a, b) {
    const start = this.t.start[a] ?? 0;
    let end = this.t.start[b] ?? start;
    const stop = this.t.end[b] ?? end;
    while (end < stop && !this.breaksIn(end, end + 1)) end++;
    return { start, end: Math.max(end, this.t.end[a] ?? start) };
  }
  /** A value that runs to the end of the text: its opener at token `open` is never closed. */
  unclosed(code, what, opener, closer, open) {
    this.endReported = true;
    this.st.diagnostics.error(
      code,
      `Unclosed ${what}: the \`${opener}\` has no closing \`${closer}\`. Add \`${closer}\` after it.`,
      this.range(open)
    );
    throw STOP;
  }
  /**
   * The text ended inside a value, so jison's lexer returned no `EOF`, and no statement reported
   * it (recovery skipped the value): report it at its opener.
   */
  endsInValue() {
    for (let j = this.t.length - 1; j >= 0; j--) {
      const k = this.kind(j);
      if (k === T.AccDescrMultiline)
        return this.reportUnclosed("UNCLOSED_DESCRIPTION", "description", "accDescr {", "}", j);
      if (k === T.HrefKeyword)
        return this.reportUnclosed("UNCLOSED_STRING", "link", 'href "', '"', j);
      if (k === T.CallbackArgsOpen)
        return this.reportUnclosed("UNCLOSED_CALLBACK_ARGS", "callback arguments", "(", ")", j);
      if (k === T.AccTitle || k === T.AccDescr) return this.emptyValueAtEnd(k, j);
      if (k === T.CallKeyword || k === T.ClickKeyword) {
        this.endReported = true;
        this.st.diagnostics.error(
          "UNEXPECTED",
          `The \`${k === T.CallKeyword ? "call" : "click"}\` runs to the end of the text; ${k === T.CallKeyword ? CALL_HINT : CLICK_HINT}.`,
          // Where what it needs belongs.
          this.lineEndIn(j)
        );
        return;
      }
    }
  }
  reportUnclosed(code, what, opener, closer, j) {
    try {
      this.unclosed(code, what, opener, closer, j);
    } catch (error) {
      if (error !== STOP) throw error;
    }
  }
  /**
   * `accTitle:` or `accDescr:` with nothing after it at the very end. Reported where the text
   * belongs: after the keyword and the blanks on its line.
   */
  emptyValueAtEnd(k, keyword) {
    this.endReported = true;
    const word = k === T.AccTitle ? "accTitle" : "accDescr";
    const at = this.lineEndIn(keyword);
    const hint = `write it as \`${word}: <text>\``;
    this.st.diagnostics.unexpected(
      "UNEXPECTED",
      at,
      ["text"],
      "the end of the text",
      void 0,
      hint
    );
  }
};
function description(text, title) {
  return title ? text : text.replace(/\n\s+/g, "\n");
}
function mergeTokens(list, seen, text) {
  for (const t of text.toLowerCase().split(/[\s,]+/)) {
    if (t === "" || seen.has(t)) continue;
    seen.add(t);
    list.push(t);
  }
}
function splitData(data) {
  const colon = data.startsWith(":") ? 1 : 0;
  const parts = data.slice(colon).split(",");
  const tags = [];
  let k = 0;
  for (let found = true; found; ) {
    found = false;
    for (let t = 0; t < TAGS.length; t++) {
      const part = parts[k];
      if (part === void 0) return void 0;
      if (!TAG_PATTERNS[t].test(part)) continue;
      const tag = TAGS[t];
      if (!tags.includes(tag)) tags.push(tag);
      k++;
      found = true;
    }
  }
  if (k >= parts.length) return void 0;
  const fields = [];
  const at = [];
  let p = colon;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i] ?? "";
    if (i >= k) {
      const field = part.trim();
      fields.push(field);
      at.push(p + (field === "" ? 0 : part.indexOf(field)));
    }
    p += part.length + 1;
  }
  return { tags, fields, at };
}
var esc = /* @__PURE__ */ idEscaper();

// diagram-gantt/src/parser/detect.ts
function detectGantt(src, pre = preprocess(src)) {
  return src.startsWith("gantt", diagramStart(src, pre));
}

// diagram-gantt/src/render/render.ts
var M = GANTT_METRICS;
function renderGantt(model, layout, ctx, w) {
  const scene = { w, model, layout, ctx, paint: paints(ctx.theme, layout) };
  openRoot(scene);
  drawExcludes(scene);
  drawAxis(scene, layout.bottomAxis);
  if (layout.topAxis) drawAxis(scene, layout.topAxis);
  drawBands(scene);
  drawTasks(scene);
  drawSections(scene);
  drawToday(scene);
  drawTitle(scene);
  w.close();
}
function openRoot({ w, layout, ctx, model }) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  const fontSize = theme2.length("fontSize");
  openSvgRoot(w, ctx, {
    name: "gantt",
    viewBox: layout.bounds,
    maxWidth: config.gantt?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": font,
      "font-size": fontSize
    }
  });
}
function drawText(w, p, attrs) {
  const t = p.text;
  if (t.lines.length === 0) return;
  const runs = t.lines.length === 1 ? t.lines[0] : void 0;
  const run = runs?.length === 1 ? runs[0] : void 0;
  if (run && run.kind !== "box" && !run.attrs && !run.underline && !run.strike) {
    w.open("text", {
      ...attrs,
      x: p.x,
      y: p.y,
      "text-anchor": p.anchor,
      "font-weight": run.bold ? "bold" : void 0,
      "font-style": run.italic ? "italic" : void 0
    });
    w.text(run.text);
    w.close();
    return;
  }
  const shift = { start: t.width / 2, middle: 0, end: -t.width / 2 }[p.anchor];
  const box = p.anchor === "middle" ? t : { ...t, left: true };
  w.label(box, p.x + shift, p.y - t.baseline + t.height / 2, attrs);
}
function drawExcludes({ w, layout, paint }) {
  if (layout.excludes.length === 0) return;
  w.open("g");
  for (const r of layout.excludes)
    w.leaf("rect", { class: "exclude-range", ...r, fill: paint.exclude });
  w.close();
}
function drawAxis({ w, paint }, axis) {
  if (axis.ticks.length === 0) return;
  w.open("g", { class: "grid" });
  for (const t of axis.ticks) {
    w.open("g", { class: "tick", opacity: M.tickOpacity });
    w.leaf("line", { x1: t.x, y1: axis.y1, x2: t.x, y2: axis.y2, stroke: paint.grid });
    w.open("text", {
      x: t.x,
      y: axis.labelY,
      fill: paint.tickText,
      "font-size": M.tickFontSize,
      "text-anchor": "middle"
    });
    w.text(t.label);
    w.close();
    w.close();
  }
  w.close();
}
function drawBands({ w, layout, paint }) {
  if (layout.bands.length === 0) return;
  w.open("g");
  layout.bands.forEach(
    (b, i) => w.leaf("rect", {
      class: `section section${b.slot}`,
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
      fill: paint.bands[i],
      stroke: "none",
      opacity: M.bandOpacity
    })
  );
  w.close();
}
function linksOf({ layout, ctx }) {
  const urls = /* @__PURE__ */ new Map();
  const out = /* @__PURE__ */ new Map();
  const options = {
    securityLevel: ctx.securityLevel ?? "strict",
    linkSchemes: ctx.linkSchemes,
    warn: ctx.warn.bind(ctx)
  };
  layout.bars.forEach((b, i) => {
    if (b.href === void 0) return;
    if (!urls.has(b.href)) urls.set(b.href, checkUrl(b.href, options));
    const url = urls.get(b.href);
    if (url !== void 0) out.set(i, url);
  });
  return out;
}
var classes = (...names) => names.filter(Boolean).join(" ");
function barClass(b) {
  return classes(
    "task",
    // v12 prefixed `milestone`, then `vert`: `task vert milestone task0`.
    b.kind === "vert" && "vert",
    b.milestone && "milestone",
    `${stateOf(b)}${b.slot}`,
    b.clickable && "clickable"
  );
}
function labelClass(b) {
  const n = b.slot;
  const side = { inside: "taskText", right: "taskTextOutsideRight", left: "taskTextOutsideLeft" }[b.label.side];
  const slotted = b.label.side === "inside" ? `taskText${n}` : `taskTextOutside${n}`;
  return classes(
    b.clickable && "clickable",
    side,
    slotted,
    b.active && (b.crit ? `activeCritText${n}` : `activeText${n}`),
    b.done && (b.crit ? `doneCritText${n}` : `doneText${n}`),
    !b.done && b.crit && `critText${n}`,
    b.milestone && "milestoneText",
    b.kind === "vert" && "vertText"
  );
}
function drawBar({ w, paint }, b, i) {
  const p = paint.bars[i];
  const o = b.pivot;
  w.leaf("rect", {
    class: barClass(b),
    cursor: b.clickable ? "pointer" : void 0,
    "data-id": b.id,
    "data-ast": b.ast,
    x: b.x,
    y: b.y,
    width: b.width,
    height: b.height,
    rx: b.radius,
    ry: b.radius,
    fill: p.fill,
    stroke: p.stroke,
    "stroke-width": p.stroke === void 0 ? void 0 : M.barStrokeWidth,
    // v12's CSS `rotate(45deg) scale(0.8)` about its `transform-origin`, in the element.
    transform: b.scale === void 0 || o === void 0 ? void 0 : transforms(
      rotate(M.milestoneRotation, o.x, o.y),
      translate(o.x, o.y),
      scale(b.scale),
      translate(-o.x, -o.y)
    )
  });
}
function drawLabel({ w, layout, paint }, b, i) {
  drawText(w, b.label, {
    class: labelClass(b),
    cursor: b.clickable ? "pointer" : void 0,
    "data-id": b.id,
    fill: paint.labels[i],
    "font-size": b.kind === "vert" ? M.vertFontSize : layout.fontSize
  });
}
function drawTasks(scene) {
  const { w, layout } = scene;
  if (layout.bars.length === 0) return;
  const links = linksOf(scene);
  w.open("g");
  layout.bars.forEach((b, i) => {
    if (!links.has(i)) drawBar(scene, b, i);
  });
  layout.bars.forEach((b, i) => {
    if (!links.has(i)) drawLabel(scene, b, i);
  });
  for (const [i, href] of links) {
    const b = layout.bars[i];
    w.open("a", { href });
    drawBar(scene, b, i);
    drawLabel(scene, b, i);
    w.close();
  }
  w.close();
}
function drawSection({ w, layout, paint }, s, i) {
  const t = s.text;
  if (t.lines.length === 0) return;
  const pitch = s.lineHeight;
  const box = {
    lines: t.lines,
    lineHeight: pitch,
    height: t.lines.length * pitch,
    baseline: pitch / 2 + t.baseline - t.lineHeight / 2,
    width: t.width,
    indents: t.indents,
    left: true
  };
  w.label(box, s.x + t.width / 2, s.y, {
    class: `sectionTitle sectionTitle${s.slot}`,
    "data-id": s.section,
    "data-ast": s.ast,
    fill: paint.sections[i],
    "font-size": layout.sectionFontSize
  });
}
function drawSections(scene) {
  const { w, layout, model } = scene;
  const titled = /* @__PURE__ */ new Set();
  for (const s of layout.sections) if (s.ast && s.text.lines.length > 0) titled.add(s.ast);
  const markers = model.sections.filter((s) => !titled.has(s.ast));
  if (titled.size === 0 && markers.length === 0) return;
  w.open("g");
  layout.sections.forEach((s, i) => drawSection(scene, s, i));
  for (const s of markers)
    w.leaf("g", { class: "sectionTitle", "data-id": s.text, "data-ast": s.ast });
  w.close();
}
function drawToday({ w, layout, ctx, paint }) {
  const t = layout.today;
  if (!t) return;
  const style = t.style === void 0 ? void 0 : checkStyle(t.style.split(","), ctx.warn);
  w.open("g", { class: "today" });
  w.leaf("line", {
    class: "today",
    x1: t.x,
    y1: t.y1,
    x2: t.x,
    y2: t.y2,
    fill: "none",
    stroke: paint.today,
    "stroke-width": M.todayStrokeWidth,
    ...style?.shape
  });
  w.close();
}
function drawTitle({ w, layout, paint }) {
  if (!layout.title) return;
  drawText(w, layout.title, {
    class: "titleText",
    fill: paint.title,
    "font-size": M.titleFontSize
  });
}

// diagram-gantt/src/labels.ts
function ganttLabels(model) {
  return [
    ...model.title === void 0 ? [] : [model.title],
    ...model.sections.map((s) => s.text),
    ...model.tasks.map((t) => t.text)
  ];
}

// diagram-gantt/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("sectionBkgColor gb0 color - altSectionBkgColor gb1 color - sectionBkgColor2 gb2 color - excludeBkgColor gxb color - gridColor ggc color - todayLineColor gtl color - vertLineColor gvl color - taskBkgColor gtb color - taskBorderColor gto color - activeTaskBkgColor gab color - activeTaskBorderColor gao color - doneTaskBkgColor gdb color - doneTaskBorderColor gdo color - critBkgColor gcb color - critBorderColor gco color - taskTextColor gtt color - critTextColor gct color - taskTextOutsideColor gtx color - taskTextDarkColor gtd color -");

// diagram-gantt/src/theme/table.ts
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      sectionBkgColor: "tertiaryColor",
      altSectionBkgColor: "white",
      sectionBkgColor2: "primaryColor",
      excludeBkgColor: "#eeeeee",
      taskBorderColor: "primaryBorderColor",
      taskBkgColor: "primaryColor",
      activeTaskBorderColor: "primaryColor",
      activeTaskBkgColor: "lightenHsl(primaryColor, 23%)",
      gridColor: "lightgrey",
      doneTaskBkgColor: "lightgrey",
      doneTaskBorderColor: "grey",
      critBorderColor: "#ff8888",
      critBkgColor: "red",
      todayLineColor: "red",
      vertLineColor: "primaryBorderColor",
      taskTextColor: "textColor",
      // Text on a critical bar (v12 `.critText0`, which took `taskTextColor`).
      critTextColor: "taskTextColor",
      taskTextOutsideColor: "textColor",
      taskTextDarkColor: "textColor"
    },
    // v12's redux and neo dark themes fill done tasks with `secondBkg`, khroma
    // lighten(mainBkg, 16) (#385).
    dark: { doneTaskBkgColor: "lightenHsl(mainBkg, 16%)" }
  },
  families: {
    // The classic themes' pale primary left the active bar's outline, the `vert` marker and the
    // text on red near invisible (#772): spec #795 decision 2, option (a), repairs the contrast
    // in the derivation, for the classic family only (D574). The active outline, the `vert`
    // marker and its label take `lineColor`; text on a critical bar is black where the bar text
    // misses AA on red. Text on the other bars stays `taskTextColor`, the theme's text.
    // The bars read `mainBkg`, which `default`, `forest`, `neutral` and `dark` pin to their
    // primary colour, so an author's `primaryColor` leaves them alone there, as in v12; `base`
    // derives `mainBkg` from it (D657). The lines read `guideLineColor`, the line colour those
    // four themes pin where v12 keeps its own under an override (D656); in `base` it is
    // `lineColor`. The first band is `mainBkg` moved away from the page: darker in the light
    // themes (a little in HSL, then mixed with black, since a plain HSL step that is enough for
    // `base` leaves `default` too dark), and darker than everything in `dark`, whose page is
    // lighter than `mainBkg` (D726, amending D656's pin and D541's rows; #1249). The third band
    // repeats the first, so the tinted rows alternate with `altSectionBkgColor` like zebra rows
    // (D730). Bands are drawn at `bandOpacity` (0.2), and `conformance/src/gantt/theme.spec.ts`
    // holds every classic theme's tinted bands, as drawn over `background`, to 1.1:1 from the
    // page and the text on them to AA. An author's `sectionBkgColor` still wins, and moves the
    // third band with it unless `sectionBkgColor2` is set too.
    classic: {
      rules: {
        sectionBkgColor: "mix(darkenHsl(mainBkg, 10%), black, 18%)",
        sectionBkgColor2: "sectionBkgColor",
        taskBkgColor: "mainBkg",
        activeTaskBkgColor: "lightenHsl(mainBkg, 23%)",
        activeTaskBorderColor: "guideLineColor",
        vertLineColor: "guideLineColor",
        critTextColor: "contrast(critBkgColor, taskTextColor, black)"
      },
      // Under a dark theme the critical fill darkens to #990000, on which the theme's light text
      // reads (maintainer's choice, D574). Text on active and done bars turns white where the
      // theme's misses AA on the grey active bar.
      dark: {
        rules: {
          sectionBkgColor: "darkenHsl(mainBkg, 15%)",
          sectionBkgColor2: "sectionBkgColor",
          critBkgColor: "darkenHsl(red, 20%)",
          taskTextDarkColor: "contrast(activeTaskBkgColor, textColor, white)"
        }
      }
    },
    // The redux and neo themes' `tertiaryColor` is the page colour (white) and their dark ones'
    // is 1.06:1 from it as drawn, so the first band could not be seen (mermaid-js/mermaid-v13#1664).
    // The band is the theme's first palette colour: v12's own band in `redux-color` and
    // `redux-dark-color`, a grey in `redux`. Light `neo` lightens it a little, since its violet
    // as drawn sits 1.19:1 from the `lightgrey` grid and done bars. The third band repeats the
    // first, as in the classic family (D730), and the same spec holds all of them to its bars
    // (D889). A gantt rule reading the palette names no gantt variable in a theme spec (D331).
    redux: { rules: { sectionBkgColor: "cScale0", sectionBkgColor2: "sectionBkgColor" } },
    // D909: the tinted bands are the box border colour, 10% of it over the page in the light
    // theme and 16% in the dark one. A band is drawn at `bandOpacity` (0.2), so the fill is the
    // page with 50% (80%) of the border mixed in. The third band repeats the first, as redux's.
    indigo: {
      fallback: "redux",
      rules: {
        sectionBkgColor: "mix(background, primaryBorderColor, 50%)",
        sectionBkgColor2: "sectionBkgColor"
      },
      dark: { rules: { sectionBkgColor: "mix(background, primaryBorderColor, 80%)" } }
    },
    neo: {
      fallback: "redux",
      rules: { sectionBkgColor: "lightenHsl(cScale0, 5%)" },
      dark: { rules: { sectionBkgColor: "cScale0" } }
    }
  }
};

// diagram-gantt/src/plugin.ts
var gantt = {
  id: "gantt",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  detector: (text) => detectGantt(text),
  parse: (text, ctx) => withCallbackClaims(
    parseGantt(text, {
      preprocessed: ctx.preprocessed,
      maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
    }),
    ctx.claims
  ),
  labels: ganttLabels,
  layout: (model, ctx) => layoutGantt(model, ctx),
  render: (model, layout, ctx, w) => renderGantt(model, layout, ctx, w),
  theme
};
export {
  gantt as default,
  gantt
};
