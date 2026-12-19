import "./chunk-XFU5HYIT.mjs";
import {
  ANGLE_QUOTES,
  ASCII_QUOTES,
  FONT_WEIGHT,
  PX,
  USECASE_CONFLICT,
  USECASE_DUPLICATE_ID,
  USECASE_INVALID_ELEMENT,
  USECASE_INVALID_JSON,
  USECASE_INVALID_METADATA,
  USECASE_INVALID_NOTE,
  USECASE_INVALID_RELATION,
  USECASE_UNCLOSED_ACC_DESCR,
  USECASE_UNCLOSED_BOUNDARY,
  USECASE_UNCLOSED_JSON,
  USECASE_UNCLOSED_MARKDOWN,
  USECASE_UNCLOSED_STEREOTYPE,
  USECASE_UNDECLARED_CLASS,
  USECASE_UNRESOLVED,
  layoutUsecase,
  noteEdgeId,
  prepareUsecase,
  relationText,
  stereotypeText,
  usecaseConfigDefaults,
  usecaseLabelSource
} from "./chunk-UNULPTOV.mjs";
import "./chunk-UY6UHXJS.mjs";
import "./chunk-3JDT5ZO3.mjs";
import "./chunk-CPPGG7DI.mjs";
import "./chunk-5OAFBSC5.mjs";
import "./chunk-5AISEJT7.mjs";
import {
  routePath
} from "./chunk-AFUJHNO5.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  edgeLabel
} from "./chunk-ZC4EEVUX.mjs";
import {
  ANIMATED_DASH,
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  QUOTE,
  SourceOffsets,
  TokenWriter,
  animateEdge,
  checkStyle,
  cls,
  dropAt,
  entityAt,
  firstHole,
  foundText,
  idEscaper,
  isHex,
  kindSet,
  layoutLabel,
  localOffset,
  openSvgRoot,
  paletteSlots,
  skipTo,
  sourceView
} from "./chunk-VWTZUDWZ.mjs";
import {
  AMP,
  APOSTROPHE,
  AT,
  BACKSLASH,
  BACKTICK,
  BANG,
  CARET,
  COLON,
  COMMA,
  CR,
  DASH,
  DOT,
  DQUOTE,
  EQUALS,
  GT,
  HASH,
  LBRACE,
  LBRACKET,
  LF,
  LOWER_A,
  LOWER_O,
  LOWER_X,
  LPAREN,
  LT,
  PERCENT,
  PIPE,
  PLUS,
  QUESTION,
  RBRACE,
  RBRACKET,
  RPAREN,
  SEMI,
  SLASH,
  SPACE,
  STAR,
  TAB,
  TILDE,
  UNDERSCORE,
  checkLimit,
  isBlank,
  isDigit,
  isLetter,
  isSpace,
  isWord,
  preprocess,
  pxProfile,
  resolveLimits,
  translate,
  writeFragment
} from "./chunk-MY6BSTRB.mjs";

// diagram-usecase/src/labels.ts
function usecaseLabels(model, quotes = ANGLE_QUOTES) {
  const out = [];
  if (model.title?.trim()) out.push(model.title);
  for (const e of [...model.actors, ...model.useCases]) {
    out.push(e.label);
    if (e.stereotype !== void 0) out.push(stereotypeText(e.stereotype, quotes));
  }
  for (const n of model.notes) out.push(n.label);
  for (const t of model.jsonTables) {
    out.push(t.id);
    for (const r of t.rows) out.push(r.key, r.value);
  }
  for (const b of model.boundaries) out.push(b.label);
  for (const r of model.relationships) {
    const text = relationText(r, quotes);
    if (text !== void 0) out.push(text);
  }
  return out;
}
function pluginLabels(model) {
  return [.../* @__PURE__ */ new Set([...usecaseLabels(model), ...usecaseLabels(model, ASCII_QUOTES)])];
}
function usecaseIcons(model) {
  const out = [];
  for (const a of model.actors)
    if (a.type === "icon" && a.icon) out.push({ name: a.icon, fallbackPrefix: ICON_PACK });
  return out;
}
var ICON_PACK = "fa";

// diagram-usecase/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** A markdown string: a quote and a backtick, to a backtick and a quote, across lines. */
  MarkdownString: F,
  /** A markdown string never closed: the rest of the text. */
  UnclosedMarkdownString: F + 1,
  /** `accDescr {…}` at a line start (only blanks before it), to the first `}`. */
  AccDescrBlock: F + 2,
  /** `accTitle:` and the rest of the line, at a line start. */
  AccTitleLine: F + 3,
  /** `accDescr:` and the rest of the line, at a line start. */
  AccDescrLine: F + 4,
  /** `json <id> @` before a `{`; the object is the next token. */
  JsonDeclarationStart: F + 5,
  /** The brace- and string-aware JSON object after a declaration. */
  JsonObjectLiteral: F + 6,
  /** An object never closed: the rest of the text. */
  UnclosedJsonObjectLiteral: F + 7,
  // Keywords (`WORD`): a longer `\w` run makes them an `Identifier`.
  Usecase: F + 8,
  Actor: F + 9,
  SystemBoundary: F + 10,
  End: F + 11,
  Direction: F + 12,
  Td: F + 13,
  Tb: F + 14,
  Bt: F + 15,
  Lr: F + 16,
  Rl: F + 17,
  Note: F + 18,
  For: F + 19,
  Json: F + 20,
  ClassDef: F + 21,
  Class: F + 22,
  Style: F + 23,
  /** `include` in any case. */
  Include: F + 24,
  /** `extend` in any case. */
  Extend: F + 25,
  True: F + 26,
  False: F + 27,
  // Operators.
  /** `--|>`. */
  Generalization: F + 28,
  /** `..>`. */
  DependencyArrow: F + 29,
  /** `<<`: the stereotype text and `>>` follow. */
  StereotypeStart: F + 30,
  StereotypeEnd: F + 31,
  /** Up to the first `>>` on the line, when not blank. */
  StereotypeText: F + 32,
  /** The rest of the line after `<<` when no `>>` closes it there (or the text is blank). */
  UnclosedStereotypeText: F + 33,
  /** `:::`. */
  ClassSeparator: F + 34,
  /** `--+>`. */
  ForwardSolid: F + 35,
  /** `<--+`. */
  BackwardSolid: F + 36,
  /** `--o`. */
  ForwardCircle: F + 37,
  /** `o--`. */
  BackwardCircle: F + 38,
  /** `--x`. */
  ForwardCross: F + 39,
  /** `x--`. */
  BackwardCross: F + 40,
  /** `--+` not followed by `>`, `o` or `x` (`---o` is this, then `o`). */
  MarkerlessSolid: F + 41,
  /** `@{`. */
  MetadataStart: F + 42,
  At: F + 43,
  LBrace: F + 44,
  RBrace: F + 45,
  LBracket: F + 46,
  RBracket: F + 47,
  LParen: F + 48,
  RParen: F + 49,
  Comma: F + 50,
  Colon: F + 51,
  /** `#` and hex digits. */
  HashColor: F + 52,
  /** `"…"` or `'…'` on one line, no escapes. */
  PlainString: F + 53,
  /** `a-b`: a word and one or more `-` words (`my-node`). */
  CssIdentifier: F + 54,
  /** `\w+` (ASCII), digits first allowed (`1mg`). */
  Identifier: F + 55,
  /** `1.5`, `1.5px`, `.5`: a decimal with an optional unit. */
  Number: F + 56,
  /** `\,`. */
  CssEscapedComma: F + 57,
  Dash: F + 58,
  Dot: F + 59,
  Percent: F + 60,
  /** One of `!#$&*+/=?^|~`. */
  CssPunctuation: F + 61,
  /** `;`, `<`, `>`, a backslash or a backtick. */
  LabelPunctuation: F + 62,
  /** A run of characters outside printable ASCII, tab, CR and LF (`日本語`, NBSP, `\f`). */
  LabelSymbol: F + 63
};
var KEYWORDS = [
  ["usecase-beta", T.Usecase],
  ["actor", T.Actor],
  ["systemBoundary", T.SystemBoundary],
  ["end", T.End],
  ["direction", T.Direction],
  ["TD", T.Td],
  ["TB", T.Tb],
  ["BT", T.Bt],
  ["LR", T.Lr],
  ["RL", T.Rl],
  ["note", T.Note],
  ["for", T.For],
  ["json", T.Json],
  ["classDef", T.ClassDef],
  ["class", T.Class],
  ["style", T.Style],
  ["include", T.Include],
  ["extend", T.Extend],
  ["true", T.True],
  ["false", T.False]
];
var ANY_CASE = /* @__PURE__ */ new Set([T.Include, T.Extend]);
var WORD = /* @__PURE__ */ kindSet(...KEYWORDS.map(([, kind]) => kind), T.Identifier);
var LABEL_TEXT = /* @__PURE__ */ kindSet(
  ...KEYWORDS.map(([, kind]) => kind),
  T.Identifier,
  T.Number,
  T.At,
  T.Comma,
  T.Colon,
  T.HashColor,
  T.CssIdentifier,
  T.CssEscapedComma,
  T.Dash,
  T.Dot,
  T.Percent,
  T.CssPunctuation,
  T.LabelPunctuation,
  T.LabelSymbol
);
var CHEVROTAIN_NAMES = {
  [Kind.Newline]: "NEWLINE",
  [Kind.Comment]: "COMMENT",
  [T.MarkdownString]: "MARKDOWN_STRING",
  [T.UnclosedMarkdownString]: "UNCLOSED_MARKDOWN_STRING",
  [T.AccDescrBlock]: "ACC_DESCR_BLOCK",
  [T.AccTitleLine]: "ACC_TITLE_LINE",
  [T.AccDescrLine]: "ACC_DESCR_LINE",
  [T.JsonDeclarationStart]: "JSON_DECLARATION_START",
  [T.JsonObjectLiteral]: "JSON_OBJECT_LITERAL",
  [T.UnclosedJsonObjectLiteral]: "UNCLOSED_JSON_OBJECT_LITERAL",
  [T.Usecase]: "USECASE",
  [T.Actor]: "ACTOR",
  [T.SystemBoundary]: "SYSTEM_BOUNDARY",
  [T.End]: "END",
  [T.Direction]: "DIRECTION",
  [T.Td]: "TD",
  [T.Tb]: "TB",
  [T.Bt]: "BT",
  [T.Lr]: "LR",
  [T.Rl]: "RL",
  [T.Note]: "NOTE",
  [T.For]: "FOR",
  [T.Json]: "JSON",
  [T.ClassDef]: "CLASS_DEF",
  [T.Class]: "CLASS",
  [T.Style]: "STYLE",
  [T.Include]: "INCLUDE",
  [T.Extend]: "EXTEND",
  [T.True]: "TRUE",
  [T.False]: "FALSE",
  [T.Generalization]: "GENERALIZATION",
  [T.DependencyArrow]: "DEPENDENCY_ARROW",
  [T.StereotypeStart]: "STEREOTYPE_START",
  [T.StereotypeEnd]: "STEREOTYPE_END",
  [T.StereotypeText]: "STEREOTYPE_TEXT",
  [T.UnclosedStereotypeText]: "UNCLOSED_STEREOTYPE_TEXT",
  [T.ClassSeparator]: "CLASS_SEPARATOR",
  [T.ForwardSolid]: "FORWARD_SOLID",
  [T.BackwardSolid]: "BACKWARD_SOLID",
  [T.ForwardCircle]: "FORWARD_CIRCLE",
  [T.BackwardCircle]: "BACKWARD_CIRCLE",
  [T.ForwardCross]: "FORWARD_CROSS",
  [T.BackwardCross]: "BACKWARD_CROSS",
  [T.MarkerlessSolid]: "MARKERLESS_SOLID",
  [T.MetadataStart]: "METADATA_START",
  [T.At]: "AT",
  [T.LBrace]: "LBRACE",
  [T.RBrace]: "RBRACE",
  [T.LBracket]: "LBRACKET",
  [T.RBracket]: "RBRACKET",
  [T.LParen]: "LPAREN",
  [T.RParen]: "RPAREN",
  [T.Comma]: "COMMA",
  [T.Colon]: "COLON",
  [T.HashColor]: "HASH_COLOR",
  [T.PlainString]: "PLAIN_STRING",
  [T.CssIdentifier]: "CSS_IDENTIFIER",
  [T.Identifier]: "IDENTIFIER",
  [T.Number]: "NUMBER",
  [T.CssEscapedComma]: "CSS_ESCAPED_COMMA",
  [T.Dash]: "DASH",
  [T.Dot]: "DOT",
  [T.Percent]: "PERCENT",
  [T.CssPunctuation]: "CSS_PUNCTUATION",
  [T.LabelPunctuation]: "LABEL_PUNCTUATION",
  [T.LabelSymbol]: "LABEL_SYMBOL"
};

// diagram-usecase/src/parser/lexer.ts
var SKIP = -1;
var UNSET = -2;
var DOLLAR = 36;
var LOWER_J = 106;
var CASE_BIT = 32;
var MODE_DEFAULT = 0;
var MODE_JSON = 1;
var MODE_STEREOTYPE = 2;
var SINGLE = /* @__PURE__ */ new Map([
  [LBRACE, T.LBrace],
  [RBRACE, T.RBrace],
  [LBRACKET, T.LBracket],
  [RBRACKET, T.RBracket],
  [LPAREN, T.LParen],
  [RPAREN, T.RParen],
  [COMMA, T.Comma],
  [COLON, T.Colon]
]);
var isCssPunctuation = (c) => c === BANG || c === HASH || c === DOLLAR || c === AMP || c === STAR || c === PLUS || c === SLASH || c === EQUALS || c === QUESTION || c === CARET || c === UNDERSCORE || c === PIPE || c === TILDE;
var isLabelPunctuation = (c) => c === SEMI || c === LT || c === GT || c === BACKSLASH || c === BACKTICK;
var isSymbol = (c) => !(c === TAB || c === LF || c === CR || c >= SPACE && c <= TILDE);
function lex(src, from, view) {
  return new UsecaseLexer(src, from, lexText(src, from, view), view).run();
}
function lexText(src, from, view) {
  const v = view.text;
  let p = localOffset(view, from);
  while (p < v.length && isSpace(v.charCodeAt(p))) p++;
  const offsets = view.runs ? new SourceOffsets(view.runs, p) : void 0;
  const source = (i) => offsets ? offsets.source(i) : i;
  const { mask } = view;
  if (!mask && !v.includes("\r", p) && !v.includes("#", p)) {
    const text = v.slice(p) + "\n";
    const last = text.length - 1;
    const at = (k) => k >= last ? src.length : source(p + k);
    return { text, start: at, end: (k) => k >= last ? src.length : at(k) + 1 };
  }
  const parts = [];
  const runText = [];
  const runFrom = [];
  const runTo = [];
  let length = 0;
  let copyFrom = p;
  const copy = (to) => {
    if (to <= copyFrom) return;
    parts.push(v.slice(copyFrom, to));
    runText.push(length);
    runFrom.push(copyFrom);
    runTo.push(-1);
    length += to - copyFrom;
  };
  const put = (s, a, b) => {
    parts.push(s);
    runText.push(length);
    runFrom.push(a);
    runTo.push(b);
    length += s.length;
  };
  for (let i = p; i < v.length; i++) {
    const c = v.charCodeAt(i);
    if (c !== CR && c !== HASH && c !== DQUOTE) continue;
    const a = source(i);
    if (c === CR) {
      const crlf = v.charCodeAt(i + 1) === LF && source(i + 1) === a + 1;
      copy(i);
      put("\n", a, crlf ? a + 2 : a + 1);
      if (crlf) i++;
      copyFrom = i + 1;
      continue;
    }
    if (c === DQUOTE) {
      if (!mask || ((mask[a] ?? 0) & QUOTE) === 0) continue;
      copy(i);
      put("'", a, a + 1);
      copyFrom = i + 1;
      continue;
    }
    let j = i + 1;
    while (j < v.length && isWord(v.charCodeAt(j))) j++;
    if (j === i + 1 || v.charCodeAt(j) !== SEMI) continue;
    copy(i);
    put(/^\d+$/.test(v.slice(i + 1, j)) ? "\uFB02\xB0\xB0" : "\uFB02\xB0", a, a + 1);
    copyFrom = i + 1;
    copy(j);
    const semi = source(j);
    put("\xB6\xDF", semi, semi + 1);
    copyFrom = j + 1;
    i = j;
  }
  copy(v.length);
  put("\n", src.length, src.length);
  const texts = Int32Array.from(runText);
  const runStarts = Int32Array.from(runFrom);
  const tos = Int32Array.from(runTo);
  const runOf = (k) => {
    if (k < 0 || k >= length) return -1;
    let lo = 0;
    let hi = texts.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1;
      if ((texts[mid] ?? 0) <= k) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  const start = (k) => {
    const r = runOf(k);
    if (r < 0) return src.length;
    const to = tos[r] ?? -1;
    return to >= 0 ? runStarts[r] ?? 0 : source((runStarts[r] ?? 0) + k - (texts[r] ?? 0));
  };
  return {
    text: parts.join(""),
    start,
    end: (k) => {
      const r = runOf(k);
      if (r < 0) return src.length;
      const to = tos[r] ?? -1;
      return to >= 0 ? to : start(k) + 1;
    }
  };
}
var UsecaseLexer = class {
  constructor(src, from, input, view) {
    this.src = src;
    this.input = input;
    this.text = input.text;
    this.n = this.text.length;
    this.holes = view.holes;
    this.hole = firstHole(view, from);
    this.w = new TokenWriter((this.n >> 2) + 8);
  }
  text;
  n;
  holes;
  /** The next removed span to write as trivia. */
  hole;
  w;
  at = [];
  to = [];
  mode = MODE_DEFAULT;
  /** The kind of the last match of {@link scan}. */
  kind = SKIP;
  /**
   * Whether anything but blanks, comments and line breaks was scanned: only before that is bare
   * `usecase` lexed as {@link T.Usecase} (D946); after it, `usecase` is an ordinary `Identifier`.
   */
  started = false;
  // Memos that keep failed or repeated scans linear.
  /** A `"` string starting before this fails: its line has no closing quote. */
  doubleFails = -1;
  /** A `'` string starting before this fails: its line has no closing quote. */
  singleFails = -1;
  /** Where the last `}` search started and what it found (-1: none). */
  braceFrom = -1;
  braceAt = UNSET;
  run() {
    const { n } = this;
    let p = 0;
    let error = -1;
    while (p < n) {
      const end = this.scan(p);
      if (end >= 0) {
        if (error >= 0) {
          this.emit(Kind.Error, error, p);
          error = -1;
        }
        this.recordMatch(p, end);
        p = end;
        continue;
      }
      this.started = true;
      if (error < 0) error = p;
      p++;
    }
    if (error >= 0) this.emit(Kind.Error, error, n);
    this.trivia(this.src.length + 1);
    const tokens = this.w.finish(this.src);
    this.at.push(-1);
    this.to.push(-1);
    return {
      tokens,
      input: this.input,
      at: Int32Array.from(this.at),
      to: Int32Array.from(this.to)
    };
  }
  /** Emit the matched token, mark non-trivia as started, and transition lexer mode. */
  recordMatch(p, end) {
    const k = this.kind;
    if (k !== SKIP) {
      this.emit(k, p, end);
      if (k !== Kind.Comment && k !== Kind.Newline) this.started = true;
    }
    this.enter(k);
  }
  /** The mode after a token of `kind` (Chevrotain's `push_mode` / `pop_mode`). */
  enter(kind) {
    if (kind === T.JsonDeclarationStart) this.mode = MODE_JSON;
    else if (kind === T.StereotypeStart) this.mode = MODE_STEREOTYPE;
    else if (kind === T.JsonObjectLiteral || kind === T.UnclosedJsonObjectLiteral || kind === T.StereotypeEnd || kind === T.UnclosedStereotypeText) {
      this.mode = MODE_DEFAULT;
    }
  }
  /** The end of the rule that matches at `p` in the current mode (its kind in {@link kind}), or -1. */
  scan(p) {
    if (this.mode === MODE_JSON) return this.json(p);
    if (this.mode === MODE_STEREOTYPE) return this.stereotype(p);
    const { text } = this;
    const c = text.charCodeAt(p);
    if (isBlank(c)) return this.match(SKIP, this.blanks(p));
    if (c === DQUOTE && text.charCodeAt(p + 1) === BACKTICK) return this.markdown(p);
    if (c === PERCENT && text.charCodeAt(p + 1) === PERCENT && this.lineStart(p)) {
      return this.match(Kind.Comment, this.lineEnd(p + 2));
    }
    if (c === LF) return this.match(Kind.Newline, p + 1);
    if (isLetter(c)) {
      const e2 = this.letters(p, c);
      if (e2 >= 0) return e2;
    }
    const e = this.operator(p, c);
    if (e >= 0) return e;
    return this.rest(p, c);
  }
  match(kind, end) {
    this.kind = kind;
    return end;
  }
  // --- Rules --------------------------------------------------------------------------------
  /** `MARKDOWN_STRING` to the first backtick and quote, else `UNCLOSED_MARKDOWN_STRING` to the end. */
  markdown(p) {
    const close = this.text.indexOf('`"', p + 2);
    return close < 0 ? this.match(T.UnclosedMarkdownString, this.n) : this.match(T.MarkdownString, close + 2);
  }
  /**
   * The rules before the operators that start with a letter: the accessibility lines (at a
   * line start), `JSON_DECLARATION_START`, the keywords.
   */
  letters(p, c) {
    const { text } = this;
    if (c === LOWER_A && text.startsWith("acc", p) && this.lineStart(p)) {
      const e = this.accessibility(p);
      if (e >= 0) return e;
    }
    if (c === LOWER_J && text.startsWith("json", p)) {
      const e = this.jsonStart(p + 4);
      if (e >= 0) return this.match(T.JsonDeclarationStart, e);
    }
    const head = this.bareHeader(p);
    if (head >= 0) return head;
    for (const [word, kind] of KEYWORDS) {
      if (!this.startsWord(p, word, ANY_CASE.has(kind))) continue;
      const id = this.word(p);
      return id - p > word.length ? this.match(T.Identifier, id) : this.match(kind, p + word.length);
    }
    return -1;
  }
  /** Bare `usecase` before any non-trivia token, yielding to `usecase-beta` and longer words (D946). */
  bareHeader(p) {
    const { text } = this;
    if (this.started || !text.startsWith("usecase", p) || text.startsWith("usecase-beta", p)) {
      return -1;
    }
    const id = this.word(p);
    return id === p + 7 && text.charCodeAt(id) !== DASH ? this.match(T.Usecase, id) : -1;
  }
  /** Whether `word` starts at `p` (ASCII case-insensitive when `anyCase`). */
  startsWord(p, word, anyCase) {
    const { text } = this;
    if (!anyCase) return text.startsWith(word, p);
    for (let k = 0; k < word.length; k++) {
      const c = text.charCodeAt(p + k);
      if ((c | CASE_BIT) !== word.charCodeAt(k) || !isLetter(c)) return false;
    }
    return true;
  }
  /**
   * `ACC_DESCR_BLOCK` (`accDescr[\t ]*{` to the first `}`), `ACC_TITLE_LINE` and
   * `ACC_DESCR_LINE` (`acc…[\t ]*:` and the rest of the line), in v12's order; `accTitle` and
   * `accDescr` exclude each other, so one prefix test and one blank run serve all three. The
   * caller checked the line start.
   */
  accessibility(p) {
    const { text } = this;
    const descr = text.startsWith("accDescr", p);
    if (!descr && !text.startsWith("accTitle", p)) return -1;
    const b = this.blanks(p + 8);
    const c = text.charCodeAt(b);
    if (descr && c === LBRACE) {
      const close = this.brace(b + 1);
      if (close >= 0) return this.match(T.AccDescrBlock, close + 1);
    }
    if (c !== COLON) return -1;
    return this.match(descr ? T.AccDescrLine : T.AccTitleLine, this.lineEnd(b + 1));
  }
  /** After `json`: `[\t ]+\w+[\t ]*@[\t ]*` before a `{`; its end, or -1. */
  jsonStart(q) {
    const { text } = this;
    const a = this.blanks(q);
    if (a === q) return -1;
    const b = this.word(a);
    if (b === a) return -1;
    const at = this.blanks(b);
    if (text.charCodeAt(at) !== AT) return -1;
    const e = this.blanks(at + 1);
    return text.charCodeAt(e) === LBRACE ? e : -1;
  }
  /** The operators, `@{`, `@`, braces, brackets, parentheses, `,` and `:`, in v12's order. */
  operator(p, c) {
    const { text } = this;
    const c1 = text.charCodeAt(p + 1);
    if (c === DASH && c1 === DASH) return this.dashOperator(p);
    if (c === DOT && c1 === DOT && text.charCodeAt(p + 2) === GT) {
      return this.match(T.DependencyArrow, p + 3);
    }
    if (c === LT && c1 === LT) return this.match(T.StereotypeStart, p + 2);
    if (c === COLON && c1 === COLON && text.charCodeAt(p + 2) === COLON) {
      return this.match(T.ClassSeparator, p + 3);
    }
    if (c === LT && c1 === DASH && text.charCodeAt(p + 2) === DASH) {
      return this.match(T.BackwardSolid, this.dashes(p + 1));
    }
    if ((c === LOWER_O || c === LOWER_X) && c1 === DASH && text.charCodeAt(p + 2) === DASH) {
      return this.match(c === LOWER_O ? T.BackwardCircle : T.BackwardCross, p + 3);
    }
    if (c === AT)
      return this.match(c1 === LBRACE ? T.MetadataStart : T.At, c1 === LBRACE ? p + 2 : p + 1);
    const single = SINGLE.get(c);
    return single === void 0 ? -1 : this.match(single, p + 1);
  }
  /** At `--`: `--|>`, `--+>`, `--o`, `--x`, else the whole dash run. */
  dashOperator(p) {
    const { text } = this;
    if (text.charCodeAt(p + 2) === PIPE && text.charCodeAt(p + 3) === GT) {
      return this.match(T.Generalization, p + 4);
    }
    const d = this.dashes(p);
    if (text.charCodeAt(d) === GT) return this.match(T.ForwardSolid, d + 1);
    const c2 = text.charCodeAt(p + 2);
    if (c2 === LOWER_O) return this.match(T.ForwardCircle, p + 3);
    if (c2 === LOWER_X) return this.match(T.ForwardCross, p + 3);
    return this.match(T.MarkerlessSolid, d);
  }
  /**
   * After the operators: `HASH_COLOR`, `PLAIN_STRING`, `CSS_IDENTIFIER`, `IDENTIFIER` (or the
   * longer `NUMBER`), `NUMBER`, `CSS_ESCAPED_COMMA`, `DASH`, `DOT`, `PERCENT`,
   * `CSS_PUNCTUATION`, `LABEL_PUNCTUATION`, `LABEL_SYMBOL`.
   */
  rest(p, c) {
    const { text } = this;
    if (c === HASH && isHex(text.charCodeAt(p + 1))) {
      let e = p + 1;
      while (isHex(text.charCodeAt(e))) e++;
      return this.match(T.HashColor, e);
    }
    if (c === DQUOTE || c === APOSTROPHE) return this.string(p, c);
    if (isLetter(c) || c === UNDERSCORE) {
      const e = this.css(p);
      if (e >= 0) return this.match(T.CssIdentifier, e);
    }
    if (isWord(c)) {
      const id = this.word(p);
      const num = isDigit(c) ? this.number(p) : -1;
      return num > id ? this.match(T.Number, num) : this.match(T.Identifier, id);
    }
    if (c === DOT && isDigit(text.charCodeAt(p + 1))) return this.match(T.Number, this.number(p));
    if (c === BACKSLASH && text.charCodeAt(p + 1) === COMMA) {
      return this.match(T.CssEscapedComma, p + 2);
    }
    if (c === DASH) return this.match(T.Dash, p + 1);
    if (c === DOT) return this.match(T.Dot, p + 1);
    if (c === PERCENT) return this.match(T.Percent, p + 1);
    if (isCssPunctuation(c)) return this.match(T.CssPunctuation, p + 1);
    if (isLabelPunctuation(c)) return this.match(T.LabelPunctuation, p + 1);
    if (isSymbol(c)) {
      let e = p + 1;
      while (e < this.n && isSymbol(text.charCodeAt(e))) e++;
      return this.match(T.LabelSymbol, e);
    }
    return -1;
  }
  /** `"[^\n\r"]*"` or `'[^\n\r']*'` from `p`; -1 when the line has no closing quote. */
  string(p, quote) {
    const double = quote === DQUOTE;
    if (p < (double ? this.doubleFails : this.singleFails)) return -1;
    const { text, n } = this;
    let j = p + 1;
    while (j < n) {
      const c = text.charCodeAt(j);
      if (c === quote) return this.match(T.PlainString, j + 1);
      if (c === LF) break;
      j++;
    }
    if (double) this.doubleFails = j;
    else this.singleFails = j;
    return -1;
  }
  /** `[A-Z_a-z]\w*(?:-\w+)+` from `p`: its end, or -1 without a `-` word. */
  css(p) {
    const { text } = this;
    let e = this.word(p);
    let parts = 0;
    while (text.charCodeAt(e) === DASH && isWord(text.charCodeAt(e + 1))) {
      e = this.word(e + 1);
      parts++;
    }
    return parts > 0 ? e : -1;
  }
  /**
   * `(?:\d+\.\d+|\d+|\.\d+)(?:[A-Za-z]+)?` from `p` (a digit or a `.` before one): its end.
   */
  number(p) {
    const { text } = this;
    let e = p;
    while (isDigit(text.charCodeAt(e))) e++;
    if (text.charCodeAt(e) === DOT && isDigit(text.charCodeAt(e + 1))) {
      e++;
      while (isDigit(text.charCodeAt(e))) e++;
    }
    while (isLetter(text.charCodeAt(e))) e++;
    return e;
  }
  /** jsonBody: the object at `p` (a `{`), brace- and string-aware, or the rest of the text. */
  json(p) {
    const { text, n } = this;
    let depth = 0;
    let quoted = false;
    let escaped = false;
    for (let i = p; i < n; i++) {
      const c = text.charCodeAt(i);
      if (quoted) {
        if (escaped) escaped = false;
        else if (c === BACKSLASH) escaped = true;
        else if (c === DQUOTE) quoted = false;
        continue;
      }
      if (c === DQUOTE) quoted = true;
      else if (c === LBRACE) depth++;
      else if (c === RBRACE && --depth === 0) return this.match(T.JsonObjectLiteral, i + 1);
    }
    return this.match(T.UnclosedJsonObjectLiteral, n);
  }
  /**
   * stereotype: `>>`; else the text up to the first `>>` on the line when it is not blank;
   * else the rest of the line (at least one character); else -1 (a line break).
   */
  stereotype(p) {
    const { text, n } = this;
    if (text.charCodeAt(p) === GT && text.charCodeAt(p + 1) === GT) {
      return this.match(T.StereotypeEnd, p + 2);
    }
    let j = p;
    let blank = true;
    while (j < n) {
      const c = text.charCodeAt(j);
      if (c === LF) break;
      if (c === GT && text.charCodeAt(j + 1) === GT) {
        if (!blank) return this.match(T.StereotypeText, j);
        break;
      }
      if (!isSpace(c)) blank = false;
      j++;
    }
    const e = this.lineEnd(p);
    return e > p ? this.match(T.UnclosedStereotypeText, e) : -1;
  }
  // --- Scans --------------------------------------------------------------------------------
  /** Whether only blanks stand between the line start (or the text start) and `p`. */
  lineStart(p) {
    const { text } = this;
    for (let i = p - 1; i >= 0; i--) {
      const c = text.charCodeAt(i);
      if (c === LF) return true;
      if (!isBlank(c)) return false;
    }
    return true;
  }
  /** The end of the run of `[\t ]` from `q`. */
  blanks(q) {
    let j = q;
    while (j < this.n && isBlank(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** The end of the run of `\w` from `q`. */
  word(q) {
    let j = q;
    while (j < this.n && isWord(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** The end of the run of `-` from `q`. */
  dashes(q) {
    let j = q;
    while (this.text.charCodeAt(j) === DASH) j++;
    return j;
  }
  /** The end of the run of `[^\n\r]` from `q` (the text has no CR). */
  lineEnd(q) {
    const e = this.text.indexOf("\n", q);
    return e < 0 ? this.n : e;
  }
  /** The first `}` at or after `q`, or -1; one search serves every start before what it found. */
  brace(q) {
    const at = this.braceAt;
    if (at !== UNSET && q >= this.braceFrom && (at === -1 || q <= at)) return at;
    this.braceFrom = q;
    this.braceAt = this.text.indexOf("}", q);
    return this.braceAt;
  }
  // --- Output -------------------------------------------------------------------------------
  /** Write the removed spans that start before `at` (a source offset) as trivia. */
  trivia(at) {
    const hs = this.holes;
    for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) {
      if (h.kind === "drop") continue;
      this.w.push(h.kind === "comment" ? Kind.Comment : Kind.Directive, h.start, h.end);
      this.at.push(-1);
      this.to.push(-1);
    }
  }
  /** Write the token `text[s, e)` with its source range. */
  emit(kind, s, e) {
    const a = this.input.start(s);
    let b = e > s ? this.input.end(e - 1) : a;
    if (this.holes.length > 0) {
      this.trivia(a);
      if (b > a) b = dropAt(this.holes, this.hole, b);
    }
    this.w.push(kind, a, b);
    this.at.push(s);
    this.to.push(e);
  }
};

// diagram-usecase/src/parser/json.ts
var Invalid = class extends Error {
  constructor(offset, expected) {
    super(expected);
    this.offset = offset;
    this.expected = expected;
  }
};
var FIRST_PLAIN = 32;
function parseOrderedJson(text) {
  let propertyOrder;
  try {
    propertyOrder = new OrderWalk(text).collect();
  } catch (error) {
    if (error instanceof Invalid) return { offset: error.offset, expected: error.expected };
    throw error;
  }
  return { value: JSON.parse(text), propertyOrder };
}
var escapePointer = (part) => part.replaceAll("~", "~0").replaceAll("/", "~1");
var isDigit2 = (c) => c !== void 0 && c >= "0" && c <= "9";
var OrderWalk = class {
  constructor(text) {
    this.text = text;
  }
  offset = 0;
  /**
   * Each object's keys, in the order the objects were read, and where each pointer's live
   * entry is. A dropped entry is marked, not deleted: deleting from a large map or object
   * costs V8 a rehash every few times, which made many repeated keys quadratic.
   */
  entries = [];
  entryAt = /* @__PURE__ */ new Map();
  /** The pointers of the objects and arrays read under each pointer, to drop a subtree. */
  kids = /* @__PURE__ */ new Map();
  collect() {
    this.blanks();
    this.value("");
    this.blanks();
    if (this.offset !== this.text.length) throw new Invalid(this.offset, "the end of the object");
    return Object.fromEntries(this.entries.filter((e) => e.live).map((e) => [e.pointer, e.keys]));
  }
  value(pointer) {
    this.blanks();
    const c = this.text[this.offset];
    if (c === "{" || c === "[") {
      const parent = pointer.slice(0, Math.max(0, pointer.lastIndexOf("/")));
      if (pointer !== "") {
        const list = this.kids.get(parent);
        if (list) list.push(pointer);
        else this.kids.set(parent, [pointer]);
      }
      if (c === "{") this.object(pointer);
      else this.array(pointer);
    } else if (c === '"') this.string(false);
    else if (c === "t") this.literal("true");
    else if (c === "f") this.literal("false");
    else if (c === "n") this.literal("null");
    else if (c === "-" || isDigit2(c)) this.number();
    else throw new Invalid(this.offset, "a value");
  }
  object(pointer) {
    this.offset++;
    const keys = [];
    const seen = /* @__PURE__ */ new Set();
    this.entryAt.set(pointer, this.entries.push({ pointer, keys, live: true }) - 1);
    this.blanks();
    if (this.text[this.offset] === "}") {
      this.offset++;
      return;
    }
    while (this.offset < this.text.length) {
      if (this.text[this.offset] !== '"') {
        throw new Invalid(this.offset, "a key in double quotes");
      }
      const key = this.string(true);
      const child = `${pointer}/${escapePointer(key)}`;
      if (seen.has(key)) this.dropSubtree(child);
      else {
        seen.add(key);
        keys.push(key);
      }
      this.blanks();
      if (this.text[this.offset] !== ":") throw new Invalid(this.offset, "`:` after the key");
      this.offset++;
      this.value(child);
      this.blanks();
      if (this.text[this.offset] === "}") {
        this.offset++;
        return;
      }
      if (this.text[this.offset] !== ",") throw new Invalid(this.offset, "`,` or `}`");
      this.offset++;
      this.blanks();
    }
    throw new Invalid(this.offset, "a key in double quotes");
  }
  array(pointer) {
    this.offset++;
    this.blanks();
    if (this.text[this.offset] === "]") {
      this.offset++;
      return;
    }
    let index = 0;
    while (this.offset < this.text.length) {
      this.value(`${pointer}/${index++}`);
      this.blanks();
      if (this.text[this.offset] === "]") {
        this.offset++;
        return;
      }
      if (this.text[this.offset] !== ",") throw new Invalid(this.offset, "`,` or `]`");
      this.offset++;
      this.blanks();
    }
    throw new Invalid(this.offset, "a value");
  }
  /** A string from its opening quote; its decoded text when `decode` (a key). */
  string(decode) {
    const { text } = this;
    this.offset++;
    let out = "";
    while (this.offset < text.length) {
      const at = this.offset;
      const c = text[this.offset++] ?? "";
      if (c === '"') return out;
      if (c.charCodeAt(0) < FIRST_PLAIN)
        throw new Invalid(at, "no line break or control character");
      if (c !== "\\") {
        if (decode) out += c;
        continue;
      }
      const escapeAt = this.offset;
      const e = text[this.offset++];
      if (e === '"' || e === "\\" || e === "/") out += decode ? e : "";
      else if (e === "b") out += decode ? "\b" : "";
      else if (e === "f") out += decode ? "\f" : "";
      else if (e === "n") out += decode ? "\n" : "";
      else if (e === "r") out += decode ? "\r" : "";
      else if (e === "t") out += decode ? "	" : "";
      else if (e === "u") {
        const unit = text.slice(this.offset, this.offset + 4);
        if (!/^[\dA-Fa-f]{4}$/.test(unit)) throw new Invalid(this.offset, "four hex digits");
        if (decode) out += String.fromCharCode(Number.parseInt(unit, 16));
        this.offset += 4;
      } else throw new Invalid(escapeAt, 'an escape such as `\\n` or `\\"`');
    }
    throw new Invalid(this.offset, 'the closing `"`');
  }
  literal(word) {
    for (let k = 0; k < word.length; k++) {
      if (this.text[this.offset + k] !== word[k]) {
        throw new Invalid(this.offset + k, `\`${word}\``);
      }
    }
    this.offset += word.length;
  }
  number() {
    const { text } = this;
    if (text[this.offset] === "-") this.offset++;
    if (text[this.offset] === "0") this.offset++;
    else if (isDigit2(text[this.offset]) && text[this.offset] !== "0") {
      while (isDigit2(text[this.offset])) this.offset++;
    } else throw new Invalid(this.offset, "a digit");
    if (text[this.offset] === ".") {
      this.offset++;
      if (!isDigit2(text[this.offset])) throw new Invalid(this.offset, "a digit");
      while (isDigit2(text[this.offset])) this.offset++;
    }
    if (text[this.offset] === "e" || text[this.offset] === "E") {
      this.offset++;
      if (text[this.offset] === "+" || text[this.offset] === "-") this.offset++;
      if (!isDigit2(text[this.offset])) throw new Invalid(this.offset, "a digit");
      while (isDigit2(text[this.offset])) this.offset++;
    }
  }
  blanks() {
    const { text } = this;
    while (this.offset < text.length) {
      const c = text[this.offset];
      if (c !== " " && c !== "	" && c !== "\n" && c !== "\r") return;
      this.offset++;
    }
  }
  /**
   * Forget the order recorded at and under `pointer` (a repeated key's earlier value): each
   * object or array read is visited at most once, however often its key repeats.
   */
  dropSubtree(pointer) {
    const stack = [pointer];
    for (let p = stack.pop(); p !== void 0; p = stack.pop()) {
      const entry = this.entries[this.entryAt.get(p) ?? -1];
      if (entry) entry.live = false;
      const below = this.kids.get(p);
      if (!below) continue;
      stack.push(...below);
      below.length = 0;
    }
  }
};
function scalar(value) {
  if (typeof value === "string") return value;
  if (value === null) return "null";
  return String(value);
}
function jsonRows(value, propertyOrder) {
  const rows = [];
  const add = (key, accessibleKey, cell2) => rows.push({ key, accessibleKey, value: cell2 });
  const visit = (current, path, pointer) => {
    if (Array.isArray(current)) {
      if (current.length === 0) {
        add(path, path, "[]");
        return;
      }
      const scalars = current.every(
        (item) => item === null || ["string", "number", "boolean"].includes(typeof item)
      );
      current.forEach((item, index) => {
        if (scalars) add(index === 0 ? path : "", path, scalar(item));
        else visit(item, `${path}[${index}]`, `${pointer}/${index}`);
      });
      return;
    }
    if (current !== null && typeof current === "object") {
      const object = current;
      const keys = propertyOrder[pointer] ?? Object.keys(object);
      if (keys.length === 0) {
        add(path, path, "{}");
        return;
      }
      for (const key of keys) {
        visit(object[key], path ? `${path}.${key}` : key, `${pointer}/${escapePointer(key)}`);
      }
      return;
    }
    add(path, path, scalar(current));
  };
  visit(value, "", "");
  return rows;
}

// diagram-usecase/src/parser/text.ts
var OPEN = "\uFB02\xB0";
var DEGREE = 176;
var CLOSE = "\xB6\xDF";
function decoded(name, numeric) {
  const ref = `${numeric ? "&#" : "&"}${name};`;
  const hit = entityAt(ref, 0);
  if (hit && hit[1] === ref.length) return hit[0];
  return numeric ? ref : `#${name};`;
}
function shown(raw) {
  let i = raw.indexOf(OPEN);
  if (i < 0) return raw;
  let out = "";
  let from = 0;
  for (; i >= 0; i = raw.indexOf(OPEN, i + 1)) {
    const numeric = raw.charCodeAt(i + OPEN.length) === DEGREE;
    const nameAt = i + OPEN.length + (numeric ? 1 : 0);
    let close = nameAt;
    while (close < raw.length && /\w/.test(raw.charAt(close))) close++;
    if (close === nameAt || !raw.startsWith(CLOSE, close)) continue;
    out += raw.slice(from, i) + decoded(raw.slice(nameAt, close), numeric);
    from = close + CLOSE.length;
    i = from - 1;
  }
  return out + raw.slice(from);
}
function generatedId(label3) {
  return label3.replace(/\W/g, "_");
}
var esc = /* @__PURE__ */ idEscaper();

// diagram-usecase/src/parser/assemble.ts
function assignIds(mentions, built) {
  const counts = /* @__PURE__ */ new Map();
  for (const m of mentions) {
    const kind = m.kind ?? built.symbols.get(m.node.name)?.kind ?? "usecase";
    if (m.node.type === "Element") m.node.kind = kind;
    const base = astIdOf(kind, m.node.name);
    const n = (counts.get(base) ?? 0) + 1;
    counts.set(base, n);
    m.node.id = n === 1 ? base : `${base}@${n}`;
  }
}
var astIdOf = (kind, id) => `${kind}:${esc(id)}`;
var label = (l) => ({
  label: shown(l.raw),
  labelType: l.type
});
var look = (e) => ({
  classes: [...e.classes],
  styles: e.styles.map(shown)
});
var stereotype = (s) => s === void 0 ? {} : { stereotype: shown(s) };
function assembleModel(built, pre, diagnostics) {
  const model = {
    actors: built.actors.map((a) => ({
      astId: astIdOf("actor", a.id),
      ...a,
      ...label(a.label),
      ...stereotype(a.stereotype),
      ...look(a)
    })),
    useCases: built.useCases.map((u) => ({
      astId: astIdOf("usecase", u.id),
      ...u,
      ...label(u.label),
      ...stereotype(u.stereotype),
      ...look(u)
    })),
    boundaries: built.boundaries.map((b) => ({
      astId: astIdOf("boundary", b.id),
      ...b,
      members: [...b.members],
      ...label(b.label),
      ...look(b)
    })),
    relationships: built.relationships.map((r) => {
      const { label: l, ...rest } = r;
      return { ...rest, ...l ? label(l) : {}, ...look(r) };
    }),
    notes: built.notes.map((n) => ({ ...n, ...label(n.label) })),
    jsonTables: built.jsonTables.map((j) => ({
      astId: astIdOf("json", j.id),
      id: j.id,
      value: j.value,
      propertyOrder: j.propertyOrder,
      // v12 kept the JSON as its lexer read it and drew each code as its character.
      rows: jsonRows(j.value, j.propertyOrder).map((row) => ({
        key: shown(row.key),
        accessibleKey: shown(row.accessibleKey),
        value: shown(row.value)
      })),
      ...look(j)
    })),
    classDefs: built.classDefs.map((c) => ({ id: c.id, styles: c.styles.map(shown) })),
    direction: built.direction,
    accTitle: shown(built.accTitle),
    accDescr: shown(built.accDescr),
    warnings: diagnostics.filter((d) => d.severity === "warning")
  };
  const title = pre.frontMatter?.title;
  if (title !== void 0) model.title = title;
  return Object.freeze(model);
}
function recordSymbols(st, occurrences, built) {
  const defined = /* @__PURE__ */ new Set();
  const list = [...occurrences].sort((a, b) => a.range.start - b.range.start);
  for (const o of list) {
    const s = built.symbols.get(o.id);
    if (!s) continue;
    const name = s.generated && s.label !== void 0 ? shown(s.label) : o.id;
    const def = !defined.has(o.id);
    defined.add(o.id);
    st.symbol(name, s.kind, o.range, def ? "def" : "ref");
  }
}

// diagram-usecase/src/parser/limits.ts
function checkLimits(nodes, relationships, limits, report) {
  const what = "actors, use cases, boundaries, JSON nodes and notes";
  const inOrder = [...nodes].sort((x, y) => x.range.start - y.range.start);
  inOrder.forEach((n, i) => checkLimit(report, "maxNodes", i + 1, limits.maxNodes, what, n.range));
  relationships.forEach(
    (r, i) => checkLimit(report, "maxEdges", i + 1, limits.maxEdges, "relationships", r.range)
  );
}

// diagram-usecase/src/parser/build.ts
var GEOMETRIES = ["normal", "hollow", "awesome"];
var BOUNDARY_TYPES = ["rect", "package"];
var ANIMATIONS = ["fast", "slow"];
var isGeometry = (v) => GEOMETRIES.includes(v);
var isBoundaryType = (v) => BOUNDARY_TYPES.includes(v);
var isAnimation = (v) => ANIMATIONS.includes(v);
var labelSuffix = (label3) => label3 === void 0 ? "" : ` (label "${shown(label3)}")`;
var UniqueLists = class {
  sets = /* @__PURE__ */ new WeakMap();
  push(target, values) {
    let set = this.sets.get(target);
    if (!set) this.sets.set(target, set = new Set(target));
    for (const v of values) {
      if (set.has(v)) continue;
      set.add(v);
      target.push(v);
    }
  }
};
var UsecaseBuilder = class {
  constructor(report, limits = {}) {
    this.report = report;
    this.limits = limits;
  }
  elements = [];
  boundaryDrafts = [];
  jsonDrafts = [];
  relationDrafts = [];
  noteDrafts = [];
  assignments = [];
  classAssignments = [];
  styleAssignments = [];
  classDefinitions = [];
  direction = "LR";
  accTitle = "";
  accDescr = "";
  unique = new UniqueLists();
  addElement(draft) {
    this.elements.push(draft);
  }
  addBoundary(draft) {
    this.boundaryDrafts.push(draft);
  }
  addJson(draft) {
    this.jsonDrafts.push(draft);
  }
  addRelationship(draft) {
    this.relationDrafts.push(draft);
  }
  addNote(astId, target, targetRange, label3) {
    this.noteDrafts.push({ astId, target, targetRange, label: label3 });
  }
  addMetadata(target, targetRange, metadata) {
    this.assignments.push({ target, targetRange, metadata });
  }
  addClassDef(ids, styles) {
    this.classDefinitions.push({ ids, styles });
  }
  addClassAssignment(targets, classes) {
    this.classAssignments.push({ targets, classes });
  }
  addStyle(target, range, styles) {
    this.styleAssignments.push({ target, range, styles });
  }
  setAccTitle(text) {
    this.accTitle = text;
  }
  setAccDescription(text) {
    this.accDescr = text;
  }
  setDirection(direction) {
    this.direction = direction === "TD" ? "TB" : direction;
  }
  // ---- errors -------------------------------------------------------------------------
  /** v12's `conflict()`: the message at `at`, the earlier declaration as related info. */
  conflict(p) {
    this.report.error(p.code, `${p.message}${labelSuffix(p.label)}`, p.at, [
      { message: `previous declaration${labelSuffix(p.previousLabel)}`, range: p.previous }
    ]);
  }
  invalidMetadata(id, kind, property) {
    this.report.error(
      USECASE_INVALID_METADATA,
      `Metadata property '${property.key}' is invalid for ${kind} '${id}'`,
      property.range
    );
  }
  // ---- finalize -----------------------------------------------------------------------
  build() {
    const symbols = /* @__PURE__ */ new Map();
    const elements = /* @__PURE__ */ new Map();
    const boundaries = /* @__PURE__ */ new Map();
    const first = /* @__PURE__ */ new Map();
    const seen = (id, at) => {
      const was = first.get(id);
      if (was === void 0 || at < was) first.set(id, at);
    };
    for (const r of this.relationDrafts) {
      seen(r.source.id, r.source.range.start);
      seen(r.target.id, r.target.range.start);
    }
    for (const d of [...this.elements, ...this.boundaryDrafts, ...this.jsonDrafts]) {
      seen(d.id, d.range.start);
    }
    this.declarations(symbols, elements, boundaries);
    const byFirst = (list) => [...list].sort((x, y) => (first.get(x.id) ?? 0) - (first.get(y.id) ?? 0));
    const relationships = this.relationships(symbols, elements, seen);
    this.applyMetadata(symbols, elements, boundaries, new Map(relationships.map((r) => [r.id, r])));
    this.checkElements(elements);
    this.members(boundaries);
    const notes = this.notes(symbols);
    const { actors, useCases } = materialize(byFirst(elements.values()));
    const boundaryList = byFirst(boundaries.values()).map((b) => ({
      id: b.id,
      label: b.label,
      type: b.type ?? "rect",
      members: b.members,
      classes: b.classes,
      styles: b.styles
    }));
    const jsonTables = byFirst(this.jsonDrafts).map((j) => ({
      ...j,
      classes: [...j.classes],
      styles: []
    }));
    const classDefs = /* @__PURE__ */ new Map();
    for (const def of this.classDefinitions) {
      for (const id of def.ids) classDefs.set(id, { id, styles: [...def.styles] });
    }
    const stylables = /* @__PURE__ */ new Map();
    const add = (id, kind, target) => {
      if (symbols.get(id)?.kind === kind) stylables.set(id, target);
    };
    for (const e of elements.values()) add(e.id, e.kind, e);
    for (const b of boundaryList) add(b.id, "boundary", b);
    for (const j of jsonTables) add(j.id, "json", j);
    for (const r of relationships) if (r.explicitId) add(r.id, "edge", r);
    this.classesAndStyles(stylables);
    const noted = new Set(notes.map((n) => n.astId));
    const noteAt = this.noteDrafts.filter((d) => noted.has(d.astId));
    checkLimits(
      [
        ...elements.values(),
        ...boundaries.values(),
        ...this.jsonDrafts,
        ...noteAt.map((d) => ({ range: d.targetRange }))
      ],
      // From the source's name: a draft's own range starts at its arrow.
      this.relationDrafts.map((r) => ({
        range: { start: r.source.range.start, end: r.range.end }
      })),
      this.limits,
      this.report
    );
    return {
      actors,
      useCases,
      boundaries: boundaryList,
      relationships,
      notes,
      jsonTables,
      classDefs: [...classDefs.values()],
      direction: this.direction,
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      symbols: new Map(
        [...symbols].map(([id, o]) => [
          id,
          o.label === void 0 ? { kind: o.kind, generated: o.generated } : { kind: o.kind, generated: o.generated, label: o.label }
        ])
      )
    };
  }
  /** Register the declarations in offset order (v12's `finalize`): elements, boundaries, JSON, edge ids. */
  declarations(symbols, elements, boundaries) {
    const list = [
      ...this.elements.map((element) => ({ at: element.range.start, element })),
      ...this.boundaryDrafts.map((boundary) => ({ at: boundary.range.start, boundary })),
      ...this.jsonDrafts.map((json) => ({ at: json.range.start, json })),
      ...this.relationDrafts.flatMap(
        (r) => r.explicitId ? [{ at: r.explicitId.range.start, edge: r.explicitId }] : []
      )
    ].sort((x, y) => x.at - y.at);
    for (const d of list) {
      if ("element" in d) this.collectElement(d.element, symbols, elements);
      else if ("boundary" in d) this.collectBoundary(d.boundary, symbols, boundaries);
      else if ("json" in d) this.registerUnique(symbols, d.json.id, "json", d.json.range);
      else this.registerUnique(symbols, d.edge.id, "edge", d.edge.range);
    }
  }
  /**
   * v12's checks of a declaration against the id's earlier one: another kind, or a generated id
   * on either side. Whether one failed (and was reported).
   */
  clash(draft, kind, origin) {
    if (!origin) return false;
    let code;
    let message = "";
    if (origin.kind !== kind) {
      code = USECASE_CONFLICT;
      message = `ID '${draft.id}' is declared as both ${origin.kind} and ${kind}`;
    } else if (origin.generated || draft.generated) {
      code = USECASE_DUPLICATE_ID;
      message = `Generated ID '${draft.id}' collides with another declaration`;
    }
    if (code === void 0) return false;
    this.conflict({
      code,
      message,
      at: draft.range,
      previous: origin.range,
      label: draft.generated ? draft.label.raw : void 0,
      previousLabel: origin.generated ? origin.label : void 0
    });
    return true;
  }
  collectElement(draft, symbols, states) {
    if (this.clash(draft, draft.kind, symbols.get(draft.id))) return;
    const existing = states.get(draft.id);
    if (!existing) {
      const state = {
        kind: draft.kind,
        id: draft.id,
        label: draft.label,
        range: draft.range,
        generated: draft.generated,
        classes: [...draft.classes],
        styles: []
      };
      if (draft.parent) state.parent = draft.parent;
      if (draft.shape) state.shape = draft.shape;
      if (draft.stereotype !== void 0) {
        state.stereotype = draft.stereotype;
        state.stereotypeRange = draft.range;
      }
      this.declarationMetadata(state, draft.metadata);
      states.set(draft.id, state);
      symbols.set(draft.id, {
        kind: draft.kind,
        range: draft.range,
        generated: draft.generated,
        label: draft.label.raw
      });
      return;
    }
    this.merge(existing, draft);
  }
  /** A later declaration of an element: v12's checks, then what it adds. */
  merge(existing, draft) {
    if (existing.label.raw !== draft.label.raw || existing.label.type !== draft.label.type) {
      this.conflict({
        code: USECASE_CONFLICT,
        message: `ID '${draft.id}' has conflicting labels`,
        at: draft.range,
        previous: existing.range
      });
    }
    if (draft.shape && existing.shape && draft.shape !== existing.shape) {
      this.conflict({
        code: USECASE_CONFLICT,
        message: `Use case '${draft.id}' has conflicting shapes`,
        at: draft.range,
        previous: existing.range
      });
    }
    if (draft.parent && existing.parent && draft.parent.id !== existing.parent.id) {
      this.conflict({
        code: USECASE_CONFLICT,
        message: `Element '${draft.id}' belongs to more than one system boundary`,
        at: draft.parent.range,
        previous: existing.parent.range
      });
    }
    if (draft.stereotype !== void 0 && existing.stereotype !== void 0 && draft.stereotype !== existing.stereotype) {
      this.conflict({
        code: USECASE_CONFLICT,
        message: `Element '${draft.id}' has conflicting stereotypes`,
        at: draft.range,
        previous: existing.stereotypeRange ?? existing.range
      });
    }
    existing.shape ??= draft.shape;
    existing.parent ??= draft.parent;
    if (existing.stereotype === void 0 && draft.stereotype !== void 0) {
      existing.stereotype = draft.stereotype;
      existing.stereotypeRange = draft.range;
    }
    this.unique.push(existing.classes, draft.classes);
    this.declarationMetadata(existing, draft.metadata);
  }
  collectBoundary(draft, symbols, states) {
    const registered = !this.clash(draft, "boundary", symbols.get(draft.id));
    const existing = states.get(draft.id);
    if (existing) {
      if (existing.label.raw !== draft.label.raw || existing.label.type !== draft.label.type) {
        this.conflict({
          code: USECASE_CONFLICT,
          message: `Boundary '${draft.id}' has conflicting titles`,
          at: draft.range,
          previous: existing.range
        });
      }
      this.unique.push(existing.classes, draft.classes);
      return;
    }
    states.set(draft.id, {
      id: draft.id,
      label: draft.label,
      range: draft.range,
      classes: [...draft.classes],
      styles: [],
      members: []
    });
    if (registered) {
      symbols.set(draft.id, {
        kind: "boundary",
        range: draft.range,
        generated: draft.generated,
        label: draft.label.raw
      });
    }
  }
  registerUnique(symbols, id, kind, range) {
    const previous = symbols.get(id);
    if (previous) {
      this.conflict({
        code: USECASE_DUPLICATE_ID,
        message: `ID '${id}' is declared more than once (${previous.kind} and ${kind})`,
        at: range,
        previous: previous.range,
        previousLabel: previous.generated ? previous.label : void 0
      });
      return;
    }
    symbols.set(id, { kind, range, generated: false });
  }
  relationships(symbols, states, seen) {
    const out = [];
    let anonymous = 0;
    for (const draft of this.relationDrafts) {
      const sourceKind = this.resolveEndpoint(draft.source, symbols, states, seen);
      const targetKind = this.resolveEndpoint(draft.target, symbols, states, seen);
      this.checkRelationship(draft, sourceKind, targetKind, symbols);
      const relationship = {
        astId: draft.astId,
        id: draft.explicitId?.id ?? `edge-${anonymous++}`,
        explicitId: draft.explicitId !== void 0,
        source: draft.source.id,
        target: draft.target.id,
        type: draft.type,
        arrowType: draft.arrowType,
        minlen: draft.minlen,
        classes: [],
        styles: [],
        animate: false
      };
      if (draft.label) relationship.label = draft.label;
      out.push(relationship);
    }
    return out;
  }
  resolveEndpoint(end, symbols, states, seen) {
    if (end.classes && !end.declaration) {
      this.report.error(
        USECASE_UNDECLARED_CLASS,
        `Relationship endpoint '${end.id}' uses ::: without declaring the node`,
        end.range
      );
    }
    const origin = symbols.get(end.id);
    if (origin) return origin.kind;
    states.set(end.id, {
      kind: "usecase",
      id: end.id,
      label: end.label,
      range: end.range,
      generated: end.generated,
      shape: "ellipse",
      classes: [],
      styles: []
    });
    symbols.set(end.id, {
      kind: "usecase",
      range: end.range,
      generated: end.generated,
      label: end.label.raw
    });
    seen(end.id, end.range.start);
    return "usecase";
  }
  checkRelationship(draft, sourceKind, targetKind, symbols) {
    const allowed = (kind) => kind === "actor" || kind === "usecase" || kind === "json";
    const at = (id) => symbols.get(id)?.range ?? draft.range;
    if (!allowed(sourceKind)) {
      this.conflict({
        code: USECASE_INVALID_RELATION,
        message: `Relationship source '${draft.source.id}' cannot be ${sourceKind}`,
        at: draft.source.range,
        previous: at(draft.source.id)
      });
      return;
    }
    if (!allowed(targetKind)) {
      this.conflict({
        code: USECASE_INVALID_RELATION,
        message: `Relationship target '${draft.target.id}' cannot be ${targetKind}`,
        at: draft.target.range,
        previous: at(draft.target.id)
      });
      return;
    }
    let message;
    if ((draft.type === "include" || draft.type === "extend") && (sourceKind !== "usecase" || targetKind !== "usecase")) {
      message = `${draft.type} relationship requires use-case endpoints`;
    } else if (draft.type === "generalization" && (sourceKind !== "actor" && sourceKind !== "usecase" || sourceKind !== targetKind)) {
      message = "Generalization requires actor-to-actor or use-case-to-use-case endpoints";
    } else if (draft.type === "association" && (sourceKind === "json" || targetKind === "json") && draft.arrowType !== "point" && draft.arrowType !== "reversedPoint" && draft.arrowType !== "line") {
      message = `JSON relationship '${draft.source.id}' to '${draft.target.id}' permits only point, reversed-point, or markerless solid association`;
    }
    if (message !== void 0) this.report.error(USECASE_INVALID_RELATION, message, draft.range);
  }
  applyMetadata(symbols, elements, boundaries, edges) {
    for (const a of this.assignments) {
      const origin = symbols.get(a.target);
      if (!origin) {
        const inferred = inferKind(a.metadata);
        this.report.error(
          USECASE_UNRESOLVED,
          `Metadata target '${a.target}' is unresolved${inferred ? ` (metadata implies ${inferred})` : ""}`,
          a.targetRange
        );
        continue;
      }
      const element = elements.get(a.target);
      if ((origin.kind === "actor" || origin.kind === "usecase") && element) {
        this.elementMetadata(element, a.metadata);
      } else if (origin.kind === "boundary") {
        const boundary = boundaries.get(a.target);
        for (const p of a.metadata.properties) {
          if (p.key !== "type" || !isBoundaryType(p.value)) {
            this.invalidMetadata(a.target, origin.kind, p);
          } else if (boundary) boundary.type = p.value;
        }
      } else if (origin.kind === "edge") this.edgeMetadata(a, edges.get(a.target));
      else for (const p of a.metadata.properties) this.invalidMetadata(a.target, origin.kind, p);
    }
    for (const edge of edges.values()) if (edge.animation) edge.animate = true;
  }
  /** A standalone `Id@{ … }` on an actor or use case: it replaces what declarations set. */
  elementMetadata(element, metadata) {
    for (const p of metadata.properties) {
      if (element.kind === "actor") this.actorProperty(element, p, true);
      else if (p.key === "business" && typeof p.value === "boolean") element.business = p.value;
      else this.invalidMetadata(element.id, element.kind, p);
    }
  }
  /** `e1@{ animate: true }`, `e1@{ animation: fast }`. */
  edgeMetadata(a, edge) {
    if (!edge) {
      this.report.error(
        USECASE_UNRESOLVED,
        `Metadata target '${a.target}' is not an explicit edge`,
        a.targetRange
      );
      return;
    }
    for (const p of a.metadata.properties) {
      if (p.key === "animate" && typeof p.value === "boolean") edge.animate = p.value;
      else if (p.key === "animation" && isAnimation(p.value)) {
        edge.animation = p.value;
        edge.animate = true;
      } else this.invalidMetadata(a.target, "edge", p);
    }
  }
  declarationMetadata(state, metadata) {
    for (const p of metadata?.properties ?? []) {
      if (state.kind === "actor") this.actorProperty(state, p, false);
      else if (p.key === "business" && typeof p.value === "boolean") {
        if (state.business !== void 0 && state.business !== p.value) {
          this.conflict({
            code: USECASE_CONFLICT,
            message: `Use case '${state.id}' has conflicting business metadata`,
            at: p.range,
            previous: state.range
          });
          continue;
        }
        state.business = p.value;
      } else this.invalidMetadata(state.id, state.kind, p);
    }
  }
  /** `type`, `icon` or `business` of an actor; a standalone `X@{…}` replaces, a declaration may not. */
  actorProperty(state, p, replace) {
    const clash = (what) => this.conflict({
      code: USECASE_CONFLICT,
      message: `Actor '${state.id}' has conflicting ${what} metadata`,
      at: p.range,
      previous: state.range
    });
    if (p.key === "type" && isGeometry(p.value)) {
      if (!replace && state.actorType !== void 0 && state.actorType !== p.value) clash("type");
      else state.actorType = p.value;
    } else if (p.key === "icon" && typeof p.value === "string") {
      if (!replace && state.icon !== void 0 && state.icon !== p.value) clash("icon");
      else state.icon = p.value;
    } else if (p.key === "business" && typeof p.value === "boolean") {
      if (!replace && state.business !== void 0 && state.business !== p.value) clash("business");
      else state.business = p.value;
    } else this.invalidMetadata(state.id, state.kind, p);
  }
  checkElements(states) {
    for (const s of states.values()) {
      const type = s.icon ? "icon" : s.actorType ?? "normal";
      let message;
      if (s.kind === "actor") {
        if (s.icon && s.actorType && s.actorType !== "normal") {
          message = `Actor '${s.id}' cannot combine icon with type '${s.actorType}'`;
        } else if (s.business && (type === "icon" || type === "awesome")) {
          message = `Business actor '${s.id}' must use normal or hollow geometry`;
        }
      } else if ((s.shape ?? "ellipse") === "rect" && s.business) {
        message = `Rectangular use case '${s.id}' cannot be a business use case`;
      }
      if (message !== void 0) this.report.error(USECASE_INVALID_ELEMENT, message, s.range);
    }
  }
  /** Each boundary's members, in declaration order. */
  members(boundaries) {
    const drafts = [...this.elements].sort((a, b) => a.range.start - b.range.start);
    for (const d of drafts) {
      if (!d.parent) continue;
      const boundary = boundaries.get(d.parent.id);
      if (boundary) this.unique.push(boundary.members, [d.id]);
    }
  }
  notes(symbols) {
    const out = [];
    for (const d of this.noteDrafts) {
      const origin = symbols.get(d.target);
      if (!origin) {
        this.report.error(
          USECASE_UNRESOLVED,
          `Note target '${d.target}' is unresolved`,
          d.targetRange
        );
        continue;
      }
      if (origin.kind !== "actor" && origin.kind !== "usecase") {
        this.conflict({
          code: USECASE_INVALID_NOTE,
          message: `Note target '${d.target}' must be an actor or use case, not ${origin.kind}`,
          at: d.targetRange,
          previous: origin.range
        });
        continue;
      }
      out.push({ astId: d.astId, id: `note-${out.length}`, target: d.target, label: d.label });
    }
    return out;
  }
  classesAndStyles(stylables) {
    const target = (id, range) => {
      const found = stylables.get(id);
      if (!found) {
        this.report.error(
          USECASE_UNRESOLVED,
          `Class/style target '${id}' is unresolved or anonymous`,
          range
        );
      }
      return found;
    };
    for (const a of this.classAssignments) {
      for (const t of a.targets) {
        const s = target(t.id, t.range);
        if (s) this.unique.push(s.classes, a.classes);
      }
    }
    for (const a of this.styleAssignments) target(a.target, a.range)?.styles.push(...a.styles);
  }
};
function materialize(states) {
  const actors = [];
  const useCases = [];
  for (const s of states) {
    const common = {
      id: s.id,
      label: s.label,
      business: s.business ?? false,
      classes: s.classes,
      styles: s.styles,
      ...s.stereotype !== void 0 ? { stereotype: s.stereotype } : {},
      ...s.parent ? { parentId: s.parent.id } : {}
    };
    if (s.kind === "actor") {
      const type = s.icon ? "icon" : s.actorType ?? "normal";
      actors.push({ ...common, type, ...s.icon ? { icon: s.icon } : {} });
    } else useCases.push({ ...common, shape: s.shape ?? "ellipse" });
  }
  return { actors, useCases };
}
function inferKind(metadata) {
  const possible = /* @__PURE__ */ new Set(["actor", "usecase", "boundary", "edge"]);
  for (const p of metadata.properties) {
    if (p.key === "icon") {
      possible.clear();
      possible.add("actor");
    } else if (p.key === "animate" || p.key === "animation") {
      possible.clear();
      possible.add("edge");
    } else if (p.key === "type") {
      possible.clear();
      if (isBoundaryType(p.value)) possible.add("boundary");
      else if (isGeometry(p.value)) {
        possible.add("actor");
      }
    } else if (p.key === "business") {
      possible.delete("boundary");
      possible.delete("edge");
    } else return void 0;
  }
  return possible.size === 1 ? [...possible][0] : void 0;
}

// diagram-usecase/src/parser/tables.ts
var NAMES = [T.Identifier, T.PlainString, T.MarkdownString];
var NAME_SET = kindSet(...NAMES);
var QUOTED = [T.PlainString, T.MarkdownString];
var LINE_END = [Kind.Newline, Kind.EOF];
var ARROWS = [
  T.DependencyArrow,
  T.Generalization,
  T.ForwardSolid,
  T.BackwardSolid,
  T.MarkerlessSolid,
  T.ForwardCircle,
  T.BackwardCircle,
  T.ForwardCross,
  T.BackwardCross
];
var ARROW_SET = kindSet(...ARROWS);
var AFTER_DASH_LABEL = [
  T.ForwardSolid,
  T.MarkerlessSolid,
  T.ForwardCircle,
  T.ForwardCross
];
var AFTER_BACK_LABEL = [T.MarkerlessSolid];
var LABEL_PART = kindSet(...KEYWORDS.map(([, k]) => k), ...labelText(), ...QUOTED);
function labelText() {
  const out = [];
  for (let k = 0; k < LABEL_TEXT.length; k++) if (LABEL_TEXT[k] === 1) out.push(k);
  return out;
}
var RELATION_START = kindSet(T.Identifier, ...ARROWS);
var ENTITY_TAIL = [
  T.MetadataStart,
  T.StereotypeStart,
  T.ClassSeparator,
  T.Identifier,
  ...ARROWS,
  ...LINE_END
];
var ENTITY_SECOND_ID = kindSet(T.LParen, T.LBracket, ...ENTITY_TAIL);
var ENTITY_SECOND_QUOTED = kindSet(...ENTITY_TAIL);
var METADATA_THIRD = kindSet(Kind.Newline, T.Identifier, T.PlainString, T.RBrace);
var PROPERTY_KEYS = [T.Identifier, T.PlainString];
var PROPERTY_KEY_SET = kindSet(...PROPERTY_KEYS);
var PROPERTY_VALUES = [T.Identifier, T.PlainString, T.True, T.False];
var PROPERTY_VALUE_SET = kindSet(...PROPERTY_VALUES);
var AFTER_COMMA = kindSet(T.Identifier, T.PlainString);
var AFTER_NEWLINE = kindSet(T.Comma, T.Identifier, T.PlainString);
var DIRECTIONS = [T.Td, T.Tb, T.Bt, T.Lr, T.Rl];
var DIRECTION_SET = kindSet(...DIRECTIONS);
var STYLE_PROPERTY = [...wordKinds(), T.CssIdentifier, T.MarkerlessSolid];
function wordKinds() {
  const out = [];
  for (let k = 0; k < WORD.length; k++) if (WORD[k] === 1) out.push(k);
  return out;
}
var WORD_KINDS = wordKinds();
var STYLE_PART = kindSet(
  ...wordKinds(),
  T.PlainString,
  T.Number,
  T.HashColor,
  T.CssIdentifier,
  T.CssEscapedComma,
  T.Dash,
  T.Dot,
  T.Percent,
  T.CssPunctuation,
  T.Colon,
  T.LParen,
  T.RParen,
  T.LBracket,
  T.RBracket,
  T.LBrace,
  T.RBrace,
  T.At,
  T.MarkerlessSolid
);
var KEYWORD_STARTS = [
  T.Actor,
  T.SystemBoundary,
  T.Note,
  T.JsonDeclarationStart,
  T.ClassDef,
  T.Class,
  T.Style,
  T.Direction,
  T.AccTitleLine,
  T.AccDescrLine,
  T.AccDescrBlock
];
var KEYWORD_LINE = kindSet(...KEYWORD_STARTS, T.End);
var STARTS = [...KEYWORD_STARTS, ...NAMES];
var IN_BOUNDARY = [T.Actor, ...NAMES, T.End];
var PLANTUML = /* @__PURE__ */ new Set(["allowmixing", "newpage", "package", "rectangle", "skinparam"]);
var keyword = (word) => `\`${word}\``;
var EXPECTED = new ExpectedTable([
  ["`usecase` (or `usecase-beta`)", [T.Usecase]],
  [
    "a statement such as `actor User` or `User --> Login`",
    [T.Actor, T.SystemBoundary, T.Note, T.JsonDeclarationStart, T.ClassDef, T.Class, T.Style]
  ],
  ["`direction`", [T.Direction]],
  ["`accTitle: \u2026` or `accDescr: \u2026`", [T.AccTitleLine, T.AccDescrLine, T.AccDescrBlock]],
  ["a name such as `Login`", [T.Identifier]],
  ["a text in quotes", [T.PlainString]],
  ['a Markdown text such as "`**bold**`"', [T.MarkdownString]],
  ["a label", [T.Number, T.HashColor, T.CssIdentifier, T.Dash, T.Dot, T.Percent]],
  ["an arrow such as `-->`", ARROWS],
  ["a line break", [Kind.Newline]],
  ["the end of the text", [Kind.EOF]],
  [keyword("("), [T.LParen]],
  [keyword(")"), [T.RParen]],
  [keyword("["), [T.LBracket]],
  [keyword("]"), [T.RBracket]],
  [keyword("@{"), [T.MetadataStart]],
  [keyword("}"), [T.RBrace]],
  [keyword(":"), [T.Colon]],
  [keyword(","), [T.Comma]],
  [keyword("@"), [T.At]],
  [keyword("<<"), [T.StereotypeStart]],
  ["a stereotype text", [T.StereotypeText]],
  [keyword(">>"), [T.StereotypeEnd]],
  [keyword(":::"), [T.ClassSeparator]],
  [keyword("for"), [T.For]],
  [keyword("end"), [T.End]],
  ["`include` or `extend`", [T.Include, T.Extend]],
  ["`true` or `false`", [T.True, T.False]],
  ["a direction: `TB`, `TD`, `BT`, `LR` or `RL`", DIRECTIONS],
  ['a JSON object such as `{ "key": "value" }`', [T.JsonObjectLiteral]]
]);
var INCLUDE_EXTEND = [T.Include, T.Extend];
var INCLUDE_EXTEND_SET = kindSet(...INCLUDE_EXTEND);
var AFTER_DASH_LABEL_SET = kindSet(...AFTER_DASH_LABEL);
var WORD_SET = kindSet(...WORD_KINDS);
var STYLE_PROPERTY_SET = kindSet(...STYLE_PROPERTY);
var PROBE_FOLLOWS = kindSet(
  ...ARROWS,
  T.StereotypeStart,
  T.StereotypeEnd,
  T.ClassSeparator,
  T.MetadataStart,
  T.At,
  T.LBrace,
  T.RBrace,
  T.LBracket,
  T.RBracket,
  T.LParen,
  T.RParen,
  T.Comma,
  T.Colon,
  T.PlainString,
  T.MarkdownString,
  T.JsonObjectLiteral
);
var P_STATEMENT = [...STARTS, Kind.Newline, Kind.Comment, Kind.EOF];
var P_IN_BOUNDARY = [...IN_BOUNDARY, Kind.Newline, Kind.Comment, Kind.EOF];
var P_AFTER_NAME = [
  T.LParen,
  T.LBracket,
  T.MetadataStart,
  T.StereotypeStart,
  T.ClassSeparator,
  T.Identifier,
  ...ARROWS,
  ...LINE_END
];
var P_LABEL = [...QUOTED, ...labelText()];
var P_AFTER_DASHES = [...NAMES, ...labelText(), ...QUOTED];
var P_PROPERTY_START = [...PROPERTY_KEYS, T.RBrace, Kind.Newline];
var P_AFTER_PROPERTY = [T.Comma, Kind.Newline, T.RBrace];

// diagram-usecase/src/parser/reader.ts
var Stop = class extends Error {
  constructor(skip) {
    super(skip);
    this.skip = skip;
  }
};
var STOP = new Stop("line");
var STOP_IN_METADATA = new Stop("metadata");
var STOP_IN_DESCRIPTION = new Stop("description");
var SKIP_TO = kindSet(Kind.Newline, Kind.Error);
var SKIP_IN_METADATA = kindSet(Kind.Newline, Kind.Error, T.RBrace);
var P_NEWLINE = [Kind.Newline];
var P_COMMA = [T.Comma];
function probeMode(src, tokens, o) {
  let mode = "default";
  for (let j = 0; j < tokens.length; j++) {
    const k = tokens.kind[j] ?? Kind.EOF;
    const s = tokens.start[j] ?? 0;
    const e = tokens.end[j] ?? 0;
    const value = s < o && o <= e ? valueMode(src, k, s, e, o) : void 0;
    if (value !== void 0) return value;
    if (k === Kind.EOF || s >= o || e > o) return mode;
    mode = MODE_AFTER[k] ?? mode;
  }
  return mode;
}
var MODE_AFTER = {
  [T.JsonDeclarationStart]: "jsonBody",
  [T.StereotypeStart]: "stereotype",
  [T.JsonObjectLiteral]: "default",
  [T.UnclosedJsonObjectLiteral]: "default",
  [T.StereotypeEnd]: "default",
  [T.UnclosedStereotypeText]: "default"
};
function valueMode(src, k, s, e, o) {
  const inside = o < e;
  switch (k) {
    case T.PlainString:
    case T.MarkdownString:
      return inside ? "string" : void 0;
    case T.UnclosedMarkdownString:
      return "string";
    case T.JsonObjectLiteral:
      return inside ? "jsonBody" : void 0;
    case T.UnclosedJsonObjectLiteral:
      return "jsonBody";
    case T.AccTitleLine:
    case T.AccDescrLine:
    case T.AccDescrBlock: {
      const block = k === T.AccDescrBlock;
      const open = src.slice(s, e).search(block ? /\{/ : /:/);
      return open >= 0 && o > s + open && (inside || !block) ? "acc" : void 0;
    }
    case Kind.Error:
      return /^["']/.test(src.charAt(s)) && !/[\n\r]/.test(src.slice(s, o)) ? "string" : void 0;
    default:
      return void 0;
  }
}
var UsecaseReader = class {
  constructor(src, opts) {
    this.src = src;
    this.opts = opts;
    const pre = this.pre = opts.preprocessed ?? preprocess(src);
    if (!opts.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
    const view = sourceView(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    const lexed = lex(src, pre.bodyStart, view);
    this.full = lexed.tokens;
    this.input = lexed.input;
    this.text = lexed.input.text;
    const { tokens, at, to } = lexed;
    let n = 0;
    for (let j = 0; j < tokens.length; j++) if ((at[j] ?? -1) >= 0 || j === tokens.length - 1) n++;
    const kind = new Uint16Array(n);
    const start = new Uint32Array(n);
    const end = new Uint32Array(n);
    this.ats = new Int32Array(n);
    this.tos = new Int32Array(n);
    let o = 0;
    for (let j = 0; j < tokens.length; j++) {
      const k = tokens.kind[j] ?? Kind.EOF;
      const a = at[j] ?? -1;
      const eof = k === Kind.EOF;
      if (!eof && a < 0) continue;
      kind[o] = k;
      start[o] = eof ? src.length : tokens.start[j] ?? 0;
      end[o] = eof ? src.length : tokens.end[j] ?? 0;
      this.ats[o] = eof ? this.text.length : a;
      this.tos[o] = eof ? this.text.length : to[j] ?? a;
      o++;
    }
    this.t = { kind, start, end, length: n };
    if (opts.probe !== void 0) {
      const probe = this.probe = new Probe(src, opts.probe, PROBE_FOLLOWS);
      if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
      else probe.trivia(this.full);
      probe.lexed(probe.offset, probe.offset, probeMode(src, this.full, probe.offset));
    }
  }
  pre;
  /** v12's lexed text; token `j` is `text[ats[j], tos[j])`. */
  text;
  t;
  ats;
  tos;
  full;
  input;
  i = 0;
  st = new ParseState();
  /** Error tokens already reported. */
  reported = /* @__PURE__ */ new Set();
  /** With `probe` (R-LANG-7): what the rules test at that offset. */
  probe;
  /**
   * Probe hook: the rule tests token `j` for `kinds` (a constant list), or would accept them
   * there. Recorded when `j` is the probed token.
   */
  tested(kinds, j = this.i) {
    const p = this.probe;
    if (p?.isAt(this.t, j, this.pre.bodyStart)) p.tested(kinds, this.t.start[j] ?? 0);
  }
  // ---- tokens -------------------------------------------------------------------------
  kind(j = this.i) {
    return this.t.kind[j] ?? Kind.EOF;
  }
  range(j = this.i) {
    const k = Math.min(j, this.t.length - 1);
    return { start: this.t.start[k] ?? 0, end: this.t.end[k] ?? 0 };
  }
  /** Token `j` as v12's lexer read it (without the line break v12 appended). */
  raw(j, trim = 0) {
    const at = this.ats[j] ?? 0;
    const to = Math.min(this.tos[j] ?? at, this.text.length - 1);
    return this.text.slice(at + trim, Math.max(at + trim, to - trim));
  }
  /** The raw text from token `a` to token `b`, both included. */
  rawSpan(a, b) {
    const to = Math.min(this.tos[b] ?? 0, this.text.length - 1);
    return this.text.slice(this.ats[a] ?? 0, to);
  }
  /** The end of the last token read. */
  end() {
    return this.t.end[this.i - 1] ?? 0;
  }
  /** Consume a token of `kind` and return its index, or fail. */
  expect(kind, hint) {
    this.tested([kind]);
    if (this.kind() !== kind) this.fail([kind], hint);
    return this.i++;
  }
  /** Consume a token of one of `kinds` and return its index, or fail (`names` for the message). */
  expectOne(set, kinds, hint, names) {
    this.tested(kinds);
    if (set[this.kind()] !== 1) this.fail(kinds, hint, names);
    return this.i++;
  }
  skipNewlines() {
    for (; ; ) {
      this.tested(P_NEWLINE);
      if (this.kind() !== Kind.Newline) return;
      this.i++;
    }
  }
  /** `read`, then `',' read` while a `,` follows: the items of a list. */
  commaList(read) {
    const out = [read()];
    for (; ; ) {
      this.tested(P_COMMA);
      if (this.kind() !== T.Comma) return out;
      this.i++;
      out.push(read());
    }
  }
  /** `lineEnd: NEWLINE | EOF`; what else may come here is `want`, for the message. */
  lineEnd(want = LINE_END, hint) {
    this.tested(want);
    this.tested(LINE_END);
    const k = this.kind();
    if (k === Kind.EOF) return;
    if (k !== Kind.Newline) this.fail([...want, ...LINE_END], hint);
    this.i++;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** Report what was found where one of `want` was expected, then stop the statement. */
  fail(want, hint, names) {
    this.unexpected({ from: this.i, at: this.i, want, hint, names });
    throw STOP;
  }
  /**
   * Report token `at` where one of `want` was expected (`names` overrides their human names),
   * the range from token `from` (where v12's parser reported a failed choice: the start of the
   * statement) to `at`.
   */
  unexpected(p) {
    const { from, at } = p;
    const k = this.kind(at);
    if (k === Kind.Error) {
      this.lexError(at);
      return;
    }
    if (k === T.UnclosedMarkdownString) return this.unclosed(at, from, "markdown");
    if (k === T.UnclosedStereotypeText) return this.unclosed(at, from, "stereotype");
    if (k === T.UnclosedJsonObjectLiteral) return this.unclosed(at, from, "json");
    const names = p.names ?? EXPECTED.names(p.want);
    const why = p.hint ?? this.hint(at, p.want);
    const range = { start: this.range(from).start, end: this.range(at).end };
    const found = `${foundText(this.kind(at), shown(this.raw(at)))}${why ? `; ${why}` : ""}`;
    this.st.diagnostics.unexpected("UNEXPECTED", range, names, found);
  }
  /** A hint for the token at `j` where one of `want` was expected, when one helps. */
  hint(j, want) {
    const k = this.kind(j);
    const wantsId = want.includes(T.Identifier);
    if (k === T.Percent && this.kind(j + 1) === T.Percent) {
      return "a comment `%%` goes on a line of its own";
    }
    if (k === T.End) return "this `end` closes no `systemBoundary`";
    if (k === T.Usecase) return "a diagram has one `usecase` (or `usecase-beta`), at its start";
    if (k === T.CssIdentifier && wantsId) {
      return "an id is letters, digits and `_`; write `my_node`, or a label in quotes";
    }
    if (k === T.LabelSymbol && wantsId) {
      return 'an id is ASCII letters, digits and `_`; put other text in a label, such as `A("\u2026")`';
    }
    if (wantsId && LABEL_TEXT[k] === 1 && WORD_KINDS.includes(k) && k !== T.Identifier) {
      return `\`${this.raw(j)}\` is a keyword; quote it to use it as a name`;
    }
    if (want.includes(Kind.Newline) && KEYWORD_LINE[k] === 1) {
      return "each statement goes on a line of its own";
    }
    return void 0;
  }
  /** Text no token rule matched: a quote without its closing quote, or `<<` before a line break. */
  lexError(j) {
    if (this.reported.has(j)) return;
    this.reported.add(j);
    const where = this.range(j);
    const text = this.raw(j);
    if (text.startsWith('"') || text.startsWith("'")) {
      const q = text.charAt(0);
      this.st.diagnostics.error(
        "UNCLOSED_STRING",
        `Unclosed quote: the \`${q}\` has no closing \`${q}\` on its line. Add \`${q}\` after the text.`,
        where,
        { expected: [`\`${q}\``] }
      );
      return;
    }
    this.st.diagnostics.error(
      USECASE_UNCLOSED_STEREOTYPE,
      "Unclosed stereotype: the `<<` has no text and `>>` on its line. Write `<<text>>` on one line.",
      where,
      { expected: ["`>>`"] }
    );
  }
  /** An unclosed Markdown text, stereotype or JSON object (each reads to its line or text end). */
  unclosed(j, from, what) {
    const where = { start: this.range(from).start, end: this.range(j).end };
    const d = this.st.diagnostics;
    if (what === "markdown") {
      d.error(
        USECASE_UNCLOSED_MARKDOWN,
        "Unclosed Markdown text: the quote and backtick have no closing backtick and quote. Close the text with a backtick and a quote.",
        where,
        { expected: ["a backtick and a quote"] }
      );
    } else if (what === "stereotype") {
      d.error(
        USECASE_UNCLOSED_STEREOTYPE,
        "Unclosed stereotype: the `<<` has no `>>` on its line. Write `<<text>>` on one line.",
        where,
        { expected: ["`>>`"] }
      );
    } else {
      d.error(
        USECASE_UNCLOSED_JSON,
        'Unclosed JSON object: the `{` has no closing `}`. Close every `{` and `"` of the object.',
        where,
        { expected: ["`}`"] }
      );
    }
  }
  /** A model check's error (v12's model builder). */
  modelError(code, message, range, related) {
    this.st.diagnostics.error(code, message, range, related ? { related } : void 0);
  }
  /** Skip to the first token of `stops` (or EOF), reporting the unmatched text on the way. */
  skip(stops) {
    for (; ; ) {
      this.i = skipTo(this.t, this.i, stops);
      if (this.kind() !== Kind.Error) return;
      this.lexError(this.i++);
    }
  }
  /**
   * Recover after `stop` (R-PARSE-4): skip to the next line break. Inside `@{ … }`, first through
   * its `}` (unless a line that starts with a keyword comes first); after an unclosed
   * `accDescr {`, on to a line that starts with a keyword.
   */
  recover(stop) {
    this.probe?.freeze();
    if (stop.skip === "metadata") {
      for (; ; ) {
        this.skip(SKIP_IN_METADATA);
        const k = this.kind();
        if (k === T.RBrace) {
          this.i++;
          break;
        }
        if (k !== Kind.Newline || KEYWORD_LINE[this.kind(this.lineStart(this.i))] === 1) break;
        this.i++;
      }
    }
    for (; ; ) {
      this.skip(SKIP_TO);
      if (stop.skip !== "description" || this.kind() !== Kind.Newline) return;
      const next = this.lineStart(this.i);
      if (KEYWORD_LINE[this.kind(next)] === 1 || this.kind(next) === Kind.EOF) {
        this.i = next;
        return;
      }
      this.i = next;
    }
  }
  /** The first token of the line after the line breaks at `j`. */
  lineStart(j) {
    let n = j;
    while (this.kind(n) === Kind.Newline) n++;
    return n;
  }
  /** Run one statement rule and return what it read; on failure, recover and return none. */
  statement(rule) {
    try {
      return rule();
    } catch (error) {
      if (!(error instanceof Stop)) throw error;
      this.recover(error);
      return void 0;
    }
  }
};

// diagram-usecase/src/parser/items.ts
var CLOSED_BY = {
  [T.ForwardSolid]: "point",
  [T.ForwardCircle]: "circle",
  [T.ForwardCross]: "cross",
  [T.MarkerlessSolid]: "line"
};
var BACKWARD = {
  [T.BackwardSolid]: "reversedPoint",
  [T.BackwardCircle]: "reversedCircle",
  [T.BackwardCross]: "reversedCross"
};
var P_OPEN_PAREN = [T.LParen];
var P_OPEN_LABEL = [T.LParen, T.LBracket];
var P_METADATA = [T.MetadataStart];
var P_STEREOTYPE = [T.StereotypeStart];
var P_CLASSES = [T.ClassSeparator];
var P_RELATION = [T.Identifier, ...ARROWS];
var ItemReader = class extends UsecaseReader {
  /** Per token, the first token at or after it that is not a label part (-1: not computed). */
  labelRun;
  // ---- rules: names and items ---------------------------------------------------------
  /** A quoted or Markdown token's label: the text between the quotes. */
  quotedLabel(j) {
    const markdown = this.kind(j) === T.MarkdownString;
    const trim = markdown ? 2 : 1;
    const r = this.range(j);
    return {
      label: { raw: this.raw(j, trim), type: markdown ? "markdown" : "text" },
      range: { start: r.start + trim, end: Math.max(r.start + trim, r.end - trim) }
    };
  }
  /** `ID ('(' label ')' [ '[' label ']' ])? | STR | MD`; `brackets` allows `[ … ]`. */
  name(brackets) {
    this.tested(NAMES);
    const k = this.kind();
    if (k === T.Identifier) {
      const j = this.i++;
      const range = this.range(j);
      const id = this.raw(j);
      this.tested(brackets ? P_OPEN_LABEL : P_OPEN_PAREN);
      const open = this.kind();
      if (open === T.LParen || brackets && open === T.LBracket) {
        this.i++;
        const read = this.nodeLabel(open === T.LParen ? T.RParen : T.RBracket);
        this.expect(open === T.LParen ? T.RParen : T.RBracket);
        return {
          id,
          label: read.label,
          range,
          written: range,
          generated: false,
          labelRange: read.range,
          shape: open === T.LParen ? "ellipse" : "rect"
        };
      }
      return { id, label: { raw: id, type: "text" }, range, written: range, generated: false };
    }
    if (k === T.PlainString || k === T.MarkdownString) {
      const written = this.range();
      const { label: label3, range } = this.quotedLabel(this.i++);
      return { id: generatedId(label3.raw), label: label3, range, written, generated: true };
    }
    this.fail(NAMES);
  }
  /**
   * `nodeLabel: STR | MD | LABEL_TEXT+` before `close`. An unquoted label is the text from its
   * first token to its last, blanks between them included.
   */
  nodeLabel(close) {
    this.tested(P_LABEL);
    const k = this.kind();
    if (k === T.PlainString || k === T.MarkdownString) {
      const read = this.quotedLabel(this.i);
      this.i++;
      return read;
    }
    if (LABEL_TEXT[k] !== 1) this.fail([...NAMES, T.Number, close]);
    const first = this.i;
    while (LABEL_TEXT[this.kind()] === 1) {
      this.i++;
      this.tested(P_LABEL);
    }
    const last = this.i - 1;
    return {
      label: { raw: this.rawSpan(first, last), type: "text" },
      range: { start: this.range(first).start, end: this.range(last).end }
    };
  }
  /** `actorItem` / `entityName`: a name, then metadata, a stereotype and classes, in that order. */
  item(entity) {
    const start = this.range().start;
    const name = this.name(entity);
    const read = { ...name, classes: [], explicit: false, span: { start, end: 0 } };
    if (!entity) delete read.shape;
    this.tested(P_METADATA);
    if (this.kind() === T.MetadataStart) read.metadata = this.metadata();
    this.tested(P_STEREOTYPE);
    if (this.kind() === T.StereotypeStart) read.stereotype = this.stereotype();
    this.tested(P_CLASSES);
    if (this.kind() === T.ClassSeparator) read.classes = this.classSuffix();
    read.explicit = read.shape !== void 0 || read.metadata !== void 0 || read.stereotype !== void 0;
    read.span.end = this.end();
    return read;
  }
  /**
   * `'@{' NEWLINE* ( property ( separator property )* ','? NEWLINE* )? '}'`. An error inside
   * stops with {@link STOP_IN_METADATA}, so recovery skips through the `}`.
   */
  metadata() {
    try {
      return this.metadataBody();
    } catch (error) {
      if (error === STOP) throw STOP_IN_METADATA;
      throw error;
    }
  }
  metadataBody() {
    this.i++;
    const properties = [];
    this.tested(P_PROPERTY_START);
    this.skipNewlines();
    this.tested(P_PROPERTY_START);
    if (PROPERTY_KEY_SET[this.kind()] === 1) {
      properties.push(this.property());
      while (this.separatorAhead()) {
        this.separator();
        properties.push(this.property());
      }
      this.tested(P_AFTER_PROPERTY);
      if (this.kind() === T.Comma) this.i++;
      this.skipNewlines();
    }
    this.expect(T.RBrace, this.kind() === T.Comma ? "a `,` separates two properties" : void 0);
    return { properties };
  }
  /**
   * Whether a separator and another property follow, as v12's parser decided it with three
   * tokens: `,` and a key, `,` and line breaks and a key, a line break and a key or `,`, …;
   * `,` and two line breaks, or three line breaks, count as a separator although `}` may follow.
   */
  separatorAhead() {
    this.tested(P_AFTER_PROPERTY);
    this.tested(P_PROPERTY_START, this.i + 1);
    this.tested(P_PROPERTY_START, this.i + 2);
    const k1 = this.kind();
    const k2 = this.kind(this.i + 1);
    const k3 = this.kind(this.i + 2);
    if (k1 === T.Comma) {
      if (AFTER_COMMA[k2] === 1) return true;
      return k2 === Kind.Newline && (k3 === Kind.Newline || AFTER_COMMA[k3] === 1);
    }
    if (k1 === Kind.Newline) {
      if (AFTER_NEWLINE[k2] === 1) return true;
      return k2 === Kind.Newline && (k3 === Kind.Newline || AFTER_NEWLINE[k3] === 1);
    }
    return false;
  }
  /** `',' NEWLINE* | NEWLINE+ ','? NEWLINE*` */
  separator() {
    if (this.kind() === T.Comma) {
      this.i++;
      this.skipNewlines();
      return;
    }
    this.skipNewlines();
    if (this.kind() === T.Comma) this.i++;
    this.skipNewlines();
  }
  /** `(ID | STR) ':' (ID | STR | 'true' | 'false')` */
  property() {
    const keyAt = this.expectOne(PROPERTY_KEY_SET, PROPERTY_KEYS);
    this.expect(T.Colon);
    const valueAt = this.expectOne(
      PROPERTY_VALUE_SET,
      PROPERTY_VALUES,
      this.kind() === T.LabelSymbol || this.kind() === T.CssIdentifier ? "a value is a word of letters, digits and `_`, `true`, `false`, or a text in quotes" : void 0
    );
    const quoted = (j) => this.kind(j) === T.PlainString;
    const vk = this.kind(valueAt);
    let value = this.raw(valueAt, quoted(valueAt) ? 1 : 0);
    if (vk === T.True || vk === T.False) value = vk === T.True;
    const r = this.range(keyAt);
    const range = quoted(keyAt) ? { start: r.start + 1, end: r.end - 1 } : r;
    return { key: this.raw(keyAt, quoted(keyAt) ? 1 : 0), value, range };
  }
  /** `'<<' STEREOTYPE_TEXT '>>'`: the text, trimmed. */
  stereotype() {
    this.i++;
    const j = this.expect(
      T.StereotypeText,
      this.kind() === T.StereotypeEnd ? "a stereotype has a text, such as `<<Human>>`" : void 0
    );
    this.expect(T.StereotypeEnd);
    return this.raw(j).trim();
  }
  /** `':::' ID (',' ID)*` */
  classSuffix() {
    this.i++;
    return this.commaList(() => this.raw(this.expect(T.Identifier)));
  }
  // ---- rules: relations ---------------------------------------------------------------
  /** `(ID '@')? arrow entityName` */
  relationTail() {
    const start = this.range().start;
    let edgeId;
    this.tested(P_RELATION);
    if (this.kind() === T.Identifier && this.kind(this.i + 1) === T.At) {
      edgeId = { id: this.raw(this.i), range: this.range() };
      this.i += 2;
    }
    const arrow = this.arrow();
    const target = this.item(true);
    const tail = { arrow, target, range: { start, end: this.end() } };
    if (edgeId) tail.edgeId = edgeId;
    return tail;
  }
  /** v12's `arrow`: the eight operators and the labelled forms. */
  arrow() {
    const j = this.i;
    const k = this.kind();
    const start = this.range().start;
    this.tested(ARROWS);
    let read;
    if (k === T.DependencyArrow) read = this.dependency();
    else if (k === T.Generalization) {
      this.i++;
      read = { type: "generalization", arrowType: "point", minlen: 1 };
    } else if (k === T.ForwardSolid) {
      this.i++;
      read = { type: "association", arrowType: "point", minlen: this.minlen(j) };
    } else if (k === T.ForwardCircle || k === T.ForwardCross) {
      this.i++;
      read = { type: "association", arrowType: CLOSED_BY[k] ?? "circle", minlen: 1 };
    } else if (k === T.MarkerlessSolid) read = this.dashes(j);
    else if (BACKWARD[k] !== void 0) read = this.backward(j, k);
    else this.fail(ARROWS, this.arrowHint());
    return { ...read, range: { start, end: this.end() } };
  }
  /** `'..>' ':' ('include' | 'extend')`, any case: the label is the lower-case word. */
  dependency() {
    this.i++;
    this.expect(T.Colon, "write `..> : include` or `..> : extend`");
    const word = this.expectOne(INCLUDE_EXTEND_SET, INCLUDE_EXTEND);
    const type = this.kind(word) === T.Include ? "include" : "extend";
    return {
      type,
      arrowType: "point",
      label: { raw: type, type: "text" },
      labelRange: this.range(word),
      minlen: 1
    };
  }
  /** `--` (`---`, …), or exactly `--` with a label closed by `-->`, `--`, `--o` or `--x`. */
  dashes(j) {
    this.i++;
    if (this.raw(j) !== "--" || !this.labelAhead(AFTER_DASH_LABEL)) {
      return { type: "association", arrowType: "line", minlen: this.minlen(j) };
    }
    const read = this.nodeLabel(T.ForwardSolid);
    const last = this.expectOne(AFTER_DASH_LABEL_SET, AFTER_DASH_LABEL);
    const arrowType = CLOSED_BY[this.kind(last)] ?? "line";
    const minlen = arrowType === "point" || arrowType === "line" ? this.minlen(last) : 1;
    return { type: "association", arrowType, label: read.label, labelRange: read.range, minlen };
  }
  /** `<--` (`<---`, …), `o--`, `x--`; exactly `<--`, `o--` or `x--` may take a label and `--`. */
  backward(j, k) {
    this.i++;
    const arrowType = BACKWARD[k] ?? "reversedPoint";
    const solid = k === T.BackwardSolid;
    if (solid && this.raw(j) !== "<--" || !this.labelAhead(AFTER_BACK_LABEL)) {
      return { type: "association", arrowType, minlen: solid ? this.minlen(j) : 1 };
    }
    const read = this.nodeLabel(T.MarkerlessSolid);
    const last = this.expect(T.MarkerlessSolid);
    const minlen = solid ? this.minlen(last) : 1;
    return { type: "association", arrowType, label: read.label, labelRange: read.range, minlen };
  }
  arrowHint() {
    const k = this.kind();
    if (k === T.Identifier && this.kind(this.i + 1) !== T.At) {
      return "an id before an arrow is followed by `@`, as `A e1@--> B`";
    }
    if (k === T.Dash) return "an arrow has at least two dashes, as `-->`";
    return void 0;
  }
  /** v12's `solidMinlen`: dashes − 1, at least 1. */
  minlen(j) {
    let dashes = 0;
    const text = this.raw(j);
    for (let p = 0; p < text.length; p++) if (text.charCodeAt(p) === DASH) dashes++;
    return Math.max(1, (dashes || 2) - 1);
  }
  /**
   * v12's `hasLabeledRight`: label tokens from the cursor on, and then one of `close`. The first
   * token after each run of label tokens is found once (R-PARSE-7: v12 scanned again per `--`).
   */
  labelAhead(close) {
    const j = this.i;
    this.tested(P_AFTER_DASHES);
    if (LABEL_PART[this.kind(j)] !== 1) return false;
    return close.includes(this.kind(this.labelRunEnd(j)));
  }
  /** The first token at or after `j` that is not a label part; each run is scanned once. */
  labelRunEnd(j) {
    const memo = this.labelRun ??= new Int32Array(this.t.length + 1).fill(-1);
    let e = j;
    let stop = -1;
    while (LABEL_PART[this.kind(e)] === 1) {
      const known = memo[e] ?? -1;
      if (known >= 0) {
        stop = known;
        break;
      }
      e++;
    }
    if (stop < 0) stop = e;
    for (let p = j; p < e; p++) memo[p] = stop;
    return stop;
  }
};

// diagram-usecase/src/parser/parser.ts
function parseUsecase(src, options = {}) {
  return new UsecaseParser(src, options).parse();
}
var P_RELATION_START = [T.Identifier, ...ARROWS];
var P_METADATA2 = [T.MetadataStart];
var P_CLASSES2 = [T.ClassSeparator];
var STYLE_NAMES = ["a CSS property such as `fill` or `stroke-width`"];
var STYLE_VALUE_NAMES = ["a CSS value such as `red`, `#f96` or `2px`"];
var UsecaseParser = class extends ItemReader {
  builder = new UsecaseBuilder(
    { error: (code, message, range, related) => this.modelError(code, message, range, related) },
    this.opts
  );
  /** Element, boundary and JSON nodes in source order: their ids wait for the model's kinds. */
  mentions = [];
  occurrences = [];
  relationIds = /* @__PURE__ */ new Map();
  notes = 0;
  parse() {
    const { st, src } = this;
    const children = [];
    const header = this.statement(() => this.header());
    if (header) children.push(header);
    this.document(children);
    const built = this.builder.build();
    assignIds(this.mentions, built);
    const model = assembleModel(built, this.pre, st.diagnostics.list);
    recordSymbols(st, this.occurrences, built);
    st.diagnostics.list.sort((x, y) => x.range.start - y.range.start);
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: this.pre.bodyStart, end: src.length },
      children
    };
    return st.result(model, ast, this.full, this.opts, this.probe);
  }
  // ---- rules: document ----------------------------------------------------------------
  /** `'usecase-beta' lineEnd` */
  header() {
    this.expect(T.Usecase);
    const range = this.range(this.i - 1);
    this.st.statement("header", range);
    this.lineEnd([], "a diagram starts with `usecase` (or `usecase-beta`) on a line of its own");
    return { id: "usecase", type: "Header", range };
  }
  /** `( NEWLINE | COMMENT lineEnd | statement )* EOF`, the statements' nodes into `out`. */
  document(out) {
    for (; ; ) {
      this.tested(P_STATEMENT);
      const k = this.kind();
      if (k === Kind.EOF) return;
      if (k === Kind.Newline || k === Kind.Comment) {
        this.i++;
        continue;
      }
      out.push(...this.statement(() => this.dispatch(k)) ?? []);
    }
  }
  /** v12's `statement` choice. */
  dispatch(k) {
    if (k === T.AccTitleLine) return [this.accTitle()];
    if (k === T.AccDescrLine || k === T.AccDescrBlock) return [this.accDescr()];
    if (k === T.Direction) return [this.direction()];
    if (k === T.Actor) return this.actorStatement();
    if (k === T.SystemBoundary) return [this.boundary()];
    if (k === T.Note) return [this.note()];
    if (k === T.JsonDeclarationStart) return [this.json()];
    if (k === T.ClassDef) return [this.classDef()];
    if (k === T.Class) return [this.classStatement()];
    if (k === T.Style) return [this.style()];
    if (NAME_SET[k] === 1) return [this.named(k)];
    this.fail(STARTS);
  }
  /**
   * A statement that starts with a name: `Name@{ … }` or an element and its relation. v12's
   * parser chose with three tokens of lookahead, and reported a choice that fits neither at
   * the name.
   */
  named(k) {
    const s = this.i;
    const k2 = this.kind(s + 1);
    this.tested(P_AFTER_NAME, s + 1);
    if (k2 === T.MetadataStart) {
      this.tested(P_PROPERTY_START, s + 2);
      if (METADATA_THIRD[this.kind(s + 2)] === 1) return this.metadataStatement();
      this.unexpected({ from: s, at: s + 2, want: [...PROPERTY_KEYS, T.RBrace, Kind.Newline] });
      throw STOP;
    }
    if (k === T.Identifier && this.raw(s) === "accDescr" && k2 === T.LBrace) {
      this.st.diagnostics.error(
        USECASE_UNCLOSED_ACC_DESCR,
        "Unclosed accessible description: the `accDescr {` has no closing `}`. Write `accDescr { \u2026 }` or `accDescr: \u2026`.",
        { start: this.range(s).start, end: this.range(s + 1).end },
        { expected: ["`}`"] }
      );
      throw STOP_IN_DESCRIPTION;
    }
    if (k === T.Identifier && PLANTUML.has(this.raw(s).toLowerCase())) {
      const word = this.raw(s);
      this.st.diagnostics.error(
        "UNEXPECTED",
        `Unexpected \`${word}\`: it is PlantUML syntax, which a usecase diagram does not take. Use \`systemBoundary \u2026 end\` for a frame, or quote the name.`,
        this.range(s)
      );
      throw STOP;
    }
    const second = k === T.Identifier ? ENTITY_SECOND_ID : ENTITY_SECOND_QUOTED;
    if (second[k2] !== 1) {
      const suffixes = [T.MetadataStart, T.StereotypeStart, T.ClassSeparator];
      const want = k === T.Identifier ? [T.LParen, T.LBracket, ...suffixes] : suffixes;
      this.unexpected({ from: s, at: s + 1, want: [...want, ...ARROWS, ...LINE_END] });
      throw STOP;
    }
    return this.entityStatement();
  }
  // ---- rules: statements --------------------------------------------------------------
  /** `'actor' actorItem ( (',' actorItem)+ | relationTail )? lineEnd` */
  actorStatement() {
    const start = this.range(this.i++).start;
    const items = this.commaList(() => this.item(false));
    if (items.length === 1) this.tested(P_RELATION_START);
    const tail = items.length === 1 && RELATION_START[this.kind()] === 1 ? this.relationTail() : void 0;
    const range = { start, end: this.end() };
    const listed = items.length > 1 && ARROW_SET[this.kind()] === 1;
    this.lineEnd(
      tail || items.length > 1 ? [T.Comma] : [T.Comma, ...ARROWS],
      listed ? "a list of actors takes no relation; write the relation on its own line" : void 0
    );
    const nodes = items.map((it) => this.declare(it, "actor"));
    const [source] = items;
    const [sourceNode] = nodes;
    if (!tail || !source || !sourceNode) {
      this.st.statement("actor", range);
      return nodes;
    }
    return [
      this.relation({ range, source, sourceNode, tail, sourceDeclares: true, statement: "actor" })
    ];
  }
  /** `entityName relationTail? lineEnd` */
  entityStatement() {
    const source = this.item(true);
    this.tested(P_RELATION_START);
    const tail = RELATION_START[this.kind()] === 1 ? this.relationTail() : void 0;
    const range = { start: source.span.start, end: this.end() };
    this.lineEnd(tail ? [] : ARROWS);
    if (!tail) {
      source.shape ??= "ellipse";
      this.st.statement("usecase", range);
      return this.declare(source, "usecase");
    }
    const sourceNode = source.explicit ? this.declare(source, "usecase") : this.mention(source);
    return this.relation({
      range,
      source,
      sourceNode,
      tail,
      sourceDeclares: false,
      statement: "relation"
    });
  }
  /** A relation's model draft, statement span and AST node. */
  relation(p) {
    const { range, source, tail } = p;
    const target = tail.target;
    const targetNode = target.explicit ? this.declare(target, "usecase") : this.mention(target);
    const end = (it, declaration) => ({
      id: it.id,
      label: it.label,
      range: it.range,
      generated: it.generated,
      declaration,
      classes: it.classes.length > 0
    });
    let id;
    if (tail.edgeId) {
      id = this.bump(`rel:${esc(tail.edgeId.id)}`);
      this.occurrences.push({ id: tail.edgeId.id, range: tail.edgeId.range });
    } else id = this.bump(`rel:${esc(source.id)}->${esc(target.id)}`);
    const draft = {
      astId: id,
      source: end(source, p.sourceDeclares || source.explicit),
      target: end(target, target.explicit),
      range: tail.range,
      type: tail.arrow.type,
      arrowType: tail.arrow.arrowType,
      minlen: tail.arrow.minlen
    };
    if (tail.edgeId) draft.explicitId = tail.edgeId;
    if (tail.arrow.label) draft.label = tail.arrow.label;
    this.builder.addRelationship(draft);
    const node = {
      id,
      type: "Relation",
      range,
      source: source.id,
      target: target.id,
      arrowRange: tail.arrow.range,
      children: [p.sourceNode, targetNode]
    };
    if (tail.edgeId) {
      node.edgeId = tail.edgeId.id;
      node.edgeIdRange = tail.edgeId.range;
    }
    if (tail.arrow.labelRange && tail.arrow.type === "association") {
      node.labelRange = tail.arrow.labelRange;
    }
    this.st.statement(p.statement, range);
    return node;
  }
  /** `id`, then `id@2`, `id@3`, … */
  bump(base) {
    const n = (this.relationIds.get(base) ?? 0) + 1;
    this.relationIds.set(base, n);
    return n === 1 ? base : `${base}@${n}`;
  }
  /** The AST node of an element declaration, and its model draft. */
  declare(it, kind, parent) {
    const draft = {
      id: it.id,
      kind,
      label: it.label,
      range: it.range,
      generated: it.generated,
      classes: it.classes
    };
    if (parent) draft.parent = parent;
    if (kind === "usecase" && it.shape) draft.shape = it.shape;
    if (it.metadata) draft.metadata = it.metadata;
    if (it.stereotype !== void 0) draft.stereotype = it.stereotype;
    this.builder.addElement(draft);
    const node = this.elementNode(it, true);
    this.mentions.push({ node, kind });
    return node;
  }
  /** The AST node of a name that only refers to an element (an end of a relation). */
  mention(it) {
    const node = this.elementNode(it, false);
    this.mentions.push({ node });
    return node;
  }
  elementNode(it, declares) {
    this.occurrences.push({ id: it.id, range: it.written });
    const node = {
      id: "",
      type: "Element",
      range: it.span,
      name: it.id,
      nameRange: it.range,
      kind: "usecase",
      declares
    };
    if (it.labelRange) node.labelRange = it.labelRange;
    return node;
  }
  /**
   * `'systemBoundary' bName metadata? classSuffix? lineEnd content 'end' lineEnd`. A header that
   * fails still opens the block, so its `end` closes it (pitfall 8).
   */
  boundary() {
    const keyword2 = this.range(this.i++);
    const header = this.statement(() => this.boundaryHeader());
    const name = header?.name;
    if (name) {
      this.builder.addBoundary({
        id: name.id,
        label: name.label,
        range: name.range,
        generated: name.generated,
        classes: header.classes
      });
      this.occurrences.push({ id: name.id, range: name.written });
    }
    const span = this.st.beginStatement("boundary", keyword2.start);
    const node = {
      id: "",
      type: "Boundary",
      range: { start: keyword2.start, end: keyword2.end },
      name: name?.id ?? "",
      nameRange: name?.range ?? keyword2,
      children: []
    };
    if (name) this.mentions.push({ node, kind: "boundary" });
    const body = this.boundaryBody(name && { id: name.id, range: name.range }, keyword2);
    node.children = body.members;
    if (body.end) node.endRange = body.end;
    node.range.end = body.end?.end ?? this.lastEnd();
    this.st.endStatement(span, node.range.end);
    if (name && header.metadata) this.builder.addMetadata(name.id, name.range, header.metadata);
    return node;
  }
  /** `bName metadata? classSuffix? lineEnd` */
  boundaryHeader() {
    const name = this.name(true);
    this.tested(P_METADATA2);
    const metadata = this.kind() === T.MetadataStart ? this.metadata() : void 0;
    this.tested(P_CLASSES2);
    const classes = this.kind() === T.ClassSeparator ? this.classSuffix() : [];
    const misplaced = this.kind() === T.StereotypeStart || this.kind() === T.MetadataStart && classes.length > 0;
    this.lineEnd(
      metadata ? [T.ClassSeparator] : [T.MetadataStart, T.ClassSeparator],
      misplaced ? "a `systemBoundary` takes `@{ \u2026 }` and then `:::`, and no stereotype" : void 0
    );
    return metadata ? { name, metadata, classes } : { name, classes };
  }
  /**
   * The body of a boundary, through its `end` (or to the end of the text): its members, and the
   * `end`. v12 has no nested boundaries: one inside is an error, read as a block (no recursion,
   * so any depth is fine), and its `end` is its own; its members belong to no boundary.
   */
  boundaryBody(parent, keyword2) {
    const members = [];
    const open = [keyword2];
    for (; ; ) {
      this.tested(P_IN_BOUNDARY);
      const k = this.kind();
      if (k === Kind.Newline || k === Kind.Comment) {
        this.i++;
        continue;
      }
      if (k === Kind.EOF) {
        this.unclosedBoundary(keyword2);
        return { members };
      }
      if (k === T.End) {
        const end = this.range(this.i++);
        open.pop();
        this.statement(() => this.lineEnd());
        if (open.length === 0) return { members, end };
        continue;
      }
      if (k === T.SystemBoundary) open.push(this.range());
      const inner = open.length > 1 ? void 0 : parent;
      members.push(...this.statement(() => this.boundaryLine(k, inner)) ?? []);
    }
  }
  /** `'actor' actorItem (',' actorItem)* lineEnd | entityName lineEnd` inside a boundary. */
  boundaryLine(k, parent) {
    const outside = "a relation goes outside the `systemBoundary`";
    if (k === T.Actor) {
      const start = this.range(this.i++).start;
      const items = this.commaList(() => this.item(false));
      const range = { start, end: this.end() };
      this.lineEnd([T.Comma], ARROW_SET[this.kind()] === 1 ? outside : void 0);
      this.st.statement("actor", range);
      return items.map((it) => this.declare(it, "actor", parent));
    }
    if (NAME_SET[k] === 1) {
      const it = this.item(true);
      this.lineEnd([], RELATION_START[this.kind()] === 1 ? outside : void 0);
      it.shape ??= "ellipse";
      this.st.statement("usecase", it.span);
      return [this.declare(it, "usecase", parent)];
    }
    let hint;
    if (k === T.SystemBoundary) hint = "a `systemBoundary` cannot hold another one";
    else if (KEYWORD_LINE[k] === 1) hint = "a `systemBoundary` holds only actors and use cases";
    this.fail(IN_BOUNDARY, hint);
  }
  /** The end of the last token read that is not a line break. */
  lastEnd() {
    let j = this.i - 1;
    while (j > 0 && this.kind(j) === Kind.Newline) j--;
    return this.range(j).end;
  }
  /** A boundary that reaches the end of the text: the error is there, the opener related. */
  unclosedBoundary(keyword2) {
    this.st.diagnostics.error(
      USECASE_UNCLOSED_BOUNDARY,
      "Unclosed `systemBoundary`: the `systemBoundary` has no `end`. Add a line with `end` after its elements.",
      this.range(),
      { expected: ["`end`"], related: [{ message: "the `systemBoundary`", range: keyword2 }] }
    );
  }
  /** `(ID | STR | MD) metadata lineEnd` */
  metadataStatement() {
    const j = this.i++;
    let target = { id: this.raw(j), range: this.range(j) };
    if (this.kind(j) !== T.Identifier) {
      const q = this.quotedLabel(j);
      target = { id: generatedId(q.label.raw), range: q.range };
    }
    const written = this.range(j);
    const metadata = this.metadata();
    const range = { start: this.range(j).start, end: this.end() };
    this.lineEnd();
    this.builder.addMetadata(target.id, target.range, metadata);
    this.occurrences.push({ id: target.id, range: written });
    return this.simple("Metadata", range, [target.id]);
  }
  /** `'note' 'for' ID label lineEnd` */
  note() {
    const start = this.range(this.i++).start;
    this.expect(T.For, 'write `note for Id "text"`');
    const t = this.expect(T.Identifier);
    const read = this.nodeLabel(Kind.Newline);
    const range = { start, end: this.end() };
    this.lineEnd();
    const target = this.raw(t);
    const id = `note:${++this.notes}`;
    this.builder.addNote(id, target, this.range(t), read.label);
    this.occurrences.push({ id: target, range: this.range(t) });
    this.st.statement("note", range);
    return { id, type: "Note", range, target, targetRange: this.range(t) };
  }
  /** `JSON_DECLARATION_START JSON_OBJECT classSuffix? lineEnd` */
  json() {
    const decl = this.i++;
    const image = this.raw(decl);
    const m = /^json[\t ]+(\w+)/.exec(image);
    const id = m?.[1] ?? "";
    const from = this.range(decl).start + (m ? m[0].length - id.length : 0);
    const nameRange = { start: from, end: from + id.length };
    const body = this.expect(T.JsonObjectLiteral);
    this.tested(P_CLASSES2);
    const classes = this.kind() === T.ClassSeparator ? this.classSuffix() : [];
    const range = { start: this.range(decl).start, end: this.end() };
    this.lineEnd();
    const bodyRange = this.range(body);
    const parsed = parseOrderedJson(this.raw(body));
    if ("offset" in parsed) {
      const at = this.input.start((this.ats[body] ?? 0) + parsed.offset);
      this.st.diagnostics.error(
        USECASE_INVALID_JSON,
        `Invalid JSON in \`json ${id}\`: expected ${parsed.expected}.`,
        { start: at, end: Math.min(at + 1, bodyRange.end) },
        { expected: [parsed.expected] }
      );
    } else {
      this.builder.addJson({
        id,
        range: nameRange,
        value: parsed.value,
        propertyOrder: parsed.propertyOrder,
        classes
      });
    }
    this.occurrences.push({ id, range: nameRange });
    const node = { id: "", type: "Json", range, name: id, nameRange, bodyRange };
    this.mentions.push({ node, kind: "json" });
    this.st.statement("json", range);
    return node;
  }
  /** `'direction' (TD | TB | BT | LR | RL) lineEnd` */
  direction() {
    const start = this.range(this.i++).start;
    const j = this.expectOne(DIRECTION_SET, DIRECTIONS, "a direction is upper case");
    const range = { start, end: this.end() };
    this.lineEnd();
    this.builder.setDirection(this.raw(j));
    return this.simple("Direction", range, []);
  }
  /** `'classDef' ID (',' ID)* styles lineEnd` */
  classDef() {
    const start = this.range(this.i++).start;
    const ids = this.commaList(() => this.raw(this.expect(T.Identifier)));
    const styles = this.commaList(() => this.styleValue());
    const range = { start, end: this.end() };
    this.lineEnd([T.Comma]);
    this.builder.addClassDef(ids, styles);
    return {
      ...this.simple("ClassDef", range, []),
      styleSource: { classes: ids, declarations: styles }
    };
  }
  /** `'class' ID (',' ID)* ID (',' ID)* lineEnd`: the targets, then the class names. */
  classStatement() {
    const start = this.range(this.i++).start;
    const id = () => ({ id: this.raw(this.expect(T.Identifier)), range: this.range(this.i - 1) });
    const targets = this.commaList(id);
    const classes = this.commaList(id).map((c) => c.id);
    const range = { start, end: this.end() };
    this.lineEnd([T.Comma]);
    this.builder.addClassAssignment(targets, classes);
    this.occurrences.push(...targets);
    const refs = targets.map((t) => t.id);
    return { ...this.simple("Class", range, refs), styleSource: { targets: refs, classes } };
  }
  /** `'style' ID styles lineEnd` */
  style() {
    const start = this.range(this.i++).start;
    const t = this.expect(T.Identifier);
    const styles = this.commaList(() => this.styleValue());
    const range = { start, end: this.end() };
    this.lineEnd([T.Comma]);
    const target = { id: this.raw(t), range: this.range(t) };
    this.builder.addStyle(target.id, target.range, styles);
    this.occurrences.push(target);
    const refs = [target.id];
    return {
      ...this.simple("Style", range, refs),
      styleSource: { targets: refs, declarations: styles }
    };
  }
  /** `(WORD | CSS_IDENTIFIER | '--' WORD) ':' styleComponent+`, as written (`\,` read as `,`). */
  styleValue() {
    const first = this.i;
    const hint = "write a style as `fill:#f9f`";
    if (this.kind() === T.MarkerlessSolid) {
      this.i++;
      this.expectOne(WORD_SET, WORD_KINDS, hint, STYLE_NAMES);
    } else this.expectOne(STYLE_PROPERTY_SET, STYLE_PROPERTY, hint, STYLE_NAMES);
    this.expect(T.Colon, hint);
    if (STYLE_PART[this.kind()] !== 1) this.fail([], hint, STYLE_VALUE_NAMES);
    while (STYLE_PART[this.kind()] === 1) this.i++;
    return this.rawSpan(first, this.i - 1).replaceAll("\\,", ",");
  }
  /** `ACC_TITLE_LINE lineEnd`: the text after `:`, trimmed. */
  accTitle() {
    const j = this.i++;
    const image = this.raw(j);
    const range = this.range(j);
    this.lineEnd();
    this.builder.setAccTitle(image.slice(image.indexOf(":") + 1).trim());
    return this.simple("AccTitle", range, []);
  }
  /**
   * `(ACC_DESCR_LINE | ACC_DESCR_BLOCK) lineEnd`: the text after `:` or between the braces,
   * trimmed, then commonDb's `setAccDescription` (a line break and the blanks after it as one
   * line break).
   */
  accDescr() {
    const j = this.i++;
    const image = this.raw(j);
    const range = this.range(j);
    this.lineEnd();
    const text = this.kind(j) === T.AccDescrLine ? image.slice(image.indexOf(":") + 1) : image.slice(image.indexOf("{") + 1, image.lastIndexOf("}"));
    this.builder.setAccDescription(text.trim().replace(/\n\s+/g, "\n"));
    return this.simple("AccDescr", range, []);
  }
  /** A statement with no children: its span (named after its type) and its node. */
  simple(type, range, refs) {
    const kind = type.charAt(0).toLowerCase() + type.slice(1);
    this.st.statement(kind, range);
    return { id: this.st.ids.statement(kind), type, range, refs };
  }
};

// diagram-usecase/src/parser/detect.ts
var DETECT = /^\s*usecase(?:-beta)?(?:\s|$)/;
function detectUsecase(text) {
  return DETECT.test(text);
}

// diagram-usecase/src/render/metrics.ts
var DRAW = Object.freeze({
  /** Outline widths (`styles.ts`): actors and use cases 2px, boundaries 1px. */
  shapeStroke: 2,
  boundaryStroke: 1,
  /** v12's generic `note` shape: roughjs at roughness 0 and its 1.3 stroke (`note.ts`). */
  noteStroke: 1.3,
  /** JSON cells: no width in v12's CSS, so 1. */
  jsonStroke: 1,
  /** Include, extend and note lines: `stroke-dasharray: 3` (`styles.ts`). */
  dash: 3,
  /** The icon actor's frame and glyph (`usecaseActorIcon.ts`): square, glyph, centre, corner. */
  iconFrame: 52,
  iconSize: 42,
  iconCentreY: -2,
  iconRadius: 4,
  /** A business use case's mark sits this far inside its oval and off the label block. */
  businessInset: 2,
  /** A business use case's mark: no width in v12's CSS, so 1 (an actor's takes its glyph's). */
  businessStroke: 1
});
var MARKER = Object.freeze({
  pointLength: 8,
  pointWidth: 8,
  circleSize: 11,
  circleGap: 1.1,
  crossSize: 9,
  crossGap: 2,
  crossStroke: 2,
  extensionLength: 17,
  extensionWidth: 12,
  extensionStroke: 1
});

// diagram-usecase/src/render/accessible-names.ts
var FONT = { family: "sans-serif", size: 16, weight: 400 };
function speaker(ctx) {
  return (text, type) => {
    const source = usecaseLabelSource(text, type, ctx.config);
    const { lines } = layoutLabel(source.text, FONT, Infinity, ctx.measurer, source);
    return lines.map((runs) => {
      const line = runs.map((r) => r.text).join("");
      return type === "markdown" ? line.replace(/\s+/g, " ").trim() : line;
    }).join("\n");
  };
}
function actorName(speak, v) {
  const a = v.actor;
  const variant = a.type !== "normal" ? `${a.type} ` : "";
  const business = a.business ? "business " : "";
  const stereotype2 = a.stereotype !== void 0 ? `, stereotype ${a.stereotype}` : "";
  return `${business}${variant}actor ${speak(a.label, a.labelType)}${stereotype2}`;
}
function useCaseName(speak, v) {
  const u = v.useCase;
  const stereotype2 = u.stereotype !== void 0 ? `, stereotype ${u.stereotype}` : "";
  return `${u.business ? "business " : ""}use case ${speak(u.label, u.labelType)}${stereotype2}`;
}
function noteName(speak, v, target) {
  return `Note for ${target}: ${speak(v.note.label, v.note.labelType)}`;
}
function jsonName(v) {
  const rows = v.table.rows.map((r) => `${r.accessibleKey}: ${r.value}`).join("; ");
  return rows ? `${v.table.id}: ${rows}` : v.table.id;
}
function boundaryName(speak, v) {
  const b = v.boundary;
  return `${b.type} system boundary ${speak(b.label, b.labelType)}`;
}
function relationName(speak, v, source, target) {
  const r = v.relationship;
  const relation = r.type === "association" && r.label && v.label ? `association ${speak(r.label, r.labelType ?? "text")}` : r.type;
  return `${relation} from ${source} to ${target}`;
}

// diagram-usecase/src/render/paint.ts
function paints(model, p, ctx) {
  const { theme: theme2 } = ctx;
  const c = (name) => theme2.color(name);
  const text = model.actors.length + model.useCases.length > 0 ? c("primaryTextColor") : void 0;
  const labelled = p.edges.some((e) => e.kind === "relation" && e.label && e.label.width > 0);
  const json = model.jsonTables.length > 0;
  const generalization = model.relationships.some((r) => r.type === "generalization");
  return {
    font: theme2.font(),
    fontSize: theme2.length("fontSize"),
    family: theme2.value("fontFamily"),
    rotate: p.config.colorScheme === "rotate",
    slotOf: paletteSlots(theme2, "slot"),
    ...model.actors.length > 0 && {
      actor: { fill: c("usecaseActorBkg"), stroke: c("usecaseActorBorder"), text }
    },
    ...model.useCases.length > 0 && {
      usecase: { fill: c("usecaseBkg"), stroke: c("usecaseBorder"), text }
    },
    ...model.boundaries.length > 0 && {
      boundary: {
        fill: c("usecaseBoundaryBkg"),
        stroke: c("usecaseBoundaryBorder"),
        title: c("titleColor")
      }
    },
    ...model.notes.length > 0 && {
      note: { fill: c("noteBkgColor"), stroke: c("noteBorderColor"), text: c("noteTextColor") }
    },
    ...json && {
      json: { fill: c("mainBkg"), stroke: c("nodeBorder"), text: c("primaryTextColor") }
    },
    ...p.edges.length > 0 && {
      edges: {
        line: c("lineColor"),
        include: model.relationships.some((r) => r.type === "include") ? c("usecaseIncludeLine") : c("lineColor"),
        extend: model.relationships.some((r) => r.type === "extend") ? c("usecaseExtendLine") : c("lineColor"),
        width: theme2.length("strokeWidth"),
        ...generalization && { hollow: c("mainBkg") }
      }
    },
    ...labelled && {
      edgeLabel: {
        fill: c("usecaseEdgeLabelBackground"),
        stroke: "none",
        text: c("usecaseEdgeLabelColor")
      }
    },
    ...p.title && { title: c("textColor") }
  };
}
function need(paint, kind) {
  if (paint === void 0) throw new Error(`usecase renderer: no paints for a ${kind}`);
  return paint;
}

// diagram-usecase/src/render/scene.ts
function fontAttrs(root) {
  const cache = /* @__PURE__ */ new Map();
  return (font) => {
    const key = `${font.family}|${font.size}|${font.weight}`;
    let out = cache.get(key);
    if (out) return out;
    const decls = [`font-size:${font.size}px`];
    if (font.family !== root.family) decls.push(`font-family:${font.family}`);
    if (font.weight !== FONT_WEIGHT.normal) decls.push(`font-weight:${font.weight}`);
    const text = checkStyle(decls).text;
    out = {
      "font-size": font.size,
      "font-family": text["font-family"],
      "font-weight": text["font-weight"]
    };
    cache.set(key, out);
    return out;
  };
}

// diagram-usecase/src/render/boundaries.ts
function drawBoundaries(scene) {
  const { w, p } = scene;
  if (p.boundaries.length === 0) return;
  w.open("g", { class: "clusters" });
  p.boundaries.forEach((view, order) => drawBoundary(scene, view, order));
  w.close();
}
function drawBoundary({ w, layout, paint, fontOf, speak }, view, order) {
  const box = layout.groups.get(view.id);
  if (!box) return;
  const b = view.boundary;
  const role = need(paint.boundary, "boundary");
  const slot = paint.slotOf(order);
  w.open("g", {
    class: `cluster usecase-system-boundary usecase-system-boundary-${b.type} default system-boundary system-boundary-${b.type}${cls(b.classes)}`,
    "data-id": b.id,
    "data-ast": b.astId,
    "data-color-id": slot?.id,
    role: "img",
    "aria-label": boundaryName(speak, view)
  });
  const shape = {
    fill: slot?.fill ?? role.fill,
    stroke: slot?.stroke ?? role.stroke,
    "stroke-width": DRAW.boundaryStroke,
    ...view.style.shape
  };
  const x = box.x - box.width / 2;
  const y = box.y - box.height / 2;
  const tab = view.tab;
  const top = tab ? tab.height : 0;
  w.outline("group", "rect", {
    class: "boundary-body label-container",
    "data-id": b.id,
    x,
    y: y + top,
    width: box.width,
    height: box.height - top,
    ...shape
  });
  if (tab) {
    w.outline("group", "rect", {
      class: "boundary-tab system-boundary-package-tab label-container",
      "data-id": b.id,
      x,
      y,
      width: Math.min(box.width, tab.width),
      height: tab.height,
      ...shape
    });
  }
  const at = tab ? { x: x + Math.min(box.width, tab.width) / 2, y: y + tab.height / 2 } : box.title;
  w.open("g", { class: "cluster-label system-boundary-title" });
  w.label(view.label, at.x, at.y, {
    "data-id": b.id,
    fill: role.title,
    ...fontOf(view.font),
    ...view.style.text
  });
  w.close();
  w.close();
}

// diagram-usecase/src/render/markers.ts
function markerTrim(type) {
  switch (type) {
    case "point":
      return MARKER.pointLength - 1;
    case "circle":
      return MARKER.circleGap + MARKER.circleSize / 2;
    case "cross":
      return MARKER.crossGap + MARKER.crossSize / 2;
    case "extension":
      return MARKER.extensionLength;
    case "none":
      return 0;
  }
}
function marker(w, type, end, paint) {
  if (type === "none") return;
  const { x, y, dx, dy } = end;
  const ax = -dy;
  const ay = dx;
  const at = (back2, across) => [
    x - dx * back2 + ax * across,
    y - dy * back2 + ay * across
  ];
  const base = { class: `marker ${type}`, opacity: paint.opacity };
  if (type === "point" || type === "extension") {
    const point = type === "point";
    const len = point ? MARKER.pointLength : MARKER.extensionLength;
    const half2 = (point ? MARKER.pointWidth : MARKER.extensionWidth) / 2;
    const d2 = w.path().moveTo(...at(0, 0)).lineTo(...at(len, half2)).lineTo(...at(len, -half2)).close().done();
    w.leaf(
      "path",
      point ? { ...base, d: d2, fill: paint.line, stroke: "none" } : {
        ...base,
        d: d2,
        fill: paint.hollow ?? paint.line,
        stroke: paint.line,
        "stroke-width": MARKER.extensionStroke,
        "stroke-linejoin": "miter"
      }
    );
    return;
  }
  if (type === "circle") {
    const r = MARKER.circleSize / 2;
    const [cx, cy] = at(MARKER.circleGap + r, 0);
    const d2 = w.path().moveTo(cx - r, cy).arcTo(r, r, 0, false, true, cx + r, cy).arcTo(r, r, 0, false, true, cx - r, cy).close().done();
    w.leaf("path", { ...base, d: d2, fill: paint.line, stroke: "none" });
    return;
  }
  const half = MARKER.crossSize / 2;
  const back = MARKER.crossGap + half;
  const d = w.path().moveTo(...at(back - half, half)).lineTo(...at(back + half, -half)).moveTo(...at(back - half, -half)).lineTo(...at(back + half, half)).done();
  w.leaf("path", {
    ...base,
    d,
    fill: "none",
    stroke: paint.line,
    "stroke-width": MARKER.crossStroke
  });
}

// diagram-usecase/src/render/edges.ts
function drawEdges(scene) {
  const { w, p, paint } = scene;
  if (p.edges.length === 0) return;
  w.open("g", {
    class: "edgePaths",
    fill: "none",
    stroke: need(paint.edges, "edge").line,
    "stroke-width": need(paint.edges, "edge").width
  });
  for (const e of p.edges) drawEdge(scene, e);
  w.close();
}
function edgeClass(e) {
  if (e.kind === "note") return "relationship relationship-note";
  const r = e.relationship;
  const animation = r.animate || r.animation ? ` edge-animation-${r.animation ?? "fast"}` : "";
  return `relationship relationship-${r.type}${cls(r.classes)}${animation}`;
}
function lineColour(scene, r) {
  const edges = need(scene.paint.edges, "edge");
  if (r.type === "include") return edges.include;
  if (r.type === "extend") return edges.extend;
  return void 0;
}
function lineAttrs(scene, e) {
  if (e.kind === "note") return { "aria-hidden": "true" };
  const r = e.relationship;
  const source = scene.spokenOf.get(r.source) ?? r.source;
  const target = scene.spokenOf.get(r.target) ?? r.target;
  return {
    stroke: lineColour(scene, r),
    // v12's `.relationship.edge-animation-*` rounded the caps; other lines keep butt caps.
    "stroke-linecap": r.animate || r.animation ? "round" : void 0,
    role: "img",
    "aria-label": relationName(scene.speak, e, source, target)
  };
}
function drawEdge(scene, e) {
  const { w, layout } = scene;
  const edges = need(scene.paint.edges, "edge");
  const route = layout.edges.get(e.id);
  w.open("g", {
    class: edgeClass(e),
    // v12's ids: the relationship's, `<note id>-edge` for a note's connector.
    "data-id": e.kind === "relation" ? e.relationship.id : noteEdgeId(e.note.id),
    // A note's AST node is drawn by its box; a relationship's by its line.
    "data-ast": e.kind === "relation" ? e.relationship.astId : void 0
  });
  if (route && route.points.length > 1) {
    const ends = e.markers;
    const path = routePath(
      w,
      route.points,
      // A curve the engine asks for (grid, D878) wins; else a self-loop keeps its rounded path
      // whatever the curve (D733).
      route.curve ?? (e.source === e.target ? "rounded" : scene.p.curve),
      markerTrim(ends.start),
      markerTrim(ends.end),
      route.radius
    );
    const animated = e.kind === "relation" && animateEdge(w, e.relationship);
    w.outline("edge", "path", {
      d: path.d,
      "stroke-dasharray": e.dotted ? DASH2 : void 0,
      ...lineAttrs(scene, e),
      ...e.style.shape,
      // The moving dashes replace the line's own pattern and an author's, as in v12.
      ...animated && { "stroke-dasharray": ANIMATED_DASH, "stroke-dashoffset": void 0 },
      fill: "none"
    });
    const head = {
      line: inkOf(scene, e),
      hollow: edges.hollow,
      opacity: e.style.shape.opacity
    };
    marker(w, ends.start, { x: path.sx, y: path.sy, dx: path.sdx, dy: path.sdy }, head);
    marker(w, ends.end, { x: path.ex, y: path.ey, dx: path.edx, dy: path.edy }, head);
  }
  w.close();
}
function inkOf(scene, e) {
  return e.style.shape.stroke ?? (e.kind === "relation" ? lineColour(scene, e.relationship) : void 0) ?? need(scene.paint.edges, "edge").line;
}
var DASH2 = String(DRAW.dash);
function drawEdgeLabels(scene) {
  const { w, p, paint } = scene;
  if (!paint.edgeLabel) return;
  w.open("g", { class: "edgeLabels" });
  for (const e of p.edges) if (e.kind === "relation") drawEdgeLabel(scene, e);
  w.close();
}
function drawEdgeLabel(scene, e) {
  const { w, layout, paint, fontOf, ctx } = scene;
  const at = layout.edges.get(e.id)?.label;
  const label3 = e.label;
  if (!at || !label3 || label3.width === 0) return;
  const bg = need(paint.edgeLabel, "edge label");
  const r = e.relationship;
  edgeLabel(w, label3, at, r.id, {
    fill: bg.fill,
    stroke: inkOf(scene, e),
    text: {
      class: "relationship-label",
      "data-id": r.id,
      fill: bg.text,
      ...fontOf(e.font),
      ...e.style.text
    },
    patch: (ctx.units ?? pxProfile).builder.labelPatch
  });
}

// diagram-usecase/src/render/assets.ts
var ICON_NOT_RENDERED = "ICON_NOT_RENDERED";
function drawIconActor({ w, ctx }, name, shape, paint) {
  const half = DRAW.iconFrame / 2;
  w.outline("node", "rect", {
    class: "usecase-actor-icon-frame",
    x: -half,
    y: DRAW.iconCentreY - half,
    width: DRAW.iconFrame,
    height: DRAW.iconFrame,
    rx: DRAW.iconRadius,
    ry: DRAW.iconRadius,
    ...shape
  });
  const found = ctx.icon?.(name, DRAW.iconSize, {
    paint,
    pending: true,
    fallbackPrefix: ICON_PACK
  });
  if (found === "pending") return false;
  if (!found) return found === void 0;
  const size = DRAW.iconSize;
  w.open("g", {
    class: "usecase-actor-icon-symbol",
    "aria-hidden": "true",
    transform: translate(-size / 2, DRAW.iconCentreY - size / 2)
  });
  writeFragment(w, found);
  w.close();
  return false;
}
function iconsNotRendered(scene, names) {
  if (names.length === 0) return;
  const { ctx } = scene;
  const listed = names.map((n) => JSON.stringify(n)).join(", ");
  const warning = {
    code: ICON_NOT_RENDERED,
    message: ctx.icon ? `Icons not rendered: ${listed}. No icons extension has a glyph for these usecase icon actors, which draw their frame alone.` : "Icons are not rendered without an icons extension: usecase icon actors draw their frame alone."
  };
  if (ctx.inline) ctx.inline.warn(warning);
  else ctx.warn(warning);
}

// diagram-usecase/src/render/glyphs.ts
var STICK_FIGURE = [
  ["M", 0, -12],
  ["C", 6.627, -12, 12, -17.373, 12, -24],
  ["C", 12, -30.627, 6.627, -36, 0, -36],
  ["C", -6.627, -36, -12, -30.627, -12, -24],
  ["C", -12, -17.373, -6.627, -12, 0, -12],
  ["Z"],
  ["M", 0, -12],
  ["L", 0, 8],
  ["M", -17, -5],
  ["L", 17, -5],
  ["M", 0, 8],
  ["L", -15, 28],
  ["M", 0, 8],
  ["L", 15, 28]
];
var HOLLOW_BODY = [
  ["M", -22, -10],
  ["L", 22, -10],
  ["L", 22, 0],
  ["L", 6, 0],
  ["L", 22, 17],
  ["L", 13, 28],
  ["L", 0, 13],
  ["L", -13, 28],
  ["L", -22, 17],
  ["L", -6, 0],
  ["L", -22, 0],
  ["Z"]
];
var HOLLOW_HEAD = Object.freeze({ cy: -23, r: 9 });
var AWESOME_SILHOUETTE = [
  ["M", 0, -34],
  ["C", 7.18, -34, 13, -28.18, 13, -21],
  ["C", 13, -13.82, 7.18, -8, 0, -8],
  ["C", -7.18, -8, -13, -13.82, -13, -21],
  ["C", -13, -28.18, -7.18, -34, 0, -34],
  ["Z"],
  ["M", -24, 25],
  ["C", -24, 7, -14, -3, 0, -3],
  ["C", 14, -3, 24, 7, 24, 25],
  ["C", 24, 28, 21, 30, 18, 30],
  ["L", -18, 30],
  ["C", -21, 30, -24, 28, -24, 25],
  ["Z"]
];
function glyphPath(b, glyph) {
  for (const [op, ...n] of glyph) {
    if (op === "M") b.moveTo(n[0], n[1]);
    else if (op === "L") b.lineTo(n[0], n[1]);
    else if (op === "C") b.curveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
    else b.close();
  }
  return b.done();
}
var ANGLE = Math.PI / 3;
var OFFSET = 0.6;
function chord(cy, r) {
  const off = r * OFFSET;
  const half = r * Math.sqrt(1 - OFFSET ** 2);
  const dx = Math.cos(ANGLE);
  const dy = -Math.sin(ANGLE);
  const cx = off * -dy;
  const my = cy + off * dx;
  return [cx - half * dx, my - half * dy, cx + half * dx, my + half * dy];
}
var BUSINESS_MARK = {
  normal: chord(-24, 12),
  hollow: chord(HOLLOW_HEAD.cy, HOLLOW_HEAD.r),
  awesome: chord(-21, 13),
  icon: [12, -8, 26, -26]
};
var GLYPH_CLASS = {
  normal: "usecase-actor-shape usecase-actor-normal",
  hollow: "usecase-actor-hollow",
  awesome: "usecase-actor-awesome",
  icon: "usecase-actor-icon"
};

// diagram-usecase/src/render/nodes.ts
function drawNodes(scene) {
  const { w, p } = scene;
  if (p.nodes.size === 0) return;
  w.open("g", { class: "nodes" });
  let counted = 0;
  const missed = [];
  for (const view of p.nodes.values()) {
    switch (view.kind) {
      case "actor":
        if (drawActor(scene, view, scene.paint.slotOf(counted++))) missed.push(view.actor.icon);
        break;
      case "usecase":
        drawUseCase(scene, view, scene.paint.slotOf(counted++));
        break;
      case "note":
        drawNote(scene, view);
        break;
      case "json":
        drawJson(scene, view);
        break;
    }
  }
  w.close();
  iconsNotRendered(scene, missed);
}
function shapeOf(scene, role, slot, style) {
  const tint = scene.paint.rotate ? slot : void 0;
  return {
    fill: tint?.fill ?? role.fill,
    stroke: tint?.stroke ?? role.stroke,
    "stroke-width": DRAW.shapeStroke,
    ...style
  };
}
function textAttrs(scene, view, className, id, ink) {
  return {
    class: className,
    "data-id": id,
    fill: ink,
    ...scene.fontOf(view.font),
    ...view.style.text
  };
}
function openNode(scene, g) {
  const box = scene.layout.nodes.get(g.layoutId);
  if (!box) return void 0;
  scene.w.open("g", {
    class: g.classes,
    "data-id": g.id,
    "data-ast": g.ast,
    "data-color-id": g.slot?.id,
    role: "img",
    "aria-label": g.name,
    transform: translate(box.x, box.y)
  });
  return box;
}
var actorClasses = (a) => `node default usecase-actor usecase-actor-${a.type}${a.business ? " usecase-business" : ""}${cls(a.classes)}`;
function drawActor(scene, view, slot) {
  const { w, paint } = scene;
  const a = view.actor;
  const box = openNode(scene, {
    layoutId: view.id,
    classes: actorClasses(a),
    id: a.id,
    ast: a.astId,
    name: actorName(scene.speak, view),
    slot
  });
  if (!box) return false;
  const role = need(paint.actor, "actor");
  const shape = shapeOf(scene, role, slot, view.style.shape);
  const top = -box.height / 2;
  w.open("g", {
    class: `usecase-actor-glyph ${GLYPH_CLASS[a.type]}`,
    "data-id": a.id,
    transform: translate(0, top + view.glyphTop + PX.actor.glyphHeight / 2)
  });
  const missed = drawGlyph(scene, a, shape, role.text);
  if (a.business) {
    const [x1, y1, x2, y2] = BUSINESS_MARK[a.type];
    w.leaf("path", {
      class: "usecase-business-marker usecase-actor-business-marker",
      d: w.path().moveTo(x1, y1).lineTo(x2, y2).done(),
      fill: "none",
      stroke: shape.stroke,
      "stroke-width": shape["stroke-width"]
    });
  }
  w.close();
  const ink = role.text;
  if (view.stereotype)
    label2(
      scene,
      view.stereotype,
      top + view.stereotypeTop,
      textAttrs(scene, view, "usecase-stereotype", a.id, ink)
    );
  label2(
    scene,
    view.label,
    top + view.labelTop,
    textAttrs(scene, view, "actor-label usecase-actor-label", a.id, ink)
  );
  w.close();
  return missed;
}
function label2(scene, box, top, attrs) {
  scene.w.label(box, 0, top + box.height / 2, attrs);
}
function drawGlyph(scene, a, shape, ink) {
  const { w } = scene;
  switch (a.type) {
    case "normal":
      w.outline("node", "path", {
        class: "usecase-actor-stick",
        d: glyphPath(w.path(), STICK_FIGURE),
        ...shape
      });
      return false;
    case "hollow":
      w.outline("node", "circle", {
        class: "usecase-actor-hollow-head",
        cx: 0,
        cy: HOLLOW_HEAD.cy,
        r: HOLLOW_HEAD.r,
        ...shape,
        fill: "none"
      });
      w.outline("node", "path", {
        class: "usecase-actor-hollow-body",
        d: glyphPath(w.path(), HOLLOW_BODY),
        ...shape,
        fill: "none"
      });
      return false;
    case "awesome":
      w.outline("node", "path", {
        class: "usecase-actor-awesome-silhouette",
        d: glyphPath(w.path(), AWESOME_SILHOUETTE),
        ...shape
      });
      return false;
    case "icon":
      return drawIconActor(scene, a.icon ?? "", shape, ink);
  }
}
var useCaseClasses = (v) => {
  const u = v.useCase;
  return `node default usecase-element usecase-${u.shape}${u.business ? " usecase-business" : ""}${cls(u.classes)}`;
};
function drawUseCase(scene, view, slot) {
  const { w, paint } = scene;
  const u = view.useCase;
  const box = openNode(scene, {
    layoutId: view.id,
    classes: useCaseClasses(view),
    id: u.id,
    ast: u.astId,
    name: useCaseName(scene.speak, view),
    slot
  });
  if (!box) return;
  const role = need(paint.usecase, "use case");
  const shape = shapeOf(scene, role, slot, view.style.shape);
  const business = view.shape === "ellipse" && u.business;
  const rx = box.width / 2;
  const ry = box.height / 2;
  if (view.shape === "ellipse") {
    w.outline("node", "ellipse", {
      class: business ? "basic label-container usecase-business-ellipse" : "basic label-container",
      cx: 0,
      cy: 0,
      rx,
      ry,
      ...shape
    });
  } else {
    w.outline("node", "rect", {
      class: "basic label-container",
      x: -rx,
      y: -ry,
      width: box.width,
      height: box.height,
      ...shape
    });
  }
  if (business) businessMark(scene, view, rx, ry, shape);
  const ink = role.text;
  const top = -view.block.height / 2;
  if (view.stereotype)
    label2(scene, view.stereotype, top, textAttrs(scene, view, "usecase-stereotype", u.id, ink));
  const labelTop = top + (view.stereotype ? view.stereotype.height + view.stereotypeGap : 0);
  label2(scene, view.label, labelTop, textAttrs(scene, view, "usecase-label", u.id, ink));
  w.close();
}
function businessMark(scene, view, rx, ry, shape) {
  const inset = DRAW.businessInset;
  const sx = view.block.width / 2 + inset;
  const ex = rx - inset;
  const onOval = (x) => ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
  scene.w.leaf("path", {
    class: "usecase-business-marker",
    d: scene.w.path().moveTo(sx, onOval(sx)).lineTo(ex, -onOval(ex)).done(),
    fill: "none",
    stroke: shape.stroke,
    // v12 gave the oval's mark no width of its own (1) unless styled; an actor's inherits its glyph's.
    "stroke-width": view.style.shape["stroke-width"] ?? DRAW.businessStroke,
    opacity: shape.opacity
  });
}
function drawNote(scene, view) {
  const { w, paint } = scene;
  const n = view.note;
  const target = scene.spokenOf.get(n.target) ?? n.target;
  const box = openNode(scene, {
    layoutId: view.id,
    classes: "node default usecase-note",
    id: n.id,
    ast: n.astId,
    name: noteName(scene.speak, view, target)
  });
  if (!box) return;
  const note = need(paint.note, "note");
  w.outline("node", "rect", {
    class: "basic label-container outer-path",
    x: -box.width / 2,
    y: -box.height / 2,
    width: box.width,
    height: box.height,
    fill: note.fill,
    stroke: note.stroke,
    "stroke-width": DRAW.noteStroke,
    ...view.style.shape
  });
  w.label(view.label, 0, 0, textAttrs(scene, view, "noteLabel", n.id, note.text));
  w.close();
}
function drawJson(scene, view) {
  const { w, paint } = scene;
  const t = view.table;
  const box = openNode(scene, {
    layoutId: view.id,
    classes: `node default usecase-json-table${cls(t.classes)}`,
    id: t.id,
    ast: t.astId,
    name: jsonName(view)
  });
  if (!box) return;
  const json = need(paint.json, "JSON table");
  const shape = {
    fill: json.fill,
    stroke: json.stroke,
    "stroke-width": DRAW.jsonStroke,
    ...view.style.shape
  };
  const left = -box.width / 2;
  const top = -box.height / 2;
  w.outline("node", "rect", {
    class: "label-container usecase-json-border",
    x: left,
    y: top,
    width: box.width,
    height: box.height,
    ...shape
  });
  const inner = box.width - 2 * view.border;
  const x0 = left + view.border;
  const ink = (c) => textAttrs(scene, view, c, t.id, json.text);
  w.open("g", { class: "usecase-json-table-grid" });
  cell(
    scene,
    "usecase-json-cell usecase-json-title-cell",
    { x: x0, y: top + view.border, width: inner, height: view.titleHeight },
    shape
  );
  w.label(view.title, 0, top + view.border + view.titleHeight / 2, ink("usecase-json-title"));
  for (const row of view.rows) {
    const y = top + row.top;
    const cy = y + row.height / 2;
    w.open("g", { class: "usecase-json-row" });
    cell(
      scene,
      "usecase-json-cell usecase-json-key-cell",
      { x: x0, y, width: view.keyWidth, height: row.height },
      shape
    );
    cell(
      scene,
      "usecase-json-cell usecase-json-value-cell",
      { x: x0 + view.keyWidth, y, width: view.valueWidth, height: row.height },
      shape
    );
    w.label(row.key, x0 + view.keyWidth / 2, cy, ink("usecase-json-key"));
    w.label(row.value, x0 + view.keyWidth + view.valueWidth / 2, cy, ink("usecase-json-value"));
    w.close();
  }
  w.close();
  w.close();
}
function cell(scene, c, box, shape) {
  scene.w.outline("part", "rect", { class: c, ...box, ...shape });
}

// diagram-usecase/src/render/render.ts
function renderUsecase(model, layout, ctx, w) {
  const p = layout.usecase ?? prepareUsecase(model, ctx);
  const paint = paints(model, p, ctx);
  const speak = speaker(ctx);
  const scene = {
    w,
    model,
    layout,
    p,
    ctx,
    paint,
    fontOf: fontAttrs(paint),
    spokenOf: spokenLabels(p, speak),
    speak
  };
  const { width, band } = openRoot(scene);
  drawTitle(scene, width);
  const dx = Math.max(0, (titleWidth(p) - layout.width) / 2);
  const moved = band > 0 || dx > 0;
  if (moved) w.open("g", { transform: translate(dx, band) });
  drawBoundaries(scene);
  drawEdges(scene);
  drawEdgeLabels(scene);
  drawNodes(scene);
  if (moved) w.close();
  w.close();
}
function spokenLabels(p, speak) {
  const out = /* @__PURE__ */ new Map();
  for (const v of p.nodes.values()) {
    if (v.kind === "actor") out.set(v.actor.id, speak(v.actor.label, v.actor.labelType));
    else if (v.kind === "usecase")
      out.set(v.useCase.id, speak(v.useCase.label, v.useCase.labelType));
    else if (v.kind === "json") out.set(v.table.id, v.table.id);
  }
  return out;
}
function openRoot({ w, layout, p, ctx, paint, model }) {
  const padding = p.config.diagramPadding;
  const band = p.title ? p.title.height + padding : 0;
  const width = Math.max(1, Math.ceil(Math.max(layout.width, titleWidth(p))));
  const height = Math.max(1, Math.ceil(layout.height + band));
  const maxWidth = p.config.useMaxWidth;
  openSvgRoot(w, ctx, {
    name: "usecase",
    viewBox: [0, 0, width, height],
    maxWidth,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": paint.font,
      "font-size": paint.fontSize
    }
  });
  return { width, band };
}
var titleWidth = (p) => p.title ? p.title.width + 2 * p.config.diagramPadding : 0;
function drawTitle({ w, p, paint }, width) {
  const title = p.title;
  if (!title) return;
  w.label(title, width / 2, p.config.diagramPadding + title.height / 2, {
    class: "usecaseDiagramTitleText",
    "data-id": "title",
    fill: paint.title
  });
}

// diagram-usecase/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("usecaseActorBkg uab color - usecaseActorBorder uar color - usecaseBkg ucb color - usecaseBorder ucr color - usecaseBoundaryBkg ubb color - usecaseBoundaryBorder ubr color - usecaseIncludeLine uil color - usecaseExtendLine uel color - usecaseEdgeLabelBackground ueb color - usecaseEdgeLabelColor uec color -");

// diagram-usecase/src/theme/table.ts
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      usecaseActorBkg: "slot(bkgColorArray, 5, actorBkg)",
      usecaseActorBorder: "slot(borderColorArray, 5, actorBorder)",
      usecaseBkg: "slot(bkgColorArray, 1, mainBkg)",
      usecaseBorder: "slot(borderColorArray, 1, nodeBorder)",
      usecaseBoundaryBkg: "clusterBkg",
      usecaseBoundaryBorder: "clusterBorder",
      usecaseIncludeLine: "slot(borderColorArray, 10, lineColor)",
      usecaseExtendLine: "slot(borderColorArray, 2, lineColor)",
      // A relationship label's tag (#1350, D713, D715): filled with the shared edgeLabelBackground
      // unless use case sets its own, inked with textColor where it reads there, else black or
      // white.
      usecaseEdgeLabelBackground: "edgeLabelBackground",
      usecaseEdgeLabelColor: "contrast(usecaseEdgeLabelBackground, textColor, contrast(usecaseEdgeLabelBackground, #000000, #ffffff))"
    }
  }
};

// diagram-usecase/src/plugin.ts
var usecase = {
  id: "usecase",
  formats: ["svg", "ascii"],
  layoutKind: "graph",
  configDefaults: usecaseConfigDefaults,
  detector: (text) => detectUsecase(text),
  parse: (text, ctx) => {
    const { maxNodes, maxEdges } = ctx.limits ?? resolveLimits(ctx.config);
    return parseUsecase(text, { preprocessed: ctx.preprocessed, maxNodes, maxEdges });
  },
  labels: pluginLabels,
  icons: usecaseIcons,
  layout: (model, ctx) => layoutUsecase(model, ctx),
  render: (model, layout, ctx, w) => renderUsecase(model, layout, ctx, w),
  theme
};
export {
  usecase as default,
  usecase
};
