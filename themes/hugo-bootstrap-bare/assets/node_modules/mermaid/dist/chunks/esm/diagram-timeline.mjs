import "./chunk-2Z77URQ4.mjs";
import {
  slotOutline,
  slotTint
} from "./chunk-XJ7FB7GG.mjs";
import {
  Bounds,
  PALETTE_SLOTS,
  TIMELINE_METRICS,
  envOf,
  groupsOf,
  line,
  overflow,
  paints,
  placeTitle,
  slotOf,
  titleBlock,
  warnUnreadPalettes
} from "./chunk-G3BPVKK7.mjs";
import "./chunk-Z4MGY6NP.mjs";
import {
  StateLexer,
  lexerText,
  lowerCode
} from "./chunk-IG4MSXUD.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  ProbeCursor,
  STOP2 as STOP,
  TokenCursor,
  cook,
  fontSizePx,
  kindSet,
  openSvgRoot,
  sourceView
} from "./chunk-VWTZUDWZ.mjs";
import {
  COLON,
  CR,
  HASH,
  LBRACE,
  LF,
  PERCENT,
  RBRACE,
  SPACE,
  TAB,
  checkLimit,
  diagramStart,
  isSpace,
  isWord,
  preprocess,
  resolveLimits
} from "./chunk-MY6BSTRB.mjs";

// diagram-timeline/src/layout/finish.ts
function finish(env, layout) {
  const v12 = new Bounds();
  const drawn = new Bounds();
  const { outline, rule } = env.strokes;
  const box = (r) => {
    v12.add(r);
    const o = outline / 2;
    drawn.add({ x: r.x - o, y: r.y - o, width: r.width + outline, height: r.height + outline });
    drawn.point(r.x, r.y + r.height + rule / 2);
  };
  for (const s of layout.sections) box(s);
  for (const p of layout.periods) {
    box(p);
    for (const e of p.events) box(e);
  }
  for (const c of [...layout.connectors, layout.axis]) {
    v12.segment(c);
    drawn.stroke(c);
  }
  if (layout.title) v12.add(layout.title);
  const inner = v12.box({ x: 0, y: 0 });
  const pad = env.padding;
  drawn.add({
    x: inner.x - pad,
    y: inner.y - pad,
    width: inner.width + 2 * pad,
    height: inner.height + 2 * pad
  });
  return { ...layout, bounds: drawn.box({ x: 0, y: 0 }) };
}

// diagram-timeline/src/layout/lr.ts
function columnsOf(env, model, groups, periodLabels, eventLabels, left) {
  const { lr } = env.m;
  const extra = model.periods.map((_, i) => {
    let w = overflow(periodLabels[i], lr.wrap);
    for (const label of eventLabels[i]) w = Math.max(w, overflow(label, lr.wrap));
    return w;
  });
  const emptyExtra = /* @__PURE__ */ new Map();
  const sectionText = /* @__PURE__ */ new Map();
  for (const g of groups) {
    if (g.section === void 0) continue;
    const columns = Math.max(g.periods.length, 1);
    let wrap = lr.pitch * columns - lr.sectionTrim;
    for (const i of g.periods) wrap += extra[i];
    const label = env.measure(model.sections[g.section].text, wrap);
    sectionText.set(g.section, label);
    const share = overflow(label, wrap) / columns;
    if (share === 0) continue;
    if (g.periods.length === 0) emptyExtra.set(g.section, share);
    for (const i of g.periods) extra[i] = extra[i] + share;
  }
  const sectionBoxes = [];
  const columnX = /* @__PURE__ */ new Map();
  let x = left;
  for (const g of groups) {
    const start = x;
    if (g.periods.length === 0) x += lr.pitch + (emptyExtra.get(g.section ?? -1) ?? 0);
    for (const i of g.periods) {
      columnX.set(i, x);
      x += lr.pitch + extra[i];
    }
    if (g.section !== void 0)
      sectionBoxes.push({
        s: g.section,
        x: start,
        span: x - start,
        periods: g.periods,
        label: sectionText.get(g.section)
      });
  }
  return { extra, columnX, sectionBoxes };
}
function layoutLR(env, model) {
  const { lr, common } = env.m;
  const boxWidth = lr.wrap + 2 * lr.padding;
  const left = common.originX + env.leftMargin;
  const heading = titleBlock(env, model.title);
  const top = common.originY + heading.shift;
  const groups = groupsOf(model);
  const periodLabels = model.periods.map((p) => env.measure(p.text, lr.wrap));
  const eventLabels = model.periods.map((p) => p.events.map((e) => env.measure(e.text, lr.wrap)));
  let taskHeight = 0;
  for (const label of periodLabels)
    taskHeight = Math.max(taskHeight, env.boxHeight(label, lr.padding) + lr.floorExtra);
  let sectionFloor = 0;
  for (const s of model.sections)
    sectionFloor = Math.max(
      sectionFloor,
      env.boxHeight(env.measure(s.text, lr.wrap), lr.padding) + lr.floorExtra
    );
  let stackLength = 0;
  for (const labels of eventLabels) {
    let sum = 0;
    for (const label of labels) sum += env.boxHeight(label, lr.padding);
    if (labels.length > 0) sum += (labels.length - 1) * lr.eventGap;
    stackLength = Math.max(stackLength, sum);
  }
  const { extra, columnX, sectionBoxes } = columnsOf(
    env,
    model,
    groups,
    periodLabels,
    eventLabels,
    left
  );
  const sectionLabels = sectionBoxes.map((b) => b.label);
  let sectionRow = 0;
  const sectionHeights = sectionLabels.map((label) => {
    const h = Math.max(env.boxHeight(label, lr.padding), sectionFloor);
    sectionRow = Math.max(sectionRow, h);
    return h;
  });
  const periodTop = model.sections.length > 0 ? top + sectionRow + lr.sectionGap : top;
  const periodBottom = periodTop + taskHeight;
  const axisY = periodBottom + lr.axisGap;
  const eventsTop = Math.max(periodTop + lr.eventLead, axisY + lr.eventAxisGap);
  const connectorEnd = periodBottom + (eventsTop - periodTop) + stackLength;
  const periods = [];
  const connectors = [];
  model.periods.forEach((p, i) => {
    const px = columnX.get(i);
    const width = boxWidth + extra[i];
    const slot = slotOf(env, model, p, i);
    let y = eventsTop;
    const events = p.events.map((e, k) => {
      const label = eventLabels[i][k];
      const height = Math.max(env.boxHeight(label, lr.padding), lr.eventMinHeight);
      const box2 = {
        ast: e.ast,
        slot,
        label,
        padding: lr.padding,
        x: px,
        y,
        width,
        height
      };
      y += height + lr.eventGap;
      return box2;
    });
    periods.push({
      ast: p.ast,
      period: i,
      ...p.section !== void 0 ? { section: p.section } : {},
      slot,
      label: periodLabels[i],
      padding: lr.padding,
      x: px,
      y: periodTop,
      width,
      height: taskHeight,
      events
    });
    const cx = px + width / 2;
    connectors.push({
      ...line(env, cx, periodBottom, cx, connectorEnd, env.connectorWidth),
      period: i,
      slot
    });
  });
  const sections = sectionBoxes.map(
    ({ s, x: sx, span, periods: own }, k) => {
      const label = sectionLabels[k];
      const box2 = {
        x: sx,
        y: top,
        width: span - lr.sectionTrim + 2 * lr.padding,
        height: sectionHeights[k]
      };
      const band = new Bounds().add(box2);
      for (const i of own) {
        const p = periods[i];
        band.add(p);
        for (const e of p.events) band.add(e);
        band.segment(connectors[i]);
      }
      return {
        ast: model.sections[s].ast,
        section: s,
        slot: s,
        label,
        padding: lr.padding,
        ...box2,
        band: band.box(box2)
      };
    }
  );
  const { box, title } = placeTitle(env, heading, sections, periods, connectors, {
    x: left,
    y: top
  });
  const axisEnd = Math.max(box.width + lr.axisEndMargins * env.leftMargin, box.x + box.width);
  const axis = line(env, env.leftMargin, axisY, axisEnd, axisY, env.axisWidth);
  return finish(env, {
    direction: "LR",
    sections,
    periods,
    connectors,
    axis,
    ...title ? { title } : {}
  });
}

// diagram-timeline/src/layout/td.ts
function layoutTD(env, model) {
  const { td, common } = env.m;
  const pad2 = 2 * td.padding;
  const periodWidth = td.periodWrap + pad2;
  const eventWidth = td.eventWrap + pad2;
  const left = common.originX + env.leftMargin;
  const heading = titleBlock(env, model.title);
  const top = common.originY + heading.shift;
  const leftWidth = periodWidth + td.taskAxisGap;
  const rightWidth = eventWidth + td.eventAxisGap;
  const axisX = left + leftWidth;
  const eventX = axisX + td.eventAxisGap;
  const sectionWrap = Math.max(td.sectionMinWrap, leftWidth + rightWidth - pad2);
  const periodLabels = model.periods.map((p) => env.measure(p.text, td.periodWrap));
  const eventLabels = model.periods.map(
    (p) => p.events.map((e) => env.measure(e.text, td.eventWrap))
  );
  const sectionLabels = model.sections.map((s) => env.measure(s.text, sectionWrap));
  let taskHeight = 0;
  for (const label of periodLabels)
    taskHeight = Math.max(taskHeight, env.boxHeight(label, td.padding));
  let sectionHeight = 0;
  for (const label of sectionLabels)
    sectionHeight = Math.max(sectionHeight, env.boxHeight(label, td.padding));
  let stackHeight = 0;
  for (const labels of eventLabels) {
    let sum = 0;
    for (const label of labels) sum += env.boxHeight(label, td.padding);
    if (labels.length > 0) sum += (labels.length - 1) * td.eventGap;
    stackHeight = Math.max(stackHeight, sum);
  }
  const pitch = Math.max(taskHeight, stackHeight) + td.rowGap;
  const periods = new Array(model.periods.length);
  const connectors = [];
  const sections = [];
  let y = top;
  for (const g of groupsOf(model)) {
    const band = new Bounds();
    let rowsTop = y;
    let header;
    if (g.section !== void 0) {
      const label = sectionLabels[g.section];
      const height = Math.max(env.boxHeight(label, td.padding), sectionHeight);
      const width = sectionWrap + overflow(label, sectionWrap) + pad2;
      header = { x: axisX - leftWidth, y, width, height };
      band.add(header);
      rowsTop = y + height + td.sectionTaskGap;
    }
    g.periods.forEach((i, j) => {
      const p = model.periods[i];
      const rowTop = rowsTop + j * pitch;
      const slot = slotOf(env, model, p, i);
      let ey = rowTop;
      const events = p.events.map((e, k) => {
        const label = eventLabels[i][k];
        const height = env.boxHeight(label, td.padding);
        const box = {
          ast: e.ast,
          slot,
          label,
          padding: td.padding,
          x: eventX,
          y: ey,
          width: eventWidth + overflow(label, td.eventWrap),
          height
        };
        const cy = ey + height / 2;
        connectors.push({
          ...line(env, axisX, cy, eventX, cy, env.connectorWidth),
          period: i,
          event: k,
          slot
        });
        band.add(box);
        ey += height + td.eventGap;
        return box;
      });
      const width = periodWidth + overflow(periodLabels[i], td.periodWrap);
      const period = {
        ast: p.ast,
        period: i,
        ...p.section !== void 0 ? { section: p.section } : {},
        slot,
        label: periodLabels[i],
        padding: td.padding,
        x: axisX - td.taskAxisGap - width,
        y: rowTop,
        width,
        height: taskHeight,
        events
      };
      band.add(period);
      periods[i] = period;
      if (header) {
        const x1 = Math.min(header.x, period.x);
        let x2 = header.x + header.width;
        for (const e of events) x2 = Math.max(x2, e.x + e.width);
        header = { ...header, x: x1, width: x2 - x1 };
      }
    });
    const n = g.periods.length;
    const v12Next = rowsTop + pitch * Math.max(n, 1) - (n > 0 ? 2 * td.rowGap : 0);
    const held = band.box({ x: left, y });
    y = Math.max(v12Next, held.y + held.height + td.rowGap);
    if (header && g.section !== void 0)
      sections.push({
        ast: model.sections[g.section].ast,
        section: g.section,
        slot: g.section,
        label: sectionLabels[g.section],
        padding: td.padding,
        ...header,
        band: band.box(header)
      });
  }
  const { content, title } = placeTitle(env, heading, sections, periods, connectors, {
    x: left,
    y: top
  });
  if (title) content.add(title);
  const all = content.box({ x: left, y: top });
  let axisTop = top - td.axisTopEm * env.fontSize;
  if (title && title.x < axisX && title.x + title.width > axisX)
    axisTop = Math.max(axisTop, title.y + title.height);
  const axis = line(
    env,
    axisX,
    axisTop,
    axisX,
    all.y + all.height + td.axisBottomEm * env.fontSize + td.axisBottomPad,
    env.axisWidth
  );
  return finish(env, {
    direction: "TD",
    sections,
    periods,
    connectors,
    axis,
    ...title ? { title } : {}
  });
}

// diagram-timeline/src/layout/layout.ts
function layoutTimeline(model, ctx) {
  const env = envOf(ctx);
  return model.direction === "TD" ? layoutTD(env, model) : layoutLR(env, model);
}

// diagram-timeline/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `timeline` with no direction. */
  Timeline: F,
  /** `timeline LR` (blanks and tabs between, one token). */
  TimelineLR: F + 1,
  /** `timeline TD`. */
  TimelineTD: F + 2,
  /** `title`, one `\s` and the rest of the line, one token (the `\s` may be a line break). */
  Title: F + 3,
  /** `accTitle:` with the blanks around the colon. */
  AccTitle: F + 4,
  AccTitleValue: F + 5,
  /** `accDescr:` with the blanks around the colon. */
  AccDescr: F + 6,
  AccDescrValue: F + 7,
  /** `accDescr {` and the blanks after it (jison returns no token for it). */
  AccDescrMultiline: F + 8,
  AccDescrMultilineValue: F + 9,
  /** The `}` closing `accDescr {` (jison returns no token for it). */
  AccDescrMultilineEnd: F + 10,
  /** `section`, one `\s` and the text up to a `:` or the line end, one token. */
  Section: F + 11,
  /** `:`, one `\s` and the event text: up to a `:` that a blank follows, or the line end. */
  Event: F + 12,
  /** A run of `[^#:\n]`: the period text, trailing blanks kept. */
  Period: F + 13,
  /** jison's `INVALID` (a `:` no event starts at). Not a lexical error. */
  Invalid: F + 14,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
  Eof: F + 15
};
var JISON_NAMES = {
  [T.Timeline]: "timeline",
  [T.TimelineLR]: "timeline_lr",
  [T.TimelineTD]: "timeline_td",
  [T.Title]: "title",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrMultilineValue]: "acc_descr_multiline_value",
  [T.Section]: "section",
  [T.Event]: "event",
  [T.Period]: "period",
  [T.Invalid]: "INVALID",
  [T.Eof]: "EOF",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-timeline/src/parser/lexer.ts
var S = {
  INITIAL: 0,
  acc_title: 1,
  acc_descr: 2,
  acc_descr_multiline: 3
};
var S_NAMES = ["INITIAL", "acc_title", "acc_descr", "acc_descr_multiline"];
var LOWER_A = 97;
var LOWER_S = 115;
var LOWER_T = 116;
var OPTIONS = { charsPerToken: 8, crlf: "keep", dropSpace: true };
function lex(src, from, view, probe) {
  return new TimelineLexer(src, from, view, OPTIONS).run(probe);
}
var TimelineLexer = class extends StateLexer {
  /** Source offset where the last `acc…` keyword's value mode starts (after `:` or `{`). */
  valueAt = 0;
  /**
   * The text the lexer reads, of the same length as the view's text: v12 turned every CRLF and
   * CR into LF before lexing, so a CRLF reads as two LFs (every rule treats a run of line breaks
   * as one, except a single `\s` or a `[^\}]`, which the lexer steps over as a pair) and a lone
   * CR as LF; each `#name;` entity is `ﬂ`, the name and `¶`, so no rule takes its `#` (v12's
   * placeholders).
   */
  prepare(text) {
    return lexerText(text);
  }
  run(probe) {
    const { text, n } = this;
    this.trim();
    if (probe === void 0) while (this.p < n) this.step(text.charCodeAt(this.p));
    else {
      while (this.p < n) {
        const before = this.source(this.p);
        const state = this.state;
        const depth = this.stack.length;
        this.step(text.charCodeAt(this.p));
        const after = this.source(this.p);
        if (this.stack.length > depth) {
          probe.lexed(before, this.valueAt, S_NAMES[state] ?? "");
          probe.lexed(this.valueAt, after, S_NAMES[this.state] ?? "");
        } else {
          const value = state === S.acc_title || state === S.acc_descr ? 1 : 0;
          probe.lexed(before, after + value, S_NAMES[state] ?? "");
        }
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
      default:
        return T.Eof;
    }
  }
  // --- Scans --------------------------------------------------------------------------------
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
  initial(c) {
    const { text, p } = this;
    if (c === PERCENT && text.charCodeAt(p + 1) !== LBRACE) {
      this.emit(Kind.Comment, p, this.lineEnd(p));
      return;
    }
    const q = this.charEnd(p);
    if (c !== RBRACE && text.charCodeAt(q) === PERCENT && text.charCodeAt(q + 1) === PERCENT) {
      this.emit(Kind.Comment, p, this.lineEnd(q));
      return;
    }
    if (c === LF) {
      let e2 = p + 1;
      while (text.charCodeAt(e2) === LF) e2++;
      this.emit(Kind.Newline, p, e2);
      return;
    }
    if (isSpace(c)) {
      this.p = this.spaces(p);
      return;
    }
    if (c === HASH) {
      this.emit(Kind.Comment, p, this.lineEnd(p));
      return;
    }
    const l = lowerCode(c);
    if (l === LOWER_T && (this.header() || this.title())) return;
    if (l === LOWER_A && this.acc()) return;
    if (l === LOWER_S && this.section()) return;
    if (c === COLON) {
      if (!this.event()) this.emit(T.Invalid, p, p + 1);
      return;
    }
    let e = p + 1;
    while (e < this.n) {
      const d = text.charCodeAt(e);
      if (d === HASH || d === COLON || d === LF) break;
      e++;
    }
    this.emit(T.Period, p, e);
  }
  /** `timeline[ \t]+LR\b`, `timeline[ \t]+TD\b` and `timeline\b`. */
  header() {
    const { text, p } = this;
    if (!this.literal("timeline", p)) return false;
    const e = p + 8;
    let j = e;
    while (text.charCodeAt(j) === SPACE || text.charCodeAt(j) === TAB) j++;
    if (j > e && (this.literal("lr", j) || this.literal("td", j)) && !isWord(text.charCodeAt(j + 2))) {
      this.emit(lowerCode(text.charCodeAt(j)) === 108 ? T.TimelineLR : T.TimelineTD, p, j + 2);
      return true;
    }
    if (isWord(text.charCodeAt(e))) return false;
    this.emit(T.Timeline, p, e);
    return true;
  }
  /** `title\s[^\n]+`. */
  title() {
    if (!this.literal("title", this.p)) return false;
    const after = this.space(this.p + 5);
    if (after === -1) return false;
    const e = this.lineEnd(after);
    if (e === after) return false;
    this.emit(T.Title, this.p, e);
    return true;
  }
  /** `section\s[^:\n]+`. */
  section() {
    const { text, p } = this;
    if (!this.literal("section", p)) return false;
    const after = this.space(p + 7);
    if (after === -1) return false;
    let e = after;
    while (e < this.n) {
      const d = text.charCodeAt(e);
      if (d === COLON || d === LF) break;
      e++;
    }
    if (e === after) return false;
    this.emit(T.Section, p, e);
    return true;
  }
  /** `:\s(?:[^:\n]|:(?!\s))+`. */
  event() {
    const { text, p } = this;
    const after = this.space(p + 1);
    if (after === -1) return false;
    let e = after;
    while (e < this.n) {
      const d = text.charCodeAt(e);
      if (d === LF || d === COLON && isSpace(text.charCodeAt(e + 1))) break;
      e++;
    }
    if (e === after) return false;
    this.emit(T.Event, p, e);
    return true;
  }
  /** `accTitle\s*:\s*`, `accDescr\s*:\s*` and `accDescr\s*\{\s*`. */
  acc() {
    const { text, p } = this;
    const title = this.literal("acctitle", p);
    if (!title && !this.literal("accdescr", p)) return false;
    const j = this.spaces(p + 8);
    const d = text.charCodeAt(j);
    this.valueAt = this.source(j + 1);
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

// diagram-timeline/src/parser/parser.ts
var HEADERS = [T.Timeline, T.TimelineLR, T.TimelineTD];
var DIRECTION = {
  [T.Timeline]: "LR",
  [T.TimelineLR]: "LR",
  [T.TimelineTD]: "TD"
};
var SKIPPED = kindSet(Kind.Comment, Kind.Directive, Kind.Space);
var STATEMENT_KINDS = [
  T.Period,
  T.Event,
  T.Section,
  T.Title,
  T.AccTitle,
  T.AccDescr,
  T.AccDescrMultiline
];
var DIRECTIONS = [T.TimelineLR, T.TimelineTD];
var PROBE_FOLLOWS = kindSet(T.AccDescrMultilineEnd, T.Invalid);
var HEADER = ["`timeline`"];
var TEXT = ["text"];
var STATEMENT = [
  "a time period such as `2002`",
  "an event such as `: LinkedIn`",
  "a statement such as `section` or `title`"
];
var HEADER_HINT = "a timeline starts with `timeline`, `timeline LR` or `timeline TD`";
var EVENT_HINT = "an event is `:`, a blank and its text, e.g. `2002 : LinkedIn`";
var EVENT_BEFORE_PERIOD = "An event needs a time period before it: write it as `<period> : <event>`, e.g. `2002 : LinkedIn`";
var BARE_SECTION = "; a bare `section` takes the next line as its name";
var TITLE_PREFIX = "title ".length;
var SECTION_PREFIX = "section ".length;
var EVENT_PREFIX = ": ".length;
function parseTimeline(src, options = {}) {
  return new TimelineParser(src, options).parse();
}
var TimelineParser = class {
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
      this.c = new TokenCursor(lex(src, pre.bodyStart, this.view), SKIPPED);
      return;
    }
    const probe = this.probe = new Probe(src, options.probe, PROBE_FOLLOWS);
    if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
    this.c = new ProbeCursor(lex(src, pre.bodyStart, this.view, probe), probe, SKIPPED);
  }
  pre;
  view;
  st = new ParseState();
  c;
  /** Probe mode only (R-LANG-7). */
  probe;
  children = [];
  sections = [];
  periods = [];
  /** The sections, periods and events so far (`maxNodes`). */
  items = 0;
  direction = "LR";
  title;
  accTitle = "";
  accDescr = "";
  /** An error at the end of the text was reported (the text ends inside a value). */
  endReported = false;
  /** A header was read; a missing one was reported once, so a later one is the header. */
  headerSeen = false;
  /** The open section's statement span: the statements after it nest in it (folding, D259). */
  openSection;
  parse() {
    this.header();
    this.document();
    this.closeSection(this.src.length);
    const { st, pre, src } = this;
    const model = {
      direction: this.direction,
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      sections: this.sections,
      periods: this.periods,
      warnings: st.diagnostics.list.filter((d) => d.severity === "warning")
    };
    const text = this.title;
    const front = pre.frontMatter?.title;
    if (text !== void 0 && (text.trim() !== "" || front === void 0)) model.title = text;
    else if (front !== void 0) model.title = front;
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: pre.bodyStart, end: src.length },
      children: this.children
    };
    return st.result(model, ast, this.c.tokens, this.options, this.probe);
  }
  // ---- tokens -------------------------------------------------------------------------
  /** A token's text as v12's parser read it (removed spans cut, entities decoded). */
  raw(j = this.c.pos) {
    const t = this.c.tokens;
    return cook(this.src, t.start[j] ?? 0, t.end[j] ?? 0, this.view);
  }
  range(j) {
    const t = this.c.tokens;
    return { start: t.start[j] ?? 0, end: t.end[j] ?? 0 };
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
    const k = this.c.kind;
    if (k === Kind.EOF || k === T.Eof) return "the end of the text";
    if (k === Kind.Newline) return "a line break";
    const t = this.raw().trim();
    const line2 = /^[^\n\r]*/.exec(t)?.[0] ?? "";
    const cut = line2.length > 24 ? line2.slice(0, 24) : line2;
    return cut.length < t.length ? `\`${cut}\u2026\`` : `\`${t}\``;
  }
  /** Report what was found where `names` were expected, then stop the statement. */
  fail(names, hint, at = this.c.range) {
    this.st.diagnostics.unexpected("UNEXPECTED", at, names, this.found(), void 0, hint);
    throw STOP;
  }
  /**
   * Skip to the next statement after an error (R-PARSE-4): the next line, a line break or the
   * end. A token on a later line counts as a line start, since jison's `\s+` takes the line
   * breaks that follow blanks; so does the token after one that runs over a line break (`::`
   * at a line end: the last `:` and the line break start an event).
   */
  recover() {
    const { c } = this;
    c.recovering();
    for (; ; ) {
      const k = c.kind;
      if (k === Kind.EOF || k === T.Eof || k === Kind.Newline) return;
      const start = c.start;
      c.next();
      if (this.breaksIn(start, c.start)) return;
    }
  }
  /** Whether the source has a line break in `[from, to)`. */
  breaksIn(from, to) {
    for (let i = from; i < to; i++) {
      const ch = this.src.charCodeAt(i);
      if (ch === LF || ch === CR) return true;
    }
    return false;
  }
  /** Run one statement rule; on failure, skip to the next statement. */
  statement(rule) {
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover();
    }
  }
  // ---- grammar ------------------------------------------------------------------------
  /** `timeline_header`: `timeline`, `timeline LR` or `timeline TD`. Without it the rest is still read. */
  header() {
    this.statement(() => {
      const { c } = this;
      c.tested(HEADERS);
      if (!HEADERS.includes(c.kind)) this.fail(HEADER, HEADER_HINT);
      this.takeHeader();
    });
  }
  takeHeader() {
    const { c } = this;
    this.headerSeen = true;
    const plain = c.kind === T.Timeline;
    this.direction = DIRECTION[c.kind] ?? "LR";
    const j = c.next();
    const probe = this.probe;
    if (plain && probe && !this.breaksIn(c.tokens.end[j] ?? 0, Math.min(c.start, probe.offset)))
      c.tested(DIRECTIONS);
    this.add(
      { id: this.statementId(), type: "Header", range: this.range(j), direction: this.direction },
      "header"
    );
  }
  /** `document EOF`: statements and line breaks up to jison's `EOF` token. */
  document() {
    const { c } = this;
    for (; ; ) {
      const k = c.kind;
      c.tested(this.headerSeen ? STATEMENT_KINDS : HEADERS);
      if (k === Kind.EOF) break;
      if (k === T.Eof) return;
      if (k === Kind.Newline) {
        c.next();
        continue;
      }
      this.statement(() => this.line());
    }
    if (!this.endReported) this.endsInValue();
  }
  /**
   * The text ended inside an accessibility value, so jison's lexer returned no `EOF`, and no
   * statement reported it (recovery skipped the value): report it after its keyword.
   */
  endsInValue() {
    const t = this.c.tokens;
    for (let j = t.length - 1; j >= 0; j--) {
      const k = t.kind[j] ?? 0;
      if (k === T.AccDescrMultiline) return this.unclosedDescription(t.start[j] ?? 0);
      if (k === T.AccTitle || k === T.AccDescr) return this.emptyValueAtEnd(k, this.range(j));
    }
  }
  /**
   * `accTitle:` or `accDescr:` with nothing after it at the very end. Reported where the text
   * belongs: after the keyword and the blanks on its line (the keyword took the line breaks
   * after them too), so a just-completed `accTitle: ` is the statement still to be written.
   */
  emptyValueAtEnd(k, keyword) {
    this.endReported = true;
    const word = k === T.AccTitle ? "accTitle" : "accDescr";
    let p = keyword.start;
    while (p < keyword.end && !this.breaksIn(p, p + 1)) p++;
    const at = { start: p, end: p };
    const hint = `write it as \`${word}: <text>\``;
    this.st.diagnostics.unexpected("UNEXPECTED", at, TEXT, "the end of the text", void 0, hint);
  }
  /** `accDescr {` with no `}` after it: the description runs to the end of the text. */
  unclosedDescription(at) {
    this.endReported = true;
    this.st.diagnostics.error(
      "UNCLOSED_DESCRIPTION",
      "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.",
      { start: at, end: Math.min(this.src.length, at + "accDescr".length) }
    );
  }
  /** jison `statement`. */
  line() {
    const k = this.c.kind;
    if (k === T.Period) this.period();
    else if (k === T.Event) this.event();
    else if (k === T.Section) this.section();
    else if (k === T.Title) this.titleStatement();
    else if (k === T.AccTitle || k === T.AccDescr) this.accStatement(k);
    else if (k === T.AccDescrMultiline) this.multilineDescription();
    else if (k === T.AccDescrMultilineValue || k === T.AccDescrMultilineEnd) {
      this.c.next();
    } else if (HEADERS.includes(k)) {
      if (!this.headerSeen) this.takeHeader();
      else this.fail(STATEMENT, "`timeline` starts the diagram and comes only once");
    } else this.fail(STATEMENT, k === T.Invalid ? EVENT_HINT : void 0);
  }
  /** The integrator's cap on sections, periods and events together, after one is added (#721). */
  checkNodes(range) {
    const what = "sections, periods and events";
    checkLimit(this.st.diagnostics, "maxNodes", ++this.items, this.options.maxNodes, what, range);
  }
  /** `period`: v12 `addTask($1, 0, '')`. */
  period() {
    const j = this.c.next();
    const n = this.periods.length + 1;
    const text = this.raw(j);
    const section = this.sections.length - 1;
    const period = {
      ast: `per:${n}`,
      text,
      ...section >= 0 ? { section } : {},
      events: []
    };
    this.periods.push(period);
    const range = this.range(j);
    this.checkNodes(range);
    this.add({ id: period.ast, type: "Period", range, text }, "period");
  }
  /** `event`: v12 `addEvent($1.substr(2))`, to the last period. */
  event() {
    const j = this.c.next();
    const text = this.raw(j).slice(EVENT_PREFIX);
    const range = this.range(j);
    const p = this.periods.length - 1;
    const period = this.periods[p];
    const node = { id: "", type: "Event", range, text };
    if (period) {
      node.id = `ev:${p + 1}.${period.events.length + 1}`;
      node.period = p;
      period.events.push({ ast: node.id, text });
      this.checkNodes(range);
    } else {
      node.id = this.statementId();
      const last = this.children[this.children.length - 1];
      const bare = last?.type === "Section" && /^section[\n\r]/i.test(this.src.slice(last.range.start));
      this.st.diagnostics.error(
        "TIMELINE_EVENT_BEFORE_PERIOD",
        `${EVENT_BEFORE_PERIOD}${bare ? BARE_SECTION : ""}.`,
        range
      );
    }
    this.add(node, "event");
  }
  /**
   * `section`: v12 `addSection($1.substr(8))`. Its statement span is a block holding every
   * statement up to the next section, so it folds to the line before it (D259; the AST stays
   * flat).
   */
  section() {
    const j = this.c.next();
    const n = this.sections.length + 1;
    const text = this.raw(j).slice(SECTION_PREFIX);
    const range = this.range(j);
    this.closeSection(range.start, true);
    this.sections.push({ ast: `sec:${n}`, text });
    this.checkNodes(range);
    this.children.push({ id: `sec:${n}`, type: "Section", range, text });
    this.openSection = this.st.beginStatement("section", range.start);
    this.openSection.range.end = range.end;
  }
  /**
   * End the open section's span at the start of the line holding `at`, the next `section` (D259:
   * it folds to the line before the next; blank and comment lines included), or at `at`, the
   * end of the text; never before its own token.
   */
  closeSection(at, next = false) {
    const span = this.openSection;
    if (!span) return;
    this.openSection = void 0;
    let end = at;
    if (next) while (end > span.range.end && !this.breaksIn(end - 1, end)) end--;
    this.st.endStatement(span, Math.max(end, span.range.end));
  }
  /** `title`: v12 `setDiagramTitle($1.substr(6))`; the last one wins. */
  titleStatement() {
    const j = this.c.next();
    const node = {
      id: this.statementId(),
      type: "Title",
      range: this.range(j),
      text: this.raw(j).slice(TITLE_PREFIX)
    };
    this.title = node.text;
    this.add(node, "title");
  }
  /** `acc_title acc_title_value` or `acc_descr acc_descr_value`, trimmed. */
  accStatement(k) {
    const { c } = this;
    const first = c.next();
    const value = c.next();
    if (c.kind === Kind.EOF) {
      this.emptyValueAtEnd(k, this.range(first));
      throw STOP;
    }
    const title = k === T.AccTitle;
    const text = description(this.raw(value).trim(), title);
    const node = {
      id: this.statementId(),
      type: title ? "AccTitle" : "AccDescr",
      range: { start: this.range(first).start, end: this.range(value).end },
      text
    };
    if (title) this.accTitle = text;
    else this.accDescr = text;
    this.add(node, title ? "accTitle" : "accDescr");
  }
  /**
   * `accDescr { … }`: the text up to `}`, trimmed. `accDescr {}` sets nothing (jison returned
   * no token at all), but is a statement of its own.
   */
  multilineDescription() {
    const { c } = this;
    const open = c.next();
    let text;
    if (c.kind === T.AccDescrMultilineValue) {
      const value = c.next();
      if (c.kind !== T.AccDescrMultilineEnd) {
        this.unclosedDescription(this.range(open).start);
        throw STOP;
      }
      text = description(this.raw(value).trim(), false);
    }
    const close = c.next();
    if (text !== void 0) this.accDescr = text;
    this.add(
      {
        id: this.statementId(),
        type: "AccDescr",
        range: { start: this.range(open).start, end: this.range(close).end },
        text: text ?? ""
      },
      "accDescr"
    );
  }
};
function description(text, title) {
  return title ? text : text.replace(/\n\s+/g, "\n");
}

// diagram-timeline/src/parser/detect.ts
function detectTimeline(src, pre = preprocess(src)) {
  return src.startsWith("timeline", diagramStart(src, pre));
}

// diagram-timeline/src/render/render.ts
var DASH = "5, 5";
var FIRST_LINE_EM = 1;
function renderTimeline(model, layout, ctx, w) {
  const slots = [
    ...layout.sections.map((s) => s.slot),
    ...layout.periods.flatMap((p) => [p.slot, ...p.events.map((e) => e.slot)])
  ];
  const paint = paints(ctx, layout.title !== void 0, slots);
  const scene = { w, model, layout, ctx, paint };
  warnUnreadPalettes(ctx);
  openRoot(scene);
  if (layout.direction === "TD") drawAxis(scene);
  drawSections(scene);
  drawPeriods(scene);
  drawTitle(scene);
  if (layout.direction === "LR") drawAxis(scene);
  w.close();
}
function openRoot({ w, layout, ctx, model }) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  const fontSize = theme2.length("fontSize");
  openSvgRoot(w, ctx, {
    name: "timeline",
    viewBox: layout.bounds,
    maxWidth: config.timeline?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": font,
      "font-size": fontSize
    }
  });
}
var sectionClass = (slot) => slot % PALETTE_SLOTS - 1;
function drawNode(scene, box, paint, offset, ast) {
  const { w } = scene;
  const n = sectionClass(box.slot);
  w.open("g", {
    class: `timeline-node section-${n}`,
    "data-id": box.ast,
    "data-ast": ast,
    "data-color-id": paint.colorId
  });
  w.leaf("path", {
    class: "node-bkg",
    d: boxPath(scene, box),
    fill: paint.fill,
    stroke: paint.stroke,
    "stroke-width": paint.strokeWidth,
    filter: paint.stroke === void 0 ? void 0 : scene.paint.shadow
  });
  const bottom = box.y + box.height;
  if (paint.rule)
    w.leaf("line", {
      class: `node-line-${n}`,
      x1: box.x,
      y1: bottom,
      x2: box.x + box.width,
      y2: bottom,
      stroke: paint.rule.stroke,
      "stroke-width": paint.rule.width
    });
  const label = box.label;
  const lead = scene.ctx.theme.number("fontSize") * FIRST_LINE_EM;
  const top = box.y + offset + lead - label.lineHeight / 2;
  w.label(label, box.x + box.width / 2, top + label.height / 2, {
    "data-id": box.ast,
    fill: paint.text,
    ...scene.paint.label
  });
  w.close();
}
function boxPath(scene, b) {
  const r = Math.max(0, Math.min(scene.paint.radius, b.width / 2, b.height / 2));
  const x2 = b.x + b.width;
  const y2 = b.y + b.height;
  const p = scene.w.path().moveTo(b.x, y2);
  if (r > 0)
    p.lineTo(b.x, b.y + r).quadTo(b.x, b.y, b.x + r, b.y).lineTo(x2 - r, b.y).quadTo(x2, b.y, x2, b.y + r);
  else p.lineTo(b.x, b.y).lineTo(x2, b.y);
  return p.lineTo(x2, y2).close().done();
}
function drawSections(scene) {
  const { paint } = scene;
  for (const s of scene.layout.sections) {
    drawNode(scene, s, paint.box(s.slot), paint.labelOffset(s.padding), s.ast);
  }
}
function drawPeriods(scene) {
  const { w, layout, paint } = scene;
  const byPeriod = /* @__PURE__ */ new Map();
  for (const c of layout.connectors) {
    const list = byPeriod.get(c.period) ?? [];
    list.push(c);
    byPeriod.set(c.period, list);
  }
  layout.periods.forEach((p, i) => {
    const connectors = byPeriod.get(i) ?? [];
    w.open("g", { class: "taskWrapper", "data-id": p.ast, "data-ast": p.ast });
    drawNode(scene, p, paint.box(p.slot), paint.labelOffset(p.padding));
    w.close();
    const byEvent = /* @__PURE__ */ new Map();
    if (layout.direction === "LR") for (const c of connectors) drawConnector(scene, c, p.ast);
    else
      for (const c of connectors) {
        const list = byEvent.get(c.event ?? -1) ?? [];
        list.push(c);
        byEvent.set(c.event ?? -1, list);
      }
    p.events.forEach((e, k) => {
      w.open("g", { class: "eventWrapper", "data-id": e.ast, "data-ast": e.ast });
      drawNode(scene, e, paint.event(e.slot), paint.eventLabelOffset(e.padding));
      w.close();
      for (const c of byEvent.get(k) ?? []) drawConnector(scene, c, e.ast);
    });
  });
}
function drawConnector(scene, c, id) {
  scene.w.open("g", { class: "lineWrapper", "data-id": id });
  drawLine(scene, c, true);
  scene.w.close();
}
function drawLine(scene, l, dashed) {
  const { w, paint } = scene;
  w.leaf("line", {
    x1: l.x1,
    y1: l.y1,
    x2: l.x2,
    y2: l.y2,
    stroke: paint.line,
    "stroke-width": l.width,
    "stroke-dasharray": dashed ? DASH : void 0
  });
  const { tip, left, right } = l.arrow;
  w.leaf("path", {
    class: "arrowhead",
    d: w.path().moveTo(left.x, left.y).lineTo(tip.x, tip.y).lineTo(right.x, right.y).close().done(),
    fill: paint.line
  });
}
function drawAxis(scene) {
  scene.w.open("g", { class: "lineWrapper" });
  drawLine(scene, scene.layout.axis, false);
  scene.w.close();
}
function drawTitle(scene) {
  const t = scene.layout.title;
  if (!t) return;
  const { common } = TIMELINE_METRICS;
  const fontSize = scene.ctx.theme.number("fontSize");
  const size = fontSizePx(common.titleFontSize, fontSize);
  scene.w.label({ ...t.text, left: true }, t.x + t.text.width / 2, t.y + t.height / 2, {
    class: "timeline-title",
    fill: scene.paint.title,
    "font-size": size,
    "font-weight": String(common.titleFontWeight)
  });
}

// diagram-timeline/src/labels.ts
function timelineLabels(model) {
  return [
    ...model.title === void 0 ? [] : [model.title],
    ...model.sections.map((s) => s.text),
    ...model.periods.flatMap((p) => [p.text, ...p.events.map((e) => e.text)])
  ];
}

// diagram-timeline/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("timelineRadius tlr length - timelineLabelOffset tlo padding - timelineEventLabelShift tle length - timelineScaleColors tls flag - timelineTintedBoxes tlt flag - timelineSlotFill0 tlf0 color - timelineSlotFill1 tlf1 color - timelineSlotFill2 tlf2 color - timelineSlotFill3 tlf3 color - timelineSlotFill4 tlf4 color - timelineSlotFill5 tlf5 color - timelineSlotFill6 tlf6 color - timelineSlotFill7 tlf7 color - timelineSlotFill8 tlf8 color - timelineSlotFill9 tlf9 color - timelineSlotFill10 tlf10 color - timelineSlotFill11 tlf11 color - timelineSlotBorder0 tlb0 color - timelineSlotBorder1 tlb1 color - timelineSlotBorder2 tlb2 color - timelineSlotBorder3 tlb3 color - timelineSlotBorder4 tlb4 color - timelineSlotBorder5 tlb5 color - timelineSlotBorder6 tlb6 color - timelineSlotBorder7 tlb7 color - timelineSlotBorder8 tlb8 color - timelineSlotBorder9 tlb9 color - timelineSlotBorder10 tlb10 color - timelineSlotBorder11 tlb11 color -");

// diagram-timeline/src/theme/table.ts
var perSlot = (fill, border) => Object.fromEntries(
  Array.from({ length: 12 }, (_, n) => n).flatMap((n) => [
    [`timelineSlotFill${n}`, fill(n)],
    [`timelineSlotBorder${n}`, border(n)]
  ])
);
var PLAIN = perSlot(
  () => "mainBkg",
  (n) => `slot(borderColorArray, ${n}, nodeBorder)`
);
var TINTS = perSlot(slotTint, slotOutline);
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: { light: PLAIN },
  families: {
    classic: {
      tokens: {
        timelineRadius: 5,
        timelineLabelOffset: "0.5 * padding",
        timelineEventLabelShift: 0,
        timelineScaleColors: true,
        timelineTintedBoxes: false
      }
    },
    redux: {
      tokens: {
        timelineRadius: 0,
        timelineLabelOffset: "padding",
        timelineEventLabelShift: 3,
        timelineScaleColors: false,
        timelineTintedBoxes: false
      }
    },
    indigo: { fallback: "redux", tokens: { timelineTintedBoxes: true }, rules: TINTS },
    neo: { fallback: "classic" }
  }
};

// diagram-timeline/src/plugin.ts
var timeline = {
  id: "timeline",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  detector: (text) => detectTimeline(text),
  parse: (text, ctx) => parseTimeline(text, {
    preprocessed: ctx.preprocessed,
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
  }),
  labels: timelineLabels,
  theme,
  layout: (model, ctx) => layoutTimeline(model, ctx),
  render: (model, layout, ctx, w) => renderTimeline(model, layout, ctx, w)
};
export {
  timeline as default,
  timeline
};
