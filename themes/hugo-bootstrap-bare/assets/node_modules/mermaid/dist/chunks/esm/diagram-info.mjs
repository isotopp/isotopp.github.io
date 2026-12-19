import {
  RuleLexer,
  RuleParser,
  commonTrivia,
  textProbeMode,
  textStatements,
  unreadAccessibility
} from "./chunk-T4GDGNTR.mjs";
import "./chunk-DVTCHOR2.mjs";
import "./chunk-JDRM4BCB.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  STOP2 as STOP,
  kindSet,
  openSvgRoot
} from "./chunk-VWTZUDWZ.mjs";
import {
  diagramStart,
  preprocess
} from "./chunk-MY6BSTRB.mjs";

// diagram-info/src/layout.ts
var INFO_METRICS = {
  width: 400,
  height: 100,
  x: 100,
  y: 40,
  fontSize: 32,
  /** v12 sets no weight: normal. */
  weight: 400
};
function layoutInfo(ctx) {
  const m = INFO_METRICS;
  const text = `v${ctx.version}`;
  const font = {
    family: ctx.theme.value("fontFamily"),
    size: m.fontSize,
    weight: m.weight
  };
  const half = ctx.measurer.width(text, font, 0) / 2;
  const { ascent, descent } = ctx.measurer.metrics(font);
  const left = Math.min(0, m.x - half);
  const top = Math.min(0, m.y - ascent);
  const right = Math.max(m.width, m.x + half);
  const bottom = Math.max(m.height, m.y + descent);
  return {
    text,
    x: m.x,
    y: m.y,
    fontSize: m.fontSize,
    bounds: { x: left, y: top, width: right - left, height: bottom - top }
  };
}

// diagram-info/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** The `showInfo` keyword. */
  ShowInfo: F,
  /** The `info` keyword. */
  Info: F + 1,
  /** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
  AccDescr: F + 2,
  /** `accTitle: …` to `%%` or the line end, with the blanks before it. */
  AccTitle: F + 3,
  /** `title …` to `%%` or the line end, with the blanks before it. */
  Title: F + 4,
  /** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
  Yaml: F + 5
};
var INFO_TRIVIA = /* @__PURE__ */ kindSet(
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.Yaml
);
var LANGIUM_NAMES = {
  [T.ShowInfo]: "showInfo",
  [T.Info]: "info",
  [T.AccDescr]: "ACC_DESCR",
  [T.AccTitle]: "ACC_TITLE",
  [T.Title]: "TITLE",
  [Kind.Newline]: "NEWLINE",
  [T.Yaml]: "YAML",
  [Kind.Directive]: "DIRECTIVE",
  [Kind.Comment]: "SINGLE_LINE_COMMENT",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-info/src/parser/lexer.ts
var OPTIONS = {
  accDescr: T.AccDescr,
  accTitle: T.AccTitle,
  title: T.Title,
  yaml: T.Yaml,
  charsPerToken: 8
};
function lex(src, from, view) {
  return new InfoLexer(src, from, view, OPTIONS).run();
}
var InfoLexer = class extends RuleLexer {
  tail = commonTrivia(
    this.text,
    this.match.bind(this),
    this.directiveOrComment.bind(this),
    this.yaml.bind(this)
  );
  /** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
  scan(p) {
    const c = this.text.charCodeAt(p);
    let e = this.keyword("showInfo", p, T.ShowInfo);
    if (e < 0) e = this.keyword("info", p, T.Info);
    if (e < 0) e = this.accessibility(p);
    return e < 0 ? this.tail(p, c) : e;
  }
};

// diagram-info/src/parser/parser.ts
var TEXT = [T.Title, T.AccTitle, T.AccDescr];
var DOC = [...TEXT, Kind.Newline, Kind.EOF];
var AFTER_INFO = [T.ShowInfo, ...DOC];
var HEAD = [T.Info, Kind.Newline];
var TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
var EXPECTED = new ExpectedTable([
  ["`info`", [T.Info]],
  ["`showInfo`", [T.ShowInfo]],
  ["`title`, `accTitle:` or `accDescr`", TEXT],
  ["a line break", [Kind.Newline]],
  ["the end of the text", [Kind.EOF]]
]);
var ONE_PER_LINE = "put each statement on a line of its own";
var ONLY = "an info diagram holds `info`, an optional `showInfo`, and `title`, `accTitle:` or `accDescr` statements";
function parseInfo(src, options = {}) {
  return new InfoParser(src, options).parse();
}
var GRAMMAR = {
  lex,
  trivia: INFO_TRIVIA,
  probeMode: /* @__PURE__ */ textProbeMode({ texts: TEXTS, accDescr: T.AccDescr }),
  expected: EXPECTED,
  statements: TEXT,
  onePerLine: ONE_PER_LINE
};
var InfoParser = class extends RuleParser {
  constructor(src, options) {
    const given = options.preprocessed;
    super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
    this.options = options;
  }
  children = [];
  showInfo = false;
  /** The last in-text value of each (v12's Langium assignments: the last one wins). */
  texts = { title: "", accTitle: "", accDescr: "" };
  parse() {
    this.statement(() => this.header());
    this.document();
    return this.finish({ showInfo: this.showInfo }, this.texts, this.children, this.options);
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** Text no token rule matched: an unclosed `accDescr {`, `accTitle` without `:`, or a word. */
  unmatched(where) {
    const { st } = this;
    const text = this.raw();
    if (unreadAccessibility(st.diagnostics, text, where)) throw STOP;
    const shown = text.length > 24 ? `${text.slice(0, 24)}\u2026` : text;
    st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected text \`${shown}\`; ${ONLY}.`, where);
    throw STOP;
  }
  failHint() {
    const k = this.kind();
    if (k === T.ShowInfo)
      return "`showInfo` goes once, after `info` and before any other statement";
    if (k === T.Info) return "a diagram has one `info`, at its start";
    if (TEXT.includes(k)) return ONE_PER_LINE;
    return void 0;
  }
  // ---- rules --------------------------------------------------------------------------
  /** `NEWLINE* "info" NEWLINE* ("showInfo")?` (the `NEWLINE*` after it is the document's). */
  header() {
    this.skipNewlines(HEAD);
    const range = this.range(this.expect(T.Info));
    const node = { id: "info", type: "Header", range, showInfo: false };
    this.children.push(node);
    this.skipNewlines(AFTER_INFO);
    if (this.kind() === T.ShowInfo) {
      range.end = this.range(this.i++).end;
      this.showInfo = node.showInfo = true;
    }
    this.st.statement("header", range);
  }
  /** `TitleAndAccessibilities? EOF`, with the line breaks between. */
  document() {
    this.eachLine(DOC, (k) => {
      const text = TEXTS[k];
      if (text) this.textStatement(text, this.texts, this.children);
      else this.fail(DOC);
    });
  }
};

// diagram-info/src/parser/detect.ts
function detectInfo(src, pre = preprocess(src)) {
  return src.startsWith("info", diagramStart(src, pre));
}

// diagram-info/src/render.ts
function renderInfo(model, layout, ctx, w) {
  const fill = ctx.theme.color("textColor");
  openRoot(model, layout, ctx, w);
  w.open("text", {
    class: "version",
    "data-ast": "info",
    x: layout.x,
    y: layout.y,
    "font-size": layout.fontSize,
    "text-anchor": "middle",
    fill
  });
  w.text(layout.text);
  w.close();
  w.close();
}
function openRoot(model, layout, ctx, w) {
  const { theme } = ctx;
  const { x, y } = layout.bounds;
  const width = Math.ceil(layout.bounds.width);
  const height = Math.ceil(layout.bounds.height);
  const font = theme.font();
  openSvgRoot(w, ctx, {
    name: "info",
    viewBox: [x, y, width, height],
    maxWidth: true,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: { "font-family": font }
  });
}

// diagram-info/src/plugin.ts
var info = {
  id: "info",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  detector: (text) => detectInfo(text),
  parse: (text, ctx) => parseInfo(text, { preprocessed: ctx.preprocessed }),
  layout: (_model, ctx) => layoutInfo(ctx),
  render: (model, layout, ctx, w) => renderInfo(model, layout, ctx, w)
};
export {
  info as default,
  info
};
