import {
  accDescrValue,
  accTitleValue,
  titleValue
} from "./chunk-DVTCHOR2.mjs";
import {
  TokenParser,
  finishDocument,
  mentionId,
  parseWarnings,
  probeTested,
  tokenRange
} from "./chunk-JDRM4BCB.mjs";
import {
  Kind,
  ParseState,
  Probe,
  STOP2 as STOP,
  SourceOffsets,
  TokenWriter,
  codePointEnd,
  cook,
  dropAt,
  firstHole,
  foundText,
  isLineEnd,
  kindSet,
  localOffset,
  significantTokens,
  skipTo,
  sourceView,
  tagQuotes
} from "./chunk-VWTZUDWZ.mjs";
import {
  APOSTROPHE,
  BACKSLASH,
  COLON,
  CR,
  DASH,
  DQUOTE,
  LBRACE,
  LF,
  PERCENT,
  isBlank,
  isDigit,
  isSpace,
  isWord,
  lineEnd,
  newlineAt,
  scanWhile
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/rule-text.ts
var TITLE_STATEMENT = /* @__PURE__ */ Object.freeze({
  type: "Title",
  word: "title"
});
function textStatements(title, accTitle, accDescr) {
  return {
    [title]: TITLE_STATEMENT,
    [accTitle]: { type: "AccTitle", word: "accTitle" },
    [accDescr]: { type: "AccDescr", word: "accDescr" }
  };
}
function textValue(type, image) {
  if (type === "Title") return titleValue(image);
  return type === "AccTitle" ? accTitleValue(image) : accDescrValue(image);
}
function withoutIndent(src, range) {
  let { start } = range;
  while (start < range.end && isBlank(src.charCodeAt(start))) start++;
  return { start, end: range.end };
}
function textProbeMode(modes) {
  return (src, tokens, o) => {
    for (let j = 0; j < tokens.length; j++) {
      const start = tokens.start[j] ?? 0;
      const end = tokens.end[j] ?? 0;
      if (start >= o) break;
      const mode = tokenAtOffset(modes, src, tokens.kind[j] ?? Kind.EOF, start, end, o);
      if (mode !== void 0) return mode;
    }
    return "INITIAL";
  };
}
function tokenAtOffset(modes, src, kind, start, end, o) {
  if (end < o) {
    return modes.unclosedOnLine && isUnclosedQuoteOnLine(src, kind, start, o) ? "string" : void 0;
  }
  return tokenProbeMode(modes, src, { kind, start, end }, o);
}
function isUnclosedQuoteOnLine(src, kind, start, o) {
  const c = src.charCodeAt(start);
  return kind === Kind.Error && (c === DQUOTE || c === APOSTROPHE) && !/[\n\r]/.test(src.slice(start, o));
}
function tokenProbeMode(modes, src, t, o) {
  if (modes.string !== void 0 && inString(src, modes.string, t, o)) return "string";
  const own = modes.other?.(src, t.kind, t.start, t.end, o);
  if (own !== void 0) return own;
  const word = modes.texts[t.kind]?.word;
  if (!word) return void 0;
  return inTextValue(src, word, t, o, t.kind === modes.accDescr) ? word : void 0;
}
function inString(src, string, t, o) {
  if (t.kind === string && o < t.end) return true;
  const c = src.charCodeAt(t.start);
  return t.kind === Kind.Error && (c === DQUOTE || c === APOSTROPHE);
}
function inTextValue(src, word, t, o, mayBlock) {
  let k = t.start;
  while (isBlank(src.charCodeAt(k))) k++;
  k += word.length;
  if (o <= k) return false;
  return o < t.end || !(mayBlock && /^\s*\{/.test(src.slice(k, t.end)));
}
function unclosedLabel(diagnostics, text, where, noun = "label") {
  if (!text.startsWith('"') && !text.startsWith("'")) return false;
  const q = text[0] ?? '"';
  diagnostics.error(
    "UNCLOSED_STRING",
    `Unclosed ${noun}: the \`${q}\` has no closing \`${q}\`. Add \`${q}\` after the ${noun}.`,
    where,
    { expected: [`\`${q}\``] }
  );
  return true;
}
function unreadAccessibility(diagnostics, text, where) {
  const word = /^[\t ]*(accDescr|accTitle)/.exec(text)?.[1];
  if (word === "accDescr") {
    diagnostics.error(
      "UNCLOSED_ACC_DESCR",
      "Unclosed accessible description: the `accDescr {` has no closing `}`, and `accDescr` without `{` takes a `:`. Write `accDescr: \u2026` or `accDescr { \u2026 }`.",
      where
    );
    return true;
  }
  if (word === "accTitle") {
    diagnostics.error(
      "UNEXPECTED_CHARACTER",
      "Expected `:` after `accTitle`; write it as `accTitle: \u2026`.",
      where,
      { expected: ["`:`"] }
    );
    return true;
  }
  return false;
}
function accessibilityAsName(diagnostics, word, block, where) {
  if (word === "accDescr" && block) {
    diagnostics.error(
      "UNCLOSED_ACC_DESCR",
      "Unclosed accessible description: the `accDescr {` has no closing `}`. Write `accDescr { \u2026 }` or `accDescr: \u2026`.",
      where
    );
    return;
  }
  diagnostics.error(
    "UNEXPECTED",
    `Expected \`:\` after \`${word}\`; write it as \`${word}: \u2026\`${word === "accDescr" ? " or `accDescr { \u2026 }`" : ""}.`,
    where,
    { expected: ["`:`"] }
  );
}

// shared/src/parser/rule-parser.ts
var LINE_BOUNDARY = /* @__PURE__ */ kindSet(Kind.Newline, Kind.EOF);
var LINE_END = /* @__PURE__ */ Object.freeze([Kind.Newline, Kind.EOF]);
var RuleParser = class extends TokenParser {
  /**
   * @param own - `pre` was made for this parse (not handed in): its diagnostics are reported.
   * @param probeAt - The probe's offset, when the parse is probed.
   */
  constructor(src, pre, own, grammar, probeAt) {
    super(src);
    this.pre = pre;
    if (own) this.st.diagnostics.list.push(...pre.diagnostics);
    this.view = grammar.view ? grammar.view(src, pre) : sourceView(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    this.full = grammar.lex(src, pre.bodyStart, this.view);
    this.tokens = this.t = (grammar.tokens ?? significantTokens)(this.full, grammar.trivia);
    this.boundary = grammar.boundary ?? LINE_BOUNDARY;
    this.grammar = grammar;
    if (probeAt !== void 0) {
      const probe = this.probe = new Probe(src, probeAt, grammar.probeFollows);
      if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
      else probe.trivia(this.full);
      probe.lexed(probe.offset, probe.offset, grammar.probeMode(src, this.full, probe.offset));
    }
  }
  view;
  /** Every token, trivia included. */
  full;
  /** The tokens the rules see. */
  tokens;
  t;
  st = new ParseState();
  probe;
  /** How many times each AST id base was handed out. */
  mentions = /* @__PURE__ */ new Map();
  boundary;
  grammar;
  // --- Cursor -------------------------------------------------------------------------------
  range(j = this.i) {
    return tokenRange(this.t, j);
  }
  /** Convert token `j` through `convert(src, start, end, view)`. */
  readToken(j, convert) {
    const { start, end } = this.range(j);
    return convert(this.src, start, end, this.view);
  }
  /** Token `j`'s text as v12's lexer read it. */
  raw(j = this.i) {
    return this.readToken(j, cook);
  }
  /** Record that the rules test for `kinds` at token `j`, when the probe is there. */
  tested(kinds, j = this.i) {
    probeTested(this.probe, this.t, j, kinds, this.pre.bodyStart);
  }
  /** Consume a token of `kind` (its index), or fail. */
  expect(kind, hint) {
    if (this.probe !== void 0) this.tested([kind]);
    if (this.kind() !== kind) this.fail([kind], hint);
    return this.i++;
  }
  /** `base`, then `base@2`, `base@3`, … for later mentions. */
  id(base) {
    return mentionId(this.mentions, base);
  }
  // --- Errors and recovery ------------------------------------------------------------------
  /** What the current token is, for "got …". */
  found() {
    const k = this.kind();
    return foundText(k, k === Kind.EOF || k === Kind.Newline ? "" : this.raw());
  }
  /**
   * Report what was found where one of `want` was expected, then stop the statement. By default
   * {@link unexpected}, which a diagram tunes through its {@link unmatched} and
   * {@link failHint} hooks; a diagram whose errors read otherwise overrides it.
   */
  fail(want, hint) {
    return this.unexpected(want, hint);
  }
  /**
   * The default {@link fail}: report what was found where one of `want` was expected, then stop
   * the statement. `names` are what is reported as expected: the grammar's `expected` table
   * names `want` by default. Text no token rule matched goes to {@link unmatched} first, and
   * `hint` defaults to {@link failHint}.
   */
  unexpected(want, hint, names = this.grammar.expected?.names(want) ?? [], where = this.range()) {
    if (this.kind() === Kind.Error) this.unmatched(where, want);
    this.st.diagnostics.unexpected(
      "UNEXPECTED",
      where,
      names,
      this.found(),
      void 0,
      hint ?? this.failHint(want)
    );
    throw STOP;
  }
  /**
   * {@link unexpected}'s hook for an error token (text no token rule matched) at `where`,
   * where one of `want` was expected: report it and throw {@link STOP}, or return to report it as
   * unexpected.
   */
  unmatched(_where, _want) {
  }
  /** Report `this.raw()` as an unclosed string at `where` if it starts with a quote, then stop. */
  unclosedString(where, noun) {
    if (unclosedLabel(this.st.diagnostics, this.raw(), where, noun)) {
      throw STOP;
    }
  }
  /** Report `text` as `UNEXPECTED_CHARACTER` at `where` with optional `why`, then stop. */
  unexpectedChar(where, text, why = "") {
    const shown = text.length > 24 ? `${text.slice(0, 24)}\u2026` : text;
    this.st.diagnostics.error(
      "UNEXPECTED_CHARACTER",
      `Unexpected character \`${shown}\`${why}.`,
      where
    );
    throw STOP;
  }
  /** {@link unexpected}'s hint about the current token, when the caller gives none. */
  failHint(_want) {
    return void 0;
  }
  /** Consume leading or trailing newlines, recording `expected` at each. */
  skipNewlines(expected) {
    for (; ; ) {
      this.tested(expected);
      if (this.kind() !== Kind.Newline) return;
      this.i++;
    }
  }
  /** Read statements until `EOF`, skipping blank lines and recording `expected` at each line start. */
  eachLine(expected, body) {
    for (; ; ) {
      this.tested(expected);
      const k = this.kind();
      if (k === Kind.EOF) return;
      if (k === Kind.Newline) {
        this.i++;
        continue;
      }
      this.statement(() => body(k));
    }
  }
  /**
   * `EOL: NEWLINE+ | EOF` (the statement loop takes the line breaks after the first). A statement
   * of the grammar's `statements` here gets its `onePerLine` hint.
   */
  lineEnd() {
    this.tested(LINE_END);
    const k = this.kind();
    if (k === Kind.EOF) return;
    if (k !== Kind.Newline) {
      const { statements, onePerLine } = this.grammar;
      this.fail(LINE_END, statements?.includes(k) ? onePerLine : void 0);
    }
    this.i++;
  }
  /**
   * `(ACC_DESCR | ACC_TITLE | TITLE) EOL`: the current token is the statement `s`. Its value goes
   * to `values` (the last one wins, as v12's Langium assignments) and its node to `children`.
   */
  textStatement(s, values, children) {
    const j = this.i++;
    const { type, word } = s;
    const range = withoutIndent(this.src, this.range(j));
    const text = values[word] = textValue(type, this.raw(j));
    children.push({ id: this.id(word), type, range, text });
    this.st.statement(word, range);
    this.lineEnd();
  }
  /** Skip to the end of the statement. */
  recover() {
    this.probe?.freeze();
    this.i = skipTo(this.t, this.i, this.boundary);
  }
  /** Run one statement's rule; a failure inside it recovers. */
  statement(rule) {
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover();
    }
  }
  // --- Result -------------------------------------------------------------------------------
  /**
   * Wrap `model` and `children` in a `Document` AST node over the body and build the parse result.
   */
  finishModel(model, children, options) {
    return finishDocument(
      this.st,
      model,
      { start: this.pre.bodyStart, end: this.src.length, children },
      this.full,
      options,
      this.probe
    );
  }
  /**
   * The end of a parse: the model is `fields`, then the text statements' `values` and the
   * warnings so far, frozen. Its `title` is the in-text one if non-empty, else the front-matter
   * one, and absent when neither (D218). The AST is a `Document` node over the body that holds
   * `children`.
   */
  finish(fields, values, children, options) {
    const { st, pre } = this;
    const warnings = parseWarnings(st);
    const title = values.title || pre.frontMatter?.title;
    const model = Object.freeze({
      ...fields,
      ...title ? { title } : {},
      accTitle: values.accTitle,
      accDescr: values.accDescr,
      warnings: Object.freeze(warnings)
    });
    return this.finishModel(model, children, options);
  }
};

// shared/src/parser/rule-lexer.ts
var SKIP = -1;
var UNSET = -2;
var isBreak = (c) => c === LF || c === CR;
function idEnd(text, n, p) {
  let j = p + 1;
  let end = j;
  while (j < n) {
    const c = text.charCodeAt(j);
    if (isWord(c)) end = ++j;
    else if (c === DASH) j++;
    else break;
  }
  return end;
}
var RuleLexer = class {
  /**
   * @param verbatim - Lex the view's text as given, as Chevrotain lexes a text handed to it
   *   directly: no line break appended and no leading blanks trimmed.
   */
  constructor(src, from, view, kinds, verbatim = false) {
    this.src = src;
    this.kinds = kinds;
    this.verbatim = verbatim;
    const text = view.mask ? tagQuotes(view) : view.text;
    this.text = verbatim ? text : text + "\n";
    this.len = text.length;
    this.n = this.text.length;
    this.offsets = view.runs && new SourceOffsets(view.runs);
    this.holes = view.holes;
    this.hole = firstHole(view, from);
    this.p = localOffset(view, from);
    this.w = new TokenWriter(((this.len - this.p) / kinds.charsPerToken | 0) + 8);
  }
  /** The text v12 lexed (tag quotes as `'`), plus the line break v12 appended (unless verbatim). */
  text;
  /** Length of {@link text} without the appended line break. */
  len;
  n;
  offsets;
  holes;
  /** The next removed span to write as trivia. */
  hole;
  w;
  p;
  /** The kind of the last match of {@link scan}. */
  kind = SKIP;
  /**
   * Whether anything other than blanks, line breaks, and {@link RuleLexerOptions.trivia} has
   * been scanned yet (unmatched characters count). Lexers whose bare header keyword is also a
   * valid identifier in the body check this so the bare keyword is only lexed as the header at
   * the start (D902, D946).
   */
  seenToken = false;
  // Memos that keep failed or repeated scans linear.
  /** The digit run `[digitsFrom, digitsTo)` last scanned. */
  digitsFrom = -1;
  digitsTo = -1;
  /** A `"` (`[0]`) or `'` (`[1]`) string starting before this fails (see {@link string}). */
  stringFails0 = -1;
  stringFails1 = -1;
  /** Where the last `}` search started and what it found (-1: none). */
  braceFrom = -1;
  braceAt = UNSET;
  /** A YAML block whose body starts at or after this has no closing line. */
  yamlFails = Infinity;
  /** A directive whose body starts at or after this has no closing `}%%`. */
  directiveFails = Infinity;
  /** Lex to the end: the tokens, without finishing the writer. */
  lexAll() {
    const { text, n } = this;
    if (!this.verbatim && this.kinds.trim !== false) {
      while (this.p < this.len && isSpace(text.charCodeAt(this.p))) this.p++;
    }
    let error = -1;
    while (this.p < n) {
      const p = this.p;
      const end = this.scan(p);
      if (end < 0) {
        this.seenToken = true;
        if (error < 0) error = p;
        this.p = codePointEnd(text, p);
        continue;
      }
      if (error >= 0) {
        this.emit(Kind.Error, error, p);
        error = -1;
      }
      this.recordMatch(p, end);
      this.p = end;
    }
    this.trivia(this.src.length + 1);
  }
  run() {
    this.lexAll();
    return this.w.finish(this.src);
  }
  match(kind, end) {
    this.kind = kind;
    return end;
  }
  recordMatch(p, end) {
    const k = this.kind;
    if (k !== SKIP) this.emit(k, p, end);
    if (!this.isLeadingTrivia(k)) this.seenToken = true;
  }
  isLeadingTrivia(k) {
    return k === SKIP || k === Kind.Newline || this.kinds.trivia?.[k] === 1;
  }
  // --- Rules --------------------------------------------------------------------------------
  /** `word(?:(?=%%)|(?!\S))` after a word that ends at `q`. */
  boundary(q) {
    const c = this.text.charCodeAt(q);
    return q >= this.n || isSpace(c) || c === PERCENT && this.text.charCodeAt(q + 1) === PERCENT;
  }
  /**
   * The first of `words` that starts at `p`, unless an ID (`id`'s kind, see {@link idEnd})
   * matches longer there (Chevrotain's `LONGER_ALT`): then the ID. -1 when none starts there.
   */
  keywordOrId(p, words, id) {
    for (const [word, kind] of words) {
      if (!this.text.startsWith(word, p)) continue;
      const q = p + word.length;
      const end = idEnd(this.text, this.n, p);
      return end > q ? this.match(id, end) : this.match(kind, q);
    }
    return -1;
  }
  /** `word(?:(?=%%)|(?!\S))`. */
  keyword(word, p, kind) {
    if (!this.text.startsWith(word, p)) return -1;
    const q = p + word.length;
    return this.boundary(q) ? this.match(kind, q) : -1;
  }
  /**
   * ACC_DESCR, ACC_TITLE and TITLE, which all start `[\t ]*` and a keyword. The blank run is
   * scanned once for the three (and WHITESPACE takes it when none follows).
   */
  accessibility(p) {
    return this.accessibilityAt(isBlank(this.text.charCodeAt(p)) ? this.blanks(p) : p);
  }
  /** ACC_DESCR, ACC_TITLE and TITLE from their keyword at `q`. */
  accessibilityAt(q) {
    const { text } = this;
    if (text.startsWith("accDescr", q)) {
      const e = this.accDescr(q + 8);
      if (e >= 0) return this.match(this.kinds.accDescr, e);
    }
    if (text.startsWith("accTitle", q)) {
      const r = this.blanks(q + 8);
      if (text.charCodeAt(r) === COLON)
        return this.match(this.kinds.accTitle, this.lineTail(r + 1));
    }
    if (text.startsWith("title", q)) {
      const r = q + 5;
      return this.match(this.kinds.title, isBlank(text.charCodeAt(r)) ? this.lineTail(r + 1) : r);
    }
    return -1;
  }
  /** After `accDescr`: `[\t ]*:` and a line tail, or `\s*{[^}]*}`. */
  accDescr(r) {
    const { text } = this;
    const colon = this.blanks(r);
    if (text.charCodeAt(colon) === COLON) return this.lineTail(colon + 1);
    const b = this.spaces(r);
    if (text.charCodeAt(b) !== LBRACE) return -1;
    const close = this.brace(b + 1);
    return close < 0 ? -1 : close + 1;
  }
  /**
   * STRING: `"([^"\\]|\\.)*"` or the same with `'`. A scan fails at the end of the text or at
   * a `\` before a line end. Every quote of its kind it passed was escaped, so the scan from
   * one of them reads the same characters from there on and fails at the same place: a
   * start before a failure of its kind fails at once.
   */
  string(p, quote) {
    const dq = quote === DQUOTE;
    if (p < (dq ? this.stringFails0 : this.stringFails1)) return -1;
    const { text, n } = this;
    let j = p + 1;
    while (j < n) {
      const c = text.charCodeAt(j);
      if (c === quote) return this.match(this.kinds.string ?? SKIP, j + 1);
      if (c === BACKSLASH) {
        if (j + 1 >= n || isLineEnd(text.charCodeAt(j + 1))) break;
        j += 2;
      } else j++;
    }
    if (dq) this.stringFails0 = j;
    else this.stringFails1 = j;
    return -1;
  }
  /**
   * YAML: `---[\t ]*\r?\n(?:[\S\s]*?\r?\n)?---(?:\r?\n|(?!\S))`: a closing `---` that ends at a
   * line break, a blank or the end. The optional group is tried first, so the first closing line
   * after a line break in the body wins; only without one does a `---` at the body's start close
   * it (`---\n---\n…\n---` is one block to the last line).
   */
  yaml(p) {
    const { text, n } = this;
    if (!text.startsWith("---", p)) return -1;
    const b = this.blanks(p + 3);
    const nl = this.newline(b);
    if (nl === 0) return -1;
    const body = b + nl;
    if (body >= this.yamlFails) return -1;
    const kind = this.kinds.yaml ?? SKIP;
    for (let k = body + 1; k < n; k++) {
      if (!isBreak(text.charCodeAt(k - 1)) || !text.startsWith("---", k)) continue;
      const e2 = this.closer(k + 3);
      if (e2 >= 0) return this.match(kind, e2);
    }
    const e = text.startsWith("---", body) ? this.closer(body + 3) : -1;
    if (e >= 0) return this.match(kind, e);
    this.yamlFails = body;
    return -1;
  }
  /** DIRECTIVE: `%%{[\S\s]*?}%%(?:\r?\n|(?!\S))` (the `[\t ]*` before it is WHITESPACE's). */
  directive(p) {
    const { text } = this;
    if (text.charCodeAt(p + 2) !== LBRACE) return -1;
    const body = p + 3;
    if (body >= this.directiveFails) return -1;
    for (let k = text.indexOf("}%%", body); k !== -1; k = text.indexOf("}%%", k + 1)) {
      const e = this.closer(k + 3);
      if (e >= 0) return this.match(Kind.Directive, e);
    }
    this.directiveFails = body;
    return -1;
  }
  /** DIRECTIVE at the `%%` at `p`, else SINGLE_LINE_COMMENT to the line's end. */
  directiveOrComment(p) {
    const e = this.directive(p);
    return e >= 0 ? e : this.match(Kind.Comment, this.lineEnd(p + 2));
  }
  /** `(?:\r?\n|(?!\S))` at `q`: its end, or -1. */
  closer(q) {
    const nl = this.newline(q);
    if (nl > 0) return q + nl;
    return q >= this.n || isSpace(this.text.charCodeAt(q)) ? q : -1;
  }
  // --- Scans --------------------------------------------------------------------------------
  /**
   * The length of the line break at `q` (`\r?\n` or a lone CR, which v12 read as LF), or 0.
   * A lexer whose v12 counted a CR that ends the source as a break of its own overrides this
   * with {@link newlineInSource}.
   */
  newline(q) {
    return newlineAt(this.text, q);
  }
  /**
   * {@link newline} where a CR that ends the source is one break on its own, not a CRLF with
   * the appended line break.
   */
  newlineInSource(q) {
    const nl = newlineAt(this.text, q);
    return nl === 2 && q + 1 === this.len ? 1 : nl;
  }
  /** The end of the run of `[\t ]` from `q`. */
  blanks(q) {
    return scanWhile(this.text, q, isBlank);
  }
  /** The end of the run of `\s` from `q`. */
  spaces(q) {
    return scanWhile(this.text, q, isSpace);
  }
  /** The end of the run of `[0-9]` from `q`, a run scanned once. */
  digits(q) {
    if (q >= this.digitsFrom && q < this.digitsTo) return this.digitsTo;
    let j = q;
    while (j < this.n && isDigit(this.text.charCodeAt(j))) j++;
    this.digitsFrom = q;
    this.digitsTo = j;
    return j;
  }
  /** The end of the run of `[^\n\r]` from `q`. */
  lineEnd(q) {
    return lineEnd(this.text, q);
  }
  /** `[^\n\r]*?(?=%%)|[^\n\r]*` from `q`: the first `%%` on the line, else the line end. */
  lineTail(q) {
    const { text, n } = this;
    let j = q;
    while (j < n) {
      const c = text.charCodeAt(j);
      if (isBreak(c) || c === PERCENT && text.charCodeAt(j + 1) === PERCENT) break;
      j++;
    }
    return j;
  }
  /** The first `}` at or after `q`, or -1; one search serves every start before what it found. */
  brace(q) {
    const at = this.braceAt;
    if (at !== UNSET && q >= this.braceFrom && (at === -1 || q <= at)) return at;
    this.braceFrom = q;
    this.braceAt = this.text.indexOf("}", q);
    return this.braceAt;
  }
  // --- Offsets and output -------------------------------------------------------------------
  /** Source offset of `text[i]`; the end of the source from the appended line break on. */
  source(i) {
    if (i >= this.len) return this.src.length;
    return this.offsets ? this.offsets.source(i) : i;
  }
  /** Write the removed spans that start before `at` (a source offset) as trivia. */
  trivia(at) {
    const hs = this.holes;
    for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) {
      if (h.kind === "comment") this.w.push(Kind.Comment, h.start, h.end);
      else if (h.kind === "directive") this.w.push(Kind.Directive, h.start, h.end);
    }
  }
  /** Write the token `text[s, e)` with its source range. */
  emit(kind, s, e) {
    const a = this.source(s);
    const last = Math.min(e, this.len);
    let b = last > s ? this.source(last - 1) + 1 : a;
    if (this.holes.length > 0) {
      this.trivia(a);
      if (b > a) b = dropAt(this.holes, this.hole, b);
    }
    this.w.push(kind, a, b);
  }
};
function commonTrivia(text, match, directiveOrComment, yaml) {
  return (p, c) => {
    if (c === LF || c === CR) return match(Kind.Newline, p + newlineAt(text, p));
    if (isBlank(c)) return match(-1, scanWhile(text, p, isBlank));
    if (yaml && c === DASH) return yaml(p);
    if (c === PERCENT && text.charCodeAt(p + 1) === PERCENT) return directiveOrComment(p);
    return -1;
  };
}

export {
  SKIP,
  UNSET,
  isBreak,
  idEnd,
  RuleLexer,
  commonTrivia,
  TITLE_STATEMENT,
  textStatements,
  textValue,
  withoutIndent,
  textProbeMode,
  unclosedLabel,
  unreadAccessibility,
  accessibilityAsName,
  RuleParser
};
