import {
  parsePreamble
} from "./chunk-STYQ76WO.mjs";
import {
  v12Text
} from "./chunk-F7AC7CRP.mjs";
import {
  decodePlaceholders
} from "./chunk-XFU5HYIT.mjs";
import {
  finishDocument,
  parseWarnings
} from "./chunk-JDRM4BCB.mjs";
import {
  PX_END,
  erConfigDefaults,
  layoutEr,
  prepareEr,
  typeLabel
} from "./chunk-RSXNDDD6.mjs";
import "./chunk-BERMKGDQ.mjs";
import "./chunk-CPPGG7DI.mjs";
import {
  grownBox
} from "./chunk-5OAFBSC5.mjs";
import {
  routePath
} from "./chunk-AFUJHNO5.mjs";
import "./chunk-UQF5VCPY.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  edgeLabel
} from "./chunk-ZC4EEVUX.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  ID_RESERVED,
  Kind,
  ParseState,
  ProbeCursor,
  STOP2 as STOP,
  TRIVIA,
  TokenCursor,
  TokenWriter,
  cls,
  codePointEnd,
  eofNote,
  eofRelated,
  idEscaper,
  isLineEnd,
  kindSet,
  nodeId,
  openSvgRoot,
  paletteSlots,
  placeTitle,
  syncTo,
  titledViewBox
} from "./chunk-VWTZUDWZ.mjs";
import {
  APOSTROPHE,
  ASCII_MAX,
  BACKSLASH,
  BACKTICK,
  COLON,
  COMMA,
  CR,
  DASH,
  DEFAULT_LIMITS,
  DOT,
  DQUOTE,
  HASH,
  LF,
  LIMIT_CODES,
  PERCENT,
  PIPE,
  RBRACE,
  SEMI,
  checkLimit,
  diagramStart,
  isDigit,
  isLetter,
  isSpace,
  isWord,
  preprocess,
  pxProfile,
  resolveLimits,
  scanWhile,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-er/src/parser/view.ts
function erSourceView(src, from, directives) {
  const v = v12Text(src, from, directives, true);
  const { starts, ends, text } = v;
  const last = text.length - 1;
  return {
    text,
    trivia: trivia(v.holes, directives),
    start: (i) => {
      if (i >= last) return src.length;
      return starts ? starts[i] ?? 0 : v.from + i;
    },
    end: (i) => {
      if (i > last) return src.length;
      if (!ends) return v.from + Math.max(i, 0);
      return i <= 0 ? starts?.[0] ?? 0 : ends[i - 1] ?? 0;
    }
  };
}
function trivia(holes, directives) {
  const out = [];
  let d = 0;
  for (const h of holes) {
    if (h.kind === "drop") continue;
    let at = h.start;
    if (h.kind === "comment") {
      while (d < directives.length && (directives[d]?.start ?? 0) < at) d++;
      for (let r = directives[d]; r && r.start === at && r.end <= h.end; r = directives[++d]) {
        out.push({ start: r.start, end: r.end, kind: "directive" });
        at = r.end;
      }
    }
    if (at < h.end) out.push({ start: at, end: h.end, kind: h.kind });
  }
  return out;
}

// diagram-er/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  AccTitle: F,
  AccTitleValue: F + 1,
  AccDescr: F + 2,
  AccDescrValue: F + 3,
  AccDescrMultilineValue: F + 4,
  DirectionTB: F + 5,
  DirectionBT: F + 6,
  DirectionRL: F + 7,
  DirectionLR: F + 8,
  /** `"…"` without `%`, `\`, CR, LF, VT or BS, and not empty. */
  EntityName: F + 9,
  /** Any other `"…"`, line breaks included. */
  Word: F + 10,
  ErDiagram: F + 11,
  BlockStart: F + 12,
  BlockStop: F + 13,
  Brkt: F + 14,
  Comma: F + 15,
  StyleSeparator: F + 16,
  Colon: F + 17,
  AttributeKey: F + 18,
  AttributeWord: F + 19,
  /** An attribute's `"…"` comment (jison `COMMENT`; not a `%%` comment). */
  AttributeComment: F + 20,
  Sqs: F + 21,
  Sqe: F + 22,
  Style: F + 23,
  ClassDef: F + 24,
  Class: F + 25,
  Subgraph: F + 26,
  /** `end` with the blanks and line breaks after it, as jison's `end\b\s*`. */
  End: F + 27,
  ZeroOrOne: F + 28,
  OneOrMore: F + 29,
  ZeroOrMore: F + 30,
  OnlyOne: F + 31,
  DecimalNum: F + 32,
  /** A `1` that is an entity name, not a cardinality. */
  EntityOne: F + 33,
  Num: F + 34,
  MdParent: F + 35,
  NonIdentifying: F + 36,
  Identifying: F + 37,
  StyleText: F + 38,
  Semi: F + 39,
  UnicodeText: F + 40,
  /** One character jison's `.` rules return as itself (`?`, `*`, `,` in a block, …). */
  Char: F + 41,
  /** jison's `EOF` token: the end of the text, reached in the initial state. Zero-width. */
  Eof: F + 42
};

// diagram-er/src/parser/lexer.ts
var VT = 11;
var BS = 8;
var S = {
  INITIAL: 0,
  block: 1,
  blockBq: 2,
  accTitle: 3,
  accDescr: 4,
  accDescrMultiline: 5,
  style: 6
};
var S_NAMES = /* @__PURE__ */ Object.keys(S);
var SKIP = -1;
var lower = (c) => c >= 65 && c <= 90 ? c + 32 : c;
function lit(word, kind, boundary = isWord(word.charCodeAt(word.length - 1))) {
  const codes = Array.from(word, (ch) => lower(ch.charCodeAt(0)));
  const head = word[0] ?? "";
  return {
    first: head.toLowerCase() + head.toUpperCase(),
    kind,
    match: (lx, i) => {
      const t = lx.text;
      for (let k = 0; k < codes.length; k++) if (lower(t.charCodeAt(i + k)) !== codes[k]) return -1;
      const end = i + codes.length;
      return boundary && isWord(t.charCodeAt(end)) ? -1 : end;
    }
  };
}
function opener(prefix, mark, kind, begin) {
  const word = lit(prefix, kind, false);
  return {
    first: word.first,
    kind,
    begin,
    match: (lx, i) => {
      let j = word.match(lx, i);
      if (j < 0) return -1;
      j = scanWhile(lx.text, j, isSpace);
      return lx.text.charCodeAt(j) === mark ? scanWhile(lx.text, j + 1, isSpace) : -1;
    }
  };
}
var isUnicodeText = (c) => c > 127 || isWord(c) || c === 45 || c === 42 || c === 46;
var isStyleText = (c) => c > 127 || isWord(c) || c === 45 || c === 42;
var isAttrStart = (c) => c >= 192 || isLetter(c) || c === 42 || c === 95 || c === 181;
var ATTR_MARKS = "-_[]().,*";
var isAttrPart = (c) => c >= 192 || isLetter(c) || isDigit(c) || c === 181 || c < 128 && ATTR_MARKS.includes(String.fromCharCode(c));
function run(pred, kind, first = null) {
  return {
    first,
    kind,
    match: (lx, i) => {
      const t = lx.text;
      let j = i;
      while (j < t.length && pred(t.charCodeAt(j))) j++;
      return j > i ? j : -1;
    }
  };
}
var DIGITS = "0123456789";
var DIRECTIONS = ["tb", "bt", "rl", "lr"];
var DIRECTION_KINDS = [T.DirectionTB, T.DirectionBT, T.DirectionRL, T.DirectionLR];
var INITIAL_RULES = [
  opener("accTitle", 58, T.AccTitle, S.accTitle),
  // 0
  opener("accDescr", 58, T.AccDescr, S.accDescr),
  // 2
  opener("accDescr", 123, SKIP, S.accDescrMultiline),
  // 4
  // 7–10 `.*direction\s+TB[^\n]*` …: anything earlier on the line goes into the token.
  ...DIRECTION_KINDS.map(
    (kind, d) => ({ first: null, kind, match: (lx, i) => lx.direction(i, d) })
  ),
  run((c) => c === 32 || c === 9 || c === 13, SKIP, " 	\r"),
  // 11
  run((c) => c === LF, Kind.Newline, "\n"),
  // 12
  { first: '"', kind: T.EntityName, match: (lx, i) => lx.entityName(i) },
  // 13
  { first: '"', kind: T.Word, match: (lx, i) => lx.quoted(i) },
  // 14
  lit("erDiagram", T.ErDiagram),
  // 15
  { ...lit("{", T.BlockStart), begin: S.block },
  // 16
  lit("#", T.Brkt),
  // 17, 18
  lit(",", T.Comma),
  // 19
  lit(":::", T.StyleSeparator),
  // 20
  lit(":", T.Colon),
  // 21
  lit("[", T.Sqs),
  // 33
  lit("]", T.Sqe),
  // 34
  { ...lit("style", T.Style), begin: S.style },
  // 35
  { ...lit("classDef", T.ClassDef), begin: S.style },
  // 41
  lit("class", T.Class),
  // 42
  lit("subgraph", T.Subgraph),
  // 43
  {
    first: "eE",
    kind: T.End,
    match: (lx, i) => END.match(lx, i) < 0 ? -1 : scanWhile(lx.text, i + 3, isSpace)
  },
  // 44
  lit("one or zero", T.ZeroOrOne),
  // 45
  lit("one or more", T.OneOrMore),
  // 46
  lit("one or many", T.OneOrMore),
  // 47
  lit("1+", T.OneOrMore),
  // 48
  lit("|o", T.ZeroOrOne),
  // 49
  lit("zero or one", T.ZeroOrOne),
  // 50
  lit("zero or more", T.ZeroOrMore),
  // 51
  lit("zero or many", T.ZeroOrMore),
  // 52
  lit("0+", T.ZeroOrMore),
  // 53
  lit("}o", T.ZeroOrMore),
  // 54
  lit("many(0)", T.ZeroOrMore),
  // 55
  lit("many(1)", T.OneOrMore),
  // 56
  lit("many", T.ZeroOrMore),
  // 57
  lit("}|", T.OneOrMore),
  // 58
  lit("one", T.OnlyOne),
  // 59
  lit("only one", T.OnlyOne),
  // 60
  { first: DIGITS, kind: T.DecimalNum, match: (lx, i) => lx.decimal(i) },
  // 61
  // 62, 63 `1(?=\s+[A-Za-z_"'])`, `1(?=\s+[0-9])`
  { first: "1", kind: T.OnlyOne, match: (lx, i) => lx.oneBeforeWord(i) ? i + 1 : -1 },
  // 64 `1(?=(--|\.\.|\.-|-\.))`
  { first: "1", kind: T.OnlyOne, match: (lx, i) => lx.oneBeforeLink(i) ? i + 1 : -1 },
  lit("1", T.EntityOne),
  // 65
  run(isDigit, T.Num, DIGITS),
  // 66
  lit("||", T.OnlyOne),
  // 67
  lit("o|", T.ZeroOrOne),
  // 68
  lit("o{", T.ZeroOrMore),
  // 69
  lit("|{", T.OneOrMore),
  // 70
  { first: "uU", kind: T.MdParent, match: (lx, i) => lx.beforeLink(i + 1) ? i + 1 : -1 },
  // 71
  lit("..", T.NonIdentifying),
  // 72
  lit("--", T.Identifying),
  // 73
  lit("to", T.Identifying),
  // 74
  lit("optionally to", T.NonIdentifying),
  // 75
  lit(".-", T.NonIdentifying),
  // 76
  lit("-.", T.NonIdentifying),
  // 77
  run(isUnicodeText, T.UnicodeText),
  // 80
  { first: null, kind: T.Char, match: (lx, i) => isLineEnd(lx.text.charCodeAt(i)) ? -1 : i + 1 }
  // 81
];
var END = lit("end", T.End);
var INITIAL_BY_CHAR = /* @__PURE__ */ (() => {
  const out = [];
  for (let c = 0; c <= 128; c++) {
    const ch = c < 128 ? String.fromCharCode(c) : "";
    out.push(INITIAL_RULES.filter((r) => r.first === null || ch !== "" && r.first.includes(ch)));
  }
  return out;
})();
var Lexer = class {
  constructor(text) {
    this.text = text;
    this.n = text.length;
  }
  out = new TokenWriter(64);
  n;
  stack = [S.INITIAL];
  // `.*direction\s+XX[^\n]*`: for the line part [dirFrom, dirLineEnd), the start and match end
  // of the last valid occurrence per direction (-1: none).
  dirFrom = -1;
  dirLineEnd = -1;
  dirLast = [-1, -1, -1, -1];
  dirEnd = [0, 0, 0, 0];
  // Cached forward searches: valid for queries in [from, at] (at = n when there is none).
  quoteFrom = -1;
  quoteAt = -1;
  tildeFrom = -1;
  tildeAt = -1;
  spaceFrom = -1;
  spaceAt = -1;
  lineFrom = -1;
  lineAt = -1;
  lastTildeLine = -1;
  lastTilde = -1;
  lex() {
    let i = 0;
    while (i < this.n) i = this.step(i);
    this.atEnd(this.state());
  }
  /** {@link lex}, telling `probe` the start condition each step reads its text in. */
  probedLex(probe, view, srcLength) {
    let i = 0;
    while (i < this.n) {
      const mode = S_NAMES[this.state()] ?? "";
      const before = i;
      i = this.step(i);
      probe.lexed(view.start(before), i > before ? view.end(i) : view.start(i), mode);
    }
    probe.lexed(srcLength, srcLength, S_NAMES[this.state()] ?? "");
    this.atEnd(this.state());
  }
  state() {
    return this.stack[this.stack.length - 1] ?? S.INITIAL;
  }
  /** One rule match from `i`: the offset after it. */
  step(i) {
    const t = this.text;
    const state = this.state();
    switch (state) {
      case S.INITIAL:
        i = this.initial(i);
        break;
      case S.block:
        i = this.block(i);
        break;
      case S.blockBq: {
        if (t.charCodeAt(i) === BACKTICK) {
          this.stack.pop();
          i++;
        } else {
          const e = t.indexOf("`", i);
          i = this.emit(T.AttributeWord, i, e === -1 ? this.n : e);
        }
        break;
      }
      case S.accTitle:
      case S.accDescr: {
        this.stack.pop();
        const e = t.indexOf("\n", i);
        i = this.emit(
          state === S.accTitle ? T.AccTitleValue : T.AccDescrValue,
          i,
          e === -1 ? this.n : e
        );
        break;
      }
      case S.accDescrMultiline: {
        if (t.charCodeAt(i) === RBRACE) {
          this.stack.pop();
          i++;
        } else {
          const e = t.indexOf("}", i);
          i = this.emit(T.AccDescrMultilineValue, i, e === -1 ? this.n : e);
        }
        break;
      }
      default:
        i = this.style(i);
    }
    return i;
  }
  /** jison's last match attempt, on the empty rest of the input. */
  atEnd(state) {
    const n = this.n;
    if (state === S.INITIAL) this.emit(T.Eof, n, n);
    else if (state === S.accTitle) this.emit(T.AccTitleValue, n, n);
    else if (state === S.accDescr) this.emit(T.AccDescrValue, n, n);
    else if (state === S.accDescrMultiline) this.emit(T.AccDescrMultilineValue, n, n);
  }
  emit(kind, start, end) {
    if (kind !== SKIP) this.out.push(kind, start, end);
    return end;
  }
  initial(i) {
    const c = this.text.charCodeAt(i);
    const rules = INITIAL_BY_CHAR[c < ASCII_MAX + 1 ? c : 128] ?? [];
    for (const r of rules) {
      const end = r.match(this, i);
      if (end < 0) continue;
      if (r.begin !== void 0) this.stack.push(r.begin);
      return this.emit(r.kind, i, end);
    }
    return i + 1;
  }
  block(i) {
    const t = this.text;
    const c = t.charCodeAt(i);
    if (isSpace(c)) return scanWhile(this.text, i, isSpace);
    const c0 = lower(c);
    if ((c0 === 112 || c0 === 102 || c0 === 117) && lower(t.charCodeAt(i + 1)) === 107 && !isWord(t.charCodeAt(i + 2))) {
      return this.emit(T.AttributeKey, i, i + 2);
    }
    const generic = this.generic(i);
    if (generic >= 0) return this.emit(T.AttributeWord, i, generic);
    if (isAttrStart(c)) {
      let j = i + 1;
      while (j < this.n && isAttrPart(t.charCodeAt(j))) j++;
      return this.emit(T.AttributeWord, i, j);
    }
    if (c === BACKTICK) {
      this.stack.push(S.blockBq);
      return i + 1;
    }
    if (c === DQUOTE) {
      const e = this.quoted(i);
      if (e >= 0) return this.emit(T.AttributeComment, i, e);
    }
    if (c === RBRACE) {
      this.stack.pop();
      return this.emit(T.BlockStop, i, i + 1);
    }
    return this.emit(T.Char, i, i + 1);
  }
  style(i) {
    const t = this.text;
    const c = t.charCodeAt(i);
    if (c === LF) {
      this.stack.pop();
      let j = i + 1;
      while (t.charCodeAt(j) === LF) j++;
      return this.emit(Kind.Newline, i, j);
    }
    if (isSpace(c)) return scanWhile(this.text, i, isSpace);
    if (c === COLON) return this.emit(T.Colon, i, i + 1);
    if (c === COMMA) return this.emit(T.Comma, i, i + 1);
    if (c === HASH) return this.emit(T.Brkt, i, i + 1);
    if (isStyleText(c)) {
      let j = i + 1;
      while (j < this.n && isStyleText(t.charCodeAt(j))) j++;
      return this.emit(T.StyleText, i, j);
    }
    if (c === SEMI) return this.emit(T.Semi, i, i + 1);
    return this.emit(Kind.Error, i, codePointEnd(t, i));
  }
  /** `"[^"%\r\n\v\b\\]+"` at `i`, or -1. */
  entityName(i) {
    const t = this.text;
    let j = i + 1;
    for (; j < this.n; j++) {
      const c = t.charCodeAt(j);
      if (c === DQUOTE || c === PERCENT || c === CR || c === LF || c === VT || c === BS || c === BACKSLASH)
        break;
    }
    return j > i + 1 && t.charCodeAt(j) === DQUOTE ? j + 1 : -1;
  }
  /** `"[^"]*"` at `i`, or -1. */
  quoted(i) {
    if (!(this.quoteFrom <= i + 1 && i + 1 <= this.quoteAt)) {
      this.quoteFrom = i + 1;
      const q = this.text.indexOf('"', i + 1);
      this.quoteAt = q === -1 ? this.n : q;
    }
    return this.quoteAt < this.n ? this.quoteAt + 1 : -1;
  }
  /** `[0-9]+\.[0-9]+` at `i`, or -1. */
  decimal(i) {
    const t = this.text;
    let j = i;
    while (isDigit(t.charCodeAt(j))) j++;
    if (j === i || t.charCodeAt(j) !== DOT || !isDigit(t.charCodeAt(j + 1))) return -1;
    j++;
    while (isDigit(t.charCodeAt(j))) j++;
    return j;
  }
  /** After the `1` at `i`: `\s+[A-Za-z_"']` or `\s+[0-9]`. */
  oneBeforeWord(i) {
    const j = scanWhile(this.text, i + 1, isSpace);
    if (j === i + 1) return false;
    const c = this.text.charCodeAt(j);
    return isWord(c) || c === DQUOTE || c === APOSTROPHE;
  }
  /** After the `1` at `i`: `--`, `..`, `.-` or `-.`. */
  oneBeforeLink(i) {
    const a = this.text.charCodeAt(i + 1);
    const b = this.text.charCodeAt(i + 2);
    return (a === DASH || a === DOT) && (b === DASH || b === DOT);
  }
  /** `[\.\-\|]` at `i` (MD_PARENT's lookahead). */
  beforeLink(i) {
    const c = this.text.charCodeAt(i);
    return c === DOT || c === DASH || c === PIPE;
  }
  /** `.*direction\s+XX[^\n]*` (XX the `d`th of TB, BT, RL, LR) at `i`: its end, or -1. */
  direction(i, d) {
    if (!(this.dirFrom <= i && i < this.dirLineEnd)) this.directions(i);
    return (this.dirLast[d] ?? -1) >= i ? this.dirEnd[d] ?? -1 : -1;
  }
  /** Find the last valid `direction` of each kind from `i` to the end of its line. */
  directions(i) {
    const t = this.text;
    let le = i;
    while (le < this.n && !isLineEnd(t.charCodeAt(le))) le++;
    this.dirFrom = i;
    this.dirLineEnd = le;
    this.dirLast.fill(-1);
    for (let k = i; k + 9 <= le; k++) {
      if (lower(t.charCodeAt(k)) !== 100 || DIRECTION.match(this, k) < 0) continue;
      const w = scanWhile(this.text, k + 9, isSpace);
      if (w === k + 9) continue;
      const pair = String.fromCharCode(lower(t.charCodeAt(w)), lower(t.charCodeAt(w + 1)));
      const dir = DIRECTIONS.indexOf(pair);
      if (dir < 0) continue;
      const lf = t.indexOf("\n", w + 2);
      this.dirLast[dir] = k;
      this.dirEnd[dir] = lf === -1 ? this.n : lf;
    }
  }
  /**
   * `([^\s]*)[~].*[~]([^\s]*)` at `i` (block attribute types such as `type~T~`): its end, or
   * -1. The second `~` is the last one on the line; the first is any `~` before it in the run
   * of non-blanks at `i`.
   */
  generic(i) {
    const first = this.nextTilde(i);
    if (first >= this.nextSpace(i)) return -1;
    const last = this.lastTildeOnLine(i);
    return last > first ? this.nextSpace(last + 1) : -1;
  }
  nextTilde(i) {
    if (!(this.tildeFrom <= i && i <= this.tildeAt)) {
      this.tildeFrom = i;
      const k = this.text.indexOf("~", i);
      this.tildeAt = k === -1 ? this.n : k;
    }
    return this.tildeAt;
  }
  nextSpace(i) {
    if (!(this.spaceFrom <= i && i <= this.spaceAt)) {
      this.spaceFrom = i;
      this.spaceAt = scanWhile(this.text, i, (c) => !isSpace(c));
    }
    return this.spaceAt;
  }
  lastTildeOnLine(i) {
    if (!(this.lineFrom <= i && i <= this.lineAt)) {
      this.lineFrom = i;
      this.lineAt = scanWhile(this.text, i, (c) => !isLineEnd(c));
      this.lastTildeLine = -1;
    }
    if (this.lastTildeLine !== this.lineAt) {
      this.lastTildeLine = this.lineAt;
      this.lastTilde = this.lineAt > 0 ? this.text.lastIndexOf("~", this.lineAt - 1) : -1;
    }
    return this.lastTilde >= i ? this.lastTilde : -1;
  }
};
var DIRECTION = lit("direction", T.DirectionTB, false);
function lex(src, pre = preprocess(src), probe) {
  const view = erSourceView(
    src,
    pre.bodyStart,
    pre.directives.map((d) => d.range)
  );
  const lexer = new Lexer(view.text);
  if (probe) lexer.probedLex(probe, view, src.length);
  else lexer.lex();
  const raw = lexer.out.finish(view.text);
  const count = raw.length - 1 + view.trivia.length;
  const out = new TokenWriter(count + 1);
  const textStart = new Int32Array(count + 1).fill(-1);
  const textEnd = new Int32Array(count + 1).fill(-1);
  let k = 0;
  let n = 0;
  for (let j = 0; j < raw.length - 1; j++) {
    const a = raw.start[j] ?? 0;
    const b = raw.end[j] ?? 0;
    const start = view.start(a);
    const end = b > a ? view.end(b) : start;
    for (; k < view.trivia.length && (view.trivia[k]?.start ?? 0) < start; k++, n++) {
      const tr = view.trivia[k];
      if (tr) out.push(tr.kind === "comment" ? Kind.Comment : Kind.Directive, tr.start, tr.end);
    }
    textStart[n] = a;
    textEnd[n] = b;
    out.push(raw.kind[j] ?? Kind.Error, start, end);
    n++;
  }
  for (; k < view.trivia.length; k++) {
    const tr = view.trivia[k];
    if (tr) out.push(tr.kind === "comment" ? Kind.Comment : Kind.Directive, tr.start, tr.end);
  }
  return { tokens: out.finish(src), textStart, textEnd, view };
}

// diagram-er/src/parser/model.ts
var RE_MARKDOWN_STRING = /^"`[^`]*`"$/;
var isMarkdownString = (token) => RE_MARKDOWN_STRING.test(token);
var esc = /* @__PURE__ */ idEscaper(`${ID_RESERVED}.`);
function attributeId(entity, name, n) {
  const id = `a:${esc(entity)}.${esc(name)}`;
  return n === 1 ? id : `${id}#${n}`;
}
var ErBuilder = class {
  constructor(options) {
    this.options = options;
  }
  entities = /* @__PURE__ */ new Map();
  relationships = [];
  classes = /* @__PURE__ */ new Map();
  subgraphs = [];
  /** Subgraph by id: the last one closed with that id. */
  subgraphById = /* @__PURE__ */ new Map();
  /** Raw members already taken by a closed subgraph. */
  taken = /* @__PURE__ */ new Set();
  direction = "TB";
  accTitle = "";
  accDescr = "";
  limited = false;
  addEntity(name, id, range, alias = "", marks = {}) {
    let e = this.entities.get(name);
    if (!e) {
      if (this.entities.size + 1 > this.options.maxNodes) {
        this.limit("maxNodes", this.entities.size + 1, "entities", range);
        return void 0;
      }
      e = { id, name, alias, attributes: [], classes: [], styles: [] };
      if (marks.name) e.nameMarkdown = true;
      if (alias && marks.alias) e.aliasMarkdown = true;
      this.entities.set(name, e);
    } else if (!e.alias && alias) {
      e.alias = alias;
      if (marks.alias) e.aliasMarkdown = true;
    }
    return e;
  }
  addAttributes(entity, attributes) {
    this.entities.get(entity)?.attributes.push(...attributes);
  }
  /** Whether `name` is a closed subgraph's id now (v12 resolves ends at read time). */
  isSubgraph(name) {
    return this.subgraphById.has(name);
  }
  addRelationship(rel, range) {
    if (this.relationships.length + 1 > this.options.maxEdges) {
      this.limit("maxEdges", this.relationships.length + 1, "relationships", range);
      return;
    }
    this.relationships.push(rel);
  }
  setClass(ids, classNames) {
    for (const id of ids) {
      this.entities.get(id)?.classes.push(...classNames);
      this.subgraphById.get(id)?.classes.push(...classNames);
    }
  }
  addCssStyles(ids, styles) {
    for (const id of ids) {
      this.entities.get(id)?.styles.push(...styles);
      this.subgraphById.get(id)?.styles.push(...styles);
    }
  }
  addClass(ids, styles) {
    for (const id of ids) {
      let c = this.classes.get(id);
      if (!c) this.classes.set(id, c = { name: id, styles: [], textStyles: [] });
      for (const s of styles) {
        if (s.includes("color")) c.textStyles.push(s.replace("fill", "bgFill"));
        c.styles.push(s);
      }
    }
  }
  setDirection(dir) {
    this.direction = dir;
  }
  setAccTitle(text) {
    this.accTitle = text.replace(/^\s+/, "");
  }
  setAccDescr(text) {
    this.accDescr = text.replace(/\n\s+/g, "\n");
  }
  /** v12 `addSubGraph`: members from the body's items, deduplicated, each taken once. */
  addSubgraph(id, name, title, items, titleMarkdown = false) {
    const seen = /* @__PURE__ */ new Set();
    const members = [];
    let direction;
    for (const item of items) {
      if (typeof item !== "string") {
        direction = item.dir;
        continue;
      }
      const t = item.trim();
      if (!t || seen.has(t)) continue;
      seen.add(t);
      if (!this.taken.has(item)) members.push(item);
    }
    for (const m of members) this.taken.add(m);
    const sg = { id, name, title: title.trim(), members, classes: [], styles: [] };
    if (direction) sg.direction = direction;
    if (titleMarkdown) sg.titleMarkdown = true;
    this.subgraphs.push(sg);
    this.subgraphById.set(name, sg);
  }
  model(warnings) {
    const ids = new Set(this.subgraphs.map((s) => s.name));
    const entities = [];
    for (const e of this.entities.values()) {
      if (ids.has(e.name)) continue;
      entities.push(e);
    }
    const known = (m) => this.entities.has(m) || ids.has(m);
    const model = {
      direction: this.direction,
      entities,
      relationships: this.relationships,
      subgraphs: this.subgraphs.map((s) => ({ ...s, members: s.members.filter(known) })),
      classes: [...this.classes.values()],
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      warnings
    };
    return model;
  }
  /**
   * The first entity or relationship over its cap, `count` with it: reported once, in core's
   * words, and the render fails with `LIMIT` (nothing is drawn). The one before was within the
   * cap, so core's `checkLimit` reports it.
   */
  limit(limit, count, what, range) {
    if (this.limited) return;
    this.limited = true;
    checkLimit(this.options, limit, count, this.options[limit], what, range);
  }
};

// diagram-er/src/parser/parser.ts
var ENTITY_NAME = [T.EntityName, T.UnicodeText, T.Num, T.DecimalNum, T.EntityOne];
var CARDINALITY = [T.ZeroOrOne, T.ZeroOrMore, T.OneOrMore, T.OnlyOne, T.MdParent];
var REL_TYPE = [T.Identifying, T.NonIdentifying];
var ROLE = [T.Word, T.EntityName, T.UnicodeText];
var ID = [T.UnicodeText, T.StyleText];
var STYLE_PART = [T.StyleText, T.Num, T.Colon, T.Brkt];
var SEPARATOR = [T.Semi, Kind.Newline, T.Eof];
var DIRECTIONS2 = [T.DirectionTB, T.DirectionBT, T.DirectionRL, T.DirectionLR];
var STATEMENT = [
  ...ENTITY_NAME,
  T.AccTitle,
  T.AccDescr,
  T.AccDescrMultilineValue,
  ...DIRECTIONS2,
  T.ClassDef,
  T.Class,
  T.Style,
  T.Subgraph
];
var DOC = [...STATEMENT, Kind.Newline, T.Eof, Kind.EOF];
var SUBGRAPH_DOC = [...DOC, T.End];
var AFTER_ENTITY = [...CARDINALITY, T.StyleSeparator, T.BlockStart, T.Sqs];
var AFTER_CLASSES = [...CARDINALITY, T.BlockStart];
var AFTER_ALIAS = [T.StyleSeparator, T.BlockStart];
var ATTRIBUTE_START = [T.AttributeWord, T.BlockStop];
var AFTER_NAME = [T.AttributeKey, T.AttributeComment, T.AttributeWord, T.BlockStop];
var COLON_OR_CLASSES = [T.Colon, T.StyleSeparator];
var CARDINALITIES = {
  [T.ZeroOrOne]: "zeroOrOne",
  [T.ZeroOrMore]: "zeroOrMore",
  [T.OneOrMore]: "oneOrMore",
  [T.OnlyOne]: "onlyOne",
  [T.MdParent]: "mdParent"
};
var DIRECTION_OF = {
  [T.DirectionTB]: "TB",
  [T.DirectionBT]: "BT",
  [T.DirectionRL]: "RL",
  [T.DirectionLR]: "LR"
};
var BOUNDARY = kindSet(Kind.EOF, Kind.Newline, T.Eof, T.End);
var BLOCK_END = kindSet(Kind.EOF, T.BlockStop);
var PROBE_FOLLOWS = kindSet(
  ...CARDINALITY,
  ...REL_TYPE,
  T.StyleSeparator,
  T.Colon,
  T.Comma,
  T.BlockStart,
  T.BlockStop,
  T.Sqs,
  T.Sqe,
  T.Semi,
  T.End
);
var EXPECTED = new ExpectedTable([
  ["an entity name", ENTITY_NAME],
  ["a cardinality such as `||` or `o{`", CARDINALITY],
  ["a line such as `--` or `..`", REL_TYPE],
  ["`:` and a label", [T.Colon]],
  ["a label", [T.Word]],
  ["`:::` and a class name", [T.StyleSeparator]],
  ["a name", [T.StyleText]],
  ["`{` and attributes", [T.BlockStart]],
  ["`}`", [T.BlockStop]],
  ["an attribute type or name", [T.AttributeWord]],
  ["a key such as `PK`", [T.AttributeKey]],
  ['an attribute comment `"\u2026"`', [T.AttributeComment]],
  ["`[` and an alias", [T.Sqs]],
  ["`]`", [T.Sqe]],
  ["a style such as `fill:#f9f`", [T.Num, T.Colon, T.Brkt]],
  ["`,`", [T.Comma]],
  ["a line break or `;`", [Kind.Newline, T.Semi]],
  [
    "a statement such as `style`, `classDef`, `class` or `subgraph`",
    [
      T.AccTitle,
      T.AccDescr,
      T.AccDescrMultilineValue,
      ...DIRECTIONS2,
      T.ClassDef,
      T.Class,
      T.Style,
      T.Subgraph
    ]
  ],
  ["the accessible title", [T.AccTitleValue]],
  ["the accessible description", [T.AccDescrValue]],
  ["`erDiagram`", [T.ErDiagram]],
  ["`end`", [T.End]],
  ["the end of the text", [Kind.EOF, T.Eof]]
]);
var HINTS = {
  [T.Style]: "write it as `style <entity> <styles>`, e.g. `style CUSTOMER fill:#f9f`",
  [T.ClassDef]: "write it as `classDef <name> <styles>`, e.g. `classDef hot fill:#f96`",
  [T.Class]: "write it as `class <entities> <class name>`, e.g. `class A,B hot`",
  [T.Subgraph]: "write it as `subgraph <id>` or `subgraph <id> [title]`, then statements and `end`"
};
var RELATIONSHIP_HINT = "write a relationship as `A ||--o{ B : label`, with a cardinality at each end and a label";
var ATTRIBUTE_HINT = 'write each attribute as `type name`, e.g. `string name PK "comment"`';
var ALIAS_HINT = "write an alias as `A[Alias]`, e.g. `CUSTOMER[Customer]`";
var NAME = ["a name"];
var KEY_COMMA = ["`,` between keys, e.g. `PK, FK`"];
var LABEL = ['a label such as `places` or `"places order"`'];
var STYLE_NAMES = ["a style such as `fill:#f9f`"];
function parseEr(src, options = {}) {
  return new ErParser(src, options).parse();
}
var ErParser = class {
  constructor(src, options) {
    this.src = src;
    this.options = options;
    const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS);
    this.pre = pre;
    this.probe = probe;
    this.lexed = lex(src, pre, probe);
    const diagnostics = this.st.diagnostics;
    this.db = new ErBuilder({
      maxNodes: options.maxNodes ?? DEFAULT_LIMITS.maxNodes,
      maxEdges: options.maxEdges ?? DEFAULT_LIMITS.maxEdges,
      error: (code, message, range) => {
        diagnostics.error(code, message, range);
      }
    });
    this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
    this.body = this.children;
    const { tokens } = this.lexed;
    this.c = probe === void 0 ? new TokenCursor(tokens, TRIVIA) : new ProbeCursor(tokens, probe, TRIVIA);
  }
  pre;
  lexed;
  st = new ParseState();
  db;
  c;
  probe;
  maxDepth;
  /** The statements of the innermost open subgraph (or the document). */
  body;
  children = [];
  /** What the innermost open subgraph collects (v12's `$$` of each statement). */
  items;
  frames = [];
  /** The `{` of the attribute block being read, for recovery and unclosed errors. */
  block;
  hint;
  parse() {
    const { st, src } = this;
    this.statement(() => this.header());
    this.document();
    const model = this.db.model(parseWarnings(st));
    const title = this.pre.frontMatter?.title;
    if (title) model.title = title;
    const result = finishDocument(
      st,
      model,
      { start: this.pre.bodyStart, end: src.length, children: this.children },
      this.lexed.tokens,
      this.options,
      this.probe
    );
    return { ...result, edgeCount: model.relationships.length };
  }
  // ---- tokens -------------------------------------------------------------------------
  /** The current token's text as v12 read it (removed spans dropped, entities decoded). */
  text() {
    const { textStart, textEnd, view } = this.lexed;
    const p = this.c.pos;
    return decodePlaceholders(view.text.slice(textStart[p] ?? 0, textEnd[p] ?? 0));
  }
  /** The current token's source range, without the blanks a token such as `end` takes. */
  range() {
    const { start } = this.c;
    let end = this.c.end;
    while (end > start && /\s/.test(this.src[end - 1] ?? "")) end--;
    return { start, end };
  }
  in(kinds) {
    this.c.tested(kinds);
    return kinds.includes(this.c.kind);
  }
  /**
   * Consume a token of one of `kinds` and return its text and range, or fail (`names`: what
   * the message says was expected, when the kinds' table names do not fit here).
   */
  take(kinds, names) {
    if (!this.in(kinds)) this.fail(kinds, names);
    const out = { name: this.text(), range: this.range() };
    this.c.next();
    return out;
  }
  /** Consume a `.` token jison returned as the character itself (`?`, `,` in a block). */
  char(ch) {
    this.c.tested(T.Char);
    if (this.c.kind !== T.Char || this.text() !== ch) return false;
    this.c.next();
    return true;
  }
  /** Source range from `start` to the end of the last token consumed. */
  span(start, last) {
    return { start, end: Math.max(start, last.end) };
  }
  // ---- errors and recovery ------------------------------------------------------------
  trimmed = -1;
  /** The end of the source without its trailing blanks. */
  textEnd() {
    if (this.trimmed < 0) this.trimmed = this.src.trimEnd().length;
    return this.trimmed;
  }
  /** How an error message names the current token. */
  found() {
    const k = this.c.kind;
    if (k === Kind.EOF || k === T.Eof) return "the end of the text";
    if (k === Kind.Newline) return "a line break";
    const t = this.src.slice(this.range().start, this.range().end).trim() || this.text().trim();
    return t.length > 24 ? `\`${t.slice(0, 24)}\u2026\`` : `\`${t}\``;
  }
  /** Report what was found where one of `want` was expected, then stop the statement. */
  fail(want, names = EXPECTED.names(want)) {
    const { st, c } = this;
    this.c.tested(want);
    const where = this.range();
    const k = c.kind;
    if (this.block && (k === Kind.EOF || k === T.Eof)) {
      st.diagnostics.error(
        "UNCLOSED_BLOCK",
        "Unclosed attribute block: the `{` has no closing `}`. Add `}` after the last attribute.",
        this.block,
        { expected: names, related: [eofRelated(this.src, where)] }
      );
      throw STOP;
    }
    if (k === Kind.Error) {
      st.diagnostics.error(
        "UNEXPECTED_CHARACTER",
        `Unexpected character \`${this.text()}\`${this.hint ? `; ${this.hint}` : ""}.`,
        where,
        { expected: names }
      );
      throw STOP;
    }
    st.diagnostics.unexpected(
      "UNEXPECTED",
      where,
      names,
      this.found(),
      void 0,
      this.hint ?? this.explain()
    );
    throw STOP;
  }
  explain() {
    const k = this.c.kind;
    if ((CARDINALITY.includes(k) || REL_TYPE.includes(k)) && /^[a-z]/i.test(this.text())) {
      const word = this.text().trim();
      return `\`${word}\` is a cardinality or line word: quote it to use it as text, e.g. \`"${word}"\``;
    }
    if (k === T.End || k === T.ErDiagram || k === T.Subgraph) {
      const word = this.text().trim();
      return `\`${word}\` is a keyword: quote it to use it as a name, e.g. \`"${word}"\``;
    }
    return void 0;
  }
  /** Skip to the next statement boundary after an error (R-PARSE-4). */
  recover() {
    const { c } = this;
    if (this.block) {
      syncTo(c, BLOCK_END);
      c.eat(T.BlockStop);
      this.block = void 0;
      return;
    }
    syncTo(c, BOUNDARY);
  }
  /** Run one statement rule; on failure, recover. */
  statement(rule) {
    this.hint = void 0;
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover();
    }
    this.hint = void 0;
    this.block = void 0;
  }
  // ---- document -----------------------------------------------------------------------
  header() {
    const { name: _, range } = this.take([T.ErDiagram]);
    this.st.statement("header", range);
    this.body.push({ id: this.st.ids.statement("header"), type: "Header", range });
  }
  document() {
    const { c } = this;
    let ended = false;
    for (; ; ) {
      c.tested(this.frames.length > 0 ? SUBGRAPH_DOC : DOC);
      const k = c.kind;
      if (k === Kind.EOF) break;
      if (k === Kind.Newline) {
        c.next();
        continue;
      }
      if (k === T.Eof) {
        ended = true;
        c.next();
        continue;
      }
      if (k === T.End) {
        if (this.frames.length > 0) this.closeSubgraph();
        else {
          this.st.diagnostics.error(
            "UNEXPECTED_END",
            "`end` without a `subgraph`: remove it, or open a subgraph before it with `subgraph <id>`.",
            this.range()
          );
        }
        c.next();
        continue;
      }
      this.statement(() => this.stmt());
    }
    for (let f = this.frames.pop(); f; f = this.frames.pop()) {
      if (f.name !== void 0)
        this.st.diagnostics.error(
          "UNCLOSED_SUBGRAPH",
          "Unclosed subgraph: this subgraph has no `end`. Add `end` after its last statement.",
          f.node.nameRange,
          { expected: EXPECTED.names([T.End]), related: [eofRelated(this.src)] }
        );
      this.st.endStatement(f.span, this.src.length);
      f.node.range.end = this.src.length;
      this.body = f.outer;
      this.items = f.outerItems;
      this.body.push(f.node);
    }
    if (!ended && !this.st.diagnostics.hasErrors) {
      const at = { start: this.src.length, end: this.src.length };
      this.st.diagnostics.error("UNEXPECTED", "Unexpected end of the text.", at);
    }
  }
  stmt() {
    const { c } = this;
    const k = c.kind;
    if (this.in(ENTITY_NAME)) return this.entityStatement();
    if (k === T.AccTitle || k === T.AccDescr) return this.accessible(k);
    if (k === T.AccDescrMultilineValue) {
      if (c.start === c.end && c.start === this.src.length) return void c.next();
      const { name, range } = this.take([k]);
      if (this.src[range.end] !== "}" && range.end >= this.textEnd()) {
        const r = this.multilineRange(range);
        this.st.diagnostics.error(
          "UNCLOSED_DESCRIPTION",
          "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.",
          { start: r.start, end: Math.min(r.end, r.start + 10) },
          eofNote(this.src)
        );
        throw STOP;
      }
      const v = name.trim();
      this.db.setAccDescr(v);
      this.items?.push(v);
      return this.simple("AccDescr", "accDescr", this.multilineRange(range), []);
    }
    if (this.in(DIRECTIONS2)) {
      const { range } = this.take(DIRECTIONS2);
      const dir = DIRECTION_OF[k];
      if (this.frames.length === 0) this.db.setDirection(dir);
      else this.items?.push({ dir });
      return this.simple("Direction", "direction", range, []);
    }
    if (k === T.Style || k === T.ClassDef) return this.styleStatement(k);
    if (k === T.Class) return this.classStatement();
    if (k === T.Subgraph) return this.openSubgraph();
    this.fail(STATEMENT);
  }
  simple(type, kind, range, refs) {
    this.st.statement(kind, range);
    const node = { id: this.st.ids.statement(kind), type, range, refs };
    this.body.push(node);
  }
  /**
   * `accDescr { … }` around its value: the lexer emits no token for `accDescr {` and `}`
   * (`accDescr\s*\{\s*`, then `\}`).
   */
  multilineRange(value) {
    const { src } = this;
    const blank = (i) => /\s/.test(src[i] ?? "");
    let b = value.start;
    while (b > 0 && blank(b - 1)) b--;
    if (src[b - 1] === "{") {
      b--;
      while (b > 0 && blank(b - 1)) b--;
      if (src.slice(b - 8, b).toLowerCase() === "accdescr") b -= 8;
      else b = value.start;
    } else b = value.start;
    let e = this.c.tokens.end[this.c.pos - 1] ?? value.end;
    if (src[e] === "}") e++;
    return { start: b, end: e };
  }
  accessible(k) {
    const start = this.c.start;
    const keyword = this.take([k]);
    const valueKind = k === T.AccTitle ? T.AccTitleValue : T.AccDescrValue;
    const value = this.take([valueKind]);
    const v = value.name.trim();
    if (k === T.AccTitle) this.db.setAccTitle(v);
    else this.db.setAccDescr(v);
    this.items?.push(v);
    const end = value.range.end > keyword.range.end ? value.range : keyword.range;
    const range = this.span(start, end);
    if (k === T.AccTitle) this.simple("AccTitle", "accTitle", range, []);
    else this.simple("AccDescr", "accDescr", range, []);
  }
  // ---- entities and relationships -----------------------------------------------------
  entityName() {
    const kind = this.c.kind;
    const n = this.take(ENTITY_NAME);
    if (kind === T.EntityName) {
      n.markdown = isMarkdownString(n.name);
      n.name = n.name.replace(/"/g, "");
    }
    return n;
  }
  mention(n, start = n.range.start) {
    const id = this.st.ids.node(n.name);
    this.st.symbol(n.name, "entity", n.range, id === nodeId(n.name) ? "def" : "ref");
    return {
      id,
      type: "Entity",
      name: n.name,
      nameRange: n.range,
      range: { start, end: n.range.end }
    };
  }
  /** `:::a,b`: class names (jison `idList`). */
  classList(node) {
    this.take([T.StyleSeparator]);
    const names = this.idList();
    node.classNames = names.map((n) => n.name);
    for (const n of names) this.st.symbol(n.name, "class", n.range, "ref");
    node.range.end = names[names.length - 1]?.range.end ?? node.range.end;
    return node.classNames;
  }
  idList() {
    const out = [this.take(ID, NAME)];
    while (this.c.at(T.Comma)) {
      this.c.next();
      out.push(this.take(ID, NAME));
    }
    return out;
  }
  entityStatement() {
    const { c } = this;
    const a = this.entityName();
    const node = this.mention(a);
    if (c.at(T.Sqs)) {
      c.next();
      this.hint = ALIAS_HINT;
      const alias = this.entityName();
      this.take([T.Sqe]);
      node.alias = alias.name;
      node.aliasRange = alias.range;
      node.range.end = c.tokens.end[c.pos - 1] ?? node.range.end;
      this.reach(node);
      let classes;
      if (c.at(T.StyleSeparator)) classes = this.classList(node);
      const attributes2 = this.in(AFTER_ALIAS) && c.at(T.BlockStart) ? this.attributes(node) : void 0;
      this.endEntity(node, alias.name, attributes2, classes, {
        name: a.markdown,
        alias: alias.markdown
      });
      return;
    }
    let classesA;
    if (c.at(T.StyleSeparator)) classesA = this.classList(node);
    this.c.tested(classesA ? AFTER_CLASSES : AFTER_ENTITY);
    if (CARDINALITY.includes(c.kind)) return this.relationship(node, classesA, a.markdown);
    const attributes = c.at(T.BlockStart) ? this.attributes(node) : void 0;
    this.endEntity(node, "", attributes, classesA, { name: a.markdown });
  }
  /** The current token is the last of `node`. */
  reach(node) {
    node.range.end = Math.max(node.range.end, this.c.tokens.end[this.c.pos - 1] ?? 0);
  }
  endEntity(node, alias, attributes, classes, marks) {
    const { db } = this;
    db.addEntity(node.name, nodeId(node.name), node.nameRange, alias, marks);
    if (attributes) db.addAttributes(node.name, attributes);
    if (classes) db.setClass([node.name], classes);
    this.items?.push(node.name);
    this.st.statement("entity", node.range);
    this.body.push(node);
  }
  cardinality() {
    const k = this.c.kind;
    this.take(CARDINALITY);
    return CARDINALITIES[k];
  }
  relationship(a, classesA, aMarkdown) {
    const { c, db } = this;
    this.hint = RELATIONSHIP_HINT;
    const relStart = c.start;
    const cardA = this.cardinality();
    const identifying = c.kind === T.Identifying;
    this.take(REL_TYPE);
    const cardB = this.cardinality();
    const relRange = { start: relStart, end: c.tokens.end[c.pos - 1] ?? relStart };
    const bName = this.entityName();
    const b = this.mention(bName);
    let classesB;
    if (this.in(COLON_OR_CLASSES) && c.at(T.StyleSeparator)) classesB = this.classList(b);
    this.take([T.Colon]);
    const roleKind = c.kind;
    const role = this.take(ROLE, LABEL);
    const label = roleKind === T.UnicodeText ? role.name : role.name.replace(/"/g, "");
    const range = this.span(a.range.start, role.range);
    db.addEntity(a.name, nodeId(a.name), a.nameRange, "", { name: aMarkdown });
    db.addEntity(b.name, nodeId(b.name), b.nameRange, "", { name: bName.markdown });
    const id = this.st.ids.edge(a.name, b.name);
    const rel = {
      id,
      from: { name: a.name, subgraph: db.isSubgraph(a.name), cardinality: cardA },
      to: { name: b.name, subgraph: db.isSubgraph(b.name), cardinality: cardB },
      identifying,
      label
    };
    if (isMarkdownString(role.name)) rel.labelMarkdown = true;
    db.addRelationship(rel, range);
    if (classesA) db.setClass([a.name], classesA);
    if (classesB) db.setClass([b.name], classesB);
    this.items?.push(a.name, b.name);
    this.st.statement("relationship", range);
    const node = {
      id,
      type: "Relationship",
      range,
      from: a.name,
      to: b.name,
      relRange,
      label,
      labelRange: role.range,
      children: [a, b]
    };
    this.body.push(node);
  }
  /** Attribute names seen per entity, for the `#2` of a repeated name. */
  attributeCounts = /* @__PURE__ */ new Map();
  /** `{ … }`: the attributes in source order. */
  attributes(node) {
    const { c } = this;
    const open = this.take([T.BlockStart]);
    this.block = open.range;
    this.hint = ATTRIBUTE_HINT;
    const out = [];
    const nodes = [];
    let seen = this.attributeCounts.get(node.name);
    if (!seen) this.attributeCounts.set(node.name, seen = /* @__PURE__ */ new Map());
    while (!this.in([T.BlockStop])) {
      if (!this.in(ATTRIBUTE_START)) this.fail(ATTRIBUTE_START);
      const start = c.start;
      let type = this.take([T.AttributeWord]).name;
      if (this.char("?")) type += "?";
      const name = this.take([T.AttributeWord]);
      const keys = [];
      let last = name.range;
      this.c.tested(AFTER_NAME);
      if (c.at(T.AttributeKey)) {
        const k = this.take([T.AttributeKey]);
        keys.push(k.name);
        last = k.range;
        while (this.char(",")) {
          const more = this.take([T.AttributeKey]);
          keys.push(more.name);
          last = more.range;
        }
      }
      if (keys.length > 0 && c.at(T.AttributeKey)) this.fail([T.Char], KEY_COMMA);
      let comment = "";
      let commentMarkdown = false;
      if (c.at(T.AttributeComment)) {
        const cm = this.take([T.AttributeComment]);
        comment = cm.name.replace(/"/g, "");
        commentMarkdown = isMarkdownString(cm.name);
        last = cm.range;
      }
      const n = (seen.get(name.name) ?? 0) + 1;
      seen.set(name.name, n);
      const id = attributeId(node.name, name.name, n);
      const attribute = { id, type, name: name.name, keys, comment };
      if (commentMarkdown) attribute.commentMarkdown = true;
      out.push(attribute);
      nodes.push({
        id,
        type: "Attribute",
        range: { start, end: last.end },
        name: name.name,
        nameRange: name.range
      });
    }
    const close = this.take([T.BlockStop]);
    this.block = void 0;
    node.blockRange = { start: open.range.start, end: close.range.end };
    node.range.end = close.range.end;
    if (nodes.length > 0) node.children = nodes;
    return out;
  }
  // ---- style, classDef, class ---------------------------------------------------------
  /** A style: its parts joined (blanks between them are dropped, as in v12). */
  style() {
    let s = this.take(STYLE_PART, STYLE_NAMES).name;
    while (this.in(STYLE_PART)) s += this.take(STYLE_PART).name;
    return s;
  }
  styleStatement(k) {
    const { c } = this;
    this.hint = HINTS[k];
    const start = c.start;
    this.take([k]);
    const ids = this.idList();
    const styles = [this.style()];
    while (c.at(T.Comma)) {
      c.next();
      styles.push(this.style());
    }
    const lastEnd = c.tokens.end[c.pos - 1] ?? start;
    this.take(SEPARATOR);
    const names = ids.map((n) => n.name);
    const range = { start, end: lastEnd };
    if (k === T.Style) {
      this.db.addCssStyles(names, styles);
      for (const n of ids) this.st.symbol(n.name, "entity", n.range, "ref");
      this.items?.push(this.word(start));
      this.simple("Style", "style", range, names);
    } else {
      this.db.addClass(names, styles);
      for (const n of ids) this.st.symbol(n.name, "class", n.range, "def");
      this.items?.push(this.word(start));
      this.simple("ClassDef", "classDef", range, names);
    }
  }
  /** The keyword at `start` as written (v12's `$$ = $STYLE`). */
  word(start) {
    let e = start;
    while (e < this.src.length && /[A-Za-z]/.test(this.src[e] ?? "")) e++;
    return this.src.slice(start, e);
  }
  classStatement() {
    const { c } = this;
    this.hint = HINTS[T.Class];
    const start = c.start;
    this.take([T.Class]);
    const ids = this.idList();
    const classes = this.idList();
    const range = { start, end: classes[classes.length - 1]?.range.end ?? start };
    const names = ids.map((n) => n.name);
    this.db.setClass(
      names,
      classes.map((n) => n.name)
    );
    for (const n of ids) this.st.symbol(n.name, "entity", n.range, "ref");
    for (const n of classes) this.st.symbol(n.name, "class", n.range, "ref");
    this.items?.push(this.word(start));
    this.simple("Class", "class", range, [...names, ...classes.map((n) => n.name)]);
  }
  // ---- subgraphs ----------------------------------------------------------------------
  openSubgraph() {
    const { c, st } = this;
    const start = c.start;
    const keyword = this.take([T.Subgraph]);
    const node = {
      id: "",
      type: "Subgraph",
      name: "",
      nameRange: keyword.range,
      range: { start, end: start },
      children: []
    };
    const frame = {
      node,
      name: void 0,
      title: "",
      items: [],
      span: st.beginStatement("subgraph", start),
      outer: this.body,
      outerItems: this.items
    };
    this.frames.push(frame);
    this.body = node.children;
    this.items = frame.items;
    if (this.frames.length > this.maxDepth) {
      st.diagnostics.error(
        LIMIT_CODES.maxDepth,
        `Subgraphs are nested ${this.frames.length} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`,
        keyword.range
      );
    }
    try {
      this.hint = HINTS[T.Subgraph];
      const id = this.entityName();
      node.name = id.name.trim();
      node.nameRange = id.range;
      let title = id.name;
      let titleMarkdown = id.markdown === true;
      if (c.at(T.Sqs)) {
        c.next();
        const parts = [this.entityName()];
        while (this.in(ENTITY_NAME)) parts.push(this.entityName());
        this.take([T.Sqe]);
        title = parts.map((p) => p.name).join(" ");
        titleMarkdown = parts.length === 1 && parts[0].markdown === true;
        node.title = title;
      }
      this.take(SEPARATOR);
      frame.name = node.name;
      frame.title = title;
      frame.titleMarkdown = titleMarkdown;
      st.symbol(node.name, "subgraph", id.range, "def");
    } finally {
      node.id = frame.name !== void 0 ? st.ids.subgraph(frame.name) : st.ids.statement("subgraph");
    }
  }
  closeSubgraph() {
    const f = this.frames.pop();
    const end = this.range().end;
    this.st.endStatement(f.span, end);
    f.node.range.end = end;
    this.body = f.outer;
    this.items = f.outerItems;
    this.body.push(f.node);
    if (f.name === void 0) return;
    this.db.addSubgraph(f.node.id, f.name, f.title, f.items, f.titleMarkdown);
    this.items?.push(f.name);
  }
};

// diagram-er/src/parser/detect.ts
function detectEr(src, pre = preprocess(src)) {
  return src.startsWith("erDiagram", diagramStart(src, pre));
}

// diagram-er/src/render/edges.ts
var RADIUS = 5;
var { half: HALF, bar: BAR, bar2: BAR_2, barMany: BAR_MANY, toe: TOE } = PX_END;
var { circleR: CIRCLE_R, circleOne: CIRCLE_ONE } = PX_END;
var END_GAP = 4;
var near = (a, b) => Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01;
function unit(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  return len < 1e-9 ? { x: 0, y: 0 } : { x: dx / len, y: dy / len };
}
function corners(route) {
  const out = [];
  for (const p of route) {
    if (out.length > 0 && near(out[out.length - 1], p)) continue;
    if (out.length >= 2) {
      const a = out[out.length - 2];
      const b = out[out.length - 1];
      const u = unit(a, b);
      const v = unit(b, p);
      if (Math.abs(u.x * v.y - u.y * v.x) < 1e-6 && u.x * v.x + u.y * v.y > 0) out.pop();
    }
    out.push(p);
  }
  return out;
}
function routePath2(w, route) {
  const pts = corners(route);
  const b = w.path().moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const p = pts[i];
    const next = pts[i + 1];
    const before = Math.hypot(p.x - prev.x, p.y - prev.y);
    const after = Math.hypot(next.x - p.x, next.y - p.y);
    const r = Math.min(RADIUS, before / 2, after / 2);
    const u = unit(prev, p);
    const v = unit(p, next);
    b.lineTo(p.x - u.x * r, p.y - u.y * r).quadTo(p.x, p.y, p.x + v.x * r, p.y + v.y * r);
  }
  const last = pts[pts.length - 1];
  return b.lineTo(last.x, last.y).done();
}
function fitEnds(ends) {
  const side = (e) => `${e.box}|${Math.round(e.end.dx)},${Math.round(e.end.dy)}`;
  const groups = /* @__PURE__ */ new Map();
  for (const e of ends) {
    const key = side(e);
    let g = groups.get(key);
    if (!g) groups.set(key, g = []);
    g.push(e);
  }
  return ends.map((e) => {
    let nearest = Infinity;
    for (const o of groups.get(side(e))) {
      if (o === e) continue;
      const d = Math.abs((o.end.x - e.end.x) * -e.end.dy + (o.end.y - e.end.y) * e.end.dx);
      if (d > 0.01) nearest = Math.min(nearest, d);
    }
    const fit = nearest / (2 * HALF + END_GAP);
    return fit >= 1 ? e.end : { ...e.end, scale: fit };
  });
}
function lineEnd(route, start) {
  const pts = corners(route);
  if (pts.length < 2) return void 0;
  const at = start ? pts[0] : pts[pts.length - 1];
  const next = start ? pts[1] : pts[pts.length - 2];
  const u = unit(at, next);
  return { x: at.x, y: at.y, dx: u.x, dy: u.y };
}
var CLASS = {
  onlyOne: "marker onlyOne",
  zeroOrOne: "marker zeroOrOne",
  oneOrMore: "marker oneOrMore",
  zeroOrMore: "marker zeroOrMore",
  mdParent: "marker mdParent"
};
function drawEnd(w, card, end, paint) {
  if (card === "mdParent") return;
  const { x, y, dx, dy } = end;
  const k = end.scale ?? 1;
  const px = (d, s) => x + dx * d - dy * s * k;
  const py = (d, s) => y + dy * d + dx * s * k;
  const b = w.path();
  const bar = (d) => void b.moveTo(px(d, -HALF), py(d, -HALF)).lineTo(px(d, HALF), py(d, HALF));
  const foot = () => {
    for (const s of [-HALF, HALF]) {
      b.moveTo(px(0, s), py(0, s)).quadTo(px(TOE / 2, s), py(TOE / 2, s), px(TOE, 0), py(TOE, 0));
    }
  };
  let circle;
  if (card === "onlyOne") {
    bar(BAR);
    bar(BAR_2);
  } else if (card === "zeroOrOne") {
    bar(BAR);
    circle = CIRCLE_ONE;
  } else if (card === "oneOrMore") {
    foot();
    bar(BAR_MANY);
  } else {
    foot();
    circle = paint.manyCircle;
  }
  w.open("g", { class: CLASS[card] });
  w.leaf("path", { d: b.done(), fill: "none", ...paint.line });
  if (circle !== void 0) {
    w.leaf("circle", {
      cx: px(circle, 0),
      cy: py(circle, 0),
      r: CIRCLE_R * k,
      fill: paint.circleFill,
      ...paint.line
    });
  }
  w.close();
}

// diagram-er/src/render/render.ts
var DASH2 = "8,8";
var CELL_CLASSES = ["attribute-type", "attribute-name", "attribute-keys", "attribute-comment"];
function rowPaints(theme2, er2) {
  const rows = er2.entities.some((e) => e.rows.length > 0);
  const evens = er2.entities.some((e) => e.rows.length > 1);
  const ownFill = (row) => theme2.value(row) !== theme2.value("mainBkg");
  return {
    rowOdd: rows ? theme2.color("rowOdd") : void 0,
    rowEven: evens ? theme2.color("rowEven") : void 0,
    rowOddText: rows && ownFill("rowOdd") ? theme2.color("erRowOddTextColor") : void 0,
    rowEvenText: evens && ownFill("rowEven") ? theme2.color("erRowEvenTextColor") : void 0
  };
}
function paints(theme2, er2) {
  const table2 = {
    fill: theme2.color("mainBkg"),
    stroke: theme2.outline("nodeBorder"),
    // The shared token for outline and rules, not v12 classic's 1.3px (D117).
    strokeWidth: theme2.length("strokeWidth"),
    text: theme2.color("nodeTextColor"),
    // After `text`: the order of first use is the order of the root style's aliases.
    ...rowPaints(theme2, er2),
    shadow: theme2.value("dropShadow") === "none" ? void 0 : theme2.filter("dropShadow")
  };
  const line = er2.edges.length > 0 ? { stroke: theme2.color("lineColor"), strokeWidth: theme2.length("strokeWidth") } : void 0;
  const zero = er2.edges.some(
    (e) => e.relationship.from.cardinality.startsWith("zero") || e.relationship.to.cardinality.startsWith("zero")
  );
  const ends = line && {
    line: { stroke: line.stroke, "stroke-width": line.strokeWidth },
    circleFill: zero ? theme2.color("erMarkerFill") : void 0,
    manyCircle: zero ? theme2.number("erZeroOrMoreCircleOffset") : 0
  };
  const cluster = er2.groups.length > 0 ? {
    fill: theme2.color("clusterBkg"),
    // v12 neo `.cluster rect`: the gradient (D182).
    stroke: theme2.outline("clusterBorder"),
    strokeWidth: theme2.length("clusterStrokeWidth"),
    text: theme2.color("titleColor")
  } : void 0;
  const labelPaint = er2.edges.some((e) => e.label.width > 0) ? { fill: theme2.color("erEdgeLabelBackground"), text: theme2.color("erEdgeLabelColor") } : void 0;
  return {
    font: theme2.font(),
    fontSize: theme2.length("fontSize"),
    table: table2,
    line,
    ends,
    cluster,
    edgeLabel: labelPaint,
    slotOf: paletteSlots(theme2)
  };
}
function edgeEnds(er2, layout) {
  const all = [];
  for (const e of er2.edges) {
    const points = layout.edges.get(e.id)?.points;
    if (!points || points.length < 2) continue;
    const start = lineEnd(points, true);
    const end = lineEnd(points, false);
    if (start) all.push({ box: e.source, end: start, edge: e.id, start: true });
    if (end) all.push({ box: e.target, end, edge: e.id, start: false });
  }
  const fitted = fitEnds(all);
  const out = /* @__PURE__ */ new Map();
  all.forEach((a, i) => {
    let pair = out.get(a.edge);
    if (!pair) out.set(a.edge, pair = [void 0, void 0]);
    pair[a.start ? 0 : 1] = fitted[i];
  });
  return out;
}
function renderEr(model, layout, ctx, w) {
  const er2 = layout.er ?? prepareEr(model, ctx);
  const scene = {
    w,
    layout,
    er: er2,
    ctx,
    paint: paints(ctx.theme, er2),
    padX: er2.pad.x,
    ends: edgeEnds(er2, layout)
  };
  const title = placeTitle(
    model.title,
    layout.width,
    ctx.config.er?.titleTopMargin ?? 25,
    ctx,
    ctx.theme.number("fontSize")
  );
  const ink = title && ctx.theme.color("textColor");
  openRoot(scene, model, titledViewBox(layout, title, 8));
  const order = new Map(model.relationships.map((r, i) => [r, i]));
  if (scene.paint.cluster) drawClusters(scene);
  w.open("g", { class: "edgePaths", fill: "none" });
  for (const e of er2.edges) drawEdge(scene, e, order.get(e.relationship) ?? 0);
  w.close();
  w.open("g", { class: "edgeLabels" });
  if (scene.paint.edgeLabel)
    for (const e of er2.edges) drawEdgeLabel(scene, e, order.get(e.relationship) ?? 0);
  w.close();
  w.open("g", { class: "nodes", fill: scene.paint.table.text });
  for (const view of er2.entities) drawEntity(scene, view);
  w.close();
  if (title && ink)
    w.label(title.label, title.x, title.y, { class: "erDiagramTitleText", fill: ink });
  w.close();
}
function openRoot({ w, ctx, paint }, model, viewBox) {
  openSvgRoot(w, ctx, {
    name: "er erDiagram",
    viewBox,
    maxWidth: ctx.config.er?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": paint.font,
      "font-size": paint.fontSize
    }
  });
}
function drawClusters({ w, layout, er: er2, ctx, paint }) {
  const cluster = paint.cluster;
  w.open("g", { class: "clusters" });
  for (const g of er2.groups) drawCluster(w, g, layout.groups.get(g.id), ctx, paint, cluster);
  w.close();
}
function drawCluster(w, g, box, ctx, paint, cluster) {
  if (!box) return;
  const sg = g.subgraph;
  const fill = g.style.shape.fill;
  w.open("g", {
    class: "cluster" + cls(sg.classes),
    "data-id": sg.name,
    "data-ast": sg.id
  });
  w.outline("group", "rect", {
    x: box.x - box.width / 2,
    y: box.y - box.height / 2,
    width: box.width,
    height: box.height,
    fill: cluster.fill,
    stroke: cluster.stroke,
    "stroke-width": cluster.strokeWidth,
    filter: paint.table.shadow,
    ...g.style.shape
  });
  w.label(g.label, box.title.x, box.title.y, {
    class: "cluster-label",
    fill: fill && ctx.theme.ink(fill) || cluster.text,
    ...g.style.text
  });
  w.close();
}
var edgeDataId = (e, i) => `id_${e.relationship.from.name}_${e.relationship.to.name}_${i}`;
function drawEdge({ w, layout, paint, ends }, e, i) {
  const r = e.relationship;
  const route = layout.edges.get(e.id);
  w.open("g", {
    class: "edge relationshipLine edge-thickness-normal edge-pattern-" + (r.identifying ? "solid" : "dashed"),
    "data-id": edgeDataId(e, i),
    "data-ast": e.id
  });
  if (route && route.points.length > 1 && paint.line && paint.ends) {
    w.outline("edge", "path", {
      // The curve the engine asks for (grid, D878), else ER's own rounded legs.
      d: route.curve ? routePath(w, route.points, route.curve, 0, 0, route.radius).d : routePath2(w, route.points),
      stroke: paint.line.stroke,
      "stroke-width": paint.line.strokeWidth,
      "stroke-dasharray": r.identifying ? void 0 : DASH2
    });
    const [start, end] = ends.get(e.id) ?? [];
    if (start) drawEnd(w, r.from.cardinality, start, paint.ends);
    if (end) drawEnd(w, r.to.cardinality, end, paint.ends);
  }
  w.close();
}
function drawEdgeLabel({ w, layout, ctx, paint }, e, i) {
  const at = layout.edges.get(e.id)?.label;
  if (!at || e.label.width === 0 || !paint.line) return;
  const { fill, text } = paint.edgeLabel;
  edgeLabel(w, e.label, at, edgeDataId(e, i), {
    fill,
    stroke: paint.line.stroke,
    text: { fill: text },
    patch: (ctx.units ?? pxProfile).builder.labelPatch
  });
}
function drawEntity(scene, view) {
  const { w, layout, ctx, paint } = scene;
  const box = layout.nodes.get(view.id);
  if (!box) return;
  const slot = paint.slotOf(view.order);
  const t = paint.table;
  const shape = view.style.shape;
  w.open("g", {
    class: "node" + cls(view.classes),
    "data-id": view.entity.name,
    "data-ast": view.id,
    "data-color-id": slot?.id,
    transform: translate(box.x, box.y)
  });
  const frame = grownBox(view, box);
  const left = -frame.width / 2;
  const top = -frame.height / 2;
  const outline = {
    fill: slot?.fill ?? t.fill,
    stroke: slot?.stroke ?? t.stroke,
    "stroke-width": t.strokeWidth,
    ...shape
  };
  w.outline("node", "rect", {
    class: "outer-path",
    x: left,
    y: top,
    width: frame.width,
    height: frame.height,
    filter: t.shadow,
    ...outline
  });
  const ink = shape.fill ? ctx.theme.ink(shape.fill) : void 0;
  const text = { fill: ink, ...view.style.text };
  if (view.rows.length === 0) {
    w.label(view.label, 0, 0, { class: "name", ...text });
    w.close();
    return;
  }
  drawRows(scene, view, slot, { left, top, width: frame.width }, text);
  drawDividers(w, view, outline, { left, top, width: frame.width, height: frame.height });
  const h = view.header;
  w.label(view.label, 0, top + h.at + h.size / 2, { class: "name", ...text });
  w.close();
}
function rowPaint(t, own, i) {
  const even = (i + 1) % 2 === 0;
  const rowClass = even ? "row-rect-even" : "row-rect-odd";
  if (own) return { rowClass, fill: own, ink: void 0 };
  return even ? { rowClass, fill: t.rowEven, ink: t.rowEvenText } : { rowClass, fill: t.rowOdd, ink: t.rowOddText };
}
function drawRows({ w, paint, padX }, view, slot, { left, top, width }, text) {
  const own = view.style.shape.fill ?? slot?.fill;
  for (let i = 0; i < view.rows.length; i++) {
    const row = view.rows[i];
    const { rowClass, fill, ink } = rowPaint(paint.table, own, i);
    w.open("g", {
      class: rowClass,
      "data-id": row.attribute.name,
      "data-ast": row.attribute.id,
      fill: ink
    });
    w.outline("part", "rect", {
      x: left,
      y: top + row.band.at,
      width,
      height: row.band.size,
      fill,
      stroke: "none"
    });
    drawCells(w, view, row, { left, padX, cy: top + row.band.at + row.band.size / 2 }, text);
    w.close();
  }
}
function drawCells(w, view, row, { left, padX, cy }, text) {
  for (let c = 0; c < 4; c++) {
    const col = view.columns[c];
    const cell = row.cells[c];
    if (col.size === 0 || cell.width === 0) continue;
    w.label(cell, left + col.at + padX + cell.width / 2, cy, { class: CELL_CLASSES[c], ...text });
  }
}
function drawDividers(w, view, outline, { left, top, width, height }) {
  const right = left + width;
  const bottom = top + height;
  const under = top + view.header.at + view.header.size;
  const b = w.path().moveTo(left, top).lineTo(right, top).lineTo(right, bottom).lineTo(left, bottom).close().moveTo(left, under).lineTo(right, under);
  for (let i = 1; i < view.rows.length; i++) {
    const y = top + view.rows[i].band.at;
    b.moveTo(left, y).lineTo(right, y);
  }
  for (let c = 1; c < view.columns.length; c++) {
    const col = view.columns[c];
    if (col.size === 0) continue;
    b.moveTo(left + col.at, under).lineTo(left + col.at, bottom);
  }
  w.outline("divider", "path", {
    class: "divider",
    d: b.done(),
    fill: "none",
    stroke: outline.stroke,
    "stroke-width": outline["stroke-width"],
    "stroke-dasharray": outline["stroke-dasharray"],
    "stroke-opacity": outline["stroke-opacity"],
    opacity: outline.opacity
  });
}

// diagram-er/src/labels.ts
function erLabels(model) {
  return [
    ...model.entities.flatMap((e) => [
      e.alias || e.name,
      ...e.attributes.flatMap((a) => [typeLabel(a.type), a.name, a.keys.join(","), a.comment])
    ]),
    ...model.relationships.map((r) => r.label),
    ...model.subgraphs.map((s) => s.title)
  ];
}

// diagram-er/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("rowOdd ro color - rowEven re color - erEdgeLabelBackground eel color - erEdgeLabelColor eec color - erMarkerFill emf color - erRowOddTextColor eot color - erRowEvenTextColor eet color - erZeroOrMoreCircleOffset ezc length -");

// diagram-er/src/theme/table.ts
var theme = {
  vars: THEME_VARIABLE_TABLE,
  // Where themes of one family write a colour differently (the classic row fills), it reads a
  // shared input as each theme wrote it (`inline()`, D332), byte for byte. The edge label's
  // fill is the shared label fill, the theme background by default in every family (D628).
  rules: {
    light: {
      rowOdd: "inline(rowBkg)",
      rowEven: "inline(rowAltBkg)",
      erEdgeLabelBackground: "inline(linkLabelBkg)",
      // The tag's ink (#1347, D713, D715): textColor where it reads on the tag, else black or
      // white, whichever reads better. D715 amends D572: ER gains a variable for it.
      erEdgeLabelColor: "contrast(erEdgeLabelBackground, textColor, contrast(erEdgeLabelBackground, #000000, #ffffff))",
      // v12 classic draws the zero circle white.
      erMarkerFill: "#ffffff",
      // Attribute text (#758, D572): an author's nodeTextColor where it reads on the row, else
      // textColor, else background where that reads better. The outer contrast() picks between
      // two different inks, so in CSS it follows a host's row fill live; two equal ones (the
      // theme's text, twice) would collapse to a constant.
      erRowOddTextColor: "contrast(rowOdd, contrast(rowOdd, ifSet(nodeTextColor, textColor), textColor), background)",
      erRowEvenTextColor: "contrast(rowEven, contrast(rowEven, ifSet(nodeTextColor, textColor), textColor), background)"
    }
  },
  families: {
    classic: {
      // v12 `zero_or_more`: refX 39, cx 9.
      tokens: { erZeroOrMoreCircleOffset: 30 }
    },
    // v12 neo has no row fill of its own, so rows show the entity's, and its `zero_or_one_neo`
    // fills the zero circle with the node fill; `zero_or_more_neo` puts the circle's centre 28
    // out (refX 39, cx 11; the start copy has 27.5).
    redux: {
      rules: { rowOdd: "mainBkg", rowEven: "mainBkg", erMarkerFill: "mainBkg" },
      tokens: { erZeroOrMoreCircleOffset: 28 }
    },
    indigo: { fallback: "redux" },
    neo: { fallback: "redux" }
  }
};

// diagram-er/src/plugin.ts
var limits = (ctx) => ctx.limits ?? resolveLimits(ctx.config);
var er = {
  id: "er",
  // Text output is the lazily loaded `./ascii` entry (manifest key `ascii`, #136).
  formats: ["svg", "ascii"],
  layoutKind: "graph",
  configDefaults: erConfigDefaults,
  detector: (text) => detectEr(text),
  parse: (text, ctx) => {
    const caps = limits(ctx);
    return parseEr(text, {
      preprocessed: ctx.preprocessed,
      maxEdges: caps.maxEdges,
      maxNodes: caps.maxNodes,
      maxDepth: caps.maxDepth
    });
  },
  labels: erLabels,
  layout: (model, ctx) => layoutEr(model, ctx),
  render: (model, layout, ctx, w) => renderEr(model, layout, ctx, w),
  theme
};
export {
  er as default,
  er
};
