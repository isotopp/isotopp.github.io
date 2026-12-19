import {
  StateLexer
} from "./chunk-IG4MSXUD.mjs";
import {
  ExpectedTable,
  Kind,
  ParseState,
  Probe,
  QUOTE,
  STOP2 as STOP,
  charTable,
  codePointEnd,
  cook,
  eofNote,
  eofRelated,
  hasClass,
  inKindSet,
  isLineEnd,
  isUnicodeLetter,
  kindSet,
  nodeId,
  significantTokens,
  skipTo
} from "./chunk-VWTZUDWZ.mjs";
import {
  AMP,
  ASCII_MAX,
  AT,
  BACKSLASH,
  BACKTICK,
  CARET,
  COLON,
  COMMA,
  CR,
  DASH,
  DEFAULT_LIMITS,
  DOT,
  DQUOTE,
  EQUALS,
  GT,
  HASH,
  LBRACE,
  LBRACKET,
  LF,
  LIMIT_CODES,
  LOWER_A,
  LOWER_C,
  LOWER_H,
  LOWER_O,
  LOWER_V,
  LOWER_X,
  LPAREN,
  LT,
  LineIndex,
  PERCENT,
  PIPE,
  QUESTION,
  RBRACE,
  RBRACKET,
  RPAREN,
  SEMI,
  SLASH,
  STAR,
  TILDE,
  UNDERSCORE,
  isBlank,
  isDigit,
  isSpace,
  isWord,
  parseYaml,
  preprocess
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/flow-tables.ts
var FLOW_DIRECTIONS = /* @__PURE__ */ Object.freeze([
  "TB",
  "BT",
  "RL",
  "LR",
  "TD"
]);
var NO_ITEMS = /* @__PURE__ */ Object.freeze([]);
function kindSets(T, ID_KINDS, keywords) {
  return {
    ID: kindSet(...ID_KINDS),
    ALPHANUM: kindSet(
      T.Num,
      T.UnicodeText,
      T.NodeString,
      T.Dir,
      T.Down,
      T.Minus,
      T.Comma,
      T.Colon,
      T.Amp,
      T.Brkt,
      T.Mult
    ),
    NO_TAGS: kindSet(
      T.Num,
      T.NodeString,
      T.Space,
      T.Minus,
      T.Amp,
      T.UnicodeText,
      T.Colon,
      T.Mult,
      T.Brkt,
      T.Style,
      T.LinkStyle,
      T.ClassDef,
      T.Class,
      T.Click,
      T.Graph,
      T.Dir,
      ...keywords,
      T.End,
      T.Down,
      T.Up,
      T.StartLink
    ),
    STYLE_PART: kindSet(T.Num, T.NodeString, T.Colon, T.Space, T.Brkt, T.Style),
    TEXT_PART: kindSet(T.Text, T.TagStart, T.TagEnd, T.UnicodeText),
    EDGE_PART: kindSet(T.EdgeText, T.UnicodeText),
    NONE: kindSet(),
    LEXER_MODE: kindSet(
      T.Text,
      T.EdgeText,
      T.Str,
      T.MdStr,
      T.ShapeData,
      T.Click,
      T.CallbackName,
      T.CallbackArgs
    ),
    KEYWORDS: kindSet(T.End, T.Graph, ...keywords)
  };
}
function probeFollows(T, SHAPE_KINDS, LINK_KINDS) {
  return kindSet(
    ...SHAPE_KINDS,
    ...LINK_KINDS,
    T.StyleSeparator,
    T.Semi,
    T.Space,
    T.NoDir,
    T.Pipe,
    T.SQE,
    T.PE,
    T.DiamondStop,
    T.StadiumEnd,
    T.SubroutineEnd,
    T.CylinderEnd,
    T.DoubleCircleEnd,
    T.EllipseEnd,
    T.TrapEnd,
    T.InvTrapEnd,
    T.TagStart,
    T.ShapeDataEnd,
    T.Sep
  );
}
function expected(T, dialect, lists) {
  const { keywords, separators, names } = dialect;
  const { ID_KINDS, LINK_KINDS, SHAPE_KINDS } = lists;
  return new ExpectedTable([
    ["`&`", [T.Amp]],
    ["a link number such as `0`", [T.Num]],
    ["a node id", ID_KINDS],
    ["a link such as `-->`", LINK_KINDS],
    ["a node shape such as `[text]`", SHAPE_KINDS],
    ["label text", [T.Text, T.TagStart, T.EdgeText]],
    ["a quoted string", [T.Str, T.MdStr]],
    ["`]`", [T.SQE]],
    ["`)`", [T.PE]],
    ["`}`", [T.DiamondStop]],
    ["`|`", [T.Pipe]],
    ["`])`", [T.StadiumEnd]],
    ["`]]`", [T.SubroutineEnd]],
    ["`)]`", [T.CylinderEnd]],
    ["`)))`", [T.DoubleCircleEnd]],
    ["`-)`", [T.EllipseEnd]],
    ["`\\]`", [T.TrapEnd]],
    ["`/]`", [T.InvTrapEnd]],
    ["`:::`", [T.StyleSeparator]],
    [names.separator, [Kind.Newline, T.Semi, ...separators]],
    ["a space", [T.Space]],
    ["a direction such as `TD` or `LR`", [T.Dir, T.NoDir]],
    [names.header, [T.Graph]],
    ["`end`", [T.End]],
    [
      names.statement,
      [
        T.Style,
        T.LinkStyle,
        T.ClassDef,
        T.Class,
        T.Click,
        ...keywords,
        T.AccTitle,
        T.AccDescr,
        T.AccDescrMultilineValue,
        T.DirectionTB,
        T.DirectionBT,
        T.DirectionLR,
        T.DirectionRL,
        T.DirectionTD
      ]
    ],
    ["`default`", [T.Default]],
    ["`interpolate`", [T.Interpolate]],
    ["`href`", [T.Href]],
    ["a link target such as `_blank`", [T.LinkTarget]],
    [`${names.data} \`@{ \u2026 }\``, [T.ShapeData]],
    ...(dialect.expected ?? []).map(([name, kinds]) => [name, [...kinds]]),
    ["`}`", [T.ShapeDataEnd]],
    ["the end of the text", [Kind.EOF, T.Eof]]
  ]);
}
function flowTables(T, dialect) {
  const { keywords, separators, names } = dialect;
  const ID_KINDS = [
    T.Num,
    T.NodeString,
    T.Down,
    T.Minus,
    T.Default,
    T.Comma,
    T.Colon,
    T.Amp,
    T.Brkt,
    T.Mult,
    T.UnicodeText
  ];
  const LINE_END = [Kind.Newline, T.Semi, T.Eof, ...separators];
  const READ_PAST_KINDS = [Kind.Comment, Kind.Directive, T.ClickKeyword];
  const STATEMENT_START = [
    ...dialect.starts ?? [],
    T.Style,
    T.LinkStyle,
    T.ClassDef,
    T.Class,
    T.Click,
    ...keywords,
    T.AccTitle,
    T.AccDescr,
    T.NodeString
  ];
  const STATEMENT_KINDS = [
    ...STATEMENT_START,
    T.AccDescrMultilineValue,
    T.DirectionTB,
    T.DirectionBT,
    T.DirectionRL,
    T.DirectionLR,
    T.DirectionTD
  ];
  const DOC_KINDS = [
    ...STATEMENT_KINDS,
    T.Semi,
    Kind.Newline,
    T.Space,
    T.Eof,
    ...separators,
    Kind.EOF
  ];
  const BLANKS = [T.Space, Kind.Newline];
  const SHAPE_KINDS = [
    T.SQS,
    T.PS,
    T.DiamondStart,
    T.StadiumStart,
    T.SubroutineStart,
    T.CylinderStart,
    T.DoubleCircleStart,
    T.EllipseStart,
    T.TrapStart,
    T.InvTrapStart,
    T.TagEnd,
    T.VertexWithPropsStart
  ];
  const LINK_KINDS = [T.Link, T.StartLink, T.LinkId];
  const AFTER_DIR_KINDS = [T.Semi, Kind.Newline, ...separators];
  return {
    ...kindSets(T, ID_KINDS, keywords),
    SHAPES: {
      [T.SQS]: ["square", T.SQE, "node label", "`]`"],
      [T.DoubleCircleStart]: ["doublecircle", T.DoubleCircleEnd, "node label", "`)))`"],
      [T.EllipseStart]: ["ellipse", T.EllipseEnd, "node label", "`-)`"],
      [T.StadiumStart]: ["stadium", T.StadiumEnd, "node label", "`])`"],
      [T.SubroutineStart]: ["subroutine", T.SubroutineEnd, "node label", "`]]`"],
      [T.CylinderStart]: ["cylinder", T.CylinderEnd, "node label", "`)]`"],
      [T.TagEnd]: ["odd", T.SQE, "node label", "`]`"]
    },
    LINE_END,
    LINE_END_SET: kindSet(...LINE_END),
    READ_PAST: kindSet(...READ_PAST_KINDS),
    PARSER_TRIVIA: kindSet(...READ_PAST_KINDS, Kind.Space),
    BOUNDARY: kindSet(Kind.EOF, T.Eof, Kind.Newline, T.Semi, ...separators),
    STATEMENT_START,
    STATEMENT_KINDS,
    DOC_KINDS,
    BLOCK_DOC_KINDS: [...DOC_KINDS, T.End],
    BLANKS,
    HEADER_START: [...BLANKS, ...separators, T.Graph],
    HEADER_SKIP: kindSet(...BLANKS, ...separators),
    DIR_KINDS: [T.NoDir, T.Dir],
    AFTER_DIR: [T.Space, ...LINE_END],
    AFTER_DIR_END: kindSet(...AFTER_DIR_KINDS),
    // Without its own separators a dialect names every statement end: the list `separator()`
    // fails with, which the hint for two statements on a line goes by.
    AFTER_DIR_WANT: separators.length === 0 ? LINE_END : AFTER_DIR_KINDS,
    SHAPE_KINDS,
    GRAPH: [T.Graph],
    PS_ONLY: [T.PS],
    DIAMOND_ONLY: [T.DiamondStart],
    TRAP_ENDS: [T.TrapEnd, T.InvTrapEnd],
    STYLE_SEPARATOR: [T.StyleSeparator],
    SHAPE_DATA: [T.ShapeData],
    SHAPE_DATA_PARTS: [T.ShapeData, T.ShapeDataEnd],
    SPACE: [T.Space],
    AMP: [T.Amp],
    LINK_KINDS,
    LINK_AFTER_ID: [T.Link, T.StartLink],
    AFTER_EDGE_LABEL: [T.Space, T.NodeString],
    PIPE: [T.Pipe],
    COMMA: [T.Comma],
    STYLE_WANT: [T.NodeString],
    TEXT_WANT: [T.Text, T.Str],
    EDGE_WANT: [T.EdgeText, T.Str],
    NO_TAGS_WANT: [T.NodeString, T.Str],
    STR_WANT: [T.Str],
    LINK_STYLE_INDEX: [T.Default, T.Num],
    INTERPOLATE_OR_STYLE: [T.Interpolate, T.NodeString],
    CLICK_ACTION: [T.CallbackName, T.Href, T.Str, T.NodeString],
    CALLBACK_ARGS: [T.CallbackArgs],
    LINK_TARGET_OR_TOOLTIP: [T.LinkTarget, T.Str],
    BLOCK_HEADER: [T.Space, ...LINE_END],
    PROBE_FOLLOWS: probeFollows(T, SHAPE_KINDS, LINK_KINDS),
    EXPECTED: expected(T, dialect, { ID_KINDS, LINK_KINDS, SHAPE_KINDS }),
    STATEMENT_HINTS: {
      [T.Style]: "write it as `style <node id> <styles>`, e.g. `style A fill:#f9f,stroke:#333`",
      [T.ClassDef]: "write it as `classDef <name> <styles>`, e.g. `classDef hot fill:#f96`",
      [T.Class]: "write it as `class <node ids> <class name>`, e.g. `class A,B hot`",
      [T.LinkStyle]: "write it as `linkStyle <link numbers or default> <styles>`, e.g. `linkStyle 0,1 stroke:red`",
      [T.Click]: 'write it as `click <node id> <callback>` or `click <node id> "<url>"`, e.g. `click A "https://example.com"`',
      ...dialect.hints
    },
    dataName: names.data,
    linkHint: dialect.linkHint
  };
}

// shared/src/parser/flow-parser-base.ts
var COOKED = /[\r#}]/g;
function flowBuilderLimits(options) {
  return {
    maxEdges: options.maxEdges ?? DEFAULT_LIMITS.maxEdges,
    maxNodes: options.maxNodes ?? DEFAULT_LIMITS.maxNodes,
    inheritDir: options.inheritDir ?? false
  };
}
var FlowParserBase = class {
  constructor(src, options, dialect) {
    this.src = src;
    this.options = options;
    this.dialect = dialect;
    this.T = dialect.kinds;
    const tb = this.tb = dialect.tables;
    const pre = this.pre = options.preprocessed ?? preprocess(src);
    this.view = dialect.view(src, pre, options);
    if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
    this.ids = this.st.ids;
    this.db = dialect.builder(options, this.st.diagnostics);
    this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
    this.body = this.children;
    const probe = options.probe === void 0 ? void 0 : new Probe(src, options.probe, tb.PROBE_FOLLOWS);
    this.viewFrom = pre.bodyStart;
    this.probe = probe;
    this.fullTokens = dialect.lex(src, pre.bodyStart, this.view, true, probe);
    this.tokens = significantTokens(this.fullTokens, tb.PARSER_TRIVIA);
    if (probe) {
      if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
      else probe.trivia(this.fullTokens);
    }
  }
  T;
  tb;
  pre;
  view;
  st = new ParseState();
  ids;
  db;
  fullTokens;
  tokens;
  i = 0;
  /** Probe mode only (R-LANG-7). */
  probe;
  /** Source offset {@link tokens} was lexed from (after a restart, mid-document). */
  viewFrom;
  /** Line numbers, built for messages only. */
  lines;
  /** Brackets and labels open around the current token, innermost last. */
  opens = [];
  /** How the current statement is written, for errors inside it. */
  hint;
  // Lexing restarts in the initial state after an error inside a label or other lexer mode,
  // which would otherwise swallow the following lines.
  restartFrom = -1;
  lastRestart = -1;
  restarts = 0;
  // The document, and the blocks open around the current statement.
  children = [];
  frames = [];
  maxDepth;
  /** What v12's grammar collects into the innermost open block. */
  list = [];
  collect = false;
  body;
  // ---- tokens -------------------------------------------------------------------------
  kind(j = this.i) {
    return this.tokens.kind[j] ?? Kind.EOF;
  }
  start(j) {
    return this.tokens.start[j] ?? 0;
  }
  end(j) {
    return this.tokens.end[j] ?? 0;
  }
  /**
   * Without removed spans or a mask, `src[lo, hi)` holds none of {@link COOKED}, so a token
   * whose text and the character before it lie inside reads as it is (`isPlainRange`).
   * `hi` is the first such character at or after `lo` (the end without one): a token past it
   * searches again from the character before it, so each part of the source is searched once.
   */
  lo = 0;
  hi = 0;
  /** A token's text as v12 saw it (removed spans dropped, entities decoded). */
  raw(j = this.i) {
    const { src, view } = this;
    const s = this.start(j);
    const e = this.end(j);
    if (view.holes.length === 0 && !view.mask) {
      if (s > this.hi) {
        COOKED.lastIndex = this.lo = s - 1;
        this.hi = COOKED.test(src) ? COOKED.lastIndex - 1 : src.length;
      }
      if (s > this.lo && e <= this.hi) return src.slice(s, e);
    }
    return cook(src, s, e, view);
  }
  /**
   * Probe hook: the parser tests the current token for `kinds` (a constant list), or would
   * accept them there. Records them when it is the probed token.
   */
  tested(kinds) {
    const p = this.probe;
    if (p?.isAt(this.tokens, this.i, this.viewFrom)) p.tested(kinds, this.start(this.i));
  }
  /** Source start of a token, with the quotes around a string (the lexer drops them). */
  tokStart(j) {
    const { src, T } = this;
    const s = this.start(j);
    const k = this.kind(j);
    if (k === T.Str && src[s - 1] === '"') return s - 1;
    if (k === T.MdStr && src.startsWith('"`', s - 2)) return s - 2;
    if (k === T.Click) return this.keywordBefore(s, "click", false) ?? s;
    if (k === T.AccDescrMultilineValue) return this.keywordBefore(s, "accDescr", true) ?? s;
    return s;
  }
  /**
   * The source start of `word`, then blanks (with `{` and more blanks when `brace`), that end
   * at the source offset `at`, if they are there.
   */
  keywordBefore(at, word, brace) {
    const { src } = this;
    let b = at;
    while (b > 0 && isSpace(src.charCodeAt(b - 1))) b--;
    if (brace) {
      if (src.charCodeAt(b - 1) !== LBRACE) return void 0;
      b--;
      while (b > 0 && isSpace(src.charCodeAt(b - 1))) b--;
    }
    return src.startsWith(word, b - word.length) ? b - word.length : void 0;
  }
  /** Source end of a token, with what the lexer consumed after it without a token. */
  tokEnd(j) {
    const { T } = this;
    const e = this.end(j);
    const k = this.kind(j);
    if (k === T.Str && this.src[e] === '"') return e + 1;
    if (k === T.MdStr && this.src.startsWith('`"', e)) return e + 2;
    if (k === T.AccDescrMultilineValue && this.src.charCodeAt(e) === RBRACE) return e + 1;
    return e;
  }
  range(a, b = a) {
    return { start: this.tokStart(a), end: this.tokEnd(b) };
  }
  /** From token `from` to the last one consumed. */
  span(from) {
    const start = this.tokStart(from);
    return { start, end: this.i > from ? this.tokEnd(this.i - 1) : start };
  }
  /** Concatenated token text of a run (ids, styles), as v12 joined the token texts. */
  runText(from, to) {
    let s = "";
    for (let j = from; j < to; j++) s += this.raw(j);
    return s;
  }
  // ---- errors and recovery ------------------------------------------------------------
  lineOf(at) {
    return (this.lines ??= new LineIndex(this.src)).position(at).line + 1;
  }
  /** How an error message names the token at `j`. */
  found(j = this.i) {
    const { T } = this;
    const k = this.kind(j);
    if (k === Kind.EOF || k === T.Eof) return "the end of the text";
    if (k === Kind.Newline) return "a line break";
    if (k === T.Space) return "a space";
    if (k === Kind.Error) return `the character \`${this.raw(j)}\``;
    const { src } = this;
    const quoted = k === T.Str || k === T.MdStr;
    const t = (quoted ? src.slice(this.tokStart(j), this.start(j)) + this.raw(j) + src.slice(this.end(j), this.tokEnd(j)) : this.raw(j)).trim();
    return t.length > 24 ? `\`${t.slice(0, 24)}\u2026\`` : `\`${t}\``;
  }
  /** Offset of the line break ending the line that holds `at`. */
  lineBreakAfter(at) {
    const { src } = this;
    let e = at;
    while (e < src.length && src[e] !== "\n" && src[e] !== "\r") e++;
    return e;
  }
  /** The next statement boundary (`;` or line break) at or after `at`. */
  boundaryAfter(at) {
    const { src } = this;
    let e = at;
    while (e < src.length && src[e] !== "\n" && src[e] !== "\r" && src[e] !== ";") e++;
    return e;
  }
  restartAt(at) {
    if (at > this.lastRestart && at <= this.src.length && this.restarts < 64) {
      this.restartFrom = at;
    }
  }
  /** A fix hint for common slips, from the text found where the error is. */
  hintFor(text) {
    if (/^\s*[-=.<>ox~]+\s*$/.test(text) && /[-=.~]/.test(text)) return this.tb.linkHint;
    return void 0;
  }
  /** Report what was found where one of `want` was expected, then stop the statement. */
  fail(want, hint) {
    this.tested(want);
    const { st, opens, tb } = this;
    const k = this.kind();
    const where = this.range(this.i);
    this.unclosedString(k, where);
    const open = opens[opens.length - 1];
    if (open) this.unclosed(open, k, where, want);
    this.restartAt(
      opens.length > 0 || inKindSet(tb.LEXER_MODE, k) || k === Kind.Error && this.raw() === "#" ? this.lineBreakAfter(where.start) : this.boundaryAfter(where.start)
    );
    if (k === Kind.Error) this.badCharacter(want, hint, where);
    st.diagnostics.unexpected(
      "UNEXPECTED",
      where,
      tb.EXPECTED.names(want),
      this.found(),
      void 0,
      hint ?? this.explain(want, open !== void 0)
    );
    throw STOP;
  }
  /** {@link fail} for a string that ran to the end of the text; returns when that is not it. */
  unclosedString(k, where) {
    const { st, src, T } = this;
    if (k !== Kind.EOF) return;
    const prev = this.i - 1;
    const prevKind = this.kind(prev);
    if (prevKind !== T.Str && prevKind !== T.MdStr || this.end(prev) < src.length) return;
    const q = { start: this.tokStart(prev), end: this.start(prev) };
    st.diagnostics.error(
      "UNCLOSED_STRING",
      prevKind === T.MdStr ? "Unclosed markdown string: this string has no closing backtick and quote. Add a closing backtick and quote." : 'Unclosed string: this string has no closing quote. Add `"` to close it.',
      q,
      eofNote(src, where)
    );
    this.restartAt(this.lineBreakAfter(q.end));
    throw STOP;
  }
  /**
   * {@link fail} inside `open`, when the text ends or the error is on a later line than the
   * opener; returns when it is on the opener's line.
   */
  unclosed(open, k, where, want) {
    const { st, src, tb } = this;
    const atEnd = k === Kind.EOF;
    if (!atEnd && this.lineOf(where.start) <= this.lineOf(open.range.start)) return;
    const got = atEnd ? "" : ` before ${this.found()}`;
    st.diagnostics.error(
      "UNCLOSED",
      `Unclosed ${open.what}: the \`${src.slice(open.range.start, open.range.end)}\` has no closing ${open.closer}${got}. Add ${open.closer} to close it.`,
      open.range,
      {
        expected: tb.EXPECTED.names(want),
        related: [atEnd ? eofRelated(src, where) : { message: "Found here.", range: where }]
      }
    );
    this.restartAt(this.lineBreakAfter(open.range.end));
    throw STOP;
  }
  /** {@link fail} at a character the lexer has no token for. */
  badCharacter(want, hint, where) {
    const { st, src, tb } = this;
    const text = this.raw();
    if (text === "#" && /^#\w+;/.test(src.slice(where.start, where.start + 40))) {
      st.diagnostics.error(
        "ENTITY_OUTSIDE_LABEL",
        'Entities such as `#quot;` work only inside labels: put the text in a label, e.g. `A["#quot;"]`.',
        where
      );
      throw STOP;
    }
    const why = hint ?? this.hintFor(text);
    st.diagnostics.error(
      "UNEXPECTED_CHARACTER",
      `Unexpected character \`${text}\`${why ? `; ${why}` : ""}.`,
      where,
      { expected: tb.EXPECTED.names(want) }
    );
    throw STOP;
  }
  /** A fix for an unexpected token, from what it is and where. */
  explain(want, inLabel) {
    const { T, tb } = this;
    const k = this.kind();
    const text = this.raw();
    if (inLabel && /^[[\](){}|]/.test(text)) {
      return 'to use brackets in a label, put it in quotes, e.g. `A["a (b)"]`';
    }
    if (inLabel && (k === T.Str || k === T.MdStr)) {
      return 'to use quotes in a label, quote it all and write them as `#quot;`, e.g. `A["say #quot;hi#quot;"]`';
    }
    const general = this.hintFor(text);
    if (general) return general;
    if (inKindSet(tb.KEYWORDS, k)) {
      const word = text.trim();
      return `\`${word}\` is a keyword: use another node id, and \`${word}\` as its label if needed, e.g. \`X[${word}]\``;
    }
    if (want === tb.LINE_END && inKindSet(tb.ID, k)) {
      return "put each statement on its own line, or separate them with `;`";
    }
    return this.hint;
  }
  /** Skip to the next statement boundary after an error (R-PARSE-4). */
  recover() {
    this.opens.length = 0;
    const { probe, tb } = this;
    if (this.restartFrom < 0) {
      probe?.freeze();
      this.i = skipTo(this.tokens, this.i, tb.BOUNDARY);
      return;
    }
    const from = this.restartFrom;
    this.restartFrom = -1;
    this.lastRestart = from;
    this.restarts++;
    const lexedAgain = probe !== void 0 && from < probe.offset ? probe : void 0;
    if (lexedAgain) lexedAgain.reset();
    else probe?.freeze(true);
    this.tokens = significantTokens(
      this.dialect.lex(this.src, from, this.view, false, lexedAgain),
      tb.PARSER_TRIVIA
    );
    this.viewFrom = from;
    this.i = 0;
  }
  // ---- token rules --------------------------------------------------------------------
  expect(k, ...also) {
    if (this.probe !== void 0) this.tested([k, ...also]);
    if (this.kind() !== k) this.fail([k, ...also]);
    return this.i++;
  }
  separator() {
    const { tb } = this;
    this.tested(tb.LINE_END);
    if (!inKindSet(tb.LINE_END_SET, this.kind())) this.fail(tb.LINE_END);
    this.i++;
  }
  run(table, want) {
    this.tested(want);
    if (!inKindSet(table, this.kind())) this.fail(want);
    const from = this.i++;
    for (; ; ) {
      this.tested(want);
      if (!inKindSet(table, this.kind())) break;
      this.i++;
    }
    return [this.runText(from, this.i), this.span(from)];
  }
  idString() {
    return this.run(this.tb.ID, this.tb.STYLE_WANT);
  }
  alphaNum() {
    return this.run(this.tb.ALPHANUM, this.tb.STYLE_WANT);
  }
  /**
   * A label: a string (one Str/MdStr token) or a first text token, then more text tokens of
   * `part` (jison's left-recursive `text`).
   */
  labelRun(part, want, strType) {
    const { T } = this;
    const from = this.i;
    this.tested(want);
    const k = this.kind();
    let type;
    if (k === T.Str || k === T.MdStr) type = k === T.Str ? strType : "markdown";
    else if (inKindSet(part, k)) type = "text";
    else return this.fail(want);
    this.i++;
    for (; ; ) {
      this.tested(want);
      if (!inKindSet(part, this.kind())) break;
      this.i++;
    }
    return { text: this.runText(from, this.i), type, range: this.span(from) };
  }
  text() {
    return this.labelRun(this.tb.TEXT_PART, this.tb.TEXT_WANT, "string");
  }
  edgeText() {
    return this.labelRun(this.tb.EDGE_PART, this.tb.EDGE_WANT, "string");
  }
  textNoTags() {
    return this.labelRun(this.tb.NO_TAGS, this.tb.NO_TAGS_WANT, "text");
  }
  /** Consume an opener, remembered for errors until {@link closer}. */
  open(what, close) {
    this.opens.push({ range: this.range(this.i), what, closer: close });
    this.i++;
  }
  closer(k) {
    this.expect(k, this.T.Text);
    this.opens.pop();
  }
  /**
   * The text of the `@{ … }` at the cursor, as v12 put it together: blocks back to back are
   * one, a line break in a string is `<br/>`.
   */
  dataBlock() {
    const { src, T, tb } = this;
    const opener = this.range(this.i);
    this.i++;
    const text = { built: "", inString: false };
    let close;
    let blockOpener = opener;
    for (; ; ) {
      this.dataPieces(text);
      if (this.kind() !== T.ShapeDataEnd) {
        this.opens.push({ range: blockOpener, what: tb.dataName, closer: "`}`" });
        this.fail([T.ShapeDataEnd]);
      }
      close = this.start(this.i);
      this.i++;
      this.tested(tb.SHAPE_DATA);
      if (this.kind() !== T.ShapeData) break;
      blockOpener = this.range(this.i);
      this.i++;
    }
    const { built } = text;
    const inner = { start: opener.end, end: close };
    return {
      built,
      opener,
      whole: { start: opener.start, end: close + 1 },
      inner,
      // v12 parsed `{\n<data>\n}`; a `#` comment reads differently without those newlines.
      inPlace: src.slice(inner.start, inner.end) === built && !built.includes("#"),
      multiline: built.includes("\n")
    };
  }
  /**
   * The text tokens of one `@{ … }` added to `text.built`. A string may run from one block
   * into the next, so `text.inString` carries on.
   */
  dataPieces(text) {
    const { T, tb } = this;
    for (; ; ) {
      this.tested(tb.SHAPE_DATA_PARTS);
      if (this.kind() !== T.ShapeData) return;
      const piece = this.raw();
      if (piece === '"' && this.end(this.i) === this.start(this.i) + 1) {
        text.inString = !text.inString;
        text.built += piece;
      } else text.built += text.inString ? piece.replace(/\n\s*/g, "<br/>") : piece;
      this.i++;
    }
  }
  /**
   * `block` read as YAML: several lines as block YAML, one line as `{ … }`, from the source
   * offset `braceAt` of its `{` when it is read where it stands.
   */
  readData(block, braceAt) {
    const { built, whole, inner, inPlace, multiline } = block;
    return inPlace ? parseYaml(this.src, multiline ? inner : { start: braceAt, end: whole.end }) : parseYaml(multiline ? built + "\n" : `{
${built}
}`);
  }
  /**
   * Report a block's YAML diagnostics, at their own ranges when `ranged`, else at `whole`. An
   * error is semantic: the tokens are fine, so the parse goes on and reports later errors in
   * the same statement too (R-PARSE-4).
   */
  reportData(diagnostics, ranged, whole) {
    const { st } = this;
    for (const d of diagnostics) {
      const r = ranged ? d.range : whole;
      if (d.severity === "error") {
        st.diagnostics.error("SHAPE_DATA", d.message, r);
      } else st.diagnostics.warning(d.code, d.message, r);
    }
  }
};

// shared/src/parser/flow-parser.ts
function byName(list) {
  if (list.length < 8) return (name) => list.find((n) => n.name === name);
  const map = /* @__PURE__ */ new Map();
  for (const n of list) if (!map.has(n.name)) map.set(n.name, n);
  return (name) => map.get(name);
}
var FlowParser = class extends FlowParserBase {
  /**
   * A statement of the dialect's own that starts with the kind `t` (the cursor is on it): what
   * v12's grammar adds to an enclosing block's list for it, or `undefined` when `t` starts
   * none.
   */
  ownStatement(_t, _out) {
    return void 0;
  }
  /** Whether a mention of the unknown `name` makes a vertex: not a blank one. */
  creates(name) {
    return name.trim() !== "";
  }
  /**
   * What a mention `node` hands the builder: `parts`, to which a dialect may add where they
   * were written (`shapeFrom` is the first token of the shape, when the mention may have one).
   */
  mentionParts(_node, parts, _shapeFrom) {
    return parts;
  }
  /** The word at the source offset `at`, after the header keyword, is no direction. */
  notDirection(_at) {
  }
  // ---- vertices and chains ------------------------------------------------------------
  /**
   * Vertices a `style` line made, by name, with that line's AST id, until a node mention names
   * them. One that no mention names takes the line's id, so its `data-ast` is in the AST (#987).
   */
  styledOnly = /* @__PURE__ */ new Map();
  /** A vertex's AST id is its first mention's: `n:<name>`. */
  nodeAst(name) {
    return this.db.vertices.get(name)?.ast ?? nodeId(name);
  }
  /** The AST id of a node mention of `name` (`n:<name>`, `n:<name>@2`, …). */
  nodeMention(name) {
    if (this.styledOnly.size > 0) this.styledOnly.delete(name);
    return this.ids.node(name);
  }
  /** A mention that may create the vertex: its definition when it does. */
  nodeSymbol(name, r) {
    const known = this.db.vertices.has(name);
    if (!known && this.db.hasEdge(name)) return this.edgeSymbol(name, r);
    const creates = !known && this.creates(name);
    this.st.symbol(name, "node", r, creates ? "def" : "ref");
  }
  /** Whether `name` is an edge id and no vertex's (`e1` after `A e1@--> B`). */
  namesEdge(name) {
    return !this.db.vertices.has(name) && this.db.hasEdge(name);
  }
  /** A `class` statement target: an edge mention when it names an edge (v12 `setClass`). */
  classTarget(name, r) {
    if (this.namesEdge(name)) this.edgeSymbol(name, r);
    else this.st.symbol(name, "node", r, "ref");
  }
  /**
   * A mention of the edge id `name` at `r`. A generated id (`L_B_D_0`) is made of its ends'
   * names, so each end also gets a node mention inside it: renaming the node then renames the
   * id with it, and the written id keeps naming the same edge (#170).
   */
  edgeSymbol(name, r) {
    this.st.symbol(name, "edge", r, "ref");
    const edge = this.db.edgeNamed(name);
    if (!edge || edge.isUserDefinedId || this.src.slice(r.start, r.end) !== name) return;
    const { start, end } = edge;
    if (!name.startsWith(`L_${start}_${end}_`)) return;
    const from = r.start + 2;
    const to = from + start.length + 1;
    this.st.symbol(start, "node", { start: from, end: from + start.length }, "ref");
    this.st.symbol(end, "node", { start: to, end: to + end.length }, "ref");
  }
  vertex() {
    const startTok = this.i;
    const [name, nameRange] = this.idString();
    this.nodeSymbol(name, nameRange);
    const node = {
      id: this.nodeMention(name),
      type: "Node",
      range: nameRange,
      name,
      nameRange
    };
    const shapeFrom = this.i;
    const parts = this.shape();
    this.db.addVertex(
      name,
      this.nodeAst(name),
      nameRange,
      this.mentionParts(node, parts, shapeFrom)
    );
    if (parts.type !== void 0) node.shape = parts.type;
    if (parts.label) node.label = parts.label;
    node.range = this.span(startTok);
    return node;
  }
  /** The bracketed shape and label after a node id, if any. */
  shape() {
    const { T, tb } = this;
    this.tested(tb.SHAPE_KINDS);
    const k = this.kind();
    const simple = tb.SHAPES[k];
    if (simple) {
      this.open(simple[2], simple[3]);
      const label = this.text();
      this.closer(simple[1]);
      return { label, type: simple[0] };
    }
    if (k === T.PS || k === T.DiamondStart) return this.nestedShape(k);
    if (k === T.VertexWithPropsStart) return this.propsShape();
    if (k === T.TrapStart || k === T.InvTrapStart) return this.trapShape(k);
    return {};
  }
  /** `(…)` and `{…}`, or doubled: `((…))` and `{{…}}`. The cursor is on the opener `k`. */
  nestedShape(k) {
    const { T, tb } = this;
    const round = k === T.PS;
    const close = round ? T.PE : T.DiamondStop;
    const closeText = round ? "`)`" : "`}`";
    this.open("node label", closeText);
    this.tested(round ? tb.PS_ONLY : tb.DIAMOND_ONLY);
    if (this.kind() !== k) {
      const label2 = this.text();
      this.closer(close);
      return { label: label2, type: round ? "round" : "diamond" };
    }
    this.open("node label", closeText);
    const label = this.text();
    this.closer(close);
    this.closer(close);
    return { label, type: round ? "circle" : "hexagon" };
  }
  /** `[field:value|label]`; the cursor is on its opener. */
  propsShape() {
    const { T } = this;
    this.open("node label", "`]`");
    const field = this.raw(this.expect(T.NodeString));
    this.expect(T.Colon);
    const value = this.raw(this.expect(T.NodeString));
    this.expect(T.Pipe);
    const label = this.text();
    this.closer(T.SQE);
    const props = Object.fromEntries([[field, value]]);
    return { label, type: "rect", props };
  }
  /** `[/…\]`, `[\…/]`, `[/…/]` and `[\…\]`; the cursor is on the opener `k`. */
  trapShape(k) {
    const { T, tb } = this;
    const trap = k === T.TrapStart;
    this.open("node label", trap ? "`\\]` or `/]`" : "`/]` or `\\]`");
    const label = this.text();
    this.tested(tb.TRAP_ENDS);
    if (this.kind() !== (trap ? T.InvTrapEnd : T.TrapEnd)) {
      this.closer(trap ? T.TrapEnd : T.InvTrapEnd);
      return { label, type: trap ? "trapezoid" : "inv_trapezoid" };
    }
    this.i++;
    this.opens.pop();
    return { label, type: trap ? "lean_right" : "lean_left" };
  }
  styledVertex() {
    const node = this.vertex();
    this.tested(this.tb.STYLE_SEPARATOR);
    if (this.kind() === this.T.StyleSeparator) {
      this.i++;
      const [cls, r] = this.idString();
      this.st.symbol(cls, "class", r, "ref");
      this.db.setClass(node.name, cls);
      node.className = cls;
      node.range = { start: node.range.start, end: r.end };
    }
    return node;
  }
  applyData(node, data) {
    this.db.addVertex(
      node.name,
      this.nodeAst(node.name),
      data.range,
      this.mentionParts(node, { data: data.value })
    );
    node.dataRange = data.range;
    node.range = { start: node.range.start, end: data.range.end };
  }
  /**
   * `A`, `A@{…}`, `A & B & …`: the nodes, each also pushed to `chain`. With the dialect's
   * `dataBlanks`, blanks (no line break) may come before `@{`: 12.4.0's flowchart
   * `node SPACE shapeData` (mermaid-js/mermaid#8591). The lexer makes one `Space` of a run of
   * blanks, as v12's `SPACE` was.
   */
  node(chain) {
    const { T, tb } = this;
    let last = this.styledVertex();
    const nodes = [last];
    chain.push(last);
    for (; ; ) {
      this.tested(tb.SHAPE_DATA);
      if (this.dialect.dataBlanks && this.kind() === T.Space && this.kind(this.i + 1) === T.ShapeData)
        this.i++;
      const data = this.kind() === T.ShapeData ? this.shapeData() : void 0;
      this.tested(tb.SPACE);
      const next = this.kind() === T.Space && this.ampersand(!!data) ? this.styledVertex() : void 0;
      if (data) this.applyData(last, data);
      if (!next) return nodes;
      nodes.push(next);
      chain.push(next);
      last = next;
    }
  }
  /**
   * The blanks at the cursor and a ` & ` after them: whether another node follows. `afterData`
   * is whether the node before had `@{ … }`, which only `&` may follow on its line unless the
   * dialect's `dataBlanks` is on.
   */
  ampersand(afterData) {
    const { T, tb } = this;
    do {
      this.i++;
      this.tested(tb.SPACE);
    } while (this.kind() === T.Space);
    this.tested(tb.AMP);
    if (this.kind() !== T.Amp) {
      if (afterData && !this.dialect.dataBlanks)
        this.fail(
          [T.Amp],
          `after ${tb.dataName} \`@{ \u2026 }\` only \`&\` and another node may follow on the line`
        );
      return false;
    }
    this.i++;
    this.tested(tb.SPACE);
    if (this.kind() !== T.Space) this.fail([T.Space]);
    do
      this.i++;
    while (this.kind() === T.Space);
    return true;
  }
  link() {
    const { T, tb } = this;
    const from = this.i;
    let id;
    this.tested(tb.LINK_KINDS);
    if (this.kind() === T.LinkId) {
      id = this.raw();
      const r = { start: this.start(this.i), end: this.end(this.i) - 1 };
      this.st.symbol(id.slice(0, -1), "edge", r, "def");
      this.i++;
    }
    this.tested(tb.LINK_AFTER_ID);
    if (this.kind() === T.Link) {
      const info = this.dialect.destructLink(this.raw(this.i++));
      if (id !== void 0) info.id = id;
      let label;
      this.tested(tb.PIPE);
      if (this.kind() === T.Pipe) {
        this.open("edge label", "`|`");
        label = this.text();
        info.text = { text: label.text, type: label.type };
        this.closer(T.Pipe);
        this.tested(tb.AFTER_EDGE_LABEL);
        if (this.kind() === T.Space) this.i++;
      }
      return [info, this.span(from), label];
    }
    if (this.kind() === T.StartLink) {
      const startText = this.raw();
      this.opens.push({
        range: this.range(this.i),
        what: "edge label",
        closer: "arrow such as `-->`"
      });
      this.i++;
      const label = this.edgeText();
      const end = this.raw(this.expect(T.Link, T.EdgeText));
      this.opens.pop();
      const info = this.dialect.destructLink(end, startText);
      info.text = { text: label.text, type: label.type };
      if (id !== void 0) info.id = id;
      return [info, this.span(from), label];
    }
    return this.fail([T.Link, T.StartLink]);
  }
  /**
   * Nodes joined by links, pushed to `chain` with an edge node per edge. Returns what v12
   * collected into an enclosing block.
   */
  vertexStatement(collect, chain) {
    const { db, ids, T, tb } = this;
    let stmt = this.node(chain);
    let names = stmt.map((n) => n.name);
    const first = names;
    const later = [];
    for (; ; ) {
      this.tested(tb.LINK_KINDS);
      const t = this.kind();
      if (t !== T.Link && t !== T.StartLink && t !== T.LinkId) {
        return later.length === 0 ? first : [...later.reverse().flat(), ...first];
      }
      const [info, linkRange, label] = this.link();
      const next = this.node(chain);
      const nextNames = next.map((n) => n.name);
      const before = db.edges.length;
      db.addLink({
        starts: names,
        ends: nextNames,
        info,
        astFor: (a, b) => ids.edge(a, b),
        at: linkRange
      });
      this.edgeNodes(before, stmt, next, linkRange, label, chain);
      if (collect) later.push(nextNames);
      stmt = next;
      names = nextNames;
    }
  }
  /** An edge node on `chain` for each edge the model has from index `before` on. */
  edgeNodes(before, starts, ends, linkRange, label, chain) {
    const { db } = this;
    const fromOf = byName(starts);
    const toOf = byName(ends);
    for (let k = before; k < db.edges.length; k++) {
      const edge = db.edges[k];
      const from = fromOf(edge.start);
      const to = toOf(edge.end);
      const ast = {
        id: edge.ast,
        type: "Edge",
        range: {
          start: from?.range.start ?? linkRange.start,
          end: to?.range.end ?? linkRange.end
        },
        from: edge.start,
        to: edge.end,
        edgeId: edge.id,
        linkRange
      };
      if (label) ast.label = label;
      chain.push(ast);
    }
  }
  // ---- other statements ---------------------------------------------------------------
  style() {
    const { tb } = this;
    this.tested(tb.STYLE_WANT);
    if (!inKindSet(tb.STYLE_PART, this.kind())) this.fail([this.T.NodeString]);
    const from = this.i++;
    for (; ; ) {
      this.tested(tb.STYLE_WANT);
      if (!inKindSet(tb.STYLE_PART, this.kind())) break;
      this.i++;
    }
    return this.runText(from, this.i);
  }
  stylesOpt() {
    const out = [this.style()];
    for (; ; ) {
      this.tested(this.tb.COMMA);
      if (this.kind() !== this.T.Comma) break;
      this.i++;
      out.push(this.style());
    }
    return out;
  }
  /**
   * Each id of a comma list written at `r`, with its own range when the list is written as is
   * (else `r`): passed to `mention` and pushed to `out`.
   */
  refs(list, r, out, mention) {
    let at = r.start;
    const exact = this.src.slice(r.start, r.end) === list;
    for (const part of list.split(",")) {
      mention(part, exact ? { start: at, end: at + part.length } : r);
      out.push(part);
      at += part.length + 1;
    }
  }
  linkStyleStatement() {
    const { db, T, tb } = this;
    const at = this.i;
    this.i++;
    this.expect(T.Space);
    const positions = [];
    this.tested(tb.LINK_STYLE_INDEX);
    if (this.kind() === T.Default) positions.push(this.raw(this.i++));
    else {
      positions.push(this.raw(this.expect(T.Num, T.Default)));
      while (this.kind() === T.Comma) {
        this.i++;
        positions.push(this.raw(this.expect(T.Num)));
      }
    }
    this.expect(T.Space);
    this.tested(tb.INTERPOLATE_OR_STYLE);
    if (this.kind() !== T.Interpolate) {
      const styles = this.stylesOpt();
      db.updateLink(positions, styles, this.span(at));
      return;
    }
    this.i++;
    this.expect(T.Space);
    const [interpolate] = this.alphaNum();
    if (this.kind() === T.Space) {
      this.i++;
      const styles = this.stylesOpt();
      if (db.updateLinkInterpolate(positions, interpolate, this.span(at)))
        db.updateLink(positions, styles, this.span(at));
    } else db.updateLinkInterpolate(positions, interpolate, this.span(at));
  }
  /** A `"…"` value in a click statement (one Str token, as jison requires). */
  expectStr(...also) {
    const { T, tb } = this;
    if (this.probe !== void 0) this.tested([T.Str, ...also]);
    if (this.kind() !== T.Str) return this.fail([T.Str, ...also]);
    return this.labelRun(tb.NONE, tb.STR_WANT, "string").text;
  }
  /** `click …` and `call …`; returns the callback, for the AST. */
  clickStatement(out) {
    const { db, T, tb } = this;
    const at = this.i;
    const id = this.raw(this.i++);
    this.refs(
      id,
      { start: this.start(at), end: this.end(at) },
      out,
      (part, pr) => this.st.symbol(part, "node", pr, "ref")
    );
    this.tested(tb.CLICK_ACTION);
    const k = this.kind();
    if (k === T.CallbackName) {
      const name = this.raw(this.i++);
      this.tested(tb.CALLBACK_ARGS);
      const args = this.kind() === T.CallbackArgs ? this.raw(this.i++) : void 0;
      return this.callback(id, at, name, args);
    }
    let url;
    if (k === T.Href) {
      this.i++;
      url = this.expectStr();
    } else if (k === T.Str) url = this.expectStr();
    else return this.callback(id, at, this.alphaNum()[0]);
    this.tested(tb.SPACE);
    if (this.kind() !== T.Space) {
      db.setLink(id, url, this.span(at));
      return;
    }
    this.i++;
    this.tested(tb.LINK_TARGET_OR_TOOLTIP);
    if (this.kind() === T.LinkTarget) {
      db.setLink(id, url, this.span(at), this.raw(this.i++));
      return;
    }
    const tooltip = this.expectStr(T.LinkTarget);
    if (this.kind() === T.Space) {
      this.i++;
      const target = this.raw(this.expect(T.LinkTarget));
      db.setLink(id, url, this.span(at), target);
    } else db.setLink(id, url, this.span(at));
    db.setTooltip(id, tooltip);
  }
  /** `click id name(args) "tooltip"`, from the name on: the callback, for the AST. */
  callback(id, at, name, args) {
    const { db } = this;
    const tooltip = this.tooltip();
    db.setClickEvent(id, name, this.span(at), args);
    if (tooltip !== void 0) db.setTooltip(id, tooltip);
    return args === void 0 ? { targets: id.split(","), name } : { targets: id.split(","), name, args };
  }
  /** An optional ` "tooltip"` after a callback. */
  tooltip() {
    this.tested(this.tb.SPACE);
    if (this.kind() !== this.T.Space) return void 0;
    this.i++;
    return this.expectStr();
  }
  simple(k, from, refsOut) {
    const r = this.span(from);
    const name = k.charAt(0).toLowerCase() + k.slice(1);
    this.st.statement(name, r);
    return { id: this.ids.statement(name), type: k, range: r, refs: refsOut };
  }
  /** One statement. Returns what v12's grammar adds to an enclosing block's list. */
  statement(collect, out) {
    const { db, st, T, tb } = this;
    this.tested(tb.STATEMENT_KINDS);
    const t = this.kind();
    this.hint = tb.STATEMENT_HINTS[t];
    const from = this.i;
    const refList = [];
    switch (t) {
      case T.Style: {
        this.i++;
        this.expect(T.Space);
        const [id, r] = this.idString();
        this.nodeSymbol(id, r);
        refList.push(id);
        this.expect(T.Space);
        const styles = this.stylesOpt();
        const known = db.vertices.has(id);
        db.addVertex(id, this.nodeAst(id), r, { styles });
        const stmt = this.simple("Style", from, refList);
        if (!known && db.vertices.has(id)) this.styledOnly.set(id, stmt.id);
        out.push(stmt);
        this.separator();
        return NO_ITEMS;
      }
      case T.LinkStyle:
        this.linkStyleStatement();
        out.push(this.simple("LinkStyle", from, refList));
        this.separator();
        return NO_ITEMS;
      case T.ClassDef: {
        this.i++;
        this.expect(T.Space);
        const [id, r] = this.idString();
        this.expect(T.Space);
        const styles = this.stylesOpt();
        this.refs(id, r, refList, (part, pr) => st.symbol(part, "class", pr, "def"));
        db.addClass(id, styles);
        out.push(this.simple("ClassDef", from, refList));
        this.separator();
        return NO_ITEMS;
      }
      case T.Class: {
        this.i++;
        this.expect(T.Space);
        const [targets, r] = this.idString();
        this.expect(T.Space);
        const [cls, cr] = this.idString();
        this.refs(targets, r, refList, (part, pr) => this.classTarget(part, pr));
        st.symbol(cls, "class", cr, "ref");
        refList.push(cls);
        db.setClass(targets, cls);
        out.push(this.simple("Class", from, refList));
        this.separator();
        return NO_ITEMS;
      }
      case T.Click: {
        const callback = this.clickStatement(refList);
        const stmt = this.simple("Click", from, refList);
        if (callback !== void 0) stmt.callback = callback;
        out.push(stmt);
        this.separator();
        return NO_ITEMS;
      }
      case T.DirectionTB:
      case T.DirectionBT:
      case T.DirectionRL:
      case T.DirectionLR:
      case T.DirectionTD:
        this.i++;
        out.push(this.simple("Direction", from, refList));
        return { stmt: "dir", value: FLOW_DIRECTIONS[t - T.DirectionTB] ?? "TB" };
      default:
        if (inKindSet(tb.ID, t)) return this.chain(collect, out);
        return this.accStatement(t, out) ?? this.ownStatement(t, out) ?? this.fail(tb.STATEMENT_START);
    }
  }
  /** `accTitle`, `accDescr` and `accDescr { … }`: the value, or `undefined` for another kind. */
  accStatement(t, out) {
    const { db, T } = this;
    const from = this.i;
    let value;
    if (t === T.AccTitle) {
      this.i++;
      value = this.raw(this.expect(T.AccTitleValue)).trim();
      db.setAccTitle(value);
    } else if (t === T.AccDescr) {
      this.i++;
      value = this.raw(this.expect(T.AccDescrValue)).trim();
      db.setAccDescription(value);
    } else if (t === T.AccDescrMultilineValue) {
      value = this.raw(this.i++).trim();
      db.setAccDescription(value);
    } else return void 0;
    out.push(this.simple(t === T.AccTitle ? "AccTitle" : "AccDescr", from, []));
    return value;
  }
  /** A chain statement; the cursor is on an id. */
  chain(collect, out) {
    const from = this.i;
    const children = [];
    const nodes = this.vertexStatement(collect, children);
    const r = this.span(from);
    this.st.statement("chain", r);
    out.push({ id: this.ids.statement("chain"), type: "Chain", range: r, children });
    this.separator();
    return nodes;
  }
  // ---- the document and the header ----------------------------------------------------
  document() {
    const { frames, tb } = this;
    for (; ; ) {
      this.tested(frames.length > 0 ? tb.BLOCK_DOC_KINDS : tb.DOC_KINDS);
      const t = this.kind();
      if (t === Kind.EOF) break;
      try {
        this.documentItem(t);
      } catch (e) {
        if (e !== STOP) throw e;
        this.recover();
      }
    }
    this.closeOpenBlocks();
    for (const [name, ast] of this.styledOnly) {
      const vertex = this.db.vertices.get(name);
      if (vertex) vertex.ast = ast;
    }
  }
  /** What starts with the token kind `t` at the cursor: an `end`, a blank, a block or a statement. */
  documentItem(t) {
    if (t === this.T.End) {
      this.closeEnd();
      return;
    }
    if (this.blankItem(t) || this.block(t)) return;
    const item = this.statement(this.collect, this.body);
    if (this.collect && (typeof item !== "object" || "stmt" in item || item.length > 0))
      this.list.push(item);
  }
  /** Consume a separator or blank of kind `t` between statements; false for another kind. */
  blankItem(t) {
    const { T } = this;
    if (t !== T.Semi && t !== Kind.Newline && t !== T.Space && t !== T.Eof) return false;
    if (this.collect) this.list.push(this.raw());
    this.i++;
    return true;
  }
  /**
   * The header: blanks, the keyword and a direction. `noKeyword` is the hint for a text that
   * starts with something else.
   */
  header(noKeyword) {
    const { db, st, T, tb } = this;
    for (; ; ) {
      this.tested(tb.HEADER_START);
      if (!inKindSet(tb.HEADER_SKIP, this.kind())) break;
      this.i++;
    }
    const from = this.i;
    try {
      this.tested(tb.GRAPH);
      if (this.kind() !== T.Graph) this.fail([T.Graph], noKeyword);
      this.i++;
      this.tested(tb.DIR_KINDS);
      if (this.kind() === T.NoDir) {
        this.i++;
        db.setDirection("TB");
      } else db.setDirection(this.headerDirection());
      const r = { start: this.start(from), end: this.end(from + 1) };
      if (this.kind(from + 1) === T.NoDir) r.end = this.end(from);
      st.statement("header", r);
      const h = {
        id: this.ids.statement("header"),
        type: "Header",
        range: r,
        keyword: this.raw(from),
        direction: db.direction
      };
      this.children.push(h);
    } catch (e) {
      if (e !== STOP) throw e;
      this.recover();
    }
  }
  /** The header's direction and the end of its line. */
  headerDirection() {
    const { T, tb } = this;
    if (this.kind() === Kind.Error) this.unknownDirection();
    const dir = this.raw(this.expect(T.Dir, T.NoDir));
    this.tested(tb.AFTER_DIR);
    let t = this.kind();
    if (t === T.Space) {
      do {
        this.i++;
        this.tested(tb.BLANKS);
      } while (this.kind() === T.Space);
      t = this.kind();
      if (t !== Kind.Newline) this.fail([Kind.Newline]);
    } else if (!inKindSet(tb.AFTER_DIR_END, t)) this.fail(tb.AFTER_DIR_WANT);
    this.i++;
    return dir;
  }
  /** The word after the header keyword that is no direction. */
  unknownDirection() {
    const { src, tb } = this;
    let w = this.start(this.i);
    while (w < src.length && /\s/.test(src[w] ?? "")) w++;
    let e = w;
    while (e < src.length && !/\s/.test(src[e] ?? "")) e++;
    const { probe, tokens } = this;
    if (probe !== void 0) {
      for (let j = this.i; j < tokens.length && this.start(j) < e; j++) {
        if (probe.isAt(tokens, j, this.viewFrom)) probe.tested(tb.DIR_KINDS, this.start(j));
      }
    }
    this.notDirection(w);
    this.st.diagnostics.error(
      "UNKNOWN_DIRECTION",
      `Unknown direction \`${src.slice(w, e)}\`: use TB, TD, BT, LR or RL (or \`>\`, \`<\`, \`^\`, \`v\`).`,
      { start: w, end: e },
      { expected: tb.EXPECTED.names([this.T.Dir]) }
    );
    throw STOP;
  }
  // ---- the result ---------------------------------------------------------------------
  /**
   * The parse result for `model`: `CALLBACK_IGNORED` when it has callbacks nothing claims,
   * and the document node.
   */
  result(model) {
    const { st, src, options } = this;
    if (model.callbacks.length > 0 && !options.claims?.includes("callbacks")) {
      const first = model.callbacks[0];
      const d = st.diagnostics.warning(
        "CALLBACK_IGNORED",
        "`click \u2026 callback` and `call` are ignored: install the interactions plugin to run callbacks.",
        first?.range ?? { start: 0, end: 0 }
      );
      model.warnings.push(d);
    }
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: this.pre.bodyStart, end: src.length },
      children: this.children
    };
    return st.result(model, ast, this.fullTokens, options, this.probe);
  }
};

// shared/src/parser/flow-shapes.ts
var SHAPE_GROUPS = /* @__PURE__ */ Object.freeze([
  ["rect", "proc", "process", "rectangle", "squareRect", "note"],
  ["rounded", "event", "roundedRect", "state"],
  ["stadium", "terminal", "pill"],
  ["fr-rect", "subprocess", "subproc", "framed-rectangle", "subroutine"],
  ["cyl", "db", "database", "cylinder"],
  ["circle", "circ"],
  ["diam", "decision", "diamond", "question"],
  ["hex", "hexagon", "prepare"],
  ["lean-r", "lean-right", "in-out", "lean_right"],
  ["lean-l", "lean-left", "out-in", "lean_left"],
  ["trap-b", "priority", "trapezoid-bottom", "trapezoid"],
  ["trap-t", "manual", "trapezoid-top", "inv-trapezoid", "inv_trapezoid"],
  ["dbl-circ", "double-circle", "doublecircle"],
  ["notch-rect", "card", "notched-rectangle"],
  ["lin-rect", "lined-rectangle", "lined-process", "lin-proc", "shaded-process"],
  ["sm-circ", "start", "small-circle", "stateStart"],
  ["fr-circ", "stop", "framed-circle", "stateEnd"],
  ["fork", "join", "forkJoin"],
  ["hourglass", "collate"],
  ["brace", "comment", "brace-l"],
  ["bolt", "com-link", "lightning-bolt"],
  ["doc", "document"],
  ["delay", "half-rounded-rectangle"],
  ["h-cyl", "das", "horizontal-cylinder"],
  ["lin-cyl", "disk", "lined-cylinder"],
  ["curv-trap", "curved-trapezoid", "display"],
  ["div-rect", "div-proc", "divided-rectangle", "divided-process"],
  ["tri", "extract", "triangle"],
  ["win-pane", "internal-storage", "window-pane"],
  ["f-circ", "junction", "filled-circle"],
  ["notch-pent", "loop-limit", "notched-pentagon"],
  ["flip-tri", "manual-file", "flipped-triangle"],
  ["sl-rect", "manual-input", "sloped-rectangle"],
  ["docs", "documents", "st-doc", "stacked-document"],
  ["st-rect", "procs", "processes", "stacked-rectangle"],
  ["bow-rect", "stored-data", "bow-tie-rectangle"],
  ["cross-circ", "summary", "crossed-circle"],
  ["tag-doc", "tagged-document"],
  ["tag-rect", "tagged-rectangle", "tag-proc", "tagged-process"],
  ["flag", "paper-tape"],
  ["odd", "rect_left_inv_arrow"],
  ["lin-doc", "lined-document"],
  ["datastore", "data-store"],
  ["folder", "directory"]
]);
var UNDOCUMENTED = "bucket console browser person bang cloud text brace-r braces choice composite rectWithTitle labelRect block_arrow collapsedGroup iconSquare iconCircle icon iconRounded imageSquare anchor kanbanItem mindmapCircle defaultMindmapNode classBox erBox requirementBox usecaseActor usecaseActorHollow usecaseActorAwesome usecaseActorIcon usecaseBusiness usecaseEllipse usecaseJsonTable bpmn-start bpmn-intermediate bpmn-boundary bpmn-end bpmn-gateway bpmn-activity bpmn-data bpmn-data-store bpmn-annotation";
var FLOW_SHAPE_NAMES = /* @__PURE__ */ Object.freeze([
  ...SHAPE_GROUPS.flat(),
  ...UNDOCUMENTED.split(" ")
]);
var KNOWN = /* @__PURE__ */ Object.freeze(
  Object.fromEntries(FLOW_SHAPE_NAMES.map((name) => [name, true]))
);
function isValidShape(name) {
  return Object.hasOwn(KNOWN, name);
}

// shared/src/parser/flow-dialect.ts
var FLOW_STATE = {
  INITIAL: 0,
  string: 1,
  md_string: 2,
  acc_title: 3,
  acc_descr: 4,
  acc_descr_multiline: 5,
  dir: 6,
  text: 7,
  ellipseText: 8,
  trapText: 9,
  edgeText: 10,
  thickEdgeText: 11,
  dottedEdgeText: 12,
  click: 13,
  callbackname: 14,
  callbackargs: 15,
  shapeData: 16,
  shapeDataStr: 17
};
var FLOW_STATE_NAMES = /* @__PURE__ */ Object.keys(FLOW_STATE);
var NODE = 1;
var TEXT_STOP = 2;
var ELLIPSE_STOP = 4;
var TRAP_STOP = 8;
var SHAPE_DATA_STOP = 16;
var LINK_ID_STOP = 32;
var KEYWORD_START = 64;
var PUNCTUATION_START = 128;
function flowChars(labelComments, bracketsEndLinkId, keywords) {
  const percent = labelComments ? "%" : "";
  let starts = 'a@c"h_';
  keywords.forEach((words, c) => {
    if (words) starts += String.fromCharCode(c);
  });
  return charTable(
    [NODE, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!\"#$%&'*+.`?\\_/"],
    [TEXT_STOP, "[](){}|" + percent],
    [ELLIPSE_STOP, "()[]{}"],
    [TRAP_STOP, "\\[](){}/" + percent],
    [SHAPE_DATA_STOP, "}^"],
    [LINK_ID_STOP, bracketsEndLinkId ? "[](){}|" : ""],
    [KEYWORD_START, starts],
    [PUNCTUATION_START, "0123456789#:&;,*^xo.<-=~[(|{>\\v"]
  );
}
function flowKeywords(words) {
  const table = new Array(ASCII_MAX + 1).fill(void 0);
  for (const word of words) (table[word[0].charCodeAt(0)] ??= []).push(word);
  return table;
}
var isNl = (c) => c === LF || c === CR;

// shared/src/parser/flow-lexer.ts
var RE_ACC_TITLE = /accTitle\s*:\s*/y;
var RE_ACC_DESCR = /accDescr\s*:\s*/y;
var RE_ACC_DESCR_ML = /accDescr\s*\{\s*/y;
var RE_CALL = /call\s+/y;
var RE_CLICK = /click\s+/y;
var RE_DIR = /\s*(?:LR|RL|TB|BT|TD|BR)\b/y;
var RE_DIR_SYM = /\s*[<>^]/y;
var RE_DIR_V = /\s*v\b/y;
var RE_DIRECTION = [
  /.*direction\s+TB[^\n\r]*/y,
  /.*direction\s+BT[^\n\r]*/y,
  /.*direction\s+RL[^\n\r]*/y,
  /.*direction\s+LR[^\n\r]*/y,
  /.*direction\s+TD[^\n\r]*/y
];
var RE_SPACES = /\s*/y;
var RE_EMPTY_CALL = /\(\s*\)/y;
var RE_ENTITY = /#\w+;/y;
var LINK_TARGETS = ["_self", "_blank", "_parent", "_top"];
var FlowLexer = class extends StateLexer {
  T;
  chars;
  keywords;
  trimmed;
  mask;
  firstGraph;
  // Memos that keep the scans below linear.
  dirNext;
  atNext;
  lineEndAt = -1;
  dirFailed = 0;
  runEnd = 0;
  runAt = -1;
  wsFrom = -1;
  wsTo = -1;
  constructor(src, from, view, graphKeyword, dialect) {
    super(src, from, view, {
      charsPerToken: dialect.charsPerToken,
      // As written (CRs kept).
      crlf: "raw",
      dropSpace: false
    });
    this.T = dialect.kinds;
    this.chars = dialect.chars;
    this.keywords = dialect.keywords;
    this.trimmed = dialect.trim;
    this.mask = view.mask;
    this.firstGraph = graphKeyword;
    this.dirNext = this.text.indexOf("direction", this.p);
    this.atNext = this.text.indexOf("@", this.p);
  }
  /**
   * Lex to the end. With a `probe`, the start condition at the probe's offset is recorded as
   * its mode.
   */
  run(probe) {
    const { T } = this;
    if (this.trimmed && this.firstGraph) this.trim();
    if (probe === void 0) this.steps();
    else this.probedSteps(probe);
    const kind = this.eofValueKind(this.state);
    if (kind !== -1) this.emit(kind, this.len, this.len);
    if (this.state === FLOW_STATE.INITIAL) this.emit(T.Eof, this.len, this.len);
    this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
  steps() {
    const { text, n } = this;
    while (this.p < n) {
      const before = this.p;
      if (!this.step(text.charCodeAt(this.p)) || this.p === before) this.noMatch();
    }
  }
  /** {@link steps}, telling `probe` the start condition each step reads its text in. */
  probedSteps(probe) {
    const { text, n } = this;
    while (this.p < n) {
      const before = this.p;
      const mode = FLOW_STATE_NAMES[this.state] ?? "";
      if (!this.step(text.charCodeAt(this.p)) || this.p === before) this.noMatch();
      probe.lexed(this.source(before), this.source(this.p), mode);
    }
    probe.lexed(this.src.length, this.src.length, FLOW_STATE_NAMES[this.state] ?? "");
  }
  /** No rule matches: one Error token over one code point, then resume in the initial state. */
  noMatch() {
    this.emit(Kind.Error, this.p, Math.min(codePointEnd(this.text, this.p), this.n));
    this.stack.length = 0;
    this.state = FLOW_STATE.INITIAL;
  }
  // jison's <<EOF>> in states whose value rule matches the empty string: the empty value token.
  eofValueKind(state) {
    const { T } = this;
    switch (state) {
      case FLOW_STATE.acc_title:
        return T.AccTitleValue;
      case FLOW_STATE.acc_descr:
        return T.AccDescrValue;
      case FLOW_STATE.acc_descr_multiline:
        return T.AccDescrMultilineValue;
      case FLOW_STATE.click:
        return T.Click;
      case FLOW_STATE.callbackname:
        return T.CallbackName;
      case FLOW_STATE.callbackargs:
        return T.CallbackArgs;
      default:
        return -1;
    }
  }
  // --- Character tests and scans ------------------------------------------------------------
  /** A `"` that v12 had not turned into `'`. */
  isQuote(i) {
    return this.text.charCodeAt(i) === DQUOTE && ((this.mask?.[this.source(i)] ?? 0) & QUOTE) === 0;
  }
  /** `ch` at or after `start`, else the end. */
  find(ch, start) {
    const e = this.text.indexOf(ch, start);
    return e === -1 ? this.n : e;
  }
  nextQuote(from) {
    let e = this.find('"', from);
    while (e < this.n && !this.isQuote(e)) e = this.find('"', e + 1);
    return e;
  }
  /** The last blank of the run at `q`. */
  blankRunEnd(q) {
    let j = q;
    while (j + 1 < this.n && isSpace(this.text.charCodeAt(j + 1))) j++;
    return j;
  }
  /** End of the sticky `re` matched at `q`, or -1. */
  reAt(re, q) {
    re.lastIndex = q;
    return re.test(this.text) ? re.lastIndex : -1;
  }
  // jison `(\r?\n)*\s*\n`: a blank run up to its last line feed.
  noDirEnd(q) {
    let last = -1;
    for (let j = q; j < this.n && isSpace(this.text.charCodeAt(j)); j++) {
      const ch = this.text.charCodeAt(j);
      if (ch === LF || ch === CR && this.text.charCodeAt(j + 1) !== LF) last = j;
    }
    return last < 0 ? -1 : last + 1;
  }
  // jison `(\r?\n)+` (a lone CR, which v12 turned into LF, counts too).
  newlineEnd(q) {
    let j = q;
    while (j < this.n && isNl(this.text.charCodeAt(j))) j++;
    return j > q ? j : -1;
  }
  entityAt(q) {
    return this.reAt(RE_ENTITY, q) >= 0;
  }
  kw(word) {
    return this.text.startsWith(word, this.p) && !isWord(this.text.charCodeAt(this.p + word.length));
  }
  /** First character after any run of whitespace starting at q. */
  skipWs(q) {
    if (q >= this.wsFrom && q <= this.wsTo) return this.wsTo;
    let j = q;
    if (isSpace(this.text.charCodeAt(q))) {
      while (j < this.n && isSpace(this.text.charCodeAt(j))) j++;
      this.wsFrom = q;
      this.wsTo = j;
    }
    return j;
  }
  // --- Rules shared by several states -------------------------------------------------------
  quote() {
    if (this.text.charCodeAt(this.p + 1) === BACKTICK) {
      this.pushState(FLOW_STATE.md_string);
      this.p += 2;
    } else {
      this.pushState(FLOW_STATE.string);
      this.p++;
    }
  }
  /** The shape openers; `c` is `(`, `[`, `|` or `{`. */
  opener(c) {
    if (c === LPAREN) return this.parenOpener(this.text.charCodeAt(this.p + 1));
    if (c === LBRACKET) return this.bracketOpener(this.text.charCodeAt(this.p + 1));
    if (c === PIPE) return this.open(FLOW_STATE.text, this.T.Pipe, 1);
    if (c === LBRACE) return this.open(FLOW_STATE.text, this.T.DiamondStart, 1);
    return false;
  }
  /** The openers that start with `(`; `d` is the character after it. */
  parenOpener(d) {
    const { T } = this;
    if (d === DASH) return this.open(FLOW_STATE.ellipseText, T.EllipseStart, 2);
    if (d === LBRACKET) return this.open(FLOW_STATE.text, T.StadiumStart, 2);
    if (d === LPAREN && this.text.charCodeAt(this.p + 2) === LPAREN) {
      return this.open(FLOW_STATE.text, T.DoubleCircleStart, 3);
    }
    return this.open(FLOW_STATE.text, T.PS, 1);
  }
  /** The openers that start with `[`; `d` is the character after it. */
  bracketOpener(d) {
    const { T } = this;
    if (d === LBRACKET) return this.open(FLOW_STATE.text, T.SubroutineStart, 2);
    if (d === LPAREN) return this.open(FLOW_STATE.text, T.CylinderStart, 2);
    if (d === SLASH) return this.open(FLOW_STATE.trapText, T.TrapStart, 2);
    if (d === BACKSLASH) return this.open(FLOW_STATE.trapText, T.InvTrapStart, 2);
    return this.open(FLOW_STATE.text, T.SQS, 1);
  }
  open(state, kind, length) {
    this.pushState(state);
    return this.token(kind, length);
  }
  /** A token of `length` characters at p. */
  token(kind, length) {
    this.emit(kind, this.p, this.p + length);
    return true;
  }
  /** A header keyword of `length` characters at p; the first opens the direction state. */
  graph(length) {
    if (this.firstGraph) {
      this.firstGraph = false;
      this.pushState(FLOW_STATE.dir);
    }
    return this.token(this.T.Graph, length);
  }
  nodeString() {
    const { text, n, chars } = this;
    const p = this.p;
    let q = p;
    while (q < n) {
      const ch = text.charCodeAt(q);
      if (ch === HASH && this.entityAt(q)) break;
      if (hasClass(chars, ch, NODE)) {
        q++;
      } else if (ch === DASH && q + 1 < n) {
        const d = text.charCodeAt(q + 1);
        if (d === GT || d === DASH || d === DOT) break;
        q++;
      } else {
        break;
      }
    }
    if (q === p) return false;
    this.emit(this.T.NodeString, p, q);
    return true;
  }
  // mermaid@12.2.0's LINK_ID is `[^\s\"]+\@(?=[^\{\"])`; 12.3.0's flowchart also stops the run at
  // `[ ] ( ) { } |`, the LINK_ID_STOP of `flowChars(…, bracketsEndLinkId, …)` (D621).
  isRunBreak(ch, q) {
    if (hasClass(this.chars, ch, LINK_ID_STOP)) return true;
    return ch === DQUOTE && this.isQuote(q) || isSpace(ch);
  }
  // --- States -------------------------------------------------------------------------------
  step(c) {
    switch (this.state) {
      case FLOW_STATE.INITIAL:
        return this.initial(c);
      case FLOW_STATE.string:
        return this.string(c);
      case FLOW_STATE.md_string:
        return this.mdString(c);
      case FLOW_STATE.acc_title:
      case FLOW_STATE.acc_descr:
        return this.accValue();
      case FLOW_STATE.acc_descr_multiline:
        return this.accDescrMultiline(c);
      case FLOW_STATE.dir:
        return this.dir(c);
      case FLOW_STATE.text:
        return this.textState(c);
      case FLOW_STATE.ellipseText:
        return this.ellipseText(c);
      case FLOW_STATE.trapText:
        return this.trapText(c);
      case FLOW_STATE.edgeText:
      case FLOW_STATE.thickEdgeText:
      case FLOW_STATE.dottedEdgeText:
        return this.edgeText(c);
      case FLOW_STATE.click:
        return this.click(c);
      case FLOW_STATE.callbackname:
        return this.callbackName(c);
      case FLOW_STATE.callbackargs:
        return this.callbackArgs(c);
      case FLOW_STATE.shapeData:
        return this.shapeData(c);
      case FLOW_STATE.shapeDataStr:
        return this.shapeDataStr(c);
    }
    return false;
  }
  /**
   * The INITIAL rules, in jison's order, each skipped where `c` cannot start it. A dialect may
   * put rules of its own before them.
   */
  initial(c) {
    const r = c > ASCII_MAX ? 0 : this.chars[c] ?? 0;
    if ((r & KEYWORD_START) !== 0 && this.keyword(c)) return true;
    if (this.direction() || this.linkId(c)) return true;
    if ((r & PUNCTUATION_START) !== 0 && this.punctuation(c)) return true;
    return (c > ASCII_MAX || isSpace(c)) && this.blankRule(c) || this.word(c);
  }
  /** The keyword rules, picked by their first character: the family's, then the dialect's. */
  keyword(c) {
    switch (c) {
      case LOWER_A:
        return this.accKeyword() || this.ownKeyword(c);
      case AT:
        return this.shapeDataStart();
      case LOWER_C:
        return this.cKeyword() || this.ownKeyword(c);
      case DQUOTE:
        return this.quoteStart();
      case LOWER_H:
        return this.href();
      case UNDERSCORE:
        return this.linkTarget();
    }
    return this.ownKeyword(c);
  }
  /** `@{`, which opens shape data. */
  shapeDataStart() {
    if (this.text.charCodeAt(this.p + 1) !== LBRACE) return false;
    this.pushState(FLOW_STATE.shapeData);
    return this.token(this.T.ShapeData, 2);
  }
  /** A `"` at p that v12 had kept, which opens a string. */
  quoteStart() {
    if (!this.isQuote(this.p)) return false;
    this.quote();
    return true;
  }
  /** `href` and the blank after it. */
  href() {
    const p = this.p;
    if (!this.text.startsWith("href", p) || !isSpace(this.text.charCodeAt(p + 4))) return false;
    const crlf = this.text.charCodeAt(p + 4) === CR && this.text.charCodeAt(p + 5) === LF;
    this.emit(this.T.Href, p, p + (crlf ? 6 : 5));
    return true;
  }
  /** `_self`, `_blank`, `_parent` and `_top`. */
  linkTarget() {
    for (const target of LINK_TARGETS) {
      if (this.kw(target)) return this.token(this.T.LinkTarget, target.length);
    }
    return false;
  }
  /** `accTitle:`, `accDescr:` and `accDescr {`. */
  accKeyword() {
    const { T } = this;
    const p = this.p;
    if (!this.text.startsWith("acc", p)) return false;
    let e;
    if ((e = this.reAt(RE_ACC_TITLE, p)) >= 0) {
      this.pushState(FLOW_STATE.acc_title);
      this.emit(T.AccTitle, p, e);
      return true;
    }
    if ((e = this.reAt(RE_ACC_DESCR, p)) >= 0) {
      this.pushState(FLOW_STATE.acc_descr);
      this.emit(T.AccDescr, p, e);
      return true;
    }
    if ((e = this.reAt(RE_ACC_DESCR_ML, p)) >= 0) {
      this.pushState(FLOW_STATE.acc_descr_multiline);
      this.p = e;
      return true;
    }
    return false;
  }
  /** `call`, `classDef`, `class` and `click`, in jison's order. */
  cKeyword() {
    const { T } = this;
    const p = this.p;
    let e;
    if ((e = this.reAt(RE_CALL, p)) >= 0) {
      this.pushState(FLOW_STATE.callbackname);
      this.p = e;
      return true;
    }
    if (this.kw("classDef")) return this.token(T.ClassDef, 8);
    if (this.kw("class")) return this.token(T.Class, 5);
    if ((e = this.reAt(RE_CLICK, p)) >= 0) {
      this.pushState(FLOW_STATE.click);
      this.emit(T.ClickKeyword, p, p + 5);
      this.p = e;
      return true;
    }
    return false;
  }
  /** The dialect's keywords that start with `c`. */
  ownKeyword(c) {
    const words = c <= ASCII_MAX ? this.keywords[c] : void 0;
    if (words === void 0) return false;
    for (const row of words) {
      const word = row[0];
      if (!this.kw(word)) continue;
      const tail = row[2];
      if (tail === "graph") return this.graph(word.length);
      let e = this.p + word.length;
      if (tail === "blanks") while (isBlank(this.text.charCodeAt(e))) e++;
      else if (tail === "spaces") e = this.reAt(RE_SPACES, e);
      this.emit(row[1], this.p, e);
      return true;
    }
    return false;
  }
  /** `.*direction\s+XX[^\n]*`, tried only on lines that hold `direction`. */
  direction() {
    const p = this.p;
    if (this.dirNext === -1 || p < this.dirFailed) return false;
    if (this.dirNext < p) this.dirNext = this.text.indexOf("direction", p);
    if (this.dirNext === -1) return false;
    if (this.lineEndAt < p) {
      this.lineEndAt = p;
      while (this.lineEndAt < this.n && !isLineEnd(this.text.charCodeAt(this.lineEndAt)))
        this.lineEndAt++;
    }
    if (this.dirNext >= this.lineEndAt) return false;
    for (let i = 0; i < RE_DIRECTION.length; i++) {
      const re = RE_DIRECTION[i];
      const e = re ? this.reAt(re, p) : -1;
      if (e >= 0) {
        this.emit(this.T.DirectionTB + i, p, e);
        return true;
      }
    }
    this.dirFailed = this.lineEndAt;
    return false;
  }
  /** A link id: a run of id characters up to its last `@` not followed by `{` or `"`. */
  linkId(c) {
    const p = this.p;
    if (this.atNext === -1 || this.isRunBreak(c, p)) return false;
    if (p >= this.runEnd) this.scanRun(p);
    if (this.runAt <= p) return false;
    this.emit(this.T.LinkId, p, this.runAt + 1);
    return true;
  }
  /** Memoise the run of id characters at `p`: its end, and the `@` that ends its link id. */
  scanRun(p) {
    if (this.atNext < p) this.atNext = this.text.indexOf("@", p);
    let q = p;
    while (q < this.n && !this.isRunBreak(this.text.charCodeAt(q), q)) q++;
    this.runEnd = q;
    this.runAt = this.atNext !== -1 && this.atNext < q ? this.lastLinkAt(q) : -1;
  }
  /** The last `@` of the run ending at `q` that `{` or `"` does not follow, or -1. */
  lastLinkAt(q) {
    for (let k = Math.min(q, this.n - 1) - 1; k >= this.atNext; k--) {
      if (this.text.charCodeAt(k) !== AT) continue;
      const after = this.text.charCodeAt(k + 1);
      if (after !== LBRACE && !(after === DQUOTE && this.isQuote(k + 1))) return k;
    }
    return -1;
  }
  /** Numbers, punctuation and the links and shapes they open. */
  punctuation(c) {
    const { T } = this;
    const p = this.p;
    if (isDigit(c)) {
      let e = p + 1;
      while (isDigit(this.text.charCodeAt(e))) e++;
      this.emit(T.Num, p, e);
      return true;
    }
    switch (c) {
      case HASH:
        if (this.entityAt(p)) return false;
        return this.token(T.Brkt, 1);
      case COLON:
        if (this.text.charCodeAt(p + 1) === COLON && this.text.charCodeAt(p + 2) === COLON) {
          return this.token(T.StyleSeparator, 3);
        }
        return this.token(T.Colon, 1);
      case AMP:
        return this.token(T.Amp, 1);
      case SEMI:
        return this.token(T.Semi, 1);
      case COMMA:
        return this.token(T.Comma, 1);
      case STAR:
        return this.token(T.Mult, 1);
      case CARET:
        return this.token(T.Up, 1);
    }
    return this.shapeOrLink(c);
  }
  /** The links, shapes and the other characters an id may start with. */
  shapeOrLink(c) {
    switch (c) {
      case LOWER_X:
      case LOWER_O:
      case DOT:
        return this.link(c) || this.nodeString();
      case LT:
        return this.link(c) || this.token(this.T.TagStart, 1);
      case DASH:
        return this.link(c) || this.nodeString() || this.token(this.T.Minus, 1);
      case EQUALS:
      case TILDE:
        return this.link(c);
    }
    return this.shape(c);
  }
  /** The shapes, and the characters an id may start with that open no link. */
  shape(c) {
    const { T } = this;
    const p = this.p;
    switch (c) {
      case LBRACKET:
        if (this.text.charCodeAt(p + 1) === PIPE) return this.token(T.VertexWithPropsStart, 2);
        return this.opener(c);
      case LPAREN:
      case PIPE:
      case LBRACE:
        return this.opener(c);
      case GT:
        this.pushState(FLOW_STATE.text);
        return this.token(T.TagEnd, 1);
      case BACKSLASH:
        if (this.text.charCodeAt(p + 1) === PIPE) return this.token(T.Sep, 2);
        return this.nodeString();
      case LOWER_V:
        if (!isWord(this.text.charCodeAt(p + 1))) return this.token(T.Down, 1);
        return this.nodeString();
    }
    return false;
  }
  /** What is left: an id, or a letter outside ASCII. A dialect may read more before it. */
  word(c) {
    if (c <= ASCII_MAX) return this.nodeString();
    if (!isUnicodeLetter(c)) return false;
    return this.token(this.T.UnicodeText, 1);
  }
  string(c) {
    if (c === DQUOTE && this.isQuote(this.p)) {
      if (this.text.charCodeAt(this.p + 1) === BACKTICK) {
        this.pushState(FLOW_STATE.md_string);
        this.p += 2;
      } else {
        this.popState();
        this.p++;
      }
    } else this.emit(this.T.Str, this.p, this.nextQuote(this.p));
    return true;
  }
  mdString(c) {
    if (c === BACKTICK) {
      if (!this.isQuote(this.p + 1)) return false;
      this.popState();
      this.p += 2;
      return true;
    }
    if (c === DQUOTE && this.isQuote(this.p)) {
      this.quote();
      return true;
    }
    const { text, n } = this;
    let q = this.p + 1;
    while (q < n) {
      const ch = text.charCodeAt(q);
      if (ch === BACKTICK || ch === DQUOTE && this.isQuote(q)) break;
      q++;
    }
    this.emit(this.T.MdStr, this.p, q);
    return true;
  }
  accValue() {
    const { T } = this;
    let e = this.p;
    while (e < this.n && !isNl(this.text.charCodeAt(e))) e++;
    const kind = this.state === FLOW_STATE.acc_title ? T.AccTitleValue : T.AccDescrValue;
    this.popState();
    this.emit(kind, this.p, e);
    return true;
  }
  accDescrMultiline(c) {
    if (c === RBRACE) {
      this.popState();
      this.p++;
    } else this.emit(this.T.AccDescrMultilineValue, this.p, this.find("}", this.p));
    return true;
  }
  dir(c) {
    const { T } = this;
    const p = this.p;
    let e;
    if (c === DQUOTE && this.isQuote(p)) {
      this.quote();
    } else if ((e = this.noDirEnd(p)) >= 0) {
      this.popState();
      this.emit(T.NoDir, p, e);
    } else if ((e = this.reAt(RE_DIR, p)) >= 0 || (e = this.reAt(RE_DIR_SYM, p)) >= 0 || (e = this.reAt(RE_DIR_V, p)) >= 0) {
      this.popState();
      this.emit(T.Dir, p, e);
    } else {
      return this.labelToken(c) ?? this.opener(c);
    }
    return true;
  }
  textState(c) {
    const { T } = this;
    const p = this.p;
    const d = this.text.charCodeAt(p + 1);
    switch (c) {
      case LPAREN:
      case LBRACKET:
      case LBRACE:
        return this.opener(c);
      case RBRACKET:
        this.popState();
        if (d === RPAREN) return this.token(T.StadiumEnd, 2);
        if (d === RBRACKET) return this.token(T.SubroutineEnd, 2);
        return this.token(T.SQE, 1);
      case RPAREN:
        this.popState();
        if (d === RBRACKET) return this.token(T.CylinderEnd, 2);
        if (d === RPAREN && this.text.charCodeAt(p + 2) === RPAREN)
          return this.token(T.DoubleCircleEnd, 3);
        return this.token(T.PE, 1);
      case PIPE:
        this.popState();
        return this.token(T.Pipe, 1);
      case RBRACE:
        this.popState();
        return this.token(T.DiamondStop, 1);
    }
    if (c === DQUOTE && this.isQuote(p)) {
      this.quote();
      return true;
    }
    const own = this.labelToken(c);
    if (own !== void 0) return own;
    this.emit(T.Text, p, this.runEndAt(p + 1, TEXT_STOP, true));
    return true;
  }
  /**
   * The end of the label run that starts before `q`: the first character of the class `stop`
   * (a `%` of the class only when another follows it) or, with `quotes`, a quote.
   */
  runEndAt(q, stop, quotes) {
    const { text, n, chars } = this;
    while (q < n) {
      const ch = text.charCodeAt(q);
      if (hasClass(chars, ch, stop)) {
        if (ch !== PERCENT || text.charCodeAt(q + 1) === PERCENT) break;
      } else if (quotes && ch === DQUOTE && this.isQuote(q)) break;
      q++;
    }
    return q;
  }
  ellipseText(c) {
    const { T } = this;
    const p = this.p;
    const d = this.text.charCodeAt(p + 1);
    if (c === DQUOTE && this.isQuote(p)) {
      this.quote();
      return true;
    }
    const own = this.labelToken(c);
    if (own !== void 0) return own;
    if ((c === DASH || c === SLASH || c === RPAREN) && d === RPAREN) {
      this.popState();
      return this.token(T.EllipseEnd, 2);
    }
    if (c === LPAREN || c === LBRACKET || c === LBRACE) return this.opener(c);
    if (c === RPAREN || c === RBRACKET || c === RBRACE) return false;
    this.emit(T.Text, p, this.ellipseRun(p + 1));
    return true;
  }
  trapText(c) {
    const { T } = this;
    const p = this.p;
    const d = this.text.charCodeAt(p + 1);
    if (c === DQUOTE && this.isQuote(p)) {
      this.quote();
      return true;
    }
    const own = this.labelToken(c);
    if (own !== void 0) return own;
    const end = d === RBRACKET;
    switch (c) {
      case LPAREN:
        if (!end) return this.opener(c);
        this.popState();
        return this.token(T.TrapEnd, 2);
      case LBRACKET:
      case LBRACE:
        return this.opener(c);
      case BACKSLASH:
        if (!end) return this.token(T.Text, 1);
        this.popState();
        return this.token(T.TrapEnd, 2);
      case SLASH:
        if (!end) return this.token(T.Text, 1);
        this.popState();
        return this.token(T.InvTrapEnd, 2);
      case RBRACKET:
      case RPAREN:
        if (!end) return false;
        this.popState();
        return this.token(T.TrapEnd, 2);
      case RBRACE:
        return false;
    }
    if ((c === QUESTION || c === EQUALS) && end) {
      this.popState();
      return this.token(T.TrapEnd, 2);
    }
    this.emit(T.Text, p, this.runEndAt(p + 1, TRAP_STOP, false));
    return true;
  }
  click(c) {
    if (c === DQUOTE && this.isQuote(this.p)) {
      this.quote();
    } else if (isSpace(c)) {
      this.popState();
      this.p += c === CR && this.text.charCodeAt(this.p + 1) === LF ? 2 : 1;
    } else {
      let q = this.p + 1;
      while (q < this.n && !isSpace(this.text.charCodeAt(q))) q++;
      this.emit(this.T.Click, this.p, q);
    }
    return true;
  }
  callbackName(c) {
    if (c === LPAREN) {
      const e = this.reAt(RE_EMPTY_CALL, this.p);
      this.popState();
      if (e >= 0) this.p = e;
      else {
        this.pushState(FLOW_STATE.callbackargs);
        this.p++;
      }
    } else this.emit(this.T.CallbackName, this.p, this.find("(", this.p));
    return true;
  }
  callbackArgs(c) {
    if (c === RPAREN) {
      this.popState();
      this.p++;
    } else this.emit(this.T.CallbackArgs, this.p, this.find(")", this.p));
    return true;
  }
  shapeData(c) {
    const { T } = this;
    if (c === DQUOTE && this.isQuote(this.p)) {
      this.pushState(FLOW_STATE.shapeDataStr);
      return this.token(T.ShapeData, 1);
    }
    if (c === RBRACE) {
      this.popState();
      return this.token(T.ShapeDataEnd, 1);
    }
    if (c === CARET) return false;
    this.emit(T.ShapeData, this.p, this.runEndAt(this.p + 1, SHAPE_DATA_STOP, true));
    return true;
  }
  shapeDataStr(c) {
    const { T } = this;
    if (c === DQUOTE && this.isQuote(this.p)) {
      this.popState();
      return this.token(T.ShapeData, 1);
    }
    this.emit(T.ShapeData, this.p, this.nextQuote(this.p));
    return true;
  }
};

// shared/src/parser/flow-model.ts
function flowLabelType(type) {
  return type === "markdown" || type === "string" || type === "text" ? type : "markdown";
}
function shapeDataLabel(text, type) {
  const md = type === void 0 ? /^`([^`]*)`$/.exec(text.trim())?.[1] : void 0;
  if (md !== void 0) return { text: md, labelType: "markdown" };
  return { text, labelType: type === void 0 ? "text" : flowLabelType(type) };
}
function unquoteLabel(text) {
  return text.startsWith('"') && text.endsWith('"') ? text.substring(1, text.length - 1) : text;
}
function countChar(ch, str) {
  let count = 0;
  for (const c of str) if (c === ch) count++;
  return count;
}
var FlowBuilderBase = class {
  constructor(options) {
    this.options = options;
  }
  direction = "TB";
  vertices = /* @__PURE__ */ new Map();
  edges = [];
  classes = /* @__PURE__ */ new Map();
  tooltips = /* @__PURE__ */ new Map();
  links = [];
  callbacks = [];
  defaultInterpolate;
  defaultStyle;
  accTitle = "";
  accDescr = "";
  /**
   * Edges by id, the first one given it; filled from {@link edges} on lookup, up to
   * {@link indexed}.
   */
  edgeById = /* @__PURE__ */ new Map();
  indexed = 0;
  /** Whether an edge has its user's id: else every id is generated, and starts with `L_`. */
  userIds = false;
  /** Edges so far per start, then per end. */
  pairCount = /* @__PURE__ */ new Map();
  /** Limits already reported, so a breach is one diagnostic, not one per item. */
  limitHit = /* @__PURE__ */ new Set();
  // ---- vertices -----------------------------------------------------------------------
  /**
   * Whether the diagram is at its node limit, so a new vertex (mentioned at `at`) is not made;
   * the breach is reported once.
   */
  atNodeLimit(at) {
    if (this.vertices.size < this.options.maxNodes) return false;
    if (!this.limitHit.has("nodes")) {
      this.limitHit.add("nodes");
      this.options.error(
        LIMIT_CODES.maxNodes,
        `Node limit exceeded: the diagram has more than ${this.options.maxNodes} nodes. The limit is set by the page or app that renders the diagram.`,
        at
      );
    }
    return true;
  }
  /**
   * What a block's body lists, as v12's `addSubGraph` read what the grammar collected: its ids,
   * each once and no blank one, and its direction (the diagram's with `inheritDir` when the
   * body has no `direction` statement).
   */
  listed(list) {
    const seen = /* @__PURE__ */ new Set();
    const nodeList = [];
    let dir;
    const add = (item) => {
      if (item.trim() !== "" && !seen.has(item)) {
        seen.add(item);
        nodeList.push(item);
      }
    };
    for (const entry of list) {
      if (typeof entry === "string") add(entry);
      else if ("stmt" in entry) dir = entry.value;
      else entry.forEach(add);
    }
    if (dir === void 0 && this.options.inheritDir) dir = this.direction;
    return { nodeList, dir };
  }
  // ---- edges --------------------------------------------------------------------------
  /** Whether `id` names an edge (`id@`), which v12 never turns into a vertex. */
  hasEdge(id) {
    return this.edgeNamed(id) !== void 0;
  }
  /** The edge `id` names (the first one given it), if any. */
  edgeNamed(id) {
    if (!this.userIds && !id.startsWith("L_")) return void 0;
    const { edges, edgeById } = this;
    for (; this.indexed < edges.length; this.indexed++) {
      const edge = edges[this.indexed];
      if (edge && !edgeById.has(edge.id)) edgeById.set(edge.id, edge);
    }
    return edgeById.get(id);
  }
  // An edge's `@{…}` keys, typed: anything else is dropped with a warning rather than reaching
  // the model as the wrong type (an `animation` of free text would land in the class list).
  edgeData(edge, doc, at) {
    const drop = (key, want) => {
      this.options.warn(
        "EDGE_DATA_DROPPED",
        `Edge ${JSON.stringify(edge.id)}: ${key} must be ${want}; ${JSON.stringify(doc[key])} was ignored.`,
        at
      );
    };
    const { animate, animation, curve } = doc;
    if (animate !== void 0) {
      if (typeof animate === "boolean") edge.animate = animate;
      else if (animate === "true" || animate === "false") edge.animate = animate === "true";
      else drop("animate", "true or false");
    }
    if (animation !== void 0) {
      if (animation === "fast" || animation === "slow") edge.animation = animation;
      else drop("animation", "fast or slow");
    }
    if (curve !== void 0) {
      if (typeof curve === "string") edge.interpolate = curve;
      else drop("curve", "a curve name");
    }
  }
  addSingleLink(parts) {
    const { start, end, info, id, ast } = parts;
    const record = {
      id: "",
      ast,
      isUserDefinedId: false,
      start,
      end,
      type: info.type,
      stroke: info.stroke,
      text: "",
      labelType: "text",
      classes: []
    };
    if (info.length !== void 0) record.length = info.length > 10 ? 10 : info.length;
    const edge = this.edgeOf(record, info);
    if (this.defaultInterpolate !== void 0) edge.interpolate = this.defaultInterpolate;
    if (info.text !== void 0) {
      edge.text = unquoteLabel(info.text.text.trim());
      edge.labelType = flowLabelType(info.text.type);
    }
    let ends = this.pairCount.get(start);
    if (!ends) this.pairCount.set(start, ends = /* @__PURE__ */ new Map());
    const count = ends.get(end) ?? 0;
    if (id && !this.hasEdge(id)) {
      edge.id = id;
      edge.isUserDefinedId = true;
      this.userIds = true;
    } else edge.id = `L_${start}_${end}_${count === 0 ? 0 : count + 1}`;
    this.edges.push(edge);
    ends.set(end, count + 1);
  }
  /** v12 `addLink`: every start to every end; the user id goes to the last-start/first-end pair. */
  addLink(parts) {
    const { starts, ends, info, astFor, at } = parts;
    if (this.limitHit.has("edges")) return;
    const max = this.options.maxEdges;
    const wanted = this.edges.length + starts.length * ends.length;
    if (wanted > max) {
      this.limitHit.add("edges");
      this.options.error(
        LIMIT_CODES.maxEdges,
        `Edge limit exceeded: the diagram asks for ${wanted} edges, but the limit is ${max}. The limit is set by the page or app that renders the diagram.`,
        at
      );
      return;
    }
    const id = info.id?.replace("@", "");
    const lastStart = starts[starts.length - 1];
    const firstEnd = ends[0];
    for (const start of starts) {
      for (const end of ends) {
        const own = start === lastStart && end === firstEnd ? id : void 0;
        this.addSingleLink({ start, end, info, id: own, ast: astFor(start, end) });
      }
    }
  }
  /** v12 indexed `edges[pos]` with the index text, so only canonical integers hit an edge. */
  edgeAt(pos, at) {
    const edge = /^(?:0|[1-9]\d*)$/.test(pos) ? this.edges[Number(pos)] : void 0;
    if (!edge) this.options.error("LINK_STYLE_INDEX", this.noEdgeAt(pos), at);
    return edge;
  }
  /** v12 `updateLinkInterpolate`; returns false (after reporting) for a missing edge. */
  updateLinkInterpolate(positions, interpolate, at) {
    for (const pos of positions) {
      if (pos === "default") this.defaultInterpolate = interpolate;
      else {
        const edge = this.edgeAt(pos, at);
        if (!edge) return false;
        edge.interpolate = interpolate;
      }
    }
    return true;
  }
  /** v12 `updateLink`; returns false (after reporting) for a missing edge. */
  updateLink(positions, style, at) {
    for (const pos of positions) {
      if (pos === "default") {
        this.defaultStyle = style;
        continue;
      }
      const edge = this.edgeAt(pos, at);
      if (!edge) return false;
      edge.style = style;
      if (style.length > 0 && !style.some((s) => s.startsWith("fill"))) style.push("fill:none");
    }
    return true;
  }
  // ---- classes, clicks and the rest ---------------------------------------------------
  addClass(ids, styles) {
    const joined = styles.join();
    const style = joined.includes("\\,") || joined.includes("\xA7\xA7\xA7") ? joined.replace(/\\,/g, "\xA7\xA7\xA7").replace(/,/g, ";").replace(/§§§/g, ",").split(";") : joined.split(/[,;]/);
    for (const id of ids.split(",")) {
      let def = this.classes.get(id);
      if (def === void 0) {
        def = { id, styles: [], textStyles: [] };
        this.classes.set(id, def);
      }
      for (const s of style) {
        if (s.includes("color")) def.textStyles.push(s.replace("fill", "bgFill"));
        def.styles.push(s);
      }
    }
  }
  setDirection(dir) {
    let d = dir.trim();
    if (d.includes("<")) d = "RL";
    if (d.includes("^")) d = "BT";
    if (d.includes(">")) d = "LR";
    if (d.includes("v")) d = "TB";
    if (d === "TD") d = "TB";
    this.direction = d;
  }
  setClass(ids, className) {
    for (const id of ids.split(",")) {
      this.vertices.get(id)?.classes.push(className);
      this.edgeNamed(id)?.classes.push(className);
      this.container(id)?.classes.push(className);
    }
  }
  setTooltip(ids, tooltip) {
    for (const id of ids.split(",")) this.tooltips.set(id, tooltip);
  }
  setLink(ids, url, at, target) {
    const trimmed = url.trim();
    for (const id of ids.split(",")) {
      this.links.push(
        target === void 0 ? { id, url: trimmed, range: at } : { id, url: trimmed, target, range: at }
      );
      const vertex = this.vertices.get(id);
      if (vertex !== void 0) {
        vertex.link = trimmed;
        if (target === void 0) delete vertex.linkTarget;
        else vertex.linkTarget = target;
      }
    }
    this.setClass(ids, "clickable");
  }
  setClickEvent(ids, name, at, args) {
    for (const id of ids.split(",")) {
      this.callbacks.push(
        args === void 0 ? { id, name, range: at } : { id, name, args, range: at }
      );
    }
    this.setClass(ids, "clickable");
  }
  setAccTitle(text) {
    this.accTitle = text.replace(/^\s+/g, "");
  }
  setAccDescription(text) {
    this.accDescr = text.replace(/\n\s+/g, "\n");
  }
};

export {
  FLOW_STATE,
  ELLIPSE_STOP,
  flowChars,
  flowKeywords,
  isNl,
  FlowLexer,
  flowTables,
  flowBuilderLimits,
  flowLabelType,
  shapeDataLabel,
  unquoteLabel,
  countChar,
  FlowBuilderBase,
  FlowParser,
  SHAPE_GROUPS,
  isValidShape
};
