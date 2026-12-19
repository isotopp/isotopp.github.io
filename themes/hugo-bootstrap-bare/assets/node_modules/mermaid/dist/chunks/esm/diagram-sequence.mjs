import {
  KeepTextLexer
} from "./chunk-ZDNX47AY.mjs";
import "./chunk-2Z77URQ4.mjs";
import {
  decodePlaceholders
} from "./chunk-XFU5HYIT.mjs";
import {
  OffsetTokenParser,
  quoteFound
} from "./chunk-JDRM4BCB.mjs";
import {
  ARROW_HEADS,
  PARTICIPANT_KINDS,
  REVERSE_ARROWS,
  fontsOf,
  layoutSequence,
  sequenceMetrics,
  walk
} from "./chunk-ZLMP3552.mjs";
import {
  lowerCode
} from "./chunk-IG4MSXUD.mjs";
import "./chunk-KES5AG7G.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  STOP2 as STOP,
  TRIVIA,
  centreX,
  centreY,
  checkStyle,
  codePointEnd,
  cook,
  eofNote,
  idEscaper,
  inKindSet,
  isLineEnd,
  kindSet,
  openSvgRoot,
  paletteSlots,
  significantTokens,
  skipTo,
  sourceView
} from "./chunk-VWTZUDWZ.mjs";
import {
  AT,
  BACKSLASH,
  COLON,
  COMMA,
  CR,
  DASH,
  DEFAULT_LIMITS,
  DOT,
  GT,
  HASH,
  LBRACE,
  LF,
  LIMIT_CODES,
  LOWER_X,
  LPAREN,
  LT,
  PERCENT,
  PIPE,
  PLUS,
  RBRACE,
  RPAREN,
  SEMI,
  SLASH,
  SPACE,
  TAB,
  checkCssColor,
  checkLimit,
  diagramStart,
  isDigit,
  isSpace,
  isWord,
  isYamlMap,
  parseYaml,
  preprocess,
  resolveLimits
} from "./chunk-MY6BSTRB.mjs";

// diagram-sequence/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `sequenceDiagram`. */
  SD: F,
  Num: F + 1,
  ConfigStart: F + 2,
  ConfigContent: F + 3,
  ConfigEnd: F + 4,
  Actor: F + 5,
  /** jison's `INVALID` token (a bad id, or a character no rule takes). Not a lexical error. */
  Invalid: F + 6,
  Box: F + 7,
  Participant: F + 8,
  /** The `actor` keyword (jison `participant_actor`). */
  ParticipantActor: F + 9,
  Create: F + 10,
  Destroy: F + 11,
  As: F + 12,
  Loop: F + 13,
  Rect: F + 14,
  Opt: F + 15,
  Alt: F + 16,
  Else: F + 17,
  Par: F + 18,
  ParOver: F + 19,
  And: F + 20,
  Critical: F + 21,
  Option: F + 22,
  Break: F + 23,
  RestOfLine: F + 24,
  End: F + 25,
  LeftOf: F + 26,
  RightOf: F + 27,
  Links: F + 28,
  Link: F + 29,
  Properties: F + 30,
  Details: F + 31,
  Over: F + 32,
  Note: F + 33,
  Activate: F + 34,
  Deactivate: F + 35,
  /** `title …` to the end of the line, one token. */
  Title: F + 36,
  /** `title: …` to the end of the line, one token. */
  LegacyTitle: F + 37,
  AccTitle: F + 38,
  AccTitleValue: F + 39,
  AccDescr: F + 40,
  AccDescrValue: F + 41,
  /** `accDescr {` (jison returns no token for it). */
  AccDescrMultiline: F + 42,
  AccDescrMultilineValue: F + 43,
  /** The `}` closing `accDescr {` (jison returns no token for it). */
  AccDescrMultilineEnd: F + 44,
  Autonumber: F + 45,
  Off: F + 46,
  Comma: F + 47,
  /** `;`: a statement separator (jison `NEWLINE`). */
  Semi: F + 48,
  SolidArrow: F + 49,
  BidirectionalSolidArrow: F + 50,
  DottedArrow: F + 51,
  BidirectionalDottedArrow: F + 52,
  SolidOpenArrow: F + 53,
  DottedOpenArrow: F + 54,
  SolidCross: F + 55,
  DottedCross: F + 56,
  SolidPoint: F + 57,
  DottedPoint: F + 58,
  SolidArrowTopDotted: F + 59,
  SolidArrowBottomDotted: F + 60,
  StickArrowTopDotted: F + 61,
  StickArrowBottomDotted: F + 62,
  SolidArrowTopReverseDotted: F + 63,
  SolidArrowBottomReverseDotted: F + 64,
  StickArrowTopReverseDotted: F + 65,
  StickArrowBottomReverseDotted: F + 66,
  SolidArrowTop: F + 67,
  SolidArrowBottom: F + 68,
  StickArrowTop: F + 69,
  StickArrowBottom: F + 70,
  SolidArrowTopReverse: F + 71,
  SolidArrowBottomReverse: F + 72,
  StickArrowTopReverse: F + 73,
  StickArrowBottomReverse: F + 74,
  /** `:` and the message text after it, to `#`, `;` or the line end. */
  Txt: F + 75,
  Plus: F + 76,
  Minus: F + 77,
  /** `()`: a central connection. */
  Parens: F + 78,
  /**
   * The zero-width separator after an id that a `\s+as\s` lookahead sent to the alias state
   * when no `as` followed (jison's empty-match `NEWLINE`).
   */
  AliasEnd: F + 79,
  /** jison's `<<EOF>>` `NEWLINE`: zero-width, at the end of the text. A separator. */
  Eof: F + 80
};
var JISON_NAMES = {
  [T.SD]: "SD",
  [T.Num]: "NUM",
  [T.ConfigStart]: "CONFIG_START",
  [T.ConfigContent]: "CONFIG_CONTENT",
  [T.ConfigEnd]: "CONFIG_END",
  [T.Actor]: "ACTOR",
  [T.Invalid]: "INVALID",
  [T.Box]: "box",
  [T.Participant]: "participant",
  [T.ParticipantActor]: "participant_actor",
  [T.Create]: "create",
  [T.Destroy]: "destroy",
  [T.As]: "AS",
  [T.Loop]: "loop",
  [T.Rect]: "rect",
  [T.Opt]: "opt",
  [T.Alt]: "alt",
  [T.Else]: "else",
  [T.Par]: "par",
  [T.ParOver]: "par_over",
  [T.And]: "and",
  [T.Critical]: "critical",
  [T.Option]: "option",
  [T.Break]: "break",
  [T.RestOfLine]: "restOfLine",
  [T.End]: "end",
  [T.LeftOf]: "left_of",
  [T.RightOf]: "right_of",
  [T.Links]: "links",
  [T.Link]: "link",
  [T.Properties]: "properties",
  [T.Details]: "details",
  [T.Over]: "over",
  [T.Note]: "note",
  [T.Activate]: "activate",
  [T.Deactivate]: "deactivate",
  [T.Title]: "title",
  [T.LegacyTitle]: "legacy_title",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrMultilineValue]: "acc_descr_multiline_value",
  [T.Autonumber]: "autonumber",
  [T.Off]: "off",
  [T.Comma]: ",",
  [T.Semi]: "NEWLINE",
  [T.SolidArrow]: "SOLID_ARROW",
  [T.BidirectionalSolidArrow]: "BIDIRECTIONAL_SOLID_ARROW",
  [T.DottedArrow]: "DOTTED_ARROW",
  [T.BidirectionalDottedArrow]: "BIDIRECTIONAL_DOTTED_ARROW",
  [T.SolidOpenArrow]: "SOLID_OPEN_ARROW",
  [T.DottedOpenArrow]: "DOTTED_OPEN_ARROW",
  [T.SolidCross]: "SOLID_CROSS",
  [T.DottedCross]: "DOTTED_CROSS",
  [T.SolidPoint]: "SOLID_POINT",
  [T.DottedPoint]: "DOTTED_POINT",
  [T.SolidArrowTopDotted]: "SOLID_ARROW_TOP_DOTTED",
  [T.SolidArrowBottomDotted]: "SOLID_ARROW_BOTTOM_DOTTED",
  [T.StickArrowTopDotted]: "STICK_ARROW_TOP_DOTTED",
  [T.StickArrowBottomDotted]: "STICK_ARROW_BOTTOM_DOTTED",
  [T.SolidArrowTopReverseDotted]: "SOLID_ARROW_TOP_REVERSE_DOTTED",
  [T.SolidArrowBottomReverseDotted]: "SOLID_ARROW_BOTTOM_REVERSE_DOTTED",
  [T.StickArrowTopReverseDotted]: "STICK_ARROW_TOP_REVERSE_DOTTED",
  [T.StickArrowBottomReverseDotted]: "STICK_ARROW_BOTTOM_REVERSE_DOTTED",
  [T.SolidArrowTop]: "SOLID_ARROW_TOP",
  [T.SolidArrowBottom]: "SOLID_ARROW_BOTTOM",
  [T.StickArrowTop]: "STICK_ARROW_TOP",
  [T.StickArrowBottom]: "STICK_ARROW_BOTTOM",
  [T.SolidArrowTopReverse]: "SOLID_ARROW_TOP_REVERSE",
  [T.SolidArrowBottomReverse]: "SOLID_ARROW_BOTTOM_REVERSE",
  [T.StickArrowTopReverse]: "STICK_ARROW_TOP_REVERSE",
  [T.StickArrowBottomReverse]: "STICK_ARROW_BOTTOM_REVERSE",
  [T.Txt]: "TXT",
  [T.Plus]: "+",
  [T.Minus]: "-",
  [T.Parens]: "()",
  [T.AliasEnd]: "NEWLINE",
  [T.Eof]: "NEWLINE",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-sequence/src/parser/lexer.ts
var S = {
  INITIAL: 0,
  ID: 1,
  ALIAS: 2,
  LINE: 3,
  CONFIG: 4,
  acc_title: 5,
  acc_descr: 6,
  acc_descr_multiline: 7,
  ARROW_END: 8
};
var S_NAMES = [
  "INITIAL",
  "ID",
  "ALIAS",
  "LINE",
  "CONFIG",
  "acc_title",
  "acc_descr",
  "acc_descr_multiline",
  "ARROW_END"
];
var B = {
  /** `\b`: the next character is not a word character. */
  Word: 0,
  /** `(?=[ \t]+[^/\\+()<>:\n,;\s-])`: the menu keywords `links`, `link`, … */
  Menu: 1
};
var kw = (word, kind, begin = -1, boundary2 = B.Word) => ({
  word,
  kind,
  begin,
  boundary: boundary2
});
var KEYWORDS = [
  kw("box", T.Box, S.LINE),
  kw("participant", T.Participant, S.ID),
  kw("actor", T.ParticipantActor, S.ID),
  kw("create", T.Create),
  kw("destroy", T.Destroy, S.ID),
  kw("loop", T.Loop, S.LINE),
  kw("rect", T.Rect, S.LINE),
  kw("opt", T.Opt, S.LINE),
  kw("alt", T.Alt, S.LINE),
  kw("else", T.Else, S.LINE),
  kw("par", T.Par, S.LINE),
  kw("par_over", T.ParOver, S.LINE),
  kw("and", T.And, S.LINE),
  kw("critical", T.Critical, S.LINE),
  kw("option", T.Option, S.LINE),
  kw("break", T.Break, S.LINE),
  kw("end", T.End),
  kw("left of", T.LeftOf),
  kw("right of", T.RightOf),
  kw("links", T.Links, -1, B.Menu),
  kw("link", T.Link, -1, B.Menu),
  kw("properties", T.Properties, -1, B.Menu),
  kw("details", T.Details, -1, B.Menu),
  kw("over", T.Over),
  kw("note", T.Note),
  kw("activate", T.Activate, S.ID),
  kw("deactivate", T.Deactivate, S.ID)
];
var LATE_KEYWORDS = [
  kw("sequencediagram", T.SD),
  kw("autonumber", T.Autonumber),
  kw("off", T.Off)
];
var ARROWS = [
  ["->>", T.SolidArrow],
  ["<<->>", T.BidirectionalSolidArrow],
  ["-->>", T.DottedArrow],
  ["<<-->>", T.BidirectionalDottedArrow],
  ["->", T.SolidOpenArrow],
  ["-->", T.DottedOpenArrow],
  ["-x", T.SolidCross],
  ["--x", T.DottedCross],
  ["-)", T.SolidPoint],
  ["--)", T.DottedPoint],
  ["--|\\", T.SolidArrowTopDotted],
  ["--|/", T.SolidArrowBottomDotted],
  ["--\\\\", T.StickArrowTopDotted],
  ["--//", T.StickArrowBottomDotted],
  ["/|--", T.SolidArrowTopReverseDotted],
  ["\\|--", T.SolidArrowBottomReverseDotted],
  ["//--", T.StickArrowTopReverseDotted],
  ["\\\\--", T.StickArrowBottomReverseDotted],
  ["-|\\", T.SolidArrowTop],
  ["-|/", T.SolidArrowBottom],
  ["-\\\\", T.StickArrowTop],
  ["-//", T.StickArrowBottom],
  ["/|-", T.SolidArrowTopReverse],
  ["\\|-", T.SolidArrowBottomReverse],
  ["//-", T.StickArrowTopReverse],
  ["\\\\-", T.StickArrowBottomReverse]
];
var isArrowStart = (c) => c === DASH || c === LT || c === SLASH || c === BACKSLASH;
var isActorStop = (c) => c === SLASH || c === BACKSLASH || c === LPAREN || c === RPAREN || isActorTailStop(c);
var isActorTailStop = (c) => c === PLUS || c === LT || c === DASH || c === GT || c === COLON || c === LF || c === COMMA || c === SEMI;
var isIdStop = (c) => c === LT || c === GT || c === COLON || c === LF || c === COMMA || c === SEMI || c === AT;
var isLineStop = (c) => c === HASH || c === LF || c === SEMI;
var isMenuStop = (c) => Number.isNaN(c) || isSpace(c) || c === SLASH || c === BACKSLASH || c === PLUS || c === LPAREN || c === RPAREN || c === LT || c === GT || c === COLON || c === COMMA || c === SEMI || c === DASH;
var isLineBlank = (c) => c !== LF && isSpace(c);
var OPTIONS = { charsPerToken: 4, crlf: "keep", dropSpace: false };
function lex(src, from, view, probe) {
  return new SequenceLexer(src, from, view, OPTIONS).run(probe, S_NAMES);
}
var SequenceLexer = class extends KeepTextLexer {
  /** One step: the rule that matches at {@link p}, or an Error token where none does. */
  step(c) {
    if (!this.rule(c)) {
      this.emit(Kind.Error, this.p, c === LF ? this.p : codePointEnd(this.text, this.p));
      this.stack.length = 0;
      this.state = S.INITIAL;
    }
  }
  /** The token a rule matching the empty input at the end gives in the current state. */
  endKind() {
    switch (this.state) {
      case S.INITIAL:
        return T.Eof;
      case S.ALIAS:
        return T.AliasEnd;
      case S.LINE:
        return T.RestOfLine;
      case S.acc_title:
        return T.AccTitleValue;
      case S.acc_descr:
        return T.AccDescrValue;
      case S.acc_descr_multiline:
        return T.AccDescrMultilineValue;
      default:
        return -1;
    }
  }
  // --- Offsets and output -------------------------------------------------------------------
  emit(kind, s, end, next = end) {
    super.emit(kind, s, end, next);
    return true;
  }
  /** Write `text[s, e)` trimmed (jison's `yytext.trim()`), and move past it. */
  trimmed(kind, s, e) {
    let a = s;
    let b = e;
    while (a < b && isSpace(this.text.charCodeAt(a))) a++;
    while (b > a && isSpace(this.text.charCodeAt(b - 1))) b--;
    return this.emit(kind, a, b, e);
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The end of the run of `[^#\n;]` from `q`. */
  lineRun(q) {
    let j = q;
    while (j < this.n && !isLineStop(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** `as` followed by `\s`, at `q` (the alias lookahead `\s+as\s`, after its blanks). */
  asAt(q) {
    return this.literal("as", q) && isSpace(this.text.charCodeAt(q + 2));
  }
  // --- States -------------------------------------------------------------------------------
  /** The rule of the current start condition that matches at {@link p}, if any. */
  rule(c) {
    switch (this.state) {
      case S.INITIAL:
        return this.initial(c);
      case S.ID:
        return this.id(c);
      case S.ALIAS:
        return this.alias(c);
      case S.LINE:
        return this.line(c);
      case S.CONFIG:
        return this.config(c);
      case S.acc_title:
      case S.acc_descr:
        return this.accValue();
      case S.ARROW_END:
        return this.arrowEnd(c);
      default:
        return this.accDescrMultiline(c);
    }
  }
  initial(c) {
    const { text, p } = this;
    if (c === LF) {
      let e = p + 1;
      while (text.charCodeAt(e) === LF) e++;
      return this.emit(Kind.Newline, p, e);
    }
    if (isSpace(c)) {
      this.p = this.spaces(p);
      return true;
    }
    if (c === HASH || c === PERCENT && text.charCodeAt(p + 1) !== LBRACE || c !== RBRACE && text.charCodeAt(p + 1) === PERCENT && text.charCodeAt(p + 2) === PERCENT) {
      return this.emit(Kind.Comment, p, this.lineEnd(p));
    }
    if (this.num(c)) return true;
    if (this.keyword(KEYWORDS)) return true;
    if (this.titles(c)) return true;
    if (this.acc(c)) return true;
    if (this.keyword(LATE_KEYWORDS)) return true;
    if (c === COMMA) return this.emit(T.Comma, p, p + 1);
    if (c === SEMI) return this.emit(T.Semi, p, p + 1);
    if (this.actor(c)) return true;
    if (isArrowStart(c) && this.arrow()) return true;
    if (c === COLON) return this.emit(T.Txt, p, this.lineRun(p + 1));
    if (c === PLUS) return this.emit(T.Plus, p, p + 1);
    if (c === DASH) return this.emit(T.Minus, p, p + 1);
    if (c === LPAREN && text.charCodeAt(p + 1) === RPAREN) return this.emit(T.Parens, p, p + 2);
    return this.emit(T.Invalid, p, p + 1);
  }
  /** `([0-9]+(\.[0-9]{1,2})?|\.[0-9]{1,2})(?=[ \n]+)` */
  num(c) {
    const { text, p } = this;
    let e = p;
    while (isDigit(text.charCodeAt(e))) e++;
    if (e === p && c !== DOT) return false;
    if (text.charCodeAt(e) === DOT && isDigit(text.charCodeAt(e + 1))) {
      e += 2;
      if (isDigit(text.charCodeAt(e))) e++;
    } else if (e === p) return false;
    const d = text.charCodeAt(e);
    if (d !== SPACE && d !== LF) return false;
    return this.emit(T.Num, p, e);
  }
  keyword(list) {
    const { text, p } = this;
    const c = lowerCode(text.charCodeAt(p));
    for (const k of list) {
      if (k.word.charCodeAt(0) !== c || !this.literal(k.word, p)) continue;
      const e = p + k.word.length;
      if (k.boundary === B.Word) {
        if (isWord(text.charCodeAt(e))) continue;
      } else {
        let j = e;
        while (text.charCodeAt(j) === SPACE || text.charCodeAt(j) === TAB) j++;
        if (j === e || isMenuStop(text.charCodeAt(j))) continue;
      }
      this.emit(k.kind, p, e);
      if (k.begin !== -1) this.pushState(k.begin);
      return true;
    }
    return false;
  }
  /** `title\s[^#\n;]+` and `title:\s[^#\n;]+`. */
  titles(c) {
    if (lowerCode(c) !== 116 || !this.literal("title", this.p)) return false;
    const q = this.p + 5;
    const colon = this.text.charCodeAt(q) === COLON ? 1 : 0;
    if (!isSpace(this.text.charCodeAt(q + colon))) return false;
    const after = q + colon + (this.raw.charCodeAt(q + colon) === CR ? 2 : 1);
    const e = this.lineRun(after);
    if (e === after) return false;
    return this.emit(colon ? T.LegacyTitle : T.Title, this.p, e);
  }
  /** `accTitle\s*:\s*`, `accDescr\s*:\s*` and `accDescr\s*\{\s*`. */
  acc(c) {
    const { text, p } = this;
    if (lowerCode(c) !== 97) return false;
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
  /**
   * The generic ACTOR rule, trimmed: a run of the first class, then repeats of
   * `(?!arrow prefix)-*` and a run of the second class. Greedy without backtracking: each
   * repeat stops at a character neither class takes, so no shorter split matches more.
   */
  actor(c) {
    const { text, p } = this;
    if (isActorStop(c)) return false;
    let q = p + 1;
    while (q < this.n && !isActorStop(text.charCodeAt(q))) q++;
    for (; ; ) {
      if (this.arrowPrefix(q)) break;
      let j = q;
      while (text.charCodeAt(j) === DASH) j++;
      if (j >= this.n || isActorTailStop(text.charCodeAt(j))) break;
      while (j < this.n && !isActorTailStop(text.charCodeAt(j))) j++;
      q = j;
    }
    return this.trimmed(T.Actor, p, q);
  }
  /**
   * The ACTOR rule's negative lookahead: `-x`, `--x`, `-)`, `--)`, `-|\`, `-\`, `-/`, `-//`,
   * `-|/`, `/|-`, `\|-`, `//-`, `\\-`, `--|\`, `--` or `()` at `q`.
   */
  arrowPrefix(q) {
    const t = this.text;
    const c = t.charCodeAt(q);
    const d = t.charCodeAt(q + 1);
    if (c === DASH) {
      if (lowerCode(d) === LOWER_X || d === RPAREN || d === BACKSLASH || d === SLASH || d === DASH)
        return true;
      const e = t.charCodeAt(q + 2);
      return d === PIPE && (e === BACKSLASH || e === SLASH);
    }
    if (c === SLASH || c === BACKSLASH) {
      return (d === PIPE || d === c) && t.charCodeAt(q + 2) === DASH;
    }
    return c === LPAREN && d === RPAREN;
  }
  arrow() {
    for (const [word, kind] of ARROWS) {
      if (!this.literal(word, this.p)) continue;
      this.emit(kind, this.p, this.p + word.length);
      this.pushState(S.ARROW_END);
      return true;
    }
    return false;
  }
  /**
   * Right after an arrow (D875): a `-` or `+` is the activation shortcut, never the start of
   * another arrow (`B-->>-xA` deactivates `B` and sends to `xA`). `(?!\n)\s+` first: a run of
   * `\s` that does not start with a line break is skipped whole, as the initial state's `\s+`
   * skips it. Anything else, a line break directly after the arrow included, leaves the state
   * without reading a character (jison's empty rule), and the initial state reads it.
   */
  arrowEnd(c) {
    if (isLineBlank(c)) {
      this.p = this.spaces(this.p);
      return true;
    }
    this.popState();
    if (c === DASH) return this.emit(T.Minus, this.p, this.p + 1);
    if (c === PLUS) return this.emit(T.Plus, this.p, this.p + 1);
    return true;
  }
  id(c) {
    const { text, p } = this;
    if (isLineBlank(c)) {
      let e2 = p + 1;
      while (isLineBlank(text.charCodeAt(e2))) e2++;
      this.p = e2;
      return true;
    }
    if (c === HASH) return this.emit(Kind.Comment, p, this.lineEnd(p));
    if (c === AT && text.charCodeAt(p + 1) === LBRACE) {
      this.emit(T.ConfigStart, p, p + 2);
      this.pushState(S.CONFIG);
      return true;
    }
    let e = p;
    while (e < this.n && !isIdStop(text.charCodeAt(e)) && !isSpace(text.charCodeAt(e))) e++;
    if (e > p) {
      const j = this.spaces(e);
      if (text.charCodeAt(j) === AT && text.charCodeAt(j + 1) === LBRACE) {
        return this.emit(T.Actor, p, e);
      }
      if (j > e && this.asAt(j)) {
        this.emit(T.Actor, p, e);
        this.pushState(S.ALIAS);
        return true;
      }
    }
    return this.idRun(c, e);
  }
  /**
   * The ID rules after the lookahead ones, from the end `from` of the run without blanks:
   * `[^<>:\n,;@]+(?=\s*[\n;#]|$)` (the whole run when a line end or `;` follows it, else the
   * run up to its last `#`, where the lookahead backtracks to), then `[^<>:\n,;@]*<[^\n]*` and
   * `[^\n]+` (trimmed), both INVALID.
   */
  idRun(c, from) {
    const { text, p } = this;
    let e = from;
    while (e < this.n && !isIdStop(text.charCodeAt(e))) e++;
    const d = text.charCodeAt(e);
    if (e > p) {
      let end = d === LF || d === SEMI || e >= this.n ? e : -1;
      for (let h = e - 1; end === -1 && h > p; h--) if (text.charCodeAt(h) === HASH) end = h;
      if (end !== -1) {
        this.trimmed(T.Actor, p, end);
        this.popState();
        return true;
      }
    }
    if (d === LT) {
      this.emit(T.Invalid, p, this.lineEnd(e));
      this.popState();
      return true;
    }
    if (c === LF) return false;
    this.trimmed(T.Invalid, p, this.lineEnd(p));
    this.popState();
    return true;
  }
  alias(c) {
    const { p } = this;
    if (isLineBlank(c)) {
      let e = p + 1;
      while (isLineBlank(this.text.charCodeAt(e))) e++;
      this.p = e;
      return true;
    }
    if (c === HASH) return this.emit(Kind.Comment, p, this.lineEnd(p));
    this.popState();
    this.popState();
    if (this.literal("as", p) && !isWord(this.text.charCodeAt(p + 2))) {
      this.emit(T.As, p, p + 2);
      this.pushState(S.LINE);
      return true;
    }
    return this.emit(T.AliasEnd, p, p);
  }
  line(c) {
    const { p } = this;
    if (isLineBlank(c)) {
      let e = p + 1;
      while (isLineBlank(this.text.charCodeAt(e))) e++;
      this.p = e;
      return true;
    }
    if (c === HASH) return this.emit(Kind.Comment, p, this.lineEnd(p));
    this.popState();
    return this.emit(T.RestOfLine, p, this.lineRun(p));
  }
  config(c) {
    const { text, p } = this;
    if (c !== RBRACE) {
      const e = text.indexOf("}", p);
      return this.emit(T.ConfigContent, p, e === -1 ? this.n : e);
    }
    this.emit(T.ConfigEnd, p, p + 1);
    this.popState();
    const j = this.spaces(p + 1);
    if (j > p + 1 && this.asAt(j)) this.pushState(S.ALIAS);
    else this.popState();
    return true;
  }
  /** `[^\n]*` (the acc title and the one-line acc description). */
  accValue() {
    const kind = this.state === S.acc_title ? T.AccTitleValue : T.AccDescrValue;
    this.popState();
    return this.emit(kind, this.p, this.lineEnd(this.p));
  }
  accDescrMultiline(c) {
    const { text, p } = this;
    if (c === RBRACE) {
      this.popState();
      return this.emit(T.AccDescrMultilineEnd, p, p + 1);
    }
    const e = text.indexOf("}", p);
    return this.emit(T.AccDescrMultilineValue, p, e === -1 ? this.n : e);
  }
};

// diagram-sequence/src/parser/arrows.ts
var ARROW_KINDS = {
  [T.SolidOpenArrow]: "solid_open",
  [T.DottedOpenArrow]: "dotted_open",
  [T.SolidArrow]: "solid",
  [T.SolidArrowTop]: "solid_top",
  [T.SolidArrowBottom]: "solid_bottom",
  [T.StickArrowTop]: "stick_top",
  [T.StickArrowBottom]: "stick_bottom",
  [T.SolidArrowTopDotted]: "solid_top_dotted",
  [T.SolidArrowBottomDotted]: "solid_bottom_dotted",
  [T.StickArrowTopDotted]: "stick_top_dotted",
  [T.StickArrowBottomDotted]: "stick_bottom_dotted",
  [T.SolidArrowTopReverse]: "solid_arrow_top_reverse",
  [T.SolidArrowBottomReverse]: "solid_arrow_bottom_reverse",
  [T.StickArrowTopReverse]: "stick_arrow_top_reverse",
  [T.StickArrowBottomReverse]: "stick_arrow_bottom_reverse",
  [T.SolidArrowTopReverseDotted]: "solid_arrow_top_reverse_dotted",
  [T.SolidArrowBottomReverseDotted]: "solid_arrow_bottom_reverse_dotted",
  [T.StickArrowTopReverseDotted]: "stick_arrow_top_reverse_dotted",
  [T.StickArrowBottomReverseDotted]: "stick_arrow_bottom_reverse_dotted",
  [T.BidirectionalSolidArrow]: "bidirectional_solid",
  [T.DottedArrow]: "dotted",
  [T.BidirectionalDottedArrow]: "bidirectional_dotted",
  [T.SolidCross]: "solid_cross",
  [T.DottedCross]: "dotted_cross",
  [T.SolidPoint]: "solid_point",
  [T.DottedPoint]: "dotted_point"
};
var ARROW_TOKENS = Object.keys(ARROW_KINDS).map(Number);

// diagram-sequence/src/parser/tables.ts
var LINE_END = [Kind.Newline, T.Semi, T.AliasEnd, T.Eof];
var NEWLINE = kindSet(...LINE_END);
var BOUNDARY = kindSet(Kind.EOF, ...LINE_END);
var PARSER_TRIVIA = kindSet(
  ...[...TRIVIA.keys()].filter((k) => TRIVIA[k] === 1),
  T.AccDescrMultiline,
  T.AccDescrMultilineEnd
);
var ACTOR = [T.Actor];
var ACTOR_OR_LINK = [T.Actor, T.Link];
var PARTICIPANT_KEYWORDS = [T.Participant, T.ParticipantActor, T.Destroy];
var FRAGMENTS = {
  [T.Loop]: "loop",
  [T.Alt]: "alt",
  [T.Opt]: "opt",
  [T.Par]: "par",
  [T.ParOver]: "par_over",
  [T.Critical]: "critical",
  [T.Break]: "break"
};
var SECTION_OF = {
  alt: T.Else,
  par: T.And,
  par_over: T.And,
  critical: T.Option
};
var SECTION_NAMES = {
  [T.Else]: "else",
  [T.And]: "and",
  [T.Option]: "option"
};
var MENUS = {
  [T.Links]: "Links",
  [T.Link]: "Link",
  [T.Properties]: "Properties",
  [T.Details]: "Details"
};
var STATEMENT_START = [
  T.Actor,
  T.Participant,
  T.ParticipantActor,
  T.Create,
  T.Destroy,
  T.Box,
  T.Autonumber,
  T.Activate,
  T.Deactivate,
  T.Note,
  T.Links,
  T.Link,
  T.Properties,
  T.Details,
  T.Title,
  T.LegacyTitle,
  T.AccTitle,
  T.AccDescr,
  T.AccDescrMultilineValue,
  T.Loop,
  T.Rect,
  T.Opt,
  T.Alt,
  T.Par,
  T.ParOver,
  T.Critical,
  T.Break
];
var DOC_KINDS = [...STATEMENT_START, ...LINE_END, T.Invalid, Kind.EOF];
var BLOCK_KINDS = [...DOC_KINDS, T.End];
var SECTION_KINDS = {
  [T.Else]: [...BLOCK_KINDS, T.Else],
  [T.And]: [...BLOCK_KINDS, T.And],
  [T.Option]: [...BLOCK_KINDS, T.Option]
};
var BOX_KINDS = [...PARTICIPANT_KEYWORDS, ...LINE_END, T.End];
var HEADER = [T.SD];
var HEADER_START = [...LINE_END, T.SD];
var AFTER_ACTOR = [...ARROW_TOKENS, T.Parens];
var AFTER_ARROW = [T.Plus, T.Minus, T.Parens, T.Actor, T.Link];
var AFTER_CENTRAL_ARROW = [T.Parens, T.Actor, T.Link];
var AFTER_PARTICIPANT = [T.As, T.ConfigStart, ...LINE_END];
var AFTER_CONFIG = [T.As, ...LINE_END];
var PLACEMENTS = [T.LeftOf, T.RightOf, T.Over];
var AFTER_OVER = [T.Comma, T.Txt];
var AFTER_AUTONUMBER = [T.Num, T.Off, ...LINE_END];
var AFTER_NUM = [T.Num, ...LINE_END];
var TXT = [T.Txt];
var REST = [T.RestOfLine];
var AS_REST = [T.RestOfLine];
var CONFIG_CONTENT = [T.ConfigContent];
var CONFIG_END = [T.ConfigEnd];
var ACC_TITLE_VALUE = [T.AccTitleValue];
var ACC_DESCR_VALUE = [T.AccDescrValue];
var PROBE_FOLLOWS = kindSet(...ARROW_TOKENS, T.Plus, T.Minus, T.Parens, T.Comma, T.Semi);
var EXPECTED = new ExpectedTable([
  ["a participant id", [T.Actor, T.Link]],
  ["an arrow such as `->>`", ARROW_TOKENS],
  ["an activation sign such as `+`", [T.Plus, T.Minus]],
  ["a central connection `()`", [T.Parens]],
  ["a message text such as `: Hello`", [T.Txt]],
  ["`as`", [T.As]],
  ["participant data `@{ \u2026 }`", [T.ConfigStart]],
  ["the participant data", [T.ConfigContent]],
  ["`}`", [T.ConfigEnd]],
  ["a note position such as `left of`", PLACEMENTS],
  ["`,`", [T.Comma]],
  ["a number", [T.Num]],
  ["`off`", [T.Off]],
  ["a participant line such as `participant A`", PARTICIPANT_KEYWORDS],
  ["`end`", [T.End]],
  ["`else`", [T.Else]],
  ["`and`", [T.And]],
  ["`option`", [T.Option]],
  ["a line break or `;`", [Kind.Newline, T.Semi, T.AliasEnd]],
  ["a statement such as `participant` or `loop`", STATEMENT_START.filter((k) => k !== T.Actor)],
  ["`sequenceDiagram`", [T.SD]],
  ["text", [T.RestOfLine, T.AccTitleValue, T.AccDescrValue, T.AccDescrMultilineValue]],
  ["the end of the text", [Kind.EOF, T.Eof]]
]);
var HINTS = {
  [T.Participant]: "write it as `participant <id>` or `participant <id> as <label>`",
  [T.ParticipantActor]: "write it as `actor <id>` or `actor <id> as <label>`",
  [T.Destroy]: "write it as `destroy <id>`",
  [T.Create]: "write it as `create participant <id>` or `create actor <id>`",
  [T.Note]: "write it as `note left of <id>: <text>`, `note right of <id>: <text>` or `note over <id>,<id>: <text>`",
  [T.Activate]: "write it as `activate <id>`",
  [T.Deactivate]: "write it as `deactivate <id>`",
  [T.Autonumber]: "write it as `autonumber`, `autonumber <start>`, `autonumber <start> <step>` or `autonumber off`",
  [T.Actor]: "write a message as `<from><arrow><to>: <text>`, e.g. `Alice->>Bob: Hello`",
  [T.Links]: 'write it as `links <id>: {"label": "url"}`',
  [T.Link]: "write it as `link <id>: <label> @ <url>`",
  [T.Properties]: 'write it as `properties <id>: {"key": "value"}`',
  [T.Details]: "write it as `details <id>: <element id>`"
};
var esc = /* @__PURE__ */ idEscaper();
var KEYWORD_NAMES = {
  [T.Participant]: "participant",
  [T.ParticipantActor]: "actor",
  [T.Destroy]: "destroy"
};
var PLACEMENT_NAMES = {
  [T.LeftOf]: "left",
  [T.RightOf]: "right",
  [T.Over]: "over"
};
var SECTION_OWNERS = {
  [T.Else]: "`alt`",
  [T.And]: "`par` or `par_over`",
  [T.Option]: "`critical`"
};

// diagram-sequence/src/parser/builder.ts
var SequenceBuilder = class {
  constructor(sink, caps) {
    this.sink = sink;
    this.caps = caps;
  }
  participants = /* @__PURE__ */ new Map();
  boxes = [];
  /** The statement list being filled, innermost block last. */
  lists = [[]];
  currentBox;
  lastCreated;
  lastDestroyed;
  /** Participants whose destroying message has passed. */
  gone = /* @__PURE__ */ new Set();
  /** Open activations per participant, over the whole diagram so far (v12 `activationCount`). */
  active = /* @__PURE__ */ new Map();
  /** Messages so far, blocks included, for the `maxEdges` cap. */
  messages = 0;
  title;
  accTitle = "";
  accDescr = "";
  get list() {
    return this.lists[this.lists.length - 1];
  }
  // ---- participants (v12 addActor) -----------------------------------------------------
  /** A mention in a message, note or menu statement: adds the participant if it is new. */
  mention(id, ast, range) {
    this.add({ id, ast, range });
  }
  /** `participant …`, `actor …` (and the participant line of `create …`). */
  declare(parts) {
    this.add(parts);
  }
  /** `create participant …`: the id must be new, and the next message must go to it. */
  create(parts) {
    if (this.participants.has(parts.id)) {
      this.sink.error(
        "SEQUENCE_CREATE_EXISTING",
        `\`${parts.id}\` already exists, so it cannot be created here: give the created participant another id and use \`as\` for its label.`,
        parts.range
      );
    }
    this.lastCreated = { id: parts.id, range: parts.range };
    this.add(parts).createAst = parts.ast;
  }
  /** `destroy A`: the next message must come from or go to it. */
  destroy(id, ast, range) {
    this.lastDestroyed = { id, range };
    const p = this.participants.get(id);
    if (p) p.destroyAst = ast;
    else this.pendingDestroyAst.set(id, ast);
  }
  pendingDestroyAst = /* @__PURE__ */ new Map();
  /** The description a declaration gives: its `as …`, or the `@{ alias }` in its place. */
  description(parts) {
    const d = parts.description;
    if (parts.dataAlias === void 0 || d && d.text !== parts.id) return d;
    return d?.wrap === void 0 ? { text: parts.dataAlias } : { text: parts.dataAlias, wrap: d.wrap };
  }
  /** The box a participant ends up in (index), checking that it is in one box only. */
  boxOf(old, parts) {
    const box = this.currentBox;
    const current = box ? this.boxes.indexOf(box) : void 0;
    if (!old) return current;
    if (box && old.box !== void 0 && this.boxes[old.box] !== box) {
      this.sink.error(
        "SEQUENCE_BOX_CONFLICT",
        `\`${parts.id}\` is already in the box \`${this.boxes[old.box]?.label ?? ""}\`: a participant can be in one box only.`,
        parts.range
      );
    }
    return old.box ?? current;
  }
  /** Adds or redeclares a participant; returns its record. */
  add(parts) {
    const { id } = parts;
    const kind = parts.dataType ?? parts.kind;
    let description = this.description(parts);
    const old = this.participants.get(id);
    const boxIndex = this.boxOf(old, parts);
    if (old) {
      setBox(old, boxIndex);
      if (description === void 0) return old;
    }
    if (kind === void 0) description = void 0;
    const p = old ?? { id, ast: parts.ast, label: id, kind: "participant" };
    delete p.links;
    delete p.properties;
    if (old) this.sink.menusReset(id);
    p.label = description?.text ?? id;
    p.kind = kind ?? "participant";
    if (description?.wrap !== void 0) p.wrap = description.wrap;
    else delete p.wrap;
    setBox(p, boxIndex);
    if (!old) {
      const destroyAst = this.pendingDestroyAst.get(id);
      if (destroyAst !== void 0) p.destroyAst = destroyAst;
      this.participants.set(id, p);
      const { size } = this.participants;
      checkLimit(this.sink, "maxNodes", size, this.caps.maxNodes, "participants", parts.range);
    }
    this.currentBox?.participants.push(id);
    return p;
  }
  /** Merge actor menu data into `id` (v12 `insertLinks`/`insertProperties`). */
  menu(id, data) {
    const p = this.participants.get(id);
    if (data.links) p.links = { ...p.links, ...data.links };
    if (data.properties) p.properties = { ...p.properties, ...data.properties };
  }
  // ---- boxes ---------------------------------------------------------------------------
  openBox(ast, data) {
    const box = { ast, label: data.text ?? "", participants: [] };
    if (data.color !== "transparent") box.color = data.color;
    if (data.wrap !== void 0) box.wrap = data.wrap;
    this.boxes.push(box);
    this.currentBox = box;
  }
  closeBox() {
    this.currentBox = void 0;
  }
  // ---- statements ----------------------------------------------------------------------
  /** A message (v12 `addMessage`, with its create/destroy checks). */
  message(m, range) {
    const created = this.lastCreated;
    const destroyed = this.lastDestroyed;
    let ends;
    if (created) {
      this.lastCreated = void 0;
      if (m.to === created.id) {
        const p = this.participants.get(created.id);
        if (p) p.createdBy = m.ast;
      } else {
        this.sink.error(
          "SEQUENCE_CREATE_MESSAGE",
          `\`${created.id}\` is created here, so the next message must go to it.`,
          created.range
        );
      }
    } else if (destroyed) {
      this.lastDestroyed = void 0;
      if (m.to === destroyed.id || m.from === destroyed.id) {
        const p = this.participants.get(destroyed.id);
        if (p) p.destroyedBy = m.ast;
        ends = destroyed.id;
      } else {
        this.sink.error(
          "SEQUENCE_DESTROY_MESSAGE",
          `\`${destroyed.id}\` is destroyed here, so the next message must come from it or go to it.`,
          destroyed.range
        );
      }
    }
    if (this.gone.has(m.from) || this.gone.has(m.to)) this.afterDestroy(m, range);
    if (ends !== void 0) this.gone.add(ends);
    this.list.push(m);
    this.messages++;
    checkLimit(this.sink, "maxEdges", this.messages, this.caps.maxEdges, "messages", range);
  }
  afterDestroy(m, range) {
    const id = this.gone.has(m.from) ? m.from : m.to;
    this.sink.warn(
      "SEQUENCE_AFTER_DESTROY",
      `\`${id}\` was destroyed by an earlier message: this message is drawn below its end.`,
      range
    );
  }
  /** An activation change on `id` (`activate`, `+`); true when it is allowed. */
  activate(id) {
    this.active.set(id, (this.active.get(id) ?? 0) + 1);
  }
  /** A deactivation (`deactivate`, `-`): an error when `id` has no open activation. */
  deactivate(id, range) {
    const n = this.active.get(id) ?? 0;
    if (n < 1) {
      this.sink.error(
        "SEQUENCE_INACTIVE",
        `\`${id}\` is not active here, so it cannot be deactivated: activate it first, with \`activate ${id}\` or a \`+\` message.`,
        range
      );
      return false;
    }
    this.active.set(id, n - 1);
    return true;
  }
  statement(s) {
    this.list.push(s);
  }
  // ---- blocks --------------------------------------------------------------------------
  /** Open a fragment; its first section is filled until {@link section} or {@link close}. */
  openFragment(ast, fragment, label) {
    const first = { label: label.text, statements: [] };
    if (label.wrap !== void 0) first.wrap = label.wrap;
    const f = { kind: "fragment", ast, fragment, sections: [first] };
    this.list.push(f);
    this.lists.push(first.statements);
    return f;
  }
  /** An `else`/`and`/`option` line of the open fragment `f`. */
  section(f, ast, label) {
    const s = { ast, label: label.text, statements: [] };
    if (label.wrap !== void 0) s.wrap = label.wrap;
    f.sections.push(s);
    this.lists.pop();
    this.lists.push(s.statements);
  }
  openRect(ast, color) {
    const r = { kind: "rect", ast, color, statements: [] };
    this.list.push(r);
    this.lists.push(r.statements);
  }
  /** Close the innermost fragment or rect. */
  close() {
    if (this.lists.length > 1) this.lists.pop();
  }
  model(warnings) {
    const out = {
      participants: [...this.participants.values()],
      boxes: this.boxes,
      statements: this.lists[0] ?? [],
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      warnings
    };
    if (this.title !== void 0) out.title = this.title;
    return out;
  }
};
function setBox(p, box) {
  if (box === void 0) delete p.box;
  else p.box = box;
}

// diagram-sequence/src/parser/colors.ts
var NAMES = new Set(
  "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkturquoise darkviolet deeppink deepskyblue dimgray dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightpink lightsalmon lightseagreen lightskyblue lightslategray lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray snow springgreen tan teal thistle turquoise violet wheat white whitesmoke yellow yellowgreen".split(" ")
);
function isNamedColor(word) {
  return NAMES.has(word.replace(/grey/g, "gray"));
}

// diagram-sequence/src/parser/normalise.ts
function parseMessage(str) {
  const t = str.trim();
  const colon = t.startsWith(":") ? 1 : 0;
  if (t.startsWith("wrap:", colon)) return { text: t.slice(colon + 5).trim(), wrap: true };
  if (t.startsWith("nowrap:", colon)) return { text: t.slice(colon + 7).trim(), wrap: false };
  return { text: t };
}
function messageText(txt) {
  return parseMessage(txt.trim().slice(1));
}
var SYSTEM_COLORS = new Set(
  "accentcolor accentcolortext activetext buttonborder buttonface buttontext canvas canvastext field fieldtext graytext highlight highlighttext linktext mark marktext selecteditem selecteditemtext visitedtext activeborder activecaption appworkspace background buttonhighlight buttonshadow captiontext inactiveborder inactivecaption inactivecaptiontext infobackground infotext menu menutext scrollbar threeddarkshadow threedface threedhighlight threedlightshadow threedshadow window windowframe windowtext".split(" ")
);
var KEYWORDS2 = /* @__PURE__ */ new Set(["transparent", "currentcolor", "inherit", "initial", "unset", "revert"]);
var NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
var isNumber = (s) => NUMBER.test(s);
var isPercent = (s) => s.endsWith("%") && isNumber(s.slice(0, -1));
var isAngle = (s) => {
  const m = /^(.*?)(deg|grad|rad|turn)$/i.exec(s);
  return m ? isNumber(m[1] ?? "") : isNumber(s);
};
function colorArgs(fn, body) {
  const s = body.trim();
  if (s.includes(",")) {
    const a2 = s.split(",").map((x2) => x2.trim());
    if (a2.length !== 3 && a2.length !== 4) return false;
    const alpha2 = a2[3] === void 0 || isNumber(a2[3]) || isPercent(a2[3]);
    const [x = "", y = "", z = ""] = a2;
    if (fn === "hsl") return alpha2 && isAngle(x) && isPercent(y) && isPercent(z);
    const allNumbers = [x, y, z].every(isNumber);
    return alpha2 && (allNumbers || [x, y, z].every(isPercent));
  }
  const [main = "", alpha, extra] = s.split("/");
  if (extra !== void 0) return false;
  const a = main.trim().split(/\s+/);
  if (a.length !== 3) return false;
  const value = (x) => x.toLowerCase() === "none" || isNumber(x) || isPercent(x);
  const alphaOk = alpha === void 0 || value(alpha.trim());
  const [h = ""] = a;
  if (fn === "hsl") {
    return alphaOk && (h.toLowerCase() === "none" || isAngle(h)) && a.slice(1).every(value);
  }
  return alphaOk && a.every(value);
}
function isCssColor(c) {
  const lower = c.toLowerCase();
  if (KEYWORDS2.has(lower) || SYSTEM_COLORS.has(lower)) return true;
  const fn = /^(rgba?|hsla?)\((.*)\)$/s.exec(lower);
  if (fn) return colorArgs(fn[1]?.startsWith("rgb") ? "rgb" : "hsl", fn[2] ?? "");
  return /^[a-z]+$/.test(lower) && isNamedColor(lower);
}
function parseBoxData(str) {
  let color = "transparent";
  let title;
  let line = true;
  for (let i = 0; i < str.length; i++) if (isLineEnd(str.charCodeAt(i))) line = false;
  if (line) {
    let split = -1;
    const fn = /^(?:rgba?|hsla?)/.exec(str);
    if (fn) {
      let j = fn[0].length;
      while (j < str.length && isSpace(str.charCodeAt(j))) j++;
      const close = str.lastIndexOf(")");
      if (str.charCodeAt(j) === LPAREN && close > j) split = close + 1;
    }
    if (split < 0) {
      split = 0;
      while (split < str.length && isWord(str.charCodeAt(split))) split++;
    }
    const head = str.slice(0, split);
    const tail = str.slice(split);
    if (head) color = head.trim();
    if (tail) title = tail.trim();
  }
  if (!isCssColor(color)) {
    color = "transparent";
    title = str.trim();
  }
  if (title === void 0) return { color };
  const { text, wrap } = parseMessage(title);
  const out = { color };
  if (text) out.text = text;
  if (wrap !== void 0) out.wrap = wrap;
  return out;
}
var unescapeMenu = (text) => text.replace(/&equals;/g, "=").replace(/&amp;/g, "&");
var encode = (text) => text.replace(
  /#(\w+);/g,
  (_, name) => /^\+?\d+$/.test(name) ? `\uFB02\xB0\xB0${name}\xB6\xDF` : `\uFB02\xB0${name}\xB6\xDF`
);
var decoded = (v) => {
  if (typeof v === "string") return decodePlaceholders(v);
  if (Array.isArray(v)) return v.map(decoded);
  if (v !== null && typeof v === "object") {
    const out = {};
    for (const [k, x] of Object.entries(v)) out[decodePlaceholders(k)] = decoded(x);
    return out;
  }
  return v;
};
function menuData(type, written) {
  if (type === "Details") return {};
  const text = encode(written);
  if (type === "Link") return { links: decoded(menuLink(text)) };
  let value;
  try {
    value = JSON.parse(type === "Links" ? unescapeMenu(text) : text);
  } catch {
    return void 0;
  }
  const merged = {};
  if (typeof value === "string") {
    for (let i = 0; i < value.length; i++) merged[String(i)] = value[i];
  } else if (value !== null && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) merged[k] = v;
  }
  const out = decoded(merged);
  return type === "Links" ? { links: out } : { properties: out };
}
function menuLink(text) {
  const sep = text.indexOf("@");
  const t = unescapeMenu(text);
  return { [t.slice(0, sep - 1).trim()]: t.slice(sep + 1).trim() };
}
var KINDS = PARTICIPANT_KINDS;
function participantData(text) {
  const result = parseYaml(text.includes("\n") ? `${text}
` : `{
${text}
}`);
  const error = result.diagnostics.find((d) => d.severity === "error");
  if (error) return { error: error.message };
  const value = result.value;
  if (!isYamlMap(value)) return {};
  const out = {};
  const { type, alias } = value;
  if (typeof type === "string" && KINDS.includes(type)) {
    out.type = type;
  } else if (type !== void 0 && type !== null) {
    out.type = "participant";
    out.unknownType = typeof type === "string" ? type : JSON.stringify(type);
  }
  if (typeof alias === "string" && alias !== "") out.alias = alias;
  return out;
}

// diagram-sequence/src/parser/rules.ts
var TokenRules = class extends OffsetTokenParser {
  constructor(src, view, st, tokens, probe) {
    super(src);
    this.view = view;
    this.st = st;
    this.tokens = tokens;
    this.probe = probe;
  }
  /** How the current statement is written, for errors inside it. */
  hint;
  // ---- tokens -------------------------------------------------------------------------
  /** A token's text as v12 saw it (removed spans dropped, entities decoded). */
  raw(j = this.i) {
    return cook(this.src, this.start(j), this.end(j), this.view);
  }
  /**
   * Probe hook: the parser tests the current token for `kinds` (a constant list), or would
   * accept them there. Records them when it is the probed token.
   */
  tested(kinds) {
    const p = this.probe;
    if (p?.isAt(this.tokens, this.i)) p.tested(kinds, this.start(this.i));
  }
  range(a, b = a) {
    return { start: this.start(a), end: this.end(b) };
  }
  /** From token `from` to the last one consumed. */
  span(from) {
    const start = this.start(from);
    return { start, end: this.i > from ? this.end(this.i - 1) : start };
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names the token at `j`. */
  found(j = this.i) {
    const k = this.kind(j);
    if (k === Kind.EOF || k === T.Eof) return "the end of the text";
    if (k === Kind.Newline || k === T.AliasEnd) return "a line break";
    if (k === Kind.Error && this.start(j) === this.end(j)) {
      return this.start(j) >= this.src.length ? "the end of the text" : "a line break";
    }
    const raw = this.raw(j);
    if (raw.trim() === "" && k === T.Semi) return "`;`";
    return quoteFound(raw, "nothing");
  }
  /** Report what was found where one of `want` was expected, then stop the statement. */
  fail(want, hint = this.hint) {
    this.tested(want);
    const { st } = this;
    const k = this.kind();
    const where = this.range(this.i);
    if (k === Kind.Error && where.end > where.start) {
      st.diagnostics.error(
        "UNEXPECTED_CHARACTER",
        `Unexpected character \`${this.raw()}\`${hint ? `; ${hint}` : ""}.`,
        where,
        { expected: EXPECTED.names(want) }
      );
      throw STOP;
    }
    st.diagnostics.unexpected(
      "UNEXPECTED",
      where,
      EXPECTED.names(want),
      this.found(),
      void 0,
      this.explain() ?? hint
    );
    throw STOP;
  }
  /** A fix for the unexpected token, from what it is. */
  explain() {
    if (this.kind() === T.Invalid && /[<>]/.test(this.raw())) {
      return "a participant id cannot hold `<` or `>`: write the label with `as`, e.g. `participant A as <label>`";
    }
    return void 0;
  }
  /** Skip to the next statement boundary after an error (R-PARSE-4). */
  recover() {
    this.probe?.freeze();
    this.i = skipTo(this.tokens, this.i, BOUNDARY);
  }
  // ---- token rules --------------------------------------------------------------------
  expect(want) {
    this.tested(want);
    if (!want.includes(this.kind())) this.fail(want);
    return this.i++;
  }
  /** jison's `NEWLINE` after a statement. */
  separator() {
    this.tested(LINE_END);
    if (!inKindSet(NEWLINE, this.kind())) this.fail(LINE_END);
    this.i++;
  }
};

// diagram-sequence/src/parser/parser.ts
function parseSequence(src, options = {}) {
  return new SequenceParser(src, options).parse();
}
var SequenceParser = class extends TokenRules {
  constructor(src, options) {
    const pre = options.preprocessed ?? preprocess(src);
    const view = sourceView(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    const probe = options.probe === void 0 ? void 0 : new Probe(src, options.probe, PROBE_FOLLOWS);
    const fullTokens = lex(src, pre.bodyStart, view, probe);
    super(src, view, new ParseState(), significantTokens(fullTokens, PARSER_TRIVIA), probe);
    this.options = options;
    this.pre = pre;
    this.fullTokens = fullTokens;
    if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
    this.ids = this.st.ids;
    const diagnostics = this.st.diagnostics;
    this.db = new SequenceBuilder(
      {
        error: (code, message, range) => {
          diagnostics.error(code, message, range);
        },
        warn: (code, message, range) => {
          diagnostics.warning(code, message, range);
        },
        // The plugin sees what the model keeps: menus before the reset are no longer emitted.
        menusReset: (id) => {
          for (const node of this.menus.get(id) ?? []) delete node.menu;
          this.menus.delete(id);
        }
      },
      { maxNodes: options.maxNodes, maxEdges: options.maxEdges }
    );
    this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
    if (probe) {
      if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
      else probe.trivia(fullTokens);
    }
  }
  pre;
  ids;
  db;
  fullTokens;
  children = [];
  frames = [];
  maxDepth;
  mentions = /* @__PURE__ */ new Map();
  pairs = /* @__PURE__ */ new Map();
  fragmentCount = /* @__PURE__ */ new Map();
  /** Menu statements per target since its last redeclaration, whose `menu` a reset drops. */
  menus = /* @__PURE__ */ new Map();
  /** Depth of a box closed early by a non-participant line; its `end` is taken silently. */
  danglingEnd = -1;
  parse() {
    const { st, db, src, options } = this;
    this.header();
    this.document();
    const warnings = st.diagnostics.list.filter((d) => d.severity === "warning");
    if (!db.title && this.pre.frontMatter?.title) db.title = this.pre.frontMatter.title;
    const model = db.model(warnings);
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: this.pre.bodyStart, end: src.length },
      children: this.children
    };
    return st.result(model, ast, this.fullTokens, options, this.probe);
  }
  // ---- participants -------------------------------------------------------------------
  /** `p:<id>` for the first mention of a participant, `p:<id>@<n>` for the n-th. */
  participantAst(name) {
    const n = (this.mentions.get(name) ?? 0) + 1;
    this.mentions.set(name, n);
    const id = `p:${esc(name)}`;
    return n === 1 ? id : `${id}@${n}`;
  }
  /** A participant id token (jison `actor`: `ACTOR` or the `link` keyword). */
  actor(want = ACTOR_OR_LINK) {
    const j = this.expect(want);
    return [this.raw(j), this.range(j)];
  }
  /** A participant mentioned by a message, note or menu statement: v12 adds it. */
  ref(name, range) {
    const first = !this.mentions.has(name);
    const id = this.participantAst(name);
    this.st.symbol(name, "participant", range, first ? "def" : "ref");
    this.db.mention(name, id, range);
    return { id, type: "ParticipantRef", range, name };
  }
  /** `participant …`, `actor …` or `destroy …`, after an optional `create`. */
  participantStatement(from, create) {
    const { db, st } = this;
    const kw2 = this.kind();
    this.hint = HINTS[create ? T.Create : kw2];
    this.expect(PARTICIPANT_KEYWORDS);
    const [name, nameRange] = this.actor(kw2 === T.Destroy ? ACTOR_OR_LINK : ACTOR);
    let data;
    let alias;
    if (kw2 !== T.Destroy) {
      this.tested(AFTER_PARTICIPANT);
      if (this.kind() === T.ConfigStart) {
        const open = this.i++;
        const content = this.expect(CONFIG_CONTENT);
        const close = this.expect(CONFIG_END);
        data = [this.raw(content).trim(), this.range(open, close)];
        this.tested(AFTER_CONFIG);
      }
      if (this.kind() === T.As) {
        this.i++;
        const rest = this.expect(AS_REST);
        alias = { text: this.raw(rest), range: this.range(rest) };
      }
    }
    const range = this.span(from);
    this.separator();
    const adds = kw2 !== T.Destroy || create;
    const first = adds && !this.mentions.has(name);
    const id = adds ? this.participantAst(name) : this.ids.statement("st");
    const keyword = KEYWORD_NAMES[kw2] ?? "participant";
    const node = {
      id,
      type: "Participant",
      range,
      keyword,
      name,
      nameRange
    };
    if (create) node.create = true;
    if (alias) node.alias = alias;
    if (data) node.dataRange = data[1];
    st.symbol(name, "participant", nameRange, first ? "def" : "ref");
    st.statement(create ? "create" : keyword, range);
    if (kw2 === T.Destroy && !create) {
      db.destroy(name, id, range);
      return node;
    }
    const parts = { id: name, ast: id, range };
    if (kw2 !== T.Destroy) parts.kind = keyword;
    if (alias) {
      parts.description = parseMessage(alias.text);
    }
    if (data) this.participantData(data[0], data[1], parts);
    if (create) db.create(parts);
    else db.declare(parts);
    return node;
  }
  /** The `@{ … }` data's `type` and `alias` (YAML errors are errors, unknown types warnings). */
  participantData(text, range, parts) {
    const d = participantData(text);
    if (d.error !== void 0) {
      this.st.diagnostics.error(
        "SEQUENCE_PARTICIPANT_DATA",
        `The participant data is not valid YAML: ${d.error}`,
        range
      );
    }
    if (d.unknownType !== void 0) {
      this.st.diagnostics.warning(
        "SEQUENCE_PARTICIPANT_TYPE",
        `Unknown participant type \`${d.unknownType}\`: it is drawn as a participant. Use one of ${KINDS.map((k) => `\`${k}\``).join(", ")}.`,
        range
      );
    }
    if (d.type) parts.dataType = d.type;
    if (d.alias !== void 0) parts.dataAlias = d.alias;
  }
  // ---- statements ---------------------------------------------------------------------
  /** Where the current statement's AST node goes. */
  get body() {
    return this.frames[this.frames.length - 1]?.body ?? this.children;
  }
  /** A message: `A->>B: text`, with `+`, `-` or `()` around the arrow. */
  signal(from) {
    const { db, st } = this;
    this.hint = HINTS[T.Actor];
    const [fromName, fromRange] = this.actor();
    let central;
    let activation;
    const arrowFrom = this.i;
    this.tested(AFTER_ACTOR);
    if (this.kind() === T.Parens) {
      this.i++;
      central = "from";
    }
    const arrowTok = this.expect(ARROW_TOKENS);
    this.tested(central ? AFTER_CENTRAL_ARROW : AFTER_ARROW);
    const k = this.kind();
    if (k === T.Parens) {
      this.i++;
      central = central ? "both" : "to";
    } else if (!central && (k === T.Plus || k === T.Minus)) {
      this.i++;
      activation = k === T.Plus ? "activate" : "deactivate";
    }
    const arrowRange = this.span(arrowFrom);
    const [toName, toRange] = this.actor();
    const txt = this.expect(TXT);
    this.separator();
    const range = this.range(from, txt);
    const refs = [this.ref(fromName, fromRange), this.ref(toName, toRange)];
    const pair = `${esc(fromName)}>${esc(toName)}`;
    const n = (this.pairs.get(pair) ?? 0) + 1;
    this.pairs.set(pair, n);
    const ast = n === 1 ? `m:${pair}` : `m:${pair}#${n}`;
    const text = messageText(this.raw(txt));
    const arrow = ARROW_KINDS[this.kind(arrowTok)] ?? "solid";
    const m = {
      kind: "message",
      ast,
      from: fromName,
      to: toName,
      text: text.text,
      arrow
    };
    if (text.wrap !== void 0) m.wrap = text.wrap;
    if (activation) m.activation = activation;
    if (central) m.central = central;
    db.message(m, range);
    if (activation === "activate") db.activate(toName);
    else if (activation === "deactivate") db.deactivate(fromName, arrowRange);
    st.statement("message", range);
    this.body.push({
      id: ast,
      type: "Message",
      range,
      from: fromName,
      to: toName,
      arrow,
      text: text.text,
      arrowRange,
      children: refs
    });
  }
  /** `note left of A: …`, `note right of A: …`, `note over A[,B]: …`. */
  note(from) {
    const { db, st } = this;
    this.hint = HINTS[T.Note];
    this.i++;
    const where = this.kind(this.expect(PLACEMENTS));
    const placement = PLACEMENT_NAMES[where] ?? "over";
    const names = [this.actor()];
    if (where === T.Over) {
      this.tested(AFTER_OVER);
      if (this.kind() === T.Comma) {
        this.i++;
        names.push(this.actor());
      }
    }
    const txt = this.expect(TXT);
    this.separator();
    const range = this.range(from, txt);
    const refs = names.map(([n, r]) => this.ref(n, r));
    const ast = this.ids.statement("note");
    const text = messageText(this.raw(txt));
    const participants = names.map(([n]) => n);
    const note = { kind: "note", ast, placement, participants, text: text.text };
    if (text.wrap !== void 0) note.wrap = text.wrap;
    db.statement(note);
    st.statement("note", range);
    this.body.push({ id: ast, type: "Note", range, placement, text: text.text, children: refs });
  }
  /** `links A: …`, `link A: …`, `properties A: …`, `details A: …` (D105). */
  menu(from) {
    const { st } = this;
    const kw2 = this.kind();
    this.hint = HINTS[kw2];
    this.i++;
    const [name, nameRange] = this.actor();
    const txt = this.expect(TXT);
    this.separator();
    const range = this.range(from, txt);
    const ref = this.ref(name, nameRange);
    const type = MENUS[kw2] ?? "Links";
    const text = messageText(this.raw(txt)).text;
    const node = {
      id: this.ids.statement("st"),
      type,
      range,
      participant: name,
      text,
      children: [ref]
    };
    const written = messageText(this.src.slice(this.start(txt), this.end(txt))).text;
    const data = menuData(type, written);
    if (data === void 0) {
      const example = type === "Links" ? '`{"label": "url"}`' : '`{"key": "value"}`';
      st.diagnostics.warning(
        "SEQUENCE_MENU_DATA",
        `The \`${type.toLowerCase()}\` text is not a JSON object, so it is ignored: write it as ${example}.`,
        this.range(txt)
      );
    } else {
      Object.assign(node, data);
      this.db.menu(name, data);
    }
    node.menu = {
      target: name,
      ...data?.links !== void 0 && { links: data.links },
      ...data?.properties !== void 0 && { properties: data.properties },
      ...type === "Details" && { details: text }
    };
    this.menus.set(name, [...this.menus.get(name) ?? [], node]);
    st.statement(type.toLowerCase(), range);
    this.body.push(node);
  }
  /** `activate A` / `deactivate A`: no participant is added (as v12). */
  activation(from) {
    const { db, st } = this;
    const kw2 = this.kind();
    this.hint = HINTS[kw2];
    this.i++;
    const [name, nameRange] = this.actor();
    this.separator();
    const range = this.range(from, this.i - 2);
    this.st.symbol(name, "participant", nameRange, "ref");
    const active = kw2 === T.Activate;
    const ast = this.ids.statement("st");
    if (active) db.activate(name);
    if (active || db.deactivate(name, range)) {
      db.statement({ kind: "activation", ast, participant: name, active });
    }
    st.statement(active ? "activate" : "deactivate", range);
    this.body.push({ id: ast, type: "Activation", range, active, participant: name, nameRange });
  }
  /** `autonumber`, `autonumber N`, `autonumber N M`, `autonumber off`. */
  autonumber(from) {
    const { db, st } = this;
    this.hint = HINTS[T.Autonumber];
    this.i++;
    let start;
    let step;
    let visible = true;
    this.tested(AFTER_AUTONUMBER);
    if (this.kind() === T.Off) {
      this.i++;
      visible = false;
    } else if (this.kind() === T.Num) {
      start = Number(this.raw(this.i++));
      step = 1;
      this.tested(AFTER_NUM);
      if (this.kind() === T.Num) step = Number(this.raw(this.i++));
    }
    this.separator();
    const range = this.range(from, this.i - 2);
    const ast = this.ids.statement("st");
    const s = {
      kind: "autonumber",
      ast,
      visible
    };
    if (start !== void 0) s.start = start;
    if (step !== void 0) s.step = step;
    db.statement(s);
    st.statement("autonumber", range);
    this.body.push({
      id: ast,
      type: "Autonumber",
      range,
      visible,
      ...start !== void 0 ? { start } : {},
      ...step !== void 0 ? { step } : {}
    });
  }
  /** `title …`, `title: …`, `accTitle: …`, `accDescr: …`, `accDescr { … }`. */
  text(from) {
    const { db, st } = this;
    const k = this.kind();
    let type;
    let text;
    let last = from;
    if (k === T.Title || k === T.LegacyTitle) {
      this.i++;
      type = "Title";
      text = this.raw(from).slice(k === T.Title ? 6 : 7);
      db.title = text;
    } else if (k === T.AccTitle) {
      this.i++;
      last = this.expect(ACC_TITLE_VALUE);
      type = "AccTitle";
      text = this.raw(last).trim();
      db.accTitle = text;
    } else if (k === T.AccDescr) {
      this.i++;
      last = this.expect(ACC_DESCR_VALUE);
      type = "AccDescr";
      text = this.raw(last).trim().replace(/\n\s+/g, "\n");
      db.accDescr = text;
    } else {
      this.i++;
      type = "AccDescr";
      text = this.raw(from).trim().replace(/\n\s+/g, "\n");
      db.accDescr = text;
    }
    const range = this.range(from, last);
    if (k === T.AccDescrMultilineValue) this.multilineRange(range);
    st.statement(type.charAt(0).toLowerCase() + type.slice(1), range);
    this.body.push({ id: this.ids.statement("st"), type, range, text });
  }
  /**
   * `accDescr {` and its `}` are trivia to the parser (jison returns no token for them): take
   * them into the range of the text between, from the full token stream.
   */
  multilineRange(range) {
    const t = this.fullTokens;
    let lo = 0;
    let hi = t.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if ((t.start[mid] ?? 0) < range.start) lo = mid + 1;
      else hi = mid;
    }
    let j = lo;
    while (j < t.length && t.kind[j] !== T.AccDescrMultilineValue) j++;
    for (let o = j - 1; o >= 0; o--) {
      const k = t.kind[o];
      if (k === T.AccDescrMultiline) range.start = t.start[o] ?? range.start;
      if (k !== Kind.Comment && k !== Kind.Directive) break;
    }
    for (let c = j + 1; c < t.length; c++) {
      const k = t.kind[c];
      if (k === T.AccDescrMultilineEnd) range.end = t.end[c] ?? range.end;
      if (k !== Kind.Comment && k !== Kind.Directive) break;
    }
  }
  /** One statement of a document (jison `statement`), at token `from`. */
  statement(from) {
    const k = this.kind();
    this.hint = void 0;
    if (k === T.Participant || k === T.ParticipantActor || k === T.Destroy) {
      this.body.push(this.participantStatement(from, false));
    } else if (k === T.Create) {
      this.hint = HINTS[T.Create];
      this.i++;
      this.tested(PARTICIPANT_KEYWORDS);
      if (!PARTICIPANT_KEYWORDS.includes(this.kind())) this.fail(PARTICIPANT_KEYWORDS);
      const node = this.participantStatement(this.i, true);
      node.range.start = this.start(from);
      this.body.push(node);
    } else if (k === T.Actor) {
      this.signal(from);
    } else if (k === T.Link && [...ARROW_TOKENS, T.Parens].includes(this.kind(from + 1))) {
      this.signal(from);
    } else if (k === T.Note) {
      this.note(from);
    } else if (MENUS[k] !== void 0) {
      this.menu(from);
    } else if (k === T.Activate || k === T.Deactivate) {
      this.activation(from);
    } else if (k === T.Autonumber) {
      this.autonumber(from);
    } else if (k === T.Title || k === T.LegacyTitle || k === T.AccTitle || k === T.AccDescr || k === T.AccDescrMultilineValue) {
      this.text(from);
    } else if (FRAGMENTS[k] !== void 0 || k === T.Rect || k === T.Box) {
      this.open(from);
    } else {
      this.fail(DOC_KINDS);
    }
  }
  // ---- blocks -------------------------------------------------------------------------
  /** A block keyword and its text: `loop …`, `rect …`, `box …`, … Opens a frame. */
  open(from) {
    const { db, st, frames } = this;
    const k = this.kind();
    this.i++;
    const rest = this.expect(REST);
    const text = this.raw(rest);
    const opener = this.range(from, rest);
    const word = this.raw(from);
    const fragment = FRAGMENTS[k];
    const base = { id: "", range: { ...opener }, children: [] };
    let node;
    let kind;
    let opened;
    if (fragment !== void 0) {
      const n = (this.fragmentCount.get(fragment) ?? 0) + 1;
      this.fragmentCount.set(fragment, n);
      const label = parseMessage(text);
      node = { ...base, id: `f:${fragment}#${n}`, type: "Fragment", fragment, label: label.text };
      opened = db.openFragment(node.id, fragment, label);
      kind = fragment;
    } else if (k === T.Rect) {
      const color = parseMessage(text).text;
      node = { ...base, id: this.ids.statement("st"), type: "Rect", color };
      db.openRect(node.id, color);
      kind = "rect";
    } else {
      const data = parseBoxData(text);
      node = { ...base, id: this.ids.statement("box"), type: "Box", label: data.text ?? "" };
      if (data.color !== "transparent") node.color = data.color;
      db.openBox(node.id, data);
      kind = "box";
    }
    const span = st.beginStatement(kind, opener.start);
    const body = node.children;
    const frame = { keyword: k, word, opener, span, node, body };
    if (opened) frame.fragment = opened;
    this.body.push(frame.node);
    frames.push(frame);
    if (frames.length === this.maxDepth + 1) {
      st.diagnostics.error(
        LIMIT_CODES.maxDepth,
        `Blocks are nested ${frames.length} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`,
        opener
      );
    }
  }
  /** `else …`, `and …` or `option …` inside its fragment. */
  section(from) {
    const { st, db } = this;
    const k = this.kind();
    const frame = this.frames[this.frames.length - 1];
    const fragment = frame?.fragment;
    if (!frame || !fragment || SECTION_OF[fragment.fragment] !== k) {
      const name = SECTION_NAMES[k] ?? "";
      const owner = SECTION_OWNERS[k] ?? "`critical`";
      const where = this.range(from);
      st.diagnostics.error(
        "UNEXPECTED_SECTION",
        `Unexpected \`${name}\`: it divides ${owner} blocks only${frame ? `, and the innermost open block here is \`${frame.word}\`` : ""}.`,
        where
      );
      throw STOP;
    }
    this.i++;
    const rest = this.expect(REST);
    const label = parseMessage(this.raw(rest));
    const range = this.range(from, rest);
    const ast = this.ids.statement("st");
    db.section(fragment, ast, label);
    if (frame.section) st.endStatement(frame.section.span, this.end(from - 1));
    const node = {
      id: ast,
      type: "Section",
      range,
      label: label.text,
      children: []
    };
    const span = st.beginStatement(SECTION_NAMES[k] ?? "section", range.start);
    if (frame.section) frame.section.node.range.end = this.end(from - 1);
    frame.node.children.push(node);
    frame.body = node.children;
    frame.section = { node, span };
  }
  /** `end`: closes the innermost block. */
  close(from) {
    const { st, db, frames } = this;
    if (this.danglingEnd === frames.length) {
      this.danglingEnd = -1;
      this.i++;
      return;
    }
    const frame = frames.pop();
    if (!frame) {
      st.diagnostics.error(
        "UNEXPECTED_END",
        "Unexpected `end`: there is no open block (`loop`, `alt`, `box`, \u2026) to close here.",
        this.range(from)
      );
      this.i++;
      throw STOP;
    }
    this.i++;
    const end = this.end(from);
    this.closeFrame(frame, end, this.end(from - 1));
    if (frame.keyword === T.Box) db.closeBox();
    else db.close();
  }
  /** Close `frame` at `end`; its last section ends at `sectionEnd`, before the `end` line. */
  closeFrame(frame, end, sectionEnd = end) {
    if (frame.section) {
      frame.section.node.range.end = sectionEnd;
      this.st.endStatement(frame.section.span, sectionEnd);
    }
    frame.node.range.end = end;
    this.st.endStatement(frame.span, end);
  }
  /** The `box … end` body: participant statements and line breaks only (jison `box_section`). */
  boxLine(from) {
    const k = this.kind();
    if (PARTICIPANT_KEYWORDS.includes(k)) {
      this.body.push(this.participantStatement(from, false));
      return;
    }
    const frame = this.frames.pop();
    this.st.diagnostics.error(
      "UNCLOSED_BLOCK",
      "Unclosed `box`: this `box` holds participant lines only, and a line that is not a participant line comes before its `end`. Add `end` after its participants.",
      frame.opener,
      { related: [{ message: "This line is not a participant line.", range: this.range(from) }] }
    );
    this.closeFrame(frame, this.end(from - 1));
    this.db.closeBox();
    this.danglingEnd = this.frames.length;
  }
  /** `sequenceDiagram`, after optional line breaks (jison `start`). */
  header() {
    for (; ; ) {
      this.tested(HEADER_START);
      if (!inKindSet(NEWLINE, this.kind())) break;
      this.i++;
    }
    const from = this.i;
    try {
      this.tested(HEADER);
      if (this.kind() !== T.SD)
        this.fail(HEADER, "a sequence diagram starts with `sequenceDiagram`");
      this.i++;
      const range = this.range(from);
      this.st.statement("header", range);
      this.children.push({ id: this.ids.statement("header"), type: "Header", range });
    } catch (e) {
      if (e !== STOP) throw e;
      this.recover();
    }
  }
  /** What a line may start with inside `frame` (or at the top). */
  expected(frame) {
    if (!frame) return DOC_KINDS;
    if (frame.keyword === T.Box) return BOX_KINDS;
    const section = frame.fragment && SECTION_OF[frame.fragment.fragment];
    return (section === void 0 ? void 0 : SECTION_KINDS[section]) ?? BLOCK_KINDS;
  }
  /** The statements up to the end of the text, through every block (jison `document`). */
  document() {
    const { frames, st, src } = this;
    for (; ; ) {
      const frame = frames[frames.length - 1];
      const inBox = frame?.keyword === T.Box;
      this.tested(this.expected(frame));
      const k = this.kind();
      if (k === Kind.EOF) break;
      const from = this.i;
      try {
        if (inKindSet(NEWLINE, k) || k === T.Invalid && !inBox) this.i++;
        else if (k === T.End) this.close(from);
        else if (inBox) this.boxLine(from);
        else if (k === T.Else || k === T.And || k === T.Option) this.section(from);
        else this.statement(from);
      } catch (e) {
        if (e !== STOP) throw e;
        this.recover();
      }
    }
    while (frames.length > 0) {
      const frame = frames.pop();
      const { word } = frame;
      st.diagnostics.error(
        "UNCLOSED_BLOCK",
        `Unclosed \`${word}\`: this \`${word}\` has no \`end\`. Add \`end\` to close it.`,
        frame.opener,
        eofNote(src)
      );
      this.closeFrame(frame, src.length);
      if (frame.keyword === T.Box) this.db.closeBox();
      else this.db.close();
    }
  }
};

// diagram-sequence/src/parser/detect.ts
function detectSequence(src, pre = preprocess(src)) {
  return src.startsWith("sequenceDiagram", diagramStart(src, pre));
}

// diagram-sequence/src/render/arrows.ts
var MESSAGE_STROKE = 1.5;
var DOTTED = "3, 3";
var SELF_CURVE_C2_DROP = 1.5;
var NUMBER_LENGTHS = { short: 3, medium: 5 };
var HEADS = {
  // `-arrowhead`, markerUnits userSpaceOnUse; v12 CSS fills and strokes it in signalColor.
  // v12's `<marker>` clipped `M -1 0` at x = 0; inline polygons do not clip, so start at x = 0
  // to keep the triangle symmetric (mermaid-js/mermaid-v13#1728).
  arrow: {
    paths: [
      [
        [0, 0],
        [10, 5],
        [0, 10]
      ]
    ],
    ref: [7.9, 5],
    scale: 1,
    stroked: false,
    strokeWidth: 1
  },
  // `-filled-head` (`-)`), markerUnits strokeWidth.
  open: {
    paths: [
      [
        [18, 7],
        [9, 13],
        [14, 7],
        [9, 1]
      ]
    ],
    ref: [15.5, 7],
    scale: MESSAGE_STROKE,
    stroked: false
  },
  // `-crosshead` (`-x`), markerUnits strokeWidth, stroked 1pt.
  cross: {
    paths: [
      [
        [1, 2],
        [6, 7]
      ],
      [
        [6, 2],
        [1, 7]
      ]
    ],
    ref: [4, 4.5],
    scale: MESSAGE_STROKE,
    stroked: true,
    strokeWidth: 4 / 3 * MESSAGE_STROKE
  },
  solidTop: {
    paths: [
      [
        [0, 0],
        [10, 8],
        [0, 8]
      ]
    ],
    ref: [7.9, 7.25],
    scale: 1,
    stroked: false
  },
  solidBottom: {
    paths: [
      [
        [0, 0],
        [10, 0],
        [0, 8]
      ]
    ],
    ref: [7.9, 0.75],
    scale: 1,
    stroked: false
  },
  stickTop: {
    paths: [
      [
        [0, 0],
        [7, 7]
      ]
    ],
    ref: [7.5, 7],
    scale: 1,
    stroked: true,
    strokeWidth: 1.5
  },
  stickBottom: {
    paths: [
      [
        [0, 7],
        [7, 0]
      ]
    ],
    ref: [7.5, 0],
    scale: 1,
    stroked: true,
    strokeWidth: 1.5
  }
};
var isDotted = (arrow) => arrow.includes("dotted");
var isBidirectional = (arrow) => arrow.startsWith("bidirectional");
function placePoints(points, ref, scale, at, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const out = [];
  for (const [px, py] of points) {
    const dx = (px - ref[0]) * scale;
    const dy = (py - ref[1]) * scale;
    out.push(at[0] + dx * cos - dy * sin, at[1] + dx * sin + dy * cos);
  }
  return out;
}
function drawHead(w, name, at, angle, paint) {
  const head = HEADS[name];
  for (const path of head.paths) {
    const points = placePoints(path, head.ref, head.scale, at, angle);
    if (head.stroked)
      w.leaf("polyline", {
        class: "arrowhead",
        points,
        fill: "none",
        stroke: paint,
        "stroke-width": head.strokeWidth
      });
    else
      w.leaf("polygon", {
        class: "arrowhead",
        points,
        fill: paint,
        stroke: head.strokeWidth === void 0 ? void 0 : paint,
        "stroke-width": head.strokeWidth
      });
  }
}
function lineEnds(m, d) {
  let x1 = m.startX;
  let x2 = m.stopX;
  if (!m.number || m.self) return [x1, x2];
  const fromCircle = m.central === "from" || m.central === "both";
  if (isBidirectional(m.arrow)) {
    if (x1 < x2) x1 += 2 * d.numberShift;
    else {
      x1 -= d.numberShift + (m.central ? d.numberCentralShift : 0);
      if (fromCircle) x1 -= d.numberCentralFromShift;
    }
  } else if (REVERSE_ARROWS.has(m.arrow)) {
    if (x2 > x1) x2 -= 2 * d.numberShift;
    else {
      x2 -= d.numberShift;
      if (fromCircle) x1 -= d.numberCentralFromShift;
    }
    if (m.central) x2 += d.numberCentralReverseShift;
  } else x1 = m.number.x;
  return [x1, x2];
}
function drawMessageLine(w, m, rightAngles, paint, d) {
  const lineAttrs = {
    class: isDotted(m.arrow) ? "messageLine1" : "messageLine0",
    fill: "none",
    stroke: paint.line,
    "stroke-width": MESSAGE_STROKE,
    "stroke-dasharray": isDotted(m.arrow) ? DOTTED : void 0
  };
  const { start, end } = ARROW_HEADS[m.arrow];
  if (m.self) {
    const y = m.y;
    const x = m.startX;
    const x0 = x + (m.number && (start !== void 0 || isBidirectional(m.arrow)) ? d.numberSelfShift : 0);
    const { right, bottom } = m.self;
    const p = w.path().moveTo(x0, y);
    let endAngle;
    let startAngle;
    if (rightAngles) {
      p.lineTo(right, y).lineTo(right, bottom).lineTo(x, bottom);
      endAngle = Math.PI;
      startAngle = Math.PI;
    } else {
      const drop = bottom - y;
      const c1 = [x0 + (right - x), y - drop / 2];
      const c2 = [right, y + drop * SELF_CURVE_C2_DROP];
      p.curveTo(c1[0], c1[1], c2[0], c2[1], x, bottom);
      endAngle = Math.atan2(bottom - c2[1], x - c2[0]);
      startAngle = Math.atan2(c1[1] - y, c1[0] - x0) + Math.PI;
    }
    w.leaf("path", { ...lineAttrs, d: p.done() });
    if (end) drawHead(w, end, [x, bottom], endAngle, paint.line);
    if (start) drawHead(w, start, [x0, y], startAngle, paint.line);
    return;
  }
  const [x1, x2] = lineEnds(m, d);
  w.leaf("line", { ...lineAttrs, x1, y1: m.y, x2, y2: m.y });
  const angle = x2 >= x1 ? 0 : Math.PI;
  if (end) drawHead(w, end, [x2, m.y], angle, paint.line);
  if (start) drawHead(w, start, [x1, m.y], angle + Math.PI, paint.line);
}
function drawCentral(w, m, columns, fill, d) {
  if (!m.central) return;
  const from = columns.get(m.from);
  const to = columns.get(m.to);
  if (!from || !to) return;
  let fromX = from.lifeline.x;
  let toX = to.lifeline.x;
  const ltr = fromX <= toX;
  const reverse = REVERSE_ARROWS.has(m.arrow);
  const offset = ltr ? d.centralNumberOffset : -d.centralNumberOffset;
  if (m.number) {
    if (m.central === "to" && reverse) toX -= offset;
    if (m.central === "from" && !reverse) fromX += offset;
    if (m.central === "both") {
      if (reverse) toX -= offset;
      else fromX += offset;
    }
  }
  const circle = (cx) => w.leaf("circle", { class: "centralConnection", cx, cy: m.y, r: d.centralRadius, fill });
  if (m.central === "from" || m.central === "both") circle(fromX);
  if (m.central === "to" || m.central === "both") circle(toX);
}
function drawNumber(w, m, paint, d) {
  if (!m.number || !paint.number) return;
  const { value, x } = m.number;
  const text = String(value);
  const [short, medium, long] = d.numberFontSizes;
  let size = short;
  if (text.length > NUMBER_LENGTHS.medium) size = long;
  else if (text.length > NUMBER_LENGTHS.short) size = medium;
  w.leaf("circle", {
    class: "sequenceNumberCircle",
    cx: x,
    cy: m.y,
    r: d.numberRadius,
    fill: paint.number.fill
  });
  w.open("text", {
    class: "sequenceNumber",
    x,
    y: m.y + d.numberBaseline,
    "font-size": size,
    "text-anchor": "middle",
    fill: paint.number.text
  });
  w.text(text);
  w.close();
}

// diagram-sequence/src/render/paint.ts
var NORMAL = 400;
function fontAttrs(f, family, size) {
  return {
    "font-family": f.family === family ? void 0 : checkStyle(["font-family:" + f.family]).text["font-family"],
    "font-size": f.size === size ? void 0 : f.size,
    "font-weight": f.weight === NORMAL ? void 0 : String(f.weight)
  };
}
function paints(ctx, l) {
  const { theme: theme2 } = ctx;
  const family = theme2.value("fontFamily");
  const size = theme2.number("fontSize");
  const f = fontsOf(ctx);
  const actor2 = {
    fill: theme2.color("actorBkg"),
    stroke: theme2.color("actorBorder"),
    strokeWidth: theme2.length("strokeWidth"),
    text: theme2.color("actorTextColor"),
    line: theme2.color("actorLineColor"),
    radius: theme2.number("actorRadius")
  };
  return {
    actor: actor2,
    signal: { line: theme2.color("signalColor"), text: theme2.color("signalTextColor") },
    number: l.messages.some((m) => m.number) ? { fill: theme2.color("signalColor"), text: theme2.color("sequenceNumberColor") } : void 0,
    note: l.notes.length > 0 ? {
      fill: theme2.color("noteBkgColor"),
      stroke: theme2.color("noteBorderColor"),
      text: theme2.color("noteTextColor")
    } : void 0,
    frame: l.fragments.length > 0 ? {
      line: theme2.color("labelBoxBorderColor"),
      tabFill: theme2.color("labelBoxBkgColor"),
      tabText: theme2.color("labelTextColor"),
      title: theme2.color("loopTextColor")
    } : void 0,
    activation: l.activations.length > 0 ? {
      fill: theme2.color("activationBkgColor"),
      stroke: theme2.color("activationBorderColor"),
      opaque: theme2.color("mainBkg")
    } : void 0,
    box: l.boxes.length > 0 ? { stroke: theme2.color("nodeBorder"), text: theme2.color("textColor") } : void 0,
    // Looked up only when a `rect` takes it: one with no colour, or a refused one.
    rect: l.rects.some((r) => r.color.trim() === "" || !checkCssColor(r.color)) ? theme2.color("rectBkgColor") : void 0,
    title: l.title ? theme2.color("textColor") : void 0,
    shadow: theme2.value("dropShadow") === "none" ? void 0 : theme2.filter("dropShadow"),
    slotOf: paletteSlots(theme2),
    fonts: {
      actor: fontAttrs(f.actor, family, size),
      message: fontAttrs(f.message, family, size),
      note: fontAttrs(f.note, family, size)
    }
  };
}

// diagram-sequence/src/render/symbols.ts
var FIGURE_STROKE = 2;
var STICK = {
  head: 10,
  headRadius: 15,
  neck: 25,
  hip: 45,
  arms: 33,
  feet: 60,
  halfSpan: 18,
  /** The right leg ends 2 short of the arm span. */
  rightFoot: 16
};
var CONTROL_CY = 32;
var ENTITY_CY = 31;
var BOUNDARY_CY = 33;
var BOUNDARY_BAR_RADII = 2.5;
var BOUNDARY_GAP = 15;
var BOUNDARY_TICK = 10;
var CYLINDER_PARTS = 3;
var CYLINDER_RY = { base: 2.5, per: 50 };
var CONTROL_HEAD = {
  points: [
    [14.4, 5.6],
    [7.2, 10.4],
    [8.8, 5.6],
    [7.2, 0.8]
  ],
  ref: [11, 5.8],
  scale: FIGURE_STROKE,
  angle: 172.5 * Math.PI / 180,
  /** The marker's 1.2, in its units. */
  strokeWidth: 1.2 * FIGURE_STROKE
};
var fillOf = (s) => s.tint?.fill ?? s.paint.fill;
var strokeOf = (s) => s.tint?.stroke ?? s.paint.stroke;
var boxAttrs = (s) => ({
  class: "actor",
  fill: fillOf(s),
  stroke: strokeOf(s),
  "stroke-width": s.paint.strokeWidth
});
var figureAttrs = (s) => ({
  fill: fillOf(s),
  stroke: strokeOf(s),
  "stroke-width": FIGURE_STROKE,
  filter: s.shadow
});
function participant(s) {
  const { p, y, w } = s;
  const r = s.paint.radius;
  w.leaf("rect", {
    ...boxAttrs(s),
    x: p.x,
    y,
    width: p.width,
    height: p.height,
    rx: r,
    ry: r,
    filter: s.shadow
  });
}
function collections(s) {
  const { p, y, w } = s;
  w.open("g", { filter: s.shadow });
  const rect = { ...boxAttrs(s), width: p.width, height: p.height - (p.stackInset ?? 0) };
  const off = s.m.stackOffset;
  w.leaf("rect", { ...rect, x: p.x, y });
  w.leaf("rect", { ...rect, x: p.x - off, y: y + off });
  w.close();
}
function queue(s) {
  const { p, y, w } = s;
  const h = p.height;
  const ry = h / 2;
  const rx = ry / (CYLINDER_RY.base + h / CYLINDER_RY.per);
  const left = p.x + rx;
  const right = p.x + p.width - rx;
  const body = w.path().moveTo(left, y).arcTo(rx, ry, 0, false, false, left, y + h).lineTo(right, y + h).arcTo(rx, ry, 0, false, false, right, y).close().done();
  const cap = w.path().moveTo(right, y).arcTo(rx, ry, 0, false, false, right, y + h).done();
  w.open("g", { ...boxAttrs(s), filter: s.shadow });
  w.leaf("path", { d: body });
  w.leaf("path", { d: cap });
  w.close();
}
function database(s) {
  const { p, y, w } = s;
  const third = p.width / CYLINDER_PARTS;
  const rx = third / 2;
  const h = p.band ? p.band.height : third;
  const ry = Math.min(rx / (CYLINDER_RY.base + third / CYLINDER_RY.per), h / 2);
  const y0 = s.glyphBottom !== void 0 ? s.glyphBottom - h - ry : y;
  const x0 = p.x + third;
  const x1 = x0 + third;
  const top = y0 + 2 * ry;
  const d = w.path().moveTo(x0, top).arcTo(rx, ry, 0, false, false, x1, top).arcTo(rx, ry, 0, false, false, x0, top).lineTo(x0, y0 + h).arcTo(rx, ry, 0, false, false, x1, y0 + h).lineTo(x1, top).done();
  w.leaf("path", { ...boxAttrs(s), d, filter: s.shadow });
}
function actor(s) {
  const { p, y, w } = s;
  const cx = p.x + p.width / 2;
  const bottom = s.glyphBottom;
  const k = p.band && bottom !== void 0 ? p.band.height / s.m.figureLabelHeight : 1;
  const gy = (o) => bottom !== void 0 ? bottom - (STICK.feet - o) * k : y + o;
  const gx = (o) => cx + o * k;
  w.open("g", { ...figureAttrs(s), filter: void 0 });
  w.leaf("line", { x1: cx, y1: gy(STICK.neck), x2: cx, y2: gy(STICK.hip) });
  w.leaf("line", {
    x1: gx(-STICK.halfSpan),
    y1: gy(STICK.arms),
    x2: gx(STICK.halfSpan),
    y2: gy(STICK.arms)
  });
  w.leaf("line", { x1: gx(-STICK.halfSpan), y1: gy(STICK.feet), x2: cx, y2: gy(STICK.hip) });
  w.leaf("line", { x1: cx, y1: gy(STICK.hip), x2: gx(STICK.rightFoot), y2: gy(STICK.feet) });
  w.leaf("circle", { cx, cy: gy(STICK.head), r: STICK.headRadius * k });
  w.close();
}
function round(s, classicCy) {
  const cx = s.p.x + s.p.width / 2;
  const classic = s.m.figureRadius;
  if (!s.p.band || s.glyphBottom === void 0)
    return { cx, cy: s.y + classicCy, r: classic, k: 1 };
  const r = s.p.band.height / 2;
  return { cx, cy: s.glyphBottom - r, r, k: r / classic };
}
function control(s) {
  const { w } = s;
  const { cx, cy, r, k } = round(s, CONTROL_CY);
  w.open("g", { ...figureAttrs(s), filter: void 0 });
  w.leaf("circle", { cx, cy, r, filter: s.shadow });
  const h = CONTROL_HEAD;
  w.leaf("polygon", {
    // The head shrinks with a smaller circle but never grows past v12's: it rises about 10 px
    // over the circle, which the diagram's top margin holds at v12's size.
    points: placePoints(h.points, h.ref, h.scale * Math.min(k, 1), [cx, cy - r], h.angle),
    "stroke-width": h.strokeWidth
  });
  w.close();
}
function entity(s) {
  const { w } = s;
  const { cx, cy, r } = round(s, ENTITY_CY);
  w.open("g", figureAttrs(s));
  w.leaf("circle", { cx, cy, r });
  w.leaf("line", { x1: cx - r, y1: cy + r, x2: cx + r, y2: cy + r });
  w.close();
}
function boundary(s) {
  const { w } = s;
  const { cx, cy, r, k } = round(s, BOUNDARY_CY);
  const bar = cx - BOUNDARY_BAR_RADII * r;
  const tick = BOUNDARY_TICK * k;
  w.open("g", figureAttrs(s));
  w.leaf("line", { x1: bar, y1: cy, x2: cx - BOUNDARY_GAP * k, y2: cy });
  w.leaf("line", { x1: bar, y1: cy - tick, x2: bar, y2: cy + tick });
  w.leaf("circle", { cx, cy, r });
  w.close();
}
var SYMBOLS = {
  participant,
  collections,
  queue,
  database,
  actor,
  control,
  entity,
  boundary
};
var FIGURES = /* @__PURE__ */ new Set(["actor", "control", "entity", "boundary"]);
function drawSymbol(scene, position) {
  const { p, w } = scene;
  const figure = FIGURES.has(p.kind);
  const bottom = position === "bottom";
  const s = p.band ? { ...scene, glyphBottom: scene.y + (bottom ? p.band.bottom : p.band.top) } : scene;
  w.open("g", {
    class: `${figure ? "actor-man " : ""}actor-${position}`,
    "data-id": p.id
  });
  SYMBOLS[p.kind](s);
  const dx = p.kind === "collections" ? -s.m.stackOffset : 0;
  const labelY = bottom ? p.bottomLabelY ?? p.labelY : p.labelY;
  w.label(p.label, p.x + dx + p.width / 2, s.y + labelY, {
    class: `actor ${figure ? "actor-man" : "actor-box"}`,
    "data-id": p.id,
    fill: s.paint.text
  });
  w.close();
}

// diagram-sequence/src/render/render.ts
var FRAME_STROKE = 2;
var FRAME_DASH = "2, 2";
var SECTION_DASH = "3, 3";
var TAB_CUT = 7;
var TAB_SLANT = 1.2;
var LIFELINE_STROKE = 2;
function renderSequence(model, layout, ctx, w) {
  const scene = {
    w,
    model,
    layout,
    ctx,
    paint: paints(ctx, layout),
    columns: new Map(layout.participants.map((p) => [p.id, p])),
    order: new Map(model.participants.map((p, i) => [p.id, i])),
    m: sequenceMetrics(ctx.units, ctx.config.sequence, ctx.theme)
  };
  openRoot(scene);
  if (layout.boxes.length > 0) drawBoxes(scene);
  if (layout.rects.length > 0) drawRects(scene);
  drawParticipants(scene);
  if (layout.activations.length > 0) drawActivations(scene);
  if (layout.fragments.length > 0) drawFragments(scene);
  if (layout.notes.length > 0) drawNotes(scene);
  drawMessages(scene);
  if (layout.title && scene.paint.title)
    w.label(layout.title.text, centreX(layout.title), centreY(layout.title), {
      class: "sequenceTitle",
      fill: scene.paint.title
    });
  w.close();
}
function openRoot({ w, layout, ctx, model }) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  const fontSize = theme2.length("fontSize");
  openSvgRoot(w, ctx, {
    name: "sequence",
    viewBox: layout.bounds,
    maxWidth: config.sequence?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": font,
      "font-size": fontSize
    }
  });
}
function authorColor(scene, color, ast, fallback) {
  if (color.trim() === "") return fallback;
  const safe = checkCssColor(color);
  if (safe) return safe;
  scene.ctx.warn({
    code: "STYLE_VALUE_DROPPED",
    message: `Dropped the colour ${JSON.stringify(color)}: it is not a CSS colour Mermaid allows`,
    astIds: [ast]
  });
  return fallback;
}
function drawBoxes(scene) {
  const { w, layout, paint } = scene;
  const boxPaint = paint.box;
  w.open("g", { class: "boxes" });
  for (const box of layout.boxes) drawBox(scene, box, boxPaint);
  w.close();
}
function drawBox(scene, box, boxPaint) {
  const { w, paint } = scene;
  w.open("g", { class: "box", "data-id": box.ast, "data-ast": box.ast });
  w.leaf("rect", {
    class: "rect",
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    fill: box.color === void 0 ? "none" : authorColor(scene, box.color, box.ast, "none"),
    stroke: boxPaint.stroke,
    filter: paint.shadow
  });
  if (box.label)
    w.label(box.label.text, centreX(box.label), centreY(box.label), {
      class: "text",
      "data-id": box.ast,
      fill: boxPaint.text,
      ...paint.fonts.message
    });
  w.close();
}
function drawRects(scene) {
  const { w, layout } = scene;
  w.open("g", { class: "rects" });
  for (const r of layout.rects) drawRect(scene, r);
  w.close();
}
function drawRect(scene, r) {
  const { w, paint } = scene;
  w.leaf("rect", {
    class: "rect",
    "data-id": r.ast,
    "data-ast": r.ast,
    x: r.x,
    y: r.y,
    width: r.width,
    height: r.height,
    fill: authorColor(scene, r.color, r.ast, paint.rect ?? "none")
  });
}
function drawParticipants(scene) {
  const { w, layout, paint } = scene;
  w.open("g", { class: "participants", ...paint.fonts.actor });
  for (const p of layout.participants) drawParticipant(scene, p);
  w.close();
}
function drawParticipant(scene, p) {
  const { w, paint } = scene;
  const tint = paint.slotOf(scene.order.get(p.id) ?? 0);
  w.open("g", {
    class: `participant participant-${p.kind}`,
    "data-id": p.id,
    "data-ast": p.ast,
    "data-color-id": tint?.id
  });
  const { x, y1, y2 } = p.lifeline;
  if (y2 > y1)
    w.leaf("line", {
      class: "actor-line",
      "data-id": p.id,
      x1: x,
      y1,
      x2: x,
      y2,
      stroke: paint.actor.line,
      "stroke-width": LIFELINE_STROKE
    });
  const symbol = { w, p, paint: paint.actor, tint, shadow: paint.shadow, m: scene.m };
  drawSymbol({ ...symbol, y: p.top }, "top");
  if (p.bottom !== void 0) drawSymbol({ ...symbol, y: p.bottom }, "bottom");
  w.close();
}
function drawActivations(scene) {
  const { w, layout, paint } = scene;
  const a = paint.activation;
  w.open("g", { class: "activations" });
  for (const bar of layout.activations) {
    const tint = paint.slotOf(scene.order.get(bar.participant) ?? 0);
    w.leaf("rect", {
      class: `activation${bar.depth % 3}`,
      // An `activate` line's id, else the message whose `+` or `()` opened it.
      "data-id": bar.ast ?? bar.message ?? bar.participant,
      "data-ast": bar.ast,
      "data-color-id": tint?.id,
      x: bar.x,
      y: bar.y,
      width: bar.width,
      height: bar.height,
      // A bar covers its lifeline, so a border-only palette keeps an opaque fill (v12).
      fill: tint ? tint.fill ?? a.opaque : a.fill,
      stroke: tint?.stroke ?? a.stroke
    });
  }
  w.close();
}
function drawFragments(scene) {
  const { w, layout, paint } = scene;
  w.open("g", { class: "fragments", ...paint.fonts.message });
  for (const f of layout.fragments) drawFragment(scene, f);
  w.close();
}
function drawFragment(scene, f) {
  const { w, paint } = scene;
  const frame = paint.frame;
  const line = {
    class: "loopLine",
    stroke: frame.line,
    "stroke-width": FRAME_STROKE,
    "stroke-dasharray": FRAME_DASH
  };
  const x2 = f.x + f.width;
  const y2 = f.y + f.height;
  w.open("g", { class: `fragment fragment-${f.kind}`, "data-id": f.ast, "data-ast": f.ast });
  w.leaf("line", { ...line, x1: f.x, y1: f.y, x2, y2: f.y });
  w.leaf("line", { ...line, x1: x2, y1: f.y, x2, y2 });
  w.leaf("line", { ...line, x1: f.x, y1: y2, x2, y2 });
  w.leaf("line", { ...line, x1: f.x, y1: f.y, x2: f.x, y2 });
  const t = f.tab;
  const cut = Math.min(TAB_CUT, t.height, t.width / TAB_SLANT);
  w.leaf("polygon", {
    class: "labelBox",
    points: [
      t.x,
      t.y,
      t.x + t.width,
      t.y,
      t.x + t.width,
      t.y + t.height - cut,
      t.x + t.width - cut * TAB_SLANT,
      t.y + t.height,
      t.x,
      t.y + t.height
    ],
    fill: frame.tabFill,
    stroke: frame.line,
    filter: paint.shadow
  });
  w.label(t.text, centreX(t), centreY(t), {
    class: "labelText",
    "data-id": f.ast,
    fill: frame.tabText
  });
  if (f.title)
    w.label(f.title.text, centreX(f.title), centreY(f.title), {
      class: "loopText",
      "data-id": f.ast,
      fill: frame.title
    });
  for (const section of f.sections) {
    const id = section.ast ?? f.ast;
    w.open("g", { class: "loopSection", "data-id": id, "data-ast": section.ast });
    w.leaf("line", {
      ...line,
      "stroke-dasharray": SECTION_DASH,
      x1: f.x,
      y1: section.y,
      x2,
      y2: section.y
    });
    if (section.label)
      w.label(section.label.text, centreX(section.label), centreY(section.label), {
        class: "sectionTitle",
        "data-id": id,
        fill: frame.title
      });
    w.close();
  }
  w.close();
}
function aligned(text, align) {
  if (text.lines.length < 2) return text;
  if (align === "left") return { ...text, left: true };
  if (align === "right")
    return {
      ...text,
      left: true,
      // `widths` include each line's own indent (a bullet's hang): the text after it ends flush.
      indents: text.widths.map((w, i) => text.width - w + (text.indents[i] ?? 0))
    };
  return text;
}
function drawNotes(scene) {
  const { w, layout, paint, ctx } = scene;
  const align = ctx.config.sequence?.noteAlign;
  const note = paint.note;
  w.open("g", { class: "notes", ...paint.fonts.note });
  for (const n of layout.notes) {
    w.open("g", { class: `note-${n.placement}`, "data-id": n.ast, "data-ast": n.ast });
    w.leaf("rect", {
      class: "note",
      x: n.x,
      y: n.y,
      width: n.width,
      height: n.height,
      fill: note.fill,
      stroke: note.stroke,
      filter: paint.shadow
    });
    w.label(aligned(n.label.text, align), centreX(n.label), centreY(n.label), {
      class: "noteText",
      "data-id": n.ast,
      fill: note.text
    });
    w.close();
  }
  w.close();
}
function drawMessages(scene) {
  const { w, layout, paint, ctx } = scene;
  const rightAngles = ctx.config.sequence?.rightAngles === true;
  const align = ctx.config.sequence?.messageAlign;
  const mp = {
    line: paint.signal.line,
    text: paint.signal.text,
    number: paint.number
  };
  w.open("g", { class: "messages", ...paint.fonts.message });
  for (const m of layout.messages) {
    w.open("g", { class: "message", "data-id": m.ast, "data-ast": m.ast });
    if (m.label)
      w.label(aligned(m.label.text, align), centreX(m.label), centreY(m.label), {
        class: "messageText",
        "data-id": m.ast,
        fill: mp.text
      });
    drawMessageLine(w, m, rightAngles, mp, scene.m);
    drawCentral(w, m, scene.columns, mp.line, scene.m);
    drawNumber(w, m, mp, scene.m);
    w.close();
  }
  w.close();
}

// diagram-sequence/src/labels.ts
function sequenceLabels(model) {
  const out = [
    ...model.title === void 0 ? [] : [model.title],
    ...model.participants.map((p) => p.label),
    ...model.boxes.map((b) => b.label)
  ];
  for (const s of walk(model.statements)) {
    if (s.kind === "message" || s.kind === "note") out.push(s.text);
    else if (s.kind === "fragment") for (const section of s.sections) out.push(section.label);
  }
  return out;
}

// diagram-sequence/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("actorTextColor at color - actorLineColor alc color - signalColor sc color - signalTextColor stc color - labelBoxBkgColor lbb color - labelBoxBorderColor lbr color - labelTextColor ltc color - loopTextColor lpt color - activationBkgColor acb color - activationBorderColor acr color - sequenceNumberColor snc color - rectBkgColor rcb color - actorRadius arx length - actorGlyphBand agb length - messageEndGap meg length - labelBoxExtraHeight lbx length - actorFooterPadding afp length -");

// diagram-sequence/src/theme/table.ts
var NEO = {
  actorRadius: 6,
  actorGlyphBand: 44,
  messageEndGap: 3,
  labelBoxExtraHeight: 15,
  actorFooterPadding: 30
};
var CLASSIC = {
  actorRadius: 3,
  actorGlyphBand: 0,
  messageEndGap: 0,
  labelBoxExtraHeight: 0,
  actorFooterPadding: 0
};
var REDUX_RECT = "darkenHsl(background, 4%)";
var theme = {
  vars: THEME_VARIABLE_TABLE,
  // As v12 `theme-base.js` derives them. Where themes of one family write a colour differently,
  // it reads a shared input as each theme wrote it (`inline()`, D332), byte for byte.
  rules: {
    light: {
      // v12's label ink, which v12 derives `scaleLabelColor` from.
      actorTextColor: "inline(scaleLabelColor)",
      actorLineColor: "actorBorder",
      signalColor: "inline(linkInkColor)",
      signalTextColor: "inline(linkInkColor)",
      labelBoxBkgColor: "actorBkg",
      // The fragment tab: the participant border unless the theme writes a frame border.
      labelBoxBorderColor: "inline(frameBorder, actorBorder)",
      labelTextColor: "actorTextColor",
      loopTextColor: "actorTextColor",
      activationBkgColor: "inline(mutedBkg)",
      activationBorderColor: "inline(mutedBorder)",
      // Drawn in a circle filled with `lineColor`.
      sequenceNumberColor: "inline(lineTextColor)",
      // A `rect` block with no colour (v12 theme-base and the classic themes): the tertiary
      // item fill, which `default` pins where v12 keeps it under a tertiaryColor override (D656).
      rectBkgColor: "canvasItemBkg3"
    }
  },
  families: {
    // v12 theme-dark.js fills an activation with `secondBkg`, `lighten(mainBkg, 16)`, so it
    // follows an author's `mainBkg` and not `secondaryColor` (D656), as `dark`'s notes do.
    classic: {
      tokens: CLASSIC,
      dark: { rules: { activationBkgColor: "lightenHsl(mainBkg, 16%)" } }
    },
    // v12 theme-redux-dark*.js draw messages in white, their text in the text ink.
    redux: {
      tokens: NEO,
      rules: { rectBkgColor: REDUX_RECT },
      dark: { rules: { rectBkgColor: "tertiaryColor" }, values: { signalColor: "#ffffff" } }
    },
    // D909: a lifeline is drawn in the colour of the messages, not of the participant's border.
    indigo: { fallback: "redux", rules: { actorLineColor: "signalColor" } },
    // The redux geometry, without redux's dark message colour.
    neo: {
      tokens: NEO,
      rules: { rectBkgColor: REDUX_RECT },
      dark: { rules: { rectBkgColor: "tertiaryColor" } }
    }
  }
};

// diagram-sequence/src/plugin.ts
var sequence = {
  id: "sequence",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  detector: (text) => detectSequence(text),
  parse: (text, ctx) => {
    const caps = ctx.limits ?? resolveLimits(ctx.config);
    return parseSequence(text, {
      preprocessed: ctx.preprocessed,
      maxEdges: caps.maxEdges,
      maxNodes: caps.maxNodes,
      maxDepth: caps.maxDepth
    });
  },
  labels: sequenceLabels,
  layout: (model, ctx) => layoutSequence(model, ctx),
  render: (model, layout, ctx, w) => renderSequence(model, layout, ctx, w),
  theme
};
export {
  sequence as default,
  sequence
};
