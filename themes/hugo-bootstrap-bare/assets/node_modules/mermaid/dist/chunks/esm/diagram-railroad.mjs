import {
  displayText
} from "./chunk-DCC7EXSZ.mjs";
import {
  RuleLexer,
  RuleParser,
  SKIP,
  textProbeMode,
  textStatements
} from "./chunk-T4GDGNTR.mjs";
import {
  accDescrValue,
  accTitleValue,
  oneLine,
  unquote
} from "./chunk-DVTCHOR2.mjs";
import "./chunk-JDRM4BCB.mjs";
import {
  RAILROAD_COLOUR_KEYS,
  keepsSpaces,
  layoutRailroad,
  railroadConfigDefaults
} from "./chunk-D7X5KKU2.mjs";
import "./chunk-IL6RMH45.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  STOP2 as STOP,
  isHex,
  kindSet,
  openSvgRoot
} from "./chunk-VWTZUDWZ.mjs";
import {
  AMP,
  APOSTROPHE,
  BANG,
  COLON,
  COMMA,
  CR,
  DASH,
  DEFAULT_LIMITS,
  DOT,
  DQUOTE,
  EQUALS,
  HASH,
  LBRACE,
  LBRACKET,
  LF,
  LIMIT_CODES,
  LOWER_A,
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
  UNDERSCORE,
  diagramStart,
  firstPartyDetects,
  isDigit,
  isLetter,
  isSpace,
  isWord,
  num,
  preprocess,
  resolveLimits,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-railroad/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /**
   * The notation's header keyword (`railroad-beta`, `railroad-ebnf-beta`, …), followed by `%%`,
   * a `\s` or the end. Case-sensitive, where v12's detection is not (D513).
   */
  Header: F,
  /** `title`, then a blank and the line to `%%` or its end; or `title` alone (`titleCase`). */
  Title: F + 1,
  /** `accTitle`, blanks, `:` and the line to `%%` or its end. */
  AccTitle: F + 2,
  /** `accDescr` with `:` and the line to `%%` or its end, or `accDescr {…}`. */
  AccDescr: F + 3,
  /**
   * A name: `[A-Z_a-z][\w-]*` (IR, EBNF, PEG) or `[A-Za-z][A-Za-z0-9-]*` (ABNF `rulename`).
   * Also an IR keyword followed by a name character (`sequenceX`).
   */
  Id: F + 4,
  /** `"…"` or `'…'` with `\` escapes (IR, EBNF, PEG), or `"[^"]*"` (ABNF). */
  String: F + 5,
  Equals: F + 6,
  Semi: F + 7,
  LParen: F + 8,
  RParen: F + 9,
  Comma: F + 10,
  // IR keywords, with no boundary before a non-name character (`choice(`).
  KwNonterminal: F + 11,
  KwZeroOrMore: F + 12,
  KwOneOrMore: F + 13,
  KwSequence: F + 14,
  KwOptional: F + 15,
  KwTerminal: F + 16,
  KwSpecial: F + 17,
  KwChoice: F + 18,
  // EBNF.
  /** `::=`. */
  Define: F + 19,
  Pipe: F + 20,
  LBracket: F + 21,
  RBracket: F + 22,
  LBrace: F + 23,
  RBrace: F + 24,
  /** `?` (EBNF and PEG), when no special sequence starts there (EBNF). */
  Question: F + 25,
  Star: F + 26,
  Plus: F + 27,
  /** `-` (EBNF), when no YAML block starts there. */
  Minus: F + 28,
  /** `? … ?` (EBNF): no `;` or `?` inside, and at least one non-blank. May span lines. */
  Special: F + 29,
  // ABNF (and `/` in PEG).
  Slash: F + 30,
  /** `%x41`, `%d65-90`, `%b1.0.1`: `%[xXdDbB]` and hex digits, `-` ranges and `.` lists. */
  NumVal: F + 31,
  /** `[0-9]*\*[0-9]*`: `*`, `1*`, `*3`, `2*5`. */
  Repeat: F + 32,
  /** `[0-9]+` not followed by `*`. */
  ExactRepeat: F + 33,
  // PEG.
  /** `<-`. */
  Arrow: F + 34,
  Amp: F + 35,
  Bang: F + 36,
  /** `.` (PEG's any character). */
  Dot: F + 37,
  // Hidden in v12: trivia here.
  /** A `---` … `---` block in the body. */
  Yaml: F + 38,
  /** `/* … *\/` (IR, EBNF). */
  BlockComment: F + 39,
  /** `(* … *)` (EBNF). */
  IsoComment: F + 40,
  /** `;` and at least one more character to the line end (ABNF): a comment, not a rule end. */
  SemiComment: F + 41,
  /** `#` to the line end (PEG). */
  HashComment: F + 42
};
var RAILROAD_TRIVIA = /* @__PURE__ */ kindSet(
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.Yaml,
  T.BlockComment,
  T.IsoComment,
  T.SemiComment,
  T.HashComment
);
var IrKind = {
  Header: T.Header,
  KwNonterminal: T.KwNonterminal,
  KwZeroOrMore: T.KwZeroOrMore,
  KwOneOrMore: T.KwOneOrMore,
  KwSequence: T.KwSequence,
  KwOptional: T.KwOptional,
  KwTerminal: T.KwTerminal,
  KwSpecial: T.KwSpecial,
  KwChoice: T.KwChoice,
  Equals: T.Equals,
  Semi: T.Semi,
  LParen: T.LParen,
  Comma: T.Comma,
  RParen: T.RParen,
  Title: T.Title,
  AccTitle: T.AccTitle,
  AccDescr: T.AccDescr,
  Id: T.Id,
  String: T.String,
  Yaml: T.Yaml,
  BlockComment: T.BlockComment
};
var EbnfKind = {
  Header: T.Header,
  Define: T.Define,
  Equals: T.Equals,
  Semi: T.Semi,
  Pipe: T.Pipe,
  Comma: T.Comma,
  IsoComment: T.IsoComment,
  LParen: T.LParen,
  RParen: T.RParen,
  LBracket: T.LBracket,
  RBracket: T.RBracket,
  LBrace: T.LBrace,
  RBrace: T.RBrace,
  Special: T.Special,
  Question: T.Question,
  Star: T.Star,
  Plus: T.Plus,
  Yaml: T.Yaml,
  Minus: T.Minus,
  Title: T.Title,
  AccTitle: T.AccTitle,
  AccDescr: T.AccDescr,
  Id: T.Id,
  String: T.String,
  BlockComment: T.BlockComment
};
var AbnfKind = {
  Header: T.Header,
  Equals: T.Equals,
  SemiComment: T.SemiComment,
  Semi: T.Semi,
  Slash: T.Slash,
  LParen: T.LParen,
  RParen: T.RParen,
  LBracket: T.LBracket,
  RBracket: T.RBracket,
  Title: T.Title,
  AccTitle: T.AccTitle,
  AccDescr: T.AccDescr,
  Id: T.Id,
  String: T.String,
  NumVal: T.NumVal,
  Repeat: T.Repeat,
  ExactRepeat: T.ExactRepeat,
  Yaml: T.Yaml
};
var PegKind = {
  Header: T.Header,
  Arrow: T.Arrow,
  Semi: T.Semi,
  Slash: T.Slash,
  Amp: T.Amp,
  Bang: T.Bang,
  Question: T.Question,
  Star: T.Star,
  Plus: T.Plus,
  LParen: T.LParen,
  RParen: T.RParen,
  Dot: T.Dot,
  Title: T.Title,
  AccTitle: T.AccTitle,
  AccDescr: T.AccDescr,
  Id: T.Id,
  String: T.String,
  Yaml: T.Yaml,
  HashComment: T.HashComment
};

// diagram-railroad/src/parser/lexer.ts
var OPTIONS = {
  accDescr: T.AccDescr,
  accTitle: T.AccTitle,
  title: T.Title,
  string: T.String,
  yaml: T.Yaml,
  trivia: RAILROAD_TRIVIA,
  charsPerToken: 4
};
var isWhite = (c) => c === SPACE || c === TAB || c === LF || c === CR;
var isIdStart = (c) => isLetter(c) || c === UNDERSCORE;
var isIdPart = (c) => isWord(c) || c === DASH;
var RailroadLexer = class extends RuleLexer {
  /** A `/*` (`[0]`) or `(*` (`[1]`) comment whose body starts at or after this is never closed. */
  commentFails = [Infinity, Infinity];
  constructor(src, from, view) {
    super(src, from, { ...view, text: placeholders(view.text) }, OPTIONS);
  }
  // --- Rules every grammar has --------------------------------------------------------------
  /**
   * The header keyword `${bare}-beta(?:(?=%%)|(?!\S))`, or bare `bare(?:(?=%%)|(?!\S))` at the
   * diagram start only (D946), as {@link T.Header}.
   */
  header(bare, p) {
    const beta = this.headerWord(`${bare}-beta`, p);
    if (beta >= 0) return beta;
    return this.seenToken ? -1 : this.headerWord(bare, p);
  }
  headerWord(word, p) {
    if (!this.text.startsWith(word, p)) return -1;
    const q = p + word.length;
    const c = this.text.charCodeAt(q);
    const ok = q >= this.n || isSpace(c) || c === PERCENT && this.isPercent(q + 1);
    return ok ? this.match(T.Header, q) : -1;
  }
  /** `[A-Z_a-z][\w-]*` at `p` (an identifier start): its end. */
  idEnd(p) {
    let j = p + 1;
    while (j < this.n && isIdPart(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** Whether `c` starts an IR, EBNF or PEG string. */
  static isQuote(c) {
    return c === DQUOTE || c === APOSTROPHE;
  }
  /**
   * The hidden rules every grammar ends with, in its order: whitespace `[\t \r\n]+` (skipped),
   * then YAML (when `yaml`: EBNF reaches it through `-` instead), DIRECTIVE and the `%%`
   * SINGLE_LINE_COMMENT. The `[\t ]*` the last two start with is always whitespace's.
   */
  hidden(p, c, yaml) {
    if (isWhite(c)) {
      let j = p + 1;
      while (j < this.n && isWhite(this.text.charCodeAt(j))) j++;
      return this.match(SKIP, j);
    }
    if (yaml && c === DASH) {
      const e = this.yaml(p);
      if (e >= 0) return e;
    }
    if (c === PERCENT && this.isPercent(p + 1)) {
      const e = this.directive(p);
      if (e >= 0) return e;
      return this.match(Kind.Comment, this.lineEnd(p + 2));
    }
    return -1;
  }
  /**
   * `\/\*[\s\S]*?\*\/` (`open` `/`) or `\(\*[\s\S]*?\*\)` (`open` `(`) at `p`, as `kind`: to the
   * first closer after the opener, or -1 when it is never closed.
   */
  comment(p, open, kind) {
    const { text } = this;
    if (text.charCodeAt(p) !== open || text.charCodeAt(p + 1) !== STAR) return -1;
    const k = open === SLASH ? 0 : 1;
    const body = p + 2;
    if (body >= (this.commentFails[k] ?? Infinity)) return -1;
    const close = text.indexOf(open === SLASH ? "*/" : "*)", body);
    if (close >= 0) return this.match(kind, close + 2);
    this.commentFails[k] = body;
    return -1;
  }
  // --- Scans --------------------------------------------------------------------------------
  isPercent(q) {
    return this.text.charCodeAt(q) === PERCENT;
  }
};
function placeholders(text) {
  return text.includes("#") ? text.replace(/#(\w+);/g, (_, name) => `\uFB02${name}\xB6`) : text;
}

// diagram-railroad/src/parser/abnf/lexer.ts
var PUNCTUATION = {
  [EQUALS]: T.Equals,
  [SLASH]: T.Slash,
  [LPAREN]: T.LParen,
  [RPAREN]: T.RParen,
  [LBRACKET]: T.LBracket,
  [RBRACKET]: T.RBracket
};
var isNamePart = (c) => isLetter(c) || isDigit(c) || c === DASH;
var isBase = (c) => {
  const lower = c | 32;
  return lower === 120 || lower === 100 || lower === 98;
};
function lexAbnf(src, from, view) {
  return new AbnfLexer(src, from, view).run();
}
var AbnfLexer = class extends RailroadLexer {
  scan(p, c = this.text.charCodeAt(p)) {
    if (isLetter(c)) {
      const e = this.header("railroad-abnf", p);
      if (e >= 0) return e;
    }
    if (c === SEMI) {
      const end = this.lineEnd(p + 1);
      return end > p + 1 ? this.match(T.SemiComment, end) : this.match(T.Semi, p + 1);
    }
    const kind = PUNCTUATION[c];
    if (kind !== void 0) return this.match(kind, p + 1);
    if (isLetter(c)) {
      const e = this.accessibility(p);
      if (e >= 0) return e;
      let j = p + 1;
      while (j < this.n && isNamePart(this.text.charCodeAt(j))) j++;
      return this.match(T.Id, j);
    }
    if (c === DQUOTE) {
      const close = this.text.indexOf('"', p + 1);
      if (close >= 0) return this.match(T.String, close + 1);
    }
    if (c === PERCENT) {
      const e = this.numVal(p);
      if (e >= 0) return e;
    }
    if (isDigit(c) || c === STAR) return this.repeat(p);
    return this.hidden(p, c, true);
  }
  /** ABNF_NUMVAL: `%[xXdDbB][0-9A-Fa-f]+(?:-[0-9A-Fa-f]+|\.[0-9A-Fa-f]+)*`. */
  numVal(p) {
    const { text } = this;
    if (!isBase(text.charCodeAt(p + 1))) return -1;
    let j = this.hex(p + 2);
    if (j === p + 2) return -1;
    for (; ; ) {
      const c = text.charCodeAt(j);
      if (c !== DASH && c !== DOT) break;
      const k = this.hex(j + 1);
      if (k === j + 1) break;
      j = k;
    }
    return this.match(T.NumVal, j);
  }
  /** The end of the run of hex digits from `q`. */
  hex(q) {
    let j = q;
    while (j < this.n && isHex(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** ABNF_REPEAT `[0-9]*\*[0-9]*`, else ABNF_EXACT_REPEAT `[0-9]+`, at a digit or `*`. */
  repeat(p) {
    const { text, n } = this;
    let j = p;
    while (j < n && isDigit(text.charCodeAt(j))) j++;
    if (text.charCodeAt(j) !== STAR) return this.match(T.ExactRepeat, j);
    j++;
    while (j < n && isDigit(text.charCodeAt(j))) j++;
    return this.match(T.Repeat, j);
  }
};

// diagram-railroad/src/parser/ebnf/lexer.ts
var PUNCTUATION2 = {
  [EQUALS]: T.Equals,
  [SEMI]: T.Semi,
  [PIPE]: T.Pipe,
  [COMMA]: T.Comma,
  [RPAREN]: T.RParen,
  [LBRACKET]: T.LBracket,
  [RBRACKET]: T.RBracket,
  [LBRACE]: T.LBrace,
  [RBRACE]: T.RBrace,
  [STAR]: T.Star,
  [PLUS]: T.Plus
};
function lexEbnf(src, from, view) {
  return new EbnfLexer(src, from, view).run();
}
var EbnfLexer = class extends RailroadLexer {
  scan(p, c = this.text.charCodeAt(p)) {
    if (isIdStart(c)) {
      const e2 = this.header("railroad-ebnf", p);
      if (e2 >= 0) return e2;
    }
    if (c === COLON && this.text.startsWith("::=", p)) return this.match(T.Define, p + 3);
    if (c === LPAREN) {
      const e2 = this.comment(p, LPAREN, T.IsoComment);
      return e2 >= 0 ? e2 : this.match(T.LParen, p + 1);
    }
    if (c === QUESTION) {
      const e2 = this.special(p);
      return e2 >= 0 ? e2 : this.match(T.Question, p + 1);
    }
    if (c === DASH) {
      const e2 = this.yaml(p);
      return e2 >= 0 ? e2 : this.match(T.Minus, p + 1);
    }
    const kind = PUNCTUATION2[c];
    if (kind !== void 0) return this.match(kind, p + 1);
    if (isIdStart(c)) {
      const e2 = this.accessibility(p);
      if (e2 >= 0) return e2;
      return this.match(T.Id, this.idEnd(p));
    }
    if (RailroadLexer.isQuote(c)) {
      const e2 = this.string(p, c);
      if (e2 >= 0) return e2;
    }
    const e = this.hidden(p, c, false);
    if (e >= 0) return e;
    return this.comment(p, SLASH, T.BlockComment);
  }
  /**
   * EBNF_SPECIAL_SEQUENCE: `\?(?=[^?;]*[^?\s;][^?;]*\?)[^?;]*\?`: the `?` at `p` to the next
   * `?`, with no `;` between and something other than `\s` inside. The scan stops at the next
   * `?` or `;`, so the scans from every `?` read the text about once.
   */
  special(p) {
    const { text, n } = this;
    let filled = false;
    for (let j = p + 1; j < n; j++) {
      const c = text.charCodeAt(j);
      if (c === SEMI) return -1;
      if (c === QUESTION) return filled ? this.match(T.Special, j + 1) : -1;
      if (!filled && !isSpace(c)) filled = true;
    }
    return -1;
  }
};

// diagram-railroad/src/parser/ir/lexer.ts
var KEYWORDS = [
  ["nonterminal", T.KwNonterminal],
  ["zeroOrMore", T.KwZeroOrMore],
  ["oneOrMore", T.KwOneOrMore],
  ["sequence", T.KwSequence],
  ["optional", T.KwOptional],
  ["terminal", T.KwTerminal],
  ["special", T.KwSpecial],
  ["choice", T.KwChoice]
];
function lexIr(src, from, view) {
  return new IrLexer(src, from, view).run();
}
var IrLexer = class extends RailroadLexer {
  scan(p, c = this.text.charCodeAt(p)) {
    if (isIdStart(c)) {
      const e2 = this.header("railroad", p);
      if (e2 >= 0) return e2;
      for (const [word, kind] of KEYWORDS) {
        if (!this.text.startsWith(word, p)) continue;
        const id = this.idEnd(p);
        return id > p + word.length ? this.match(T.Id, id) : this.match(kind, p + word.length);
      }
    }
    if (c === EQUALS) return this.match(T.Equals, p + 1);
    if (c === SEMI) return this.match(T.Semi, p + 1);
    if (c === LPAREN) return this.match(T.LParen, p + 1);
    if (c === COMMA) return this.match(T.Comma, p + 1);
    if (c === RPAREN) return this.match(T.RParen, p + 1);
    if (isIdStart(c)) {
      const e2 = this.accessibility(p);
      if (e2 >= 0) return e2;
      return this.match(T.Id, this.idEnd(p));
    }
    if (RailroadLexer.isQuote(c)) {
      const e2 = this.string(p, c);
      if (e2 >= 0) return e2;
    }
    const e = this.hidden(p, c, true);
    if (e >= 0) return e;
    return this.comment(p, SLASH, T.BlockComment);
  }
};

// diagram-railroad/src/parser/peg/lexer.ts
var PUNCTUATION3 = {
  [SEMI]: T.Semi,
  [SLASH]: T.Slash,
  [AMP]: T.Amp,
  [BANG]: T.Bang,
  [QUESTION]: T.Question,
  [STAR]: T.Star,
  [PLUS]: T.Plus,
  [LPAREN]: T.LParen,
  [RPAREN]: T.RParen,
  [DOT]: T.Dot
};
function lexPeg(src, from, view) {
  return new PegLexer(src, from, view).run();
}
var PegLexer = class extends RailroadLexer {
  scan(p, c = this.text.charCodeAt(p)) {
    if (isIdStart(c)) {
      const e2 = this.header("railroad-peg", p);
      if (e2 >= 0) return e2;
    }
    if (c === LT && this.text.charCodeAt(p + 1) === DASH) return this.match(T.Arrow, p + 2);
    const kind = PUNCTUATION3[c];
    if (kind !== void 0) return this.match(kind, p + 1);
    if (isIdStart(c)) {
      const e2 = this.accessibility(p);
      if (e2 >= 0) return e2;
      return this.match(T.Id, this.idEnd(p));
    }
    if (RailroadLexer.isQuote(c)) {
      const e2 = this.string(p, c);
      if (e2 >= 0) return e2;
    }
    const e = this.hidden(p, c, true);
    if (e >= 0) return e;
    return c === HASH ? this.match(T.HashComment, this.lineEnd(p + 1)) : -1;
  }
};

// diagram-railroad/src/parser/lexers.ts
var LEXERS = {
  railroad: lexIr,
  railroadEbnf: lexEbnf,
  railroadAbnf: lexAbnf,
  railroadPeg: lexPeg
};

// diagram-railroad/src/parser/convert.ts
var ESCAPES = { n: "\n", r: "\r", t: "	" };
function decodeEscaped(image) {
  return unquote(image, ESCAPES, true);
}
function stringValue(notation, image) {
  return notation === "railroadAbnf" ? image.slice(1, -1) : decodeEscaped(image);
}
function specialValue(image) {
  return image.slice(1, -1).trim();
}
function quoted(text) {
  const q = text[0];
  return (q === '"' || q === "'") && text.endsWith(q);
}
function titleValue(notation, image) {
  const value = oneLine(image.slice(image.indexOf("title") + 5));
  if (!quoted(value)) return value;
  return stringValue(notation, value);
}
function repeatBounds(text) {
  const star = text.indexOf("*");
  if (star < 0) {
    const n = Number.parseInt(text, 10);
    return { min: n, max: n };
  }
  const lo = text.slice(0, star);
  const hi = text.slice(star + 1);
  return {
    min: lo ? Number.parseInt(lo, 10) : 0,
    max: hi ? Number.parseInt(hi, 10) : Infinity
  };
}

// diagram-railroad/src/parser/detect.ts
var RAILROAD_HEADERS = [
  ["railroad", "railroad"],
  ["railroadEbnf", "railroad-ebnf"],
  ["railroadAbnf", "railroad-abnf"],
  ["railroadPeg", "railroad-peg"]
];
var LOWER_Z = 122;
var CASE_BIT = 32;
var WORD_OR_DASH = /[\w-]/;
function startsWithIgnoringCase(text, word) {
  for (let i = 0; i < word.length; i++) {
    const c = text.charCodeAt(i);
    const h = word.charCodeAt(i);
    if (c !== h && !(h >= LOWER_A && h <= LOWER_Z && c === h - CASE_BIT)) return false;
  }
  return true;
}
function matchesHeader(text, bare) {
  if (startsWithIgnoringCase(text, `${bare}-beta`)) return true;
  return startsWithIgnoringCase(text, bare) && !WORD_OR_DASH.test(text.charAt(bare.length)) && !(bare === "railroad" && text.startsWith("%%{", bare.length));
}
function detectRailroad(src, pre = preprocess(src)) {
  const detects = firstPartyDetects(src, diagramStart(src, pre), pre);
  for (const [notation, header] of RAILROAD_HEADERS) {
    if (detects((t) => matchesHeader(t, header))) return notation;
  }
  return void 0;
}

// diagram-railroad/src/parser/tree.ts
function literalSpecial(text, range) {
  return { ...leaf("special", text, range), literal: true };
}
function leaf(type, text, range) {
  return { type, range, text, min: 0, max: 0, children: [], height: 1 };
}
var above = (items) => 1 + items.reduce((h, d) => Math.max(h, d.height), 0);
var span = (items) => ({
  start: items[0]?.range.start ?? 0,
  end: items[items.length - 1]?.range.end ?? 0
});
function sequence(items, range = span(items)) {
  if (items.length === 1 && items[0]) return items[0];
  return {
    type: "sequence",
    range,
    text: "",
    min: 0,
    max: 0,
    children: items,
    height: above(items)
  };
}
function choice(items, range = span(items)) {
  if (items.length === 1 && items[0]) return items[0];
  return { type: "choice", range, text: "", min: 0, max: 0, children: items, height: above(items) };
}
function optional(item, range) {
  return {
    type: "optional",
    range,
    text: "",
    min: 0,
    max: 0,
    children: [item],
    height: item.height + 1
  };
}
function repetition(item, min, max, range) {
  return {
    type: "repetition",
    range,
    text: "",
    min,
    max,
    children: [item],
    height: item.height + 1
  };
}
function build(d, id) {
  const kids = d.children.map((c, k) => build(c, `${id}/${k}`));
  const ast = { id, type: d.type, range: d.range };
  if (kids.length > 0) ast.children = kids.map((k) => k[1]);
  const nodes = kids.map((k) => k[0]);
  const first = nodes[0];
  let node;
  switch (d.type) {
    case "terminal":
      node = { type: "terminal", astId: id, value: d.text };
      break;
    case "nonterminal":
      node = { type: "nonterminal", astId: id, name: d.text };
      break;
    case "special":
      node = { type: "special", astId: id, text: d.text, ...d.literal ? { literal: true } : {} };
      break;
    case "sequence":
      node = { type: "sequence", astId: id, elements: nodes };
      break;
    case "choice":
      node = { type: "choice", astId: id, alternatives: nodes };
      break;
    case "optional":
      node = { type: "optional", astId: id, element: first };
      break;
    case "repetition":
      node = { type: "repetition", astId: id, element: first, min: d.min, max: d.max };
      break;
  }
  return [node, ast];
}

// diagram-railroad/src/parser/parser.ts
var RULE_SYMBOL = "rule";
var TEXT = [T.Title, T.AccTitle, T.AccDescr];
var EMPTY_ENDS = [T.Pipe, T.Slash, T.Semi, T.RParen, T.RBracket, T.RBrace];
var OPERAND = {
  [T.Minus]: "`-` needs an element after it",
  [T.Comma]: "`,` needs an element after it",
  [T.Repeat]: "a repeat needs an element after it",
  [T.ExactRepeat]: "a repeat needs an element after it",
  [T.Amp]: "`&` needs an element after it",
  [T.Bang]: "`!` needs an element after it"
};
var NESTING_GUARD = 500;
var RULE_START = -1;
var TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
var PROBE_FOLLOWS = kindSet(
  T.Equals,
  T.Semi,
  T.LParen,
  T.RParen,
  T.Comma,
  T.Define,
  T.Pipe,
  T.LBracket,
  T.RBracket,
  T.LBrace,
  T.RBrace,
  T.Question,
  T.Star,
  T.Plus,
  T.Minus,
  T.Slash,
  T.Arrow,
  T.Amp,
  T.Bang,
  T.Dot,
  T.String,
  T.Special
);
var probeMode = /* @__PURE__ */ textProbeMode({
  texts: TEXTS,
  accDescr: T.AccDescr,
  string: T.String
});
function grammar(notation) {
  return {
    lex: LEXERS[notation],
    trivia: RAILROAD_TRIVIA,
    probeFollows: PROBE_FOLLOWS,
    probeMode
  };
}
var RailroadParser = class extends RuleParser {
  constructor(src, notation, options, computed) {
    super(
      src,
      options.preprocessed ?? computed ?? preprocess(src),
      !options.preprocessed,
      grammar(notation),
      options.probe
    );
    this.notation = notation;
    this.options = options;
    this.headerWord = RAILROAD_HEADERS.find(([n]) => n === notation)?.[1] ?? "railroad";
    this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
  }
  children = [];
  rules = [];
  /** Rules per name so far, for the ids' `@n` and duplicate warnings, and the first's range. */
  named = /* @__PURE__ */ new Map();
  maxDepth;
  /** Groups and calls open around the current token, for {@link NESTING_GUARD}. */
  nest = 0;
  /** Whether the rule being read has its name and `=` read. */
  defined = false;
  /** Whether the next recovery skips the rest of a failed rule whose symbols are kept. */
  skipNames = false;
  /** The last value of each (Langium's assignments: the last one wins, an empty one too). */
  texts = { title: "", accTitle: "", accDescr: "" };
  /** The notation's header keyword (`railroad-beta`, …). */
  headerWord;
  parse() {
    this.statement(() => this.header());
    this.headerStatements();
    this.ruleList();
    return this.finish(
      { notation: this.notation, rules: Object.freeze(this.rules) },
      this.texts,
      this.children,
      this.options
    );
  }
  // ---- tokens -------------------------------------------------------------------------
  span(from, to) {
    return { start: this.range(from).start, end: this.range(to).end };
  }
  /**
   * Token `j`'s text as a terminal, nonterminal or rule name draws it, which is as written (D710,
   * amending D563): each `#name;` code is its character, as v12 drew it, and an `&name;` the
   * author typed stays as written. `convert` is a string's value conversion.
   */
  written(j = this.i, convert) {
    const { start, end } = this.range(j);
    return displayText(this.src, start, end, this.view, convert);
  }
  /** Whether token `j` is a name followed by the notation's `=`: the start of a rule. */
  startsRule(j = this.i) {
    return this.kind(j) === T.Id && this.defines.includes(this.kind(j + 1));
  }
  /**
   * `d`, unless its tree is deeper than `maxDepth` levels: then the limit's error, and stop the
   * rule (so each rule that is too deep has its own error).
   */
  deep(d) {
    if (d.height <= this.maxDepth) return d;
    this.st.diagnostics.error(
      LIMIT_CODES.maxDepth,
      `Expressions are nested ${d.height} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`,
      d.range
    );
    throw STOP;
  }
  /**
   * Read a nested expression with `read` (a group's or a call's contents). Only the levels the
   * model draws count towards `maxDepth` ({@link deep}); the groups open are counted against a
   * stack guard (the larger of `maxDepth` and {@link NESTING_GUARD}) before reading, so deep
   * nesting never exhausts the stack.
   */
  nested(at, read) {
    this.nest++;
    try {
      const guard = Math.max(this.maxDepth, NESTING_GUARD);
      if (this.nest > guard) {
        this.st.diagnostics.error(
          LIMIT_CODES.maxDepth,
          `Groups are nested more than ${guard} deep here, more than the parser reads.`,
          at
        );
        throw STOP;
      }
      return read();
    } finally {
      this.nest--;
    }
  }
  /**
   * Where an element should start: the current token, unless it starts the next rule, which
   * cut this one short. Then report the missing element where it goes, after the last token.
   */
  startElement(want) {
    this.tested(want);
    if (this.startsRule() || this.kind() === Kind.EOF) this.fail(want, void 0, this.gap());
  }
  /** Zero-width, right after the last token read. */
  gap() {
    const at = this.range(this.i - 1).end;
    return { start: at, end: at };
  }
  /** A nonterminal's name: a reference to the rule of that name (D517). */
  reference(name, range) {
    this.st.symbol(name, RULE_SYMBOL, range, "ref");
  }
  // ---- errors and recovery ------------------------------------------------------------
  /**
   * Report what was found where one of `want` was expected, then stop the rule. `where` is the
   * current token, or the gap after the last one where the rule was cut short.
   */
  fail(want, hint, where = this.range()) {
    if (this.kind() === Kind.Error) this.badCharacters(this.range());
    const d = this.st.diagnostics.unexpected(
      "UNEXPECTED",
      where,
      this.expected.names(want),
      this.found()
    );
    const why = hint ?? this.explain(want);
    if (why) d.message = `${d.message.slice(0, -1)}; ${why}.`;
    throw STOP;
  }
  /**
   * Why the current token cannot go where the parser is, when there is more to say than what
   * it expected: a rule that starts without its `;` before it, a header statement among the
   * rules, a name that starts with `title`. Subclasses add their notation's own.
   */
  explain(want) {
    const k = this.kind();
    if (want.includes(T.Semi) && this.startsRule()) return "every rule ends with `;`";
    if (k === T.Title && this.kind(this.i + 1) === T.Id && this.range(this.i + 1).start === this.range().end) {
      return `a name that starts with \`title\` reads as a \`title\` line, so \`${this.raw()}${this.raw(this.i + 1)}\` cannot be a name; rename it`;
    }
    if (want.includes(T.String) && want.includes(T.Id)) {
      const before = this.kind(this.i - 1);
      const operand = OPERAND[before];
      if (operand) return operand;
      if (this.defines.includes(before))
        return `a rule needs a definition after \`${this.raw(this.i - 1)}\``;
      if (EMPTY_ENDS.includes(k) || this.startsRule()) return "an alternative cannot be empty";
    }
    if (TEXT.includes(k)) {
      return `\`${TEXTS[k]?.word ?? "title"}\` goes on its own line after \`${this.headerWord}\`, before the rules`;
    }
    if (k === T.Header) return `a diagram has one \`${this.headerWord}\`, at its start`;
    return void 0;
  }
  /**
   * Text no token rule matched: an unclosed string or comment, an `accDescr {` with no `}`, or
   * stray characters.
   */
  badCharacters(where) {
    const { st } = this;
    const text = this.raw();
    const q = text[0];
    if (q === '"' || q === "'" && this.notation !== "railroadAbnf") {
      st.diagnostics.error(
        "UNCLOSED_STRING",
        `Unclosed string: the \`${q}\` has no closing \`${q}\`. Add \`${q}\` after the text.`,
        where,
        { expected: [`\`${q}\``] }
      );
      throw STOP;
    }
    const open = this.src.slice(where.start, where.start + 2);
    if (open === "/*") {
      st.diagnostics.error(
        "UNCLOSED_COMMENT",
        "Unclosed comment: the `/*` has no closing `*/`.",
        where,
        { expected: ["`*/`"] }
      );
      throw STOP;
    }
    const shown = text.length > 24 ? `${text.slice(0, 24)}\u2026` : text;
    st.diagnostics.error(
      "UNEXPECTED_CHARACTER",
      `Unexpected character \`${shown}\`${this.characterHint(text)}.`,
      where
    );
    throw STOP;
  }
  /** What to add after "Unexpected character `…`": `; ` and a hint, or nothing. */
  characterHint(_text) {
    return "";
  }
  /**
   * Skip to where the next rule can start (R-PARSE-4): past the next `;`, or at a name followed
   * by `=` (the rule before it lacks its `;`), or the end.
   */
  recover() {
    this.probe?.freeze();
    const names = this.skipNames;
    this.skipNames = false;
    for (; ; ) {
      const k = this.kind();
      if (k === Kind.EOF || this.startsRule()) return;
      if (names) this.skippedName();
      this.i++;
      if (k === T.Semi) return;
    }
  }
  /**
   * A name in the skipped rest of a failed rule ({@link RailroadParseOptions.keepFailedRules}):
   * a name (EBNF, ABNF, PEG) or the string of `nonterminal("…")` (IR) is a reference; an IR name
   * anywhere else is recorded over the character before it too, so the service cannot rename it.
   */
  skippedName() {
    const k = this.kind();
    const r = this.range();
    if (this.notation !== "railroad") {
      if (k === T.Id) this.reference(this.written(), r);
    } else if (k === T.String) {
      if (this.kind(this.i - 1) === T.LParen && this.kind(this.i - 2) === T.KwNonterminal)
        this.reference(
          this.written(this.i, (s) => stringValue("railroad", s)),
          {
            start: r.start + 1,
            end: Math.max(r.start + 1, r.end - 1)
          }
        );
    } else if (k === T.Id) {
      this.reference(this.written(), { start: Math.max(0, r.start - 1), end: r.end });
    }
  }
  // ---- rules --------------------------------------------------------------------------
  /** The header keyword. One that is misspelt or in the wrong case is reported and skipped. */
  header() {
    this.tested([T.Header]);
    const k = this.kind();
    if (k === T.Header) {
      const range = this.range(this.i++);
      this.st.statement("header", range);
      this.children.push({ id: "railroad", type: "Header", range });
      return;
    }
    const word = this.headerWord;
    const text = this.raw();
    const found = this.found();
    const where = this.range();
    const lower = text.toLowerCase();
    if (k === Kind.EOF || !this.startsRule() && lower.startsWith(word)) {
      if (k !== Kind.EOF) this.i++;
      let why = `put a blank or a line break after \`${word}\``;
      if (this.isWrongCaseHeader(text, lower, word)) {
        why = `mermaid@12 detects the diagram whatever the case, then its parser reads the keyword in lower case only: write \`${word}\``;
      } else if (k === Kind.EOF) why = `a diagram starts with \`${word}\``;
      this.st.diagnostics.error(
        "UNEXPECTED",
        `Expected \`${word}\`, got ${found}; ${why}.`,
        where,
        { expected: [`\`${word}\``] }
      );
      return;
    }
    if (!this.startsRule() && !TEXT.includes(k)) this.i++;
    this.st.diagnostics.error(
      "UNEXPECTED",
      `Expected \`${word}\`, got ${found}; a diagram starts with \`${word}\`.`,
      where,
      { expected: [`\`${word}\``] }
    );
  }
  /** Whether `text` is the header keyword (or its `-beta` alias) written in another case. */
  isWrongCaseHeader(text, lower, word) {
    const beta = `${word}-beta`;
    return text !== word && text !== beta && (lower === word || lower === beta);
  }
  /** `(TITLE | ACC_TITLE | ACC_DESCR)*` after the header. */
  headerStatements() {
    for (; ; ) {
      this.tested(TEXT);
      const k = this.kind();
      if (!TEXT.includes(k)) return;
      this.text(k);
    }
  }
  /** `(TITLE | ACC_TITLE | ACC_DESCR)`: one header statement. */
  text(k) {
    const j = this.i++;
    const image = this.raw(j);
    const type = TEXTS[k]?.type ?? "Title";
    const range = this.range(j);
    let text;
    if (type === "Title") text = this.texts.title = titleValue(this.notation, image);
    else if (type === "AccTitle") text = this.texts.accTitle = accTitleValue(image);
    else text = this.texts.accDescr = accDescrValue(image);
    const word = TEXTS[k]?.word ?? "title";
    const node = { id: this.id(word), type, range, text };
    this.children.push(node);
    this.st.statement(word, range);
  }
  /** `Rule*` and the end of the text. */
  ruleList() {
    for (; ; ) {
      this.tested([T.Id, Kind.EOF]);
      const k = this.kind();
      if (k === Kind.EOF) return;
      const before = this.i;
      this.statement(() => {
        if (k !== T.Id) this.fail([RULE_START, Kind.EOF]);
        this.rule();
      });
      if (this.i === before && this.kind() !== Kind.EOF) this.i++;
    }
  }
  /**
   * `NAME <define> <definition> ';'`. A rule that fails leaves no trace but its diagnostic: no
   * model rule, no AST node and no symbols (its name and references are dropped), unless
   * `keepFailedRules` keeps its symbols for the language service.
   */
  rule() {
    const symbols = this.st.symbols.length;
    this.defined = false;
    try {
      this.ruleBody();
    } catch (error) {
      if (this.options.keepFailedRules && this.ruleDefined()) this.skipNames = true;
      else this.st.symbols.length = symbols;
      throw error;
    }
  }
  /** Whether the rule being read had its name and `=` read (set as `ruleBody` reads it). */
  ruleDefined() {
    return this.defined;
  }
  ruleBody() {
    const n = this.i++;
    const name = this.written(n);
    const nameRange = this.range(n);
    this.st.symbol(name, RULE_SYMBOL, nameRange, "def");
    this.tested(this.defines);
    if (!this.defines.includes(this.kind())) this.fail(this.defines);
    this.i++;
    this.defined = true;
    const draft = this.definition();
    this.tested([T.Semi]);
    if (this.kind() !== T.Semi && (this.startsRule() || this.kind() === Kind.EOF)) {
      this.fail([T.Semi], void 0, this.gap());
    }
    const semi = this.expect(T.Semi);
    const range = this.span(n, semi);
    this.st.statement("rule", range);
    const seen = this.named.get(name);
    const count = (seen?.count ?? 0) + 1;
    this.named.set(name, { count, range: seen?.range ?? nameRange });
    if (seen) {
      this.st.diagnostics.warning(
        "RAILROAD_DUPLICATE_RULE",
        `The rule \`${name}\` is already defined: both definitions are drawn.`,
        nameRange,
        { related: [{ message: "First defined here.", range: seen.range }] }
      );
    }
    const astId = count === 1 ? `rule:${name}` : `rule:${name}@${count}`;
    const [definition, expression] = build(draft, `${astId}/0`);
    this.rules.push(Object.freeze({ name, astId, definition, range }));
    this.children.push({ id: astId, type: "Rule", range, name, nameRange, children: [expression] });
  }
};

// diagram-railroad/src/parser/notation.ts
var GROUP_CLOSER = {
  [T.LParen]: T.RParen,
  [T.LBracket]: T.RBracket,
  [T.LBrace]: T.RBrace
};
var NotationParser = class extends RailroadParser {
  /**
   * Read a primary expression: `String` terminal, `Id` nonterminal, an optional notation-specific
   * atom (`extra`), or a grouped sub-expression (`(...)`, `[...]`, `{...}`) allowed by `want`.
   */
  primaryAtom(want, readGroup, extra) {
    this.startElement(want);
    const k = this.kind();
    const j = this.i;
    const range = this.range();
    if (k === T.String) {
      this.i++;
      return leaf(
        "terminal",
        this.written(j, (s) => stringValue(this.notation, s)),
        range
      );
    }
    if (k === T.Id) {
      this.i++;
      const name = this.written(j);
      this.reference(name, range);
      return leaf("nonterminal", name, range);
    }
    const other = extra?.(k, j, range);
    if (other) return other;
    const closer = GROUP_CLOSER[k];
    if (closer === void 0 || !want.includes(k)) this.fail(want);
    this.i++;
    const inner = this.nested(range, readGroup);
    const close = this.expect(closer);
    if (k === T.LParen) return inner;
    const whole = this.span(j, close);
    return this.deep(
      k === T.LBracket ? optional(inner, whole) : repetition(inner, 0, Infinity, whole)
    );
  }
  /** Wrap `inner` in `?` (`Question`) or `+`/`*` (`Plus`/`Star`). */
  quantified(inner, opKind, range) {
    if (opKind === T.Question) return this.deep(optional(inner, range));
    return this.deep(repetition(inner, opKind === T.Plus ? 1 : 0, Infinity, range));
  }
};

// diagram-railroad/src/parser/abnf/parser.ts
var REPEATS = [T.Repeat, T.ExactRepeat];
var PRIMARY = [T.String, T.NumVal, T.Id, T.LParen, T.LBracket];
var ELEMENT = [...REPEATS, ...PRIMARY];
var AFTER_ELEMENT = [...ELEMENT, T.Slash];
var EXPECTED = new ExpectedTable([
  ["`railroad-abnf` (or `railroad-abnf-beta`)", [T.Header]],
  ['a rule such as `name = "a" ;`', [RULE_START]],
  ["`=`", [T.Equals]],
  [
    'a string in quotes, such as `"a"`, a value such as `%x41`, or a rule name',
    [T.String, T.NumVal, T.Id]
  ],
  ["a repeat such as `1*` or `2*4`", REPEATS],
  ["a group in `( )` or `[ ]`", [T.LParen, T.LBracket]],
  ["`/` and another alternative", [T.Slash]],
  ["`)`", [T.RParen]],
  ["`]`", [T.RBracket]],
  ["`;` at the end of the rule", [T.Semi]],
  ["the end of the text", [Kind.EOF]]
]);
var AbnfParser = class extends NotationParser {
  defines = [T.Equals];
  expected = EXPECTED;
  constructor(src, options, computed) {
    super(src, "railroadAbnf", options, computed);
  }
  definition() {
    return this.alternation();
  }
  /** `Concatenation ('/' Concatenation)*` */
  alternation() {
    const items = [this.concatenation()];
    while (this.kind() === T.Slash) {
      this.i++;
      items.push(this.concatenation());
    }
    return this.deep(choice(items));
  }
  /** `Element+`: the elements run on while the next token can start one. */
  concatenation() {
    const items = [this.element()];
    for (; ; ) {
      this.tested(AFTER_ELEMENT);
      if (!ELEMENT.includes(this.kind()) || this.startsRule()) break;
      items.push(this.element());
    }
    return this.deep(sequence(items));
  }
  /** `(REPEAT | EXACT_REPEAT)? Primary` */
  element() {
    this.startElement(ELEMENT);
    if (!REPEATS.includes(this.kind())) return this.primary();
    const r = this.i++;
    const inner = this.primary();
    const { min, max } = repeatBounds(this.raw(r));
    const range = this.span(r, this.i - 1);
    if (min === 0 && max === 1) return this.deep(optional(inner, range));
    return this.deep(repetition(inner, min, max, range));
  }
  /** `STRING | NUMVAL | NAME | '(' Alternation ')' | '[' Alternation ']'` */
  primary() {
    return this.primaryAtom(
      PRIMARY,
      () => this.alternation(),
      (k, j, range) => {
        if (k !== T.NumVal) return void 0;
        this.i++;
        return leaf("terminal", this.written(j), range);
      }
    );
  }
  explain(want) {
    if (want.includes(T.Semi) && this.commentBefore()) {
      return "in ABNF a `;` followed by more text on its line starts a comment, so end each rule with `;` at the end of its line";
    }
    return super.explain(want);
  }
  /** Whether a `;` comment is the last token before the current one. */
  commentBefore() {
    const at = this.range().start;
    const { full } = this;
    let lo = 0;
    let hi = full.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if ((full.start[mid] ?? 0) < at) lo = mid + 1;
      else hi = mid;
    }
    return lo > 0 && full.kind[lo - 1] === T.SemiComment;
  }
  characterHint(text) {
    if (text.startsWith("_")) return "; an ABNF rule name has letters, digits and `-` only";
    if (text.startsWith("'")) return "; ABNF strings are written in double quotes";
    if (text.startsWith("<")) return "; ABNF prose values (`<\u2026>`) are not supported";
    return "";
  }
};

// diagram-railroad/src/parser/ebnf/parser.ts
var OPENERS = [T.LParen, T.LBracket, T.LBrace];
var PRIMARY2 = [T.String, T.Id, T.Special, ...OPENERS];
var POSTFIX = [T.Question, T.Star, T.Plus, T.Minus];
var AFTER_TERM = [...POSTFIX, T.Comma, ...PRIMARY2, T.Pipe];
var EXPECTED2 = new ExpectedTable([
  ["`railroad-ebnf` (or `railroad-ebnf-beta`)", [T.Header]],
  ['a rule such as `name = "a" ;`', [RULE_START]],
  ["`=` or `::=`", [T.Equals, T.Define]],
  ['a string in quotes, such as `"a"`, or a rule name', [T.String, T.Id]],
  ["a special sequence such as `? any character ?`", [T.Special]],
  ["a group in `( )`, `[ ]` or `{ }`", OPENERS],
  ["`?`, `*`, `+` or `-` after an element", POSTFIX],
  ["`,` and another element", [T.Comma]],
  ["`|` and another alternative", [T.Pipe]],
  ["`)`", [T.RParen]],
  ["`]`", [T.RBracket]],
  ["`}`", [T.RBrace]],
  ["`;` at the end of the rule", [T.Semi]],
  ["the end of the text", [Kind.EOF]]
]);
var EbnfParser = class extends NotationParser {
  defines = [T.Equals, T.Define];
  expected = EXPECTED2;
  constructor(src, options, computed) {
    super(src, "railroadEbnf", options, computed);
  }
  definition() {
    return this.choice();
  }
  /** `Sequence ('|' Sequence)*` */
  choice() {
    const items = [this.sequence()];
    while (this.kind() === T.Pipe) {
      this.i++;
      items.push(this.sequence());
    }
    return this.deep(choice(items));
  }
  /** `Term (','? Term)*`: the terms run on while the next token can start one. */
  sequence() {
    const items = [this.term()];
    for (; ; ) {
      this.tested(AFTER_TERM);
      const k = this.kind();
      if (k === T.Comma) {
        this.i++;
        items.push(this.term());
      } else if (PRIMARY2.includes(k) && !this.startsRule()) {
        items.push(this.term());
      } else break;
    }
    return this.deep(sequence(items));
  }
  /** `Primary Postfix*`, each postfix wrapping what is before it. */
  term() {
    const start = this.range().start;
    let d = this.primary();
    for (; ; ) {
      this.tested(POSTFIX);
      const k = this.kind();
      if (!POSTFIX.includes(k)) return d;
      const op = this.range(this.i++);
      if (k === T.Minus) {
        const except = this.primary();
        const range = { start, end: this.range(this.i - 1).end };
        d = this.deep(sequence([d, leaf("terminal", "-", op), except], range));
      } else {
        d = this.quantified(d, k, { start, end: op.end });
      }
    }
  }
  /** `STRING | ID | SPECIAL | '(' Choice ')' | '[' Choice ']' | '\{' Choice '\}'` */
  primary() {
    return this.primaryAtom(
      PRIMARY2,
      () => this.choice(),
      (k, j, range) => {
        if (k !== T.Special) return void 0;
        this.i++;
        return leaf("special", specialValue(this.raw(j)), range);
      }
    );
  }
  characterHint(text) {
    if (text.startsWith("#")) return "; EBNF has no `#` comments: write `(* \u2026 *)`";
    return "";
  }
};

// diagram-railroad/src/parser/ir/parser.ts
var LISTS = [T.KwSequence, T.KwChoice];
var WRAPS = [T.KwOptional, T.KwOneOrMore, T.KwZeroOrMore];
var LEAVES = [T.KwTerminal, T.KwNonterminal, T.KwSpecial];
var EXPRESSION = [...LISTS, ...WRAPS, ...LEAVES];
var AFTER_ITEM = [T.Comma, T.RParen];
var LEAF_KIND = {
  [T.KwTerminal]: "terminal",
  [T.KwNonterminal]: "nonterminal",
  [T.KwSpecial]: "special"
};
var KEYWORD = {
  [T.KwSequence]: "sequence",
  [T.KwChoice]: "choice",
  [T.KwOptional]: "optional",
  [T.KwOneOrMore]: "oneOrMore",
  [T.KwZeroOrMore]: "zeroOrMore",
  [T.KwTerminal]: "terminal",
  [T.KwNonterminal]: "nonterminal",
  [T.KwSpecial]: "special"
};
var EXPECTED3 = new ExpectedTable([
  ["`railroad` (or `railroad-beta`)", [T.Header]],
  ['a rule such as `name = terminal("a") ;`', [RULE_START]],
  ["`=`", [T.Equals]],
  ['an expression such as `terminal("a")`, `nonterminal("b")` or `sequence(\u2026)`', EXPRESSION],
  ['a string in quotes, such as `"a"`', [T.String]],
  ["`(`", [T.LParen]],
  ["`,` and another expression", [T.Comma]],
  ["`)`", [T.RParen]],
  ["`;` at the end of the rule", [T.Semi]],
  ["the end of the text", [Kind.EOF]]
]);
var IrParser = class extends RailroadParser {
  defines = [T.Equals];
  expected = EXPECTED3;
  constructor(src, options, computed) {
    super(src, "railroad", options, computed);
  }
  definition() {
    return this.expression();
  }
  /** `RailroadExpression`: one keyword call. */
  expression() {
    this.startElement(EXPRESSION);
    const k = this.kind();
    if (!EXPRESSION.includes(k)) this.fail(EXPRESSION);
    const kw = this.i++;
    this.expect(T.LParen);
    const at = this.range(kw);
    if (LEAVES.includes(k)) {
      const s = this.expect(T.String);
      const close2 = this.expect(T.RParen);
      const type = LEAF_KIND[k] ?? "terminal";
      const value = (c) => stringValue("railroad", c);
      const text = type === "special" ? value(this.raw(s)) : this.written(s, value);
      if (type === "nonterminal") this.reference(text, inside(this.range(s)));
      return leaf(type, text, this.span(kw, close2));
    }
    if (WRAPS.includes(k)) {
      const inner = this.nested(at, () => this.expression());
      const close2 = this.expect(T.RParen);
      const range2 = this.span(kw, close2);
      if (k === T.KwOptional) return this.deep(optional(inner, range2));
      return this.deep(repetition(inner, k === T.KwOneOrMore ? 1 : 0, Infinity, range2));
    }
    const items = this.nested(at, () => this.list());
    const close = this.expect(T.RParen);
    const range = this.span(kw, close);
    return this.deep(k === T.KwSequence ? sequence(items, range) : choice(items, range));
  }
  /** `e (',' e)*`: the arguments of `sequence(…)` or `choice(…)`. */
  list() {
    const items = [this.expression()];
    for (; ; ) {
      this.tested(AFTER_ITEM);
      if (this.kind() !== T.Comma) return items;
      this.i++;
      items.push(this.expression());
    }
  }
  explain(want) {
    const k = this.kind();
    const word = KEYWORD[k];
    if (word && want.includes(RULE_START)) {
      return `\`${word}\` is a keyword in this notation and cannot name a rule; rename the rule`;
    }
    if (k === T.Id && want.some((w) => EXPRESSION.includes(w))) {
      return `a rule is referred to as \`nonterminal("${this.raw()}")\`, and text as \`terminal("\u2026")\``;
    }
    if (k === T.String && want.some((w) => EXPRESSION.includes(w))) {
      return 'write text as `terminal("\u2026")`';
    }
    if (k === T.RParen && want.some((w) => EXPRESSION.includes(w))) {
      if (this.kind(this.i - 1) === T.Comma) return "a `,` needs an expression after it";
      return "a call needs an expression between its parentheses";
    }
    return super.explain(want);
  }
};
function inside(r) {
  return { start: r.start + 1, end: Math.max(r.start + 1, r.end - 1) };
}

// diagram-railroad/src/parser/peg/parser.ts
var PRIMARY3 = [T.String, T.Id, T.LParen, T.Dot];
var PREDICATES = [T.Amp, T.Bang];
var PREFIX = [...PREDICATES, ...PRIMARY3];
var AFTER_PREFIX = [...PREFIX, T.Slash];
var SUFFIX = [T.Question, T.Star, T.Plus];
var EXPECTED4 = new ExpectedTable([
  ["`railroad-peg` (or `railroad-peg-beta`)", [T.Header]],
  ['a rule such as `Name <- "a" ;`', [RULE_START]],
  ["`<-`", [T.Arrow]],
  ['a string in quotes, such as `"a"`, a rule name or `.`', [T.String, T.Id, T.Dot]],
  ["a group in `( )`", [T.LParen]],
  ["`&` or `!` before an element", PREDICATES],
  ["`?`, `*` or `+` after an element", SUFFIX],
  ["`/` and another alternative", [T.Slash]],
  ["`)`", [T.RParen]],
  ["`;` at the end of the rule", [T.Semi]],
  ["the end of the text", [Kind.EOF]]
]);
function label(d) {
  if (d.type === "terminal") return `"${d.text}"`;
  if (d.type === "nonterminal" || d.type === "special") return d.text;
  return "(...)";
}
var PegParser = class extends NotationParser {
  defines = [T.Arrow];
  expected = EXPECTED4;
  constructor(src, options, computed) {
    super(src, "railroadPeg", options, computed);
  }
  definition() {
    return this.orderedChoice();
  }
  /** `Sequence ('/' Sequence)*` */
  orderedChoice() {
    const items = [this.sequence()];
    while (this.kind() === T.Slash) {
      this.i++;
      items.push(this.sequence());
    }
    return this.deep(choice(items));
  }
  /** `Prefix+`: the elements run on while the next token can start one. */
  sequence() {
    const items = [this.prefix()];
    for (; ; ) {
      this.tested(AFTER_PREFIX);
      if (!PREFIX.includes(this.kind()) || this.startsRule()) break;
      items.push(this.prefix());
    }
    return this.deep(sequence(items));
  }
  /** `('&' | '!')? Suffix`: a predicate drops its operand for a labelled special. */
  prefix() {
    this.startElement(PREFIX);
    const k = this.kind();
    if (!PREDICATES.includes(k)) return this.suffix();
    const op = this.range(this.i++);
    const inner = this.suffix();
    const text = (k === T.Amp ? "&" : "!") + label(inner);
    return literalSpecial(text, { start: op.start, end: this.range(this.i - 1).end });
  }
  /** `Primary ('?' | '*' | '+')?` */
  suffix() {
    const start = this.range().start;
    const inner = this.primary();
    this.tested(SUFFIX);
    const k = this.kind();
    if (!SUFFIX.includes(k)) return inner;
    return this.quantified(inner, k, { start, end: this.range(this.i++).end });
  }
  /** `STRING | ID | '(' OrderedChoice ')' | '.'` */
  primary() {
    return this.primaryAtom(
      PRIMARY3,
      () => this.orderedChoice(),
      (k, _j, range) => {
        if (k !== T.Dot) return void 0;
        this.i++;
        return literalSpecial(".", range);
      }
    );
  }
  explain(want) {
    const k = this.kind();
    if (want.includes(T.String) && PREDICATES.includes(k)) {
      return "an element takes at most one `&` or `!`";
    }
    if (want.includes(T.Semi) && SUFFIX.includes(k)) {
      return "an element takes at most one `?`, `*` or `+`";
    }
    if (k === T.Equals && want.includes(T.Arrow)) return "a PEG rule is written `Name <- \u2026 ;`";
    return super.explain(want);
  }
  characterHint(text) {
    if (text.startsWith("[")) return "; PEG character classes (`[a-z]`) are not supported";
    if (text.startsWith("=")) return "; a PEG rule is written `Name <- \u2026 ;`";
    return "";
  }
};

// diagram-railroad/src/parser/parse.ts
var PARSERS = {
  railroad: IrParser,
  railroadEbnf: EbnfParser,
  railroadAbnf: AbnfParser,
  railroadPeg: PegParser
};
function parseRailroad(src, options = {}) {
  if (options.notation !== void 0) return new PARSERS[options.notation](src, options).parse();
  const pre = options.preprocessed ?? preprocess(src);
  const notation = detectRailroad(src, pre) ?? "railroad";
  return new PARSERS[notation](src, options, pre).parse();
}

// diagram-railroad/src/render/paint.ts
var BOX_PAINT = {
  terminal: { fill: "terminalFill", stroke: "terminalStroke", text: "terminalTextColor" },
  nonterminal: {
    fill: "nonTerminalFill",
    stroke: "nonTerminalStroke",
    text: "nonTerminalTextColor"
  },
  // v12's `.railroad-special text` is filled with the nonterminal text colour.
  special: { fill: "specialFill", stroke: "specialStroke", text: "nonTerminalTextColor" }
};
var RULE_KEYS = ["ruleNameColor", "markerFill", "lineColor"];
function keysOf(layout) {
  const keys = new Set(layout.rules.length > 0 ? RULE_KEYS : []);
  const stack = layout.rules.map((r) => r.definition);
  for (let e = stack.pop(); e; e = stack.pop()) {
    const box = BOX_PAINT[e.kind];
    if (box) for (const k of [box.fill, box.stroke, box.text]) keys.add(k);
    stack.push(...e.children);
  }
  return keys;
}
function paints(theme2, layout) {
  const { colours } = layout.config;
  const read = /* @__PURE__ */ new Map();
  for (const key of keysOf(layout))
    read.set(key, colours[key] ?? theme2.color(RAILROAD_COLOUR_KEYS[key]));
  return {
    get(key) {
      const p = read.get(key);
      if (p === void 0) throw new Error(`railroad paint ${key} was not read`);
      return p;
    }
  };
}

// diagram-railroad/src/render/render.ts
function renderRailroad(model, layout, ctx, w) {
  const parts = { paint: paints(ctx.theme, layout), w };
  openRoot(model, layout, ctx, w);
  for (const rule of layout.rules) drawRule(parts, rule);
  w.close();
}
function drawRule(parts, rule) {
  const { paint, w } = parts;
  w.open("g", {
    class: "railroad-rule",
    "data-id": rule.ast,
    "data-ast": rule.ast,
    transform: translate(rule.origin.x, rule.origin.y)
  });
  const def = rule.definition;
  w.open("g", { transform: translate(def.x, def.y) });
  drawExpression(parts, def, false);
  w.close();
  w.open("g", { class: "railroad-rule-name-group" });
  drawText(w, rule.label, rule.ast, {
    class: "railroad-rule-name",
    "font-weight": "bold",
    fill: paint.get("ruleNameColor")
  });
  w.close();
  for (const [cls, m] of [
    ["railroad-start", rule.start],
    ["railroad-end", rule.end]
  ]) {
    w.open("g", { class: cls });
    w.leaf("circle", { cx: m.cx, cy: m.cy, r: m.r, fill: paint.get("markerFill") });
    w.close();
  }
  drawTrack(parts, rule.leadIn);
  drawTrack(parts, rule.leadOut);
  w.close();
}
function drawExpression(parts, e, translated = true) {
  const { paint, w } = parts;
  w.open("g", {
    class: `railroad-${e.kind}`,
    "data-id": e.ast,
    "data-ast": e.ast,
    transform: translated ? translate(e.x, e.y) : void 0
  });
  let next = 0;
  e.children.forEach((c, i) => {
    drawExpression(parts, c);
    for (const end = next + (e.pathsAfter[i] ?? 0); next < end; next++)
      drawTrack(parts, e.paths[next]);
  });
  for (; next < e.paths.length; next++) drawTrack(parts, e.paths[next]);
  const keys = BOX_PAINT[e.kind];
  if (e.box && e.text && keys) {
    const { box } = e;
    w.leaf("rect", {
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      rx: box.cornerRadius > 0 ? box.cornerRadius : void 0,
      ry: box.cornerRadius > 0 ? box.cornerRadius : void 0,
      fill: paint.get(keys.fill),
      stroke: paint.get(keys.stroke),
      "stroke-dasharray": box.dash ? box.dash.map(num).join(",") : void 0
    });
    const literal = e.kind === "terminal" && keepsSpaces(e.text.text);
    drawText(w, e.text, e.ast, {
      fill: paint.get(keys.text),
      "xml:space": literal ? "preserve" : void 0
    });
  }
  w.close();
}
function drawText(w, t, id, attrs) {
  if (t.label) {
    w.label(t.label, t.x, t.y, { ...attrs, "data-id": id });
    return;
  }
  const centred = t.anchor === "middle";
  w.open("text", {
    ...attrs,
    "data-id": id,
    x: t.x,
    y: t.y,
    "text-anchor": centred ? "middle" : void 0,
    "dominant-baseline": centred ? "middle" : void 0
  });
  w.text(t.text);
  w.close();
}
function drawTrack({ paint, w }, track) {
  const d = w.path().moveTo(track.start.x, track.start.y);
  for (const s of track.segments) {
    if (s.kind === "line") d.lineTo(s.x, s.y);
    else d.arcTo(s.radius, s.radius, 0, false, s.sweep, s.x, s.y);
  }
  w.leaf("path", {
    class: "railroad-line",
    d: d.done(),
    fill: "none",
    stroke: paint.get("lineColor")
  });
}
function openRoot(model, layout, ctx, w) {
  const { theme: theme2 } = ctx;
  const { font, useMaxWidth: maxWidth } = layout.config;
  const { x, y, width, height } = layout.bounds;
  const family = font.family ?? theme2.font();
  const size = font.size ?? theme2.length("fontSize");
  openSvgRoot(w, ctx, {
    name: "railroad railroad-diagram",
    roleDescription: model.notation,
    viewBox: [x, y, width, height],
    maxWidth,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": family,
      "font-size": size,
      "stroke-width": layout.config.lengths.strokeWidth
    }
  });
}

// diagram-railroad/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("railroadTerminalFill rtf color terminalFill railroadTerminalStroke rts color terminalStroke railroadTerminalTextColor rtt color terminalTextColor railroadNonTerminalFill rnf color nonTerminalFill railroadNonTerminalStroke rns color nonTerminalStroke railroadNonTerminalTextColor rnt color nonTerminalTextColor railroadLineColor rrl color lineColor railroadMarkerFill rrm color markerFill railroadSpecialFill rsf color specialFill railroadSpecialStroke rss color specialStroke railroadRuleNameColor rrn color ruleNameColor");

// diagram-railroad/src/theme/table.ts
var LIGHT = {
  railroadTerminalFill: "inline(clusterBkg, #ffffde)",
  railroadTerminalStroke: "secondaryBorderColor",
  railroadTerminalTextColor: "secondaryTextColor",
  railroadNonTerminalFill: "mainBkg",
  railroadNonTerminalStroke: "primaryBorderColor",
  railroadNonTerminalTextColor: "primaryTextColor",
  railroadLineColor: "lineColor",
  railroadMarkerFill: "lineColor",
  railroadSpecialFill: "tertiaryColor",
  railroadSpecialStroke: "tertiaryBorderColor",
  railroadRuleNameColor: "titleColor"
};
var DARK = {
  rules: { railroadTerminalFill: "lightenHsl(mainBkg, 16%)" }
};
var theme = {
  section: "railroad",
  vars: THEME_VARIABLE_TABLE,
  rules: { light: LIGHT },
  families: {
    classic: { dark: DARK },
    // v12's redux and neo light themes have no `secondBkg`: default's literal.
    redux: { rules: { railroadTerminalFill: "#ffffde" }, dark: DARK },
    indigo: { fallback: "redux" },
    neo: { fallback: "redux" }
  }
};

// diagram-railroad/src/plugin.ts
var railroad = {
  id: "railroad",
  aliases: ["railroadEbnf", "railroadAbnf", "railroadPeg"],
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: railroadConfigDefaults,
  theme,
  detector: (text) => detectRailroad(text) !== void 0,
  parse: (text, ctx) => parseRailroad(text, {
    preprocessed: ctx.preprocessed,
    maxDepth: (ctx.limits ?? resolveLimits(ctx.config)).maxDepth
  }),
  layout: (model, ctx) => layoutRailroad(model, ctx),
  render: (model, layout, ctx, w) => renderRailroad(model, layout, ctx, w)
};
export {
  railroad as default,
  railroad
};
