import {
  RuleLexer,
  RuleParser,
  commonTrivia,
  textProbeMode,
  textStatements,
  unreadAccessibility
} from "./chunk-T4GDGNTR.mjs";
import {
  isMarkdownString,
  stringValue
} from "./chunk-DVTCHOR2.mjs";
import "./chunk-JDRM4BCB.mjs";
import {
  pieSum
} from "./chunk-CDYMMRUA.mjs";
import {
  RectUnion
} from "./chunk-NFL4NRHO.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  ID_CONTROL,
  ID_RESERVED,
  Kind,
  STOP2 as STOP,
  centreX,
  centreY,
  idEscaper,
  kindSet,
  layoutLabel,
  openSvgRoot,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  APOSTROPHE,
  COLON,
  DASH,
  DIGIT_0,
  DOT,
  DQUOTE,
  checkLimit,
  diagramStart,
  isDigit,
  pathBuilder,
  preprocess,
  resolveLimits,
  scale,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-pie/src/layout/arc.ts
var TAU = 2 * Math.PI;
var HALF_PI = Math.PI / 2;
var EPSILON = 1e-12;
function pieAngles(values) {
  let sum = 0;
  for (const v of values) if (v > 0) sum += v;
  const k = sum ? TAU / sum : 0;
  const finiteScale = Number.isFinite(k);
  const out = [];
  let a0 = 0;
  for (const v of values) {
    const angle = finiteScale ? v * k : v / sum * TAU;
    const a1 = a0 + (v > 0 ? angle : 0);
    out.push({ startAngle: a0, endAngle: a1 });
    a0 = a1;
  }
  return out;
}
function centroid(a, inner, outer) {
  const r = (inner + outer) / 2;
  const t = (a.startAngle + a.endAngle) / 2 - HALF_PI;
  return { x: Math.cos(t) * r, y: Math.sin(t) * r };
}
function slicePath(a, inner, outer) {
  let r0 = inner;
  let r1 = outer;
  if (r1 < r0) [r0, r1] = [r1, r0];
  const p = pathBuilder();
  const a0 = a.startAngle - HALF_PI;
  const a1 = a.endAngle - HALF_PI;
  const da = Math.abs(a1 - a0);
  const cw = a1 > a0;
  const at = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
  if (!(r1 > EPSILON)) return p.moveTo(0, 0).done();
  if (da > TAU - EPSILON) {
    circle(p, r1, a0, cw);
    if (r0 > EPSILON) circle(p, r0, a1, !cw);
    return p.close().done();
  }
  const [x01, y01] = at(r1, a0);
  const [x11, y11] = at(r1, a1);
  p.moveTo(x01, y01).arcTo(r1, r1, 0, da >= Math.PI, cw, x11, y11);
  if (r0 > EPSILON) {
    const [x10, y10] = at(r0, a1);
    const [x00, y00] = at(r0, a0);
    p.lineTo(x10, y10).arcTo(r0, r0, 0, da >= Math.PI, !cw, x00, y00);
  } else p.lineTo(0, 0);
  return p.close().done();
}
function circle(p, r, t, sweep) {
  const x = r * Math.cos(t);
  const y = r * Math.sin(t);
  p.moveTo(x, y).arcTo(r, r, 0, true, sweep, -x, -y).arcTo(r, r, 0, true, sweep, x, y);
}

// diagram-pie/src/layout/metrics.ts
var HEIGHT = 450;
var MARGIN = 40;
var LEGEND_RECT_SIZE = 18;
var LEGEND_SPACING = 4;
var TITLE_GAP = 50;
var RIGHT_LEGEND_SWATCHES = 12;
var HIGHLIGHT_SCALE = 1.05;
var PIE_METRICS = {
  height: HEIGHT,
  width: HEIGHT,
  margin: MARGIN,
  radius: HEIGHT / 2 - MARGIN,
  swatch: LEGEND_RECT_SIZE,
  row: LEGEND_RECT_SIZE + LEGEND_SPACING,
  legendTextX: LEGEND_RECT_SIZE + LEGEND_SPACING,
  legendTextY: LEGEND_RECT_SIZE - LEGEND_SPACING,
  rightLegendX: RIGHT_LEGEND_SWATCHES * LEGEND_RECT_SIZE,
  columnGap: LEGEND_RECT_SIZE + LEGEND_SPACING,
  titleY: (HEIGHT - TITLE_GAP) / 2,
  highlightScale: HIGHLIGHT_SCALE
};
var NORMAL_WEIGHT = 400;
var PIE_OPTIONS = {
  /** `textPosition`: the percentages at 0.75 of the radius. */
  textPosition: 0.75,
  /** `donutHole` counts only in (0, 0.9]. */
  maxDonutHole: 0.9
};
var PIE_COLOURS = 12;
var PERCENT = 100;
var MIN_PERCENT = 1;

// diagram-pie/src/layout/layout.ts
var ignoreWarning = () => void 0;
var POSITIONS = /* @__PURE__ */ new Set(["top", "bottom", "left", "right", "center"]);
function labelMeasurer(ctx) {
  const inline = ctx.inline ? { inline: ctx.inline } : {};
  const reading = {
    config: ctx.config,
    warn: ctx.warn ?? ignoreWarning,
    ...inline
  };
  return (text, f, suffix = "", markdown = false) => {
    const written = markdown ? text.slice(1, -1) : text;
    const source = readLabel(written, { markdown }, reading);
    return layoutLabel(source.text + suffix, f, Infinity, ctx.measurer, { ...inline, ...source });
  };
}
function layoutPie(model, ctx) {
  const family = ctx.theme.value("fontFamily");
  const font = (size) => ({ family, size, weight: NORMAL_WEIGHT });
  const fonts = {
    title: font(ctx.theme.number("pieTitleTextSize")),
    section: font(ctx.theme.number("pieSectionTextSize")),
    legend: font(ctx.theme.number("pieLegendTextSize"))
  };
  const measure = labelMeasurer(ctx);
  const outerStrokeWidth = ctx.theme.number("pieOuterStrokeWidth");
  const strokeWidth = ctx.theme.number("pieStrokeWidth");
  const { textPosition, donut, position, highlight, hover } = optionsOf(ctx.config.pie ?? {});
  const { sections } = model;
  const legendText = sections.map(
    (s) => measure(s.label, fonts.legend, model.showData ? ` [${s.value}]` : "", s.markdown)
  );
  let longest = 0;
  for (const t of legendText) if (t.width > longest) longest = t.width;
  const title = model.title === void 0 ? void 0 : measure(model.title, fonts.title);
  const pitches = legendText.map((t) => PIE_METRICS.row + extraLines(t));
  const columns = legendColumns(pitches, position === "center" ? Infinity : 2 * PIE_METRICS.radius);
  const columnPitch = PIE_METRICS.legendTextX + longest + PIE_METRICS.columnGap;
  const spread = (columns.count - 1) * columnPitch;
  const middle = PIE_METRICS.width / 2;
  const { rowX, rowY, shift, chartWidth, chartHeight } = legendPlace(position, {
    height: columns.height,
    longest,
    spread
  });
  const center = { x: middle + shift.x, y: PIE_METRICS.height / 2 + shift.y };
  const { unit, sum } = pieSum(sections.map((s) => s.value));
  const share = (v) => v / unit / sum * PERCENT;
  const shown = sections.map((s, index) => ({ s, index })).filter(({ s }) => share(s.value) >= MIN_PERCENT);
  const angles = pieAngles(shown.map(({ s }) => s.value / unit));
  const textRadius = PIE_METRICS.radius * textPosition;
  const slices = shown.map(({ s, index }, i) => {
    const a = angles[i];
    const c = centroid(a, textRadius, textRadius);
    const anchor = { x: center.x + c.x, y: center.y + c.y };
    const text = measure(`${share(s.value).toFixed(0)}%`, fonts.section);
    return {
      index,
      ast: s.astId,
      label: s.label,
      value: s.value,
      startAngle: a.startAngle,
      endAngle: a.endAngle,
      colour: index % PIE_COLOURS,
      anchor,
      percent: placed(text, anchor.x - text.width / 2, anchor.y),
      highlighted: !hover && highlight !== "" && s.label === highlight
    };
  });
  const top = PIE_METRICS.height / 2 + rowY;
  let rowTop = top;
  const legend = sections.map((s, index) => {
    const column = columns.column[index];
    if (column !== columns.column[index - 1]) rowTop = top;
    const x = middle + rowX + column * columnPitch;
    const y = rowTop;
    rowTop += pitches[index];
    return {
      index,
      ast: s.astId,
      colour: index % PIE_COLOURS,
      swatch: { x, y, width: PIE_METRICS.swatch, height: PIE_METRICS.swatch },
      label: placed(legendText[index], x + PIE_METRICS.legendTextX, y + PIE_METRICS.legendTextY)
    };
  });
  const titleX = columns.count > 1 ? center.x : middle;
  const titleBox = title && placed(title, titleX - title.width / 2, PIE_METRICS.height / 2 - PIE_METRICS.titleY - extraLines(title));
  const outerRadius = PIE_METRICS.radius + outerStrokeWidth / 2;
  const box = new Box();
  const titleWidth = title?.width ?? 0;
  box.add({ x: 0, y: 0, width: chartWidth, height: chartHeight });
  box.add({ x: titleX - titleWidth / 2, y: 0, width: titleWidth, height: 0 });
  box.circle(center, outerRadius + outerStrokeWidth / 2);
  box.circle(center, PIE_METRICS.radius + strokeWidth / 2);
  if (slices.some((s) => s.highlighted))
    box.circle(center, (PIE_METRICS.radius + strokeWidth / 2) * PIE_METRICS.highlightScale);
  for (const s of slices) box.add(s.percent);
  for (const r of legend) {
    box.add(r.swatch);
    box.add(r.label);
  }
  if (titleBox) box.add(titleBox);
  return {
    center,
    radius: PIE_METRICS.radius,
    innerRadius: donut * PIE_METRICS.radius,
    textRadius,
    outerRadius,
    outerStrokeWidth,
    strokeWidth,
    slices,
    legend,
    ...titleBox ? { title: titleBox } : {},
    hover,
    highlightScale: PIE_METRICS.highlightScale,
    fonts,
    bounds: box.rect()
  };
}
function optionsOf(pie2) {
  const tp = pie2.textPosition;
  const hole = pie2.donutHole;
  const lp = pie2.legendPosition;
  const highlight = typeof pie2.highlightSlice === "string" ? pie2.highlightSlice : "";
  return {
    textPosition: typeof tp === "number" && Number.isFinite(tp) ? tp : PIE_OPTIONS.textPosition,
    donut: typeof hole === "number" && hole > 0 && hole <= PIE_OPTIONS.maxDonutHole ? hole : 0,
    position: typeof lp === "string" && POSITIONS.has(lp) ? lp : "right",
    highlight,
    hover: highlight === "hover"
  };
}
function legendColumns(pitches, limit) {
  const column = [];
  let count = 1;
  let at = 0;
  let height = 0;
  for (const p of pitches) {
    if (at > 0 && at + p > limit) {
      count++;
      at = 0;
    }
    column.push(count - 1);
    at += p;
    if (at > height) height = at;
  }
  return { column, count, height };
}
function legendPlace(position, size) {
  const { height: total, longest, spread } = size;
  const centred = -(spread + longest) / 2 - PIE_METRICS.legendTextX;
  const side = PIE_METRICS.width + PIE_METRICS.margin + PIE_METRICS.legendTextX + longest + spread;
  const middle = -total / 2;
  const sideY = Math.max(-PIE_METRICS.radius, middle);
  const none = { x: 0, y: 0 };
  const base = { shift: none, chartWidth: PIE_METRICS.width + PIE_METRICS.margin, chartHeight: PIE_METRICS.height };
  switch (position) {
    case "center":
      return { ...base, rowX: centred, rowY: middle };
    case "top":
      return {
        ...base,
        rowX: centred,
        rowY: -PIE_METRICS.radius,
        shift: { x: 0, y: total + PIE_METRICS.row },
        chartHeight: PIE_METRICS.height + total
      };
    case "bottom":
      return { ...base, rowX: centred, rowY: PIE_METRICS.radius + PIE_METRICS.row, chartHeight: PIE_METRICS.height + total };
    case "left":
      return {
        ...base,
        rowX: -PIE_METRICS.radius - PIE_METRICS.legendTextX,
        rowY: sideY,
        shift: { x: longest + PIE_METRICS.legendTextX + spread, y: 0 },
        chartWidth: side
      };
    case "right":
      return { ...base, rowX: PIE_METRICS.rightLegendX, rowY: sideY, chartWidth: side };
  }
}
function extraLines(text) {
  return Math.max(0, text.height - text.lineHeight);
}
function placed(text, x, baseline) {
  return { x, y: baseline - text.baseline, width: text.width, height: text.height, text };
}
var Box = class extends RectUnion {
  circle(c, r) {
    this.add({ x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r });
  }
};

// diagram-pie/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** The `showData` keyword. */
  ShowData: F,
  /** The `pie` keyword. */
  Pie: F + 1,
  Colon: F + 2,
  /** A slice value: `-?[0-9]+\.[0-9]+` or `-?(0|[1-9][0-9]*)`, never followed by `.`. */
  Number: F + 3,
  /** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
  AccDescr: F + 4,
  /** `accTitle: …` to `%%` or the line end, with the blanks before it. */
  AccTitle: F + 5,
  /** `title …` to `%%` or the line end, with the blanks before it. */
  Title: F + 6,
  /** A `"…"` or `'…'` string; `\` escapes any character but a line end. */
  String: F + 7,
  /** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
  Yaml: F + 8
};
var PIE_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml);
var LANGIUM_NAMES = {
  [T.ShowData]: "showData",
  [T.Pie]: "pie",
  [T.Colon]: ":",
  [T.Number]: "NUMBER_PIE",
  [T.AccDescr]: "ACC_DESCR",
  [T.AccTitle]: "ACC_TITLE",
  [T.Title]: "TITLE",
  [T.String]: "STRING",
  [Kind.Newline]: "NEWLINE",
  [T.Yaml]: "YAML",
  [Kind.Directive]: "DIRECTIVE",
  [Kind.Comment]: "SINGLE_LINE_COMMENT",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-pie/src/parser/lexer.ts
var OPTIONS = {
  accDescr: T.AccDescr,
  accTitle: T.AccTitle,
  title: T.Title,
  string: T.String,
  yaml: T.Yaml,
  charsPerToken: 8
};
function lex(src, from, view) {
  return new PieLexer(src, from, view, OPTIONS).run();
}
var PieLexer = class extends RuleLexer {
  /** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
  scan(p) {
    const c = this.text.charCodeAt(p);
    let e = this.keyword("showData", p, T.ShowData);
    if (e < 0) e = this.keyword("pie", p, T.Pie);
    if (e < 0 && c === COLON) e = this.match(T.Colon, p + 1);
    if (e < 0 && (c === DASH || isDigit(c))) e = this.number(p);
    if (e < 0) e = this.accessibility(p);
    if (e < 0 && (c === DQUOTE || c === APOSTROPHE)) e = this.string(p, c);
    return e < 0 ? this.tail(p, c) : e;
  }
  // --- Rules --------------------------------------------------------------------------------
  /**
   * NUMBER_PIE: `-?[0-9]+\.[0-9]+(?!\.)` or `-?(0|[1-9][0-9]*)(?!\.)`, with the regex's
   * backtracking: a digit run before a `.` gives up its last digit (`1.23.` is `1.2`, `12.` is
   * `1`).
   */
  number(p) {
    const { text } = this;
    const s = text.charCodeAt(p) === DASH ? p + 1 : p;
    if (!isDigit(text.charCodeAt(s))) return -1;
    const d = this.digits(s);
    if (text.charCodeAt(d) === DOT && isDigit(text.charCodeAt(d + 1))) {
      const f = this.digits(d + 1);
      if (text.charCodeAt(f) !== DOT) return this.match(T.Number, f);
      if (f - (d + 1) >= 2) return this.match(T.Number, f - 1);
    }
    if (text.charCodeAt(s) === DIGIT_0) {
      return text.charCodeAt(s + 1) === DOT ? -1 : this.match(T.Number, s + 1);
    }
    if (text.charCodeAt(d) !== DOT) return this.match(T.Number, d);
    return d - s >= 2 ? this.match(T.Number, d - 1) : -1;
  }
  tail = commonTrivia(
    this.text,
    this.match.bind(this),
    this.directiveOrComment.bind(this),
    this.yaml.bind(this)
  );
};

// diagram-pie/src/parser/parser.ts
var TEXT = [T.Title, T.AccTitle, T.AccDescr];
var STATEMENT = [T.String, ...TEXT];
var DOC = [...STATEMENT, Kind.Newline, Kind.EOF];
var AFTER_PIE = [T.ShowData, ...DOC];
var HEAD = [T.Pie, Kind.Newline];
var PROBE_FOLLOWS = kindSet(T.Colon, T.String);
var TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
var EXPECTED = new ExpectedTable([
  ["`pie`", [T.Pie]],
  ["`showData`", [T.ShowData]],
  ['a section such as `"Dogs" : 42`', [T.String]],
  ["`title`, `accTitle:` or `accDescr`", TEXT],
  ["`:` and a value", [T.Colon]],
  ["a value such as `42` or `3.5`", [T.Number]],
  ["a line break", [Kind.Newline]],
  ["the end of the text", [Kind.EOF]]
]);
var ONE_PER_LINE = "put each section and statement on a line of its own";
var esc = /* @__PURE__ */ idEscaper(`${ID_RESERVED}${ID_CONTROL}`);
function parsePie(src, options = {}) {
  return new PieParser(src, options).parse();
}
var GRAMMAR = {
  lex,
  trivia: PIE_TRIVIA,
  probeFollows: PROBE_FOLLOWS,
  probeMode: /* @__PURE__ */ textProbeMode({
    texts: TEXTS,
    accDescr: T.AccDescr,
    string: T.String
  }),
  expected: EXPECTED,
  statements: STATEMENT,
  onePerLine: ONE_PER_LINE
};
var PieParser = class extends RuleParser {
  constructor(src, options) {
    const given = options.preprocessed;
    super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
    this.options = options;
  }
  children = [];
  /** The model's sections by label: the first non-negative occurrence (D226). */
  byLabel = /* @__PURE__ */ new Map();
  sections = [];
  showData = false;
  /** The sections read so far, repeats included (the node cap counts them). */
  slices = 0;
  /** The last in-text value of each (v12's Langium assignments: the last one wins). */
  texts = { title: "", accTitle: "", accDescr: "" };
  parse() {
    this.statement(() => this.header());
    this.document();
    const fields = {
      showData: this.showData,
      sections: Object.freeze(this.sections),
      ...this.options.claims?.includes("hover") ? { hoverClaimed: true } : {}
    };
    return this.finish(fields, this.texts, this.children, this.options);
  }
  // ---- tokens -------------------------------------------------------------------------
  /** Whether {@link id} handed out more than one id for `base`. */
  repeated(base) {
    return (this.mentions.get(base) ?? 0) > 1;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** Text no token rule matched: an unclosed string or `accDescr {`, or stray characters. */
  unmatched(where) {
    this.unclosedString(where);
    const { st } = this;
    const text = this.raw();
    if (unreadAccessibility(st.diagnostics, text, where)) throw STOP;
    let why = "";
    if (text === ";") why = `; \`;\` does not end a statement in a pie chart: ${ONE_PER_LINE}`;
    else if (/^[0-9]/.test(text)) {
      why = "; a value is a number such as `42` or `3.5`, with digits on both sides of a `.`";
    }
    this.unexpectedChar(where, text, why);
  }
  failHint() {
    const k = this.kind();
    if (k === T.Number) return "a value has no leading zeros, and only one per section";
    if (k === T.ShowData) return "`showData` goes on the `pie` line, right after `pie`";
    if (k === T.Pie) return "a chart has one `pie`, at its start";
    if (STATEMENT.includes(k)) return ONE_PER_LINE;
    return void 0;
  }
  // ---- rules --------------------------------------------------------------------------
  /** `NEWLINE* "pie" "showData"?` */
  header() {
    this.skipNewlines(HEAD);
    const pie2 = this.expect(T.Pie);
    const range = this.range(pie2);
    this.tested(AFTER_PIE);
    if (this.kind() === T.ShowData) {
      range.end = this.range(this.i++).end;
      this.showData = true;
    }
    this.st.statement("header", range);
    this.children.push({ id: "pie", type: "Header", range, showData: this.showData });
  }
  /** `(TitleAndAccessibilities | PieSection | NEWLINE)* EOF` */
  document() {
    this.eachLine(DOC, (k) => {
      if (k === T.String) this.section();
      else {
        const text = TEXTS[k];
        if (text) this.textStatement(text, this.texts, this.children);
        else this.fail(DOC);
      }
    });
  }
  /** `PieSection: STRING ":" NUMBER_PIE EOL` */
  section() {
    const s = this.i++;
    this.expect(T.Colon, 'write a section as `"label" : value`, e.g. `"Dogs" : 42`');
    const v = this.expect(T.Number);
    const labelRange = this.range(s);
    const valueRange = this.range(v);
    const raw = this.raw(s);
    const label = stringValue(raw);
    const mark = isMarkdownString(raw) ? { markdown: true } : {};
    const value = Number(this.raw(v));
    const range = { start: labelRange.start, end: valueRange.end };
    const base = `slice:${esc(label)}`;
    const id = this.id(base);
    const node = { id, type: "Slice", range, label, labelRange, value, valueRange };
    this.children.push(node);
    this.st.statement("slice", range);
    checkLimit(
      this.st.diagnostics,
      "maxNodes",
      ++this.slices,
      this.options.maxNodes,
      "sections",
      range
    );
    this.st.symbol(label, "slice", labelRange, this.repeated(base) ? "ref" : "def");
    const { diagnostics } = this.st;
    if (value < 0) {
      diagnostics.error(
        "PIE_NEGATIVE_VALUE",
        `"${label}" has invalid value: ${value}. Negative values are not allowed in pie charts. All slice values must be >= 0.`,
        valueRange
      );
    } else if (!Number.isFinite(value)) {
      diagnostics.warning(
        "PIE_VALUE_TOO_LARGE",
        `"${label}" has a value too large to draw: the section is left out. Slice values must be below 1.8e308.`,
        valueRange
      );
    } else {
      const first = this.byLabel.get(label);
      if (first) {
        diagnostics.warning(
          "PIE_DUPLICATE_SLICE",
          `Section "${label}" is repeated: the value ${value} is ignored and the first value, ${first.value}, is kept. Give each section its own label.`,
          range
        );
      } else {
        const section = Object.freeze({ label, ...mark, value, astId: id });
        this.byLabel.set(label, section);
        this.sections.push(section);
      }
    }
    this.lineEnd();
  }
};

// diagram-pie/src/parser/detect.ts
function detectPie(src, pre = preprocess(src)) {
  return src.startsWith("pie", diagramStart(src, pre));
}

// diagram-pie/src/render/paint.ts
var UNSET = "currentColor";
function paints(theme2, slots, title, empty = false) {
  const fills = /* @__PURE__ */ new Map();
  for (const s of slots)
    if (!fills.has(s)) {
      const at = s % PIE_COLOURS;
      const fill = theme2.color(`pie${at + 1}`);
      const name = `pieStroke${at + 1}`;
      fills.set(s, theme2.value(name) === UNSET ? { fill } : { fill, stroke: theme2.color(name) });
    }
  const outlined = [...fills.values()].some((f) => f.stroke !== void 0);
  return {
    slot: (c) => fills.get(c),
    legendStrokeWidth: outlined ? theme2.length("pieLegendStrokeWidth") : void 0,
    stroke: theme2.color("pieStrokeColor"),
    outerStroke: empty && theme2.value("pieEmptyStrokeColor") !== UNSET ? theme2.color("pieEmptyStrokeColor") : theme2.color("pieOuterStrokeColor"),
    opacity: theme2.number("pieOpacity"),
    title: title ? theme2.color("pieTitleTextColor") : "currentColor",
    section: theme2.color("pieSectionTextColor"),
    legend: theme2.color("pieLegendTextColor")
  };
}

// diagram-pie/src/render/render.ts
var PIE_HOVER_IGNORED = "PIE_HOVER_IGNORED";
var OPAQUE = 1;
function renderPie(model, layout, ctx, w) {
  if (layout.hover && !model.hoverClaimed)
    ctx.warn({
      code: PIE_HOVER_IGNORED,
      message: 'pie.highlightSlice "hover" is accepted but draws nothing extra: the SVG has no hover styles',
      path: "pie.highlightSlice"
    });
  const paint = paints(
    ctx.theme,
    layout.legend.map((r) => r.colour),
    layout.title !== void 0,
    layout.slices.length === 0
  );
  openRoot(model, layout, ctx, w);
  drawPie(layout, paint, w);
  if (layout.title)
    w.label(layout.title.text, centreX(layout.title), centreY(layout.title), {
      class: "pieTitleText",
      fill: paint.title,
      "font-size": layout.fonts.title.size
    });
  for (const row of layout.legend) {
    w.open("g", { class: "legend", "data-id": row.ast, "data-ast": row.ast });
    const { fill, stroke } = paint.slot(row.colour);
    w.leaf("rect", {
      ...row.swatch,
      fill,
      stroke: stroke ?? fill,
      "stroke-width": stroke === void 0 ? void 0 : paint.legendStrokeWidth
    });
    w.label({ ...row.label.text, left: true }, centreX(row.label), centreY(row.label), {
      fill: paint.legend,
      "font-size": layout.fonts.legend.size
    });
    w.close();
  }
  w.close();
}
function drawPie(layout, paint, w) {
  const { center } = layout;
  w.open("g", { transform: translate(center.x, center.y) });
  w.leaf("circle", {
    class: "pieOuterCircle",
    cx: 0,
    cy: 0,
    r: layout.outerRadius,
    fill: "none",
    stroke: paint.outerStroke,
    "stroke-width": layout.outerStrokeWidth
  });
  const marked = layout.hover ? "pieCircle highlightedOnHover" : "pieCircle highlighted";
  for (const s of layout.slices) {
    const highlighted = s.highlighted;
    const slot = paint.slot(s.colour);
    w.leaf("path", {
      class: layout.hover || highlighted ? marked : "pieCircle",
      "data-id": s.ast,
      d: slicePath(s, layout.innerRadius, layout.radius),
      transform: highlighted ? scale(layout.highlightScale) : void 0,
      fill: slot.fill,
      stroke: slot.stroke ?? paint.stroke,
      "stroke-width": layout.strokeWidth,
      opacity: highlighted ? OPAQUE : paint.opacity
    });
  }
  for (const s of layout.slices)
    w.label(s.percent.text, centreX(s.percent) - center.x, centreY(s.percent) - center.y, {
      class: "slice",
      "data-id": s.ast,
      fill: paint.section,
      "font-size": layout.fonts.section.size
    });
  w.close();
}
function openRoot(model, layout, ctx, w) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  openSvgRoot(w, ctx, {
    name: "pie",
    viewBox: layout.bounds,
    maxWidth: config.pie?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: { "font-family": font }
  });
}

// diagram-pie/src/labels.ts
function pieLabels(model) {
  return [
    ...model.title === void 0 ? [] : [model.title],
    ...model.sections.map((s) => model.showData ? `${s.label} [${s.value}]` : s.label)
  ];
}

// diagram-pie/src/generated/config-defaults.ts
var pieConfigDefaults = {
  "useMaxWidth": true,
  "textPosition": 0.75,
  "donutHole": 0,
  "legendPosition": "right",
  "highlightSlice": ""
};

// diagram-pie/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("pie1 pi1 color - pie2 pi2 color - pie3 pi3 color - pie4 pi4 color - pie5 pi5 color - pie6 pi6 color - pie7 pi7 color - pie8 pi8 color - pie9 pi9 color - pie10 pi10 color - pie11 pi11 color - pie12 pi12 color - pieTitleTextSize pts length - pieTitleTextColor ptc color - pieSectionTextSize pss length - pieSectionTextColor psc color - pieLegendTextSize pls length - pieLegendTextColor plc color - pieStrokeColor pkc color - pieStrokeWidth pkw length - pieOuterStrokeColor poc color - pieOuterStrokeWidth pow length - pieOpacity pop opacity - pieEmptyStrokeColor pkz color - pieStroke1 pk1 color - pieStroke2 pk2 color - pieStroke3 pk3 color - pieStroke4 pk4 color - pieStroke5 pk5 color - pieStroke6 pk6 color - pieStroke7 pk7 color - pieStroke8 pk8 color - pieStroke9 pk9 color - pieStroke10 pk10 color - pieStroke11 pk11 color - pieStroke12 pk12 color - pieLegendStrokeWidth plw length -");

// diagram-pie/src/theme/table.ts
var SIZES = {
  pieTitleTextSize: 25,
  pieSectionTextSize: 17,
  pieLegendTextSize: 17,
  pieStrokeWidth: 2,
  pieOuterStrokeWidth: 2,
  pieOpacity: 0.7,
  // Read only where a slot has an outline of its own (`pieStroke<n>`): the SVG default.
  pieLegendStrokeWidth: 1
};
var STRONG = Array.from(
  { length: 12 },
  (_, i) => i === 3 ? "#c084fc" : `slot(borderColorArray, ${i}, seriesColorArray${i})`
);
var blends = (weight) => Object.fromEntries(STRONG.map((c, i) => [`pie${i + 1}`, `mix(background, ${c}, ${weight}%)`]));
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      ...Object.fromEntries(
        Array.from({ length: 12 }, (_, i) => [`pie${i + 1}`, `seriesColorArray${i}`])
      ),
      pieTitleTextColor: "inline(headingTextColor)",
      pieLegendTextColor: "inline(headingTextColor)",
      pieSectionTextColor: "inline(seriesTextColor)",
      pieStrokeColor: "black",
      pieOuterStrokeColor: "black"
    }
  },
  families: {
    classic: { tokens: SIZES },
    redux: { tokens: SIZES },
    neo: { fallback: "redux" },
    // D909: a slice is its slot's strong colour, mixed into the page, behind an outline of that
    // colour, opaque, with no outer circle; the legend swatches match, and the slice labels take
    // the text ink. An author's `pieStrokeColor` still outlines the slices, and an author's
    // `pie<n>` outlines its own slot.
    indigo: {
      fallback: "redux",
      rules: {
        ...blends(50),
        ...Object.fromEntries(
          STRONG.map((c, i) => [
            `pieStroke${i + 1}`,
            `ifSet(pieStrokeColor, ifSet(pie${i + 1}, ${c}))`
          ])
        ),
        pieSectionTextColor: "textColor",
        // No outer circle shows, but for a pie with no slice to draw: an empty circle, in the
        // author's outer circle colour where they set one.
        pieOuterStrokeColor: "transparent",
        pieEmptyStrokeColor: "ifSet(pieOuterStrokeColor, nodeBorder)"
      },
      tokens: { pieOpacity: 1, pieLegendStrokeWidth: 1.5 },
      dark: { rules: blends(42) }
    }
  }
};

// diagram-pie/src/plugin.ts
var pie = {
  id: "pie",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: pieConfigDefaults,
  detector: (text) => detectPie(text),
  parse: (text, ctx) => parsePie(text, {
    preprocessed: ctx.preprocessed,
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes,
    claims: ctx.claims
  }),
  labels: pieLabels,
  theme,
  layout: (model, ctx) => layoutPie(model, ctx),
  render: (model, layout, ctx, w) => renderPie(model, layout, ctx, w)
};
export {
  pie as default,
  pie
};
