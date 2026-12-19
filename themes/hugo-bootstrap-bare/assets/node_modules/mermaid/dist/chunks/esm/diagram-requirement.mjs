import {
  quotedEntities
} from "./chunk-ZDNX47AY.mjs";
import "./chunk-2Z77URQ4.mjs";
import {
  REQUIREMENT_METRICS,
  angled,
  layoutRequirement,
  linesOf,
  prepareRequirement
} from "./chunk-2CRRNF3G.mjs";
import {
  authoredColours
} from "./chunk-Z4MGY6NP.mjs";
import "./chunk-CPPGG7DI.mjs";
import {
  grownBox
} from "./chunk-5OAFBSC5.mjs";
import {
  StateLexer,
  lowerCode
} from "./chunk-IG4MSXUD.mjs";
import {
  routePath
} from "./chunk-AFUJHNO5.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  edgeLabel
} from "./chunk-ZC4EEVUX.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  ProbeCursor,
  STOP2 as STOP,
  TokenCursor,
  cls,
  codePointEnd,
  cook,
  idEscaper,
  isLineEnd,
  kindSet,
  openSvgRoot,
  paletteSlots,
  sourceView,
  syncTo,
  titleAt,
  titledViewBox
} from "./chunk-VWTZUDWZ.mjs";
import {
  COLON,
  COMMA,
  CR,
  DASH,
  DQUOTE,
  EQUALS,
  GT,
  HASH,
  LBRACE,
  LF,
  LT,
  PERCENT,
  RBRACE,
  SEMI,
  SPACE,
  checkLimit,
  formatList,
  isSpace,
  isWord,
  preprocess,
  pxProfile,
  resolveLimits,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-requirement/src/generated/config-defaults.ts
var requirementConfigDefaults = {
  "useMaxWidth": true,
  "theme": "default",
  "markdownAlwaysOn": true,
  "rect_fill": "#f9f9f9",
  "text_color": "#333",
  "rect_border_size": "0.5px",
  "rect_border_color": "#bbb",
  "rect_min_width": 200,
  "rect_min_height": 200,
  "fontSize": 14,
  "rect_padding": 10,
  "line_height": 20
};

// diagram-requirement/src/labels.ts
function requirementLabels(model) {
  const out = [];
  const box = (lines) => {
    out.push(lines.kind, lines.name[0], ...lines.body.map(([, text]) => text));
  };
  for (const r of model.requirements) box(linesOf({ is: "requirement", box: r }));
  for (const e of model.elements) box(linesOf({ is: "element", box: e }));
  for (const r of model.relations)
    if (r.from !== void 0 && r.to !== void 0) out.push(angled(r.kind));
  if (model.title?.trim()) out.push(model.title.trim());
  return out;
}

// diagram-requirement/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `title`, one `\s` (a line break too), then `[^#\n;]+`: the whole token. No rule takes it. */
  Title: F,
  /** `accTitle\s*:\s*` (the blanks and line breaks after the colon too). */
  AccTitle: F + 1,
  /** `[^\n]*` after {@link AccTitle}, untrimmed (possibly empty). */
  AccTitleValue: F + 2,
  /** `accDescr\s*:\s*`. */
  AccDescr: F + 3,
  /** `[^\n]*` after {@link AccDescr}, untrimmed (possibly empty). */
  AccDescrValue: F + 4,
  /** `accDescr\s*\{\s*` (jison returns no token for it). */
  AccDescrOpen: F + 5,
  /** `[^\}]*` inside `accDescr { … }`, line breaks included. */
  AccDescrMultilineValue: F + 6,
  /** The `}` closing `accDescr { … }` (jison returns no token for it). */
  AccDescrClose: F + 7,
  /**
   * `direction`, blanks and `TB`, `BT`, `RL` or `LR` (then `\b`) at the start of a line (D432),
   * nothing else of the line (v12's `.*direction\s+XX[^\n]*` took all of it, anywhere).
   */
  DirectionTB: F + 8,
  DirectionBT: F + 9,
  DirectionRL: F + 10,
  DirectionLR: F + 11,
  /**
   * A run of line breaks right after a blank run that follows other text on its line (D431).
   * v12's `\s+` swallowed it with the blanks, so jison returned no `NEWLINE` there; the parser
   * can take it as one only where the grammar needs a line break.
   */
  NewlineAfterBlank: F + 12,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text in the initial state. */
  Eof: F + 13,
  /** `requirementDiagram`. */
  Rd: F + 14,
  StructStart: F + 15,
  StructStop: F + 16,
  /** `:::`. */
  StyleSeparator: F + 17,
  /** `:` outside a style statement. */
  ColonSep: F + 18,
  Id: F + 19,
  Text: F + 20,
  Risk: F + 21,
  VerifyMethod: F + 22,
  Requirement: F + 23,
  FunctionalRequirement: F + 24,
  InterfaceRequirement: F + 25,
  PerformanceRequirement: F + 26,
  PhysicalRequirement: F + 27,
  DesignConstraint: F + 28,
  LowRisk: F + 29,
  MedRisk: F + 30,
  HighRisk: F + 31,
  VerifyAnalysis: F + 32,
  VerifyDemonstration: F + 33,
  VerifyInspection: F + 34,
  VerifyTest: F + 35,
  Element: F + 36,
  Contains: F + 37,
  Copies: F + 38,
  Derives: F + 39,
  Satisfies: F + 40,
  Verifies: F + 41,
  Refines: F + 42,
  Traces: F + 43,
  Type: F + 44,
  DocRef: F + 45,
  /** `style`, `classDef` and `class` each begin the style state. */
  Style: F + 46,
  ClassDef: F + 47,
  Class: F + 48,
  EndArrowL: F + 49,
  EndArrowR: F + 50,
  Line: F + 51,
  /** A `"` that opens or closes a quoted string (jison returns no token for it). */
  Quote: F + 52,
  /**
   * `[^"]*` inside quotes, line breaks included, no escapes. A text that ends inside quotes
   * ends with a zero-width one, as jison's empty match there.
   */
  QString: F + 53,
  /** `[\w][^:,\r\n\{\<\>\-\=]*`; its range and text are trimmed (jison's `yytext.trim()`). */
  UnqString: F + 54,
  /** `\w+` in a style statement. */
  Alpha: F + 55,
  Comma: F + 56,
  /** `:` in a style statement. */
  Colon: F + 57,
  Semicolon: F + 58,
  /** `%` in a style statement (jison returns the bare name `PERCENT`). */
  Percent: F + 59,
  Minus: F + 60,
  /** `#` in a style statement. */
  Brkt: F + 61,
  /** The line break that ends a style statement (jison pops the state and returns no token). */
  StyleEnd: F + 62
};
var KEYWORD_SPELLINGS = [
  [T.Rd, "requirementDiagram"],
  [T.Id, "id"],
  [T.Text, "text"],
  [T.Risk, "risk"],
  [T.VerifyMethod, "verifymethod"],
  [T.Requirement, "requirement"],
  [T.FunctionalRequirement, "functionalRequirement"],
  [T.InterfaceRequirement, "interfaceRequirement"],
  [T.PerformanceRequirement, "performanceRequirement"],
  [T.PhysicalRequirement, "physicalRequirement"],
  [T.DesignConstraint, "designConstraint"],
  [T.LowRisk, "low"],
  [T.MedRisk, "medium"],
  [T.HighRisk, "high"],
  [T.VerifyAnalysis, "analysis"],
  [T.VerifyDemonstration, "demonstration"],
  [T.VerifyInspection, "inspection"],
  [T.VerifyTest, "test"],
  [T.Element, "element"],
  [T.Contains, "contains"],
  [T.Copies, "copies"],
  [T.Derives, "derives"],
  [T.Satisfies, "satisfies"],
  [T.Verifies, "verifies"],
  [T.Refines, "refines"],
  [T.Traces, "traces"],
  [T.Type, "type"],
  [T.DocRef, "docref"],
  [T.Style, "style"],
  [T.ClassDef, "classDef"],
  [T.Class, "class"]
];
var JISON_NAMES = {
  [T.Title]: "title",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrMultilineValue]: "acc_descr_multiline_value",
  [T.DirectionTB]: "direction_tb",
  [T.DirectionBT]: "direction_bt",
  [T.DirectionRL]: "direction_rl",
  [T.DirectionLR]: "direction_lr",
  [T.NewlineAfterBlank]: "NEWLINE",
  [T.Eof]: "EOF",
  [T.Rd]: "RD",
  [T.StructStart]: "STRUCT_START",
  [T.StructStop]: "STRUCT_STOP",
  [T.StyleSeparator]: "STYLE_SEPARATOR",
  [T.ColonSep]: "COLONSEP",
  [T.Id]: "ID",
  [T.Text]: "TEXT",
  [T.Risk]: "RISK",
  [T.VerifyMethod]: "VERIFYMTHD",
  [T.Requirement]: "REQUIREMENT",
  [T.FunctionalRequirement]: "FUNCTIONAL_REQUIREMENT",
  [T.InterfaceRequirement]: "INTERFACE_REQUIREMENT",
  [T.PerformanceRequirement]: "PERFORMANCE_REQUIREMENT",
  [T.PhysicalRequirement]: "PHYSICAL_REQUIREMENT",
  [T.DesignConstraint]: "DESIGN_CONSTRAINT",
  [T.LowRisk]: "LOW_RISK",
  [T.MedRisk]: "MED_RISK",
  [T.HighRisk]: "HIGH_RISK",
  [T.VerifyAnalysis]: "VERIFY_ANALYSIS",
  [T.VerifyDemonstration]: "VERIFY_DEMONSTRATION",
  [T.VerifyInspection]: "VERIFY_INSPECTION",
  [T.VerifyTest]: "VERIFY_TEST",
  [T.Element]: "ELEMENT",
  [T.Contains]: "CONTAINS",
  [T.Copies]: "COPIES",
  [T.Derives]: "DERIVES",
  [T.Satisfies]: "SATISFIES",
  [T.Verifies]: "VERIFIES",
  [T.Refines]: "REFINES",
  [T.Traces]: "TRACES",
  [T.Type]: "TYPE",
  [T.DocRef]: "DOCREF",
  [T.Style]: "STYLE",
  [T.ClassDef]: "CLASSDEF",
  [T.Class]: "CLASS",
  [T.EndArrowL]: "END_ARROW_L",
  [T.EndArrowR]: "END_ARROW_R",
  [T.Line]: "LINE",
  [T.QString]: "qString",
  [T.UnqString]: "unqString",
  [T.Alpha]: "ALPHA",
  [T.Comma]: "COMMA",
  [T.Colon]: "COLON",
  [T.Semicolon]: "SEMICOLON",
  [T.Percent]: "PERCENT",
  [T.Minus]: "MINUS",
  [T.Brkt]: "BRKT",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-requirement/src/parser/lexer.ts
var S = {
  INITIAL: 0,
  STRING: 1,
  STYLE: 2,
  ACC_TITLE: 3,
  ACC_DESCR: 4,
  ACC_DESCR_MULTILINE: 5
};
var S_NAMES = ["INITIAL", "string", "style", "accTitle", "accDescr", "accDescrMultiline"];
var isTitleStop = (c) => c === HASH || c === LF || c === SEMI;
var isUnqStop = (c) => c === COLON || c === COMMA || c === CR || c === LF || c === LBRACE || c === LT || c === GT || c === DASH || c === EQUALS;
var isLineBlank = (c) => isSpace(c) && !isLineEnd(c);
var KEYWORDS = KEYWORD_SPELLINGS.map(
  ([kind, spelling]) => [spelling.toLowerCase(), kind]
);
var BEGINS_STYLE = /* @__PURE__ */ new Set([T.Style, T.ClassDef, T.Class]);
var KEYWORDS_BY_LETTER = /* @__PURE__ */ (() => {
  const out = /* @__PURE__ */ new Map();
  for (const entry of KEYWORDS) {
    const c = entry[0].charCodeAt(0);
    const list = out.get(c) ?? [];
    list.push(entry);
    out.set(c, list);
  }
  return out;
})();
var DIRECTION_KINDS = [T.DirectionTB, T.DirectionBT, T.DirectionRL, T.DirectionLR];
var DIRECTIONS = ["tb", "bt", "rl", "lr"];
function requirementView(src, pre = preprocess(src)) {
  const view = sourceView(
    src,
    pre.bodyStart,
    pre.directives.map((d) => d.range)
  );
  return { from: pre.bodyStart, view };
}
var OPTIONS = { charsPerToken: 4, crlf: "fold", dropSpace: true };
function lex(src, from, view, probe) {
  const tokens = new RequirementLexer(src, from, view, OPTIONS).run(probe);
  const textOf = (start, end) => cook(src, start, end, view);
  return {
    tokens,
    textOf,
    text: (j) => textOf(tokens.start[j] ?? 0, tokens.end[j] ?? 0)
  };
}
var RequirementLexer = class extends StateLexer {
  /**
   * Whether everything consumed since the last line break (or the start) is blank: the next
   * token starts a line (D431, D432). What jison had matched so far ends in a line break and
   * blanks.
   */
  clean = true;
  /** The next `"` at or after the last lookup (-2: not looked up; -1: none). */
  nextQuote = -2;
  /** The next `}` at or after the last lookup (-2: not looked up; -1: none). */
  nextBrace = -2;
  /**
   * `text` with v12's other rewrites that change what a rule matches, each in place (the
   * length is kept): a `"` that v12's `cleanupText` turned into `'` reads `'`, and each
   * `#name;` entity reads `ﬂ`, the name and `¶`, so no rule takes its `#` or `;` (v12's
   * placeholders `ﬂ°…¶ß` are not `\w`, blanks or a rule's punctuation either).
   */
  prepare(text, { mask }) {
    return quotedEntities(text, mask, (q) => this.source(q));
  }
  run(probe) {
    this.trim();
    this.loop(probe, S_NAMES);
    const end = this.len;
    switch (this.state) {
      case S.INITIAL:
        this.emit(T.Eof, end, end);
        break;
      case S.STRING:
        this.emit(T.QString, end, end);
        break;
      case S.ACC_TITLE:
        this.emit(T.AccTitleValue, end, end);
        break;
      case S.ACC_DESCR:
        this.emit(T.AccDescrValue, end, end);
        break;
      case S.ACC_DESCR_MULTILINE:
        this.emit(T.AccDescrMultilineValue, end, end);
        break;
      default:
    }
    this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
  // --- Offsets and output -------------------------------------------------------------------
  /**
   * Write the token `text[s, end)` with its source range, and move to `consumed` (past text
   * the rule matched but the token leaves out: an unquoted string's trailing blanks).
   */
  emit(kind, s, end, consumed = end) {
    super.emit(kind, s, end, this.p);
    this.advance(consumed);
  }
  /** Move to `to`, keeping {@link clean} up to date with the text passed. */
  advance(to) {
    const { text } = this;
    for (let i = to - 1; i >= this.p; i--) {
      const c = text.charCodeAt(i);
      if (c === LF) {
        this.clean = true;
        break;
      }
      if (!isSpace(c)) {
        this.clean = false;
        break;
      }
    }
    this.p = to;
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The first `"` at or after `q`, or the end. `q` never decreases between calls. */
  quote(q) {
    let e = this.nextQuote;
    if (e === -2 || e !== -1 && e < q) this.nextQuote = e = this.text.indexOf('"', q);
    return e === -1 ? this.n : e;
  }
  /** The first `}` at or after `q`, or the end. `q` never decreases between calls. */
  brace(q) {
    let e = this.nextBrace;
    if (e === -2 || e !== -1 && e < q) this.nextBrace = e = this.text.indexOf("}", q);
    return e === -1 ? this.n : e;
  }
  // --- Rules --------------------------------------------------------------------------------
  step(c) {
    const { p } = this;
    switch (this.state) {
      case S.INITIAL:
        this.initial(c);
        return;
      case S.STRING:
        if (c === DQUOTE) {
          this.popState();
          this.emit(T.Quote, p, p + 1);
        } else this.emit(T.QString, p, this.quote(p));
        return;
      case S.STYLE:
        this.style(c);
        return;
      case S.ACC_TITLE:
      case S.ACC_DESCR: {
        const kind = this.state === S.ACC_TITLE ? T.AccTitleValue : T.AccDescrValue;
        this.popState();
        this.emit(kind, p, this.lineEnd(p));
        return;
      }
      default:
        if (c === RBRACE) {
          this.popState();
          this.emit(T.AccDescrClose, p, p + 1);
        } else this.emit(T.AccDescrMultilineValue, p, this.brace(p));
    }
  }
  /** The initial state's rules, in jison's order. */
  initial(c) {
    const { text, p } = this;
    const lc = lowerCode(c);
    if (lc === 116 && this.title()) return;
    if (lc === 97 && this.acc()) return;
    if (this.clean && lc === 100 && this.direction()) return;
    if (c === LF) {
      this.emit(Kind.Newline, p, this.newlines(p));
      return;
    }
    if (isSpace(c)) {
      this.blankRun();
      return;
    }
    if (c === HASH || c === PERCENT) {
      this.emit(Kind.Comment, p, this.lineEnd(p));
      return;
    }
    if (this.keyword(lc) || this.punctuation(c)) return;
    if (isWord(c)) {
      let e = p + 1;
      while (e < this.n && !isUnqStop(text.charCodeAt(e))) e++;
      let t = e;
      while (isSpace(text.charCodeAt(t - 1))) t--;
      this.emit(T.UnqString, p, t, e);
      return;
    }
    this.emit(Kind.Error, p, codePointEnd(text, p));
  }
  /** `{`, `}`, `:::`, `:`, then `<-`, `->`, `-`, `"` and `,`, in jison's order. */
  punctuation(c) {
    const { text, p } = this;
    switch (c) {
      case LBRACE:
        this.emit(T.StructStart, p, p + 1);
        return true;
      case RBRACE:
        this.emit(T.StructStop, p, p + 1);
        return true;
      case COLON:
        if (text.charCodeAt(p + 1) === COLON && text.charCodeAt(p + 2) === COLON)
          this.emit(T.StyleSeparator, p, p + 3);
        else this.emit(T.ColonSep, p, p + 1);
        return true;
      case LT:
        if (text.charCodeAt(p + 1) === DASH) {
          this.emit(T.EndArrowL, p, p + 2);
          return true;
        }
        break;
      case DASH:
        if (text.charCodeAt(p + 1) === GT) this.emit(T.EndArrowR, p, p + 2);
        else this.emit(T.Line, p, p + 1);
        return true;
      case DQUOTE:
        this.pushState(S.STRING);
        this.emit(T.Quote, p, p + 1);
        return true;
      case COMMA:
        this.emit(T.Comma, p, p + 1);
        return true;
      default:
    }
    return false;
  }
  /** The end of the run of LFs from `q`. */
  newlines(q) {
    let e = q + 1;
    while (this.text.charCodeAt(e) === LF) e++;
    return e;
  }
  /**
   * `\s+` (D431). At a line start the whole run is skipped, line breaks included, as in v12.
   * After other text on the line it ends at its first line break, and the run of line breaks
   * there is a {@link T.NewlineAfterBlank}.
   */
  blankRun() {
    const { text, p } = this;
    if (this.clean) {
      this.advance(this.spaces(p));
      return;
    }
    let e = p + 1;
    while (e < this.n && isSpace(text.charCodeAt(e)) && text.charCodeAt(e) !== LF) e++;
    this.advance(e);
    if (text.charCodeAt(e) === LF) this.emit(T.NewlineAfterBlank, e, this.newlines(e));
  }
  /** `"title"\s[^#\n;]+`, at a `t`. */
  title() {
    const { text, p } = this;
    if (!this.literal("title", p) || !isSpace(text.charCodeAt(p + 5))) return false;
    let e = p + 6;
    while (e < this.n && !isTitleStop(text.charCodeAt(e))) e++;
    if (e === p + 6) return false;
    this.emit(T.Title, p, e);
    return true;
  }
  /** The three `acc…` openers, at an `a`. */
  acc() {
    const { text, p } = this;
    const title = this.literal("acctitle", p);
    if (!title && !this.literal("accdescr", p)) return false;
    const j = this.spaces(p + 8);
    const mark = text.charCodeAt(j);
    if (mark === COLON) {
      this.pushState(title ? S.ACC_TITLE : S.ACC_DESCR);
      this.emit(title ? T.AccTitle : T.AccDescr, p, this.spaces(j + 1));
      return true;
    }
    if (mark === LBRACE && !title) {
      this.pushState(S.ACC_DESCR_MULTILINE);
      this.emit(T.AccDescrOpen, p, this.spaces(j + 1));
      return true;
    }
    return false;
  }
  /**
   * A direction at a line start (D432): `direction`, blanks (no line break), one of the four
   * directions and `\b`, case-insensitive.
   */
  direction() {
    const { text, p } = this;
    if (!this.literal("direction", p)) return false;
    let w = p + 9;
    while (isLineBlank(text.charCodeAt(w))) w++;
    if (w === p + 9 || isWord(text.charCodeAt(w + 2))) return false;
    const pair = String.fromCharCode(
      lowerCode(text.charCodeAt(w)),
      lowerCode(text.charCodeAt(w + 1))
    );
    const d = DIRECTIONS.indexOf(pair);
    if (d < 0) return false;
    this.emit(DIRECTION_KINDS[d] ?? T.DirectionTB, p, w + 2);
    return true;
  }
  /** The keyword rules, each with `\b`, in jison's order. */
  keyword(lc) {
    const list = KEYWORDS_BY_LETTER.get(lc);
    if (!list) return false;
    const { text, p } = this;
    for (const [word, kind] of list) {
      if (!this.literal(word, p) || isWord(text.charCodeAt(p + word.length))) continue;
      if (BEGINS_STYLE.has(kind)) this.pushState(S.STYLE);
      this.emit(kind, p, p + word.length);
      return true;
    }
    return false;
  }
  /** The style state's rules (and the `<*>` ones), in jison's order. */
  style(c) {
    const { text, p } = this;
    if (isWord(c)) {
      let e = p + 1;
      while (isWord(text.charCodeAt(e))) e++;
      this.emit(T.Alpha, p, e);
      return;
    }
    switch (c) {
      case COLON:
        this.emit(T.Colon, p, p + 1);
        return;
      case SEMI:
        this.emit(T.Semicolon, p, p + 1);
        return;
      case PERCENT:
        this.emit(T.Percent, p, p + 1);
        return;
      case DASH:
        this.emit(T.Minus, p, p + 1);
        return;
      case HASH:
        this.emit(T.Brkt, p, p + 1);
        return;
      case SPACE: {
        let e = p + 1;
        while (text.charCodeAt(e) === SPACE) e++;
        this.advance(e);
        return;
      }
      case DQUOTE:
        this.pushState(S.STRING);
        this.emit(T.Quote, p, p + 1);
        return;
      case LF:
        this.popState();
        this.emit(T.StyleEnd, p, p + 1);
        return;
      case COMMA:
        this.emit(T.Comma, p, p + 1);
        return;
      default:
        this.emit(Kind.Error, p, codePointEnd(text, p));
    }
  }
};

// diagram-requirement/src/codes.ts
var REQUIREMENT_STYLE_DROPPED = "REQUIREMENT_STYLE_DROPPED";
var REQUIREMENT_UNKNOWN_NODE = "REQUIREMENT_UNKNOWN_NODE";
var REQUIREMENT_DUPLICATE = "REQUIREMENT_DUPLICATE";
var REQUIREMENT_SHARED_NAME = "REQUIREMENT_SHARED_NAME";
var MAX_STYLE_COPIES = 1e6;

// diagram-requirement/src/parser/boxes.ts
function boxesByName(model) {
  return {
    requirements: new Map(model.requirements.map((r) => [r.name, r])),
    elements: new Map(model.elements.map((e) => [e.name, e]))
  };
}
function boxNamed(name, boxes) {
  const r = boxes.requirements.get(name);
  if (r !== void 0) return { is: "requirement", box: r };
  const e = boxes.elements.get(name);
  return e === void 0 ? void 0 : { is: "element", box: e };
}

// diagram-requirement/src/parser/builder.ts
var EMPTY_REQUIREMENT = {
  requirementId: "",
  text: "",
  risk: "",
  verifyMethod: ""
};
var EMPTY_ELEMENT = { type: "", docRef: "" };
var LOST_NAMES_SHOWN = 5;
var quotedList = (names) => formatList(names.map((n) => `"${n}"`));
var RequirementBuilder = class {
  constructor(options = {}, sink = { error: () => void 0 }) {
    this.options = options;
    this.sink = sink;
    this.maxCopies = options.maxStyleCopies ?? MAX_STYLE_COPIES;
  }
  requirements = /* @__PURE__ */ new Map();
  elements = /* @__PURE__ */ new Map();
  byName = {
    requirements: this.requirements,
    elements: this.elements
  };
  relations = [];
  classes = /* @__PURE__ */ new Map();
  /** Boxes in definition order, both kinds: what a `classDef default` reached. */
  boxes = 0;
  /**
   * The boxes that have each class (v12 scanned every box for it in `defineClass`): a map, so
   * a `classDef` costs the copies it makes, not a scan of every box (R-PARSE-7).
   */
  byClass = /* @__PURE__ */ new Map();
  /** Each box name's first definition, for the D433 messages. */
  firstOf = /* @__PURE__ */ new Map();
  direction = "TB";
  accTitle = "";
  accDescr = "";
  maxCopies;
  copies = 0;
  /** The statement being applied, for the cap's record. */
  current = { start: 0, end: 0 };
  /** Set once the cap is passed; nothing more is copied. */
  overflow;
  lost = [];
  /** `classDef default` statements and how many boxes there were when each was read. */
  defaults = [];
  /** Box names in definition order, for the boxes a `classDef default` missed. */
  order = [];
  duplicates = [];
  shared = [];
  // ---- v12's calls --------------------------------------------------------------------
  /** v12 `addRequirement`: the first definition of a name wins. */
  addRequirement(name, kind, at, fields = EMPTY_REQUIREMENT) {
    this.add(this.requirements, this.elements, { ...this.boxOf(name, at), kind, ...fields }, false);
  }
  /** v12 `addElement`: the first definition of a name wins. */
  addElement(name, at, fields = EMPTY_ELEMENT) {
    this.add(this.elements, this.requirements, { ...this.boxOf(name, at), ...fields }, true);
  }
  /** v12 `addRelationship`: kept whatever its ends name. */
  addRelationship(kind, src, dst, at) {
    this.relations.push({ kind, src, dst, at });
    const count = this.relations.length;
    checkLimit(this.sink, "maxEdges", count, this.options.maxEdges, "relationships", at.range);
  }
  /** v12 `setCssStyle`: stops at the first id that names no box yet (D433: recorded). */
  setCssStyle(ids, styles, at) {
    this.current = at.range;
    for (let k = 0; k < ids.length && !this.overflow; k++) {
      const id = ids[k];
      const node = this.lookup(id.name);
      if (!node) {
        this.dropped(at, id, "style", ids.length - k - 1);
        return;
      }
      for (const s of styles) this.push(node.styles, s.split(","));
    }
  }
  /** v12 `setClass`: skips an id that names no box yet (D433: recorded). */
  setClass(ids, classNames, at) {
    this.current = at.range;
    for (const id of ids) {
      if (this.overflow) return;
      const node = this.lookup(id.name);
      if (!node) {
        this.dropped(at, id, "class", 0);
        continue;
      }
      for (const name of classNames) {
        if (!this.push(node.classes, [name])) return;
        this.has(node, name);
        const styles = this.classes.get(name)?.styles;
        if (styles && !this.push(node.styles, styles)) return;
      }
    }
  }
  /**
   * v12 `defineClass`: adds the styles to each class, and copies them to every box that has
   * the class now (so `classDef default` reaches the boxes defined before it only, D433).
   */
  defineClass(ids, styles, at) {
    this.current = at.range;
    const split = styles.flatMap((s) => s.split(","));
    const text = styles.filter((s) => s.includes("color")).map((s) => s.replace("fill", "bgFill"));
    for (const id of ids) {
      if (this.overflow) return;
      let c = this.classes.get(id);
      if (!c) this.classes.set(id, c = { name: id, styles: [], textStyles: [] });
      if (!this.push(c.textStyles, text) || !this.push(c.styles, styles)) return;
      for (const box of this.byClass.get(id) ?? []) {
        if (!this.push(box.styles, split)) return;
      }
      if (id === "default" && this.defaults[this.defaults.length - 1]?.at !== at) {
        this.defaults.push({ at, boxes: this.boxes });
      }
    }
  }
  setDirection(dir) {
    this.direction = dir;
  }
  /** v12 `setAccTitle`: leading blanks off. */
  setAccTitle(text) {
    this.accTitle = text.replace(/^\s+/, "");
  }
  /** v12 `setAccDescription`: blanks after each line break off. */
  setAccDescr(text) {
    this.accDescr = text.replace(/\n\s+/g, "\n");
  }
  // ---- the model ----------------------------------------------------------------------
  /** The model, and the D433 and D434 warnings (in source order) for the parse. */
  model(title) {
    const requirements = [...this.requirements.values()];
    const elements = [...this.elements.values()];
    requirements.forEach((r, k) => r.slot = k);
    elements.forEach((e, k) => e.slot = requirements.length + k);
    const resolve = (name) => this.lookup(name)?.ast;
    const relations = this.relations.map(
      ({ kind, src, dst, at }) => ({
        ast: at.ast,
        kind,
        src,
        dst,
        from: resolve(src),
        to: resolve(dst),
        range: at.range
      })
    );
    const model = {
      requirements,
      elements,
      relations,
      classes: [...this.classes.values()],
      direction: this.direction,
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      ...title !== void 0 ? { title } : {},
      ...this.overflow ? { styleCopies: this.overflow } : {}
    };
    const warnings = [
      this.styleWarning(),
      this.duplicateWarning(),
      this.sharedWarning(),
      this.unknownWarning(relations)
    ].filter((w) => w !== void 0);
    return { model, warnings };
  }
  // ---- inside -------------------------------------------------------------------------
  /** What a new box of either kind starts with. */
  boxOf(name, at) {
    return {
      ast: at.ast,
      name,
      range: at.range,
      nameRange: at.nameRange,
      classes: ["default"],
      styles: [],
      slot: 0
    };
  }
  /** Add `box` to `own` unless its name is there (D434), noting a name `other` has. */
  add(own, other, box, element) {
    const { name, ast, range, nameRange } = box;
    const at = { ast, range, nameRange };
    const first = own.get(name);
    if (first) {
      this.duplicates.push({ at, first: first.range, element, name });
      return;
    }
    const shared = other.get(name);
    if (shared) this.shared.push({ at, other: shared.range, name });
    own.set(name, box);
    this.boxes++;
    const what = "requirements and elements";
    checkLimit(this.sink, "maxNodes", this.boxes, this.options.maxNodes, what, range);
    this.order.push({ name, range });
    if (!this.firstOf.has(name)) this.firstOf.set(name, range);
    this.has(box, "default");
  }
  /** A box of `name`: the requirement, else the element (v12's order). */
  lookup(name) {
    return boxNamed(name, this.byName)?.box;
  }
  /** Record that `box` has class `name`. */
  has(box, name) {
    let boxes = this.byClass.get(name);
    if (!boxes) this.byClass.set(name, boxes = /* @__PURE__ */ new Set());
    boxes.add(box);
  }
  /**
   * Append `items` to `list`, counting each against the cap (D433); false once past it, with
   * the overflow recorded (the copies made, plus these).
   */
  push(list, items) {
    if (this.overflow) return false;
    if (this.copies + items.length > this.maxCopies) {
      this.overflow = {
        max: this.maxCopies,
        found: this.copies + items.length,
        range: this.current
      };
      return false;
    }
    this.copies += items.length;
    for (const item of items) list.push(item);
    return true;
  }
  /** Record a name a statement lost; one entry per statement (its names in order). */
  dropped(at, id, what, rest) {
    const last = this.lost[this.lost.length - 1];
    if (last?.at === at) {
      last.names.push(id.name);
      last.rest = rest;
    } else this.lost.push({ at, what, names: [id.name], rest });
  }
  lostEntry(l) {
    const distinct = [...new Set(l.names)];
    const shown = distinct.slice(0, LOST_NAMES_SHOWN);
    const more = distinct.length - shown.length;
    const extra = [];
    const why = shown.map((n) => {
      const box = this.firstOf.get(n);
      if (box) extra.push({ message: `"${n}" is defined here.`, range: box });
      return box ? `"${n}" is defined only later` : `no requirement or element is named "${n}"`;
    });
    const names = more > 0 ? `${shown.map((n) => `"${n}"`).join(", ")} and ${more} more` : quotedList(shown);
    const rest = more > 0 ? `; and ${more} more` : "";
    const after = l.rest === 0 ? "" : ` The ${l.rest === 1 ? "name" : `${l.rest} names`} after it ${l.rest === 1 ? "gets" : "get"} no style either.`;
    const later = distinct.some((n) => this.firstOf.has(n));
    const fix = later ? " Move the statement after the definition." : "";
    const message = `The ${l.what} for ${names} is lost: ${why.join("; ")}${rest}.${after}${fix}`;
    return extra.length > 0 ? { at: l.at, message, extra } : { at: l.at, message };
  }
  styleWarning() {
    const entries = this.lost.map((l) => this.lostEntry(l));
    for (const { at, boxes } of this.defaults) {
      const first2 = this.order[boxes];
      if (!first2) continue;
      const more = this.order.length - boxes - 1;
      entries.push({
        at,
        message: `The default class reaches only the boxes defined before it: "${first2.name}"${more > 0 ? ` and ${more} more get` : " gets"} none of its styles. Move the \`classDef default\` after the last definition.`,
        extra: [{ message: `"${first2.name}" is defined here.`, range: first2.range }]
      });
    }
    entries.sort((a, b) => a.at.range.start - b.at.range.start);
    const first = entries[0];
    if (!first) return void 0;
    const message = entries.length === 1 ? first.message : `${entries.length} styling statements are lost to the order of the text: \`style\`, \`class\` and \`:::\` reach only the boxes defined before them.`;
    return this.warning({ code: REQUIREMENT_STYLE_DROPPED, message, entries });
  }
  duplicateWarning() {
    const first = this.duplicates[0];
    if (!first) return void 0;
    const describe = (d) => `The ${d.element ? "element" : "requirement"} "${d.name}" is defined again: the earlier definition is kept, and this one is left out.`;
    const message = this.duplicates.length === 1 ? describe(first) : `${this.duplicates.length} requirements or elements are defined again (the first: "${first.name}"); the first definition of each is kept, and the later ones are left out.`;
    const entries = this.duplicates.map((d) => ({
      at: d.at,
      message: describe(d),
      extra: [{ message: `Earlier definition of "${d.name}".`, range: d.first }]
    }));
    return this.warning({ code: REQUIREMENT_DUPLICATE, message, entries });
  }
  sharedWarning() {
    const first = this.shared[0];
    if (!first) return void 0;
    const describe = (s) => `A requirement and an element are both named "${s.name}": both are drawn, and relations, \`style\` and \`class\` naming "${s.name}" reach the requirement.`;
    const message = this.shared.length === 1 ? describe(first) : `${this.shared.length} names are each used by a requirement and an element (the first: "${first.name}"): both boxes are drawn, and relations, \`style\` and \`class\` reach the requirement.`;
    const entries = this.shared.map((s) => ({
      at: s.at,
      message: describe(s),
      extra: [{ message: `Other definition of "${s.name}".`, range: s.other }]
    }));
    return this.warning({ code: REQUIREMENT_SHARED_NAME, message, entries });
  }
  unknownWarning(relations) {
    const bad = relations.filter((r) => r.from === void 0 || r.to === void 0);
    const first = bad[0];
    if (!first) return void 0;
    const describe = (r) => {
      const names = [
        r.from === void 0 ? r.src : void 0,
        r.to === void 0 ? r.dst : void 0
      ].filter((n) => n !== void 0);
      return `The relation from "${r.src}" to "${r.dst}" names ${quotedList([...new Set(names)])}, which no requirement or element is called: it is left out of the drawing.`;
    };
    const message = bad.length === 1 ? describe(first) : `${bad.length} relations name a requirement or element that is not defined (the first: from "${first.src}" to "${first.dst}"); they are left out of the drawing.`;
    const entries = bad.map((r) => ({ at: { ast: r.ast, range: r.range }, message: describe(r) }));
    return this.warning({ code: REQUIREMENT_UNKNOWN_NODE, message, entries });
  }
  /** One warning at its first entry, listing every entry (`related`, `astIds`). */
  warning({ code, message, entries }) {
    const related = entries.map((e) => ({ message: e.message, range: e.at.range }));
    const seen = /* @__PURE__ */ new Set();
    for (const e of entries) {
      for (const extra of e.extra ?? []) {
        const key = `${extra.range.start}:${extra.range.end}:${extra.message}`;
        if (seen.has(key)) continue;
        seen.add(key);
        related.push(extra);
      }
    }
    return {
      severity: "warning",
      code,
      message,
      range: entries[0]?.at.range ?? { start: 0, end: 0 },
      related,
      astIds: entries.map((e) => e.at.ast)
    };
  }
};

// diagram-requirement/src/parser/ids.ts
var escapeName = /* @__PURE__ */ idEscaper();
var NameIds = class {
  seen = /* @__PURE__ */ new Map();
  bump(id) {
    const n = (this.seen.get(id) ?? 0) + 1;
    this.seen.set(id, n);
    return n === 1 ? id : `${id}@${n}`;
  }
  /** `<prefix>:<name>` (`requirement`, `element`, `classDef`), then `@2`, `@3`, … */
  named(prefix, name) {
    return this.bump(`${prefix}:${escapeName(name)}`);
  }
  /** `relation:<src>-><dst>`, then `@2`, `@3`, … */
  relation(src, dst) {
    return this.bump(`relation:${escapeName(src)}->${escapeName(dst)}`);
  }
};

// diagram-requirement/src/parser/markdown.ts
var RE_MARKDOWN_STRING = /^`[^`]*`$/;
var markdownString = (t) => t.quoted && RE_MARKDOWN_STRING.test(t.text);
function markdownOf(name, body) {
  const markdown = markdownString(name) ? ["name"] : [];
  markdown.push(...body?.markdown ?? []);
  return markdown.length > 0 ? { markdown } : {};
}

// diagram-requirement/src/parser/symbols.ts
function symbolsOf(occurrences, model) {
  const byName = boxesByName(model);
  const boxes = /* @__PURE__ */ new Set();
  const classes = /* @__PURE__ */ new Set();
  const out = [];
  const sorted = [...occurrences].sort((a, b) => a.range.start - b.range.start);
  for (const o of sorted) {
    let kind;
    let role = "ref";
    if (o.as === "name") {
      kind = boxNamed(o.name, byName)?.is ?? "requirement";
    } else if (o.as === "requirement" || o.as === "element") {
      kind = o.as;
      if (!boxes.has(o.name)) role = "def";
      boxes.add(o.name);
    } else {
      if (o.name === "default") continue;
      kind = "class";
      if (o.as === "classDef" && !classes.has(o.name)) role = "def";
      if (o.as === "classDef") classes.add(o.name);
    }
    out.push({ name: o.name, kind, range: o.range, role });
  }
  return out;
}

// diagram-requirement/src/parser/syntax.ts
var REQ_KINDS = [
  T.Requirement,
  T.FunctionalRequirement,
  T.InterfaceRequirement,
  T.PerformanceRequirement,
  T.PhysicalRequirement,
  T.DesignConstraint
];
var KIND_OF = {
  [T.Requirement]: "Requirement",
  [T.FunctionalRequirement]: "Functional Requirement",
  [T.InterfaceRequirement]: "Interface Requirement",
  [T.PerformanceRequirement]: "Performance Requirement",
  [T.PhysicalRequirement]: "Physical Requirement",
  [T.DesignConstraint]: "Design Constraint"
};
var RISKS = [T.LowRisk, T.MedRisk, T.HighRisk];
var RISK_OF = {
  [T.LowRisk]: "Low",
  [T.MedRisk]: "Medium",
  [T.HighRisk]: "High"
};
var METHODS = [T.VerifyAnalysis, T.VerifyDemonstration, T.VerifyInspection, T.VerifyTest];
var METHOD_OF = {
  [T.VerifyAnalysis]: "Analysis",
  [T.VerifyDemonstration]: "Demonstration",
  [T.VerifyInspection]: "Inspection",
  [T.VerifyTest]: "Test"
};
var RELS = [T.Contains, T.Copies, T.Derives, T.Satisfies, T.Verifies, T.Refines, T.Traces];
var REL_OF = {
  [T.Contains]: "contains",
  [T.Copies]: "copies",
  [T.Derives]: "derives",
  [T.Satisfies]: "satisfies",
  [T.Verifies]: "verifies",
  [T.Refines]: "refines",
  [T.Traces]: "traces"
};
var DIRECTIONS2 = [T.DirectionTB, T.DirectionBT, T.DirectionRL, T.DirectionLR];
var DIRECTION_OF = {
  [T.DirectionTB]: "TB",
  [T.DirectionBT]: "BT",
  [T.DirectionRL]: "RL",
  [T.DirectionLR]: "LR"
};
var REQ_FIELDS = [T.Id, T.Text, T.Risk, T.VerifyMethod];
var ELEMENT_FIELDS = [T.Type, T.DocRef];
var NAME = [T.UnqString, T.Quote];
var ID_ITEM = [T.Alpha, T.UnqString, T.Quote];
var STYLE_PART = [T.Alpha, T.Colon, T.Brkt, T.Minus, T.Semicolon];
var NEWLINES = [Kind.Newline, T.NewlineAfterBlank];
var OTHER_STATEMENTS = [
  T.Style,
  T.ClassDef,
  T.Class,
  ...DIRECTIONS2,
  T.AccTitle,
  T.AccDescr,
  T.AccDescrOpen
];
var STATEMENT = [...REQ_KINDS, T.Element, ...NAME, ...OTHER_STATEMENTS];
var ENDS_BODY = kindSet(...REQ_KINDS, T.Element, ...OTHER_STATEMENTS, T.Eof, Kind.EOF);
var KEYWORDS2 = kindSet(
  T.Rd,
  ...REQ_FIELDS,
  ...ELEMENT_FIELDS,
  ...REQ_KINDS,
  ...RISKS,
  ...METHODS,
  T.Element,
  ...RELS,
  T.Style,
  T.ClassDef,
  T.Class
);
var BOUNDARY = kindSet(Kind.EOF, Kind.Newline, T.NewlineAfterBlank, T.StyleEnd, T.Eof);
var HEADER_SYNC = kindSet(
  Kind.EOF,
  Kind.Newline,
  T.NewlineAfterBlank,
  T.StyleEnd,
  T.Eof,
  T.StructStart
);
var BODY_BOUNDARY = kindSet(
  Kind.EOF,
  Kind.Newline,
  T.NewlineAfterBlank,
  T.StyleEnd,
  T.Eof,
  T.StructStop
);
var EXPECTED = new ExpectedTable([
  ["a requirement such as `requirement name {`", REQ_KINDS],
  ["an element such as `element name {`", [T.Element]],
  ["a name", [T.UnqString, T.Quote, T.Alpha]],
  ["`-` and a relationship, as in `a - satisfies -> b`", [T.Line]],
  ["`<-` and a relationship, as in `b <- satisfies - a`", [T.EndArrowL]],
  ["`->`", [T.EndArrowR]],
  ["a relationship such as `satisfies`, `traces` or `contains`", RELS],
  ["`:::` and a class name", [T.StyleSeparator]],
  ["`{`", [T.StructStart]],
  ["`}`", [T.StructStop]],
  ["a field such as `id: 1`, `text: \u2026`, `risk: high` or `verifymethod: test`", REQ_FIELDS],
  ["a field such as `type: \u2026` or `docref: \u2026`", ELEMENT_FIELDS],
  ["`:` and a value", [T.ColonSep]],
  ["a risk: `low`, `medium` or `high`", RISKS],
  ["a method: `analysis`, `demonstration`, `inspection` or `test`", METHODS],
  ["a style such as `fill:#f9f`", STYLE_PART],
  ["`,`", [T.Comma]],
  ["a line break", NEWLINES],
  ["a statement such as `style`, `classDef`, `class`, `direction` or `accTitle`", OTHER_STATEMENTS],
  ["`requirementDiagram`", [T.Rd]],
  ["the end of the text", [Kind.EOF, T.Eof]]
]);
var HEADER_HINT = "a requirement diagram starts with `requirementDiagram` on a line of its own";
var HEADER_LINE_HINT = "`requirementDiagram` ends its line: start the statements on the next";
var BRACE_LINE_HINT = "`{` ends its line: put each field, and the `}`, on a line of its own";
var FIELD_LINE_HINT = "each field ends its line: write one `key: value` per line";
var REQUIREMENT_HINT = "write a requirement as `requirement name {`, then its fields one per line, then `}`";
var ELEMENT_HINT = "write an element as `element name {`, then its fields one per line, then `}`";
var REQUIREMENT_FIELD_HINT = "a requirement takes the fields `id`, `text`, `risk` and `verifymethod`";
var ELEMENT_FIELD_HINT = "an element takes the fields `type` and `docref`";
var RELATION_HINT = "write a relation as `a - satisfies -> b` or `b <- satisfies - a`";
var SHORTHAND_HINT = "write a class for a box as `name:::class`";
var STYLE_HINT = "write it as `style <names> <styles>`, e.g. `style req fill:#f9f,stroke:#333`";
var CLASSDEF_HINT = "write it as `classDef <names> <styles>`, e.g. `classDef hot fill:#f96`";
var CLASS_HINT = "write it as `class <names> <class names>`, e.g. `class req1,req2 hot`";
var TITLE_HINT = "requirement diagrams have no `title` statement: set `title` in the front matter";
var PERCENT_HINT = "a style cannot hold `%`: write the value another way, e.g. in `px`";
var STYLE_CHAR_HINT = "a style holds letters, digits, `_`, `:`, `#`, `-`, `;`, `,` and spaces only";
var DIRECTION_HINT = "a direction is `direction TB`, `direction BT`, `direction LR` or `direction RL`";
var STRAY_BRACE_HINT = "a `}` closes the body of a requirement or element";
var EMPTY_QUOTES_HINT = "a quoted name or text may not be empty";
var STATEMENT_HINT = "each statement is a requirement, an element, a relation or a styling statement";
var NAMES = ["a name"];
var CLASS_NAMES = ["a class name"];
var TEXT_VALUE = ["a value, unquoted or in quotes"];
var PROBE_FOLLOWS = kindSet(
  T.StructStart,
  T.StructStop,
  T.StyleSeparator,
  T.ColonSep,
  T.Colon,
  T.Comma,
  T.Line,
  T.EndArrowL,
  T.EndArrowR,
  T.Quote,
  T.NewlineAfterBlank,
  T.StyleEnd,
  T.Eof
);
var SOFT = kindSet(
  T.StyleEnd,
  T.NewlineAfterBlank,
  T.AccDescrOpen,
  T.AccDescrClose,
  Kind.Comment,
  Kind.Directive,
  Kind.Space
);

// diagram-requirement/src/parser/parser.ts
var FIRST_LINE = /^[^\n]*/;
function parseRequirement(src, options = {}) {
  return new RequirementParser(src, options).parse();
}
var RequirementParser = class {
  constructor(src, options) {
    this.src = src;
    this.options = options;
    const pre = this.pre = options.preprocessed ?? preprocess(src);
    if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
    const { from, view } = requirementView(src, pre);
    const probe = options.probe === void 0 ? void 0 : this.probe = new Probe(src, options.probe, PROBE_FOLLOWS);
    this.lexed = lex(src, from, view, probe);
    if (probe === void 0) this.c = new TokenCursor(this.lexed.tokens);
    else {
      if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
      this.c = new ProbeCursor(this.lexed.tokens, probe);
    }
    this.mark = this.c.pos;
    this.db = new RequirementBuilder(options, this.st.diagnostics);
  }
  pre;
  lexed;
  st = new ParseState();
  c;
  probe;
  db;
  ids = new NameIds();
  children = [];
  /** Name and class occurrences in the order read; roles and kinds are settled at the end. */
  occurrences = [];
  /** The token after the last one consumed: soft tokens after it are not part of a rule. */
  mark = 0;
  /** The range of the last token consumed. */
  last = { start: 0, end: 0 };
  /** The text ended inside a string or description, which was reported. */
  exhausted = false;
  /** jison's `EOF` was read. */
  ended = false;
  /** The hint for errors in the statement being read. */
  hint;
  parse() {
    const { st, pre, src } = this;
    this.header();
    this.document();
    const built = this.db.model(pre.frontMatter?.title);
    st.diagnostics.list.push(...built.warnings);
    st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    for (const o of symbolsOf(this.occurrences, built.model)) {
      st.symbol(o.name, o.kind, o.range, o.role);
    }
    const model = {
      ...built.model,
      warnings: st.diagnostics.list.filter((d) => d.severity === "warning")
    };
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: pre.bodyStart, end: src.length },
      children: this.children
    };
    return st.result(model, ast, this.lexed.tokens, this.options, this.probe);
  }
  recordNames(as, names) {
    for (const n of names) this.occurrences.push({ as, name: n.text, range: n.range });
  }
  // ---- tokens -------------------------------------------------------------------------
  range(j) {
    const t = this.c.tokens;
    return { start: t.start[j] ?? 0, end: t.end[j] ?? 0 };
  }
  /**
   * Whether the token at the cursor, past any soft token (a line break after blanks, the end
   * of a style line), is one of `kinds`. The cursor moves past the soft tokens either way.
   */
  in(kinds) {
    this.skipSoft(false);
    this.test(kinds);
    return kinds.includes(this.c.kind);
  }
  /**
   * Step over what jison never returned to its parser: the end of a style line, an empty
   * `accDescr {}` (no value token, so v12 read nothing there, even inside a statement) and,
   * unless `newlines`, a line break after blanks (D431: v12's `\s+` swallowed it).
   */
  skipSoft(newlines) {
    const { c } = this;
    for (; ; ) {
      const k = c.kind;
      if (k === T.StyleEnd || k === T.NewlineAfterBlank && !newlines) c.next();
      else if (k === T.AccDescrOpen && c.peek() === T.AccDescrClose) {
        c.next();
        c.next();
      } else return;
    }
  }
  /**
   * Tell a probe the rule tests the token at the cursor for `kinds`, and the soft tokens (and
   * trivia) the cursor stepped over just before it: a probe on one of those expects the same.
   */
  test(kinds) {
    const { c } = this;
    c.tested(kinds);
    if (this.probe === void 0) return;
    const at = c.pos;
    const { kind } = c.tokens;
    for (let j = at - 1; j >= 0 && SOFT[kind[j] ?? 0] === 1; j--) {
      c.pos = j;
      c.tested(kinds);
    }
    c.pos = at;
  }
  /** Consume a token of one of `kinds` (past soft tokens), or fail. */
  take(kinds, names) {
    if (!this.in(kinds)) this.fail(kinds, names);
    return this.consume();
  }
  /** Consume the token at the cursor. */
  consume() {
    const { c } = this;
    const j = c.pos;
    const out = { j, kind: c.kind, text: this.lexed.text(j), range: this.range(j) };
    c.next();
    this.mark = c.pos;
    this.last = out.range;
    return out;
  }
  /** Consume a line break (a plain one, or one after blanks: D431), or fail. */
  newline(hint) {
    const { c } = this;
    this.skipSoft(true);
    this.test(NEWLINES);
    if (NEWLINES.includes(c.kind)) {
      c.next();
      this.mark = c.pos;
      return;
    }
    this.hint = hint;
    this.fail(NEWLINES);
  }
  /** At a line end: a line break, the end of a style line or the end of the text. */
  atLineEnd() {
    const k = this.c.kind;
    return BOUNDARY[k] === 1;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names the token at the cursor. */
  found() {
    const { c } = this;
    const k = c.kind;
    if (k === Kind.EOF || k === T.Eof) return "the end of the text";
    if (NEWLINES.includes(k) || k === T.StyleEnd) return "a line break";
    if (k === T.Quote) return 'a `"`';
    const raw = this.src.slice(c.start, c.end);
    if (k === Kind.Error) {
      if (raw === "	") return "a tab";
      if (/^\s$/.test(raw)) return "a blank other than a space";
      return `\`${raw}\``;
    }
    const t = (raw.trim() || this.lexed.text(c.pos).trim()).replace(/\s+/g, " ");
    if (t === "") return "blanks";
    const line = FIRST_LINE.exec(t)?.[0] ?? "";
    const cut = line.length > 24 ? line.slice(0, 24) : line;
    return cut.length < t.length ? `\`${cut}\u2026\`` : `\`${cut}\``;
  }
  /** Why the token at the cursor cannot stand here, beyond what was expected. */
  explain(want) {
    const { c } = this;
    const k = c.kind;
    if (k === T.Title) return TITLE_HINT;
    if (k === T.Percent) return PERCENT_HINT;
    if (k === T.StructStop && want.includes(T.UnqString)) return STRAY_BRACE_HINT;
    if (KEYWORDS2[k] === 1 && (want.includes(T.UnqString) || want.includes(T.Alpha)) && /^[a-z]/i.test(this.lexed.text(c.pos))) {
      const word = this.lexed.text(c.pos).trim();
      return `\`${word}\` is a keyword: put it in quotes to use it as a name or text, e.g. \`"${word}"\``;
    }
    return void 0;
  }
  /**
   * Report what was found where one of `want` was expected (`names`: what the message says
   * was expected, when the kinds' table names do not fit), then stop the statement. When a
   * style line ended before the token, recovery starts there.
   */
  fail(want, names = EXPECTED.names(want)) {
    const { st, c } = this;
    this.test(want);
    const k = c.kind;
    const at = k === Kind.EOF || k === T.Eof || NEWLINES.includes(k) ? { start: c.start, end: c.start } : c.range;
    const hint = this.explain(want) ?? this.hint;
    if (k === Kind.Error) {
      const inStyle = this.hint === STYLE_HINT || this.hint === CLASSDEF_HINT || this.hint === CLASS_HINT;
      const why = inStyle ? STYLE_CHAR_HINT : hint;
      st.diagnostics.error(
        "UNEXPECTED_CHARACTER",
        `Unexpected character ${this.found()}${why ? `; ${why}` : ""}.`,
        at,
        { expected: names }
      );
    } else {
      st.diagnostics.unexpected("UNEXPECTED", at, names, this.found(), void 0, hint);
    }
    const tokens = c.tokens;
    for (let j = this.mark; j < c.pos; j++) {
      if (tokens.kind[j] === T.StyleEnd) {
        c.pos = j;
        break;
      }
    }
    throw STOP;
  }
  /** Run one statement rule; on failure, skip to the next line. */
  statement(rule, boundary = BOUNDARY) {
    const { c } = this;
    const from = c.pos;
    this.hint = void 0;
    this.mark = from;
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      syncTo(c, boundary);
    }
    this.hint = void 0;
    if (c.pos === from && boundary[c.kind] !== 1) c.next();
  }
  unclosedString(open) {
    this.st.diagnostics.error(
      "UNCLOSED_STRING",
      'Unclosed string: the `"` has no closing `"`. Add `"` after the text.',
      { start: open.start, end: open.start + 1 }
    );
    this.exhausted = true;
    throw STOP;
  }
  // ---- document -----------------------------------------------------------------------
  header() {
    const { c, st } = this;
    if (!this.in([T.Rd])) {
      this.statement(() => {
        this.hint = HEADER_HINT;
        this.fail([T.Rd]);
      });
      return;
    }
    const { range } = this.consume();
    st.statement("header", range);
    this.children.push({ id: st.ids.statement("header"), type: "Header", range });
    if (NEWLINES.includes(c.kind)) {
      c.next();
      return;
    }
    try {
      this.newline(HEADER_LINE_HINT);
    } catch (error) {
      if (error !== STOP) throw error;
    }
  }
  document() {
    const { c, st } = this;
    for (; ; ) {
      const k = c.kind;
      this.test(STATEMENT);
      if (k === Kind.EOF) break;
      if (k === T.NewlineAfterBlank || k === T.StyleEnd || k === Kind.Newline) {
        c.next();
        continue;
      }
      if (k === T.Eof) {
        this.ended = true;
        c.next();
        continue;
      }
      this.statement(() => this.stmt());
    }
    if (!this.ended && !this.exhausted && !st.diagnostics.hasErrors) {
      const at = { start: this.src.length, end: this.src.length };
      st.diagnostics.error("UNEXPECTED", "Unexpected end of the text.", at);
    }
  }
  stmt() {
    const { c } = this;
    this.test(STATEMENT);
    const k = c.kind;
    if (REQ_KINDS.includes(k)) return this.box(false);
    if (k === T.Element) return this.box(true);
    if (NAME.includes(k)) return this.nameStatement();
    if (k === T.AccTitle || k === T.AccDescr) return this.accessible(k);
    if (k === T.AccDescrOpen) return this.accDescrBlock();
    if (DIRECTIONS2.includes(k)) return this.direction();
    if (k === T.Style || k === T.ClassDef) return this.styleStatement(k);
    if (k === T.Class) return this.classStatement();
    this.hint = STATEMENT_HINT;
    this.fail(STATEMENT);
  }
  /** Record a statement with no box of its own: its span and its AST node. */
  simple({ kind, id = this.st.ids.statement(kind), ...node }) {
    this.st.statement(kind, node.range);
    this.children.push({ id, ...node });
  }
  // ---- names --------------------------------------------------------------------------
  /** A name or text: an unquoted string, or one in quotes (v12's `unqString | qString`). */
  name(names = NAMES) {
    if (!this.in(NAME)) this.fail(NAME, names);
    if (this.c.kind === T.UnqString) {
      const t = this.consume();
      return { text: t.text, quoted: false, range: t.range };
    }
    return this.quoted();
  }
  /** `"…"`: the quotes and the text between them, which may span lines. */
  quoted() {
    const { c } = this;
    const open = this.consume().range;
    if (c.kind === T.Quote) {
      this.hint = EMPTY_QUOTES_HINT;
      this.fail([T.QString], TEXT_VALUE);
    }
    if (c.kind !== T.QString) this.unclosedString(open);
    const value = this.consume();
    if (c.kind !== T.Quote) this.unclosedString(open);
    const close = this.consume().range;
    return { text: value.text, quoted: true, range: { start: open.start, end: close.end } };
  }
  /** `idList`: names separated by `,` (in a style statement a name may be `ALPHA`). */
  idList(names = NAMES) {
    const out = [this.idItem(names)];
    while (this.in([T.Comma])) {
      this.consume();
      out.push(this.idItem(names));
    }
    return out;
  }
  idItem(names) {
    if (!this.in(ID_ITEM)) this.fail(ID_ITEM, names);
    if (this.c.kind === T.Alpha) {
      const t = this.consume();
      return { text: t.text, quoted: false, range: t.range };
    }
    return this.name(names);
  }
  // ---- requirements and elements ------------------------------------------------------
  /** `requirement name { … }` (any of the six kinds) or `element name { … }`. */
  box(element) {
    const { c, st } = this;
    const start = c.start;
    this.hint = element ? ELEMENT_HINT : REQUIREMENT_HINT;
    const keyword = this.consume();
    const range = { start, end: keyword.range.end };
    const name = { text: "", quoted: false, range: keyword.range };
    const node = element ? { id: "", type: "Element", range, name, fields: [] } : { id: "", type: "Requirement", range, name, fields: [], keyword: keyword.text };
    let body;
    try {
      this.boxHeader(node);
      body = this.body(node, element ? ELEMENT_BODY : REQUIREMENT_BODY);
    } finally {
      const named = node.name.text !== "" || node.name.quoted;
      const kind = element ? "element" : "requirement";
      node.id = named ? this.ids.named(kind, node.name.text) : st.ids.statement(kind);
      node.range.end = Math.max(node.range.end, this.last.end);
      if (named) {
        this.recordNames(kind, [node.name]);
        const at = { ast: node.id, range: node.range, nameRange: node.name.range };
        const fields = { ...body?.fields, ...markdownOf(node.name, body) };
        if (element) this.db.addElement(node.name.text, at, { ...emptyElement(), ...fields });
        else {
          const k = KIND_OF[keyword.kind];
          this.db.addRequirement(node.name.text, k, at, { ...emptyRequirement(), ...fields });
        }
        this.classes(node);
      }
      st.statement(kind, node.range);
      this.children.push(node);
    }
  }
  /** v12's `setClass([$2], $4)` after the definition's `:::`. */
  classes(node) {
    if (!node.classNames) return;
    this.recordNames("class", node.classNames);
    this.db.setClass(
      [{ name: node.name.text, range: node.name.range }],
      node.classNames.map((n) => n.text),
      { ast: node.id, range: node.range }
    );
  }
  /** `name [::: classes] {`. A header that fails still opens its body when a `{` follows. */
  boxHeader(node) {
    const { c } = this;
    try {
      node.name = this.name();
      if (this.in([T.StyleSeparator])) {
        this.consume();
        node.classNames = this.idList(CLASS_NAMES);
      }
      if (!this.in([T.StructStart])) this.fail([T.StyleSeparator, T.StructStart]);
    } catch (error) {
      if (error !== STOP) throw error;
      syncTo(c, HEADER_SYNC);
      if (c.kind !== T.StructStart) {
        const back = c.pos;
        while (NEWLINES.includes(c.kind)) c.next();
        if (c.kind !== T.StructStart) {
          c.pos = back;
          throw STOP;
        }
      }
    }
  }
  /**
   * `{`, a line break, then `key: value` lines and blank lines up to `}`. An error in a line
   * skips to the end of that line, inside the body. A statement keyword or the end of the text
   * before the `}` ends the body there (one error, one diagnostic).
   */
  body(node, { own, other, otherHint }) {
    const { c } = this;
    const open = this.consume().range;
    const body = {
      nodes: node.fields,
      fields: {},
      seen: /* @__PURE__ */ new Set(),
      markdown: [],
      range: { start: open.start, end: open.end }
    };
    node.bodyRange = body.range;
    const close = () => {
      body.range.end = this.last.end;
      return body;
    };
    this.statement(() => {
      if (c.kind === T.StructStop) {
        this.hint = BRACE_LINE_HINT;
        this.fail(NEWLINES);
      }
      this.newline(BRACE_LINE_HINT);
    }, BODY_BOUNDARY);
    for (; ; ) {
      const k = c.kind;
      this.test(own);
      this.test(T.StructStop);
      if (NEWLINES.includes(k) || k === T.StyleEnd) {
        c.next();
        continue;
      }
      if (k === T.AccDescrOpen && c.peek() === T.AccDescrClose) {
        this.skipSoft(true);
        continue;
      }
      if (k === T.StructStop) {
        this.consume();
        return close();
      }
      if (ENDS_BODY[k] === 1) {
        if (!this.exhausted) this.unclosedBody(open, node);
        return close();
      }
      this.statement(() => {
        if (other.includes(k)) {
          this.hint = otherHint;
          this.fail(own);
        }
        if (!own.includes(k)) this.fail([...own, T.StructStop]);
        const key = this.consume();
        this.take([T.ColonSep]);
        this.record(body, key, this.value(key));
        this.newline(FIELD_LINE_HINT);
      }, BODY_BOUNDARY);
    }
  }
  unclosedBody(open, node) {
    const last = node.fields[node.fields.length - 1];
    const tail = last?.value.trimEnd().endsWith("}") ? " (a `}` after a value on its line is part of the value)" : "";
    const what = node.type === "Requirement" ? "requirement" : "element";
    this.st.diagnostics.error(
      "UNCLOSED_BLOCK",
      `Unclosed ${what}: the \`{\` has no closing \`}\`${tail}. Add \`}\` on a line of its own after the last field.`,
      open,
      { expected: EXPECTED.names([T.StructStop]) }
    );
  }
  /** Record a field line; the first of a repeated key is the one the model keeps. */
  record(body, key, field) {
    body.nodes.push({
      key: field.key,
      keyRange: key.range,
      value: field.value,
      valueRange: field.range
    });
    if (body.seen.has(field.key)) return;
    body.seen.add(field.key);
    body.fields[FIELD_SLOT[field.key]] = field.value;
    if (field.markdown) body.markdown.push(FIELD_SLOT[field.key]);
  }
  /** A field's value: a risk or method in its display form, else a name or text. */
  value(key) {
    if (key.kind === T.Risk) {
      const v2 = this.take(RISKS);
      return { key: "risk", value: RISK_OF[v2.kind] ?? "", range: v2.range };
    }
    if (key.kind === T.VerifyMethod) {
      const v2 = this.take(METHODS);
      return { key: "verifyMethod", value: METHOD_OF[v2.kind] ?? "", range: v2.range };
    }
    const v = this.name(TEXT_VALUE);
    const k = FIELD_KEY[key.kind] ?? "text";
    return { key: k, value: v.text, range: v.range, markdown: markdownString(v) };
  }
  // ---- relations and the class shorthand ----------------------------------------------
  /** `a - kind -> b`, `b <- kind - a` or `a:::class,…`. */
  nameStatement() {
    const { c } = this;
    const start = c.start;
    const a = this.name();
    if (/^direction\b/i.test(a.text) && !a.quoted) this.hint = DIRECTION_HINT;
    if (this.in([T.StyleSeparator])) {
      this.hint = SHORTHAND_HINT;
      this.consume();
      const classNames = this.idList(CLASS_NAMES);
      const range2 = { start, end: this.last.end };
      const id2 = this.st.ids.statement("class");
      this.recordNames("name", [a]);
      this.recordNames("class", classNames);
      this.db.setClass(
        [{ name: a.text, range: a.range }],
        classNames.map((n) => n.text),
        { ast: id2, range: range2 }
      );
      this.simple({ type: "Class", kind: "class", range: range2, targets: [a], classNames, id: id2 });
      return;
    }
    this.hint ??= RELATION_HINT;
    if (!this.in([T.Line, T.EndArrowL])) this.fail([T.Line, T.EndArrowL, T.StyleSeparator]);
    const left = this.consume().kind === T.EndArrowL;
    const rel = this.take(RELS);
    this.take([left ? T.Line : T.EndArrowR]);
    const b = this.name();
    const [src, dst] = left ? [b, a] : [a, b];
    const kind = REL_OF[rel.kind];
    const range = { start, end: b.range.end };
    const id = this.ids.relation(src.text, dst.text);
    this.recordNames("name", [a, b]);
    this.db.addRelationship(kind, src.text, dst.text, { ast: id, range });
    this.st.statement("relation", range);
    this.children.push({ id, type: "Relation", range, kind, src, dst });
  }
  // ---- accessibility and direction ----------------------------------------------------
  accessible(k) {
    const { c } = this;
    const title = k === T.AccTitle;
    const keyword = this.consume();
    const value = this.consume();
    if (value.kind !== (title ? T.AccTitleValue : T.AccDescrValue)) {
      c.pos = value.j;
      this.fail([title ? T.AccTitleValue : T.AccDescrValue]);
    }
    if (value.range.start === value.range.end && value.range.end >= this.src.length) {
      this.st.diagnostics.error(
        "UNEXPECTED",
        `The accessible ${title ? "title" : "description"} is missing: write it after \`${title ? "accTitle" : "accDescr"}:\`.`,
        keyword.range
      );
      this.exhausted = true;
      throw STOP;
    }
    const v = value.text.trim();
    if (title) this.db.setAccTitle(v);
    else this.db.setAccDescr(v);
    const range = { start: keyword.range.start, end: trimEnd(this.src, value.range).end };
    if (title) this.simple({ type: "AccTitle", kind: "accTitle", range });
    else this.simple({ type: "AccDescr", kind: "accDescr", range });
  }
  /** `accDescr { … }`: the description runs to the first `}`, over lines. */
  accDescrBlock() {
    const { c } = this;
    const open = this.consume().range;
    let value;
    if (c.kind === T.AccDescrMultilineValue) value = this.consume();
    if (c.kind !== T.AccDescrClose) {
      this.st.diagnostics.error(
        "UNCLOSED_DESCRIPTION",
        "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.",
        { start: open.start, end: Math.min(open.end, open.start + 10) }
      );
      this.exhausted = true;
      throw STOP;
    }
    const close = this.consume().range;
    const range = { start: open.start, end: close.end };
    if (!value) {
      this.st.statement("accDescr", range);
      return;
    }
    this.db.setAccDescr(value.text.trim());
    this.simple({ type: "AccDescr", kind: "accDescr", range });
  }
  /** `direction LR`: a statement of its own line (D432); text after it is one error. */
  direction() {
    const { c, st } = this;
    const d = this.consume();
    this.db.setDirection(DIRECTION_OF[d.kind]);
    this.simple({ type: "Direction", kind: "direction", range: d.range });
    if (this.atLineEnd()) return;
    const from = c.range;
    let to = from;
    while (!this.atLineEnd()) {
      to = c.range;
      c.next();
    }
    const text = this.src.slice(from.start, to.end).replace(/\s+/g, " ");
    const shown = text.length > 24 ? `${text.slice(0, 24)}\u2026` : text;
    st.diagnostics.error(
      "UNEXPECTED",
      `Unexpected \`${shown}\` after \`${d.text.replace(/\s+/g, " ")}\`; a direction statement ends its line: move what follows to a line of its own.`,
      { start: from.start, end: to.end },
      { expected: EXPECTED.names(NEWLINES) }
    );
  }
  // ---- style, classDef, class ---------------------------------------------------------
  /** A style: its parts joined (v12 skipped the spaces between them). */
  style() {
    let s = this.take(STYLE_PART).text;
    while (this.in(STYLE_PART)) s += this.consume().text;
    return s;
  }
  styles() {
    const out = [this.style()];
    while (this.in([T.Comma])) {
      this.consume();
      out.push(this.style());
    }
    return out;
  }
  styleStatement(k) {
    const { c } = this;
    const style = k === T.Style;
    this.hint = style ? STYLE_HINT : CLASSDEF_HINT;
    const start = c.start;
    this.consume();
    const ids = this.idList(style ? NAMES : CLASS_NAMES);
    const styles = this.styles();
    const range = { start, end: this.last.end };
    this.recordNames(style ? "name" : "classDef", ids);
    if (style) {
      const id2 = this.st.ids.statement("style");
      this.db.setCssStyle(refs(ids), styles, { ast: id2, range });
      this.simple({ type: "Style", kind: "style", range, targets: ids, id: id2 });
      return;
    }
    const id = this.ids.named("classDef", ids[0]?.text ?? "");
    this.db.defineClass(
      ids.map((n) => n.text),
      styles,
      { ast: id, range }
    );
    this.simple({ type: "ClassDef", kind: "classDef", range, classNames: ids, id });
  }
  classStatement() {
    const { c } = this;
    this.hint = CLASS_HINT;
    const start = c.start;
    this.consume();
    const ids = this.idList();
    const classNames = this.idList(CLASS_NAMES);
    const range = { start, end: this.last.end };
    const id = this.st.ids.statement("class");
    this.recordNames("name", ids);
    this.recordNames("class", classNames);
    this.db.setClass(
      refs(ids),
      classNames.map((n) => n.text),
      { ast: id, range }
    );
    this.simple({ type: "Class", kind: "class", range, targets: ids, classNames, id });
  }
};
var REQUIREMENT_BODY = {
  own: REQ_FIELDS,
  other: ELEMENT_FIELDS,
  otherHint: REQUIREMENT_FIELD_HINT
};
var ELEMENT_BODY = {
  own: ELEMENT_FIELDS,
  other: REQ_FIELDS,
  otherHint: ELEMENT_FIELD_HINT
};
var FIELD_KEY = {
  [T.Id]: "id",
  [T.Text]: "text",
  [T.Type]: "type",
  [T.DocRef]: "docRef"
};
var FIELD_SLOT = {
  id: "requirementId",
  text: "text",
  risk: "risk",
  verifyMethod: "verifyMethod",
  type: "type",
  docRef: "docRef"
};
var emptyRequirement = () => ({
  requirementId: "",
  text: "",
  risk: "",
  verifyMethod: ""
});
var emptyElement = () => ({ type: "", docRef: "" });
var refs = (names) => names.map((n) => ({ name: n.text, range: n.range }));
function trimEnd(src, range) {
  let end = range.end;
  while (end > range.start && /\s/.test(src[end - 1] ?? "")) end--;
  return { start: range.start, end };
}

// diagram-requirement/src/render/markers.ts
function drawMarker(w, marker, end, stroke, geometry, dataId) {
  const { x, y, ux, uy } = end;
  const nx = -uy;
  const ny = ux;
  if (marker === "contains") {
    const { cx, r } = REQUIREMENT_METRICS.circle;
    const ox = x + ux * cx;
    const oy = y + uy * cx;
    const plus = w.path().moveTo(ox - ux * r, oy - uy * r).lineTo(ox + ux * r, oy + uy * r).moveTo(ox - nx * r, oy - ny * r).lineTo(ox + nx * r, oy + ny * r).done();
    w.open("g", { class: "marker requirement_contains", "data-id": dataId });
    w.leaf("circle", { cx: ox, cy: oy, r, fill: "none", stroke, "stroke-width": geometry.stroke });
    w.leaf("path", { d: plus, fill: "none", stroke, "stroke-width": geometry.stroke });
    w.close();
    return;
  }
  const k = geometry.arrowScale;
  const bx = x + ux * REQUIREMENT_METRICS.chevron.length * k;
  const by = y + uy * REQUIREMENT_METRICS.chevron.length * k;
  const hx = nx * REQUIREMENT_METRICS.chevron.width * k / 2;
  const hy = ny * REQUIREMENT_METRICS.chevron.width * k / 2;
  const d = w.path().moveTo(bx + hx, by + hy).lineTo(x, y).moveTo(x, y).lineTo(bx - hx, by - hy).done();
  w.leaf("path", {
    class: "marker requirement_arrow",
    "data-id": dataId,
    d,
    fill: "none",
    stroke,
    "stroke-width": geometry.stroke * k
  });
}

// diagram-requirement/src/render/render.ts
var DASH2 = REQUIREMENT_METRICS.dash.join(",");
function paints(ctx, p) {
  const { theme: theme2 } = ctx;
  const authored = authoredColours(ctx.config);
  const relations = p.relations.length > 0;
  return {
    font: theme2.font(),
    fontSize: theme2.length("fontSize"),
    box: {
      fill: theme2.color("requirementBackground"),
      stroke: theme2.outline("requirementBorderColor"),
      strokeWidth: theme2.length("requirementBorderSize"),
      text: theme2.color("requirementTextColor"),
      shadow: theme2.value("dropShadow") === "none" ? void 0 : theme2.filter("dropShadow"),
      lift: theme2.gradient() ? REQUIREMENT_METRICS.dividerLift : 0,
      authoredFill: authored.has("requirementBackground"),
      authoredStroke: authored.has("requirementBorderColor")
    },
    line: relations ? { stroke: theme2.color("relationColor"), strokeWidth: theme2.length("relationStrokeWidth") } : void 0,
    label: relations ? {
      fill: theme2.color("relationLabelBackground"),
      text: theme2.color("relationLabelColor")
    } : void 0,
    // v12's title has no rule of its own: it takes the root's `fill: textColor`.
    title: p.title ? theme2.color("textColor") : void 0,
    slotOf: paletteSlots(theme2)
  };
}
function renderRequirement(model, layout, ctx, w) {
  const p = layout.requirement ?? prepareRequirement(model, ctx);
  const scene = { w, layout, p, ctx, paint: paints(ctx, p) };
  const title = p.title && titleAt(p.title, layout.width, REQUIREMENT_METRICS.titleMargin);
  openRoot(scene, model, titledViewBox(layout, title, REQUIREMENT_METRICS.viewBoxPadding));
  w.open("g", { class: "edgePaths", fill: "none" });
  for (const r of p.relations) drawRelation(scene, r);
  w.close();
  w.open("g", { class: "edgeLabels" });
  for (const r of p.relations) drawRelationLabel(scene, r);
  w.close();
  w.open("g", { class: "nodes", fill: scene.paint.box.text });
  for (const box of p.boxes) drawBox(scene, box);
  w.close();
  if (title) {
    w.label(title.label, title.x, title.y, {
      class: "requirementDiagramTitleText",
      fill: scene.paint.title
    });
  }
  w.close();
}
function openRoot({ w, ctx, paint }, model, viewBox) {
  openSvgRoot(w, ctx, {
    name: "requirement requirementDiagram",
    viewBox,
    maxWidth: ctx.config.requirement?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": paint.font,
      "font-size": paint.fontSize
    }
  });
}
function drawRelation({ w, layout, p, paint }, r) {
  const route = layout.edges.get(r.id);
  if (!route || route.points.length < 2) return;
  const line = paint.line;
  const curve = route.curve ?? (r.source === r.target ? "rounded" : p.curve);
  const path = routePath(w, route.points, curve, 0, 0, route.radius);
  w.outline("edge", "path", {
    class: "edge-thickness-normal edge-pattern-" + (r.dashed ? "dashed" : "solid") + " relationshipLine",
    "data-id": r.dataId,
    "data-ast": r.id,
    d: path.d,
    stroke: line.stroke,
    "stroke-width": line.strokeWidth,
    "stroke-dasharray": r.dashed ? DASH2 : void 0
  });
  const end = r.markerAt === "source" ? { x: path.sx, y: path.sy, ux: -path.sdx, uy: -path.sdy } : { x: path.ex, y: path.ey, ux: -path.edx, uy: -path.edy };
  if (p.markers) drawMarker(w, r.marker, end, line.stroke, p.markers, r.dataId);
}
function drawRelationLabel({ w, layout, ctx, paint }, r) {
  const at = layout.edges.get(r.id)?.label;
  if (!at || r.label.width === 0) return;
  const label = paint.label;
  edgeLabel(w, r.label, at, r.dataId, {
    fill: label.fill,
    stroke: paint.line.stroke,
    text: { fill: label.text },
    patch: (ctx.units ?? pxProfile).builder.labelPatch
  });
}
function boxOutline(boxPaint, slot, shape) {
  return {
    fill: boxPaint.authoredFill ? boxPaint.fill : slot?.fill ?? boxPaint.fill,
    stroke: boxPaint.authoredStroke ? boxPaint.stroke : slot?.stroke ?? boxPaint.stroke,
    "stroke-width": boxPaint.strokeWidth,
    ...shape
  };
}
function drawBox({ w, layout, ctx, paint }, view) {
  const placed = layout.nodes.get(view.id);
  if (!placed) return;
  const slot = paint.slotOf(view.slot);
  const boxPaint = paint.box;
  const shape = view.style.shape;
  w.open("g", {
    class: "node" + cls(view.classes),
    "data-id": view.box.name,
    "data-ast": view.id,
    "data-color-id": slot?.id,
    transform: translate(placed.x, placed.y)
  });
  const frame = grownBox(view, placed);
  const left = -view.width / 2;
  const top = -view.height / 2;
  const outline = boxOutline(boxPaint, slot, shape);
  w.outline("node", "rect", {
    class: "basic label-container outer-path",
    x: left - frame.dx,
    y: top - frame.dy,
    width: frame.width,
    height: frame.height,
    filter: boxPaint.shadow,
    ...outline
  });
  const ink = shape.fill ? ctx.theme.ink(shape.fill) : void 0;
  const text = { fill: ink, ...view.style.text };
  for (const line of view.lines) {
    const label = line.align === "start" ? { ...line.label, left: true } : line.label;
    w.label(label, left + line.x + line.label.width / 2, top + line.y + line.label.height / 2, {
      class: `label ${line.part}`,
      ...text
    });
  }
  if (view.divider !== void 0) {
    const lift = outline.stroke === boxPaint.stroke ? boxPaint.lift : 0;
    drawDivider(w, view, outline, { left: left - frame.dx, top, width: frame.width }, lift);
  }
  w.close();
}
function drawDivider(w, view, outline, { left, top, width }, lift) {
  const y = top + view.divider;
  const rule = w.path().moveTo(left, y).lineTo(left + width, y - lift).done();
  w.open("g", { class: "divider" });
  w.outline("divider", "path", {
    d: rule,
    fill: "none",
    stroke: outline.stroke,
    "stroke-width": outline["stroke-width"],
    "stroke-dasharray": outline["stroke-dasharray"],
    "stroke-opacity": outline["stroke-opacity"],
    opacity: outline.opacity
  });
  w.close();
}

// diagram-requirement/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("requirementBackground rqb color - requirementBorderColor rqc color - requirementBorderSize rqs length - requirementTextColor rqt color - relationLabelBackground rqlb color - relationColor rqrc color - relationLabelColor rqlc color - requirementEdgeLabelBackground rqeb color - requirementEdgeLabelColor rqec color - relationStrokeWidth rqw length - relationArrowScale rqas length -");

// diagram-requirement/src/theme/table.ts
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      requirementBackground: "mainBkg",
      requirementBorderColor: "nodeBorder",
      requirementBorderSize: "strokeWidth",
      requirementTextColor: "inline(nodeTextColor, textColor)",
      // The tag (D715): the diagram-level fill and ink, read through v12's names, so an
      // author's relationLabel* wins and the ink is contrasted with the fill actually drawn.
      requirementEdgeLabelBackground: "inline(linkLabelBkg, edgeLabelBackground)",
      relationLabelBackground: "requirementEdgeLabelBackground",
      // The ink (#1322, D713): textColor where it meets AA on the tag, else black or white,
      // whichever reads better (as `Theme.ink`, R-THEME-12).
      requirementEdgeLabelColor: "contrast(relationLabelBackground, textColor, contrast(relationLabelBackground, #000000, #ffffff))",
      relationLabelColor: "requirementEdgeLabelColor",
      relationColor: "canvasLineColor",
      relationStrokeWidth: "strokeWidth",
      relationArrowScale: "1"
    }
  },
  families: {
    classic: {
      tokens: {
        requirementBorderSize: 1.3,
        relationStrokeWidth: 1,
        relationArrowScale: 1
      }
    },
    redux: {
      tokens: { relationArrowScale: 0.8 }
    },
    indigo: { fallback: "redux" },
    neo: { fallback: "redux" }
  }
};

// diagram-requirement/src/plugin.ts
var DETECT = /^\s*requirement(Diagram)?/;
var requirement = {
  id: "requirement",
  formats: ["svg", "ascii"],
  layoutKind: "graph",
  detector: (text) => DETECT.test(text),
  parse: (text, ctx) => {
    const caps = ctx.limits ?? resolveLimits(ctx.config);
    return parseRequirement(text, {
      preprocessed: ctx.preprocessed,
      maxEdges: caps.maxEdges,
      maxNodes: caps.maxNodes
    });
  },
  labels: requirementLabels,
  layout: (model, ctx) => layoutRequirement(model, ctx),
  render: (model, layout, ctx, w) => renderRequirement(model, layout, ctx, w),
  configDefaults: requirementConfigDefaults,
  theme
};
export {
  requirement as default,
  requirement
};
