import {
  Kind,
  ParseState,
  Probe,
  ProbeCursor,
  STOP2 as STOP,
  TokenCursor,
  foundText,
  sourceView,
  syncTo
} from "./chunk-VWTZUDWZ.mjs";
import {
  preprocess
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/preamble.ts
function parsePreamble(src, options, st, follows) {
  const pre = options.preprocessed ?? preprocess(src);
  if (!options.preprocessed) st.diagnostics.list.push(...pre.diagnostics);
  const probe = options.probe === void 0 ? void 0 : new Probe(src, options.probe, follows);
  if (probe && pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
  return { pre, probe };
}
function bodySourceView(src, pre) {
  return sourceView(
    src,
    pre.bodyStart,
    pre.directives.map((d) => d.range)
  );
}
function tokenCursor(tokens, probe, skipped) {
  return probe === void 0 ? new TokenCursor(tokens, skipped) : new ProbeCursor(tokens, probe, skipped);
}
var OTHER_BREAK = /\r\n?|[\u2028\u2029]/g;
function trimSpan(src, start, end) {
  let s = start;
  let e = end;
  while (s < e && /\s/.test(src[s] ?? "")) s++;
  while (e > s && /\s/.test(src[e - 1] ?? "")) e--;
  return s < e ? { start: s, end: e } : { start, end };
}
var TableParser = class {
  constructor(src, options, cfg) {
    this.src = src;
    this.cfg = cfg;
    const { pre, probe } = parsePreamble(src, options, this.st, cfg.probeFollows);
    this.pre = pre;
    this.probe = probe;
    this.lexed = cfg.lex(src, pre, probe);
    this.c = tokenCursor(this.lexed.tokens, probe, cfg.skipped);
    [this.outerStart, this.outerEnd] = cfg.ranges(this.lexed);
  }
  pre;
  lexed;
  st = new ParseState();
  c;
  probe;
  children = [];
  outerStart;
  outerEnd;
  last = 0;
  hint;
  reported = -1;
  in(kinds) {
    this.c.tested(kinds);
    return kinds.includes(this.c.kind);
  }
  /** Consume the current token; its text as v12 read it. */
  take() {
    const text = this.cfg.value(this.lexed, this.c.pos);
    this.last = this.c.next();
    return text;
  }
  /** Consume a token of one of `kinds` and return its text, or fail. */
  expect(kinds, names) {
    if (!this.in(kinds)) this.fail(names);
    return this.take();
  }
  /** The range from token `first` to the last token consumed, outer glue included. */
  span(first) {
    return trimSpan(this.src, this.outerStart[first] ?? 0, this.outerEnd[this.last] ?? 0);
  }
  /** The kind of the next token after `i` that is not a comment. */
  kindAfter(i) {
    const { kind, length } = this.lexed.tokens;
    let j = i + 1;
    while (j < length - 1 && this.cfg.comments[kind[j] ?? 0] === 1) j++;
    return kind[j] ?? Kind.EOF;
  }
  /** The current token's range, without the blanks a padded keyword takes. */
  here() {
    return trimSpan(this.src, this.c.start, this.c.end);
  }
  /** How an error message names the current token: at most 24 characters of one line. */
  found() {
    const k = this.c.kind;
    if (k === this.cfg.eofKind) return "the end of the text";
    if (k === this.cfg.spaceKind) return "a blank";
    const r = this.here();
    const t = this.src.slice(r.start, r.end).trim() || this.cfg.value(this.lexed, this.c.pos).trim();
    return foundText(k, t.replace(OTHER_BREAK, "\n"));
  }
  /** Report what was found where `names` were expected, then stop the statement. */
  fail(names) {
    const { st, c, cfg } = this;
    if (cfg.strKinds.includes(c.kind)) this.closed(c.kind);
    const where = this.here();
    if (c.kind === Kind.Error) this.failCharacter(where, names);
    st.diagnostics.unexpected(
      "UNEXPECTED",
      where,
      names,
      this.found(),
      void 0,
      this.explain() ?? this.hint
    );
    throw STOP;
  }
  failCharacter(where, names) {
    const { st, c, cfg } = this;
    const ch = this.src.slice(c.start, c.end);
    const shown = ch === "`" && cfg.quoteBacktick ? "`` ` ``" : `\`${ch}\``;
    const what = ch === "" ? "Unexpected end of the line" : `Unexpected character ${shown}`;
    const why = (ch === "" ? void 0 : this.explainCharacter(ch)) ?? this.hint;
    st.diagnostics.error("UNEXPECTED_CHARACTER", `${what}${why ? `; ${why}` : ""}.`, where, {
      expected: names
    });
    throw STOP;
  }
  /** A string at the cursor must be closed. */
  closed(k) {
    if (this.unclosed(k)) throw STOP;
  }
  /** Run one statement rule; on failure, skip to the end of the statement. */
  statement(rule) {
    this.hint = void 0;
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover();
    }
    this.hint = void 0;
  }
  /** Skip to the end of the statement, reporting an unclosed string on the way. */
  recover() {
    const { c, cfg } = this;
    for (; ; ) {
      syncTo(c, cfg.resume);
      if (!cfg.strKinds.includes(c.kind)) return;
      if (this.unclosed(c.kind)) return void syncTo(c, cfg.end);
      c.next();
    }
  }
  /** Add a node, and its span, to the document. */
  add(node, kind) {
    this.st.statement(kind, node.range);
    this.children.push(node);
  }
};

export {
  parsePreamble,
  bodySourceView,
  tokenCursor,
  TableParser
};
