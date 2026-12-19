import {
  StateLexer,
  lowerCode
} from "./chunk-IG4MSXUD.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  ProbeCursor,
  STOP2 as STOP,
  TokenCursor,
  eofNote,
  firstHole,
  inKindSet,
  isLineEnd,
  sourceView,
  tagQuotes
} from "./chunk-VWTZUDWZ.mjs";
import {
  AT,
  BACKTICK,
  CARET,
  COLON,
  DASH,
  DQUOTE,
  LBRACE,
  LBRACKET,
  LF,
  LOWER_A,
  LPAREN,
  LineIndex,
  PERCENT,
  RBRACE,
  RBRACKET,
  RPAREN,
  isBlank,
  isSpace,
  isWord
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/tree-parser.ts
function treeGrammar(spec) {
  const k = spec.kinds;
  const acc = k.acc ? [k.AccTitle, k.AccDescr] : [];
  return {
    ...spec,
    statementKinds: [k.SpaceList, k.NodeId, k.NodeDStart, k.Icon, k.Class, k.SpaceLine, ...acc],
    afterIndentKinds: [k.NodeId, k.NodeDStart, k.Icon, k.Class, ...acc],
    stopKinds: [Kind.Newline, k.Eof, k.SpaceLine]
  };
}
var CLOSERS = /* @__PURE__ */ Object.freeze({
  "[": "]",
  "(": ")",
  "((": "))",
  ")": "(",
  "))": "((",
  "{{": "}}",
  "-)": "(-",
  "(-": "-)"
});
function holesIn(view, r) {
  const { holes } = view;
  const from = firstHole(view, r.start);
  let end = from;
  while (end < holes.length && (holes[end]?.start ?? 0) < r.end) end++;
  return holes.slice(from, end);
}
var FIRST_LINE = /^[^\n\r\u2028\u2029]*/;
var lineBreak = () => ["a line break"];
var BARE_CLASS_HINT = "a bare `:::` takes the line break after it";
var TreeParser = class {
  /**
   * @param own - `pre` was made for this parse (not handed in): its diagnostics are reported.
   * @param probeAt - The probe's offset, when the parse is probed.
   */
  constructor(src, pre, own, grammar, probeAt) {
    this.src = src;
    this.pre = pre;
    this.grammar = grammar;
    if (own) this.st.diagnostics.list.push(...pre.diagnostics);
    this.k = grammar.kinds;
    this.view = sourceView(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    if (probeAt === void 0) {
      this.lexed = grammar.lex(src, pre.bodyStart, this.view);
      this.c = new TokenCursor(this.lexed.tokens, grammar.skipped);
      return;
    }
    const probe = this.probe = new Probe(src, probeAt, grammar.probeFollows);
    if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
    this.lexed = grammar.lex(src, pre.bodyStart, this.view, probe);
    this.c = new ProbeCursor(this.lexed.tokens, probe, grammar.skipped);
  }
  view;
  st = new ParseState();
  lexed;
  c;
  /** Probe mode only (R-LANG-7). */
  probe;
  k;
  /** The last statement was a blank or comment line (for the message after it). */
  afterBlank = false;
  /** The statement reported a missing separator already: the next one starts here. */
  lineEnded = false;
  /** The keyword was read; a missing one was reported once, so a later one is the header. */
  headerSeen = false;
  lines;
  /**
   * The parse result: `model` with the warnings reported so far, and the document over the
   * body holding `children`.
   */
  finish(model, children, options) {
    const { st, pre, src } = this;
    const full = {
      ...model,
      warnings: st.diagnostics.list.filter((d) => d.severity === "warning")
    };
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: pre.bodyStart, end: src.length },
      children
    };
    return st.result(full, ast, this.c.tokens, options, this.probe);
  }
  range(j) {
    const t = this.c.tokens;
    return { start: t.start[j] ?? 0, end: t.end[j] ?? 0 };
  }
  /**
   * `[start, end)` of token `j` without the blanks around `text` (its v12 text), when the
   * source there reads as `text`; else the token's range (the service then drops the symbol).
   */
  exact(j, text, from = 0, to = text.length) {
    const r = this.range(j);
    if (this.src.slice(r.start, r.end) !== text) return r;
    return { start: r.start + from, end: r.start + to };
  }
  /** A node id: a definition of its own (D289), without the blanks around it. */
  idSymbol(id, j) {
    const name = id.trim();
    if (name === "") return;
    const from = id.length - id.trimStart().length;
    this.st.symbol(name, "node", this.exact(j, id, from, from + name.length), "def");
  }
  /**
   * The index of the token of `kind` next to `j` in direction `step` (±1), past comments and
   * directives; -1 when the next other token is not of `kind`.
   */
  beside(j, step, kind) {
    const t = this.c.tokens;
    for (let i = j + step; i >= 0 && i < t.length; i += step) {
      const k = t.kind[i];
      if (k === kind) return i;
      if (k !== Kind.Comment && k !== Kind.Directive) return -1;
    }
    return -1;
  }
  /** The whole decoration whose text is token `j`: `::icon(` or `:::` and an icon's `)` too. */
  decorationRange(j) {
    const { k } = this;
    const icon = this.c.tokens.kind[j] === k.Icon;
    const inner = this.range(j);
    const opener2 = this.beside(j, -1, icon ? k.IconStart : k.ClassStart);
    const closer2 = icon ? this.beside(j, 1, k.IconEnd) : -1;
    return {
      start: opener2 < 0 ? inner.start : this.range(opener2).start,
      end: closer2 < 0 ? inner.end : this.range(closer2).end
    };
  }
  /** The kind of the significant token after an indent at the cursor (else the cursor's). */
  afterIndent() {
    const { c } = this;
    if (c.kind !== this.k.SpaceList) return c.kind;
    return this.c.tokens.kind[this.nextSignificant(c.pos)] ?? Kind.EOF;
  }
  nextSignificant(j) {
    const t = this.c.tokens;
    const { skipped } = this.grammar;
    let next = j + 1;
    while (next < t.length - 1 && inKindSet(skipped, t.kind[next] ?? 0)) next++;
    return next;
  }
  /** Whether nothing but line breaks and blank lines follows from token `j` on. */
  onlySeparatorsFrom(j) {
    const t = this.c.tokens;
    const { k } = this;
    for (let i = j; i < t.length; i = this.nextSignificant(i)) {
      const kind = t.kind[i] ?? Kind.EOF;
      if (kind === Kind.EOF) return true;
      if (kind !== Kind.Newline && kind !== k.Eof && !(kind === k.SpaceLine && !this.raw(i).includes("%%")))
        return false;
      if (i === t.length - 1) return true;
    }
    return true;
  }
  isStop(kind) {
    return kind === Kind.Newline || kind === this.k.Eof || kind === this.k.SpaceLine;
  }
  isNodeStart(kind) {
    return kind === this.k.NodeId || kind === this.k.NodeDStart;
  }
  // ---- errors and recovery ------------------------------------------------------------
  lineOf(at) {
    return (this.lines ??= new LineIndex(this.src)).position(at).line + 1;
  }
  /** The token an error message names: the current one (the one after it, for an indent). */
  namedToken() {
    const { c } = this;
    let j = c.pos;
    if (c.kind === this.k.SpaceList) {
      const next = this.nextSignificant(j);
      const after = c.tokens.kind[next] ?? Kind.EOF;
      if (!this.isStop(after) && after !== Kind.EOF) j = next;
    }
    return j;
  }
  /**
   * The source text of the run token `j` (of `kind`) starts, where a message names the whole
   * run rather than the token: a diagram's own (kanban's shape data). Undefined for none.
   */
  runText(_j, _kind) {
    return void 0;
  }
  /** The range of a diagnostic about token `j` ({@link namedToken}): the current token's. */
  namedRange(_j) {
    return this.c.range;
  }
  /** How an error message names token `j` ({@link namedToken}). */
  found(j) {
    const { c, k } = this;
    const kind = c.tokens.kind[j] ?? Kind.EOF;
    if (kind === Kind.EOF || kind === k.Eof || this.onlySeparatorsFrom(j))
      return "the end of the text";
    if (kind === Kind.Newline) return "a line break";
    let t = this.raw(j).trim();
    if (kind === k.Icon || kind === k.Class) {
      const r = this.decorationRange(j);
      t = this.src.slice(r.start, r.end).trim();
    } else t = this.runText(j, kind)?.trim() ?? t;
    if (kind === k.SpaceLine) return t.includes("%%") ? "a comment" : "a blank line";
    if (t === "") return "blanks";
    const line = FIRST_LINE.exec(t)?.[0] ?? "";
    const cut = line.length > 24 ? line.slice(0, 24) : line;
    return cut.length < t.length ? `\`${cut}\u2026\`` : `\`${t}\``;
  }
  /** Report what was found where `names` were expected, then stop the statement. */
  fail(names, hint, at) {
    this.report(names, hint, at);
    throw STOP;
  }
  /**
   * Report what was found where `names` were expected, and go on. The range is
   * {@link namedRange}'s, unless `at` is given.
   */
  report(names, hint, at) {
    const j = this.namedToken();
    const where = at ?? this.namedRange(j);
    this.st.diagnostics.unexpected("UNEXPECTED", where, names, this.found(j), void 0, hint);
  }
  /** Skip to the next separator after an error (R-PARSE-4), and past it. */
  recover() {
    const { c } = this;
    c.recovering();
    while (c.kind !== Kind.EOF && !this.isStop(c.kind)) c.next();
    this.separator();
  }
  /** Run one rule; on failure, skip to the next statement. */
  guarded(rule) {
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover();
    }
  }
  // ---- grammar ------------------------------------------------------------------------
  /**
   * `start`: blank and comment lines, then the keyword and an optional line break. Without the
   * header the rest is still read, and a later keyword is taken as it.
   */
  start() {
    const { c, k } = this;
    if (c.kind === k.SpaceLine) {
      c.next();
      while (c.kind === k.SpaceLine || c.kind === Kind.Newline) c.next();
    }
    c.tested(k.Keyword);
    if (c.kind === k.Keyword) this.header();
    else this.report(this.grammar.header, this.grammar.headerHint);
  }
  header() {
    const { c } = this;
    this.headerSeen = true;
    this.st.statement("header", c.range);
    c.next();
    c.eat(Kind.Newline);
  }
  /** `document`: statements, each followed by a separator, to the end. */
  document() {
    const { c } = this;
    for (; ; ) {
      if (this.headerSeen) c.tested(this.grammar.statementKinds);
      if (c.kind === Kind.EOF) break;
      if (!this.headerSeen && c.kind === this.k.Keyword) {
        this.header();
        continue;
      }
      if (!this.headerSeen && this.isStop(c.kind)) {
        this.separator();
        continue;
      }
      this.guarded(() => {
        this.statement();
        this.stop();
      });
    }
  }
  /** `stop`: a line break, the end, or a blank or comment line; then line breaks. */
  stop() {
    const { c, k } = this;
    if (this.lineEnded) {
      this.lineEnded = false;
      return;
    }
    c.tested(this.grammar.stopKinds);
    if (this.isStop(c.kind)) {
      this.separator();
      return;
    }
    if (c.kind === Kind.EOF) this.endsOpen();
    const kind = c.kind;
    const bareClass = this.beside(c.pos, -1, k.ClassEnd) >= 0;
    if (this.afterBlank || bareClass) {
      this.report(lineBreak(), this.afterBlank ? this.grammar.afterBlankHint : BARE_CLASS_HINT);
      this.probePassed();
      return;
    }
    let hint = this.hintFor(kind);
    const after = this.afterIndent();
    if (after === k.Icon || after === k.Class) hint = this.grammar.decorationHint;
    else if (this.isNodeStart(after)) hint = this.grammar.oneNodeHint;
    this.fail(lineBreak(), hint);
  }
  /** The separator tokens at the cursor: one of `stop`'s, then line breaks and the end. */
  separator() {
    const { c } = this;
    if (c.kind === Kind.EOF) return;
    c.next();
    while (c.kind === Kind.Newline || c.kind === this.k.Eof) {
      if (this.headerSeen) c.tested(this.grammar.statementKinds);
      c.next();
    }
  }
  /**
   * Stop recording when the probed token is on the line at the cursor, or before it: an error
   * was reported for that line, so the parser's later tests there are recovery, not
   * expectations.
   */
  probePassed() {
    const { probe, c } = this;
    if (!probe) return;
    let end = c.pos;
    while (end < c.tokens.length - 1 && !this.isStop(c.tokens.kind[end] ?? Kind.EOF)) end++;
    if (probe.targetIn(c.tokens, 0, this.grammar.skipped) <= end) probe.freeze(true);
  }
  /**
   * The text ended inside an icon, a shape, a string or shape data (jison's lexer returned no
   * `EOF` there): report what was left open.
   */
  endsOpen() {
    const t = this.c.tokens;
    const { k } = this;
    for (let j = t.length - 1; j >= 0; j--) {
      const kind = t.kind[j] ?? 0;
      if (kind === k.IconStart) return this.unclosed("UNCLOSED_ICON", "icon", "::icon(", ")", j);
      if (kind === k.StringStart) return this.unclosed("UNCLOSED_STRING", "string", '"', '"', j);
      if (kind === k.MdStringStart)
        return this.unclosed("UNCLOSED_STRING", "string", '"`', '`"', j);
      if (kind === k.ShapeDataStart)
        return this.unclosed("UNCLOSED_SHAPE_DATA", "shape data", "@{", "}", j);
      if (kind === k.NodeDStart) {
        const open = this.raw(j);
        return this.unclosed("UNCLOSED_SHAPE", "shape", open, CLOSERS[open] ?? ")", j);
      }
      if (this.closes(kind)) break;
    }
    this.fail(lineBreak());
  }
  /** `kind` closes an icon, a string, a shape or shape data: nothing before it is still open. */
  closes(kind) {
    const { k } = this;
    return kind === k.IconEnd || kind === k.StringEnd || kind === k.MdStringEnd || kind === k.NodeDEnd || kind === k.ShapeDataEnd;
  }
  unclosed(code, what, open, close, j) {
    const at = this.range(j);
    this.st.diagnostics.error(
      code,
      `Unclosed ${what}: the \`${open}\` has no closing \`${close}\`. Add \`${close}\` after its text.`,
      at,
      eofNote(this.src, this.c.range)
    );
    throw STOP;
  }
  /** `statement`. */
  statement() {
    const { c, k } = this;
    c.tested(this.grammar.statementKinds);
    const kind = c.kind;
    this.afterBlank = false;
    if (kind === k.SpaceList) {
      const j = c.next();
      const indent = this.raw(j).length;
      c.tested(this.grammar.afterIndentKinds);
      const n = c.kind;
      if (this.content(n, indent)) return;
      if (n === k.SpaceList && this.beside(c.pos, -1, k.ClassEnd) >= 0) {
        this.report(lineBreak(), BARE_CLASS_HINT);
        this.lineEnded = true;
      } else if (!this.isStop(n) && n !== Kind.EOF) this.badStatement();
      return;
    }
    if (kind === k.SpaceLine) {
      c.next();
      this.afterBlank = true;
      return;
    }
    if (!this.content(kind, 0)) this.badStatement();
  }
  /**
   * What a line holds after its indent (`indent` wide), at a token of `kind`: a node, a
   * decoration, or (only a diagram with them lexes one) an `accTitle` or `accDescr` statement.
   * Whether it was one of them, and so read.
   */
  content(kind, indent) {
    const { k } = this;
    if (this.isNodeStart(kind)) this.node(indent);
    else if (kind === k.Icon || kind === k.Class) this.decoration();
    else if (kind === k.AccTitle || kind === k.AccDescr) this.accessibility();
    else return false;
    return true;
  }
  /**
   * An `accTitle` or `accDescr` statement at the cursor, at any indent: a diagram that has them
   * reads its value; this default only steps over the token.
   */
  accessibility() {
    this.c.next();
  }
  badStatement() {
    this.fail(this.grammar.statement, this.hintFor(this.c.kind));
  }
  /**
   * A node's optional `NODE_ID`, recorded as a symbol: its text, or undefined without one. With
   * one, `after` is what the probe hears the parser accept next.
   */
  nodeId(after) {
    const { c } = this;
    if (c.kind !== this.k.NodeId) return void 0;
    const j = c.next();
    const id = this.raw(j);
    this.idSymbol(id, j);
    c.tested(after);
    return id;
  }
  /**
   * `NODE_DSTART NODE_DESCR`, the start of a shape, with `node.range` extended over each token
   * read: the opener's text and the text token's index.
   */
  shapeOpen(node) {
    const { c } = this;
    const open = c.next();
    const opener2 = this.raw(open);
    node.range = { start: node.range.start, end: this.range(open).end };
    c.tested(this.k.NodeDescr);
    if (c.kind !== this.k.NodeDescr) {
      if (c.kind === Kind.EOF) this.endsOpen();
      this.fail(this.grammar.shapeText);
    }
    const text = c.next();
    node.range = { start: node.range.start, end: this.range(text).end };
    return { opener: opener2, text };
  }
  /**
   * `NODE_DEND`, the end of the shape `opener` opened, its text at token `text`: the closer's
   * index, with `node.range` extended over it.
   */
  shapeClose(node, opener2, text) {
    const { c } = this;
    c.tested(this.k.NodeDEnd);
    if (c.kind !== this.k.NodeDEnd) {
      const closer2 = `\`${CLOSERS[opener2] ?? ")"}\``;
      this.unclosedShape(closer2, text);
      if (c.kind === Kind.EOF) this.endsOpen();
      this.fail([closer2]);
    }
    const close = c.next();
    node.range = { start: node.range.start, end: this.range(close).end };
    return close;
  }
  /**
   * Where a shape's closer (`closer`, in backticks) is due and missing after its text at token
   * `text`: a diagram's own report, which may record a diagnostic and throw {@link STOP};
   * otherwise the generic missing-closer report follows.
   */
  unclosedShape(_closer, _text) {
  }
};

// shared/src/parser/tree-lexer.ts
var F = FIRST_DIAGRAM_KIND;
var TREE_BASE_KINDS = {
  /**
   * `\s*%%.*` (a `%%` that v12's comment removal left: mid-line, or a bare `%%` line, with the
   * blanks and line breaks before it), or `[\s]+[\n]`: blanks up to the last line break of
   * their run. One token either way.
   */
  SpaceLine: F + 1,
  /** `[\s]+` holding no line break: the indent before a node. */
  SpaceList: F + 2,
  /**
   * A node id: `[^\(\[\n\)\{\}]+` (blanks, `:`, `%`, `]` and quotes included), and kanban's
   * stops at `@` too.
   */
  NodeId: F + 3,
  /** A shape opener: `-)`, `(-`, `))`, `)`, `((`, `{{`, `(` or `[`. */
  NodeDStart: F + 4,
  /**
   * A node's text: inside the shape (`[^\)\]\(\}]+`, line breaks included, or a `}` and the
   * rest of its line), or the inside of a quoted or markdown (quote and backtick) string.
   */
  NodeDescr: F + 5,
  /** A shape closer: `))`, `)`, `]`, `}}`, `(-`, `-)`, `((` or `(`. */
  NodeDEnd: F + 6,
  /** `::icon(` (jison returns no token for it). */
  IconStart: F + 7,
  /** `[^\)]+` after `::icon(`, line breaks included. */
  Icon: F + 8,
  /** The `)` closing `::icon(` (jison returns no token for it). */
  IconEnd: F + 9,
  /** `:::` (jison returns no token for it). */
  ClassStart: F + 10,
  /** `.+` after `:::`: the rest of the line. */
  Class: F + 11,
  /** The line break right after a bare `:::` (jison returns no token for it). */
  ClassEnd: F + 12,
  /** `"` opening a string in a shape (jison returns no token for it). */
  StringStart: F + 13,
  /** `"` closing it (jison returns no token for it). */
  StringEnd: F + 14,
  /** A quote then a backtick, opening a markdown string in a shape (jison returns no token for it). */
  MdStringStart: F + 15,
  /** A backtick then a quote, closing it (jison returns no token for it). */
  MdStringEnd: F + 16
};
var TREE_JISON_NAMES = /* @__PURE__ */ Object.freeze({
  [TREE_BASE_KINDS.SpaceLine]: "SPACELINE",
  [TREE_BASE_KINDS.SpaceList]: "SPACELIST",
  [TREE_BASE_KINDS.NodeId]: "NODE_ID",
  [TREE_BASE_KINDS.NodeDStart]: "NODE_DSTART",
  [TREE_BASE_KINDS.NodeDescr]: "NODE_DESCR",
  [TREE_BASE_KINDS.NodeDEnd]: "NODE_DEND",
  [TREE_BASE_KINDS.Icon]: "ICON",
  [TREE_BASE_KINDS.Class]: "CLASS",
  [Kind.Newline]: "NL",
  [Kind.Error]: "LEXICAL_ERROR"
});
function treeKinds(kinds) {
  const acc = kinds.AccTitle !== void 0 && kinds.AccDescr !== void 0;
  return {
    Keyword: kinds.Keyword,
    SpaceLine: kinds.SpaceLine,
    SpaceList: kinds.SpaceList,
    NodeId: kinds.NodeId,
    NodeDStart: kinds.NodeDStart,
    NodeDescr: kinds.NodeDescr,
    NodeDEnd: kinds.NodeDEnd,
    IconStart: kinds.IconStart,
    Icon: kinds.Icon,
    IconEnd: kinds.IconEnd,
    ClassStart: kinds.ClassStart,
    Class: kinds.Class,
    ClassEnd: kinds.ClassEnd,
    StringStart: kinds.StringStart,
    StringEnd: kinds.StringEnd,
    MdStringStart: kinds.MdStringStart,
    MdStringEnd: kinds.MdStringEnd,
    Eof: kinds.Eof,
    ShapeDataStart: kinds.ShapeDataStart ?? -1,
    ShapeData: kinds.ShapeData ?? -1,
    ShapeDataQuote: kinds.ShapeDataQuote ?? -1,
    ShapeDataStr: kinds.ShapeDataStr ?? -1,
    ShapeDataEnd: kinds.ShapeDataEnd ?? -1,
    AccTitle: acc ? kinds.AccTitle ?? -1 : -1,
    AccDescr: acc ? kinds.AccDescr ?? -1 : -1,
    data: kinds.ShapeDataStart !== void 0,
    acc
  };
}
var S = {
  INITIAL: 0,
  NODE: 1,
  NSTR: 2,
  NSTR2: 3,
  ICON: 4,
  CLASS: 5,
  SHAPE_DATA: 6,
  SHAPE_DATA_STR: 7
};
var S_NAMES = /* @__PURE__ */ Object.keys(S);
var OPTIONS = { charsPerToken: 6, crlf: "fold", dropSpace: true };
function lexTree(src, from, view, kinds, keyword, probe) {
  const lexer = new TreeLexer(src, from, view, kinds, keyword);
  return { tokens: lexer.run(probe), openRun: lexer.openRun };
}
var TreeLexer = class extends StateLexer {
  constructor(src, from, view, k, word) {
    super(src, from, view, OPTIONS);
    this.k = k;
    this.word = word;
    this.wordStart = word.charCodeAt(0);
  }
  /** The source start of a quoted run of shape data that ran to the end of the text, or -1. */
  openRun = -1;
  /** The first character of the diagram's keyword. */
  wordStart;
  /** v12's text: `="x"` inside a tag as `='x'` (`cleanupText`, D114), one character for one. */
  viewText(view) {
    return view.mask ? tagQuotes(view) : view.text;
  }
  run(probe) {
    this.trim();
    this.loop(probe, S_NAMES);
    if (this.state === S.INITIAL) this.emit(this.k.Eof, this.len, this.len);
    this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The two characters at `q` are `a` then `b`. */
  pair(q, a, b) {
    return this.text.charCodeAt(q) === a && this.text.charCodeAt(q + 1) === b;
  }
  // --- States -------------------------------------------------------------------------------
  step(c) {
    switch (this.state) {
      case S.INITIAL:
        this.initial(c);
        return;
      case S.NODE:
        this.node(c);
        return;
      case S.NSTR:
        this.nstr(c);
        return;
      case S.NSTR2:
        this.nstr2(c);
        return;
      case S.ICON:
        this.icon(c);
        return;
      case S.CLASS:
        this.classState(c);
        return;
      case S.SHAPE_DATA:
        this.shapeData(c);
        return;
      default:
        this.shapeDataStr(c);
    }
  }
  initial(c) {
    const { text, p, k } = this;
    if (k.data && c === AT && text.charCodeAt(p + 1) === LBRACE) {
      this.begin(k.ShapeDataStart, p + 2, S.SHAPE_DATA);
      return;
    }
    const b = isSpace(c) ? this.spaces(p) : p;
    if (this.pair(b, PERCENT, PERCENT)) {
      this.emit(k.SpaceLine, p, this.dotEnd(b + 2));
      return;
    }
    if (lowerCode(c) === this.wordStart && this.keyword()) return;
    if (c === COLON && this.colons()) return;
    if (isSpace(c)) {
      this.blankRun(c, b);
      return;
    }
    const open = opener(c, text.charCodeAt(p + 1));
    if (open > 0) {
      this.begin(k.NodeDStart, p + open, S.NODE);
      return;
    }
    this.idOrAccessibility(c);
  }
  /** An acc statement (a diagram with them), else an id, at the cursor (its first character `c`). */
  idOrAccessibility(c) {
    const { p, k } = this;
    if (k.acc && lowerCode(c) === LOWER_A && this.accessibility()) return;
    const e = this.idEnd(p);
    if (e > p) this.emit(k.NodeId, p, e);
    else this.emit(Kind.Error, p, p + 1);
  }
  /** The keyword at the cursor (`\b` after it): whether it was there, and so lexed. */
  keyword() {
    const { p } = this;
    const e = p + this.word.length;
    if (!this.literal(this.word, p) || isWord(this.text.charCodeAt(e))) return false;
    this.emit(this.k.Keyword, p, e);
    return true;
  }
  /**
   * `accTitle: …`, `accDescr: …` or `accDescr { … }` at the cursor, with only blanks before it
   * on its line: whether one was there, and so lexed.
   */
  accessibility() {
    const { text, p } = this;
    const title = this.literal("acctitle", p);
    if (!title && !this.literal("accdescr", p) || !this.atLineStart(p)) return false;
    const r = this.blanks(p + 8);
    const next = text.charCodeAt(r);
    if (next === COLON) this.emit(title ? this.k.AccTitle : this.k.AccDescr, p, this.dotEnd(r + 1));
    else if (!title && next === LBRACE) this.emit(this.k.AccDescr, p, this.braceEnd(r + 1));
    else return false;
    return true;
  }
  /**
   * Whether only blanks stand between the last line break (LF, as `[\n]`; CRs are LFs by now)
   * and `p`, or the text's start.
   */
  atLineStart(p) {
    let b = p;
    while (b > 0 && isBlank(this.text.charCodeAt(b - 1))) b--;
    return b === 0 || this.text.charCodeAt(b - 1) === LF;
  }
  /** Past the first `}` from `q`, or the end of the text without one. */
  braceEnd(q) {
    const close = this.text.indexOf("}", q);
    return close === -1 ? this.n : close + 1;
  }
  /** `:::` or `::icon(` at the cursor: whether one was there, and so lexed. */
  colons() {
    const { p } = this;
    if (this.pair(p + 1, COLON, COLON)) {
      this.begin(this.k.ClassStart, p + 3, S.CLASS);
      return true;
    }
    if (this.literal("::icon(", p)) {
      this.begin(this.k.IconStart, p + 7, S.ICON);
      return true;
    }
    return false;
  }
  /** The blank run from the cursor (its first character `c`) to `b`, which no comment follows. */
  blankRun(c, b) {
    const { text, p } = this;
    let l = b - 1;
    while (l > p && text.charCodeAt(l) !== LF) l--;
    if (l > p) {
      this.emit(this.k.SpaceLine, p, l + 1);
      return;
    }
    if (c === LF) {
      let e = p + 1;
      while (text.charCodeAt(e) === LF) e++;
      this.emit(Kind.Newline, p, e);
      return;
    }
    this.emit(this.k.SpaceList, p, b);
  }
  /** The end of `[^\(\[\n\)\{\}]+` at `p`, or with shape data of `[^\(\[\n\)\{\}@]+`. */
  idEnd(p) {
    const { text, n } = this;
    let e = p;
    if (this.k.data) while (e < n && !isDataIdStop(text.charCodeAt(e))) e++;
    else while (e < n && !isIdStop(text.charCodeAt(e))) e++;
    return e;
  }
  node(c) {
    const { text, p } = this;
    const d = text.charCodeAt(p + 1);
    if (c === DQUOTE) {
      if (d === BACKTICK) this.begin(this.k.MdStringStart, p + 2, S.NSTR2);
      else this.begin(this.k.StringStart, p + 1, S.NSTR);
      return;
    }
    const close = closer(c, d);
    if (close > 0) {
      this.pop(this.k.NodeDEnd, p + close);
      return;
    }
    if (c !== RBRACE) {
      let e = p + 1;
      while (e < this.n && !isDescrStop(text.charCodeAt(e))) e++;
      this.emit(this.k.NodeDescr, p, e);
      return;
    }
    this.emit(this.k.NodeDescr, p, this.dotEnd(p));
  }
  /** `"` closes; `[^"]+` is the text. */
  nstr(c) {
    if (c === DQUOTE) {
      this.pop(this.k.StringEnd, this.p + 1);
      return;
    }
    const e = this.text.indexOf('"', this.p);
    this.emit(this.k.NodeDescr, this.p, e === -1 ? this.n : e);
  }
  /** Not a backtick or quote: the text; a backtick then a quote closes; a lone one of them matches no rule. */
  nstr2(c) {
    const { text, p } = this;
    if (c !== BACKTICK && c !== DQUOTE) {
      let e = p + 1;
      while (e < this.n && text.charCodeAt(e) !== BACKTICK && text.charCodeAt(e) !== DQUOTE) e++;
      this.emit(this.k.NodeDescr, p, e);
      return;
    }
    if (this.pair(p, BACKTICK, DQUOTE)) this.pop(this.k.MdStringEnd, p + 2);
    else this.emit(Kind.Error, p, p + 1);
  }
  /** `)` closes; `[^\)]+` is the icon, line breaks included. */
  icon(c) {
    if (c === RPAREN) {
      this.pop(this.k.IconEnd, this.p + 1);
      return;
    }
    const e = this.text.indexOf(")", this.p);
    this.emit(this.k.Icon, this.p, e === -1 ? this.n : e);
  }
  /**
   * `"` opens a quoted run; `[^}^"]+` is the data, line breaks included; `}` closes; a `^`
   * matches no rule.
   */
  shapeData(c) {
    const { text, p } = this;
    if (c === DQUOTE) {
      this.begin(this.k.ShapeDataQuote, p + 1, S.SHAPE_DATA_STR);
      return;
    }
    if (c === RBRACE) {
      this.pop(this.k.ShapeDataEnd, p + 1);
      return;
    }
    if (c === CARET) {
      this.emit(Kind.Error, p, p + 1);
      return;
    }
    let e = p + 1;
    while (e < this.n && !isDataStop(text.charCodeAt(e))) e++;
    this.emit(this.k.ShapeData, p, e);
  }
  /** `"` closes the quoted run; `[^"]+` is its text, line breaks included. */
  shapeDataStr(c) {
    if (c === DQUOTE) {
      this.pop(this.k.ShapeDataQuote, this.p + 1);
      return;
    }
    const e = this.text.indexOf('"', this.p);
    if (e === -1) this.openRun = this.source(this.p);
    this.emit(this.k.ShapeDataStr, this.p, e === -1 ? this.n : e);
  }
  /** `.+` is the class, to the line end; a line break right away ends it with no class. */
  classState(c) {
    if (!isLineEnd(c)) this.pop(this.k.Class, this.dotEnd(this.p));
    else if (c === LF) this.pop(this.k.ClassEnd, this.p + 1);
    else this.emit(Kind.Error, this.p, this.p + 1);
  }
};
var isIdStop = (c) => c === LPAREN || c === LBRACKET || c === LF || c === RPAREN || c === LBRACE || c === RBRACE;
var isDataIdStop = (c) => isIdStop(c) || c === AT;
var isDataStop = (c) => c === RBRACE || c === CARET || c === DQUOTE;
var isDescrStop = (c) => c === RPAREN || c === RBRACKET || c === LPAREN || c === RBRACE;
function opener(c, d) {
  switch (c) {
    case DASH:
      return d === RPAREN ? 2 : 0;
    case LPAREN:
      return d === DASH || d === LPAREN ? 2 : 1;
    case RPAREN:
      return d === RPAREN ? 2 : 1;
    case LBRACE:
      return d === LBRACE ? 2 : 0;
    case LBRACKET:
      return 1;
    default:
      return 0;
  }
}
function closer(c, d) {
  switch (c) {
    case RPAREN:
      return d === RPAREN ? 2 : 1;
    case RBRACKET:
      return 1;
    case RBRACE:
      return d === RBRACE ? 2 : 0;
    case LPAREN:
      return d === DASH || d === LPAREN ? 2 : 1;
    case DASH:
      return d === RPAREN ? 2 : 0;
    default:
      return 0;
  }
}

export {
  TREE_BASE_KINDS,
  TREE_JISON_NAMES,
  treeKinds,
  lexTree,
  treeGrammar,
  holesIn,
  TreeParser
};
